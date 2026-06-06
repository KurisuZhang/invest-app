<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>投资消息大盘</h1>
      <p>储能电池 & 黄金板块实时监控</p>
    </div>

    <PriceTicker :prices="market.prices" />

    <SummaryPipeline
      :loading="market.summaryLoading"
      :step="market.summaryStep"
      :step-label="market.summaryStepLabel"
      :step-timestamps="market.stepTimestamps"
      :token-usage="market.tokenUsage"
    />

    <TokenUsage :token-usage="market.tokenUsage" />

    <PriceChart :prices="market.prices" />

    <TaggedNews
      :tagged-news="market.taggedNews"
      :loading="market.summaryLoading"
      :step="market.summaryStep"
    />

    <AiSummary
      :summary="market.summary"
      :loading="market.summaryLoading"
      :step="market.summaryStep"
      :step-label="market.summaryStepLabel"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useMarketStore } from '../stores/market.js'
import PriceTicker from '../components/dashboard/PriceTicker.vue'
import SummaryPipeline from '../components/dashboard/SummaryPipeline.vue'
import TokenUsage from '../components/dashboard/TokenUsage.vue'
import PriceChart from '../components/dashboard/PriceChart.vue'
import TaggedNews from '../components/dashboard/TaggedNews.vue'
import AiSummary from '../components/dashboard/AiSummary.vue'

const market = useMarketStore()

onMounted(() => {
  market.fetchPrices()
  market.fetchNews()
})
</script>
