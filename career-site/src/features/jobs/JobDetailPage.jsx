import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  AcademicCapIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  CheckIcon,
  ArrowTopRightOnSquareIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  InformationCircleIcon,
  MapPinIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { EntityLogo } from '@shared/ui/BrandLogo'
import { StatusBadge } from '@shared/ui/Badge'
import { Button } from '@shared/ui/Button'
import { ErrorState } from '@shared/ui/ErrorState'
import { Skeleton } from '@shared/ui/Skeleton'
import { useToast } from '@shared/ui/Toast'
import { formatDate } from '@shared/lib/formatDate'
import { useCandidateAuth } from '../auth/AuthProvider'
import { startGoogleSignIn } from '../auth/api'
import { useQuickApply } from '../apply/quickApplyContext'
import { Appear } from '../framer/fx'
import { ScrollHint } from '../framer/jobs/JobsHero'
import { fetchPublicJob, publicIdFromParam } from './api'

/** "12 days left", "1 day left", "Closes today", or null when the role has no deadline. */
const daysLeft = (job) => (typeof job.days_left === 'number' ? (job.days_left === 0 ? 'Closes today' : `${job.days_left} ${job.days_left === 1 ? 'day' : 'days'} left`) : null)

/** How much of the application window is still open, from 0 to 1 (null without both dates). */
function windowLeft(job) {
  const start = Date.parse(job.posted_at)
  const end = Date.parse(job.last_date_to_apply)
  if (!start || !end || end <= start) return null
  return Math.min(1, Math.max(0.04, (end - Date.now()) / (end - start)))
}

/**
 * One role: a colourful hero in the hiring company's colours with the key facts, the description in clear
 * sections with icons, and a sticky apply card (a slim bar pinned to the bottom on phones).
 */
