import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { SafeHtml } from '@shared/ui/SafeHtml'
import { QuickApplyForm } from '../../apply/QuickApplySection'
import { TalentSignupForm } from '../../apply/TalentSignupForm'
import { Appear, RevealHeading } from '../fx'
import { EASE } from '../ease'
import { img } from '../images'

const NAVY = 'rgb(13, 43, 133)'
const H64 = 'text-[clamp(2.25rem,4.27vw,64px)]'

const SUBNAV = [
  { label: 'Careers', to: '#overview' },
  { label: 'Job Search', to: '/jobs' },
  { label: 'Internship', to: '/jobs?type=internship' },
]

function SubLink({ to, children, className }) {
  if (to.startsWith('#')) return <a href={to} className={className}>{children}</a>
  return <Link to={to} className={className}>{children}</Link>
}

SubLink.propTypes = { to: PropTypes.string, children: PropTypes.node, className: PropTypes.string }

export function CareerHero() {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  // The background moves slower than the page (the design's parallax effect, speed 60).
  const bgY = useTransform(scrollY, [0, 1200], [0, reduced ? 0 : 72])
  return (
    <section id="overview" className="relative isolate flex min-h-[clamp(720px,76.6vw,1149px)] flex-col items-center overflow-hidden bg-black px-5 text-white lg:px-[60px]">
      <m.img src={img('careerHero')} alt="" className="absolute inset-x-0 -top-[8%] -z-10 h-[116%] w-full object-cover" style={{ objectPosition: '30% 50%', y: bgY }} />
      {/* The light strip with the career sub-navigation, as in the design */}
      <div className="absolute inset-x-0 top-[127px] z-10 hidden h-[72px] items-center justify-end gap-8 bg-white/40 pr-[103px] backdrop-blur-[2px] md:flex" role="navigation" aria-label="Career sections">
        <div className="flex items-center gap-2 rounded-full px-3 py-1.5">
          {SUBNAV.map((item) => <SubLink key={item.label} to={item.to} className="px-4 py-2 font-fxbody text-[15px] text-[rgb(13,43,133)]/80 transition hover:text-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]">{item.label}</SubLink>)}
        </div>
        <Link to="/profile" className="rounded-[10px] border border-white/60 bg-[rgb(36,99,255)] px-5 py-2 font-fxbody text-[15px] font-medium text-white shadow-[0_0_0_2px_rgb(13,43,133)] transition hover:bg-[rgb(20,80,235)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Candidate Profile</Link>
      </div>
      <div className="relative z-10 flex w-full max-w-[1236px] flex-1 flex-col items-center justify-start gap-7 pb-10 pt-[240px]">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[rgb(13,43,133)]/90 px-[18px] py-[11px] font-fxui text-base text-white">
          <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />INFOLKS GROUP | A COMPANY WITH A HEART
        </span>
        <div className="mt-[44px] flex flex-col items-center gap-5 text-center">
          <Appear as="h1" y={30} duration={1} className="m-0 font-fx text-[clamp(2.5rem,5.1vw,76px)] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
            <span className="block">Building A Culture Where</span>
            <span className="block font-fxserif font-normal italic tracking-normal">Every Career Can Thrive.</span>
          </Appear>
          <Appear delay={0.4}><p className="m-0 max-w-[720px] font-fxdisplay text-[clamp(1rem,1.2vw,18px)] leading-[1.7] text-white/70">Infolks Group connects expertise across four businesses, bringing together people, technology, and ideas to create lasting value for businesses and the people behind them.</p></Appear>
        </div>
      </div>
      <Link to="/jobs" className="absolute bottom-[98px] right-[clamp(20px,9vw,132px)] z-10 hidden items-center gap-3 rounded-2xl border border-white/20 bg-white/[0.12] p-2.5 pr-4 backdrop-blur-xl transition hover:bg-white/[0.2] sm:flex">
        <img src={`${import.meta.env?.VITE_FRAMER_IMG_BASE ?? 'https://framerusercontent.com/images/'}QEok9RatcGwxubTjLUBgp5fiQoI.jpg`} alt="" className="h-[120px] w-[185px] rounded-xl object-cover" loading="lazy" decoding="async" />
        <span className="font-fxbody text-lg text-white">Explore Opportunities</span>
      </Link>
    </section>
  )
}

export function OpportunitiesHeading() {
  return (
    <section className="flex justify-center bg-white px-5 pb-10 pt-[clamp(96px,10.7vw,160px)]">
      <Appear as="h2" y={30} className="m-0 text-center font-fxbody text-[clamp(2.75rem,6.3vw,94px)] font-normal leading-[0.98] tracking-[-0.02em] text-[rgb(13,43,133)]">
        <span className="block">Explore The</span>
        <span className="block">Opportunities</span>
        <span className="block">Behind <span className="font-fxserif italic tracking-normal text-[#0097FC]">One Vision.</span></span>
      </Appear>
    </section>
  )
}

