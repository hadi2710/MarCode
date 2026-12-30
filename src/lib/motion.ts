export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const canHover = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches


type Spring = {
  stiffness?: number
  damping?: number
  mass?: number
  /** How close counts as arrived: 0.01 suits pixels and degrees, use less for small ranges like -1 to 1 */
  precision?: number
}

/**
 * Springs a set of values toward their targets, then stops the frame loop once they settle
 * (no idle CPU use). Timed in real seconds, so it feels the same at 60 Hz and 120 Hz, and it keeps
 * its velocity when the target changes mid-move. Used for pointer-driven motion.
 */
export function springLoop(size: number, apply: (v: number[]) => void, { stiffness = 260, damping = 18, mass = 0.6, precision = 0.01 }: Spring = {}) {
  const current = new Array<number>(size).fill(0)
  const velocity = new Array<number>(size).fill(0)
  const target = new Array<number>(size).fill(0)
  let raf = 0
  let last = 0
  const frame = (now: number) => {
    // small fixed sub-steps keep stiff springs stable even after a slow frame
    const dt = Math.min((now - last) / 1000, 1 / 20)
    last = now
    const steps = Math.max(1, Math.ceil(dt * 240))
    const h = dt / steps
    let moving = false
    for (let i = 0; i < size; i++) {
      for (let s = 0; s < steps; s++) {
        velocity[i] += ((-stiffness * (current[i] - target[i]) - damping * velocity[i]) / mass) * h
        current[i] += velocity[i] * h
      }
      if (Math.abs(target[i] - current[i]) < precision && Math.abs(velocity[i]) < precision) { current[i] = target[i]; velocity[i] = 0 }
      else moving = true
    }
    apply(current)
    raf = moving ? requestAnimationFrame(frame) : 0
  }
  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
  return {
    current,
    set(next: number[]) {
      for (let i = 0; i < size; i++) target[i] = next[i]
      start()
    },
    /** Move straight to a value with no animation. */
    jump(next: number[]) {
      for (let i = 0; i < size; i++) { target[i] = current[i] = next[i]; velocity[i] = 0 }
      apply(current)
    },
    stop() { cancelAnimationFrame(raf); raf = 0 },
  }
}
