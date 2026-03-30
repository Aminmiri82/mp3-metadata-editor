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

  const hasWarning = track.status.parseWarning;
  const hasError = !!track.status.exportError;
  const statusBarColor = hasError ? '#e8734a' : hasWarning ? '#c4a44a' : '#2e2e34';

  return (
    <article
      className="rack-unit relative"
      style={{
        borderLeft: `3px solid ${statusBarColor}`,
      }}
    >
      {/* Screw corner dots */}
      <span className="screw-tl" />
      <span className="screw-tr" />

      <div className="flex flex-col gap-4 p-4 pl-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          {track.effective.coverArt ? (
            <img
              src={track.effective.coverArt.previewUrl}
              alt={`${track.effective.album || track.effective.title} cover`}
              className="art-vinyl flex-shrink-0 object-cover"
              style={{ width: '64px', height: '64px' }}
            />
          ) : (
            <div
              className="art-vinyl flex flex-shrink-0 items-center justify-center"
              style={{ width: '64px', height: '64px', background: '#0e0e12' }}
            >
              <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.5rem' }}>NO ART</span>
            </div>
          )}

          <div className="min-w-0">
            <p className="faceplate-label truncate" style={{ color: '#c4a44a' }}>
              {track.original.fileName}
            </p>
            <h3 className="mt-1 truncate font-['DM_Sans'] text-base font-bold text-[#e8e4d8]">
              {track.effective.title || 'Untitled track'}
            </h3>
            <p className="mt-0.5 font-['Space_Mono'] text-[0.7rem] text-[#5a5850]">
              {track.effective.artist || 'Unknown artist'} · {track.effective.album || 'No album'}
            </p>
            <p className="mt-0.5 faceplate-label">
              TRK {track.effective.trackNumber || '--'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 lg:items-end">
          {hasWarning && (
            <div className="flex items-center gap-1.5">
              <span className="led led-amber" />
              <span className="font-['Space_Mono'] text-[0.6rem] uppercase tracking-wider text-[#c4a44a]">
                fallback values
              </span>
            </div>
          )}
          {hasError && (
            <div className="flex items-center gap-1.5">
              <span className="led led-red" />
              <span className="font-['Space_Mono'] text-[0.6rem] uppercase tracking-wider text-[#e8734a]">
                {track.status.exportError}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="rubber-pad bg-[#2a2a30] px-4 py-2 font-['DM_Sans'] text-xs font-bold uppercase tracking-wider text-[#9a9890]"
          >
            {expanded ? '▲ Collapse' : '▼ Expand'}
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
