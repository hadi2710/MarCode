export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const canHover = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * Eases a set of values toward their targets once per frame, then stops the frame loop
 * once they have settled (no idle CPU use). Used for pointer-driven motion, which
 * stays smooth because each frame starts from where the last one ended, instead of
 * restarting a CSS transition on every mouse event.
 */
export function easeLoop(values: number[], apply: (v: number[]) => void, ease = 0.16) {
  const current = values.map(() => 0)
  const target = [...values]
  let raf = 0
  const frame = () => {
    let moving = false
    for (let i = 0; i < current.length; i++) {
      current[i] += (target[i] - current[i]) * ease
      if (Math.abs(target[i] - current[i]) < 0.01) current[i] = target[i]
      else moving = true
    }
    apply(current)
    raf = moving ? requestAnimationFrame(frame) : 0
  }
  return {
    current,
    set(next: number[]) {
      next.forEach((v, i) => { target[i] = v })
      if (!raf) raf = requestAnimationFrame(frame)
    },
    stop() { cancelAnimationFrame(raf); raf = 0 },
  }
}
