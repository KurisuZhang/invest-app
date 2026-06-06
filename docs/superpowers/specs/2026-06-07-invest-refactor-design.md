# invest-assist 重构设计文档

## 概述

将 invest-assist 项目重构为模块化、结构化、高度可扩展的 TypeScript 项目。功能完全一致，代码质量大幅提升。

## 技术方案

**方案 A：渐进式重构** — 保持 Vue 3 + Vite + Express 技术栈，深度模块化改造。

### 关键决策

| 决策 | 选择 |
|------|------|
| TypeScript | 引入，前后端全量 TS |
| XLSX 处理 | 用 `xlsx` 库替代 ~500 行手写代码 |
| 后端架构 | 模块化 Express（routes/services/utils 分层） |
| 组件拆分 | 深度拆分 Dashboard/Tracker 为 14 个子组件 |
| 遗留代码 | 不保留「投资消息大盘」「做T盈亏追踪器」目录 |
| 代码规范 | 配置 ESLint + Prettier |

## 目录结构

```
invest-refactor/
├── package.json
├── tsconfig.json
├── .eslintrc.cjs
├── .prettierrc
├── .env.example
├── data/                           # 运行时数据
│   ├── securities.json
│   └── trades/
├── server/                         # 后端
│   ├── index.ts                    # 入口
│   ├── types/
│   │   ├── security.ts
│   │   ├── trade.ts
│   │   └── market.ts
│   ├── routes/
│   │   ├── securities.ts           # 证券 CRUD
│   │   ├── trades.ts               # 交易 CRUD + 导入导出
│   │   ├── market.ts               # 行情 + 新闻
│   │   └── summary.ts              # SSE AI 摘要
│   ├── services/
│   │   ├── storage.ts              # JSON 文件读写
│   │   ├── price-fetcher.ts        # 金价/电池指数获取
│   │   ├── news-fetcher.ts         # RSS 新闻获取
│   │   └── ai-analyzer.ts          # MiMo API 调用
│   ├── middleware/
│   │   └── spa-fallback.ts
│   └── utils/
│       ├── cache.ts                # TTL 缓存类
│       └── json-extract.ts         # AI JSON 提取
├── frontend/                       # 前端
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/
│       ├── main.ts
│       ├── App.vue
│       ├── router.ts
│       ├── api/
│       │   ├── client.ts           # fetch 封装
│       │   ├── securities.ts
│       │   ├── trades.ts
│       │   ├── market.ts
│       │   └── summary.ts          # SSE 封装
│       ├── stores/
│       │   ├── market.ts
│       │   ├── securities.ts
│       │   └── trades.ts
│       ├── composables/
│       │   ├── useCalcEngine.ts    # FIFO 盈亏计算
│       │   ├── useNavRefresh.ts    # 基金净值 JSONP
│       │   └── useExcelIO.ts       # Excel 导入导出
│       ├── components/
│       │   ├── layout/
│       │   │   └── Sidebar.vue
│       │   ├── common/
│       │   │   ├── StatCard.vue
│       │   │   ├── LoadingSpinner.vue
│       │   │   └── ErrorBanner.vue
│       │   ├── dashboard/
│       │   │   ├── PriceTicker.vue
│       │   │   ├── SummaryPipeline.vue
│       │   │   ├── TokenUsage.vue
│       │   │   ├── PriceChart.vue
│       │   │   ├── TaggedNews.vue
│       │   │   └── AiSummary.vue
│       │   ├── tracker/
│       │   │   ├── TrackerHeader.vue
│       │   │   ├── PnlHeroCard.vue
│       │   │   ├── PnlStatCards.vue
│       │   │   ├── TradeForm.vue
│       │   │   ├── TradeTable.vue
│       │   │   ├── HoldingsTable.vue
│       │   │   ├── NavChart.vue
│       │   │   └── ExcelPanel.vue
│       │   └── settings/
│       │       ├── ApiKeyForm.vue
│       │       └── DataBackup.vue
│       ├── views/
│       │   ├── Dashboard.vue
│       │   ├── Tracker.vue
│       │   └── Settings.vue
│       ├── types/
│       │   ├── security.ts
│       │   ├── trade.ts
│       │   ├── market.ts
│       │   └── calc.ts
│       └── assets/
│           └── style.css
```

## 后端模块化设计

### 分层架构

**入口层 `server/index.ts`** (~30 行)
- 初始化 Express、加载 dotenv、注册中间件、挂载路由、启动监听

**路由层 `server/routes/`**
- 每个文件一组相关路由，只做参数解析、调用 service、返回响应
- `securities.ts` — 5 个端点
- `trades.ts` — 6 个端点
- `market.ts` — 2 个端点
- `summary.ts` — 1 个 SSE 端点

**服务层 `server/services/`**
- 纯业务逻辑，不依赖 Express
- `storage.ts` — JSON 文件读写、ID 生成
- `price-fetcher.ts` — Sina/Eastmoney 数据获取 + 缓存
- `news-fetcher.ts` — RSS 新闻获取 + 去重 + 缓存
- `ai-analyzer.ts` — MiMo API 调用 + market guardrails

**工具层 `server/utils/`**
- `cache.ts` — 泛型 TTL 缓存类
- `json-extract.ts` — AI 输出 JSON 提取

