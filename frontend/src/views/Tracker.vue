<template>
  <div class="tracker-view">
    <TrackerHeader
      :security="security"
      :current-price="currentPrice"
      :refreshing="refreshing"
      @refresh="refreshNav(security?.code ?? '')"
    />

    <PnlHeroCard
      v-if="calc"
      :calc="calc"
      :actual-pnl="actualPnl"
      :holding-pnl="holdingPnl"
    />

    <PnlStatCards
      v-if="calc"
      :calc="calc"
      :current-price="currentPrice"
      :holding-pnl="holdingPnl"
    />

    <TradeForm @submitted="onTradeSubmitted" />

    <NavChart v-if="calc" :calc="calc" />

    <TradeTable
      :trades="calc ? calc.tTrades : []"
      @delete="onDeleteTrade"
    />

    <HoldingsTable
      v-if="calc && calc.holdings.length"
      :calc="calc"
      :current-price="currentPrice"
      @delete-holding="deleteHolding"
    />

    <ExcelPanel
      :sec-id="secId"
      :security-name="security?.name || ''"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, watch, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useSecuritiesStore } from '../stores/securities.js'
import { useTradesStore } from '../stores/trades.js'
import { useNavRefresh } from '../composables/index.js'
import { parseAmount } from '../composables/index.js'
import TrackerHeader from '../components/tracker/TrackerHeader.vue'
import PnlHeroCard from '../components/tracker/PnlHeroCard.vue'
import PnlStatCards from '../components/tracker/PnlStatCards.vue'
import TradeForm from '../components/tracker/TradeForm.vue'
import TradeTable from '../components/tracker/TradeTable.vue'
import HoldingsTable from '../components/tracker/HoldingsTable.vue'
import NavChart from '../components/tracker/NavChart.vue'
import ExcelPanel from '../components/tracker/ExcelPanel.vue'
import type { Holding } from '../types/index.js'

const route = useRoute()
const securitiesStore = useSecuritiesStore()
const tradesStore = useTradesStore()
const { refreshing, currentNav, refreshNav } = useNavRefresh()

const secId = computed(() => route.params.id as string)
const security = computed(() => securitiesStore.securities.find(s => s.id === secId.value) ?? null)
const calc = computed(() => tradesStore.calcResult)

const currentPrice = computed(() => {
  if (currentNav.value) return currentNav.value
  return null
})

const holdingPnl = computed(() => {
  if (!calc.value) return 0
  return calc.value.currentValue - calc.value.totalShares * calc.value.avgCost
})

const actualPnl = computed(() => {
  if (!calc.value) return 0
  return holdingPnl.value + calc.value.realizedPnl
})

async function loadData() {
  if (!secId.value) return
  if (securitiesStore.securities.length === 0) {
    await securitiesStore.fetchSecurities()
  }
  await tradesStore.fetchTrades(secId.value)
  tradesStore.currentNav = currentNav.value
}

function onTradeSubmitted() {
  nextTick(() => {})
}

async function onDeleteTrade(tradeId: string | undefined) {
  if (!tradeId) return
  if (!confirm('确定要删除这条交易记录吗？')) return
  await tradesStore.removeTrade(secId.value, tradeId)
}

async function deleteHolding(holding: Holding) {
  if (!confirm(`确定要删除 ${holding.date} 买入的持仓吗？\n该笔买入记录将被删除。`)) return
  const trade = tradesStore.trades.find(t =>
    t.type === 'buy' && t.date === holding.date && Math.abs(parseAmount(t.nav) - holding.nav) < 0.0001
  )
  if (trade) {
    await tradesStore.removeTrade(secId.value, trade.id)
  } else {
    alert('未找到对应的买入记录')
  }
}

watch(secId, () => loadData())
onMounted(() => loadData())
</script>
