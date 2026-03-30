import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TrackCard } from './TrackCard';
import { buildTrackRecord, createOriginalMetadata } from '../lib/metadata';

function makeTrack() {
  const file = new File(['audio'], 'song.mp3', { type: 'audio/mpeg' });
  const original = createOriginalMetadata(file);
  const track = buildTrackRecord(file, original, {});
  track.effective.artist = 'Default Artist';
  return track;
}

describe('TrackCard', () => {
  it('expands to show the editor fields', async () => {
    const user = userEvent.setup();
    render(
      <TrackCard
        track={makeTrack()}
        onTextChange={vi.fn()}
        onClearField={vi.fn()}
        onCoverChange={vi.fn()}
        onResetTrack={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Expand' }));

    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Artist')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset Track' })).toBeInTheDocument();
  });
});
