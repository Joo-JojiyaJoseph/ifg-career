import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ErrorState } from '@shared/ui/ErrorState'
import { Skeleton } from '@shared/ui/Skeleton'
import { contentQuery } from '../landing/api'

/** Loads the website content for a page and sets its title; `state` is a ready-made loading / error screen or null. */
export function useContentPage(title) {
  const content = useQuery(contentQuery)

  useEffect(() => {
    document.title = title
  }, [title])

  let state = null
  if (content.isError) {
    state = (
      <div className="mx-auto max-w-xl px-4 py-24">
        <ErrorState title="This page could not load" description="Check your connection and try again." onRetry={() => content.refetch()} />
      </div>
    )
  } else if (content.isLoading) {
    state = (
      <div aria-busy="true">
        <div className="h-72 bg-brand-800" />
        <div className="mx-auto grid max-w-6xl gap-5 px-4 py-16 sm:grid-cols-2">
          {[0, 1].map((item) => <Skeleton key={item} className="h-64" />)}
        </div>
      </div>
    )
  }

  return { data: content.data, state }
}
