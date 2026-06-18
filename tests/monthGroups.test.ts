import assert from 'node:assert/strict'
import test from 'node:test'
import { UNKNOWN_MONTH_KEY, groupItemsByMonth } from '../frontend/src/utils/monthGroups.ts'

interface Row {
  id: string
  date?: string | null
}

test('groupItemsByMonth groups valid dates by descending month and preserves item order within a month', () => {
  const rows: Row[] = [
    { id: 'may-1', date: '2026-05-03' },
    { id: 'jun-1', date: '2026-06-18' },
    { id: 'may-2', date: '2026-05-21' },
    { id: 'jun-2', date: '2026-06-01' },
    { id: 'apr-1', date: '2026-04-30' }
  ]

  const result = groupItemsByMonth(rows)

  assert.deepEqual(
    result.groups.map((group) => group.key),
    ['2026-06', '2026-05', '2026-04']
  )
  assert.equal(result.defaultExpandedKey, '2026-06')
  assert.deepEqual(
    result.groups[0].items.map((row) => row.id),
    ['jun-1', 'jun-2']
  )
  assert.deepEqual(
    result.groups[1].items.map((row) => row.id),
    ['may-1', 'may-2']
  )
})

test('groupItemsByMonth puts invalid or missing dates into unknown month after valid months', () => {
  const rows: Row[] = [
    { id: 'missing' },
    { id: 'valid', date: '2026-03-10' },
    { id: 'bad-month', date: '2026-13-01' },
    { id: 'empty', date: '' },
    { id: 'bad-day', date: '2026-02-30' },
    { id: 'bad-suffix', date: '2026-02-junk' },
    { id: 'incomplete-date', date: '2026-02-' }
  ]

  const result = groupItemsByMonth(rows)

  assert.deepEqual(
    result.groups.map((group) => group.key),
    ['2026-03', UNKNOWN_MONTH_KEY]
  )
  assert.equal(result.defaultExpandedKey, '2026-03')
  assert.equal(result.groups[1].label, '未知月份')
  assert.equal(result.groups[1].isUnknown, true)
  assert.deepEqual(
    result.groups[1].items.map((row) => row.id),
    ['missing', 'bad-month', 'empty', 'bad-day', 'bad-suffix', 'incomplete-date']
  )
})

test('groupItemsByMonth defaults to unknown when every date is invalid', () => {
  const rows: Row[] = [
    { id: 'missing' },
    { id: 'invalid', date: 'not-a-date' }
  ]

  const result = groupItemsByMonth(rows)

  assert.deepEqual(
    result.groups.map((group) => group.key),
    [UNKNOWN_MONTH_KEY]
  )
  assert.equal(result.defaultExpandedKey, UNKNOWN_MONTH_KEY)
})

test('groupItemsByMonth returns no default expanded month for an empty list', () => {
  const result = groupItemsByMonth<Row>([])

  assert.deepEqual(result.groups, [])
  assert.equal(result.defaultExpandedKey, null)
})
