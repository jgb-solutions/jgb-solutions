import { useCallback } from 'react'
import type { PointerEvent } from 'react'

/**
 * Pointer tilt for cards: sets --rx, --ry (degrees) and --gx, --gy (glare position, %) on the
 * element while a mouse or pen moves over it; `.tilt` in globals.css turns them into a 3D tilt.
 * Touch and reduced motion get no tilt.
 */
export function useTilt(strength = 8) {
  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'touch') return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const el = event.currentTarget
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      el.style.setProperty('--rx', `${((0.5 - y) * strength).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${((x - 0.5) * strength).toFixed(2)}deg`)
      el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
      el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
    },
    [strength]
  )
  const onPointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    const el = event.currentTarget
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }, [])
  return { onPointerMove, onPointerLeave }
}
