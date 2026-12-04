// Time-based input state; selection confirmation must be released before arming.
export class HoldSkip {
  constructor(duration = 1500) { this.duration = duration; this.reset(); }
  reset() { this.started = null; this.armed = false; this.done = false; }
  update(held, now, active = true) {
    if (!active) { this.reset(); return 0; }
    if (this.done) return 1;
    if (!held) { this.armed = true; this.started = null; return 0; }
    if (!this.armed) return 0;
    this.started ??= now;
    const progress = Math.min(1, (now - this.started) / this.duration);
    if (progress === 1) this.done = true;
    return progress;
  }
}
