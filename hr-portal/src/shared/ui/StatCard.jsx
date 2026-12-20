import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/outline'
import { AnimatedNumber } from './Motion'
import { Skeleton } from './Skeleton'
import { Sparkline } from './Sparkline'
import { useSpotlight } from '../hooks/useSpotlight'

const tones = {
  blue: { card: 'bg-gradient-to-br from-white to-[#E9F0FF] border-[#D3E1FB]', circle: 'bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white', line: '#0B3AA8', spot: 'rgba(11,58,168,0.10)' },
  green: { card: 'bg-gradient-to-br from-white to-[#E9F0FF] border-[#D3E1FB]', circle: 'bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white', line: '#0B3AA8', spot: 'rgba(11,58,168,0.10)' },
  purple: { card: 'bg-gradient-to-br from-white to-[#E9F0FF] border-[#D3E1FB]', circle: 'bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white', line: '#0B3AA8', spot: 'rgba(11,58,168,0.10)' },
  orange: { card: 'bg-gradient-to-br from-white to-[#E9F0FF] border-[#D3E1FB]', circle: 'bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white', line: '#0B3AA8', spot: 'rgba(11,58,168,0.10)' },
}

/**
 * Dashboard stat: tinted icon, big number, trend against the previous period and a sparkline.
 */
export function StatCard({ icon: Icon, label, value, delta, deltaKind = 'percent', period, spark = [], tone = 'blue', to, loading = false, featured = false }) {
  const colours = tones[tone] ?? tones.blue
  const spot = useSpotlight()
  const up = (delta ?? 0) >= 0
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon
  const body = (
    <div
      {...spot}
      className={`${featured ? 'relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A0F1F] via-[#0A2260] to-brand-600 text-white shadow-lift' : `spotlight border ${colours.card}`} group flex h-full flex-col gap-3 rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift`}
      style={{ '--spot-color': colours.spot }}
    >
      <div className="flex items-center gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-md shadow-brand-500/30 transition duration-300 group-hover:scale-110 group-hover:rotate-6 ${featured ? '!bg-white/15 !text-white !ring-white/10' : colours.circle}`}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className={`min-w-0 text-sm font-semibold leading-tight ${featured ? 'text-white' : 'text-navy'}`}>{label}</p>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {loading ? <Skeleton className="h-9 w-20" /> : (
            <p className={`font-display text-3xl font-semibold leading-none tracking-tight ${featured ? 'text-white' : 'text-ink'}`}><AnimatedNumber value={value ?? 0} /></p>
          )}
          {!loading && delta !== undefined && delta !== null ? (
            <p className={`mt-2 flex items-center gap-1 whitespace-nowrap text-xs ${up ? 'text-success' : 'text-danger'}`}>
              <Arrow className="h-3.5 w-3.5" aria-hidden="true" />
              {up ? '+' : ''}{delta}{deltaKind === 'percent' ? '%' : ''} <span className={featured ? 'text-white/70' : 'text-muted'}>{period}</span>
            </p>
          ) : null}
        </div>
        {!loading ? <div className="shrink-0"><Sparkline values={spark} color={featured ? '#BFE0FF' : colours.line} width={88} height={40} /></div> : null}
      </div>
    </div>
  )

  return to ? <Link to={to} className="block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{body}</Link> : body
}

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number,
  delta: PropTypes.number,
  deltaKind: PropTypes.oneOf(['percent', 'count']),
  period: PropTypes.string,
  spark: PropTypes.arrayOf(PropTypes.number),
  tone: PropTypes.oneOf(['blue', 'green', 'purple', 'orange']),
  to: PropTypes.string,
  loading: PropTypes.bool,
  featured: PropTypes.bool,
}
