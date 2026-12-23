/** Navy gradient used by every cover hero (Contact, Jobs, Job detail, Candidate profile). */
export const HERO_BG = 'bg-[radial-gradient(120%_140%_at_85%_0%,#1E56D0_0%,#0D2B85_42%,#071A55_100%)]'

const LINE = 'rounded-full border border-[rgba(127,208,255,0.2)]'

/**
 * The cover-hero artwork from the design: three thin wave lines, three outline circles and two soft glows.
 * It is drawn to fit whatever height the hero has (the waves stretch, the circles stay round and are sized from the hero height),
 * so nothing is cropped on short or tall heroes. Put it first inside a `relative overflow-hidden` hero.
 */
export function HeroArt() {
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 1440 800" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full [&_path]:[vector-effect:non-scaling-stroke]">
        <g fill="none" stroke="rgba(127,208,255,0.2)" strokeWidth="1.2">
          <path d="M-60 640 C 280 420, 560 760, 920 500 S 1350 220, 1520 360" />
          <path d="M-60 700 C 320 480, 600 820, 960 560 S 1390 280, 1520 430" />
          <path d="M700 -40 C 800 120, 1040 170, 1150 60 S 1380 -10, 1500 90" />
        </g>
      </svg>
      <span aria-hidden="true" className={`pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 ${LINE}`} style={{ left: '86.1%', top: '70%', height: 'min(380px, 56%)' }} />
      <span aria-hidden="true" className={`pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 ${LINE}`} style={{ left: '86.1%', top: '70%', height: 'min(230px, 34%)' }} />
      <span aria-hidden="true" className={`pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 max-sm:hidden ${LINE}`} style={{ left: '11.8%', top: '19%', height: 'min(180px, 32%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(0,151,252,0.35),transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-[260px] -left-[220px] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(127,208,255,0.16),transparent_65%)]" />
    </>
  )
}
