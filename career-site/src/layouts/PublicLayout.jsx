import PropTypes from 'prop-types'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { AcademicCapIcon, ArrowRightStartOnRectangleIcon, BellIcon, BriefcaseIcon, BuildingOffice2Icon, DocumentTextIcon, EnvelopeIcon, HeartIcon, HomeIcon, SparklesIcon, PaperAirplaneIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import { BackToTop } from '@shared/ui/BackToTop'
import { Banner } from '@shared/ui/Banner'
import { Button } from '@shared/ui/Button'
import { PageTransition } from '@shared/ui/Motion'
import { ScrollProgress } from '@shared/ui/ScrollProgress'
import { SlideOver } from '@shared/ui/Modal'
import { startGoogleSignIn } from '../features/auth/api'
import { useCandidateAuth } from '../features/auth/AuthProvider'
import { contentQuery } from '../features/landing/api'
import { FloatingActions } from '../features/landing/FloatingActions'
import { FxFooter } from '../features/framer/FxFooter'
import { FxNav } from '../features/framer/FxNav'
import { QuickApplyProvider } from '../features/apply/QuickApplyDialog'
import { useQuickApply } from '../features/apply/quickApplyContext'

/** Pages that start with a full-bleed hero under the floating navigation; every other page gets space above its content. */
const heroPages = ['/', '/about-us', '/our-culture', '/career', '/contact-us', '/jobs']
const hasHero = (pathname) => heroPages.includes(pathname) || /^\/jobs\/[^/]+$/.test(pathname)

export function PublicLayout() {
  const { candidate, logout } = useCandidateAuth()
  const { pathname } = useLocation()
  const content = useQuery(contentQuery)
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem('profile-banner-dismissed') === '1')

  const showBanner = Boolean(candidate && !candidate.profile_completed_at && !dismissed)
  const home = pathname === '/career'

  function dismissBanner() {
    sessionStorage.setItem('profile-banner-dismissed', '1')
    setDismissed(true)
  }

  return (
    <QuickApplyProvider>
      <div className="flex flex-col min-h-screen bg-white font-fxbody">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2">
          Skip to content
        </a>
        <ScrollProgress />
        <FloatingActions home={home} />
        <FxNav candidate={candidate} logout={logout} onOpenMenu={() => setOpen(true)} />
        {showBanner ? (
          <div className="relative z-30 pt-20">
            <Banner onDismiss={dismissBanner}>
              Finish your profile so hiring teams can review it. <Link className="underline" to="/profile">Complete your profile</Link>
            </Banner>
          </div>
        ) : null}
        <SlideOver open={open} onClose={() => setOpen(false)} title="Infolks Group">
          <nav className="flex flex-col gap-2">
            <NavLinks candidate={candidate} logout={logout} stacked onNavigate={() => setOpen(false)} />
          </nav>
        </SlideOver>
        <main id="content" className={`flex-1 ${hasHero(pathname) || showBanner ? '' : 'pt-24 sm:pt-28'}`}>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
        <BackToTop />
        <FxFooter social={content.data?.social_links} />
      </div>
    </QuickApplyProvider>
  )
}

function MenuIcon({ icon: Icon }) {
  return (
    <span className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-brand-50 text-brand-700" aria-hidden="true">
      <Icon className="w-5 h-5" />
    </span>
  )
}

MenuIcon.propTypes = { icon: PropTypes.elementType.isRequired }

const pages = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/about-us', label: 'About Us', icon: BuildingOffice2Icon },
  { to: '/our-culture', label: 'Our Culture', icon: HeartIcon },
  { to: '/career', label: 'Careers', icon: SparklesIcon },
  { to: '/contact-us', label: 'Contact Us', icon: EnvelopeIcon },
]

const pages = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/about-us', label: 'About Us', icon: BuildingOffice2Icon },
  { to: '/our-culture', label: 'Our Culture', icon: HeartIcon },
  { to: '/career', label: 'Careers', icon: SparklesIcon },
  { to: '/contact-us', label: 'Contact Us', icon: EnvelopeIcon },
]

