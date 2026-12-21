import PropTypes from 'prop-types'
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, m, useInView, useReducedMotion } from 'framer-motion'
import { EASE } from './ease'


/** Fades and moves its content in every time it scrolls into view. */
export function Appear({ children, className = '', delay = 0, x = 0, y = 24, scale = 1, duration = 0.9, once = false, amount = 0.15, as = 'div', spring = false, bounce = 0.15, ...rest }) {
  const reduced = useReducedMotion()
  const Tag = m[as] ?? m.div
  return (
    <Tag
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x, y, scale }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={reduced ? { duration: 0.2, delay } : spring ? { type: 'spring', duration: spring === true ? Math.max(duration, 1) : spring, bounce, delay } : { duration, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

Appear.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  delay: PropTypes.number,
  x: PropTypes.number,
  y: PropTypes.number,
  scale: PropTypes.number,
  duration: PropTypes.number,
  once: PropTypes.bool,
  amount: PropTypes.number,
  as: PropTypes.string,
  spring: PropTypes.oneOfType([PropTypes.bool, PropTypes.number]),
  bounce: PropTypes.number,
}

/** The serif italic word used for emphasis inside headings. */
export function Accent({ children, className = '' }) {
  return <span className={`font-fxserif font-normal italic tracking-normal ${className}`}>{children}</span>
}

Accent.propTypes = { children: PropTypes.node, className: PropTypes.string }

/**
 * A heading whose words rise in one by one (the design's text effect). `parts` is a list of plain strings,
 * `{ a: 'accent text' }` for the serif italic accent, and '\n' for a line break.
 */
export function RevealHeading({ as = 'h2', parts, className = '', accentClassName = '', delay = 0, stagger = 0.07, onMount = false, slide: slideProp }) {
  const reduced = useReducedMotion()
  // The design slides in headings that appear on scroll (word by word from the right) and rises-with-blur those on page load.
  const slide = slideProp ?? !onMount
  const ref = useRef(null)
  const seen = useInView(ref, { once: false, amount: 0.4 })
  const show = onMount || seen
  const Tag = as
  let index = 0

  const words = []
  parts.forEach((part, partIndex) => {
    if (part === '\n') {
      words.push(<br key={`br-${partIndex}`} />)
      return
    }
    const isObj = typeof part === 'object'
    const accent = isObj && part.a !== undefined
    const text = isObj ? (part.a ?? part.s) : part
    const extra = isObj ? (part.c ?? '') : ''
    text.split(/(\s+)/).forEach((token, tokenIndex) => {
      if (!token) return
      if (/^\s+$/.test(token)) {
        words.push(' ')
        return
      }
      const order = index
      index += 1
      words.push(
        <span key={`${partIndex}-${tokenIndex}`} className="inline-block overflow-visible">
          <m.span
            className={`inline-block will-change-transform ${accent ? `font-fxserif font-normal italic ${accentClassName.includes('tracking-') ? '' : 'tracking-normal'} ${accentClassName}` : ''} ${extra}`}
            initial={reduced ? { opacity: 0 } : slide ? { opacity: 0, x: 40 } : { opacity: 0, y: 28, filter: 'blur(10px)' }}
            animate={show ? (slide ? { opacity: 1, x: 0 } : { opacity: 1, y: 0, filter: 'blur(0px)' }) : undefined}
            transition={slide ? { type: 'spring', duration: reduced ? 0.2 : 1, bounce: 0, delay: delay + 0.04 + order * stagger } : { duration: reduced ? 0.2 : 1, delay: delay + order * stagger, ease: EASE }}
          >
            {token}
          </m.span>
        </span>,
      )
    })
  })

  return (
    <Tag ref={ref} className={className}>
      {words}
    </Tag>
  )
}

RevealHeading.propTypes = {
  as: PropTypes.string,
  parts: PropTypes.array.isRequired,
  className: PropTypes.string,
  accentClassName: PropTypes.string,
  delay: PropTypes.number,
  stagger: PropTypes.number,
  onMount: PropTypes.bool,
  slide: PropTypes.bool,
}

function ArrowUpRight({ className = 'h-4 w-4' }) {
  // The design's "Arrow Up Right" icon (16px, 2px stroke).
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  )
}

ArrowUpRight.propTypes = { className: PropTypes.string }

/*
 * The design's "Button 6": a pill with a label and a round arrow chip. On hover the chip's fill grows to cover the whole
 * pill (spring, 0.5s, a little overshoot), the label changes colour, the arrow turns a quarter-turn and a soft shadow appears.
 */
const tones = {
  // Primary: navy pill, white chip that floods the pill.
  navy: { button: 'bg-fx-navy text-white hover:shadow-[0_14px_30px_-12px_rgba(13,43,133,0.55)] focus-visible:shadow-[0_14px_30px_-12px_rgba(13,43,133,0.55)]', fill: 'bg-white', label: 'group-hover:text-fx-navy group-focus-visible:text-fx-navy', icon: 'text-fx-navy' },
  // Outline: white pill, navy chip that floods the pill.
  white: { button: 'border border-[rgba(13,43,133,0.22)] bg-white text-fx-navy hover:shadow-[0_14px_30px_-12px_rgba(13,43,133,0.4)] focus-visible:shadow-[0_14px_30px_-12px_rgba(13,43,133,0.4)]', fill: 'bg-fx-navy', label: 'group-hover:text-white group-focus-visible:text-white', icon: 'text-white' },
  // Secondary: frosted glass pill, white chip.
  glass: { button: 'border border-white/45 bg-white/[0.14] text-white backdrop-blur-[14px] hover:shadow-[0_14px_30px_-12px_rgba(5,18,60,0.5)] focus-visible:shadow-[0_14px_30px_-12px_rgba(5,18,60,0.5)]', fill: 'bg-white', label: 'group-hover:text-fx-navy group-focus-visible:text-fx-navy', icon: 'text-fx-navy' },
  // Dark: deep navy pill, bright blue chip.
  blue: { button: 'bg-[rgb(8,26,84)] text-white hover:shadow-[0_14px_30px_-12px_rgba(0,130,240,0.55)] focus-visible:shadow-[0_14px_30px_-12px_rgba(0,130,240,0.55)]', fill: 'bg-[#0097FC]', label: 'group-hover:text-white', icon: 'text-white' },
}

const sizes = {
  default: { button: 'gap-3.5 py-1.5 pl-6 pr-1.5 text-[15px]', circle: 'h-10 w-10', fill: 'right-1.5 top-1.5 bottom-1.5 w-10' },
  compact: { button: 'gap-2.5 py-1 pl-[18px] pr-1 text-sm', circle: 'h-8 w-8', fill: 'right-1 top-1 bottom-1 w-8' },
}

const SPRING = 'duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)]'

/** The design's pill button: a label with a round arrow chip at the end (DM Sans 15px, 40px chip). Renders a link, an anchor or a button. */
export function PillButton({ to, href, onClick, children, tone = 'navy', size = 'default', type = 'button', className = '', disabled = false, arrow = true, grow = false, ...rest }) {
  const style = tones[tone]
  const dim = sizes[size]
  const classes = `group relative isolate inline-flex items-center overflow-hidden rounded-full font-fxbody font-semibold leading-none transition-[box-shadow,transform] ${SPRING} focus:outline-none focus-visible:ring-2 focus-visible:ring-fx-blue focus-visible:ring-offset-2 disabled:opacity-60 ${grow ? 'hover:scale-[1.06]' : ''} ${dim.button} ${style.button} ${className}`
  const content = (
    <>
      <span className={`absolute -z-10 rounded-full transition-all group-hover:inset-0 group-hover:w-full group-focus-visible:inset-0 group-focus-visible:w-full ${SPRING} ${dim.fill} ${style.fill}`} aria-hidden="true" />
      <span className={`whitespace-nowrap transition-colors duration-300 ${style.label}`}>{children}</span>
      {arrow ? (
        <span className={`flex shrink-0 items-center justify-center rounded-full ${dim.circle} ${style.icon}`}>
          <ArrowUpRight className={`h-4 w-4 transition-transform ${SPRING} group-hover:-rotate-45 group-focus-visible:-rotate-45`} />
        </span>
      ) : <span className="w-3" />}
    </>
  )
  if (to) return <Link to={to} viewTransition className={classes} onClick={onClick} {...rest}>{content}</Link>
  if (href) return <a href={href} className={classes} onClick={onClick} {...rest}>{content}</a>
  return <button type={type} onClick={onClick} disabled={disabled} className={classes} {...rest}>{content}</button>
}

PillButton.propTypes = {
  to: PropTypes.string,
  href: PropTypes.string,
  onClick: PropTypes.func,
  children: PropTypes.node,
  tone: PropTypes.oneOf(['navy', 'white', 'glass', 'blue']),
  size: PropTypes.oneOf(['default', 'compact']),
  type: PropTypes.string,
  className: PropTypes.string,
  disabled: PropTypes.bool,
  arrow: PropTypes.bool,
  grow: PropTypes.bool,
}

/** A small glass pill with a pulsing dot, used above hero headlines. */
export function Badge({ children, className = '', dark = false }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-fxbody text-xs font-medium backdrop-blur-md ${dark ? 'border-white/22 bg-white/10 text-fx-ice' : 'border-fx-navy/15 bg-white/50 text-fx-navy'} ${className}`}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full rounded-full bg-fx-blue opacity-70 motion-safe:animate-ping" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-fx-blue" />
      </span>
      {children}
    </span>
  )
}

Badge.propTypes = { children: PropTypes.node, className: PropTypes.string, dark: PropTypes.bool }

/** Counts from one number to another once it is on screen. */
export function CountUp({ from = 0, to, suffix = '', commas = false, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: false, amount: 0.6 })
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? to : from)

  useEffect(() => {
    if (!inView || reduced) return undefined
    const controls = animate(from, to, { duration: 1, ease: [0.44, 0, 0.56, 1], onUpdate: (latest) => setValue(Math.round(latest)) })
    return () => controls.stop()
  }, [inView, reduced, from, to])

  return <span ref={ref} className={`tabular-nums ${className}`}>{commas ? value.toLocaleString('en-US') : value}{suffix}</span>
}

CountUp.propTypes = { from: PropTypes.number, to: PropTypes.number.isRequired, suffix: PropTypes.string, commas: PropTypes.bool, className: PropTypes.string }

/** A background photo that drifts and zooms slowly. */
export function KenBurns({ src, alt = '', className = '', position = 'center', duration = 18 }) {
  const reduced = useReducedMotion()
  return (
    <m.img
      src={src}
      alt={alt}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      style={{ objectPosition: position }}
      initial={{ scale: 1.12 }}
      animate={reduced ? { scale: 1.04 } : { scale: [1.12, 1.04, 1.12] }}
      transition={{ duration, repeat: reduced ? 0 : Infinity, ease: 'easeInOut' }}
      loading="eager"
      decoding="async"
    />
  )
}

KenBurns.propTypes = { src: PropTypes.string.isRequired, alt: PropTypes.string, className: PropTypes.string, position: PropTypes.string, duration: PropTypes.number }

/** Section wrapper with the design's page width. */
export function Container({ children, className = '', wide = false }) {
  return <div className={`mx-auto w-full px-5 sm:px-8 ${wide ? 'max-w-[1360px]' : 'max-w-[1200px]'} ${className}`}>{children}</div>
}

Container.propTypes = { children: PropTypes.node, className: PropTypes.string, wide: PropTypes.bool }

/** The blue glowing-arrows band used for call-to-action sections (the photo, rounded top corners, rising light streaks). */
export function StreakBand({ children, image, className = '' }) {
  return (
    <section className={`relative isolate overflow-hidden rounded-t-[28px] bg-[#001445] text-white ${className}`}>
      {image ? <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" decoding="async" /> : null}
      <Streaks />
      {children}
    </section>
  )
}

StreakBand.propTypes = { children: PropTypes.node, image: PropTypes.string, className: PropTypes.string }

// left %, top %, length px, seconds, delay: the same six trails as the design's "CTA Streaks"
const STREAKS = [[48, 92, 150, 3.6, 0], [58, 78, 90, 3, 1.1], [66, 104, 210, 4.4, 0.4], [76, 86, 120, 3.3, 1.8], [86, 98, 170, 3.9, 0.9], [93, 70, 80, 2.8, 2.3]]

function Streaks() {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref)
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {inView && !reduced
        ? STREAKS.map(([left, top, length, time, delay]) => (
          <m.div
            key={left}
            className="absolute"
            style={{ left: `${left}%`, top: `${top}%` }}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: 260, y: -260, opacity: [0, 0.9, 0] }}
            transition={{ duration: time, delay, repeat: Infinity, ease: 'linear' }}
          >
            <div style={{ width: length, height: 2, borderRadius: 2, transform: 'rotate(-45deg)', background: 'linear-gradient(90deg, transparent, #35C6FF)', boxShadow: '0 0 10px #35C6FF' }} />
          </m.div>
        ))
        : null}
    </div>
  )
}

