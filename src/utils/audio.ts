// Procedural Web Audio API synthesizer + optional Android haptic feedback

class ArcadeAudio {
  private ctx: AudioContext | null = null;
  public soundEnabled = true;
  public hapticsEnabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.soundEnabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public vibrate(pattern: number | number[] = 12): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  public playTap(): void {
    this.vibrate(10);
    this.tone(540, 720, 0.065, 'triangle', 0.06);
  }

  public playTab(): void {
    this.vibrate(8);
    this.tone(420, 640, 0.08, 'sine', 0.055);
  }

  public playLaunch(): void {
    this.vibrate([15, 25, 20]);
    this.tone(360, 540, 0.09, 'triangle', 0.07, 0);
    this.tone(540, 880, 0.14, 'sine', 0.08, 0.06);
  }

  public playClaim(): void {
    this.vibrate([20, 30, 35]);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.01, 0.19, 'triangle', 0.085, idx * 0.075);
    });
  }

  public playWin(): void {
    this.vibrate([25, 35, 25, 35, 45]);
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, n, 0.22, 'triangle', 0.09, idx * 0.08);
    });
  }

  public playLose(): void {
    this.vibrate([40, 30, 60]);
    this.tone(360, 260, 0.16, 'sawtooth', 0.05, 0);
    this.tone(250, 150, 0.26, 'sawtooth', 0.05, 0.13);
  }

  public playMove(): void {
    this.vibrate(8);
    this.tone(320, 440, 0.06, 'sine', 0.06);
  }

  public playPop(pitchBoost = 0): void {
    this.vibrate(10);
    const base = 460 + Math.min(pitchBoost, 8) * 65;
    this.tone(base, base * 1.45, 0.085, 'sine', 0.075);
  }

  public playSlice(): void {
    this.vibrate(12);
    this.tone(920, 280, 0.095, 'sawtooth', 0.048);
    this.tone(640, 1180, 0.07, 'triangle', 0.045, 0.015);
  }

  public playBounce(intensity = 1): void {
    const vol = Math.min(0.09, Math.max(0.02, 0.045 * intensity));
    this.tone(240 + intensity * 80, 130, 0.055, 'triangle', vol);
  }

  public playPocket(): void {
    this.vibrate([14, 20, 18]);
    this.tone(580, 880, 0.1, 'sine', 0.075);
    this.tone(880, 1175, 0.14, 'triangle', 0.07, 0.06);
  }

  public playDice(): void {
    this.vibrate(14);
    for (let i = 0; i < 4; i++) {
      this.tone(260 + Math.random() * 260, 180, 0.035, 'square', 0.025, i * 0.05);
    }
  }
}

export const arcadeAudio = new ArcadeAudio();
