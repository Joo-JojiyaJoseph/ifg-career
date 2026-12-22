import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { img } from './images'
import { SocialIcon } from '../landing/SocialIcon'
import { Appear, PillButton, RevealHeading, WordsRise } from './fx'
import { CONTACT, ENTITY_LINKS, NAV_LINKS, SOCIAL_FALLBACK } from './siteLinks'

const colHead = 'font-fxbody text-base leading-[1.6] tracking-[-0.02em] text-white/55'
const colLink = 'font-fxbody text-base leading-[1.6] tracking-[-0.02em] text-white transition hover:text-fx-ice'
const muted = 'font-fxmanrope text-base leading-[1.6] tracking-[-0.02em] text-white/55 transition hover:text-white'

/** The shared footer: closing line, contact details, links and social icons, on the design's blue gradient with a frosted panel. */
export function FxFooter({ social }) {
  const year = new Date().getFullYear()
  const icons = social?.length ? social : SOCIAL_FALLBACK

  return (
    <footer id="footer" className="relative isolate overflow-hidden text-white" style={{ background: 'linear-gradient(133deg, rgb(1,141,241) 0%, rgb(13,43,133) 0%, rgb(18,58,106) 40.95%, rgb(4,128,220) 100%)' }}>
      <div className="bg-white/10 px-5 pt-[43px] backdrop-blur-[24px] sm:px-8">
        <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-12 lg:flex-row lg:justify-center">
          <Appear className="flex min-w-0 max-w-[820px] flex-col items-start gap-7 lg:flex-1">
            <Link to="/" viewTransition className="inline-flex py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label="Infolks Group home">
              <img src={img('wordmark')} alt="Infolks Group, a company with a heart" className="-ml-3 h-[53px] w-[270px] object-contain object-left" width="270" height="53" loading="lazy" />
            </Link>
            <RevealHeading parts={[{ s: 'Good Things start', c: 'font-medium' }, '\n', { s: 'with a ', c: 'font-medium' }, { a: 'Conversation.', c: 'text-fx-blue' }]} accentClassName="tracking-[-0.015em]" className="font-fx text-[clamp(2.25rem,3.74vw,56px)] leading-[1.15] tracking-[-0.045em]" />
            <WordsRise className="max-w-[376px] font-fxdisplay text-lg leading-[1.6] tracking-[-0.01em] text-white/70">
              Whether you’re looking to join our team, explore a partnership, or learn more about our businesses, we’re open to hearing from you.
            </WordsRise>
            <PillButton to="/contact-us" tone="navy">Explore Infolks Group</PillButton>
          </Appear>

          <div className="flex flex-col gap-10 sm:flex-row sm:gap-0 lg:shrink-0">
          <Appear y={24} delay={0.3} duration={1} className="flex flex-col gap-[22px] sm:w-[312px]">
            <div className="flex flex-col gap-[22px]">
              <address className="font-fxmanrope text-base not-italic leading-[1.6] tracking-[-0.02em] text-white/55">
                <span className="block">Head Office</span>
                {CONTACT.address.map((line) => <span key={line} className="block">{line}</span>)}
              </address>
              <a className={muted} href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <a className={muted} href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`}>{CONTACT.phone}</a>
            </div>
            <div className="flex flex-col gap-3.5 pt-2.5">
              <p className="font-fxmanrope text-lg font-bold leading-[1.4] tracking-[-0.04em] text-[rgb(255,252,252)]">Follow us</p>
              <ul className="flex flex-wrap gap-2">
                {icons.map((item) => (
                  <li key={item.name}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`${item.name} (opens in a new tab)`}
                      className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white/[0.18] text-white transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)] hover:-translate-y-1 hover:scale-105 hover:bg-white hover:text-fx-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <SocialIcon name={item.name} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Appear>
          <Appear delay={0.15} className="sm:w-[184px]">
            <nav aria-label="Explore" className="flex flex-col gap-2">
              <p className={colHead}>Explore</p>
              {NAV_LINKS.map((item) => <Link key={item.to} className={colLink} to={item.to} viewTransition>{item.label === 'About' ? 'About Us' : item.label}</Link>)}
            </nav>
          </Appear>
          <Appear delay={0.2} className="sm:w-[136px]">
            <nav aria-label="Entities" className="flex flex-col gap-2">
              <p className={colHead}>Entities</p>
              {ENTITY_LINKS.map((item) => <Link key={item.to} className={colLink} to={item.to} viewTransition>{item.label}</Link>)}
            </nav>
          </Appear>
          </div>
        </div>

        <div className="mx-auto mt-[48px] flex w-full max-w-[1500px] flex-col items-start justify-between gap-2 border-t border-white/20 py-[25px] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center">
          <p className="font-fxbody text-base leading-[1.6] tracking-[-0.02em] text-fx-ice">All rights reserved by Infolks Group. Copyright © {year}</p>
          <Link to="/privacy" viewTransition className="inline-flex min-h-11 items-center font-fxbody text-sm text-fx-ice/80 hover:text-white sm:min-h-0">Privacy</Link>
        </div>
      </div>
    </footer>
  )
}

FxFooter.propTypes = { social: PropTypes.array }
