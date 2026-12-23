import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * The card photo carousel from the design ("PhotoFade"): cross-fades through up to five photos with a slow zoom,
 * little dots at the top right to jump to a photo, pauses while the pointer is over it and only runs while on screen.
 * With a single photo it stays still.
 */
export function PhotoFade({ images, alt, interval = 4, fade = 1.1, zoom = 1.06 }) {
  const pics = images.filter(Boolean)
  const n = pics.length
  const reduced = useReducedMotion()
  const root = useRef(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver((entries) => setVisible(entries.some((entry) => entry.isIntersecting)), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (n < 2 || paused || !visible || reduced) return undefined
    const timer = setInterval(() => setIndex((value) => (value + 1) % n), Math.max(1500, interval * 1000))
    return () => clearInterval(timer)
  }, [n, paused, visible, reduced, interval])

  const current = index % n

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-[#0D2B85]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {pics.map((src, k) => (
        <img
          key={src}
          src={src}
          alt={k === current ? alt : ''}
          aria-hidden={k !== current}
          loading={k === 0 ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            opacity: k === current ? 1 : 0,
            transform: k === current && n > 1 && !reduced ? `scale(${zoom})` : 'scale(1)',
            transition: `opacity ${fade}s ease, transform ${interval + fade}s ease-out`,
          }}
        />
      ))}
      {n > 1 ? (
        <div className="absolute right-[18px] top-[18px] z-20 flex gap-1.5">
          {pics.map((src, k) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${k + 1} of ${n}`}
              aria-current={k === current}
              onClick={(event) => { event.stopPropagation(); event.preventDefault(); setIndex(k) }}
              className={`h-2 rounded-lg border-0 p-0 shadow-[0_1px_4px_rgba(0,0,0,0.25)] transition-[width,background-color] duration-[350ms] ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${k === current ? 'w-[22px] bg-white' : 'w-2 bg-white/55'}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

PhotoFade.propTypes = {
  images: PropTypes.arrayOf(PropTypes.string).isRequired,
  alt: PropTypes.string,
  interval: PropTypes.number,
  fade: PropTypes.number,
  zoom: PropTypes.number,
}
