import type { EasterEggDefinition, LedOverride } from '../easterEggs';

const PRIDE_COLORS = ['#E40303', '#FF8C00', '#FFED00', '#008026', '#004DFF', '#750787'];
const PAD_COUNT = 16;
const FILL_INTERVAL_MS = 80;
const FLASH_ON_MS = 150;
const FLASH_OFF_MS = 150;
const FLASH_COUNT = 3;
const HOLD_MS = 10_000;

function makeLed(color: string): LedOverride {
  return { color, glow: color };
}

export const prideLedEgg: EasterEggDefinition = {
  id: 'pride-leds',

  checkTrigger(state) {
    const seq = state.dpadSequence;
    const konami = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right'];
    if (seq.length < konami.length) return false;
    const tail = seq.slice(-konami.length);
    return tail.every((dir, i) => dir === konami[i]);
  },

  activate(controls) {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const map = new Map<number, LedOverride>();

    const schedule = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms));
    };

    let elapsed = 0;

    // Phase 1: Fill pads one by one, cycling through pride colors
    for (let i = 0; i < PAD_COUNT; i++) {
      const idx = i;
      schedule(() => {
        map.set(idx, makeLed(PRIDE_COLORS[idx % PRIDE_COLORS.length]));
        controls.setPadLedOverrides(new Map(map));
      }, elapsed);
      elapsed += FILL_INTERVAL_MS;
    }

    // Build final + white maps
    const finalMap = new Map<number, LedOverride>();
    for (let i = 0; i < PAD_COUNT; i++) {
      finalMap.set(i, makeLed(PRIDE_COLORS[i % PRIDE_COLORS.length]));
    }

    const whiteMap = new Map<number, LedOverride>();
    for (let i = 0; i < PAD_COUNT; i++) {
      whiteMap.set(i, { color: '#FFFFFF', glow: '#FFFFFF' });
    }

    // Phase 2: 3 flashes
    for (let flash = 0; flash < FLASH_COUNT; flash++) {
      schedule(() => controls.setPadLedOverrides(whiteMap), elapsed);
      elapsed += FLASH_ON_MS;
      schedule(() => controls.setPadLedOverrides(finalMap), elapsed);
      elapsed += FLASH_OFF_MS;
    }

    // Phase 3: Hold
    elapsed += HOLD_MS;

    // Phase 4: Clean up
    schedule(() => {
      controls.setPadLedOverrides(null);
      controls.done();
    }, elapsed);

    return () => {
      for (const t of timers) clearTimeout(t);
      controls.setPadLedOverrides(null);
    };
  },
};
