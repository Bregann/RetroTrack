// What a story can answer an API request with, in `parameters.api`:
//   'GET /api/Users/GetMobileHomeData': { username: 'Bregann', ... }    the response body
//   'GET /api/Users/GetMobileHomeData': apiError(500, 'Server down')    a failed request, with its message
//   'GET /api/Users/GetMobileHomeData': apiLoading                      a request that never finishes
//   'POST /api/users/UpdateUserGames': (request) => ({ success: true })  worked out from the request
// Keys are matched without regard to case, first with the query string and then without it.

export interface ApiRequest {
  method: string
  endpoint: string
  body: unknown
}

interface ApiErrorValue {
  kind: 'apiError'
  status: number
  message: string
}

const loading = { kind: 'apiLoading' } as const

export type ApiValue = unknown
export type ApiMock = ApiValue | ((_request: ApiRequest) => ApiValue | Promise<ApiValue>)
export type ApiMocks = Record<string, ApiMock>

export const apiLoading = loading

export const apiError = (status: number, message: string): ApiErrorValue => ({ kind: 'apiError', status, message })

export const isApiError = (value: unknown): value is ApiErrorValue =>
  typeof value === 'object' && value !== null && (value as { kind?: string }).kind === 'apiError'

// By its kind, not by identity: Storybook deep-merges a story's parameters into its meta's, so a story that overrides a
// meta-level response with apiLoading gets a copy of it
export const isApiLoading = (value: unknown): value is typeof loading =>
  typeof value === 'object' && value !== null && (value as { kind?: string }).kind === 'apiLoading'
