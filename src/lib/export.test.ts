import { describe, expect, it } from 'vitest';
import { buildTrackRecord, createOriginalMetadata } from './metadata';
import { buildOutputFileName } from './export';

function makeTrack(title: string, fileName = 'source-file.mp3') {
  const file = new File(['audio'], fileName, { type: 'audio/mpeg' });
  const original = createOriginalMetadata(file);
  const track = buildTrackRecord(file, original, {});
  track.effective.title = title;
  return track;
}

describe('buildOutputFileName', () => {
  it('renames the exported file to the effective title', () => {
    expect(buildOutputFileName(makeTrack('Worthy'))).toBe('Worthy.mp3');
  });

  it('sanitizes file-system-hostile characters', () => {
    expect(buildOutputFileName(makeTrack('P D C / Ptite Soeur: Topic?'))).toBe(
      'P D C Ptite Soeur Topic.mp3'
    );
  });

  it('falls back to the original filename stem when the title is empty', () => {
    expect(buildOutputFileName(makeTrack('', '01-demo-track.mp3'))).toBe('01-demo-track.mp3');
  });
});
