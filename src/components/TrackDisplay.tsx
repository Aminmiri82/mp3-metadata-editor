import { useEffect, useRef, useState } from 'react';
import { useKnob } from '../lib/useKnob';
import { sfxClick } from '../lib/useSfx';
import type { TrackRecord } from '../lib/types';
import { Waveform } from './Waveform';

type TrackDisplayProps = {
  track: TrackRecord | null;
};

type BootStage = 'dark' | 'flicker' | 'init' | 'ready' | 'done';

let booted = false;

export function TrackDisplay({ track }: TrackDisplayProps) {
  const knobA = useKnob(180);
  const knobB = useKnob(90);
  const [boot, setBoot] = useState<BootStage>(() => (booted ? 'done' : 'dark'));

  useEffect(() => {
    if (booted) return;
    booted = true;

    setTimeout(() => setBoot('flicker'), 300);
    setTimeout(() => setBoot('init'), 600);
    setTimeout(() => setBoot('ready'), 1400);
    setTimeout(() => setBoot('done'), 2000);
  }, []);

  // Boot sequence screens
  if (boot !== 'done') {
    return (
      <div
        className="lcd-screen flex flex-col items-center justify-center gap-3"
        style={{ padding: '20px', height: '100%', boxSizing: 'border-box' }}
      >
        {boot === 'dark' && (
          <div style={{ opacity: 0 }} />
        )}
        {boot === 'flicker' && (
          <div className="lcd-boot-flicker" style={{ position: 'absolute', inset: 0, zIndex: 5 }} />
        )}
        {boot === 'init' && (
          <p className="lcd-value-dim lcd-boot-fadein" style={{ fontSize: '1.1rem', letterSpacing: '0.12em' }}>
            INITIALIZING...
          </p>
        )}
        {boot === 'ready' && (
          <p className="lcd-value lcd-boot-fadein" style={{ fontSize: '1.1rem', letterSpacing: '0.12em' }}>
            SYSTEM READY
          </p>
        )}
      </div>
    );
  }

  if (!track) {
    return (
      <div
        className="lcd-screen flex flex-col items-center justify-center gap-3 lcd-boot-fadein"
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
              <LcdMarquee
                text={val || '—'}
                dim={!val}
              />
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

/* ── LCD Marquee — scrolls text that overflows ─────── */

const MARQUEE_GAP = '   \u00b7   ';
const SCROLL_SPEED = 40; // px per second

function LcdMarquee({ text, dim }: { text: string; dim: boolean }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState(0); // 0 = no scroll

  useEffect(() => {
    const check = () => {
      const el = outerRef.current;
      if (!el) return;
      if (el.scrollWidth > el.clientWidth) {
        setDuration(el.scrollWidth / SCROLL_SPEED);
      } else {
        setDuration(0);
      }
    };

    // Check immediately and again after font load
    check();
    const t1 = setTimeout(check, 100);
    const t2 = setTimeout(check, 500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [text]);

  const cls = dim ? 'lcd-value-dim' : 'lcd-value';
  const scrolling = duration > 0;

  return (
    <div
      ref={outerRef}
      style={{
        flex: 1,
        minWidth: 0,
        overflow: 'hidden',
        ...(scrolling
          ? { maskImage: 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)' }
          : {}),
      }}
    >
      <span
        className={cls}
        style={{
          fontSize: '1.38rem',
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
          display: 'inline-block',
          ...(scrolling
            ? { animation: `lcd-marquee ${duration}s linear infinite` }
            : {}),
        }}
      >
        {text}
        {scrolling && (
          <>
            {MARQUEE_GAP}
            {text}
            {MARQUEE_GAP}
          </>
        )}
      </span>
    </div>
  );
}
