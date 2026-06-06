# invest-refactor 运行维护文档

## 项目概述

投资助手 v2.0 — 储能电池 & 黄金板块智能投资监控看板。

- **前端:** Vue 3 + Pinia + Chart.js + Vite
- **后端:** Express + TypeScript
- **数据:** JSON 文件持久化（无数据库）
- **AI:** MiMo API（OpenAI 兼容协议）

---

## 环境要求

| 依赖 | 最低版本 |
|------|---------|
| Node.js | >= 18.0.0 |
| npm | >= 9.0.0 |

---

## 快速启动

### 1. 安装依赖

```bash
cd invest-refactor
npm install
cd frontend && npm install && cd ..
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env`：

```env
PORT=3000                        # 服务端口，默认 3000
MIMO_API_KEY=sk-xxxxxxxxxxxx     # MiMo API Key（可选，不配置则 AI 分析功能不可用）
```

### 3. 开发模式

```bash
npm run dev
```

启动两个进程：
- **后端** `tsx watch server/index.ts` — 监听 :3000，文件修改自动重启
- **前端** `vite` — 监听 :5173，热更新，API 请求代理到 :3000

浏览器访问 `http://localhost:5173`

### 4. 生产模式

```bash
npm run build    # 构建前端到 public/，编译后端到 dist/
npm start        # 启动生产服务 node dist/server/index.js
```

浏览器访问 `http://localhost:3000`

---

## npm 脚本一览

| 命令 | 作用 |
|------|------|
| `npm run dev` | 并行启动开发服务器（前端 + 后端） |
| `npm run dev:server` | 仅启动后端（tsx watch） |
| `npm run dev:frontend` | 仅启动前端（vite） |
| `npm run build` | 构建前端 + 编译后端 TypeScript |
| `npm start` | 生产模式启动（需先 build） |
| `npm run lint` | ESLint 检查 |
| `npm run lint:fix` | ESLint 自动修复 |
| `npm run format` | Prettier 格式化 |

---

## 目录结构

```
invest-refactor/
├── .env                        # 环境变量（不入 git）
├── .env.example                # 环境变量模板
├── package.json                # 后端依赖 + 脚本
├── tsconfig.json               # 后端 TypeScript 配置
├── data/                       # 运行时数据（JSON 持久化）
│   ├── securities.json         # 证券列表
│   └── trades/                 # 每只证券的交易记录
│       └── {secId}.json
├── server/                     # 后端源码
│   ├── index.ts                # Express 入口
│   ├── types/                  # 类型定义
│   ├── routes/                 # 路由层（4 个文件）
│   ├── services/               # 业务逻辑层（4 个文件）
│   ├── middleware/              # 中间件
│   └── utils/                  # 工具类
├── frontend/                   # 前端源码
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── main.ts             # 应用入口
│       ├── App.vue             # 根组件
│       ├── router.ts           # 路由配置
│       ├── api/                # API 客户端（5 个文件）
│       ├── stores/             # Pinia 状态管理（3 个文件）
│       ├── composables/        # 组合式函数（3 个文件）
│       ├── components/         # 组件
│       │   ├── common/         # 通用组件（3 个）
│       │   ├── layout/         # 布局组件（1 个）
│       │   ├── dashboard/      # 看板组件（6 个）
│       │   ├── tracker/        # 追踪器组件（8 个）
│       │   └── settings/       # 设置组件（2 个）
│       ├── views/              # 页面视图（3 个）
│       ├── types/              # 前端类型定义（5 个）
│       └── assets/             # 静态资源
├── public/                     # 前端构建输出（gitignore）
└── dist/                       # 后端编译输出（gitignore）
```

---

## API 端点

### 证券管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/securities` | 获取所有证券 |
| POST | `/api/securities` | 创建证券 `{ code, name, type }` |
| PUT | `/api/securities/:id` | 更新证券 |
| DELETE | `/api/securities/:id` | 删除证券（含交易记录） |

### 交易管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/securities/:id/trades` | 获取交易列表 |
| POST | `/api/securities/:id/trades` | 创建交易 |
| PUT | `/api/securities/:id/trades/:tid` | 更新交易 |
| DELETE | `/api/securities/:id/trades/:tid` | 删除交易 |
| POST | `/api/securities/:id/import` | 批量导入 `{ trades, mode }` |
| GET | `/api/securities/:id/export` | 导出交易 |

