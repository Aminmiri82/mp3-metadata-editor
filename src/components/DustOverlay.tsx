import { useEffect, useRef } from 'react';

/* ── Seeded PRNG (mulberry32) ───────────────────────── */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Speck = { x: number; y: number; size: number; opacity: number };

function generateDust(w: number, h: number): Speck[] {
  const rand = mulberry32(42);
  const specks: Speck[] = [];

  const speck = (x: number, y: number, opRange: [number, number]) => {
    specks.push({
      x: x + (rand() - 0.5) * 2,
      y: y + (rand() - 0.5) * 2,
      size: rand() < 0.7 ? 1 : 2,
      opacity: opRange[0] + rand() * (opRange[1] - opRange[0]),
    });
  };

  // Panel seam positions (from chassis.css background gradients)
  const seamX = w * 0.565;
  const seamY = h * 0.4;
  const pad = { top: 16, right: 20, bottom: 20, left: 20 };

  // Pass 1: Vertical seam dust
  for (let i = 0; i < 250; i++) {
    const y = pad.top + rand() * (h - pad.top - pad.bottom);
    const spread = (rand() - 0.5) * 14;
    speck(seamX + spread, y, [0.03, 0.07]);
  }

  // Pass 2: Horizontal seam dust
  for (let i = 0; i < 250; i++) {
    const x = pad.left + rand() * (w - pad.left - pad.right);
    const spread = (rand() - 0.5) * 14;
    speck(x, seamY + spread, [0.03, 0.07]);
  }

  // Pass 3: Seam intersection cluster
  for (let i = 0; i < 60; i++) {
    speck(seamX + (rand() - 0.5) * 20, seamY + (rand() - 0.5) * 20, [0.04, 0.09]);
  }

  // Pass 4: Corner dust
  const corners = [
    [pad.left + 10, pad.top + 10],
    [w - pad.right - 10, pad.top + 10],
    [pad.left + 10, h - pad.bottom - 10],
    [w - pad.right - 10, h - pad.bottom - 10],
  ];
  for (const [cx, cy] of corners) {
    for (let i = 0; i < 40; i++) {
      speck(cx + (rand() - 0.5) * 30, cy + (rand() - 0.5) * 30, [0.02, 0.06]);
    }
  }

  // Pass 5: Screw dust rings
  const screws = [
    [12.5, 12.5],
    [w - 12.5, 12.5],
    [12.5, h - 12.5],
    [w - 12.5, h - 12.5],
  ];
  for (const [sx, sy] of screws) {
    for (let i = 0; i < 20; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 6 + rand() * 8;
      speck(sx + Math.cos(angle) * radius, sy + Math.sin(angle) * radius, [0.03, 0.07]);
    }
  }

  // Pass 6: Ambient scatter
  for (let i = 0; i < 60; i++) {
    speck(rand() * w, rand() * h, [0.015, 0.035]);
  }

  return specks;
}

export function DustOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let timer: ReturnType<typeof setTimeout>;

    const draw = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const dpr = window.devicePixelRatio || 1;

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const specks = generateDust(w, h);
      for (const s of specks) {
        ctx.fillStyle = `rgba(200, 190, 170, ${s.opacity})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
    };

    draw();

    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(draw, 200);
    });
    ro.observe(parent);

    return () => {
      ro.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 5,
      }}
    />
  );
}
