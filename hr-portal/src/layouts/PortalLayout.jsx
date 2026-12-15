import PropTypes from 'prop-types'
import { Fragment, useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { m } from 'framer-motion'
import {
  Bars3Icon,
  BriefcaseIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ChevronDoubleLeftIcon,
  ChevronDownIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  EllipsisHorizontalIcon,
  HomeIcon,
  LifebuoyIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { GroupLogo } from '@shared/ui/BrandLogo'
import { PageTransition } from '@shared/ui/Motion'
import { SlideOver } from '@shared/ui/Modal'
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
  { to: '/talent', label: 'Talent Community', icon: MegaphoneIcon, group: 'Enlist & Onboard' },
  { to: '/reports', label: 'Reports', icon: ChartBarIcon, group: 'Enlist & Onboard' },
]

const crumbs = {
  jobs: 'Jobs',
  candidates: 'Candidates',
  applications: 'Applications',
  interviews: 'Interviews',
  talent: 'Talent Community',
  reports: 'Reports',
  settings: 'Settings',
  audit: 'Audit Log',
  notifications: 'Notifications',
  account: 'Account',
}

const supportEmail = 'recruitment@infolksgroup.com'

export function PortalLayout() {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('hr-sidebar-collapsed') === '1'
    } catch {
      return false
    }
  })
  const { user, logout } = useAuth()
  const navigate = useNavigate()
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function toggleSidebar() {
    setCollapsed((value) => {
      try {
        window.localStorage.setItem('hr-sidebar-collapsed', value ? '0' : '1')
      } catch {
        // storage unavailable: the choice just lasts for this visit
      }
      return !value
    })
  }

  async function signOut() {
    await logout()
    navigate('/login')
  }

  return (
    <div className={`relative isolate min-h-dvh career-bg md:grid md:grid-cols-[5.5rem_minmax(0,1fr)] md:gap-4 md:p-3 md:transition-[grid-template-columns] md:duration-300 ${collapsed ? 'lg:grid-cols-[5.5rem_minmax(0,1fr)]' : 'lg:grid-cols-[17.5rem_minmax(0,1fr)]'}`}>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-200/40 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 h-[30rem] w-[30rem] rounded-full bg-brand-100/60 blur-3xl" />
      </div>
      {/* Tablets get a slim icon rail; laptops and up get the full sidebar. Phones use the bottom tab bar. */}
      <aside
        className="sidebar-glow group/side relative isolate hidden overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#050B24] via-[#0A2A8C] to-[#0F52D6] text-white shadow-[0_30px_60px_-30px_rgba(5,11,36,0.9)] ring-1 ring-white/10 md:sticky md:top-3 md:flex md:h-[calc(100dvh-1.5rem)] md:flex-col"
        onMouseMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`)
          event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`)
        }}
      >
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/side:opacity-100 [background:radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,30%),rgba(255,255,255,0.14),transparent_70%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent_55%)]" aria-hidden="true" />
        <m.div className="pointer-events-none absolute -bottom-24 -left-20 -z-10 h-72 w-72 rounded-full bg-brand-400/30 blur-3xl" animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.9, 0.5] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true" />
        <SidebarBody items={nav} collapsed={collapsed} onToggle={toggleSidebar} />
      </aside>
      <div className="flex min-h-dvh min-w-0 flex-col md:min-h-0">
        <header
          className={`sticky top-0 z-30 flex items-center gap-2 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] transition duration-200 sm:gap-3 md:top-3 md:mb-3 md:rounded-2xl md:px-4 md:py-2.5 md:pt-2.5 ${scrolled ? 'bg-white/85 shadow-[0_10px_30px_-18px_rgba(10,18,38,0.35)] backdrop-blur-xl' : 'md:bg-white/60 md:backdrop-blur'}`}
        >
          <button
            type="button"
            className="min-h-11 min-w-11 shrink-0 rounded-full bg-white shadow-sm ring-1 ring-slate-200 md:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Bars3Icon className="mx-auto h-6 w-6 text-brand-700" />
          </button>
          <Breadcrumbs />
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3 md:flex-none">
            <div className="min-w-0 flex-1 overflow-hidden rounded-full md:w-[22rem] md:flex-none md:overflow-visible xl:w-[26rem]">
              <GlobalSearch />
            </div>
            <div className="shrink-0"><NotificationBell
              count={bell.count}
              items={bell.items}
              onSelect={bell.open}
              onMarkAll={bell.markAll}
              footer={
                <NavLink to="/notifications" className="flex min-h-11 items-center justify-center rounded-xl text-sm font-medium text-brand-700 hover:bg-brand-50">
                  See all notifications
                </NavLink>
              }
            /></div>
            <Menu as="div" className="relative">
              <MenuButton className="flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-1.5 shadow-sm ring-1 ring-slate-200 transition duration-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:px-2 sm:pr-3" aria-label="Account menu">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-ink text-xs font-semibold text-white">{user?.initials}</span>
                <span className="hidden text-left sm:block">
                  <span className="block text-sm font-semibold leading-tight">{user?.name}</span>
                  <span className="block text-xs text-muted">{user?.role}</span>
                </span>
                <ChevronDownIcon className="hidden h-4 w-4 text-muted sm:block" />
              </MenuButton>
              <MenuItems transition anchor={{ to: 'bottom end', gap: 10, padding: 12 }} className="z-[70] w-60 origin-top-right rounded-2xl border border-border bg-white p-1.5 shadow-lift ring-1 ring-black/5 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0">
                <MenuItem>
                  <NavLink to="/notifications" className="block min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-sm data-[focus]:bg-brand-50">Notifications</NavLink>
                </MenuItem>
                <MenuItem>
                  <NavLink to="/account/notifications" className="block min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-sm data-[focus]:bg-brand-50">Notification preferences</NavLink>
                </MenuItem>
                <MenuItem>
                  <button type="button" className="min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm data-[focus]:bg-brand-50" onClick={signOut}>Sign out</button>
                </MenuItem>
              </MenuItems>
            </Menu>
          </div>
        </header>
        <main className="w-full flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-1 md:pb-6">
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
  const short = { 'Talent Community': 'Talent' }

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

