import { api } from '../../../api'
import type { AtsConnectorVersion, AtsSummary } from './types'

const prefix = '/connector-builder'

export const connectorBuilderApi = {
  summary: () => api<AtsSummary>(`${prefix}/ats/summary`),
  list: (params: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') q.set(k, String(v))
    })
    const qs = q.toString()
    return api<{ items: AtsConnectorVersion[]; total: number; page: number; page_size: number }>(
      `${prefix}/ats${qs ? `?${qs}` : ''}`,
    )
  },
  checkCode: (code: string, connectorId?: number) => {
    const q = new URLSearchParams({ code })
    if (connectorId) q.set('connector_id', String(connectorId))
    return api<{ available: boolean; message?: string }>(`${prefix}/ats/codes/check?${q}`)
  },
  create: (body: unknown) => api<AtsConnectorVersion>(`${prefix}/ats`, { method: 'POST', body: JSON.stringify(body) }),
  get: (id: number) => api<AtsConnectorVersion>(`${prefix}/ats/${id}`),
  remove: (id: number) => api<void>(`${prefix}/ats/${id}`, { method: 'DELETE' }),
  patch: (id: number, body: unknown) =>
    api<AtsConnectorVersion>(`${prefix}/ats/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  duplicate: (id: number) => api<AtsConnectorVersion>(`${prefix}/ats/${id}/duplicate`, { method: 'POST' }),
  newVersion: (id: number) => api<AtsConnectorVersion>(`${prefix}/ats/${id}/new-version`, { method: 'POST' }),
  deprecate: (id: number) => api<AtsConnectorVersion>(`${prefix}/ats/${id}/deprecate`, { method: 'POST' }),
  publish: (id: number, releaseNotes: string) =>
    api<AtsConnectorVersion>(`${prefix}/ats/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ release_notes: releaseNotes }),
    }),
  versionHistory: (id: number) => api<AtsConnectorVersion[]>(`${prefix}/ats/${id}/versions`),
  testHistory: (id: number) => api<unknown[]>(`${prefix}/ats/${id}/tests`),
  simulateTest: (id: number, body: unknown) =>
    api<{ ok: boolean; simulated: boolean; result: unknown }>(`${prefix}/ats/${id}/tests/simulate`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  publishedForLicenses: () =>
    api<{ version_id: number; ats_name: string; ats_code: string; version: string; operations_count: number }[]>(
      `${prefix}/published`,
    ),
}