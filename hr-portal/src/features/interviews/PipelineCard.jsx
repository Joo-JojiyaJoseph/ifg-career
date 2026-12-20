import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarDaysIcon, CheckBadgeIcon, CheckIcon, ClockIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Avatar } from '@shared/ui/Avatar'
import { Badge } from '@shared/ui/Badge'
import { Button } from '@shared/ui/Button'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { useToast } from '@shared/ui/Toast'
import { formatDate, formatDateTime } from '@shared/lib/formatDate'
import { updateRoundStatus } from './api'

const dotTone = {
  passed: 'bg-emerald-500 text-white',
  scheduled: 'bg-brand-600 text-white ring-4 ring-brand-100',
  completed: 'bg-amber-400 text-white',
}

/** A dot per round, joined by a line, so progress reads at a glance. */
function Stepper({ rounds }) {
  if (rounds.length === 0) return null
  return (
    <ol className="flex items-center" aria-label="Interview progress">
      {rounds.map((round, index) => (
        <li key={round.public_id} className="flex items-center">
          <span
            title={`${round.round_name}: ${round.status.label}`}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${dotTone[round.status.value] ?? 'bg-slate-200 text-slate-600'}`}
          >
            {round.status.value === 'passed' ? <CheckIcon className="h-4 w-4" aria-hidden="true" /> : round.round_number}
          </span>
          {index < rounds.length - 1 ? <span className={`h-0.5 w-6 ${round.status.value === 'passed' ? 'bg-emerald-400' : 'bg-slate-200'}`} aria-hidden="true" /> : null}
        </li>
      ))}
    </ol>
  )
}

Stepper.propTypes = { rounds: PropTypes.array.isRequired }

/** One round in the card: name (opens the round page), status, and quick buttons to update it. */
function RoundRow({ round, canManage }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (next) => updateRoundStatus(round.public_id, next),
    onSuccess: (updated) => {
      toast.push({ tone: 'success', message: `Round marked ${updated.status.label}` })
      queryClient.invalidateQueries({ queryKey: ['hr-interviews'] })
      queryClient.invalidateQueries({ queryKey: ['hr-applications'] })
      queryClient.invalidateQueries({ queryKey: ['hr-round'] })
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })
  const options = canManage ? round.allowed_statuses ?? [] : []

  return (
    <li className="text-sm">
      <div className="flex items-center gap-2">
        <Link to={`/interviews/${round.public_id}`} className="min-w-0 flex-1 truncate text-ink hover:text-brand-700 hover:underline">{round.round_number}. {round.round_name}</Link>
        <Badge color={round.status.color}>{round.status.label}</Badge>
      </div>
      {options.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(option.value)}
              className={`inline-flex min-h-8 items-center rounded-full px-3 text-xs font-semibold transition hover:-translate-y-0.5 disabled:opacity-60 ${option.value === 'passed' ? 'bg-brand-700 text-white' : option.value === 'not_selected' ? 'bg-red-50 text-red-700 ring-1 ring-red-200' : 'bg-white text-brand-700 ring-1 ring-brand-200'}`}
            >
              {mutation.isPending && mutation.variables === option.value ? 'Saving…' : `Mark ${option.label.toLowerCase()}`}
            </button>
          ))}
        </div>
      ) : null}
    </li>
  )
}

RoundRow.propTypes = { round: PropTypes.object.isRequired, canManage: PropTypes.bool }

export function PipelineCard({ application, canManage, picked, onPick, onSchedule, onDecide }) {
  const { candidate, rounds } = application
  const next = rounds.find((round) => round.status.value === 'scheduled' && round.scheduled_at)
  const selectable = canManage && application.can_schedule
  const actions = canManage && (application.can_schedule || application.can_select || application.can_reject)

  return (
    <article className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift ${picked ? 'border-brand-500 ring-2 ring-brand-500' : 'border-slate-200'}`}>
      <header className="relative overflow-hidden bg-gradient-to-br from-[#071238] via-[#0A2A8C] to-[#1E5FD6] px-5 py-4 text-white">
        <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex items-center gap-3">
          {selectable ? (
            <input
              type="checkbox"
              aria-label={`Select ${candidate?.name}`}
              className="h-5 w-5 shrink-0 rounded border-white/60 bg-white/90 text-brand-600 focus:ring-white"
              checked={picked}
              onChange={(event) => onPick(event.target.checked)}
            />
          ) : null}
          <span className="shrink-0 rounded-full bg-white/90 p-0.5 ring-2 ring-white/40">
            <Avatar name={candidate?.name} src={candidate?.avatar_url} initials={candidate?.initials} size="md" />
          </span>
          <div className="min-w-0 flex-1">
            <Link to={`/candidates/${candidate?.public_id}`} className="block truncate font-display text-base font-semibold transition hover:text-sky-200">{candidate?.name}</Link>
            <p className="truncate text-sm text-white/75">{application.role}</p>
          </div>
          {application.result ? <span className="shrink-0 rounded-full bg-white p-0.5"><Badge color={application.result.color}>{application.result.label}</Badge></span> : null}
        </div>
      </header>
      <div className="px-5 pt-4"><EntityBadge entity={application.entity} /></div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 px-5 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />Shortlisted {formatDate(application.shortlisted_at)}</span>
        {application.is_flagged ? <Badge color="amber">Blacklisted</Badge> : null}
      </div>

      <div className="mx-5 mt-4 rounded-2xl bg-gradient-to-b from-brand-50/70 to-white p-3 ring-1 ring-brand-100">
        {rounds.length === 0 ? (
          <p className="text-sm text-muted">No rounds scheduled yet</p>
        ) : (
          <>
            <Stepper rounds={rounds} />
            {next ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-brand-800">
                <CalendarDaysIcon className="h-4 w-4" aria-hidden="true" />Next: {next.round_name} · {formatDateTime(next.scheduled_at)}
              </p>
            ) : null}
            <ul className="mt-3 flex flex-col gap-3">
              {rounds.map((round) => <RoundRow key={round.public_id} round={round} canManage={canManage} />)}
            </ul>
          </>
        )}
      </div>

      {actions ? (
        <div className="mt-auto flex flex-wrap items-center gap-2 px-5 pb-5 pt-5">
          {application.can_schedule ? <Button size="sm" icon={PlusIcon} onClick={() => onSchedule(application)}>{rounds.length ? 'Next round' : 'Schedule'}</Button> : null}
          {application.can_select ? <Button size="sm" variant="secondary" icon={CheckBadgeIcon} onClick={() => onDecide(application, 'selected')}>Mark selected</Button> : null}
          {application.can_reject ? <Button size="sm" variant="ghost" icon={XMarkIcon} className="ml-auto text-muted hover:text-danger" onClick={() => onDecide(application, 'not_selected')}>Not selected</Button> : null}
        </div>
      ) : <div className="pb-4" />}
    </article>
  )
}

PipelineCard.propTypes = {
  application: PropTypes.object.isRequired,
  canManage: PropTypes.bool,
  picked: PropTypes.bool,
  onPick: PropTypes.func.isRequired,
  onSchedule: PropTypes.func.isRequired,
  onDecide: PropTypes.func.isRequired,
}
