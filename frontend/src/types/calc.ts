export interface CalcResult {
  totalInvest: number
  totalReceived: number
  currentValue: number
  totalPnl: number
  returnRate: number
  realizedPnl: number
  unrealizedPnl: number
  totalShares: number
  avgCost: number
  holdings: Holding[]
  tTrades: TTrade[]
  navData: ChartPoint[]
  costData: ChartPoint[]
  warnings: string[]
}

export interface Holding {
  date: string
  originalShares: number
  soldShares: number
  shares: number
  nav: number
  unitCost: number
  cost: number
  floatingPnl?: number
}

export interface TTrade {
  id?: string
  date: string
  buyNav: number | null
  sellNav: number
  shares: number
  matchedShares: number
  unmatchedShares: number
  pnl: number
  returnRate: number | null
  matchedBuys: { date: string; shares: number; nav: number; unitCost: number; pnl: number }[]
}

export interface ChartPoint {
  x: string
  y: number
}
