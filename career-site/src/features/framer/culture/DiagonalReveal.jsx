import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { m, useScroll, useSpring, useTransform } from 'framer-motion'

const smoother = (t) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function Char({ char, d, progress, band, dimmed }) {
  const opacity = useTransform(progress, (p) => {
    if (d === null) return dimmed
    const edge = p * (1 + band)
    return dimmed + (1 - dimmed) * smoother((edge - d) / band)
  })
  return <m.span data-char="" style={{ opacity, display: 'inline-block' }}>{char === ' ' ? '\u00A0' : char}</m.span>
}

Char.propTypes = { char: PropTypes.string, d: PropTypes.number, progress: PropTypes.object, band: PropTypes.number, dimmed: PropTypes.number }

/** Port of the design's "Diagonal Scroll Reveal": every character fades in along a diagonal sweep tied to scroll. */
export function DiagonalReveal({ text, className = '', style, angle = 125, softness = 40, dimmed = 0.6, smoothing = 40, scrollStart = 0.05, scrollEnd = 0.5 }) {
  const ref = useRef(null)
  const [positions, setPositions] = useState([])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const raw = useTransform(scrollYProgress, [scrollStart, scrollEnd], [0, 1], { clamp: true })
  const progress = useSpring(raw, { stiffness: 220 - smoothing * 1.6, damping: 40, mass: 0.6 })
  const band = Math.max(0.05, softness / 100)
  const words = useMemo(() => text.trim().split(/\s+/), [text])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const measure = () => {
      const box = el.getBoundingClientRect()
      const chars = el.querySelectorAll('[data-char]')
      if (!chars.length) return
      const rad = (angle * Math.PI) / 180
      const dx = Math.sin(rad)
      const dy = -Math.cos(rad)
      const values = [...chars].map((c) => {
        const r = c.getBoundingClientRect()
        return (r.left + r.width / 2 - box.left) * dx + (r.top + r.height / 2 - box.top) * dy
      })
      const min = Math.min(...values)
      const span = Math.max(...values) - min || 1
      setPositions(values.map((v) => (v - min) / span))
    }
    measure()
    document.fonts?.ready?.then(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, angle])

  const starts = useMemo(() => words.map((_, i) => words.slice(0, i).reduce((sum, w) => sum + w.length + 1, 0)), [words])
  return (
    <p ref={ref} className={className} style={{ margin: 0, padding: 0, textWrap: 'pretty', ...style }}>
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
          {word.split('').map((ch, ci) => {
            const at = starts[wi] + ci
            return <Char key={ci} char={ch} d={positions[at] ?? null} progress={progress} band={band} dimmed={dimmed} />
          })}
          {wi < words.length - 1 ? <Char char=" " d={positions[starts[wi] + word.length] ?? null} progress={progress} band={band} dimmed={dimmed} /> : null}
        </span>
      ))}
    </p>
  )
}

DiagonalReveal.propTypes = { text: PropTypes.string.isRequired, className: PropTypes.string, style: PropTypes.object, angle: PropTypes.number, softness: PropTypes.number, dimmed: PropTypes.number, smoothing: PropTypes.number, scrollStart: PropTypes.number, scrollEnd: PropTypes.number }
