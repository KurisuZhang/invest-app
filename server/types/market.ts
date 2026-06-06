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
