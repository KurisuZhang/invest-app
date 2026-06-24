# Mobile Adaptation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the investment tracking app fully usable on mobile phones (≤720px) with a bottom tab bar, responsive layouts, and touch-friendly targets, while keeping desktop layout unchanged.

**Architecture:** Progressive enhancement — add `@media (max-width: 720px)` and `@media (max-width: 480px)` rules to existing components. New `MobileNav.vue` component for bottom navigation. Sidebar hidden on mobile. Global CSS variables for chart height.

**Tech Stack:** Vue 3.4, TypeScript, Plain CSS with custom properties, Vue Router 4, Pinia

---

### Task 1: Global Styles — CSS Variables & Mobile Media Queries

**Files:**
- Modify: `frontend/src/assets/style.css`

- [ ] **Step 1: Add chart height CSS variable and mobile media queries to style.css**

Append the following block to the end of `frontend/src/assets/style.css`:

```css
/* ===== Mobile Adaptation ===== */
:root {
  --chart-height: 300px;
}

/* ≤720px: tablet / large phone */
@media (max-width: 720px) {
  :root {
    --chart-height: 200px;
  }

  /* Sidebar: hide on mobile */
  .sidebar {
    display: none !important;
  }

  /* Typography */
  body {
    font-size: 14px;
  }

  /* Touch targets */
  button, .btn, .btn-primary, .btn-secondary, .btn-nav, a.nav-link, [role="button"] {
    min-height: 44px;
  }
  input, select, textarea {
    min-height: 44px;
  }

  /* Delete buttons always visible on mobile (no hover) */
  .nav-delete,
  .btn-delete {
    opacity: 1 !important;
    color: #9ca3af !important;
  }

  /* Dashboard */
  .stat-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .chart-container {
    height: var(--chart-height);
  }
  .gauge-container {
    gap: 16px;
  }
  .gauge-score {
    font-size: 22px;
  }

  /* Hero card */
  .hero-value {
    font-size: 28px;
  }

  /* Form fields: single column */
  .form-fields {
    grid-template-columns: 1fr;
  }
  .form-fields .form-group label {
    font-size: 13px;
  }

  /* Tables: horizontal scroll hint */
  .table-scroll-wrapper {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .table-scroll-wrapper table {
    min-width: 600px;
  }
  .table-scroll-hint {
    display: block;
  }

  /* Settings */
  .settings .form-group {
    max-width: 100%;
  }
  .settings .form-group input {
    max-width: 100%;
  }
  .settings-actions {
    flex-direction: column;
  }
  .settings-actions button,
  .settings-actions label {
    width: 100%;
    justify-content: center;
    display: flex;
  }

  /* Submit button full width */
  .trade-form .btn-primary {
    width: 100%;
  }

  /* Tracker header buttons */
  .current-price .btn-nav {
    min-height: 36px;
    padding: 6px 14px;
  }
}

/* ≤480px: small phone */
@media (max-width: 480px) {
  .stat-row {
    grid-template-columns: 1fr;
  }
  .hero-value {
    font-size: 24px;
  }
  .dashboard-header h1 {
    font-size: 22px;
  }
  .gauge-container {
    flex-direction: column;
    align-items: center;
  }
}

/* Table scroll hint: hidden by default, shown on mobile via media query above */
.table-scroll-hint {
  display: none;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
  padding: 6px 0;
}
```

- [ ] **Step 2: Verify style.css has no syntax errors**

Run: `cat frontend/src/assets/style.css | wc -l`
Expected: ~400 lines (original ~341 + new ~60)

- [ ] **Step 3: Commit**

```bash
git add frontend/src/assets/style.css
git commit -m "feat: add global mobile media queries and CSS variables"
```

---

### Task 2: Hide Sidebar on Mobile (Already Handled in Task 1)

The `.sidebar { display: none !important; }` rule at `≤720px` in Task 1 handles this. No code changes to `Sidebar.vue` needed — the global CSS override is sufficient since `.sidebar` is styled globally in `style.css`.

- [ ] **Step 1: Verify sidebar class name matches**

