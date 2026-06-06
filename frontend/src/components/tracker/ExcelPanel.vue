<template>
  <div class="card-section">
    <h2>数据管理</h2>
    <div class="import-actions">
      <input
        type="file"
        ref="fileInput"
        accept=".xlsx"
        style="display: none"
        @change="handleExcelImport"
      />
      <button class="btn-primary" @click="fileInput?.click()">导入Excel</button>
      <button class="btn-secondary" @click="handleExport">导出Excel</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useTradesStore } from '../../stores/trades.js'
import { parseExcelFile, exportToExcel } from '../../composables/index.js'
import type { Trade } from '../../types/index.js'

const props = defineProps<{
  secId: string
  securityName: string
}>()

const emit = defineEmits<{
  imported: []
}>()

const tradesStore = useTradesStore()
const fileInput = ref<HTMLInputElement | null>(null)

async function handleExcelImport(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  try {
    const trades = await parseExcelFile(file)
    if (trades.length === 0) {
      alert('未解析到交易数据')
      return
    }

    const action = confirm(
      `从 ${file.name} 导入 ${trades.length} 条记录。\n\n确认：覆盖现有数据\n取消：追加到现有数据`
    )
    await tradesStore.importTrades(props.secId, trades as Trade[], action ? 'overwrite' : 'append')
    alert('导入成功！')
    emit('imported')
  } catch (e) {
    alert('读取Excel失败: ' + (e as Error).message)
  } finally {
    input.value = ''
  }
}

async function handleExport(): Promise<void> {
  try {
    const trades = tradesStore.trades
    if (trades.length === 0) {
      alert('没有交易记录可导出')
      return
    }
    exportToExcel(trades, props.securityName)
  } catch (e) {
    alert('导出失败: ' + (e as Error).message)
  }
}
</script>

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
.import-actions {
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
.btn-primary:hover { opacity: 0.9; }
.btn-secondary {
  background: var(--surface);
  color: var(--muted);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-secondary:hover {
  border-color: var(--muted);
  color: inherit;
}
</style>
