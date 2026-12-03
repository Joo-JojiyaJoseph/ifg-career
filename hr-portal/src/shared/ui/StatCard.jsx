import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ArrowDownIcon, ArrowUpIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { AnimatedNumber } from './Motion'
import { Skeleton } from './Skeleton'
import { Sparkline } from './Sparkline'
import { useSpotlight } from '../hooks/useSpotlight'

const tones = {
  blue: { solid: 'from-brand-600 to-brand-800 shadow-[0_16px_32px_-14px_rgba(21,101,192,0.7)]', circle: 'bg-brand-50 text-brand-600 ring-brand-100', line: '#1E88E5', spot: 'rgba(30,136,229,0.14)' },
  cyan: { solid: 'from-cyan-500 to-brand-500 shadow-[0_16px_32px_-14px_rgba(30,136,229,0.65)]', circle: 'bg-cyan-50 text-cyan-600 ring-cyan-100', line: '#29B6F6', spot: 'rgba(41,182,246,0.16)' },
  amber: { solid: 'from-navy to-brand-700 shadow-[0_16px_32px_-14px_rgba(31,58,104,0.7)]', circle: 'bg-amber-50 text-amber-600 ring-amber-100', line: '#F59E0B', spot: 'rgba(245,158,11,0.16)' },
  teal: { solid: 'from-brand-400 to-brand-600 shadow-[0_16px_32px_-14px_rgba(25,118,210,0.6)]', circle: 'bg-teal-50 text-teal-600 ring-teal-100', line: '#22C3A6', spot: 'rgba(34,195,166,0.16)' },
}

/**
 * Dashboard stat: tinted icon, big number, trend against the previous period and a sparkline.
 */
export function StatCard({ icon: Icon, label, value, delta, deltaKind = 'percent', period, spark = [], tone = 'blue', featured = false, solid = false, to, loading = false }) {
  const colours = tones[tone] ?? tones.blue
  const filled = featured || solid
  const spot = useSpotlight()
  const up = (delta ?? 0) >= 0
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon
  const body = (
    <div
      {...spot}
      className={`spotlight group flex h-full flex-col gap-4 rounded-3xl p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lift ${filled ? `border border-white/10 bg-gradient-to-br text-white ${colours.solid}` : 'glass hover:border-brand-200'}`}
      style={{ '--spot-color': colours.spot }}
    >
      <div className="flex items-center gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 transition duration-200 group-hover:scale-105 ${filled ? 'bg-white/15 text-white ring-white/25' : colours.circle}`}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className={`min-w-0 flex-1 text-sm font-medium leading-tight ${filled ? 'text-white/80' : 'text-muted'}`}>{label}</p>
        <ChevronRightIcon className={`h-4 w-4 shrink-0 transition duration-200 group-hover:translate-x-0.5 ${filled ? 'text-white/70' : 'text-muted/60 group-hover:text-brand-600'}`} aria-hidden="true" />
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {loading ? <Skeleton className="h-9 w-20" /> : (
            <p className={`font-display text-[2rem] font-semibold leading-none tracking-tight ${filled ? 'text-white' : 'text-ink'}`}><AnimatedNumber value={value ?? 0} /></p>
          )}
          {!loading && delta !== undefined && delta !== null ? (
            <p className={`mt-2 flex items-center gap-1 whitespace-nowrap text-xs ${filled ? 'text-white/80' : 'text-muted'}`}>
              <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium ${filled ? 'bg-white/20 text-white' : up ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                <Arrow className="h-3 w-3" aria-hidden="true" />
                {up ? '+' : ''}{delta}{deltaKind === 'percent' ? '%' : ''}
              </span>
              <span>{period}</span>
            </p>
          ) : null}
        </div>
        {!loading ? <div className="shrink-0"><Sparkline values={spark} color={filled ? '#ffffff' : colours.line} width={64} height={36} /></div> : null}
      </div>
    </div>
  )

  return to ? <Link to={to} className="block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{body}</Link> : body
}

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number,
  delta: PropTypes.number,
  deltaKind: PropTypes.oneOf(['percent', 'count']),
  period: PropTypes.string,
  spark: PropTypes.arrayOf(PropTypes.number),
  tone: PropTypes.oneOf(['blue', 'cyan', 'amber', 'teal']),
  featured: PropTypes.bool,
  solid: PropTypes.bool,
  to: PropTypes.string,
  loading: PropTypes.bool,
}
