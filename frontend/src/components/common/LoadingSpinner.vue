<template>
  <div class="loading-container">
    <div class="loading-spinner"></div>
    <div class="loading-text">{{ text }}</div>
    <div class="loading-sub" v-if="sub">{{ sub }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  text: string
  sub?: string
}>()
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}
.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #e5eaf2;
  border-top-color: var(--green);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.loading-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}
.loading-sub {
  font-size: 12px;
  color: var(--muted);
  margin-top: 4px;
}
</style>
