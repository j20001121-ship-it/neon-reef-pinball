export class ReefAudio {
  constructor() {
    this.context = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.context) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (AudioEngine) this.context = new AudioEngine();
    }
    if (this.context?.state === "suspended") void this.context.resume();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.unlock();
    return this.enabled;
  }

  tone(frequency, duration = 0.09, type = "sine", volume = 0.045, slideTo = null) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.context) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  flipper() {
    this.tone(170, 0.055, "square", 0.025, 95);
  }

  bumper(step = 0) {
    this.tone(520 + step * 70, 0.11, "triangle", 0.055, 880 + step * 80);
  }

  target() {
    this.tone(740, 0.09, "sine", 0.05, 1180);
  }

  ramp() {
    this.tone(330, 0.28, "sawtooth", 0.035, 990);
  }

  launch(power) {
    this.tone(180 + power * 180, 0.22, "triangle", 0.055, 720 + power * 420);
  }

  drain() {
    this.tone(420, 0.34, "sine", 0.045, 90);
  }

  fanfare() {
    [523, 659, 784, 1047].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, 0.16, "triangle", 0.05), index * 85);
    });
  }
}
