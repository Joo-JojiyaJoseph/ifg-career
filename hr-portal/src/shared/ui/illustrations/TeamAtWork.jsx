import PropTypes from 'prop-types'

/** One flat-style person: head, hair and shoulders. `s` scales the figure. */
function Person({ x, y, skin, hair, top, s = 1, long = false, smile = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {long ? <path d="M-24 -4c-4-30 8-48 24-48s28 18 24 48c-3 18-6 30-6 30h-36s-3-12-6-30Z" fill={hair} /> : null}
      <path d="M-46 112c0-40 14-60 46-60s46 20 46 60Z" fill={top} />
      <path d="M-10 52h20l-4 18h-12Z" fill={skin} />
      <ellipse cx="0" cy="22" rx="21" ry="25" fill={skin} />
      {long ? null : <path d="M-22 14c-2-22 10-34 22-34s26 10 22 34c-6-10-14-14-22-14s-16 4-22 14Z" fill={hair} />}
      {long ? <path d="M-22 16c6-12 14-18 22-18s16 6 22 18c0-24-10-36-22-36s-22 12-22 36Z" fill={hair} /> : null}
      <circle cx="-8" cy="24" r="2" fill="#10213F" />
      <circle cx="8" cy="24" r="2" fill="#10213F" />
      {smile ? <path d="M-8 35c4 5 12 5 16 0" stroke="#10213F" strokeWidth="2" strokeLinecap="round" fill="none" /> : null}
    </g>
  )
}

Person.propTypes = { x: PropTypes.number, y: PropTypes.number, skin: PropTypes.string, hair: PropTypes.string, top: PropTypes.string, s: PropTypes.number, long: PropTypes.bool, smile: PropTypes.bool }

/** A small team around a laptop in a bright office; used in the dashboard banner. */
export function TeamAtWork({ className = '' }) {
  return (
    <svg viewBox="0 0 520 320" className={className} fill="none" overflow="hidden" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="tw-bg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#EAF2FF" /><stop offset="1" stopColor="#B9D3FF" /></linearGradient>
        <linearGradient id="tw-win" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity=".25" /></linearGradient>
      </defs>
      <rect width="520" height="320" fill="url(#tw-bg)" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={26 + i * 126} y="22" width="104" height="150" rx="6" fill="url(#tw-win)" />)}
      <path d="M26 172h480" stroke="#fff" strokeOpacity=".6" />
      <rect x="34" y="132" width="40" height="40" rx="4" fill="#9DB9E8" fillOpacity=".55" />
      <rect x="84" y="112" width="30" height="60" rx="4" fill="#7FA3E0" fillOpacity=".5" />
      <g>
        <Person x={96} y={108} skin="#C98F6B" hair="#1B1B2A" top="#0B3AA8" s={0.95} />
        <Person x={206} y={92} skin="#F1C7A0" hair="#2B1D18" top="#FFFFFF" s={1} long />
        <Person x={326} y={96} skin="#E8B48E" hair="#141420" top="#0A1226" s={1} long />
        <Person x={430} y={106} skin="#8A5A3C" hair="#0E0E14" top="#1E5FD6" s={0.95} />
      </g>
      <path d="M-600 214c400-14 700-18 860-18s500 4 860 18v106H-600Z" fill="#0A1E5C" />
      <path d="M-600 226c400-10 760-12 860-12s480 2 860 12v94H-600Z" fill="#0B3AA8" />
      <g>
        <path d="M178 232l18-46h128l18 46Z" fill="#DCE8FF" />
        <rect x="196" y="140" width="128" height="48" rx="5" fill="#10213F" transform="translate(0 4)" />
        <rect x="202" y="146" width="116" height="38" rx="3" fill="#EAF3FF" />
        <circle cx="260" cy="160" r="7" fill="#1E88E5" />
        <path d="M246 178c0-8 6-12 14-12s14 4 14 12Z" fill="#1E88E5" />
        <rect x="170" y="232" width="180" height="6" rx="3" fill="#9DB9E8" />
      </g>
      <g>
        <rect x="372" y="196" width="26" height="30" rx="4" fill="#fff" />
        <path d="M398 204c8 0 8 14 0 14" stroke="#fff" strokeWidth="3" fill="none" />
      </g>
    </svg>
  )
}

TeamAtWork.propTypes = { className: PropTypes.string }
