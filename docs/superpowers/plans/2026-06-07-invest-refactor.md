# invest-assist 重构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 invest-assist 重构为模块化 TypeScript 项目，功能完全一致

**Architecture:** 后端 Express 拆分为 routes/services/utils 三层；前端 Vue 3 组件拆分为 14 个子组件 + 3 个 composables；全量 TypeScript + ESLint + Prettier

**Tech Stack:** Vue 3, Pinia, Chart.js, Express, TypeScript, Vite, xlsx, ESLint, Prettier

**Source:** `/Users/zhangshuai184/Desktop/finace/invest-assist/`
**Target:** `/Users/zhangshuai184/Desktop/finace/invest-refactor/`

---

## Task 1: 项目脚手架 — 根目录配置

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.eslintrc.cjs`
- Create: `.prettierrc`
- Create: `.env.example`
- Create: `.gitignore`
- Create: `data/securities.json`
- Create: `data/trades/.gitkeep`

- [ ] **Step 1: 创建根 package.json**

```json
{
  "name": "invest-refactor",
  "version": "2.0.0",
  "private": true,
  "scripts": {
    "dev": "npm run dev:server & npm run dev:frontend",
    "dev:server": "tsx watch server/index.ts",
    "dev:frontend": "cd frontend && npm run dev",
    "build": "cd frontend && npm run build && cd .. && tsc",
    "start": "node dist/server/index.js",
    "lint": "eslint 'server/**/*.ts' 'frontend/src/**/*.{ts,vue}' --ext .ts,.vue",
    "lint:fix": "eslint 'server/**/*.ts' 'frontend/src/**/*.{ts,vue}' --ext .ts,.vue --fix",
    "format": "prettier --write 'server/**/*.ts' 'frontend/src/**/*.{ts,vue,css}'"
  },
  "dependencies": {
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "rss-parser": "^3.13.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.11.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0",
    "eslint": "^8.56.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-vue": "^9.20.0",
    "prettier": "^3.2.0",
    "tsx": "^4.7.0",
    "typescript": "^5.3.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": ".",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["server/**/*.ts"],
  "exclude": ["node_modules", "dist", "frontend"]
}
```

- [ ] **Step 3: 创建 .eslintrc.cjs**

```js
module.exports = {
  root: true,
  env: { node: true, es2022: true },
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'prettier'
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/no-explicit-any': 'warn'
  },
  overrides: [
    {
      files: ['frontend/src/**/*.vue'],
      parser: 'vue-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
        ecmaVersion: 2022,
        sourceType: 'module'
      },
      extends: [
        'plugin:vue/vue3-recommended',
        'plugin:@typescript-eslint/recommended',
        'prettier'
      ]
    }
  ],
  ignorePatterns: ['node_modules', 'dist', 'public']
}
```

- [ ] **Step 4: 创建 .prettierrc**

```json
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "none",
  "printWidth": 100,
  "arrowParens": "always"
}
```

- [ ] **Step 5: 创建 .env.example**

```
PORT=3000
MIMO_API_KEY=
```

- [ ] **Step 6: 创建 .gitignore**

```
node_modules/
dist/
public/
.env
*.log
.DS_Store
```

- [ ] **Step 7: 创建 data 目录并复制现有数据**

从 `invest-assist/投资消息大盘/data/securities.json` 复制内容到 `data/securities.json`。
创建空目录 `data/trades/` 并复制 `data/trades/sec_f8d9f004.json`。

- [ ] **Step 8: 安装依赖**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor && npm install
```

- [ ] **Step 9: Commit**

```bash
git init && git add -A && git commit -m "chore: project scaffolding with TypeScript, ESLint, Prettier"
```

---

## Task 2: 后端类型定义

**Files:**
- Create: `server/types/security.ts`
- Create: `server/types/trade.ts`
- Create: `server/types/market.ts`

- [ ] **Step 1: 创建 server/types/security.ts**

```ts
export interface Security {
  id: string
  code: string
  name: string
  type: 'fund' | 'stock' | 'etf'
  costPrice?: number
  totalQuantity?: number
  createdAt?: string
}
```

- [ ] **Step 2: 创建 server/types/trade.ts**

```ts
export interface Trade {
  id: string
  date: string
  type: 'buy' | 'sell'
  applyAmount?: number
  receivedAmount?: number
  confirmAmount?: number
  shares: number
  nav: number
  fee: number
}
```

- [ ] **Step 3: 创建 server/types/market.ts**

```ts
export interface PriceData {
  goldSpotUsd: number
  goldSpotUsdChange: number
  goldSpotCny: number
  goldSpotCnyChange: number
  batteryIndex: number
  batteryIndexChange: number
  lastUpdated: string
  isMock: boolean
}

export interface NewsItem {
  title: string
  link: string
  pubDate: string
  source: string
  snippet: string
  category: 'battery' | 'gold'
}

export interface NewsData {
  battery: NewsItem[]
  gold: NewsItem[]
  fetchedAt: string
}

export interface TaggedNewsItem {
  title: string
  link: string
  impact: string
  reason: string
  isHighlight: boolean
}

export interface TaggedNewsData {
  battery: TaggedNewsItem[]
  gold: TaggedNewsItem[]
}

export interface SummarySentiment {
  battery: string
  gold: string
  batteryScore: number
  goldScore: number
}

export interface SummaryResult {
  isMock: boolean
  sentiment: SummarySentiment
  bulletin: string[]
  analysis: {
    battery: string
    gold: string
  }
}

export interface TokenUsage {
  prompt_tokens: number
  completion_tokens: number
  total_tokens: number
}
```

- [ ] **Step 4: 创建 server/types/index.ts 统一导出**

```ts
export * from './security.js'
export * from './trade.js'
export * from './market.js'
```

- [ ] **Step 5: Commit**

```bash
git add server/types/ && git commit -m "feat: add backend type definitions"
```

---

## Task 3: 后端工具层 — cache.ts 和 json-extract.ts

**Files:**
- Create: `server/utils/cache.ts`
- Create: `server/utils/json-extract.ts`

- [ ] **Step 1: 创建 server/utils/cache.ts**

```ts
export class Cache<T> {
  private data: T | null = null
  private timestamp = 0

  constructor(private ttlMs: number) {}

  get(): T | null {
    if (this.data && Date.now() - this.timestamp < this.ttlMs) {
      return this.data
    }
    return null
  }

  set(value: T): void {
    this.data = value
    this.timestamp = Date.now()
  }
}
```

- [ ] **Step 2: 创建 server/utils/json-extract.ts**

```ts
export function extractJSON(text: string): Record<string, unknown> {
  text = text.trim()
  if (text.startsWith('```json')) text = text.substring(7)
  else if (text.startsWith('```')) text = text.substring(3)
  if (text.endsWith('```')) text = text.substring(0, text.length - 3)
  text = text.trim()

  try {
    return JSON.parse(text)
  } catch {
    // fallback: extract first {...} block
  }

  const match = text.match(/\{[\s\S]*\}/)
  if (match) {
    try {
      return JSON.parse(match[0])
    } catch {
      // fall through
    }
  }
  throw new Error('无法从模型输出中提取 JSON')
}
```

- [ ] **Step 3: 创建 server/utils/index.ts**

```ts
export { Cache } from './cache.js'
export { extractJSON } from './json-extract.js'
```

- [ ] **Step 4: Commit**

```bash
git add server/utils/ && git commit -m "feat: add backend utils (cache, json-extract)"
```

---

## Task 4: 后端服务层 — storage.ts

**Files:**
- Create: `server/services/storage.ts`

从 `投资消息大盘/server.js` 提取 `readJSON`, `writeJSON`, `genId`, `getTradesFile` 以及数据目录常量。

- [ ] **Step 1: 创建 server/services/storage.ts**

```ts
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import type { Security, Trade } from '../types/index.js'

const DATA_DIR = path.join(process.cwd(), 'data')
const TRADES_DIR = path.join(DATA_DIR, 'trades')
const SECURITIES_FILE = path.join(DATA_DIR, 'securities.json')

// Ensure data directories exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
if (!fs.existsSync(TRADES_DIR)) fs.mkdirSync(TRADES_DIR, { recursive: true })

function readJSON<T>(filePath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T
  } catch {
    return fallback
  }
}

function writeJSON(filePath: string, data: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

function genId(prefix = 'sec_'): string {
  return prefix + crypto.randomBytes(4).toString('hex')
}

function getTradesFile(secId: string): string {
  return path.join(TRADES_DIR, `${secId}.json`)
}

// Securities
export function getSecurities(): Security[] {
  return readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] }).securities
}

export function createSecurity(data: Pick<Security, 'code' | 'name' | 'type'>): Security {
  const all = readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] })
  const sec: Security = {
    id: genId(),
    code: data.code,
    name: data.name,
    type: data.type || 'etf',
    costPrice: 0,
    totalQuantity: 0,
    createdAt: new Date().toISOString()
  }
  all.securities.push(sec)
  writeJSON(SECURITIES_FILE, all)
  writeJSON(getTradesFile(sec.id), { trades: [] })
  return sec
}

export function updateSecurity(id: string, data: Partial<Security>): Security | null {
  const all = readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] })
  const idx = all.securities.findIndex((s) => s.id === id)
  if (idx === -1) return null
  Object.assign(all.securities[idx], data, { id })
  writeJSON(SECURITIES_FILE, all)
  return all.securities[idx]
}

