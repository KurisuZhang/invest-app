import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { marketApi, fetchSummaryStream } from '../api/index.js'
import type { PriceData, NewsData, TaggedNewsData, SummaryResult, TokenUsage } from '../types/index.js'

export const useMarketStore = defineStore('market', () => {
  const prices = ref<PriceData | null>(null)
  const news = ref<NewsData | null>(null)
  const taggedNews = ref<TaggedNewsData | null>(null)
  const summary = ref<SummaryResult | null>(null)
  const summaryStep = ref<string | null>(null)
  const summaryStepLabel = ref('')
  const summaryError = ref<string | null>(null)
  const tokenUsage = ref<TokenUsage | null>(null)
  const stepTimestamps = ref<Record<string, number>>({})
  let pollTimer: ReturnType<typeof setInterval> | null = null

  const summaryLoading = computed(() => summaryStep.value !== null)

  async function fetchPrices() {
    try {
      prices.value = await marketApi.getPrices()
    } catch (e) {
      console.error('Failed to fetch prices:', e)
    }
  }

  async function fetchNewsData() {
    try {
      news.value = await marketApi.getNews()
    } catch (e) {
      console.error('Failed to fetch news:', e)
    }
  }

  function fetchSummary(apiKey: string) {
    summaryStep.value = 'rss'
    summaryStepLabel.value = '正在获取 RSS 新闻...'
    summaryError.value = null
    taggedNews.value = null
    summary.value = null
    tokenUsage.value = null
    stepTimestamps.value = {}

    fetchSummaryStream(apiKey, {
      onStep(data) {
        summaryStep.value = data.id
        summaryStepLabel.value = data.label
        stepTimestamps.value[data.id] = Date.now()
      },
      onNews(data) {
        news.value = data as NewsData
      },
      onTagged(data) {
        taggedNews.value = data as TaggedNewsData
      },
      onSummary(data) {
        summary.value = data as SummaryResult
      },
      onTokenUsage(data) {
        tokenUsage.value = data as TokenUsage
      },
      onDone() {
        summaryStep.value = null
        summaryStepLabel.value = ''
      },
      onError(data) {
        summaryError.value = data.message
        summaryStep.value = null
        summaryStepLabel.value = ''
      }
    })
  }

  function startPolling() {
    fetchPrices()
    pollTimer = setInterval(fetchPrices, 15000)
  }

  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer)
  }

  return {
    prices,
    news,
    taggedNews,
    summary,
    summaryLoading,
    summaryStep,
    summaryStepLabel,
    summaryError,
    tokenUsage,
    stepTimestamps,
    fetchPrices,
    fetchNews: fetchNewsData,
    fetchSummary,
    startPolling,
    stopPolling
  }
})
