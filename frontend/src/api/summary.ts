export interface SummaryCallbacks {
  onStep?: (data: { id: string; label: string }) => void
  onNews?: (data: unknown) => void
  onTagged?: (data: unknown) => void
  onSummary?: (data: unknown) => void
  onTokenUsage?: (data: unknown) => void
  onDone?: () => void
  onError?: (data: { message: string }) => void
}

export function fetchSummaryStream(apiKey: string, callbacks: SummaryCallbacks): void {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (apiKey) headers['x-mimo-key'] = apiKey

  fetch('/api/summary', { method: 'POST', headers })
    .then((res) => {
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let currentEvent = ''

      const processChunk = ({ done, value }: ReadableStreamReadResult<Uint8Array>) => {
        if (done) return
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop()!
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim()
          } else if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (currentEvent === 'step') callbacks.onStep?.(data)
              else if (currentEvent === 'news') callbacks.onNews?.(data)
              else if (currentEvent === 'tagged') callbacks.onTagged?.(data)
              else if (currentEvent === 'summary') callbacks.onSummary?.(data)
              else if (currentEvent === 'tokenUsage') callbacks.onTokenUsage?.(data)
              else if (currentEvent === 'done') callbacks.onDone?.()
              else if (currentEvent === 'error') callbacks.onError?.(data)
            } catch (e) {
              console.error('SSE parse error:', e, line.slice(6))
            }
            currentEvent = ''
          }
        }
        reader.read().then(processChunk)
      }
      reader.read().then(processChunk)
    })
    .catch((err) => callbacks.onError?.({ message: err.message }))
}