export function deleteSecurity(id: string): boolean {
  const all = readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] })
  const before = all.securities.length
  all.securities = all.securities.filter((s) => s.id !== id)
  if (all.securities.length === before) return false
  writeJSON(SECURITIES_FILE, all)
  const tradesFile = getTradesFile(id)
  if (fs.existsSync(tradesFile)) fs.unlinkSync(tradesFile)
  return true
}

// Trades
export function getTrades(secId: string): Trade[] {
  return readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] }).trades
}

export function createTrade(secId: string, trade: Omit<Trade, 'id'>): Trade {
  const data = readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
  const newTrade: Trade = {
    ...trade,
    id: 'trade_' + crypto.randomBytes(4).toString('hex')
  }
  data.trades.push(newTrade)
  data.trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  writeJSON(getTradesFile(secId), data)
  return newTrade
}

export function updateTrade(secId: string, tid: string, data: Partial<Trade>): Trade | null {
  const fileData = readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
  const idx = fileData.trades.findIndex((t) => t.id === tid)
  if (idx === -1) return null
  Object.assign(fileData.trades[idx], data, { id: tid })
  writeJSON(getTradesFile(secId), fileData)
  return fileData.trades[idx]
}

export function deleteTrade(secId: string, tid: string): boolean {
  const data = readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
  const before = data.trades.length
  data.trades = data.trades.filter((t) => t.id !== tid)
  if (data.trades.length === before) return false
  writeJSON(getTradesFile(secId), data)
  return true
}

export function importTrades(secId: string, trades: Trade[], mode: 'overwrite' | 'append'): number {
  const data =
    mode === 'append'
      ? readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
      : { trades: [] }

  for (const t of trades) {
    if (!t.id) t.id = 'trade_' + crypto.randomBytes(4).toString('hex')
    data.trades.push(t)
  }
  data.trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  writeJSON(getTradesFile(secId), data)
  return data.trades.length
}

export function exportTrades(secId: string): { trades: Trade[] } {
  return readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
}
```

- [ ] **Step 2: 验证 TypeScript 编译**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor && npx tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add server/services/storage.ts && git commit -m "feat: add storage service (securities + trades CRUD)"
```

---

## Task 5: 后端服务层 — price-fetcher.ts

**Files:**
- Create: `server/services/price-fetcher.ts`

从 `server.js` 提取 `fetchGoldPrices`, `fetchBatteryIndex`, `fetchRealPrices`, `getMockPrices` 以及相关工具函数。

- [ ] **Step 1: 创建 server/services/price-fetcher.ts**

```ts
import { execFileSync } from 'node:child_process'
import { Cache } from '../utils/cache.js'
import type { PriceData } from '../types/index.js'

const priceCache = new Cache<PriceData>(60_000) // 60s TTL

function toNumber(value: unknown): number | null {
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

function round(value: unknown, digits = 2): number | null {
  const num = toNumber(value)
  return num === null ? null : Number(num.toFixed(digits))
}

function fetchTextViaCurl(url: string, headers: string[] = []): string {
  try {
    const args = ['-s', '-L', '--connect-timeout', '5', '--max-time', '8']
    headers.forEach((h) => args.push('-H', h))
    args.push(url)
    return execFileSync('curl', args, { encoding: 'utf-8', timeout: 10000 })
  } catch {
    return ''
  }
}

function fetchJsonViaCurl(url: string, headers: string[] = []): Record<string, unknown> | null {
  const result = fetchTextViaCurl(url, headers).trim()
  if (!result) return null
  const jsonText = result.startsWith('{')
    ? result
    : result.replace(/^[^(]*\(/, '').replace(/\);?$/, '')
  try {
    return JSON.parse(jsonText)
  } catch {
    return null
  }
}

function parseSinaQuotes(rawText: string): Record<string, string[]> {
  const quotes: Record<string, string[]> = {}
  const regex = /var hq_str_([^=]+)="([^"]*)";/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(rawText)) !== null) {
    quotes[match[1]] = match[2].split(',')
  }
  return quotes
}

function calcPercentChange(current: number | null, previous: number | null): number | null {
  if (!current || !previous) return null
  return round(((current - previous) / previous) * 100)
}

function fetchGoldPrices(): Omit<PriceData, 'batteryIndex' | 'batteryIndexChange' | 'lastUpdated' | 'isMock'> | null {
  const sinaText = fetchTextViaCurl('https://hq.sinajs.cn/list=hf_XAU,fx_susdcny', [
    'Referer: https://finance.sina.com.cn'
  ])
  const quotes = parseSinaQuotes(sinaText)
  const xau = quotes.hf_XAU || []
  const usdCny = quotes.fx_susdcny || []

  const goldSpotUsd = round(xau[0])
  const goldPrevUsd = toNumber(xau[7])
  const usdCnyRate = toNumber(usdCny[1])
  const usdCnyChangeAbs = toNumber(usdCny[11])
  const usdCnyChangePct = toNumber(usdCny[10])
  let usdCnyPrev: number | null = null

  if (usdCnyRate !== null && usdCnyChangeAbs !== null) {
    usdCnyPrev = usdCnyRate - usdCnyChangeAbs
  } else if (usdCnyRate !== null && usdCnyChangePct !== null) {
    usdCnyPrev = usdCnyRate / (1 + usdCnyChangePct / 100)
  }

  if (goldSpotUsd === null || goldPrevUsd === null || usdCnyRate === null) {
    return null
  }

  const troyOunceGrams = 31.1034768
  const goldSpotCny = round((goldSpotUsd * usdCnyRate) / troyOunceGrams)
  const previousGoldCny = usdCnyPrev
    ? (goldPrevUsd * usdCnyPrev) / troyOunceGrams
    : null

  return {
    goldSpotUsd,
    goldSpotUsdChange: calcPercentChange(goldSpotUsd, goldPrevUsd) ?? 0,
    goldSpotCny: goldSpotCny!,
    goldSpotCnyChange: calcPercentChange(goldSpotCny, previousGoldCny) ?? 0
  }
}

function fetchBatteryIndex(): { batteryIndex: number; batteryIndexChange: number } | null {
  const data = (
    fetchJsonViaCurl(
      'https://push2delay.eastmoney.com/api/qt/stock/get?secid=0.980027&fields=f43,f169,f170,f58'
    ) as { data?: Record<string, unknown> } | null
  )?.data

  if (!data) return null

  const batteryIndex = round(toNumber(data.f43) / 100)
  const batteryIndexChange = round(toNumber(data.f170) / 100)

  if (batteryIndex === null || batteryIndexChange === null) return null
  return { batteryIndex, batteryIndexChange }
}

function getMockPrices(): PriceData {
  const jitter = () => (Math.random() - 0.5) * 0.5
  return {
    goldSpotUsd: parseFloat((2420.5 * (1 + jitter() / 100)).toFixed(2)),
    goldSpotUsdChange: parseFloat((0.45 + jitter()).toFixed(2)),
    goldSpotCny: parseFloat((560.0 * (1 + jitter() / 100)).toFixed(2)),
    goldSpotCnyChange: parseFloat((0.38 + jitter()).toFixed(2)),
    batteryIndex: parseFloat((3500 * (1 + jitter() / 100)).toFixed(2)),
    batteryIndexChange: parseFloat((-0.5 + jitter()).toFixed(2)),
    lastUpdated: new Date().toISOString(),
    isMock: true
  }
}

export async function fetchPrices(): Promise<PriceData> {
  const cached = priceCache.get()
  if (cached) return cached

  try {
    const [gold, battery] = await Promise.all([
      Promise.resolve(fetchGoldPrices()),
      Promise.resolve(fetchBatteryIndex())
    ])

    if (!gold || !battery) {
      throw new Error('Market data source returned incomplete data')
    }

    const result: PriceData = {
      ...gold,
      ...battery,
      lastUpdated: new Date().toISOString(),
      isMock: false
    }

    priceCache.set(result)
    return result
  } catch (error) {
    console.error('Error fetching real-time prices, falling back to mock:', error)
    return getMockPrices()
  }
}
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add server/services/price-fetcher.ts && git commit -m "feat: add price fetcher service"
```

---

## Task 6: 后端服务层 — news-fetcher.ts

**Files:**
- Create: `server/services/news-fetcher.ts`

从 `server.js` 提取 `fetchNews`, `fetchGoogleNewsItems`, `getMockNews`。

- [ ] **Step 1: 创建 server/services/news-fetcher.ts**

