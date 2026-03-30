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

  const hasTitle = !!track.effective.title?.trim();
  const displayName = hasTitle
    ? track.effective.title
    : track.original.fileName.replace(/\.mp3$/i, '');
  const artist = track.effective.artist;
  const coverArt = track.effective.coverArt;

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

      {/* Album art */}
      {coverArt ? (
        <img
          src={coverArt.previewUrl}
          alt=""
          className="art-vinyl object-cover"
          style={{ width: '32px', height: '32px', flexShrink: 0 }}
        />
      ) : (
        <div
          className="art-vinyl"
          style={{
            width: '32px',
            height: '32px',
            flexShrink: 0,
            background: '#141416',
          }}
        />
      )}

      {/* Track info */}
      <div style={{ width: '100%', textAlign: 'center', overflow: 'hidden', padding: '0 4px' }}>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: 'clamp(0.5rem, 1vw, 0.65rem)',
            color: isSelected ? '#e8d8a0' : hasTitle ? '#c8c4b8' : '#7a7870',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: 1.3,
            textShadow: isSelected ? '0 0 8px rgba(196,164,74,0.4)' : 'none',
            fontStyle: hasTitle ? 'normal' : 'italic',
          }}
        >
          {displayName}
        </p>
        {artist && (
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.38rem, 0.7vw, 0.48rem)',
              color: isSelected ? '#9a8840' : '#5a5850',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: 1.3,
              marginTop: '1px',
            }}
          >
            {artist}
          </p>
        )}
      </div>
    </button>
  );
}
