<script setup lang="ts">
import { ref, onMounted } from 'vue'

const apiKey = ref('')
const saved = ref(false)

onMounted(() => {
  const stored = localStorage.getItem('mimo_api_key')
  if (stored) apiKey.value = stored
})

function saveApiKey() {
  localStorage.setItem('mimo_api_key', apiKey.value)
  saved.value = true
  setTimeout(() => {
    saved.value = false
  }, 2000)
}
</script>

<template>
  <section class="card-section">
    <h2>MiMo API Key</h2>
    <p class="settings-desc">配置后可使用 AI 智能分析功能。支持 sk-（按量计费）和 tp-（Token 订阅）两种前缀。</p>
    <div class="form-group">
      <input type="password" v-model="apiKey" placeholder="输入 MiMo API Key (sk- 或 tp- 开头)">
    </div>
    <div class="settings-row">
      <button class="btn-primary" @click="saveApiKey">保存</button>
      <span class="settings-status" v-if="saved">已保存</span>
    </div>
  </section>
</template>

<style scoped>
.card-section {
  background: var(--surface);
  border-radius: 8px;
  padding: 18px;
  margin-bottom: 16px;
  border: 1px solid var(--line);
}

.card-section h2 {
  font-size: 16px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  font-weight: 850;
}

.settings-desc {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 10px;
}

.form-group {
  margin-bottom: 12px;
}

.form-group input {
  width: 100%;
  max-width: 400px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 6px;
  font-size: 13px;
  background: var(--surface);
  color: var(--text);
}

.settings-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-primary {
  background: var(--green);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-primary:hover {
  opacity: 0.9;
}

.settings-status {
  color: var(--green);
  font-size: 13px;
}
</style>
