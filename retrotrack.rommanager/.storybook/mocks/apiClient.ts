import { fn } from 'storybook/test'
import { ApiMock, ApiMocks, ApiRequest, isApiError, isApiLoading } from '../storyApi'

// Stands in for helpers/apiClient (see main.ts): nothing leaves the browser. Each story lists the responses it needs in
// `parameters.api`, keyed by method and path (`'GET /api/playlists/GetUserPlaylists'`), and preview.tsx hands them in
// here. A GET with no response listed fails like a missing endpoint, so a story shows what it would without that data.

export interface FetchResponse<T> {
  data?: T
  status: number
  ok: boolean
  statusMessage?: string
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

// The same options as the real client. Only the body matters here: headers and retries don't
interface RequestOptions {
  headers?: HeadersInit
  body?: unknown
  retry?: boolean
}

let mocks: ApiMocks = {}

/** Every request a component made, for a story's play function: `expect(apiCalls).toHaveBeenCalledWith('POST', '/api/...', body)` */
export const apiCalls = fn().mockName('api')

export const setApiMocks = (next: ApiMocks | undefined) => {
  mocks = Object.fromEntries(Object.entries(next ?? {}).map(([key, value]) => [key.toLowerCase(), value]))
}

const findMock = (method: HttpMethod, endpoint: string): ApiMock | undefined => {
  const path = endpoint.split('?')[0]
  return mocks[`${method} ${endpoint}`.toLowerCase()] ?? mocks[`${method} ${path}`.toLowerCase()]
}

const never = <T>() => new Promise<T>(() => undefined)

async function respond<T>(method: HttpMethod, endpoint: string, body?: unknown): Promise<FetchResponse<T>> {
  apiCalls(method, endpoint, body)
  const mock = findMock(method, endpoint)

  if (mock === undefined) {
    return method === 'GET'
      ? { ok: false, status: 404, statusMessage: `No story response for GET ${endpoint.split('?')[0]}` }
      : { ok: true, status: 200 }
  }

  const request: ApiRequest = { method, endpoint, body }
  const value = typeof mock === 'function' ? await mock(request) : mock

  if (isApiLoading(value)) {
    return never()
  }

  if (isApiError(value)) {
    return { ok: false, status: value.status, statusMessage: value.message }
  }

  return { ok: true, status: 200, data: value as T }
}

export const doGet = <T>(endpoint: string, options?: RequestOptions) => respond<T>('GET', endpoint, options?.body)
export const doPost = <T>(endpoint: string, options?: RequestOptions) => respond<T>('POST', endpoint, options?.body)
export const doPut = <T>(endpoint: string, options?: RequestOptions) => respond<T>('PUT', endpoint, options?.body)
export const doPatch = <T>(endpoint: string, options?: RequestOptions) => respond<T>('PATCH', endpoint, options?.body)
export const doDelete = <T>(endpoint: string, options?: RequestOptions) => respond<T>('DELETE', endpoint, options?.body)

export async function doQueryGet<T>(endpoint: string, options?: RequestOptions): Promise<T> {
  const res = await doGet<T>(endpoint, options)

  if (!res.ok) {
    throw new Error(res.statusMessage ?? `Failed to fetch: ${endpoint}`)
  }

  return res.data as T
}

// The real client keeps a bearer token for the main process's scanner; stories have none to give it
export const API_BASE_URL = 'https://api.story.invalid'
export const getAccessToken = (): string | null => 'story-token'
export const loadAccessTokenFromCookie = async () => undefined
