import PropTypes from 'prop-types'
import { useRef } from 'react'
import { animate, m, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect } from 'react'

const CURTAIN_EASE = [0.76, 0, 0.24, 1]

function edgeFadeMask(top, right, bottom, left) {
  const edge = (dir, pct) => {
    if (!(pct > 0)) return 'linear-gradient(#000, #000)'
    const p = Math.min(pct, 50)
    return `linear-gradient(${dir}, rgba(0,0,0,0) 0%, rgba(0,0,0,0.25) ${p * 0.35}%, rgba(0,0,0,0.7) ${p * 0.7}%, #000 ${p}%)`
  }
  return [edge('to bottom', top), edge('to left', right), edge('to top', bottom), edge('to right', left)].join(', ')
}

/**
 * Port of the design's "AwardImage": a portrait that is revealed by a two-layer curtain when it scrolls into view,
 * settles from a zoom, drifts slightly while scrolling, and is edge-faded so it blends into the background.
 */
export function AwardImage({
  src, alt = '', radius = 8, imageFit = 'cover', imageScale = 100, imageX = 50, imageY = 50,
  circle = false, circleSize = 70, circleY = 40, circleOpacity = 3, parallax = 0,
  fade = true, fadeTop = 14, fadeRight = 14, fadeBottom = 14, fadeLeft = 14,
  framed = false, panelFrom = '#0D2A84', panelTo = '#0A6BD8', outline = 'rgba(13,42,132,0.55)', outlineOffset = 16,
  accent = 'rgb(16, 51, 98)', className = '', style,
}) {
  const reduced = useReducedMotion()
  const live = !reduced
  const rootRef = useRef(null)
  const inView = useInView(rootRef, { once: true, margin: '0px 0px -20% 0px' })
  const { scrollYProgress } = useScroll({ target: rootRef, offset: ['start end', 'end start'] })
  const p = live ? parallax : 0
  const driftY = useTransform(scrollYProgress, [0, 1], [`${-p}%`, `${p}%`])
  const mask = fade && !framed ? edgeFadeMask(fadeTop, fadeRight, fadeBottom, fadeLeft) : undefined
  const zoomRef = useRef(null)

  useEffect(() => {
    if (!live || !inView || !zoomRef.current) return undefined
    const controls = animate(zoomRef.current, { scale: 1 }, { duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 })
    return () => controls.stop()
  }, [live, inView])

  const layerStyle = {
    position: 'absolute', left: 0, right: 0, top: `${-p}%`, height: `${100 + p * 2}%`,
    backgroundImage: `url("${src}")`, backgroundRepeat: 'no-repeat', backgroundSize: imageFit, backgroundPosition: `${imageX}% ${imageY}%`,
  }
  const cover = { position: 'absolute', inset: 0, pointerEvents: 'none', transformOrigin: 'bottom' }

  return (
    <div
      ref={rootRef}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      className={className}
      style={{ ...style, position: 'relative', width: '100%', height: '100%', WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: mask ? 'source-in' : undefined, maskComposite: mask ? 'intersect' : undefined }}
    >
      {framed ? <div aria-hidden="true" style={{ position: 'absolute', left: -outlineOffset, top: -outlineOffset, right: outlineOffset, bottom: outlineOffset, border: `1px solid ${outline}`, borderRadius: Math.min(radius, 14), pointerEvents: 'none' }} /> : null}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: framed ? Math.min(radius, 14) : radius, background: framed ? `linear-gradient(180deg, ${panelFrom} 0%, ${panelTo} 100%)` : undefined, boxShadow: framed ? `inset 0 0 0 1.5px ${panelTo}` : undefined, isolation: 'isolate', WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}>
        <m.div style={{ position: 'absolute', inset: 0, y: live ? driftY : 0, willChange: live && p ? 'transform' : undefined, backfaceVisibility: 'hidden' }}>
          {circle ? (
            <div aria-hidden="true" style={{ position: 'absolute', left: '50%', top: `${circleY}%`, width: `${circleSize}%`, aspectRatio: '1 / 1', transform: 'translate(-50%, -50%)', zIndex: -1, pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#fff', opacity: circleOpacity / 100 }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1.5px solid #fff', opacity: Math.min(1, (circleOpacity / 100) * 2.2) }} />
            </div>
          ) : null}
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${imageScale / 100})`, transformOrigin: `${imageX}% ${imageY}%` }}>
            <div ref={zoomRef} style={{ ...layerStyle, zIndex: 0, transformOrigin: '50% 40%', transform: live ? 'scale(1.18)' : undefined }} />
          </div>
        </m.div>
        {live ? (
          <>
            <m.div aria-hidden="true" initial={{ scaleY: 1 }} animate={inView ? { scaleY: 0 } : undefined} transition={{ duration: 0.9, ease: CURTAIN_EASE }} style={{ ...cover, background: 'rgba(6, 119, 205, 0)', zIndex: 3 }} />
            <m.div aria-hidden="true" initial={{ scaleY: 1 }} animate={inView ? { scaleY: 0 } : undefined} transition={{ duration: 0.9, ease: CURTAIN_EASE, delay: 0.18 }} style={{ ...cover, background: accent, zIndex: 5 }} />
          </>
        ) : null}
      </div>
    </div>
  )
}

AwardImage.propTypes = {
  src: PropTypes.string.isRequired, alt: PropTypes.string, radius: PropTypes.number, imageFit: PropTypes.string, imageScale: PropTypes.number,
  imageX: PropTypes.number, imageY: PropTypes.number, circle: PropTypes.bool, circleSize: PropTypes.number, circleY: PropTypes.number,
  circleOpacity: PropTypes.number, parallax: PropTypes.number, fade: PropTypes.bool, fadeTop: PropTypes.number, fadeRight: PropTypes.number,
  fadeBottom: PropTypes.number, fadeLeft: PropTypes.number, framed: PropTypes.bool, panelFrom: PropTypes.string, panelTo: PropTypes.string,
  outline: PropTypes.string, outlineOffset: PropTypes.number, accent: PropTypes.string, className: PropTypes.string, style: PropTypes.object,
}
