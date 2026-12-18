/** In dev, use Vite proxy (`/api` → backend) so *.localhost subdomains avoid CORS. */
const API_BASE =
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? '/api/v1' : 'http://localhost:8000/api/v1')

/** Turn FastAPI `detail` (string, object, or validation array) into readable text. */
export function formatApiErrorDetail(detail: unknown, status?: number): string {
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail)) {
    const parts = detail.map(item => {
      if (item && typeof item === 'object' && 'msg' in item) {
        const loc = 'loc' in item && Array.isArray(item.loc) ? item.loc.join('.') : ''
        return loc ? `${loc}: ${String((item as { msg: string }).msg)}` : String((item as { msg: string }).msg)
      }
      return typeof item === 'string' ? item : JSON.stringify(item)
    })
    if (parts.length) return parts.join('; ')
  }
  if (detail && typeof detail === 'object') {
    const msg = 'message' in detail ? String((detail as { message: string }).message) : ''
    if (msg) return msg
  }
  if (status) return `API request failed (${status})`
  return 'API request failed'
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    })
  } catch {
    throw new Error(
      'Could not reach the API. Start the backend on port 8000 and restart the Vite dev server if you just changed proxy settings.',
    )
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const message = formatApiErrorDetail(
      body && typeof body === 'object' && 'detail' in body ? (body as { detail: unknown }).detail : body,
      response.status,
    )
    throw new Error(message)
  }
  if (response.status === 204) return undefined as T
  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text) as T
}

export const backend = {
  connections: () => api<any[]>('/connections'),
  createConnection: (body: unknown) => api<any>('/connections', { method: 'POST', body: JSON.stringify(body) }),
  deleteConnection: (id: number) => api(`/connections/${id}`, { method: 'DELETE' }),
  testConnection: (id: number) => api<any>(`/connections/${id}/test`, { method: 'POST' }),
  workflows: () => api<any[]>('/workflows'),
  executions: () => api<any[]>('/executions'),
}
