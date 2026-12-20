import { useEffect } from 'react'
import PropTypes from 'prop-types'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  InformationCircleIcon,
  LinkIcon,
  MapPinIcon,
  SparklesIcon,
  UserGroupIcon,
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
import { RevealHeading } from '../framer/fx'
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
      <div className="flex flex-col max-w-6xl gap-6 px-4 pt-32 pb-8 mx-auto">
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
      <div className="flex flex-col items-center max-w-xl gap-4 px-4 pb-16 mx-auto text-center pt-36">
        <ErrorState title="This role is no longer open" description="It may have closed or been removed. There are other roles waiting for you." />
        <Link to="/jobs" className="inline-flex items-center justify-center px-6 font-semibold text-white transition duration-200 rounded-full min-h-11 bg-brand-600 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">Browse open roles</Link>
      </div>
    )
  }
  if (jobQuery.isError || !job) return <div className="max-w-5xl px-4 pt-32 pb-8 mx-auto"><ErrorState title="This role could not be loaded" onRetry={() => jobQuery.refetch()} /></div>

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

  const facts = [
    { label: 'Department', value: job.department?.name, icon: BuildingOffice2Icon },
    { label: 'Team', value: job.team?.name, icon: UserGroupIcon },
    { label: 'Location', value: job.location, icon: MapPinIcon },
    { label: 'Posted', value: formatDate(job.posted_at), icon: CalendarDaysIcon },
    { label: 'Last date to apply', value: job.last_date_to_apply ? formatDate(job.last_date_to_apply) : null, icon: ClockIcon },
  ].filter((fact) => fact.value)

  return (
    <article className="pb-28 md:pb-0" style={{ '--entity-accent': accent, '--entity-primary': primary }}>
      <header className="bg-[linear-gradient(160deg,#0D2B85_0%,#08195A_100%)] px-5 pb-12 pt-[130px] text-white sm:px-10">
        <div className="mx-auto w-full max-w-[1100px]">
          <Link to="/jobs" viewTransition className="group inline-flex min-h-11 items-center gap-1.5 font-fxbody text-sm text-white/80 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ArrowLeftIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
            All openings
          </Link>
          <div className="flex flex-wrap items-center gap-4 mt-3">
            {job.entity ? <EntityLogo entity={job.entity} size="md" className="!h-[52px] !w-[52px] !rounded-xl !bg-white" /> : null}
            <span className="font-fxbody text-lg font-semibold text-[#9FD3FF]">{job.entity?.name}</span>
            <button type="button" onClick={share} className="inline-flex items-center gap-2 px-4 ml-auto text-sm font-medium transition border rounded-full min-h-11 border-white/25 bg-white/10 font-fxbody backdrop-blur hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <LinkIcon className="w-5 h-5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Copy link</span>
            </button>
          </div>
          <RevealHeading as="h1" onMount parts={[{ s: job.title, c: 'tracking-[-0.03em]' }]} className="mt-5 max-w-4xl font-fx text-[clamp(2.25rem,3.73vw,56px)] font-semibold leading-[1.1] text-white" />
          {daysLeft(job) ? <p className="m-0 mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-fxbody text-xs font-medium text-[#CFE8FF] ring-1 ring-white/20">Hiring now · {daysLeft(job)}</p> : null}
          <dl className="flex flex-wrap m-0 mt-8 gap-x-10 gap-y-5">
            {facts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="font-fxbody text-[11px] font-medium uppercase tracking-[0.14em] text-[#7FB0FF]">{fact.label}</dt>
                <dd className="m-0 mt-1.5 break-words font-fx text-base font-semibold text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1020px] px-5 pb-24 pt-12 sm:px-10 lg:px-0">
        <DetailBlock title="About the Role">{job.summary}</DetailBlock>
        <DetailBlock title="Qualification" list>{job.qualification}</DetailBlock>
        {job.skills?.length ? (
          <DetailBlock title="Skills and Competencies">
            <ul className="flex flex-wrap gap-3 p-0 m-0 list-none">
              {job.skills.map((skill) => <li key={skill.slug} className="rounded-full border border-[rgb(13,43,133)]/10 bg-[rgb(244,248,255)] px-[17px] py-2 font-fxbody text-sm font-semibold text-[rgb(13,43,133)]">{skill.name}</li>)}
            </ul>
          </DetailBlock>
        ) : null}
        <DetailBlock title="Experience" list>{job.experience}</DetailBlock>

        <section className="mt-10 flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[linear-gradient(135deg,#0D2B85_0%,#08195A_100%)] p-8 text-white sm:flex-row sm:items-center sm:px-12" aria-label="Apply for this role">
          <div>
            <h2 className="m-0 font-fx text-[clamp(1.75rem,2.4vw,36px)] font-semibold tracking-[-0.03em]">Interested in this <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">Position?</span></h2>
            <p className="m-0 mt-2 font-fxbody text-[13px] text-white/85">Review the details above, then share your application.</p>
          </div>
          <div className="hidden w-full max-w-[330px] md:block"><ApplyPanel job={job} candidate={candidate} loading={loading} /></div>
        </section>

        {job.why_join_us ? <WhyJoin text={job.why_join_us} /> : null}

        {job.interview_steps?.length ? (
          <section className="mt-12 border-t border-[rgb(227,232,244)] pt-10" aria-label="Interview process">
            <h2 className="m-0 font-fx text-[28px] font-semibold tracking-[-0.03em] text-[rgb(13,43,133)]">How Our Selection Process Works</h2>
            <ol className="m-0 mt-6 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2 lg:grid-cols-5">
              {job.interview_steps.map((step, index) => {
                const last = index === job.interview_steps.length - 1
                return (
                  <li key={step.name} className={`flex min-h-[240px] flex-col rounded-[20px] border p-5 ${last ? 'border-transparent bg-[linear-gradient(135deg,#0D2B85,#08195A)] text-white' : 'border-[rgb(227,232,244)] bg-white text-[rgb(13,43,133)]'}`}>
                    <span className="font-fxserif text-[34px] italic leading-none text-[#0097FC]">{String(index + 1).padStart(2, '0')}</span>
                    <h3 className="m-0 mt-3 text-lg font-semibold leading-tight font-fx">{step.name}</h3>
                    {step.description ? <p className={`m-0 mt-2 font-fxbody text-[13.5px] leading-[1.55] ${last ? 'text-white/85' : 'text-[rgb(100,112,140)]'}`}>{step.description}</p> : null}
                  </li>
                )
              })}
            </ol>
          </section>
        ) : null}

        <div className="mt-12"><AboutEntity entity={job.entity} /></div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/60 bg-white/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-glass backdrop-blur-xl md:hidden">
        <ApplyPanel job={job} candidate={candidate} loading={loading} compact />
      </div>
    </article>
  )
}

