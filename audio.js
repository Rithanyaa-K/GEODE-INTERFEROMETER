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
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playMove() {
    this.playTone(520, 0.1, 'triangle', 0.1, 680);
  }

  playRotate(phase = 0) {
    const base = [440, 523.25, 659.25, 783.99][phase % 4];
    this.playTone(base, 0.12, 'sine', 0.12, base * 1.12);
  }

  playSelect() {
    this.playTone(620, 0.07, 'sine', 0.08);
  }

  playCancelSuccess() {
    this.playTone(523.25, 0.22, 'sine', 0.14);
    setTimeout(() => this.playTone(659.25, 0.24, 'sine', 0.13), 65);
    setTimeout(() => this.playTone(1046.5, 0.35, 'triangle', 0.12), 130);
  }

  playBarrierBlock() {
    this.playTone(180, 0.16, 'sawtooth', 0.08, 110);
  }

  playCyanRedirect() {
    this.playTone(740, 0.14, 'sine', 0.1, 980);
  }

  playShardHit() {
    this.playTone(145, 0.28, 'sawtooth', 0.12, 72);
    setTimeout(() => this.playTone(110, 0.24, 'square', 0.07, 65), 60);
  }

  playSpecial() {
    this.playTone(392, 0.18, 'triangle', 0.12, 784);
    setTimeout(() => this.playTone(987.77, 0.25, 'sine', 0.11), 80);
  }

  playWin(isGrand = false) {
    const notes = isGrand
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.38, 'triangle', 0.13), i * 95);
    });
  }

  playLose() {
    const notes = [330, 277.18, 220, 146.83];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.3, 'sawtooth', 0.09), i * 110);
    });
  }
}

window.GeodeAudio = new GeodeAudio();