```ts
import Parser from 'rss-parser'
import { Cache } from '../utils/cache.js'
import type { NewsData, NewsItem } from '../types/index.js'

const newsCache = new Cache<NewsData>(600_000) // 10min TTL
const parser = new Parser()
const NEWS_LOOKBACK_DAYS = 3

async function fetchGoogleNewsItems(queries: string[], category: 'battery' | 'gold'): Promise<NewsItem[]> {
  const urls = queries.map((query) => {
    const q = encodeURIComponent(`${query} when:${NEWS_LOOKBACK_DAYS}d`)
    return `https://news.google.com/rss/search?q=${q}&hl=zh-CN&gl=CN&ceid=CN:zh-Hans`
  })

  const feeds = await Promise.all(
    urls.map((url) =>
      parser.parseURL(url).catch((e: Error) => {
        console.error(`${category} RSS Fetch failed:`, e)
        return { items: [] as Record<string, unknown>[] }
      })
    )
  )

  const seen = new Set<string>()
  return feeds
    .flatMap((feed) => feed.items || [])
    .map((item) => ({
      title: (item.title as string) || '',
      link: (item.link as string) || '',
      pubDate: (item.pubDate as string) || (item.isoDate as string) || new Date().toISOString(),
      source: item.source
        ? typeof item.source === 'string'
          ? item.source
          : (item.source as { name?: string }).name || '财经新闻'
        : '财经新闻',
      snippet: (item.contentSnippet as string) || (item.content as string) || '',
      category
    }))
    .filter((item) => {
      const key = `${item.title}|${item.link}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
    .slice(0, 10)
}

function getMockNews(): NewsData {
  return {
    battery: [
      {
        title: '宁德时代发布全新天恒储能系统：5年零衰减，能量密度再创新高',
        link: 'https://example.com/battery1',
        pubDate: new Date().toISOString(),
        source: '高工锂电',
        snippet: '该系统具备全生命周期标称容量和标称能量零衰减，为新能源电池产业链带来革命性突破。',
        category: 'battery'
      },
      {
        title: '动力电池装车量同比增长35%，新能源电池板块持续走强',
        link: 'https://example.com/battery2',
        pubDate: new Date().toISOString(),
        source: '中国汽车动力电池产业创新联盟',
        snippet: '磷酸铁锂电池装车量占比持续提升，头部企业产能利用率维持高位。',
        category: 'battery'
      },
      {
        title: '固态电池产业化进程加速，多家企业公布量产时间表',
        link: 'https://example.com/battery3',
        pubDate: new Date().toISOString(),
        source: '高工储能',
        snippet: '半固态电池已进入装车验证阶段，全固态电池预计2027年实现小批量生产。',
        category: 'battery'
      }
    ],
    gold: [
      {
        title: '美联储降息预期升温，现货黄金价格突破历史新高',
        link: 'https://example.com/gold1',
        pubDate: new Date().toISOString(),
        source: '华尔街见闻',
        snippet: '最新非农就业数据走弱，美联储年内降息概率攀升，避险资产黄金受到资金强烈追捧。',
        category: 'gold'
      },
      {
        title: '全球央行连续增持黄金，去美元化浪潮持续',
        link: 'https://example.com/gold2',
        pubDate: new Date().toISOString(),
        source: '中国人民银行',
        snippet: '在全球去美元化背景下，各国央行纷纷将黄金作为多元化资产配置的首选。',
        category: 'gold'
      },
      {
        title: '地缘局势持续紧张，黄金板块今日领涨大盘',
        link: 'https://example.com/gold3',
        pubDate: new Date().toISOString(),
        source: '东方财富网',
        snippet: '中东及东欧局势不确定性增加，黄金因其绝对避险属性受到大资金配置。',
        category: 'gold'
      }
    ],
    fetchedAt: new Date().toISOString()
  }
}

export async function fetchNews(): Promise<NewsData> {
  const cached = newsCache.get()
  if (cached) return cached

  try {
    const batteryQueries = [
      '980027 新能源电池',
      '新能源电池 板块 下跌 OR 回调 OR 杀跌 OR 利空',
      '锂电池 OR 动力电池 下跌 OR 回调 OR 利空',
      '新能源电池 OR 动力电池 OR 储能电池'
    ]

    const goldQueries = [
      '现货黄金 今日 涨跌 OR 回调 OR 下跌 OR 上涨',
      '黄金价格 美元 汇率 美联储',
      '黄金板块 OR 现货黄金 OR 黄金价格'
    ]

    const [batteryNews, goldNews] = await Promise.all([
      fetchGoogleNewsItems(batteryQueries, 'battery'),
      fetchGoogleNewsItems(goldQueries, 'gold')
    ])

    const data: NewsData = {
      battery: batteryNews,
      gold: goldNews,
      fetchedAt: new Date().toISOString()
    }

    newsCache.set(data)
    return data
  } catch (error) {
    console.error('Error fetching news:', error)
    return getMockNews()
  }
}
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add server/services/news-fetcher.ts && git commit -m "feat: add news fetcher service"
```

---

## Task 7: 后端服务层 — ai-analyzer.ts

**Files:**
- Create: `server/services/ai-analyzer.ts`

从 `server.js` 提取 MiMo API 调用逻辑和 `applyMarketGuardrails`。

- [ ] **Step 1: 创建 server/services/ai-analyzer.ts**

```ts
import { extractJSON } from '../utils/json-extract.js'
import type { PriceData, NewsData, TaggedNewsData, SummaryResult, TokenUsage } from '../types/index.js'

function toNumber(value: unknown): number | null {
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

function getBaseUrl(apiKey: string): string {
  if (apiKey.startsWith('tp-')) {
    return 'https://token-plan-cn.xiaomimimo.com/v1'
  }
  return 'https://api.xiaomimimo.com/v1'
}

export async function tagNews(
  apiKey: string,
  news: NewsData
): Promise<{ tagged: TaggedNewsData; tokens: TokenUsage }> {
  const baseUrl = getBaseUrl(apiKey)

  const tagSystem = '你是专业的财经新闻编辑。严格按要求返回纯 JSON，不要添加任何解释或 markdown 标记。'
  const tagPrompt = `请分析以下新闻，判断其对相关板块的影响。

【新能源电池板块】
${news.battery.map((n, i) => `${i + 1}. [${n.source}] ${n.title}\n   链接: ${n.link}\n   摘要: ${n.snippet}`).join('\n\n')}

【黄金板块】
${news.gold.map((n, i) => `${i + 1}. [${n.source}] ${n.title}\n   链接: ${n.link}\n   摘要: ${n.snippet}`).join('\n\n')}

【要求】
- 对每条新闻标注影响（利好/利空/中性）和简短原因（不超过20字）
- 标记重磅新闻（isHighlight: true），每个板块至少选5条
- 返回纯 JSON：
{
  "battery": [
    {"title": "标题", "link": "链接", "impact": "利好", "reason": "原因", "isHighlight": true}
  ],
  "gold": [
    {"title": "标题", "link": "链接", "impact": "利空", "reason": "原因", "isHighlight": false}
  ]
}`

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'mimo-v2.5',
      messages: [
        { role: 'system', content: tagSystem },
        { role: 'user', content: tagPrompt }
      ],
      response_format: { type: 'json_object' }
    })
  })

  if (!response.ok) {
    const errBody = await response.text()
    throw new Error(`新闻分析失败: ${response.status} ${errBody}`)
  }

  const data = (await response.json()) as {
    usage: TokenUsage
    choices: { message: { content: string } }[]
  }
  const tokens = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
  const tagged = extractJSON(data.choices[0].message.content) as unknown as TaggedNewsData

  return { tagged, tokens }
}

export async function generateSummary(
  apiKey: string,
  prices: PriceData,
  highlights: { title: string; link: string; impact: string; reason: string }[]
): Promise<{ summary: SummaryResult; tokens: TokenUsage }> {
  const baseUrl = getBaseUrl(apiKey)

  const batteryChange = prices.batteryIndexChange
  const goldUsdChange = prices.goldSpotUsdChange
  const goldCnyChange = prices.goldSpotCnyChange

  const summarySystem = '你是顶级量化投资分析师。严格按要求返回纯 JSON，不要添加任何解释或 markdown 标记。'
  const summaryPrompt = `根据以下实时行情和重磅新闻，输出深度投资简报。

【实时行情】
980027 新能源电池：${prices.batteryIndex}，今日涨幅 ${batteryChange}%
现货黄金 USD/oz：${prices.goldSpotUsd}，今日涨幅 ${goldUsdChange}%
黄金 CNY/克：${prices.goldSpotCny}，今日涨幅 ${goldCnyChange}%

【重磅新闻】
${highlights.map((n, i) => `${i + 1}. ${n.title}\n   链接: ${n.link}\n   影响: ${n.impact} - ${n.reason}`).join('\n\n')}

【情绪评分硬性规则 — 必须严格遵守】
行情数据是情绪评分的一票否决因素，优先级高于新闻：
${batteryChange <= -3 ? `- 980027 今日跌幅 ${batteryChange}% <= -3%，battery 必须为 Bearish，batteryScore 不得高于 35` : batteryChange <= -2 ? `- 980027 今日跌幅 ${batteryChange}% <= -2%，battery 不得为 Bullish，batteryScore 不得高于 45` : '- 980027 行情无强制约束'}
${goldUsdChange <= -1 && goldCnyChange <= -1 ? `- 黄金 USD(${goldUsdChange}%) 和 CNY(${goldCnyChange}%) 同步下跌 >= 1%，gold 不得为 Bullish，goldScore 不得高于 45` : '- 黄金行情无强制约束'}
如果新闻偏利好但行情下跌，情绪应偏保守，不得评为强利好。

【返回 JSON 格式】
{
  "sentiment": {
    "battery": "Bullish/Bearish/Neutral",
    "gold": "Bullish/Bearish/Neutral",
    "batteryScore": 0-100,
    "goldScore": 0-100
  },
  "bulletin": ["核心事件1及投资含义", "核心事件2", "核心事件3"],
  "analysis": {
    "battery": "新能源电池板块深度点评（150字左右）",
    "gold": "黄金板块深度点评（150字左右）"
  }
}`

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'mimo-v2.5',
      messages: [
        { role: 'system', content: summarySystem },
        { role: 'user', content: summaryPrompt }
      ],
      response_format: { type: 'json_object' }
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`MiMo API error ${response.status}: ${errText}`)
  }

  const data = (await response.json()) as {
    usage: TokenUsage
    choices: { message: { content: string } }[]
  }
  const tokens = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
  const summaryJSON = applyMarketGuardrails(
    extractJSON(data.choices[0].message.content) as unknown as SummaryResult,
    prices
  )
  summaryJSON.isMock = false

  return { summary: summaryJSON, tokens }
}

function applyMarketGuardrails(summary: SummaryResult, prices: PriceData): SummaryResult {
  if (!summary || !summary.sentiment) return summary

  const batteryChange = toNumber(prices?.batteryIndexChange)
  if (batteryChange !== null && batteryChange <= -3) {
    summary.sentiment.battery = 'Bearish'
    summary.sentiment.batteryScore = Math.min(
      toNumber(summary.sentiment.batteryScore) ?? 30,
      35
    )
    prependBulletin(
      summary,
      `980027 新能源电池今日下跌 ${batteryChange}%，短线资金明显承压，情绪评级下调为 Bearish；若新闻偏利好，需要等待价格企稳确认。`
    )
  } else if (batteryChange !== null && batteryChange <= -2) {
    if (summary.sentiment.battery === 'Bullish') summary.sentiment.battery = 'Neutral'
    summary.sentiment.batteryScore = Math.min(
      toNumber(summary.sentiment.batteryScore) ?? 45,
      45
    )
    prependBulletin(
      summary,
      `980027 新能源电池今日下跌 ${batteryChange}%，短线行情与部分产业利好背离，情绪不宜评为强利好。`
    )
  }

  const goldUsdChange = toNumber(prices?.goldSpotUsdChange)
  const goldCnyChange = toNumber(prices?.goldSpotCnyChange)
  if (
    goldUsdChange !== null &&
    goldCnyChange !== null &&
    goldUsdChange <= -1 &&
    goldCnyChange <= -1
  ) {
    if (summary.sentiment.gold === 'Bullish') summary.sentiment.gold = 'Neutral'
    summary.sentiment.goldScore = Math.min(toNumber(summary.sentiment.goldScore) ?? 45, 45)
    prependBulletin(
      summary,
      `现货黄金 USD/oz 与 CNY/克今日同步走弱，短线情绪需从宏观利好转为谨慎观察。`
    )
  }

  return summary
}

function prependBulletin(summary: SummaryResult, item: string): void {
  if (!Array.isArray(summary.bulletin)) {
    summary.bulletin = [item]
    return
  }
  if (!summary.bulletin.includes(item)) {
    summary.bulletin = [item, ...summary.bulletin].slice(0, 3)
  }
}
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add server/services/ai-analyzer.ts && git commit -m "feat: add AI analyzer service (tag + summary + guardrails)"
```

---

## Task 8: 后端路由层 + 中间件 + 入口

**Files:**
- Create: `server/routes/securities.ts`
- Create: `server/routes/trades.ts`
- Create: `server/routes/market.ts`
- Create: `server/routes/summary.ts`
- Create: `server/middleware/spa-fallback.ts`
- Create: `server/index.ts`

- [ ] **Step 1: 创建 server/routes/securities.ts**

```ts
import { Router } from 'express'
import * as storage from '../services/storage.js'

const router = Router()

router.get('/', (_req, res) => {
  res.json(storage.getSecurities())
})

router.post('/', (req, res) => {
  const { code, name, type } = req.body
  if (!code || !name) return res.status(400).json({ error: 'code and name required' })
  const sec = storage.createSecurity({ code, name, type: type || 'etf' })
  res.status(201).json(sec)
})

router.put('/:id', (req, res) => {
  const sec = storage.updateSecurity(req.params.id, req.body)
  if (!sec) return res.status(404).json({ error: 'not found' })
  res.json(sec)
})

router.delete('/:id', (req, res) => {
  const ok = storage.deleteSecurity(req.params.id)
  if (!ok) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
```

- [ ] **Step 2: 创建 server/routes/trades.ts**

```ts
import { Router } from 'express'
import * as storage from '../services/storage.js'

const router = Router({ mergeParams: true })

// CRUD
router.get('/', (req, res) => {
  res.json(storage.getTrades(req.params.id))
})

router.post('/', (req, res) => {
  const trade = req.body
  if (!trade.date || !trade.type) return res.status(400).json({ error: 'date and type required' })
  const created = storage.createTrade(req.params.id, trade)
  res.status(201).json(created)
})

router.put('/:tid', (req, res) => {
  const updated = storage.updateTrade(req.params.id, req.params.tid, req.body)
  if (!updated) return res.status(404).json({ error: 'trade not found' })
  res.json(updated)
})

router.delete('/:tid', (req, res) => {
  const ok = storage.deleteTrade(req.params.id, req.params.tid)
  if (!ok) return res.status(404).json({ error: 'trade not found' })
  res.json({ ok: true })
})

export default router

// Import/Export — separate router mounted at /api/securities/:id
export const batchRouter = Router({ mergeParams: true })

batchRouter.post('/import', (req, res) => {
  const { trades, mode } = req.body
  if (!Array.isArray(trades)) return res.status(400).json({ error: 'trades array required' })
  const count = storage.importTrades(req.params.id, trades, mode === 'append' ? 'append' : 'overwrite')
  res.json({ count })
})

batchRouter.get('/export', (req, res) => {
  res.json(storage.exportTrades(req.params.id))
})
```

- [ ] **Step 3: 创建 server/routes/market.ts**

```ts
import { Router } from 'express'
import { fetchPrices } from '../services/price-fetcher.js'
import { fetchNews } from '../services/news-fetcher.js'

const router = Router()

router.get('/prices', async (_req, res) => {
  const prices = await fetchPrices()
  res.json(prices)
})

router.get('/news', async (_req, res) => {
  const news = await fetchNews()
  res.json(news)
})

export default router
```

- [ ] **Step 4: 创建 server/routes/summary.ts**

```ts
import { Router } from 'express'
import { fetchPrices } from '../services/price-fetcher.js'
import { fetchNews } from '../services/news-fetcher.js'
import { tagNews, generateSummary } from '../services/ai-analyzer.js'

const router = Router()

router.post('/', async (req, res) => {
  const apiKey = (req.headers['x-mimo-key'] as string) || process.env.MIMO_API_KEY || ''
  console.log('[summary] Request received, apiKey:', apiKey ? 'present' : 'none')

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const sendEvent = (event: string, data: unknown) => {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
    console.log(`[summary] Sending event: ${event}, size: ${payload.length}`)
    res.write(payload)
    if (typeof (res as { flush?: () => void }).flush === 'function')
      (res as { flush: () => void }).flush()
  }

  try {
    // Step 1: Fetch RSS news
    sendEvent('step', { id: 'rss', label: '正在获取 RSS 新闻...' })
    const [news, prices] = await Promise.all([fetchNews(), fetchPrices()])
    sendEvent('news', news)

    if (!apiKey) {
      sendEvent('tagged', { battery: [], gold: [] })
      sendEvent('summary', {
        isMock: false,
        sentiment: { battery: null, gold: null, batteryScore: null, goldScore: null },
        bulletin: [],
        analysis: { battery: null, gold: null },
        newsHighlights: []
      })
      sendEvent('done', {})
      return res.end()
    }

    // Step 2: AI tags
    sendEvent('step', { id: 'tag', label: 'AI 正在分析新闻情感...' })
    const { tagged: taggedNews, tokens: tagTokens } = await tagNews(apiKey, news)
    sendEvent('tagged', taggedNews)

    // Step 3: Deep summary
    sendEvent('step', { id: 'summary', label: 'MiMo AI 正在生成投资简报...' })
    const highlights = [
      ...((taggedNews as { battery?: { isHighlight: boolean }[] }).battery || []).filter(
        (n) => n.isHighlight
      ),
      ...((taggedNews as { gold?: { isHighlight: boolean }[] }).gold || []).filter(
        (n) => n.isHighlight
      )
    ]

    const { summary: summaryJSON, tokens: summaryTokens } = await generateSummary(
      apiKey,
      prices,
      highlights as { title: string; link: string; impact: string; reason: string }[]
    )
    sendEvent('summary', summaryJSON)
    sendEvent('tokenUsage', {
      prompt: tagTokens.prompt_tokens + summaryTokens.prompt_tokens,
      completion: tagTokens.completion_tokens + summaryTokens.completion_tokens,
      total: tagTokens.total_tokens + summaryTokens.total_tokens
    })
    sendEvent('done', {})
    res.end()
  } catch (error) {
    console.error('Summary pipeline failed:', error)
    sendEvent('error', { message: (error as Error).message })
    res.end()
  }
})

export default router
```

- [ ] **Step 5: 创建 server/middleware/spa-fallback.ts**

```ts
import path from 'node:path'
import type { Request, Response } from 'express'

export function spaFallback(_req: Request, res: Response): void {
  res.sendFile(path.join(process.cwd(), 'public', 'index.html'))
}
```

- [ ] **Step 6: 创建 server/index.ts**

```ts
import express from 'express'
import path from 'node:path'
import dotenv from 'dotenv'
import securitiesRouter from './routes/securities.js'
import tradesRouter, { batchRouter } from './routes/trades.js'
import marketRouter from './routes/market.js'
import summaryRouter from './routes/summary.js'
import { spaFallback } from './middleware/spa-fallback.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(express.static(path.join(process.cwd(), 'public')))

// API routes
app.use('/api/securities', securitiesRouter)
app.use('/api/securities/:id/trades', tradesRouter)
app.use('/api/securities/:id', batchRouter)
app.use('/api', marketRouter)
app.use('/api/summary', summaryRouter)

// SPA fallback
app.get('*', spaFallback)

app.listen(port, () => {
  console.log(`===================================================`)
  console.log(`   Investment Refactor Server is running!`)
  console.log(`   URL: http://localhost:${port}`)
  console.log(`===================================================`)
})
```

- [ ] **Step 7: 验证后端编译并启动测试**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor && npx tsc --noEmit
```

