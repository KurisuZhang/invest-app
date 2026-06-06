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
