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
      <section className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/65 p-8 text-center text-sm text-slate-600">
        No tracks loaded yet. Drop MP3s above to start editing.
      </section>
    );
  }

  return (
    <section className="space-y-4">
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