- [ ] **Step 8: Commit**

```bash
git add server/routes/ server/middleware/ server/index.ts && git commit -m "feat: add routes, middleware, and server entry point"
```

---

## Task 9: 前端脚手架 — Vite + TypeScript

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tsconfig.node.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/index.html`
- Create: `frontend/env.d.ts`

- [ ] **Step 1: 创建 frontend/package.json**

```json
{
  "name": "invest-refactor-frontend",
  "private": true,
  "version": "2.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "chart.js": "^4.4.0",
    "pinia": "^2.1.0",
    "vue": "^3.4.0",
    "vue-router": "^4.3.0",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "@vitejs/plugin-vue": "^5.0.0",
    "typescript": "^5.3.0",
    "vite": "^5.4.0",
    "vue-tsc": "^2.0.0"
  }
}
```

- [ ] **Step 2: 创建 frontend/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "preserve",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "noEmit": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "baseUrl": "."
  },
  "include": ["src/**/*.ts", "src/**/*.vue", "env.d.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: 创建 frontend/tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: 创建 frontend/vite.config.ts**

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    outDir: '../public',
    emptyOutDir: true
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

- [ ] **Step 5: 创建 frontend/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>投资助手</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 6: 创建 frontend/env.d.ts**

```ts
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}
```

- [ ] **Step 7: 安装前端依赖**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor/frontend && npm install
```

