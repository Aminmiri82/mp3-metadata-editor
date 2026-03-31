import { saveAs } from 'file-saver';
import { useEffect, useMemo, useRef, useState } from 'react';
import { fileToArtworkValue, revokeArtworkValue } from './artwork';
import { mapWithConcurrency } from './concurrency';
import { exportTracksToZip } from './export';
import {
  buildTrackRecord,
  computeEffectiveFields,
  parseTrackMetadata,
  recomputeTracks,
} from './metadata';
import type { BatchDefaults, EditableTagFields, Notice, TrackRecord } from './types';
import { SUPPORTED_COVER_MIME_TYPES } from './types';
import { validateExport } from './validation';

function isLikelySafari() {
  if (typeof navigator === 'undefined') return false;
  const agent = navigator.userAgent;
  return /Safari/i.test(agent) && !/Chrome|Chromium|Android/i.test(agent);
}

export function useTrackStore() {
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

    const invalidFiles = files.filter((file) => !file.name.toLowerCase().endsWith('.mp3'));
    const mp3Files = files.filter((file) => file.name.toLowerCase().endsWith('.mp3'));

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

      const fallbackCount = parsedTracks.filter((track) => track.status.parseWarning).length;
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

  function mergeBatchDefaults(partial: Partial<BatchDefaults>) {
    replaceDefaults({ ...defaults, ...partial });
  }

  function applyCatalogMetadata(
    newDefaults: Partial<BatchDefaults>,
    titleMap: Map<string, string>,
  ) {
    const mergedDefaults: BatchDefaults = { ...defaults, ...newDefaults };
    setDefaults(mergedDefaults);
    setTracks((current) =>
      current.map((track) => {
        const newTitle = titleMap.get(track.id);
        const overrides = newTitle
          ? { ...track.overrides, title: newTitle }
          : track.overrides;
        return {
          ...track,
          overrides,
          effective: computeEffectiveFields(track.original, overrides, mergedDefaults),
        };
      }),
    );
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
      return {
        ...track,
        overrides: { ...track.overrides, coverArt: artwork },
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
        status: { ...track.status, exportError: undefined },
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

  const selectedTrack = tracks.find((track) => track.id === selectedTrackId) ?? null;

  return {
    defaultCoverName,
    defaults,
    handleClearBatch,
    handleClearTrackField,
    handleDefaultCoverChange,
    handleDefaultTextChange,
    mergeBatchDefaults,
    applyCatalogMetadata,
    handleDropFiles,
    handleExport,
    handleResetTrack,
    handleSelectTrack,
    handleTrackCoverChange,
    handleTrackTextChange,
    isExporting,
    isParsing,
    notices,
    pushNotice,
    selectedTrack,
    selectedTrackId,
    tracks,
    clearDefaultCover,
  };
}
