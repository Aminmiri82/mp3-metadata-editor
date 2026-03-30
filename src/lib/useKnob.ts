import { useCallback, useEffect, useRef, useState } from 'react';
import { sfxTick } from './useSfx';

const TICK_INTERVAL = 8; // degrees between ticks

export function useKnob(initialAngle: number) {
  const [angle, setAngle] = useState(initialAngle);
  const drag = useRef<{ startY: number; startAngle: number } | null>(null);
  const lastTickAngle = useRef(initialAngle);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!drag.current) return;
      const delta = drag.current.startY - e.clientY;
      const next = drag.current.startAngle + delta * 2;
      setAngle(next);

      // Fire tick sound every TICK_INTERVAL degrees of rotation
      if (Math.abs(next - lastTickAngle.current) >= TICK_INTERVAL) {
        lastTickAngle.current = next;
        sfxTick();
      }
    };
    const onUp = () => {
      drag.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      drag.current = { startY: e.clientY, startAngle: angle };
      lastTickAngle.current = angle;
    },
    [angle]
  );

  return { angle, onMouseDown };
}
