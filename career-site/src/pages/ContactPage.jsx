import { useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { CheckCircleIcon, EnvelopeIcon, MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline'
import { client, ensureCsrf } from '@shared/api/createClient'
import { applyApiErrors } from '@shared/lib/formErrors'
import { Button } from '@shared/ui/Button'
import { FormField } from '@shared/ui/FormField'
import { Input, Textarea } from '@shared/ui/Input'
import { Reveal } from '@shared/ui/Motion'
import { HeroLink, PageHero } from '../features/pages/PageHero'
import { useContentPage } from '../features/pages/useContentPage'

const topics = [
  { value: 'careers', label: 'Careers and roles' },
  { value: 'application', label: 'My application' },
  { value: 'partnership', label: 'Partnership or media' },
  { value: 'other', label: 'Something else' },
]

function Detail({ icon: Icon, label, children }) {
  return (
    <li className="flex items-start gap-4 rounded-2xl border border-border bg-white p-4 shadow-card">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700" aria-hidden="true"><Icon className="h-5 w-5" /></span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        <div className="mt-0.5 break-words font-medium text-ink">{children}</div>
      </div>
    </li>
  )
}

/** Contact us: how to reach the group, and a short form that goes to the HR contact address. */
export function ContactPage() {
  const { data, state } = useContentPage('Contact us · Infolks Group')
  const form = useForm({ defaultValues: { name: '', email: '', phone: '', topic: 'careers', message: '', company_website: '' } })
  const { register, handleSubmit, formState: { errors } } = form

  const mutation = useMutation({
    mutationFn: async (values) => {
      await ensureCsrf()
      const { data: result } = await client.post('/api/v1/public/contact', values)
      return result
    },
    onError: (error) => applyApiErrors(error, form.setError),
  })

  useEffect(() => {
    const first = Object.keys(errors)[0]
    if (first) form.setFocus(first)
  }, [errors, form])

  if (state) return state
  const footer = data.footer ?? {}
  const entities = (data.entities ?? []).filter((entity) => entity.website_url)

  return (
    <>
      <PageHero crumb="Contact us" eyebrow="Get in touch" title="We would love to hear from you" intro="Questions about a role, your application or working with us? Send a message and the right team will reply.">
        <HeroLink to="/jobs" secondary>Browse open roles</HeroLink>
      </PageHero>

      <section className="bg-brand-50 py-16 md:py-20" aria-label="Contact details and form">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] 2xl:max-w-7xl">
          <Reveal>
            <ul className="flex flex-col gap-3">
              {footer.contact_email ? <Detail icon={EnvelopeIcon} label="Email"><a className="text-brand-700 hover:underline" href={`mailto:${footer.contact_email}`}>{footer.contact_email}</a></Detail> : null}
              {footer.contact_phone ? <Detail icon={PhoneIcon} label="Phone"><a className="hover:underline" href={`tel:${footer.contact_phone.replace(/\s+/g, '')}`}>{footer.contact_phone}</a></Detail> : null}
              {footer.address ? <Detail icon={MapPinIcon} label="Address"><span className="whitespace-pre-line">{footer.address}</span></Detail> : null}
              {!footer.contact_email && !footer.contact_phone && !footer.address ? (
                <li className="rounded-2xl border border-border bg-white p-4 text-muted shadow-card">Contact details are added in Website Content. Until then, use the form.</li>
              ) : null}
            </ul>
            {entities.length ? (
              <div className="mt-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Our companies</h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {entities.map((entity) => (
                    <li key={entity.slug}>
                      <a href={entity.website_url} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center rounded-full border border-border bg-white px-4 text-sm font-medium text-brand-700 transition hover:bg-brand-50">
                        {entity.name}<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>

          <Reveal>
            <div className="rounded-[1.75rem] border border-white bg-white p-6 shadow-lift sm:p-8">
              {mutation.data ? (
                <div role="status" className="flex flex-col items-start gap-4 py-6">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal text-white"><CheckCircleIcon className="h-8 w-8" aria-hidden="true" /></span>
                  <h2 className="font-display text-2xl font-semibold text-ink">Message sent</h2>
                  <p className="text-text">{mutation.data.message}</p>
                  <Button variant="secondary" onClick={() => { mutation.reset(); form.reset() }}>Send another message</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate className="grid gap-4 sm:grid-cols-2">
                  <h2 className="font-display text-2xl font-semibold text-ink sm:col-span-2">Send us a message</h2>
                  <FormField id="contact-name" label="Your name" required error={errors.name?.message}>
                    {({ describedBy }) => <Input id="contact-name" autoComplete="name" invalid={Boolean(errors.name)} aria-describedby={describedBy} {...register('name', { required: 'Tell us your name.', minLength: { value: 2, message: 'Tell us your name.' } })} />}
                  </FormField>
                  <FormField id="contact-email" label="Email" required error={errors.email?.message}>
                    {({ describedBy }) => <Input id="contact-email" type="email" autoComplete="email" invalid={Boolean(errors.email)} aria-describedby={describedBy} {...register('email', { required: 'Enter your email address.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } })} />}
                  </FormField>
                  <FormField id="contact-phone" label="Phone (optional)" hint="With country code, e.g. +91 98470 12345" error={errors.phone?.message}>
                    {({ describedBy }) => <Input id="contact-phone" type="tel" autoComplete="tel" invalid={Boolean(errors.phone)} aria-describedby={describedBy} {...register('phone')} />}
                  </FormField>
                  <FormField id="contact-topic" label="About" required error={errors.topic?.message}>
                    {({ describedBy }) => (
                      <select id="contact-topic" aria-describedby={describedBy} className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-text shadow-sm focus:border-brand-500 focus:ring-brand-500" {...register('topic')}>
                        {topics.map((topic) => <option key={topic.value} value={topic.value}>{topic.label}</option>)}
                      </select>
                    )}
                  </FormField>
                  <div className="sm:col-span-2">
                    <FormField id="contact-message" label="Message" required error={errors.message?.message}>
                      {({ describedBy }) => <Textarea id="contact-message" rows={6} invalid={Boolean(errors.message)} aria-describedby={describedBy} {...register('message', { required: 'Write your message.', minLength: { value: 10, message: 'Write a little more so we can help (at least 10 characters).' }, maxLength: { value: 2000, message: 'Keep the message under 2000 characters.' } })} />}
                    </FormField>
                  </div>
                  {/* Hidden from people; bots tend to fill it in. */}
                  <div className="absolute -left-[9999px]" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input id="contact-website" tabIndex={-1} autoComplete="off" {...register('company_website')} />
                  </div>
                  {mutation.isError && !Object.keys(errors).length ? <p className="text-sm text-danger sm:col-span-2" role="alert">{mutation.error?.message || 'The message could not be sent. Please try again.'}</p> : null}
                  <div className="sm:col-span-2">
                    <Button type="submit" loading={mutation.isPending}>Send message</Button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
