import { Router } from 'express'
import * as storage from '../services/storage.js'

const router = Router()

router.get('/', (_req, res) => {
  res.json(storage.getSecurities())
})

router.post('/', (req, res) => {
  const { code, name, type } = req.body
  if (!code || !name) return res.status(400).json({ error: 'code and name required' })
  const sec = storage.createSecurity({ code, name, type: type || 'etf' })
  res.status(201).json(sec)
})

router.put('/:id', (req, res) => {
  const sec = storage.updateSecurity(req.params.id, req.body)
  if (!sec) return res.status(404).json({ error: 'not found' })
  res.json(sec)
})

router.delete('/:id', (req, res) => {
  const ok = storage.deleteSecurity(req.params.id)
  if (!ok) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