/**
 * Paragraph revealed line by line with a thin blue wipe bar (the design's "Text Wipe Reveal"):
 * each line is uncovered left to right, 0.1s after the one above.
 */
export function WipeText({ children, className = '', lineColor = '#0097FC', delay = 0.1, stagger = 0.1, duration = 0.8 }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const seen = useInView(ref, { once: false, amount: 0.3 })
  const text = String(children)
  const words = text.split(/\s+/).filter(Boolean)
  const [lines, setLines] = useState(null)
  const measure = useRef(null)

  useLayoutEffect(() => {
    const el = measure.current
    if (!el) return undefined
    const compute = () => {
      const spans = [...el.querySelectorAll('[data-w]')]
      const grouped = []
      let top = null
      spans.forEach((span) => {
        const t = span.offsetTop
        if (top === null || Math.abs(t - top) > 4) {
          grouped.push([])
          top = t
        }
        grouped[grouped.length - 1].push(span.textContent)
      })
      setLines(grouped.map((l) => l.join(' ')))
    }
    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <p ref={measure} aria-hidden={lines ? 'true' : undefined} className={lines ? 'invisible absolute inset-x-0 top-0' : ''}>
        {words.map((w, i) => <span key={i} data-w>{w}{' '}</span>)}
      </p>
      {lines ? (
        <p className="relative">
          <span className="sr-only">{text}</span>
          {lines.map((line, i) => (
            <span key={i} className="relative block overflow-hidden whitespace-nowrap" aria-hidden="true">
              <m.span
                className="block"
                initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0 100% 0 0)' }}
                animate={seen ? (reduced ? { opacity: 1 } : { clipPath: 'inset(0 0% 0 0)' }) : undefined}
                transition={{ duration: reduced ? 0.2 : duration, delay: delay + i * stagger, ease: [0.76, 0, 0.24, 1] }}
              >
                {line}
              </m.span>
              {reduced ? null : (
                <m.span
                  className="absolute inset-y-0 w-0.5"
                  style={{ background: lineColor }}
                  initial={{ left: '0%', opacity: 1 }}
                  animate={seen ? { left: '100%', opacity: [1, 1, 0] } : undefined}
                  transition={{ duration, delay: delay + i * stagger, ease: [0.76, 0, 0.24, 1] }}
                />
              )}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  )
}

WipeText.propTypes = { children: PropTypes.node, className: PropTypes.string, lineColor: PropTypes.string, delay: PropTypes.number, stagger: PropTypes.number, duration: PropTypes.number }

/**
 * A paragraph whose words rise in one after another with a soft blur, once it scrolls into view
 * (the design's text effect for body copy: 22px rise, 8px blur, 0.04s between words).
 */
export function WordsRise({ children, className = '', as = 'p', delay = 0, stagger = 0.04, y = 22, blur = 8 }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const seen = useInView(ref, { once: false, amount: 0.3 })
  const Tag = as
  const words = String(children).split(/\s+/).filter(Boolean)
  return (
    <Tag ref={ref} className={className} aria-label={String(children)}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="inline-block">
            <m.span
              className="inline-block"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y, filter: `blur(${blur}px)` }}
              animate={seen ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
              transition={{ duration: reduced ? 0.2 : 0.9, delay: delay + i * stagger, ease: EASE }}
            >
              {word}
            </m.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}

WordsRise.propTypes = { children: PropTypes.node, className: PropTypes.string, as: PropTypes.string, delay: PropTypes.number, stagger: PropTypes.number, y: PropTypes.number, blur: PropTypes.number }
