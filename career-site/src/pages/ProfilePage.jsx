import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, ArrowRightStartOnRectangleIcon, AcademicCapIcon, BriefcaseIcon, DocumentTextIcon, EnvelopeIcon, LockClosedIcon, MapPinIcon, PencilSquareIcon, PhoneIcon } from '@heroicons/react/24/outline'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiUrl, client, ensureCsrf } from '@shared/api/createClient'
import { applyApiErrors, focusFirstError, toFormData } from '@shared/lib/formErrors'
import { profileSchema, GENDER_OPTIONS } from '@shared/validation/candidate'
import { Button } from '@shared/ui/Button'
import { StatusBadge } from '@shared/ui/Badge'
import { formatDate } from '@shared/lib/formatDate'
import { EntityLogo } from '@shared/ui/BrandLogo'
import { FileUpload } from '@shared/ui/FileUpload'
import { FormField } from '@shared/ui/FormField'
import { DateInput } from '@shared/ui/DateInput'
import { todayIso } from '@shared/lib/formatDate'
import { Input } from '@shared/ui/Input'
import { PhoneInput } from '@shared/ui/PhoneInput'
import { PhotoUploader } from '@shared/ui/PhotoUploader'
import { fileToDataUrl } from '@shared/lib/inlineFile'
import { Select } from '@shared/ui/Select'
import { Skeleton } from '@shared/ui/Skeleton'
import { useToast } from '@shared/ui/Toast'
import { useCandidateAuth } from '../features/auth/AuthProvider'
import { startGoogleSignIn } from '../features/auth/api'
import { fetchPublicMeta } from '../features/jobs/api'
import { Appear } from '../features/framer/fx'



const NAVY = 'text-[#071A55]'

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

/** The full-bleed blue cover with thin wave lines, two glows and the "Candidate Profile" title. `children` sit top-right (Sign Out). */
function ProfileHero({ children }) {
  return (
    <div className="relative flex min-h-[max(62svh,520px)] items-center justify-center overflow-hidden bg-[radial-gradient(120%_140%_at_85%_0%,#1E56D0_0%,#0D2B85_42%,#071A55_100%)] px-6 pb-[170px] pt-[110px] max-[860px]:pb-[170px] max-[860px]:pt-[150px]">
      <svg aria-hidden="true" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <g fill="none" stroke="rgba(127,208,255,0.2)" strokeWidth="1.2">
          <path d="M-60 640 C 280 420, 560 760, 920 500 S 1350 220, 1520 360" />
          <path d="M-60 700 C 320 480, 600 820, 960 560 S 1390 280, 1520 430" />
          <path d="M700 -40 C 800 120, 1040 170, 1150 60 S 1380 -10, 1500 90" />
          <circle cx="1240" cy="560" r="190" />
          <circle cx="1240" cy="560" r="115" />
          <circle cx="170" cy="150" r="90" />
        </g>
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(0,151,252,0.35),transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-[260px] -left-[220px] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(127,208,255,0.16),transparent_65%)]" />
      {children}
      <div className="relative max-w-[860px] text-center">
        <Appear delay={0}><div className="mb-4 inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#7FD0FF]"><span className="h-2 w-2 rounded-full bg-[#0097FC]" />Careers at Infolks Group</div></Appear>
        <Appear as="h1" delay={0.08} y={30} duration={1} className="m-0 font-fx text-[clamp(44px,6.2vw,84px)] font-bold leading-none tracking-[-0.035em] text-white">
          Candidate <span className="font-fxserif font-normal italic tracking-normal text-[#7FD0FF]">Profile</span>
        </Appear>
        <Appear delay={0.18}><p className="mx-auto mt-[18px] max-w-[560px] font-fxbody text-[19px] leading-[1.55] text-white/80">Manage your personal details and keep track of your job applications in one place.</p></Appear>
      </div>
    </div>
  )
}

ProfileHero.propTypes = { children: PropTypes.node }

