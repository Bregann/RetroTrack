// What a story can answer an API request with, in `parameters.api`:
//   'GET /api/chores/GetChores': { chores: [...] }             the response body
//   'GET /api/chores/GetChores': apiError(500, 'Server down')  a failed request, with its message
//   'GET /api/chores/GetChores': apiLoading                    a request that never finishes
//   'POST /api/chores/AddChore': (request) => ({ ... })        worked out from the request
// Keys are matched without regard to case, first with the query string and then without it.
// A story's `parameters.api` is merged into its meta's, key by key; a response that's a plain object is merged into the
// meta's response for that key too, so give a whole replacement (`{ ...fixture, field: value }`) rather than a part.
// The same values answer Electron bridge calls in `parameters.electron` (mocks/electron.ts).

export interface ApiRequest {
  method: string
  endpoint: string
  body: unknown
}

// Class instances rather than plain objects: Storybook deep-merges plain objects in parameters, so a story's
// `apiLoading` would otherwise be merged into the response its meta gives for the same request
class ApiErrorValue {
  readonly kind = 'apiError'

  constructor(readonly status: number, readonly message: string) {}
}

class ApiLoadingValue {
  readonly kind = 'apiLoading'
}

export type ApiValue = unknown
export type ApiMock = ApiValue | ((_request: ApiRequest) => ApiValue | Promise<ApiValue>)
export type ApiMocks = Record<string, ApiMock>

export const apiLoading = new ApiLoadingValue()

export const apiError = (status: number, message: string) => new ApiErrorValue(status, message)

export const isApiError = (value: unknown): value is ApiErrorValue => value instanceof ApiErrorValue

export const isApiLoading = (value: unknown): value is ApiLoadingValue => value instanceof ApiLoadingValue
