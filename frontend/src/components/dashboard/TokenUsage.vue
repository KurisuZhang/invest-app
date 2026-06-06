<template>
  <div v-if="tokenUsage" class="token-stats">
    <span>Token 用量: Prompt {{ tokenUsage.prompt.toLocaleString() }} + Completion {{ tokenUsage.completion.toLocaleString() }} = <strong>总计 {{ tokenUsage.total.toLocaleString() }}</strong></span>
  </div>
</template>

<script setup lang="ts">
import type { TokenUsage } from '../../types/index.js'
defineProps<{ tokenUsage: TokenUsage | null }>()
</script>