function NavLinks({ candidate, logout, stacked = false, dark = false, onNavigate }) {
  const { openQuickApply } = useQuickApply()
  const linkClass = stacked
    ? 'flex min-h-14 items-center gap-3 rounded-2xl px-3 text-base font-medium text-ink transition duration-200 hover:bg-brand-50 active:scale-[0.99]'
    : `inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium transition xl:px-4 duration-200 ${dark ? 'text-white/90 hover:bg-white/15 hover:text-white' : 'text-navy hover:bg-brand-100/60 hover:text-brand-700'}`

  return (
    <>
      {pages.map((page) => (
        <NavLink key={page.to} to={page.to} end={page.to === '/'} viewTransition onClick={onNavigate} className={({ isActive }) => `${linkClass} ${isActive ? (stacked ? '!bg-brand-50 !text-brand-700' : '!bg-brand-100/70 !text-brand-700') : ''}`}>
          {stacked ? <MenuIcon icon={page.icon} /> : null}{page.label}
        </NavLink>
      ))}
      <NavLink className={({ isActive }) => `${linkClass} ${isActive ? (stacked ? '!bg-brand-50 !text-brand-700' : '!bg-brand-100/70 !text-brand-700') : ''}`} to="/jobs" viewTransition onClick={onNavigate}>{stacked ? <MenuIcon icon={BriefcaseIcon} /> : null}Job Search</NavLink>
      {stacked ? <Link className={linkClass} to="/jobs?level=internship" viewTransition onClick={onNavigate}><MenuIcon icon={AcademicCapIcon} />Internship</Link> : null}
      {stacked ? <a className={linkClass} href="/career#quick-apply" onClick={(event) => { onNavigate?.(); openQuickApply(event) }}><MenuIcon icon={PaperAirplaneIcon} />Quick apply</a> : null}
      {pages.map((page) => (
        <NavLink key={page.to} to={page.to} end={page.to === '/'} viewTransition onClick={onNavigate} className={({ isActive }) => `${linkClass} ${isActive ? (stacked ? '!bg-brand-50 !text-brand-700' : '!bg-brand-100/70 !text-brand-700') : ''}`}>
          {stacked ? <MenuIcon icon={page.icon} /> : null}{page.label}
        </NavLink>
      ))}
      <NavLink className={({ isActive }) => `${linkClass} ${isActive ? (stacked ? '!bg-brand-50 !text-brand-700' : '!bg-brand-100/70 !text-brand-700') : ''}`} to="/jobs" viewTransition onClick={onNavigate}>{stacked ? <MenuIcon icon={BriefcaseIcon} /> : null}Job Search</NavLink>
      {stacked ? <Link className={linkClass} to="/jobs?level=internship" viewTransition onClick={onNavigate}><MenuIcon icon={AcademicCapIcon} />Internship</Link> : null}
      {stacked ? <a className={linkClass} href="/career#quick-apply" onClick={(event) => { onNavigate?.(); openQuickApply(event) }}><MenuIcon icon={PaperAirplaneIcon} />Quick apply</a> : null}
      {/* Candidate profile: the candidate's applications and their status. Guests are asked to sign in there. */}
      {stacked ? (
        <Link className={linkClass} to="/my-applications" onClick={onNavigate}><MenuIcon icon={DocumentTextIcon} />Candidate Profile</Link>
        <Link className={linkClass} to="/my-applications" onClick={onNavigate}><MenuIcon icon={DocumentTextIcon} />Candidate Profile</Link>
      ) : (
        <Link
          to="/my-applications"
          viewTransition
          className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 ${dark ? 'glass-dark text-white' : 'border border-brand-200 bg-white/80 text-brand-700 hover:bg-brand-50'}`}
        >
          <UserCircleIcon className="w-5 h-5" aria-hidden="true" />
          Candidate Profile
        </Link>
      )}
      {candidate && stacked ? (
        <>
          <Link className={linkClass} to="/profile" onClick={onNavigate}><MenuIcon icon={UserCircleIcon} />My Profile</Link>
          <Link className={linkClass} to="/settings/notifications" onClick={onNavigate}><MenuIcon icon={BellIcon} />Notifications</Link>
          <button type="button" className={linkClass} onClick={() => { onNavigate?.(); logout() }}>Sign out</button>
        </>
      ) : null}
      {candidate && !stacked ? (
        <Menu as="div" className="relative">
          <MenuButton className="px-4 text-sm font-semibold text-white rounded-full min-h-11 min-w-11 bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">{candidate.initials || candidate.name}</MenuButton>
          {/* Rendered above the whole page (not inside the header) on a solid background, so nothing shows through. */}
          <MenuItems
            anchor={{ to: 'bottom end', gap: 10, padding: 12 }}
            transition
            className="z-[70] w-64 origin-top-right rounded-2xl border border-border bg-white p-1.5 shadow-lift ring-1 ring-black/5 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
          >
            <div className="flex items-center gap-3 px-3 pt-2 pb-3">
              <span className="flex items-center justify-center w-10 h-10 text-sm font-semibold text-white rounded-full shrink-0 bg-gradient-to-br from-brand-500 to-brand-700" aria-hidden="true">{candidate.initials}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold truncate text-ink">{candidate.name}</span>
                {candidate.email ? <span className="block text-xs truncate text-muted">{candidate.email}</span> : null}
              </span>
            </div>
            <div className="border-t border-border pt-1.5">
              {[
                { to: '/profile', label: 'My Profile', icon: UserCircleIcon },
                { to: '/my-applications', label: 'My Applications', icon: DocumentTextIcon },
                { to: '/settings/notifications', label: 'Notifications', icon: BellIcon },
              ].map((item) => (
                <MenuItem key={item.to}>
                  <Link className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink transition data-[focus]:bg-brand-50 data-[focus]:text-brand-700" to={item.to} onClick={onNavigate}>
                    <item.icon className="w-5 h-5 text-muted" aria-hidden="true" />
                    {item.label}
                  </Link>
                </MenuItem>
              ))}
            </div>
            <div className="mt-1.5 border-t border-border pt-1.5">
              <MenuItem>
                <button type="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-danger transition data-[focus]:bg-red-50" onClick={() => { onNavigate?.(); logout() }}>
                  <ArrowRightStartOnRectangleIcon className="w-5 h-5" aria-hidden="true" />
                  Sign out
                </button>
              </MenuItem>
            </div>
          </MenuItems>
        </Menu>
      ) : null}
      {!candidate ? <Button className="whitespace-nowrap" onClick={() => { onNavigate?.(); startGoogleSignIn() }}>Sign in</Button> : null}
      {!candidate ? <Button className="whitespace-nowrap" onClick={() => { onNavigate?.(); startGoogleSignIn() }}>Sign in</Button> : null}
    </>
  )
}
