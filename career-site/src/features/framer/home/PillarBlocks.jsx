import PropTypes from 'prop-types'
import { useRef } from 'react'
import { m, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { EASE } from '../ease'

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

function Folder({ item, index, count, pinTop, stack, motionOK, setRef, getNextTop, scrollY }) {
  const cardRef = useRef(null)
  const seen = useInView(cardRef, { once: true, amount: 0.25 })
  const shown = seen || !motionOK

  // How much of this card the next one is covering (0 → 1)
  const cover = useTransform(scrollY, () => {
    if (!stack || index >= count - 1) return 0
    const card = cardRef.current
    if (!card) return 0
    const h = card.offsetHeight || 1
    const nextTop = getNextTop(index)
    if (nextTop == null) return 0
    return clamp01((pinTop + h - nextTop) / h)
  })
  const innerScale = useTransform(cover, (c) => (motionOK ? 1 - c * 0.05 : 1))
  const shade = useTransform(cover, (c) => c * 0.28)

  return (
    <div ref={(node) => setRef(index, node)} style={{ position: stack ? 'sticky' : 'relative', top: stack ? pinTop : undefined, zIndex: index + 1 }}>
      <div ref={cardRef} style={{ position: 'relative', overflow: 'hidden', background: item.background, color: item.color, borderRadius: 16, boxShadow: '0 -14px 36px -26px rgba(13,42,132,0.4)', isolation: 'isolate' }}>
        <m.div style={{ scale: innerScale, transformOrigin: '50% 0%', padding: 'clamp(24px, 4vw, 40px)' }}>
          <m.h3
            initial={false}
            animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 24 }}
            transition={motionOK ? { duration: 0.7, ease: EASE, delay: 0.05 } : { duration: 0 }}
            style={{ margin: '0 0 12px', fontFamily: '"Instrument Sans", sans-serif', fontWeight: 600, fontSize: 28, lineHeight: 1.2 }}
          >
            {item.title}
          </m.h3>
          <m.p
            initial={false}
            animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 16 }}
            transition={motionOK ? { duration: 0.7, ease: EASE, delay: 0.15 } : { duration: 0 }}
            style={{ margin: 0, fontFamily: '"DM Sans", sans-serif', fontSize: 17, lineHeight: 1.6 }}
          >
            {item.description}
          </m.p>
        </m.div>
        <m.div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: '#0B1B3A', opacity: shade, pointerEvents: 'none', zIndex: 3 }} />
      </div>
    </div>
  )
}

Folder.propTypes = {
  item: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  count: PropTypes.number.isRequired,
  pinTop: PropTypes.number.isRequired,
  stack: PropTypes.bool.isRequired,
  motionOK: PropTypes.bool.isRequired,
  setRef: PropTypes.func.isRequired,
  getNextTop: PropTypes.func.isRequired,
  scrollY: PropTypes.object.isRequired,
}

/** Port of the design's "PillarBlocks": cards that pin and stack as you scroll (pin 120px, 80px gap). */
export function PillarBlocks({ items, stickyTop = 120, scrollGap = 80 }) {
  const reduced = useReducedMotion()
  const motionOK = !reduced
  const stack = true
  const refs = useRef([])
  const { scrollY } = useScroll()
  const setRef = (i, node) => { refs.current[i] = node }
  const getNextTop = (i) => {
    const next = refs.current[i + 1]
    return next ? next.getBoundingClientRect().top : null
  }
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: stack ? scrollGap : 24, paddingBottom: stack ? scrollGap : 0 }}>
      {items.map((item, i) => (
        <Folder key={item.title} item={item} index={i} count={items.length} pinTop={stickyTop} stack={stack} motionOK={motionOK} setRef={setRef} getNextTop={getNextTop} scrollY={scrollY} />
      ))}
    </div>
  )
}

PillarBlocks.propTypes = { items: PropTypes.array.isRequired, stickyTop: PropTypes.number, scrollGap: PropTypes.number }
