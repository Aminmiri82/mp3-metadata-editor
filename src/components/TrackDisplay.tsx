import { useKnob } from '../lib/useKnob';
import { sfxClick } from '../lib/useSfx';
import type { TrackRecord } from '../lib/types';
import { Waveform } from './Waveform';

type TrackDisplayProps = {
  track: TrackRecord | null;
};

export function TrackDisplay({ track }: TrackDisplayProps) {
  const knobA = useKnob(180);
  const knobB = useKnob(90);

  if (!track) {
    return (
      <div
        className="lcd-screen flex flex-col items-center justify-center gap-3"
        style={{ padding: '20px', height: '100%', boxSizing: 'border-box' }}
      >
        <p className="lcd-value-dim" style={{ fontSize: '1.45rem', letterSpacing: '0.08em' }}>
          — NO TRACK —
        </p>
        <p className="lcd-label" style={{ fontSize: '1rem', opacity: 0.5 }}>
          TAP A PAD TO LOAD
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
    ['Track#', effective.trackNumber],
  ];

  return (
    <div
      className="lcd-screen flex flex-col"
      style={{ height: '100%', boxSizing: 'border-box', overflow: 'hidden' }}
    >
      {/* Top section: art + metadata side by side */}
      <div className="flex flex-1 min-h-0">
        {/* Cover art — 35% width */}
        <div
          style={{
            width: '35%',
            flexShrink: 0,
            position: 'relative',
            zIndex: 4,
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
                style={{ width: '100%', height: '100%', background: '#0a1a0a' }}
              >
                <span className="lcd-value-dim" style={{ fontSize: '0.95rem' }}>
                  NO ART
                </span>
              </div>
            )}
          </div>

          {/* Decorative controls */}
          <div className="flex items-center gap-2">
            <div
              className="knob-small knob-interactive"
              style={{ transform: `rotate(${knobA.angle}deg)` }}
              onMouseDown={knobA.onMouseDown}
            />
            <div
              className="knob-small knob-interactive"
              style={{ transform: `rotate(${knobB.angle}deg)` }}
              onMouseDown={knobB.onMouseDown}
            />
            <div className="flex gap-1 ml-1">
              <button type="button" className="micro-btn" onMouseDown={sfxClick} />
              <button type="button" className="micro-btn-red micro-btn" onMouseDown={sfxClick} />
            </div>
          </div>
        </div>

        {/* Metadata — old-school LCD readout */}
        <div
          className="flex-1 min-w-0 flex flex-col overflow-y-auto"
          style={{
            position: 'relative',
            zIndex: 4,
            padding: '14px 16px 14px 0',
            gap: '2px',
            scrollbarWidth: 'none',
          }}
        >
          {fields.map(([label, val]) => (
            <div key={label} className="flex items-baseline gap-2 min-w-0">
              <span
                className="lcd-label"
                style={{
                  fontSize: '0.95rem',
                  flexShrink: 0,
                  width: '78px',
                }}
              >
                {label}
              </span>
              <span
                className={`truncate ${val ? 'lcd-value' : 'lcd-value-dim'}`}
                style={{ fontSize: '1.38rem', lineHeight: 1.25, flex: 1, minWidth: 0 }}
              >
                {val || '—'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Waveform at bottom */}
      <div
        style={{
          flexShrink: 0,
          padding: '6px 14px 10px',
          position: 'relative',
          zIndex: 4,
          borderTop: '1px solid #1a2a1a',
        }}
      >
        <Waveform file={track.file} color="#3a6a3a" height={28} />
      </div>
    </div>
  );
}
