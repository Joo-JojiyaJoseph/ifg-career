import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { m } from 'framer-motion'
import { ArrowRightStartOnRectangleIcon, Bars3Icon, BellIcon } from '@heroicons/react/24/outline'
import { img } from './images'
import { PillButton } from './fx'
import { NAV_LINKS } from './siteLinks'
import { unreadQuery } from '../notifications/api'

/** The floating navy navigation pill from the design, with the signed-in candidate's menu on the right. */
export function FxNav({ candidate, logout, onOpenMenu }) {
  const { pathname, search } = useLocation()
  const unread = useQuery({ ...unreadQuery, enabled: Boolean(candidate) }).data ?? 0
  // On the job pages the bar becomes the design's "Careers header": the site links, a Job Search / Internship switch and a Candidate Profile button.
  const careers = pathname === '/career' || pathname === '/jobs' || pathname.startsWith('/jobs/') || ['/profile', '/my-applications', '/settings/notifications'].some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const internshipView = pathname === '/jobs' && new URLSearchParams(search).get('type') === 'internship'
  const [scrolled, setScrolled] = useState(false)
  // The bar slides away while the page scrolls down and comes back as soon as the visitor scrolls up (or is at the top).
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 12)
      if (y < 80) setHidden(false)
      else if (y > last + 4) setHidden(true)
      else if (y < last - 4) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 transition-transform duration-500 ease-fx [view-transition-name:site-header] [&:has(:focus-visible)]:translate-y-0 sm:top-4 sm:px-6 ${hidden ? '-translate-y-[140%]' : 'translate-y-0'}`}>
      <div className={`pointer-events-auto flex w-full min-h-16 items-center justify-between gap-2 rounded-[32px] border py-2 pl-6 pr-3 transition-[max-width,box-shadow,background-color] duration-300 ${careers ? `max-w-[1240px] border-white/[0.14] backdrop-blur-[14px] ${scrolled ? 'bg-[rgba(7,26,85,0.92)]' : 'bg-[rgba(13,43,133,0.78)]'}` : 'max-w-[1010px] border-[rgba(246,240,228,0.12)] bg-fx-navy'} ${scrolled ? 'shadow-[0_18px_50px_-16px_rgba(3,10,31,0.75)]' : 'shadow-[0_10px_30px_-14px_rgba(3,10,31,0.5)]'}`}>
        <Link to="/" viewTransition className="flex min-h-10 items-center rounded-full transition-opacity duration-300 hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label="Infolks Group home">
          <img src={img('navLogo')} alt="Infolks Group, a company with a heart" className="h-12 w-40 object-contain" width="160" height="48" />
        </Link>

        <nav className={`hidden items-center md:flex ${careers ? 'gap-6' : 'gap-8'}`} aria-label="Main">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              viewTransition
              className={({ isActive }) => `relative inline-flex min-h-10 items-center font-fxui text-base font-medium tracking-[0.08em] transition duration-300 ${isActive ? 'text-white' : 'text-white/80 hover:text-white'}`}
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive ? <m.span layoutId="fx-nav-active" className="absolute inset-x-0 -bottom-0.5 h-[3px] rounded-full bg-[#0097FC]" transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }} aria-hidden="true" /> : null}
                </>
              )}
            </NavLink>
          ))}
          {careers ? (
            <div className="ml-2 hidden items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.08] p-1 lg:flex" role="group" aria-label="Careers">
              {[
                { to: '/jobs', label: 'Job Search', active: pathname.startsWith('/jobs') && !internshipView },
                { to: '/jobs?type=internship', label: 'Internship', active: internshipView },
              ].map((chip) => (
                <Link key={chip.label} to={chip.to} aria-current={chip.active ? 'page' : undefined} className={`whitespace-nowrap rounded-full px-4 py-2 font-fxui text-[15px] font-medium transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] ${chip.active ? 'bg-white text-[rgb(13,43,133)]' : 'text-white/80 hover:bg-white/[0.12] hover:text-white'}`}>{chip.label}</Link>
              ))}
            </div>
          ) : null}
        </nav>

        <div className="flex items-center gap-1.5">
          {careers ? (
            <Link to="/profile" className="group relative isolate hidden items-center gap-2 overflow-hidden rounded-full bg-[#0097FC] px-[22px] py-[11px] font-fxui text-[15px] font-semibold text-white transition duration-300 hover:text-[rgb(13,43,133)] hover:shadow-[0_8px_22px_-8px_rgba(0,151,252,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] md:inline-flex">
              <span className="absolute inset-0 -z-10 -translate-x-[101%] rounded-full bg-white transition duration-[450ms] ease-fx group-hover:translate-x-0" aria-hidden="true" />
              <span className="relative z-10">Candidate Profile</span>
              <span className="relative z-10 w-0 -translate-x-1.5 opacity-0 transition-all duration-300 ease-fx group-hover:w-3.5 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true">→</span>
            </Link>
          ) : (
            <PillButton to="/contact-us" tone="white" size="compact" className="hidden md:inline-flex">Contact Us</PillButton>
          )}
          {candidate ? (
            <Link to="/settings/notifications" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} title="Notifications" aria-current={pathname === '/settings/notifications' ? 'page' : undefined} className={`relative hidden h-[44px] w-[44px] md:flex items-center justify-center rounded-full border border-white/[0.28] transition duration-300 hover:bg-white hover:text-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] ${pathname === '/settings/notifications' ? 'bg-white text-[rgb(13,43,133)]' : 'bg-white/[0.12] text-white'}`}>
              <BellIcon className="h-5 w-5" aria-hidden="true" />
              {unread ? <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF4D6A] px-1 font-fxui text-[11px] font-bold leading-none text-white ring-2 ring-[#3F5AA6]">{unread > 9 ? '9+' : unread}</span> : null}
            </Link>
          ) : null}
          {candidate ? (
            <button type="button" onClick={() => logout?.()} className="hidden items-center gap-2 rounded-full border border-white/[0.28] bg-white/[0.12] px-[18px] py-[11px] font-fxui text-[15px] font-semibold text-white transition duration-300 hover:bg-white hover:text-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] md:inline-flex">
              <ArrowRightStartOnRectangleIcon className="h-4 w-4" aria-hidden="true" /> Sign Out
            </button>
          ) : null}
          <button type="button" onClick={onOpenMenu} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden" aria-label="Open menu">
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}

FxNav.propTypes = {
  candidate: PropTypes.object,
  logout: PropTypes.func,
  onOpenMenu: PropTypes.func.isRequired,
}
