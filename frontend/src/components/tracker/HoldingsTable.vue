<template>
  <div class="card-section" v-if="calc && calc.holdings.length">
    <h2>当前持仓明细</h2>
    <p class="table-scroll-hint">← 左右滑动查看 →</p>
    <div class="table-scroll-wrapper">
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
        <template v-for="group in monthGroups" :key="group.key">
          <tr class="month-row">
            <td colspan="8">
              <button
                class="month-toggle"
                type="button"
                :aria-expanded="isExpanded(group.key)"
                @click="toggleMonth(group.key)"
              >
                <span class="month-title">
                  <span class="month-arrow" aria-hidden="true">
                    {{ isExpanded(group.key) ? '▼' : '▶' }}
                  </span>
                  <span>{{ group.label }}</span>
                </span>
                <span class="month-summary">
                  <span>{{ group.items.length }} 笔</span>
                  <span>剩余份额 {{ monthShares(group.items).toFixed(2) }}</span>
                  <span>持仓成本 {{ monthCost(group.items).toFixed(2) }}</span>
                  <span :class="pnlClass(monthFloatingPnl(group.items))">
                    浮盈 {{ formatPnl(monthFloatingPnl(group.items)) }}
                  </span>
                </span>
              </button>
            </td>
          </tr>
          <template v-if="isExpanded(group.key)">
            <tr v-for="h in group.items" :key="`${group.key}-${h.date}-${h.nav}`">
              <td>{{ h.date }}</td>
              <td>{{ h.originalShares.toFixed(2) }}</td>
              <td>{{ h.soldShares.toFixed(2) }}</td>
              <td>{{ h.shares.toFixed(2) }}</td>
              <td>{{ h.nav.toFixed(4) }}</td>
              <td>{{ h.unitCost.toFixed(4) }}</td>
              <td :class="pnlClass(holdingFloatingPnl(h))">
                {{ formatPnl(holdingFloatingPnl(h)) }}
              </td>
              <td>
                <button class="btn-delete" @click="$emit('deleteHolding', h)" title="删除">✕</button>
              </td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { groupItemsByMonth } from '../../utils/monthGroups.js'
import type { CalcResult, Holding } from '../../types/index.js'

const props = defineProps<{
  calc: CalcResult
  currentPrice: number | null
}>()

defineEmits<{
  deleteHolding: [holding: Holding]
}>()

const expandedMonths = ref<Set<string>>(new Set())
const groupedHoldings = computed(() => groupItemsByMonth(props.calc.holdings))
const monthGroups = computed(() => groupedHoldings.value.groups)
const monthKeySignature = computed(() => monthGroups.value.map((group) => group.key).join('|'))

watch(
  monthKeySignature,
  () => {
    expandedMonths.value = groupedHoldings.value.defaultExpandedKey
      ? new Set([groupedHoldings.value.defaultExpandedKey])
      : new Set()
  },
  { immediate: true }
)

function toggleMonth(key: string): void {
  const nextExpandedMonths = new Set(expandedMonths.value)

  if (nextExpandedMonths.has(key)) {
    nextExpandedMonths.delete(key)
  } else {
    nextExpandedMonths.add(key)
  }

  expandedMonths.value = nextExpandedMonths
}

function isExpanded(key: string): boolean {
  return expandedMonths.value.has(key)
}

function floatingPnl(h: Holding): number {
  if (props.currentPrice == null) return 0
  return props.currentPrice * h.shares - h.cost
}

function holdingFloatingPnl(h: Holding): number | null {
  if (props.currentPrice == null) return null
  return floatingPnl(h)
}

function monthShares(items: Holding[]): number {
  return items.reduce((sum, item) => sum + item.shares, 0)
}

function monthCost(items: Holding[]): number {
  return items.reduce((sum, item) => sum + item.cost, 0)
}

function monthFloatingPnl(items: Holding[]): number | null {
  if (props.currentPrice == null) return null
  return items.reduce((sum, item) => sum + floatingPnl(item), 0)
}

function formatPnl(value: number | null): string {
  if (value == null) return '--'
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}`
}

function pnlClass(value: number | null): { positive: boolean, negative: boolean } {
  return {
    positive: value != null && value > 0,
    negative: value != null && value < 0
  }
}
</script>

<style scoped>
table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
th {
  background: var(--surface-soft); color: var(--muted);
  font-weight: 700; font-size: 11px; text-align: right;
  padding: 8px 10px; position: sticky; top: 0;
}
th:first-child { text-align: left; }
td { padding: 8px 10px; text-align: right; border-bottom: 1px solid #edf1ec; }
td:first-child { text-align: left; }
.month-row td { padding: 0; text-align: left; background: var(--surface-soft); }
.month-toggle {
  width: 100%; border: 0; background: transparent; color: var(--ink);
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 9px 10px; cursor: pointer; font: inherit; text-align: left;
}
.month-toggle:hover { background: rgba(15, 139, 112, 0.06); }
.month-title { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; }
.month-arrow { width: 14px; color: var(--muted); font-size: 11px; }
.month-summary {
  display: flex; align-items: center; justify-content: flex-end; gap: 14px;
  flex-wrap: wrap; color: var(--muted); font-size: 12px;
}
.positive { color: var(--red); font-weight: 700; }
.negative { color: #128257; font-weight: 700; }
</style>
