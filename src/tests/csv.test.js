import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { checkLine } from '../lib/checkLine.js'

// The CSV has no empty fields and no quotes inside quotes,
// so a field is either "in quotes" or a run without commas.
function parseRow(row) {
  const fields = row.match(/"[^"]*"|[^",]+/g).map((f) => f.replaceAll('"', ''))
  return { input: fields[0], result: fields[1], expected: fields[2] }
}

const rows = readFileSync('docs/test-numbers.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1) // the header
  .map(parseRow)

const validRows = rows.filter((row) => row.result === 'valid')

// Words in the CSV -> names in docs/cin-rules.md
const typeNames = {
  public: 'Public limited company',
  private: 'Private limited company',
  'one person company': 'One person company',
  'central government': 'Central government company',
  'foreign subsidiary': 'Private company, subsidiary of a foreign company',
}

const llpDetails = {
  listing: 'Not applicable to an LLP',
  state: 'Not in an LLPIN',
  year: 'Not in an LLPIN',
  companyType: 'Limited liability partnership',
}

// Works out the expected details from the CSV alone, never from the checker.
function expectedDetails(row) {
  if (row.expected.startsWith('LLP')) return llpDetails

  // "Listed, Maharashtra, 1973, public (a note)"
  if (/^(Listed|Unlisted),/.test(row.expected)) {
    const text = row.expected.replace(/ \(.*\)$/, '')
    const [listing, state, year, type] = text.split(', ')
    return { listing, state, year: Number(year), companyType: typeNames[type] }
  }

  // "Same as upper case" and similar: use the row with the clean CIN.
  const clean = row.input.toUpperCase().replace('CIN:', '').replace(/[ ,]/g, '')
  return expectedDetails(rows.find((other) => other.input === clean))
}

describe('status of every CSV row', () => {
  test.each(rows)('$input is $result', ({ input, result }) => {
    const { numbers } = checkLine(input, 1, 2026)
    expect(numbers).toHaveLength(1)
    expect(numbers[0].status).toBe(result)
  })
})

describe('listing, state, year and type of every valid CSV row', () => {
  test.each(validRows)('$input: $expected', (row) => {
    const { numbers } = checkLine(row.input, 1, 2026)
    expect(numbers[0].details).toMatchObject(expectedDetails(row))
  })
})