Check that `Sidebar.vue` template uses `class="sidebar"` (it does — confirmed in exploration).

- [ ] **Step 2: Commit** (combined with Task 1)

No separate commit needed — covered by Task 1's commit.

---

### Task 3: App.vue — Mobile Padding & MobileNav Import

**Files:**
- Modify: `frontend/src/App.vue`

- [ ] **Step 1: Update App.vue template and styles**

Replace the entire content of `frontend/src/App.vue` with:

```vue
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
    padding-bottom: 72px; /* clearance for bottom nav (56px height + 16px gap) */
  }
}
</style>
```

- [ ] **Step 2: Verify dev server compiles without errors**

Run: `cd frontend && npx vue-tsc --noEmit 2>&1 | head -20`
Expected: No errors (MobileNav.vue doesn't exist yet, so this will fail — that's expected, skip this step and proceed to Task 4)

- [ ] **Step 3: Commit**

```bash
git add frontend/src/App.vue
git commit -m "feat: add mobile padding and MobileNav import to App.vue"
```

---

### Task 4: Create MobileNav.vue Component

**Files:**
- Create: `frontend/src/components/layout/MobileNav.vue`

- [ ] **Step 1: Create MobileNav.vue**

Create `frontend/src/components/layout/MobileNav.vue` with the following content:

```vue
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
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `cd frontend && npx vue-tsc --noEmit 2>&1 | head -20`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/layout/MobileNav.vue
git commit -m "feat: add MobileNav bottom tab bar component"
```

---

### Task 5: Dashboard Components — PriceTicker, PriceChart

**Files:**
- Modify: `frontend/src/components/dashboard/PriceTicker.vue`
- Modify: `frontend/src/components/dashboard/PriceChart.vue`

- [ ] **Step 1: Verify PriceTicker.vue has no scoped styles**

PriceTicker.vue uses global `.stat-row` class — the `@media (max-width: 720px) { .stat-row { grid-template-columns: repeat(2, 1fr); } }` rule added in Task 1 handles this. No changes needed to PriceTicker.vue.

- [ ] **Step 2: Update PriceChart.vue to use CSS variable**

The chart container uses global `.chart-container` class which already got the `height: var(--chart-height)` override in Task 1. No changes needed to PriceChart.vue.

- [ ] **Step 3: Verify Dashboard renders correctly**

Run: `cd frontend && npm run dev` then open browser at the Dashboard page. Use Chrome DevTools device emulation (iPhone 14, 390px width) to verify:
- Price cards show in 2-column grid
- Chart height is 200px
- Sidebar is hidden
- Bottom nav is visible

Expected: All elements render correctly at mobile width.

- [ ] **Step 4: Commit** (no file changes, skip commit)

Dashboard components need no code changes — global CSS handles everything.

---

### Task 6: Dashboard Components — AiSummary Gauge & Analysis Grid

**Files:**
- Modify: `frontend/src/components/dashboard/AiSummary.vue`

- [ ] **Step 1: Add 480px media query for gauge sizing to AiSummary.vue**

Add the following to the end of the `<style scoped>` block in `frontend/src/components/dashboard/AiSummary.vue`:

```css
@media (max-width: 480px) {
  .gauge-container {
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
}
```

