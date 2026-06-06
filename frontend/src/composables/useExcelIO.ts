import * as XLSX from 'xlsx'
import type { Trade } from '../types/index.js'
import { parseAmount } from './useCalcEngine.js'

function formatDate(excelDate: unknown): string {
  if (!excelDate) return ''
  if (typeof excelDate === 'number') {
    const d = new Date((excelDate - 25569) * 86400 * 1000)
    return d.toISOString().split('T')[0]
  }
  if (excelDate instanceof Date) {
    return excelDate.toISOString().split('T')[0]
  }
  const text = String(excelDate).trim()
  const matched = text.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/)
  if (matched) {
    return matched[1] + '-' + matched[2].padStart(2, '0') + '-' + matched[3].padStart(2, '0')
  }
  return text
}

export function parseExcelFile(file: File): Promise<Omit<Trade, 'id'>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const trades: Omit<Trade, 'id'>[] = []

        if (workbook.SheetNames.includes('买入')) {
          const sheet = workbook.Sheets['买入']
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)
          for (const row of rows) {
            trades.push({
              date: formatDate(row['买入日期']),
              type: 'buy',
              applyAmount: parseAmount(row['申请金额']),
              confirmAmount: parseAmount(row['确认金额']),
              shares: parseAmount(row['确认份额']),
              nav: parseAmount(row['确认净值']),
              fee: parseAmount(row['手续费'])
            })
          }
        }

        if (workbook.SheetNames.includes('卖出')) {
          const sheet = workbook.Sheets['卖出']
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)
          for (const row of rows) {
            trades.push({
              date: formatDate(row['确认日期']),
              type: 'sell',
              receivedAmount: parseAmount(row['到账金额']),
              shares: parseAmount(row['卖出份额']),
              nav: parseAmount(row['确认净值']),
              fee: parseAmount(row['手续费'])
            })
          }
        }

        resolve(trades)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsArrayBuffer(file)
  })
}

export function exportToExcel(
  trades: Trade[],
  securityName: string
): void {
  const buyTrades = trades.filter((t) => t.type === 'buy')
  const sellTrades = trades.filter((t) => t.type === 'sell')

  const wb = XLSX.utils.book_new()

  const buySheet = XLSX.utils.json_to_sheet(
    buyTrades.map((t) => ({
      '买入日期': t.date,
      '申请金额': t.applyAmount || 0,
      '确认金额': t.confirmAmount || 0,
      '确认份额': t.shares || 0,
      '确认净值': t.nav || 0,
      '手续费': t.fee || 0
    }))
  )
  XLSX.utils.book_append_sheet(wb, buySheet, '买入')

  const sellSheet = XLSX.utils.json_to_sheet(
    sellTrades.map((t) => ({
      '确认日期': t.date,
      '到账金额': t.receivedAmount || 0,
      '卖出份额': t.shares || 0,
      '确认净值': t.nav || 0,
      '手续费': t.fee || 0
    }))
  )
  XLSX.utils.book_append_sheet(wb, sellSheet, '卖出')

  XLSX.writeFile(
    wb,
    `${securityName}_${new Date().toISOString().split('T')[0]}.xlsx`
  )
}
