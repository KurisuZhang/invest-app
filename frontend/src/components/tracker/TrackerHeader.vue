<template>
  <div class="tracker-header">
    <h1>{{ security ? security.name : '加载中...' }}</h1>
    <div class="current-price" v-if="security">
      <span v-if="security.code">{{ security.code }}</span>
      <span v-if="currentPrice"> 当前净值: {{ currentPrice.toFixed(4) }}</span>
      <button class="btn-refresh" @click="$emit('refresh')" :disabled="refreshing">
        {{ refreshing ? '获取中...' : '刷新净值' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Security } from '../../types/index.js'

defineProps<{
  security: Security | null
  currentPrice: number | null
  refreshing: boolean
}>()

defineEmits<{
  refresh: []
}>()
</script>

<style scoped>
.tracker-header { margin-bottom: 20px; }
.tracker-header h1 { font-size: 24px; font-weight: 800; }
.current-price {
  font-size: 13px;
  color: var(--muted);
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.btn-refresh {
  background: var(--green);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-refresh:hover { opacity: 0.9; }
.btn-refresh:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
