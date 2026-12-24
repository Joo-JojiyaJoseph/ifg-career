import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { EASE } from '../ease'

// Soft drifting blue blobs behind the journey stage (set to false for a plain white stage).
const SHOW_BLOBS = true
const BLOBS = [
  { left: '-6%', top: '4%', size: 480, bg: 'rgba(0, 151, 252, 0.24)', x: [0, 220, 60, 0], y: [0, 90, 170, 0], s: [1, 1.3, 0.95, 1], d: 9, sy: -160 },
  { left: '62%', top: '38%', size: 540, bg: 'rgba(120, 190, 255, 0.30)', x: [0, -240, -80, 0], y: [0, -120, -40, 0], s: [1, 0.92, 1.28, 1], d: 11, sy: 200 },
  { left: '30%', top: '-14%', size: 400, bg: 'rgba(13, 43, 133, 0.12)', x: [0, 160, -120, 0], y: [0, 140, 60, 0], s: [1, 1.25, 1.05, 1], d: 13, sy: -90 },
]

// How a year looks by its distance from the centre of the dial: 0, 1, 2, 3
const SCALE = [1, 0.42, 0.24, 0.16]
const ALPHA = [1, 0.36, 0.18, 0]
const DROP = [0, 0.99, 1.48, 1.84]
const mix = (list, d) => {
  const a = Math.min(Math.floor(d), list.length - 1)
  const b = Math.min(a + 1, list.length - 1)
  return list[a] + (list[b] - list[a]) * Math.min(1, d - a)
}

const sans = { fontFamily: '"Instrument Sans", sans-serif', margin: 0 }
const TEXT = 'rgb(13, 43, 133)'
const ACCENT = 'rgb(0, 130, 240)'

/**
 * Port of the design's "Scroll Journey": the heading and a year dial stay pinned while scrolling steps through the milestones.
 * Same maths as the original: 80% of the viewport height of scrolling per year, a 560px stage, snapping to each year.
 */
