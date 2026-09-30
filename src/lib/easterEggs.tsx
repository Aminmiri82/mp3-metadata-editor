import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { DpadDirection } from '../components/DecorControls';

/* ── Types ──────────────────────────────────────────── */

export type LedOverride = {
  color: string;
  glow?: string;
};

export type TriggerState = {
  stickerClicks: number;
  dpadSequence: DpadDirection[];
  programModeActive: boolean;
  hasSelectedTrack: boolean;
};

export type EggControls = {
  setFieldLedOverrides: (m: Map<number, LedOverride> | null) => void;
  setPadLedOverrides: (m: Map<number, LedOverride> | null) => void;
  done: () => void;
};

export type EasterEggDefinition = {
  id: string;
  checkTrigger: (state: TriggerState) => boolean;
  activate: (controls: EggControls) => () => void;
};

type EasterEggContextValue = {
  fieldLedOverrides: Map<number, LedOverride> | null;
  padLedOverrides: Map<number, LedOverride> | null;
  reportStickerClick: () => void;
  reportDpadPress: (dir: DpadDirection) => void;
  setProgramModeActive: (v: boolean) => void;
  setHasSelectedTrack: (v: boolean) => void;
};

const EasterEggContext = createContext<EasterEggContextValue | null>(null);

/* ── Egg registry — import eggs here ────────────────── */

import { prideLedEgg } from './eggs/pridePads';
import { transLedEgg } from './eggs/transLeds';

const EGGS: EasterEggDefinition[] = [prideLedEgg, transLedEgg];

/* ── Provider ───────────────────────────────────────── */

export function EasterEggProvider({ children }: { children: ReactNode }) {
  const [fieldLedOverrides, setFieldLedOverrides] = useState<Map<number, LedOverride> | null>(null);
  const [padLedOverrides, setPadLedOverrides] = useState<Map<number, LedOverride> | null>(null);

  const stickerClicks = useRef(0);
  const dpadSequence = useRef<DpadDirection[]>([]);
  const programModeActive = useRef(false);
  const hasSelectedTrack = useRef(false);
  const activeCleanup = useRef<(() => void) | null>(null);
  const activeEggId = useRef<string | null>(null);

  useEffect(() => () => { activeCleanup.current?.(); }, []);

  const tryActivate = useCallback(() => {
    if (activeEggId.current) return;

    const state: TriggerState = {
      stickerClicks: stickerClicks.current,
      dpadSequence: dpadSequence.current,
      programModeActive: programModeActive.current,
      hasSelectedTrack: hasSelectedTrack.current,
    };

    for (const egg of EGGS) {
      if (egg.checkTrigger(state)) {
        activeEggId.current = egg.id;
        stickerClicks.current = 0;
        dpadSequence.current = [];

        const deactivate = () => {
          activeEggId.current = null;
          activeCleanup.current = null;
        };

        const cleanup = egg.activate({
          setFieldLedOverrides,
          setPadLedOverrides,
          done: deactivate,
        });

        activeCleanup.current = () => {
          cleanup();
          deactivate();
        };
        break;
      }
    }
  }, []);

  const reportStickerClick = useCallback(() => {
    stickerClicks.current += 1;
    tryActivate();
  }, [tryActivate]);

  const reportDpadPress = useCallback((dir: DpadDirection) => {
    const seq = dpadSequence.current;
    seq.push(dir);
    if (seq.length > 10) seq.shift();
    tryActivate();
  }, [tryActivate]);

  const setProgramModeActiveCtx = useCallback((v: boolean) => {
    programModeActive.current = v;
  }, []);

  const setHasSelectedTrackCtx = useCallback((v: boolean) => {
    hasSelectedTrack.current = v;
  }, []);

  const value = useMemo(
    () => ({
      fieldLedOverrides,
      padLedOverrides,
      reportStickerClick,
      reportDpadPress,
      setProgramModeActive: setProgramModeActiveCtx,
      setHasSelectedTrack: setHasSelectedTrackCtx,
    }),
    [
      fieldLedOverrides,
      padLedOverrides,
      reportStickerClick,
      reportDpadPress,
      setProgramModeActiveCtx,
      setHasSelectedTrackCtx,
    ],
  );

  return (
    <EasterEggContext.Provider value={value}>
      {children}
    </EasterEggContext.Provider>
  );
}

/* ── Hook ───────────────────────────────────────────── */

export function useEasterEggs() {
  const ctx = useContext(EasterEggContext);
  if (!ctx) throw new Error('useEasterEggs must be used within EasterEggProvider');
  return ctx;
}

/* ── Warm LED style — incandescent bloom ────────────── */

export function warmLedStyle(override: LedOverride): React.CSSProperties {
  const c = override.color;
  const g = override.glow ?? c;
  return {
    background: `radial-gradient(circle at 45% 42%, ${c}, ${c}cc)`,
    boxShadow: [
      `0 0 3px 1px ${g}70`,   // tight inner glow
      `0 0 8px 2px ${g}40`,   // mid bloom
      `0 0 16px 4px ${g}20`,  // soft outer halo
    ].join(', '),
  };
}
