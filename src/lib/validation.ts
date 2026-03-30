import type { EditableTagFields, TrackRecord } from './types';

const POSITIVE_INTEGER = /^[1-9]\d*$/;

function validateNumericField(label: string, value: string) {
  if (value === '') {
    return null;
  }

  if (!POSITIVE_INTEGER.test(value)) {
    return `${label} must be a positive integer.`;
  }

  return null;
}

export function validateTrackFields(fields: EditableTagFields) {
  const errors: string[] = [];

  const trackNumberError = validateNumericField('Track number', fields.trackNumber);
  const discNumberError = validateNumericField('Disc number', fields.discNumber);
  const yearError = validateNumericField('Year', fields.year);

  if (trackNumberError) {
    errors.push(trackNumberError);
  }

  if (discNumberError) {
    errors.push(discNumberError);
  }

  if (yearError) {
    errors.push(yearError);
  }

  if (fields.coverArt && !fields.coverArt.mimeType.startsWith('image/')) {
    errors.push('Cover art must be a supported image file.');
  }

  return errors;
}

export function validateExport(tracks: TrackRecord[]) {
  if (tracks.length === 0) {
    return ['Add at least one MP3 before exporting.'];
  }

  return tracks.flatMap((track) =>
    validateTrackFields(track.effective).map((message) => `${track.original.fileName}: ${message}`)
  );
}
