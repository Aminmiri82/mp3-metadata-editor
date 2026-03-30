let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noise(c: AudioContext, duration: number, volume: number) {
  const len = c.sampleRate * duration;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * volume;
  }
  return buf;
}

/** Short thud + noise burst — for pad taps */
export function sfxPadTap() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // Noise burst
  const noiseSrc = c.createBufferSource();
  noiseSrc.buffer = noise(c, 0.06, 0.15);
  const noiseFilter = c.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 1800 + Math.random() * 600;
  noiseFilter.Q.value = 1.2;
  const noiseGain = c.createGain();
  noiseGain.gain.setValueAtTime(0.12, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  noiseSrc.connect(noiseFilter).connect(noiseGain).connect(c.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.06);

  // Low sine thud
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 80 + Math.random() * 30;
  const oscGain = c.createGain();
  oscGain.gain.setValueAtTime(0.1, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(oscGain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

/** Soft mechanical click — for buttons */
export function sfxClick() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // Noise pop — plastic button snap
  const noiseSrc = c.createBufferSource();
  noiseSrc.buffer = noise(c, 0.04, 0.6);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2200 + Math.random() * 500;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  noiseSrc.connect(filter).connect(gain).connect(c.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.04);
}

/** Fader slide friction — for level fader movement */
export function sfxSlide() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  const noiseSrc = c.createBufferSource();
  noiseSrc.buffer = noise(c, 0.03, 0.4);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 800 + Math.random() * 400;
  filter.Q.value = 0.6;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  noiseSrc.connect(filter).connect(gain).connect(c.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.03);
}

/** Very quiet tick — for knob rotation */
export function sfxTick() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 4000 + Math.random() * 1000;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.015, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.012);
}
