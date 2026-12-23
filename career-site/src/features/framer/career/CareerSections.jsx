import PropTypes from 'prop-types'
import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { SafeHtml } from '@shared/ui/SafeHtml'
import { QuickApplyForm } from '../../apply/QuickApplySection'
import { Appear, RevealHeading } from '../fx'
import { EASE } from '../ease'
import { CAREER_VIDEO, img } from '../images'

const NAVY = 'rgb(13, 43, 133)'
const H64 = 'text-[clamp(2.25rem,4.27vw,64px)]'

export function CareerHero() {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  // The background moves slower than the page (the design's parallax effect, speed 60).
  const bgY = useTransform(scrollY, [0, 1200], [0, reduced ? 0 : 72])
  return (
    <section id="overview" className="relative isolate flex min-h-[max(100svh,720px)] flex-col items-center justify-center overflow-hidden bg-black px-5 text-white lg:px-[60px]">
      <div aria-hidden="true" className="absolute inset-0 -z-30 bg-black" />
      <m.div className="absolute inset-x-0 -top-[8%] -z-20 h-[116%] will-change-transform" style={{ y: bgY }} aria-hidden="true">
        <img src={img('careerHero')} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '30% 50%' }} />
        {reduced ? null : <video className="absolute inset-0 h-full w-full object-cover" src={CAREER_VIDEO} poster={img('careerHero')} autoPlay muted loop playsInline preload="auto" />}
      </m.div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(13,42,132,0.62)_0%,rgba(13,42,132,0.38)_35.5%,rgba(13,42,132,0.38)_100%)]" />
      <div className="relative z-10 flex w-full max-w-[1236px] flex-col items-center justify-center pb-16 pt-28">
        <div className="flex flex-col items-center gap-5 text-center">
          <Appear as="h1" y={30} duration={1} className="m-0 font-fx text-[clamp(2.25rem,4.27vw,64px)] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
            <span className="block">Building A Culture Where</span>
            <span className="block font-fxserif font-normal italic tracking-normal">Every Career Can Thrive.</span>
          </Appear>
          <Appear delay={0.3}><p className="m-0 max-w-[720px] font-fxbody text-[clamp(1rem,1.2vw,18px)] leading-[1.7] text-white/80">Infolks Group connects expertise across four businesses, bringing together people, technology, and ideas to create lasting value for businesses and the people behind them.</p></Appear>
          <Appear delay={0.5} className="flex items-stretch gap-[18px] pt-[22px] text-left">
            <span className="w-0.5 self-stretch rounded-sm bg-white/70" aria-hidden="true" />
            <span className="flex flex-col gap-1">
              <span className="font-fxbody text-sm font-medium uppercase tracking-[0.16em] text-[#7FD0FF]">Infolks Group</span>
              <span className="font-fxserif text-[clamp(1.5rem,2.27vw,34px)] italic leading-[1.1] text-white">A Company With a Heart</span>
            </span>
          </Appear>
        </div>
      </div>
      <Link to="/jobs" className="absolute bottom-[98px] right-[clamp(20px,9vw,132px)] z-10 hidden items-center gap-3 rounded-2xl border border-white/20 bg-white/[0.12] p-2.5 pr-4 backdrop-blur-xl transition hover:bg-white/[0.2] sm:flex">
        <img src={img('interviewIntro')} alt="" className="h-[120px] w-[185px] rounded-xl object-cover" loading="lazy" decoding="async" />
        <span className="font-fxbody text-lg text-white">Explore Opportunities</span>
      </Link>
    </section>
  )
}

const HEADING_LINES = [
  [{ w: 'Explore' }, { w: 'The' }, { w: 'Opportunities' }],
  [{ w: 'Behind' }, { w: 'One', accent: true }, { w: 'Vision.', accent: true }],
]

