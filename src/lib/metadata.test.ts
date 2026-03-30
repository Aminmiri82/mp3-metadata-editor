import { describe, expect, it } from 'vitest';
import { computeEffectiveFields, createOriginalMetadata } from './metadata';
import type { BatchDefaults, EditableTagFields, TrackOriginalMetadata } from './types';
import { makeArtworkValue } from './artwork';

function makeOriginal(overrides: Partial<TrackOriginalMetadata> = {}): TrackOriginalMetadata {
  return {
    ...createOriginalMetadata(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' })),
    ...overrides
  };
}

describe('computeEffectiveFields', () => {
  it('applies override, then default, then original, then fallback precedence', () => {
    const original = makeOriginal({
      title: 'Original Title',
      artist: 'Original Artist',
      album: '',
      albumArtist: '',
      year: '',
      genre: 'Original Genre',
      comment: 'Original Comment'
    });

    const defaults: BatchDefaults = {
      artist: 'Default Artist',
      album: 'Default Album',
      genre: 'Default Genre'
    };

    const effective = computeEffectiveFields(
      original,
      {
        title: 'Override Title',
        artist: '',
        comment: ''
      },
      defaults
    );

    expect(effective.title).toBe('Override Title');
    expect(effective.artist).toBe('');
    expect(effective.album).toBe('Default Album');
    expect(effective.genre).toBe('Default Genre');
    expect(effective.comment).toBe('');
  });

  it('inherits default cover art when the track has no override', () => {
    const cover = makeArtworkValue(new Uint8Array([1, 2, 3]), 'image/png');
    const original = makeOriginal();
    const effective = computeEffectiveFields(original, {}, { coverArt: cover });

    expect(effective.coverArt).toBe(cover);
  });
});
