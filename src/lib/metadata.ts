import {
  parseBlob,
  type IAudioMetadata,
  type ICommonTagsResult,
  type IPicture
} from 'music-metadata';
import type {
  ArtworkValue,
  BatchDefaults,
  EditableTagFields,
  TrackOriginalMetadata,
  TrackRecord
} from './types';
import { makeArtworkValue, prepareArtworkValueForUi } from './artwork';

export const EMPTY_EDITABLE_FIELDS: EditableTagFields = {
  title: '',
  artist: '',
  album: '',
  albumArtist: '',
  year: '',
  genre: '',
  comment: '',
  trackNumber: '',
  discNumber: '',
  coverArt: null
};

export function stripMp3Extension(fileName: string) {
  return fileName.replace(/\.mp3$/i, '');
}

function normalizePicture(picture?: IPicture): ArtworkValue {
  if (!picture?.data || !picture.format) {
    return null;
  }

  return makeArtworkValue(new Uint8Array(picture.data), picture.format);
}

function normalizeYear(common?: ICommonTagsResult) {
  if (!common) {
    return '';
  }

  if (typeof common.year === 'number' && !Number.isNaN(common.year) && common.year > 0) {
    return String(common.year);
  }

  if (typeof common.date === 'string') {
    return common.date.slice(0, 4);
  }

  return '';
}

function normalizeComment(common?: ICommonTagsResult) {
  if (!common) {
    return '';
  }

  const [comment] = common.comment ?? [];
  return comment?.text?.trim() || '';
}

export function createOriginalMetadata(
  file: File,
  metadata?: IAudioMetadata,
  parseWarning?: string
): TrackOriginalMetadata {
  const common = metadata?.common;

  return {
    title: common?.title?.trim() || stripMp3Extension(file.name),
    artist: common?.artist?.trim() || '',
    album: common?.album?.trim() || '',
    albumArtist: common?.albumartist?.trim() || '',
    year: normalizeYear(common),
    genre: common?.genre?.[0]?.trim() || '',
    comment: normalizeComment(common),
    trackNumber: common?.track.no ? String(common.track.no) : '',
    discNumber: common?.disk.no ? String(common.disk.no) : '',
    coverArt: normalizePicture(common?.picture?.[0]),
    fileName: file.name,
    parseWarning
  };
}

export async function parseTrackMetadata(file: File) {
  try {
    const metadata = await parseBlob(file, {
      duration: false,
      skipPostHeaders: true
    });

    const original = createOriginalMetadata(file, metadata);
    await prepareArtworkValueForUi(original.coverArt);
    return original;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not parse existing tags.';
    return createOriginalMetadata(file, undefined, message);
  }
}

function hasOwnOverride<Key extends keyof EditableTagFields>(
  overrides: Partial<EditableTagFields>,
  key: Key
): overrides is Partial<EditableTagFields> & Record<Key, EditableTagFields[Key]> {
  return Object.prototype.hasOwnProperty.call(overrides, key);
}

function resolveDefaultValue<Key extends keyof BatchDefaults>(defaults: BatchDefaults, key: Key) {
  const value = defaults[key];

  if (value === undefined) {
    return undefined;
  }

  if (typeof value === 'string' && value === '') {
    return undefined;
  }

  return value;
}

export function computeEffectiveFields(
  original: TrackOriginalMetadata,
  overrides: Partial<EditableTagFields>,
  defaults: BatchDefaults
): EditableTagFields {
  const effective: EditableTagFields = { ...EMPTY_EDITABLE_FIELDS };

  effective.title = hasOwnOverride(overrides, 'title')
    ? overrides.title
    : original.title || stripMp3Extension(original.fileName);
  effective.artist = hasOwnOverride(overrides, 'artist')
    ? overrides.artist
    : (resolveDefaultValue(defaults, 'artist') ?? original.artist);
  effective.album = hasOwnOverride(overrides, 'album')
    ? overrides.album
    : (resolveDefaultValue(defaults, 'album') ?? original.album);
  effective.albumArtist = hasOwnOverride(overrides, 'albumArtist')
    ? overrides.albumArtist
    : (resolveDefaultValue(defaults, 'albumArtist') ?? original.albumArtist);
  effective.year = hasOwnOverride(overrides, 'year')
    ? overrides.year
    : (resolveDefaultValue(defaults, 'year') ?? original.year);
  effective.genre = hasOwnOverride(overrides, 'genre')
    ? overrides.genre
    : (resolveDefaultValue(defaults, 'genre') ?? original.genre);
  effective.comment = hasOwnOverride(overrides, 'comment') ? overrides.comment : original.comment;
  effective.trackNumber = hasOwnOverride(overrides, 'trackNumber')
    ? overrides.trackNumber
    : original.trackNumber;
  effective.discNumber = hasOwnOverride(overrides, 'discNumber')
    ? overrides.discNumber
    : original.discNumber;
  effective.coverArt = hasOwnOverride(overrides, 'coverArt')
    ? overrides.coverArt
    : (resolveDefaultValue(defaults, 'coverArt') ?? original.coverArt);

  return effective;
}

export function recomputeTracks(tracks: TrackRecord[], defaults: BatchDefaults) {
  return tracks.map((track) => ({
    ...track,
    effective: computeEffectiveFields(track.original, track.overrides, defaults)
  }));
}

export function buildTrackRecord(
  file: File,
  original: TrackOriginalMetadata,
  defaults: BatchDefaults
): TrackRecord {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
    file,
    original,
    overrides: {},
    effective: computeEffectiveFields(original, {}, defaults),
    status: {
      parseWarning: original.parseWarning
    }
  };
}
