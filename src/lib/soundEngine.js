/**
 * Procedural Web Audio API synthesizer tailored for the Metallic Robot & Liquid Glass theme.
 * Zero external audio assets; unlocks cleanly on first user gesture.
 */
class SoundEngine {
  constructor() {
    this.ctx = null
    this.enabled = true
    this.lastHoverAt = 0
  }

  setEnabled(value) {
    this.enabled = Boolean(value)
  }

  ensureContext() {
    if (typeof window === 'undefined' || !this.enabled) return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  tone({
    freq = 660,
    endFreq = freq,
    duration = 0.08,
    type = 'sine',
    gain = 0.05,
    delay = 0,
  }) {
    const ctx = this.ensureContext()
    if (!ctx || ctx.state !== 'running') return

    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
    }

    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.012, duration * 0.25))
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(amp)
    amp.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.01)
  }

  playHover() {
    if (!this.ctx || this.ctx.state !== 'running') return
    const now = performance.now()
    if (now - this.lastHoverAt < 55) return
    this.lastHoverAt = now
    this.tone({ freq: 1180, endFreq: 1460, duration: 0.035, type: 'sine', gain: 0.022 })
  }

  playClick() {
    this.tone({ freq: 920, endFreq: 620, duration: 0.055, type: 'sine', gain: 0.048 })
    this.tone({ freq: 240, endFreq: 150, duration: 0.045, type: 'triangle', gain: 0.035 })
  }

  playSwitch() {
    this.tone({ freq: 440, endFreq: 780, duration: 0.085, type: 'sine', gain: 0.042 })
    this.tone({ freq: 1320, endFreq: 1560, duration: 0.06, type: 'sine', gain: 0.018, delay: 0.015 })
  }

  playModalOpen() {
    this.tone({ freq: 523.25, endFreq: 523.25, duration: 0.22, type: 'sine', gain: 0.036 })
    this.tone({ freq: 783.99, endFreq: 783.99, duration: 0.24, type: 'sine', gain: 0.026, delay: 0.03 })
    this.tone({ freq: 1174.66, endFreq: 1174.66, duration: 0.26, type: 'sine', gain: 0.018, delay: 0.06 })
  }

  playModalClose() {
    this.tone({ freq: 783.99, endFreq: 523.25, duration: 0.14, type: 'sine', gain: 0.032 })
  }

  playPulse() {
    this.tone({ freq: 135, endFreq: 290, duration: 0.18, type: 'triangle', gain: 0.036 })
    this.tone({ freq: 680, endFreq: 960, duration: 0.16, type: 'sine', gain: 0.016, delay: 0.02 })
  }

  playSuccess() {
    this.tone({ freq: 880, endFreq: 880, duration: 0.09, type: 'sine', gain: 0.04 })
    this.tone({ freq: 1318.51, endFreq: 1318.51, duration: 0.16, type: 'sine', gain: 0.038, delay: 0.07 })
  }

  playError() {
    this.tone({ freq: 210, endFreq: 155, duration: 0.12, type: 'triangle', gain: 0.045 })
    this.tone({ freq: 165, endFreq: 130, duration: 0.12, type: 'triangle', gain: 0.04, delay: 0.08 })
  }
}

export const soundEngine = new SoundEngine()
