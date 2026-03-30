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
  const artist = track.effective.artist || '';
  const album = track.effective.album || '';

  return (
    <button type="button" className={padClass} onClick={onSelect}>
      <span className="pad-number">{String(index + 1).padStart(2, '0')}</span>

      {/* Status LED — top right */}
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

      {/* Circular cover art */}
      {track.effective.coverArt ? (
        <img
          src={track.effective.coverArt.previewUrl}
          alt={title}
          className="art-vinyl object-cover flex-shrink-0"
          style={{ width: '42%', aspectRatio: '1' }}
        />
      ) : (
        <div
          className="art-vinyl flex-shrink-0 flex items-center justify-center"
          style={{
            width: '42%',
            aspectRatio: '1',
            background: isSelected ? '#141408' : '#141416',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.45rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: isSelected ? '#4a3a10' : '#2a2a2e',
            }}
          >
            NO ART
          </span>
        </div>
      )}

      {/* Track info */}
      <div style={{ width: '100%', textAlign: 'center', overflow: 'hidden' }}>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: 'clamp(0.6rem, 1.2vw, 0.78rem)',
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
        {(artist || album) && (
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.48rem, 0.9vw, 0.6rem)',
              color: isSelected ? '#9a8840' : '#5a5850',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: 1.3,
              marginTop: '2px',
            }}
          >
            {[artist, album].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
    </button>
  );
}
