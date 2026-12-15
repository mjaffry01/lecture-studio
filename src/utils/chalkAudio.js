// Gentle procedural Web Audio synthesizer for chalk writing & question-timer chimes.
// Works completely offline with zero external audio files.

class ChalkAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastScratchAt = 0;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = val;
  }

  // Subtle short chalk-on-slate scratch burst while handwriting advances
  playScratch() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScratchAt < 75) return;
    this.lastScratchAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const duration = 0.032;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.14;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600 + Math.random() * 900;
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.value = 0.09;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  // Soft chime for question ask, reveal, or reward earned
  playChime(type = 'reveal') {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs =
      type === 'ask'
        ? [523.25, 659.25]
        : type === 'reward'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [659.25, 783.99];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'reward' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);

      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(type === 'reward' ? 0.08 : 0.06, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.32);
    });
  }
}

export const chalkAudio = new ChalkAudioEngine();