### API 端点（不变）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/securities | 证券列表 |
| POST | /api/securities | 创建证券 |
| PUT | /api/securities/:id | 更新证券 |
| DELETE | /api/securities/:id | 删除证券 |
| GET | /api/securities/:id/trades | 交易列表 |
| POST | /api/securities/:id/trades | 创建交易 |
| PUT | /api/securities/:id/trades/:tid | 更新交易 |
| DELETE | /api/securities/:id/trades/:tid | 删除交易 |
| POST | /api/securities/:id/import | 批量导入 |
| GET | /api/securities/:id/export | 导出交易 |
| GET | /api/prices | 实时行情 |
| GET | /api/news | RSS 新闻 |
| POST | /api/summary | SSE AI 摘要 |

## 前端组件拆分

### Dashboard 子组件

| 组件 | 职责 | 预估行数 |
|------|------|---------|
| PriceTicker | 三个价格行情卡片 | ~40 |
| SummaryPipeline | AI 摘要三步进度条 | ~60 |
| TokenUsage | Token 用量统计 | ~30 |
| PriceChart | Chart.js 双轴折线图 | ~80 |
| TaggedNews | AI 标签新闻两栏 | ~80 |
| AiSummary | 情绪仪表盘 + 分析文本 | ~120 |

Dashboard.vue 本身 ~80 行，只做组合布局。

### Tracker 子组件

| 组件 | 职责 | 预估行数 |
|------|------|---------|
| TrackerHeader | 证券头部信息 + 净值刷新 | ~50 |
| PnlHeroCard | 盈亏概览大卡片 | ~50 |
| PnlStatCards | 六个统计卡片 | ~60 |
| TradeForm | 买卖表单 | ~100 |
| TradeTable | 交易明细表 | ~50 |
| HoldingsTable | 持仓明细表 | ~60 |
| NavChart | 净值走势图 | ~80 |
| ExcelPanel | Excel 导入导出 | ~80 |

Tracker.vue 本身 ~100 行，只做组合布局。

### Composables

| Composable | 职责 |
|------------|------|
| useCalcEngine | FIFO 盈亏计算引擎 |
| useNavRefresh | 基金净值 JSONP 刷新 |
| useExcelIO | Excel 导入导出（xlsx 库） |

## TypeScript 类型定义

### Security

```ts
interface Security {
  id: string
  code: string
  name: string
  type: 'fund' | 'stock'
}
```

### Trade

```ts
interface Trade {
  id: string
  date: string
  type: 'buy' | 'sell'
  applyAmount?: number
  receivedAmount?: number
  shares: number
  nav: number
  fee: number
}
```

### Market

```ts
interface PriceItem {
  label: string
  value: string
  change: string
  isUp: boolean
}

interface NewsItem {
  title: string
  link: string
  pubDate: string
  source: string
}

interface TaggedNewsItem extends NewsItem {
  tag: 'battery' | 'gold'
  impact: 'positive' | 'negative' | 'neutral'
  highlight: boolean
}

interface SummaryResult {
  sentiment: { gold: number; battery: number }
  bulletin: string[]
  analysis: string
}
```

### CalcResult

```ts
interface CalcResult {
  totalInvest: number
  totalReceived: number
  currentValue: number
  totalPnl: number
  returnRate: number
  realizedPnl: number
  unrealizedPnl: number
  totalShares: number
  avgCost: number
  holdings: Holding[]
  tTrades: TTrade[]
  navData: ChartPoint[]
  costData: ChartPoint[]
  warnings: string[]
}

interface Holding {
  date: string
  shares: number
  nav: number
  cost: number
  floatingPnl: number
}

interface TTrade {
  buyDate: string
  sellDate: string
  buyNav: number
  sellNav: number
  shares: number
  pnl: number
  returnRate: number
}

interface ChartPoint {
  date: string
  value: number
}
```

## 后端类型

`server/types/` 下的类型定义与前端 `frontend/src/types/` 语义一致，独立维护，避免前后端代码耦合。包含 `security.ts`、`trade.ts`、`market.ts`。

## 工具链配置

### TypeScript
- 后端：`target: ES2022`、`module: NodeNext`、`strict: true`
- 前端：`target: ES2020`、`module: ESNext`、`strict: true`

### ESLint + Prettier
- `@typescript-eslint/parser` + `@typescript-eslint/recommended`
- `eslint-plugin-vue` 处理 .vue 文件
- Prettier：单引号、无分号、2 空格缩进、尾逗号

### 构建流程
- `dev` — 并行启动 Vite dev server + tsx watch
- `build` — Vite build + tsc
- `start` — 生产模式启动
- `lint` — ESLint + Prettier 检查

### 依赖变更

**移除：** `@google/generative-ai`、`https-proxy-agent`、`node-fetch`、`concurrently`

**新增：** `typescript`、`tsx`、`eslint`、`prettier` 及插件、`xlsx`

## 数据流

```
View → Store(action) → API client → Express route → Service → JSON file
```

SSE 流式：
```
View → Store.fetchSummary() → EventSource → 逐步更新 state → View 响应式渲染
```

## 实施原则

1. 功能完全一致 — 所有 API 端点、UI 交互、数据格式保持不变
2. 渐进式验证 — 每完成一个模块即可独立测试
3. 数据兼容 — 现有 data/ 目录下的 JSON 文件格式不变
4. 零破坏性 — 重构不改变任何业务逻辑
