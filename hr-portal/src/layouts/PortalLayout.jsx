import PropTypes from 'prop-types'
import { Fragment, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bars3Icon,
  BriefcaseIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  EllipsisHorizontalIcon,
  HomeIcon,
  MegaphoneIcon,
  PaintBrushIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { GroupLogo } from '@shared/ui/BrandLogo'
import { PageTransition } from '@shared/ui/Motion'
import { SlideOver } from '@shared/ui/Modal'
import { BuildingTeamsIllustration } from '@shared/ui/illustrations/BuildingTeams'
import { NotificationBell } from '@shared/ui/NotificationBell'
import { useAuth } from '../features/auth/AuthProvider'
import { useNotifications } from '../features/notifications/useNotifications'
import { GlobalSearch } from '../features/search/GlobalSearch'

const items = [
  { to: '/', label: 'Dashboard', icon: HomeIcon, end: true },
  { to: '/jobs', label: 'Jobs', icon: BriefcaseIcon, group: 'Hiring' },
  { to: '/candidates', label: 'Candidates', icon: UsersIcon, group: 'Hiring' },
  { to: '/applications', label: 'Applications', icon: DocumentTextIcon, group: 'Hiring' },
  { to: '/interviews', label: 'Interviews', icon: CalendarDaysIcon, group: 'Hiring' },
  { to: '/talent', label: 'Talent Community', icon: MegaphoneIcon, group: 'Engagement' },
  { to: '/content', label: 'Website Content', icon: PaintBrushIcon, group: 'Engagement' },
  { to: '/reports', label: 'Reports', icon: ChartBarIcon, group: 'Engagement' },
]

export function PortalLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const bell = useNotifications()
  const nav = [
    ...items,
    ...(user?.permissions?.includes('settings.users') || user?.permissions?.includes('settings.lists')
      ? [{ to: '/settings', label: 'Settings', icon: Cog6ToothIcon, group: 'Admin' }]
      : []),
    ...(user?.permissions?.includes('audit.view')
      ? [{ to: '/audit', label: 'Audit Log', icon: ShieldCheckIcon, group: 'Admin' }]
      : []),
  ]

  const [scrolled, setScrolled] = useState(false)
  const current = [...nav].reverse().find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  async function signOut() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="relative isolate min-h-dvh bg-[#f3f7fd] md:grid md:grid-cols-[5.25rem_minmax(0,1fr)] md:bg-gradient-to-b md:from-brand-800 md:via-brand-900 md:to-[#082f66] md:p-3 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      {/* Tablets get a slim icon rail; laptops and up get the full sidebar. Phones use the bottom tab bar. */}
      <aside className="relative isolate hidden text-white md:sticky md:top-3 md:flex md:h-[calc(100dvh-1.5rem)] md:flex-col">
        <SidebarBody items={nav} user={user} />
      </aside>
      <div className="flex min-h-dvh min-w-0 flex-col md:min-h-[calc(100dvh-1.5rem)] md:rounded-[2rem] md:bg-[#f3f7fd] md:shadow-[0_30px_60px_-30px_rgba(3,20,60,0.65)]">
        <header
          className={`sticky top-0 z-30 md:rounded-t-[2rem] flex items-center gap-2 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6 xl:px-8 transition duration-200 sm:gap-3 sm:py-4 ${scrolled ? 'border-b border-brand-100/70 bg-white/80 shadow-card backdrop-blur-xl backdrop-saturate-150' : 'border-b border-transparent'}`}
        >
          <button
            type="button"
            className="glass min-h-11 min-w-11 shrink-0 rounded-full md:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Bars3Icon className="mx-auto h-6 w-6 text-brand-700" />
          </button>
          {current ? (
            <nav className="hidden shrink-0 items-center gap-1.5 text-sm xl:flex" aria-label="Breadcrumb">
              <span className="text-muted">Portal</span>
              <ChevronRightIcon className="h-3.5 w-3.5 text-muted/60" aria-hidden="true" />
              <span className="font-semibold text-ink">{current.label}</span>
            </nav>
          ) : null}
          <GlobalSearch />
          <NotificationBell
            count={bell.count}
            items={bell.items}
            onSelect={bell.open}
            onMarkAll={bell.markAll}
            footer={
              <NavLink
                to="/notifications"
                className="flex min-h-11 items-center justify-center rounded-xl text-sm font-medium text-brand-700 hover:bg-brand-50"
              >
                See all notifications
              </NavLink>
            }
          />
          <Menu as="div" className="relative">
            <MenuButton
              className="glass flex min-h-11 shrink-0 items-center gap-2 rounded-full px-1.5 transition duration-200 hover:bg-white/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:px-2 sm:pr-3"
              aria-label="Account menu"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-xs font-semibold text-white">
                {user?.initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium">{user?.name}</span>
                <span className="block text-xs text-muted">{user?.role}</span>
              </span>
              <ChevronDownIcon className="hidden h-4 w-4 text-muted sm:block" />
            </MenuButton>
            <MenuItems
              transition
              anchor={{ to: 'bottom end', gap: 10, padding: 12 }}
              className="z-[70] w-60 origin-top-right rounded-2xl border border-border bg-white p-1.5 shadow-lift ring-1 ring-black/5 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
            >
              <MenuItem>
                <NavLink
                  to="/notifications"
                  className="block min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-sm data-[focus]:bg-brand-50"
                >
                  Notifications
                </NavLink>
              </MenuItem>
              <MenuItem>
                <NavLink
                  to="/account/notifications"
                  className="block min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-sm data-[focus]:bg-brand-50"
                >
                  Notification preferences
                </NavLink>
              </MenuItem>
              <MenuItem>
                <button
                  type="button"
                  className="min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm data-[focus]:bg-brand-50"
                  onClick={signOut}
                >
                  Sign out
                </button>
              </MenuItem>
            </MenuItems>
          </Menu>
        </header>
        <main className="mx-auto w-full max-w-[120rem] flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-6 md:pb-10 xl:px-8">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
      <SlideOver open={open} onClose={() => setOpen(false)} title="Infolks Group">
        <nav className="flex flex-col gap-1">
          {nav.map((item, index) => (
            <Fragment key={item.to}>
              {item.group && item.group !== nav[index - 1]?.group ? (
                <p className="mb-1 mt-3 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  {item.group}
                </p>
              ) : null}
              <NavLink
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition duration-200 ${isActive ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow' : 'text-navy hover:bg-brand-50'}`
                }
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
                {item.label}
              </NavLink>
            </Fragment>
          ))}
        </nav>
      </SlideOver>
      <BottomTabs items={nav} onMore={() => setOpen(true)} />
    </div>
  )
}

