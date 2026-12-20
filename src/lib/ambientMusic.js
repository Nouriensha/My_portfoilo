
/**
 * Generative Cybernetic Liquid-Glass Ambient Soundtrack.
 * Produces an evolving D-minor-9 / Bb-maj7 / C6/9 / A-min11 soundscape
 * with smooth ambient pads and deep sub-bass.
 */

const CHORDS = [
  { bass: 73.42, pad: [146.83, 174.61, 220.0, 261.63, 329.63] },
  { bass: 58.27, pad: [116.54, 146.83, 174.61, 220.0, 329.63] },
  { bass: 65.41, pad: [130.81, 164.81, 196.0, 220.0, 293.66] },
  { bass: 55.0, pad: [110.0, 164.81, 196.0, 261.63, 293.66] },
];

class AmbientMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.padBus = null;
    this.isPlaying = false;
    this.chordIndex = 0;
    this.chordTimer = null;
    this.lfoOsc = null;
  }

  initContext() {
    if (typeof window === "undefined") return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Warm low-pass filter for ambient pads
      this.padBus = this.ctx.createBiquadFilter();
      this.padBus.type = "lowpass";
      this.padBus.frequency.setValueAtTime(550, this.ctx.currentTime);
      this.padBus.Q.setValueAtTime(0.7, this.ctx.currentTime);
      this.padBus.connect(this.masterGain);

      // Gentle filter breathing
      this.lfoOsc = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();

      this.lfoOsc.frequency.setValueAtTime(0.06, this.ctx.currentTime);
      lfoGain.gain.setValueAtTime(120, this.ctx.currentTime);

      this.lfoOsc.connect(lfoGain);
      lfoGain.connect(this.padBus.frequency);

      this.lfoOsc.start();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  scheduleChord() {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== "running") return;

    const chord = CHORDS[this.chordIndex % CHORDS.length];
    this.chordIndex++;

    const now = this.ctx.currentTime;
    const duration = 7.2;

    // Deep sub-bass drone
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();

    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(chord.bass, now);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.09, now + 1.8);
    subGain.gain.linearRampToValueAtTime(0.0001, now + duration);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);

    subOsc.start(now);
    subOsc.stop(now + duration + 0.1);

    // Smooth ambient pad voices (no detuning)
    chord.pad.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      const peak = 0.012 / Math.sqrt(chord.pad.length);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 2.5);
      gain.gain.linearRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.padBus);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    });
  }

  start() {
    const ctx = this.initContext();

    if (!ctx || this.isPlaying) return;

    this.isPlaying = true;

    const now = ctx.currentTime;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now
    );

    this.masterGain.gain.linearRampToValueAtTime(0.85, now + 1.2);

    this.scheduleChord();

    this.chordTimer = window.setInterval(() => {
      this.scheduleChord();
    }, 6200);
  }

  stop() {
    if (!this.isPlaying) return;

    this.isPlaying = false;

    if (this.chordTimer) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;

      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );

      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
    }
  }
}

export const ambientMusic = new AmbientMusicEngine();