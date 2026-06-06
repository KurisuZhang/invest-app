<template>
  <div class="card-section error-container">
    <div class="error-text">分析失败: {{ message }}</div>
    <button class="btn-retry" @click="$emit('retry')">重试</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message: string }>()
defineEmits<{ retry: [] }>()
</script>

<style scoped>
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0;
}
.error-text {
  font-size: 14px;
  color: #dc2626;
  margin-bottom: 12px;
}
.btn-retry {
  padding: 6px 20px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: #fff;
  font-size: 13px;
  cursor: pointer;
}
.btn-retry:hover {
  background: #f8fafc;
}
</style>
