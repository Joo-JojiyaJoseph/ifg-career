import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { m } from 'framer-motion'
import { ArrowUpRightIcon, CalendarDaysIcon, CheckBadgeIcon, LockClosedIcon, SparklesIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { GroupLogo } from '@shared/ui/BrandLogo'
import { usePrefersReducedMotion } from '@shared/ui/motionPresets'

const entities = ['Infolks', 'Webfolks', 'Dataways', 'Medrays']
// Free Unsplash photo (Vitaly Gariev, Unsplash License). If it can't load, the blue gradient shows on its own.
const LOGIN_PHOTO = 'https://images.unsplash.com/photo-1758518730384-be3d205838e8?auto=format&fit=crop&w=1400&q=80'
const careersUrl = import.meta.env.VITE_CAREERS_URL ?? '/'

const stages = [
  { label: 'Applied', value: 210, width: '100%' },
  { label: 'Shortlisted', value: 57, width: '46%' },
  { label: 'Interview', value: 40, width: '34%' },
  { label: 'Selected', value: 22, width: '20%' },
]

/** A floating glass card on the artwork side; drifts gently so the page feels alive. */
function Float({ className = '', delay = 0, drift = 10, children }) {
  const reduced = usePrefersReducedMotion()
  return (
    <m.div
      initial={reduced ? false : { opacity: 0, y: 30, scale: 0.95 }}
      animate={reduced ? undefined : { opacity: 1, y: [0, -drift, 0], scale: 1 }}
      transition={{ opacity: { duration: 0.6, delay }, scale: { duration: 0.6, delay }, y: { duration: 6 + delay * 3, repeat: Infinity, ease: 'easeInOut', delay } }}
      className={`rounded-2xl border border-white/20 bg-white/[0.1] p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] backdrop-blur-xl ${className}`}
    >
      {children}
    </m.div>
  )
}

/**
 * Sign-in, password reset and two-factor screens.
 * Split screen: an animated blue-to-black showcase of the portal on the left (laptops and up) and a clean white form
 * on the right. Phones and tablets get the form alone with a compact brand header.
 */
export function AuthLayout() {
  const reduced = usePrefersReducedMotion()
  const [photoFailed, setPhotoFailed] = useState(false)
  // The sign-in screens run a further 5% smaller than the rest of the portal (95% -> 90% of the browser size).
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.fontSize
    root.style.fontSize = '90%'
    return () => {
      root.style.fontSize = previous
    }
  }, [])
  const rise = (delay = 0) => (reduced ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] } })

  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="relative isolate hidden overflow-hidden bg-gradient-to-br from-[#060A16] via-[#0A2260] to-[#1565D8] p-10 text-white lg:flex lg:flex-col xl:p-14" aria-label="About the HR portal">
        {photoFailed ? null : (
          <>
            <img src={LOGIN_PHOTO} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" onError={() => setPhotoFailed(true)} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050B1F] via-[#0A2A8C]/70 to-[#0F52D6]/55" aria-hidden="true" />
          </>
        )}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_75%)]" aria-hidden="true" />
        <m.div className="absolute -left-24 top-1/4 -z-10 h-96 w-96 rounded-full bg-brand-400/30 blur-3xl" animate={reduced ? undefined : { scale: [1, 1.2, 1], opacity: [0.5, 0.85, 0.5] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true" />
        <m.div className="absolute -bottom-32 right-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-300/25 blur-3xl" animate={reduced ? undefined : { scale: [1.1, 0.95, 1.1] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true" />

        <m.div {...rise(0)}>
          <GroupLogo tone="dark" size="xl" />
        </m.div>

        <div className="mt-auto max-w-lg pt-12">
          <m.p {...rise(0.1)} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ring-1 ring-white/20 backdrop-blur">
            <SparklesIcon className="h-4 w-4 text-sky-200" aria-hidden="true" /> HR Portal
          </m.p>
          <m.h1 {...rise(0.18)} className="mt-5 font-display text-[clamp(2.4rem,2.4vw+1.2rem,3.6rem)] font-semibold leading-[1.05] tracking-tight">
            Hire great people,{' '}
            <span className="bg-gradient-to-r from-sky-200 via-white to-sky-200 bg-clip-text text-transparent">faster.</span>
          </m.h1>
          <m.p {...rise(0.26)} className="mt-4 max-w-md text-lg leading-relaxed text-white/70">
            One simple workspace for jobs, candidates and interviews across Infolks Group.
          </m.p>
          <m.ul {...rise(0.34)} className="mt-6 flex flex-wrap gap-2" aria-label="Companies in the group">
            {entities.map((name) => (
              <li key={name} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/15">{name}</li>
            ))}
          </m.ul>
        </div>

        {/* Floating product previews */}
        <Float className="absolute right-10 top-28 w-64 xl:right-16" delay={0.2} drift={9}>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60"><UserGroupIcon className="h-4 w-4" aria-hidden="true" /> Hiring pipeline</p>
          <ul className="mt-3 space-y-2.5">
            {stages.map((stage, index) => (
              <li key={stage.label}>
                <div className="flex justify-between text-xs"><span className="text-white/80">{stage.label}</span><span className="font-semibold">{stage.value}</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <m.div className="h-full rounded-full bg-gradient-to-r from-sky-300 to-white" initial={reduced ? false : { width: 0 }} animate={{ width: stage.width }} transition={{ delay: 0.7 + index * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
                </div>
              </li>
            ))}
          </ul>
        </Float>
        <Float className="absolute right-32 top-[21rem] w-60 xl:right-44" delay={0.5} drift={12}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-700"><CalendarDaysIcon className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <p className="text-sm font-semibold">Interview today</p>
              <p className="text-xs text-white/65">Technical round · 4:00 PM</p>
            </div>
          </div>
        </Float>
        <Float className="absolute right-6 top-[28rem] hidden w-52 [@media(min-height:820px)]:block xl:right-14" delay={0.8} drift={8}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200"><CheckBadgeIcon className="h-6 w-6" aria-hidden="true" /></span>
            <div>
              <p className="text-sm font-semibold">22 selected</p>
              <p className="text-xs text-white/65">this month</p>
            </div>
          </div>
        </Float>
      </aside>

      <main className="relative flex min-h-dvh flex-col bg-[radial-gradient(60rem_40rem_at_100%_0%,#DCE8FF,transparent),linear-gradient(180deg,#F4F8FF,#E8EFFC)] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-10">
        <header className="flex items-center justify-between py-2">
          <span />
          <a href={careersUrl} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-medium text-navy shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            Careers site <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
          </a>
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="relative w-full max-w-[28rem]">
            {/* Soft animated glow behind the card */}
            <m.div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-400/40 via-sky-300/30 to-brand-700/30 blur-2xl" animate={reduced ? undefined : { opacity: [0.55, 0.95, 0.55], scale: [1, 1.04, 1] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true" />
            <m.div
              {...rise(0.1)}
              className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_2px_4px_rgba(10,18,38,0.06),0_30px_70px_-24px_rgba(10,40,120,0.45)] sm:p-9"
            >
              {/* Animated accent bar */}
              <m.div className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#0A2A8C,#1E5FD6,#7CC4FF,#1E5FD6,#0A2A8C)] [background-size:200%_100%]" animate={reduced ? undefined : { backgroundPositionX: ['0%', '200%'] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} aria-hidden="true" />
              <div className="mb-6 flex justify-center"><GroupLogo tone="light" size="xl" /></div>
              <Outlet />
            </m.div>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
              <LockClosedIcon className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Private access for Infolks Group hiring teams
            </p>
          </div>
        </div>

        <footer className="py-3 text-center text-xs text-muted">Building Great Teams Together · © {new Date().getFullYear()} Infolks Group</footer>
      </main>
    </div>
  )
}
