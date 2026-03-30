import type { EditableTagFields, TrackRecord } from '../lib/types';
import { TrackCard } from './TrackCard';

type TrackListProps = {
  tracks: TrackRecord[];
  onTextChange: (trackId: string, key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
  onClearField: (trackId: string, key: keyof EditableTagFields) => void;
  onCoverChange: (trackId: string, file: File | null) => void;
  onResetTrack: (trackId: string) => void;
};

export function TrackList({
  tracks,
  onTextChange,
  onClearField,
  onCoverChange,
  onResetTrack
}: TrackListProps) {
  if (tracks.length === 0) {
    return (
      <section
        className="rounded p-8 text-center font-['Space_Mono'] text-xs text-[#4a4840]"
        style={{
          background: '#141418',
          border: '1px solid #1e1e22',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.5)',
        }}
      >
        -- NO TRACKS LOADED · DROP MP3s ABOVE --
      </section>
    );
  }

  return (
    <section className="space-y-3">
      {tracks.map((track) => (
        <TrackCard
          key={track.id}
          track={track}
          onTextChange={onTextChange}
          onClearField={onClearField}
          onCoverChange={onCoverChange}
          onResetTrack={onResetTrack}
        />
      ))}
    </section>
  );
}
