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

const peakCache = new Map<string, number[]>();
const pendingPeakCache = new Map<string, Promise<number[]>>();

function getWaveformCacheKey(file: File, buckets: number) {
  return `${file.name}-${file.size}-${file.lastModified}-${buckets}`;
}

async function extractPeaks(file: File, buckets: number): Promise<number[]> {
  const key = getWaveformCacheKey(file, buckets);
  const cachedPeaks = peakCache.get(key);
  if (cachedPeaks) return cachedPeaks;

  const pendingPeaks = pendingPeakCache.get(key);
  if (pendingPeaks) return pendingPeaks;

  const work = (async () => {
    const ctx = getAudioContext();
    const arrayBuf = await file.arrayBuffer();
    const audioBuf = await ctx.decodeAudioData(arrayBuf);
    const raw = audioBuf.getChannelData(0);
    const step = Math.max(1, Math.floor(raw.length / buckets));
    const rms: number[] = [];

    for (let i = 0; i < buckets; i++) {
      let sum = 0;
      const start = i * step;
      const end = Math.min(start + step, raw.length);
      for (let j = start; j < end; j++) {
        sum += raw[j] * raw[j];
      }
      const sampleCount = Math.max(1, end - start);
      rms.push(Math.sqrt(sum / sampleCount));
    }

    const maxRms = Math.max(...rms) || 1;
    const peaks = rms.map((v) => Math.pow(v / maxRms, 0.65));

    peakCache.set(key, peaks);
    return peaks;
  })();

  pendingPeakCache.set(key, work);

  try {
    return await work;
  } finally {
    pendingPeakCache.delete(key);
  }
}

function scheduleWaveformWork(callback: () => void) {
  const requestIdle =
    typeof window !== 'undefined'
      ? (window as Window & {
          requestIdleCallback?: (cb: IdleRequestCallback, options?: IdleRequestOptions) => number;
        }).requestIdleCallback
      : undefined;

  if (requestIdle) {
    const id = requestIdle(() => callback(), { timeout: 250 });
    return () => {
      if (typeof window !== 'undefined') {
        window.cancelIdleCallback?.(id);
      }
    };
  }

  const timeoutId = window.setTimeout(callback, 32);
  return () => window.clearTimeout(timeoutId);
}

export function Waveform({ file, color = '#3a6a3a', height = 32 }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [peaks, setPeaks] = useState<number[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPeaks(null);

    const cancelScheduledWork = scheduleWaveformWork(() => {
      extractPeaks(file, 120).then((p) => {
        if (!cancelled) setPeaks(p);
      });
    });

    return () => {
      cancelled = true;
      cancelScheduledWork();
    };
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