Note: The `.analysis-grid` already has a `@media (max-width: 720px)` rule switching to 1 column. The `.gauge-container` and `.gauge-score` are styled globally in `style.css` — the 480px rule in Task 1 handles the score font-size reduction. This scoped rule handles the gauge layout stacking at 480px.

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/dashboard/AiSummary.vue
git commit -m "feat: add 480px gauge layout stacking in AiSummary"
```

---

### Task 7: Tracker — TrackerHeader Responsive Buttons

**Files:**
- Modify: `frontend/src/components/tracker/TrackerHeader.vue`

- [ ] **Step 1: Add 480px media query for button stacking**

Add the following to the end of the `<style scoped>` block in `frontend/src/components/tracker/TrackerHeader.vue`:

```css
@media (max-width: 480px) {
  .current-price {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .manual-nav-form {
    flex-direction: column;
    align-items: flex-start;
  }
  .manual-nav-form input {
    width: 100%;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/tracker/TrackerHeader.vue
git commit -m "feat: stack tracker header buttons vertically on small phones"
```

---

### Task 8: Tracker — TradeForm Single Column Layout

**Files:**
- Modify: `frontend/src/components/tracker/TradeForm.vue`

- [ ] **Step 1: Add mobile media query for single-column form**

Add the following to the end of the `<style scoped>` block in `frontend/src/components/tracker/TradeForm.vue`:

```css
@media (max-width: 720px) {
  .form-fields {
    grid-template-columns: 1fr;
  }
  .form-fields .form-group label {
    font-size: 13px;
  }
  .form-tabs button {
    flex: 1;
    min-height: 44px;
  }
}
```

Note: The global `.form-fields` rule in Task 1 also applies. This scoped rule ensures the single-column layout takes precedence within this component's scope. The global `.trade-form .btn-primary { width: 100%; }` rule handles the submit button.

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/tracker/TradeForm.vue
git commit -m "feat: single-column trade form layout on mobile"
```

---

### Task 9: Tracker — TradeTable Horizontal Scroll

**Files:**
- Modify: `frontend/src/components/tracker/TradeTable.vue`

- [ ] **Step 1: Wrap the table in a scroll container**

In `frontend/src/components/tracker/TradeTable.vue`, modify the template. Find:

```html
<h2>做T交易明细</h2>
<table v-if="trades.length">
```

Replace with:

```html
<h2>做T交易明细</h2>
<p class="table-scroll-hint">← 左右滑动查看 →</p>
<div class="table-scroll-wrapper">
<table v-if="trades.length">
```

Then find the closing `</table>` tag (the one that closes the `v-if` table) and add `</div>` after it. Specifically, find:

```html
    </table>
    <p v-else class="empty-text">暂无交易记录</p>
```

Replace with:

```html
    </table>
</div>
    <p v-else class="empty-text">暂无交易记录</p>
```

The `.table-scroll-wrapper` and `.table-scroll-hint` classes are defined in the global style.css (Task 1). The `overflow-x: auto` on the wrapper enables horizontal scrolling; `min-width: 600px` on the table prevents column squishing; the hint text is only visible on mobile.

- [ ] **Step 2: Verify table scrolls horizontally on mobile**

Open the Tracker page in Chrome DevTools device emulation. Verify:
- "← 左右滑动查看 →" hint is visible above the table
- Table scrolls horizontally without breaking the card layout
- Month toggle rows still work correctly

Expected: Table scrolls horizontally, hint text visible, layout intact.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/tracker/TradeTable.vue
git commit -m "feat: add horizontal scroll wrapper to TradeTable"
```

---

### Task 10: Tracker — HoldingsTable Horizontal Scroll

**Files:**
- Modify: `frontend/src/components/tracker/HoldingsTable.vue`

- [ ] **Step 1: Wrap the table in a scroll container**

In `frontend/src/components/tracker/HoldingsTable.vue`, modify the template. Find:

```html
<h2>当前持仓明细</h2>
<table>
```

Replace with:

```html
<h2>当前持仓明细</h2>
<p class="table-scroll-hint">← 左右滑动查看 →</p>
<div class="table-scroll-wrapper">
<table>
```

Then find the closing `</table>` that corresponds to this table and add `</div>` after it. Find:

```html
    </table>
  </div>
</template>
```

Replace with:

```html
    </table>
</div>
  </div>
</template>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/tracker/HoldingsTable.vue
git commit -m "feat: add horizontal scroll wrapper to HoldingsTable"
```

---

### Task 11: Tracker — NavChart Height via CSS Variable

**Files:**
- Modify: `frontend/src/components/tracker/NavChart.vue`

- [ ] **Step 1: Update NavChart.vue chart container height**

In `frontend/src/components/tracker/NavChart.vue`, find in the `<style scoped>` block:

```css
.chart-container {
  position: relative;
  height: 320px;
}
```

Replace with:

```css
.chart-container {
  position: relative;
  height: var(--chart-height, 320px);
}
```

The `--chart-height` variable is defined in `style.css` (Task 1): 300px by default, 200px at ≤720px. Using `320px` as the fallback preserves the original behavior if the variable is somehow undefined.

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/tracker/NavChart.vue
git commit -m "feat: use CSS variable for NavChart height"
```

---

### Task 12: Settings — ApiKeyForm & DataBackup Mobile Layout

**Files:**
- Modify: `frontend/src/components/settings/ApiKeyForm.vue`
- Modify: `frontend/src/components/settings/DataBackup.vue`

- [ ] **Step 1: Add mobile styles to ApiKeyForm.vue**

Add the following to the end of the `<style scoped>` block in `frontend/src/components/settings/ApiKeyForm.vue`:

```css
@media (max-width: 720px) {
  .form-group input {
    max-width: 100%;
  }
  .settings-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .settings-row .btn-primary {
    width: 100%;
  }
}
```

- [ ] **Step 2: Add mobile styles to DataBackup.vue**

Add the following to the end of the `<style scoped>` block in `frontend/src/components/settings/DataBackup.vue`:

```css
@media (max-width: 720px) {
  .settings-actions {
    flex-direction: column;
  }
  .settings-actions .btn-primary,
  .settings-actions .btn-secondary {
    width: 100%;
    justify-content: center;
    display: flex;
    min-height: 44px;
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/settings/ApiKeyForm.vue frontend/src/components/settings/DataBackup.vue
git commit -m "feat: full-width settings form layout on mobile"
```

---

### Task 13: End-to-End Mobile Verification

- [ ] **Step 1: Start dev server**

Run: `cd frontend && npm run dev`

- [ ] **Step 2: Test Dashboard page on mobile emulation**

Open Chrome DevTools → Toggle device toolbar → Select "iPhone 14" (390×844).

Navigate to Dashboard. Verify:
- [ ] Sidebar is hidden
- [ ] Bottom nav is visible with 3 tabs
- [ ] Price cards in 2-column grid
- [ ] Chart height ~200px
- [ ] AI summary analysis grid is 1 column
- [ ] Gauge layout is horizontal (not stacked at 390px)

- [ ] **Step 3: Test Tracker page on mobile emulation**

Navigate to a Tracker page via bottom nav → 持仓 → select a security.

- [ ] Hero card stacks vertically (hero-value and hero-right)
- [ ] Hero value font-size is smaller (28px)
- [ ] Stat cards in 2-column grid
- [ ] Trade form is single column
- [ ] Form labels are 13px (readable)
- [ ] Submit button is full width
- [ ] Trade table has horizontal scroll hint
- [ ] Trade table scrolls horizontally
- [ ] Holdings table has horizontal scroll hint
- [ ] Holdings table scrolls horizontally
- [ ] NavChart height is ~200px

- [ ] **Step 4: Test Settings page on mobile emulation**

Navigate to Settings via bottom nav.

- [ ] API key form input is full width
- [ ] Save button is full width
- [ ] Data backup buttons are stacked vertically

- [ ] **Step 5: Test bottom nav functionality**

- [ ] Tap "行情" tab → navigates to Dashboard
- [ ] Tap "持仓" tab → overlay slides up showing securities list
- [ ] Tap a security → navigates to Tracker, overlay closes
- [ ] Tap "设置" tab → navigates to Settings
- [ ] Active tab is highlighted with green color

- [ ] **Step 6: Test at 480px width (small phone)**

Resize to 375px (iPhone SE). Verify:
- [ ] Price cards in 1-column grid
- [ ] Hero value font-size is 24px
- [ ] Dashboard header h1 is 22px
- [ ] Gauge layout stacks vertically

- [ ] **Step 7: Verify desktop layout is unchanged**

Resize to 1200px. Verify:
- [ ] Sidebar is visible at 220px
- [ ] Bottom nav is hidden
- [ ] All grids, tables, forms look identical to before changes
- [ ] No visual regressions

Expected: All checks pass.

- [ ] **Step 8: Commit any fixes found during testing**

```bash
git add -A
git commit -m "fix: mobile adaptation issues found during testing"
```
