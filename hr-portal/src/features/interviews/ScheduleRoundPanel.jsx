import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@shared/ui/Button'
import { DateInput } from '@shared/ui/DateInput'
import { todayIso } from '@shared/lib/formatDate'
import { FormField } from '@shared/ui/FormField'
import { Input } from '@shared/ui/Input'
import { SlideOver } from '@shared/ui/Modal'
import { Select } from '@shared/ui/Select'
import { useToast } from '@shared/ui/Toast'
import { applyApiErrors } from '@shared/lib/formErrors'
import { fromRound, interviewRoundSchema, toRoundPayload } from '@shared/validation/interview'
import { fetchHrMeta } from '../applications/api'
import { scheduleRound, updateRound } from './api'

const durations = [15, 30, 45, 60, 90, 120].map((minutes) => ({ value: String(minutes), label: `${minutes} minutes` }))

/**
 * Slide-over form to schedule a new round (pass `application`) or reschedule one (pass `round`).
 */
export function ScheduleRoundPanel({ open, onClose, application, round, applications, skipped = [], onDone }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const meta = useQuery({ queryKey: ['hr-meta'], queryFn: fetchHrMeta, staleTime: 600_000, refetchOnMount: false })
  const form = useForm({ resolver: zodResolver(interviewRoundSchema), defaultValues: fromRound(round) })
  const values = useWatch({ control: form.control })
  const errors = form.formState.errors
  const editing = Boolean(round)
  const bulk = (Array.isArray(applications) && applications.length > 0) || skipped.length > 0
  const readyCount = applications?.length ?? 0
  // Bulk only: who could not be scheduled after the last attempt, with the server's reason.
  const [failures, setFailures] = useState([])
  const close = () => {
    setFailures([])
    onClose()
  }
  // Bulk only: start the interviews one after another instead of all at the same time.
  const [oneByOne, setOneByOne] = useState(true)

  useEffect(() => {
    if (open) form.reset(fromRound(round))
  }, [open, round, form])

  const bulkMutation = useMutation({
    mutationFn: async (payload) => {
      const start = new Date(payload.scheduled_at)
      const results = []
      for (const [index, item] of applications.entries()) {
        const at = oneByOne ? new Date(start.getTime() + index * payload.duration_minutes * 60_000) : start
        try {
          results.push({ item, ok: true, data: await scheduleRound(item.public_id, { ...payload, scheduled_at: at.toISOString() }) })
        } catch (error) {
          results.push({ item, ok: false, message: error.message })
        }
      }
      return results
    },
    onSuccess: (results) => {
      const failed = results.filter((entry) => !entry.ok)
      const done = results.length - failed.length
      if (done) toast.push({ tone: 'success', message: `${done} ${done === 1 ? 'interview' : 'interviews'} scheduled. Adding to Google Calendar…` })
      setFailures(failed.map((entry) => ({ name: entry.item.candidate?.name, message: entry.message })))
      queryClient.invalidateQueries({ queryKey: ['hr-interviews'] })
      queryClient.invalidateQueries({ queryKey: ['hr-applications'] })
      queryClient.invalidateQueries({ queryKey: ['hr-candidate'] })
      if (!failed.length) (onDone ?? onClose)()
    },
  })

  const mutation = useMutation({
    mutationFn: (payload) => (editing ? updateRound(round.public_id, payload) : scheduleRound(application.public_id, payload)),
    onSuccess: (result) => {
      toast.push({ tone: 'success', message: editing ? 'Interview rescheduled' : 'Interview scheduled. Adding it to Google Calendar…' })
      result?.warnings?.forEach((message) => toast.push({ tone: 'warning', message }))
      queryClient.invalidateQueries({ queryKey: ['hr-interviews'] })
      queryClient.invalidateQueries({ queryKey: ['hr-applications'] })
      queryClient.invalidateQueries({ queryKey: ['hr-candidate'] })
      onClose()
    },
    onError: (error) => {
      const serverErrors = { ...(error.errors ?? {}) }
      if (serverErrors.scheduled_at) serverErrors.time = serverErrors.scheduled_at
      const fieldKeys = Object.keys(serverErrors).filter((key) => key in fromRound())
      if (fieldKeys.length) {
        applyApiErrors({ ...error, errors: Object.fromEntries(fieldKeys.map((key) => [key, serverErrors[key]])) }, form.setError)
      } else {
        toast.push({ tone: 'error', message: error.message })
      }
    },
  })

  const modes = (meta.data?.enums?.interview_modes ?? []).map((item) => ({ value: item.value, label: item.label }))
  const where = values.mode === 'video' ? 'Meeting link' : values.mode === 'phone' ? 'Phone number or note' : 'Location'
  const who = application?.candidate?.name ?? round?.application?.candidate?.name

  return (
    <SlideOver open={open} onClose={close} title={editing ? 'Reschedule interview' : bulk ? (readyCount ? `Schedule ${readyCount} ${readyCount === 1 ? 'interview' : 'interviews'}` : 'Cannot schedule yet') : 'Schedule interview'}>
      <form className="flex flex-col gap-4" noValidate onSubmit={form.handleSubmit((data) => (bulk ? (setFailures([]), bulkMutation) : mutation).mutate(toRoundPayload(data)))}>
        {bulk ? (
          <div className="flex flex-col gap-3">
            {readyCount ? (
              <div className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-navy">
                <p className="font-medium">Ready to schedule ({readyCount})</p>
                <ul className="mt-1 max-h-28 list-disc overflow-y-auto pl-5 text-muted">
                  {applications.map((item) => <li key={item.public_id}>{item.candidate?.name} · {item.role}</li>)}
                </ul>
              </div>
            ) : null}
            {skipped.length ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                <p className="font-medium">{readyCount ? `Skipped (${skipped.length}), cannot be scheduled now` : `${skipped.length === 1 ? 'This application' : 'These applications'} cannot be scheduled now`}</p>
                <ul className="mt-1 max-h-40 divide-y divide-amber-200/70 overflow-y-auto">
                  {skipped.map(({ application: item, reason }) => (
                    <li key={item.public_id} className="flex flex-wrap items-center justify-between gap-x-3 py-1.5">
                      <span>{item.candidate?.name} · <span className="text-amber-800">{reason}</span></span>
                      {item.candidate?.public_id ? <Link className="font-medium text-brand-700 underline" to={`/candidates/${item.candidate.public_id}`} onClick={close}>Open</Link> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {failures.length ? (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
                <p className="font-medium">Could not schedule {failures.length}</p>
                <ul className="mt-1 list-disc pl-5">{failures.map((item) => <li key={item.name}>{item.name}: {item.message}</li>)}</ul>
              </div>
            ) : null}
          </div>
        ) : who ? (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-navy">
            {who} · {application?.role ?? round?.application?.role}
          </p>
        ) : null}
        {bulk && !readyCount ? (
          <div className="flex justify-end"><Button variant="ghost" onClick={close}>Close</Button></div>
        ) : null}
        <div className={bulk && !readyCount ? 'hidden' : 'contents'}>
        <FormField id="round_name" label="Round name" required error={errors.round_name?.message} hint="For example Technical round or HR round.">
          <Input id="round_name" {...form.register('round_name')} invalid={Boolean(errors.round_name)} />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField id="round_date" label="Date" required error={errors.date?.message}>
            <DateInput id="round_date" min={todayIso()} value={values.date} invalid={Boolean(errors.date)} onChange={(date) => form.setValue('date', date, { shouldValidate: form.formState.isSubmitted })} />
          </FormField>
          <FormField id="round_time" label="Time" required error={errors.time?.message}>
            <Input id="round_time" type="time" {...form.register('time')} invalid={Boolean(errors.time)} />
          </FormField>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField id="round_duration" label="Duration">
            <Select id="round_duration" value={values.duration_minutes} onChange={(value) => form.setValue('duration_minutes', value)} options={durations} />
          </FormField>
          <FormField id="round_mode" label="Mode" required error={errors.mode?.message}>
            <Select id="round_mode" value={values.mode} onChange={(value) => form.setValue('mode', value, { shouldValidate: form.formState.isSubmitted })} options={modes} />
          </FormField>
        </div>
        <FormField id="round_where" label={where} required={values.mode !== 'phone'} error={errors.location_or_link?.message}>
          <Input id="round_where" {...form.register('location_or_link')} invalid={Boolean(errors.location_or_link)} />
        </FormField>
        <FormField id="interviewer_name" label="Interviewer" required error={errors.interviewer_name?.message}>
          <Input id="interviewer_name" autoComplete="off" {...form.register('interviewer_name')} invalid={Boolean(errors.interviewer_name)} />
        </FormField>
        <FormField id="interviewer_email" label="Interviewer email" error={errors.interviewer_email?.message} hint="Used for the calendar event. The candidate is never emailed.">
          <Input id="interviewer_email" type="email" autoComplete="off" {...form.register('interviewer_email')} invalid={Boolean(errors.interviewer_email)} />
        </FormField>
        {bulk ? (
          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-navy">
            <input id="one-by-one" type="checkbox" className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" checked={oneByOne} onChange={(event) => setOneByOne(event.target.checked)} />
            <div>
              <label htmlFor="one-by-one" className="cursor-pointer font-medium">One after another</label>
              <p className="text-muted">The first starts at the time above and each next one follows after the duration. Untick to give everyone the same time.</p>
            </div>
          </div>
        ) : null}
        <div className="mt-2 flex justify-end gap-3">
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending || bulkMutation.isPending}>{editing ? 'Save changes' : bulk ? `Schedule ${readyCount}` : 'Schedule'}</Button>
        </div>
        </div>
      </form>
    </SlideOver>
  )
}

ScheduleRoundPanel.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  application: PropTypes.object,
  round: PropTypes.object,
  /** Bulk mode: schedule the same round for all of these applications. */
  applications: PropTypes.array,
  /** Bulk mode: selected applications that cannot be scheduled now, as { application, reason }. */
  skipped: PropTypes.array,
  onDone: PropTypes.func,
}
