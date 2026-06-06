<template>
  <div class="stat-row">
    <StatCard
      label="现货黄金 USD/oz"
      :value="goldUsdDisplay"
      :change="prices?.goldSpotUsdChange"
    />
    <StatCard
      label="黄金 CNY/克"
      :value="goldCnyDisplay"
      :change="prices?.goldSpotCnyChange"
    />
    <StatCard
      label="980027 新能源电池"
      :value="batteryDisplay"
      :change="prices?.batteryIndexChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import StatCard from '../common/StatCard.vue'
import type { PriceData } from '../../types/index.js'

const props = defineProps<{ prices: PriceData | null }>()

const goldUsdDisplay = computed(() => {
  if (!props.prices) return '--.--'
  return `$${Number(props.prices.goldSpotUsd).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
})
const goldCnyDisplay = computed(() => {
  if (!props.prices) return '--.--'
  return `¥${Number(props.prices.goldSpotCny).toFixed(2)}`
})
const batteryDisplay = computed(() => {
  if (!props.prices) return '--.--'
  return Number(props.prices.batteryIndex).toFixed(2)
})
</script>
