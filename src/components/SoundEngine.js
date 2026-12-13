// Zero-dependency Web Audio API Procedural Synthesizer for SMASH LAB // 01

class SoundEngineCore {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.breathNodes = null;
    this.listeners = new Set();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this._createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createNoiseBuffer(ctx) {
    const length = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
    }
    if (this.muted) {
      this.stopBreathingCycle();
    }
  }

  isMuted() {
    return this.muted;
  }

  onSynthEvent(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  _emit(type, freq = 220) {
    this.listeners.forEach((cb) => {
      try {
        cb({ type, freq, timestamp: performance.now() });
      } catch {
        // ignore listener error
      }
    });
  }

  // [1] Giant Spring Boxing Glove — deep punch thud + spring boing
  playPunch(intensity = 1) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clamped = Math.min(1.6, Math.max(0.6, intensity));

    // Sub-bass impact thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145 * clamped, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.19);
    gain.gain.setValueAtTime(0.62, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.23);

    // Filtered noise leather smack
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.setValueAtTime(1.4, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.36, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.09);

    // Metallic coil spring twang
    const spring = ctx.createOscillator();
    const sGain = ctx.createGain();
    spring.type = 'triangle';
    spring.frequency.setValueAtTime(190, now + 0.03);
    spring.frequency.linearRampToValueAtTime(310, now + 0.11);
    spring.frequency.exponentialRampToValueAtTime(140, now + 0.28);
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.16, now + 0.04);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    spring.connect(sGain);
    sGain.connect(this.masterGain);
    spring.start(now + 0.02);
    spring.stop(now + 0.31);

    this._emit('punch', 145);
  }

  // [2] Neon Paintball Blaster — pressurized pop + bubbly wet paint splat
  playPaintSplat() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Air blaster pop
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(480, now);
    pop.frequency.exponentialRampToValueAtTime(110, now + 0.06);
    popGain.gain.setValueAtTime(0.34, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    pop.connect(popGain);
    popGain.connect(this.masterGain);
    pop.start(now);
    pop.stop(now + 0.075);

    // Wet squelchy splatter sweep
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1500, now + 0.02);
    bp.frequency.exponentialRampToValueAtTime(280, now + 0.18);
    bp.Q.setValueAtTime(4.5, now + 0.02);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.42, now + 0.03);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now + 0.015);
    noise.stop(now + 0.21);

    // Droplet bubble chirp
    const bubble = ctx.createOscillator();
    const bGain = ctx.createGain();
    bubble.type = 'sine';
    bubble.frequency.setValueAtTime(340, now + 0.06);
    bubble.frequency.exponentialRampToValueAtTime(860, now + 0.14);
    bGain.gain.setValueAtTime(0.14, now + 0.06);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    bubble.connect(bGain);
    bGain.connect(this.masterGain);
    bubble.start(now + 0.06);
    bubble.stop(now + 0.16);

    this._emit('paint', 540);
  }

  // [3] Squeaky Foam Hammer — cartoon hollow BONK + dual-pitch rubber squeak
  playFoamHammer() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Hollow cartoon BONK
    const bonk = ctx.createOscillator();
    const bonkGain = ctx.createGain();
    bonk.type = 'sine';
    bonk.frequency.setValueAtTime(260, now);
    bonk.frequency.exponentialRampToValueAtTime(88, now + 0.16);
    bonkGain.gain.setValueAtTime(0.5, now);
    bonkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    bonk.connect(bonkGain);
    bonkGain.connect(this.masterGain);
    bonk.start(now);
    bonk.stop(now + 0.19);

    // Squeaky toy double-chirp
    const squeak1 = ctx.createOscillator();
    const s1Gain = ctx.createGain();
    squeak1.type = 'triangle';
    squeak1.frequency.setValueAtTime(920, now + 0.01);
    squeak1.frequency.linearRampToValueAtTime(1480, now + 0.075);
    squeak1.frequency.linearRampToValueAtTime(760, now + 0.14);
    s1Gain.gain.setValueAtTime(0.24, now + 0.01);
    s1Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    squeak1.connect(s1Gain);
    s1Gain.connect(this.masterGain);
    squeak1.start(now + 0.01);
    squeak1.stop(now + 0.17);

    // Rebound squeak
    const squeak2 = ctx.createOscillator();
    const s2Gain = ctx.createGain();
    squeak2.type = 'sine';
    squeak2.frequency.setValueAtTime(1180, now + 0.14);
    squeak2.frequency.linearRampToValueAtTime(1620, now + 0.19);
    s2Gain.gain.setValueAtTime(0.12, now + 0.14);
    s2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    squeak2.connect(s2Gain);
    s2Gain.connect(this.masterGain);
    squeak2.start(now + 0.14);
    squeak2.stop(now + 0.25);

    this._emit('hammer', 960);
  }

  // [4] Confetti Laser Cannon — sci-fi laser sweep + glittering confetti pop
  playConfettiCannon() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Laser frequency sweep
    const laser = ctx.createOscillator();
    const lGain = ctx.createGain();
    laser.type = 'sawtooth';
    laser.frequency.setValueAtTime(1550, now);
    laser.frequency.exponentialRampToValueAtTime(190, now + 0.26);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4200, now);
    lp.frequency.exponentialRampToValueAtTime(600, now + 0.26);

    lGain.gain.setValueAtTime(0.26, now);
    lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    laser.connect(lp);
    lp.connect(lGain);
    lGain.connect(this.masterGain);
    laser.start(now);
    laser.stop(now + 0.29);

    // Confetti cannon burst crackle
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now + 0.04);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now + 0.04);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now + 0.04);
    noise.stop(now + 0.44);

    // Prismatic sparkle chimes
    [880, 1174.66, 1567.98, 2093].forEach((freq, idx) => {
      const sp = ctx.createOscillator();
      const sg = ctx.createGain();
      sp.type = 'sine';
      const t = now + 0.05 + idx * 0.045;
      sp.frequency.setValueAtTime(freq, t);
      sg.gain.setValueAtTime(0.09, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      sp.connect(sg);
      sg.connect(this.masterGain);
      sp.start(t);
      sp.stop(t + 0.23);
    });

    this._emit('confetti', 1550);
  }

  // Reassemble reverse-gravity time-warp shockwave
  playReassemble() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Reverse suction sweep
    const sweep = ctx.createOscillator();
    const sGain = ctx.createGain();
    sweep.type = 'triangle';
    sweep.frequency.setValueAtTime(110, now);
    sweep.frequency.exponentialRampToValueAtTime(1040, now + 0.42);
    sGain.gain.setValueAtTime(0.02, now);
    sGain.gain.linearRampToValueAtTime(0.28, now + 0.36);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    sweep.connect(sGain);
    sGain.connect(this.masterGain);
    sweep.start(now);
    sweep.stop(now + 0.58);

    // Harmonic cyan lock-in chord
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + 0.36 + idx * 0.025;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    });

    this._emit('reassemble', 880);
  }

  // Combo milestone chime scaled by multiplier (2X, 5X, 10X)
  playComboChime(multiplier = 2) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const base = multiplier >= 10 ? 660 : multiplier >= 5 ? 523.25 : 440;
    const notes = [base, base * 1.25, base * 1.5];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });

    this._emit('combo', base);
  }

  // Subtle UI feedback
  playUiClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);

    this._emit('ui', 640);
  }

  playUiHover() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.025);
  }

  // Gentle ambient breathing sine-wave pulses for Zen Cool-Down Zone
  triggerBreathPulse(phase, durationSec) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.stopBreathingCycle();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);

    if (phase === 'INHALE') {
      osc1.frequency.setValueAtTime(144, now);
      osc1.frequency.linearRampToValueAtTime(216, now + durationSec);
      osc2.frequency.setValueAtTime(216, now);
      osc2.frequency.linearRampToValueAtTime(324, now + durationSec);
      gain.gain.setValueAtTime(0.002, now);
      gain.gain.linearRampToValueAtTime(0.09, now + durationSec * 0.85);
    } else if (phase === 'HOLD') {
      osc1.frequency.setValueAtTime(216, now);
      osc2.frequency.setValueAtTime(324, now);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.linearRampToValueAtTime(0.075, now + durationSec);
    } else {
      // EXHALE
      osc1.frequency.setValueAtTime(216, now);
      osc1.frequency.linearRampToValueAtTime(132, now + durationSec);
      osc2.frequency.setValueAtTime(324, now);
      osc2.frequency.linearRampToValueAtTime(198, now + durationSec);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec * 0.96);
    }

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.05);
    osc2.stop(now + durationSec + 0.05);

    this.breathNodes = { osc1, osc2, gain };
  }

  stopBreathingCycle() {
    if (!this.breathNodes || !this.ctx) {
      this.breathNodes = null;
      return;
    }
    const { osc1, osc2, gain } = this.breathNodes;
    try {
      const now = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0.0001, now, 0.04);
      osc1.stop(now + 0.12);
      osc2.stop(now + 0.12);
    } catch {
      // already stopped
    }
    this.breathNodes = null;
  }
}

export const SoundEngine = new SoundEngineCore();
export default SoundEngine;