/** "Explore The Opportunities Behind One Vision.": each word rises in with a soft blur whenever it scrolls into view (the design's text effect). */
export function OpportunitiesHeading() {
  const reduced = useReducedMotion()
  return (
    <section className="flex justify-center bg-white px-5 pb-14 pt-[clamp(96px,8.7vw,130px)] lg:px-20">
      <h2 className={`m-0 w-full text-center font-fx ${H64} font-semibold leading-[1.1] tracking-[-0.03em] text-[rgb(13,43,133)]`} aria-label="Explore The Opportunities Behind One Vision.">
        {HEADING_LINES.map((line, row) => (
          <span key={row} className="block" aria-hidden="true">
            {line.map((word, col) => {
              const delay = 0.05 + (row === 0 ? 0 : HEADING_LINES[0].length + 0) * 0.04 + col * 0.04
              return (
                <Fragment key={word.w}>
                  <span className="inline-block"><m.span
                    className={`inline-block ${word.accent ? 'font-fxserif font-normal italic tracking-normal text-[#0097FC]' : ''}`}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(6px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ type: 'spring', duration: 0.8, bounce: 0, delay }}
                  >
                    {word.w}
                  </m.span></span>
                  {col < line.length - 1 ? ' ' : null}
                </Fragment>
              )
            })}
          </span>
        ))}
      </h2>
    </section>
  )
}

const WORKPLACE = [
  { title: 'How We Work', body: 'We believe everyone deserves an equal opportunity to learn, contribute, and move forward. With open communication, fair practices, and trust in individual abilities, we encourage people to do their best work in their own way.' },
  { title: 'What We Provide', body: 'Your growth matters beyond your work. From learning opportunities and employee benefits to health support and a balanced workday, we care about making your professional journey fulfilling.' },
  { title: 'Our Culture', body: 'Work is only one part of what brings us together. Festival celebrations, football tournaments, company trips, birthday celebrations, and everyday conversations make up our work life. We find reasons to celebrate, moments to connect, and many ways to make memories together.' },
]

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const pad2 = (v) => String(v).padStart(2, '0')
const TRACK_IMAGES = ['trackWork', 'trackProvide', 'trackCulture']

/**
 * "Life at Infolks": a white section that pins to the screen while vertical scrolling slides three big photo cards sideways
 * (the photo inside each card drifts a little against the card). A counter and a thin progress bar sit underneath.
 */
