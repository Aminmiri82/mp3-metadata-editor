/**
 * Audio engine for MPC Performance Mode.
 *
 * Responsibilities:
 *  - Decode MP3 Files → AudioBuffers (cached)
 *  - Main-track playback with play / pause / stop / seek
 *  - One-shot pad triggers (overlapping, velocity-sensitive in the future)
 *  - Session recording via MediaRecorder → downloadable file
 */

type PlaybackState = 'stopped' | 'playing' | 'paused';

type EngineListener = () => void;

const BUFFER_CACHE = new Map<string, AudioBuffer>();

function cacheKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export class AudioEngine {
  private ctx: AudioContext;
  private masterGain: GainNode;

  /* ── Main-track playback ────────────────────────── */
  private mainSource: AudioBufferSourceNode | null = null;
  private mainBuffer: AudioBuffer | null = null;
  private mainFile: File | null = null;
  private _playbackState: PlaybackState = 'stopped';
  private startedAt = 0;
  private pauseOffset = 0;

  /* ── Pad one-shot sources ───────────────────────── */
  private activePadSources = new Map<string, AudioBufferSourceNode[]>();

  /* ── Recording ──────────────────────────────────── */
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private _isRecording = false;
  private destNode: MediaStreamAudioDestinationNode | null = null;

  /* ── Reactive listeners ─────────────────────────── */
  private listeners = new Set<EngineListener>();

  constructor() {
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;
    this.masterGain.connect(this.ctx.destination);
  }

  /* ── Public getters ─────────────────────────────── */

  get playbackState(): PlaybackState {
    return this._playbackState;
  }

  get isRecording(): boolean {
    return this._isRecording;
  }

  get currentTime(): number {
    if (this._playbackState === 'playing') {
      return this.ctx.currentTime - this.startedAt + this.pauseOffset;
    }
    return this.pauseOffset;
  }

  get duration(): number {
    return this.mainBuffer?.duration ?? 0;
  }

  get currentFile(): File | null {
    return this.mainFile;
  }

  /* ── Subscribe / notify (for React state sync) ──── */

  subscribe(fn: EngineListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  /* ── Buffer management ──────────────────────────── */

  async decodeFile(file: File): Promise<AudioBuffer> {
    const key = cacheKey(file);
    const cached = BUFFER_CACHE.get(key);
    if (cached) return cached;

    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const arrayBuf = await file.arrayBuffer();
    const buffer = await this.ctx.decodeAudioData(arrayBuf);
    BUFFER_CACHE.set(key, buffer);
    return buffer;
  }

  /* ── Main-track playback ────────────────────────── */

  async loadMainTrack(file: File): Promise<void> {
    this.stopMain();
    this.mainBuffer = await this.decodeFile(file);
    this.mainFile = file;
    this.pauseOffset = 0;
    this.notify();
  }

  play(): void {
    if (!this.mainBuffer || this._playbackState === 'playing') return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const source = this.ctx.createBufferSource();
    source.buffer = this.mainBuffer;
    source.connect(this.masterGain);

    const offset = Math.min(this.pauseOffset, this.mainBuffer.duration);
    source.start(0, offset);
    source.onended = () => {
      if (this._playbackState === 'playing' && this.mainSource === source) {
        this.pauseOffset = 0;
        this._playbackState = 'stopped';
        this.mainSource = null;
        this.notify();
      }
    };

    this.mainSource = source;
    this.startedAt = this.ctx.currentTime;
    this.pauseOffset = offset;
    this._playbackState = 'playing';
    this.notify();
  }

  pause(): void {
    if (this._playbackState !== 'playing' || !this.mainSource) return;
    this.pauseOffset = this.ctx.currentTime - this.startedAt + this.pauseOffset;
    this.mainSource.onended = null;
    this.mainSource.stop();
    this.mainSource.disconnect();
    this.mainSource = null;
    this._playbackState = 'paused';
    this.notify();
  }

  stopMain(): void {
    if (this.mainSource) {
      this.mainSource.onended = null;
      this.mainSource.stop();
      this.mainSource.disconnect();
      this.mainSource = null;
    }
    this.pauseOffset = 0;
    this._playbackState = 'stopped';
    this.notify();
  }

  seek(time: number): void {
    if (!this.mainBuffer) return;
    const clamped = Math.max(0, Math.min(time, this.mainBuffer.duration));
    const wasPlaying = this._playbackState === 'playing';
    if (wasPlaying) {
      this.mainSource?.onended && (this.mainSource.onended = null);
      this.mainSource?.stop();
      this.mainSource?.disconnect();
      this.mainSource = null;
    }
    this.pauseOffset = clamped;
    if (wasPlaying) {
      this.play();
    } else {
      this.notify();
    }
  }

  /* ── Pad one-shot triggers ──────────────────────── */

  async triggerPad(trackId: string, file: File): Promise<void> {
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const buffer = await this.decodeFile(file);

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.masterGain);
    source.start(0);

    const sources = this.activePadSources.get(trackId) ?? [];
    sources.push(source);
    this.activePadSources.set(trackId, sources);

    source.onended = () => {
      const arr = this.activePadSources.get(trackId);
      if (arr) {
        const idx = arr.indexOf(source);
        if (idx !== -1) arr.splice(idx, 1);
        if (arr.length === 0) this.activePadSources.delete(trackId);
      }
    };
    this.notify();
  }

  stopPad(trackId: string): void {
    const sources = this.activePadSources.get(trackId);
    if (!sources) return;
    sources.forEach((s) => {
      s.onended = null;
      s.stop();
      s.disconnect();
    });
    this.activePadSources.delete(trackId);
    this.notify();
  }

  isPadPlaying(trackId: string): boolean {
    return (this.activePadSources.get(trackId)?.length ?? 0) > 0;
  }

  /* ── Recording ──────────────────────────────────── */

  startRecording(): void {
    if (this._isRecording) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    this.destNode = this.ctx.createMediaStreamDestination();
    this.masterGain.connect(this.destNode);

    this.recordedChunks = [];
    const mr = new MediaRecorder(this.destNode.stream, {
      mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm',
    });
    mr.ondataavailable = (e) => {
      if (e.data.size > 0) this.recordedChunks.push(e.data);
    };
    mr.start(100);
    this.mediaRecorder = mr;
    this._isRecording = true;
    this.notify();
  }

  stopRecording(): void {
    if (!this._isRecording || !this.mediaRecorder) return;

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
      this.downloadBlob(blob);
      if (this.destNode) {
        this.masterGain.disconnect(this.destNode);
        this.destNode = null;
      }
      this.recordedChunks = [];
    };
    this.mediaRecorder.stop();
    this.mediaRecorder = null;
    this._isRecording = false;
    this.notify();
  }

  private downloadBlob(blob: Blob): void {
    const now = new Date();
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const datePart = `${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}-${String(now.getFullYear()).slice(-2)}`;
    const sessionNum = Math.floor(Math.random() * 900) + 100;
    const fileName = `session${sessionNum}[${datePart}].webm`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ── Cleanup ────────────────────────────────────── */

  dispose(): void {
    this.stopMain();
    this.activePadSources.forEach((_, id) => this.stopPad(id));
    if (this._isRecording) this.stopRecording();
    this.listeners.clear();
  }
}

/* ── Singleton ────────────────────────────────────── */

let instance: AudioEngine | null = null;

export function getAudioEngine(): AudioEngine {
  if (!instance) instance = new AudioEngine();
  return instance;
}
