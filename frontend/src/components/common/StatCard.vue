<template>
  <div class="stat-card">
    <div class="stat-label">{{ label }}</div>
    <div class="stat-value" :class="{ positive: (change ?? 0) > 0, negative: (change ?? 0) < 0 }">
      {{ value }}
    </div>
    <div
      class="stat-change"
      :class="{ positive: (change ?? 0) > 0, negative: (change ?? 0) < 0 }"
      v-if="change != null"
    >
      {{ (change ?? 0) > 0 ? '+' : '' }}{{ change }}%
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  change?: number | null
}>()
</script>
