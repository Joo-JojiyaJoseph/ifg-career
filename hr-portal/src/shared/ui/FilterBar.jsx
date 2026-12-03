import PropTypes from 'prop-types'
import { useInFilterPanel } from './filterPanelContext'

/** Wraps filter controls: a grid on the page, a neat two-column grid inside a FilterPanel. */
export function FilterBar({ children, className = '' }) {
  const inPanel = useInFilterPanel()
  return <div className={inPanel ? 'grid grid-cols-1 gap-x-3 gap-y-4 min-[480px]:grid-cols-2' : `grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ${className}`}>{children}</div>
}

FilterBar.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
}

/** A titled block of filters inside a FilterPanel, so a long list reads as a few short sections. */
export function FilterGroup({ title, children }) {
  return (
    <section className="border-b border-slate-100 pb-6 pt-1 first:pt-0 last:border-b-0 last:pb-0">
      <h3 className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">{title}</h3>
      <FilterBar>{children}</FilterBar>
    </section>
  )
}

FilterGroup.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
}
