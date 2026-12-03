import PropTypes from 'prop-types'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { CheckIcon, ChevronDownIcon } from '@heroicons/react/20/solid'

// Pill colour and dot colour per status colour name (the API sends the name).
const pill = {
  blue: 'bg-brand-100 text-brand-900 hover:bg-brand-200',
  sky: 'bg-sky-100 text-sky-800 hover:bg-sky-200',
  green: 'bg-green-100 text-green-800 hover:bg-green-200',
  emerald: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200',
  violet: 'bg-violet-100 text-violet-800 hover:bg-violet-200',
  'red-soft': 'bg-red-100 text-red-700 hover:bg-red-200',
  danger: 'bg-red-100 text-red-700 hover:bg-red-200',
  amber: 'bg-amber-100 text-amber-800 hover:bg-amber-200',
  slate: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
}
const dot = {
  blue: 'bg-brand-500', sky: 'bg-sky-500', green: 'bg-green-500', emerald: 'bg-emerald-500',
  violet: 'bg-violet-500', 'red-soft': 'bg-red-500', danger: 'bg-red-500', amber: 'bg-amber-500', slate: 'bg-slate-400',
}

/**
 * The status as a coloured pill; clicking it lists the statuses the application can move to. Choosing one only
 * reports it (`onChange`), the page then asks for confirmation before saving.
 */
export function StatusMenu({ id, label, color = 'slate', options, onChange }) {
  return (
    <Menu>
      <MenuButton
        id={id}
        aria-label={`Status: ${label}. Change status`}
        className={`group inline-flex min-h-9 items-center gap-1.5 rounded-full py-1 pl-3 pr-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${pill[color] ?? pill.slate}`}
      >
        <span className={`h-2 w-2 rounded-full ${dot[color] ?? dot.slate}`} aria-hidden="true" />
        {label}
        <ChevronDownIcon className="h-4 w-4 opacity-70 transition group-data-[open]:rotate-180" aria-hidden="true" />
      </MenuButton>
      <MenuItems
        anchor="bottom start"
        transition
        className="z-50 mt-1 w-56 origin-top rounded-2xl border border-border bg-white p-1.5 shadow-lift outline-none transition duration-100 ease-out [--anchor-gap:4px] data-[closed]:scale-95 data-[closed]:opacity-0"
      >
        <p className="px-3 pb-1 pt-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Move to</p>
        <MenuItem disabled>
          <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted">
            <span className={`h-2 w-2 rounded-full ${dot[color] ?? dot.slate}`} aria-hidden="true" />
            <span className="flex-1">{label}</span>
            <CheckIcon className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <span className="sr-only">(current)</span>
          </div>
        </MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value}>
            <button type="button" onClick={() => onChange(option.value)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink transition data-[focus]:bg-brand-50">
              <span className={`h-2 w-2 rounded-full ${dot[option.color] ?? dot.slate}`} aria-hidden="true" />
              {option.label}
            </button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  )
}

StatusMenu.propTypes = {
  id: PropTypes.string,
  label: PropTypes.string.isRequired,
  color: PropTypes.string,
  options: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired, color: PropTypes.string })).isRequired,
  onChange: PropTypes.func.isRequired,
}
