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

    <!-- Error State -->
    <div v-if="market.summaryError" class="card-section error-container">
      <div class="error-text">分析失败: {{ market.summaryError }}</div>
      <button class="btn-retry" @click="retrySummary">重试</button>
    </div>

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

function getApiKey(): string {
  return localStorage.getItem('mimo_api_key') || ''
}

function retrySummary() {
  market.fetchSummary(getApiKey())
}

onMounted(() => {
  market.fetchPrices()
  market.fetchSummary(getApiKey())
})
</script>

<style scoped>
.error-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.error-text {
  color: var(--red);
  font-size: 13px;
  flex: 1;
}
.btn-retry {
  background: var(--green);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.btn-retry:hover {
  opacity: 0.9;
}
</style>
