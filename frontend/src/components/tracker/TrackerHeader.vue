<template>
  <div class="tracker-header">
    <h1>{{ security ? security.name : '加载中...' }}</h1>
    <div v-if="security" class="current-price">
      <span v-if="security.code">{{ security.code }}</span>
      <span>当前净值: {{ currentPrice != null ? currentPrice.toFixed(4) : '--' }}</span>
      <span class="nav-source" :class="navMode">{{ navMode === 'manual' ? '手动' : 'API' }}</span>
      <button
        v-if="navMode === 'api'"
        class="btn-nav btn-refresh"
        :disabled="refreshing"
        @click="$emit('refresh')"
      >
        {{ refreshing ? '获取中...' : '刷新净值' }}
      </button>
      <button class="btn-nav btn-secondary" @click="startManualEdit">
        {{ navMode === 'manual' ? '修改净值' : '手动设置' }}
      </button>
      <button
        v-if="navMode === 'manual'"
        class="btn-nav btn-secondary"
        :disabled="refreshing"
        @click="$emit('useApiNav')"
      >
        使用API
      </button>
      <form v-if="editingManualNav" class="manual-nav-form" @submit.prevent="submitManualNav">
        <input
          v-model="manualNavInput"
          type="number"
          step="0.0001"
          min="0.0001"
          placeholder="输入净值"
          aria-label="手动净值"
        >
        <button class="btn-nav btn-refresh" type="submit">保存</button>
        <button class="btn-nav btn-secondary" type="button" @click="cancelManualEdit">取消</button>
        <span v-if="manualNavError" class="manual-nav-error">{{ manualNavError }}</span>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { NavMode, Security } from '../../types/index.js'

const props = defineProps<{
  security: Security | null
  currentPrice: number | null
  refreshing: boolean
  navMode: NavMode
}>()

const emit = defineEmits<{
  refresh: []
  setManualNav: [nav: number]
  useApiNav: []
}>()

const editingManualNav = ref(false)
const manualNavInput = ref('')
const manualNavError = ref('')

function formatInputValue(value: number | null) {
  return value != null ? value.toFixed(4) : ''
}

function startManualEdit() {
  manualNavInput.value = formatInputValue(props.currentPrice)
  manualNavError.value = ''
  editingManualNav.value = true
}

function cancelManualEdit() {
  editingManualNav.value = false
  manualNavError.value = ''
}

function submitManualNav() {
  const nav = Number(manualNavInput.value)
  if (!Number.isFinite(nav) || nav <= 0) {
    manualNavError.value = '请输入大于 0 的净值'
    return
  }
  emit('setManualNav', nav)
  editingManualNav.value = false
  manualNavError.value = ''
}

watch(
  () => props.currentPrice,
  (value) => {
    if (!editingManualNav.value) {
      manualNavInput.value = formatInputValue(value)
    }
  }
)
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
  flex-wrap: wrap;
  gap: 12px;
}
.nav-source {
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 700;
}
.nav-source.api {
  background: rgba(22, 163, 74, 0.12);
  color: var(--green);
}
.nav-source.manual {
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
}
.btn-nav {
  background: var(--green);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-secondary {
  background: var(--surface-soft);
  color: var(--text);
  border: 1px solid var(--border);
}
.btn-nav:hover { opacity: 0.9; }
.btn-nav:disabled { opacity: 0.5; cursor: not-allowed; }
.manual-nav-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.manual-nav-form input {
  width: 120px;
  height: 28px;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 13px;
}
.manual-nav-error {
  color: #dc2626;
  font-size: 12px;
}
@media (max-width: 480px) {
  .current-price {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .manual-nav-form {
    flex-direction: column;
    align-items: flex-start;
  }
  .manual-nav-form input {
    width: 100%;
  }
}
</style>
