export type DisplayMode = 'main' | 'catalog';

export type ArtworkValue = {
  mimeType: string;
  data: Uint8Array;
  previewUrl: string;
  uiPreviewUrl: string;
} | null;

export type EditableTagFields = {
  title: string;
  artist: string;
  album: string;
  albumArtist: string;
  year: string;
  genre: string;
  comment: string;
  trackNumber: string;
  discNumber: string;
  coverArt: ArtworkValue;
};

export type TrackOriginalMetadata = EditableTagFields & {
  fileName: string;
  parseWarning?: string;
};

export type TrackOverrides = Partial<EditableTagFields>;

export type BatchDefaults = Partial<
  Pick<EditableTagFields, 'album' | 'artist' | 'albumArtist' | 'year' | 'genre' | 'coverArt'>
>;

export type TrackStatus = {
  parseWarning?: string;
  exportError?: string;
};

export type TrackRecord = {
  id: string;
  file: File;
  original: TrackOriginalMetadata;
  overrides: TrackOverrides;
  effective: EditableTagFields;
  status: TrackStatus;
};

export type ExportResult = {
  blob: Blob;
  fileName: string;
  trackCount: number;
};

export type NoticeTone = 'info' | 'success' | 'warning' | 'error';

export type Notice = {
  tone: NoticeTone;
  message: string;
};

export const FIELD_LABELS: Record<Exclude<keyof EditableTagFields, 'coverArt'>, string> = {
  title: 'Title',
  artist: 'Artist',
  album: 'Album',
  albumArtist: 'Album Artist',
  year: 'Year',
  genre: 'Genre',
  comment: 'Comment',
  trackNumber: 'Track Number',
  discNumber: 'Disc Number'
};

export const DEFAULT_FIELD_KEYS: Array<keyof BatchDefaults> = [
  'album',
  'artist',
  'albumArtist',
  'year',
  'genre',
  'coverArt'
];

export const EDITABLE_TEXT_KEYS: Array<Exclude<keyof EditableTagFields, 'coverArt'>> = [
  'title',
  'artist',
  'album',
  'albumArtist',
  'year',
  'genre',
  'comment',
  'trackNumber',
  'discNumber'
];

/* ── MusicBrainz catalog types ─────────────────────── */

export type MBReleaseSearchResult = {
  id: string;
  title: string;
  artistCredit: string;
  date: string;
  country: string;
  trackCount: number;
  primaryType: string;
};

export type MBTrack = {
  position: number;
  title: string;
  artistCredit: string;
};

export type MBReleaseDetail = {
  id: string;
  title: string;
  artistCredit: string;
  date: string;
  genres: string[];
  tracks: MBTrack[];
};

export type CatalogTerminalHandle = {
  handleDpad: (direction: 'up' | 'down' | 'left' | 'right' | 'ok') => void;
};

export const SUPPORTED_COVER_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
]);
