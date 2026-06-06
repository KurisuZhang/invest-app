<template>
  <div class="card-section">
    <h2>AI 筛选新闻</h2>

    <!-- Loading -->
    <div v-if="step === 'rss' || step === 'tag'" class="loading-container">
      <div class="loading-spinner"></div>
      <div class="loading-text">{{ step === 'rss' ? '正在获取 RSS 新闻...' : 'AI 正在分析新闻标签...' }}</div>
      <div class="loading-sub">{{ step === 'rss' ? '从多个 RSS 源拉取最新资讯' : '基于 MiMo 模型进行情感分类' }}</div>
    </div>

    <!-- News Content -->
    <div v-else-if="taggedNews" class="news-grid">
      <div class="news-column">
        <h3 class="column-title battery"><span class="dot battery-dot"></span>新能源电池</h3>
        <div v-if="batteryHighlights.length === 0" class="column-empty">暂无相关新闻</div>
        <div v-for="(item, i) in batteryHighlights" :key="i" class="news-tagged-item">
          <a :href="item.link" target="_blank" class="news-tagged-title">{{ item.title }}</a>
          <div class="news-tagged-meta">
            <span class="impact-tag" :class="impactClass(item.impact)">{{ item.impact }}</span>
            <span class="news-tagged-reason">{{ item.reason }}</span>
            <span v-if="item.isHighlight" class="highlight-badge">重磅</span>
          </div>
        </div>
      </div>
      <div class="news-column">
        <h3 class="column-title gold"><span class="dot gold-dot"></span>黄金与宏观</h3>
        <div v-if="goldHighlights.length === 0" class="column-empty">暂无相关新闻</div>
        <div v-for="(item, i) in goldHighlights" :key="i" class="news-tagged-item">
          <a :href="item.link" target="_blank" class="news-tagged-title">{{ item.title }}</a>
          <div class="news-tagged-meta">
            <span class="impact-tag" :class="impactClass(item.impact)">{{ item.impact }}</span>
            <span class="news-tagged-reason">{{ item.reason }}</span>
            <span v-if="item.isHighlight" class="highlight-badge">重磅</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!loading && step === null" class="empty-container">
      <div class="empty-text">请在设置中配置 MiMo API Key 以启用 AI 分析功能</div>
    </div>
    <div v-else class="empty-container">
      <div class="empty-text">等待分析...</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TaggedNewsData } from '../../types/index.js'

const props = defineProps<{
  taggedNews: TaggedNewsData | null
  loading: boolean
  step: string | null
}>()

const batteryHighlights = computed(() =>
  props.taggedNews?.battery?.filter((n) => n.isHighlight) ?? []
)
const goldHighlights = computed(() =>
  props.taggedNews?.gold?.filter((n) => n.isHighlight) ?? []
)

function impactClass(impact: string) {
  if (impact === '利好') return 'positive'
  if (impact === '利空') return 'negative'
  return 'neutral'
}
</script>

<style scoped>
.news-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.news-column {
  min-width: 0;
}

.column-title {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
}
.column-title.battery { color: #10b981; }
.column-title.gold { color: #f59e0b; }

.column-empty {
  color: var(--muted);
  font-size: 13px;
  padding: 16px 0;
  text-align: center;
}

@media (max-width: 720px) {
  .news-grid {
    grid-template-columns: 1fr;
  }
}
</style>
