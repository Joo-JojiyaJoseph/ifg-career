import PropTypes from 'prop-types'
import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Appear, RevealHeading, PillButton, StreakBand, WordsRise } from '../fx'
import { ABOUT_VIDEO, img } from '../images'
import { DiagonalReveal } from '../culture/DiagonalReveal'
import { ScrollJourney } from './ScrollJourney'
import { ImageCompare } from './ImageCompare'
import { PhotoFade } from './PhotoFade'

const WRAP = 'mx-auto w-full max-w-[1120px]'
const h2 = 'font-fx text-[clamp(2.25rem,3.74vw,56px)] leading-[1.15] tracking-[-0.03em]'

/** "About Us": photo hero under a navy layer, the title, a line and the brand signature. */
export function AboutHero() {
  const reduced = useReducedMotion()
  return (
    <section className="relative isolate flex min-h-[max(100svh,640px)] items-center justify-center overflow-hidden bg-[#001e40] px-6 py-[120px] text-center text-white sm:px-14">
      <img src={img('aboutHero')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" fetchPriority="high" decoding="async" />
      {reduced ? null : <video className="absolute inset-0 -z-20 h-full w-full object-cover" src={ABOUT_VIDEO} poster={img('aboutHero')} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
      <div className="absolute inset-0 -z-10 bg-[rgba(0,30,64,0.7)]" aria-hidden="true" />
      <div className="flex w-full justify-center">
        <div className="flex max-w-full flex-col items-center gap-3.5">
          <div className="flex w-full max-w-[502px] flex-col items-center gap-3">
            <Appear y={30}>
              <h1 className="font-fx text-[clamp(2.75rem,5.2vw,78px)] font-bold uppercase leading-[0.98] tracking-[-0.045em] whitespace-nowrap">About Us</h1>
            </Appear>
            <Appear delay={0.2}>
              <p className="font-fxbody text-[clamp(1.05rem,1.47vw,22px)] leading-[1.6]">From a small beginning in Kerala to a group of specialised businesses.</p>
            </Appear>
          </div>
          <Appear delay={0.35} className="flex items-center gap-[18px] pt-[22px] text-left">
            <span className="h-[52px] w-0.5 shrink-0 bg-[#0097FC]" aria-hidden="true" />
            <div className="flex flex-col gap-1 whitespace-nowrap">
              <p className="font-fxbody text-sm font-semibold uppercase leading-[1.4] tracking-[0.24em] text-[rgb(159,211,255)]">Infolks Group</p>
              <p className="font-fxserif text-[clamp(1.6rem,2.27vw,34px)] italic leading-[1.15]">A Company With a Heart</p>
            </div>
          </Appear>
        </div>
      </div>
    </section>
  )
}

/** "Local Roots, Global Footprint.": the reception photo beside the founding story. */
export function LocalRoots() {
  return (
    <section className="bg-white px-5 py-16 sm:px-10 lg:py-24">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-12">
        <RevealHeading slide parts={[{ s: 'Local Roots,', c: 'font-semibold text-[rgb(13,43,133)]' }, ' ', { a: 'Global Footprint.' }]} accentClassName="tracking-normal text-[#0097FC]" className="font-fx text-[clamp(2.25rem,4.27vw,64px)] leading-[1.15] tracking-[-0.03em]" />
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:gap-16">
          <Appear scale={0.4} y={0} spring duration={1.2} className="w-full lg:w-[560px] lg:shrink-0">
            <ImageCompare
              before={img('compareBefore')}
              after={img('compareAfter')}
              beforeAlt="Where it began: the ancestral home in Mannarkkad"
              afterAlt="Where we are today: the Infolks Group campus"
              className="aspect-[560/420] w-full"
            />
          </Appear>
          <Appear x={197} y={0} spring duration={1.2} className="flex max-w-[520px] flex-col gap-6">
            <p className="max-w-[440px] font-fx text-[clamp(1.25rem,1.6vw,24px)] font-medium leading-[1.45] tracking-[-0.02em] text-[rgb(13,43,133)]">
              In 2016, Mujeeb Kolasseri, Managing Director and CEO, started Infolks Group with a team of six in an ancestral home in Mannarkkad, Kerala.
            </p>
            <p className="font-fxbody text-[clamp(1rem,1.27vw,19px)] leading-[31px] text-[rgb(55,71,74)]">
              Since then, the organisation has expanded into four businesses across data services, healthcare AI, IT, and digital solutions, developing new capabilities and creating opportunities along the way.
            </p>
          </Appear>
        </div>
      </div>
    </section>
  )
}

const JOURNEY = [
  { year: '2016', title: 'Humble Beginnings', description: 'A team of six laid the foundation of Infolks Group from an ancestral home in Kerala.', image: 'journey2016' },
  { year: '2017', title: 'A New Identity', description: 'We introduced a new logo and visual identity as our operations took shape.', image: 'journey2017' },
  { year: '2018', title: 'Scaling Our Team', description: 'We transitioned into our first modern workspace as our team expanded to 110 members.', image: 'journey2018' },
  { year: '2019', title: 'A Larger Head Office', description: 'Relocated to a larger head office designed for collaboration and scale.', image: 'journey2019' },
  { year: '2021', title: 'International Milestones', description: 'Launched a dedicated Offshore Development Center for Continental AG, supported by a team of over 250 professionals.', image: 'journey2021' },
  { year: '2022', title: 'Expanding Horizons', description: 'Diversified our capabilities by launching Medrays, Webfolks, and Dataways, branching into specialized new domains.', image: 'journey2022' },
  { year: '2023', title: 'Defining Our Purpose', description: 'Embraced “A Company with a Heart” as our core philosophy, placing people and workplace culture at the center of everything we do.', image: 'journey2023' },
  { year: '2024', title: 'Culture in Action', description: 'We brought our values to life through the launch of Ignite, the Corporate Wellbeing Department (CWD), and our foundational Mother Policy.', image: 'journey2024' },
  { year: '2025', title: 'Strengthening Capabilities', description: 'Focused on deepening our operational excellence, scaling our verticals, and advancing key organizational initiatives.', image: 'journey2025' },
  { year: '2026', title: 'Transforming Our Workspaces', description: 'Reimagined our corporate campus, creating dedicated, purpose-built spaces for Infolks, Medrays, and Webfolks.', image: 'journey2026' },
  { year: '', title: 'Looking Ahead — An International Vision', description: 'We aim to grow our international reach, elevate our expertise, and stand out worldwide for our values and commitment to people.', image: 'journeyFuture' },
]

export function JourneySection() {
  const items = JOURNEY.map((entry) => ({ ...entry, image: entry.image ? img(entry.image) : undefined }))
  return (
    <section className="bg-white px-5 py-20 sm:px-10">
      <div className={WRAP}>
        <ScrollJourney items={items} label="Our Journey." stageHeight={560} scrollLength={80} yearSize={108} />
      </div>
    </section>
  )
}

const BELIEFS = [
  'Business Goals and People Matter Equally',
  'Responsibility guides every decision we make',
  'Our duty extends beyond the workplace',
  'Living our values is at the heart of everything we do',
  'Kindness is part of our job description',
]

/**
 * One belief. As in the design's "Belief card", its content is tied to the scroll position: it fades up from 100px below
 * as the card scrolls into view and slides back down when you scroll away, so it plays every time. The card itself also
 * rises in once and lifts on hover.
 */
function BeliefItem({ text, index }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 400, damping: 80, mass: 1 })
  const opacity = useTransform(smooth, [0, 1], reduced ? [1, 1] : [0, 1])
  const y = useTransform(smooth, [0, 1], reduced ? [0, 0] : [100, 0])
  return (
    <Appear as="li" once delay={index * 0.06} y={40} spring={0.5} bounce={0} amount={0.1} whileHover={{ y: -12, scale: 1.04, transition: { type: 'spring', duration: 0.4, bounce: 0.2 } }} className="max-w-[500px]">
      <m.div ref={ref} style={{ opacity, y }} className="flex flex-col gap-8">
        <span className="font-fxclash text-[40px] font-semibold leading-none text-[#D8F4FF]">{String(index + 1).padStart(2, '0')}</span>
        <span className="h-px w-full bg-white/15" aria-hidden="true" />
        {/* The text colours in character by character along a diagonal sweep tied to the scroll, as in the design. */}
        <DiagonalReveal text={text} angle={105} softness={35} dimmed={0.12} smoothing={50} scrollStart={0.1} scrollEnd={0.7} className="max-w-[85%] font-fxdisplay text-xl font-medium leading-[1.4] text-white" style={{ textWrap: 'balance' }} />
      </m.div>
    </Appear>
  )
}

