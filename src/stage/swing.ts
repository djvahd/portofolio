import { clamp } from '../components/liquid/math'

const PULL = 46 // how hard gravity brings the card back
const DRAG = 2.6 // how soon the air stops it
const MOST = 24 // degrees

/** A card on a strap: scrolling and dragging push it, gravity brings it back. Rests when still. */
export class Swing {
  private angle = 0
  private speed = 0
  private held: { x: number; angle: number } | null = null
  private frame = 0
  private last = 0

  constructor(
    private box: HTMLElement,
    /** Distance from the hook to the hand, in px */
    private arm: () => number,
  ) {}

  push(amount: number) {
    this.speed += clamp(amount, -12, 12)
    this.wake()
  }

  grab(x: number) {
    this.held = { x, angle: this.angle }
  }

  move(x: number) {
    if (!this.held) return
    const turn = ((x - this.held.x) / this.arm()) * (180 / Math.PI)
    const next = clamp(this.held.angle - turn, -MOST, MOST)
    this.speed = clamp((next - this.angle) * 30, -160, 160)
    this.angle = next
    this.show()
  }

  release() {
    if (!this.held) return
    this.held = null
    this.wake()
  }

  rest() {
    cancelAnimationFrame(this.frame)
    this.frame = this.angle = this.speed = 0
    this.show()
  }

  private show() {
    this.box.style.rotate = `${this.angle.toFixed(3)}deg`
  }

  private wake() {
    if (this.frame || this.held) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.step)
  }

  private step = (now: number) => {
    this.frame = 0
    if (this.held) return
    // Small fixed steps: the same swing at 60 and 144 Hz, and after a pause
    let left = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    for (; left > 0; left -= 0.004) {
      const dt = Math.min(0.004, left)
      this.speed += (-PULL * this.angle - DRAG * this.speed) * dt
      this.angle = clamp(this.angle + this.speed * dt, -MOST, MOST)
    }
    if (Math.abs(this.angle) < 0.02 && Math.abs(this.speed) < 0.1) return this.rest()
    this.show()
    this.frame = requestAnimationFrame(this.step)
  }
}
