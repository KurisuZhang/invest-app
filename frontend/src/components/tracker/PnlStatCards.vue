<template>
  <div class="cards" v-if="calc">
    <div class="card accent-blue">
      <div class="label">当前净值</div>
      <div class="value">{{ currentPrice ? currentPrice.toFixed(4) : '--' }}</div>
    </div>
    <div class="card accent-teal">
      <div class="label">持仓成本</div>
      <div class="value">{{ (calc.totalShares * calc.avgCost).toFixed(2) }}</div>
    </div>
    <div class="card accent-purple">
      <div class="label">份额成本</div>
      <div class="value">{{ calc.avgCost.toFixed(4) }}</div>
    </div>
    <div class="card accent-orange">
      <div class="label">持仓盈亏</div>
      <div class="value" :class="holdingPnl >= 0 ? 'positive' : 'negative'">
        {{ holdingPnl >= 0 ? '+' : '' }}{{ holdingPnl.toFixed(2) }}
      </div>
    </div>
    <div class="card accent-green">
      <div class="label">做T盈利</div>
      <div class="value" :class="calc.realizedPnl >= 0 ? 'positive' : 'negative'">
        {{ calc.realizedPnl >= 0 ? '+' : '' }}{{ calc.realizedPnl.toFixed(2) }}
      </div>
    </div>
    <div class="card accent-pink">
      <div class="label">当前市值</div>
      <div class="value">{{ calc.currentValue.toFixed(2) }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalcResult } from '../../types/index.js'

defineProps<{
  calc: CalcResult
  currentPrice: number | null
  holdingPnl: number
}>()
</script>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.card {
  background: var(--surface);
  border-radius: 8px;
  padding: 16px;
  border: 1px solid var(--line);
  position: relative;
  overflow: hidden;
}

.card::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 4px;
  background: #cbd5cf;
}

.card .label {
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 10px;
}

.card .value {
  font-size: clamp(17px, 1.7vw, 22px);
  font-weight: 850;
  line-height: 1.15;
}

.card .value.positive { color: var(--red); }
.card .value.negative { color: #128257; }
.card.accent-blue::before { background: var(--blue); }
.card.accent-purple::before { background: var(--violet); }
.card.accent-teal::before { background: var(--green); }
.card.accent-orange::before { background: var(--amber); }
.card.accent-pink::before { background: var(--red); }
.card.accent-green::before { background: #22a06b; }

@media (max-width: 1100px) {
  .cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
