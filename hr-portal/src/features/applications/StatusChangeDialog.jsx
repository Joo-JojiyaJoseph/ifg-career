import PropTypes from 'prop-types'
import { ArrowRightIcon, ArrowsRightLeftIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import { StatusBadge } from '@shared/ui/Badge'
import { Button } from '@shared/ui/Button'
import { Modal } from '@shared/ui/Modal'

/**
 * Asks HR to confirm a status change before it is saved: who and which role, the current and the new status side by
 * side, and what the change means. Used for one application (from the candidate page or the list) and for a bulk
 * change (`count` applications).
 */
export function StatusChangeDialog({ open, onClose, onConfirm, loading = false, from, to, candidate, role, count }) {
  const rejecting = to?.value === 'rejected'
  const bulk = typeof count === 'number'
  const label = to?.label ?? ''

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={rejecting ? (bulk ? `Reject ${count} ${count === 1 ? 'application' : 'applications'}?` : 'Reject this application?') : `Move to ${label}?`}
      icon={rejecting ? ExclamationTriangleIcon : ArrowsRightLeftIcon}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant={rejecting ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
            {rejecting ? (bulk ? `Reject ${count}` : 'Reject application') : bulk ? `Move ${count} to ${label}` : `Move to ${label}`}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="overflow-hidden rounded-2xl border border-border">
          <div className="bg-gradient-to-r from-brand-700 to-brand-500 px-4 py-3 text-white">
            {bulk ? (
              <p className="font-display font-semibold">{count} selected {count === 1 ? 'application' : 'applications'}</p>
            ) : (
              <>
                <p className="font-display font-semibold">{candidate}</p>
                {role ? <p className="text-sm text-white/80">{role}</p> : null}
              </>
            )}
          </div>
          <div className="flex items-center justify-center gap-3 bg-white px-4 py-4">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">From</span>
              {from ? <StatusBadge status={from} /> : <span className="text-sm text-slate-600">Current</span>}
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600"><ArrowRightIcon className="h-4 w-4" aria-label="to" /></span>
            <div className="flex flex-col items-center gap-1">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">To</span>
              {to ? <StatusBadge status={to.value} /> : null}
            </div>
          </div>
        </div>
        {rejecting ? (
          <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
            <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            This closes the application. The candidate sees it as closed in My Applications.
          </p>
        ) : null}
        <p className="flex items-start gap-2 text-sm text-slate-600">
          <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          The candidate is not emailed about status changes. You can undo this from the message that appears.
        </p>
      </div>
    </Modal>
  )
}

StatusChangeDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  /** The current status value, e.g. "shortlisted" (left out for a bulk change). */
  from: PropTypes.string,
  /** The new status: { value, label }. */
  to: PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired }),
  candidate: PropTypes.string,
  role: PropTypes.string,
  /** For a bulk change: how many applications. */
  count: PropTypes.number,
}
