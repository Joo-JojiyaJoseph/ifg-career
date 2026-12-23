import PropTypes from 'prop-types'
import { Appear } from '../fx'
import { HERO_BG, HeroArt } from '../HeroArt'

/** The big dot that slides down inside the little "mouse" outline of the scroll hint. */
export function ScrollHint({ label, targetId }) {
  return (
    <a
      href={`#${targetId}`}
      onClick={(event) => {
        event.preventDefault()
        const el = document.getElementById(targetId)
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' })
      }}
      className="absolute bottom-[34px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/75 no-underline transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF]"
    >
      {label}
      <span className="flex h-9 w-[22px] justify-center rounded-xl border-[1.5px] border-white/50 pt-1.5">
        <span className="h-[7px] w-[3px] rounded-sm bg-[#7FD0FF] motion-safe:animate-[scroll-dot_1.6s_ease_infinite]" />
      </span>
    </a>
  )
}

ScrollHint.propTypes = { label: PropTypes.string.isRequired, targetId: PropTypes.string.isRequired }

/** "Find Your Place at Infolks Group": a full-height navy hero with two soft glows and a scroll hint. */
export function JobsHero({ targetId }) {
  return (
    <section className={`relative flex min-h-[max(62svh,520px)] flex-col items-center justify-center overflow-hidden ${HERO_BG} px-5 pb-[130px] pt-[110px] text-center text-white sm:px-10`}>
      <HeroArt />
      <Appear as="h1" y={30} duration={1} className="relative m-0 mx-auto max-w-[1040px] font-fx text-[clamp(2.5rem,4.27vw,64px)] font-semibold leading-[1.05] tracking-[-0.03em]">
        Find Your Place at <span className="font-fxserif font-normal italic tracking-normal text-[#7FD0FF]">Infolks Group</span>
      </Appear>
      <Appear delay={0.2} className="relative">
        <p className="mx-auto mt-5 max-w-[640px] font-fxbody text-lg leading-[1.6] text-[#D5DEFF]">Discover different roles, put your skills into action, and find an opportunity that matches your career interests.</p>
      </Appear>
      <ScrollHint label="Scroll to explore" targetId={targetId} />
    </section>
  )
}

JobsHero.propTypes = { targetId: PropTypes.string.isRequired }
