class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private ambSirenOsc: OscillatorNode | null = null;
  private ambSirenGain: GainNode | null = null;
  private rainNoiseNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private lastStepTime = 0;
  private lastShayiBeatMs = 0;
  private shayiStep = 0;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopEngine();
      this.stopSiren();
      this.stopAmbulanceSiren();
      this.stopRain();
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playJump() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playStep(running: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = performance.now();
    const interval = running ? 240 : 390;
    if (now - this.lastStepTime < interval) return;
    this.lastStepTime = now;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(running ? 115 : 92, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.06);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playCash() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.12, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.19);
    });
  }

  playWeddingFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Celebratory Kurdish wedding chord + ascending Hijaz Zurna flourish
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.11, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.38);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.4);
    });
  }

  playRomanticChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.09, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.46);
    });
  }

  playSadSob() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Soft descending sigh/whimper notes
    [392, 349.23, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.16);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + i * 0.16 + 0.18);
      gain.gain.setValueAtTime(0.001, now + i * 0.16);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 0.23);
    });
  }

  updateShayiMusic(active: boolean) {
    if (!active || !this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    // 138 BPM energetic Kurdish Chopy / Daf + Zurna step (~215ms eighth note)
    if (nowMs - this.lastShayiBeatMs < 215) return;
    this.lastShayiBeatMs = nowMs;

    const step = this.shayiStep % 8;
    this.shayiStep++;
    const t = ctx.currentTime;

    // 1. Daf / Dehol frame drum pattern (Dum - tak - tak - Dum - tak)
    const isDum = step === 0 || step === 3 || step === 4;
    const isTak = step === 2 || step === 6;
    if (isDum || isTak) {
      const drumOsc = ctx.createOscillator();
      const drumGain = ctx.createGain();
      drumOsc.type = 'triangle';
      drumOsc.frequency.setValueAtTime(isDum ? 135 : 260, t);
      drumOsc.frequency.exponentialRampToValueAtTime(isDum ? 52 : 120, t + 0.09);
      drumGain.gain.setValueAtTime(isDum ? 0.14 : 0.08, t);
      drumGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      drumOsc.connect(drumGain).connect(ctx.destination);
      drumOsc.start(t);
      drumOsc.stop(t + 0.11);
    }

    // 2. Zurna / Shimshal Kurdish Shayi melody (D Hijaz / Kurdish dance scale)
    const zurnaPattern = [587.33, 622.25, 739.99, 783.99, 880, 783.99, 739.99, 622.25];
    const freq = zurnaPattern[step];
    const leadOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const leadGain = ctx.createGain();
    leadOsc.type = 'sawtooth';
    leadOsc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.value = 1850;
    leadGain.gain.setValueAtTime(0.032, t);
    leadGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    leadOsc.connect(filter).connect(leadGain).connect(ctx.destination);
    leadOsc.start(t);
    leadOsc.stop(t + 0.19);
  }

  playBlaster() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playHorn() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [340, 425].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  playBounce() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.11);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playSip() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.22);
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playEat() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  playSnip() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Double metallic scissor blade snip
    [0, 0.085].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 2200 : 2550, now + offset);
      osc.frequency.exponentialRampToValueAtTime(920, now + offset + 0.045);
      gain.gain.setValueAtTime(0.09, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.055);
    });
  }

  playShutter() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Mechanical click + crisp camera shutter burst
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    oscGain.gain.setValueAtTime(0.14, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);

    const osc2 = ctx.createOscillator();
    const osc2Gain = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1850, now + 0.06);
    osc2.frequency.exponentialRampToValueAtTime(720, now + 0.11);
    osc2Gain.gain.setValueAtTime(0.11, now + 0.06);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc2.connect(osc2Gain).connect(ctx.destination);
    osc2.start(now + 0.06);
    osc2.stop(now + 0.125);
  }

  playPhoneRing() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.24].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(offset === 0 ? 440 : 480, now + offset);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.19);
    });
  }

  updateEngine(active: boolean, speedRatio: number, isMoto: boolean) {
    if (!active || !this.enabled) {
      this.stopEngine();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.engineOsc || !this.engineGain) {
      this.engineOsc = ctx.createOscillator();
      this.engineGain = ctx.createGain();
      this.engineOsc.type = isMoto ? 'sawtooth' : 'triangle';
      this.engineGain.gain.value = 0.045;
      this.engineOsc.connect(this.engineGain).connect(ctx.destination);
      this.engineOsc.start();
    }
    const baseFreq = isMoto ? 82 : 52;
    const targetFreq = baseFreq + Math.abs(speedRatio) * (isMoto ? 140 : 88);
    this.engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.06);
    this.engineGain.gain.setTargetAtTime(0.035 + Math.abs(speedRatio) * 0.04, ctx.currentTime, 0.08);
  }

  stopEngine() {
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch {
        // ignore
      }
      this.engineOsc = null;
    }
    if (this.engineGain) {
      this.engineGain.disconnect();
      this.engineGain = null;
    }
  }

  updateSiren(active: boolean, timeSec: number) {
    if (!active || !this.enabled) {
      this.stopSiren();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.sirenOsc || !this.sirenGain) {
      this.sirenOsc = ctx.createOscillator();
      this.sirenGain = ctx.createGain();
      this.sirenOsc.type = 'sine';
      this.sirenGain.gain.value = 0.035;
      this.sirenOsc.connect(this.sirenGain).connect(ctx.destination);
      this.sirenOsc.start();
    }
    const freq = 620 + Math.sin(timeSec * 6.5) * 190;
    this.sirenOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.04);
  }

  stopSiren() {
    if (this.sirenOsc) {
      try {
        this.sirenOsc.stop();
        this.sirenOsc.disconnect();
      } catch {
        // ignore
      }
      this.sirenOsc = null;
    }
    if (this.sirenGain) {
      this.sirenGain.disconnect();
      this.sirenGain = null;
    }
  }

  updateAmbulanceSiren(active: boolean, timeSec: number) {
    if (!active || !this.enabled) {
      this.stopAmbulanceSiren();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.ambSirenOsc || !this.ambSirenGain) {
      this.ambSirenOsc = ctx.createOscillator();
      this.ambSirenGain = ctx.createGain();
      this.ambSirenOsc.type = 'triangle';
      this.ambSirenGain.gain.value = 0.04;
      this.ambSirenOsc.connect(this.ambSirenGain).connect(ctx.destination);
      this.ambSirenOsc.start();
    }
    const hi = Math.floor(timeSec * 2.1) % 2 === 0;
    this.ambSirenOsc.frequency.setTargetAtTime(hi ? 670 : 500, ctx.currentTime, 0.03);
  }

  stopAmbulanceSiren() {
    if (this.ambSirenOsc) {
      try {
        this.ambSirenOsc.stop();
        this.ambSirenOsc.disconnect();
      } catch {
        // ignore
      }
      this.ambSirenOsc = null;
    }
    if (this.ambSirenGain) {
      this.ambSirenGain.disconnect();
      this.ambSirenGain = null;
    }
  }

  updateRain(active: boolean) {
    if (!active || !this.enabled) {
      this.stopRain();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.rainNoiseNode) {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0.035;
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start();
      this.rainNoiseNode = noise;
      this.rainGain = gain;
    }
  }

  stopRain() {
    if (this.rainNoiseNode) {
      try {
        this.rainNoiseNode.stop();
        this.rainNoiseNode.disconnect();
      } catch {
        // ignore
      }
      this.rainNoiseNode = null;
    }
    if (this.rainGain) {
      this.rainGain.disconnect();
      this.rainGain = null;
    }
  }
}

export const soundManager = new SoundManager();
