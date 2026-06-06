<template>
  <div class="card-section">
    <h2>做T交易明细</h2>
    <table v-if="trades.length">
      <thead>
        <tr>
          <th>日期</th>
          <th>买入净值</th>
          <th>卖出净值</th>
          <th>份额</th>
          <th>收益</th>
          <th>收益率</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="t in trades" :key="t.id || t.date + t.sellNav">
          <td>{{ t.date }}</td>
          <td>{{ t.buyNav != null ? t.buyNav.toFixed(4) : '--' }}</td>
          <td>{{ t.sellNav ? t.sellNav.toFixed(4) : '--' }}</td>
          <td>{{ t.shares.toFixed(2) }}</td>
          <td :class="{ positive: t.pnl > 0, negative: t.pnl < 0 }">
            {{ t.pnl != null ? t.pnl.toFixed(2) : '--' }}
          </td>
          <td :class="{ positive: (t.returnRate ?? 0) > 0, negative: (t.returnRate ?? 0) < 0 }">
            {{ t.returnRate != null ? t.returnRate.toFixed(2) + '%' : '--' }}
          </td>
          <td>
            <button class="btn-delete" @click="$emit('delete', t.id)" title="删除">✕</button>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else class="empty-text">暂无交易记录</p>
  </div>
</template>

<script setup lang="ts">
import type { TTrade } from '../../types/index.js'

defineProps<{
  trades: TTrade[]
}>()

defineEmits<{
  delete: [id: string | undefined]
}>()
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
table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
th {
  background: var(--surface-soft); color: var(--muted);
  font-weight: 700; font-size: 11px; text-align: right;
  padding: 8px 10px; position: sticky; top: 0;
}
th:first-child { text-align: left; }
td { padding: 8px 10px; text-align: right; border-bottom: 1px solid #edf1ec; }
td:first-child { text-align: left; }
.positive { color: var(--red); font-weight: 700; }
.negative { color: #128257; font-weight: 700; }
.empty-text { color: var(--muted); font-size: 14px; text-align: center; padding: 24px; }
.btn-delete {
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  color: #9ca3af;
  font-size: 12px;
  transition: all 0.2s;
}
.btn-delete:hover {
  background: #fee2e2;
  border-color: #ef4444;
  color: #ef4444;
}
</style>
