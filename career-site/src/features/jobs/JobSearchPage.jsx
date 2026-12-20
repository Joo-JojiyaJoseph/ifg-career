import { useRef, useState } from 'react'
import { useInfiniteQuery, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { AdjustmentsHorizontalIcon, BriefcaseIcon, BuildingOffice2Icon, ClockIcon, CpuChipIcon } from '@heroicons/react/24/outline'
import PropTypes from 'prop-types'
import { Button } from '@shared/ui/Button'
import { EmptyState, Skeleton } from '@shared/ui/Skeleton'
import { useQuickApply } from '../apply/quickApplyContext'
import { ErrorState } from '@shared/ui/ErrorState'
import { FilterChips } from '@shared/ui/FilterChips'
import { FormField } from '@shared/ui/FormField'
import { MultiSelect } from '@shared/ui/MultiSelect'
import { ResultCount } from '@shared/ui/ResultCount'
import { SearchInput } from '@shared/ui/SearchInput'
import { Select } from '@shared/ui/Select'
import { Checkbox } from '@shared/ui/Input'
import { FilterPanel } from '@shared/ui/FilterPanel'
import { useSlashFocus } from '@shared/hooks/useSlashFocus'
import { Appear, PillButton, RevealHeading } from '../framer/fx'
import { FxJobCard } from '../framer/jobs/FxJobCard'
import { isInternship } from '../framer/jobs/isInternship'
import { fetchEntities, fetchPublicJobs, fetchPublicJob, fetchPublicMeta } from './api'

const emptyFilters = {
  q: '',
  entity: '',
  department: '',
  team: '',
  level: '',
  location: '',
  skills: [],
  posted: '',
  closing_soon: false,
  sort: 'newest',
}

export function JobSearchPage() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const [open, setOpen] = useState(false)
  const { openJobAlerts } = useQuickApply()
  const [draft, setDraft] = useState(filters)
  const searchRef = useRef(null)
  const queryClient = useQueryClient()
  useSlashFocus(searchRef)

  const meta = useQuery({ queryKey: ['public-meta'], queryFn: fetchPublicMeta, staleTime: 600_000 })
  const entities = useQuery({ queryKey: ['public-entities'], queryFn: fetchEntities, staleTime: 600_000 })
  const list = useInfiniteQuery({
    queryKey: ['public-jobs', filters],
    queryFn: ({ pageParam }) => fetchPublicJobs({ ...toQuery(filters), cursor: pageParam, per_page: 12 }),
    initialPageParam: undefined,
    getNextPageParam: (last) => last.meta?.next_cursor || undefined,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  })
  const draftCount = useQuery({
    queryKey: ['public-jobs-count', draft],
    queryFn: () => fetchPublicJobs({ ...toQuery(draft), per_page: 1 }),
    enabled: open,
  })

  const jobs = list.data?.pages.flatMap((page) => page.data) ?? []
  const total = list.data?.pages[0]?.meta?.total ?? 0
  const counts = list.data?.pages[0]?.counts ?? {}
  const chips = buildChips(filters, meta.data, entities.data, update)
  const draftActive = ['entity', 'department', 'team', 'level', 'location', 'posted'].filter((key) => draft[key]).length + (draft.skills.length ? 1 : 0) + (draft.closing_soon ? 1 : 0)
  const advancedCount = ['department', 'team', 'level', 'location', 'posted'].filter((key) => filters[key]).length + (filters.skills.length ? 1 : 0) + (filters.closing_soon ? 1 : 0)

  function update(patch) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => {
      const text = Array.isArray(value) ? value.join(',') : value === true ? '1' : value ? String(value) : ''
      if (!text || (key === 'sort' && text === 'newest')) next.delete(key)
      else next.set(key, text)
    })
    setParams(next, { replace: true })
  }

  function clearAll() {
    setParams(new URLSearchParams(), { replace: true })
  }

  function prefetch(job) {
    queryClient.prefetchQuery({
      queryKey: ['public-job', job.public_id, null],
      queryFn: () => fetchPublicJob(job.public_id),
      staleTime: 60_000,
    })
  }

  const fields = (values, onChange) => (
    <FilterFields values={values} onChange={onChange} meta={meta.data} entities={entities.data ?? []} counts={counts} />
  )

  const typeFilter = params.get('type') ?? ''
  const toggleType = (value) => update({ type: typeFilter === value ? '' : value })
  const fullTime = typeFilter === 'internship' ? [] : jobs.filter((job) => !isInternship(job))
  const interns = typeFilter === 'full-time' ? [] : jobs.filter(isInternship)
  const departments = (meta.data?.departments ?? []).filter((department) => !filters.entity || !department.entity || department.entity === filters.entity)
  const entityNames = ['Infolks Group', ...(entities.data ?? []).map((entity) => entity.name)]

  return (
    <>
      <section className="bg-[linear-gradient(160deg,#0D2B85_0%,#08195A_100%)] px-5 pb-[90px] pt-[150px] text-center text-white sm:px-10">
        <Appear as="h1" y={30} duration={1} className="mx-auto m-0 max-w-[1000px] font-fx text-[clamp(2.5rem,4.27vw,64px)] font-semibold leading-[1.05] tracking-[-0.03em]">
          Find Your Place at <span className="font-fxserif font-normal italic tracking-normal text-[#0097FC]">Infolks Group</span>
        </Appear>
        <Appear delay={0.2}><p className="mx-auto mt-5 max-w-[640px] font-fxbody text-lg leading-[1.6] text-[#D5DEFF]">Discover different roles, put your skills into action, and find an opportunity that matches your career interests.</p></Appear>
      </section>

      <section className="bg-white px-5 pb-[104px] pt-[88px] sm:px-10 xl:px-[clamp(40px,11.33vw,170px)]" aria-label="Open positions">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-8">
          <div>
            <RevealHeading parts={[{ s: 'Explore ', c: 'tracking-[-0.03em]' }, { a: 'Open Positions' }]} accentClassName="text-[#0097FC]" className="font-fx text-[clamp(2rem,3.2vw,48px)] font-semibold text-[rgb(13,43,133)]" />
            <p className="m-0 mt-3.5 max-w-[680px] font-fxbody text-[17px] leading-[1.6] text-[rgb(100,112,140)]">Take a look at our current openings across different teams and companies. Use the filters to find opportunities that match your interests and experience.</p>
          </div>
          <div className="flex w-full max-w-[760px] items-center gap-2 rounded-full border border-[rgb(227,232,244)] bg-white p-2 shadow-[0_8px_24px_rgba(13,43,133,0.08)]">
            <div className="min-w-0 flex-1 [&_input]:border-0 [&_input]:bg-transparent [&_input]:shadow-none [&_input]:ring-0 [&_input]:focus:ring-0">
              <SearchInput ref={searchRef} value={filters.q} onChange={(q) => update({ q })} placeholder="Search by job title or company name" label="Search roles" />
            </div>
            <button type="button" onClick={() => searchRef.current?.focus()} className="h-12 shrink-0 rounded-full bg-[#0097FC] px-7 font-fx text-[15px] font-semibold text-white transition hover:bg-[#0085df] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC] focus-visible:ring-offset-2">Search Opportunities</button>
          </div>

          <div className="grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Refine your search">
              <div className="flex flex-col gap-[22px] rounded-[20px] border border-[rgb(227,232,244)] bg-white p-[26px]">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="m-0 font-fx text-xl font-medium text-[rgb(15,23,42)]">Refine Your Search</h3>
                  <button type="button" onClick={clearAll} className="font-fxbody text-sm font-semibold text-[#0097FC] focus:outline-none focus-visible:underline">Clear All</button>
                </div>
                <fieldset className="m-0 border-0 p-0">
                  <legend className="p-0 font-fx text-base font-medium text-[rgb(15,23,42)]">Company / Entity</legend>
                  <p className="m-0 mt-1 font-fxbody text-[13px] text-[rgb(100,112,140)]">Choose the entity you would like to explore.</p>
                  <ul className="m-0 mt-3 flex list-none flex-col gap-1 p-0" aria-label="Filter by company">
                    {entityNames.map((name) => {
                      const entity = (entities.data ?? []).find((item) => item.name === name)
                      return (
                        <li key={name}><CheckOption active={entity ? filters.entity === entity.slug : !filters.entity} onClick={() => update({ entity: entity ? (filters.entity === entity.slug ? '' : entity.slug) : '' })} label={name} /></li>
                      )
                    })}
                  </ul>
                </fieldset>
                {departments.length ? (
                  <fieldset className="m-0 border-0 border-t border-[rgb(227,232,244)] p-0 pt-[22px]">
                    <legend className="float-left w-full p-0 font-fx text-base font-medium text-[rgb(15,23,42)]">Department</legend>
                    <p className="m-0 mt-1 clear-both font-fxbody text-[13px] text-[rgb(100,112,140)]">Find opportunities based on your area of interest.</p>
                    <ul className="m-0 mt-3 flex max-h-56 list-none flex-col gap-1 overflow-auto p-0">
                      {departments.map((department) => <li key={department.id}><CheckOption active={filters.department === String(department.id)} onClick={() => update({ department: filters.department === String(department.id) ? '' : String(department.id), team: '' })} label={department.name} /></li>)}
                    </ul>
                  </fieldset>
                ) : null}
                <fieldset className="m-0 border-0 border-t border-[rgb(227,232,244)] p-0 pt-[22px]">
                  <legend className="p-0 font-fx text-base font-medium text-[rgb(15,23,42)]">Job Type</legend>
                  <ul className="m-0 mt-3 flex list-none flex-col gap-1 p-0">
                    <li><CheckOption active={typeFilter === 'full-time'} onClick={() => toggleType('full-time')} label="Full-time" /></li>
                    <li><CheckOption active={typeFilter === 'internship'} onClick={() => toggleType('internship')} label="Internship" /></li>
                  </ul>
                </fieldset>
                <button type="button" onClick={() => { setDraft(filters); setOpen(true) }} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[rgb(13,43,133)]/20 bg-white font-fxbody text-sm font-semibold text-[rgb(13,43,133)] transition hover:border-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]" aria-label={`More filters${advancedCount ? `, ${advancedCount} active` : ''}`}>
                  <AdjustmentsHorizontalIcon className="h-4 w-4" aria-hidden="true" />
                  Level, location and more
                  {advancedCount ? <span className="rounded-full bg-[rgb(13,43,133)] px-1.5 text-xs text-white">{advancedCount}</span> : null}
                </button>
              </div>
            </aside>

            <div className="flex min-w-0 flex-col gap-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <h2 className="m-0 font-fx text-[28px] font-medium leading-[1.2] text-[rgb(15,23,42)]">Current Openings</h2>
                  <p className="m-0 font-fxbody text-[15px] text-[rgb(100,112,140)]">Explore the positions currently available across our companies.</p>
                  <div className="font-fxbody text-[15px] font-medium text-[rgb(100,112,140)]"><ResultCount count={total} noun="opportunities" /></div>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="sort" className="font-fxbody text-sm text-[rgb(100,112,140)]">Sort By</label>
                  <div className="w-44">
                    <Select id="sort" value={filters.sort} onChange={(sort) => update({ sort })} options={[{ value: 'newest', label: 'Newest openings' }, { value: 'closing', label: 'Nearest deadline' }, { value: 'title', label: 'Title A–Z' }]} />
                  </div>
                </div>
              </div>
              <FilterChips chips={chips} onClear={clearAll} />

              {list.isLoading ? <div className="grid gap-5 md:grid-cols-2">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-52" />)}</div> : null}
              {list.isError ? <ErrorState onRetry={() => list.refetch()} /> : null}
              {!list.isLoading && !list.isError && jobs.length === 0 ? (
                <EmptyState
                  title="No roles match these filters"
                  description="Try another skill, entity or location, or get an email when a new role opens."
                  action={<div className="flex flex-col justify-center gap-2 sm:flex-row"><Button onClick={clearAll}>Clear filters</Button><Button variant="secondary" onClick={openJobAlerts}>Get job alerts</Button></div>}
                />
              ) : null}

              {fullTime.length ? (
                <div className="flex flex-col gap-5">
                  <h3 className="m-0 font-fx text-[22px] font-semibold text-[rgb(15,23,42)]">Full-time Openings</h3>
                  <div className="grid gap-5 md:grid-cols-2">{fullTime.map((job) => <FxJobCard key={job.public_id} job={job} onHover={() => prefetch(job)} />)}</div>
                </div>
              ) : null}
              {interns.length ? (
                <div className="flex flex-col gap-5">
                  <h3 className="m-0 font-fx text-[22px] font-semibold text-[rgb(15,23,42)]">Internships</h3>
                  <div className="grid gap-6 md:grid-cols-2">{interns.map((job) => <FxJobCard key={job.public_id} job={job} onHover={() => prefetch(job)} />)}</div>
                </div>
              ) : null}
              {list.hasNextPage ? (
                <div className="flex justify-center pt-4"><PillButton type="button" disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>{list.isFetchingNextPage ? 'Loading…' : 'Load more'}</PillButton></div>
              ) : null}
            </div>
          </div>
        </div>
        <FilterPanel
          open={open}
          onClose={() => setOpen(false)}
          onClear={() => setDraft((current) => ({ ...emptyFilters, q: current.q, sort: current.sort }))}
          onApply={() => {
            update(draft)
            setOpen(false)
          }}
          activeCount={draftActive}
          applyLabel={draftCount.isFetching ? 'Counting…' : `Show ${draftCount.data?.meta?.total ?? 0} ${draftCount.data?.meta?.total === 1 ? 'role' : 'roles'}`}
        >
          {fields(draft, (patch) => setDraft((current) => ({ ...current, ...patch })))}
        </FilterPanel>
      </section>
    </>
  )
}