- [ ] **Step 8: Commit**

```bash
git add frontend/ && git commit -m "feat: add frontend scaffolding (Vite + Vue + TypeScript)"
```

---

## Task 10: 前端类型定义

**Files:**
- Create: `frontend/src/types/security.ts`
- Create: `frontend/src/types/trade.ts`
- Create: `frontend/src/types/market.ts`
- Create: `frontend/src/types/calc.ts`
- Create: `frontend/src/types/index.ts`

- [ ] **Step 1: 创建所有类型文件**

`frontend/src/types/security.ts`:
```ts
export interface Security {
  id: string
  code: string
  name: string
  type: 'fund' | 'stock' | 'etf'  // 源代码使用 'etf'，保持一致
}
```

`frontend/src/types/trade.ts`:
```ts
export interface Trade {
  id: string
  date: string
  type: 'buy' | 'sell'
  applyAmount?: number
  receivedAmount?: number
  confirmAmount?: number
  shares: number
  nav: number
  fee: number
}
```

`frontend/src/types/market.ts`:
```ts
export interface PriceItem {
  label: string
  value: string
  change: string
  isUp: boolean
}

export interface PriceData {
  goldSpotUsd: number
  goldSpotUsdChange: number
  goldSpotCny: number
  goldSpotCnyChange: number
  batteryIndex: number
  batteryIndexChange: number
  lastUpdated: string
  isMock: boolean
}

export interface NewsItem {
  title: string
  link: string
  pubDate: string
  source: string
  snippet: string
  category: 'battery' | 'gold'
}

export interface NewsData {
  battery: NewsItem[]
  gold: NewsItem[]
  fetchedAt: string
}

export interface TaggedNewsItem {
  title: string
  link: string
  impact: string
  reason: string
  isHighlight: boolean
}

export interface TaggedNewsData {
  battery: TaggedNewsItem[]
  gold: TaggedNewsItem[]
}

export interface SummarySentiment {
  battery: string
  gold: string
  batteryScore: number
  goldScore: number
}

export interface SummaryResult {
  isMock: boolean
  sentiment: SummarySentiment
  bulletin: string[]
  analysis: {
    battery: string
    gold: string
  }
}

export interface TokenUsage {
  prompt: number
  completion: number
  total: number
}
```

`frontend/src/types/calc.ts`:
```ts
export interface CalcResult {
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

export interface Holding {
  date: string
  originalShares: number
  soldShares: number
  shares: number
  nav: number
  unitCost: number
  cost: number
  floatingPnl?: number
}

export interface TTrade {
  id?: string
  date: string
  buyNav: number | null
  sellNav: number
  shares: number
  matchedShares: number
  unmatchedShares: number
  pnl: number
  returnRate: number | null
  matchedBuys: { date: string; shares: number; nav: number; unitCost: number; pnl: number }[]
}

export interface ChartPoint {
  x: string
  y: number
}
```

`frontend/src/types/index.ts`:
```ts
export * from './security.js'
export * from './trade.js'
export * from './market.js'
export * from './calc.js'
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/types/ && git commit -m "feat: add frontend type definitions"
```

---

## Task 11: 前端 API 客户端

**Files:**
- Create: `frontend/src/api/client.ts`
- Create: `frontend/src/api/securities.ts`
- Create: `frontend/src/api/trades.ts`
- Create: `frontend/src/api/market.ts`
- Create: `frontend/src/api/summary.ts`
- Create: `frontend/src/api/index.ts`

- [ ] **Step 1: 创建 client.ts**

```ts
const BASE = '/api'

export async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  return res.json() as Promise<T>
}
```

- [ ] **Step 2: 创建 securities.ts**

```ts
import { request } from './client.js'
import type { Security } from '../types/index.js'

export const securitiesApi = {
  getAll: () => request<Security[]>('/securities'),
  create: (data: Pick<Security, 'code' | 'name' | 'type'>) =>
    request<Security>('/securities', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Security>) =>
    request<Security>(`/securities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<{ ok: boolean }>(`/securities/${id}`, { method: 'DELETE' })
}
```

- [ ] **Step 3: 创建 trades.ts**

```ts
import { request } from './client.js'
import type { Trade } from '../types/index.js'

