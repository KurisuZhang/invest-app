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
.settings-desc {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 10px;
}

.settings-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 720px) {
  .settings-actions {
    flex-direction: column;
  }
  .settings-actions .btn-primary,
  .settings-actions .btn-secondary {
    width: 100%;
    justify-content: center;
    display: flex;
    min-height: 44px;
  }
}
</style>
