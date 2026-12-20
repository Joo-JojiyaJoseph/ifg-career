import PropTypes from 'prop-types'
import { Stagger, StaggerItem } from '@shared/ui/Motion'

/** The group's numbers (years, people, clients) when HR has filled them in; nothing otherwise. */
export function NumbersStrip({ numbers }) {
  const items = [
    numbers?.years ? { value: `${numbers.years}+`, label: 'years of working together' } : null,
    numbers?.employees ? { value: `${Number(numbers.employees).toLocaleString('en-IN')}+`, label: 'people across the group' } : null,
    numbers?.clients ? { value: `${Number(numbers.clients).toLocaleString('en-IN')}+`, label: 'clients served' } : null,
  ].filter(Boolean)
  if (!items.length) return null

  return (
    <section className="bg-white py-12" aria-label="The group in numbers">
      <Stagger as="dl" className="mx-auto flex max-w-4xl flex-wrap justify-center gap-4 px-4">
        {items.map((item) => (
          <StaggerItem key={item.label} className="min-w-[14rem] flex-1 rounded-3xl border border-border bg-brand-50/60 p-6 text-center">
            <dt className="sr-only">{item.label}</dt>
            <dd>
              <span className="block font-display text-4xl font-semibold text-brand-700">{item.value}</span>
              <span className="mt-1 block text-sm text-muted">{item.label}</span>
            </dd>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}

NumbersStrip.propTypes = { numbers: PropTypes.object }
