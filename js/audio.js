/**
 * Lightweight Web Audio synthesizer for Granary Inclinometer (zero external assets).
 */
window.Granary = window.Granary || {};

window.Granary.Audio = {
  ctx: null,
  muted: false,

  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },

  playTone(freq, duration, type = "sine", gainVal = 0.08) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },

  playRebound() {
    this.playTone(220, 0.14, "triangle", 0.12);
  },

  playWarning() {
    this.playTone(520, 0.12, "square", 0.06);
  },

  playWin() {
    this.playTone(523.25, 0.18, "sine", 0.1);
    setTimeout(() => this.playTone(659.25, 0.24, "sine", 0.1), 120);
  }
};
