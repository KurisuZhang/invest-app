<template>
  <div class="settings">
    <h1>设置</h1>
    <ApiKeyForm />
    <DataBackup />
    <section class="card-section">
      <h2>关于</h2>
      <p class="settings-desc">投资助手 - 智能投资监控看板 v2.0</p>
      <p class="settings-desc">储能电池 & 黄金板块投资分析工具</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import ApiKeyForm from '../components/settings/ApiKeyForm.vue'
import DataBackup from '../components/settings/DataBackup.vue'
</script>
