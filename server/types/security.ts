export interface Security {
  id: string
  code: string
  name: string
  type: 'fund' | 'stock' | 'etf'
  costPrice?: number
  totalQuantity?: number
  createdAt?: string
}
