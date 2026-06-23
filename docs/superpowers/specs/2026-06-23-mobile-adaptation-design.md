# Mobile Web Adaptation Design

**Date:** 2026-06-23
**Status:** Draft
**Approach:** Progressive Enhancement (渐进增强)

## Goal

Make the investment tracking app fully usable on mobile phones (≤720px screens) while preserving the existing desktop layout unchanged.

## Constraints

- No CSS framework changes (keep plain CSS with custom properties)
- No structural refactoring of existing components
- Desktop layout must not be affected by any changes
- Use existing breakpoints (1100px, 720px) plus a new 480px breakpoint

## Scope

All three pages: Dashboard, Tracker, Settings. Full functionality on mobile.

## User Decisions

- **Navigation:** Bottom tab bar (not hamburger menu)
- **Tables:** Horizontal scrolling (not card view or accordion)
- **Trade form:** Single column vertical layout
- **Chart height:** Shrink to 200px on mobile

---

## 1. Navigation & Layout

### Breakpoints

| Breakpoint | Target |
|-----------|--------|
| `≤1100px` | Tablet landscape (existing) |
| `≤720px` | Small tablet / large phone (existing, expand usage) |
| `≤480px` | Small phone (new) |

### Sidebar (Sidebar.vue)

- `≤720px`: Hide completely with `display: none`
- Desktop: Unchanged (220px fixed, collapsible to 60px)

### Bottom Navigation (new component: MobileNav.vue)

- Fixed at screen bottom, `z-index` above content
- Only visible at `≤720px` (`display: none` on desktop)
- 3 tabs:
  - 📊 Dashboard (`/dashboard`)
  - 📁 Holdings (opens a popover/overlay listing all securities, click to navigate to `/tracker/:id`)
  - ⚙️ Settings (`/settings`)
- Active tab indicator using `router.currentRoute`
- Use existing CSS variables for theming
- Minimum touch target: 48px height per tab

### Main Content Area (App.vue)

- `≤720px`: Reduce padding to `16px 12px`, add `padding-bottom: 64px` for bottom nav clearance
- `flex` layout unchanged

```
Mobile Layout:
┌─────────────────┐
│                 │
│  Main Content   │
│  (full width)   │
│                 │
├─────────────────┤
│ 📊 │ 📁 │ ⚙️  │  ← MobileNav (fixed bottom)
└─────────────────┘
```

---

## 2. Dashboard Page

### PriceTicker.vue

- `≤720px`: Grid changes to `grid-template-columns: repeat(2, 1fr)`
- `≤480px`: Grid changes to `grid-template-columns: 1fr`

### PnlHeroCard.vue

- Already has 720px media query
- `≤480px`: Reduce number font-size from 36px to 28px

### PnlStatCards.vue

- Already has 720px → 2 columns
- `≤480px`: Keep 2 columns, reduce padding and font-size

### TaggedNews.vue

- Already has 720px → 1 column, no changes needed

### AiSummary.vue

- Already has 720px → 1 column
- `≤480px`: Shrink gauge dimensions

### PriceChart.vue

- `≤720px`: Container height from 300px to `var(--chart-height)`

---

## 3. Tracker Page

### TrackerHeader.vue

- Already has `flex-wrap: wrap`
- `≤480px`: Buttons become full-width, stacked vertically

### TradeForm.vue

- `≤720px`: Grid changes to `grid-template-columns: 1fr` (single column)
- Label font-size from 11px to 13px
- Input min-height to 44px
- Submit button full-width

### TradeTable.vue

- `≤720px`: Wrap table in a container with `overflow-x: auto`
- Table gets `min-width` to prevent column squishing
- Show "← 左右滑动查看 →" hint text above table, always visible on mobile (simple CSS, no JS state needed)

### HoldingsTable.vue

- Same treatment as TradeTable: horizontal scroll wrapper + hint

### NavChart.vue

- `≤720px`: Height from 320px to `var(--chart-height)`

---

## 4. Settings Page

### ApiKeyForm.vue

- `≤720px`: Form fields single column, full-width inputs and buttons
- Button min-height 44px

### DataBackup.vue

