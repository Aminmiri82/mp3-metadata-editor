import { useEffect, useRef, useState } from 'react';

type WaveformProps = {
  file: File;
  color?: string;
  height?: number;
};

let audioCtx: AudioContext | null = null;
function getAudioContext() {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

const cache = new Map<string, number[]>();

async function extractPeaks(file: File, buckets: number): Promise<number[]> {
  const key = `${file.name}-${file.size}-${buckets}`;
  if (cache.has(key)) return cache.get(key)!;

  const ctx = getAudioContext();
  const arrayBuf = await file.arrayBuffer();
  const audioBuf = await ctx.decodeAudioData(arrayBuf);
  const raw = audioBuf.getChannelData(0);
  const step = Math.floor(raw.length / buckets);
  const rms: number[] = [];

  for (let i = 0; i < buckets; i++) {
    let sum = 0;
    const start = i * step;
    const end = Math.min(start + step, raw.length);
    for (let j = start; j < end; j++) {
      sum += raw[j] * raw[j];
    }
    rms.push(Math.sqrt(sum / (end - start)));
  }

  const maxRms = Math.max(...rms) || 1;
  const peaks = rms.map((v) => Math.pow(v / maxRms, 0.65));

  cache.set(key, peaks);
  return peaks;
}

export function Waveform({ file, color = '#3a6a3a', height = 32 }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [peaks, setPeaks] = useState<number[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPeaks(null);
    extractPeaks(file, 120).then((p) => {
      if (!cancelled) setPeaks(p);
    });
    return () => { cancelled = true; };
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !peaks) return;

    const dpr = window.devicePixelRatio || 1;
    const w = container.clientWidth;
    const h = height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const barW = w / peaks.length;
    const mid = h / 2;

    ctx.fillStyle = color;
    for (let i = 0; i < peaks.length; i++) {
      const barH = Math.max(1, peaks[i] * mid * 0.85);
      const x = i * barW;
      ctx.fillRect(x, mid - barH, Math.max(1, barW - 0.5), barH * 2);
    }
  }, [peaks, color, height]);

  return (
    <div ref={containerRef} style={{ width: '100%', height, position: 'relative', zIndex: 4 }}>
      {peaks ? (
        <canvas ref={canvasRef} style={{ display: 'block' }} />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: '"VT323Local", monospace',
              fontSize: '0.95rem',
              color: '#1e3a1e',
            }}
          >
            DECODING...
          </span>
        </div>
      )}
    </div>
  );
}
