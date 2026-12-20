import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useReducedMotion } from 'framer-motion'

// width, height, drop: the staggered collage rhythm (same as the design)
const SHAPES = [[450, 400, 30], [360, 460, 140], [430, 400, 0], [380, 430, 170], [470, 400, 60], [390, 450, 120]]
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/** Port of the design's "Moments Gallery": an auto-scrolling, staggered photo strip; hovering a photo opens its details. */
export function MomentsGallery({ items, speed = 40, size = 1, gap = 28, radius = 14, tint = 0.94, accent = 'rgb(13, 43, 133)' }) {
  const reduce = useReducedMotion()
  const track = useRef(null)
  const hold = useRef(false)
  const [active, setActive] = useState(null)
  const [paused, setPaused] = useState(false)
  const loop = !reduce && items.length > 1
  const copies = loop ? 3 : 1

  useEffect(() => {
    const el = track.current
    if (!el || !loop) return undefined
    let frame = 0
    let last = performance.now()
    let pos = el.scrollLeft
    const tick = (now) => {
      const dt = Math.min(now - last, 60) / 1000
      last = now
      const first = el.children[0]
      const next = el.children[items.length]
      const span = first && next ? next.offsetLeft - first.offsetLeft : 0
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft
      if (!paused && !hold.current) {
        pos += speed * dt
        if (span && pos >= span) pos -= span
        el.scrollLeft = pos
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [loop, paused, speed, items.length, size, gap])

  const release = () => { hold.current = false; setActive(null) }
  const move = (dir) => track.current?.scrollBy({ left: dir * 420 * size, behavior: reduce ? 'auto' : 'smooth' })
  const body = { fontFamily: '"DM Sans", sans-serif', fontSize: 15, lineHeight: '1.45em', color: '#fff', margin: 0 }
  const button = 'flex h-11 min-w-11 items-center justify-center rounded-full border border-[rgba(13,43,133,0.25)] bg-white px-4 font-fxbody text-sm transition hover:bg-[rgb(13,43,133)] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-fx-blue'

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
      <div className="flex justify-center gap-2.5">
        <button type="button" className={button} style={{ color: accent }} onClick={() => move(-1)} aria-label="Previous photos">←</button>
        <button type="button" className={button} style={{ color: accent }} onClick={() => move(1)} aria-label="Next photos">→</button>
      </div>
    </div>
  )
}

MomentsGallery.propTypes = { items: PropTypes.array.isRequired, speed: PropTypes.number, size: PropTypes.number, gap: PropTypes.number, radius: PropTypes.number, tint: PropTypes.number, accent: PropTypes.string }
