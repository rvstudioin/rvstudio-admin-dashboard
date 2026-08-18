import { describe, expect, it } from 'vitest'
import { parseCsv, toCsv } from './dataExchange'

describe('dataExchange', () => {
  it('parses quoted fields and embedded separators', () => {
    expect(parseCsv('id,title\n1,"Disha, Dishant"\n2,"He said ""hi"""')).toEqual([
      { id: '1', title: 'Disha, Dishant' },
      { id: '2', title: 'He said "hi"' },
    ])
  })

  it('round-trips rows through CSV serialisation', () => {
    const rows = [{ id: '1', title: 'A, B' }, { id: '2', title: 'Plain' }]
    expect(parseCsv(toCsv(['id', 'title'], rows))).toEqual(rows)
  })

  it('returns no rows for an empty document', () => {
    expect(parseCsv('   \n')).toEqual([])
  })
})