BeliefItem.propTypes = { text: PropTypes.string.isRequired, index: PropTypes.number.isRequired }

/** "What Matters To Us.": the team photo under the blue gradient with five beliefs in a row. */
export function BeliefsSection() {
  return (
    <section className="relative isolate overflow-clip px-5 py-16 text-white sm:px-10 lg:py-24" style={{ background: 'linear-gradient(133deg, rgb(13,43,133) 0%, rgb(18,58,106) 40.95%, rgb(4,128,220) 100%)' }}>
      {/* The team photo at full strength, with the design's two navy layers over it so the text stays readable. */}
      <img src={img('matters')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" decoding="async" />
      <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(180deg, rgba(7,26,85,0.86) 0%, rgba(7,26,85,0.70) 28%, rgba(9,34,110,0.66) 48%, rgba(7,26,85,0.80) 70%, rgba(7,26,85,0.94) 100%)' }} aria-hidden="true" />
      <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(90deg, rgba(7,26,85,0.55) 0%, rgba(7,26,85,0.15) 40%, rgba(7,26,85,0.15) 65%, rgba(7,26,85,0.45) 100%)' }} aria-hidden="true" />
      <div className="relative mx-auto max-w-[1200px] px-0 py-10 lg:px-[60px]">
        {/* The heading is pinned 100px from the top of the screen while the beliefs scroll past, as in the design. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden py-10 lg:left-[60px] lg:block lg:w-[1080px]">
          <div className="sticky top-[100px] h-[340px]">
            <RevealHeading slide parts={[{ s: 'What Matters ', c: 'font-semibold' }, { a: 'To Us.' }]} accentClassName="tracking-normal text-white" className={`${h2} uppercase text-white`} />
          </div>
        </div>
        <div className="lg:hidden">
          <RevealHeading slide parts={[{ s: 'What Matters ', c: 'font-semibold' }, { a: 'To Us.' }]} accentClassName="tracking-normal text-white" className={`${h2} uppercase text-white`} />
        </div>
        <div className="hidden h-[65px] lg:block" aria-hidden="true" />
        <ol className="grid gap-10 pt-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-[15px] lg:pt-[130px]">
          {BELIEFS.map((text, index) => (
            <BeliefItem key={text} text={text} index={index} />
          ))}
        </ol>
      </div>
    </section>
  )
}

const PILLARS = [
  { title: 'Community Support', images: ['community', 'community2', 'community3', 'community4', 'community5'], text: 'Our responsibility extends to the wider community. Through initiatives that support individuals and families facing difficult circumstances, we aim to make a meaningful difference beyond our workplace.' },
  { title: 'Inclusive Employment', images: ['inclusive', 'inclusive2', 'inclusive3'], text: 'We believe everyone deserves a fair chance to contribute. Infolks Group welcomes individuals with different abilities, recognising their unique skills and empowering them to thrive in our workforce.' },
  { title: 'Workplace Engagement', images: ['engagement', 'engagement2', 'engagement3', 'engagement4', 'engagement5'], text: 'From celebrations and team activities to group-wide programmes, we create opportunities for employees to connect, participate and build relationships beyond their everyday responsibilities.' },
  { title: 'Employee Welfare', images: ['welfare', 'welfare2', 'welfare3', 'welfare4', 'welfare5'], text: 'Care that extends past the campus. Our welfare initiatives stand by our team members and their loved ones, offering timely assistance during challenging times.' },
]

function CaseCard({ pillar, delay }) {
  return (
    <Appear as="li" delay={delay} y={56} scale={0.95} amount={0.2} whileHover={{ y: -8, scale: 1.02, transition: { type: 'spring', duration: 0.6, bounce: 0.1 } }} className="group relative isolate h-[400px] overflow-hidden rounded-2xl bg-[#0A1F4D] focus-within:ring-2 focus-within:ring-fx-blue">
      <PhotoFade images={pillar.images.map((name) => img(name))} alt={pillar.title} />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(0,0,0,0.5)_100%)] transition duration-500 group-hover:bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.78)_100%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-8 text-white">
        <h3 className="font-fxclash text-2xl font-semibold uppercase leading-none">{pillar.title}</h3>
        <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-fx group-hover:grid-rows-[1fr]">
          <p className="max-w-[80%] overflow-hidden pt-0 font-fxdisplay text-base font-medium leading-[1.5] text-white/90 group-hover:pt-4">{pillar.text}</p>
        </div>
      </div>
    </Appear>
  )
}

CaseCard.propTypes = { pillar: PropTypes.object.isRequired, delay: PropTypes.number.isRequired }

export function SetsApart() {
  return (
    <section className="bg-white px-5 py-16 sm:px-10 lg:py-24">
      <div className={`${WRAP} flex flex-col items-center gap-16`}>
        <div className="flex flex-col items-center gap-4 text-center">
          <RevealHeading slide parts={[{ s: 'What Sets Us', c: 'font-semibold text-[rgb(13,43,133)]' }, ' ', { a: 'Apart.' }]} accentClassName="tracking-normal text-[#0097FC]" className={h2} />
          <div className="flex flex-col items-center gap-4">
            <RevealHeading as="p" parts={[{ s: 'People first, Progress follows', c: 'font-semibold' }]} className="font-fx text-[clamp(1.6rem,2.67vw,40px)] leading-[1.2] tracking-[-0.02em] text-[rgb(13,43,133)]" />
            <WordsRise className="max-w-[680px] font-fxbody text-[clamp(1rem,1.2vw,18px)] leading-[1.6] text-[rgb(55,71,74)]">At Infolks Group, genuine care for our teams, open doors for every talent, and a true dedication to our society form the foundation of everything we build.</WordsRise>
          </div>
        </div>
        <ul className="grid w-full gap-[50px] sm:grid-cols-2">
          {PILLARS.map((pillar, index) => <CaseCard key={pillar.title} pillar={pillar} delay={(index % 2) * 0.15} />)}
        </ul>
      </div>
    </section>
  )
}

export function StoryCta() {
  return (
    <StreakBand image={img('streaks')}>
      <div className="flex flex-col items-center gap-6 px-8 pb-20 pt-[100px] text-center text-white">
        <RevealHeading slide parts={[{ s: 'There’s More ', c: 'font-semibold' }, { a: 'To Our Story.' }]} accentClassName="tracking-normal" className="font-fx text-[clamp(1.9rem,2.67vw,40px)] leading-[1.15] tracking-[-0.03em]" />
        <div className="flex max-w-[620px] flex-col items-center gap-6">
          <WordsRise className="font-fxbody text-[clamp(1rem,1.2vw,18px)] leading-[1.6]">Discover the businesses that make up Infolks Group, or learn more about the people, programmes and initiatives that shape our workplace.</WordsRise>
          <Appear y={24} scale={0.96} delay={0.5} spring amount={0.5}><PillButton to="/our-culture" tone="glass" grow>Discover Our Culture</PillButton></Appear>
        </div>
      </div>
    </StreakBand>
  )
}
