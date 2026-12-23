import PropTypes from 'prop-types'
import { HERO_BG, HeroArt } from '../HeroArt'
import { Appear } from '../fx'

/** Shared look of the candidate pages (apply, application): cards, buttons and the compact blue cover. */
export const CARD = 'rounded-3xl border border-[rgba(13,43,133,0.14)] bg-white shadow-[0_18px_40px_-30px_rgba(13,43,133,0.35)]'
export const PRIMARY_BTN = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#0D2B85] px-[26px] py-3.5 font-fx text-[15px] font-semibold text-white transition duration-300 hover:-translate-y-px hover:bg-[#0097FC] hover:shadow-[0_10px_22px_-10px_rgba(0,151,252,0.8)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60'
export const GHOST_BTN = 'inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(13,43,133,0.2)] bg-white px-[22px] py-3 font-fx text-[15px] font-semibold text-[#0D2B85] transition duration-300 hover:border-[#0097FC] hover:text-[#0097FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF]'
export const LABEL = 'font-mono text-[11px] uppercase tracking-[0.1em] text-[#64748B]'

/** The compact blue cover with wave lines: a small eyebrow, the title with a serif accent, and an optional line under it. */
export function PageBand({ eyebrow, title, accent, children }) {
  return (
    <div className={`relative overflow-hidden ${HERO_BG} px-6 pb-[88px] pt-[150px] max-[860px]:pt-[140px]`}>
      <HeroArt />
      <div className="relative mx-auto max-w-[1168px]">
        <Appear delay={0}><div className="mb-3.5 inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#7FD0FF]"><span className="h-2 w-2 rounded-full bg-[#0097FC]" />{eyebrow}</div></Appear>
        <Appear as="h1" delay={0.08} y={26} duration={0.9} className="m-0 max-w-[900px] font-fx text-[clamp(34px,4.6vw,60px)] font-bold leading-[1.05] tracking-[-0.03em] text-white">
          {title} {accent ? <span className="font-fxserif font-normal italic tracking-normal text-[#7FD0FF]">{accent}</span> : null}
        </Appear>
        {children ? <Appear delay={0.16}><div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 font-fxbody text-[17px] text-white/80">{children}</div></Appear> : null}
      </div>
    </div>
  )
}

PageBand.propTypes = { eyebrow: PropTypes.string.isRequired, title: PropTypes.string.isRequired, accent: PropTypes.string, children: PropTypes.node }

/** The white page body that overlaps the cover slightly. */
export function PageBody({ children, className = '' }) {
  return <div className={`relative z-10 mx-auto -mt-14 max-w-[1168px] px-6 pb-[110px] ${className}`}>{children}</div>
}

PageBody.propTypes = { children: PropTypes.node, className: PropTypes.string }

/** A page that only needs a message (sign in, not eligible, not found) in the same style. */
export function PageMessage({ eyebrow, title, accent, children }) {
  return (
    <>
      <PageBand eyebrow={eyebrow} title={title} accent={accent} />
      <PageBody><div className={`${CARD} max-w-[640px] p-8`}>{children}</div></PageBody>
    </>
  )
}

PageMessage.propTypes = { eyebrow: PropTypes.string.isRequired, title: PropTypes.string.isRequired, accent: PropTypes.string, children: PropTypes.node }