export function JobDetailPage() {
  const { jobRef } = useParams()
  const [params] = useSearchParams()
  const preview = params.get('preview')
  const publicId = publicIdFromParam(jobRef)
  const toast = useToast()
  const { candidate, loading } = useCandidateAuth()
  const jobQuery = useQuery({
    queryKey: ['public-job', publicId, preview],
    queryFn: () => fetchPublicJob(publicId, preview),
    enabled: Boolean(publicId),
    staleTime: 60_000,
  })

  const job = jobQuery.data

  useEffect(() => {
    if (!job) return undefined
    document.title = `${job.title} · ${job.entity?.name ?? 'Infolks Group'} Careers`
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.text = JSON.stringify(jobPostingJsonLd(job))
    document.head.appendChild(script)
    setMeta('og:title', job.title)
    setMeta('og:description', job.summary || job.title)
    setMeta('og:url', `${window.location.origin}${job.path}`)
    return () => {
      script.remove()
      document.title = 'Infolks Group Careers'
    }
  }, [job])

  if (!publicId) return <div className="px-4 pt-32"><ErrorState title="That role link is not valid" /></div>
  if (jobQuery.isLoading) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-8 pt-32">
        <Skeleton className="h-72 rounded-[2rem]" />
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-96" />
          <Skeleton className="hidden h-60 md:block" />
        </div>
      </div>
    )
  }
  if (jobQuery.isError && jobQuery.error?.status === 404) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 pb-16 pt-36 text-center">
        <ErrorState title="This role is no longer open" description="It may have closed or been removed. There are other roles waiting for you." />
        <Link to="/jobs" className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-6 font-semibold text-white transition duration-200 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">Browse open roles</Link>
      </div>
    )
  }
  if (jobQuery.isError || !job) return <div className="mx-auto max-w-5xl px-4 pb-8 pt-32"><ErrorState title="This role could not be loaded" onRetry={() => jobQuery.refetch()} /></div>

  const accent = job.entity?.theme?.accent || '#1976D2'
  const primary = job.entity?.theme?.primary || '#0B4FA3'

  async function share() {
    const url = `${window.location.origin}${job.path}`
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const field = document.createElement('textarea')
      field.value = url
      field.setAttribute('readonly', '')
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    toast.push({ tone: 'success', message: 'Link copied' })
  }

  const isIntern = job.level?.value === 'internship'
  const pills = [
    { label: job.department?.name, icon: BuildingOffice2Icon },
    { label: isIntern ? 'Internship' : 'Full-time', icon: BriefcaseIcon },
    { label: job.level?.label || job.experience_level, icon: AcademicCapIcon },
    { label: job.location, icon: MapPinIcon },
  ].filter((pill) => pill.label).slice(0, 4)
  const overview = [
    { label: 'Department', value: job.department?.name, icon: BuildingOffice2Icon },
    { label: 'Job type', value: isIntern ? 'Internship' : 'Full-time', icon: BriefcaseIcon },
    { label: 'Experience', value: job.level?.label, icon: AcademicCapIcon },
    { label: 'Location', value: job.location, icon: MapPinIcon },
    { label: 'Posted', value: job.posted_at ? formatDate(job.posted_at) : null, icon: CalendarDaysIcon },
    { label: 'Apply before', value: job.last_date_to_apply ? formatDate(job.last_date_to_apply) : null, icon: ClockIcon },
  ].filter((fact) => fact.value)
  const urgent = typeof job.days_left === 'number' && job.days_left <= 7
  const closing = typeof job.days_left === 'number' ? (job.days_left === 0 ? 'Applications close today' : `Applications close in ${job.days_left} ${job.days_left === 1 ? 'day' : 'days'}`) : null

  return (
    <article className="pb-28 md:pb-0" style={{ '--entity-accent': accent, '--entity-primary': primary }}>
      <header className="relative flex min-h-[max(72svh,560px)] flex-col justify-center overflow-hidden bg-[linear-gradient(150deg,#0D2B85_0%,#0A2270_45%,#071A55_100%)] px-5 pb-[100px] pt-[120px] text-white sm:px-10 md:pb-[130px] md:pt-[120px]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-[140px] -top-[160px] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(0,151,252,0.35),transparent_65%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[260px] left-[30%] h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(127,208,255,0.18),transparent_65%)]" />
        <div className="relative mx-auto w-full max-w-[1180px]">
          <Appear>
            <Link to="/jobs" viewTransition className="group inline-flex items-center gap-2 font-fxbody text-sm text-[#B9CBFF] transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <span className="transition-transform duration-300 group-hover:-translate-x-1" aria-hidden="true">←</span>
              <span>All openings</span>
              {job.department?.name ? <><span className="opacity-50" aria-hidden="true">/</span><span>{job.department.name}</span></> : null}
            </Link>
          </Appear>
          <Appear delay={0.08} className="mt-[22px] flex items-center gap-3.5">
            {job.entity ? <EntityLogo entity={job.entity} size="md" className="!h-14 !w-14 !rounded-2xl !bg-white" /> : null}
            <span className="font-fx text-lg font-semibold text-[#E3EAFF]">{job.entity?.name}</span>
          </Appear>
          <Appear as="h1" delay={0.16} y={22} className="m-0 mt-5 max-w-[820px] font-fx text-[clamp(2.4rem,4vw,60px)] font-semibold leading-[1.04] tracking-[-0.035em] text-white">{job.title}</Appear>
          <Appear delay={0.24}>
            <ul className="m-0 mt-6 flex list-none flex-wrap gap-2.5 p-0">
              {pills.map(({ label, icon: Icon }) => (
                <li key={label} className="inline-flex items-center gap-2 rounded-full border border-white/[0.16] bg-white/[0.08] px-3.5 py-2 font-fxbody text-sm text-white backdrop-blur-md">
                  <Icon className="h-4 w-4 text-[#7FD0FF]" aria-hidden="true" />{label}
                </li>
              ))}
            </ul>
          </Appear>
          <Appear delay={0.32} className="mt-8 flex flex-wrap items-center gap-3.5">
            <HeroApply job={job} candidate={candidate} loading={loading} />
            <button type="button" onClick={share} className="inline-flex items-center rounded-full border-[1.5px] border-white/40 bg-transparent px-6 py-3.5 font-fx text-[15px] font-semibold text-white transition duration-300 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Share job</button>
            <span className="font-fxbody text-sm text-[#B9CBFF]">Posted {job.posted_at ? formatDate(job.posted_at) : ''}{job.last_date_to_apply ? <> · Apply before <b className="text-white">{formatDate(job.last_date_to_apply)}</b></> : null}</span>
          </Appear>
        </div>
        <ScrollHint label="Scroll for details" targetId="job-body" />
      </header>

      <div id="job-body" className="mx-auto flex w-full max-w-[1260px] flex-col gap-10 px-5 pb-[104px] pt-6 sm:px-10 lg:flex-row lg:gap-14">
        <div className="min-w-0 flex-1">
          <Section title="About the Role">{job.summary ? <p className="m-0 whitespace-pre-line font-fxbody text-[17px] leading-[1.7] text-[#0B1A44]">{job.summary}</p> : null}</Section>
          {job.responsibilities ? <Section title="Responsibilities"><Bullets text={job.responsibilities} /></Section> : null}
          {job.qualification ? <Section title="Qualification"><Bullets text={job.qualification} /></Section> : null}
          {job.skills?.length ? (
            <Section title="Skills and Competencies">
              <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
                {job.skills.map((skill) => <li key={skill.slug} className="rounded-full border border-[#E3E8F4] bg-[#F4F7FD] px-4 py-2 font-fxbody text-sm font-semibold text-[#0D2B85]">{skill.name}</li>)}
              </ul>
            </Section>
          ) : null}
          {job.experience ? <Section title="Experience"><Bullets text={job.experience} /></Section> : null}

          <Appear as="section" className="mt-10 flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[linear-gradient(135deg,#0D2B85_0%,#08195A_100%)] p-8 text-white sm:flex-row sm:items-center sm:px-12" aria-label="Apply for this role">
            <div>
              <h2 className="m-0 font-fx text-[clamp(1.75rem,2.4vw,36px)] font-semibold tracking-[-0.03em]">Interested in this <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">Position?</span></h2>
              <p className="m-0 mt-2 font-fxbody text-[13px] text-white/85">Review the details above, then share your application.</p>
            </div>
            <div className="hidden w-full max-w-[330px] md:block"><ApplyPanel job={job} candidate={candidate} loading={loading} /></div>
          </Appear>

          {job.why_join_us ? <WhyJoin text={job.why_join_us} /> : null}
          {job.interview_steps?.length ? <ScrollSteps steps={job.interview_steps} /> : null}
        </div>

        <aside className="w-full shrink-0 lg:w-[381px]">
          <div className="flex flex-col gap-4 lg:sticky lg:top-[110px]">
            <Appear className="rounded-[20px] border border-[#E3E8F4] bg-white p-[22px] shadow-[0_24px_50px_-36px_rgba(13,43,133,0.5)]">
              <h2 className="m-0 font-fx text-[17px] font-semibold text-[#0B1A44]">Job overview</h2>
              <dl className="m-0 mt-[18px] grid grid-cols-2 gap-x-3 gap-y-[18px]">
                {overview.map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex min-w-0 items-start gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FD] text-[#0D2B85]"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <dt className="font-fxbody text-[11px] font-medium uppercase tracking-[0.06em] text-[#5B6787]">{label}</dt>
                      <dd className="m-0 mt-0.5 break-words font-fx text-sm font-semibold text-[#0B1A44]">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              {closing ? <p className={`m-0 mt-[18px] text-center font-fxbody text-[13px] ${urgent ? 'font-semibold text-[#C0392B]' : 'text-[#5B6787]'}`}>{closing}</p> : null}
              <button type="button" onClick={share} className="mt-3.5 w-full rounded-xl border border-[#E3E8F4] bg-white px-4 py-3 font-fx text-sm font-semibold text-[#0D2B85] transition duration-300 hover:border-[#0D2B85] hover:bg-[#0D2B85] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]">Share this job</button>
            </Appear>
            <Link to="/jobs" viewTransition className="text-center font-fxbody text-sm font-medium text-[#0D2B85] transition hover:text-[#0097FC]">← Back to all openings</Link>
            <AboutEntity entity={job.entity} />
          </div>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/60 bg-white/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-glass backdrop-blur-xl md:hidden">
        <ApplyPanel job={job} candidate={candidate} loading={loading} compact />
      </div>
    </article>
  )
}

