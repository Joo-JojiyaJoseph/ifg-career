import PropTypes from 'prop-types'

/**
 * Pill tabs with optional counts. Controlled: pass `value` and `onChange`.
 */
export function Tabs({ items, value, onChange, label = 'Sections' }) {
  return (
    <div className="no-scrollbar max-w-full overflow-x-auto">
      <div className="inline-flex gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1" role="tablist" aria-label={label}>
        {items.map((item) => {
          const active = item.id === value
          return (
            <button
              key={item.id || 'all'}
              type="button"
              role="tab"
              aria-selected={active}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium transition duration-200 ${active ? 'bg-white font-semibold text-brand-700 shadow-[0_1px_3px_rgba(15,23,42,0.12)]' : 'text-slate-600 hover:bg-white/70 hover:text-ink'} focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`}
              onClick={() => onChange(item.id)}
            >
              {item.icon ? <item.icon className="h-4 w-4" aria-hidden="true" /> : null}
              {item.label}
              {item.count !== undefined ? (
                <span className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-brand-600 text-white' : 'bg-slate-200/80 text-slate-600'}`}>{item.count}</span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

Tabs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      count: PropTypes.number,
      icon: PropTypes.elementType,
    }),
  ).isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string,
}