/** One section of the role: a navy heading and either a paragraph or (with `list`) bullet points from the text lines. */
function DetailBlock({ title, list = false, children }) {
  if (!children) return null
  const lines = typeof children === 'string' ? children.split('\n').map((line) => line.trim()).filter(Boolean) : []
  return (
    <section className="border-b border-[rgb(227,232,244)] py-8 first:pt-0">
      <h2 className="m-0 font-fx text-[28px] font-semibold tracking-[-0.03em] text-[rgb(13,43,133)]">{title}</h2>
      {typeof children !== 'string' ? <div className="mt-4">{children}</div> : list && lines.length > 1 ? (
        <ul className="flex flex-col gap-3 p-0 m-0 mt-4 list-none">
          {lines.map((line) => <li key={line} className="relative pl-[19px] font-fxbody text-base leading-[1.5] text-[#0f172a] before:absolute before:left-0 before:top-[9px] before:h-[5px] before:w-[5px] before:rounded-full before:bg-[#0097FC]">{line.replace(/^[-•]\s*/, '')}</li>)}
        </ul>
      ) : <p className="m-0 mt-4 whitespace-pre-line font-fxbody text-[17px] leading-[1.7] text-[#0f172a]">{children}</p>}
    </section>
  )
}

DetailBlock.propTypes = { title: PropTypes.string.isRequired, list: PropTypes.bool, children: PropTypes.node }

const WHY_TITLES = ['Role-Specific Opportunities', 'Entity-Specific Work Environment', 'Relevant Benefits and Opportunities']

