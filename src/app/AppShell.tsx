import { saveAs } from 'file-saver';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DecorControls } from '../components/DecorControls';
import { InlineNotice } from '../components/InlineNotice';
import { TrackDisplay } from '../components/TrackDisplay';
import { TrackEditor } from '../components/TrackEditor';
import { TrackList } from '../components/TrackList';
import { fileToArtworkValue, revokeArtworkValue } from '../lib/artwork';
import { useKnob } from '../lib/useKnob';
import { sfxClick } from '../lib/useSfx';
import { mapWithConcurrency } from '../lib/concurrency';
import { exportTracksToZip } from '../lib/export';
import {
  buildTrackRecord,
  computeEffectiveFields,
  parseTrackMetadata,
  recomputeTracks,
} from '../lib/metadata';
import type { BatchDefaults, EditableTagFields, Notice, TrackRecord } from '../lib/types';
import { SUPPORTED_COVER_MIME_TYPES } from '../lib/types';
import { validateExport } from '../lib/validation';

const EMPTY_EFFECTIVE: EditableTagFields = {
  title: '',
  artist: '',
  album: '',
  albumArtist: '',
  year: '',
  genre: '',
  comment: '',
  trackNumber: '',
  discNumber: '',
  coverArt: null,
};

function isLikelySafari() {
  if (typeof navigator === 'undefined') return false;
  const agent = navigator.userAgent;
  return /Safari/i.test(agent) && !/Chrome|Chromium|Android/i.test(agent);
}

