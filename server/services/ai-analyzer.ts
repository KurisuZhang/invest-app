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