function CheckOption({ active, onClick, label }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="flex min-h-9 w-full items-center gap-3 rounded-lg text-left font-fxbody text-[15px] text-[rgb(15,23,42)] transition hover:text-[rgb(13,43,133)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0097FC]">
      <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border text-[11px] leading-none text-white transition ${active ? 'border-[rgb(13,43,133)] bg-[rgb(13,43,133)]' : 'border-[rgb(13,43,133)]/30 bg-white'}`} aria-hidden="true">{active ? '✓' : ''}</span>
      {label}
    </button>
  )
}

CheckOption.propTypes = { active: PropTypes.bool, onClick: PropTypes.func.isRequired, label: PropTypes.string.isRequired }

function FilterFields({ values, onChange, meta, entities, counts }) {
  // With a company chosen, show its departments and skills plus the group-wide ones.
  const departments = (meta?.departments ?? []).filter((department) => !values.entity || !department.entity || department.entity === values.entity)
  const departmentLabel = (department) => (department.entity_name && !values.entity ? `${department.name} · ${department.entity_name}` : department.name)
  const teams = (meta?.teams ?? []).filter((team) => !values.department || String(team.department_id) === values.department)
  const skillOptions = (meta?.skills ?? []).filter((skill) => !values.entity || !skill.entities?.length || skill.entities.includes(values.entity) || values.skills?.includes(skill.slug)).map((skill) => ({
    value: skill.slug,
    label: labelWithCount(skill.name, counts.skill?.[skill.slug]),
  }))

  return (
    <div className="flex flex-col gap-6">
      <FilterGroup title="Company and team" icon={BuildingOffice2Icon}>
        <FormField id="entity" label="Company">
          <Select
            id="entity"
            value={values.entity}
            onChange={(entity) => {
              const department = (meta?.departments ?? []).find((item) => String(item.id) === values.department)
              onChange(department?.entity && entity && department.entity !== entity ? { entity, department: '', team: '' } : { entity })
            }}
            placeholder="All companies"
            options={[
              { value: '', label: 'All companies' },
              ...entities.map((entity) => ({ value: entity.slug, label: labelWithCount(entity.name, counts.entity?.[entity.slug]) })),
            ]}
          />
        </FormField>
        <FormField id="department" label="Department">
          <Select
            id="department"
            value={values.department}
            onChange={(department) => onChange({ department, team: '' })}
            options={[
              { value: '', label: 'All departments' },
              ...departments.map((department) => ({
                value: String(department.id),
                label: labelWithCount(departmentLabel(department), counts.department?.[department.id]),
              })),
            ]}
          />
        </FormField>
        <FormField id="team" label="Team">
          <Select
            id="team"
            value={values.team}
            onChange={(team) => onChange({ team })}
            options={[{ value: '', label: 'All teams' }, ...teams.map((team) => ({ value: String(team.id), label: labelWithCount(team.name, counts.team?.[team.id]) }))]}
          />
        </FormField>
      </FilterGroup>
      <FilterGroup title="Role" icon={BriefcaseIcon}>
        <FormField id="level" label="Level">
          <Select
            id="level"
            value={values.level}
            onChange={(level) => onChange({ level })}
            options={[
              { value: '', label: 'All levels' },
              ...(meta?.enums?.job_levels ?? []).map((level) => ({
                value: level.value,
                label: labelWithCount(level.label, counts.level?.[level.value]),
              })),
            ]}
          />
        </FormField>
        <FormField id="location" label="Location">
          <Select
            id="location"
            value={values.location}
            onChange={(location) => onChange({ location })}
            options={[
              { value: '', label: 'All locations' },
              ...(meta?.locations ?? []).map((location) => ({ value: location, label: labelWithCount(location, counts.location?.[location]) })),
            ]}
          />
        </FormField>
        <FormField id="posted" label="Date posted">
          <Select
            id="posted"
            value={values.posted}
            onChange={(posted) => onChange({ posted })}
            options={[
              { value: '', label: 'Any time' },
              { value: '24h', label: labelWithCount('Last 24 hours', counts.posted?.['24h']) },
              { value: '7d', label: labelWithCount('Last 7 days', counts.posted?.['7d']) },
              { value: '30d', label: labelWithCount('Last 30 days', counts.posted?.['30d']) },
            ]}
          />
        </FormField>
      </FilterGroup>
      <FilterGroup title="Skills" icon={CpuChipIcon} wide>
        <FormField id="skills" label="Skills you have">
          <MultiSelect id="skills" value={values.skills} options={skillOptions} onChange={(skills) => onChange({ skills })} placeholder="Type a skill" />
        </FormField>
      </FilterGroup>
      <FilterGroup title="Deadline" icon={ClockIcon} wide>
        <div className="rounded-2xl border border-border bg-white px-4 py-2">
          <Checkbox label={`Closing soon${counts.closing_soon != null ? ` (${counts.closing_soon})` : ''}`} checked={values.closing_soon} onChange={(event) => onChange({ closing_soon: event.target.checked })} />
        </div>
      </FilterGroup>
    </div>
  )
}

/** A titled group of filters in the panel: one column on phones, two side by side from tablet width. */
function FilterGroup({ title, icon: Icon, wide = false, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        <Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
        {title}
      </h3>
      <div className={`grid grid-cols-1 gap-3 ${wide ? '' : 'sm:grid-cols-2'}`}>{children}</div>
    </section>
  )
}

FilterGroup.propTypes = { title: PropTypes.string.isRequired, icon: PropTypes.elementType.isRequired, wide: PropTypes.bool, children: PropTypes.node }

function labelWithCount(label, count) {
  return count == null ? label : `${label} (${count})`
}

function readFilters(params) {
  return {
    ...emptyFilters,
    q: params.get('q') ?? '',
    entity: params.get('entity') ?? '',
    department: params.get('department') ?? '',
    team: params.get('team') ?? '',
    level: params.get('level') ?? '',
    location: params.get('location') ?? '',
    skills: (params.get('skills') ?? '').split(',').filter(Boolean),
    posted: params.get('posted') ?? '',
    closing_soon: params.get('closing_soon') === '1',
    sort: params.get('sort') || 'newest',
  }
}

function toQuery(filters) {
  return {
    q: filters.q,
    entity: filters.entity,
    department: filters.department,
    team: filters.team,
    level: filters.level,
    location: filters.location,
    skills: filters.skills.join(','),
    posted: filters.posted,
    closing_soon: filters.closing_soon ? 1 : undefined,
    sort: filters.sort === 'newest' ? undefined : filters.sort,
  }
}

function buildChips(filters, meta, entities, update) {
  const chips = []
  const remove = (key) => update({ [key]: emptyFilters[key] })
  if (filters.q) chips.push({ key: 'q', label: `Search: ${filters.q}`, onRemove: () => remove('q') })
  if (filters.entity) chips.push({ key: 'entity', label: entities?.find((entity) => entity.slug === filters.entity)?.name ?? filters.entity, onRemove: () => remove('entity') })
  if (filters.department) {
    const name = meta?.departments?.find((department) => String(department.id) === filters.department)?.name ?? 'Department'
    chips.push({ key: 'department', label: name, onRemove: () => remove('department') })
  }
  if (filters.team) {
    const name = meta?.teams?.find((team) => String(team.id) === filters.team)?.name ?? 'Team'
    chips.push({ key: 'team', label: name, onRemove: () => remove('team') })
  }
  if (filters.level) chips.push({ key: 'level', label: meta?.enums?.job_levels?.find((level) => level.value === filters.level)?.label ?? filters.level, onRemove: () => remove('level') })
  if (filters.location) chips.push({ key: 'location', label: filters.location, onRemove: () => remove('location') })
  if (filters.posted) chips.push({ key: 'posted', label: filters.posted === '24h' ? 'Last 24 hours' : filters.posted === '7d' ? 'Last 7 days' : 'Last 30 days', onRemove: () => remove('posted') })
  if (filters.closing_soon) chips.push({ key: 'closing_soon', label: 'Closing soon', onRemove: () => remove('closing_soon') })
  filters.skills.forEach((slug) => {
    const name = meta?.skills?.find((skill) => skill.slug === slug)?.name ?? slug
    chips.push({
      key: `skill-${slug}`,
      label: name,
      onRemove: () => update({ skills: filters.skills.filter((item) => item !== slug) }),
    })
  })
  return chips
}