const tabPaths = ['/', '/jobs', '/candidates', '/interviews']

/** Phones only: the four most used sections plus "More" (opens the full menu), like a native app. */
function BottomTabs({ items, onMore }) {
  const tabs = tabPaths.map((path) => items.find((item) => item.to === path)).filter(Boolean)
  const short = { 'Talent Community': 'Talent', 'Website Content': 'Content' }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/60 bg-white/80 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-12px_rgba(7,28,62,0.18)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
      aria-label="Main sections"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-1">
        {tabs.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${isActive ? 'text-brand-700' : 'text-muted hover:text-navy'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-8 w-14 items-center justify-center rounded-full transition duration-200 ${isActive ? 'bg-brand-100 scale-100' : 'scale-95'}`}
                  >
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {short[item.label] ?? item.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
        <li className="flex-1">
          <button
            type="button"
            onClick={onMore}
            className="flex min-h-16 w-full flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium text-muted transition duration-200 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="flex h-8 w-14 items-center justify-center rounded-full">
              <EllipsisHorizontalIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            More
          </button>
        </li>
      </ul>
    </nav>
  )
}

BottomTabs.propTypes = { items: PropTypes.array.isRequired, onMore: PropTypes.func.isRequired }

function SidebarBody({ items, user }) {
  // The active tab is the same colour as the content panel, with two inverted corners so the two read as one shape.
  const corner = `before:pointer-events-none before:absolute before:right-0 before:-top-5 before:h-5 before:w-5 before:content-[''] before:bg-[radial-gradient(circle_at_0_0,transparent_1.25rem,#f3f7fd_1.25rem)] after:pointer-events-none after:absolute after:right-0 after:-bottom-5 after:h-5 after:w-5 after:content-[''] after:bg-[radial-gradient(circle_at_0_100%,transparent_1.25rem,#f3f7fd_1.25rem)] `

  return (
    <>
      <div className="flex flex-col items-center gap-4 px-3 pb-4 pt-4 lg:items-stretch lg:px-4">
        <span className="hidden rounded-2xl bg-white px-3 py-2 shadow-sm lg:block">
          <GroupLogo />
        </span>
        <span className="lg:hidden" title="Infolks Group HR portal">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white font-display text-sm font-semibold text-brand-700 shadow-sm">IG</span>
        </span>
        <div className="flex items-center gap-3 lg:rounded-2xl lg:bg-white/10 lg:p-3 lg:ring-1 lg:ring-white/15">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-300 to-brand-500 text-sm font-semibold text-white ring-2 ring-white/60" aria-hidden="true">
            {user?.initials}
          </span>
          <span className="hidden min-w-0 lg:block">
            <span className="block truncate text-sm font-semibold text-white">{user?.name}</span>
            <span className="block truncate text-xs text-white/70">{user?.role || 'HR portal'}</span>
          </span>
        </div>
      </div>
      <nav className="no-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto py-2 pl-2.5 pr-0 lg:pl-3" aria-label="Portal">
        {items.map((item, index) => (
          <Fragment key={item.to}>
            {item.group && item.group !== items[index - 1]?.group ? (
              <p className="mb-1 mt-4 hidden px-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white/50 lg:block">
                {item.group}
              </p>
            ) : null}
            <NavLink
              to={item.to}
              end={item.end}
              title={item.label}
              className={({ isActive }) =>
                `group relative flex min-h-12 items-center justify-center gap-3 px-3 text-sm transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 lg:min-h-11 lg:justify-start ${isActive ? `rounded-l-2xl bg-[#f3f7fd] font-semibold text-brand-800 ${corner}` : 'mr-3 rounded-xl text-white/80 hover:bg-white/10 hover:text-white'}`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`h-5 w-5 shrink-0 transition duration-200 ${isActive ? 'text-brand-600' : 'text-white/70 group-hover:scale-110 group-hover:text-white'}`}
                    aria-hidden="true"
                  />
                  <span className="sr-only lg:not-sr-only">{item.label}</span>
                </>
              )}
            </NavLink>
          </Fragment>
        ))}
      </nav>
      <div className="mx-4 mb-4 mt-3 hidden rounded-2xl bg-white/95 px-3 pb-3 pt-2 shadow-sm lg:block">
        <BuildingTeamsIllustration className="h-14 w-full" />
        <p className="text-center text-xs font-medium text-navy/80">Building Great Teams Together</p>
      </div>
    </>
  )
}

SidebarBody.propTypes = {
  items: PropTypes.array.isRequired,
  user: PropTypes.shape({ name: PropTypes.string, role: PropTypes.string, initials: PropTypes.string }),
}
