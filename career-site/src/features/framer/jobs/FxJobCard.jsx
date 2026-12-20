import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { EntityLogo } from '@shared/ui/BrandLogo'
import { formatDate } from '@shared/lib/formatDate'
import { isInternship } from './isInternship'

const NAVY = 'text-[rgb(13,43,133)]'

function Dates({ job }) {
  return (
    <div className={`font-fxbody text-base leading-[1.35] ${NAVY}`}>
      <p className="m-0">Posted on <span className="text-[rgb(36,89,201)]">{formatDate(job.posted_at)}</span></p>
      {job.last_date_to_apply ? <p className="m-0">Apply before <span className="font-semibold text-[rgb(36,89,201)]">{formatDate(job.last_date_to_apply)}</span></p> : null}
    </div>
  )
}

Dates.propTypes = { job: PropTypes.object.isRequired }

/** A role card, as in the Framer design: full-time roles show the company, a blue title and details; internships get a badge and a summary. */
export function FxJobCard({ job, onHover }) {
  const internship = isInternship(job)
  const link = 'group relative flex h-full flex-col rounded-3xl bg-white p-8 shadow-[0_12px_40px_-12px_rgba(13,43,133,0.18)] transition duration-300 ease-fx hover:-translate-y-1 hover:shadow-[0_26px_50px_-24px_rgba(13,43,133,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]'

  if (internship) {
    return (
      <Link to={job.path} viewTransition onMouseEnter={onHover} onFocus={onHover} className={link}>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-[#0097FC] px-3 py-1.5 font-fxbody text-[11px] font-bold uppercase tracking-wide text-white">Internship</span>
          {job.department?.name ? <span className="font-fxbody text-base text-[rgb(15,23,42)]">{job.department.name}</span> : null}
        </div>
        <h2 className="m-0 mt-5 font-fx text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[rgb(36,89,201)]">{job.title}</h2>
        {job.summary ? <p className="m-0 mt-3 line-clamp-3 font-fxbody text-base leading-[1.5] text-[rgb(100,112,140)]">{job.summary}</p> : null}
        <div className="mt-auto flex flex-col gap-2 pt-10">
          <p className={`m-0 flex flex-wrap items-center gap-x-5 font-fxbody text-base ${NAVY}`}>
            {job.location ? <span>📍 {job.location}</span> : null}
            <span>Posted {formatDate(job.posted_at)}</span>
          </p>
          {job.last_date_to_apply ? <p className={`m-0 font-fxbody text-base ${NAVY}`}>Apply before <span className="font-semibold text-[rgb(36,89,201)]">{formatDate(job.last_date_to_apply)}</span></p> : null}
          <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-[rgb(13,43,133)] px-5 py-3 font-fxbody text-base font-semibold text-white transition group-hover:bg-[#0a2370]">View Details <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    )
  }

  return (
    <Link to={job.path} viewTransition onMouseEnter={onHover} onFocus={onHover} className={link}>
      <div className="flex items-center gap-3">
        {job.entity ? <EntityLogo entity={job.entity} size="sm" className="!h-10 !w-10 !rounded-lg" /> : null}
        <span className={`font-fxbody text-lg font-semibold ${NAVY}`}>{job.entity?.name}</span>
      </div>
      <h2 className="m-0 mt-5 font-fx text-[clamp(1.5rem,2vw,30px)] font-semibold leading-[1.15] tracking-[-0.02em] text-[rgb(36,89,201)]">{job.title}</h2>
      <ul className={`m-0 mt-4 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 font-fxbody text-base ${NAVY}`}>
        {job.department?.name ? <li className="flex items-center gap-2"><span aria-hidden="true">💼</span>{job.department.name}</li> : null}
        {job.level?.label ? <li className="flex items-center gap-2"><span aria-hidden="true">🎓</span>{job.level.label}</li> : null}
        {job.location ? <li className="flex items-center gap-2"><span aria-hidden="true">📍</span>{job.location}</li> : null}
      </ul>
      <div className="mt-auto flex items-end justify-between gap-4 border-t border-[rgb(227,232,244)] pt-5 mt-6">
        <Dates job={job} />
        <span className={`inline-flex items-center gap-1 font-fxbody text-base font-semibold ${NAVY}`}>View Details</span>
      </div>
    </Link>
  )
}

FxJobCard.propTypes = {
  job: PropTypes.object.isRequired,
  onHover: PropTypes.func,
}