/** The hero's main button: apply (or sign in first), or view the application already made. */
function HeroApply({ job, candidate, loading }) {
  const eligibility = candidate ? job.eligibility : null
  const applied = eligibility?.code === 'already_applied'
  const blocked = eligibility && eligibility.eligible === false && !applied
  if (loading || blocked) return null
  const cls = 'group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#0097FC] px-[30px] py-3.5 font-fx text-[15px] font-semibold text-white shadow-[0_10px_26px_-10px_rgba(0,151,252,0.8)] transition duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2B85]'
  const shine = <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-white/30 transition-transform duration-700 group-hover:translate-x-[400%]" />
  if (applied) {
    return <Link to={eligibility.application?.public_id ? `/my-applications/${eligibility.application.public_id}` : '/my-applications'} className={cls}>{shine}View your application →</Link>
  }
  if (candidate) return <Link to={`/jobs/${job.public_id}/apply`} className={cls}>{shine}Apply Now →</Link>
  return <button type="button" onClick={() => startGoogleSignIn(`/jobs/${job.public_id}/apply`)} className={cls}>{shine}Apply Now →</button>
}

HeroApply.propTypes = { job: PropTypes.object.isRequired, candidate: PropTypes.object, loading: PropTypes.bool }

/** One section of the role: 24px heading with a small sky-blue bar, divided from the next by a thin line. */
function Section({ title, children }) {
  if (!children) return null
  return (
    <section className="border-b border-[#E3E8F4] py-[30px] first:pt-[30px]">
      <h2 className="m-0 mb-4 flex items-center gap-2.5 font-fx text-2xl font-semibold tracking-[-0.02em] text-[#0B1A44]"><span className="h-[22px] w-1 rounded-sm bg-[#0097FC]" aria-hidden="true" />{title}</h2>
      {children}
    </section>
  )
}