function SectionHead({ title, accent, text, right }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-[640px]">
        <h2 className="m-0 font-fx text-[clamp(28px,2.4vw,36px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0D2B85]">{title} <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">{accent}</span></h2>
        {text ? <p className="m-0 mt-2.5 font-fxbody text-base leading-[1.6] text-[#334155]">{text}</p> : null}
      </div>
      {right}
    </div>
  )
}

SectionHead.propTypes = { title: PropTypes.string.isRequired, accent: PropTypes.string, text: PropTypes.string, right: PropTypes.node }

function Detail({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#64748B]">{label}</dt>
      <dd className="m-0 mt-1.5 break-words font-fxbody text-base font-medium text-[#071A55]">{value || '—'}</dd>
    </div>
  )
}

Detail.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node }

const CARD = 'rounded-3xl border border-[rgba(13,43,133,0.14)] bg-white shadow-[0_18px_40px_-30px_rgba(13,43,133,0.35)]'
const PRIMARY_BTN = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#0D2B85] px-[22px] py-3 font-fx text-[15px] font-semibold text-white transition duration-300 hover:-translate-y-px hover:bg-[#0097FC] hover:shadow-[0_10px_22px_-10px_rgba(0,151,252,0.8)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] focus-visible:ring-offset-2'
const LINK_BTN = 'inline-flex items-center gap-1.5 font-fx text-sm font-semibold text-[#0D2B85] transition hover:text-[#0097FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF]'