export const tradesApi = {
  getAll: (secId: string) => request<Trade[]>(`/securities/${secId}/trades`),
  create: (secId: string, data: Omit<Trade, 'id'>) =>
    request<Trade>(`/securities/${secId}/trades`, { method: 'POST', body: JSON.stringify(data) }),
  update: (secId: string, tid: string, data: Partial<Trade>) =>
    request<Trade>(`/securities/${secId}/trades/${tid}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  delete: (secId: string, tid: string) =>
    request<{ ok: boolean }>(`/securities/${secId}/trades/${tid}`, { method: 'DELETE' }),
  importTrades: (secId: string, trades: Trade[], mode: string) =>
    request<{ count: number }>(`/securities/${secId}/import`, {
      method: 'POST',
      body: JSON.stringify({ trades, mode })
    }),
  exportTrades: (secId: string) =>
    request<{ trades: Trade[] }>(`/securities/${secId}/export`)
}
```

- [ ] **Step 4: 创建 market.ts**

```ts
import { request } from './client.js'
import type { PriceData, NewsData } from '../types/index.js'

export const marketApi = {
  getPrices: () => request<PriceData>('/prices'),
  getNews: () => request<NewsData>('/news')
}
```

- [ ] **Step 5: 创建 summary.ts**

```ts
export interface SummaryCallbacks {
  onStep?: (data: { id: string; label: string }) => void
  onNews?: (data: unknown) => void
  onTagged?: (data: unknown) => void
  onSummary?: (data: unknown) => void
  onTokenUsage?: (data: unknown) => void
  onDone?: () => void
  onError?: (data: { message: string }) => void
}

export function fetchSummaryStream(apiKey: string, callbacks: SummaryCallbacks): void {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (apiKey) headers['x-mimo-key'] = apiKey

  fetch('/api/summary', { method: 'POST', headers })
    .then((res) => {
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let currentEvent = ''

      const processChunk = ({ done, value }: ReadableStreamReadResult<Uint8Array>) => {
        if (done) return
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop()!
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim()
          } else if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (currentEvent === 'step') callbacks.onStep?.(data)
              else if (currentEvent === 'news') callbacks.onNews?.(data)
              else if (currentEvent === 'tagged') callbacks.onTagged?.(data)
              else if (currentEvent === 'summary') callbacks.onSummary?.(data)
              else if (currentEvent === 'tokenUsage') callbacks.onTokenUsage?.(data)
              else if (currentEvent === 'done') callbacks.onDone?.()
              else if (currentEvent === 'error') callbacks.onError?.(data)
            } catch (e) {
              console.error('SSE parse error:', e, line.slice(6))
            }
            currentEvent = ''
          }
        }
        reader.read().then(processChunk)
      }
      reader.read().then(processChunk)
    })
    .catch((err) => callbacks.onError?.({ message: err.message }))
}
```

- [ ] **Step 6: 创建 index.ts 统一导出**

```ts
export { securitiesApi } from './securities.js'
export { tradesApi } from './trades.js'
export { marketApi } from './market.js'
export { fetchSummaryStream } from './summary.js'
export type { SummaryCallbacks } from './summary.js'
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/api/ && git commit -m "feat: add frontend API client layer"
```

---

## Task 12: 前端 Composables

**Files:**
- Create: `frontend/src/composables/useCalcEngine.ts`
- Create: `frontend/src/composables/useNavRefresh.ts`
- Create: `frontend/src/composables/useExcelIO.ts`
- Create: `frontend/src/composables/index.ts`

- [ ] **Step 1: 创建 useCalcEngine.ts**

从 `invest-assist/frontend/src/composables/useCalcEngine.js` 移植，加上 TypeScript 类型。代码逻辑不变，只加类型注解。完整代码见源文件，关键是：

```ts
import type { Trade, CalcResult, ChartPoint } from '../types/index.js'

export function parseAmount(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (value == null) return 0
  const normalized = String(value).replace(/[,\s¥￥]/g, '')
  const n = parseFloat(normalized)
  return Number.isFinite(n) ? n : 0
}

// ... (getBuyCash, getSellCash, sortTrades 函数与源文件逻辑一致，加上类型注解)

export function calculate(trades: Trade[], currentNav: number): CalcResult {
  // ... (完整 FIFO 计算逻辑与源文件一致)
}
```

将 `invest-assist/frontend/src/composables/useCalcEngine.js` 的全部逻辑迁移过来，加上 TypeScript 类型注解。

- [ ] **Step 2: 创建 useNavRefresh.ts**

从 Tracker.vue 提取 JSONP 净值刷新逻辑：

```ts
import { ref } from 'vue'

export function useNavRefresh() {
  const refreshing = ref(false)
  const currentNav = ref<number | null>(null)

  function fetchFundNav(code: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = `https://fundgz.1234567.com.cn/js/${code}.js?rt=${Date.now()}`

      const timeout = setTimeout(() => {
        cleanup()
        reject(new Error('获取净值超时'))
      }, 10000)

      function cleanup() {
        clearTimeout(timeout)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (window as any).jsonpgz
        script.remove()
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).jsonpgz = function (data: { gsz: string }) {
        cleanup()
        const nav = parseFloat(data.gsz)
        if (Number.isFinite(nav)) {
          resolve(nav)
        } else {
          reject(new Error('净值数据无效'))
        }
      }

      script.onerror = function () {
        cleanup()
        reject(new Error('无法连接到基金数据服务'))
      }

      document.head.appendChild(script)
    })
  }

  async function refreshNav(code: string): Promise<void> {
    if (!code) return
    refreshing.value = true
    try {
      const nav = await fetchFundNav(code)
      currentNav.value = nav
      localStorage.setItem('fund_nav_' + code, nav.toString())
    } catch (e) {
      alert('获取净值失败: ' + (e as Error).message)
    } finally {
      refreshing.value = false
    }
  }

  return { refreshing, currentNav, refreshNav }
}
```

- [ ] **Step 3: 创建 useExcelIO.ts**

用 `xlsx` 库替代手写的 ~500 行 XLSX 解析代码：

```ts
import * as XLSX from 'xlsx'
import type { Trade } from '../types/index.js'
import { parseAmount } from './useCalcEngine.js'

function formatDate(excelDate: unknown): string {
  if (!excelDate) return ''
  if (typeof excelDate === 'number') {
    const d = new Date((excelDate - 25569) * 86400 * 1000)
    return d.toISOString().split('T')[0]
  }
  if (excelDate instanceof Date) {
    return excelDate.toISOString().split('T')[0]
  }
  const text = String(excelDate).trim()
  const matched = text.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/)
  if (matched) {
    return matched[1] + '-' + matched[2].padStart(2, '0') + '-' + matched[3].padStart(2, '0')
  }
  return text
}

export function parseExcelFile(file: File): Promise<Omit<Trade, 'id'>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const trades: Omit<Trade, 'id'>[] = []

        if (workbook.SheetNames.includes('买入')) {
          const sheet = workbook.Sheets['买入']
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)
          for (const row of rows) {
            trades.push({
              date: formatDate(row['买入日期']),
              type: 'buy',
              applyAmount: parseAmount(row['申请金额']),
              confirmAmount: parseAmount(row['确认金额']),
              shares: parseAmount(row['确认份额']),
              nav: parseAmount(row['确认净值']),
              fee: parseAmount(row['手续费'])
            })
          }
        }

        if (workbook.SheetNames.includes('卖出')) {
          const sheet = workbook.Sheets['卖出']
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)
          for (const row of rows) {
            trades.push({
              date: formatDate(row['确认日期']),
              type: 'sell',
              receivedAmount: parseAmount(row['到账金额']),
              shares: parseAmount(row['卖出份额']),
              nav: parseAmount(row['确认净值']),
              fee: parseAmount(row['手续费'])
            })
          }
        }

        resolve(trades)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsArrayBuffer(file)
  })
}

export function exportToExcel(
  trades: Trade[],
  securityName: string
): void {
  const buyTrades = trades.filter((t) => t.type === 'buy')
  const sellTrades = trades.filter((t) => t.type === 'sell')

  const wb = XLSX.utils.book_new()

  const buySheet = XLSX.utils.json_to_sheet(
    buyTrades.map((t) => ({
      '买入日期': t.date,
      '申请金额': t.applyAmount || 0,
      '确认金额': t.confirmAmount || 0,
      '确认份额': t.shares || 0,
      '确认净值': t.nav || 0,
      '手续费': t.fee || 0
    }))
  )
  XLSX.utils.book_append_sheet(wb, buySheet, '买入')

  const sellSheet = XLSX.utils.json_to_sheet(
    sellTrades.map((t) => ({
      '确认日期': t.date,
      '到账金额': t.receivedAmount || 0,
      '卖出份额': t.shares || 0,
      '确认净值': t.nav || 0,
      '手续费': t.fee || 0
    }))
  )
  XLSX.utils.book_append_sheet(wb, sellSheet, '卖出')

  XLSX.writeFile(
    wb,
    `${securityName}_${new Date().toISOString().split('T')[0]}.xlsx`
  )
}
```

- [ ] **Step 4: 创建 index.ts**

```ts
export { parseAmount, calculate } from './useCalcEngine.js'
export { useNavRefresh } from './useNavRefresh.js'
export { parseExcelFile, exportToExcel } from './useExcelIO.js'
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/composables/ && git commit -m "feat: add composables (calc engine, nav refresh, excel IO)"
```

---

## Task 13: 前端 Pinia Stores

**Files:**
- Create: `frontend/src/stores/securities.ts`
- Create: `frontend/src/stores/trades.ts`
- Create: `frontend/src/stores/market.ts`

- [ ] **Step 1: 创建三个 store 文件**

代码逻辑与源文件一致，改用 TypeScript import API 模块。参考 `invest-assist/frontend/src/stores/` 下三个文件，将 `import { api } from '../api.js'` 替换为从 `../api/index.js` 分别 import。

`frontend/src/stores/securities.ts`:
```ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { securitiesApi } from '../api/index.js'
import type { Security } from '../types/index.js'

export const useSecuritiesStore = defineStore('securities', () => {
  const securities = ref<Security[]>([])

  async function fetchSecurities() {
    securities.value = await securitiesApi.getAll()
  }

  async function createSecurity(data: Pick<Security, 'code' | 'name' | 'type'>) {
    const sec = await securitiesApi.create(data)
    securities.value.push(sec)
    return sec
  }

  async function updateSecurity(id: string, data: Partial<Security>) {
    const sec = await securitiesApi.update(id, data)
    const idx = securities.value.findIndex((s) => s.id === id)
    if (idx !== -1) securities.value[idx] = sec
    return sec
  }

  async function deleteSecurity(id: string) {
    await securitiesApi.delete(id)
    securities.value = securities.value.filter((s) => s.id !== id)
  }

  return { securities, fetchSecurities, createSecurity, updateSecurity, deleteSecurity }
})
```

`frontend/src/stores/trades.ts`:
```ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { tradesApi } from '../api/index.js'
import { calculate } from '../composables/index.js'
import type { Trade, CalcResult } from '../types/index.js'

