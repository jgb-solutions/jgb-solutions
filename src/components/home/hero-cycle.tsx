import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

/*
 * The home hero's moving background, version C (owner, 2026-12-15: "Can we have a third version
 * where the colors inverse over time? and the speed of the animation uses spring?"). Three thin
 * sine waves weave across the hero (Neon, from the Musivo homepage trials) and push forward in
 * spring-like surges: fast, a small overshoot, then slow. Every few seconds the hero turns from
 * black with orange waves to orange with black waves, and back.
 *
 * Contrast at every frame: the colours never fade through a grey where neither black nor white
 * text is readable. The text switches colour at the one point where both give the same contrast
 * (about 4.5:1 on the plain background), and the waves and the glow fade out around that point,
 * so nothing behind the text makes it worse. The frames that would land exactly on that point are
 * skipped.
 *
 * It draws after the first paint (the server sends the black hero), stops when the hero is off
 * screen, the tab is hidden or the visitor pressed pause, and shows the black hero still for
 * anyone who asked for less motion.
 */

const ORANGE = [247, 150, 29] as const
const INK = [5, 7, 8] as const

type Wave = { amp: number; freq: number; speed: number; offset: number; width: number }

// The first wave leads and is the thickest; the others follow, thinner
const WAVES: Array<Wave> = [
  { amp: 90, freq: 0.008, speed: 1.1, offset: 0, width: 3 },
  { amp: 70, freq: 0.011, speed: -1.4, offset: 24, width: 2.25 },
  { amp: 50, freq: 0.014, speed: 0.85, offset: -24, width: 1.5 },
]

const STEP = 12

// The colour cycle, in seconds: black, turn to orange, orange, turn back
const HOLD = 6
const TURN = 2.5
const CYCLE = 2 * (HOLD + TURN)

// Opacity of the lines on each background
const LINES_ON_BLACK = 0.45
const LINES_ON_ORANGE = 0.18

// The spring: each surge moves the waves by KICK radians, rings and settles within SURGE seconds
const SURGE = 3.2
const KICK = 2.6
const DRIFT = 0.35
const DAMPING = 0.32
const STIFFNESS = 7

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: ReadonlyArray<number>) =>
  0.2126 * channel(r ?? 0) + 0.7152 * channel(g ?? 0) + 0.0722 * channel(b ?? 0)
const mixColour = (a: ReadonlyArray<number>, b: ReadonlyArray<number>, t: number) =>
  a.map((value, i) => value + ((b[i] ?? 0) - value) * t)

// White text keeps 4.5:1 up to this background luminance; black text from the next one up (with a
// small margin, so rounding never lands a frame just under 4.5)
const AA = 4.55
const WHITE_LIMIT = 1.05 / AA - 0.05
const BLACK_LIMIT = AA * (luminance(INK) + 0.05) - 0.05

/** How much orange the hero shows (0 black … 1 orange) at the given switch point. */
function findMix(limit: number) {
  let low = 0
  let high = 1
  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2
    if (luminance(mixColour(INK, ORANGE, mid)) < limit) low = mid
    else high = mid
  }
  return (low + high) / 2
}
const WHITE_MAX_MIX = findMix(WHITE_LIMIT)
const BLACK_MIN_MIX = findMix(BLACK_LIMIT)
export const SWITCH = (WHITE_MAX_MIX + BLACK_MIN_MIX) / 2

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1)

/** Orange share of the hero at time `t` (seconds), never inside the unreadable gap. */
export function colourMix(t: number) {
  const s = ((t % CYCLE) + CYCLE) % CYCLE
  let mix: number
  if (s < HOLD) mix = 0
  else if (s < HOLD + TURN) mix = smooth((s - HOLD) / TURN)
  else if (s < 2 * HOLD + TURN) mix = 1
  else mix = 1 - smooth((s - 2 * HOLD - TURN) / TURN)
  if (mix > WHITE_MAX_MIX && mix < BLACK_MIN_MIX) mix = mix < SWITCH ? WHITE_MAX_MIX : BLACK_MIN_MIX
  return mix
}

/**
 * The main hero button, the hero's colours inverted: orange with black text on the black hero,
 * black with white text on the orange one. Its background fades along with the hero's turn
 * (owner, 2026-12-15: the button colours "need to transition greatly"), and its label switches
 * where both labels give the same contrast; the frames that would land in between are skipped,
 * as for the hero text, so the label keeps 4.5:1 on the button at every frame.
 */
