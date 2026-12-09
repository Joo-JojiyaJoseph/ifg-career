import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { CalendarDaysIcon, CheckBadgeIcon, CheckIcon, ClockIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Avatar } from '@shared/ui/Avatar'
import { Badge } from '@shared/ui/Badge'
import { Button } from '@shared/ui/Button'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { formatDate, formatDateTime } from '@shared/lib/formatDate'

const bands = ['from-brand-700 to-brand-500', 'from-navy to-brand-600', 'from-brand-600 to-brand-400', 'from-brand-800 to-brand-400']

function bandFor(key = '') {
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return bands[hash % bands.length]
}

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

export function PipelineCard({ application, canManage, picked, onPick, onSchedule, onDecide }) {
  const { candidate, rounds } = application
  const next = rounds.find((round) => round.status.value === 'scheduled' && round.scheduled_at)
  const selectable = canManage && application.can_schedule
  const actions = canManage && (application.can_schedule || application.can_select || application.can_reject)

  return (
    <article className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift ${picked ? 'border-brand-500 ring-2 ring-brand-500' : 'border-border'}`}>
      <div className={`relative flex h-20 items-start justify-between bg-gradient-to-r px-4 pt-3 ${bandFor(candidate?.public_id)}`}>
        <div className="flex items-center gap-2">
          {selectable ? (
            <input
              type="checkbox"
              aria-label={`Select ${candidate?.name}`}
              className="h-5 w-5 rounded border-white/70 bg-white/90 text-brand-600 focus:ring-white"
              checked={picked}
              onChange={(event) => onPick(event.target.checked)}
            />
          ) : null}
          <span className="rounded-full bg-white/95 p-0.5 shadow-sm"><EntityBadge entity={application.entity} /></span>
        </div>
        {application.result ? <span className="rounded-full bg-white/95 p-0.5 shadow-sm"><Badge color={application.result.color}>{application.result.label}</Badge></span> : null}
      </div>

      <div className="-mt-7 flex items-start gap-3 px-4">
        <span className="relative z-10 rounded-full bg-white p-1 shadow-lift">
          <Avatar name={candidate?.name} src={candidate?.avatar_url} initials={candidate?.initials} size="lg" />
        </span>
        <div className="min-w-0 flex-1 pt-9">
          <Link to={`/candidates/${candidate?.public_id}`} className="block truncate font-display text-base font-semibold text-ink transition hover:text-brand-700">{candidate?.name}</Link>
          <p className="truncate text-sm text-muted">{application.role}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 px-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />Shortlisted {formatDate(application.shortlisted_at)}</span>
        {application.is_flagged ? <Badge color="amber">Blacklisted</Badge> : null}
      </div>

      <div className="mx-4 mt-3 rounded-2xl bg-brand-50/60 p-3">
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
            <ul className="mt-2 flex flex-col gap-1.5">
              {rounds.map((round) => (
                <li key={round.public_id} className="flex items-center gap-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-ink">{round.round_number}. {round.round_name}</span>
                  <Badge color={round.status.color}>{round.status.label}</Badge>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {actions ? (
        <div className="mt-auto flex flex-wrap items-center gap-2 px-4 pb-4 pt-4">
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
