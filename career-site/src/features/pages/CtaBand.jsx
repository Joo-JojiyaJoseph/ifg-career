import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import { Reveal } from '@shared/ui/Motion'

/** A closing call to action shown at the bottom of the company pages. */
export function CtaBand({ title, body, to = '/career', label = 'See careers', secondaryTo = '/jobs', secondaryLabel = 'Browse open roles' }) {
  return (
    <section className="bg-white py-16 md:py-20" aria-label="Next step">
      <Reveal className="mx-auto max-w-5xl px-4">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-ink px-6 py-12 text-center text-white shadow-lift sm:px-12">
          <div className="pointer-events-none absolute -left-16 -top-16 -z-10 h-56 w-56 rounded-full bg-cyan/30 blur-3xl" aria-hidden="true" />
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold leading-tight [text-wrap:balance] sm:text-4xl">{title}</h2>
          {body ? <p className="mx-auto mt-3 max-w-xl text-white/80">{body}</p> : null}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to={to} viewTransition className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-800 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-50">
              {label}
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
            {secondaryTo ? (
              <Link to={secondaryTo} viewTransition className="inline-flex min-h-12 items-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition duration-200 hover:bg-white/10">
                {secondaryLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

CtaBand.propTypes = {
  title: PropTypes.string.isRequired,
  body: PropTypes.string,
  to: PropTypes.string,
  label: PropTypes.string,
  secondaryTo: PropTypes.string,
  secondaryLabel: PropTypes.string,
}
