import express from 'express'
import path from 'node:path'
import dotenv from 'dotenv'
import securitiesRouter from './routes/securities.js'
import tradesRouter, { batchRouter } from './routes/trades.js'
import marketRouter from './routes/market.js'
import summaryRouter from './routes/summary.js'
import { spaFallback } from './middleware/spa-fallback.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(express.static(path.join(process.cwd(), 'public')))

// API routes
app.use('/api/securities', securitiesRouter)
app.use('/api/securities/:id/trades', tradesRouter)
app.use('/api/securities/:id', batchRouter)
app.use('/api', marketRouter)
app.use('/api/summary', summaryRouter)

// SPA fallback
app.get('*', spaFallback)

app.listen(port, () => {
  console.log(`===================================================`)
  console.log(`   Investment Refactor Server is running!`)
  console.log(`   URL: http://localhost:${port}`)
  console.log(`===================================================`)
})
