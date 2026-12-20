import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PropTypes from 'prop-types'
import {
  AcademicCapIcon,
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  BriefcaseIcon,
  BuildingOffice2Icon,
  CakeIcon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  IdentificationIcon,
  LockOpenIcon,
  MapPinIcon,
  NoSymbolIcon,
  PhoneIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { m } from 'framer-motion'
import { Avatar } from '@shared/ui/Avatar'
import { Badge } from '@shared/ui/Badge'
import { Button } from '@shared/ui/Button'
import { Card } from '@shared/ui/Card'
import { ConfirmDialog } from '@shared/ui/ConfirmDialog'
import { ErrorState } from '@shared/ui/ErrorState'
import { FormField } from '@shared/ui/FormField'
import { Textarea } from '@shared/ui/Input'
import { Modal } from '@shared/ui/Modal'
import { PhotoUploader } from '@shared/ui/PhotoUploader'
import { ProgressBar } from '@shared/ui/ProgressBar'
import { Select } from '@shared/ui/Select'
import { EmptyState, Skeleton } from '@shared/ui/Skeleton'
import { Timeline } from '@shared/ui/Timeline'
import { useToast } from '@shared/ui/Toast'
import { formatDate } from '@shared/lib/formatDate'
import { useAuth } from '../auth/AuthProvider'
import { CandidateApplications } from './CandidateApplications'
import {
  addNote,
  blacklistCandidate,
  fetchActivity,
  fetchCandidate,
  fetchHrMeta,
  fetchResume,
  overrideBlock,
  removeBlacklist,
  removeCandidatePhoto,
  updateColour,
  uploadCandidatePhoto,
} from './api'

const tabs = [
  { id: 'applications', label: 'Applications' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'notes', label: 'Notes' },
  { id: 'blocks', label: 'Blocks & blacklist' },
  { id: 'activity', label: 'Activity' },
]

export function CandidatePage() {
  const { publicId } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('applications')
  const [reason, setReason] = useState('')
  const [pending, setPending] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [note, setNote] = useState('')

  const candidate = useQuery({ queryKey: ['hr-candidate', publicId], queryFn: () => fetchCandidate(publicId) })
  const meta = useQuery({ queryKey: ['hr-meta'], queryFn: fetchHrMeta, staleTime: 600_000, refetchOnMount: false })
  const resume = useQuery({
    queryKey: ['hr-candidate-resume', publicId],
    queryFn: () => fetchResume(publicId),
    enabled: Boolean(candidate.data?.has_resume) && user?.permissions?.includes('candidates.resume'),
    staleTime: 4 * 60 * 1000,
  })
  const activity = useQuery({
    queryKey: ['hr-candidate-activity', publicId],
    queryFn: () => fetchActivity(publicId),
    enabled: tab === 'activity',
  })

  const canUpdate = user?.permissions?.includes('candidates.update')
  const canNotes = user?.permissions?.includes('candidates.notes')
  const canBlacklist = user?.permissions?.includes('candidates.blacklist')
  const canOverride = user?.permissions?.includes('blocks.override')
  const canResume = user?.permissions?.includes('candidates.resume')
  const profile = candidate.data

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ['hr-candidate', publicId] })
    queryClient.invalidateQueries({ queryKey: ['hr-candidate-activity', publicId] })
  }

  function refreshPhoto() {
    refresh()
    queryClient.invalidateQueries({ queryKey: ['hr-candidates'] })
  }

  const colourMutation = useMutation({
    mutationFn: (colour) => updateColour(publicId, colour),
    onSuccess: () => {
      toast.push({ tone: 'success', message: 'Colour tag updated' })
      refresh()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })
  const noteMutation = useMutation({
    mutationFn: () => addNote(publicId, note),
    onSuccess: () => {
      toast.push({ tone: 'success', message: 'Note added' })
      setNote('')
      refresh()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })
  const blacklistMutation = useMutation({
    mutationFn: () => (pending?.kind === 'remove' ? removeBlacklist(publicId, reason) : blacklistCandidate(publicId, reason)),
    onSuccess: () => {
      toast.push({ tone: 'success', message: pending?.kind === 'remove' ? 'Blacklist removed' : 'Candidate blacklisted' })
      setConfirmOpen(false)
      setPending(null)
      setReason('')
      refresh()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })
  const overrideMutation = useMutation({
    mutationFn: () => overrideBlock(publicId, pending.roleKey, reason),
    onSuccess: () => {
      toast.push({ tone: 'success', message: 'Role block overridden' })
      setConfirmOpen(false)
      setPending(null)
      setReason('')
      refresh()
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })

  if (candidate.isLoading) return <Skeleton className="h-64" />
  if (candidate.isError) return <ErrorState onRetry={() => candidate.refetch()} />
  if (!profile) return null

  const rounds = (profile.applications ?? []).flatMap((application) => (application.rounds ?? []).map((round) => ({
    ...round,
    role: application.role,
    key: `${application.public_id}-${round.round_number}`,
  })))

  function ask(next) {
    setPending(next)
    setReason('')
  }

  function review() {
    if (reason.trim().length < 3) {
      toast.push({ tone: 'error', message: 'Add a reason before continuing.' })
      return
    }
    setConfirmOpen(true)
  }

  const applications = profile.applications ?? []
  const notes = profile.notes ?? []
  const blocks = profile.role_blocks ?? []
  const tabItems = tabs.map((item) => ({
    ...item,
    count: item.id === 'applications' ? applications.length : item.id === 'interviews' ? rounds.length : item.id === 'notes' ? notes.length : item.id === 'blocks' ? blocks.filter((block) => block.active).length : undefined,
  }))

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
        <Link to="/candidates" className="inline-flex min-h-11 items-center gap-1 rounded-full pr-2 font-medium text-brand-700 hover:text-brand-900">
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
          Candidates
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink" aria-current="page">{profile.name}</span>
      </nav>

      {/* Profile header: one calm card with who they are and what you can do next. */}
      <m.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[1.75rem] border border-[#0A2A8C] bg-gradient-to-br from-[#071238] via-[#0A2A8C] to-[#1E5FD6] p-6 text-white shadow-[0_20px_50px_-20px_rgba(10,42,140,0.7)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-sky-300/10" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <span className="self-start rounded-full bg-white/90 p-1.5 shadow-lift ring-4 ring-white/25">
              {canUpdate ? (
                <PhotoUploader
                  name={profile.name}
                  src={profile.avatar_url}
                  onUpload={async (file) => {
                    await uploadCandidatePhoto(publicId, file)
                    refreshPhoto()
                  }}
                  onRemove={async () => {
                    await removeCandidatePhoto(publicId)
                    refreshPhoto()
                  }}
                />
              ) : (
                <Avatar name={profile.name} src={profile.avatar_url} size="xl" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">{profile.name}</h1>
                {profile.colour_tag ? <Badge color={profile.colour_tag.color}>{profile.colour_tag.label}</Badge> : null}
                {profile.is_blacklisted ? <Badge color="red-soft">Blacklisted until {formatDate(profile.blacklist_until)}</Badge> : null}
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/75">
                <span className="inline-flex items-center gap-1.5"><EnvelopeIcon className="h-4 w-4" aria-hidden="true" />{profile.email}</span>
                {profile.phone ? <span className="inline-flex items-center gap-1.5"><PhoneIcon className="h-4 w-4" aria-hidden="true" />{profile.phone}</span> : null}
                {profile.location ? <span className="inline-flex items-center gap-1.5"><MapPinIcon className="h-4 w-4" aria-hidden="true" />{profile.location}</span> : null}
              </p>
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-white/15 pt-3 text-sm">
                <span><span className="font-semibold text-white">{applications.length}</span> <span className="text-white/70">{applications.length === 1 ? 'application' : 'applications'}</span></span>
                <span><span className="font-semibold text-white">{rounds.length}</span> <span className="text-white/70">interview {rounds.length === 1 ? 'round' : 'rounds'}</span></span>
                {profile.years_experience == null ? null : <span><span className="font-semibold text-white">{profile.years_experience}</span> <span className="text-white/70">yrs experience</span></span>}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href={`mailto:${profile.email}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-900 shadow-sm transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-800">
              <EnvelopeIcon className="h-5 w-5" aria-hidden="true" />Email
            </a>
            {canResume && resume.data?.download_url ? (
              <a href={resume.data.download_url} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 text-sm font-medium text-white backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:bg-white/20">
                <ArrowDownTrayIcon className="h-5 w-5" aria-hidden="true" />Resume
              </a>
            ) : null}
            {canBlacklist ? (
              profile.is_blacklisted ? (
                <button type="button" onClick={() => ask({ kind: 'remove' })} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 text-sm font-medium text-white backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <NoSymbolIcon className="h-5 w-5" aria-hidden="true" />Remove blacklist
                </button>
              ) : (
                <button type="button" onClick={() => ask({ kind: 'blacklist' })} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-red-500 px-5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-800">
                  <NoSymbolIcon className="h-5 w-5" aria-hidden="true" />Blacklist
                </button>
              )
            ) : null}
          </div>
        </div>
      </m.section>

      {/* Simple underline tabs */}
      <div className="no-scrollbar -mb-2 overflow-x-auto">
        <div role="tablist" aria-label="Candidate sections" className="flex min-w-max gap-1 border-b border-slate-200">
          {tabItems.map((item) => {
            const active = item.id === tab
            return (
              <button key={item.id} type="button" role="tab" aria-selected={active} onClick={() => setTab(item.id)} className={`relative inline-flex min-h-12 items-center gap-2 px-4 text-sm font-medium transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${active ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                {item.label}
                {item.count ? <span className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-ink text-white' : 'bg-slate-100 text-slate-600'}`}>{item.count}</span> : null}
                {active ? <m.span layoutId="cand-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" /> : null}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card className="min-h-[16rem] !p-5 sm:!p-6">
            {tab === 'applications' ? <CandidateApplications applications={applications} candidate={profile} canUpdate={Boolean(user?.permissions?.includes('applications.update'))} canSchedule={Boolean(user?.permissions?.includes('interviews.manage'))} /> : null}
            {tab === 'interviews' ? <Interviews rounds={rounds} /> : null}
            {tab === 'notes' ? (
              <div className="flex flex-col gap-5">
                {canNotes ? (
                  <form onSubmit={(event) => { event.preventDefault(); noteMutation.mutate() }} className="flex flex-col gap-3 rounded-2xl bg-brand-50/60 p-4">
                    <FormField id="candidate-note" label="Add a note">
                      <Textarea id="candidate-note" rows={3} placeholder="Only HR can see notes." value={note} onChange={(event) => setNote(event.target.value)} />
                    </FormField>
                    <Button type="submit" className="self-end" loading={noteMutation.isPending} disabled={note.trim().length < 2}>Save note</Button>
                  </form>
                ) : null}
                {notes.length === 0 ? <EmptyState title="No notes yet" /> : (
                  <Timeline items={notes.map((item, index) => ({
                    key: `${item.created_at}-${index}`,
                    title: item.author || 'HR',
                    meta: formatDate(item.created_at),
                    body: item.body,
                  }))} />
                )}
              </div>
            ) : null}
            {tab === 'blocks' ? (
              <div className="flex flex-col gap-4">
                <p className={`rounded-2xl p-4 text-sm ${profile.is_blacklisted ? 'bg-red-50 text-danger' : 'bg-brand-50/60 text-muted'}`}>
                  {profile.is_blacklisted
                    ? `Blacklisted${profile.blacklist_reason ? `: ${profile.blacklist_reason}` : ''}${profile.blacklisted_by ? ` by ${profile.blacklisted_by}` : ''}.`
                    : 'This candidate is not blacklisted.'}
                </p>
                {blocks.length === 0 ? <EmptyState title="No role blocks" description="A block is added when a shortlisted candidate is not selected for a role." /> : (
                  <ul className="flex flex-col gap-3">
                    {blocks.map((block) => (
                      <li key={`${block.role_key}-${block.blocked_until}`} className="flex flex-col gap-2 rounded-2xl border border-border p-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="font-medium text-ink">{block.role_key}</p>
                          <p className="text-sm text-muted">Until {formatDate(block.blocked_until)} · {block.active ? 'Active' : 'Lifted'}</p>
                          <p className="mt-1 text-sm">{block.reason}</p>
                          {block.override_reason ? <p className="mt-1 text-sm text-muted">Override: {block.override_reason}</p> : null}
                        </div>
                        {canOverride && block.active ? (
                          <Button size="sm" variant="secondary" onClick={() => ask({ kind: 'override', roleKey: block.role_key })}>Override block</Button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
            {tab === 'activity' ? (
              activity.isLoading ? <Skeleton className="h-32" /> : activity.isError ? <ErrorState onRetry={() => activity.refetch()} /> : (activity.data ?? []).length === 0 ? <EmptyState title="No activity yet" /> : (
                <Timeline items={(activity.data ?? []).map((item, index) => ({
                  key: `${item.created_at}-${index}`,
                  title: item.label,
                  meta: [item.actor, formatDate(item.created_at)].filter(Boolean).join(' · '),
                  body: item.summary || undefined,
                }))} />
              )
            ) : null}
          </Card>
        </div>

        <aside className="flex flex-col gap-5 xl:sticky xl:top-24" aria-label="Candidate details">
          <Card className="overflow-hidden !p-0">
            <header className="flex items-center gap-2 bg-gradient-to-r from-[#071238] via-[#0A2A8C] to-[#1244B8] px-5 py-3.5 text-white"><IdentificationIcon className="h-5 w-5 text-sky-200" aria-hidden="true" /><h2 className="font-display text-base font-semibold">Details</h2></header>
            <div className="p-5">
            <dl className="divide-y divide-border/70">
              <Field icon={PhoneIcon} label="Phone" value={profile.phone} />
              <Field icon={CakeIcon} label="Date of birth" value={profile.date_of_birth ? `${formatDate(profile.date_of_birth)} (${profile.age})` : null} />
              <Field icon={UserIcon} label="Gender" value={profile.gender?.label} />
              <Field icon={AcademicCapIcon} label="Qualification" value={profile.highest_qualification} />
              <Field icon={BuildingOffice2Icon} label="Department" value={profile.preferred_department?.name} />
              <Field icon={BriefcaseIcon} label="Experience" value={profile.years_experience == null ? null : `${profile.years_experience} yrs`} />
              <Field icon={BanknotesIcon} label="Current CTC" value={profile.current_ctc == null ? null : formatMoney(profile.current_ctc)} />
              <Field icon={BanknotesIcon} label="Expected CTC" value={profile.expected_ctc == null ? null : formatMoney(profile.expected_ctc)} />
              <Field icon={IdentificationIcon} label="Reference ID" value={profile.reference_id} />
            </dl>
            {profile.linkedin_url || profile.portfolio_url ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.linkedin_url ? <a className="inline-flex min-h-11 items-center gap-1 rounded-full bg-brand-50 px-4 text-sm font-medium text-brand-700" href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn<ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" /></a> : null}
                {profile.portfolio_url ? <a className="inline-flex min-h-11 items-center gap-1 rounded-full bg-brand-50 px-4 text-sm font-medium text-brand-700" href={profile.portfolio_url} target="_blank" rel="noreferrer">Portfolio<ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" /></a> : null}
              </div>
            ) : null}
            <div className="mt-4">
              <ProgressBar value={profile.profile_completion_percent} label="Profile completeness" />
            </div>
            {canUpdate ? (
              <div className="mt-4">
                <FormField id="colour-tag" label="Colour tag">
                  <Select
                    id="colour-tag"
                    value={profile.colour_tag?.value ?? ''}
                    onChange={(value) => colourMutation.mutate(value)}
                    options={(meta.data?.enums?.colour_tags ?? []).map((item) => ({ value: item.value, label: item.label }))}
                  />
                </FormField>
              </div>
            ) : null}
            </div>
          </Card>
          <Card className="overflow-hidden !p-0">
            <header className="flex items-center gap-2 bg-gradient-to-r from-[#071238] via-[#0A2A8C] to-[#1244B8] px-5 py-3.5 text-white"><DocumentTextIcon className="h-5 w-5 text-sky-200" aria-hidden="true" /><h2 className="font-display text-base font-semibold">Resume</h2></header>
            <div className="p-5">
            {!profile.has_resume ? <p className="mt-3 text-sm text-muted">No resume has been uploaded.</p> : null}
            {profile.has_resume && !canResume ? <p className="mt-3 text-sm text-muted">You do not have permission to open resumes.</p> : null}
            {canResume && resume.isLoading ? <Skeleton className="mt-3 h-40" /> : null}
            {canResume && resume.isError ? <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900">The resume file could not be loaded. Try again in a moment.</p> : null}
            {canResume && resume.data?.download_url ? (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-slate-50/70 p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><DocumentTextIcon className="h-6 w-6" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{resume.data.filename || 'Resume'}</p>
                  <p className="text-xs text-muted">PDF or document</p>
                </div>
              </div>
            ) : null}
            {canResume && resume.data?.download_url ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {resume.data.preview && resume.data.preview_url ? (
                  <a className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-white text-sm font-medium text-ink transition hover:border-brand-200 hover:bg-brand-50" href={resume.data.preview_url} target="_blank" rel="noreferrer">
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />Preview
                  </a>
                ) : <span />}
                <a className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-ink text-sm font-medium text-white transition hover:-translate-y-0.5" href={resume.data.download_url}>
                  <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />Download
                </a>
              </div>
            ) : null}
            </div>
          </Card>
        </aside>
      </div>

      <Modal
        open={Boolean(pending) && !confirmOpen}
        onClose={() => setPending(null)}
        size="sm"
        icon={pending?.kind === 'override' ? LockOpenIcon : NoSymbolIcon}
        title={pending?.kind === 'override' ? 'Override role block' : pending?.kind === 'remove' ? 'Remove blacklist' : 'Blacklist candidate'}
        description="The reason is saved in the activity log."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>Cancel</Button>
            <Button onClick={review}>Continue</Button>
          </>
        }
      >
        <FormField id="action-reason" label="Reason" required>
          <Textarea id="action-reason" rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
        </FormField>
      </Modal>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        loading={blacklistMutation.isPending || overrideMutation.isPending}
        title={pending?.kind === 'override' ? 'Override this block?' : pending?.kind === 'remove' ? 'Remove the blacklist?' : 'Blacklist this candidate?'}
        message={reason}
        confirmLabel="Confirm"
        onConfirm={() => (pending?.kind === 'override' ? overrideMutation.mutate() : blacklistMutation.mutate())}
      />
    </div>
  )
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value))
}

function Interviews({ rounds }) {
  if (rounds.length === 0) return <EmptyState title="No interviews yet" />
  return (
    <ul className="flex flex-col gap-4">
      {rounds.map((round) => (
        <li key={round.key} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><CalendarDaysIcon className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <p className="font-semibold text-ink">{round.round_name}</p>
              <p className="text-sm text-muted">{round.role}</p>
              <p className="mt-1 text-sm text-muted">{formatDate(round.scheduled_at)} · {round.mode} · {round.interviewer_name}</p>
            </div>
          </div>
          <Badge color={round.status_color}>{round.status_label}</Badge>
        </li>
      ))}
    </ul>
  )
}

function Field({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <Icon className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
      <dt className="w-28 shrink-0 text-sm text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

Field.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.node,
}
