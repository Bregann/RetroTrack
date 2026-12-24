import { QueryClient } from '@tanstack/react-query'

// Stands in for helpers/queryClient (see main.ts). The library loader writes fresh API data straight into this client,
// so every story gets a new one (preview.tsx), with no retries so a failed request shows its error straight away
const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

export let queryClient = newClient()

export const resetQueryClient = () => {
  queryClient.clear()
  queryClient = newClient()
  return queryClient
}
