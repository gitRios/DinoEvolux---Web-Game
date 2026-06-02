import type { Screen } from '../data/types';

type Wave = 'sine' | 'square' | 'triangle' | 'sawtooth';

interface Note {
  freq: number;
  dur: number;
}

interface Theme {
  bpm: number;
  wave: Wave;
  detune: number;
  gain: number;
  pattern: Note[];
  bassWave?: Wave;
  bass?: Note[];
}

const N = (semis: number, dur: number): Note => ({
  freq: 261.63 * Math.pow(2, semis / 12),
  dur,
});

const R = (dur: number): Note => ({ freq: 0, dur });

const THEMES: Record<Screen, Theme> = {
  menu: {
    bpm: 70,
    wave: 'triangle',
    detune: 0,
    gain: 0.08,
    pattern: [
      N(0, 1), N(4, 1), N(7, 1), N(12, 1),
      N(7, 1), N(4, 1), N(2, 1), N(0, 1),
      N(-3, 1), N(0, 1), N(4, 1), N(7, 1),
      N(4, 2), N(0, 2),
    ],
    bassWave: 'sine',
    bass: [
      N(-12, 4), N(-15, 4), N(-17, 4), N(-12, 4),
    ],
  },
  starter: {
    bpm: 80,
    wave: 'triangle',
    detune: 5,
    gain: 0.08,
    pattern: [
      N(0, 0.5), N(2, 0.5), N(4, 1), N(7, 1),
      N(9, 0.5), N(7, 0.5), N(4, 1), N(2, 1),
      N(0, 0.5), N(4, 0.5), N(7, 1), N(12, 1),
      N(9, 2), N(7, 2),
    ],
    bassWave: 'sine',
    bass: [
      N(-12, 4), N(-8, 4), N(-10, 4), N(-12, 4),
    ],
  },
  map: {
    bpm: 95,
    wave: 'triangle',
    detune: 0,
    gain: 0.07,
    pattern: [
      N(0, 0.5), N(3, 0.5), N(7, 0.5), N(10, 0.5),
      N(12, 1), N(10, 0.5), N(7, 0.5),
      N(5, 0.5), N(7, 0.5), N(10, 1),
      N(3, 0.5), N(5, 0.5), N(7, 0.5), N(3, 0.5),
      N(0, 2),
    ],
    bassWave: 'sawtooth',
    bass: [
      N(-12, 2), N(-5, 2), N(-10, 2), N(-7, 2),
      N(-12, 2), N(-5, 2), N(-10, 2), N(-12, 2),
    ],
  },
  battle: {
    bpm: 130,
    wave: 'square',
    detune: 0,
    gain: 0.06,
    pattern: [
      N(0, 0.25), N(0, 0.25), N(3, 0.5), N(0, 0.25), N(7, 0.25), N(5, 0.5),
      N(3, 0.5), N(0, 0.5), N(-2, 0.5), N(0, 0.5),
      N(7, 0.25), N(10, 0.25), N(12, 0.5), N(10, 0.25), N(7, 0.25), N(5, 0.5),
      N(3, 1), N(0, 1),
    ],
    bassWave: 'sawtooth',
    bass: [
      N(-12, 0.5), N(-12, 0.5), N(-12, 0.5), N(-5, 0.5),
      N(-10, 0.5), N(-10, 0.5), N(-7, 0.5), N(-12, 0.5),
      N(-12, 0.5), N(-12, 0.5), N(-12, 0.5), N(-5, 0.5),
      N(-10, 0.5), N(-10, 0.5), N(-7, 0.5), N(-12, 0.5),
    ],
  },
  party: {
    bpm: 65,
    wave: 'sine',
    detune: 0,
    gain: 0.09,
    pattern: [
      N(4, 1.5), N(7, 0.5), N(9, 2),
      N(7, 1.5), N(4, 0.5), N(2, 2),
      N(0, 1.5), N(2, 0.5), N(4, 2),
      N(2, 2), R(2),
    ],
    bassWave: 'sine',
    bass: [
      N(-12, 4), N(-10, 4), N(-15, 4), N(-12, 4),
    ],
  },
  evolution: {
    bpm: 75,
    wave: 'sine',
    detune: 8,
    gain: 0.08,
    pattern: [
      N(0, 1), N(3, 1), N(6, 1), N(10, 1),
      N(13, 2), N(10, 1), N(6, 1),
      N(3, 1), N(6, 1), N(10, 1), N(13, 1),
      N(15, 2), N(10, 2),
    ],
    bassWave: 'triangle',
    bass: [
      N(-12, 4), N(-9, 4), N(-14, 4), N(-12, 4),
    ],
  },
};

interface ScheduledVoice {
  gain: GainNode;
  oscs: OscillatorNode[];
}

export class MusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentScreen: Screen | null = null;
  private timer: number | null = null;
  private muted = false;
  private voices: ScheduledVoice[] = [];

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor: typeof AudioContext =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.5;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.5,
        this.ctx?.currentTime ?? 0,
        0.05,
      );
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  play(screen: Screen): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (this.currentScreen === screen && this.timer !== null) return;
    this.stop();
    this.currentScreen = screen;
    this.scheduleLoop(THEMES[screen]);
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    const now = this.ctx?.currentTime ?? 0;
    for (const v of this.voices) {
      try {
        v.gain.gain.cancelScheduledValues(now);
        v.gain.gain.setTargetAtTime(0, now, 0.05);
        for (const o of v.oscs) o.stop(now + 0.2);
      } catch {
        /* ignore */
      }
    }
    this.voices = [];
    this.currentScreen = null;
  }

  private scheduleLoop(theme: Theme): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const beat = 60 / theme.bpm;
    const start = ctx.currentTime + 0.05;

    let t = start;
    for (const n of theme.pattern) {
      if (n.freq > 0) {
        this.scheduleNote(t, n.dur * beat, n.freq, theme.wave, theme.detune, theme.gain);
      }
      t += n.dur * beat;
    }
    const melodyEnd = t;

    if (theme.bass && theme.bassWave) {
      let b = start;
      for (const n of theme.bass) {
        if (n.freq > 0) {
          this.scheduleNote(
            b,
            n.dur * beat * 0.95,
            n.freq,
            theme.bassWave,
            0,
            theme.gain * 0.6,
          );
        }
        b += n.dur * beat;
      }
    }

    const loopDur = melodyEnd - start;
    this.timer = window.setTimeout(
      () => this.scheduleLoop(theme),
      Math.max(100, loopDur * 1000 - 50),
    );
  }

  private scheduleNote(
    when: number,
    dur: number,
    freq: number,
    wave: Wave,
    detuneCents: number,
    peak: number,
  ): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(peak, when + Math.min(0.04, dur * 0.2));
    gain.gain.linearRampToValueAtTime(0, when + dur);
    gain.connect(master);

    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, when);
    osc.connect(gain);
    osc.start(when);
    osc.stop(when + dur + 0.05);

    const oscs = [osc];
    if (detuneCents > 0) {
      const osc2 = ctx.createOscillator();
      osc2.type = wave;
      osc2.frequency.setValueAtTime(freq, when);
      osc2.detune.setValueAtTime(detuneCents, when);
      osc2.connect(gain);
      osc2.start(when);
      osc2.stop(when + dur + 0.05);
      oscs.push(osc2);
    }

    this.voices.push({ gain, oscs });
    if (this.voices.length > 64) this.voices.splice(0, this.voices.length - 64);
  }
}

export const musicEngine = new MusicEngine();