export function ProfilePage() {
  const { candidate, loading, logout } = useCandidateAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const meta = useQuery({ queryKey: ['public-meta'], queryFn: fetchPublicMeta, staleTime: 600_000, enabled: Boolean(candidate) })
  const form = useForm({
    resolver: zodResolver(profileSchema),
    values: {
      name: candidate?.name || '',
      date_of_birth: candidate?.date_of_birth || '',
      phone: candidate?.phone || '',
      location: candidate?.location || '',
      gender: candidate?.gender || '',
      highest_qualification: candidate?.highest_qualification || '',
      preferred_department_id: candidate?.preferred_department_id ? String(candidate.preferred_department_id) : '',
      years_experience: candidate?.years_experience ?? '',
      current_ctc: candidate?.current_ctc ?? '',
      expected_ctc: candidate?.expected_ctc ?? '',
      linkedin_url: candidate?.linkedin_url || '',
      portfolio_url: candidate?.portfolio_url || '',
    },
  })
  const [editing, setEditing] = useState(false)
  const applications = useQuery({
    queryKey: ['candidate-applications', 'profile'],
    queryFn: async () => (await client.get('/api/v1/candidate/applications', { params: { per_page: 5 } })).data,
    enabled: Boolean(candidate),
  })
  const resumeForm = useForm({ defaultValues: { resume: null } })
  const resumeFile = useWatch({ control: resumeForm.control, name: 'resume' })

  useEffect(() => {
    document.title = 'Candidate Profile · Infolks Group Careers'
  }, [])

  const save = useMutation({
    mutationFn: async (values) => {
      await ensureCsrf()
      const { data } = await client.put('/api/v1/candidate/profile', {
        ...values,
        preferred_department_id: Number(values.preferred_department_id),
        years_experience: values.years_experience,
        current_ctc: values.current_ctc,
        expected_ctc: values.expected_ctc,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidate', 'me'] })
      setEditing(false)
      toast.push({ tone: 'success', message: 'Your profile details have been updated successfully.' })
    },
    onError: (error) => {
      applyApiErrors(error, form.setError)
      toast.push({ tone: 'error', message: error.message })
    },
  })

  const upload = useMutation({
    mutationFn: async (file) => {
      await ensureCsrf()
      const { data } = await client.post('/api/v1/candidate/profile/resume', await toFormData({}, file))
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidate', 'me'] })
      resumeForm.reset({ resume: null })
      toast.push({ tone: 'success', message: 'Resume updated.' })
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })

  const alerts = useMutation({
    mutationFn: async (isSubscribed) => {
      await ensureCsrf()
      const { data } = await client.put('/api/v1/candidate/subscription', { is_subscribed: isSubscribed })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidate', 'me'] })
      toast.push({ tone: 'success', message: 'Your changes have been saved.' })
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })

  function cancelEdit() {
    form.reset()
    setEditing(false)
  }

  async function uploadPhoto(file) {
    await ensureCsrf()
    const body = new FormData()
    body.append('photo', await fileToDataUrl(file))
    await client.post('/api/v1/candidate/profile/photo', body)
    await queryClient.invalidateQueries({ queryKey: ['candidate', 'me'] })
  }

  async function removePhoto() {
    await ensureCsrf()
    await client.delete('/api/v1/candidate/profile/photo')
    await queryClient.invalidateQueries({ queryKey: ['candidate', 'me'] })
  }

  if (!loading && !candidate) {
    return (
      <div className="bg-[#F4F7FD]">
        <ProfileHero />
        <div className="mx-auto max-w-[1168px] px-6 pb-[110px] pt-16">
          <div className="mx-auto max-w-[620px] rounded-3xl border border-[rgba(13,43,133,0.14)] bg-white px-[30px] py-[54px] text-center shadow-[0_18px_40px_-30px_rgba(13,43,133,0.35)]">
            <span className="mb-[18px] inline-flex h-[58px] w-[58px] items-center justify-center rounded-[18px] bg-[#F4F7FD] text-[#0D2B85]"><LockClosedIcon className="h-6 w-6" aria-hidden="true" /></span>
            <h2 className="m-0 font-fx text-[30px] font-semibold tracking-[-0.02em] text-[#0D2B85]">Sign in to see your profile</h2>
            <p className="mx-auto mb-[26px] mt-3 max-w-[440px] font-fxbody text-base leading-[1.6] text-[#334155]">Your Candidate Profile opens after you sign in with Google. It shows your details and every application you've made.</p>
            <button type="button" onClick={() => startGoogleSignIn('/profile')} className="inline-flex items-center gap-2 rounded-full border border-[rgba(13,43,133,0.14)] bg-white px-6 py-3 font-fx text-base font-semibold text-[#071A55] transition duration-300 hover:border-[#0097FC] hover:text-[#0097FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF]">
              <GoogleG /> Sign in with Google
            </button>
          </div>
        </div>
      </div>
    )
  }
  if (!candidate) return <div className="bg-[#F4F7FD]"><ProfileHero /></div>

  const departmentName = (meta.data?.departments ?? []).find((d) => String(d.id) === String(candidate.preferred_department_id))?.name || candidate.preferred_department?.name || ''
  const departments = (meta.data?.departments ?? []).map((department) => ({
    value: String(department.id),
    label: department.name,
  }))

  const initials = String(candidate.name || '?').trim().split(/\s+/).map((word) => word[0]).slice(0, 2).join('').toUpperCase()
  const years = candidate.years_experience
  const headline = [departmentName, years !== null && years !== undefined && years !== '' ? `${years} ${Number(years) === 1 ? 'year' : 'years'} experience` : '', candidate.highest_qualification].filter(Boolean).join(' | ')
  const appItems = applications.data?.data ?? []
  const appTotal = applications.data?.counts?.all ?? applications.data?.meta?.total ?? appItems.length
  const inProgress = applications.data?.counts?.in_progress ?? 0

  return (
    <div className="bg-[#F4F7FD]">
      <section>
        <ProfileHero>
          <button type="button" onClick={() => logout?.()} className="absolute right-[max(24px,calc((100%-1120px)/2))] top-[112px] z-[3] inline-flex items-center gap-2 rounded-full border border-white/[0.28] bg-white/[0.12] px-[18px] py-2.5 font-fx text-sm font-semibold text-white backdrop-blur transition duration-300 hover:bg-white hover:text-[#0D2B85] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] max-[860px]:top-24">
            <ArrowRightStartOnRectangleIcon className="h-4 w-4" aria-hidden="true" /> Sign Out
          </button>
        </ProfileHero>

        <div className="relative z-[2] px-6">
          <Appear className={`${CARD} mx-auto -mt-[150px] max-w-[1120px] !rounded-[28px] max-[860px]:-mt-[110px]`} y={30}>
            <div className="relative px-10 pb-[34px] max-[860px]:px-[22px] max-[860px]:pb-7">
              <div className="absolute -top-[112px] left-10 max-[860px]:-top-[74px] max-[860px]:left-[22px]">
                <div className="flex h-[200px] w-[200px] items-center justify-center overflow-hidden rounded-full border-[6px] border-white bg-[linear-gradient(135deg,#0097FC,#0D2B85)] font-fx text-[64px] font-bold tracking-[-0.02em] text-white shadow-[0_18px_40px_-18px_rgba(7,26,85,0.55)] max-[860px]:h-[132px] max-[860px]:w-[132px] max-[860px]:border-[5px] max-[860px]:text-[44px]">
                  {candidate.avatar_url ? <img src={candidate.avatar_url} alt="" className="h-full w-full object-cover" /> : initials}
                </div>
              </div>
              <button type="button" aria-label="Edit your details" title="Edit details" onClick={() => { setEditing(true); setTimeout(() => document.getElementById('profile-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40) }} className="absolute right-[26px] top-5 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#071A55] transition duration-300 hover:bg-[#F4F7FD] hover:text-[#0097FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] max-[860px]:right-3 max-[860px]:top-2.5">
                <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="flex flex-wrap justify-between gap-8 pt-[108px] max-[860px]:pt-[72px]">
                <div className="min-w-0 max-w-[640px]">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="m-0 font-fx text-[34px] font-bold tracking-[-0.025em] text-[#071A55]">{candidate.name}</h2>
                    <span title="Signed in with Google" className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(13,43,133,0.14)] py-1 pl-2 pr-2.5 font-fxbody text-[13px] text-[#64748B]"><GoogleG /> Verified</span>
                  </div>
                  <p className="m-0 mt-2 font-fxbody text-lg leading-normal text-[#334155]">{headline || 'Add your department and experience'}</p>
                  <div className="mt-3 flex flex-wrap gap-x-[18px] gap-y-2 font-fxbody text-[14.5px] text-[#64748B]">
                    {candidate.location ? <span className="inline-flex items-center gap-1.5"><MapPinIcon className="h-4 w-4" aria-hidden="true" />{candidate.location}</span> : null}
                    <span className="inline-flex items-center gap-1.5"><EnvelopeIcon className="h-4 w-4" aria-hidden="true" />{candidate.email}</span>
                    {candidate.phone ? <span className="inline-flex items-center gap-1.5"><PhoneIcon className="h-4 w-4" aria-hidden="true" />{candidate.phone}</span> : null}
                  </div>
                  <div className="mt-[18px] flex flex-wrap gap-2.5">
                    {[
                      <><b className="font-fx text-[#0D2B85]">{appTotal}</b> {appTotal === 1 ? 'application' : 'applications'}</>,
                      <><b className="font-fx text-[#0D2B85]">{inProgress}</b> in progress</>,
                      <>Job alerts <b className="font-fx text-[#0D2B85]">{candidate.talent_subscribed ? 'on' : 'off'}</b></>,
                    ].map((chip, index) => <span key={index} className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(13,43,133,0.14)] bg-[#F4F7FD] px-3.5 py-[7px] font-fxbody text-sm text-[#334155]">{chip}</span>)}
                  </div>
                </div>
                <div className="flex min-w-[250px] flex-col gap-4 pt-1.5">
                  {[
                    { icon: BriefcaseIcon, value: departmentName, label: 'Preferred department' },
                    { icon: AcademicCapIcon, value: candidate.highest_qualification, label: 'Highest qualification' },
                  ].map(({ icon: Icon, value, label }) => (
                    <div key={label} className="flex items-center gap-3.5">
                      <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-[#F4F7FD] text-[#0D2B85]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <span><b className={`block font-fx text-base font-semibold ${NAVY}`}>{value || '—'}</b><small className="mt-0.5 block font-fxbody text-[13px] text-[#64748B]">{label}</small></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Appear>
        </div>
      </section>

      <div className="mx-auto max-w-[1168px] px-6 pb-[110px] pt-16">
        <section id="profile-details" aria-labelledby="profile-details-title" className="mb-20 scroll-mt-[110px]">
          <SectionHead
            title="My"
            accent="Details"
            text="This is where you can manage your profile. Take a moment to review your details and update anything that has changed."
            right={!editing ? <button type="button" className={PRIMARY_BTN} onClick={() => setEditing(true)}><PencilSquareIcon className="h-4 w-4" aria-hidden="true" /> Edit</button> : null}
          />
          <span id="profile-details-title" className="sr-only">My Details</span>
          <div className={`${CARD} p-[34px] max-[640px]:p-5`}>
            {editing ? (
              <>
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <PhotoUploader name={candidate.name} src={candidate.avatar_url} onUpload={uploadPhoto} onRemove={removePhoto} />
                  <p className="m-0 font-fxbody text-sm text-[#64748B]">Add a clear photo of your face. JPG, PNG or WebP, up to 4 MB. Recruiters see it next to your applications.</p>
                </div>
                    <form className="grid gap-x-6 gap-y-4 md:grid-cols-2" onSubmit={form.handleSubmit((values) => save.mutate(values), focusFirstError)} noValidate>
                      <FormField id="name" label="Name" required error={form.formState.errors.name?.message}>
                        <Input id="name" invalid={Boolean(form.formState.errors.name)} {...form.register('name')} />
                      </FormField>
                      <FormField id="email" label="Email">
                        <Input id="email" value={candidate.email} readOnly />
                      </FormField>
                      <FormField id="date_of_birth" label="Date of birth" required error={form.formState.errors.date_of_birth?.message}>
                        {({ describedBy }) => (
                          <Controller control={form.control} name="date_of_birth" render={({ field }) => (
                            <DateInput id="date_of_birth" max={todayIso()} value={field.value} onChange={field.onChange} invalid={Boolean(form.formState.errors.date_of_birth)} describedBy={describedBy} />
                          )} />
                        )}
                      </FormField>
                      <FormField id="phone" label="Phone" required error={form.formState.errors.phone?.message}>
                        {({ describedBy }) => (
                          <Controller control={form.control} name="phone" render={({ field }) => (
                            <PhoneInput id="phone" value={field.value} onChange={field.onChange} invalid={Boolean(form.formState.errors.phone)} describedBy={describedBy} />
                          )} />
                        )}
                      </FormField>
                      <FormField id="location" label="Location" required error={form.formState.errors.location?.message}>
                        <Input id="location" placeholder="City, Country" invalid={Boolean(form.formState.errors.location)} {...form.register('location')} />
                      </FormField>
                      <FormField id="gender" label="Gender" required error={form.formState.errors.gender?.message}>
                        {({ describedBy }) => (
                          <Controller control={form.control} name="gender" render={({ field }) => (
                            <Select id="gender" value={field.value} onChange={field.onChange} options={GENDER_OPTIONS} placeholder="Choose" invalid={Boolean(form.formState.errors.gender)} describedBy={describedBy} />
                          )} />
                        )}
                      </FormField>
                      <FormField id="highest_qualification" label="Highest qualification" required error={form.formState.errors.highest_qualification?.message}>
                        <Input id="highest_qualification" invalid={Boolean(form.formState.errors.highest_qualification)} {...form.register('highest_qualification')} />
                      </FormField>
                      <FormField id="preferred_department_id" label="Preferred department" required error={form.formState.errors.preferred_department_id?.message}>
                        {({ describedBy }) => (
                          <Controller control={form.control} name="preferred_department_id" render={({ field }) => (
                            <Select id="preferred_department_id" value={field.value} onChange={field.onChange} options={departments} placeholder="Choose a department" invalid={Boolean(form.formState.errors.preferred_department_id)} describedBy={describedBy} />
                          )} />
                        )}
                      </FormField>
                      <FormField id="years_experience" label="Years of experience" required error={form.formState.errors.years_experience?.message}>
                        <Input id="years_experience" type="number" min="0" step="0.1" invalid={Boolean(form.formState.errors.years_experience)} {...form.register('years_experience', { valueAsNumber: true })} />
                      </FormField>
                      <FormField id="current_ctc" label="Current CTC" required error={form.formState.errors.current_ctc?.message}>
                        <Input id="current_ctc" type="number" min="0" step="1" invalid={Boolean(form.formState.errors.current_ctc)} {...form.register('current_ctc', { valueAsNumber: true })} />
                      </FormField>
                      <FormField id="expected_ctc" label="Expected CTC" required error={form.formState.errors.expected_ctc?.message}>
                        <Input id="expected_ctc" type="number" min="0" step="1" invalid={Boolean(form.formState.errors.expected_ctc)} {...form.register('expected_ctc', { valueAsNumber: true })} />
                      </FormField>
                      <FormField id="linkedin_url" label="LinkedIn URL" error={form.formState.errors.linkedin_url?.message}>
                        <Input id="linkedin_url" type="url" invalid={Boolean(form.formState.errors.linkedin_url)} {...form.register('linkedin_url')} />
                      </FormField>
                      <FormField id="portfolio_url" label="Portfolio URL" error={form.formState.errors.portfolio_url?.message}>
                        <Input id="portfolio_url" type="url" invalid={Boolean(form.formState.errors.portfolio_url)} {...form.register('portfolio_url')} />
                      </FormField>
                      <div className="flex flex-wrap gap-3 md:col-span-2">
                        <Button type="submit" loading={save.isPending}>Save changes</Button>
                        <Button type="button" variant="secondary" onClick={cancelEdit}>Cancel</Button>
                      </div>
                    </form>
              </>
            ) : (
              <dl className="m-0 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                <Detail label="Full name" value={candidate.name} />
                <Detail label="Email ID" value={candidate.email} />
                <Detail label="Phone number" value={candidate.phone} />
                <Detail label="Gender" value={candidate.gender ? candidate.gender.charAt(0).toUpperCase() + candidate.gender.slice(1) : ""} />
                <Detail label="Date of birth" value={candidate.date_of_birth ? formatDate(candidate.date_of_birth) : ''} />
                <Detail label="Location" value={candidate.location} />
                <Detail label="Highest qualification" value={candidate.highest_qualification} />
                <Detail label="Preferred department" value={departmentName} />
                <Detail label="Years of experience" value={years !== null && years !== undefined && years !== '' ? String(years) : ''} />
                <Detail label="Current CTC" value={candidate.current_ctc ? String(candidate.current_ctc) : ''} />
                <Detail label="Expected CTC" value={candidate.expected_ctc ? String(candidate.expected_ctc) : ''} />
                <Detail label="LinkedIn" value={candidate.linkedin_url ? <a className="text-[#0D2B85] underline-offset-2 hover:text-[#0097FC] hover:underline" href={candidate.linkedin_url} target="_blank" rel="noreferrer noopener">{candidate.linkedin_url}</a> : ''} />
                <Detail label="Portfolio" value={candidate.portfolio_url ? <a className="text-[#0D2B85] underline-offset-2 hover:text-[#0097FC] hover:underline" href={candidate.portfolio_url} target="_blank" rel="noreferrer noopener">{candidate.portfolio_url}</a> : ''} />
              </dl>
            )}

            <div className="mt-7 border-t border-[rgba(13,43,133,0.14)] pt-[26px]">
              <p className="m-0 mb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#64748B]">Resume</p>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F4F7FD] px-[18px] py-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0D2B85]"><DocumentTextIcon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className={`block truncate font-fx text-base font-semibold ${NAVY}`}>{candidate.resume_original_name || 'No resume uploaded'}</span>
                    <span className="block font-fxbody text-[13px] text-[#64748B]">{candidate.has_resume ? 'Your current resume' : 'PDF or DOCX, up to 5 MB'}</span>
                  </span>
                </div>
                {candidate.has_resume ? <a className={LINK_BTN} href={`${apiUrl}/api/v1/candidate/profile/resume`} target="_blank" rel="noreferrer noopener">View Resume</a> : null}
              </div>
              <div className="mt-4">
                <FileUpload id="profile-resume" file={resumeFile} existingName={candidate.resume_original_name} onChange={(file) => resumeForm.setValue('resume', file)} />
                <div className="mt-3"><Button type="button" variant="secondary" loading={upload.isPending} disabled={!resumeFile} onClick={() => upload.mutate(resumeForm.getValues('resume'))}>{candidate.has_resume ? 'Replace Resume' : 'Upload Resume'}</Button></div>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="profile-alerts" className="mb-20">
          <SectionHead title="Email" accent="Preferences" text="Choose whether we email you about new roles that may suit you." />
          <span id="profile-alerts" className="sr-only">Email Preferences</span>
          <div className={`${CARD} flex items-center justify-between gap-6 p-[26px] max-[640px]:p-5`}>
            <div>
              <h3 className="m-0 font-fx text-lg font-semibold text-[#071A55]">Job alerts</h3>
              <p className="m-0 mt-1 font-fxbody text-[15px] text-[#64748B]">Email me about new roles from the Infolks Group talent community.</p>
            </div>
            <button type="button" role="switch" aria-checked={Boolean(candidate.talent_subscribed)} aria-label="Job alerts" disabled={alerts.isPending} onClick={() => alerts.mutate(!candidate.talent_subscribed)} className={`relative h-[30px] w-[52px] shrink-0 rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] focus-visible:ring-offset-2 ${candidate.talent_subscribed ? 'bg-[#0097FC]' : 'bg-[#CBD5E1]'}`}>
              <span className={`absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-transform duration-300 ease-fx ${candidate.talent_subscribed ? 'translate-x-[22px]' : ''}`} />
            </button>
          </div>
        </section>

        <section aria-labelledby="profile-apps">
          <SectionHead
            title="My"
            accent="Applications"
            text="Every role you've applied for, with its latest status."
            right={appTotal > appItems.length ? <Link to="/my-applications" viewTransition className={LINK_BTN}>View all {appTotal} <ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></Link> : null}
          />
          <span id="profile-apps" className="sr-only">My Applications</span>
          {applications.isLoading ? <div className="flex flex-col gap-3"><Skeleton className="h-24" /><Skeleton className="h-24" /></div> : null}
          {applications.isSuccess && appItems.length === 0 ? (
            <div className={`${CARD} px-6 py-12 text-center`}>
              <p className="m-0 font-fx text-xl font-semibold text-[#0D2B85]">No applications yet</p>
              <p className="m-0 mb-5 mt-2 font-fxbody text-base text-[#334155]">When you apply for a role, it shows up here.</p>
              <Link to="/jobs" className={PRIMARY_BTN}>Browse open roles</Link>
            </div>
          ) : null}
          <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
            {appItems.map((application, index) => (
              <Appear as="li" key={application.public_id} delay={Math.min(index, 5) * 0.06} y={20} duration={0.6}>
                <Link to={`/my-applications/${application.public_id}`} viewTransition className={`${CARD} group flex items-center gap-4 p-5 transition duration-[350ms] ease-fx hover:-translate-y-[3px] hover:border-[#0097FC]/45 hover:shadow-[0_24px_50px_-30px_rgba(13,43,133,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]`}>
                  <EntityLogo entity={application.entity} className="shrink-0 self-start rounded-2xl sm:self-center" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h3 className="m-0 font-fx text-lg font-semibold text-[#071A55] transition group-hover:text-[#0D2B85]">{application.role}</h3>
                      <StatusBadge status={application.status} />
                    </div>
                    <p className="m-0 mt-1 font-fxbody text-sm text-[#64748B]">{application.entity?.name ? `${application.entity.name} · ` : ''}Applied {formatDate(application.applied_at)}</p>
                  </div>
                  <ArrowRightIcon className="h-5 w-5 shrink-0 text-[#0D2B85] transition duration-300 group-hover:translate-x-1 group-hover:text-[#0097FC]" aria-hidden="true" />
                </Link>
              </Appear>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
