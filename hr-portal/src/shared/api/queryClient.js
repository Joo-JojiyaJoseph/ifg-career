import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
      staleTime: 30_000,
      // Opening a page always re-checks the server, so a change made elsewhere (e.g. "Mark selected") shows up
      // without a hard refresh. Cached data is still shown instantly while it refreshes.
      refetchOnMount: 'always',
    },
  },
})
