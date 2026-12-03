import { useEffect } from 'react'
import { Link } from 'react-router-dom'

const primary = 'inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-6 font-semibold text-white transition duration-200 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'
const secondary = 'inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-white px-6 font-semibold text-brand-700 transition duration-200 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'

/** Shown for any address the careers site does not have, so a wrong link never lands on a blank page. */
export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found · Infolks Group Careers'
    return () => {
      document.title = 'Infolks Group Careers'
    }
  }, [])

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">Error 404</p>
      <h1 className="font-display text-4xl font-semibold text-navy">We couldn’t find that page</h1>
      <p className="text-muted">The link may be old or mistyped. You can head back to the careers page or look through our open roles.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link to="/" className={primary}>Back to careers</Link>
        <Link to="/jobs" className={secondary}>Browse open roles</Link>
      </div>
    </section>
  )
}
