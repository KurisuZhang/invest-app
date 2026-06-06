import type { Trade, CalcResult, ChartPoint, TTrade } from '../types/index.js'

interface Lot {
  date: string
  shares: number
  remainingShares: number
  nav: number
  unitCost: number
  remainingCost: number
}

interface MatchedBuy {
  date: string
  shares: number
  nav: number
  unitCost: number
  pnl: number
}

export function parseAmount(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (value == null) return 0
  const normalized = String(value).replace(/[,\s¥￥]/g, '')
  const n = parseFloat(normalized)
  return Number.isFinite(n) ? n : 0
}

function getBuyCash(trade: Trade): number {
  const applyAmount = parseAmount(trade.applyAmount)
  const confirmAmount = parseAmount(trade.confirmAmount)
  const fee = parseAmount(trade.fee)
  const shares = parseAmount(trade.shares)
  const nav = parseAmount(trade.nav)
  if (applyAmount > 0) return applyAmount
  if (confirmAmount > 0) return confirmAmount + fee
  return shares * nav + fee
}

function getSellCash(trade: Trade): number {
  const receivedAmount = parseAmount(trade.receivedAmount)
  const fee = parseAmount(trade.fee)
  const shares = parseAmount(trade.shares)
  const nav = parseAmount(trade.nav)
  return receivedAmount > 0 ? receivedAmount : shares * nav - fee
}

function sortTrades(trades: Trade[]): Trade[] {
  return trades
    .map((trade, index) => ({ ...trade, index }))
    .sort((a, b) => {
      const dateDiff = new Date(a.date).getTime() - new Date(b.date).getTime()
      if (dateDiff !== 0) return dateDiff
      if (a.type !== b.type) return a.type === 'sell' ? -1 : 1
      return (a as any).index - (b as any).index
    }) as unknown as Trade[]
}

export function calculate(trades: Trade[], currentNav: number): CalcResult {
  const sortedTrades = sortTrades(trades)
  const lots: Lot[] = []
  const tTrades: TTrade[] = []
  const navData: ChartPoint[] = []
  const costData: ChartPoint[] = []
  const warnings: string[] = []
  let realizedPnl = 0
  let totalInvest = 0
  let totalReceived = 0

  for (const trade of sortedTrades) {
    const shares = parseAmount(trade.shares)
    const nav = parseAmount(trade.nav)
    if (!trade.date || shares <= 0 || nav <= 0) {
      warnings.push('已跳过一条日期、份额或净值无效的交易记录')
      continue
    }

    navData.push({ x: trade.date, y: nav })

    if (trade.type === 'buy') {
      const cash = getBuyCash(trade)
      const unitCost = cash / shares
      totalInvest += cash
      lots.push({ date: trade.date, shares, remainingShares: shares, nav, unitCost, remainingCost: cash })
    } else {
      const sellCash = getSellCash(trade)
      totalReceived += sellCash
      let remaining = shares
      let matchedShares = 0
      let sellCost = 0
      let buyNavSum = 0
      let pnl = 0
      const matchedBuys: MatchedBuy[] = []

      for (let i = lots.length - 1; i >= 0 && remaining > 0.01; i--) {
        const lot = lots[i]
        if (lot.remainingShares <= 0) continue
        const match = Math.min(remaining, lot.remainingShares)
        const ratio = match / lot.remainingShares
        const matchedCost = lot.remainingCost * ratio
        const allocatedSellCash = sellCash * (match / shares)
        const matchedPnl = allocatedSellCash - matchedCost

        matchedBuys.push({ date: lot.date, shares: match, nav: lot.nav, unitCost: lot.unitCost, pnl: matchedPnl })
        lot.remainingShares -= match
        lot.remainingCost -= matchedCost
        remaining -= match
        matchedShares += match
        sellCost += matchedCost
        buyNavSum += lot.nav * match
        pnl += matchedPnl
      }

      if (matchedShares > 0) realizedPnl += pnl
      if (remaining > 0.01) warnings.push(trade.date + ' 卖出份额超过此前持仓，未匹配份额 ' + remaining.toFixed(2) + ' 份')

      tTrades.push({
        id: trade.id,
        date: trade.date,
        buyNav: matchedShares > 0 ? buyNavSum / matchedShares : null,
        sellNav: nav, shares, matchedShares,
        unmatchedShares: remaining > 0.01 ? remaining : 0,
        pnl, returnRate: sellCost > 0 ? pnl / sellCost * 100 : null,
        matchedBuys
      })
    }

    const totalSharesAtPoint = lots.reduce((s, lot) => s + lot.remainingShares, 0)
    const totalCostAtPoint = lots.reduce((s, lot) => s + lot.remainingCost, 0)
    if (totalSharesAtPoint > 0.01) {
      costData.push({ x: trade.date, y: totalCostAtPoint / totalSharesAtPoint })
    }
  }

  const holdings = lots.filter(lot => lot.remainingShares > 0.01).map(lot => ({
    date: lot.date, originalShares: lot.shares,
    soldShares: lot.shares - lot.remainingShares,
    shares: lot.remainingShares, nav: lot.nav,
    unitCost: lot.remainingCost / lot.remainingShares, cost: lot.remainingCost
  }))

  const totalShares = holdings.reduce((s, h) => s + h.shares, 0)
  const totalCost = holdings.reduce((s, h) => s + h.cost, 0)
  const avgCost = totalShares > 0 ? totalCost / totalShares : 0
  const currentValue = totalShares * currentNav
  const unrealizedPnl = currentValue - totalCost
  const totalPnl = totalReceived + currentValue - totalInvest
  const returnRate = totalInvest > 0 ? totalPnl / totalInvest * 100 : 0

  return { totalInvest, totalReceived, currentValue, totalPnl, returnRate, realizedPnl, unrealizedPnl, totalShares, avgCost, holdings, tTrades, navData, costData, warnings }
}
