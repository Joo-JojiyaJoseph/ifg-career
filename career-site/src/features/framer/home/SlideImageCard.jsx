import PropTypes from 'prop-types'
import { useEffect, useId, useRef } from 'react'
import { useMotionValue, useReducedMotion, useScroll } from 'framer-motion'

const clamp01 = (v) => Math.min(1, Math.max(0, v))

/**
 * Port of the design's "SlideImageCard": a glass text card with a photo that slides out of its edge as the card scrolls
 * into view (scroll-linked clip-path wipe). Same numbers as the original component.
 */
export function SlideImageCard({ image, alt = '', title, description, imageSide = 'left', imageZoom = 1, focusX = 50, focusY = 50, className = '' }) {
  const rootId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const groupRef = useRef(null)
  const reduced = useReducedMotion()
  const progress = useMotionValue(reduced ? 1 : 0)
  const { scrollYProgress } = useScroll({ target: groupRef, offset: ['start end', 'end start'] })

  useEffect(() => {
    const apply = (v) => groupRef.current?.style.setProperty('--p', String(v))
    apply(progress.get())
    return progress.on('change', apply)
  }, [progress])

  useEffect(() => {
    if (reduced) {
      progress.set(1)
      return undefined
    }
    const update = (v) => progress.set(clamp01((v - 0.2) / 0.28))
    update(scrollYProgress.get())
    return scrollYProgress.on('change', update)
  }, [reduced, scrollYProgress, progress])

  const left = imageSide === 'left'
  const css = `
    [data-sic="${rootId}"] { container-type: inline-size; position: relative; --sic-h: 430px; --sic-mh: 351px; --sic-cw: 60%; --sic-iw: 60%; --sic-gap: 5px; --sic-cr: 22px; --sic-ir: 22px; --sic-pad: 40px; --sic-zoom: ${imageZoom}; --sic-from: rgba(255,255,255,0); --sic-to: rgba(255,255,255,0.2); --sic-angle: 135deg; --sic-bw: 1.5px; --sic-bc: rgba(127,176,255,0.55); }
    [data-sic="${rootId}"] * { box-sizing: border-box; }
    [data-sic="${rootId}"] .sic-group { --p: 0; position: relative; width: 100%; min-height: var(--sic-h); display: flex; flex-direction: ${left ? 'row' : 'row-reverse'}; align-items: stretch; gap: var(--sic-gap); }
    [data-sic="${rootId}"] .sic-media { position: relative; z-index: 1; flex: 0 1 var(--sic-iw); min-width: 0; overflow: hidden; border-radius: ${left ? 'var(--sic-ir) 0 0 var(--sic-ir)' : '0 var(--sic-ir) var(--sic-ir) 0'}; clip-path: ${left ? 'inset(0 0 0 calc((1 - var(--p)) * 100%))' : 'inset(0 calc((1 - var(--p)) * 100%) 0 0)'}; opacity: calc(var(--p) * 30); will-change: clip-path; border: var(--sic-bw) solid var(--sic-bc); ${left ? 'border-right: 0;' : 'border-left: 0;'} }
    [data-sic="${rootId}"] .sic-media img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; object-position: ${focusX}% ${focusY}%; transform: scale(calc(1 + (var(--sic-zoom) - 1) * (1 - var(--p)))); will-change: transform; user-select: none; }
    [data-sic="${rootId}"] .sic-card { position: relative; z-index: 2; flex: 1 1 var(--sic-cw); min-width: 0; overflow: hidden; border-radius: ${left ? 'calc(var(--sic-cr) * (1 - var(--p))) var(--sic-cr) var(--sic-cr) calc(var(--sic-cr) * (1 - var(--p)))' : 'var(--sic-cr) calc(var(--sic-cr) * (1 - var(--p))) calc(var(--sic-cr) * (1 - var(--p))) var(--sic-cr)'}; background: linear-gradient(var(--sic-angle), var(--sic-from), var(--sic-to)); isolation: isolate; display: flex; align-items: center; border: var(--sic-bw) solid var(--sic-bc); ${left ? 'border-left-color' : 'border-right-color'}: color-mix(in srgb, var(--sic-bc) calc((1 - var(--p)) * 100%), transparent); }
    [data-sic="${rootId}"] .sic-text { position: relative; z-index: 1; width: 100%; padding: var(--sic-pad); display: flex; flex-direction: column; gap: 14px; text-align: left; }
    [data-sic="${rootId}"] .sic-text h3 { margin: 0; color: #fff; font-family: 'Instrument Sans', sans-serif; font-size: 32px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; }
    [data-sic="${rootId}"] .sic-text p { margin: 0; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 17px; font-weight: 400; line-height: 1.6; }
    @container (max-width: 560px) {
      [data-sic="${rootId}"] .sic-group { min-height: var(--sic-mh); flex-direction: column; }
      [data-sic="${rootId}"] .sic-media { flex: 0 1 44%; width: 100%; min-height: 200px; border-radius: var(--sic-ir) var(--sic-ir) 0 0; clip-path: inset(calc((1 - var(--p)) * 100%) 0 0 0); border: var(--sic-bw) solid var(--sic-bc); border-bottom: 0; }
      [data-sic="${rootId}"] .sic-card { flex: 1 1 auto; border-radius: var(--sic-cr); border-color: var(--sic-bc); border-top-color: color-mix(in srgb, var(--sic-bc) calc((1 - var(--p)) * 100%), transparent); }
      [data-sic="${rootId}"] .sic-text { padding: calc(var(--sic-pad) * .75); }
      [data-sic="${rootId}"] .sic-text h3 { font-size: 26px; }
    }
  `

  return (
    <div data-sic={rootId} className={className}>
      <style>{css}</style>
      <div ref={groupRef} className="sic-group">
        <div className="sic-media"><img src={image} alt={alt} draggable={false} loading="lazy" decoding="async" /></div>
        <div className="sic-card" role="group" aria-label={title}>
          <div className="sic-text">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

SlideImageCard.propTypes = {
  image: PropTypes.string.isRequired,
  alt: PropTypes.string,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  imageSide: PropTypes.oneOf(['left', 'right']),
  imageZoom: PropTypes.number,
  focusX: PropTypes.number,
  focusY: PropTypes.number,
  className: PropTypes.string,
}
