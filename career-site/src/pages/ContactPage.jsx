import { useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { client, ensureCsrf } from '@shared/api/createClient'
import { applyApiErrors } from '@shared/lib/formErrors'
import { m } from 'framer-motion'
import { EASE } from '../features/framer/ease'
import { Appear, PillButton, RevealHeading, WordsRise } from '../features/framer/fx'
import { CONTACT } from '../features/framer/siteLinks'
import { img } from '../features/framer/images'
import { HERO_BG, HeroArt } from '../features/framer/HeroArt'
import { ScrollHint } from '../features/framer/jobs/JobsHero'
import { useContentPage } from '../features/pages/useContentPage'

const fieldClass = 'h-[52px] w-full rounded-xl border border-[rgba(13,43,133,0.16)] bg-[rgb(244,248,255)] px-4 font-fxbody text-base text-[rgb(13,43,133)] placeholder:text-[rgb(13,43,133)]/40 transition focus:border-[#0097FC] focus:outline-none focus:ring-2 focus:ring-[#0097FC]/30'

function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-fxbody text-sm font-semibold leading-[1.4] text-[rgb(13,43,133)]">{label}</label>
      {children}
      {error ? <p id={`${id}-error`} role="alert" className="font-fxbody text-xs text-red-600">{error}</p> : null}
    </div>
  )
}

const H2 = 'font-fx text-[clamp(2.25rem,3.73vw,56px)] font-semibold leading-[1.15] tracking-[-0.03em] text-[rgb(13,43,133)]'
const BODY = 'font-fxbody text-lg leading-[1.6] text-[rgb(51,65,100)]'

