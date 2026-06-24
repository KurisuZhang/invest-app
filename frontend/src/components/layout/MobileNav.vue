<template>
  <nav class="mobile-nav">
    <router-link to="/dashboard" class="mobile-nav-tab" :class="{ active: isDashboard }">
      <span class="mobile-nav-icon">📊</span>
      <span class="mobile-nav-label">行情</span>
    </router-link>
    <button class="mobile-nav-tab" :class="{ active: isTracker }" @click="showHoldings = true">
      <span class="mobile-nav-icon">📁</span>
      <span class="mobile-nav-label">持仓</span>
    </button>
    <router-link to="/settings" class="mobile-nav-tab" :class="{ active: isSettings }">
      <span class="mobile-nav-icon">⚙️</span>
      <span class="mobile-nav-label">设置</span>
    </router-link>
  </nav>

  <Teleport to="body">
    <Transition name="overlay">
      <div v-if="showHoldings" class="holdings-overlay" @click.self="showHoldings = false">
        <div class="holdings-sheet">
          <header class="holdings-header">
            <h3>持仓列表</h3>
            <button class="holdings-close" @click="showHoldings = false">✕</button>
          </header>
          <div class="holdings-list">
            <div
              v-for="sec in securities"
              :key="sec.id"
              class="holdings-item"
              @click="navigateToTracker(sec.id)"
            >
              <span class="holdings-item-icon">{{ sec.type === 'etf' ? '📈' : sec.type === 'stock' ? '📊' : '💰' }}</span>
              <div class="holdings-item-info">
                <span class="holdings-item-name">{{ sec.name }}</span>
                <span class="holdings-item-code">{{ sec.code }}</span>
              </div>
              <span class="holdings-item-arrow">→</span>
            </div>
            <p v-if="securities.length === 0" class="holdings-empty">暂无证券，请先添加</p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useSecuritiesStore } from '../../stores/securities.js'

const router = useRouter()
const route = useRoute()
const { securities } = storeToRefs(useSecuritiesStore())

const showHoldings = ref(false)

const isDashboard = computed(() => route.name === 'dashboard')
const isTracker = computed(() => route.name === 'tracker')
const isSettings = computed(() => route.name === 'settings')

function navigateToTracker(secId: string) {
  showHoldings.value = false
  router.push(`/tracker/${secId}`)
}
</script>

<style scoped>
.mobile-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: var(--surface);
  border-top: 1px solid var(--line);
  z-index: 50;
  justify-content: space-around;
  align-items: center;
  padding: 0 8px;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
}

@media (max-width: 720px) {
  .mobile-nav {
    display: flex;
  }
}

.mobile-nav-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex: 1;
  height: 100%;
  border: none;
  background: none;
  cursor: pointer;
  text-decoration: none;
  color: var(--muted);
  font-family: inherit;
  transition: color 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.mobile-nav-tab.active {
  color: var(--green);
}

.mobile-nav-icon {
  font-size: 20px;
  line-height: 1;
}

.mobile-nav-label {
  font-size: 11px;
  font-weight: 600;
}

/* Holdings overlay */
.holdings-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 200;
  display: flex;
  align-items: flex-end;
}

.holdings-sheet {
  width: 100%;
  max-height: 70vh;
  background: var(--surface);
  border-radius: 16px 16px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.holdings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--line);
  flex-shrink: 0;
}

.holdings-header h3 {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
}

.holdings-close {
  background: none;
  border: none;
  font-size: 18px;
  color: var(--muted);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  min-height: 36px;
  min-width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.holdings-list {
  overflow-y: auto;
  padding: 8px 0;
  flex: 1;
}

.holdings-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  cursor: pointer;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.holdings-item:hover,
.holdings-item:active {
  background: var(--surface-soft);
}

.holdings-item-icon {
  font-size: 20px;
}

.holdings-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.holdings-item-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}

.holdings-item-code {
  font-size: 12px;
  color: var(--muted);
}

.holdings-item-arrow {
  color: var(--muted);
  font-size: 14px;
}

.holdings-empty {
  text-align: center;
  color: var(--muted);
  font-size: 14px;
  padding: 32px 16px;
}

/* Overlay transition */
.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.2s ease;
}

.overlay-enter-active .holdings-sheet,
.overlay-leave-active .holdings-sheet {
  transition: transform 0.25s ease;
}

.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}

.overlay-enter-from .holdings-sheet,
.overlay-leave-to .holdings-sheet {
  transform: translateY(100%);
}
</style>
