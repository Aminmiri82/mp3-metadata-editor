import { memo, useCallback } from 'react';
import type { TrackRecord } from '../lib/types';
import { sfxPadTap } from '../lib/useSfx';
import { useEasterEggs, warmLedStyle } from '../lib/easterEggs';
import { useIsTrackSelected } from '../lib/trackSelection';

type TrackCardProps = {
  track: TrackRecord;
  trackId: string;
  index: number;
  onSelectTrack: (trackId: string) => void;
};

function TrackCardComponent({ track, trackId, index, onSelectTrack }: TrackCardProps) {
  const { padLedOverrides } = useEasterEggs();
  const isSelected = useIsTrackSelected(trackId);
  const padOverride = padLedOverrides?.get(index);
  const hasWarning = track.status.parseWarning;
  const hasError = !!track.status.exportError;
  const handleClick = useCallback(() => {
    sfxPadTap();
    onSelectTrack(trackId);
  }, [onSelectTrack, trackId]);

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
  const coverArt = track.effective.coverArt;

  return (
    <button type="button" className={padClass} onClick={handleClick}>
      <span className="pad-number">{String(index + 1).padStart(2, '0')}</span>

      {/* Status LED */}
      <span style={{ position: 'absolute', top: '7px', right: '8px' }}>
        {padOverride ? (
          <span
            className="led"
            style={warmLedStyle(padOverride)}
          />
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

      {/* Album art with dial ring */}
      <div className="dial-ring" style={{ marginTop: '-4px' }}>
        {coverArt ? (
          <img
            src={coverArt.uiPreviewUrl}
            alt=""
            decoding="async"
            loading="lazy"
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

export const TrackCard = memo(TrackCardComponent);
