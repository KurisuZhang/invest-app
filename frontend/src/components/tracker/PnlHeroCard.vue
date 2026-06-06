<template>
  <div class="hero-card" v-if="calc">
    <div class="hero-left">
      <div class="hero-label">实际盈亏</div>
      <div class="hero-value" :class="actualPnl >= 0 ? 'positive' : 'negative'">
        {{ actualPnl >= 0 ? '+' : '' }}{{ actualPnl.toFixed(2) }}
      </div>
    </div>
    <div class="hero-right">
      <div class="hero-sub">持仓盈亏
        <span :style="{ color: holdingPnl >= 0 ? '#ff6b6b' : '#51cf66' }">
          {{ holdingPnl >= 0 ? '+' : '' }}{{ holdingPnl.toFixed(2) }}
        </span>
      </div>
      <div class="hero-sub">做T盈利
        <span :style="{ color: calc.realizedPnl >= 0 ? '#ff6b6b' : '#51cf66' }">
          {{ calc.realizedPnl >= 0 ? '+' : '' }}{{ calc.realizedPnl.toFixed(2) }}
        </span>
      </div>
      <div class="hero-sub">持仓份额
        <span>{{ calc.totalShares.toFixed(2) }} 份</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalcResult } from '../../types/index.js'

defineProps<{
  calc: CalcResult
  actualPnl: number
  holdingPnl: number
}>()
</script>

<style scoped>
.hero-card {
  background: #21312c; color: #fff;
  border-radius: 10px; padding: 24px; margin-bottom: 16px;
  display: grid; grid-template-columns: 1fr auto; gap: 16px; align-items: end;
}
.hero-label { font-size: 13px; color: rgba(255,255,255,0.6); }
.hero-value { font-size: 36px; font-weight: 850; }
.hero-value.positive { color: #ff7d74; }
.hero-value.negative { color: #68d6a5; }
.hero-right { display: flex; gap: 16px; }
.hero-sub {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px; padding: 10px 14px;
  font-size: 12px; color: rgba(255,255,255,0.6);
}
.hero-sub span { display: block; color: #fff; font-size: 16px; font-weight: 800; margin-top: 4px; }

@media (max-width: 1100px) {
  .hero-card { grid-template-columns: 1fr; }
  .hero-right { flex-wrap: wrap; }
}

@media (max-width: 720px) {
  .hero-card { padding: 20px; }
  .hero-right { flex-direction: column; }
}
</style>
