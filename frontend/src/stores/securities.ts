import { defineStore } from 'pinia'
import { ref } from 'vue'
import { securitiesApi } from '../api/index.js'
import type { Security } from '../types/index.js'

export const useSecuritiesStore = defineStore('securities', () => {
  const securities = ref<Security[]>([])

  async function fetchSecurities() {
    securities.value = await securitiesApi.getAll()
  }

  async function createSecurity(data: Pick<Security, 'code' | 'name' | 'type'>) {
    const sec = await securitiesApi.create(data)
    securities.value.push(sec)
    return sec
  }

  async function updateSecurity(id: string, data: Partial<Security>) {
    const sec = await securitiesApi.update(id, data)
    const idx = securities.value.findIndex((s) => s.id === id)
    if (idx !== -1) securities.value[idx] = sec
    return sec
  }

  async function deleteSecurity(id: string) {
    await securitiesApi.delete(id)
    securities.value = securities.value.filter((s) => s.id !== id)
  }

  return { securities, fetchSecurities, createSecurity, updateSecurity, deleteSecurity }
})
