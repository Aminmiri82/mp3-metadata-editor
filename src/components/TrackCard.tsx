import { useState } from 'react';
import type { EditableTagFields, TrackRecord } from '../lib/types';
import { TrackEditor } from './TrackEditor';

type TrackCardProps = {
  track: TrackRecord;
  onTextChange: (trackId: string, key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
  onClearField: (trackId: string, key: keyof EditableTagFields) => void;
  onCoverChange: (trackId: string, file: File | null) => void;
  onResetTrack: (trackId: string) => void;
};

export function TrackCard({
  track,
  onTextChange,
  onClearField,
  onCoverChange,
  onResetTrack
}: TrackCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/85 p-5 shadow-[0_14px_40px_rgba(40,29,16,0.05)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          {track.effective.coverArt ? (
            <img
              src={track.effective.coverArt.previewUrl}
              alt={`${track.effective.album || track.effective.title} cover`}
              className="h-20 w-20 rounded-[1.25rem] object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-[1.25rem] bg-[color:var(--color-sand)] text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              No cover
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--color-clay)]">
              {track.original.fileName}
            </p>
            <h3 className="mt-2 text-xl font-semibold text-[color:var(--color-ink)]">
              {track.effective.title || 'Untitled track'}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {track.effective.artist || 'Unknown artist'} · {track.effective.album || 'No album'}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">
              Track {track.effective.trackNumber || '—'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 lg:items-end">
          {track.status.parseWarning && (
            <p className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
              Parsed with fallback values
            </p>
          )}
          {track.status.exportError && (
            <p className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-900">
              {track.status.exportError}
            </p>
          )}
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="rounded-full bg-[color:var(--color-ink)] px-4 py-2 text-sm font-semibold text-white"
          >
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {expanded ? (
        <TrackEditor
          effective={track.effective}
          overrides={track.overrides}
          onTextChange={(key, value) => onTextChange(track.id, key, value)}
          onClearField={(key) => onClearField(track.id, key)}
          onCoverChange={(file) => onCoverChange(track.id, file)}
          onResetTrack={() => onResetTrack(track.id)}
        />
      ) : null}
    </article>
  );
}
