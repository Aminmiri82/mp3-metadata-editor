import type { TrackRecord } from '../lib/types';

type TrackCardProps = {
  track: TrackRecord;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
};

export function TrackCard({ track, index, isSelected, onSelect }: TrackCardProps) {
  const hasWarning = track.status.parseWarning;
  const hasError = !!track.status.exportError;

  const padClass = [
    'mpc-pad',
    isSelected ? 'mpc-pad-active' : '',
    !isSelected && hasError ? 'mpc-pad-error' : '',
    !isSelected && hasWarning && !hasError ? 'mpc-pad-warning' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const title = track.effective.title || track.original.fileName.replace(/\.mp3$/i, '');
  const artist = track.effective.artist;

  return (
    <button type="button" className={padClass} onClick={onSelect}>
      <span className="pad-number">{String(index + 1).padStart(2, '0')}</span>

      {/* Status LED */}
      <span style={{ position: 'absolute', top: '7px', right: '8px' }}>
        {hasError ? (
          <span className="led led-red" />
        ) : hasWarning ? (
          <span className="led led-amber" />
        ) : isSelected ? (
          <span className="led led-green" />
        ) : (
          <span className="led led-dim" />
        )}
      </span>

      {/* Track info */}
      <div style={{ width: '100%', textAlign: 'center', overflow: 'hidden', padding: '0 6px' }}>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: 'clamp(0.55rem, 1.1vw, 0.72rem)',
            color: isSelected ? '#e8d8a0' : '#c8c4b8',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: 1.3,
            textShadow: isSelected ? '0 0 8px rgba(196,164,74,0.4)' : 'none',
          }}
        >
          {title}
        </p>
        {artist && (
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.42rem, 0.8vw, 0.54rem)',
              color: isSelected ? '#9a8840' : '#5a5850',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: 1.3,
              marginTop: '2px',
            }}
          >
            {artist}
          </p>
        )}
      </div>
    </button>
  );
}
