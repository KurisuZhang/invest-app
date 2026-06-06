import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { tradesApi } from '../api/index.js'
import { calculate } from '../composables/index.js'
import type { Trade, CalcResult } from '../types/index.js'

export const useTradesStore = defineStore('trades', () => {
  const trades = ref<Trade[]>([])
  const currentNav = ref<number | null>(null)
  const currentSecId = ref<string | null>(null)

  async function fetchTrades(secId: string) {
    currentSecId.value = secId
    trades.value = await tradesApi.getAll(secId)
  }

  async function addTrade(secId: string, trade: Omit<Trade, 'id'>) {
    const created = await tradesApi.create(secId, trade)
    trades.value.push(created)
    trades.value.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    return created
  }

  async function updateTrade(secId: string, tid: string, data: Partial<Trade>) {
    const updated = await tradesApi.update(secId, tid, data)
    const idx = trades.value.findIndex((t) => t.id === tid)
    if (idx !== -1) trades.value[idx] = updated
    return updated
  }

  async function removeTrade(secId: string, tid: string) {
    await tradesApi.delete(secId, tid)
    trades.value = trades.value.filter((t) => t.id !== tid)
  }

  async function importTrades(secId: string, importedTrades: Trade[], mode: string) {
    const result = await tradesApi.importTrades(secId, importedTrades, mode)
    await fetchTrades(secId)
    return result
  }

  const calcResult = computed<CalcResult | null>(() => {
    if (!trades.value.length) return null
    return calculate(trades.value, currentNav.value || 0)
  })

  return {
    trades,
    currentNav,
    currentSecId,
    fetchTrades,
    addTrade,
    updateTrade,
    removeTrade,
    importTrades,
    calcResult
  }
})
