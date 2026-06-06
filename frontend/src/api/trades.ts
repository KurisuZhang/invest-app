import { request } from './client.js'
import type { Trade } from '../types/index.js'

export const tradesApi = {
  getAll: (secId: string) => request<Trade[]>(`/securities/${secId}/trades`),
  create: (secId: string, data: Omit<Trade, 'id'>) =>
    request<Trade>(`/securities/${secId}/trades`, { method: 'POST', body: JSON.stringify(data) }),
  update: (secId: string, tid: string, data: Partial<Trade>) =>
    request<Trade>(`/securities/${secId}/trades/${tid}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  delete: (secId: string, tid: string) =>
    request<{ ok: boolean }>(`/securities/${secId}/trades/${tid}`, { method: 'DELETE' }),
  importTrades: (secId: string, trades: Trade[], mode: string) =>
    request<{ count: number }>(`/securities/${secId}/import`, {
      method: 'POST',
      body: JSON.stringify({ trades, mode })
    }),
  exportTrades: (secId: string) =>
    request<{ trades: Trade[] }>(`/securities/${secId}/export`)
}
