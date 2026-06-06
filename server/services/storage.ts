import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import type { Security, Trade } from '../types/index.js'

const DATA_DIR = path.join(process.cwd(), 'data')
const TRADES_DIR = path.join(DATA_DIR, 'trades')
const SECURITIES_FILE = path.join(DATA_DIR, 'securities.json')

// Ensure data directories exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
if (!fs.existsSync(TRADES_DIR)) fs.mkdirSync(TRADES_DIR, { recursive: true })

function readJSON<T>(filePath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T
  } catch {
    return fallback
  }
}

function writeJSON(filePath: string, data: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

function genId(prefix = 'sec_'): string {
  return prefix + crypto.randomBytes(4).toString('hex')
}

function getTradesFile(secId: string): string {
  const resolved = path.join(TRADES_DIR, `${secId}.json`)
  if (!resolved.startsWith(TRADES_DIR)) {
    throw new Error('Invalid secId')
  }
  return resolved
}

// Securities
export function getSecurities(): Security[] {
  return readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] }).securities
}

export function createSecurity(data: Pick<Security, 'code' | 'name' | 'type'>): Security {
  const all = readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] })
  const sec: Security = {
    id: genId(),
    code: data.code,
    name: data.name,
    type: data.type || 'etf',
    costPrice: 0,
    totalQuantity: 0,
    createdAt: new Date().toISOString()
  }
  all.securities.push(sec)
  writeJSON(SECURITIES_FILE, all)
  writeJSON(getTradesFile(sec.id), { trades: [] })
  return sec
}

export function updateSecurity(id: string, data: Partial<Security>): Security | null {
  const all = readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] })
  const idx = all.securities.findIndex((s) => s.id === id)
  if (idx === -1) return null
  const { code, name, type } = data
  Object.assign(all.securities[idx], { code, name, type })
  writeJSON(SECURITIES_FILE, all)
  return all.securities[idx]
}

export function deleteSecurity(id: string): boolean {
  const all = readJSON<{ securities: Security[] }>(SECURITIES_FILE, { securities: [] })
  const before = all.securities.length
  all.securities = all.securities.filter((s) => s.id !== id)
  if (all.securities.length === before) return false
  writeJSON(SECURITIES_FILE, all)
  const tradesFile = getTradesFile(id)
  if (fs.existsSync(tradesFile)) fs.unlinkSync(tradesFile)
  return true
}

// Trades
export function getTrades(secId: string): Trade[] {
  return readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] }).trades
}

export function createTrade(secId: string, trade: Omit<Trade, 'id'>): Trade {
  const data = readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
  const newTrade: Trade = {
    ...trade,
    id: genId('trade_')
  }
  data.trades.push(newTrade)
  data.trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  writeJSON(getTradesFile(secId), data)
  return newTrade
}

export function updateTrade(secId: string, tid: string, data: Partial<Trade>): Trade | null {
  const fileData = readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
  const idx = fileData.trades.findIndex((t) => t.id === tid)
  if (idx === -1) return null
  Object.assign(fileData.trades[idx], data, { id: tid })
  fileData.trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  writeJSON(getTradesFile(secId), fileData)
  return fileData.trades[idx]
}

export function deleteTrade(secId: string, tid: string): boolean {
  const data = readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
  const before = data.trades.length
  data.trades = data.trades.filter((t) => t.id !== tid)
  if (data.trades.length === before) return false
  writeJSON(getTradesFile(secId), data)
  return true
}

export function importTrades(secId: string, trades: Trade[], mode: 'overwrite' | 'append'): number {
  const data =
    mode === 'append'
      ? readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
      : { trades: [] }

  for (const t of trades) {
    const trade = { ...t }
    if (!trade.id) trade.id = genId('trade_')
    data.trades.push(trade)
  }
  data.trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  writeJSON(getTradesFile(secId), data)
  return data.trades.length
}

export function exportTrades(secId: string): { trades: Trade[] } {
  return readJSON<{ trades: Trade[] }>(getTradesFile(secId), { trades: [] })
}
