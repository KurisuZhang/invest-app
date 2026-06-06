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

  const match = text.match(/\{[\s\S]*\}/)
  if (match) {
    try {
      return JSON.parse(match[0])
    } catch {
      // fall through
    }
  }
  throw new Error('无法从模型输出中提取 JSON')
}
