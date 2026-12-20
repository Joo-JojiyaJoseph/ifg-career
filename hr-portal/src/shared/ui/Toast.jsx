import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/solid'
import { XMarkIcon } from '@heroicons/react/24/outline'

const ToastContext = createContext(null)

let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    (toast) => {
      const id = nextId++
      setToasts((current) => [...current, { id, tone: 'info', ...toast }])
      window.setTimeout(() => dismiss(id), toast.duration ?? 4000)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2.5 px-4 md:inset-x-auto md:bottom-auto md:right-6 md:top-[4.75rem] md:items-end md:px-0"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const look = tones[toast.tone] ?? tones.info
          const Icon = look.icon
          const duration = toast.duration ?? 4000
          return (
            <div
              key={toast.id}
              className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_48px_-16px_rgba(15,42,102,0.35)] motion-safe:animate-toast-in"
              role="status"
            >
              <div className="flex items-start gap-3 p-3.5 pr-3">
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${look.badge}`} aria-hidden="true">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1 py-1">
                  <p className="text-sm font-semibold leading-snug text-ink">{toast.message}</p>
                </div>
                {toast.action ? (
                  <button
                    type="button"
                    className={`shrink-0 self-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${look.action}`}
                    onClick={() => { toast.action.onClick(); dismiss(toast.id) }}
                  >
                    {toast.action.label}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-full text-slate-400 transition duration-200 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss"
                >
                  <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left motion-safe:animate-toast-progress ${look.bar}`} style={{ animationDuration: `${duration}ms` }} aria-hidden="true" />
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

const tones = {
  success: { icon: CheckCircleIcon, badge: 'bg-emerald-50 text-emerald-600', bar: 'bg-emerald-500', action: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
  error: { icon: ExclamationCircleIcon, badge: 'bg-red-50 text-red-600', bar: 'bg-red-500', action: 'bg-red-50 text-red-700 hover:bg-red-100' },
  warning: { icon: ExclamationTriangleIcon, badge: 'bg-amber-50 text-amber-600', bar: 'bg-amber-500', action: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
  info: { icon: InformationCircleIcon, badge: 'bg-brand-50 text-brand-600', bar: 'bg-brand-500', action: 'bg-brand-50 text-brand-700 hover:bg-brand-100' },
}

// eslint-disable-next-line react-refresh/only-export-components -- hook shares the provider module
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return context
}

ToastProvider.propTypes = {
  children: PropTypes.node,
}