function WhyJoin({ text }) {
  const parts = String(text).split(/\n+/).map((line) => line.trim()).filter(Boolean)
  const cards = parts.length >= 3 ? parts.slice(0, 3).map((body, index) => ({ title: WHY_TITLES[index], body })) : [{ title: 'Why Join Us', body: parts.join('\n') }]
  return (
    <section className="mt-12 border-t border-[rgb(227,232,244)] pt-10" aria-label="Why join us">
      <h2 className="m-0 font-fx text-[28px] font-semibold tracking-[-0.03em] text-[rgb(13,43,133)]">Why Join Us?</h2>
      <ul className={`m-0 mt-5 grid list-none gap-4 p-0 ${cards.length === 3 ? 'md:grid-cols-3' : ''}`}>
        {cards.map((card) => (
          <li key={card.title} className="rounded-[18px] border border-[rgb(227,232,244)] bg-[rgb(244,248,255)] p-6">
            <h3 className="m-0 font-fx text-lg font-semibold leading-snug text-[rgb(13,43,133)]">{card.title}</h3>
            <p className="m-0 mt-3 whitespace-pre-line font-fxbody text-base leading-[1.6] text-[rgb(100,112,140)]">{card.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

WhyJoin.propTypes = { text: PropTypes.string }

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
          <p className="text-base font-semibold truncate font-display text-navy">{entity.name}</p>
        </div>
      </div>
      {entity.short_description ? <p className="mt-2 text-sm leading-relaxed text-muted">{entity.short_description}</p> : null}
      <div className="flex flex-wrap mt-1 gap-x-4">
        <Link to={`/jobs?entity=${entity.slug}`} viewTransition className="group inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--entity-primary)] hover:underline">
          More roles at {entity.name}
          <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        {host ? (
          <a href={entity.website_url} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-[var(--entity-primary)]">
            {host} <ArrowTopRightOnSquareIcon className="w-4 h-4" aria-hidden="true" />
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
  const mine = applied ? eligibility.application : null
  const finished = ['closed', 'selected', 'not_selected'].includes(mine?.status)
  const blocked = eligibility && eligibility.eligible === false && !applied
  const applicationLink = mine?.public_id ? `/my-applications/${mine.public_id}` : '/my-applications'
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
      <CheckCircleIcon className="w-5 h-5" aria-hidden="true" />
      {compact ? 'View application' : 'View your application'}
    </Link>
  ) : blocked ? null : candidate ? (
    <Link to={`/jobs/${job.public_id}/apply`} className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-700 to-brand-500 px-5 font-semibold text-white shadow-lg shadow-brand-500/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
      Apply now
      <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  ) : (
    <Button className="w-full shadow-lg min-h-12 whitespace-nowrap shadow-brand-500/30 hover:shadow-glow" onClick={() => startGoogleSignIn(`/jobs/${job.public_id}/apply`)}>
      {compact ? 'Sign in to apply' : 'Sign in with Google to apply'}
    </Button>
  )

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0 text-xs text-muted">
          <p className="font-semibold truncate text-ink">{job.title}</p>
          {left ? <p className={`truncate ${urgent ? 'font-medium text-amber-700' : ''}`}>{left}</p> : null}
        </div>
        <div className="w-48 shrink-0">{blocked ? <p className="text-xs font-medium text-navy">{eligibility.message}</p> : action}</div>
        <div className="w-48 shrink-0">{blocked ? <p className="text-xs font-medium text-navy">{eligibility.message}</p> : action}</div>
      </div>
    )
  }

  return (
    // A thin gradient border in the company's colours around a white card.
    <div className="rounded-3xl bg-gradient-to-br from-[var(--entity-primary)] via-[color-mix(in_srgb,var(--entity-accent)_60%,white)] to-[var(--entity-accent)] p-px shadow-lift">
      <div className="rounded-[calc(1.5rem-1px)] bg-white p-5">
        <p className="text-lg font-semibold font-display text-navy">{applied ? 'You applied for this role' : 'Interested in this role?'}</p>
        {applied ? (
          <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-muted">
            {mine?.status ? <StatusBadge status={mine.status} /> : null}
            {mine?.applied_at ? <span>Applied {formatDate(mine.applied_at)}</span> : null}
          </div>
        ) : (
          <p className="mt-0.5 text-sm text-muted">It takes a few minutes to apply.</p>
        )}
        {applied && eligibility.until ? (
          // AR-03 / AR-05: after a rejection the same role is closed to them for six months; other roles are not.
          <p className="flex items-start gap-2 p-3 mt-3 text-sm border rounded-2xl border-amber-200 bg-amber-50 text-amber-900">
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
              <div className="h-2 mt-2 overflow-hidden rounded-full bg-slate-100" role="presentation">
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
            <div className="p-3 text-sm border rounded-2xl border-amber-200 bg-amber-50 text-amber-900" role="status">
              <p className="flex items-start gap-2">
                <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {eligibility.message}
              </p>
              {eligibility.code === 'role_blocked' ? (
                <Link to="/jobs" viewTransition className="inline-flex items-center gap-1 mt-1 ml-6 font-semibold underline min-h-11">
                  See other open roles <ArrowRightIcon className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          ) : (
            action
          )}
        </div>
        {!candidate ? <p className="mt-3 text-xs leading-relaxed text-center text-muted">Signing in keeps your applications and their status together in one place.</p> : null}
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-border/60">
          <span className="flex items-center justify-center w-8 h-8 bg-white rounded-lg shadow-sm shrink-0 text-brand-600">
            <SparklesIcon className="w-4 h-4" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted">
            Not quite the right fit?{' '}
            <a href="/career#quick-apply" onClick={openQuickApply} className="font-semibold text-brand-700 hover:underline">Share your profile</a>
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
