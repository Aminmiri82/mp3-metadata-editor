import { saveAs } from 'file-saver';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BatchDefaultsPanel } from '../components/BatchDefaultsPanel';
import { DropzonePanel } from '../components/DropzonePanel';
import { ExportToolbar } from '../components/ExportToolbar';
import { InlineNotice } from '../components/InlineNotice';
import { TrackEditor } from '../components/TrackEditor';
import { TrackList } from '../components/TrackList';
import { fileToArtworkValue, revokeArtworkValue } from '../lib/artwork';
import { mapWithConcurrency } from '../lib/concurrency';
import { exportTracksToZip } from '../lib/export';
import {
  buildTrackRecord,
  computeEffectiveFields,
  parseTrackMetadata,
  recomputeTracks
} from '../lib/metadata';
import type { BatchDefaults, EditableTagFields, Notice, TrackRecord } from '../lib/types';
import { SUPPORTED_COVER_MIME_TYPES } from '../lib/types';
import { validateExport } from '../lib/validation';

function isLikelySafari() {
  if (typeof navigator === 'undefined') {
    return false;
  }

  const agent = navigator.userAgent;
  return /Safari/i.test(agent) && !/Chrome|Chromium|Android/i.test(agent);
}

export function AppShell() {
  const [defaults, setDefaults] = useState<BatchDefaults>({});
  const [tracks, setTracks] = useState<TrackRecord[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [defaultCoverName, setDefaultCoverName] = useState('');
  const cleanupRef = useRef<{
    defaults: BatchDefaults;
    tracks: TrackRecord[];
  }>({
    defaults: {},
    tracks: []
  });

  const safariHint = useMemo(() => isLikelySafari(), []);

  useEffect(() => {
    cleanupRef.current = { defaults, tracks };
  }, [defaults, tracks]);

  useEffect(() => {
    return () => {
      revokeArtworkValue(cleanupRef.current.defaults.coverArt ?? null);
      cleanupRef.current.tracks.forEach((track) => {
        revokeArtworkValue(track.original.coverArt);
        Object.values(track.overrides).forEach((value) => {
          if (value && typeof value === 'object' && 'previewUrl' in value) {
            revokeArtworkValue(value);
          }
        });
      });
    };
  }, []);

  function pushNotice(notice: Notice) {
    setNotices((current) => [...current, notice]);
  }

  function replaceDefaults(nextDefaults: BatchDefaults) {
    setDefaults(nextDefaults);
    setTracks((current) => recomputeTracks(current, nextDefaults));
  }

  async function handleDropFiles(files: File[]) {
    if (files.length === 0) {
      return;
    }

    const invalidFiles = files.filter((file) => !file.name.toLowerCase().endsWith('.mp3'));
    const mp3Files = files.filter((file) => file.name.toLowerCase().endsWith('.mp3'));

    if (invalidFiles.length > 0) {
      pushNotice({
        tone: 'warning',
        message: `${invalidFiles.length} file${invalidFiles.length === 1 ? '' : 's'} skipped. Only MP3 files are accepted.`
      });
    }

    if (mp3Files.length === 0) {
      return;
    }

    setIsParsing(true);

    try {
      const parsedTracks = await mapWithConcurrency(mp3Files, 2, async (file) => {
        const original = await parseTrackMetadata(file);
        return buildTrackRecord(file, original, defaults);
      });

      setTracks((current) => [...current, ...parsedTracks]);

      const fallbackCount = parsedTracks.filter((track) => track.status.parseWarning).length;
      if (fallbackCount > 0) {
        pushNotice({
          tone: 'warning',
          message: `${fallbackCount} track${fallbackCount === 1 ? '' : 's'} had unreadable metadata. Fallback values were used instead.`
        });
      }
    } finally {
      setIsParsing(false);
    }
  }

  function handleDefaultTextChange(
    key: Exclude<keyof BatchDefaults, 'coverArt'>,
    value: string | undefined
  ) {
    replaceDefaults({
      ...defaults,
      [key]: value
    });
  }

  async function handleDefaultCoverChange(file: File | null) {
    if (!file) {
      return;
    }

    if (!SUPPORTED_COVER_MIME_TYPES.has(file.type)) {
      pushNotice({
        tone: 'error',
        message: 'Cover art must be JPG, PNG, WebP, or GIF.'
      });
      return;
    }

    const nextArtwork = await fileToArtworkValue(file);
    revokeArtworkValue(defaults.coverArt ?? null);
    setDefaultCoverName(file.name);
    replaceDefaults({
      ...defaults,
      coverArt: nextArtwork
    });
  }

  function clearDefaultCover() {
    revokeArtworkValue(defaults.coverArt ?? null);
    setDefaultCoverName('');
    const nextDefaults = { ...defaults };
    delete nextDefaults.coverArt;
    replaceDefaults(nextDefaults);
  }

  function updateTrack(trackId: string, updater: (track: TrackRecord) => TrackRecord) {
    setTracks((current) =>
      current.map((track) => {
        if (track.id !== trackId) {
          return track;
        }

        const updated = updater(track);
        return {
          ...updated,
          effective: computeEffectiveFields(updated.original, updated.overrides, defaults)
        };
      })
    );
  }

  function handleTrackTextChange(
    trackId: string,
    key: Exclude<keyof EditableTagFields, 'coverArt'>,
    value: string
  ) {
    updateTrack(trackId, (track) => ({
      ...track,
      overrides: {
        ...track.overrides,
        [key]: value
      },
      status: {
        ...track.status,
        exportError: undefined
      }
    }));
  }

  function handleClearTrackField(trackId: string, key: keyof EditableTagFields) {
    updateTrack(trackId, (track) => {
      const nextOverrides = { ...track.overrides };
      const maybeArtwork = nextOverrides[key];
      if (maybeArtwork && typeof maybeArtwork === 'object' && 'previewUrl' in maybeArtwork) {
        revokeArtworkValue(maybeArtwork);
      }
      delete nextOverrides[key];

      return {
        ...track,
        overrides: nextOverrides,
        status: {
          ...track.status,
          exportError: undefined
        }
      };
    });
  }

  async function handleTrackCoverChange(trackId: string, file: File | null) {
    if (!file) {
      return;
    }

    if (!SUPPORTED_COVER_MIME_TYPES.has(file.type)) {
      pushNotice({
        tone: 'error',
        message: 'Cover art must be JPG, PNG, WebP, or GIF.'
      });
      return;
    }

    const artwork = await fileToArtworkValue(file);

    updateTrack(trackId, (track) => {
      const previous = track.overrides.coverArt;
      if (previous) {
        revokeArtworkValue(previous);
      }

      return {
        ...track,
        overrides: {
          ...track.overrides,
          coverArt: artwork
        }
      };
    });
  }

  function handleResetTrack(trackId: string) {
    updateTrack(trackId, (track) => {
      Object.values(track.overrides).forEach((value) => {
        if (value && typeof value === 'object' && 'previewUrl' in value) {
          revokeArtworkValue(value);
        }
      });

      return {
        ...track,
        overrides: {},
        status: {
          ...track.status,
          exportError: undefined
        }
      };
    });
  }

  function handleClearBatch() {
    revokeArtworkValue(defaults.coverArt ?? null);
    tracks.forEach((track) => {
      revokeArtworkValue(track.original.coverArt);
      Object.values(track.overrides).forEach((value) => {
        if (value && typeof value === 'object' && 'previewUrl' in value) {
          revokeArtworkValue(value);
        }
      });
    });

    setDefaults({});
    setDefaultCoverName('');
    setTracks([]);
    setNotices([]);
    setSelectedTrackId(null);
  }

  async function handleExport() {
    const validationErrors = validateExport(tracks);
    if (validationErrors.length > 0) {
      setNotices(validationErrors.map((message) => ({ tone: 'error' as const, message })));
      return;
    }

    setIsExporting(true);
    setNotices([]);

    try {
      const result = await exportTracksToZip(tracks);
      saveAs(result.blob, result.fileName);

      const nextNotices: Notice[] = [
        {
          tone: 'success',
          message: `Exported ${result.trackCount} track${result.trackCount === 1 ? '' : 's'} to ${result.fileName}.`
        }
      ];

      if (safariHint) {
        nextNotices.push({
          tone: 'info',
          message: 'Safari may open the zip in a new tab. If it does, save the opened file with Cmd+S.'
        });
      }

      setNotices(nextNotices);
      setTracks((current) =>
        current.map((track) => ({
          ...track,
          status: {
            ...track.status,
            exportError: undefined
          }
        }))
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Export failed.';
      pushNotice({
        tone: 'error',
        message
      });
    } finally {
      setIsExporting(false);
    }
  }

  const selectedTrack = tracks.find((t) => t.id === selectedTrackId) ?? null;

  function handleSelectTrack(trackId: string) {
    setSelectedTrackId((current) => (current === trackId ? null : trackId));
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-5">
        <ExportToolbar
          trackCount={tracks.length}
          isExporting={isExporting}
          onClearBatch={handleClearBatch}
          onExport={handleExport}
        />

        <BatchDefaultsPanel
          defaults={defaults}
          coverName={defaultCoverName}
          onTextChange={handleDefaultTextChange}
          onCoverChange={handleDefaultCoverChange}
          onClearCover={clearDefaultCover}
        />

        {tracks.length === 0 && (
          <DropzonePanel disabled={isParsing || isExporting} onDropFiles={handleDropFiles} />
        )}

        {isParsing ? (
          <InlineNotice
            notice={{
              tone: 'info',
              message: 'Reading dropped files and normalizing the existing tags…'
            }}
          />
        ) : null}

        <div className="space-y-3">
          {notices.map((notice, index) => (
            <InlineNotice key={`${notice.message}-${index}`} notice={notice} />
          ))}
        </div>

        {selectedTrack ? (
          <TrackEditor
            trackTitle={selectedTrack.effective.title || selectedTrack.original.fileName}
            effective={selectedTrack.effective}
            overrides={selectedTrack.overrides}
            onTextChange={(key, value) => handleTrackTextChange(selectedTrack.id, key, value)}
            onClearField={(key) => handleClearTrackField(selectedTrack.id, key)}
            onCoverChange={(file) => handleTrackCoverChange(selectedTrack.id, file)}
            onResetTrack={() => handleResetTrack(selectedTrack.id)}
            onClose={() => setSelectedTrackId(null)}
          />
        ) : null}

        {tracks.length > 0 && (
          <TrackList
            tracks={tracks}
            selectedTrackId={selectedTrackId}
            onSelectTrack={handleSelectTrack}
            onDropFiles={handleDropFiles}
            isDropDisabled={isParsing || isExporting}
          />
        )}
      </div>
    </main>
  );
}