/** Connect with us, copied from the Framer design: hero, careers banner, contact cards + enquiry form (posting to the contact API), visit us. */
export function ContactPage() {
  const { data } = useContentPage('Contact us · Infolks Group')
  const form = useForm({ defaultValues: { name: '', email: '', subject: '', message: '', company_website: '' } })
  const { register, handleSubmit, formState: { errors } } = form

  const mutation = useMutation({
    mutationFn: async ({ subject, message, ...values }) => {
      await ensureCsrf()
      // The API takes a fixed topic list, so the free-text subject travels at the top of the message.
      const { data: result } = await client.post('/api/v1/public/contact', { ...values, topic: 'other', message: subject ? `Subject: ${subject}\n\n${message}` : message })
      return result
    },
    onError: (error) => applyApiErrors(error, form.setError),
  })

  useEffect(() => {
    const first = Object.keys(errors)[0]
    if (first) form.setFocus(first)
  }, [errors, form])

  const footer = data?.footer ?? {}
  const email = footer.contact_email || CONTACT.email
  const phone = footer.contact_phone || CONTACT.phone
  const address = footer.address ? String(footer.address).replace(/\n/g, ', ') : 'Infolks Tower, Mannarkkad, Kerala, India – 678583'
  const cards = [
    { label: 'Email', value: email },
    { label: 'Phone', value: phone },
    { label: 'Head Office', value: address },
    { label: 'Opening Hours', value: CONTACT.hours },
  ]
  const mapQuery = encodeURIComponent('Infolks Group, Mannarkkad, Kerala, India')

  return (
    <>
      <section className={`relative flex min-h-[max(100svh,640px)] flex-col items-center justify-center overflow-hidden ${HERO_BG} px-5 pb-[150px] pt-[140px] sm:px-10`}>
        <HeroArt />
        <div className="relative flex w-full max-w-[1120px] flex-col items-center gap-5 text-center">
          <Appear delay={0}><div className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#7FD0FF]"><span className="h-2 w-2 rounded-full bg-[#0097FC]" />Get in touch · Infolks Group</div></Appear>
          <RevealHeading as="h1" onMount parts={[{ s: 'Connect ', c: 'tracking-[-0.03em]' }, { a: 'With Us.' }]} accentClassName="text-[#0097FC]" className="font-fx text-[clamp(3rem,5.2vw,78px)] font-semibold leading-[1.15] text-white" />
          <Appear delay={0.3} className="max-w-[720px]"><p className="m-0 font-fxbody text-[clamp(1.125rem,1.47vw,22px)] leading-[1.6] text-white/85">Whether you’re exploring our services, considering a partnership, looking for career opportunities, or simply have a question, we’re here to help you connect with the right team.</p></Appear>
        </div>
        <ScrollHint label="Scroll to explore" targetId="contact-intro" />
      </section>

      <section id="contact-intro" className="flex flex-col items-center bg-[rgb(244,248,255)] px-5 py-24 sm:px-10">
        <div className="flex w-full max-w-[1120px] flex-col gap-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:gap-16">
            <div className="flex-1">
              <RevealHeading parts={[{ s: 'Ready To Be Part Of ', c: 'tracking-[-0.03em]' }, { a: 'Our Story?' }]} accentClassName="text-[#0097FC]" className={H2} />
            </div>
            <div className="flex flex-1 flex-col items-start gap-6">
              <WordsRise className="m-0 font-fxbody text-lg leading-[1.6] text-[rgb(51,65,100)]">Explore opportunities to contribute your skills, learn new things, and develop your career with Infolks Group.</WordsRise>
              <PillButton to="/jobs">Explore Careers</PillButton>
            </div>
          </div>
          <Appear y={48} duration={0.9} amount={0.2} className="h-[clamp(280px,37.3vw,560px)] w-full overflow-hidden rounded-[28px]">
            <m.img src={img('contactTeam')} alt="The Infolks Group team" className="h-full w-full object-cover" loading="lazy" decoding="async" initial={{ scale: 1.18 }} whileInView={{ scale: 1 }} whileHover={{ scale: 1.05 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.6, ease: EASE }} />
          </Appear>
        </div>
      </section>

      <section id="enquiry" className="flex flex-col items-center bg-white px-5 py-24 sm:px-10" aria-label="Contact details and enquiry form">
        <div className="grid w-full max-w-[1120px] items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start gap-5">
            <RevealHeading parts={[{ s: 'We’re Here to ', c: 'tracking-[-0.03em]' }, { a: 'Help.' }]} accentClassName="text-[#0097FC]" className={H2} />
            <WordsRise className={`m-0 ${BODY}`}>For partnerships, collaborations, business enquiries, or questions about Infolks Group as a whole, contact us directly.</WordsRise>
            <PillButton href="#enquiry-form">Send an Enquiry</PillButton>
            <ul className="m-0 grid w-full list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
              {cards.map((card, index) => (
                <Appear as="li" key={card.label} y={28} delay={index * 0.1} amount={0.2} whileHover={{ y: -6, transition: { type: 'spring', duration: 0.6, bounce: 0.1 } }} className="flex flex-col gap-1 rounded-[18px] bg-[rgb(244,248,255)] p-5">
                  <p className="m-0 font-fxbody text-sm font-semibold leading-[1.4] text-[#0097FC]">{card.label}</p>
                  <p className="m-0 break-words font-fxbody text-base leading-[1.6] text-[rgb(13,43,133)]">{card.value}</p>
                </Appear>
              ))}
            </ul>
          </div>

          <Appear id="enquiry-form" y={40} delay={0.15} amount={0.2} className="rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-30px_rgba(13,43,133,0.25)] sm:p-10">
            {mutation.data ? (
              <div role="status" className="flex flex-col items-start gap-4 py-6">
                <h2 className="m-0 font-fx text-2xl font-semibold text-[rgb(13,43,133)]">Message <span className="font-fxserif font-normal italic text-[#0097FC]">sent.</span></h2>
                <p className={`m-0 ${BODY}`}>{mutation.data.message}</p>
                <PillButton onClick={() => { mutation.reset(); form.reset() }}>Send another message</PillButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate className="flex flex-col gap-5">
                <h2 className="m-0 font-fx text-2xl font-semibold leading-[1.3] text-[rgb(13,43,133)]">Send an Enquiry</h2>
                <Field id="contact-name" label="Full name" error={errors.name?.message}>
                  <input id="contact-name" autoComplete="name" placeholder="Your name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} className={fieldClass} {...register('name', { required: 'Tell us your name.', minLength: { value: 2, message: 'Tell us your name.' } })} />
                </Field>
                <Field id="contact-email" label="Email" error={errors.email?.message}>
                  <input id="contact-email" type="email" autoComplete="email" placeholder="you@company.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} className={fieldClass} {...register('email', { required: 'Enter your email address.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } })} />
                </Field>
                <Field id="contact-subject" label="Subject" error={errors.subject?.message}>
                  <input id="contact-subject" placeholder="Partnership, services, careers…" maxLength={120} className={fieldClass} {...register('subject')} />
                </Field>
                <Field id="contact-message" label="Message" error={errors.message?.message}>
                  <textarea id="contact-message" rows={5} placeholder="How can we help?" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} className={`${fieldClass} h-32 resize-y py-3.5`} {...register('message', { required: 'Write your message.', minLength: { value: 10, message: 'Write a little more so we can help (at least 10 characters).' }, maxLength: { value: 1800, message: 'Keep the message under 1800 characters.' } })} />
                </Field>
                {/* Hidden from people; bots tend to fill it in. */}
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input id="contact-website" tabIndex={-1} autoComplete="off" {...register('company_website')} />
                </div>
                {mutation.isError && !Object.keys(errors).length ? <p className="m-0 font-fxbody text-sm text-red-600" role="alert">{mutation.error?.message || 'The message could not be sent. Please try again.'}</p> : null}
                <div><PillButton type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Sending…' : 'Send an Enquiry'}</PillButton></div>
              </form>
            )}
          </Appear>
        </div>
      </section>

      <section className="flex flex-col items-center bg-white px-5 pb-24 pt-8 sm:px-10">
        <div className="flex w-full max-w-[1120px] flex-col items-center gap-8 text-center">
          <RevealHeading parts={[{ s: 'Our Doors Are ', c: 'tracking-[-0.03em]' }, { a: 'Open.' }]} accentClassName="text-[#0097FC]" className={H2} />
          <WordsRise className={`m-0 ${BODY}`}>Infolks Group, Mannarkkad, Kerala, India</WordsRise>
          <PillButton href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer noopener">View Location</PillButton>
          <Appear y={40} scale={0.97} amount={0.2} className="h-[440px] w-full overflow-hidden rounded-[28px] bg-[rgb(244,248,255)]">
            <iframe title="Infolks Group on the map" src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </Appear>
        </div>
      </section>
    </>
  )
}
