import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Appear, CountUp, RevealHeading, WipeText } from '../fx'
import { HOME_GLANCE_VIDEO, HOME_VIDEO, img } from '../images'
import { AwardImage } from './AwardImage'
import { PillarBlocks } from './PillarBlocks'
import { SlideImageCard } from './SlideImageCard'

const BLUE = '#0097FC'
const sectionBg = 'linear-gradient(133deg, rgb(1,141,241) 0%, rgb(13,43,133) 0%, rgb(18,58,106) 40.95%, rgb(4,128,220) 100%)'
const h2 = 'font-fx text-[clamp(2.25rem,3.74vw,56px)] leading-[1.15] tracking-[-0.03em]'

/** The hero: skyline video behind a blue wash, the badge, the headline revealed word by word, then the paragraph. */
export function HomeHero() {
  const reduced = useReducedMotion()
  return (
    <>
      <section
        id="top"
        className="relative isolate flex min-h-[max(100svh,640px)] flex-col justify-center overflow-hidden"
        style={{ background: 'linear-gradient(180deg, rgb(4,12,35) 0%, rgb(9,29,71) 34%, rgb(20,53,124) 62%, rgb(42,96,205) 84%, rgb(113,171,248) 100%)' }}
      >
        <img src={img('heroPoster')} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" decoding="async" />
        {reduced ? null : <video className="absolute inset-0 h-full w-full object-cover" src={HOME_VIDEO} poster={img('heroPoster')} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
        <div className="absolute inset-0" aria-hidden="true" style={{ background: 'linear-gradient(0deg, rgba(13,43,133,0.78) -15%, rgba(13,43,133,0.48) 29.74%, rgba(255,255,255,0.3) 75%, rgba(255,255,255,0.1) 100%)' }} />
        <div className="relative z-10 px-6 py-[120px] sm:px-14 lg:pl-[clamp(64px,12vw,200px)] lg:pr-[60px]">
          <div className="flex max-w-[1058px] flex-col gap-[30px] pt-[30px]">
            <Appear y={16} duration={0.9} delay={0.1} className="w-fit">
              <span className="inline-flex items-center gap-2 rounded-full border-[0.8px] border-white/[0.16] bg-white/30 py-[6.4px] pl-[9.6px] pr-[12.8px] font-fxbody text-[clamp(0.8rem,1.07vw,16px)] leading-normal tracking-[-0.005em] text-[rgba(13,43,133,0.8)] backdrop-blur-sm">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full opacity-70 motion-safe:animate-ping" style={{ background: BLUE }} />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: BLUE }} />
                </span>
                Infolks Group | A Company With A Heart
              </span>
            </Appear>
            <RevealHeading
              as="h1"
              onMount
              delay={0.15}
              parts={[
                { s: 'Growing Business', c: 'font-bold tracking-[-0.045em]' },
                ' ',
                { a: 'Worldwide.' },
                '\n',
                { s: 'Making Every Individual', c: 'font-bold tracking-[-0.02em]' },
                ' ',
                { a: 'Count.' },
              ]}
              accentClassName="tracking-[-0.02em] text-[rgb(13,43,133)]"
              className="font-fx text-[clamp(2.4rem,5.2vw,78px)] leading-[1.13] text-[rgb(24,30,44)]"
            />
            <Appear delay={0.5} className="max-w-[902px] font-fxbody text-[clamp(1.05rem,1.6vw,24px)] font-medium leading-[1.5] text-white">
              <p>
                A dynamic ecosystem engineered for the digital era, Infolks Group unites multidisciplinary excellence across next-gen AI and corporate tech solutions. Anchored in collaboration and a clear people-first mindset, we fuel progressive strategies that unlock meaningful growth for everyone.
              </p>
            </Appear>
          </div>
        </div>
      </section>
      <LogoStrip />
    </>
  )
}

const LOGOS = [
  { name: 'Infolks', image: 'logoInfolks' },
  { name: 'Dataways', image: 'logoDataways' },
  { name: 'Medrays', image: 'logoMedrays' },
  { name: 'Webfolks', image: 'logoWebfolks' },
]

function LogoStrip() {
  // In the design this is a still row of four logos (192px wide, 42px apart, 82px high); nothing moves.
  return (
    <section aria-label="Our companies" className="bg-white px-5 sm:px-[72px]">
      <ul className="m-0 flex min-h-[82px] list-none flex-wrap items-center justify-center gap-x-[42px] gap-y-4 overflow-hidden p-0 max-sm:py-4">
        {LOGOS.map((logo) => (
          <li key={logo.name} className="flex">
            <img src={img(logo.image)} alt={logo.name} className="h-auto w-[clamp(120px,40vw,192px)] shrink-0 object-contain" loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  )
}

const STATS = [
  { from: 2000, to: 2016, label: 'Founded in Mannarkkad, Kerala', suffix: '', commas: false },
  { from: 100, to: 300, label: 'Employees & still growing', suffix: '+', commas: true },
  { from: 0, to: 4, label: 'Entities', suffix: '', commas: true },
]

/** "The Group At A Glance": photo on the left, story and counters on the right. */
export function GlanceSection() {
  return (
    <section className="bg-white px-5 pb-16 pt-16 sm:px-10 lg:pb-20 lg:pt-24">
      <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-10 lg:flex-row lg:gap-[100px]">
        <Appear y={100} spring={1.6} bounce={0} className="w-full overflow-hidden rounded-2xl lg:h-[352px] lg:w-[476px] lg:shrink-0">
          <GlanceImage />
        </Appear>
        <div className="flex w-full flex-col gap-[35px] lg:w-[544px]">
          <div className="flex flex-col gap-[13px]">
            <RevealHeading slide parts={[{ s: 'The Group', c: 'font-semibold' }, '\n', { s: 'At A ', c: 'font-semibold' }, { a: 'Glance.' }]} accentClassName="tracking-normal text-[#0097FC]" className={`${h2} text-balance text-[rgb(13,43,133)]`} />
            <WipeText className="font-fxdisplay text-[clamp(1rem,1.33vw,20px)] leading-[1.4] tracking-[-0.03em] text-[rgb(13,43,133)]">
              Every venture has a story, but ours is built at the intersection of expertise and compassion. Pioneering Kerala’s data labelling landscape, Infolks Group has flourished into a cross-domain enterprise - spanning data annotation services, healthcare AI, IT and digital solutions. We harmonize cutting-edge technology with one clear goal - true innovation lies not just in what we create, but in the integrity and care with which we grow.
            </WipeText>
          </div>
          <dl className="flex flex-wrap items-center justify-between gap-x-[17px] gap-y-6">
            {STATS.map((stat, index) => (
              <div key={stat.label} className="contents">
                {index > 0 ? <span aria-hidden="true" className="h-[72px] w-px shrink-0 opacity-50" style={{ background: 'linear-gradient(180deg, rgba(0,30,64,0) 0%, rgb(0,30,64) 50%, rgba(0,30,64,0) 100%)' }} /> : null}
                <div>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-[rgb(13,43,133)]">
                    <CountUp from={stat.from} to={stat.to} suffix={stat.suffix} commas={stat.commas} className="block font-fxbody text-[clamp(2rem,3.2vw,48px)] font-semibold leading-none" />
                    <span className="mt-0.5 block whitespace-nowrap font-fxbody text-[clamp(0.75rem,1.07vw,16px)] leading-normal" aria-hidden="true">{stat.label}</span>
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function MissionHeading({ word, right = false }) {
  // As in the design: the heading pins itself 337px from the top of the screen while the card scrolls up and over it.
  return (
    <div className={`z-0 flex lg:sticky lg:top-[337px] lg:flex-col lg:gap-5 lg:overflow-hidden ${right ? 'justify-end lg:h-[155px] lg:items-end' : 'lg:items-start lg:pt-[50px]'}`}>
      <RevealHeading slide parts={[{ s: 'Our', c: 'font-semibold text-white' }, ' ', { a: word }]} accentClassName="tracking-normal text-[#0097FC]" className={`${h2} ${right ? 'text-right' : ''}`} />
      {right ? null : <span className="hidden h-[130px] w-full lg:block" aria-hidden="true" />}
    </div>
  )
}

MissionHeading.propTypes = { word: PropTypes.string.isRequired, right: PropTypes.bool }

export function MissionVision() {
  return (
    <section className="relative isolate overflow-clip px-5 pb-[100px] pt-10 text-white sm:px-[57px]" style={{ background: sectionBg }}>
      {[
        'left-[66.67%] -top-[260px] h-[760px] w-[760px]',
        'left-[74.67%] -top-[140px] h-[520px] w-[520px]',
        '-left-[300px] top-[620px] h-[760px] w-[760px]',
        '-left-[180px] top-[740px] h-[520px] w-[520px]',
      ].map((pos) => <span key={pos} className={`pointer-events-none absolute -z-10 hidden rounded-full border border-white/[0.12] lg:block ${pos}`} aria-hidden="true" />)}
      <div className="mx-auto flex max-w-[1386px] flex-col gap-10 lg:gap-14">
        <div className="relative flex flex-col gap-6 lg:gap-0">
          <MissionHeading word="Mission." />
          <SlideImageCard className="relative z-10 w-full lg:ml-auto lg:w-[970px] lg:max-w-full" image={img('mission')} alt="Rural community" title="Rural Development" description="To support the development of our village by connecting rural communities with new ideas, knowledge, and opportunities while preserving the culture, natural beauty, and values that make rural life unique." imageSide="left" />
        </div>
        <div className="relative flex flex-col gap-6 lg:gap-0">
          <MissionHeading word="Vision." right />
          <SlideImageCard className="relative z-10 w-full lg:w-[970px] lg:max-w-full" image={img('vision')} alt="An Infolks Group team celebrating with a trophy" title="A Company With A Heart" description="To build a company recognised for its integrity, quality of service, and commitment to people. We aim to provide meaningful value to our clients, create a positive work environment for our employees, and expand opportunities that contribute to the wider community." imageSide="right" imageZoom={1.12} focusY={75} />
        </div>
      </div>
    </section>
  )
}

const PILLARS = [
  { title: 'The Mother Policy', description: 'As our founding governance framework, the Mother Policy codifies our “Company with a Heart” philosophy across every dimension of Infolks Group—ensuring that not only our workplace interactions, but also our commitment towards nature and society at large are rooted in fairness, compassion, and deep human responsibility.', background: '#0097FC', color: '#0A1F4D' },
  { title: 'Corporate Wellbeing Department', description: 'A dedicated department focusing on employee welfare, work-life harmony, and meaningful collegial relationships. Operating as the link between goodwill and governance, CWD ensures the spirit of our Mother Policy shapes everyday interactions and organizational decisions, keeping our people-first philosophy at the center of our working environment.', background: 'rgb(36,89,201)', color: '#fff' },
]

/** Where the stacking cards pin: the vertical middle of the screen (never closer than 120px to the top). */
function useCentreTop(cardHeight = 400, min = 120) {
  const [top, setTop] = useState(min)
  useEffect(() => {
    const update = () => setTop(Math.max(min, Math.round((window.innerHeight - cardHeight) / 2)))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [cardHeight, min])
  return top
}

export function PillarsSection() {
  const pinTop = useCentreTop()
  // The text box is 392px tall and pins on the exact vertical middle of the screen.
  const textTop = useCentreTop(392, 96)
  return (
    <section className="bg-white px-5 pb-16 pt-16 sm:px-10 lg:pb-20 lg:pt-24">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-12 lg:flex-row lg:items-stretch lg:gap-16 lg:px-10">
        {/* The text column is as tall as the card column; its content pins in a box the same height as a card, so both stay on one centre line. */}
        <div className="w-full lg:w-[488px] lg:shrink-0">
          <div className="flex flex-col gap-[50px] lg:sticky lg:h-[392px] lg:justify-center" style={{ top: textTop }}>
            <RevealHeading parts={[{ s: 'Pillars of', c: 'font-semibold text-[#0097FC]' }, '\n', { a: 'Our Vision' }]} accentClassName="tracking-normal text-[rgb(13,43,133)]" className={h2} />
            <Appear delay={0.15} className="font-fxbody text-[clamp(1rem,1.47vw,22px)] leading-[1.6] text-[#030A1F]">
              <p>Infolks Group’s approach to business goes beyond its services and day-to-day operations. The group prioritises how it treats employees, the opportunities they receive, and the support available to them at work.</p>
            </Appear>
          </div>
        </div>
        <div className="w-full lg:w-[488px]"><PillarBlocks items={PILLARS} stickyTop={pinTop} scrollGap={80} /></div>
      </div>
    </section>
  )
}

const LEADERS = [
  { name: 'Mujeeb Kolasseri', role: 'Founder, Managing Director & CEO', quote: 'Building a lasting organisation means growing with purpose while creating opportunities for people to learn, contribute, and succeed.' },
  { name: 'Riswana C', role: 'Director & Deputy CEO', quote: '“People are central to every meaningful achievement. When they feel supported and valued, the whole organisation grows stronger.”' },
]

function GlassCard({ name, role, quote, className = '' }) {
  return (
    <div className={`flex min-h-[321px] flex-col justify-between rounded-[28px] border border-white/25 bg-white/[0.08] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.2)] backdrop-blur-xl ${className}`}>
      <div>
        <h3 className="font-fx text-[28px] font-bold leading-[1.3] tracking-[-0.02em] text-white">{name}</h3>
        <p className="mt-0.5 font-fxbody text-lg leading-normal text-[rgb(191,221,255)]">{role}</p>
      </div>
      <div className="flex flex-col gap-4">
        <span className="h-px w-full bg-white/[0.28]" aria-hidden="true" />
        <p className="font-fxbody text-xl leading-[1.6] text-white">{quote}</p>
      </div>
    </div>
  )
}

GlassCard.propTypes = { name: PropTypes.string.isRequired, role: PropTypes.string.isRequired, quote: PropTypes.string.isRequired, className: PropTypes.string }

export function LeadershipSection() {
  const [first, second] = LEADERS
  return (
    <section className="relative isolate overflow-hidden px-5 py-12 text-white sm:px-[50px] lg:pl-[75px]" style={{ background: sectionBg }}>
      <div className="mx-auto flex max-w-[1382px] flex-col items-center gap-[50px]">
        <RevealHeading slide parts={[{ s: 'Our', c: 'font-bold text-[#0097FC]' }, ' ', { a: 'Leadership', c: 'text-white' }, { a: '.', c: 'text-[rgb(13,43,133)]' }]} accentClassName="tracking-[-0.02em]" className="text-center font-fx text-[clamp(2.25rem,3.74vw,56px)] leading-[1.15] tracking-[-0.02em]" />

        <div className="relative flex w-full flex-col-reverse items-center gap-8 lg:min-h-[786px] lg:flex-row lg:items-center lg:gap-0">
          <Appear x={-40} y={0} className="flex w-full flex-col gap-6 lg:w-[745px]">
            <h3 className="font-fx text-[clamp(2.25rem,4.27vw,64px)] font-bold leading-[1.3] text-white"><span className="tracking-[-0.045em]">Mujeeb </span>Kolasseri</h3>
            <p className="font-fxbody text-[clamp(1.05rem,1.6vw,24px)] leading-normal text-[rgb(191,221,255)]">{first.role}</p>
            <div className="flex max-w-[894px] gap-[25px]">
              <span className="w-px shrink-0 self-stretch bg-white/35" aria-hidden="true" />
              <p className="max-w-[707px] font-fxbody text-[clamp(1.05rem,1.6vw,24px)] leading-[1.6] text-white">{first.quote}</p>
            </div>
          </Appear>
          <div className="relative h-[460px] w-full max-w-[700px] sm:h-[620px] lg:absolute lg:bottom-0 lg:right-0 lg:h-[881px] lg:w-[700px]">
            <AwardImage src={img('mujeeb')} alt={first.name} radius={64} circle circleSize={70} circleY={35} circleOpacity={3} />
          </div>
        </div>

        <div className="relative flex w-full flex-col items-center gap-8 lg:min-h-[786px] lg:flex-row lg:items-center lg:justify-between">
          <div className="relative h-[460px] w-full max-w-[714px] sm:h-[620px] lg:h-[786px] lg:w-[714px]">
            <AwardImage src={img('riswana')} alt={second.name} radius={64} imageScale={123} imageX={55} imageY={84} fadeTop={0} />
          </div>
          <Appear y={32} delay={0.2} className="w-full max-w-[500px] lg:mr-[4%] lg:-translate-y-[2%]">
            <GlassCard name={second.name} role={second.role} quote={second.quote} />
          </Appear>
        </div>
      </div>
    </section>
  )
}

const DIRECTORS = [
  { name: 'Muneer Kolasseri', role: 'Director & Chairman', quote: '“Strong foundations are built through clear values, responsible decisions, and relationships grounded in trust.”', image: 'muneer', scale: 115 },
  { name: 'Navas Thazhathethil', role: 'GM & Director', quote: '“Progress comes from working together, taking responsibility, and turning shared goals into meaningful results.”', image: 'navas', scale: 104 },
]

function DirectorCard({ person, delay }) {
  return (
    <Appear delay={delay} y={40} className="relative mx-auto w-full max-w-[446px] pl-4 pt-4 lg:mx-0">
      <div
        className="group relative aspect-[446.5/574]"
      >
        <AwardImage src={img(person.image)} alt={person.name} framed radius={14} imageFit="contain" imageScale={person.scale} imageY={100} parallax={0} panelFrom="rgba(13,42,132,0)" panelTo="#0A6BD8" />
        <div className="absolute inset-x-[7%] bottom-[7%] rounded-[28px] border border-white/25 bg-[rgba(13,43,133,0.55)] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-all duration-[400ms] ease-fx [transform:translateZ(0)] sm:p-7">
          <h3 className="font-fx text-[clamp(1.4rem,1.87vw,28px)] font-bold leading-[1.3] tracking-[-0.02em] text-white">{person.name}</h3>
          <p className="mt-0.5 font-fxbody text-[clamp(0.95rem,1.2vw,18px)] leading-normal text-[rgb(191,221,255)]">{person.role}</p>
          <div className={`grid grid-rows-[0fr] transition-[grid-template-rows] duration-[400ms] ease-fx group-hover:grid-rows-[1fr]`}>
            <div className="overflow-hidden">
              <p className="pt-4 font-fxbody text-base leading-[1.6] text-white">{person.quote}</p>
            </div>
          </div>
          <span className="mt-4 block h-px w-full bg-white/[0.28]" aria-hidden="true" />
        </div>
      </div>
    </Appear>
  )
}

DirectorCard.propTypes = { person: PropTypes.object.isRequired, delay: PropTypes.number.isRequired }

export function DirectorsSection() {
  return (
    <section className="bg-white px-5 pb-20 pt-20 sm:px-10 lg:pt-[100px]">
      <div className="mx-auto flex max-w-[980px] flex-col items-center gap-14">
        <RevealHeading slide parts={[{ s: 'Our', c: 'font-bold text-[#0097FC]' }, ' ', { a: 'Directors.', c: 'text-[rgb(13,43,133)]' }]} accentClassName="tracking-[-0.02em]" className="text-center font-fx text-[clamp(2.25rem,3.74vw,56px)] leading-[1.15] tracking-[-0.02em]" />
        <div className="grid w-full gap-14 sm:grid-cols-2 sm:gap-[88px]">
          {DIRECTORS.map((person, index) => <DirectorCard key={person.name} person={person} delay={index * 0.15} />)}
        </div>
      </div>
    </section>
  )
}

const ENTITIES = [
  { name: 'Infolks', slug: 'infolks', rest: 'restInfolks', restTint: 'rgb(15,39,116)', fill: 'rgb(15,39,116)', hover: 'linear-gradient(180deg, rgb(15,39,116) 0%, rgb(3,5,9) 100%)', tagline: 'Data Solutions for AI and Machine Learning', text: 'Infolks provides data annotation, labelling and specialised data services to help global organisations develop and improve AI and machine learning systems.', icon: 'tileInfolks' },
  { name: 'MEDRAYS', slug: 'medrays', rest: 'restMedrays', fill: 'rgb(17,55,141)', hover: 'linear-gradient(180deg, rgb(11,152,216) 0%, rgb(17,55,141) 100%)', tagline: 'Medical Data for Healthcare AI', text: 'Medrays specialises in medical data services, supporting healthcare AI development through accurate labelling, quality checks and responsible handling of sensitive medical data.', icon: 'tileMedrays' },
  { name: 'WEBFOLKS', slug: 'webfolks', rest: 'restWebfolks', fill: 'rgb(133,4,4)', hover: 'linear-gradient(180deg, rgb(133,4,4) 0%, rgb(0,0,0) 100%)', tagline: 'IT, Creative and Digital Solutions', text: 'Webfolks brings together IT solutions, AI/ML, branding, and digital marketing to help businesses meet their needs through technology, creativity, and strategy.', icon: 'tileWebfolks' },
  { name: 'DATAWAYS', slug: 'dataways', rest: 'restDataways', fill: 'rgb(38,75,164)', hover: 'linear-gradient(180deg, rgb(38,75,164) 0%, rgb(157,197,250) 100%)', tagline: 'Data Solutions and Global Opportunities', text: 'Dataways provides large-scale data solutions for AI and machine learning projects while connecting skilled talent with opportunities in the global digital economy.', icon: 'tileDataways' },
]

/** The four companies, as cards. Also used on the Career page. */
export function EntitiesGrid({ title = true, wide = false }) {
  return (
    <section className={`px-5 sm:px-10 ${wide ? 'bg-white pb-[110px] pt-0 lg:px-20' : `bg-white ${title ? 'pb-20 pt-24' : 'pb-16 pt-10'}`}`}>
      <div className={`mx-auto flex flex-col gap-[72px] ${wide ? 'max-w-[1340px]' : 'max-w-[1040px]'}`}>
        {title ? <RevealHeading slide parts={[{ s: 'Our ', c: 'font-semibold text-[rgb(13,43,133)]' }, { a: 'Entities.' }]} accentClassName="tracking-normal text-[#0097FC]" className={`${h2} text-center`} /> : null}
        <ul className={`grid sm:grid-cols-2 lg:grid-cols-4 ${wide ? 'gap-5' : 'gap-4'}`}>
          {ENTITIES.map((entity, index) => (
            <Appear as="li" key={entity.slug} delay={index * 0.1} y={30} className="flex items-end">
              <EntityTile entity={entity} wide={wide} />
            </Appear>
          ))}
        </ul>
      </div>
    </section>
  )
}

EntitiesGrid.propTypes = { title: PropTypes.bool, wide: PropTypes.bool }

/**
 * The design's scroll-linked "style transform" on the photo: as it scrolls into view it grows from 60% to 110% and
 * settles upward (58px), smoothed by a spring. Its wrapper clips the overflow, like the design.
 */
function GlanceImage() {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.1'] })
  // A softer spring and a longer scroll range make the growth slower and smoother.
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 26, mass: 1.2, restDelta: 0.0005 })
  const scale = useTransform(smooth, [0, 1], reduced ? [1, 1] : [0.6, 1.1])
  const y = useTransform(smooth, [0, 1], reduced ? [0, 0] : [58, 0])
  return (
    <m.div ref={ref} className="relative h-full w-full transform-gpu overflow-hidden rounded-2xl will-change-transform" style={{ scale, y }}>
      <img src={img('glance')} alt="Infolks Group colleagues collaborating around a table" className="absolute inset-0 aspect-[476/352] h-full w-full object-cover" width="952" height="704" loading="lazy" decoding="async" draggable="false" />
      {reduced ? null : <video className="absolute inset-0 h-full w-full object-cover" src={HOME_GLANCE_VIDEO} poster={img('glance')} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />}
    </m.div>
  )
}

const TILE_SPRING = 'duration-[600ms] ease-[cubic-bezier(0.34,1.2,0.64,1)]'

/**
 * One company card. On hover (as in the design) a coloured oval swells out from the lower left until it floods the card,
 * the logo swaps to its white version, the text turns light, the card grows upward a little and the Explore pill turns white.
 */
function EntityTile({ entity, wide = false }) {
  return (
    <div className={`group relative isolate w-full overflow-hidden rounded-[22px] border border-[rgba(23,23,23,0.06)] bg-white px-7 pb-8 pt-8 text-center shadow-[0_1px_2px_rgba(23,23,23,0.05)] transition-[margin,padding,background-color] hover:-mt-[15px] hover:bg-[var(--tile)] hover:pt-[47px] focus-within:-mt-[15px] focus-within:bg-[var(--tile)] focus-within:pt-[47px] ${TILE_SPRING} ${wide ? 'min-h-[380px]' : 'min-h-[464px]'} flex flex-col items-center`} style={{ '--tile': entity.fill }}>
      <span
        className={`absolute -z-10 rounded-full transition-all left-[-148px] top-[347px] h-[130px] w-[136px] group-hover:left-[-256px] group-hover:top-[-220px] group-hover:h-[940px] group-hover:w-[760px] group-focus-within:left-[-256px] group-focus-within:top-[-220px] group-focus-within:h-[940px] group-focus-within:w-[760px] ${TILE_SPRING}`}
        style={{ background: entity.hover }}
        aria-hidden="true"
      />
      <span className="relative block h-[58px] w-[62px]">
        {entity.restTint ? (
          // The design has no resting logo for this company (only the white hover one), so the white logo is tinted in the brand colour.
          <span className="absolute inset-0 transition-opacity duration-500 group-hover:opacity-0 group-focus-within:opacity-0" style={{ backgroundColor: entity.restTint, WebkitMaskImage: `url(${img(entity.rest)})`, maskImage: `url(${img(entity.rest)})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center' }} role="img" aria-label={entity.name} />
        ) : (
          <img src={img(entity.rest)} alt="" className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500 group-hover:opacity-0 group-focus-within:opacity-0" loading="lazy" decoding="async" />
        )}
        <img src={img(entity.icon)} alt="" className="absolute inset-0 h-full w-full object-contain opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100" loading="lazy" decoding="async" />
      </span>
      <h3 className="mt-[19px] font-fxdisplay text-[22px] font-semibold leading-[1.3] tracking-[-0.03em] text-[rgb(13,43,133)] transition-colors duration-500 group-hover:text-[rgb(250,250,250)] group-focus-within:text-[rgb(250,250,250)]">{entity.name}</h3>
      <span className="h-[6px]" aria-hidden="true" />
      <p className="mt-6 font-fx text-[13.5px] font-medium leading-[1.45] tracking-[-0.015em] text-[rgb(22,27,35)] transition-colors duration-500 group-hover:text-[rgb(238,238,240)] group-focus-within:text-[rgb(238,238,240)]">{entity.tagline}</p>
      <p className="mt-3 font-fx text-[13.5px] leading-[1.45] tracking-[-0.015em] text-[#1a1a1a] transition-colors duration-500 group-hover:text-[rgb(207,232,255)] group-focus-within:text-[rgb(207,232,255)]">{entity.text}</p>
      <Link to={`/jobs?entity=${entity.slug}`} viewTransition className="group/btn mt-auto inline-flex min-h-[43px] items-center gap-2.5 rounded-full bg-[rgb(13,43,133)] px-5 font-fx text-base font-semibold text-white transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)] hover:scale-105 group-hover:bg-white group-hover:text-[rgb(13,43,133)] group-focus-within:bg-white group-focus-within:text-[rgb(13,43,133)]">
        Explore <span className="fx-dot h-2 w-2 rounded-full bg-white transition-all duration-500 group-hover:bg-[rgb(13,43,133)] group-hover/btn:scale-125" aria-hidden="true" />
      </Link>
    </div>
  )
}

EntityTile.propTypes = { entity: PropTypes.object.isRequired, wide: PropTypes.bool }