const WORKPLACE = [
  { title: 'How We Work', body: 'We believe everyone deserves an equal opportunity to learn, contribute, and move forward. With open communication, fair practices, and trust in individual abilities, we encourage people to do their best work in their own way.' },
  { title: 'What We Provide', body: 'Your growth matters beyond your work. From learning opportunities and employee benefits to health support and a balanced workday, we care about making your professional journey fulfilling.' },
  { title: 'Our Culture', body: 'Work is only one part of what brings us together. Festival celebrations, football tournaments, company trips, birthday celebrations, and everyday conversations make up our work life. We find reasons to celebrate, moments to connect, and many ways to make memories together.' },
]

function StageCard({ card, index, progress, flat }) {
  const start = index * 0.26
  const opacity = useTransform(progress, [start, start + 0.18], [0, 1])
  const y = useTransform(progress, [start, start + 0.18], [60, 0])
  return (
    <m.li style={flat ? undefined : { opacity, y }} className="flex h-[440px] w-full max-w-[438px] flex-col gap-10 bg-white/10 px-8 py-10 lg:self-center" >
      <h3 className="m-0 font-fx text-[clamp(1.75rem,2.4vw,36px)] font-normal leading-[1.2] tracking-[-0.03em] text-white">{card.title}</h3>
      <p className="m-0 font-fxbody text-[17px] leading-[1.6] text-white/90">{card.body}</p>
    </m.li>
  )
}

StageCard.propTypes = { card: PropTypes.object, index: PropTypes.number, progress: PropTypes.object, flat: PropTypes.bool }

