import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '@heroicons/react/24/outline'
import { m } from 'framer-motion'
import { AnimatedNumber } from './Motion'
import { usePrefersReducedMotion } from './motionPresets'

/**
 * Hiring pipeline tiles joined by chevrons. The last stage is solid brand blue.
 * Phones show a two-column grid (the last stage full width), tablets one row of five, laptops add the chevrons.
 */
export function PipelineStages({ stages, total }) {
  const reduced = usePrefersReducedMotion()

  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:flex lg:items-stretch lg:gap-1">
      {stages.map((stage, index) => {
        const last = index === stages.length - 1
        return (
          <li key={stage.id} className={`flex min-w-0 items-center gap-1 lg:flex-1 ${last ? 'col-span-2 sm:col-span-1' : ''}`}>
            <m.div
              className="w-full"
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07, duration: 0.3, ease: 'easeOut' }}
            >
              <Link
                to={stage.to}
                className={`group relative flex min-w-0 flex-col items-center gap-1 overflow-hidden rounded-2xl px-2 pb-5 pt-4 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 xl:px-4 ${last ? 'bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-glow' : 'bg-brand-50 text-navy ring-1 ring-brand-100'}`}
              >
                <stage.icon className={`h-6 w-6 transition duration-300 group-hover:scale-110 ${last ? 'text-white' : 'text-brand-600'}`} aria-hidden="true" />
                <span className="max-w-full truncate text-sm font-medium">{stage.label}</span>
                <span className="font-display text-2xl font-semibold"><AnimatedNumber value={stage.value ?? 0} /></span>
                <span className={`absolute inset-x-3 bottom-2 h-1 overflow-hidden rounded-full ${last ? 'bg-white/25' : 'bg-brand-100'}`} aria-hidden="true">
                  <m.span
                    className={`block h-full origin-left rounded-full ${last ? 'bg-white' : 'bg-brand-500'}`}
                    initial={reduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: total > 0 ? Math.min(1, (stage.value ?? 0) / total) : 0 }}
                    transition={{ delay: 0.3 + index * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  />
                </span>
              </Link>
            </m.div>
            {!last ? <ChevronRightIcon className="hidden h-5 w-5 shrink-0 text-brand-500 lg:block" aria-hidden="true" /> : null}
          </li>
        )
      })}
    </ol>
  )
}

PipelineStages.propTypes = {
  total: PropTypes.number,
  stages: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string.isRequired, label: PropTypes.string.isRequired, value: PropTypes.number, icon: PropTypes.elementType.isRequired, to: PropTypes.string.isRequired })).isRequired,
}
