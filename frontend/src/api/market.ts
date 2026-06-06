import { request } from './client.js'
import type { PriceData, NewsData } from '../types/index.js'

export const marketApi = {
  getPrices: () => request<PriceData>('/prices'),
  getNews: () => request<NewsData>('/news')
}