export function ScrollJourney({ items, label = 'Our Journey.', stageHeight = 560, scrollLength = 80, yearSize = 108 }) {
  const reduce = useReducedMotion() ?? false
  const root = useRef(null)
  const count = items.length
  const [scrolled, setScrolled] = useState(0)
  const [view, setView] = useState({ w: 1200, h: 800 })
  const step = Math.round((view.h * scrollLength) / 100)
  const pos = Math.min(scrolled, count - 1)
  const active = Math.round(pos)
  const phone = view.w < 700
  const looping = false // Framer: loop is off, so 2026 is the last year (no wrap to 2016/2017)
  const h = Math.min(phone ? Math.max(stageHeight, 460) : stageHeight, view.h - 120)
  const stick = Math.max(100, Math.round((view.h - h) / 2))

  useEffect(() => {
    let timer = 0
    let frame = 0
    let touching = false
    const passed = () => (root.current ? -root.current.getBoundingClientRect().top : 0)
    const read = () => {
      frame = 0
      setScrolled(Math.max(0, Math.min(count - 1, passed() / step)))
    }
    const settle = () => {
      const y = passed()
      if (touching || reduce || y <= 0 || y >= (count - 1) * step) return
      const diff = Math.round(y / step) * step - y
      if (Math.abs(diff) > 2) window.scrollBy({ top: diff, behavior: 'smooth' })
    }
    const wait = () => { window.clearTimeout(timer); timer = window.setTimeout(settle, 160) }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); wait() }
    const measure = () => { setView({ w: root.current?.clientWidth || window.innerWidth, h: window.innerHeight }); read() }
    const down = () => { touching = true }
    const up = () => { touching = false; wait() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchend', up, { passive: true })
    window.addEventListener('touchcancel', up, { passive: true })
    measure()
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchend', up)
      window.removeEventListener('touchcancel', up)
    }
  }, [reduce, count, step])

  const size = Math.min(phone ? 80 : view.w < 1000 ? 110 : 400, yearSize, h * 0.28)
  const small = { ...sans, fontSize: 13, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase' }
  const pad2 = (n) => String(n).padStart(2, '0')
  const item = items[active]
  const parts = String(item.title || '').split(' — ')
  const titleHead = parts.length > 1 ? `${parts[0]} —` : item.title
  const titleTail = parts.length > 1 ? parts.slice(1).join(' — ') : ''
  const words = String(label).trim().split(' ')
  const last = words.length > 1 ? words.pop() : ''
  const progress = count > 1 ? pos / (count - 1) : 1

  const go = (i) => {
    if (!root.current) return
    const passedNow = -root.current.getBoundingClientRect().top
    window.scrollBy({ top: i * step - passedNow, behavior: reduce ? 'auto' : 'smooth' })
  }
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, delay, ease: EASE } },
  })

  return (
    <div ref={root} style={{ position: 'relative', width: '100%', height: h + stick + (count - 1) * step }}>
      <div style={{ position: 'sticky', top: 0, height: h + stick, paddingTop: stick, background: '#fff', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', gap: phone ? 20 : 32 }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, height: '100vh', left: '50%', width: '100vw', transform: 'translateX(-50%)', overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
          {SHOW_BLOBS && BLOBS.map((b, i) => (
            // The outer layer drifts with the scroll, the inner one keeps floating on its own.
            <div key={i} style={{ position: 'absolute', left: b.left, top: b.top, width: b.size, height: b.size, transform: `translate3d(0, ${Math.round(progress * b.sy)}px, 0)`, willChange: 'transform' }}>
              <m.div
                animate={reduce ? undefined : { x: b.x, y: b.y, scale: b.s }}
                transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
                style={{ width: '100%', height: '100%', borderRadius: '50%', background: b.bg, filter: 'blur(70px)', willChange: 'transform' }}
              />
            </div>
          ))}
        </div>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
          <h2 style={{ ...sans, fontSize: phone ? 40 : 64, fontWeight: 500, lineHeight: 1.1, letterSpacing: '-0.03em', color: TEXT }}>
            {words.join(' ')}{' '}
            <span style={{ fontFamily: '"Instrument Serif", serif', fontStyle: 'italic', fontWeight: 400, color: ACCENT }}>{last}</span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 12 }}>
            {!phone ? (
              <div style={{ width: 160, height: 2, background: 'rgba(13, 43, 133, 0.12)' }}>
                <div style={{ width: '100%', height: 2, background: ACCENT, transformOrigin: 'left', transform: `scaleX(${progress})` }} />
              </div>
            ) : null}
            <p style={{ ...small, color: TEXT, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{pad2(active + 1)} / {pad2(count)}</p>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, flex: 1, minHeight: 0, display: 'flex', flexDirection: phone ? 'column' : 'row', alignItems: 'stretch', gap: phone ? 16 : 72, borderTop: '1px solid rgba(13, 43, 133, 0.14)' }}>
          <div style={{ position: 'relative', flex: phone ? '1 1 0' : `0 0 ${Math.round(size * 2.7)}px`, minWidth: 0, minHeight: 0, overflow: 'hidden' }} aria-hidden="true">
            {items.map((s, i) => {
              let d = i - pos
              if (looping) d = ((((d + count / 2) % count) + count) % count) - count / 2
              const far = Math.abs(d)
              if (far >= 3 || !String(s.year || '').trim()) return null
              const scale = mix(SCALE, far)
              const y = Math.sign(d) * mix(DROP, far) * size * 0.98
              return (
                <button
                  type="button"
                  key={s.title}
                  onClick={() => go(i)}
                  tabIndex={-1}
                  aria-current={i === active ? 'step' : undefined}
                  style={{ ...sans, background: 'none', border: 0, padding: 0, textAlign: 'left', fontWeight: 600, lineHeight: '1.6em', letterSpacing: '0em', fontVariantNumeric: 'tabular-nums', fontSize: size, color: TEXT, opacity: mix(ALPHA, far), position: 'absolute', left: 0, top: '50%', whiteSpace: 'nowrap', transformOrigin: 'left center', cursor: i === active ? 'default' : 'pointer', transform: `translate(0px, calc(-50% + ${y}px)) scale(${scale})` }}
                >
                  {s.year}
                </button>
              )
            })}
          </div>

          <div style={{ position: 'relative', flex: phone ? '1.6 1 0' : '1 1 0', minWidth: 0 }} aria-live="polite">
            <div style={{ position: 'absolute', left: 0, right: 0, top: phone ? 0 : '3%', bottom: phone ? 0 : '3%', boxSizing: 'border-box', background: 'rgb(244, 247, 253)', border: '1px solid rgba(13, 43, 133, 0.1)', borderLeft: `4px solid ${ACCENT}`, borderRadius: 20, boxShadow: '0 24px 60px rgba(13, 43, 133, 0.1)', overflow: 'hidden' }}>
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={active}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -20, transition: { duration: 0.18 } }}
                  style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: phone ? 'column' : 'row', alignItems: 'stretch', gap: phone ? 12 : 32, boxSizing: 'border-box', padding: phone ? 14 : 28 }}
                >
                  <div style={{ flex: '1 1 0', minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: phone ? 8 : 18, padding: phone ? '0 4px' : '0 8px 0 20px', order: phone ? 2 : 1 }}>
                    <m.h3 {...rise(0)} style={{ ...sans, fontSize: phone ? 22 : 32, fontWeight: 600, lineHeight: '1.2em', letterSpacing: '-0.02em', color: TEXT }}>
                      {titleHead}
                      {titleTail ? <span style={{ fontFamily: '"Instrument Serif", serif', fontStyle: 'italic', fontWeight: 400, letterSpacing: 0, color: ACCENT }}>{' '}{titleTail}</span> : null}
                    </m.h3>
                    <m.p {...rise(0.08)} style={{ fontFamily: '"DM Sans", sans-serif', fontSize: phone ? 14 : 17, lineHeight: '1.6em', margin: 0, maxWidth: 540, color: 'rgb(55, 71, 74)' }}>{item.description}</m.p>
                  </div>
                  {item.image ? (
                    <m.div
                      initial={reduce ? false : { opacity: 0, scale: 1.06, clipPath: 'inset(0 0 100% 0)' }}
                      animate={{ opacity: 1, scale: 1, clipPath: 'inset(0 0 0% 0)', transition: { duration: 0.7, delay: 0.1, ease: EASE } }}
                      style={{ order: phone ? 1 : 2, flex: phone ? '0 0 auto' : '0 0 54%', alignSelf: phone ? 'auto' : 'stretch', display: 'flex', alignItems: 'center', justifyContent: 'center', width: phone ? '100%' : undefined, maxHeight: phone ? 220 : undefined, minWidth: 0, minHeight: 0 }}
                    >
                      {/* The whole picture, never cropped: it scales down to the card and keeps its own proportions. */}
                      <img src={item.image} alt={item.title} loading="lazy" decoding="async" style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', borderRadius: 14 }} />
                    </m.div>
                  ) : null}
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

ScrollJourney.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({ year: PropTypes.string, title: PropTypes.string.isRequired, description: PropTypes.string.isRequired, image: PropTypes.string })).isRequired,
  label: PropTypes.string,
  stageHeight: PropTypes.number,
  scrollLength: PropTypes.number,
  yearSize: PropTypes.number,
}
