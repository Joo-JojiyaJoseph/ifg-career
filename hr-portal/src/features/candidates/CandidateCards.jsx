import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import {
  AcademicCapIcon,
  BanknotesIcon,
  BriefcaseIcon,
  BuildingOffice2Icon,
  CakeIcon,
  CalendarDaysIcon,
  EnvelopeIcon,
  InboxStackIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { Avatar } from '@shared/ui/Avatar'
import { Badge, StatusBadge } from '@shared/ui/Badge'
import { EntityBadge } from '@shared/ui/EntityBadge'
import { formatDate } from '@shared/lib/formatDate'

// Header bands stay in the blue family; the shade is picked from the candidate so it does not change between visits.
const bands = [
  'from-brand-700 to-brand-500',
  'from-navy to-brand-600',
  'from-brand-600 to-brand-400',
  'from-brand-800 to-brand-400',
]

function bandFor(key = '') {
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return bands[hash % bands.length]
}

function money(value) {
  if (value == null) return '—'
  const number = Number(value)
  if (number >= 100000) return `₹${(number / 100000).toFixed(number % 100000 === 0 ? 0 : 1)} L`
  return `₹${number.toLocaleString('en-IN')}`
}

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600" aria-hidden="true">
        <Icon className="h-4 w-4" />
      </span>
      <dt className="w-20 shrink-0 text-xs text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{children}</dd>
    </div>
  )
}

Row.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
}

function Tile({ icon: Icon, label, children }) {
  return (
    <div className={`min-w-0 rounded-xl bg-brand-50/60 px-2.5 py-2`}>
      <dt className="flex items-center gap-1 text-[0.68rem] text-muted"><Icon className="h-3 w-3 shrink-0 text-brand-600" aria-hidden="true" />{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{children}</dd>
    </div>
  )
}

Tile.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
}

/** One candidate as a profile card: coloured header, photo overlapping it, then the key details. */
export function CandidateCard({ candidate }) {
  const latest = candidate.latest_application
  const status = latest?.result || latest?.status

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift focus-within:ring-2 focus-within:ring-brand-500">
      <div className={`relative h-24 bg-gradient-to-r ${bandFor(candidate.public_id)}`} aria-hidden="true">
        <div className="h-full w-full bg-dots-light bg-dots opacity-30" />
      </div>
      {status ? (
        <span className="absolute right-3 top-3 rounded-full bg-white/95 p-0.5 shadow-sm">
          <StatusBadge status={status} />
        </span>
      ) : null}
      <div className="-mt-10 flex flex-col items-center px-5 text-center">
        <span className="relative z-10 rounded-full bg-white p-1 shadow-lift">
          <Avatar key={candidate.avatar_url || 'none'} name={candidate.name} src={candidate.avatar_url} initials={candidate.initials} size="xl" />
        </span>
        <h3 className="mt-3 max-w-full truncate font-display text-lg font-semibold text-ink">
          <Link to={`/candidates/${candidate.public_id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {candidate.name}
          </Link>
        </h3>
        <p className="max-w-full truncate text-sm text-muted">{latest?.role || 'No applications yet'}</p>
        <div className="mt-2 flex min-h-6 flex-wrap items-center justify-center gap-1.5">
          {latest?.entity ? <EntityBadge entity={latest.entity} /> : null}
          {candidate.colour_tag ? <Badge color={candidate.colour_tag.color}>{candidate.colour_tag.label}</Badge> : null}
          {candidate.is_blacklisted ? <Badge color="red-soft">Blacklisted</Badge> : null}
        </div>
      </div>
      <dl className="mt-3 divide-y divide-border/70 px-5">
        <Row icon={EnvelopeIcon} label="Email">{candidate.email}</Row>
        <Row icon={PhoneIcon} label="Phone">{candidate.phone || '—'}</Row>
        <Row icon={MapPinIcon} label="Location">{candidate.location || '—'}</Row>
        <Row icon={AcademicCapIcon} label="Education">{candidate.highest_qualification || '—'}</Row>
      </dl>
      <dl className="mx-5 mb-4 mt-2 grid grid-cols-3 gap-2">
        <Tile icon={CakeIcon} label="Age">{candidate.age == null ? '—' : `${candidate.age} yrs`}</Tile>
        <Tile icon={UserIcon} label="Gender">{candidate.gender?.label || '—'}</Tile>
        <Tile icon={BriefcaseIcon} label="Experience">{candidate.years_experience == null ? '—' : `${candidate.years_experience} yrs`}</Tile>
        <Tile icon={BanknotesIcon} label="Current CTC">{money(candidate.current_ctc)}</Tile>
        <Tile icon={BanknotesIcon} label="Expected CTC">{money(candidate.expected_ctc)}</Tile>
        <Tile icon={InboxStackIcon} label="Applications">{candidate.applications_count ?? '—'}</Tile>
        <Tile icon={BuildingOffice2Icon} label="Department">{candidate.preferred_department?.name || '—'}</Tile>
        <Tile icon={CalendarDaysIcon} label="Applied">{latest?.applied_at ? formatDate(latest.applied_at) : '—'}</Tile>
      </dl>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 bg-brand-50/50 px-5 py-3 text-xs text-muted">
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
