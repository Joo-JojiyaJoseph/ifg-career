import { useRef } from 'react'
import PropTypes from 'prop-types'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Appear, PillButton, RevealHeading, StreakBand, WordsRise } from '../fx'
import { CULTURE_VIDEO, img } from '../images'
import { DiagonalReveal } from './DiagonalReveal'
import { MomentsGallery } from './MomentsGallery'

const NAVY = 'rgb(13, 43, 133)'

export function CultureHero() {
  const reduced = useReducedMotion()
  return (
    <section className="relative isolate flex h-[100svh] min-h-[640px] items-center justify-center overflow-hidden bg-[rgb(6,6,6)] px-[30px]">
      <img src={img('cultureHero')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      {reduced ? null : <video className="absolute inset-0 -z-10 h-full w-full object-cover" src={CULTURE_VIDEO} poster={img('cultureHero')} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
      <div className="absolute inset-0 -z-10 opacity-60" style={{ background: 'linear-gradient(180deg, rgba(5, 16, 56, 0.55) 50%, rgba(5, 16, 56, 0.96) 100%)' }} aria-hidden="true" />
      <div className="relative z-10 flex w-full max-w-[1120px] flex-col items-center pb-[69px]">
        <div className="flex w-full max-w-[650px] flex-col items-center gap-[18px]">
          <Appear y={16} delay={0.1}><div className="flex items-center gap-2 rounded-full border-[0.8px] border-white/20 bg-white/10 py-[6.4px] pl-[9.6px] pr-[12.8px] backdrop-blur-md">
            <span className="relative flex h-[6.4px] w-[6.4px]">
              {reduced ? null : <span className="absolute inset-0 animate-ping rounded-full bg-[#0097FC] opacity-60" />}
              <span className="relative h-full w-full rounded-full bg-[#0097FC]" />
            </span>
            <span className="font-fxbody text-base tracking-[-0.005em] text-white/[0.86]">Infolks Group | A Company With A Heart</span>
          </div></Appear>
          <RevealHeading
            as="h1"
            onMount
            parts={[{ s: 'Our ', c: 'tracking-[-0.03em]' }, { a: 'Culture.' }]}
            accentClassName="text-[rgb(125,184,255)]"
            className="font-fx text-[clamp(3rem,5.2vw,78px)] font-medium leading-[1.05] text-white"
          />
          <Appear y={24} delay={0.5} amount={0.15}><p className="m-0 max-w-[560px] text-center font-fxbody text-[clamp(1.125rem,1.47vw,22px)] leading-[1.6] text-white">We bring our values to life by creating a workplace where people feel valued, supported, and inspired to grow together.</p></Appear>
        </div>
      </div>
      <div className="absolute bottom-[34px] right-[clamp(16px,8vw,96px)] z-10 hidden flex-col items-center gap-3 px-2.5 py-1 sm:flex" aria-hidden="true">
        <span className="font-fxbody text-xs font-medium tracking-[0.06em] text-white">Scroll</span>
        <span className="relative block h-12 w-px overflow-hidden bg-white/30">
          <m.span className="absolute inset-x-0 h-[18px] bg-white" initial={{ top: '-40%' }} animate={reduced ? { top: 0 } : { top: ['-40%', '100%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
        </span>
      </div>
    </section>
  )
}

/** Port of the design's "Scroll Reveal Text": characters colour in left to right as the block scrolls through the viewport. */
function ScrollChars({ text, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'start 0.2'] })
  const words = text.split(' ')
  const n = text.length
  const groups = words.map((w, wi) => ({ w: wi < words.length - 1 ? `${w} ` : w, start: words.slice(0, wi).reduce((sum, x) => sum + x.length + 1, 0) }))
  return (
    <p ref={ref} className={className} aria-label={text}>
      {groups.map(({ w, start }, gi) => (
        <span key={gi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {w.split('').map((ch, i) => <ScrollChar key={i} ch={ch} i={start + i} n={n} progress={scrollYProgress} reduced={reduced} />)}
        </span>
      ))}
    </p>
  )
}

ScrollChars.propTypes = { text: PropTypes.string.isRequired, className: PropTypes.string }

function ScrollChar({ ch, i, n, progress, reduced }) {
  const span = 0.2
  const start = (i / n) * (1 - span)
  const color = useTransform(progress, [start, start + span], ['#5f6f9f', NAVY])
  const x = useTransform(progress, [start, start + span], [7, 0])
  return <m.span aria-hidden="true" style={reduced ? { color: NAVY } : { color, x, display: 'inline-block', whiteSpace: 'pre' }}>{ch}</m.span>
}

ScrollChar.propTypes = { ch: PropTypes.string, i: PropTypes.number, n: PropTypes.number, progress: PropTypes.object, reduced: PropTypes.bool }

const SECOND_HOME_TEXT = 'We treat our workplace like a second home, where trust unites us and teamwork builds lasting bonds. Balancing career growth with mutual respect, we nurture a space where everyone feels valued, connected, and inspired to give their best.'

export function SecondHome() {
  const frame = useRef(null)
  const reduced = useReducedMotion()
  // The photo grows while it travels up, then stays pinned full width and full height for a short moment (25vh of scroll).
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start 0.95', 'start start'] })
  const width = useTransform(scrollYProgress, [0, 1], ['68%', '100%'])
  const height = useTransform(scrollYProgress, [0, 1], ['64vh', '100vh'])
  const radius = useTransform(scrollYProgress, [0, 0.9], [28, 0])
  return (
    <section className="flex flex-col items-center bg-white pt-24">
      <div className="flex w-full flex-col items-center gap-10">
        <h2 className="m-0 flex w-full flex-col items-center gap-5 px-5 text-center">
          <DiagonalReveal text="Together, We Call It a" className="font-fxdisplay text-[clamp(2rem,3.73vw,56px)] font-semibold leading-none tracking-[0.01em] text-[rgb(13,43,133)]" />
          <DiagonalReveal text="Second Home, a Second Family." className="font-fxserif text-[clamp(2rem,3.73vw,56px)] font-normal italic leading-none tracking-[0.01em] text-[#0097FC]" />
        </h2>
        <ScrollChars text={SECOND_HOME_TEXT} className="m-0 max-w-[760px] px-5 text-center font-fxdisplay text-[clamp(1rem,1.33vw,20px)] leading-[1.6]" />
        <div ref={frame} className="w-full" style={reduced ? undefined : { height: '125vh' }}>
          <div className="sticky top-0 flex h-screen w-full items-center justify-center" style={reduced ? { height: 'auto' } : undefined}>
            <m.div className="overflow-hidden" style={reduced ? { width: '100%', aspectRatio: '2.41', background: NAVY } : { width, height, borderRadius: radius, background: NAVY }}>
              <img src={img('teamSteps')} alt="The Infolks Group team on the steps outside the office" className="block h-full w-full object-cover" loading="lazy" decoding="async" />
            </m.div>
          </div>
        </div>
      </div>
    </section>
  )
}

const MOMENTS = [
  { title: 'IGNITE', short: 'Vision. Leadership. Action.', full: 'Initiated by MD Mujeeb Kolasseri\nCreates space to review achievements and set new goals\nBuilds confidence, clarity, and a sense of ownership', image: img('ignite') },
  { title: 'Sports Day', short: 'Fitness. Fun. Team Spirit.', full: 'Brings employees together through sports and friendly competition.\nEncourages physical activity and active participation.\nStrengthens team bonding beyond the workplace.', image: img('sports') },
  { title: 'Heart Day', short: 'Kindness. Care. Compassion.', full: 'Celebrates the importance of compassion in everyday life.\nReflects the values of “A Company with a Heart.”\nReinforces a workplace culture built on empathy and respect.', image: img('heartDay') },
  { title: 'Infiesta', short: 'Celebration. Creativity. Togetherness.', full: 'An annual event featuring music, dance, and performances.\nProvides a platform for employees to showcase their talents.\nCelebrates shared experiences and achievements through engaging activities.', image: img('infiesta') },
  { title: 'Employee Day', short: 'Recognition. Appreciation. Belonging.', full: 'Brings employees together through team activities and friendly competitions.\nCreates opportunities to relax, have fun, and strengthen team connections.\nCelebrates the hard work, dedication, and contributions of every employee.\nReinforces the value of every individual in the Infolks family.', image: img('employeeDay') },
  { title: 'Team Outing', short: 'Connection. Bonding. Togetherness.', full: 'Offers employees an opportunity to connect outside the office.\nEncourages interaction through shared activities and experiences.\nStrengthens team relationships while providing a refreshing break from daily routines.', image: img('welfare') },
]

export function MomentsCarousel() {
  return (
    <section className="flex flex-col items-center gap-12 overflow-hidden bg-[rgb(242,247,255)] py-24" aria-label="Moments that matter">
      <div className="flex w-full max-w-[1200px] flex-col items-center gap-5 px-5 sm:px-10">
        <RevealHeading
          parts={[{ s: 'Moments That ', c: 'tracking-[-0.03em]' }, { a: 'Matter.' }]}
          accentClassName="text-[#0097FC]"
          className="font-fx text-[clamp(2.25rem,3.73vw,56px)] font-semibold leading-[1.15] text-[rgb(13,43,133)]"
        />
        <WordsRise className="m-0 max-w-[760px] text-center font-fxbody text-[clamp(1rem,1.47vw,22px)] leading-[1.6] text-[rgb(13,43,133)]">Whether on the sports field, at a leadership workshop, or during annual festivals, our events turn everyday colleagues into one big family. Paired with a daily culture of appreciation and shared success, these moments keep our teams inspired year-round.</WordsRise>
      </div>
      <MomentsGallery items={MOMENTS} speed={40} size={1} gap={28} radius={14} tint={0.94} accent={NAVY} />
    </section>
  )
}

export function NextChapter() {
  return (
    <StreakBand image={img('streaks')} className="min-h-[552px]">
      <div className="mx-auto flex w-full flex-col items-center justify-center gap-6 px-8 pb-20 pt-[100px] text-center">
        <h2 className="m-0 font-fx text-[clamp(2.25rem,3.73vw,56px)] font-semibold leading-[1.15] text-white">
          <span className="block tracking-[-0.03em]">Your Next Chapter</span>
          <span className="block font-fxserif font-normal italic">Starts Here.</span>
        </h2>
        <WordsRise className="m-0 max-w-[620px] text-center font-fxbody text-lg leading-[1.6] text-white">Looking for a workplace where you can learn, contribute, and explore new possibilities? Discover opportunities to grow with the Infolks family.</WordsRise>
        <Appear y={24} scale={0.96} delay={0.5} spring amount={0.5}><PillButton to="/jobs" tone="glass" grow>Explore Careers</PillButton></Appear>
      </div>
    </StreakBand>
  )
}
