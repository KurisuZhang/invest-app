<template>
  <div class="app-layout">
    <Sidebar />
    <main class="main-content">
      <router-view />
    </main>
    <MobileNav />
  </div>
</template>

<script setup lang="ts">
import Sidebar from './components/layout/Sidebar.vue'
import MobileNav from './components/layout/MobileNav.vue'
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}
.main-content {
  flex: 1;
  padding: 24px 28px;
  overflow-x: hidden;
}

@media (max-width: 720px) {
  .main-content {
    padding: 16px 12px;
    padding-bottom: 72px;
  }
}
</style>
