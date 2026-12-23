import { useEffect } from 'react'
import PropTypes from 'prop-types'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  CheckBadgeIcon,
  CheckIcon,
  ClockIcon,
  InformationCircleIcon,
  MapPinIcon,
  MinusIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline'
import { client } from '@shared/api/createClient'
import { formatDate } from '@shared/lib/formatDate'
import { StatusBadge } from '@shared/ui/Badge'
import { ErrorState } from '@shared/ui/ErrorState'
import { Skeleton } from '@shared/ui/Skeleton'
import { startGoogleSignIn } from '../features/auth/api'
import { useCandidateAuth } from '../features/auth/AuthProvider'
import { CARD, GHOST_BTN, LABEL, PRIMARY_BTN, PageBand, PageBody, PageMessage } from '../features/framer/account/AccountUi'

const time = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '')
const isLink = (value) => /^https?:\/\//i.test(value ?? '')

/**
 * One of the candidate's applications: where it is on the path (Applied → In review → Shortlisted → Interviews →
 * Decision), a short note on what happens next, and the details of their interviews with the joining link.
 */
export function ApplicationDetailPage() {
  const { applicationId } = useParams()
  const { candidate, loading } = useCandidateAuth()
  const application = useQuery({
    queryKey: ['candidate-application', applicationId],
    queryFn: async () => (await client.get(`/api/v1/candidate/applications/${applicationId}`)).data.data,
    enabled: Boolean(candidate),
  })

  useEffect(() => {
    document.title = `${application.data?.role ?? 'Application'} · Infolks Group Careers`
  }, [application.data?.role])

  if (!loading && !candidate) {
    return (
      <PageMessage eyebrow="My Applications" title="Sign in to see" accent="this application">
        <p className="m-0 font-fxbody text-base text-[#334155]">Sign in with the Google account you applied with.</p>
        <button type="button" className={`${PRIMARY_BTN} mt-6`} onClick={() => startGoogleSignIn(`/my-applications/${applicationId}`)}>Sign in with Google</button>
      </PageMessage>
    )
  }

  const data = application.data
  const upcoming = (data?.interviews ?? []).filter((round) => round.upcoming)

  if (!data) {
    return (
      <>
        <PageBand eyebrow="My Applications" title="Your" accent="application" />
        <PageBody>
          {application.isError ? (
            <div className={`${CARD} p-8`}>
              <ErrorState
                title={application.error?.status === 404 ? 'This application was not found' : 'The application could not be loaded'}
                onRetry={application.error?.status === 404 ? undefined : () => application.refetch()}
              />
              <Link to="/profile#profile-apps" className={`${GHOST_BTN} mt-4`}>Back to My Applications</Link>
            </div>
          ) : <Skeleton className="h-64" />}
        </PageBody>
      </>
    )
  }

  const tone = data.result === 'selected' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : data.result === 'not_selected' ? 'border-[rgba(13,43,133,0.14)] bg-[#F4F7FD] text-[#334155]' : 'border-[#BFE4FF] bg-[#EAF6FF] text-[#0D2B85]'

  return (
    <>
      <PageBand eyebrow={`My Application · ${data.entity?.name ?? 'Infolks Group'}`} title={data.role}>
        <span className="inline-flex items-center gap-2"><CalendarDaysIcon className="h-5 w-5 text-[#7FD0FF]" aria-hidden="true" />Applied {formatDate(data.applied_at)}</span>
        {data.department ? <span className="inline-flex items-center gap-2"><BuildingOffice2Icon className="h-5 w-5 text-[#7FD0FF]" aria-hidden="true" />{data.department}</span> : null}
        {data.job?.location ? <span className="inline-flex items-center gap-2"><MapPinIcon className="h-5 w-5 text-[#7FD0FF]" aria-hidden="true" />{data.job.location}</span> : null}
      </PageBand>
      <PageBody className="flex flex-col gap-6">
        <div className={`${CARD} flex flex-col gap-5 p-[30px] max-[640px]:p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={LABEL}>Status</span>
              <StatusBadge status={data.status} />
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {data.job?.path && data.job.is_open ? (
                <Link to={data.job.path} viewTransition className="inline-flex items-center gap-1.5 font-fx text-sm font-semibold text-[#0D2B85] transition hover:text-[#0097FC]">
                  View the job description
                  <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
              <Link to="/profile#profile-apps" viewTransition className={GHOST_BTN}><ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />My Applications</Link>
            </div>
          </div>
          {data.message ? (
            <p className={`m-0 flex items-start gap-3 rounded-2xl border px-[18px] py-4 font-fxbody text-[15px] leading-[1.55] ${tone}`} role="status">
              {data.result === 'selected' ? <CheckBadgeIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" /> : <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />}
              {data.message}
            </p>
          ) : null}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <section className={`${CARD} p-[30px] max-[640px]:p-5`} aria-labelledby="app-progress">
            <h2 id="app-progress" className="m-0 font-fx text-[26px] font-bold tracking-[-0.03em] text-[#0D2B85]">Progress</h2>
            <Progress steps={data.steps} />
          </section>
          <section className={`${CARD} p-[30px] max-[640px]:p-5`} aria-labelledby="app-interviews">
            <h2 id="app-interviews" className="m-0 font-fx text-[26px] font-bold tracking-[-0.03em] text-[#0D2B85]">Your <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">interviews</span></h2>
            {data.interviews.length ? (
              <ul className="m-0 mt-5 flex list-none flex-col gap-3.5 p-0">
                {data.interviews.map((round) => (
                  <Interview key={round.round_number} round={round} />
                ))}
              </ul>
            ) : (
              <p className="m-0 mt-4 rounded-2xl bg-[#F4F7FD] px-[18px] py-4 font-fxbody text-[15px] leading-[1.6] text-[#334155]">
                {['closed', 'selected', 'not_selected'].includes(data.status)
                  ? 'There are no interviews for this application.'
                  : 'No interview is scheduled yet. When the hiring team schedules one, the date, time and joining details will appear here and you will get an email.'}
              </p>
            )}
            {upcoming.length ? <p className="m-0 mt-4 font-fxbody text-xs text-[#64748B]">Times are shown in your device's time zone.</p> : null}
          </section>
        </div>
      </PageBody>
    </>
  )
}

/** The application's steps as a vertical list: done, current, still to come, or skipped. */
function Progress({ steps }) {
  return (
    <ol className="m-0 mt-6 flex list-none flex-col p-0" aria-label="Application progress">
      {steps.map((step, index) => {
        const last = index === steps.length - 1
        const look = {
          done: { dot: 'bg-[#0D2B85] text-white', text: 'text-[#071A55]', note: step.date ? formatDate(step.date) : 'Done' },
          current: { dot: 'bg-white text-[#0D2B85] ring-4 ring-[#BFE4FF] border-2 border-[#0097FC]', text: 'font-semibold text-[#0D2B85]', note: step.date ? `${formatDate(step.date)} · where it is now` : 'Where it is now' },
          next: { dot: 'bg-white text-[#64748B] border-2 border-slate-200', text: 'text-[#64748B]', note: 'Still to come' },
          skipped: { dot: 'bg-slate-100 text-slate-400', text: 'text-slate-400', note: 'Not needed' },
        }[step.state] ?? {}
        return (
          <li key={step.key} className="relative flex gap-3 pb-5 last:pb-0" aria-current={step.state === 'current' ? 'step' : undefined}>
            {last ? null : <span className={`absolute left-[0.95rem] top-9 h-[calc(100%-2.25rem)] w-0.5 ${step.state === 'done' ? 'bg-[#7FD0FF]' : 'bg-slate-200'}`} aria-hidden="true" />}
            <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${look.dot}`} aria-hidden="true">
              {step.state === 'done' ? <CheckIcon className="h-4 w-4" /> : step.state === 'skipped' ? <MinusIcon className="h-4 w-4" /> : index + 1}
            </span>
            <div className="min-w-0 pt-1">
              <p className={`m-0 font-fx text-base ${look.text}`}>{step.label}</p>
              <p className="m-0 font-fxbody text-[13px] text-[#64748B]">
                <span className="sr-only">{step.state}: </span>
                {look.note}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

Progress.propTypes = { steps: PropTypes.array.isRequired }

/** One interview round: when, how long, how, and the joining link or address while it is still to come. */
function Interview({ round }) {
  return (
    <li className={`rounded-2xl border p-[18px] ${round.upcoming ? 'border-[#BFE4FF] bg-[#EAF6FF]' : 'border-[rgba(13,43,133,0.14)] bg-[#F4F7FD]'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="m-0 font-fx text-base font-semibold text-[#071A55]">
          Round {round.round_number} · {round.round_name}
        </p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${round.upcoming ? 'bg-[#0D2B85] text-white' : 'bg-white text-[#64748B]'}`}>{round.upcoming ? 'Upcoming' : 'Completed'}</span>
      </div>
      <ul className="m-0 mt-2.5 flex list-none flex-col gap-1.5 p-0 font-fxbody text-sm text-[#334155]">
        <li className="flex items-center gap-2"><CalendarDaysIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{formatDate(round.scheduled_at)} at {time(round.scheduled_at)}</li>
        {round.duration_minutes ? <li className="flex items-center gap-2"><ClockIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{round.duration_minutes} minutes</li> : null}
        {round.mode ? <li className="flex items-center gap-2"><VideoCameraIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{round.mode}</li> : null}
        {round.upcoming && round.location_or_link && !isLink(round.location_or_link) ? (
          <li className="flex items-start gap-2"><MapPinIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span className="break-words">{round.location_or_link}</span></li>
        ) : null}
      </ul>
      {round.upcoming && isLink(round.location_or_link) ? (
        <a href={round.location_or_link} target="_blank" rel="noreferrer noopener" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0D2B85] px-5 font-fx text-sm font-semibold text-white transition duration-300 hover:-translate-y-px hover:bg-[#0097FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] focus-visible:ring-offset-2">
          Join the interview
          <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : null}
    </li>
  )
}

Interview.propTypes = { round: PropTypes.object.isRequired }