export function WorkplaceTrack() {
  const outer = useRef(null)
  const stage = useRef(null)
  const view = useRef(null)
  const track = useRef(null)
  const bar = useRef(null)
  const images = useRef([])
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const n = WORKPLACE.length

  useEffect(() => {
    const el = outer.current
    if (!el) return undefined
    let frame = 0
    let cur = 0
    let target = 0
    const calc = () => {
      const rect = el.getBoundingClientRect()
      const stageH = stage.current ? stage.current.offsetHeight : window.innerHeight
      target = clamp01(-rect.top / Math.max(1, rect.height - stageH))
    }
    const apply = (p) => {
      const v = view.current
      const t = track.current
      if (!v || !t) return
      const max = Math.max(0, t.scrollWidth - v.clientWidth)
      const x = -p * max
      t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
      const vw = v.clientWidth
      for (let i = 0; i < n; i += 1) {
        const card = t.children[i]
        const im = images.current[i]
        if (!card || !im) continue
        const rel = (card.offsetLeft + card.offsetWidth / 2 + x - vw / 2) / vw
        im.style.transform = reduced ? 'scale(1.18)' : `translate3d(${(-rel * 70).toFixed(1)}px,0,0) scale(1.18)`
      }
      if (bar.current) bar.current.style.transform = `scaleX(${clamp01(p).toFixed(4)})`
      setActive(Math.min(n - 1, Math.round(p * (n - 1))))
    }
    const tick = () => {
      cur += (target - cur) * 0.12
      if (Math.abs(target - cur) < 0.0003) cur = target
      apply(cur)
      frame = requestAnimationFrame(tick)
    }
    calc()
    cur = target
    frame = requestAnimationFrame(tick)
    window.addEventListener('scroll', calc, { passive: true })
    window.addEventListener('resize', calc)
    return () => {
      window.removeEventListener('scroll', calc)
      window.removeEventListener('resize', calc)
      cancelAnimationFrame(frame)
    }
  }, [n, reduced])

  return (
    <section ref={outer} className="relative h-[clamp(1500px,153vw,2300px)] bg-white" aria-label="Life at Infolks">
      <div ref={stage} className="sticky top-[76px] flex h-[calc(100svh-76px)] min-h-[640px] flex-col overflow-hidden bg-white py-7 lg:min-h-[620px] lg:pb-[30px] lg:pt-10">
        <div className="flex flex-col items-start justify-between gap-3 px-5 lg:flex-row lg:items-end lg:gap-12 lg:px-14">
          <div>
            <div className="mb-2 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-black lg:mb-3.5"><span className="h-2 w-2 rounded-full bg-[#0097FC]" />Life at Infolks</div>
            <h2 className="m-0 font-fx text-[clamp(2.125rem,3.9vw,58px)] font-semibold leading-[1.04] tracking-[-0.035em] text-[#0D2B85]">A Workplace Build Around <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">People.</span></h2>
          </div>
          <p className="m-0 hidden max-w-[440px] font-fxbody text-base leading-[1.6] text-black lg:block">We are committed to helping individuals realise their professional potential. By encouraging skill development, recognising talent, and creating opportunities for advancement, we support career growth at every stage.</p>
        </div>
        <div ref={view} className="relative mt-[18px] min-h-0 flex-1 overflow-hidden lg:mt-7">
          <div ref={track} className="flex h-full w-max min-w-full gap-3.5 px-5 will-change-transform lg:gap-7 lg:px-14">
            {WORKPLACE.map((card, index) => (
              <div key={card.title} className="flex min-h-0 w-[82vw] flex-none flex-col gap-3 lg:w-[min(44vw,640px)] lg:gap-[18px]">
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-3xl bg-[#dfe7f7] shadow-[0_24px_50px_-34px_rgba(13,43,133,0.55)]">
                  <div ref={(node) => { images.current[index] = node }} className="absolute inset-0 will-change-transform">
                    <img src={img(TRACK_IMAGES[index])} alt={card.title} className="block h-full w-full object-cover" loading="lazy" decoding="async" />
                  </div>
                  <span className="absolute left-[18px] top-[18px] rounded-full border border-white/30 bg-[rgba(8,28,79,0.6)] px-3.5 py-2 font-mono text-xs tracking-[0.12em] text-white backdrop-blur-[12px]">{pad2(index + 1)} / {pad2(n)}</span>
                </div>
                <div className="flex h-[176px] flex-none flex-col items-start gap-1.5 overflow-hidden lg:h-[124px] lg:flex-row lg:gap-5">
                  <div className="flex-none font-fx text-[22px] font-semibold leading-[1.05] tracking-[-0.03em] text-[#0D2B85] lg:basis-[34%] lg:text-[30px]">{card.title}</div>
                  <p className="m-0 flex-1 font-fxbody text-[13px] leading-[1.55] text-black lg:text-[15px]">{card.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-[18px] px-5 pt-4 lg:px-14 lg:pt-5">
          <span className="font-mono text-xs tracking-[0.08em] text-[#0D2B85]">{pad2(active + 1)}</span>
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-sm bg-[rgba(13,43,133,0.16)]"><div ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-[#0D2B85]" /></div>
          <span className="font-mono text-xs tracking-[0.08em] text-black">{pad2(n)}</span>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  { name: 'Apply', text: 'Found a role that interests you? Send us your application and tell us about your experience, skills, and what makes you a good fit.', bg: 'rgb(219, 241, 255)' },
  { name: 'Screening', text: 'Our HR team reviews your application, qualifications, and experience to understand how well your profile matches the role.', bg: 'rgb(179, 224, 255)' },
  { name: 'Skill Test', text: 'Weekly sessions where we rebuild your resume and LinkedIn, rehearse interviews, and sharpen the story you tell.', bg: 'rgb(93, 184, 244)' },
  { name: 'HR Round', text: 'A conversation with our HR team to know you better, understand your background, career goals, and expectations, and explore how you align with our workplace culture.', bg: 'rgb(36, 167, 255)' },
  { name: 'Final Result and Orientation', text: 'The final result will be shared with you by email. Selected candidates will then attend an orientation covering their role, the company, and its culture.', bg: NAVY, dark: true },
]

const easeOut = (t) => 1 - (1 - t) ** 3

/**
 * "Our Interview Procedure": a pinned blue section where the five step cards, frosted glass, slide up one after another
 * and stack on top of each other while the list on the left highlights the current step.
 */
export function InterviewProcedure() {
  const outer = useRef(null)
  const stage = useRef(null)
  const cards = useRef([])
  const shades = useRef([])
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const n = STEPS.length

  useEffect(() => {
    const el = outer.current
    if (!el) return undefined
    let frame = 0
    const calc = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const stageH = stage.current ? stage.current.offsetHeight : window.innerHeight
      const p = clamp01(-rect.top / Math.max(1, rect.height - stageH))
      const q = reduced ? n - 1 : p * (n - 1)
      const area = cards.current[0]?.parentElement?.offsetHeight ?? 420
      for (let i = 0; i < n; i += 1) {
        const card = cards.current[i]
        if (!card) continue
        const enter = i === 0 ? 1 : clamp01(q - (i - 1))
        const depth = Math.max(0, q - i)
        const e = easeOut(enter)
        const ty = (1 - e) * (area + 120) - depth * 26
        const sc = 1 - Math.min(depth, 3) * 0.05
        const rot = (1 - e) * (i % 2 ? 4 : -4)
        card.style.transform = `translate3d(0,${ty.toFixed(1)}px,0) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`
        card.style.opacity = enter > 0 ? '1' : '0'
        if (shades.current[i]) shades.current[i].style.opacity = String(Math.min(0.55, depth * 0.28))
      }
      setActive(Math.min(n - 1, Math.round(q)))
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(calc) }
    calc()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [n, reduced])

  return (
    <section ref={outer} className="relative h-[clamp(2600px,240vw,3600px)] bg-[#071A55]" aria-label="Our interview procedure">
      <div ref={stage} className="sticky top-[76px] flex h-[calc(100svh-76px)] min-h-[640px] flex-col gap-6 overflow-hidden bg-[linear-gradient(160deg,#071A55_0%,#0D2B85_48%,#0A74E0_100%)] px-5 pb-8 pt-10 text-white lg:min-h-[620px] lg:flex-row lg:items-center lg:gap-[72px] lg:px-16 lg:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-[8%] -top-[18%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(0,151,252,0.34),rgba(0,151,252,0)_68%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[30%] -left-[10%] h-[700px] w-[700px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.1),rgba(255,255,255,0)_66%)]" />
        <div className="relative z-[2] flex-none lg:basis-[38%]">
          <div className="mb-3 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white/70 lg:mb-[22px]"><span className="h-2 w-2 rounded-full bg-[#0097FC]" />How we hire</div>
          <h2 className="m-0 font-fx text-[clamp(2.75rem,5.6vw,84px)] font-semibold leading-[1.02] tracking-[-0.035em]">Our <span className="font-fxserif font-normal italic tracking-normal text-[#7FD0FF]">Interview</span><br />Procedure.</h2>
          <ol className="m-0 mt-11 hidden max-w-[380px] list-none flex-col p-0 lg:flex">
            {STEPS.map((step, i) => (
              <li key={step.name} className={`flex items-baseline gap-4 border-t border-white/[0.18] py-[13px] transition-all duration-[400ms] ${i === active ? 'font-semibold text-white opacity-100' : 'font-medium text-white/70 opacity-[0.62]'}`} style={{ fontSize: 19 }}>
                <span className={`font-mono text-xs tracking-[0.08em] ${i === active ? 'text-[#7FD0FF]' : 'text-white/70'}`}>{pad2(i + 1)}</span>{step.name}
              </li>
            ))}
            <li aria-hidden="true" className="border-t border-white/[0.18]" />
          </ol>
        </div>
        <div className="relative z-[2] flex min-w-0 flex-1 self-stretch">
          <div className="relative min-h-[290px] w-full flex-1">
            {STEPS.map((step, i) => (
              <div key={step.name} ref={(node) => { cards.current[i] = node }} className={`absolute inset-x-0 top-0 flex h-[270px] origin-bottom flex-col justify-between overflow-hidden rounded-[28px] border border-white/30 bg-[linear-gradient(145deg,rgba(255,255,255,0.2),rgba(255,255,255,0.07))] p-[22px] shadow-[0_-18px_44px_-26px_rgba(4,16,70,0.55),0_30px_60px_-30px_rgba(4,16,70,0.6)] backdrop-blur-[22px] will-change-transform lg:top-1/2 lg:-mt-[150px] lg:h-[300px] lg:px-10 lg:py-8 ${i === 0 ? '' : 'opacity-0'}`} style={{ zIndex: i + 1 }}>
                <div><span className="inline-block rounded-full border border-white/25 bg-white/[0.14] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em]">Step {pad2(i + 1)}</span></div>
                <div>
                  <div className="mb-4 font-fx text-[clamp(1.875rem,3.2vw,48px)] font-semibold leading-[1.05] tracking-[-0.03em]">{step.name}</div>
                  <p className="m-0 max-w-[560px] font-fxbody text-[15px] leading-[1.55] text-white/[0.86] lg:text-[19px]">{step.text}</p>
                </div>
                <div ref={(node) => { shades.current[i] = node }} className="pointer-events-none absolute inset-0 rounded-[28px] bg-[rgba(6,22,90,0.9)] opacity-0" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const FORM_SCOPE = '[&_label]:font-fxbody [&_label]:text-base [&_label]:font-normal [&_label]:text-[rgb(13,43,133)] [&_input:not([type=checkbox])]:rounded-xl [&_input:not([type=checkbox])]:border-transparent [&_input:not([type=checkbox])]:bg-[rgb(242,250,255)] [&_input:not([type=checkbox])]:text-[rgb(13,43,133)] [&_select]:rounded-xl [&_select]:border-transparent [&_select]:bg-[rgb(242,250,255)] [&_select]:text-[rgb(13,43,133)] [&_textarea]:rounded-xl [&_textarea]:bg-[rgb(242,250,255)]'

/** "Your Story Could Begin Here.": the heading and talent sign-up stay pinned on the left while the Quick Apply form scrolls on the right. */
export function StoryForm({ confirmation }) {
  return (
    <section id="quick-apply" className="relative scroll-mt-20 bg-white px-5 py-[clamp(72px,7.4vw,110px)] lg:px-20">
      <div className="mx-auto grid w-full max-w-[1252px] items-start gap-10 lg:grid-cols-[1fr_620px] lg:gap-[72px]">
        <div className="flex flex-col gap-[22px] lg:sticky lg:top-28 lg:pr-[80px]">
          <RevealHeading parts={[{ s: 'Your Story ', c: 'block tracking-[-0.03em]' }, { s: 'Could ', c: 'tracking-[-0.03em]' }, { a: 'Begin Here.' }]} accentClassName="text-[#0097FC]" className={`font-fx ${H64} font-bold leading-[1.15] text-[rgb(13,43,133)]`} />
          <Appear delay={0.1} className="flex max-w-[470px] flex-col gap-[22px]">
            <p className="m-0 font-fxbody text-[22px] font-medium leading-[1.38] text-[rgb(13,43,133)] opacity-80 [text-wrap:balance]">Not sure which role is right for you? That’s okay.</p>
            <p className="m-0 font-fxbody text-xl leading-[1.5] text-[rgb(51,65,85)] [text-wrap:pretty]">Share your profile, interests, and qualifications. We’ll consider you for suitable opportunities across Infolks Group.</p>
          </Appear>
        </div>
        <Appear className={`rounded-[28px] border border-[rgba(13,43,133,0.1)] bg-white p-6 text-[rgb(13,43,133)] shadow-[0_40px_80px_-44px_rgba(13,43,133,0.45)] sm:p-10 ${FORM_SCOPE}`}>
          <QuickApplyForm confirmation={confirmation} bare />
        </Appear>
      </div>
    </section>
  )
}

StoryForm.propTypes = { confirmation: PropTypes.object }

const FAQ_DEFAULTS = [
  ['How can I explore current job openings at Infolks Group?', 'Visit our Job Search page to explore available opportunities across Infolks Group, Infolks, Medrays, Webfolks, and Dataways. You can view the details and apply for positions that match your interests and qualifications.'],
  ['Can I apply without selecting a specific job?', 'Yes. You can use our Quick Apply section to submit your profile without choosing a particular vacancy. Our HR team can consider your profile for suitable opportunities across the group.'],
  ['Does Infolks Group offer internship opportunities?', 'Yes. You can explore available internship opportunities through the Internship option in the top navigation bar.'],
  ['Can I apply for more than one position?', 'Yes. You can apply for different positions that match your qualifications and interests. However, if you have been rejected for a particular role after the shortlisting stage, you cannot reapply for the same role for the next six months. You are still welcome to apply for other available positions during this period.'],
  ['How will I know the status of my application?', 'Sign in to your candidate account and click the Candidate Profile button in the top navigation bar. You will be directed to the My Applications page, where you can view the current status of each application.'],
  ['Can I create a profile for future opportunities?', 'Yes. Sign in using your Google account to create a candidate profile and stay connected with future opportunities.'],
  ['What happens after I submit my application?', 'After submitting your application, you will receive a confirmation email to your registered email address. You can also sign in to your candidate profile to view your application details and track its status through the My Applications page.'],
].map(([question, answer], index) => ({ id: `d${index}`, question, answer, plain: true }))

export function FxFaq({ faqs = [] }) {
  const list = faqs.length ? faqs : FAQ_DEFAULTS
  const [open, setOpen] = useState(list[0]?.id ?? null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.faq = 'true'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: list.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: String(faq.answer).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })),
    })
    document.head.appendChild(script)
    return () => script.remove()
  }, [list])

  return (
    <section className="flex flex-col items-center gap-12 bg-white px-5 pb-[110px] pt-10" aria-labelledby="faq-title">
      <Appear as="h2" y={40} duration={1} id="faq-title" className="m-0 font-fx text-[clamp(3rem,4.27vw,64px)] font-normal leading-[1.1] tracking-[-0.02em] text-[#0097FC]">FAQ</Appear>
      <ul className="m-0 w-full max-w-[760px] list-none border-t border-[rgba(13,43,133,0.16)] p-0">
        {list.map((faq, index) => {
          const expanded = open === faq.id
          return (
            <li key={faq.id} className="group/faq border-b border-[rgba(13,43,133,0.16)]">
              <h3 className="m-0">
                <button type="button" id={`faq-q-${faq.id}`} aria-expanded={expanded} aria-controls={`faq-a-${faq.id}`} onClick={() => setOpen(expanded ? null : faq.id)} className="flex w-full items-center gap-5 py-[26px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]">
                  <span className="w-[52px] shrink-0 font-mono text-xs tracking-[0.08em] text-[#0097FC]">{String(index + 1).padStart(2, '0')}</span>
                  <span className={`flex-1 font-fx text-[clamp(1.25rem,1.73vw,26px)] font-medium leading-[1.2] tracking-[-0.02em] text-[rgb(13,43,133)] transition-transform duration-300 ${expanded ? '' : 'group-hover/faq:translate-x-1'}`}>{faq.question}</span>
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center text-[rgb(13,43,133)]">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 12h14" /><path d="M12 5v14" className={`origin-center transition-transform duration-[600ms] ease-fx ${expanded ? 'scale-y-0' : ''}`} style={{ transformBox: 'fill-box' }} /></svg>
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {expanded ? (
                  <m.div id={`faq-a-${faq.id}`} role="region" aria-labelledby={`faq-q-${faq.id}`} initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduced ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.6, ease: EASE }} className="overflow-hidden">
                    <div className="pb-[26px] pl-0 pr-12 sm:pl-[72px]">
                      {faq.plain ? <p className="m-0 max-w-[580px] font-fxbody text-[17px] leading-[1.65] text-[rgb(51,65,85)]">{faq.answer}</p> : <SafeHtml html={faq.answer} className="prose prose-sm max-w-[580px] font-fxbody text-[17px] text-[rgb(51,65,85)] prose-a:text-[#0097FC]" />}
                    </div>
                  </m.div>
                ) : null}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

FxFaq.propTypes = { faqs: PropTypes.array }
