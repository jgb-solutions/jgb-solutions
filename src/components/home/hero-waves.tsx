import { useEffect, useRef } from 'react'

/*
 * The home hero's moving background (owner, 2026-12-15, picked "Neon waves" from the Musivo
 * homepage trials): three thin sine waves that weave across each other. It draws on a canvas
 * after the first paint, so the headline paints first. It stops when the hero is off screen,
 * the tab is hidden or the visitor pressed pause, and draws one still frame for anyone who asked
 * for less motion.
 */

type Wave = { amp: number; freq: number; speed: number; offset: number; width: number }

// The first wave leads and is the thickest; the others follow, thinner
const WAVES: Array<Wave> = [
  { amp: 90, freq: 0.008, speed: 1.1, offset: 0, width: 3 },
  { amp: 70, freq: 0.011, speed: -1.4, offset: 24, width: 2.25 },
  { amp: 50, freq: 0.014, speed: 0.85, offset: -24, width: 1.5 },
]

const STEP = 12

export function HeroWaves({
  color,
  strength,
  paused,
}: {
  /** "r, g, b" of the lines */
  color: string
  /** Opacity of the lines (0–1). They are drawn solid and the canvas is faded, so where lines
   * cross they never get darker (or brighter) than one line: that keeps the text contrast. */
  strength: number
  paused: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const startRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    pausedRef.current = paused
    if (!paused) startRef.current()
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let time = 0
    let frameId = 0
    let onScreen = true

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.strokeStyle = `rgb(${color})`
      const scale = Math.min(Math.max(width / 1280, 0.6), 1.3)
      // Desktop: across the middle of the hero; phones: through the top of the stacked hero
      const base = width >= 1024 ? height * 0.55 : Math.min(height * 0.32, 460)
      for (const wave of WAVES) {
        ctx.beginPath()
        for (let x = 0; x <= width + STEP; x += STEP) {
          const envelope = 0.35 + 0.65 * Math.sin((Math.min(x, width) / width) * Math.PI)
          const y =
            base +
            wave.offset * scale +
            Math.sin((x * wave.freq) / scale + time * wave.speed) * wave.amp * scale * envelope
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.lineWidth = wave.width
        ctx.stroke()
      }
    }

    const frame = () => {
      frameId = 0
      if (!onScreen || document.hidden || pausedRef.current || reducedMotion.matches) return
      time += 0.02
      draw()
      frameId = requestAnimationFrame(frame)
    }

    const start = () => {
      if (!frameId) frameId = requestAnimationFrame(frame)
    }
    startRef.current = start

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
    }

    const resizeObserver = new ResizeObserver(resize)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true
      if (onScreen) start()
    })
    const onVisibility = () => {
      if (!document.hidden) start()
    }
    const onMotionChange = () => {
      draw()
      start()
    }

    // Wait for the first paint, so the canvas never delays the headline
    const idle = requestAnimationFrame(() => {
      resizeObserver.observe(canvas)
      visibilityObserver.observe(canvas)
      document.addEventListener('visibilitychange', onVisibility)
      reducedMotion.addEventListener('change', onMotionChange)
      start()
    })

    return () => {
      cancelAnimationFrame(idle)
      cancelAnimationFrame(frameId)
      frameId = 0
      startRef.current = () => undefined
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      reducedMotion.removeEventListener('change', onMotionChange)
    }
  }, [color])

  return (
    <canvas
      ref={canvasRef}
      className='absolute inset-0 h-full w-full'
      style={{ opacity: strength }}
    />
  )
}