function Breadcrumbs() {
  const { pathname } = useLocation()
  const first = pathname.split('/').filter(Boolean)[0]
  const label = first ? (crumbs[first] ?? 'Page') : 'Dashboard'
  return (
    <nav aria-label="Breadcrumb" className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-sm lg:flex">
      <span className="text-muted">HR Portal</span>
      <ChevronRightIcon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      <span className="truncate font-semibold text-ink" aria-current="page">{label}</span>
    </nav>
  )
}

function groupItems(items) {
  const groups = []
  items.forEach((item) => {
    if (!item.group) {
      groups.push({ name: null, items: [item] })
      return
    }
    const last = groups[groups.length - 1]
    if (last && last.name === item.group) last.items.push(item)
    else groups.push({ name: item.group, items: [item] })
  })
  return groups
}

function SidebarBody({ items, collapsed, onToggle }) {
  const { pathname } = useLocation()
  const groups = useMemo(() => groupItems(items), [items])
  const [closed, setClosed] = useState({})
  // Labels show on laptops and up unless the sidebar is collapsed; tablets always get the icon rail.
  const label = collapsed ? 'sr-only' : 'sr-only lg:not-sr-only lg:relative'

  return (
    <>
      <div className={`flex items-center px-3 pb-3 pt-5 ${collapsed ? 'flex-col gap-3' : 'justify-center lg:justify-between lg:px-4'}`}>
        <span className={collapsed ? '' : 'lg:hidden'} title="Infolks Group HR portal">
          <m.span whileHover={{ rotate: -6, scale: 1.06 }} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-white/25 to-white/5 font-display text-sm font-semibold ring-1 ring-white/25 backdrop-blur">IG</m.span>
        </span>
        {collapsed ? null : (
          <span className="hidden rounded-2xl bg-white/[0.08] px-3 py-2 ring-1 ring-white/10 lg:block">
            <GroupLogo tone="dark" />
          </span>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/80 ring-1 ring-white/10 transition duration-200 hover:bg-white/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white lg:flex"
        >
          <ChevronDoubleLeftIcon className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {collapsed ? null : <p className="px-5 pb-1 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-white/40 max-lg:hidden">HR portal</p>}

      <nav className="no-scrollbar flex flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 pb-2 pt-1 lg:px-3" aria-label="Portal">
        {groups.map((group, groupIndex) => {
          const hasActive = group.items.some((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
          const isOpen = collapsed ? true : group.name ? (closed[group.name] === undefined ? true : !closed[group.name]) || hasActive : true
          return (
            <m.div key={group.name ?? 'top'} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + groupIndex * 0.07, duration: 0.4 }}>
              {group.name ? (
                collapsed ? (
                  <span className="mx-3 my-2 block h-px bg-white/10" aria-hidden="true" />
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setClosed((current) => ({ ...current, [group.name]: isOpen }))}
                      aria-expanded={isOpen}
                      className="mt-3 hidden min-h-9 w-full items-center justify-between rounded-xl px-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white/50 transition duration-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 lg:flex"
                    >
                      <span className="flex items-center gap-2">{group.name}<span className="rounded-full bg-white/10 px-1.5 text-[0.65rem] tracking-normal text-white/70">{group.items.length}</span></span>
                      <ChevronDownIcon className={`h-4 w-4 transition-transform duration-300 ${isOpen ? '' : '-rotate-90'}`} aria-hidden="true" />
                    </button>
                    <span className="mx-3 my-2 block h-px bg-white/10 lg:hidden" aria-hidden="true" />
                  </>
                )
              ) : null}
              <m.div
                initial={false}
                animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden max-lg:!h-auto max-lg:!opacity-100"
              >
                <ul className="flex flex-col gap-1 py-0.5">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <NavLink to={item.to} end={item.end} title={item.label} className={`group relative flex min-h-12 items-center gap-3 rounded-2xl px-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${collapsed ? 'justify-center' : 'justify-center lg:justify-start'}`}>
                        {({ isActive }) => (
                          <>
                            {isActive ? (
                              <m.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-white shadow-[0_16px_30px_-14px_rgba(0,0,0,0.6)]" transition={{ type: 'spring', stiffness: 420, damping: 36 }} aria-hidden="true" />
                            ) : (
                              <span className="absolute inset-0 rounded-2xl bg-white/0 transition duration-200 group-hover:bg-white/[0.09]" aria-hidden="true" />
                            )}
                            <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition duration-300 ${isActive ? 'bg-gradient-to-br from-[#0A2A8C] to-brand-500 text-white shadow-md shadow-brand-500/40' : 'bg-white/10 text-white/80 group-hover:scale-110 group-hover:bg-white/20 group-hover:text-white'}`}>
                              <item.icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className={`transition duration-200 ${label} ${isActive ? 'font-semibold text-ink' : 'text-white/80 group-hover:translate-x-0.5 group-hover:text-white'}`}>{item.label}</span>
                            {isActive && !collapsed ? <span className="relative ml-auto hidden h-2 w-2 rounded-full bg-brand-500 lg:block" aria-hidden="true" /> : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </m.div>
            </m.div>
          )
        })}
      </nav>

      {collapsed ? (
        <a href={`mailto:${supportEmail}`} title="Contact support" aria-label="Contact support" className="mx-auto mb-4 mt-2 hidden h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/10 transition duration-200 hover:scale-105 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white lg:flex">
          <LifebuoyIcon className="h-5 w-5" aria-hidden="true" />
        </a>
      ) : (
        <div className="mx-3 mb-3 mt-2 hidden rounded-2xl bg-gradient-to-br from-white/15 to-white/[0.04] p-4 ring-1 ring-white/15 backdrop-blur lg:block [@media(max-height:860px)]:!hidden">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-700"><LifebuoyIcon className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <p className="text-sm font-semibold">Need help?</p>
              <p className="text-xs text-white/65">We&apos;re here to help.</p>
            </div>
          </div>
          <a href={`mailto:${supportEmail}`} className="mt-3 flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-white text-sm font-semibold text-ink transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            Contact support <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  )
}

SidebarBody.propTypes = { items: PropTypes.array.isRequired, collapsed: PropTypes.bool, onToggle: PropTypes.func }
