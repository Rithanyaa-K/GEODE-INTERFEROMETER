// Web Audio API Synthesizer for Geode Interferometer
class GeodeAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambientGain = null;
    this.ambientOscs = [];
    this.ambientRunning = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.enabled ? 0.035 : 0, this.ctx.currentTime, 0.2);
    }
    return this.enabled;
  }

  startAmbient() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || this.ambientRunning) return;
    this.ambientRunning = true;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.035;
    this.ambientGain.connect(this.ctx.destination);

    // Soft crystalline cavern drone (D minor9 / suspended harmonic)
    const freqs = [110, 164.81, 220, 329.63];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = idx === 0 ? 0.45 : 0.18;
      osc.connect(g);
      g.connect(this.ambientGain);
      osc.start();
      this.ambientOscs.push(osc);
    });
  }

  playTone(freq, duration = 0.15, type = 'sine', volume = 0.14, slideTo = null) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);