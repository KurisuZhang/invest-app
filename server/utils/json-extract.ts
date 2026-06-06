export function extractJSON(text: string): Record<string, unknown> {
  text = text.trim()
  if (text.startsWith('```json')) text = text.substring(7)
  else if (text.startsWith('```')) text = text.substring(3)
  if (text.endsWith('```')) text = text.substring(0, text.length - 3)
  text = text.trim()

  try {
    return JSON.parse(text)
  } catch {
    // fallback: extract first {...} block
  }

  const start = text.indexOf('{')
  if (start !== -1) {
    let depth = 0
    for (let i = start; i < text.length; i++) {
      if (text[i] === '{') depth++
      if (text[i] === '}') depth--
      if (depth === 0) {
        try {
          return JSON.parse(text.substring(start, i + 1))
        } catch {
          // fall through
        }
        break
      }
    }
  }
  throw new Error('无法从模型输出中提取 JSON')
}
