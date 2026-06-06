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
