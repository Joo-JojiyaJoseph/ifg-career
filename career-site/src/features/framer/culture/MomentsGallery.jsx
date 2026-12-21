import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useReducedMotion } from 'framer-motion'

// width, height, drop: the staggered collage rhythm (same as the design)
const SHAPES = [[450, 400, 30], [360, 460, 140], [430, 400, 0], [380, 430, 170], [470, 400, 60], [390, 450, 120]]
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function Arrow({ dir }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={dir < 0 ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  )
}

Arrow.propTypes = { dir: PropTypes.number.isRequired }

/** Port of the design's "Moments Gallery": an auto-scrolling, staggered photo strip; hovering a photo opens its details. */
export function MomentsGallery({ items, speed = 40, size = 1, gap = 28, radius = 14, tint = 0.94, accent = 'rgb(13, 43, 133)' }) {
  const reduce = useReducedMotion()
  const track = useRef(null)
  const hold = useRef(false)
  const [active, setActive] = useState(null)
  const [paused, setPaused] = useState(false)
  const posRef = useRef(0)
  const goal = useRef(null)
  const loop = !reduce && items.length > 1
  const copies = loop ? 3 : 1

  useEffect(() => {
    const el = track.current
    if (!el || !loop) return undefined
    let frame = 0
    let last = performance.now()
    const spanOf = () => {
      const first = el.children[0]
      const next = el.children[items.length]
      return first && next ? next.offsetLeft - first.offsetLeft : 0
    }
    // start on the middle copy so the left arrow has room too
    let pos = el.scrollLeft || spanOf()
    el.scrollLeft = pos
    const tick = (now) => {
      const dt = Math.min(now - last, 60) / 1000
      last = now
      const span = spanOf()
      if (goal.current === null && Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft // dragged or swiped
      if (goal.current !== null) {
        // arrow click: ease towards the target
        const d = goal.current - pos
        pos += d * Math.min(1, dt * 7)
        if (Math.abs(d) < 0.5) { pos = goal.current; goal.current = null }
      } else if (!paused && !hold.current) {
        pos += speed * dt
      }
      if (span) {
        if (pos >= span * 2) { pos -= span; if (goal.current !== null) goal.current -= span }
        if (pos < span * 0.5) { pos += span; if (goal.current !== null) goal.current += span }
      }
      el.scrollLeft = pos
      posRef.current = pos
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [loop, paused, speed, items.length, size, gap])

  const release = () => { hold.current = false; setActive(null) }
  const move = (dir) => {
    const step = dir * 420 * size
    if (loop) goal.current = (goal.current !== null ? goal.current : posRef.current) + step
    else track.current?.scrollBy({ left: step, behavior: reduce ? 'auto' : 'smooth' })
  }
  const body = { fontFamily: '"DM Sans", sans-serif', fontSize: 15, lineHeight: '1.45em', color: '#fff', margin: 0 }
  // Same plain pill buttons as the design: 44px high, white, thin navy border, text arrows, no hover fill.
  const button = 'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[rgba(13,43,133,0.25)] bg-white p-0 text-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-fx-blue'

  return (
    <div className="flex w-full flex-col gap-6" onMouseEnter={() => setPaused(false)}>
      <div ref={track} onFocus={() => setPaused(false)} className="flex items-start overflow-x-auto overflow-y-hidden pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ gap }}>
        {Array.from({ length: copies }).flatMap((_, c) => items.map((s, i) => {
          const key = `${c}-${i}`
          const open = active === key
          const [w, h, drop] = SHAPES[i % SHAPES.length]
          const lines = (s.full || '').split('\n').map((t) => t.trim()).filter(Boolean)
          return (
            <div
              key={key}
              role="button"
              tabIndex={c === 0 ? 0 : -1}
              aria-hidden={c > 0}
              aria-expanded={open}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') { hold.current = true; setActive(key) } }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') release() }}
              onClick={(e) => { if (e.nativeEvent.pointerType === 'mouse') return; if (open) release(); else { hold.current = true; setActive(key) } }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (open) release(); else { hold.current = true; setActive(key) } } }}
              onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { hold.current = true; setActive(key) } }}
              onBlur={release}
              className="relative shrink-0 cursor-pointer overflow-hidden"
              style={{ width: `min(${w * size}px, 84vw)`, height: h * size, marginTop: drop * size, borderRadius: radius, background: accent }}
            >
              {s.image ? <img src={s.image} alt={s.title} draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ transform: open && !reduce ? 'scale(1.05)' : 'scale(1)', transition: reduce ? 'none' : `transform 0.7s ${EASE}` }} /> : null}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(4, 12, 35, 0) 45%, rgba(4, 12, 35, 0.85) 100%)' }} />
              <div className="absolute inset-0" style={{ background: accent, opacity: open ? tint : 0, transition: reduce ? 'none' : 'opacity 0.4s' }} />
              <div className="absolute inset-x-6 bottom-6">
                <h3 className="m-0 font-fx text-[26px] font-medium leading-[1.2em] tracking-[-0.02em] text-white">{s.title}</h3>
                <p style={{ ...body, marginTop: 6 }}>{s.short}</p>
                <div className="grid" style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: reduce ? 'none' : `grid-template-rows 0.45s ${EASE}, opacity 0.35s` }}>
                  <ul className="m-0 min-h-0 list-none overflow-hidden p-0">
                    {lines.map((t, k) => (
                      <li key={k} style={{ ...body, fontSize: 14, borderTop: '1px solid rgba(255, 255, 255, 0.24)', paddingTop: 9, marginTop: k === 0 ? 16 : 9 }}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )
        }))}
      </div>
      <div className="flex justify-center gap-3">
        <button type="button" className={button} onClick={() => move(-1)} aria-label="Previous photos"><Arrow dir={-1} /></button>
        <button type="button" className={button} onClick={() => move(1)} aria-label="Next photos"><Arrow dir={1} /></button>
      </div>
    </div>
  )
}

MomentsGallery.propTypes = { items: PropTypes.array.isRequired, speed: PropTypes.number, size: PropTypes.number, gap: PropTypes.number, radius: PropTypes.number, tint: PropTypes.number, accent: PropTypes.string }
