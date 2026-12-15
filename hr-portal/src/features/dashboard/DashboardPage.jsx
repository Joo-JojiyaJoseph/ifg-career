import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { m } from 'framer-motion'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CalendarDaysIcon,
  BellAlertIcon,
  BoltIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  CheckIcon,
  ClockIcon,
  DocumentTextIcon,
  EllipsisHorizontalIcon,
  ExclamationTriangleIcon,
  InboxArrowDownIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  StarIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Avatar } from '@shared/ui/Avatar'
import { TeamAtWork } from '@shared/ui/illustrations/TeamAtWork'
import { Badge } from '@shared/ui/Badge'
import { Stagger, StaggerItem } from '@shared/ui/Motion'
import { DonutChart } from '@shared/ui/DonutChart'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { ErrorState } from '@shared/ui/ErrorState'
import { PipelineStages } from '@shared/ui/PipelineStages'
import { SearchInput } from '@shared/ui/SearchInput'
import { Select } from '@shared/ui/Select'
import { EmptyState, Skeleton } from '@shared/ui/Skeleton'
import { StatCard } from '@shared/ui/StatCard'
import { formatDate, formatDateTime } from '@shared/lib/formatDate'
import { useAuth } from '../auth/AuthProvider'
import { fetchEntities } from '../applications/api'
import { fetchActionItems, fetchOverTime, fetchPipeline, fetchRecent, fetchSources, fetchStats, fetchUpcoming } from './api'

const AreaChart = lazy(() => import('@shared/ui/AreaChart'))
const ranges = [{ id: '1m', label: '1M' }, { id: '3m', label: '3M' }, { id: '6m', label: '6M' }, { id: '1y', label: '1Y' }]
const live = { staleTime: 60_000, placeholderData: keepPreviousData }

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const entity = params.get('entity') ?? ''
  const role = params.get('role') ?? ''
  const scope = useMemo(() => ({ entity, role }), [entity, role])

  // Entity and job role filters (section 6.2), kept in the address so a refresh or a shared link keeps them.
  const setFilter = useCallback(
    (key, value) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (value) next.set(key, value)
          else next.delete(key)
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )
  const changeRole = useCallback((value) => setFilter('role', value.trim()), [setFilter])
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const can = (permission) => user?.permissions?.includes(permission)

  const entities = useQuery({ queryKey: ['public-entities'], queryFn: fetchEntities, staleTime: 600_000 })
  const stats = useQuery({ queryKey: ['dash', 'stats', scope], queryFn: () => fetchStats(scope), ...live })
  const actions = useQuery({ queryKey: ['dash', 'actions', scope], queryFn: () => fetchActionItems(scope), ...live, refetchInterval: 120_000 })

  // Links from the dashboard open the matching list with the same entity and role: jobs search by title, the other
  // lists filter by "Job or role".
  const withEntity = (path) => {
    const extra = new URLSearchParams()
    if (entity) extra.set('entity', entity)
    if (role) extra.set(path.startsWith('/jobs') ? 'q' : 'job', role)
    const query = extra.toString()
    return query ? `${path}${path.includes('?') ? '&' : '?'}${query}` : path
  }

  return (
    <div className="flex flex-col gap-6">
      <HeroBanner
        firstName={firstName}
        actions={
          <>
            {can('jobs.manage') ? <HeroButton icon={PaperAirplaneIcon} onClick={() => navigate('/jobs/new')}>Post a Job</HeroButton> : null}
            {can('campaigns.send') ? <HeroButton variant="outline" icon={BellAlertIcon} onClick={() => navigate('/talent/new?type=job_alert')}>Send Job Alert</HeroButton> : null}
          </>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">Overview</h2>
          <p className="text-sm text-muted">Key hiring numbers at a glance.</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <div className="w-full sm:w-44">
            <label htmlFor="dash-entity" className="sr-only">Entity</label>
            <Select id="dash-entity" value={entity} onChange={(next) => setFilter('entity', next)} options={[{ value: '', label: 'All entities' }, ...(entities.data ?? []).map((item) => ({ value: item.slug, label: item.name }))]} />
          </div>
          <div className="w-full sm:w-52">
            <SearchInput id="dash-role" label="Job or role" placeholder="Job or role" value={role} onChange={changeRole} />
          </div>
        </div>
      </div>

      {stats.isError ? <ErrorState onRetry={() => stats.refetch()} /> : (
        <Stagger className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <StaggerItem><StatCard icon={UserGroupIcon} tone="blue" label="Total applicants" loading={stats.isLoading} to={withEntity('/applications')} value={stats.data?.total_applicants.value} delta={stats.data?.total_applicants.delta} period={stats.data?.total_applicants.period} spark={stats.data?.total_applicants.spark} /></StaggerItem>
          <StaggerItem><StatCard icon={StarIcon} tone="green" label="Shortlisted" loading={stats.isLoading} to={withEntity('/applications?status=shortlisted')} value={stats.data?.shortlisted.value} delta={stats.data?.shortlisted.delta} period={stats.data?.shortlisted.period} spark={stats.data?.shortlisted.spark} /></StaggerItem>
          <StaggerItem><StatCard icon={CalendarDaysIcon} tone="purple" label="Interviews this week" loading={stats.isLoading} to={withEntity('/interviews?view=rounds&when=week')} value={stats.data?.interviews_this_week.value} delta={stats.data?.interviews_this_week.delta} period={stats.data?.interviews_this_week.period} spark={stats.data?.interviews_this_week.spark} /></StaggerItem>
          <StaggerItem><StatCard icon={BriefcaseIcon} tone="orange" label="Open positions" loading={stats.isLoading} to={withEntity('/jobs?status=published')} value={stats.data?.active_openings.value} delta={stats.data?.active_openings.delta} deltaKind="count" period={stats.data?.active_openings.period} spark={stats.data?.active_openings.spark} /></StaggerItem>
        </Stagger>
      )}

      <HiringSteps stats={stats.data} scope={scope} withEntity={withEntity} />

      <ActionChips data={actions.data} loading={actions.isLoading} withEntity={withEntity} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <OverTimeCard scope={scope} />
        <UpcomingCard scope={scope} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <PipelineCard scope={scope} withEntity={withEntity} />
        <SourcesCard scope={scope} />
      </div>

      <QuickActions can={can} />

      <RecentCard scope={scope} />
    </div>
  )
}

