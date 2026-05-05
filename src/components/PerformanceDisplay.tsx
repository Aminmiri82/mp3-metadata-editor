import { useEffect, useRef, useState, useCallback } from 'react';
import type { TrackRecord } from '../lib/types';
import type { AudioEngine } from '../lib/audioEngine';

type PerformanceDisplayProps = {
  track: TrackRecord | null;
  tracks: TrackRecord[];
  engine: AudioEngine;
  playbackState: 'stopped' | 'playing' | 'paused';
  isRecording: boolean;
  currentTime: number;
  duration: number;
};

/* ── Helpers ──────────────────────────────────────── */

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
}

/* ── Interactive waveform with playhead + seek ────── */

const BUCKETS = 200;
const peakCache = new Map<string, number[]>();

async function extractPeaks(file: File): Promise<number[]> {
  const key = `${file.name}-${file.size}-${BUCKETS}`;
  if (peakCache.has(key)) return peakCache.get(key)!;

  const ctx = new AudioContext();
  const arrayBuf = await file.arrayBuffer();
  const audioBuf = await ctx.decodeAudioData(arrayBuf);
  const raw = audioBuf.getChannelData(0);
  const step = Math.floor(raw.length / BUCKETS);
  const rms: number[] = [];

  for (let i = 0; i < BUCKETS; i++) {
    let sum = 0;
    const start = i * step;
    const end = Math.min(start + step, raw.length);
    for (let j = start; j < end; j++) sum += raw[j] * raw[j];
    rms.push(Math.sqrt(sum / (end - start)));
  }

  const maxRms = Math.max(...rms) || 1;
  const peaks = rms.map((v) => Math.pow(v / maxRms, 0.65));
  peakCache.set(key, peaks);
  await ctx.close();
  return peaks;
}

function InteractiveWaveform({
  file,
  currentTime,
  duration,
  onSeek,
}: {
  file: File;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [peaks, setPeaks] = useState<number[] | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setPeaks(null);
    extractPeaks(file).then((p) => {
      if (!cancelled) setPeaks(p);
    });
    return () => { cancelled = true; };
  }, [file]);

  const progress = duration > 0 ? currentTime / duration : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !peaks) return;

    const dpr = window.devicePixelRatio || 1;
    const w = container.clientWidth;
    const h = 64;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const barW = w / peaks.length;
    const mid = h / 2;
    const playedIdx = Math.floor(progress * peaks.length);

    for (let i = 0; i < peaks.length; i++) {
      const barH = Math.max(1, peaks[i] * mid * 0.85);
      const x = i * barW;
      ctx.fillStyle = i <= playedIdx ? '#8aba7a' : '#1e3a1e';
      ctx.fillRect(x, mid - barH, Math.max(1, barW - 0.5), barH * 2);
    }

    const playheadX = progress * w;
    ctx.fillStyle = '#c4a44a';
    ctx.fillRect(playheadX - 1, 0, 2, h);
    ctx.fillStyle = 'rgba(196, 164, 74, 0.3)';
    ctx.fillRect(playheadX - 3, 0, 6, h);
  }, [peaks, progress]);

  const handleSeekFromEvent = useCallback(
    (clientX: number) => {
      const container = containerRef.current;
      if (!container || duration <= 0) return;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      onSeek(pct * duration);
    },
    [duration, onSeek],
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (dragging.current) handleSeekFromEvent(e.clientX);
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [handleSeekFromEvent]);

  return (
    <div
      ref={containerRef}
      className="perf-waveform-container"
      onMouseDown={(e) => {
        dragging.current = true;
        handleSeekFromEvent(e.clientX);
      }}
    >
      {peaks ? (
        <canvas ref={canvasRef} style={{ display: 'block', cursor: 'pointer' }} />
      ) : (
        <div className="perf-waveform-loading">
          <span>DECODING...</span>
        </div>
      )}
    </div>
  );
}

/* ── Live VU-style level meter (animated) ─────────── */

