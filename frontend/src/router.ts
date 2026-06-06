import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', name: 'dashboard', component: () => import('./views/Dashboard.vue') },
  { path: '/tracker/:id', name: 'tracker', component: () => import('./views/Tracker.vue') },
  { path: '/settings', name: 'settings', component: () => import('./views/Settings.vue') }
]

export default createRouter({
  history: createWebHashHistory(),
  routes
})
