import { Router } from 'express'
import * as storage from '../services/storage.js'

const router = Router({ mergeParams: true })

// CRUD
router.get('/', (req, res) => {
  res.json(storage.getTrades((req.params as { id: string }).id))
})

router.post('/', (req, res) => {
  const trade = req.body
  if (!trade.date || !trade.type) return res.status(400).json({ error: 'date and type required' })
  const created = storage.createTrade((req.params as { id: string }).id, trade)
  res.status(201).json(created)
})

router.put('/:tid', (req, res) => {
  const params = req.params as unknown as { id: string; tid: string }
  const updated = storage.updateTrade(params.id, params.tid, req.body)
  if (!updated) return res.status(404).json({ error: 'trade not found' })
  res.json(updated)
})

router.delete('/:tid', (req, res) => {
  const params = req.params as unknown as { id: string; tid: string }
  const ok = storage.deleteTrade(params.id, params.tid)
  if (!ok) return res.status(404).json({ error: 'trade not found' })
  res.json({ ok: true })
})

export default router

// Import/Export — separate router mounted at /api/securities/:id
export const batchRouter = Router({ mergeParams: true })

batchRouter.post('/import', (req, res) => {
  const { trades, mode } = req.body
  if (!Array.isArray(trades)) return res.status(400).json({ error: 'trades array required' })
  const count = storage.importTrades((req.params as { id: string }).id, trades, mode === 'append' ? 'append' : 'overwrite')
  res.json({ count })
})

batchRouter.get('/export', (req, res) => {
  res.json(storage.exportTrades((req.params as { id: string }).id))
})
