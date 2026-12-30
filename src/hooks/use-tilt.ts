import { useEffect, useRef } from 'react'
import { canHover, prefersReducedMotion, springLoop } from '../lib/motion'

/**
 * Leans a card toward the pointer in 3D (mouse devices only), on a spring. It drives the `rotate`
 * property, so the card's own hover lift (`transform`) keeps working. The parent sets `perspective`.
 */
export function useTilt<T extends HTMLElement>(max = 5) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !canHover() || prefersReducedMotion()) return
    // [x, y]: tilt around each axis, in degrees
    const tilt = springLoop(2, ([x, y]) => {
      const angle = Math.hypot(x, y)
      el.style.rotate = angle < 0.01 ? '' : `${(x / angle).toFixed(3)} ${(y / angle).toFixed(3)} 0 ${angle.toFixed(3)}deg`
    }, { stiffness: 150, damping: 18, mass: 1 })
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      tilt.set([-((e.clientY - r.top) / r.height - 0.5) * max, ((e.clientX - r.left) / r.width - 0.5) * max])
    }
    const leave = () => tilt.set([0, 0])
    el.addEventListener('mousemove', move, { passive: true })
    el.addEventListener('mouseleave', leave)
    return () => {
      el.removeEventListener('mousemove', move)
      el.removeEventListener('mouseleave', leave)
      tilt.stop()
      el.style.rotate = ''
    }
  }, [max])
  return ref
}
