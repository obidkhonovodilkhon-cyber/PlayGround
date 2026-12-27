// Procedural score and sound design — every note and blade-ring is synthesized live with WebAudio.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.muted = false;
    this.intensity = 'menu';
    this.step = 0;
    this.bar = 0;
    this.nextStepTime = 0;
    this.timer = null;
    this.noiseBuffer = null;
    this.droneNodes = [];
  }

  init() {
    if (this.ready) { this.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 22;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.22;
      this.master.connect(comp).connect(this.ctx.destination);

      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = 0.85;
      this.sfx.connect(this.master);

      this.music = this.ctx.createGain();
      this.music.gain.value = 0.62;
      this.music.connect(this.master);

      // dreamy stereo-ish echo for plucked strings
      this.delay = this.ctx.createDelay(1.0);
      this.delay.delayTime.value = 0.36;
      const fb = this.ctx.createGain(); fb.gain.value = 0.32;
      const wet = this.ctx.createGain(); wet.gain.value = 0.34;
      const damp = this.ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2400;
      this.music.connect(this.delay);
      this.delay.connect(damp).connect(fb).connect(this.delay);
      damp.connect(wet).connect(this.master);

      this.noiseBuffer = this._makeNoise(2.2);
      this._buildAmbient();
      this.ready = true;
      this.nextStepTime = this.ctx.currentTime + 0.15;
      this.timer = setInterval(() => this._schedule(), 55);
    } catch (e) {
      console.warn('Audio unavailable', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setMuted(m) {
    this.muted = m;
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(m ? 0 : 0.9, this.ctx.currentTime + 0.18);
    }
  }

  setIntensity(level) {
    if (this.intensity === level) return;
    this.intensity = level;
    this.step = 0; this.bar = 0;
    if (this.ctx) this.nextStepTime = Math.max(this.nextStepTime, this.ctx.currentTime + 0.06);
  }

  _makeNoise(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      d[i] = white * 0.72 + last * 1.8;
    }
    return buf;
  }

  _buildAmbient() {
    const c = this.ctx;
    // wind
    const wind = c.createBufferSource(); wind.buffer = this.noiseBuffer; wind.loop = true;
    const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.55;
    const wg = c.createGain(); wg.gain.value = 0.11;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = c.createGain(); lfoG.gain.value = 170;
    lfo.connect(lfoG).connect(wf.frequency);
    wind.connect(wf).connect(wg).connect(this.master);
    wind.start(); lfo.start();

    const air = c.createBufferSource(); air.buffer = this.noiseBuffer; air.loop = true;
    const af = c.createBiquadFilter(); af.type = 'bandpass'; af.frequency.value = 1600; af.Q.value = 0.6;
    const ag = c.createGain(); ag.gain.value = 0.026;
    air.connect(af).connect(ag).connect(this.master);
    air.start();

    // low tonal drone (D / A)
    const droneFilter = c.createBiquadFilter(); droneFilter.type = 'lowpass'; droneFilter.frequency.value = 210; droneFilter.Q.value = 1.2;
    const droneGain = c.createGain(); droneGain.gain.value = 0.10;
    droneFilter.connect(droneGain).connect(this.music);
    const specs = [[36.71, 'sine', 1.1], [73.42, 'sawtooth', 0.45], [110.0, 'triangle', 0.6], [146.83, 'sine', 0.32]];
    for (const [f, type, g] of specs) {
      const o = c.createOscillator(); o.type = type; o.frequency.value = f;
      const og = c.createGain(); og.gain.value = g;
      const drift = c.createOscillator(); drift.frequency.value = 0.05 + Math.random() * 0.07;
      const dg = c.createGain(); dg.gain.value = f * 0.004;
      drift.connect(dg).connect(o.frequency);
      o.connect(og).connect(droneFilter);
      o.start(); drift.start();
      this.droneNodes.push(o);
    }
  }

  // ---------------------------------------------------------------- score
  _schedule() {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    if (this.nextStepTime < c.currentTime - 0.25) this.nextStepTime = c.currentTime + 0.05;
    const bpm = this.intensity === 'menu' ? 68 : this.intensity === 'boss' ? 112 : 94;
    const stepDur = 60 / bpm / 2;
    while (this.nextStepTime < c.currentTime + 0.16) {
      this._playStep(this.step, this.nextStepTime, stepDur);
      this.step++;
      if (this.step >= 8) { this.step = 0; this.bar++; }
      this.nextStepTime += stepDur;
    }
  }

  _playStep(step, t, stepDur) {
    const intensity = this.intensity;
    const menu = intensity === 'menu';
    const boss = intensity === 'boss';
    const scale = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0];

    // koto patterns per bar
    const patterns = menu
      ? [[0, -1, -1, 2, -1, 3, -1, -1], [0, -1, 4, -1, 3, -1, 2, -1], [0, -1, -1, 2, -1, 3, 4, -1], [0, -1, 2, -1, 3, -1, 1, -1]]
      : boss
        ? [[0, 2, 4, 2, 5, 4, 2, 3], [0, 2, 4, 5, 6, 4, 3, 2], [0, 3, 4, 2, 5, 6, 4, 2], [0, 2, 5, 4, 6, 7, 5, 3]]
        : [[0, -1, 2, 4, -1, 3, 2, -1], [0, -1, 2, -1, 4, 3, -1, 2], [0, 2, -1, 3, -1, 4, 3, 2], [0, -1, 2, 4, -1, 5, 3, 2]];
    const pat = patterns[this.bar % patterns.length];
    const note = pat[step];
    if (note >= 0) {
      const vel = (menu ? 0.65 : 0.8) * (step === 0 ? 1.0 : 0.72) * (0.9 + Math.random() * 0.2);
      this._koto(scale[Math.min(note, scale.length - 1)], t, vel, menu ? 0.9 : 0.55);
      if (!menu && step === 0 && this.bar % 2 === 0) this._koto(scale[Math.min(note, 4)] / 2, t, vel * 0.55, 1.2, true);
    }

    if (menu) {
      if (step === 0 && this.bar % 2 === 0) this._padChord(t, stepDur * 8 * 2);
      if (step === 4 && this.bar % 4 === 3) this._koto(1174.66, t, 0.3, 1.3);
      return;
    }

    // taiko ensemble
    const lowHits = boss ? [0, 2, 3, 5, 6] : [0, 2, 4, 6];
    if (lowHits.includes(step)) {
      const accent = step === 0 ? 1.0 : step === 4 ? 0.82 : 0.55;
      this._taiko(t, accent * (boss ? 1.05 : 0.9), step === 0 || step === 4);
    }
    if (boss && (step === 1 || step === 7)) this._taiko(t, 0.38, false, 1.35);
    if (step % 2 === 1) this._clack(t, step === 3 || step === 7 ? 0.35 : 0.2);
    if (step === 0 && this.bar % 4 === 0) this._padChord(t, stepDur * 8 * 2, boss ? 0.55 : 0.45);
  }

  _koto(freq, t, vel = 0.7, decay = 0.8, low = false) {
    const c = this.ctx;
    const out = c.createGain(); out.gain.value = 0;
    const filt = c.createBiquadFilter(); filt.type = 'lowpass';
    filt.frequency.setValueAtTime(low ? 1300 : 4200, t);
    filt.frequency.exponentialRampToValueAtTime(low ? 380 : 900, t + decay * 0.8);
    filt.Q.value = 2.2;
    out.connect(filt).connect(this.music);
    const mk = (mult, type, gain) => {
      const o = c.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(freq * mult * 1.012, t);
      o.frequency.exponentialRampToValueAtTime(freq * mult, t + 0.06);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.34 * gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay * (low ? 1.5 : 1));
      o.connect(g).connect(out);
      o.start(t); o.stop(t + decay * 1.7 + 0.05);
    };
    mk(1, 'triangle', 1); mk(2, 'sine', 0.35); mk(3, 'sine', 0.1);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.62 * vel, t + 0.012);
    out.gain.exponentialRampToValueAtTime(0.0001, t + decay * 1.5 + 0.03);
  }

  _taiko(t, vel = 0.8, deep = true, pitch = 1) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sine';
    const f0 = (deep ? 128 : 165) * pitch;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime((deep ? 46 : 68) * pitch, t + 0.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.8 * vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (deep ? 0.62 : 0.34));
    o.connect(g).connect(this.music);
    o.start(t); o.stop(t + 0.7);

    const n = c.createBufferSource(); n.buffer = this.noiseBuffer;
    const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 480;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.28 * vel, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    n.connect(nf).connect(ng).connect(this.music);
    n.start(t, Math.random(), 0.14);
  }

  _clack(t, vel = 0.25) {
    const c = this.ctx;
    const n = c.createBufferSource(); n.buffer = this.noiseBuffer;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 5;
    const g = c.createGain(); g.gain.setValueAtTime(vel * 0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    n.connect(f).connect(g).connect(this.music);
    n.start(t, Math.random(), 0.08);
  }

  _padChord(t, dur, vel = 0.5) {
    const c = this.ctx;
    const freqs = [146.83, 220.0, 349.23, 392.0];
    freqs.forEach((f, i) => {
      const o = c.createOscillator(); o.type = i === 0 ? 'triangle' : 'sine'; o.frequency.value = f * (i === 1 ? 0.5 : 1);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055 * vel * (i === 0 ? 1.4 : 1), t + dur * 0.32);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.music);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }

  // ---------------------------------------------------------------- SFX
  _noise({ dur = 0.2, type = 'bandpass', f0 = 800, f1 = 800, q = 1, gain = 0.3, attack = 0.005, delay = 0, bus = null }) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const src = c.createBufferSource(); src.buffer = this.noiseBuffer;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(Math.max(30, f0), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(bus || this.sfx);
    src.start(t, Math.random() * 1.5, dur + 0.05);
  }

  _tone({ f0 = 440, f1 = 440, dur = 0.2, type = 'sine', gain = 0.2, attack = 0.004, delay = 0, bus = null }) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus || this.sfx);
    o.start(t); o.stop(t + dur + 0.05);
  }

  sword(combo = 0) {
    if (!this.ctx) return;
    const pitch = 1 + combo * 0.08;
    this._noise({ dur: 0.2, type: 'bandpass', f0: 500 * pitch, f1: 2600 * pitch, q: 1.4, gain: 0.32, attack: 0.04 });
    this._noise({ dur: 0.28, type: 'highpass', f0: 2200, f1: 900, q: 0.7, gain: 0.08, attack: 0.02 });
    this._tone({ f0: 2100 * pitch, f1: 1500 * pitch, dur: 0.35, type: 'sine', gain: 0.035 });
    this._tone({ f0: 135, f1: 55, dur: 0.18, type: 'sine', gain: 0.16 });
  }

  hit(heavy = false) {
    if (!this.ctx) return;
    this._tone({ f0: heavy ? 120 : 155, f1: heavy ? 38 : 52, dur: heavy ? 0.36 : 0.22, type: 'sine', gain: heavy ? 0.55 : 0.38 });
    this._noise({ dur: heavy ? 0.28 : 0.15, type: 'lowpass', f0: 1600, f1: 300, q: 0.8, gain: heavy ? 0.4 : 0.24 });
    this._tone({ f0: 1480, f1: 1120, dur: 0.2, type: 'triangle', gain: 0.07 });
    this._tone({ f0: 2280, f1: 1960, dur: 0.14, type: 'sine', gain: 0.045 });
  }

  parry() {
    if (!this.ctx) return;
    [1560, 2340, 3120, 4680].forEach((f, i) => {
      this._tone({ f0: f, f1: f * 0.985, dur: 0.55 + i * 0.1, type: 'sine', gain: 0.17 / (i + 1), attack: 0.002 });
      this._tone({ f0: f * 1.007, f1: f, dur: 0.4, type: 'triangle', gain: 0.05 / (i + 1), attack: 0.002 });
    });
    this._noise({ dur: 0.08, type: 'highpass', f0: 3200, f1: 1800, q: 0.8, gain: 0.32, attack: 0.002 });
    this._tone({ f0: 170, f1: 55, dur: 0.28, type: 'sine', gain: 0.3 });
  }

  guard() {
    this._noise({ dur: 0.16, type: 'bandpass', f0: 1900, f1: 700, q: 2.2, gain: 0.26 });
    this._tone({ f0: 680, f1: 420, dur: 0.22, type: 'square', gain: 0.035 });
    this._tone({ f0: 95, f1: 48, dur: 0.2, type: 'sine', gain: 0.28 });
  }

  hurt() {
    this._tone({ f0: 190, f1: 48, dur: 0.38, type: 'sawtooth', gain: 0.13 });
    this._tone({ f0: 95, f1: 35, dur: 0.45, type: 'sine', gain: 0.45 });
    this._noise({ dur: 0.26, type: 'lowpass', f0: 1900, f1: 160, q: 0.7, gain: 0.3 });
    this._tone({ f0: 760, f1: 190, dur: 0.3, type: 'triangle', gain: 0.06 });
  }

  dodge() {
    this._noise({ dur: 0.3, type: 'bandpass', f0: 320, f1: 1900, q: 1.2, gain: 0.26, attack: 0.05 });
    this._noise({ dur: 0.24, type: 'highpass', f0: 1700, f1: 700, q: 0.6, gain: 0.09, attack: 0.05 });
  }

  enemyDie(big = false) {
    const dur = big ? 0.9 : 0.48;
    this._noise({ dur, type: 'lowpass', f0: big ? 1500 : 1100, f1: 130, q: 0.8, gain: big ? 0.42 : 0.24, attack: 0.03 });
    this._tone({ f0: big ? 210 : 250, f1: 42, dur: dur + 0.2, type: 'sawtooth', gain: big ? 0.12 : 0.07 });
    this._tone({ f0: 880, f1: 1800, dur: 0.22, type: 'sine', gain: 0.04, delay: 0.05 });
  }

  arrow() {
    this._tone({ f0: 240, f1: 110, dur: 0.16, type: 'triangle', gain: 0.16 });
    this._noise({ dur: 0.26, type: 'highpass', f0: 2600, f1: 1200, q: 1.5, gain: 0.13, attack: 0.02, delay: 0.02 });
  }

  telegraph() {
    this._tone({ f0: 70, f1: 96, dur: 0.22, type: 'sine', gain: 0.16 });
    this._noise({ dur: 0.1, type: 'bandpass', f0: 420, f1: 720, q: 3, gain: 0.08 });
  }

  special() {
    if (!this.ctx) return;
    this._tone({ f0: 58, f1: 26, dur: 1.8, type: 'sine', gain: 0.7 });
    this._tone({ f0: 120, f1: 40, dur: 1.0, type: 'sawtooth', gain: 0.13 });
    this._noise({ dur: 1.1, type: 'bandpass', f0: 280, f1: 5200, q: 1.1, gain: 0.4, attack: 0.32 });
    this._noise({ dur: 0.95, type: 'highpass', f0: 4200, f1: 700, q: 0.8, gain: 0.16, attack: 0.06, delay: 0.34 });
    this._tone({ f0: 1760, f1: 880, dur: 0.9, type: 'sine', gain: 0.09, delay: 0.35 });
    this._tone({ f0: 2637, f1: 1318, dur: 0.8, type: 'sine', gain: 0.05, delay: 0.36 });
  }

  slam() {
    this._tone({ f0: 82, f1: 24, dur: 0.7, type: 'sine', gain: 0.65 });
    this._noise({ dur: 0.5, type: 'lowpass', f0: 1100, f1: 110, q: 0.7, gain: 0.45 });
  }

  heal() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone({ f0: f, f1: f, dur: 0.5, type: 'sine', gain: 0.08, delay: i * 0.07 }));
  }

  waveClear() {
    [293.66, 440, 587.33, 698.46, 880].forEach((f, i) => this._koto(f, this.ctx ? this.ctx.currentTime + i * 0.11 : 0, 0.75, 1.2));
    this._tone({ f0: 73.42, f1: 73.42, dur: 1.6, type: 'sine', gain: 0.22 });
  }

  uiClick() {
    this._tone({ f0: 880, f1: 660, dur: 0.09, type: 'triangle', gain: 0.1 });
    this._noise({ dur: 0.06, type: 'highpass', f0: 2800, f1: 2000, q: 0.8, gain: 0.08 });
  }

  uiBack() {
    this._tone({ f0: 440, f1: 300, dur: 0.11, type: 'triangle', gain: 0.08 });
  }
}
