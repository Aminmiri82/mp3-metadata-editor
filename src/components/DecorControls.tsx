import { useState, useRef, useCallback, useEffect } from 'react';
import { useKnob } from '../lib/useKnob';
import { sfxClick, sfxSlide } from '../lib/useSfx';

/* ── Button / knob definitions ──────────────────────── */

const FN_KEYS = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'] as const;

const TRANSPORT = [
  { id: 'rec', label: 'Rec', cls: 'transport-btn-rec', led: true },
  { id: 'overdub', label: 'Over Dub', cls: '' },
  { id: 'stop', label: 'Stop', cls: 'transport-btn-stop' },
  { id: 'play', label: 'Play', cls: 'transport-btn-play' },
] as const;

const QLINK_LABELS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;

const EDIT_BTNS = [
  { label: 'Erase', cls: 'micro-btn-red' },
  { label: 'Copy', cls: '' },
  { label: 'Paste', cls: '' },
  { label: 'Undo', cls: '' },
] as const;

const MODE_BTNS = [
  { label: 'Main', cls: '' },
  { label: 'Trim', cls: '' },
  { label: 'Program', cls: '' },
  { label: 'Song', cls: '' },
  { label: 'Step Edit', cls: '' },
] as const;

const FEATURE_BTNS = [
  { label: 'Full Level', cls: '' },
  { label: '16 Levels', cls: '' },
  { label: 'Note Repeat', cls: '' },
  { label: 'Tap Tempo', cls: '' },
  { label: 'Timing Correct', cls: '' },
  { label: 'Shift', cls: 'micro-btn-shift' },
] as const;

/* ── Labeled knob component ─────────────────────────── */
function LabeledKnob({ label, initialAngle }: { label: string; initialAngle: number }) {
  const knob = useKnob(initialAngle);
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="knob-small knob-interactive"
        style={{ transform: `rotate(${knob.angle}deg)` }}
        onMouseDown={knob.onMouseDown}
      />
      <span className="faceplate-label" style={{ fontSize: '0.38rem', lineHeight: 1 }}>
        {label}
      </span>
    </div>
  );
}

/* ── Labeled text button ────────────────────────────── */
function LabeledBtn({
  label,
  cls = '',
  active = false,
  onPress,
}: {
  label: string;
  cls?: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      className={`decor-labeled-btn ${cls} ${active ? 'decor-labeled-btn-active' : ''}`}
      onMouseDown={onPress}
    >
      {label}
    </button>
  );
}

/* ── Main component ─────────────────────────────────── */

export function DecorControls() {
  const [faderPos, setFaderPos] = useState(35);
  const [activeTransport, setActiveTransport] = useState<string | null>(null);
  const [pressedFn, setPressedFn] = useState<string | null>(null);
  const [pressedEdit, setPressedEdit] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState('Main');
  const [activeFeatures, setActiveFeatures] = useState<Set<string>>(new Set());

  const faderRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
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
    };
    const onUp = () => {
      dragging.current = false;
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

  const flashEdit = (label: string) => {
    sfxClick();
    setPressedEdit(label);
    setTimeout(() => setPressedEdit(null), 120);
  };

  const toggleFeature = (label: string) => {
    sfxClick();
    setActiveFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <>
      {/* ── Row 1: F-keys ────────────────────────────── */}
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

      {/* ── Row 2: Q-Link knobs + mode buttons ──────── */}
      <div className="flex items-center gap-3">
        <div className="flex items-end gap-2">
          {QLINK_LABELS.map((label, i) => (
            <LabeledKnob key={label} label={label} initialAngle={45 + i * 70} />
          ))}
        </div>
        <div className="flex flex-wrap gap-1 flex-1 justify-end">
          {MODE_BTNS.map((btn) => (
            <LabeledBtn
              key={btn.label}
              label={btn.label}
              active={activeMode === btn.label}
              onPress={() => { sfxClick(); setActiveMode(btn.label); }}
            />
          ))}
        </div>
      </div>

      {/* ── Row 3: Transport + edit buttons ────────── */}
      <div className="flex items-center gap-2">
        {TRANSPORT.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`transport-btn ${t.cls} ${activeTransport === t.id ? 'transport-active' : ''}`}
            onClick={() => handleTransport(t.id)}
          >
            {'led' in t && t.led && (
              <span
                className={`led ${activeTransport === 'rec' ? 'led-red led-blink' : 'led-red'}`}
                style={{ width: '5px', height: '5px' }}
              />
            )}
            {t.label}
          </button>
        ))}
        <div className="flex gap-1 ml-auto">
          {EDIT_BTNS.map((btn) => (
            <LabeledBtn
              key={btn.label}
              label={btn.label}
              cls={btn.cls}
              active={pressedEdit === btn.label}
              onPress={() => flashEdit(btn.label)}
            />
          ))}
        </div>
      </div>

      {/* ── Row 4: Fader + feature buttons ───────────── */}
      <div className="flex items-center gap-2">
        <span className="faceplate-label" style={{ fontSize: '0.42rem', flexShrink: 0 }}>
          Rec Vol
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
        <div className="flex items-center gap-1 flex-wrap">
          {FEATURE_BTNS.map((btn) => (
            <LabeledBtn
              key={btn.label}
              label={btn.label}
              cls={btn.cls}
              active={activeFeatures.has(btn.label)}
              onPress={() => toggleFeature(btn.label)}
            />
          ))}
        </div>
      </div>
    </>
  );
}
