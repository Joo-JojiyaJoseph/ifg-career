import PropTypes from 'prop-types'

/**
 * Platform marks for the footer, drawn as line icons (24px, 1.5 stroke) to match the design's social buttons.
 * Heroicons has no brand logos, so they live here as plain SVG. Unknown platforms fall back to their first letter.
 */
const icons = {
  Instagram: (
    <>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  LinkedIn: (
    <>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="2.6" />
      <path d="M8 10.5V16M8 7.6v.01M11.6 16v-5.5m0 2.6c0-1.6 1-2.7 2.5-2.7s2.3 1 2.3 2.7V16" />
    </>
  ),
  YouTube: (
    <>
      <rect x="2.6" y="5.6" width="18.8" height="12.8" rx="4" />
      <path d="m10.2 9.4 4.3 2.6-4.3 2.6z" />
    </>
  ),
  Facebook: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.6 7.9h-1.5a2.9 2.9 0 0 0-2.9 2.9V21M8.4 13.4h7.2" />
    </>
  ),
  X: <path d="M17.5 3.2h3.1l-6.8 7.7 8 10.2h-6.3l-4.9-6.4L5 21.1H1.9l7.3-8.3L1.5 3.2h6.4l4.4 5.9zm-1.1 16.2h1.7L7.1 4.8H5.3z" fill="currentColor" stroke="none" />,
}

export function SocialIcon({ name }) {
  const shape = icons[name]
  if (!shape) return <span className="text-sm font-semibold" aria-hidden="true">{name.slice(0, 1)}</span>
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {shape}
    </svg>
  )
}

SocialIcon.propTypes = { name: PropTypes.string.isRequired }
