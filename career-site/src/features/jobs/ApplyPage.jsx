import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { client, ensureCsrf } from '@shared/api/createClient'
import { applyApiErrors, focusFirstError, toFormData } from '@shared/lib/formErrors'
import { useUnsavedChanges } from '@shared/hooks/useUnsavedChanges'
import { jobApplySchema, GENDER_OPTIONS } from '@shared/validation/candidate'
import { ArrowRightIcon, BriefcaseIcon, BuildingOffice2Icon, CheckCircleIcon, MapPinIcon } from '@heroicons/react/24/outline'
import { Checkbox, Input } from '@shared/ui/Input'
import { FileUpload } from '@shared/ui/FileUpload'
import { FormField } from '@shared/ui/FormField'
import { PhoneInput } from '@shared/ui/PhoneInput'
import { Select } from '@shared/ui/Select'
import { Skeleton } from '@shared/ui/Skeleton'
import { useToast } from '@shared/ui/Toast'
import { useCandidateAuth } from '../auth/AuthProvider'
import { startGoogleSignIn } from '../auth/api'
import { fetchPublicJob, publicIdFromParam } from './api'
import { CARD, GHOST_BTN, LABEL, PRIMARY_BTN, PageBand, PageBody, PageMessage } from '../framer/account/AccountUi'

const SIGNIN_NEXT = ['Our HR team reviews your application', 'Skill test', 'HR round', 'Final result and orientation']


export function ApplyPage() {
  const { jobRef } = useParams()
  const [params] = useSearchParams()
  const publicId = publicIdFromParam(jobRef)
  const { candidate, loading } = useCandidateAuth()
  const jobQuery = useQuery({
    queryKey: ['public-job', publicId, null],
    queryFn: () => fetchPublicJob(publicId),
    enabled: Boolean(publicId),
  })

  if (loading || jobQuery.isLoading) {
    return <div className="mx-auto max-w-[1168px] px-6 pb-20 pt-[170px]"><Skeleton className="h-64" /></div>
  }
  if (!publicId || jobQuery.isError) {
    return <PageMessage eyebrow="Careers at Infolks Group" title="This role is not open" accent="for applications"><p className="m-0 font-fxbody text-base text-[#334155]">The role may have closed or the link may be wrong.</p><Link className={`${PRIMARY_BTN} mt-6`} to="/jobs">See open roles</Link></PageMessage>
  }
  if (!candidate) {
    return (
      <PageMessage eyebrow="Careers at Infolks Group" title="Sign in" accent="to apply">
        <p className="m-0 font-fxbody text-base text-[#334155]">Sign in with your Google account to apply for <b className="text-[#071A55]">{jobQuery.data?.title}</b>. Your details are saved, so you only fill them in once.</p>
        <button type="button" className={`${PRIMARY_BTN} mt-6`} onClick={() => startGoogleSignIn(`/jobs/${publicId}/apply${params.get('src') ? `?src=${params.get('src')}` : ''}`)}>Sign in with Google</button>
      </PageMessage>
    )
  }

  const job = jobQuery.data
  if (job?.eligibility && job.eligibility.eligible === false) {
    return (
      <PageMessage eyebrow={job.entity?.name || 'Careers at Infolks Group'} title={job.title}>
        <p className="m-0 font-fxbody text-base text-[#334155]" role="status">{job.eligibility.message}</p>
        <Link className={`${GHOST_BTN} mt-6`} to={job.path}>Back to the role</Link>
      </PageMessage>
    )
  }

  return <ApplyForm job={job} candidate={candidate} src={params.get('src') || ''} />
}

