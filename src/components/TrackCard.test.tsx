import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TrackCard } from './TrackCard';
import { EasterEggProvider } from '../lib/easterEggs';
import { buildTrackRecord, createOriginalMetadata } from '../lib/metadata';

function makeTrack() {
  const file = new File(['audio'], 'song.mp3', { type: 'audio/mpeg' });
  const original = createOriginalMetadata(file);
  const track = buildTrackRecord(file, original, {});
  track.effective.artist = 'Default Artist';
  return track;
}

describe('TrackCard', () => {
  it('calls onSelect when the pad is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <EasterEggProvider>
        <TrackCard
          track={makeTrack()}
          trackId="track-1"
          index={0}
          onSelectTrack={onSelect}
        />
      </EasterEggProvider>
    );

    await user.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('shows track title in the pad', () => {
    const track = makeTrack();
    track.effective.title = 'My Track';
    render(
      <EasterEggProvider>
        <TrackCard
          track={track}
          trackId={track.id}
          index={0}
          onSelectTrack={vi.fn()}
        />
      </EasterEggProvider>
    );

    expect(screen.getByText('My Track')).toBeInTheDocument();
  });
});
