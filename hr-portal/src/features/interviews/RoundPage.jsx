import { useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { m } from 'framer-motion'
import { ArrowPathIcon, CalendarDaysIcon, ChatBubbleLeftRightIcon, ClockIcon, LinkIcon, PencilSquareIcon, UserIcon, VideoCameraIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { Avatar } from '@shared/ui/Avatar'
import { Badge } from '@shared/ui/Badge'
import { Button } from '@shared/ui/Button'
import { Card } from '@shared/ui/Card'
import { ConfirmDialog } from '@shared/ui/ConfirmDialog'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { ErrorState } from '@shared/ui/ErrorState'
import { FormField } from '@shared/ui/FormField'
import { Textarea } from '@shared/ui/Input'
import { Skeleton } from '@shared/ui/Skeleton'
import { useToast } from '@shared/ui/Toast'
import { formatDateTime } from '@shared/lib/formatDate'
import { useAuth } from '../auth/AuthProvider'
import { ScheduleRoundPanel } from './ScheduleRoundPanel'
import { cancelRound, fetchRound, retrySync, updateRoundStatus } from './api'

function CardHeader({ icon: Icon, title }) {
  return (
    <header className="flex items-center gap-2 bg-gradient-to-r from-[#071238] via-[#0A2A8C] to-[#1244B8] px-5 py-3.5 text-white">
      <Icon className="h-5 w-5 text-sky-200" aria-hidden="true" />
      <h2 className="font-display text-base font-semibold">{title}</h2>
    </header>
  )
}

CardHeader.propTypes = { icon: PropTypes.elementType.isRequired, title: PropTypes.string.isRequired }

function Item({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      <div className="min-w-0">
        <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-ink">{children}</dd>
      </div>
    </div>
  )
}

Item.propTypes = { icon: PropTypes.elementType.isRequired, label: PropTypes.string.isRequired, children: PropTypes.node }

/** One interview round on its own page: who, when, where, calendar sync, feedback and the status actions. */
export function RoundPage() {
  const { roundId } = useParams()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const canManage = Boolean(user?.permissions?.includes('interviews.manage'))
  const query = useQuery({ queryKey: ['hr-round', roundId], queryFn: () => fetchRound(roundId) })
  const round = query.data
  const [feedback, setFeedback] = useState('')
  const [source, setSource] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [reschedule, setReschedule] = useState(null)

  if (round && round.public_id !== source) {
    setSource(round.public_id)
    setFeedback(round.feedback ?? '')
  }

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['hr-round'] })
    queryClient.invalidateQueries({ queryKey: ['hr-interviews'] })
    queryClient.invalidateQueries({ queryKey: ['hr-applications'] })
  }
  const status = useMutation({
    mutationFn: (next) => updateRoundStatus(roundId, next, feedback || null),
    onSuccess: (updated) => {
      toast.push({ tone: 'success', message: `Round marked ${updated.status.label}` })
      refresh()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })
  const retry = useMutation({
    mutationFn: () => retrySync(roundId),
    onSuccess: () => {
      toast.push({ tone: 'success', message: 'Retrying the Google Calendar sync' })
      refresh()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })
  const cancel = useMutation({
    mutationFn: () => cancelRound(roundId),
    onSuccess: () => {
      toast.push({ tone: 'success', message: 'Interview cancelled' })
      setConfirmCancel(false)
      refresh()
      window.history.back()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })

  if (query.isLoading) return <Skeleton className="h-96" />
  if (query.isError || !round) return <ErrorState description="This interview could not be loaded." onRetry={() => query.refetch()} />

  const candidate = round.application?.candidate
  const decided = Boolean(round.application?.result)
  const online = /^https?:\/\//.test(round.location_or_link ?? '')

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
        <Link to="/interviews" className="font-medium text-brand-700 hover:underline">Interviews</Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink" aria-current="page">Round {round.round_number}: {round.round_name}</span>
      </nav>

      <m.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[1.75rem] border border-[#0A2A8C] bg-gradient-to-br from-[#071238] via-[#0A2A8C] to-[#1E5FD6] p-6 text-white shadow-[0_20px_50px_-20px_rgba(10,42,140,0.7)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <span className="shrink-0 rounded-full bg-white/90 p-1 ring-4 ring-white/25"><Avatar name={candidate?.name} src={candidate?.avatar_url} initials={candidate?.initials} size="lg" /></span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Round {round.round_number}: {round.round_name}</h1>
                <span className="rounded-full bg-white p-0.5"><Badge color={round.status.color}>{round.status.label}</Badge></span>
              </div>
              <p className="mt-2 text-sm text-white/80">
                <Link to={`/candidates/${candidate?.public_id}`} className="font-semibold text-white underline-offset-2 hover:underline">{candidate?.name}</Link>
                {' · '}{round.application?.role}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white p-0.5"><EntityBadge entity={round.application?.entity} /></span>
                {round.mode ? <span className="rounded-full bg-white p-0.5"><Badge color={round.mode.color}>{round.mode.label}</Badge></span> : null}
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-wider text-white/70">Scheduled for</p>
            <p className="mt-1 font-display text-lg font-semibold">{formatDateTime(round.scheduled_at)}</p>
            <p className="text-sm text-white/70">{round.duration_minutes} minutes</p>
          </div>
        </div>
      </m.section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="overflow-hidden !p-0">
            <CardHeader icon={CalendarDaysIcon} title="Interview details" />
            <dl className="grid divide-y divide-border/70 px-6 py-2 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
              <Item icon={CalendarDaysIcon} label="When">{formatDateTime(round.scheduled_at)}</Item>
              <Item icon={ClockIcon} label="Duration">{round.duration_minutes} minutes</Item>
              <Item icon={UserIcon} label="Interviewer">{round.interviewer_name}{round.interviewer_email ? ` (${round.interviewer_email})` : ''}</Item>
              <Item icon={online ? VideoCameraIcon : LinkIcon} label="Where">
                {round.location_or_link ? (online ? <a className="break-all text-brand-700 underline" href={round.location_or_link} target="_blank" rel="noreferrer noopener">{round.location_or_link}</a> : round.location_or_link) : '—'}
              </Item>
              {round.created_by ? <Item icon={ClockIcon} label="Scheduled by">{round.created_by}</Item> : null}
            </dl>
          </Card>

          <Card className="overflow-hidden !p-0">
            <CardHeader icon={ChatBubbleLeftRightIcon} title="Feedback and result" />
            <div className="p-6">
              {canManage && !decided && round.allowed_statuses?.length > 0 ? (
                <div className="flex flex-col gap-4">
                  <FormField id="round-feedback" label="Feedback" hint="Visible to HR only.">
                    <Textarea id="round-feedback" rows={5} value={feedback} onChange={(event) => setFeedback(event.target.value)} />
                  </FormField>
                  <div className="flex flex-wrap gap-2">
                    {round.allowed_statuses.map((option) => (
                      <Button
                        key={option.value}
                        variant={option.value === 'not_selected' ? 'danger' : option.value === 'passed' ? 'primary' : 'secondary'}
                        loading={status.isPending && status.variables === option.value}
                        onClick={() => status.mutate(option.value)}
                      >
                        Mark {option.label.toLowerCase()}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : round.feedback ? (
                <p className="whitespace-pre-line text-sm text-text">{round.feedback}</p>
              ) : (
                <p className="text-sm text-muted">No feedback has been added.</p>
              )}
            </div>
          </Card>
        </div>

        <aside className="flex flex-col gap-6 xl:sticky xl:top-24" aria-label="Interview side details">
          <Card className="overflow-hidden !p-0">
            <CardHeader icon={UserIcon} title="Candidate" />
            <div className="flex items-center gap-3 p-5">
              <Avatar name={candidate?.name} src={candidate?.avatar_url} initials={candidate?.initials} />
              <div className="min-w-0">
                <Link to={`/candidates/${candidate?.public_id}`} className="block truncate font-semibold text-brand-700 hover:underline">{candidate?.name}</Link>
                <p className="truncate text-sm text-muted">{round.application?.role}</p>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden !p-0">
            <CardHeader icon={CalendarDaysIcon} title="Google Calendar" />
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted">Sync status</span>
                <Badge color={round.calendar?.status?.color}>{round.calendar?.status?.label}</Badge>
              </div>
              {round.calendar?.error ? <p className="mt-3 text-sm text-muted">{round.calendar.error}</p> : null}
              {canManage && round.calendar?.status?.value === 'failed' ? (
                <Button className="mt-4" size="sm" variant="secondary" icon={ArrowPathIcon} loading={retry.isPending} onClick={() => retry.mutate()}>Retry sync</Button>
              ) : null}
            </div>
          </Card>

          {canManage && round.status.value === 'scheduled' && !decided ? (
            <Card className="flex flex-col gap-2">
              <Button variant="secondary" icon={PencilSquareIcon} onClick={() => setReschedule(round)}>Reschedule</Button>
              <Button variant="ghost" icon={XCircleIcon} onClick={() => setConfirmCancel(true)}>Cancel interview</Button>
            </Card>
          ) : null}
        </aside>
      </div>

      <ScheduleRoundPanel open={Boolean(reschedule)} onClose={() => { setReschedule(null); refresh() }} application={null} round={reschedule} />
      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => cancel.mutate()}
        loading={cancel.isPending}
        title="Cancel this interview?"
        message="The round is removed and its Google Calendar event is deleted. The candidate is not emailed."
        confirmLabel="Cancel interview"
      />
    </div>
  )
}
