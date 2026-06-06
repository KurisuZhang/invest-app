<template>
  <div class="card-section" v-if="calc && calc.holdings.length">
    <h2>当前持仓明细</h2>
    <table>
      <thead>
        <tr>
          <th>买入日期</th>
          <th>原始份额</th>
          <th>已卖出份额</th>
          <th>剩余份额</th>
          <th>净值</th>
          <th>持仓成本</th>
          <th>浮盈</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="h in calc.holdings" :key="h.date + h.nav">
          <td>{{ h.date }}</td>
          <td>{{ h.originalShares.toFixed(2) }}</td>
          <td>{{ h.soldShares.toFixed(2) }}</td>
          <td>{{ h.shares.toFixed(2) }}</td>
          <td>{{ h.nav.toFixed(4) }}</td>
          <td>{{ h.unitCost.toFixed(4) }}</td>
          <td :class="{ positive: floatingPnl(h) > 0, negative: floatingPnl(h) < 0 }">
            {{ currentPrice ? (floatingPnl(h) >= 0 ? '+' : '') + floatingPnl(h).toFixed(2) : '--' }}
          </td>
          <td>
            <button class="btn-delete" @click="$emit('deleteHolding', h)" title="删除">✕</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { CalcResult, Holding } from '../../types/index.js'

const props = defineProps<{
  calc: CalcResult
  currentPrice: number | null
}>()

defineEmits<{
  deleteHolding: [holding: Holding]
}>()

function floatingPnl(h: Holding): number {
  if (props.currentPrice == null) return 0
  return props.currentPrice * h.shares - h.cost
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
