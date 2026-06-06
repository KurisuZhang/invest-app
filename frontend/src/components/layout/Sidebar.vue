<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <div class="logo" v-show="!isCollapsed">
        <span class="logo-icon">投</span>
        <div>
          <div class="logo-title">投资助手</div>
        </div>
      </div>
      <button class="collapse-btn" @click="isCollapsed = !isCollapsed">
        {{ isCollapsed ? '→' : '←' }}
      </button>
    </div>

    <nav class="sidebar-nav">
      <router-link to="/dashboard" class="nav-item" :class="{ active: $route.name === 'dashboard' }">
        <span class="nav-icon">📊</span>
        <span class="nav-label" v-show="!isCollapsed">行情看板</span>
      </router-link>

      <div class="nav-group">
        <div class="nav-group-header" v-show="!isCollapsed">
          <span class="nav-icon">📈</span>
          <span class="nav-label">做T追踪</span>
        </div>
        <div class="nav-group-items">
          <div v-for="sec in securities" :key="sec.id" class="nav-item-wrapper">
            <router-link
              :to="`/tracker/${sec.id}`"
              class="nav-item nav-sub"
              :class="{ active: $route.params.id === sec.id }"
            >
              <span class="nav-icon">•</span>
              <span class="nav-label" v-show="!isCollapsed">{{ sec.name }}</span>
            </router-link>
            <button
              class="nav-delete"
              v-show="!isCollapsed"
              @click.stop="handleDelete(sec.id, sec.name)"
              title="删除"
            >
              ✕
            </button>
          </div>
          <button class="nav-item nav-add" @click="showAddModal = true" v-show="!isCollapsed">
            <span class="nav-icon">+</span>
            <span class="nav-label">添加证券</span>
          </button>
        </div>
      </div>

      <router-link to="/settings" class="nav-item" :class="{ active: $route.name === 'settings' }">
        <span class="nav-icon">⚙️</span>
        <span class="nav-label" v-show="!isCollapsed">设置</span>
      </router-link>
    </nav>

    <div class="modal-overlay" v-if="showAddModal" @click.self="showAddModal = false">
      <div class="modal">
        <h3>添加证券</h3>
        <div class="form-group">
          <label>证券代码</label>
          <input v-model="newSec.code" placeholder="如 159755" />
        </div>
        <div class="form-group">
          <label>证券名称</label>
          <input v-model="newSec.name" placeholder="如 广发储能电池ETF" />
        </div>
        <div class="form-group">
          <label>类型</label>
          <select v-model="newSec.type">
            <option value="etf">ETF</option>
            <option value="stock">股票</option>
            <option value="fund">基金</option>
          </select>
        </div>
        <p class="error-msg" v-if="addError" style="color: var(--red); font-size: 13px; margin-bottom: 8px">
          {{ addError }}
        </p>
        <div class="modal-actions">
          <button class="btn-secondary" @click="showAddModal = false">取消</button>
          <button class="btn-primary" @click="addSecurity">确认</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useSecuritiesStore } from '../../stores/securities.js'

const store = useSecuritiesStore()
const { securities } = storeToRefs(store)
const { fetchSecurities, createSecurity, deleteSecurity: removeSecurity } = store

const isCollapsed = ref(false)
const showAddModal = ref(false)
const newSec = ref<{ code: string; name: string; type: 'fund' | 'stock' | 'etf' }>({ code: '', name: '', type: 'etf' })
const addError = ref('')

onMounted(async () => {
  try {
    await fetchSecurities()
    if (securities.value.length === 0) {
      await createSecurity({ code: '159755', name: '广发储能电池ETF', type: 'etf' })
    }
  } catch (e) {
    console.error('Failed to load securities:', e)
  }
})

async function addSecurity() {
  addError.value = ''
  if (!newSec.value.code || !newSec.value.name) {
    addError.value = '请填写证券代码和名称'
    return
  }
  try {
    await createSecurity({ ...newSec.value })
    newSec.value = { code: '', name: '', type: 'etf' }
    showAddModal.value = false
  } catch (e) {
    addError.value = '添加失败: ' + (e as Error).message
  }
}

async function handleDelete(id: string, name: string) {
  if (!confirm(`确定要删除「${name}」吗？\n相关的交易记录也会被删除。`)) return
  try {
    await removeSecurity(id)
  } catch (e) {
    alert('删除失败: ' + (e as Error).message)
  }
}
</script>

<style scoped>
.nav-item-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}
.nav-item-wrapper .nav-sub {
  flex: 1;
}
.nav-delete {
  background: none;
  border: none;
  color: transparent;
  font-size: 11px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
  opacity: 0;
}
.nav-item-wrapper:hover .nav-delete {
  opacity: 1;
  color: #9ca3af;
}
.nav-delete:hover {
  background: #fee2e2;
  color: #ef4444 !important;
}
</style>
