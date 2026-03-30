import { describe, expect, it } from 'vitest';
import { validateExport, validateTrackFields } from './validation';
import { buildTrackRecord, createOriginalMetadata } from './metadata';

describe('validateTrackFields', () => {
  it('rejects invalid numeric values', () => {
    const errors = validateTrackFields({
      title: 'Song',
      artist: 'Artist',
      album: 'Album',
      albumArtist: '',
      year: 'abc',
      genre: '',
      comment: '',
      trackNumber: '0',
      discNumber: '-1',
      coverArt: null
    });

    expect(errors).toEqual([
      'Track number must be a positive integer.',
      'Disc number must be a positive integer.',
      'Year must be a positive integer.'
    ]);
  });
});

describe('validateExport', () => {
  it('requires at least one track', () => {
    expect(validateExport([])).toEqual(['Add at least one MP3 before exporting.']);
  });

  it('includes file names in validation errors', () => {
    const file = new File(['audio'], 'broken.mp3', { type: 'audio/mpeg' });
    const original = createOriginalMetadata(file);
    const track = buildTrackRecord(file, original, {});
    track.effective.trackNumber = '0';

    expect(validateExport([track])).toEqual(['broken.mp3: Track number must be a positive integer.']);
  });
});
