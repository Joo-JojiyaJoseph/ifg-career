import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { client } from '@shared/api/createClient'
import { compact } from '@shared/api/params'
import { Button } from '@shared/ui/Button'
import { Card, PageHeader } from '@shared/ui/Card'
import { DateInput } from '@shared/ui/DateInput'
import { ErrorState } from '@shared/ui/ErrorState'
import { FilterBar } from '@shared/ui/FilterBar'
import { FormField } from '@shared/ui/FormField'
import { Pagination } from '@shared/ui/Pagination'
import { SearchInput } from '@shared/ui/SearchInput'
import { Select } from '@shared/ui/Select'
import { Skeleton } from '@shared/ui/Skeleton'
import { Tabs } from '@shared/ui/Tabs'
import { downloadCsv } from '@shared/lib/csv'
import { fetchEntities } from '../applications/api'

const fetchReports = async () => (await client.get('/api/v1/hr/reports')).data.data
// Detail lists (one row per application, candidate or interview) come first; the grouped totals follow.
const LIST_REPORTS = ['applications', 'candidates', 'interviews']
const sortReports = (items) => [...items].sort((a, b) => {
  const rank = (item) => (LIST_REPORTS.includes(item.key) ? LIST_REPORTS.indexOf(item.key) : LIST_REPORTS.length)
  return rank(a) - rank(b)
})

const fetchReport = async (key, params) => (await client.get(`/api/v1/hr/reports/${key}`, { params: compact(params) })).data.data

export function ReportsPage() {
  const [params, setParams] = useSearchParams()
  const report = params.get('report') || 'applications'
  const filters = { from: params.get('from') ?? '', to: params.get('to') ?? '', entity: params.get('entity') ?? '' }
  const list = useQuery({ queryKey: ['hr-reports'], queryFn: fetchReports, staleTime: Infinity, refetchOnMount: false })
  const entities = useQuery({ queryKey: ['public-entities'], queryFn: fetchEntities, staleTime: 600_000, refetchOnMount: false })
  const data = useQuery({ queryKey: ['hr-report', report, filters], queryFn: () => fetchReport(report, filters), placeholderData: keepPreviousData })

  function update(patch) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    setParams(next, { replace: true })
  }

  const [find, setFind] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(25)

  const result = data.data
  // The bar sits in the first column that holds numbers (the Entity column of role-wise is text, for example).
  const barKey = ['applications', 'candidates', 'interviews'].includes(report) ? undefined : result?.columns.find((column, index) => index > 0 && result.rows.some((row) => typeof row[column.key] === 'number'))?.key
  const max = Math.max(1, ...(result?.rows ?? []).map((row) => Number(row[barKey]) || 0))
  const matching = useMemo(() => {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return result?.rows ?? []
    return (result?.rows ?? []).filter((row) => {
      const text = Object.values(row).join(' ').toLowerCase()
      return words.every((word) => text.includes(word))
    })
  }, [result, find])
  const pageCount = Math.max(1, Math.ceil(matching.length / perPage))
  const visible = matching.slice((Math.min(page, pageCount) - 1) * perPage, Math.min(page, pageCount) * perPage)

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Reports"
        subtitle="Detailed application, candidate and interview data you can search and download, with grouped totals alongside."
        actions={result ? <Button variant="secondary" icon={ArrowDownTrayIcon} onClick={() => downloadCsv(`infolks-group-${report}.csv`, result.columns, matching)}>Download CSV{find ? ' (filtered)' : ''}</Button> : null}
      />
      <Tabs items={sortReports(list.data ?? []).map((item) => ({ id: item.key, label: item.title }))} value={report} onChange={(next) => { setFind(''); setPage(1); update({ report: next }) }} label="Reports" />
      <FilterBar className="md:grid-cols-3">
        <FormField id="rp-from" label="Applied from"><DateInput id="rp-from" value={filters.from} onChange={(from) => update({ from })} /></FormField>
        <FormField id="rp-to" label="Applied to"><DateInput id="rp-to" value={filters.to} onChange={(to) => update({ to })} /></FormField>
        <FormField id="rp-entity" label="Entity">
          <Select id="rp-entity" value={filters.entity} onChange={(entity) => update({ entity })} options={[{ value: '', label: 'All entities' }, ...(entities.data ?? []).map((item) => ({ value: item.slug, label: item.name }))]} />
        </FormField>
      </FilterBar>
      {data.isLoading ? <Skeleton className="h-64" /> : null}
      {data.isError ? <ErrorState onRetry={() => data.refetch()} /> : null}
      {result ? (
        <Card className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-navy">{result.title}</h2>
              <p className="text-sm text-muted">{matching.length.toLocaleString('en-IN')} {matching.length === 1 ? 'row' : 'rows'}{find ? ' match' : ''}</p>
            </div>
            {result.rows.length > 5 ? (
              <div className="w-full sm:w-72">
                <SearchInput id="report-find" label="Search this report" placeholder="Search this report" value={find} onChange={(value) => { setFind(value); setPage(1) }} />
              </div>
            ) : null}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  {result.columns.map((column) => <th key={column.key} scope="col" className="whitespace-nowrap py-2 pr-4 font-medium">{column.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {visible.map((row, rowIndex) => (
                  <tr key={`${row.name}-${rowIndex}`} className="border-b border-border/60 last:border-0 hover:bg-brand-50/50">
                    {result.columns.map((column, index) => (
                      <td key={column.key} className={`py-3 pr-4 ${index === 0 ? 'whitespace-nowrap font-medium text-navy' : 'tabular-nums text-text'}`}>
                        {column.key === barKey && typeof row[column.key] === 'number' ? (
                          <span className="flex items-center gap-3">
                            <span className="w-10">{row[column.key].toLocaleString('en-IN')}</span>
                            <span className="h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-brand-50"><span className="block h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700" style={{ width: `${(row[column.key] / max) * 100}%` }} /></span>
                          </span>
                        ) : (row[column.key] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!matching.length ? <p className="py-6 text-center text-sm text-muted">{find ? 'Nothing matches your search.' : 'No data for these filters.'}</p> : null}
          {matching.length > 25 ? (
            <Pagination total={matching.length} page={Math.min(page, pageCount)} pageCount={pageCount} perPage={perPage} onPageChange={setPage} onPerPageChange={(size) => { setPerPage(Number(size)); setPage(1) }} />
          ) : null}
        </Card>
      ) : null}
    </div>
  )
}