### 行情数据

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/prices` | 实时行情（金价 + 电池指数，60s 缓存） |
| GET | `/api/news` | RSS 新闻（缓存） |

### AI 分析

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/summary` | SSE 流式 AI 分析（需 API Key） |

---

## 数据来源

| 数据 | 来源 | 缓存 |
|------|------|------|
| 黄金现货价 | `hq.sinajs.cn` (Sina) | 60s |
| USD/CNY 汇率 | `hq.sinajs.cn` (Sina) | 60s |
| 电池指数 980027 | `push2delay.eastmoney.com` | 60s |
| RSS 新闻 | RSS 源 | 内存缓存 |
| 基金实时净值 | `fundgz.1234567.com.cn` (JSONP) | 前端 localStorage |
| AI 分析 | MiMo API | 无缓存 |

---

## 前端路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/#/` | 重定向 | → `/#/dashboard` |
| `/#/dashboard` | 投资消息大盘 | 行情、新闻、AI 分析 |
| `/#/tracker/:id` | 盈亏追踪器 | 交易管理、持仓分析 |
| `/#/settings` | 设置 | API Key、数据导入导出 |

---

## 数据备份与恢复

### 导出

在设置页面点击「导出全部数据 (JSON)」，下载包含所有证券和交易记录的 JSON 文件。

### 导入

在设置页面点击「导入数据 (JSON)」，选择之前导出的 JSON 文件。

### 手动备份

直接复制 `data/` 目录即可：

```bash
cp -r data/ data-backup-$(date +%Y%m%d)/
```

### 恢复

```bash
cp -r data-backup-20260607/ data/
```

---

## 常见问题

### 1. 端口被占用

```bash
# 查看占用端口的进程
lsof -i :3000

# 修改端口
# .env 中设置 PORT=3001
```

### 2. 行情数据获取失败

后端会自动回退到 mock 数据（控制台会打印 error 日志）。常见原因：
- 网络问题（Sina/Eastmoney 接口在国内访问稳定）
- 非交易时间部分数据可能为空

### 3. AI 分析不可用

检查：
- `.env` 中是否配置了 `MIMO_API_KEY`
- 或在设置页面填入 API Key
- 支持 `sk-`（按量计费）和 `tp-`（Token 订阅）两种前缀

### 4. 前端构建失败

```bash
cd frontend
npx vue-tsc --noEmit    # 检查 TypeScript 错误
npm run build           # 重新构建
```

### 5. 数据文件损坏

`data/securities.json` 或 `data/trades/*.json` 如果被手动编辑导致 JSON 格式错误，服务启动会报错。修复方法：用 JSON 校验工具检查并修正格式。

---

## 开发规范

### 代码风格

- **TypeScript strict mode** — 前后端均启用
- **ESLint** — `@typescript-eslint` + `eslint-plugin-vue`
- **Prettier** — 单引号、无分号、2 空格缩进、尾逗号

```bash
npm run lint        # 检查
npm run lint:fix    # 自动修复
npm run format      # 格式化
```

### 前端组件规范

- `<script setup lang="ts">` 组合式 API
- Props 用 `defineProps<{...}>()` 泛型声明
- Events 用 `defineEmits<{...}>()` 泛型声明
- 样式用 `<style scoped>` 作用域隔离
- CSS 变量定义在 `assets/style.css`

### 后端分层

```
Route → Service → Storage/External API
```

- **Route** — 参数解析、调用 service、返回响应
- **Service** — 纯业务逻辑，不依赖 Express
- **Utils** — 通用工具类

---

## 外部数据源故障处理

| 数据源 | 故障表现 | 处理方式 |
|--------|---------|---------|
| Sina 行情 | 金价显示 `--.--` | 自动回退 mock 数据 |
| Eastmoney | 电池指数显示 `--.--` | 自动回退 mock 数据 |
| RSS 新闻 | 新闻列表为空 | 显示空状态 |
| MiMo API | AI 分析失败 | SSE 发送 error 事件 |
| 基金净值 JSONP | 刷新净值失败 | alert 提示用户 |