/** "A workplace built around people": the heading, the team photo and three cards that appear one after the other while the section is pinned. */
export function WorkplaceSection() {
  const stage = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end end'] })
  return (
    <section className="bg-[rgb(13,43,133)] px-5 pb-[120px] pt-[clamp(80px,8vw,120px)] text-white lg:px-[50px]">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-[86px]">
          <RevealHeading parts={[{ s: 'A Workplace Build ', c: 'tracking-[-0.02em]' }, { a: 'Around People.' }]} accentClassName="text-[#0097FC]" className={`flex-[1.7] font-fx ${H64} font-normal leading-[1.14] text-white`} />
          <Appear className="flex-1"><p className="m-0 font-fx text-xl leading-[1.55] text-white/70">We are committed to helping individuals realise their professional potential. By encouraging skill development, recognising talent, and creating opportunities for advancement, we support career growth at every stage.</p></Appear>
        </div>
        <Appear y={40}><img src={img('workplace')} alt="Colleagues working together around a laptop" className="h-[clamp(260px,45.4vw,681px)] w-full rounded-2xl object-cover" loading="lazy" decoding="async" /></Appear>
        <div ref={stage} className="relative lg:h-[220vh]">
          <ul className="m-0 flex list-none flex-col items-center gap-6 p-0 lg:sticky lg:top-0 lg:h-screen lg:flex-row lg:items-stretch lg:justify-between lg:gap-0">
            {WORKPLACE.map((card, index) => (
              <li key={card.title} className="contents lg:flex lg:flex-1 lg:items-center" style={{ justifyContent: ['flex-start', 'center', 'flex-end'][index] }}>
                <ul className="m-0 w-full list-none p-0 lg:w-auto"><StageCard card={card} index={index} progress={scrollYProgress} flat={reduced} /></ul>
              </li>
            ))}
          </ul>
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

export function InterviewProcedure() {
  return (
    <section className="bg-[rgb(242,250,255)] px-5 pb-[120px] pt-[clamp(96px,13.3vw,200px)] lg:px-20">
      <div className="mx-auto w-full max-w-[1680px]">
        <Appear as="h2" y={30} className={`m-0 mb-8 font-fx ${H64} font-semibold leading-[1.15] tracking-[-0.03em] text-[rgb(13,43,133)]`}>
          <span className="block">Our</span>
          <span className="block">Interview <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">Procedure.</span></span>
        </Appear>
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <img src={img('interviewIntro')} alt="A candidate completing an online job application" className="h-auto w-full max-w-[562px] object-cover" loading="lazy" decoding="async" />
          </div>
          <ol className="m-0 flex w-full max-w-[586px] list-none flex-col gap-6 p-0 lg:mr-[100px]">
            {STEPS.map((step, index) => (
              <Appear as="li" key={step.name} y={50} duration={1.1} amount={0.25} whileHover={{ y: -8, transition: { type: 'spring', duration: 0.5, bounce: 0.15 } }} className="flex min-h-[340px] flex-col justify-between rounded-[32px] border border-[rgba(7,11,12,0.08)] p-10" style={{ background: step.bg }}>
                <span className={`w-fit rounded-[30px] bg-[rgba(7,11,12,0.06)] px-3.5 py-1.5 font-fxui text-sm font-medium ${step.dark ? 'text-[#0097FC]' : 'text-[rgb(13,43,133)]'}`}>Step {String(index + 1).padStart(2, '0')}</span>
                <div className="flex flex-col gap-3" style={{ color: step.dark ? 'rgb(168, 190, 255)' : NAVY }}>
                  <h3 className="m-0 font-fxopen text-[clamp(1.75rem,3.07vw,46px)] font-medium leading-[1.15] tracking-[-0.06em]">{step.name}</h3>
                  <p className="m-0 max-w-[420px] font-fxpoppins text-[clamp(1rem,1.33vw,20px)] leading-[1.5] tracking-[-0.05em]">{step.text}</p>
                </div>
              </Appear>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

const FORM_SCOPE = '[&_label]:font-fxmona [&_label]:text-base [&_label]:font-normal [&_label]:text-[#101010] [&_input:not([type=checkbox])]:rounded-xl [&_input:not([type=checkbox])]:border-black/55 [&_select]:rounded-xl [&_select]:border-black/55 [&_textarea]:rounded-xl'

export function StoryForm({ confirmation }) {
  return (
    <section id="quick-apply" className="relative isolate scroll-mt-20 overflow-hidden bg-[rgb(13,43,133)] px-5 py-[clamp(80px,8vw,120px)] text-white lg:px-12">
      <div className="absolute inset-y-0 left-0 -z-10 w-1/3 bg-gradient-to-r from-[#02072a] to-transparent" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-[1400px] items-start gap-10 lg:grid-cols-[1fr_minmax(0,0.9fr)] lg:gap-16">
        <div className="flex flex-col gap-6 lg:pt-16">
          <RevealHeading parts={[{ s: 'Your Story ', c: 'block tracking-[-0.02em]' }, { s: 'Could ', c: 'tracking-[-0.02em]' }, { a: 'Begin Here.' }]} accentClassName="text-[#0097FC]" className={`font-fx ${H64} font-semibold leading-[1.2] text-white`} />
          <Appear delay={0.1} className="flex max-w-[600px] flex-col gap-3">
            <p className="m-0 font-fxpoppins text-[22px] font-medium leading-[1.38] text-white">Not sure which role is right for you? That’s okay.</p>
            <p className="m-0 font-fxpoppins text-xl font-light leading-[1.38] text-white/85">Share your profile, interests, and qualifications. We’ll consider you for suitable opportunities across Infolks Group.</p>
          </Appear>
          <Appear delay={0.2} className="mt-4 max-w-[420px] rounded-3xl bg-white p-6 text-[rgb(13,43,133)]">
            <h3 className="m-0 font-fx text-xl font-semibold">Join the talent community</h3>
            <p className="mb-5 mt-1 font-fxbody text-sm text-[rgb(51,65,100)]">Hear about new openings at Infolks Group. No sign-in needed.</p>
            <TalentSignupForm />
          </Appear>
        </div>
        <Appear className={`rounded-3xl border border-white/20 bg-white p-6 text-[#101010] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] sm:p-9 ${FORM_SCOPE}`}>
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
    <section className="flex flex-col items-center gap-12 bg-white px-5 pb-[110px] pt-[100px]" aria-labelledby="faq-title">
      <Appear as="h2" y={40} duration={1} delay={0.4} id="faq-title" className="m-0 font-fxserif text-[clamp(3rem,4.27vw,64px)] font-normal italic leading-[1.05] text-[#0097FC]">FAQ</Appear>
      <ul className="m-0 w-full max-w-[800px] list-none border-t border-[#292929] p-0">
        {list.map((faq) => {
          const expanded = open === faq.id
          return (
            <li key={faq.id} className="border-b border-[#292929]">
              <h3 className="m-0">
                <button type="button" id={`faq-q-${faq.id}`} aria-expanded={expanded} aria-controls={`faq-a-${faq.id}`} onClick={() => setOpen(expanded ? null : faq.id)} className="flex w-full items-center justify-between gap-4 py-[18px] text-left font-fxopen text-[clamp(1.0625rem,1.4vw,21px)] font-medium leading-none tracking-[-0.03em] text-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]">
                  <span className="leading-[1.3]">{faq.question}</span>
                  <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[15px] leading-none transition duration-300 ${expanded ? 'rotate-45 border border-[rgb(13,43,133)] bg-white text-[rgb(13,43,133)]' : 'bg-[rgb(13,43,133)] text-white'}`}>+</span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {expanded ? (
                  <m.div id={`faq-a-${faq.id}`} role="region" aria-labelledby={`faq-q-${faq.id}`} initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduced ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.65, ease: EASE }} className="overflow-hidden">
                    {faq.plain ? <p className="m-0 pb-4 pr-12 font-fxpoppins text-base font-light leading-[1.5] text-[rgb(90,90,90)]">{faq.answer}</p> : <SafeHtml html={faq.answer} className="prose prose-sm max-w-none pb-4 pr-12 font-fxpoppins font-light text-[rgb(90,90,90)] prose-a:text-[rgb(13,43,133)]" />}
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