- Same treatment: single column, full-width buttons

---

## 5. Global Styles (style.css)

### Touch Targets

```css
@media (max-width: 720px) {
  button, .btn, a.nav-link, [role="button"] {
    min-height: 44px;
    min-width: 44px;
  }
  input, select, textarea {
    min-height: 44px;
  }
}
```

### Typography

```css
@media (max-width: 720px) {
  body {
    font-size: 14px;
  }
}
@media (max-width: 480px) {
  h1, .hero-number {
    font-size: 28px;
  }
}
```

### Chart Height Variable

```css
:root {
  --chart-height: 300px;
}
@media (max-width: 720px) {
  :root {
    --chart-height: 200px;
  }
}
```

### Hover → Always Visible on Mobile

```css
@media (max-width: 720px) {
  .nav-delete,
  .btn-delete {
    opacity: 1 !important;
  }
}
```

---

## 6. New Component: MobileNav.vue

**Props:** None (reads route from Vue Router)

**Behavior:**
- Fixed bottom bar, 56px height
- 3 tab items with icon + label
- Active tab highlighted with `--accent` color
- Holdings tab: click opens a full-screen overlay (slides up from bottom) listing all securities from the Pinia store (`useTradesStore`), each row shows security name + code, click navigates to `/tracker/:id` and closes the overlay
- Overlay has a close button (X) and can be closed by tapping outside
- Uses `useRouter` and `useRoute` from Vue Router, `useTradesStore` for securities list

**Template Structure:**
```
<nav class="mobile-nav">
  <router-link to="/dashboard">📊 Dashboard</router-link>
  <button @click="showHoldings = true">📁 持仓</button>
  <router-link to="/settings">⚙️ 设置</router-link>
</nav>
<!-- Holdings overlay (full-screen, slides up) -->
<Teleport to="body">
  <div v-if="showHoldings" class="holdings-overlay" @click.self="showHoldings = false">
    <div class="holdings-sheet">
      <header>持仓列表 <button @click="showHoldings = false">×</button></header>
      <div v-for="sec in securities" :key="sec.id" @click="navigate(sec.id)">
        {{ sec.name }} ({{ sec.code }})
      </div>
    </div>
  </div>
</Teleport>
```

---

## 7. Files to Modify

| File | Changes |
|------|---------|
| `frontend/src/App.vue` | Mobile padding, import MobileNav |
| `frontend/src/assets/style.css` | Global mobile rules, chart height variable |
| `frontend/src/components/dashboard/PriceTicker.vue` | Grid breakpoint at 720px/480px |
| `frontend/src/components/dashboard/PnlHeroCard.vue` | 480px font-size reduction |
| `frontend/src/components/dashboard/PnlStatCards.vue` | 480px padding/font adjustment |
| `frontend/src/components/dashboard/AiSummary.vue` | 480px gauge size |
| `frontend/src/components/dashboard/PriceChart.vue` | Use `--chart-height` variable |
| `frontend/src/components/tracker/TrackerHeader.vue` | 480px button stacking |
| `frontend/src/components/tracker/TradeForm.vue` | 720px single column layout |
| `frontend/src/components/tracker/TradeTable.vue` | Horizontal scroll wrapper |
| `frontend/src/components/tracker/HoldingsTable.vue` | Horizontal scroll wrapper |
| `frontend/src/components/tracker/NavChart.vue` | Use `--chart-height` variable |
| `frontend/src/components/settings/ApiKeyForm.vue` | 720px full-width layout |
| `frontend/src/components/settings/DataBackup.vue` | 720px full-width layout |
| `frontend/src/components/layout/Sidebar.vue` | Hide at 720px |

**New file:**

| File | Purpose |
|------|---------|
| `frontend/src/components/layout/MobileNav.vue` | Bottom tab navigation |

---

## 8. Testing

- Test on Chrome DevTools device emulation (iPhone SE, iPhone 14, Pixel 7)
- Verify all 3 pages navigate correctly via bottom nav
- Verify tables scroll horizontally without breaking layout
- Verify trade form is usable with single-column layout
- Verify charts render at correct height
- Verify desktop layout is completely unchanged at >720px
