import type { ScenarioId } from './types';

/**
 * CAPA 4: Motor Musical y de Efectos de Sonido (Web Audio API)
 * Genera música y efectos 100% en tiempo real dentro del navegador,
 * sin depender de archivos externos MP3/WAV que puedan fallar al cargar.
 */

export type MusicMood = 'menu' | 'playing' | 'turbo' | 'paused';

interface MelodyPattern {
  tempoMs: number;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  leadNotes: number[];
  bassNotes: number[];
}

// Frecuencias musicales (Hz)
const NOTE = {
  R: 0,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

const SCENARIO_MELODIES: Record<ScenarioId, MelodyPattern> = {
  // Jardín Soleado: melodía alegre de marimba en Do mayor
  garden: {
    tempoMs: 220,
    leadWave: 'triangle',
    bassWave: 'triangle',
    leadNotes: [
      NOTE.E4, NOTE.G4, NOTE.C5, NOTE.A4,
      NOTE.G4, NOTE.R, NOTE.E4, NOTE.G4,
      NOTE.F4, NOTE.A4, NOTE.G4, NOTE.E4,
      NOTE.D4, NOTE.R, NOTE.G4, NOTE.R,
      NOTE.E4, NOTE.G4, NOTE.C5, NOTE.D5,
      NOTE.E5, NOTE.C5, NOTE.A4, NOTE.G4,
      NOTE.F4, NOTE.E4, NOTE.D4, NOTE.G4,
      NOTE.C4, NOTE.R, NOTE.E4, NOTE.G4,
    ],
    bassNotes: [
      NOTE.C3, NOTE.R, NOTE.G3, NOTE.R,
      NOTE.C3, NOTE.R, NOTE.G3, NOTE.R,
      NOTE.F3, NOTE.R, NOTE.C3, NOTE.R,
      NOTE.G3, NOTE.R, NOTE.D3, NOTE.R,
      NOTE.C3, NOTE.R, NOTE.G3, NOTE.R,
      NOTE.A3, NOTE.R, NOTE.E3, NOTE.R,
      NOTE.F3, NOTE.R, NOTE.G3, NOTE.R,
      NOTE.C3, NOTE.R, NOTE.G3, NOTE.R,
    ],
  },
  // Parque de Diversiones: ritmo festivo de feria en Sol mayor
  park: {
    tempoMs: 195,
    leadWave: 'square',
    bassWave: 'triangle',
    leadNotes: [
      NOTE.G4, NOTE.B4, NOTE.D5, NOTE.B4,
      NOTE.E5, NOTE.D5, NOTE.B4, NOTE.G4,
      NOTE.A4, NOTE.C5, NOTE.E5, NOTE.C5,
      NOTE.D5, NOTE.R, NOTE.A4, NOTE.R,
      NOTE.G4, NOTE.B4, NOTE.D5, NOTE.G5,
      NOTE.E5, NOTE.D5, NOTE.C5, NOTE.B4,
      NOTE.A4, NOTE.B4, NOTE.C5, NOTE.D5,
      NOTE.G4, NOTE.R, NOTE.D4, NOTE.R,
    ],
    bassNotes: [
      NOTE.G3, NOTE.D3, NOTE.G3, NOTE.D3,
      NOTE.G3, NOTE.D3, NOTE.G3, NOTE.R,
      NOTE.C3, NOTE.G3, NOTE.C3, NOTE.G3,
      NOTE.D3, NOTE.A3, NOTE.D3, NOTE.R,
      NOTE.G3, NOTE.D3, NOTE.B3, NOTE.G3,
      NOTE.C3, NOTE.E3, NOTE.G3, NOTE.R,
      NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D3,
      NOTE.G3, NOTE.R, NOTE.G3, NOTE.R,
    ],
  },
  // Playa: melodía tropical estilo tambor metálico en Fa mayor
  beach: {
    tempoMs: 205,
    leadWave: 'triangle',
    bassWave: 'triangle',
    leadNotes: [
      NOTE.F4, NOTE.A4, NOTE.C5, NOTE.R,
      NOTE.D5, NOTE.C5, NOTE.A4, NOTE.F4,
      NOTE.G4, NOTE.Bb4, NOTE.D5, NOTE.R,
      NOTE.C5, NOTE.Bb4, NOTE.A4, NOTE.G4,
      NOTE.F4, NOTE.A4, NOTE.C5, NOTE.F5,
      NOTE.D5, NOTE.R, NOTE.C5, NOTE.A4,
      NOTE.Bb4, NOTE.G4, NOTE.C5, NOTE.E4,
      NOTE.F4, NOTE.R, NOTE.C4, NOTE.R,
    ],
    bassNotes: [
      NOTE.F3, NOTE.R, NOTE.C3, NOTE.F3,
      NOTE.F3, NOTE.R, NOTE.C3, NOTE.R,
      NOTE.G3, NOTE.R, NOTE.D3, NOTE.G3,
      NOTE.C3, NOTE.R, NOTE.G3, NOTE.R,
      NOTE.F3, NOTE.R, NOTE.C3, NOTE.F3,
      NOTE.D3, NOTE.R, NOTE.A3, NOTE.R,
      NOTE.G3, NOTE.R, NOTE.C3, NOTE.R,
      NOTE.F3, NOTE.R, NOTE.C3, NOTE.R,
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private musicEnabled = true;
  private sfxEnabled = true;

  private musicTimer: number | null = null;
  private musicStep = 0;
  private currentScenario: ScenarioId = 'garden';
  private currentMood: MusicMood = 'menu';

  private unlockListeners = new Set<(unlocked: boolean) => void>();

  private notifyUnlockListeners(): void {
    const unlocked = this.isUnlocked();
    this.unlockListeners.forEach((cb) => cb(unlocked));
  }

  public subscribeUnlock(cb: (unlocked: boolean) => void): () => void {
    this.unlockListeners.add(cb);
    cb(this.isUnlocked());
    return () => {
      this.unlockListeners.delete(cb);
    };
  }

  public isUnlocked(): boolean {
    return this.ctx?.state === 'running';
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);
      this.compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1.0;
      this.masterGain.connect(this.compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.getMoodGain(this.currentMood) : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 1.0 : 0;
      this.sfxGain.connect(this.masterGain);

      // Buffer corto de ruido blanco para percusión ligera y chapoteos
      const bufferLen = Math.floor(this.ctx.sampleRate * 0.25);
      this.noiseBuffer = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.ctx.onstatechange = () => {
        this.notifyUnlockListeners();
        if (
          this.ctx?.state === 'running' &&
          !this.musicTimer &&
          this.musicEnabled &&
          !this.muted
        ) {
          this.startMusic(this.currentScenario, this.currentMood);
        }
      };
    }

    return this.ctx;
  }

  private playSilentWarmup(ctx: AudioContext): void {
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore
    }
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.playSilentWarmup(ctx);

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // El navegador aún requiere interacción directa del usuario
      }
    }

    const running = ctx.state === 'running';
    this.notifyUnlockListeners();

    if (running && this.musicEnabled && !this.muted && !this.musicTimer) {
      this.startMusic(this.currentScenario, this.currentMood);
    }
    return running;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1.0, this.ctx.currentTime, 0.03);
    }
    if (!muted && this.musicEnabled && !this.musicTimer) {
      this.startMusic(this.currentScenario, this.currentMood);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      const target = enabled ? this.getMoodGain(this.currentMood) : 0;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
    if (enabled && !this.muted) {
      this.startMusic(this.currentScenario, this.currentMood);
    } else if (!enabled) {
      this.stopMusic();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 1.0 : 0, this.ctx.currentTime, 0.03);
    }
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  private getMoodGain(mood: MusicMood): number {
    switch (mood) {
      case 'playing':
        return 0.42;
      case 'turbo':
        return 0.5;
      case 'menu':
        return 0.28;
      case 'paused':
        return 0.16;
    }
  }

  public startMusic(scenario: ScenarioId, mood: MusicMood): void {
    const scenarioChanged = this.currentScenario !== scenario;
    const moodChanged = this.currentMood !== mood;
    this.currentScenario = scenario;
    this.currentMood = mood;

    if (!this.musicEnabled || this.muted) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (ctx.state === 'running' && this.musicEnabled && !this.muted) {
          this.playMusicBeat();
        }
      });
    }

    this.musicGain.gain.setTargetAtTime(this.getMoodGain(mood), ctx.currentTime, 0.08);

    if (this.musicTimer !== null && !scenarioChanged && !moodChanged) {
      return;
    }

    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }

    if (scenarioChanged) {
      this.musicStep = 0;
    }

    const pattern = SCENARIO_MELODIES[scenario];
    const tempoFactor = mood === 'turbo' ? 0.78 : mood === 'menu' ? 1.12 : 1;
    const stepMs = Math.round(pattern.tempoMs * tempoFactor);

    // Disparar primera nota de inmediato si ya está corriendo
    if (ctx.state === 'running') {
      this.playMusicBeat();
    }

    this.musicTimer = window.setInterval(() => {
      this.playMusicBeat();
    }, stepMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicBeat(): void {
    if (this.muted || !this.musicEnabled || !this.ctx || !this.musicGain) return;
    if (this.ctx.state !== 'running') return;

    const pattern = SCENARIO_MELODIES[this.currentScenario];
    const idx = this.musicStep % pattern.leadNotes.length;
    this.musicStep++;

    const now = this.ctx.currentTime;
    const leadFreq = pattern.leadNotes[idx];
    const bassFreq = pattern.bassNotes[idx];

    if (leadFreq > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = pattern.leadWave;
      osc.frequency.setValueAtTime(leadFreq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(pattern.leadWave === 'square' ? 1750 : 3200, now);

      const vol = pattern.leadWave === 'square' ? 0.24 : 0.36;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    if (bassFreq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = pattern.bassWave;
      osc.frequency.setValueAtTime(bassFreq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.21);
    }

    // Percusión suave estilo shaker en tiempos pares para dar ritmo claro
    if (this.noiseBuffer && idx % 2 === 1) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(4200, now);
      const pGain = this.ctx.createGain();
      pGain.gain.setValueAtTime(0.06, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      src.connect(hp);
      hp.connect(pGain);
      pGain.connect(this.musicGain);
      src.start(now);
      src.stop(now + 0.05);
    }
  }

  private withSfx(fn: (ctx: AudioContext, out: GainNode) => void): void {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    if (ctx.state === 'running') {
      fn(ctx, this.sfxGain);
      return;
    }

    this.playSilentWarmup(ctx);
    void ctx
      .resume()
      .then(() => {
        this.notifyUnlockListeners();
        if (ctx.state === 'running' && !this.muted && this.sfxEnabled && this.sfxGain) {
          fn(ctx, this.sfxGain);
        }
      })
      .catch(() => {
        // Esperar gesto de usuario válido
      });
  }

  // Prueba rápida de audio (ladrido + campanita)
  public playTestSound(): void {
    void this.unlock().then((ok) => {
      if (!ok) return;
      this.playMenuConfirm();
      window.setTimeout(() => {
        this.playHappyBark();
      }, 140);
    });
  }

  // --- Efectos de movimiento y tablero ---

  public playPawStep(stepIndex: number): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Sonido alegre de patitas audibles en bocinas de laptop o TV
      const base = stepIndex % 2 === 0 ? 290 : 340;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.05);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    });
  }

  public playTurnWoosh(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.055);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.065);
    });
  }

  public playEdgeWarp(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(1040, now + 0.14);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.17);
    });
  }

  // --- Efectos de captura de objetos ---

  public playEatBone(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      [540, 780, 960].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + i * 0.045 + 0.07);

        gain.gain.setValueAtTime(0.32, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.1);

        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.11);
      });
    });
  }

  public playHappyBark(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      // Cuac del patito de hule
      const quack = ctx.createOscillator();
      const quackFilter = ctx.createBiquadFilter();
      const quackGain = ctx.createGain();
      quack.type = 'sawtooth';
      quack.frequency.setValueAtTime(660, now);
      quack.frequency.exponentialRampToValueAtTime(440, now + 0.09);
      quackFilter.type = 'bandpass';
      quackFilter.frequency.setValueAtTime(1150, now);
      quackGain.gain.setValueAtTime(0.3, now);
      quackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      quack.connect(quackFilter);
      quackFilter.connect(quackGain);
      quackGain.connect(out);
      quack.start(now);
      quack.stop(now + 0.11);

      // Doble ladrido alegre "¡Guau, guau!"
      [0.12, 0.27].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        const baseFreq = idx === 0 ? 340 : 410;
        osc.frequency.setValueAtTime(baseFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + offset + 0.045);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + offset + 0.12);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(920, now + offset);
        filter.Q.setValueAtTime(2.2, now + offset);

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.45, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.13);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + 0.14);
      });
    });
  }

  public playTurboDash(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);

        gain.gain.setValueAtTime(0.32, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.16);

        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.17);
      });
    });
  }

  public playCozyTeddy(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 987.77].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.3, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.26);
      });
    });
  }

  public playHeartPickup(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.34, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.24);
      });
    });
  }

  public playComboMilestone(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      [659.25, 880, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        gain.gain.setValueAtTime(0.32, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.2);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.21);
      });
    });
  }

  // --- Efectos de menú y partida ---

  public playMenuMove(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.035);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
    });
  }

  public playMenuConfirm(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      [523.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.28, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.14);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.15);
      });
    });
  }

  public playMenuBack(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.09);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.11);
    });
  }

  public playGameStart(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      [392, 523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        gain.gain.setValueAtTime(0.34, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.18);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.19);
      });
    });
  }

  public playPause(paused: boolean): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const notes = paused ? [620, 440] : [440, 620];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.26, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.12);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.13);
      });
    });
  }

  public playLevelComplete(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      fanfare.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.085);
        gain.gain.setValueAtTime(0.38, now + i * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.3);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + i * 0.085);
        osc.stop(now + i * 0.085 + 0.32);
      });
    });
  }

  public playMudSplash(): void {
    this.withSfx((ctx, out) => {
      const now = ctx.currentTime;
      // Chapoteo de agua/lodo con ruido filtrado
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(900, now);
        bp.frequency.exponentialRampToValueAtTime(320, now + 0.22);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.36, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(out);
        src.start(now);
        src.stop(now + 0.25);
      }

      // Gemido cómico descendente
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.34);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);

      gain.gain.setValueAtTime(0.34, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.37);
    });
  }
}

export const soundEngine = new SoundEngine();
