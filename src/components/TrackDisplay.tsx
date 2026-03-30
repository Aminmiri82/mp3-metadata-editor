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
          style={{ fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase' }}
        >
          — No Track —
        </p>
        <p className="lcd-text" style={{ fontSize: '0.6rem', opacity: 0.4 }}>
          Tap a pad to load
        </p>
      </div>
    );
  }

  const { effective, original } = track;
  const title = effective.title || original.fileName.replace(/\.mp3$/i, '');

  const fields: [string, string][] = [
    ['Title', title],
    ['Artist', effective.artist],
    ['Album', effective.album],
    ['Genre', effective.genre],
    ['Year', effective.year],
    ['Track', effective.trackNumber],
    ['Disc', effective.discNumber],
    ['Alb. Artist', effective.albumArtist],
  ];

  return (
    <div
      className="lcd-panel flex"
      style={{ height: '100%', boxSizing: 'border-box', overflow: 'hidden' }}
    >
      {/* Cover art — 35% width */}
      <div
        style={{
          width: '35%',
          flexShrink: 0,
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '14px',
          boxSizing: 'border-box',
          gap: '10px',
        }}
      >
        <div style={{ width: '100%', aspectRatio: '1', position: 'relative' }}>
          {effective.coverArt ? (
            <img
              src={effective.coverArt.previewUrl}
              alt={title}
              className="art-vinyl object-cover"
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          ) : (
            <div
              className="art-vinyl flex items-center justify-center"
              style={{ width: '100%', height: '100%', background: '#0a1520' }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.5rem',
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

        {/* Decorative controls */}
        <div className="flex items-center gap-2">
          <div className="knob-small" />
          <div className="knob-small" />
          <div className="flex gap-1 ml-1">
            <div className="micro-btn" />
            <div className="micro-btn-red micro-btn" />
          </div>
        </div>
      </div>

      {/* Metadata — label: value on same line */}
      <div
        className="flex-1 min-w-0 flex flex-col overflow-y-auto"
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '14px 16px 14px 0',
          gap: '5px',
          scrollbarWidth: 'none',
        }}
      >
        {fields.map(([label, val]) => (
          <div key={label} className="flex items-baseline gap-2 min-w-0">
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.65rem',
                color: '#4a7a8a',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                flexShrink: 0,
                width: '80px',
              }}
            >
              {label}
            </span>
            <span className="lcd-text truncate" style={{ fontSize: '0.95rem', lineHeight: 1.5, flex: 1, minWidth: 0 }}>
              {val || '—'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
