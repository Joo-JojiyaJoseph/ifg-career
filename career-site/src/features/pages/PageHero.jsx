import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '@heroicons/react/20/solid'

/**
 * The banner at the top of every company page: a breadcrumb, a small eyebrow, the title and a line of intro on the
 * brand gradient. `children` holds optional buttons.
 */
export function PageHero({ eyebrow, title, intro, crumb, children }) {
  return (
    <section className="relative isolate -mt-px overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-ink text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-cyan/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-72 w-[28rem] rounded-full bg-violet/25 blur-3xl" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24 2xl:max-w-7xl">
        {crumb ? (
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-sm text-white/70">
            <Link to="/" className="rounded hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Home</Link>
            <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
            <span aria-current="page" className="font-medium text-white">{crumb}</span>
          </nav>
        ) : null}
        {eyebrow ? <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">{eyebrow}</p> : null}
        <h1 className="max-w-3xl font-display text-[clamp(2.1rem,3.4vw+1rem,3.75rem)] font-semibold leading-[1.05] tracking-tight [text-wrap:balance]">{title}</h1>
        {intro ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{intro}</p> : null}
        {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </section>
  )
}

PageHero.propTypes = {
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  intro: PropTypes.string,
  crumb: PropTypes.string,
  children: PropTypes.node,
}

const base = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white'

export function HeroLink({ to, children, secondary = false }) {
  return (
    <Link to={to} viewTransition className={`${base} ${secondary ? 'border border-white/40 text-white hover:bg-white/10' : 'bg-white text-brand-800 shadow-lg hover:bg-brand-50'}`}>
      {children}
    </Link>
  )
}

HeroLink.propTypes = { to: PropTypes.string.isRequired, children: PropTypes.node, secondary: PropTypes.bool }