Section.propTypes = { title: PropTypes.string.isRequired, children: PropTypes.node }

/** Lines of text as a tick list; a single line stays a paragraph. Renders nothing for empty text (so the section hides). */
function Bullets({ text }) {
  const lines = typeof text === 'string' ? text.split('\n').map((line) => line.replace(/^[-•]\s*/, '').trim()).filter(Boolean) : []
  if (!lines.length) return null
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-3 font-fxbody text-base leading-[1.6] text-[#0B1A44]">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F4FF] text-[#0097FC]"><CheckIcon className="h-3 w-3" strokeWidth={3} aria-hidden="true" /></span>
          {line}
        </li>
      ))}
    </ul>
  )
}

Bullets.propTypes = { text: PropTypes.string }

const WHY_TITLES = ['Role-Specific Opportunities', 'Entity-Specific Work Environment', 'Relevant Benefits and Opportunities']

function WhyJoin({ text }) {
  const parts = String(text).split(/\n+/).map((line) => line.trim()).filter(Boolean)
  const cards = parts.length >= 3 ? parts.slice(0, 3).map((body, index) => ({ title: WHY_TITLES[index], body })) : [{ title: 'Why Join Us', body: parts.join('\n') }]
  return (
    <section className="border-b border-[#E3E8F4] py-[30px]" aria-label="Why join us">
      <h2 className="m-0 mb-5 flex items-center gap-2.5 font-fx text-2xl font-semibold tracking-[-0.02em] text-[#0B1A44]"><span className="h-[22px] w-1 rounded-sm bg-[#0097FC]" aria-hidden="true" />Why Join Us?</h2>
      <ul className={`m-0 grid list-none gap-4 p-0 ${cards.length === 3 ? 'md:grid-cols-3' : ''}`}>
        {cards.map((card, index) => (
          <Appear as="li" key={card.title} delay={index * 0.1} y={40} whileHover={{ y: -8 }} className="group rounded-[20px] border border-[#E3E8F4] bg-white p-6 shadow-[0_14px_34px_-28px_rgba(13,43,133,0.45)] transition-[border-color,box-shadow] duration-300 hover:border-[#0097FC] hover:shadow-[0_24px_44px_-26px_rgba(13,43,133,0.5)]">
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#F4F7FD] font-fx text-sm font-semibold text-[#0D2B85] transition duration-300 group-hover:-rotate-6 group-hover:bg-[#0097FC] group-hover:text-white">{String(index + 1).padStart(2, '0')}</span>
            <h3 className="m-0 mt-4 font-fx text-lg font-semibold leading-snug text-[#0D2B85]">{card.title}</h3>
            <p className="m-0 mt-2.5 whitespace-pre-line font-fxbody text-[15px] leading-[1.6] text-[#5B6787]">{card.body}</p>
          </Appear>
        ))}
      </ul>
    </section>
  )
}

WhyJoin.propTypes = { text: PropTypes.string }

