import { API_CONFIG } from '../config/constants'
import type { ApiErrorResponse } from '../types/account'

interface ApiOptions {
  method?: 'GET' | 'POST'
  body?: unknown
  accessToken?: string
  signal?: AbortSignal
}

export class ApiError extends Error {
  readonly code: string
  readonly fields: Record<string, string>
  readonly status: number

  constructor(status: number, error?: Partial<ApiErrorResponse>) {
    super(error?.message ?? 'No fue posible completar la solicitud.')
    this.name = 'ApiError'
    this.status = status
    this.code = error?.code ?? 'REQUEST_FAILED'
    this.fields = error?.fields ?? {}
  }
}

export async function requestApi(path: string, options: ApiOptions = {}) {
  const headers = new Headers({ Accept: 'application/json' })
  const timeout = AbortSignal.timeout(API_CONFIG.timeoutMs)
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')
  if (options.accessToken) headers.set('Authorization', `Bearer ${options.accessToken}`)

  const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => undefined) as ApiErrorResponse | undefined
    throw new ApiError(response.status, error)
  }

  return response
}

export async function requestJson<T>(path: string, options?: ApiOptions): Promise<T> {
  return (await requestApi(path, options)).json() as Promise<T>
}
