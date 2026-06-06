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
  if (current === null || previous === null) return null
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

  const f43 = toNumber(data.f43)
  const f170 = toNumber(data.f170)
  const batteryIndex = f43 !== null ? round(f43 / 100) : null
  const batteryIndexChange = f170 !== null ? round(f170 / 100) : null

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
