import { useEffect, useRef, useState } from 'react';
import type { BatchDefaults, CatalogTerminalHandle, DisplayMode, TrackRecord } from '../lib/types';
import type { AudioEngine } from '../lib/audioEngine';
import { Waveform } from './Waveform';
import { CatalogTerminal } from './CatalogTerminal';
import { PerformanceDisplay } from './PerformanceDisplay';

type TrackDisplayProps = {
  track: TrackRecord | null;
  tracks: TrackRecord[];
  displayMode: DisplayMode;
  onCatalogApply: (defaults: Partial<BatchDefaults>, titleMap: Map<string, string>) => void;
  onCatalogExit: () => void;
  catalogRef: React.RefObject<CatalogTerminalHandle | null>;
  engine?: AudioEngine;
  playbackState?: 'stopped' | 'playing' | 'paused';
  isRecording?: boolean;
  currentTime?: number;
  duration?: number;
};

type BootStage = 'dark' | 'flicker' | 'init' | 'ready' | 'done';

let booted = false;

/* ── Simulated LCD bar meter ────────────────────────── */
function LcdMeter({ level, segments = 8 }: { level: number; segments?: number }) {
  return (
    <div className="flex gap-px" style={{ height: '10px' }}>
      {Array.from({ length: segments }, (_, i) => {
        const filled = i < Math.round(level * segments);
        const isHot = i >= segments - 2;
        return (
          <div
            key={i}
            style={{
              width: '5px',
              height: '100%',
              borderRadius: '1px',
              background: filled
                ? isHot ? '#7a6a2a' : '#3a7a3a'
                : '#0e1e0e',
              boxShadow: filled
                ? isHot
                  ? '0 0 3px rgba(122,106,42,0.4)'
                  : '0 0 2px rgba(58,122,58,0.3)'
                : 'none',
              transition: 'background 120ms ease',
            }}
          />
        );
      })}
    </div>
  );
}

/* ── Animated level meter that shifts over time ─────── */
function AnimatedMeter({ label, baseLevel }: { label: string; baseLevel: number }) {
  const [level, setLevel] = useState(baseLevel);

  useEffect(() => {
    const id = setInterval(() => {
      setLevel(baseLevel + (Math.random() - 0.5) * 0.25);
    }, 300);
    return () => clearInterval(id);
  }, [baseLevel]);

  return (
    <div className="flex items-center gap-1">
      <span className="lcd-label" style={{ fontSize: '0.7rem', width: '14px', textAlign: 'right' }}>
        {label}
      </span>
      <LcdMeter level={Math.max(0, Math.min(1, level))} />
    </div>
  );
}

export function TrackDisplay({ track, tracks, displayMode, onCatalogApply, onCatalogExit, catalogRef, engine, playbackState, isRecording, currentTime, duration }: TrackDisplayProps) {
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

  if (displayMode === 'catalog') {
    return (
      <div
        className="lcd-screen flex flex-col"
        style={{ height: '100%', boxSizing: 'border-box', overflow: 'hidden' }}
      >
        {/* Status bar */}
        <div
          className="flex items-center justify-between"
          style={{
            padding: '6px 14px 4px',
            borderBottom: '1px solid #0e1e0e',
            flexShrink: 0,
            position: 'relative',
            zIndex: 4,
          }}
        >
          <span className="lcd-label" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>
            CATALOG
          </span>
          <span className="lcd-value" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
          </span>
          <span className="lcd-label" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
            {tracks.length} FILES
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <CatalogTerminal
            ref={catalogRef}
            tracks={tracks}
            onApply={onCatalogApply}
            onExit={onCatalogExit}
          />
        </div>
      </div>
    );
  }

  if (displayMode === 'performance' && engine) {
    return (
      <PerformanceDisplay
        track={track}
        tracks={tracks}
        engine={engine}
        playbackState={playbackState ?? 'stopped'}
        isRecording={isRecording ?? false}
        currentTime={currentTime ?? 0}
        duration={duration ?? 0}
      />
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
      {/* Status bar — like an MPC's top status line */}
      <div
        className="flex items-center justify-between"
        style={{
          padding: '6px 14px 4px',
          borderBottom: '1px solid #0e1e0e',
          flexShrink: 0,
          position: 'relative',
          zIndex: 4,
        }}
      >
        <span className="lcd-label" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>
          {displayMode.toUpperCase()}
        </span>
        <span className="lcd-value" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
          001.01.000
        </span>
        <span className="lcd-label" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
          SEQ:01
        </span>
      </div>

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
            padding: '10px 14px',
            boxSizing: 'border-box',
            gap: '8px',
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

          {/* Level meters — these belong on-screen */}
          <div className="flex flex-col gap-1" style={{ width: '100%' }}>
            <AnimatedMeter label="L" baseLevel={0.65} />
            <AnimatedMeter label="R" baseLevel={0.58} />
          </div>
        </div>

        {/* Metadata — old-school LCD readout */}
        <div
          className="flex-1 min-w-0 flex flex-col overflow-y-auto"
          style={{
            position: 'relative',
            zIndex: 4,
            padding: '10px 16px 10px 0',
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

          {/* Playback time + file info — bottom of metadata area */}
          <div
            style={{
              marginTop: 'auto',
              paddingTop: '6px',
              borderTop: '1px solid #0e1e0e',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="lcd-value" style={{ fontSize: '1.1rem', letterSpacing: '0.06em' }}>
              00:00.00
            </span>
            <span className="lcd-label" style={{ fontSize: '0.68rem', opacity: 0.6, letterSpacing: '0.08em' }}>
              {(track.file.size ? (track.file.size / 1024 / 1024).toFixed(1) + 'MB' : 'MP3')}
            </span>
          </div>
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
