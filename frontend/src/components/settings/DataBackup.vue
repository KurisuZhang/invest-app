<script setup lang="ts">
import { securitiesApi, tradesApi } from '../../api/index.js'
import { useSecuritiesStore } from '../../stores/securities.js'
import type { Security, Trade } from '../../types/index.js'

const securitiesStore = useSecuritiesStore()

async function exportAll() {
  const securities = await securitiesApi.getAll()
  const data: Record<string, unknown> = { securities: [] }

  for (const sec of securities) {
    const trades = await tradesApi.getAll(sec.id)
    ;(data.securities as Record<string, unknown>[]).push({
      ...sec,
      trades
    })
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `invest-data-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

async function importAll(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const text = await file.text()
  const data = JSON.parse(text) as { securities: (Security & { trades: Trade[] })[] }

  for (const sec of data.securities) {
    const { trades, ...secData } = sec
    const created = await securitiesApi.create(secData)
    if (trades?.length) {
      await tradesApi.importTrades(created.id, trades as Trade[], 'overwrite')
    }
  }

  await securitiesStore.fetchSecurities()
  input.value = ''
}
</script>

<template>
  <section class="card-section">
    <h2>数据管理</h2>
    <p class="settings-desc">导入/导出所有证券和交易数据</p>
    <div class="settings-actions">
      <button class="btn-primary" @click="exportAll">导出全部数据 (JSON)</button>
      <label class="btn-secondary">
        导入数据 (JSON)
        <input type="file" accept=".json" style="display:none" @change="importAll">
      </label>
    </div>
  </section>
</template>

<style scoped>
.card-section {
  background: var(--surface);
  border-radius: 8px;
  padding: 18px;
  margin-bottom: 16px;
  border: 1px solid var(--line);
}

.card-section h2 {
  font-size: 16px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  font-weight: 850;
}

.settings-desc {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 10px;
}

.settings-actions {
  display: flex;
  gap: 8px;
}

.btn-primary {
  background: var(--green);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary {
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  border-color: var(--green);
  color: var(--green);
}
</style>