function VuMeter({ label, active }: { label: string; active: boolean }) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!active) { setLevel(0); return; }
    const id = setInterval(() => {
      setLevel(0.3 + Math.random() * 0.6);
    }, 80);
    return () => clearInterval(id);
  }, [active]);

  const segments = 12;
  return (
    <div className="flex items-center gap-1">
      <span className="lcd-label" style={{ fontSize: '0.7rem', width: '14px', textAlign: 'right' }}>
        {label}
      </span>
      <div className="flex gap-px" style={{ height: '8px' }}>
        {Array.from({ length: segments }, (_, i) => {
          const filled = i < Math.round(level * segments);
          const isHot = i >= segments - 3;
          const isWarn = i >= segments - 5 && !isHot;
          return (
            <div
              key={i}
              style={{
                width: '4px',
                height: '100%',
                borderRadius: '1px',
                background: filled
                  ? isHot ? '#c44a4a' : isWarn ? '#c4a44a' : '#3a7a3a'
                  : '#0e1e0e',
                boxShadow: filled
                  ? isHot
                    ? '0 0 3px rgba(196,74,74,0.4)'
                    : '0 0 2px rgba(58,122,58,0.3)'
                  : 'none',
                transition: 'background 60ms ease',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ── Main PerformanceDisplay component ────────────── */

export function PerformanceDisplay({
  track,
  tracks,
  engine,
  playbackState,
  isRecording,
  currentTime,
  duration,
}: PerformanceDisplayProps) {
  const isPlaying = playbackState === 'playing';

  useEffect(() => {
    if (track) {
      engine.loadMainTrack(track.file);
    }
  }, [track?.id]);

  if (!track) {
    return (
      <div
        className="lcd-screen flex flex-col items-center justify-center gap-3 lcd-boot-fadein"
        style={{ padding: '20px', height: '100%', boxSizing: 'border-box' }}
      >
        <p className="lcd-value-dim" style={{ fontSize: '1.3rem', letterSpacing: '0.08em' }}>
          — PERFORMANCE MODE —
        </p>
        <p className="lcd-label" style={{ fontSize: '0.95rem', opacity: 0.5 }}>
          TAP A PAD TO LOAD & PLAY
        </p>
        <p className="lcd-label" style={{ fontSize: '0.8rem', opacity: 0.35, marginTop: '8px' }}>
          {tracks.length > 0
            ? `${tracks.length} SAMPLE${tracks.length > 1 ? 'S' : ''} LOADED`
            : 'DROP MP3S ONTO PADS FIRST'}
        </p>
      </div>
    );
  }

  const title = track.effective.title || track.original.fileName.replace(/\.mp3$/i, '');
  const artist = track.effective.artist;

  return (
    <div
      className="lcd-screen flex flex-col"
      style={{ height: '100%', boxSizing: 'border-box', overflow: 'hidden' }}
    >
      {/* Status bar */}
      <div className="perf-status-bar">
        <span className="lcd-label" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>
          SONG
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isRecording && (
            <span className="led led-red led-blink" style={{ width: '6px', height: '6px' }} />
          )}
          <span className="lcd-value" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
            {isRecording ? 'REC' : isPlaying ? 'PLAY' : playbackState === 'paused' ? 'PAUSE' : 'STOP'}
          </span>
        </span>
        <span className="lcd-label" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
          {tracks.length} PAD{tracks.length !== 1 ? 'S' : ''}
        </span>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 min-h-0">
        {/* Left: track info + meters */}
        <div className="perf-info-panel">
          {/* Cover art */}
          <div style={{ width: '100%', aspectRatio: '1', position: 'relative' }}>
            {track.effective.coverArt ? (
              <img
                src={track.effective.coverArt.previewUrl}
                alt={title}
                className="art-vinyl object-cover"
                style={{ width: '100%', height: '100%', display: 'block' }}
              />
            ) : (
              <div
                className="art-vinyl flex items-center justify-center"
                style={{ width: '100%', height: '100%', background: '#0a1a0a' }}
              >
                <span className="lcd-value-dim" style={{ fontSize: '0.85rem' }}>
                  NO ART
                </span>
              </div>
            )}
          </div>

          {/* VU meters */}
          <div className="flex flex-col gap-1" style={{ width: '100%' }}>
            <VuMeter label="L" active={isPlaying} />
            <VuMeter label="R" active={isPlaying} />
          </div>
        </div>

        {/* Right: track name + time */}
        <div className="perf-track-panel">
          <div className="perf-track-title">
            <span className="lcd-value" style={{ fontSize: '1.5rem', lineHeight: 1.2 }}>
              {title}
            </span>
            {artist && (
              <span className="lcd-label" style={{ fontSize: '1rem', marginTop: '2px' }}>
                {artist}
              </span>
            )}
          </div>

          {/* Time display */}
          <div className="perf-time-display">
            <span className="lcd-value" style={{ fontSize: '1.8rem', letterSpacing: '0.06em' }}>
              {formatTime(currentTime)}
            </span>
            <span className="lcd-label" style={{ fontSize: '0.85rem', opacity: 0.5 }}>
              / {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive waveform at bottom */}
      <div className="perf-waveform-section">
        <InteractiveWaveform
          file={track.file}
          currentTime={currentTime}
          duration={duration}
          onSeek={(t) => engine.seek(t)}
        />
      </div>
    </div>
  );
}
