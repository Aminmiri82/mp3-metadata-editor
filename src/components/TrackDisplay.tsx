import type { TrackRecord } from '../lib/types';

type TrackDisplayProps = {
  track: TrackRecord | null;
};

export function TrackDisplay({ track }: TrackDisplayProps) {
  if (!track) {
    return (
      <div
        className="lcd-panel flex flex-col items-center justify-center gap-3"
        style={{ padding: '20px', minHeight: '180px' }}
      >
        <p
          className="lcd-amber"
          style={{ fontSize: '0.7rem', letterSpacing: '0.25em', textTransform: 'uppercase' }}
        >
          — No Track —
        </p>
        <p className="lcd-text" style={{ fontSize: '0.58rem', opacity: 0.4 }}>
          Tap a pad to load
        </p>
      </div>
    );
  }

  const { effective, original } = track;
  const title = effective.title || original.fileName.replace(/\.mp3$/i, '');

  return (
    <div className="lcd-panel flex flex-col gap-3" style={{ padding: '20px' }}>
      <p
        className="lcd-amber"
        style={{
          fontSize: '0.5rem',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          position: 'relative',
          zIndex: 1,
        }}
      >
        Now Viewing
      </p>
      <p
        className="lcd-text font-bold truncate"
        style={{ fontSize: '1.05rem', position: 'relative', zIndex: 1 }}
      >
        {title}
      </p>

      <div
        className="flex gap-4 items-start"
        style={{ position: 'relative', zIndex: 1, flex: 1 }}
      >
        {/* Cover art — large vinyl circle */}
        {effective.coverArt ? (
          <img
            src={effective.coverArt.previewUrl}
            alt={title}
            className="art-vinyl object-cover flex-shrink-0"
            style={{ width: '100px', height: '100px' }}
          />
        ) : (
          <div
            className="art-vinyl flex-shrink-0 flex items-center justify-center"
            style={{ width: '100px', height: '100px', background: '#0a1520' }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.42rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#2a4a5a',
              }}
            >
              No Art
            </span>
          </div>
        )}

        {/* Metadata grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 flex-1 overflow-hidden">
          {(
            [
              ['Artist', effective.artist],
              ['Album', effective.album],
              ['Year', effective.year],
              ['Genre', effective.genre],
              ['Track', effective.trackNumber],
              ['Disc', effective.discNumber],
              ['Alb. Artist', effective.albumArtist],
              ['Comment', effective.comment],
            ] as [string, string][]
          ).map(([key, val]) => (
            <div key={key} className="overflow-hidden">
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.42rem',
                  color: '#4a7a8a',
                  textTransform: 'uppercase',
                  letterSpacing: '0.15em',
                  display: 'block',
                }}
              >
                {key}
              </span>
              <span className="lcd-text block truncate" style={{ fontSize: '0.62rem' }}>
                {val || '—'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
