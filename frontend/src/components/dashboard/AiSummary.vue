<template>
  <div class="card-section ai-summary-section">
    <div class="section-header">
      <h2>MiMo AI 智能汇总与投资简报</h2>
      <span v-if="summary" class="ai-source-badge" :class="{ mock: summary?.isMock }">
        {{ summary?.isMock ? '本地仿真简报' : 'MiMo AI 实时简报' }}
      </span>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <div class="loading-text">{{ step === 'summary' ? 'MiMo AI 正在生成投资简报...' : '等待分析完成...' }}</div>
      <div class="loading-sub">{{ step === 'summary' ? '基于重磅新闻进行深度分析' : '请稍候' }}</div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!summary?.sentiment?.battery && !summary?.sentiment?.gold && !loading && step === null" class="empty-container">
      <div class="empty-text">请在设置中配置 MiMo API Key 以启用 AI 分析功能</div>
    </div>

    <!-- Content -->
    <template v-else-if="summary?.sentiment?.battery || summary?.sentiment?.gold">
      <!-- Sentiment Gauges -->
      <div class="gauge-container">
        <div class="gauge-item">
          <div class="gauge-title" style="color: #f59e0b;">
            <span class="dot gold-dot"></span>黄金板块
          </div>
          <svg viewBox="0 0 100 50" width="120" height="60">
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#e5eaf2" stroke-width="10" stroke-linecap="round"/>
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#f59e0b" stroke-width="10" stroke-linecap="round"
              :stroke-dasharray="gaugeMaxOffset"
              :stroke-dashoffset="goldGaugeOffset"
              style="transition: stroke-dashoffset 1.5s cubic-bezier(0.25, 0.8, 0.25, 1); filter: drop-shadow(0 0 4px #f59e0b);"
            />
          </svg>
          <div class="gauge-score" style="color: #f59e0b;">{{ summary?.sentiment?.goldScore ?? '--' }}%</div>
          <div class="gauge-label">{{ goldSentimentLabel }}</div>
        </div>
        <div class="gauge-item">
          <div class="gauge-title" style="color: #10b981;">
            <span class="dot battery-dot"></span>新能源电池
          </div>
          <svg viewBox="0 0 100 50" width="120" height="60">
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#e5eaf2" stroke-width="10" stroke-linecap="round"/>
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#10b981" stroke-width="10" stroke-linecap="round"
              :stroke-dasharray="gaugeMaxOffset"
              :stroke-dashoffset="batteryGaugeOffset"
              style="transition: stroke-dashoffset 1.5s cubic-bezier(0.25, 0.8, 0.25, 1); filter: drop-shadow(0 0 4px #10b981);"
            />
          </svg>
          <div class="gauge-score" style="color: #10b981;">{{ summary?.sentiment?.batteryScore ?? '--' }}%</div>
          <div class="gauge-label">{{ batterySentimentLabel }}</div>
        </div>
      </div>

      <!-- Bulletin -->
      <div v-if="summary?.bulletin?.length" class="bulletin-section">
        <h3 class="bulletin-title">今日核心简报</h3>
        <ul class="bulletin-list">
          <li v-for="(item, i) in summary.bulletin" :key="i" class="bulletin-item">{{ item }}</li>
        </ul>
      </div>

      <!-- Analysis -->
      <div v-if="summary?.analysis" class="analysis-grid">
        <div class="analysis-box battery-box">
          <div class="box-title"><span class="dot battery-dot"></span>新能源电池分析</div>
          <p class="analysis-text" v-html="highlightAnalysis(summary.analysis.battery)"></p>
        </div>
        <div class="analysis-box gold-box">
          <div class="box-title"><span class="dot gold-dot"></span>黄金板块分析</div>
          <p class="analysis-text" v-html="highlightAnalysis(summary.analysis.gold)"></p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SummaryResult } from '../../types/index.js'

const props = defineProps<{
  summary: SummaryResult | null
  loading: boolean
  step: string | null
}>()

const gaugeMaxOffset = Math.PI * 40

const goldGaugeOffset = computed(() => {
  const score = props.summary?.sentiment?.goldScore ?? 0
  return gaugeMaxOffset - (score / 100) * gaugeMaxOffset
})
const batteryGaugeOffset = computed(() => {
  const score = props.summary?.sentiment?.batteryScore ?? 0
  return gaugeMaxOffset - (score / 100) * gaugeMaxOffset
})

const sentimentMap: Record<string, string> = {
  Bullish: '强烈利好 (Bullish)',
  Bearish: '偏空震荡 (Bearish)',
  Neutral: '多空平衡 (Neutral)'
}
const goldSentimentLabel = computed(() => sentimentMap[props.summary?.sentiment?.gold ?? ''] ?? '--')
const batterySentimentLabel = computed(() => sentimentMap[props.summary?.sentiment?.battery ?? ''] ?? '--')

function highlightAnalysis(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/(利好|上涨|反弹|走强|创新高|突破|Bullish|积极|支撑|扩容|增长)/g, '<span class="text-positive">$1</span>')
    .replace(/(利空|下跌|承压|回调|走弱|Bearish|悲观|抛压|大幅回落|暴跌|弱势)/g, '<span class="text-negative">$1</span>')
}
</script>

<style scoped>
.ai-summary-section {
  position: relative;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.section-header h2 {
  margin-bottom: 0;
  border-bottom: none;
  padding-bottom: 0;
}

.bulletin-section {
  margin-bottom: 20px;
  padding: 16px;
  background: var(--surface-soft);
  border-radius: 8px;
  border-left: 3px solid var(--green);
}
.bulletin-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 10px;
  color: var(--ink);
}
.bulletin-list {
  list-style: none;
  padding: 0;
}
.bulletin-item {
  font-size: 13px;
  line-height: 1.6;
  color: var(--ink);
  padding: 4px 0 4px 16px;
  position: relative;
}
.bulletin-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 11px;
  width: 6px;
  height: 6px;
  background: var(--green);
  border-radius: 50%;
}

.analysis-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 720px) {
  .analysis-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .gauge-container {
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
}
</style>
