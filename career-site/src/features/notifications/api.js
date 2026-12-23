import { client, ensureCsrf } from '@shared/api/createClient'

/** The bell's unread number. Checked every minute while someone is signed in. */
export const unreadQuery = {
  queryKey: ['candidate-notifications', 'unread'],
  queryFn: async () => (await client.get('/api/v1/candidate/notifications/unread-count', { skipAuthRedirect: true })).data.data.unread,
  refetchInterval: 60_000,
  refetchOnWindowFocus: true,
  staleTime: 30_000,
}

export const listQuery = {
  queryKey: ['candidate-notifications', 'list'],
  queryFn: async () => (await client.get('/api/v1/candidate/notifications', { params: { per_page: 30 } })).data,
}

export async function markRead(id) {
  await ensureCsrf()
  await client.post(`/api/v1/candidate/notifications/${id}/read`)
}

export async function markAllRead() {
  await ensureCsrf()
  await client.post('/api/v1/candidate/notifications/read-all')
}
