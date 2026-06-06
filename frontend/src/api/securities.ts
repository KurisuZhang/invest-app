import { request } from './client.js'
import type { Security } from '../types/index.js'

export const securitiesApi = {
  getAll: () => request<Security[]>('/securities'),
  create: (data: Pick<Security, 'code' | 'name' | 'type'>) =>
    request<Security>('/securities', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Security>) =>
    request<Security>(`/securities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<{ ok: boolean }>(`/securities/${id}`, { method: 'DELETE' })
}
