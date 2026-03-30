import type { TrackRecord } from '../lib/types';

type TrackDisplayProps = {
  track: TrackRecord | null;
};

export function TrackDisplay({ track }: TrackDisplayProps) {
  if (!track) {
    return (
      <div
        className="lcd-panel flex flex-col items-center justify-center gap-2"
        style={{ padding: '16px 20px', height: '100%', boxSizing: 'border-box' }}
      >
        <p
          className="lcd-amber"
          style={{ fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase' }}
        >
          — No Track —
        </p>
        <p className="lcd-text" style={{ fontSize: '0.5rem', opacity: 0.4 }}>
          Tap a pad to load
        </p>
      </div>
    );
  }

  const { effective, original } = track;
  const title = effective.title || original.fileName.replace(/\.mp3$/i, '');

  return (
    <div
      className="lcd-panel flex gap-4 items-center"
      style={{ padding: '14px 18px', height: '100%', boxSizing: 'border-box' }}
    >
      {/* Cover art vinyl circle */}
      <div style={{ flexShrink: 0, position: 'relative', zIndex: 2 }}>
        {effective.coverArt ? (
          <img
            src={effective.coverArt.previewUrl}
            alt={title}
            className="art-vinyl object-cover"
            style={{ width: '72px', height: '72px' }}
          />
        ) : (
          <div
            className="art-vinyl flex items-center justify-center"
            style={{ width: '72px', height: '72px', background: '#0a1520' }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.36rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#2a4a5a',
              }}
            >
              No Art
            </span>
          </div>
        )}
      </div>

      {/* Track info + metadata */}
      <div className="flex-1 min-w-0 overflow-hidden" style={{ position: 'relative', zIndex: 2 }}>
        <p
          className="lcd-amber"
          style={{
            fontSize: '0.42rem',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginBottom: '2px',
          }}
        >
          Now Viewing
        </p>
        <p
          className="lcd-text font-bold truncate"
          style={{ fontSize: '1rem', fontWeight: 900, lineHeight: 1.2, marginBottom: '8px' }}
        >
          {title}
        </p>

        <div className="flex gap-4 flex-wrap overflow-hidden">
          {(
            [
              ['Artist', effective.artist],
              ['Album', effective.album],
              ['Year', effective.year],
              ['Genre', effective.genre],
            ] as [string, string][]
          ).map(([key, val]) => (
            <div key={key} className="overflow-hidden" style={{ maxWidth: '120px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.36rem',
                  color: '#4a7a8a',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  display: 'block',
                  lineHeight: 1,
                }}
              >
                {key}
              </span>
              <span className="lcd-text block truncate" style={{ fontSize: '0.54rem', lineHeight: 1.5 }}>
                {val || '—'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
