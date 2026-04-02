import type { EasterEggDefinition, LedOverride } from '../easterEggs';

/* Trans flag: 5 stripes → 5 field LEDs (artist, album, albumArtist, genre, comment) */
const TRANS_COLORS = ['#5BCEFA', '#F5A9B8', '#FFFFFF', '#F5A9B8', '#5BCEFA'];
const FIELD_COUNT = 5;
const TRICKLE_STEP_MS = 500;
const FLASH_ON_MS = 150;
const FLASH_OFF_MS = 150;
const FLASH_COUNT = 3;
const HOLD_MS = 15_000;

function makeLed(color: string): LedOverride {
  return { color, glow: color };
}

export const transLedEgg: EasterEggDefinition = {
  id: 'trans-leds',

  checkTrigger(state) {
    return state.stickerClicks >= 7 && state.programModeActive && state.hasSelectedTrack;
  },

  activate(controls) {
    const timers: ReturnType<typeof setTimeout>[] = [];

    const schedule = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms));
    };

    let elapsed = 0;

    // Phase 1: Trickle down (~2.5s, 5 steps of 500ms)
    // Starts with bottom color (light blue) at top, pushes down
    for (let step = 0; step < FIELD_COUNT; step++) {
      const s = step;
      schedule(() => {
        const map = new Map<number, LedOverride>();
        for (let pos = 0; pos <= s; pos++) {
          const colorIdx = FIELD_COUNT - 1 - (s - pos);
          map.set(pos, makeLed(TRANS_COLORS[colorIdx]));
        }
        controls.setFieldLedOverrides(map);
      }, elapsed);
      elapsed += TRICKLE_STEP_MS;
    }

    // Final trans map
    const finalMap = new Map<number, LedOverride>();
    for (let i = 0; i < FIELD_COUNT; i++) {
      finalMap.set(i, makeLed(TRANS_COLORS[i]));
    }

    const whiteMap = new Map<number, LedOverride>();
    for (let i = 0; i < FIELD_COUNT; i++) {
      whiteMap.set(i, { color: '#FFFFFF', glow: '#FFFFFF' });
    }

    // Phase 2: 3 flashes
    for (let flash = 0; flash < FLASH_COUNT; flash++) {
      schedule(() => controls.setFieldLedOverrides(whiteMap), elapsed);
      elapsed += FLASH_ON_MS;
      schedule(() => controls.setFieldLedOverrides(finalMap), elapsed);
      elapsed += FLASH_OFF_MS;
    }

    // Phase 3: Hold
    elapsed += HOLD_MS;

    // Phase 4: Clean up
    schedule(() => {
      controls.setFieldLedOverrides(null);
      controls.done();
    }, elapsed);

    return () => {
      for (const t of timers) clearTimeout(t);
      controls.setFieldLedOverrides(null);
    };
  },
};
