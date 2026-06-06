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
