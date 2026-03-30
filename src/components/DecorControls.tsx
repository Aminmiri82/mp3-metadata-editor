import { useState, useRef, useCallback, useEffect } from 'react';
import { sfxClick, sfxSlide, sfxTick } from '../lib/useSfx';

const FN_KEYS = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'] as const;

const TRANSPORT = [
  { id: 'rec', label: 'Rec', cls: 'transport-btn-rec', led: true },
  { id: 'play', label: 'Play', cls: 'transport-btn-play' },
  { id: 'stop', label: 'Stop', cls: 'transport-btn-stop' },
  { id: 'overdub', label: 'Overdub', cls: '' },
] as const;

export function DecorControls() {
  const [faderPos, setFaderPos] = useState(35);
  const [activeTransport, setActiveTransport] = useState<string | null>(null);
  const [pressedFn, setPressedFn] = useState<string | null>(null);
  const [pressedMicro, setPressedMicro] = useState<number | null>(null);
  const [knobAngles, setKnobAngles] = useState([220, 140]);

  const faderRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const knobDrag = useRef<{ idx: number; startY: number; startAngle: number } | null>(null);
  const lastTickAngle = useRef(0);
  const lastSlidePos = useRef(35);

  const handleFaderMove = useCallback((clientX: number) => {
    const track = faderRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setFaderPos(pct);
    if (Math.abs(pct - lastSlidePos.current) >= 3) {
      lastSlidePos.current = pct;
      sfxSlide();
    }
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (dragging.current) handleFaderMove(e.clientX);
      if (knobDrag.current) {
        const delta = knobDrag.current.startY - e.clientY;
        const nextAngle = knobDrag.current.startAngle + delta * 2;
        setKnobAngles((prev) => {
          const next = [...prev];
          next[knobDrag.current!.idx] = nextAngle;
          return next;
        });
        if (Math.abs(nextAngle - lastTickAngle.current) >= 8) {
          lastTickAngle.current = nextAngle;
          sfxTick();
        }
      }
    };
    const onUp = () => {
      dragging.current = false;
      knobDrag.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [handleFaderMove]);

  const handleTransport = (id: string) => {
    sfxClick();
    if (id === 'stop') {
      setActiveTransport(null);
    } else {
      setActiveTransport((prev) => (prev === id ? null : id));
    }
  };

  const flashFn = (key: string) => {
    sfxClick();
    setPressedFn(key);
    setTimeout(() => setPressedFn(null), 150);
  };

  const flashMicro = (idx: number) => {
    sfxClick();
    setPressedMicro(idx);
    setTimeout(() => setPressedMicro(null), 120);
  };

  return (
    <>
      {/* Function keys F1–F6 */}
      <div className="flex gap-1">
        {FN_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`fn-key ${pressedFn === key ? 'fn-key-active' : ''}`}
            data-label={key}
            onMouseDown={() => flashFn(key)}
          />
        ))}
      </div>

      {/* Transport controls + knobs */}
      <div className="flex items-center gap-2">
        {TRANSPORT.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`transport-btn ${t.cls} ${activeTransport === t.id ? 'transport-active' : ''}`}
            onClick={() => handleTransport(t.id)}
          >
            {t.led && (
              <span
                className={`led ${activeTransport === 'rec' ? 'led-red led-blink' : 'led-red'}`}
                style={{ width: '5px', height: '5px' }}
              />
            )}
            {t.label}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {knobAngles.map((angle, i) => (
            <div
              key={i}
              className="knob-small knob-interactive"
              style={{ transform: `rotate(${angle}deg)` }}
              onMouseDown={(e) => {
                knobDrag.current = { idx: i, startY: e.clientY, startAngle: angle };
                lastTickAngle.current = angle;
              }}
            />
          ))}
        </div>
      </div>

      {/* Fader + micro buttons row */}
      <div className="flex items-center gap-2">
        <span className="faceplate-label" style={{ fontSize: '0.5rem', flexShrink: 0 }}>
          Level
        </span>
        <div
          ref={faderRef}
          className="fader-track fader-interactive"
          onMouseDown={(e) => {
            dragging.current = true;
            handleFaderMove(e.clientX);
          }}
        >
          <div
            className="fader-thumb"
            style={{ left: `calc(${faderPos}% - 12px)` }}
          />
        </div>
        <div className="flex gap-1 ml-1">
          {['micro-btn-red', 'micro-btn-green', '', ''].map((cls, i) => (
            <button
              key={i}
              type="button"
              className={`micro-btn ${cls} ${pressedMicro === i ? 'micro-btn-active' : ''}`}
              onMouseDown={() => flashMicro(i)}
            />
          ))}
        </div>
      </div>
    </>
  );
}
