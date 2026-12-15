import { Link, useParams } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useQuery } from '@tanstack/react-query'
import { m } from 'framer-motion'
import {
  AcademicCapIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  ClockIcon,
  EyeIcon,
  MapPinIcon,
  PencilSquareIcon,
  SparklesIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { StatusBadge } from '@shared/ui/Badge'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { ErrorState } from '@shared/ui/ErrorState'
import { SafeHtml } from '@shared/ui/SafeHtml'
import { Skeleton } from '@shared/ui/Skeleton'
import { formatDate } from '@shared/lib/formatDate'
import { useAuth } from '../auth/AuthProvider'
import { fetchJob } from './api'

/** Read-only view of one role: what it is, who it's for, and how it's doing. Editing stays in the form. */
export function JobDetailPage() {
  const { publicId } = useParams()
  const { user } = useAuth()
  const job = useQuery({ queryKey: ['hr-job', publicId], queryFn: () => fetchJob(publicId) })
  const canManage = user?.permissions?.includes('jobs.manage')

  if (job.isLoading) return <Skeleton className="h-64" />
  if (job.isError) return <ErrorState onRetry={() => job.refetch()} />
  const data = job.data
  if (!data) return null

  const stats = [
    { label: 'Applications', value: data.applications_count ?? 0, icon: UserGroupIcon },
    { label: 'Views', value: data.views ?? '—', icon: EyeIcon },
    { label: 'Posted', value: formatDate(data.posted_at) || '—', icon: CalendarDaysIcon },
    { label: 'Closes', value: formatDate(data.last_date_to_apply) || '—', icon: ClockIcon },
  ]
  const sections = [
    { title: 'About the role', html: data.summary, icon: BriefcaseIcon },
    { title: 'Qualification', html: data.qualification, icon: AcademicCapIcon },
    { title: 'Experience', html: data.experience, icon: ClockIcon },
    { title: 'Why join us', html: data.why_join_us, icon: SparklesIcon },
  ].filter((section) => section.html)

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
        <Link to="/jobs" className="inline-flex min-h-11 items-center gap-1 rounded-full pr-2 font-medium text-brand-700 hover:text-brand-900">
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />Jobs
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink" aria-current="page">{data.title}</span>
      </nav>

      <m.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#050B1F] via-[#0A2A8C] to-[#0F52D6] p-6 text-white shadow-[0_28px_60px_-30px_rgba(10,42,140,0.9)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-400/30 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {data.entity ? <EntityBadge entity={data.entity} /> : null}
              <StatusBadge status={data.status} />
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{data.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-white/80">
              {data.location ? <span className="inline-flex items-center gap-1.5"><MapPinIcon className="h-5 w-5" aria-hidden="true" />{data.location}</span> : null}
              {data.department?.name ? <span className="inline-flex items-center gap-1.5"><BuildingOffice2Icon className="h-5 w-5" aria-hidden="true" />{data.department.name}{data.team?.name ? ` · ${data.team.name}` : ''}</span> : null}
              {data.level?.label ? <span className="inline-flex items-center gap-1.5"><BriefcaseIcon className="h-5 w-5" aria-hidden="true" />{data.level.label}</span> : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={`/applications?job=${data.public_id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-800 shadow-lg transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              View applications <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
            {canManage ? (
              <Link to={`/jobs/${data.public_id}/edit`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition duration-200 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />Edit
              </Link>
            ) : null}
          </div>
        </div>
      </m.section>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="glass flex items-center gap-4 rounded-2xl p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white" aria-hidden="true"><item.icon className="h-5 w-5" /></span>
            <div className="min-w-0">
              <dt className="text-xs text-muted">{item.label}</dt>
              <dd className="truncate font-display text-xl font-semibold text-ink">{item.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex flex-col gap-5">
          {sections.length === 0 ? <p className="glass rounded-2xl p-6 text-muted">No description has been added to this role yet.</p> : null}
          {sections.map((section) => (
            <section key={section.title} className="glass rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink"><section.icon className="h-5 w-5 text-brand-600" aria-hidden="true" />{section.title}</h2>
              <SafeHtml html={section.html} className="mt-3 space-y-2 text-[0.95rem] leading-relaxed text-text [&_a]:text-brand-700 [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc" />
            </section>
          ))}
        </div>

        <aside className="flex flex-col gap-5 xl:sticky xl:top-24" aria-label="Role details">
          <section className="glass rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-ink">Details</h2>
            <dl className="mt-3 divide-y divide-border/70">
              <Row label="Entity" value={data.entity?.name} />
              <Row label="Department" value={data.department?.name} />
              <Row label="Team" value={data.team?.name} />
              <Row label="Level" value={data.level?.label} />
              <Row label="Location" value={data.location} />
              <Row label="Last date to apply" value={formatDate(data.last_date_to_apply)} />
            </dl>
          </section>
          {(data.skills ?? []).length ? (
            <section className="glass rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-ink">Skills</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.skills.map((skill) => <li key={skill.slug ?? skill.name} className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 ring-1 ring-brand-100">{skill.name ?? skill.label}</li>)}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 truncate text-sm font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

Row.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node }
