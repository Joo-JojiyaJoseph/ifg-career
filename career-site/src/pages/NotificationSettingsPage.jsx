import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BellAlertIcon, BellSlashIcon, CalendarDaysIcon, CheckBadgeIcon, CheckCircleIcon, DocumentTextIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import { client, ensureCsrf } from '@shared/api/createClient'
import { Checkbox } from '@shared/ui/Input'
import { Skeleton } from '@shared/ui/Skeleton'
import { useToast } from '@shared/ui/Toast'
import { useCandidateAuth } from '../features/auth/AuthProvider'
import { startGoogleSignIn } from '../features/auth/api'
import { listQuery, markAllRead, markRead } from '../features/notifications/api'
import { CARD, GHOST_BTN, LABEL, PRIMARY_BTN, PageBand, PageBody, PageMessage } from '../features/framer/account/AccountUi'

const ICONS = {
  application_received: DocumentTextIcon,
  application_selected: CheckBadgeIcon,
  application_shortlisted: CheckCircleIcon,
  interview_scheduled: CalendarDaysIcon,
  interview_updated: CalendarDaysIcon,
  interview_cancelled: CalendarDaysIcon,
}

const TONES = {
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  info: 'bg-white text-[#0D2B85] ring-1 ring-[#BFE4FF]',
}

function timeAgo(iso) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return 'Just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** The candidate's notifications: what happened to their applications and interviews, plus the job-alert email choice. */
export function NotificationSettingsPage() {
  const { candidate, loading } = useCandidateAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const notifications = useQuery({ ...listQuery, enabled: Boolean(candidate) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['candidate-notifications'] })

  const readAll = useMutation({ mutationFn: markAllRead, onSuccess: refresh, onError: (error) => toast.push({ tone: 'error', message: error.message }) })
  const readOne = useMutation({ mutationFn: markRead, onSuccess: refresh })
  const save = useMutation({
    mutationFn: async (isSubscribed) => {
      await ensureCsrf()
      const { data } = await client.put('/api/v1/candidate/subscription', { is_subscribed: isSubscribed })
      return data
    },
    onSuccess: (_data, isSubscribed) => {
      queryClient.invalidateQueries({ queryKey: ['candidate', 'me'] })
      toast.push({ tone: 'success', message: isSubscribed ? "You're in the talent community." : 'You will no longer get talent community emails.' })
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })

  useEffect(() => {
    document.title = 'Notifications · Infolks Group Careers'
  }, [])

  if (!loading && !candidate) {
    return (
      <PageMessage eyebrow="Careers at Infolks Group" title="Sign in to see" accent="notifications">
        <p className="m-0 font-fxbody text-base text-[#334155]">Updates about your applications and interviews appear here once you sign in with Google.</p>
        <button type="button" className={`${PRIMARY_BTN} mt-6`} onClick={() => startGoogleSignIn('/settings/notifications')}>Sign in with Google</button>
      </PageMessage>
    )
  }
  if (!candidate) return null

  const items = notifications.data?.data ?? []
  const unread = notifications.data?.unread ?? 0

  function open(item) {
    if (!item.read_at) readOne.mutate(item.id)
    if (item.url) navigate(item.url)
  }

  return (
    <>
      <PageBand eyebrow="Careers at Infolks Group" title="Your" accent="notifications">
        <span>{unread ? `${unread} unread` : 'You are all caught up'}</span>
      </PageBand>
      <PageBody>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className={`${CARD} p-[30px] max-[640px]:p-5`} aria-labelledby="notif-title">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="notif-title" className="m-0 font-fx text-[clamp(24px,2.2vw,30px)] font-bold tracking-[-0.03em] text-[#0D2B85]">Recent <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">updates</span></h2>
              {unread ? <button type="button" className={GHOST_BTN} disabled={readAll.isPending} onClick={() => readAll.mutate()}>Mark all as read</button> : null}
            </div>

            {notifications.isLoading ? <div className="flex flex-col gap-3"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div> : null}
            {notifications.isError ? <p className="m-0 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger" role="alert">Your notifications could not be loaded. Please try again.</p> : null}
            {notifications.isSuccess && items.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#F4F7FD] px-6 py-12 text-center">
                <BellSlashIcon className="h-9 w-9 text-[#64748B]" aria-hidden="true" />
                <p className="m-0 font-fx text-lg font-semibold text-[#071A55]">No notifications yet</p>
                <p className="m-0 max-w-[380px] font-fxbody text-[15px] text-[#334155]">When you apply, or the hiring team updates an application or schedules an interview, you will see it here.</p>
                <Link to="/jobs" className={`${PRIMARY_BTN} mt-2`}>Find a role</Link>
              </div>
            ) : null}

            {items.length ? (
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {items.map((item) => {
                  const Icon = ICONS[item.type] ?? InformationCircleIcon
                  const unreadItem = !item.read_at
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => open(item)}
                        className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition duration-200 hover:border-[#0097FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD0FF] ${unreadItem ? 'border-[#BFE4FF] bg-[#EAF6FF]' : 'border-[rgba(13,43,133,0.14)] bg-white'}`}
                      >
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONES[item.level] ?? TONES.info}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-3">
                            <b className="font-fx text-base font-semibold text-[#071A55]">{item.title}</b>
                            <span className="flex shrink-0 items-center gap-2 font-fxbody text-xs text-[#64748B]">
                              {unreadItem ? <span className="h-2 w-2 rounded-full bg-[#0097FC]"><span className="sr-only">Unread</span></span> : null}
                              {timeAgo(item.created_at)}
                            </span>
                          </span>
                          <span className="mt-1 block font-fxbody text-[15px] leading-[1.55] text-[#334155]">{item.message}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : null}
          </section>

          <aside className={`${CARD} p-7 lg:sticky lg:top-[120px]`} aria-label="Email preferences">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F7FD] text-[#0D2B85]"><BellAlertIcon className="h-5 w-5" aria-hidden="true" /></span>
            <p className={`m-0 mt-4 ${LABEL}`}>Email</p>
            <h3 className="m-0 mt-1.5 font-fx text-xl font-bold tracking-[-0.02em] text-[#071A55]">Job alerts</h3>
            <p className="m-0 mb-5 mt-2 font-fxbody text-[15px] leading-[1.55] text-[#334155]">Hear from Infolks Group when new roles open that may suit you.</p>
            <Checkbox
              label="Email me about new roles"
              checked={Boolean(candidate.talent_subscribed)}
              disabled={save.isPending}
              onChange={(event) => save.mutate(event.target.checked)}
            />
          </aside>
        </div>
      </PageBody>
    </>
  )
}
