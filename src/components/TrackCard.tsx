import type { TrackRecord } from '../lib/types';
import { sfxPadTap } from '../lib/useSfx';

type TrackCardProps = {
  track: TrackRecord;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  isPerformanceMode?: boolean;
  isPadPlaying?: boolean;
  onPadTrigger?: () => void;
};

export function TrackCard({ track, index, isSelected, onSelect, isPerformanceMode, isPadPlaying, onPadTrigger }: TrackCardProps) {
  const hasWarning = track.status.parseWarning;
  const hasError = !!track.status.exportError;

  const padClass = [
    'mpc-pad',
    isSelected ? 'mpc-pad-active' : '',
    !isSelected && hasError ? 'mpc-pad-error' : '',
    !isSelected && hasWarning && !hasError ? 'mpc-pad-warning' : '',
    isPadPlaying ? 'mpc-pad-playing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const hasTitle = !!track.effective.title?.trim();
  const displayName = hasTitle
    ? track.effective.title
    : track.original.fileName.replace(/\.mp3$/i, '');
  const coverArt = track.effective.coverArt;

  return (
    <button type="button" className={padClass} onClick={() => {
      sfxPadTap();
      if (isPerformanceMode && onPadTrigger) {
        onPadTrigger();
      }
      onSelect();
    }}>
      <span className="pad-number">{String(index + 1).padStart(2, '0')}</span>

      {/* Status LED */}
      <span style={{ position: 'absolute', top: '7px', right: '8px' }}>
        {isPadPlaying ? (
          <span className="led led-green led-blink" />
        ) : hasError ? (
          <span className="led led-red" />
        ) : hasWarning ? (
          <span className="led led-amber" />
        ) : isSelected ? (
          <span className="led led-green" />
        ) : (
          <span className="led led-dim" />
        )}
      </span>

      {isPerformanceMode && (
        <span className="perf-pad-hint">▶ PLAY</span>
      )}

      {/* Album art with dial ring */}
      <div className="dial-ring" style={{ marginTop: '-4px' }}>
        {coverArt ? (
          <img
            src={coverArt.previewUrl}
            alt=""
            className="art-vinyl object-cover"
            style={{ width: '48px', height: '48px' }}
          />
        ) : (
          <div
            className="art-vinyl"
            style={{
              width: '48px',
              height: '48px',
              background: '#141416',
            }}
          />
        )}
      </div>

      {/* Track name */}
      <p
        style={{
          width: '100%',
          textAlign: 'center',
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
          fontSize: 'clamp(0.6rem, 1.2vw, 0.8rem)',
          color: isSelected ? '#e8d8a0' : hasTitle ? '#c8c4b8' : '#7a7870',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          lineHeight: 1.3,
          padding: '0 6px',
          marginTop: '4px',
          textShadow: isSelected ? '0 0 8px rgba(196,164,74,0.4)' : 'none',
          fontStyle: hasTitle ? 'normal' : 'italic',
        }}
      >
        {displayName}
      </p>
    </button>
  );
}
