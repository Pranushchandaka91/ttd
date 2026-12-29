import type { ErrorCode } from './types'

const BASE = (import.meta.env.VITE_API_BASE_URL ?? '') + '/api'

export class ApiError extends Error {
  readonly code: ErrorCode | 'NETWORK'
  readonly status: number
  readonly details?: Record<string, unknown>

  constructor(code: ApiError['code'], message: string, status: number, details?: Record<string, unknown>) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | undefined>
  form?: FormData
}

function buildUrl(path: string, query?: Options['query']) {
  const url = new URL(BASE + path, window.location.origin)
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  }
  return url.toString()
}

async function send(path: string, opts: Options): Promise<Response> {
  const headers: Record<string, string> = {}
  let body: BodyInit | undefined
  if (opts.form) body = opts.form
  else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(opts.body)
  }
  try {
    return await fetch(buildUrl(path, opts.query), {
      method: opts.method ?? 'GET',
      headers,
      body,
      credentials: 'include',
    })
  } catch {
    throw new ApiError('NETWORK', 'Could not reach the server. Check the connection and try again.', 0)
  }
}

async function failure(res: Response): Promise<ApiError> {
  try {
    const json = await res.json()
    if (json?.ok === false && json.error) {
      return new ApiError(json.error.code, json.error.message, res.status, json.error.details)
    }
  } catch {
    /* fall through */
  }
  return new ApiError('INTERNAL', 'Something went wrong. Try again.', res.status)
}

/** The one place that reads the success and error envelope. */
export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const res = await send(path, opts)
  if (!res.ok) throw await failure(res)
  const json = await res.json()
  return json.data as T
}

export async function apiBlob(path: string): Promise<Blob> {
  const res = await send(path, {})
  if (!res.ok) throw await failure(res)
  return res.blob()
}