export const useTradesStore = defineStore('trades', () => {
  const trades = ref<Trade[]>([])
  const currentNav = ref<number | null>(null)
  const currentSecId = ref<string | null>(null)

  async function fetchTrades(secId: string) {
    currentSecId.value = secId
    trades.value = await tradesApi.getAll(secId)
  }

  async function addTrade(secId: string, trade: Omit<Trade, 'id'>) {
    const created = await tradesApi.create(secId, trade)
    trades.value.push(created)
    trades.value.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    return created
  }

  async function updateTrade(secId: string, tid: string, data: Partial<Trade>) {
    const updated = await tradesApi.update(secId, tid, data)
    const idx = trades.value.findIndex((t) => t.id === tid)
    if (idx !== -1) trades.value[idx] = updated
    return updated
  }

  async function removeTrade(secId: string, tid: string) {
    await tradesApi.delete(secId, tid)
    trades.value = trades.value.filter((t) => t.id !== tid)
  }

  async function importTrades(secId: string, importedTrades: Trade[], mode: string) {
    const result = await tradesApi.importTrades(secId, importedTrades, mode)
    await fetchTrades(secId)
    return result
  }

  const calcResult = computed<CalcResult | null>(() => {
    if (!trades.value.length) return null
    return calculate(trades.value, currentNav.value || 0)
  })

  return {
    trades,
    currentNav,
    currentSecId,
    fetchTrades,
    addTrade,
    updateTrade,
    removeTrade,
    importTrades,
    calcResult
  }
})
```

`frontend/src/stores/market.ts`:
```ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { marketApi, fetchSummaryStream } from '../api/index.js'
import type { PriceData, NewsData, TaggedNewsData, SummaryResult, TokenUsage } from '../types/index.js'

export const useMarketStore = defineStore('market', () => {
  const prices = ref<PriceData | null>(null)
  const news = ref<NewsData | null>(null)
  const taggedNews = ref<TaggedNewsData | null>(null)
  const summary = ref<SummaryResult | null>(null)
  const summaryStep = ref<string | null>(null)
  const summaryStepLabel = ref('')
  const summaryError = ref<string | null>(null)
  const tokenUsage = ref<TokenUsage | null>(null)
  const stepTimestamps = ref<Record<string, number>>({})
  let pollTimer: ReturnType<typeof setInterval> | null = null

  const summaryLoading = computed(() => summaryStep.value !== null)

  async function fetchPrices() {
    try {
      prices.value = await marketApi.getPrices()
    } catch (e) {
      console.error('Failed to fetch prices:', e)
    }
  }

  async function fetchNewsData() {
    try {
      news.value = await marketApi.getNews()
    } catch (e) {
      console.error('Failed to fetch news:', e)
    }
  }

  function fetchSummary(apiKey: string) {
    summaryStep.value = 'rss'
    summaryStepLabel.value = '正在获取 RSS 新闻...'
    summaryError.value = null
    taggedNews.value = null
    summary.value = null
    tokenUsage.value = null
    stepTimestamps.value = {}

    fetchSummaryStream(apiKey, {
      onStep(data) {
        summaryStep.value = data.id
        summaryStepLabel.value = data.label
        stepTimestamps.value[data.id] = Date.now()
      },
      onNews(data) {
        news.value = data as NewsData
      },
      onTagged(data) {
        taggedNews.value = data as TaggedNewsData
      },
      onSummary(data) {
        summary.value = data as SummaryResult
      },
      onTokenUsage(data) {
        tokenUsage.value = data as TokenUsage
      },
      onDone() {
        summaryStep.value = null
        summaryStepLabel.value = ''
      },
      onError(data) {
        summaryError.value = data.message
        summaryStep.value = null
        summaryStepLabel.value = ''
      }
    })
  }

  function startPolling() {
    fetchPrices()
    pollTimer = setInterval(fetchPrices, 15000)
  }

  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer)
  }

  return {
    prices,
    news,
    taggedNews,
    summary,
    summaryLoading,
    summaryStep,
    summaryStepLabel,
    summaryError,
    tokenUsage,
    stepTimestamps,
    fetchPrices,
    fetchNews: fetchNewsData,
    fetchSummary,
    startPolling,
    stopPolling
  }
})
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/stores/ && git commit -m "feat: add Pinia stores (securities, trades, market)"
```

---

## Task 14: 前端通用组件

**Files:**
- Create: `frontend/src/components/common/StatCard.vue`
- Create: `frontend/src/components/common/LoadingSpinner.vue`
- Create: `frontend/src/components/common/ErrorBanner.vue`

- [ ] **Step 1: 创建 StatCard.vue**

从源文件迁移，加上 TypeScript：

```vue
<template>
  <div class="stat-card">
    <div class="stat-label">{{ label }}</div>
    <div class="stat-value" :class="{ positive: change > 0, negative: change < 0 }">
      {{ value }}
    </div>
    <div
      class="stat-change"
      :class="{ positive: change > 0, negative: change < 0 }"
      v-if="change != null"
    >
      {{ change > 0 ? '+' : '' }}{{ change }}%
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
```

- [ ] **Step 2: 创建 LoadingSpinner.vue**

```vue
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
```

- [ ] **Step 3: 创建 ErrorBanner.vue**

```vue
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
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/common/ && git commit -m "feat: add common components (StatCard, LoadingSpinner, ErrorBanner)"
```

---

## Task 15: 前端布局组件 — Sidebar

**Files:**
- Create: `frontend/src/components/layout/Sidebar.vue`

- [ ] **Step 1: 创建 Sidebar.vue**

从源文件迁移，加上 TypeScript，import 路径更新：

```vue
<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <div class="logo" v-show="!isCollapsed">
        <span class="logo-icon">投</span>
        <div>
          <div class="logo-title">投资助手</div>
        </div>
      </div>
      <button class="collapse-btn" @click="isCollapsed = !isCollapsed">
        {{ isCollapsed ? '→' : '←' }}
      </button>
    </div>

    <nav class="sidebar-nav">
      <router-link to="/dashboard" class="nav-item" :class="{ active: $route.name === 'dashboard' }">
        <span class="nav-icon">📊</span>
        <span class="nav-label" v-show="!isCollapsed">行情看板</span>
      </router-link>

      <div class="nav-group">
        <div class="nav-group-header" v-show="!isCollapsed">
          <span class="nav-icon">📈</span>
          <span class="nav-label">做T追踪</span>
        </div>
        <div class="nav-group-items">
          <div v-for="sec in securities" :key="sec.id" class="nav-item-wrapper">
            <router-link
              :to="`/tracker/${sec.id}`"
              class="nav-item nav-sub"
              :class="{ active: $route.params.id === sec.id }"
            >
              <span class="nav-icon">•</span>
              <span class="nav-label" v-show="!isCollapsed">{{ sec.name }}</span>
            </router-link>
            <button
              class="nav-delete"
              v-show="!isCollapsed"
              @click.stop="handleDelete(sec.id, sec.name)"
              title="删除"
            >
              ✕
            </button>
          </div>
          <button class="nav-item nav-add" @click="showAddModal = true" v-show="!isCollapsed">
            <span class="nav-icon">+</span>
            <span class="nav-label">添加证券</span>
          </button>
        </div>
      </div>

      <router-link to="/settings" class="nav-item" :class="{ active: $route.name === 'settings' }">
        <span class="nav-icon">⚙️</span>
        <span class="nav-label" v-show="!isCollapsed">设置</span>
      </router-link>
    </nav>

    <div class="modal-overlay" v-if="showAddModal" @click.self="showAddModal = false">
      <div class="modal">
        <h3>添加证券</h3>
        <div class="form-group">
          <label>证券代码</label>
          <input v-model="newSec.code" placeholder="如 159755" />
        </div>
        <div class="form-group">
          <label>证券名称</label>
          <input v-model="newSec.name" placeholder="如 广发储能电池ETF" />
        </div>
        <div class="form-group">
          <label>类型</label>
          <select v-model="newSec.type">
            <option value="etf">ETF</option>
            <option value="stock">股票</option>
            <option value="fund">基金</option>
          </select>
        </div>
        <p class="error-msg" v-if="addError" style="color: var(--red); font-size: 13px; margin-bottom: 8px">
          {{ addError }}
        </p>
        <div class="modal-actions">
          <button class="btn-secondary" @click="showAddModal = false">取消</button>
          <button class="btn-primary" @click="addSecurity">确认</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useSecuritiesStore } from '../../stores/securities.js'

const store = useSecuritiesStore()
const { securities } = storeToRefs(store)
const { fetchSecurities, createSecurity, deleteSecurity: removeSecurity } = store

const isCollapsed = ref(false)
const showAddModal = ref(false)
const newSec = ref({ code: '', name: '', type: 'etf' })
const addError = ref('')

onMounted(async () => {
  try {
    await fetchSecurities()
    if (securities.value.length === 0) {
      await createSecurity({ code: '159755', name: '广发储能电池ETF', type: 'etf' })
    }
  } catch (e) {
    console.error('Failed to load securities:', e)
  }
})

async function addSecurity() {
  addError.value = ''
  if (!newSec.value.code || !newSec.value.name) {
    addError.value = '请填写证券代码和名称'
    return
  }
  try {
    await createSecurity({ ...newSec.value })
    newSec.value = { code: '', name: '', type: 'etf' }
    showAddModal.value = false
  } catch (e) {
    addError.value = '添加失败: ' + (e as Error).message
  }
}

async function handleDelete(id: string, name: string) {
  if (!confirm(`确定要删除「${name}」吗？\n相关的交易记录也会被删除。`)) return
  try {
    await removeSecurity(id)
  } catch (e) {
    alert('删除失败: ' + (e as Error).message)
  }
}
</script>

