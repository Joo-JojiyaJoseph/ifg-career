import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import {
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline'
import { Avatar } from '@shared/ui/Avatar'
import { Badge, StatusBadge } from '@shared/ui/Badge'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { formatDate } from '@shared/lib/formatDate'

function money(value) {
  if (value == null) return '—'
  const number = Number(value)
  if (number >= 100000) return `₹${(number / 100000).toFixed(number % 100000 === 0 ? 0 : 1)} L`
  return `₹${number.toLocaleString('en-IN')}`
}

/** One candidate as a profile card: coloured header, photo overlapping it, then the key details. */
export function CandidateCard({ candidate }) {
  const latest = candidate.latest_application
  const status = latest?.result || latest?.status

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift focus-within:ring-2 focus-within:ring-brand-500">
      <Link to={`/candidates/${candidate.public_id}`} aria-label={`Open ${candidate.name}`} className="absolute inset-0 z-10 rounded-[1.5rem] focus-visible:outline-none" />
      <header className="relative overflow-hidden bg-gradient-to-br from-[#071238] via-[#0A2A8C] to-[#1E5FD6] px-6 py-5 text-white">
        <span className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex items-center gap-3.5">
          <span className="shrink-0 rounded-full bg-white/90 p-0.5 ring-2 ring-white/40">
            <Avatar key={candidate.avatar_url || 'none'} name={candidate.name} src={candidate.avatar_url} initials={candidate.initials} size="lg" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-lg font-semibold">
              {candidate.name}
            </h3>
            <p className="truncate text-sm text-white/75">{latest?.role || 'No applications yet'}</p>
          </div>
        </div>
        {status ? (
          <span className="absolute right-3 top-3 rounded-full bg-white p-0.5 shadow-sm">
            <StatusBadge status={status} />
          </span>
        ) : null}
      </header>
      <div className="flex min-h-6 flex-wrap items-center gap-1.5 px-6 pt-5">
        {latest?.entity ? <EntityBadge entity={latest.entity} /> : null}
        {candidate.colour_tag ? <Badge color={candidate.colour_tag.color}>{candidate.colour_tag.label}</Badge> : null}
        {candidate.is_blacklisted ? <Badge color="red-soft">Blacklisted</Badge> : null}
      </div>
      <ul className="mt-4 space-y-2.5 px-6 text-sm text-slate-600">
        <li className="flex items-center gap-2.5"><EnvelopeIcon className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" /><span className="truncate">{candidate.email}</span></li>
        {candidate.phone ? <li className="flex items-center gap-2.5"><PhoneIcon className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />{candidate.phone}</li> : null}
        {candidate.location ? <li className="flex items-center gap-2.5"><MapPinIcon className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />{candidate.location}</li> : null}
      </ul>
      <dl className="mx-6 mb-6 mt-5 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 pt-5">
        <div className="px-2 text-center"><dt className="text-[0.68rem] font-medium uppercase tracking-wider text-muted">Experience</dt><dd className="mt-0.5 text-sm font-semibold text-ink">{candidate.years_experience == null ? '—' : `${candidate.years_experience} yrs`}</dd></div>
        <div className="px-2 text-center"><dt className="text-[0.68rem] font-medium uppercase tracking-wider text-muted">Expected</dt><dd className="mt-0.5 text-sm font-semibold text-ink">{money(candidate.expected_ctc)}</dd></div>
        <div className="px-2 text-center"><dt className="text-[0.68rem] font-medium uppercase tracking-wider text-muted">Applied</dt><dd className="mt-0.5 text-sm font-semibold text-ink">{latest?.applied_at ? formatDate(latest.applied_at) : '—'}</dd></div>
      </dl>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 bg-brand-50/50 px-6 py-3.5 text-xs text-muted">
        <span className="shrink-0">{candidate.signup_source?.label ? `via ${candidate.signup_source.label}` : 'Profile'}</span>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-brand-100" aria-hidden="true"><div className="h-full w-[var(--progress)] rounded-full bg-brand-600" style={{ '--progress': `${candidate.profile_completion_percent ?? 0}%` }} /></div>
          <span className="font-medium text-ink">{candidate.profile_completion_percent ?? 0}%</span>
        </div>
      </div>
    </article>
  )
}

CandidateCard.propTypes = {
  candidate: PropTypes.shape({
    public_id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string,
    initials: PropTypes.string,
    avatar_url: PropTypes.string,
    phone: PropTypes.string,
    location: PropTypes.string,
    years_experience: PropTypes.number,
    age: PropTypes.number,
    gender: PropTypes.shape({ label: PropTypes.string }),
    current_ctc: PropTypes.number,
    expected_ctc: PropTypes.number,
    applications_count: PropTypes.number,
    profile_completion_percent: PropTypes.number,
    signup_source: PropTypes.shape({ label: PropTypes.string }),
    preferred_department: PropTypes.shape({ name: PropTypes.string }),
    highest_qualification: PropTypes.string,
    is_blacklisted: PropTypes.bool,
    colour_tag: PropTypes.shape({ color: PropTypes.string, label: PropTypes.string }),
    latest_application: PropTypes.shape({
      role: PropTypes.string,
      status: PropTypes.string,
      result: PropTypes.string,
      applied_at: PropTypes.string,
      entity: PropTypes.object,
      department: PropTypes.string,
    }),
  }).isRequired,
}

export function CandidateCards({ candidates }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-label="Candidates">
      {candidates.map((candidate) => (
        <li key={candidate.public_id} className="flex">
          <div className="flex w-full"><CandidateCard candidate={candidate} /></div>
        </li>
      ))}
    </ul>
  )
}

CandidateCards.propTypes = {
  candidates: PropTypes.arrayOf(PropTypes.object).isRequired,
}