export function AppShell() {
  const brandKnob = useKnob(0);
  const [defaults, setDefaults] = useState<BatchDefaults>({});
  const [tracks, setTracks] = useState<TrackRecord[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [defaultCoverName, setDefaultCoverName] = useState('');
  const cleanupRef = useRef<{ defaults: BatchDefaults; tracks: TrackRecord[] }>({
    defaults: {},
    tracks: [],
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
    if (files.length === 0) return;
    const invalidFiles = files.filter((f) => !f.name.toLowerCase().endsWith('.mp3'));
    const mp3Files = files.filter((f) => f.name.toLowerCase().endsWith('.mp3'));
    if (invalidFiles.length > 0) {
      pushNotice({
        tone: 'warning',
        message: `${invalidFiles.length} file${invalidFiles.length === 1 ? '' : 's'} skipped. Only MP3 files are accepted.`,
      });
    }
    if (mp3Files.length === 0) return;
    setIsParsing(true);
    try {
      const parsedTracks = await mapWithConcurrency(mp3Files, 2, async (file) => {
        const original = await parseTrackMetadata(file);
        return buildTrackRecord(file, original, defaults);
      });
      setTracks((current) => [...current, ...parsedTracks]);
      const fallbackCount = parsedTracks.filter((t) => t.status.parseWarning).length;
      if (fallbackCount > 0) {
        pushNotice({
          tone: 'warning',
          message: `${fallbackCount} track${fallbackCount === 1 ? '' : 's'} had unreadable metadata. Fallback values were used.`,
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
    replaceDefaults({ ...defaults, [key]: value });
  }

  async function handleDefaultCoverChange(file: File | null) {
    if (!file) return;
    if (!SUPPORTED_COVER_MIME_TYPES.has(file.type)) {
      pushNotice({ tone: 'error', message: 'Cover art must be JPG, PNG, WebP, or GIF.' });
      return;
    }
    const nextArtwork = await fileToArtworkValue(file);
    revokeArtworkValue(defaults.coverArt ?? null);
    setDefaultCoverName(file.name);
    replaceDefaults({ ...defaults, coverArt: nextArtwork });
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
        if (track.id !== trackId) return track;
        const updated = updater(track);
        return {
          ...updated,
          effective: computeEffectiveFields(updated.original, updated.overrides, defaults),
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
      overrides: { ...track.overrides, [key]: value },
      status: { ...track.status, exportError: undefined },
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
        status: { ...track.status, exportError: undefined },
      };
    });
  }

  async function handleTrackCoverChange(trackId: string, file: File | null) {
    if (!file) return;
    if (!SUPPORTED_COVER_MIME_TYPES.has(file.type)) {
      pushNotice({ tone: 'error', message: 'Cover art must be JPG, PNG, WebP, or GIF.' });
      return;
    }
    const artwork = await fileToArtworkValue(file);
    updateTrack(trackId, (track) => {
      const previous = track.overrides.coverArt;
      if (previous) revokeArtworkValue(previous);
      return { ...track, overrides: { ...track.overrides, coverArt: artwork } };
    });
  }

  function handleResetTrack(trackId: string) {
    updateTrack(trackId, (track) => {
      Object.values(track.overrides).forEach((value) => {
        if (value && typeof value === 'object' && 'previewUrl' in value) revokeArtworkValue(value);
      });
      return {
        ...track,
        overrides: {},
        status: { ...track.status, exportError: undefined },
      };
    });
  }

  function handleClearBatch() {
    revokeArtworkValue(defaults.coverArt ?? null);
    tracks.forEach((track) => {
      revokeArtworkValue(track.original.coverArt);
      Object.values(track.overrides).forEach((value) => {
        if (value && typeof value === 'object' && 'previewUrl' in value) revokeArtworkValue(value);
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
          message: `Exported ${result.trackCount} track${result.trackCount === 1 ? '' : 's'} to ${result.fileName}.`,
        },
      ];
      if (safariHint) {
        nextNotices.push({
          tone: 'info',
          message: 'Safari may open the zip in a new tab. Save with Cmd+S.',
        });
      }
      setNotices(nextNotices);
      setTracks((current) =>
        current.map((track) => ({
          ...track,
          status: { ...track.status, exportError: undefined },
        }))
      );
    } catch (error) {
      pushNotice({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Export failed.',
      });
    } finally {
      setIsExporting(false);
    }
  }

  function handleSelectTrack(trackId: string) {
    setSelectedTrackId((current) => (current === trackId ? null : trackId));
  }

  const selectedTrack = tracks.find((t) => t.id === selectedTrackId) ?? null;

  return (
    <div className="mpc-chassis">
      {/* Corner screws */}
      <div className="screw-tl" />
      <div className="screw-tr" />
      <div className="screw-bl" />
      <div className="screw-br" />

      {/* Decorative stickers */}
      <div className="chassis-sticker" style={{ bottom: '42%', right: '42%', transform: 'rotate(-2.5deg)' }}>
        SAMPLE QUEEN
      </div>
      <div className="chassis-sticker" style={{ bottom: '14px', left: '24px', transform: 'rotate(1.8deg)' }}>
        RIP J DILLA
      </div>
      <div className="chassis-sticker chassis-sticker-heart" style={{ top: '11px', left: '42%', transform: 'rotate(-4deg)' }}>
        ♥
      </div>

      {/* ── TOP LEFT: Brand + Controls ── */}
      <div className="panel flex flex-col" style={{ padding: '12px 14px', overflow: 'hidden', minHeight: 0, gap: '10px' }}>
        {/* Brand row */}
        <div className="flex items-center gap-3">
          <div
            className="knob-decor knob-interactive"
            style={{ transform: `rotate(${brandKnob.angle}deg)` }}
            onMouseDown={brandKnob.onMouseDown}
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="faceplate-label">Yara's</p>
              <span className="led led-green led-breathe" style={{ width: '5px', height: '5px' }} />
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '1rem',
                fontWeight: 700,
                color: '#e8e4d8',
                marginTop: '1px',
                lineHeight: 1.2,
              }}
            >
              MP3 Metadata Editor
            </h1>
          </div>
        </div>

        {/* LCD status */}
        <div className="lcd-panel" style={{ padding: '6px 12px' }}>
          <p className="lcd-text" style={{ fontSize: '0.96rem', lineHeight: 1.35 }}>
            {isParsing
              ? 'Reading files…'
              : tracks.length === 0
              ? 'Drop MP3s onto the pads → tap to edit.'
              : `${tracks.length} track${tracks.length === 1 ? '' : 's'} loaded · tap a pad to program.`}
          </p>
        </div>

        <DecorControls />

        {/* Action buttons */}
        <div className="flex items-center gap-2 mt-auto">
          <button
            type="button"
            onClick={() => { sfxClick(); handleClearBatch(); }}
            disabled={tracks.length === 0 || isExporting}
            className="rubber-pad flex items-center gap-2 bg-[#2e2e34] font-semibold text-[#9a9890] hover:text-ink disabled:opacity-35"
            style={{ padding: '6px 12px', fontSize: '0.68rem' }}
          >
            <span className={`led ${tracks.length > 0 && !isExporting ? 'led-red' : 'led-dim'}`} />
            Clear Batch
          </button>
          <button
            type="button"
            onClick={() => { sfxClick(); handleExport(); }}
            disabled={tracks.length === 0 || isExporting}
            className="rubber-pad flex items-center gap-2 bg-[#1e3828] font-bold text-forest hover:text-[#6ab88a] disabled:opacity-35"
            style={{ padding: '6px 12px', fontSize: '0.68rem' }}
          >
            <span
              className={`led ${tracks.length > 0 && !isExporting ? 'led-green' : 'led-dim'}`}
            />
            {isExporting ? 'Building Zip…' : 'Export Zip'}
          </button>
        </div>
      </div>

      {/* ── TOP RIGHT: LCD Track Display ── */}
      <TrackDisplay track={selectedTrack} />

      {/* ── BOTTOM LEFT: Pad Grid ── */}
      <div className="section-panel flex flex-col" style={{ padding: '14px', overflow: 'hidden', minHeight: 0 }}>
        {notices.length > 0 && (
          <div className="flex flex-col gap-1" style={{ marginBottom: '8px', flexShrink: 0 }}>
            {notices.map((notice, i) => (
              <InlineNotice key={`${notice.message}-${i}`} notice={notice} />
            ))}
          </div>
        )}
        <TrackList
          tracks={tracks}
          selectedTrackId={selectedTrackId}
          onSelectTrack={handleSelectTrack}
          onDropFiles={handleDropFiles}
          isDropDisabled={isParsing || isExporting}
        />
      </div>

      {/* ── BOTTOM RIGHT: Editor Panel ── */}
      <TrackEditor
        hasTrack={selectedTrack !== null}
        trackTitle={
          selectedTrack?.effective.title ||
          selectedTrack?.original.fileName.replace(/\.mp3$/i, '') ||
          ''
        }
        effective={selectedTrack?.effective ?? EMPTY_EFFECTIVE}
        overrides={selectedTrack?.overrides ?? {}}
        onTextChange={(key, value) =>
          selectedTrack && handleTrackTextChange(selectedTrack.id, key, value)
        }
        onClearField={(key) => selectedTrack && handleClearTrackField(selectedTrack.id, key)}
        onCoverChange={(file) => selectedTrack && handleTrackCoverChange(selectedTrack.id, file)}
        onResetTrack={() => selectedTrack && handleResetTrack(selectedTrack.id)}
        defaults={defaults}
        coverName={defaultCoverName}
        onDefaultTextChange={handleDefaultTextChange}
        onDefaultCoverChange={handleDefaultCoverChange}
        onClearDefaultCover={clearDefaultCover}
      />
    </div>
  );
}