<style scoped>
.nav-item-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}
.nav-item-wrapper .nav-sub {
  flex: 1;
}
.nav-delete {
  background: none;
  border: none;
  color: transparent;
  font-size: 11px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
  opacity: 0;
}
.nav-item-wrapper:hover .nav-delete {
  opacity: 1;
  color: #9ca3af;
}
.nav-delete:hover {
  background: #fee2e2;
  color: #ef4444 !important;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/layout/ && git commit -m "feat: add Sidebar layout component"
```

---

## Task 16: 前端 Dashboard 子组件

**Files:**
- Create: `frontend/src/components/dashboard/PriceTicker.vue`
- Create: `frontend/src/components/dashboard/SummaryPipeline.vue`
- Create: `frontend/src/components/dashboard/TokenUsage.vue`
- Create: `frontend/src/components/dashboard/PriceChart.vue`
- Create: `frontend/src/components/dashboard/TaggedNews.vue`
- Create: `frontend/src/components/dashboard/AiSummary.vue`

从 Dashboard.vue (762行) 拆分为 6 个子组件。每个组件从 Dashboard.vue 的 template/script/style 中提取对应部分，加上 TypeScript 类型。

- [ ] **Step 1: 创建 PriceTicker.vue** — 价格行情卡片组

Props: `prices: PriceData | null`

从 Dashboard.vue 的 `stat-row` 部分提取，包含 3 个 StatCard 和价格格式化逻辑。

- [ ] **Step 2: 创建 SummaryPipeline.vue** — AI 摘要进度条

Props: `loading`, `step`, `stepLabel`, `stepTimestamps`, `tokenUsage`

从 Dashboard.vue 的 `step-progress-bar` 部分提取。

- [ ] **Step 3: 创建 TokenUsage.vue** — Token 用量

Props: `tokenUsage: TokenUsage | null`

从 Dashboard.vue 的 `token-stats` 部分提取。

- [ ] **Step 4: 创建 PriceChart.vue** — 价格走势图

Props: `prices: PriceData | null`

从 Dashboard.vue 的 chart 部分提取，包含 Chart.js 初始化、`generateHistory`、`updateChart`。

- [ ] **Step 5: 创建 TaggedNews.vue** — AI 标签新闻

Props: `taggedNews: TaggedNewsData | null`, `loading: boolean`, `step: string | null`

从 Dashboard.vue 的 tagged news 部分提取。

- [ ] **Step 6: 创建 AiSummary.vue** — AI 摘要

Props: `summary: SummaryResult | null`, `loading: boolean`, `step: string | null`, `stepLabel: string`

从 Dashboard.vue 的 AI summary 部分提取，包含情绪仪表盘 SVG、bulletin、analysis 文本高亮。

- [ ] **Step 7: Commit**

```bash
git add frontend/src/components/dashboard/ && git commit -m "feat: add Dashboard sub-components (6 components)"
```

---

## Task 17: 前端 Tracker 子组件

**Files:**
- Create: `frontend/src/components/tracker/TrackerHeader.vue`
- Create: `frontend/src/components/tracker/PnlHeroCard.vue`
- Create: `frontend/src/components/tracker/PnlStatCards.vue`
- Create: `frontend/src/components/tracker/TradeForm.vue`
- Create: `frontend/src/components/tracker/TradeTable.vue`
- Create: `frontend/src/components/tracker/HoldingsTable.vue`
- Create: `frontend/src/components/tracker/NavChart.vue`
- Create: `frontend/src/components/tracker/ExcelPanel.vue`

从 Tracker.vue (976行) 拆分为 8 个子组件。

- [ ] **Step 1: 创建 TrackerHeader.vue**

Props: `security`, `currentPrice`, `refreshing`
Events: `refresh`

- [ ] **Step 2: 创建 PnlHeroCard.vue**

Props: `calc: CalcResult`, `actualPnl`, `holdingPnl`

- [ ] **Step 3: 创建 PnlStatCards.vue**

Props: `calc: CalcResult`, `currentPrice`, `holdingPnl`

- [ ] **Step 4: 创建 TradeForm.vue**

从源 `components/TradeForm.vue` 迁移，加 TypeScript。

- [ ] **Step 5: 创建 TradeTable.vue**

从源 `components/TradeTable.vue` 迁移，加 TypeScript。

- [ ] **Step 6: 创建 HoldingsTable.vue**

Props: `calc: CalcResult`, `currentPrice`
Events: `deleteHolding`

- [ ] **Step 7: 创建 NavChart.vue**

Props: `calc: CalcResult`

从 Tracker.vue 的 chart 部分提取。

- [ ] **Step 8: 创建 ExcelPanel.vue**

Props: `secId`, `securityName`
使用 `useExcelIO` composable 的 `parseExcelFile` 和 `exportToExcel`。

- [ ] **Step 9: Commit**

```bash
git add frontend/src/components/tracker/ && git commit -m "feat: add Tracker sub-components (8 components)"
```

---

## Task 18: 前端设置组件

**Files:**
- Create: `frontend/src/components/settings/ApiKeyForm.vue`
- Create: `frontend/src/components/settings/DataBackup.vue`

- [ ] **Step 1: 创建 ApiKeyForm.vue**

从 Settings.vue 的 API Key 部分提取。

- [ ] **Step 2: 创建 DataBackup.vue**

从 Settings.vue 的数据导入导出部分提取。

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/settings/ && git commit -m "feat: add Settings sub-components"
```

---

## Task 19: 前端 Views + 入口文件

**Files:**
- Create: `frontend/src/views/Dashboard.vue`
- Create: `frontend/src/views/Tracker.vue`
- Create: `frontend/src/views/Settings.vue`
- Create: `frontend/src/router.ts`
- Create: `frontend/src/App.vue`
- Create: `frontend/src/main.ts`
- Create: `frontend/src/assets/style.css`

- [ ] **Step 1: 创建 router.ts**

```ts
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
```

- [ ] **Step 2: 创建 App.vue**

```vue
<template>
  <div class="app-layout">
    <Sidebar />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './components/layout/Sidebar.vue'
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
</style>
```

- [ ] **Step 3: 创建 main.ts**

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router.js'
import App from './App.vue'
import './assets/style.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
```

- [ ] **Step 4: 创建 views/Dashboard.vue** — 约 80 行组合页面

只做布局组合，导入 6 个 dashboard 子组件，从 market store 获取数据分发。

- [ ] **Step 5: 创建 views/Tracker.vue** — 约 100 行组合页面

只做布局组合，导入 8 个 tracker 子组件，管理数据加载和事件处理。

- [ ] **Step 6: 创建 views/Settings.vue**

```vue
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
```

- [ ] **Step 7: 复制 style.css**

从 `invest-assist/frontend/src/assets/style.css` 复制完整内容到 `frontend/src/assets/style.css`。

- [ ] **Step 8: Commit**

```bash
git add frontend/src/views/ frontend/src/router.ts frontend/src/App.vue frontend/src/main.ts frontend/src/assets/ && git commit -m "feat: add views, router, App, main entry, and global styles"
```

---

## Task 20: 构建验证

**Files:**
- Modify: `frontend/tsconfig.json` (如需要)

- [ ] **Step 1: 验证后端 TypeScript 编译**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor && npx tsc --noEmit
```

Expected: 无错误

- [ ] **Step 2: 验证前端 TypeScript 编译**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor/frontend && npx vue-tsc --noEmit
```

Expected: 无错误（如有错误则修复类型问题）

- [ ] **Step 3: 构建前端**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor/frontend && npm run build
```

Expected: 成功输出到 `public/`

- [ ] **Step 4: 启动后端验证**

```bash
cd /Users/zhangshuai184/Desktop/finace/invest-refactor && npx tsx server/index.ts &
sleep 2 && curl -s http://localhost:3000/api/securities | head -c 200
```

Expected: 返回 JSON 数组

- [ ] **Step 5: 验证 API 端点**

```bash
# 测试证券 CRUD
curl -s http://localhost:3000/api/securities
# 测试行情
curl -s http://localhost:3000/api/prices | head -c 200
# 测试新闻
curl -s http://localhost:3000/api/news | head -c 200
# 测试 SPA fallback
curl -s http://localhost:3000/dashboard | head -c 100
```

- [ ] **Step 6: 最终 Commit**

```bash
git add -A && git commit -m "chore: build verification complete"
```

---

## 实施摘要

| Task | 内容 | 预估文件数 |
|------|------|-----------|
| 1 | 项目脚手架 | 8 |
| 2 | 后端类型 | 4 |
| 3 | 后端工具层 | 3 |
| 4 | 后端 storage 服务 | 1 |
| 5 | 后端 price-fetcher | 1 |
| 6 | 后端 news-fetcher | 1 |
| 7 | 后端 ai-analyzer | 1 |
| 8 | 后端路由 + 入口 | 6 |
| 9 | 前端脚手架 | 6 |
| 10 | 前端类型 | 5 |
| 11 | 前端 API 客户端 | 6 |
| 12 | 前端 Composables | 4 |
| 13 | 前端 Stores | 3 |
| 14 | 通用组件 | 3 |
| 15 | Sidebar | 1 |
| 16 | Dashboard 子组件 | 6 |
| 17 | Tracker 子组件 | 8 |
| 18 | 设置组件 | 2 |
| 19 | Views + 入口 | 7 |
| 20 | 构建验证 | 0 |

**总计约 75 个文件**，每个 Task 可独立验证。
