export const UNKNOWN_MONTH_KEY = 'unknown'
export const UNKNOWN_MONTH_LABEL = '未知月份'

export interface DatedItem {
  date?: string | null
}

export interface MonthGroup<T extends DatedItem> {
  key: string
  label: string
  isUnknown: boolean
  items: T[]
}

export interface MonthGrouping<T extends DatedItem> {
  groups: MonthGroup<T>[]
  defaultExpandedKey: string | null
}

function isValidDateParts(year: number, month: number, day: number | null): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month)) return false
  if (month < 1 || month > 12) return false
  if (day == null) return true
  if (!Number.isInteger(day) || day < 1 || day > 31) return false

  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function getMonthKey(value: unknown): string {
  if (typeof value !== 'string') return UNKNOWN_MONTH_KEY

  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value.trim())
  if (!match) return UNKNOWN_MONTH_KEY

  const year = Number(match[1])
  const month = Number(match[2])
  const day = match[3] == null ? null : Number(match[3])

  if (!isValidDateParts(year, month, day)) return UNKNOWN_MONTH_KEY
  return `${year}-${String(month).padStart(2, '0')}`
}

function createGroup<T extends DatedItem>(key: string): MonthGroup<T> {
  return {
    key,
    label: key === UNKNOWN_MONTH_KEY ? UNKNOWN_MONTH_LABEL : key,
    isUnknown: key === UNKNOWN_MONTH_KEY,
    items: []
  }
}

export function groupItemsByMonth<T extends DatedItem>(items: readonly T[]): MonthGrouping<T> {
  const groupsByKey = new Map<string, MonthGroup<T>>()

  for (const item of items) {
    const key = getMonthKey(item.date)
    const group = groupsByKey.get(key) ?? createGroup<T>(key)
    group.items.push(item)
    groupsByKey.set(key, group)
  }

  const groups = Array.from(groupsByKey.values()).sort((a, b) => {
    if (a.isUnknown && b.isUnknown) return 0
    if (a.isUnknown) return 1
    if (b.isUnknown) return -1
    return b.key.localeCompare(a.key)
  })

  const defaultExpandedKey = groups.find((group) => !group.isUnknown)?.key ?? groups[0]?.key ?? null

  return { groups, defaultExpandedKey }
}
