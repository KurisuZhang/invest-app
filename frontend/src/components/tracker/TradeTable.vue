<template>
  <div class="card-section">
    <h2>做T交易明细</h2>
    <p class="table-scroll-hint">← 左右滑动查看 →</p>
    <div class="table-scroll-wrapper">
    <table v-if="trades.length">
      <thead>
        <tr>
          <th>卖出日期</th>
          <th>卖出净值</th>
          <th>份额</th>
          <th>收益</th>
          <th>收益率</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="group in monthGroups" :key="group.key">
          <tr class="month-row">
            <td colspan="6">
              <button
                class="month-toggle"
                type="button"
                :aria-expanded="isExpanded(group.key)"
                @click="toggleMonth(group.key)"
              >
                <span class="month-title">
                  <span class="month-arrow">{{ isExpanded(group.key) ? '▼' : '▶' }}</span>
                  <span>{{ group.label }}</span>
                </span>
                <span class="month-summary">
                  <span>{{ group.items.length }}笔</span>
                  <span>
                    收益
                    <span :class="{ positive: monthPnl(group.items) > 0, negative: monthPnl(group.items) < 0 }">
                      {{ formatSignedAmount(monthPnl(group.items)) }}
                    </span>
                  </span>
                </span>
              </button>
            </td>
          </tr>
          <template v-if="isExpanded(group.key)">
            <template v-for="t in group.items" :key="t.id || t.date + t.sellNav">
              <tr class="sell-row">
                <td>{{ t.date }}</td>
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
              <tr v-if="t.matchedBuys?.length" class="buy-row">
                <td colspan="6" class="buy-detail">
                  <div class="buy-list">
                    <div v-for="(b, i) in t.matchedBuys" :key="i" class="buy-item">
                      <span class="buy-date">{{ b.date }}</span>
                      <span class="buy-nav">{{ b.nav.toFixed(4) }}</span>
                      <span class="buy-shares">&times;{{ b.shares.toFixed(2) }}份</span>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </template>
        </template>
      </tbody>
    </table>
    </div>
    <p v-else class="empty-text">暂无交易记录</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { groupItemsByMonth } from '../../utils/monthGroups.js'
import type { TTrade } from '../../types/index.js'

const props = defineProps<{
  trades: TTrade[]
}>()

defineEmits<{
  delete: [id: string | undefined]
}>()

const expandedMonths = ref<Set<string>>(new Set())
const groupedTrades = computed(() => groupItemsByMonth(props.trades))
const monthGroups = computed(() => groupedTrades.value.groups)
const monthKeySignature = computed(() => monthGroups.value.map((group) => group.key).join('|'))

watch(
  monthKeySignature,
  () => {
    expandedMonths.value = groupedTrades.value.defaultExpandedKey
      ? new Set([groupedTrades.value.defaultExpandedKey])
      : new Set()
  },
  { immediate: true }
)

function toggleMonth(key: string) {
  const next = new Set(expandedMonths.value)
  if (next.has(key)) {
    next.delete(key)
  } else {
    next.add(key)
  }
  expandedMonths.value = next
}

function isExpanded(key: string) {
  return expandedMonths.value.has(key)
}

function monthPnl(items: TTrade[]) {
  return items.reduce((sum, item) => sum + item.pnl, 0)
}

function formatSignedAmount(value: number) {
  const formatted = value.toFixed(2)
  return value > 0 ? `+${formatted}` : formatted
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
.month-row td {
  padding: 0;
  background: #f7faf6;
  border-bottom: 1px solid #dce3da;
}
.month-toggle {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  font: inherit;
  text-align: left;
}
.month-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
}
.month-arrow {
  width: 14px;
  color: var(--muted);
  font-size: 10px;
}
.month-summary {
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
}
.sell-row td { font-weight: 600; }
.buy-row td { border-bottom: 2px solid #dce3da; }
.buy-detail { padding: 0; }
.buy-list {
  display: flex; flex-wrap: wrap; gap: 0;
  padding: 4px 10px 6px 28px;
}
.buy-item {
  display: inline-flex; align-items: baseline; gap: 6px;
  font-size: 12px; color: var(--muted);
  padding: 2px 0;
}
.buy-item + .buy-item::before {
  content: ''; display: inline-block;
  width: 1px; height: 12px; background: #dce3da;
  margin: 0 8px;
}
.buy-date { font-weight: 600; color: var(--text); }
.buy-nav { color: var(--muted); }
.buy-shares { color: var(--muted); font-size: 11px; }
.positive { color: var(--red); font-weight: 700; }
.negative { color: #128257; font-weight: 700; }
.empty-text { color: var(--muted); font-size: 14px; text-align: center; padding: 24px; }
</style>