function ApplyForm({ job, candidate, src }) {
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [submitted, setSubmitted] = useState(false)
  const schema = useMemo(() => jobApplySchema(Boolean(candidate.has_resume)), [candidate.has_resume])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: candidate.name || '',
      phone: candidate.phone || '',
      location: candidate.location || '',
      gender: candidate.gender || '',
      years_experience: candidate.years_experience ?? '',
      current_ctc: candidate.current_ctc ?? '',
      expected_ctc: candidate.expected_ctc ?? '',
      reference_id: '',
      resume: null,
      linkedin_url: candidate.linkedin_url || '',
      portfolio_url: candidate.portfolio_url || '',
      save_to_profile: false,
    },
  })
  const leaveDialog = useUnsavedChanges(form.formState.isDirty && !submitted)

  const mutation = useMutation({
    mutationFn: async (values) => {
      const body = await toFormData({ ...values, src }, values.resume)
      await ensureCsrf()
      const { data } = await client.post(`/api/v1/candidate/jobs/${job.public_id}/apply`, body)
      return data
    },
    onSuccess: (data) => {
      setSubmitted(true)
      toast.push({ tone: 'success', message: data.message })
      queryClient.invalidateQueries({ queryKey: ['candidate-applications'] })
      queryClient.invalidateQueries({ queryKey: ['candidate'] })
      navigate('/profile', { replace: true, state: { applied: job.title } })
    },
    onError: (error) => applyApiErrors(error, form.setError),
  })

  return (
    <>
      <PageBand eyebrow={job.entity?.name || 'Careers at Infolks Group'} title="Apply for" accent={job.title}>
        {job.location ? <span className="inline-flex items-center gap-2"><MapPinIcon className="h-5 w-5 text-[#7FD0FF]" aria-hidden="true" />{job.location}</span> : null}
        {job.department?.name ? <span className="inline-flex items-center gap-2"><BuildingOffice2Icon className="h-5 w-5 text-[#7FD0FF]" aria-hidden="true" />{job.department.name}</span> : null}
        {job.level?.label ? <span className="inline-flex items-center gap-2"><BriefcaseIcon className="h-5 w-5 text-[#7FD0FF]" aria-hidden="true" />{job.level.label}</span> : null}
      </PageBand>
      <PageBody>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form className={`${CARD} p-[34px] max-[640px]:p-5`} onSubmit={form.handleSubmit((values) => mutation.mutate(values), focusFirstError)} noValidate>
            <h2 className="m-0 font-fx text-[clamp(26px,2.2vw,32px)] font-bold leading-[1.1] tracking-[-0.03em] text-[#0D2B85]">Your <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">details</span></h2>
            <p className="m-0 mb-6 mt-2 font-fxbody text-base leading-[1.6] text-[#334155]">We filled in what we already know from your profile. Check it and add what is missing.</p>
            {mutation.error ? <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-danger" role="alert">{mutation.error.message}</p> : null}
            <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
          <FormField id="name" label="Name" required error={form.formState.errors.name?.message}>
            <Input id="name" invalid={Boolean(form.formState.errors.name)} {...form.register('name')} />
          </FormField>
          <FormField id="email" label="Email">
            <Input id="email" value={candidate.email} readOnly />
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
          <FormField id="years_experience" label="Years of experience" required error={form.formState.errors.years_experience?.message}>
            <Input id="years_experience" type="number" min="0" step="0.1" invalid={Boolean(form.formState.errors.years_experience)} {...form.register('years_experience', { valueAsNumber: true })} />
          </FormField>
          <FormField id="current_ctc" label="Current CTC" required error={form.formState.errors.current_ctc?.message}>
            <Input id="current_ctc" type="number" min="0" step="1" invalid={Boolean(form.formState.errors.current_ctc)} {...form.register('current_ctc', { valueAsNumber: true })} />
          </FormField>
          <FormField id="expected_ctc" label="Expected CTC" required error={form.formState.errors.expected_ctc?.message}>
            <Input id="expected_ctc" type="number" min="0" step="1" invalid={Boolean(form.formState.errors.expected_ctc)} {...form.register('expected_ctc', { valueAsNumber: true })} />
          </FormField>
          <FormField id="reference_id" label="Reference ID" error={form.formState.errors.reference_id?.message}>
            <Input id="reference_id" {...form.register('reference_id')} />
          </FormField>
          <div className="md:col-span-2"><FormField id="resume" label="Resume" required={!candidate.has_resume} error={form.formState.errors.resume?.message}>
            {({ describedBy }) => (
              <Controller control={form.control} name="resume" render={({ field }) => (
                <FileUpload id="resume" file={field.value} existingName={candidate.resume_original_name} onChange={field.onChange} invalid={Boolean(form.formState.errors.resume)} describedBy={describedBy} />
              )} />
            )}
          </FormField></div>
          <FormField id="linkedin_url" label="LinkedIn URL" error={form.formState.errors.linkedin_url?.message}>
            <Input id="linkedin_url" type="url" placeholder="https://" invalid={Boolean(form.formState.errors.linkedin_url)} {...form.register('linkedin_url')} />
          </FormField>
          <FormField id="portfolio_url" label="Portfolio URL" error={form.formState.errors.portfolio_url?.message}>
            <Input id="portfolio_url" type="url" placeholder="https://" invalid={Boolean(form.formState.errors.portfolio_url)} {...form.register('portfolio_url')} />
          </FormField>
            </div>
            <div className="mt-6 border-t border-[rgba(13,43,133,0.14)] pt-6">
              <Checkbox label="Save these changes to my profile" {...form.register('save_to_profile')} />
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="submit" className={PRIMARY_BTN} disabled={mutation.isPending}>{mutation.isPending ? 'Submitting…' : 'Submit application'}<ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></button>
                <Link className={GHOST_BTN} to={job.path}>Back to the role</Link>
              </div>
            </div>
          </form>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-[120px]" aria-label="What happens next">
            <div className={`${CARD} p-7`}>
              <p className={`m-0 ${LABEL}`}>Applying as</p>
              <p className="m-0 mt-2 font-fx text-lg font-semibold text-[#071A55]">{candidate.name}</p>
              <p className="m-0 break-words font-fxbody text-sm text-[#64748B]">{candidate.email}</p>
            </div>
            <div className="rounded-3xl bg-[#0D2B85] p-7 text-white">
              <p className="m-0 font-mono text-[11px] uppercase tracking-[0.1em] text-[#7FD0FF]">What happens next</p>
              <ol className="m-0 mt-4 flex list-none flex-col gap-3.5 p-0">
                {SIGNIN_NEXT.map((item, index) => (
                  <li key={item} className="flex items-center gap-3 font-fxbody text-[15px] text-white/90">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 font-fx text-[13px] font-semibold">{index + 1}</span>
                    {item}
                  </li>
                ))}
              </ol>
              <p className="m-0 mt-5 flex items-start gap-2 font-fxbody text-[13px] leading-[1.5] text-white/70"><CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#7FD0FF]" aria-hidden="true" />You will get an email at each step, and can follow it under My Applications.</p>
            </div>
          </aside>
        </div>
      </PageBody>
      {leaveDialog}
    </>
  )
}