/** "How Our Selection Process Works": a vertical timeline whose blue line fills as you scroll and whose current step lights up. */
function ScrollSteps({ steps }) {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const [fill, setFill] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    let frame = 0
    const update = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const line = window.innerHeight * 0.55
      const progress = Math.min(1, Math.max(0, (line - rect.top) / rect.height))
      setFill(progress)
      const items = el.querySelectorAll('[data-step]')
      let current = 0
      items.forEach((node, index) => { if (node.getBoundingClientRect().top + 22 <= line) current = index })
      setActive(current)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [steps.length])

  return (
    <section className="py-[30px]" aria-label="Interview process">
      <p className="m-0 font-fxbody text-xs font-semibold uppercase tracking-[0.16em] text-[#0097FC]">Hiring process</p>
      <h2 className="m-0 mt-2 font-fx text-[30px] font-semibold tracking-[-0.02em] text-[#0B1A44]">How Our Selection Process Works</h2>
      <ol ref={ref} className="relative m-0 mt-8 flex list-none flex-col gap-10 p-0">
        <span aria-hidden="true" className="absolute bottom-5 left-[21px] top-5 w-[2px] bg-[#DCE3F0]" />
        <span aria-hidden="true" className="absolute left-[21px] top-5 w-[2px] bg-[linear-gradient(#0097FC,#0D2B85)]" style={{ height: `calc((100% - 40px) * ${fill})` }} />
        {steps.map((step, index) => {
          const on = index <= active
          const current = index === active
          return (
            <li key={step.name} data-step className="relative flex items-start gap-5">
              <span className={`relative z-10 flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-2 font-fx text-base font-semibold transition duration-300 ${on ? 'border-[#0097FC] bg-[#0097FC] text-white' : 'border-[#DCE3F0] bg-white text-[#5B6787]'} ${current ? 'shadow-[0_0_0_8px_rgba(0,151,252,0.16)]' : ''}`}>{index + 1}</span>
              <div className="min-w-0 pt-1.5">
                <h3 className={`m-0 font-fx tracking-[-0.01em] transition-all duration-300 ${current ? 'text-2xl font-medium text-[#0B1A44]' : 'text-xl font-medium text-[#5B6787]'}`}>{step.name}</h3>
                {step.description ? <p className={`m-0 mt-1.5 font-fxbody text-base leading-[1.6] transition-colors duration-300 ${current ? 'text-[#334155]' : 'text-[#8A94AD]'}`}>{step.description}</p> : null}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

ScrollSteps.propTypes = { steps: PropTypes.array.isRequired }

/** The company in a small card: logo, name, a line about it, its other roles and its website. */
function AboutEntity({ entity, className = '' }) {
  if (!entity) return null
  const host = entity.website_url?.replace(/^https?:\/\//, '').replace(/\/$/, '')

  return (
    <section className={`rounded-3xl border border-[rgb(227,232,244)] bg-white p-4 transition duration-200 hover:shadow-card-hover ${className}`} aria-label={`About ${entity.name}`}>
      <div className="flex items-center gap-3">
        <EntityLogo entity={entity} size="md" className="rounded-2xl" />
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">About the company</p>
          <p className="truncate font-display text-base font-semibold text-navy">{entity.name}</p>
        </div>
      </div>
      {entity.short_description ? <p className="mt-2 text-sm leading-relaxed text-muted">{entity.short_description}</p> : null}
      <div className="mt-1 flex flex-wrap gap-x-4">
        <Link to={`/jobs?entity=${entity.slug}`} viewTransition className="group inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--entity-primary)] hover:underline">
          More roles at {entity.name}
          <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        {host ? (
          <a href={entity.website_url} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-[var(--entity-primary)]">
            {host} <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </section>
  )
}

AboutEntity.propTypes = { entity: PropTypes.object, className: PropTypes.string }




/**
 * How to apply: the deadline with a bar showing how much of the window is left, the main button and, for guests,
 * why we ask them to sign in. Candidates who already applied get a link to their applications instead.
 * `compact` is the slim bar pinned to the bottom of the screen on phones.
 */
function ApplyPanel({ job, candidate, loading, compact = false }) {
  const { openQuickApply } = useQuickApply()
  if (loading) return <Skeleton className={compact ? 'h-12' : 'h-56'} />
  const eligibility = candidate ? job.eligibility : null
  const applied = eligibility?.code === 'already_applied'
  const mine = applied ? eligibility.application : null
  const finished = ['closed', 'selected', 'not_selected'].includes(mine?.status)
  const blocked = eligibility && eligibility.eligible === false && !applied
  const applicationLink = mine?.public_id ? `/my-applications/${mine.public_id}` : '/my-applications'
  const left = daysLeft(job)
  const remaining = windowLeft(job)
  const urgent = typeof job.days_left === 'number' && job.days_left <= 7

  const action = applied ? (
    <Link
      to={applicationLink}
      viewTransition
      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-5 font-semibold transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
        finished ? 'border-slate-300 bg-white text-navy hover:bg-slate-50 focus-visible:ring-brand-500' : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 focus-visible:ring-emerald-500'
      }`}
    >
      <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
      {compact ? 'View application' : 'View your application'}
    </Link>
  ) : blocked ? null : candidate ? (
    <Link to={`/jobs/${job.public_id}/apply`} className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-700 to-brand-500 px-5 font-semibold text-white shadow-lg shadow-brand-500/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
      Apply now
      <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  ) : (
    <Button className="min-h-12 w-full whitespace-nowrap shadow-lg shadow-brand-500/30 hover:shadow-glow" onClick={() => startGoogleSignIn(`/jobs/${job.public_id}/apply`)}>
      {compact ? 'Sign in to apply' : 'Sign in with Google to apply'}
    </Button>
  )

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 text-xs text-muted">
          <p className="truncate font-semibold text-ink">{job.title}</p>
          {left ? <p className={`truncate ${urgent ? 'font-medium text-amber-700' : ''}`}>{left}</p> : null}
        </div>
        <div className="w-48 shrink-0">{blocked ? <p className="text-xs font-medium text-navy">{eligibility.message}</p> : action}</div>
      </div>
    )
  }

  return (
    // A thin gradient border in the company's colours around a white card.
    <div className="rounded-3xl bg-gradient-to-br from-[var(--entity-primary)] via-[color-mix(in_srgb,var(--entity-accent)_60%,white)] to-[var(--entity-accent)] p-px shadow-lift">
      <div className="rounded-[calc(1.5rem-1px)] bg-white p-5">
        <p className="font-display text-lg font-semibold text-navy">{applied ? 'You applied for this role' : 'Interested in this role?'}</p>
        {applied ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            {mine?.status ? <StatusBadge status={mine.status} /> : null}
            {mine?.applied_at ? <span>Applied {formatDate(mine.applied_at)}</span> : null}
          </div>
        ) : (
          <p className="mt-0.5 text-sm text-muted">It takes a few minutes to apply.</p>
        )}
        {applied && eligibility.until ? (
          // AR-03 / AR-05: after a rejection the same role is closed to them for six months; other roles are not.
          <p className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              You can apply for this role again after <span className="font-semibold">{formatDate(eligibility.until)}</span>, when a new opening is posted.{' '}
              <Link to="/jobs" viewTransition className="font-semibold underline">Other roles</Link> are open to you now.
            </span>
          </p>
        ) : applied && finished ? (
          <p className="mt-3 text-sm text-muted">This application is complete. You can apply for other open roles at any time.</p>
        ) : applied ? (
          <p className="mt-3 text-sm text-muted">Follow its progress and any interview details on your application page.</p>
        ) : null}
        {job.last_date_to_apply && !applied ? (
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-muted">Apply by {formatDate(job.last_date_to_apply)}</span>
              {left ? <span className={`font-semibold ${urgent ? 'text-amber-700' : 'text-ink'}`}>{left}</span> : null}
            </div>
            {remaining !== null ? (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="presentation">
                <div
                  className={`h-full w-full origin-left scale-x-[var(--left)] rounded-full transition-transform duration-200 ${urgent ? 'bg-gradient-to-r from-amber-500 to-orange-400' : 'bg-gradient-to-r from-[var(--entity-primary)] to-[var(--entity-accent)]'}`}
                  style={{ '--left': remaining }}
                />
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="mt-4">
          {blocked ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">
              <p className="flex items-start gap-2">
                <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {eligibility.message}
              </p>
              {eligibility.code === 'role_blocked' ? (
                <Link to="/jobs" viewTransition className="ml-6 mt-1 inline-flex min-h-11 items-center gap-1 font-semibold underline">
                  See other open roles <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          ) : (
            action
          )}
        </div>
        {!candidate ? <p className="mt-3 text-center text-xs leading-relaxed text-muted">Signing in keeps your applications and their status together in one place.</p> : null}
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-border/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
            <SparklesIcon className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted">
            Not quite the right fit?{' '}
            <a href="/career#quick-apply" onClick={openQuickApply} className="font-semibold text-brand-700 hover:underline">Share your profile</a>
          </p>
        </div>
      </div>
    </div>
  )
}

ApplyPanel.propTypes = {
  job: PropTypes.object.isRequired,
  candidate: PropTypes.object,
  loading: PropTypes.bool,
  compact: PropTypes.bool,
}

function jobPostingJsonLd(job) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.summary,
    datePosted: job.posted_at,
    validThrough: job.last_date_to_apply,
    employmentType: job.level?.value === 'internship' ? 'INTERN' : 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.entity?.name,
    },
    jobLocation: {
      '@type': 'Place',
      address: job.location,
    },
  }
}

function setMeta(property, content) {
  let tag = document.querySelector(`meta[property="${property}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('property', property)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}
