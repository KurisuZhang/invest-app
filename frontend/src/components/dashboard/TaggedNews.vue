<template>
  <div class="card-section">
    <h2>AI 筛选新闻</h2>
    <div v-if="step === 'rss' || step === 'tag'" class="loading-container" style="padding: 20px 0;">
      <div class="loading-spinner"></div>
      <div class="loading-text" style="font-size: 13px;">{{ step === 'rss' ? '正在获取 RSS 新闻...' : '正在分析新闻标签...' }}</div>
    </div>
    <div v-else-if="taggedNews">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <h3 style="font-size: 13px; font-weight: 700; margin-bottom: 8px; color: #10b981;">新能源电池</h3>
          <div v-for="(item, i) in taggedNews.battery.filter(n => n.isHighlight)" :key="i" class="news-tagged-item">
            <a :href="item.link" target="_blank" class="news-tagged-title">{{ item.title }}</a>
            <div class="news-tagged-meta">
              <span class="impact-tag" :class="impactClass(item.impact)">{{ item.impact }}</span>
              <span class="news-tagged-reason">{{ item.reason }}</span>
              <span v-if="item.isHighlight" class="highlight-badge">重磅</span>
            </div>
          </div>
        </div>
        <div>
          <h3 style="font-size: 13px; font-weight: 700; margin-bottom: 8px; color: #f59e0b;">黄金与宏观</h3>
          <div v-for="(item, i) in taggedNews.gold.filter(n => n.isHighlight)" :key="i" class="news-tagged-item">
            <a :href="item.link" target="_blank" class="news-tagged-title">{{ item.title }}</a>
            <div class="news-tagged-meta">
              <span class="impact-tag" :class="impactClass(item.impact)">{{ item.impact }}</span>
              <span class="news-tagged-reason">{{ item.reason }}</span>
              <span v-if="item.isHighlight" class="highlight-badge">重磅</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-else-if="!loading && step === null" style="color: var(--muted); font-size: 13px; padding: 20px 0;">请在设置中配置 MiMo API Key 以启用 AI 分析功能</div>
    <div v-else style="color: var(--muted); font-size: 13px; padding: 20px 0;">等待分析...</div>
  </div>
</template>

<script setup lang="ts">
import type { TaggedNewsData } from '../../types/index.js'

defineProps<{
  taggedNews: TaggedNewsData | null
  loading: boolean
  step: string | null
}>()

function impactClass(impact: string) {
  if (impact === '利好') return 'positive'
  if (impact === '利空') return 'negative'
  return 'neutral'
}
</script>
