import PropTypes from 'prop-types'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const clamp = (value) => Math.min(100, Math.max(0, value))

/** Before / after image slider: drag the handle (or use the arrow keys) to reveal the "before" photo over the "after" one. */
const SWEEP = 2.2 // seconds for one pass (the design's sweep)
const PAUSE = 1.4 // seconds to rest at each end
const RESUME = 3 // seconds after the visitor lets go before the sweep carries on

/** Before / after image slider. It sweeps back and forth on its own (like the design) until the visitor takes over; then it waits and resumes. */
export function ImageCompare({ before, after, beforeAlt, afterAlt, initial = 50, className = '' }) {
  const reduced = useReducedMotion()
  const idleSince = useRef(0)
  const visible = useRef(false)
  const box = useRef(null)
  const [pos, setPosState] = useState(initial)
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef(false)
  const posRef = useRef(initial)
  const setPos = useCallback((value) => {
    const next = typeof value === 'function' ? value(posRef.current) : value
    posRef.current = next
    setPosState(next)
  }, [])

  useEffect(() => {
    if (reduced) return undefined
    const node = box.current
    const io = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting }, { threshold: 0.3 })
    if (node) io.observe(node)
    let raf = 0
    let last = performance.now()
    let t = (initial / 100) * SWEEP
    let dir = 1
    let rest = 0
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const held = dragRef.current || now - idleSince.current < RESUME * 1000
      if (visible.current && !held) {
        if (rest > 0) rest -= dt
        else {
          t += dir * dt
          if (t >= SWEEP || t <= 0) { t = Math.min(SWEEP, Math.max(0, t)); dir *= -1; rest = PAUSE }
          const k = t / SWEEP
          setPos((k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2) * 100)
        }
      } else if (held) {
        t = (posRef.current / 100) * SWEEP
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [reduced, initial, setPos])

  const moveTo = useCallback((clientX) => {
    const rect = box.current?.getBoundingClientRect()
    if (rect?.width) setPos(clamp(((clientX - rect.left) / rect.width) * 100))
  }, [setPos])

  const onPointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    dragRef.current = true
    moveTo(event.clientX)
  }
  const onPointerMove = (event) => { if (dragging) moveTo(event.clientX) }
  const onPointerUp = () => { dragRef.current = false; idleSince.current = performance.now(); setDragging(false) }
  const onKeyDown = (event) => {
    idleSince.current = performance.now()
    if (event.key === 'ArrowLeft') { event.preventDefault(); setPos((p) => clamp(p - 5)) }
    if (event.key === 'ArrowRight') { event.preventDefault(); setPos((p) => clamp(p + 5)) }
    if (event.key === 'Home') { event.preventDefault(); setPos(0) }
    if (event.key === 'End') { event.preventDefault(); setPos(100) }
  }

  return (
    <div
      ref={box}
      className={`relative select-none overflow-hidden rounded-3xl bg-[#E8EEFB] ${dragging ? 'cursor-grabbing' : 'cursor-ew-resize'} ${className}`}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <img src={after} alt={afterAlt} className="absolute inset-0 h-full w-full object-cover" draggable="false" loading="lazy" decoding="async" />
      <img
        src={before}
        alt={beforeAlt}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable="false"
        loading="lazy"
        decoding="async"
      />
      <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.25)]" style={{ left: `${pos}%` }} aria-hidden="true" />
      <button
        type="button"
        role="slider"
        aria-label="Compare then and now"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={onKeyDown}
        className="absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0D2B85] shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]"
        style={{ left: `${pos}%` }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 5 2.5 9l4 4M11.5 5l4 4-4 4" />
        </svg>
      </button>
    </div>
  )
}

ImageCompare.propTypes = {
  before: PropTypes.string.isRequired,
  after: PropTypes.string.isRequired,
  beforeAlt: PropTypes.string,
  afterAlt: PropTypes.string,
  initial: PropTypes.number,
  className: PropTypes.string,
}