const BUTTON_WHITE_MIN = 1 - WHITE_MAX_MIX
const BUTTON_BLACK_MAX = 1 - BLACK_MIN_MIX
export function buttonColours(mix: number) {
  let m = mix
  if (m > BUTTON_BLACK_MAX && m < BUTTON_WHITE_MIN)
    m = m < (BUTTON_BLACK_MAX + BUTTON_WHITE_MIN) / 2 ? BUTTON_BLACK_MAX : BUTTON_WHITE_MIN
  return {
    background: mixColour(ORANGE, INK, m).map(Math.round),
    label: m >= BUTTON_WHITE_MIN ? ('paper' as const) : ('ink' as const),
  }
}

/**
 * How visible the waves and glow are at a given mix: full on plain black or orange, none at the
 * switch. Each side fades over its whole way to the switch, since the background gets closer to
 * the text colour all the way there; on orange they come in late, once it is nearly full.
 */
export function decorStrength(mix: number) {
  return mix < SWITCH
    ? smooth(clamp01(1 - mix / SWITCH))
    : smooth(clamp01((mix - SWITCH) / (1 - SWITCH))) ** 3
}

/** A damped spring's step response: rises fast, overshoots, settles at 1. */
function springStep(t: number) {
  const zeta = DAMPING
  const omega = STIFFNESS
  const damped = omega * Math.sqrt(1 - zeta * zeta)
  return (
    1 -
    Math.exp(-zeta * omega * t) *
      (Math.cos(damped * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(damped * t))
  )
}

/** Wave phase at time `t`: a slow drift plus one spring surge every SURGE seconds. */
function wavePhase(t: number) {
  const surge = Math.floor(t / SURGE)
  return DRIFT * t + KICK * (surge + springStep(t - surge * SURGE))
}

export function HeroCycle({
  sectionRef,
  paused,
}: {
  sectionRef: RefObject<HTMLElement | null>
  paused: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const floodRef = useRef<HTMLDivElement>(null)
  const warmGlowRef = useRef<HTMLDivElement>(null)
  const darkGlowRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(paused)
  const startRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    pausedRef.current = paused
    if (!paused) startRef.current()
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const section = sectionRef.current
    const flood = floodRef.current
    const warmGlow = warmGlowRef.current
    const darkGlow = darkGlowRef.current
    if (!canvas || !ctx || !section || !flood || !warmGlow || !darkGlow) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let clock = 0
    let last = 0
    let frameId = 0
    let onScreen = true

    const draw = () => {
      const still = reducedMotion.matches
      const mix = still ? 0 : colourMix(clock)
      const strength = decorStrength(mix)
      const light = mix >= SWITCH

      section.dataset.tone = light ? 'light' : 'dark'
      const button = buttonColours(mix)
      section.style.setProperty('--hero-button', `rgb(${button.background.join(', ')})`)
      section.style.setProperty('--hero-button-label', `var(--color-${button.label})`)
      flood.style.opacity = String(mix)
      warmGlow.style.opacity = String(light ? 0 : strength)
      darkGlow.style.opacity = String(light ? strength : 0)
      canvas.style.opacity = String(strength * (light ? LINES_ON_ORANGE : LINES_ON_BLACK))

      ctx.clearRect(0, 0, width, height)
      const [r, g, b] = light ? INK : ORANGE
      ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`
      const scale = Math.min(Math.max(width / 1280, 0.6), 1.3)
      // Desktop: across the middle of the hero; phones: through the top of the stacked hero
      const base = width >= 1024 ? height * 0.55 : Math.min(height * 0.32, 460)
      const phase = wavePhase(clock)
      for (const wave of WAVES) {
        ctx.beginPath()
        for (let x = 0; x <= width + STEP; x += STEP) {
          const envelope = 0.35 + 0.65 * Math.sin((Math.min(x, width) / width) * Math.PI)
          const y =
            base +
            wave.offset * scale +
            Math.sin((x * wave.freq) / scale + phase * wave.speed) * wave.amp * scale * envelope
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.lineWidth = wave.width
        ctx.stroke()
      }
    }

    const frame = (now: number) => {
      frameId = 0
      if (!onScreen || document.hidden || pausedRef.current || reducedMotion.matches) {
        last = 0
        return
      }
      // Time only runs while the hero is moving, so pausing freezes the colours and the waves
      if (last) clock += Math.min(now - last, 50) / 1000
      last = now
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
  }, [sectionRef])

  return (
    <>
      <div ref={floodRef} className='hero-flood' />
      <div ref={warmGlowRef} className='hero-glow' />
      <div ref={darkGlowRef} className='hero-glow hero-glow-dark' style={{ opacity: 0 }} />
      <canvas
        ref={canvasRef}
        className='absolute inset-0 h-full w-full'
        style={{ opacity: LINES_ON_BLACK }}
      />
    </>
  )
}