const HERO_PHOTO = 'https://images.unsplash.com/photo-1758691737568-a1572060ce5a?auto=format&fit=crop&w=1200&q=80'

/** Welcome banner: deep blue gradient, a team illustration on a slanted panel and a "build a stronger team" link. */
function HeroBanner({ firstName, actions }) {
  const [photoFailed, setPhotoFailed] = useState(false)
  const careersUrl = import.meta.env.VITE_CAREERS_URL || '/'
  return (
    <m.section
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#050B1F] via-[#0A2A8C] to-[#0F52D6] text-white shadow-[0_30px_60px_-30px_rgba(10,42,140,0.9)]"
      aria-label="Welcome"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(100deg,black,transparent_60%)]" aria-hidden="true" />
      <m.div className="absolute -left-20 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl" animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.75, 0.4] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true" />
      <m.div className="absolute inset-y-0 -z-10 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent" initial={{ x: '-120%' }} animate={{ x: '420%' }} transition={{ duration: 3.2, delay: 0.8, repeat: Infinity, repeatDelay: 6, ease: 'easeInOut' }} aria-hidden="true" />

      <div className="relative grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:p-10">
          <m.p initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, duration: 0.5 }} className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium ring-1 ring-white/20 backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-300 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-sky-300" /></span>
            Welcome back, {firstName}!
          </m.p>
          <m.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.55 }} className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Career <span className="bg-gradient-to-r from-sky-200 to-white bg-clip-text text-transparent">Overview</span>
          </m.h1>
          <m.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.55 }} className="mt-3 max-w-md text-base text-white/80">
            Welcome to your HR portal. Here&apos;s what&apos;s happening today.
          </m.p>
          <m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38, duration: 0.55 }} className="mt-6 flex flex-wrap gap-3">
            {actions}
          </m.div>
        </div>

        <m.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="relative hidden min-h-[16rem] overflow-hidden bg-gradient-to-br from-[#EAF2FF] to-[#B9D3FF] [clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)] md:block">
          {photoFailed ? (
            <TeamAtWork className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            // Free Unsplash photo (Vitaly Gariev, Unsplash License). If it can't load, the drawn team shows instead.
            <img src={HERO_PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" onError={() => setPhotoFailed(true)} />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2A8C]/70 via-[#0A2A8C]/10 to-transparent" aria-hidden="true" />
          <m.a
            href={careersUrl}
            target="_blank"
            rel="noreferrer"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="group absolute bottom-5 right-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-[0_20px_40px_-16px_rgba(0,0,0,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="text-sm font-semibold leading-tight">Build a stronger team<br /><span className="font-normal text-muted">with us</span></span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white transition duration-200 group-hover:translate-x-0.5"><ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></span>
          </m.a>
        </m.div>
      </div>
    </m.section>
  )
}

HeroBanner.propTypes = { firstName: PropTypes.string, actions: PropTypes.node }

function HeroButton({ icon: Icon, variant = 'solid', children, ...rest }) {
  return (
    <m.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${variant === 'solid' ? 'bg-white text-brand-800 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.55)] hover:bg-brand-50' : 'bg-white/10 text-white ring-1 ring-white/40 backdrop-blur hover:bg-white/20'}`}
      {...rest}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {children}
    </m.button>
  )
}

HeroButton.propTypes = { icon: PropTypes.elementType.isRequired, variant: PropTypes.oneOf(['solid', 'outline']), children: PropTypes.node }

/** The four hiring steps with the one that needs attention now highlighted. */
function HiringSteps({ stats, scope, withEntity }) {
  const pipeline = useQuery({ queryKey: ['dash', 'pipeline', scope], queryFn: () => fetchPipeline(scope), ...live })
  const open = stats?.active_openings?.value ?? 0
  const review = (pipeline.data?.applied ?? 0) + (pipeline.data?.under_review ?? 0)
  const interviews = stats?.interviews_this_week?.value ?? 0
  const current = open === 0 ? 0 : review > 0 ? 1 : interviews > 0 ? 2 : 3
  const steps = [
    { label: 'Post Job', note: `${open} open`, to: withEntity('/jobs'), icon: BriefcaseIcon },
    { label: 'Review Applications', note: `${review} waiting`, to: withEntity('/applications?status=applied'), icon: DocumentTextIcon },
    { label: 'Conduct Interviews', note: `${interviews} this week`, to: withEntity('/interviews'), icon: CalendarDaysIcon },
    { label: 'Hire Candidate', note: `${pipeline.data?.selected ?? 0} selected`, to: withEntity('/applications?status=selected'), icon: CheckBadgeIcon },
  ]
  return (
    <m.nav
      aria-label="Hiring steps"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
      className="glass flex flex-col gap-4 rounded-2xl p-4 2xl:flex-row 2xl:items-center 2xl:p-5"
    >
      <ol className="grid flex-1 grid-cols-1 gap-3 min-[560px]:grid-cols-2 xl:grid-cols-4 2xl:flex 2xl:items-center 2xl:gap-0">
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          return (
            <li key={step.label} className="relative flex min-w-0 flex-1 items-center 2xl:pr-3">
              <Link to={step.to} aria-current={active ? 'step' : undefined} className="group flex min-w-0 items-center gap-3 rounded-xl p-1.5 transition duration-200 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                <span className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition duration-300 group-hover:scale-110 ${done ? 'bg-brand-700 text-white' : active ? 'bg-ink text-white shadow-[0_0_0_5px_rgba(10,18,38,0.12)]' : 'bg-slate-100 text-slate-500'}`}>
                  {done ? <CheckIcon className="h-5 w-5" aria-hidden="true" /> : index + 1}
                  {active ? <span className="absolute inset-0 animate-ping rounded-full bg-ink/20" aria-hidden="true" /> : null}
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm leading-tight ${active ? 'font-semibold text-ink' : 'font-medium text-navy'}`}>{step.label}</span>
                  <span className="block truncate text-xs text-muted">{step.note}</span>
                </span>
              </Link>
              {index < steps.length - 1 ? (
                <span className="relative mx-2 hidden h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200 2xl:block" aria-hidden="true">
                  <m.span className="absolute inset-0 origin-left rounded-full bg-brand-600" initial={{ scaleX: 0 }} whileInView={{ scaleX: index < current ? 1 : 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 + index * 0.2 }} />
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
      <Link to="/applications" className="inline-flex min-h-11 shrink-0 items-center justify-center self-start gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
        View all applications <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
      </Link>
    </m.nav>
  )
}

HiringSteps.propTypes = { stats: PropTypes.object, scope: PropTypes.object, withEntity: PropTypes.func.isRequired }

const quickTones = {
  blue: 'bg-white ring-slate-200 hover:ring-brand-300',
  purple: 'bg-white ring-slate-200 hover:ring-brand-300',
  green: 'bg-white ring-slate-200 hover:ring-brand-300',
  orange: 'bg-white ring-slate-200 hover:ring-brand-300',
}

function QuickActions({ can }) {
  const actions = [
    { label: 'Post a Job', text: 'Create a new job posting', icon: BriefcaseIcon, to: '/jobs/new', tone: 'blue', show: can('jobs.manage') },
    { label: 'View Candidates', text: 'Explore the candidate pool', icon: UserGroupIcon, to: '/candidates', tone: 'purple', show: true },
    { label: 'Schedule Interview', text: 'Book interview slots', icon: CalendarDaysIcon, to: '/interviews?stage=to_schedule', tone: 'green', show: true },
    { label: 'View Reports', text: 'Check hiring reports', icon: ChartBarIcon, to: '/reports', tone: 'orange', show: true },
  ].filter((action) => action.show)

  return (
    <Panel title="Quick Actions" icon={BoltIcon}>
      <Stagger className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 2xl:grid-cols-4">
        {actions.map((action) => (
          <StaggerItem key={action.label}>
            <Link to={action.to} className={`group flex h-full items-center gap-4 rounded-2xl p-4 ring-1 transition duration-300 hover:-translate-y-1 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${quickTones[action.tone]}`}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white shadow-md shadow-brand-500/30 transition duration-300 group-hover:scale-110 group-hover:rotate-3"><action.icon className="h-6 w-6" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{action.label}</span>
                <span className="block text-sm text-muted">{action.text}</span>
              </span>
              <ArrowRightIcon className="h-5 w-5 shrink-0 text-slate-400 transition duration-200 group-hover:translate-x-1 group-hover:text-current" aria-hidden="true" />
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </Panel>
  )
}

QuickActions.propTypes = { can: PropTypes.func.isRequired }

function Panel({ title, subtitle, icon: Icon, action, children, className = '' }) {
  return (
    <m.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`glass rounded-2xl p-5 sm:p-6 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-3">
          {Icon ? <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100"><Icon className="h-5 w-5" aria-hidden="true" /></span> : null}
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight tracking-tight text-ink">{title}</h2>
            {subtitle ? <p className="text-sm text-muted">{subtitle}</p> : null}
          </div>
        </div>
        {action}
      </div>
      {children}
    </m.section>
  )
}

Panel.propTypes = { title: PropTypes.string.isRequired, subtitle: PropTypes.string, icon: PropTypes.elementType, action: PropTypes.node, children: PropTypes.node, className: PropTypes.string }

function ViewAll({ to, label = 'View all' }) {
  return (
    <Link to={to} className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-medium text-brand-700 hover:bg-brand-50">
      {label} <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
}

function ActionChips({ data, loading, withEntity }) {
  if (loading) return <Skeleton className="h-11" />
  if (!data) return null
  const chips = [
    { key: 'new_since_login', label: 'new since your last sign-in', icon: InboxArrowDownIcon, to: withEntity('/applications?status=applied') },
    { key: 'new_today', label: 'applied today', icon: DocumentTextIcon, to: withEntity(`/applications?applied_from=${new Date().toISOString().slice(0, 10)}`) },
    { key: 'quick_apply_waiting', label: 'Quick apply to review', icon: MagnifyingGlassIcon, to: '/applications?type=general&status=applied' },
    { key: 'interviews_today', label: 'interviews today', icon: ClockIcon, to: withEntity('/interviews?view=rounds&when=today') },
    { key: 'closing_soon', label: 'jobs closing in 7 days', icon: CalendarDaysIcon, to: withEntity('/jobs?status=published&closing_within=7') },
    { key: 'sync_failed', label: 'calendar syncs to retry', icon: ExclamationTriangleIcon, to: '/interviews?view=rounds&sync=failed', warn: true },
  ]

  return (
    <section aria-label="Needs action">
      {chips.some((chip) => data[chip.key]) ? (
        <>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />Needs your attention</h2>
          <Stagger as="ul" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {chips.map((chip) => {
              const value = data[chip.key] ?? 0
              if (!value) return null
              return (
                <StaggerItem as="li" key={chip.key}>
                  <Link to={chip.to} className={`group flex min-h-16 items-center gap-3 rounded-2xl border p-3.5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${chip.warn ? 'border-red-200 bg-red-50 text-red-800' : 'border-slate-200 bg-white text-navy hover:border-brand-200'}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${chip.warn ? 'bg-red-100' : 'bg-brand-50 text-brand-600'}`}><chip.icon className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 text-sm"><span className="mr-1 font-display text-lg font-semibold tabular-nums">{value}</span>{chip.label}</span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-400 transition duration-200 group-hover:translate-x-0.5 group-hover:text-brand-600" aria-hidden="true" />
                  </Link>
                </StaggerItem>
              )
            })}
          </Stagger>
        </>
      ) : null}
    </section>
  )
}

function PipelineCard({ scope, withEntity }) {
  const pipeline = useQuery({ queryKey: ['dash', 'pipeline', scope], queryFn: () => fetchPipeline(scope), ...live })
  const data = pipeline.data

  return (
    <Panel title="Hiring Pipeline" action={<ViewAll to="/reports" label="View details" />}>
      {pipeline.isLoading ? <Skeleton className="h-32" /> : null}
      {pipeline.isError ? <ErrorState onRetry={() => pipeline.refetch()} /> : null}
      {data ? (
        <>
          <PipelineStages
            total={Math.max(data.applied ?? 0, data.under_review ?? 0, data.shortlisted ?? 0, data.interview ?? 0, data.selected ?? 0)}
            stages={[
              { id: 'applied', label: 'Applied', value: data.applied, icon: DocumentTextIcon, to: withEntity('/applications?status=applied') },
              { id: 'review', label: 'Under review', value: data.under_review, icon: MagnifyingGlassIcon, to: withEntity('/applications?status=under_review') },
              { id: 'shortlisted', label: 'Shortlisted', value: data.shortlisted, icon: StarIcon, to: '/interviews?stage=to_schedule' },
              { id: 'interview', label: 'Interview', value: data.interview, icon: CalendarDaysIcon, to: '/interviews?stage=scheduled' },
              { id: 'selected', label: 'Selected', value: data.selected, icon: CheckBadgeIcon, to: '/interviews?stage=selected' },
            ]}
          />
          <p className="mt-3 text-sm text-muted">
            <Link to={withEntity('/applications?status=rejected')} className="inline-flex min-h-11 items-center hover:underline">{data.rejected} rejected</Link> · <Link to="/interviews?stage=not_selected" className="inline-flex min-h-11 items-center hover:underline">{data.not_selected} not selected</Link>
          </p>
        </>
      ) : null}
    </Panel>
  )
}

function OverTimeCard({ scope }) {
  const [range, setRange] = useState('1m')
  const [split, setSplit] = useState(false)
  const chart = useQuery({ queryKey: ['dash', 'over-time', scope, range], queryFn: () => fetchOverTime({ ...scope, range }), ...live })
  const series = split && chart.data
    ? chart.data.entities.map((entity) => ({ key: entity.slug, label: entity.name, color: entity.color ?? '#1E88E5' }))
    : [{ key: 'total', label: 'Applications', color: '#1E88E5' }]

  return (
    <Panel
      title="Applications Over Time"
      action={
        <div className="flex items-center gap-0.5 rounded-full border border-white/70 bg-white/70 p-1" role="group" aria-label="Range">
          {ranges.map((item) => (
            <button key={item.id} type="button" aria-pressed={range === item.id} onClick={() => setRange(item.id)} className={`min-h-10 min-w-11 rounded-full px-2.5 text-xs font-semibold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${range === item.id ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-500/30' : 'text-navy hover:bg-white'}`}>
              {item.label}
            </button>
          ))}
        </div>
      }
    >
      {chart.isError ? <ErrorState onRetry={() => chart.refetch()} /> : null}
      {chart.isLoading ? <Skeleton className="h-64" /> : null}
      {chart.data ? (
        <>
          <Suspense fallback={<Skeleton className="h-64" />}>
            <AreaChart data={chart.data.buckets} series={series} />
          </Suspense>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-muted"><span className="font-semibold text-navy">{chart.data.total.toLocaleString('en-IN')}</span> applications in this period</span>
            <button type="button" className="min-h-11 rounded-full px-3 font-medium text-brand-700 hover:bg-brand-50" onClick={() => setSplit((value) => !value)} aria-pressed={split}>
              {split ? 'Show total' : 'Split by entity'}
            </button>
          </div>
        </>
      ) : null}
    </Panel>
  )
}

function UpcomingCard({ scope }) {
  const upcoming = useQuery({ queryKey: ['dash', 'upcoming', scope], queryFn: () => fetchUpcoming(scope), ...live })

  return (
    <Panel title="Upcoming Interviews" action={<ViewAll to="/interviews?view=rounds&when=upcoming" />}>
      {upcoming.isLoading ? <Skeleton className="h-48" /> : null}
      {upcoming.isError ? <ErrorState onRetry={() => upcoming.refetch()} /> : null}
      {upcoming.data && !upcoming.data.length ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <svg viewBox="0 0 120 100" className="h-24 w-28" fill="none" aria-hidden="true">
            <rect x="18" y="20" width="76" height="64" rx="10" fill="#EAF2FF" stroke="#1E88E5" strokeWidth="3" />
            <path d="M18 38h76" stroke="#1E88E5" strokeWidth="3" />
            <path d="M36 12v14M76 12v14" stroke="#0A2A8C" strokeWidth="4" strokeLinecap="round" />
            {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={28 + c * 15} y={46 + r * 11} width="8" height="6" rx="1.5" fill={r === 1 && c === 2 ? '#0A2A8C' : '#9DB9E8'} />))}
            <circle cx="92" cy="76" r="18" fill="#fff" stroke="#0A2A8C" strokeWidth="3" />
            <path d="M92 66v10l7 4" stroke="#0A2A8C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="font-semibold text-ink">No interviews coming up</p>
          <p className="max-w-[16rem] text-sm text-muted">Schedule interviews with shortlisted candidates.</p>
          <Link to="/interviews?stage=to_schedule" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">Schedule interview <ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      ) : null}
      <ul className="flex flex-col gap-3">
        {(upcoming.data ?? []).map((round) => (
          <li key={round.public_id}>
            <Link to={`/interviews?view=rounds&round=${round.public_id}`} className="flex items-center gap-3 rounded-xl p-1.5 transition duration-200 hover:bg-brand-50">
              <Avatar name={round.application?.candidate?.name} src={round.application?.candidate?.avatar_url} initials={round.application?.candidate?.initials} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-navy">{round.application?.candidate?.name}</span>
                <span className="block truncate text-xs text-muted">{round.application?.role}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-xs text-text">{formatDateTime(round.scheduled_at)}</span>
                <Badge color={round.status.color}>{round.round_name}</Badge>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function SourcesCard({ scope }) {
  const sources = useQuery({ queryKey: ['dash', 'sources', scope], queryFn: () => fetchSources({ ...scope, range: '3m' }), ...live })

  return (
    <Panel title="Top Hiring Sources" action={<ViewAll to="/reports?report=by-source" label="View details" />}>
      {sources.isLoading ? <Skeleton className="h-40" /> : null}
      {sources.isError ? <ErrorState onRetry={() => sources.refetch()} /> : null}
      {sources.data ? <DonutChart stacked centreLabel="No applications yet" items={sources.data.map((item, index) => ({ label: item.label, value: item.total, percent: item.percent, color: sourceBlues[index % sourceBlues.length] }))} /> : null}
      <p className="mt-3 text-xs text-muted">Last 3 months</p>
    </Panel>
  )
}

function RecentCard({ scope }) {
  const recent = useQuery({ queryKey: ['dash', 'recent', scope], queryFn: () => fetchRecent(scope), ...live })
  const rows = recent.data ?? []

  return (
    <Panel title="Recent Candidates" action={<ViewAll to="/candidates" label="View all candidates" />}>
      {recent.isLoading ? <Skeleton className="h-48" /> : null}
      {recent.isError ? <ErrorState onRetry={() => recent.refetch()} /> : null}
      {recent.data && !rows.length ? <EmptyState title="No applications yet" description="They appear here as soon as candidates apply." /> : null}
      {rows.length ? (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-medium">Name</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Applied role</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Experience</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Applied</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Status</th>
                  <th scope="col" className="py-2 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.public_id} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 pr-3">
                      <Link to={`/candidates/${row.candidate.public_id}`} className="flex min-h-11 items-center gap-2 font-medium text-navy hover:text-brand-700">
                        <Avatar size="sm" name={row.candidate.name} src={row.candidate.avatar_url} initials={row.candidate.initials} />
                        {row.candidate.name}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3"><span className="block">{row.role}</span>{row.entity ? <EntityBadge entity={row.entity} /> : null}</td>
                    <td className="py-2.5 pr-3 text-text">{row.experience !== null && row.experience !== undefined ? `${row.experience}+ years` : '—'}</td>
                    <td className="py-2.5 pr-3 text-text">{formatDate(row.applied_at)}</td>
                    <td className="py-2.5 pr-3"><StatusPill row={row} /></td>
                    <td className="py-2.5"><RowMenu row={row} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((row) => (
              <li key={row.public_id} className="flex items-center gap-3">
                <Avatar name={row.candidate.name} src={row.candidate.avatar_url} initials={row.candidate.initials} />
                <Link to={`/candidates/${row.candidate.public_id}`} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center">
                  <span className="block truncate font-medium text-navy">{row.candidate.name}</span>
                  <span className="block truncate text-xs text-muted">{row.role} · {formatDate(row.applied_at)}</span>
                </Link>
                <StatusPill row={row} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Panel>
  )
}

function StatusPill({ row }) {
  if (row.result) return <Badge color={row.result.color}>{row.result.label}</Badge>
  if (row.status.value === 'shortlisted' && row.has_interview) return <Badge color="violet">Interview</Badge>
  return <Badge color={row.status.color}>{row.status.label}</Badge>
}

function RowMenu({ row }) {
  return (
    <Menu as="div" className="relative">
      <MenuButton className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted hover:bg-brand-50" aria-label={`Actions for ${row.candidate.name}`}>
        <EllipsisHorizontalIcon className="h-5 w-5" />
      </MenuButton>
      <MenuItems anchor="bottom end" className="z-[60] w-52 rounded-2xl border border-border bg-white p-1.5 shadow-lift ring-1 ring-black/5 [--anchor-gap:6px] focus:outline-none">
        <MenuItem><Link to={`/candidates/${row.candidate.public_id}`} className="block min-h-11 rounded-lg px-3 py-2.5 text-sm data-[focus]:bg-brand-50">View profile</Link></MenuItem>
        <MenuItem><Link to={`/applications?candidate=${row.candidate.public_id}`} className="block min-h-11 rounded-lg px-3 py-2.5 text-sm data-[focus]:bg-brand-50">Change status</Link></MenuItem>
        <MenuItem><Link to={`/candidates/${row.candidate.public_id}?tab=notes`} className="block min-h-11 rounded-lg px-3 py-2.5 text-sm data-[focus]:bg-brand-50">Add note</Link></MenuItem>
      </MenuItems>
    </Menu>
  )
}

const sourceBlues = ['#0A1226', '#1E88E5', '#7CC0FF', '#1565C0', '#BBDEFB']


