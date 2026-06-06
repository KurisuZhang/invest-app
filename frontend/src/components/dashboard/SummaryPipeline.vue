<template>
  <div v-if="loading" class="step-progress-bar">
    <div class="step-item" :class="{ active: step === 'rss', done: stepDone('rss') }">
      <span class="step-icon">{{ stepDone('rss') ? '&#10003;' : step === 'rss' ? '&#9679;' : '&#9675;' }}</span>
      <span>RSS 新闻</span>
      <span v-if="stepTimestamps.rss" class="step-time">{{ formatTime(stepTimestamps.rss) }}</span>
    </div>
    <div class="step-connector" :class="{ done: stepDone('rss') }"></div>
    <div class="step-item" :class="{ active: step === 'tag', done: stepDone('tag') }">
      <span class="step-icon">{{ stepDone('tag') ? '&#10003;' : step === 'tag' ? '&#9679;' : '&#9675;' }}</span>
      <span>AI 分析标签</span>
      <span v-if="stepTimestamps.tag" class="step-time">{{ formatTime(stepTimestamps.tag) }}</span>
    </div>
    <div class="step-connector" :class="{ done: stepDone('tag') }"></div>
    <div class="step-item" :class="{ active: step === 'summary', done: stepDone('summary') }">
      <span class="step-icon">{{ stepDone('summary') ? '&#10003;' : step === 'summary' ? '&#9679;' : '&#9675;' }}</span>
      <span>投资简报</span>
      <span v-if="stepTimestamps.summary" class="step-time">{{ formatTime(stepTimestamps.summary) }}</span>
    </div>
    <div class="step-current-label">
      {{ stepLabel }}
      <span v-if="tokenUsage" class="token-count">Token: {{ tokenUsage.total.toLocaleString() }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TokenUsage } from '../../types/index.js'

const props = defineProps<{
  loading: boolean
  step: string | null
  stepLabel: string
  stepTimestamps: Record<string, number>
  tokenUsage: TokenUsage | null
}>()

const stepOrder = ['rss', 'tag', 'summary']
function stepDone(stepId: string) {
  const current = stepOrder.indexOf(props.step ?? '')
  const target = stepOrder.indexOf(stepId)
  return current > target
}

function formatTime(ts: number) {
  const d = new Date(ts)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
</script>
