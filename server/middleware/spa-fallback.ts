import path from 'node:path'
import type { Request, Response } from 'express'

export function spaFallback(_req: Request, res: Response): void {
  res.sendFile(path.join(process.cwd(), 'public', 'index.html'))
}
