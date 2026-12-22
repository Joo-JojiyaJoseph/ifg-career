import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { m, useReducedMotion } from 'framer-motion'
import { EntityLogo } from '@shared/ui/BrandLogo'
import { formatDate } from '@shared/lib/formatDate'
import { EASE } from '../ease'
import { isInternship } from './isInternship'

const INK = 'text-[#0D2B85]'

function Footer({ job }) {
  return (
    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[#E3E8F4] pt-4">
      <div className={`font-fxbody text-[15px] leading-[1.45] ${INK}`}>
        <div>Posted on <span className="text-[#0097FC]">{formatDate(job.posted_at)}</span></div>
        {job.last_date_to_apply ? <div>Apply before <b>{formatDate(job.last_date_to_apply)}</b></div> : null}
      </div>
      <span className={`inline-flex items-center gap-1.5 font-fx text-[15px] font-semibold ${INK}`}>
        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size] duration-[400ms] ease-fx group-hover:bg-[length:100%_1.5px]">View Details</span>
        <span className="inline-block transition-transform duration-[350ms] ease-fx group-hover:translate-x-1" aria-hidden="true">→</span>
      </span>
    </div>
  )
}

Footer.propTypes = { job: PropTypes.object.isRequired }

function Meta({ icon, text }) {
  if (!text) return null
  return <li className={`flex items-center gap-2 font-fxbody text-[15px] ${INK}`}><span aria-hidden="true">{icon}</span>{text}</li>
}

Meta.propTypes = { icon: PropTypes.string.isRequired, text: PropTypes.string }

/**
 * A role card, as in the design's job grid: white card with a thin border, the company, a blue title, the details and the dates.
 * It rises in one after the other, lifts on hover and its logo tilts. Internships get a badge and a summary instead.
 */
export function FxJobCard({ job, onHover, index = 0 }) {
  const reduced = useReducedMotion()
  const internship = isInternship(job)
  const card = 'group relative flex h-full min-w-0 flex-col gap-4 rounded-[20px] border border-[#E3E8F4] bg-white p-[30px] shadow-[0_18px_40px_-30px_rgba(13,43,133,0.35)] transition-[transform,box-shadow,border-color] duration-[450ms] ease-fx hover:-translate-y-1.5 hover:border-[#0097FC]/40 hover:shadow-[0_28px_50px_-28px_rgba(13,43,133,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC] focus-visible:ring-offset-[3px] motion-reduce:transition-none'
  const title = 'm-0 font-fx text-[clamp(1.5rem,2vw,28px)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#2756C9] transition-colors duration-300 group-hover:text-[#0D2B85]'

  return (
    <m.div
      initial={reduced ? false : { opacity: 0, y: 26, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, ease: EASE, delay: Math.min(index, 5) * 0.08 }}
      className="h-full"
    >
      <Link to={job.path} viewTransition onMouseEnter={onHover} onFocus={onHover} className={card}>
        {internship ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-[#0097FC] px-3 py-1.5 font-fx text-[11px] font-semibold uppercase tracking-[0.04em] text-white">Internship</span>
              {job.department?.name ? <span className={`font-fxbody text-[15px] ${INK}`}>{job.department.name}</span> : null}
            </div>
            <h2 className={title}>{job.title}</h2>
            {job.summary ? <p className="m-0 line-clamp-3 font-fxbody text-base leading-[1.55] text-[#334155]">{job.summary}</p> : null}
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0"><Meta icon="📍" text={job.location} /></ul>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3.5">
              {job.entity ? <EntityLogo entity={job.entity} size="sm" className="!h-10 !w-10 !rounded-lg transition-transform duration-[450ms] ease-fx group-hover:rotate-[-4deg] group-hover:scale-110" /> : null}
              <span className={`font-fx text-[17px] font-semibold ${INK}`}>{job.entity?.name}</span>
            </div>
            <h2 className={title}>{job.title}</h2>
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
              <Meta icon="💼" text={job.department?.name} />
              <Meta icon="🎓" text={job.level?.label} />
              <Meta icon="📍" text={job.location} />
            </ul>
          </>
        )}
        <Footer job={job} />
      </Link>
    </m.div>
  )
}

FxJobCard.propTypes = {
  job: PropTypes.object.isRequired,
  onHover: PropTypes.func,
  index: PropTypes.number,
}
