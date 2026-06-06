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
    if (typeof (res as unknown as { flush?: () => void }).flush === 'function')
      (res as unknown as { flush: () => void }).flush()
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
      highlights as unknown as { title: string; link: string; impact: string; reason: string }[]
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
