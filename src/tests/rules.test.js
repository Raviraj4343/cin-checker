import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { checkList } from '../lib/checkList.js'
import { companyTypes, stateNames } from '../lib/codes.js'

// Checks one line and returns its result.
function checkOne(line, year = 2026) {
  return checkList(line, year).lines[0]
}

// Checks one line and returns its first number.
function firstNumber(line, year = 2026) {
  return checkOne(line, year).numbers[0]
}

describe('result shape', () => {
  test('a CIN with a problem, a warning, tidying and ignored text', () => {
    expect(checkList('Acme Ltd l1711omh1973ptc019786', 2026)).toEqual({
      counts: { total: 1, valid: 0, worthChecking: 0, notValid: 1, duplicates: 0 },
      lines: [{
        lineNumber: 1,
        input: 'Acme Ltd l1711omh1973ptc019786',
        ignoredText: ['Acme Ltd'],
        numbers: [{
          cleaned: 'L1711OMH1973PTC019786',
          kind: 'CIN',
          status: 'not valid',
          problems: [{
            part: 'Industry code',
            message: 'Position 6 is the letter O. It should be a digit.',
          }],
          warnings: ['This CIN says the company is listed, but its type is private. Check it against the original document.'],
          tidied: ['Changed to upper case'],
          suggestion: 'L17110MH1973PTC019786',
          duplicateOf: null,
          details: {
            listing: 'Listed',
            industryCode: null,
            state: 'Maharashtra',
            year: 1973,
            companyType: 'Private limited company',
            registration: '019786',
          },
        }],
      }],
    })
  })

  test('an LLPIN', () => {
    expect(checkOne('AAA1234')).toEqual({
      lineNumber: 1,
      input: 'AAA1234',
      ignoredText: [],
      numbers: [{
        cleaned: 'AAA-1234',
        kind: 'LLPIN',
        status: 'valid',
        problems: [],
        warnings: [],
        tidied: ['Added the missing hyphen'],
        suggestion: null,
        duplicateOf: null,
        details: {
          listing: 'Not applicable to an LLP',
          industryCode: null,
          state: 'Not in an LLPIN',
          year: 'Not in an LLPIN',
          companyType: 'Limited liability partnership',
          registration: null,
        },
      }],
    })
  })
})

describe('exact messages for CINs that are not valid', () => {
  test.each([
    ['L17110MH1973PLC01978', 'Registration number',
      'This CIN has 20 characters. It needs 21. The registration number has 5 digits. It needs 6.'],
    ['L1711MH1973PLC019786', 'Industry code',
      'This CIN has 20 characters. It needs 21. The industry code has 4 digits. It needs 5.'],
    ['L17110MH1973PLC0197866', 'Registration number',
      'This CIN has 22 characters. It needs 21. The registration number has 7 digits. It needs 6.'],
    ['L1711OMH1973PLC019786', 'Industry code',
      'Position 6 is the letter O. It should be a digit.'],
    ['X17110MH1973PLC019786', 'Listing', 'The first letter is X. It should be L or U.'],
    ['L17110XX1973PLC019786', 'State code', 'XX is not a state code we know.'],
    ['L17110MH2031PLC019786', 'Year', 'The year 2031 is in the future.'],
    ['L17110MH1073PLC019786', 'Year', 'The year 1073 is too early. It must be 1850 or later.'],
    ['L17110MH1973PVT019786', 'Company type', 'PVT is not a company type.'],
  ])('%s: %s', (input, part, message) => {
    const number = firstNumber(input)
    expect(number.kind).toBe('CIN')
    expect(number.status).toBe('not valid')
    expect(number.problems).toEqual([{ part, message }])
  })

  test('reports all three problems, and null for each unreadable part', () => {
    const number = firstNumber('X17110XX1973PVT019786')
    expect(number.problems).toEqual([
      { part: 'Listing', message: 'The first letter is X. It should be L or U.' },
      { part: 'State code', message: 'XX is not a state code we know.' },
      { part: 'Company type', message: 'PVT is not a company type.' },
    ])
    expect(number.details).toEqual({
      listing: null,
      industryCode: '17110',
      state: null,
      year: 1973,
      companyType: null,
      registration: '019786',
    })
  })

  test('reports a wrong length together with another problem', () => {
    const { problems } = firstNumber('L17110XX1973PLC01978')
    expect(problems.map((p) => p.part)).toEqual(['State code', 'Registration number'])
  })

  test('names both parts when one is short, one is long and the total is 21', () => {
    expect(firstNumber('L1711MH1973PLC0197866').problems).toEqual([
      { part: 'Industry code', message: 'The industry code has 4 digits. It needs 5.' },
      { part: 'Registration number', message: 'The registration number has 7 digits. It needs 6.' },
    ])
  })

  test('gives the total length and a warning when the parts cannot be found', () => {
    expect(firstNumber('L1711OMH1973PLC01978').problems).toEqual([{
      part: null,
      message: 'This CIN has 20 characters. It needs 21. '
        + 'Fix the length first, then check again. There may be other problems.',
    }])
  })
})

describe('exact messages for LLPINs that are not valid', () => {
  test.each([
    ['AA-1234', 'Letters', 'This LLPIN has 2 letters. It needs 3.'],
    ['AAA-123', 'Number', 'This LLPIN has 3 digits. It needs 4.'],
    ['AAA-12O4', 'Number', 'The number part has the letter O. It should be a digit.'],
  ])('%s: %s', (input, part, message) => {
    const number = firstNumber(input)
    expect(number.kind).toBe('LLPIN')
    expect(number.status).toBe('not valid')
    expect(number.problems).toEqual([{ part, message }])
  })
})

describe('exact messages for text that is not a CIN or LLPIN', () => {
  test.each([
    ['ABCDE1234F', 'This looks like a PAN. It is not a CIN or LLPIN.'],
    ['27ABCDE1234F1Z5', 'This looks like a GSTIN. It is not a CIN or LLPIN.'],
    ['01234567', 'This looks like a DIN. It is not a CIN or LLPIN.'],
    ['F01234', 'This looks like an FCRN. It is not a CIN or LLPIN.'],
    ['Reliance Industries Limited', 'This is not a CIN or LLPIN.'],
    ['Flat 12, MG Road', 'This is not a CIN or LLPIN.'], // rule 19
  ])('%s', (input, message) => {
    const { ignoredText, numbers } = checkOne(input)
    expect(ignoredText).toEqual([])
    expect(numbers).toHaveLength(1)
    expect(numbers[0].kind).toBeNull()
    expect(numbers[0].cleaned).toBeNull()
    expect(numbers[0].details).toBeNull()
    expect(numbers[0].status).toBe('not valid')
    expect(numbers[0].problems).toEqual([{ part: null, message }])
  })
})

describe('worth checking (rules 7 and 8)', () => {
  test.each(['PTC', 'OPC', 'FTC', 'GAT', 'ULT'])('listed %s', (type) => {
    const number = firstNumber(`L17110MH1973${type}019786`)
    expect(number.status).toBe('worth checking')
    expect(number.problems).toEqual([])
    expect(number.warnings).toEqual(['This CIN says the company is listed, but its type is private. Check it against the original document.'])
  })

  test.each(['PTC', 'OPC', 'FTC', 'GAT', 'ULT'])('unlisted %s is valid', (type) => {
    const number = firstNumber(`U17110MH1973${type}019786`)
    expect(number.status).toBe('valid')
    expect(number.warnings).toEqual([])
  })

  test.each(['NPL', 'GAP', 'ULL', 'FLC'])('listed %s is valid', (type) => {
    expect(firstNumber(`L17110MH1973${type}019786`).status).toBe('valid')
  })

  test('registration number 000000', () => {
    const number = firstNumber('L17110MH1973PLC000000')
    expect(number.status).toBe('worth checking')
    expect(number.warnings).toEqual(['The registration number is all zeros. Check it against the original document.'])
  })

  test('gives both warnings', () => {
    expect(firstNumber('L17110MH1973PTC000000').warnings).toEqual([
      'This CIN says the company is listed, but its type is private. Check it against the original document.',
      'The registration number is all zeros. Check it against the original document.',
    ])
  })
})

test('shows FLC as "Public company" only (rule 21)', () => {
  expect(firstNumber('U17110MH1973FLC019786').details.companyType).toBe('Public company')
})

describe('year (rule 6)', () => {
  test('a 2027 CIN is valid when the current year is 2027', () => {
    const number = firstNumber('U62013MH2027PTC411571', 2027)
    expect(number.status).toBe('valid')
    expect(number.details.year).toBe(2027)
  })

  test('a 2027 CIN is not valid when the current year is 2026', () => {
    const number = firstNumber('U62013MH2027PTC411571', 2026)
    expect(number.status).toBe('not valid')
    expect(number.problems).toEqual([{ part: 'Year', message: 'The year 2027 is in the future.' }])
  })

  test.each([2031, 1073])('details still show %i, which is out of range', (year) => {
    const number = firstNumber(`L17110MH${year}PLC019786`)
    expect(number.status).toBe('not valid')
    expect(number.details.year).toBe(year)
  })

  test('1850 is the earliest year allowed', () => {
    expect(firstNumber('L17110MH1850PLC019786').status).toBe('valid')
    expect(firstNumber('L17110MH1849PLC019786').status).toBe('not valid')
  })
})

describe('tidying (rules 2 and 20)', () => {
  test.each([
    ['l17110mh1973plc019786', 'L17110MH1973PLC019786', ['Changed to upper case']],
    ['L40101 DL 1975GOI007966', 'L40101DL1975GOI007966', ['Removed spaces']],
    ['CIN: L17110MH1973PLC019786,', 'L17110MH1973PLC019786',
      ['Removed the "CIN:" label', 'Removed the comma at the end']],
    ['LLPIN: AAA-1234', 'AAA-1234', ['Removed the "LLPIN:" label']],
    ['AAA–1234', 'AAA-1234', ['Changed a long dash to a hyphen']],
    ['aaa1234', 'AAA-1234', ['Changed to upper case', 'Added the missing hyphen']],
    ['L17110MH1973PLC019786', 'L17110MH1973PLC019786', []],
  ])('%s', (input, cleaned, tidied) => {
    const { ignoredText, numbers } = checkOne(input)
    expect(numbers[0].cleaned).toBe(cleaned)
    expect(numbers[0].tidied).toEqual(tidied)
    expect(ignoredText).toEqual([])
  })
})

describe('numbers inside other text (rules 15, 16, 17 and 20)', () => {
  test('checks a CIN after a company name', () => {
    const { ignoredText, numbers } = checkOne('Infosys Ltd L85110KA1981PLC013115')
    expect(ignoredText).toEqual(['Infosys Ltd'])
    expect(numbers).toHaveLength(1)
    expect(numbers[0].cleaned).toBe('L85110KA1981PLC013115')
    expect(numbers[0].status).toBe('valid')
  })

  test('checks every number on the line and counts each one', () => {
    const { counts, lines } = checkList('L85110KA1981PLC013115 and AAA-1234 are ours', 2026)
    expect(lines).toHaveLength(1)
    expect(lines[0].numbers.map((n) => n.kind)).toEqual(['CIN', 'LLPIN'])
    expect(lines[0].ignoredText).toEqual(['and', 'are ours'])
    expect(counts.total).toBe(2)
    expect(counts.valid).toBe(2)
  })

  test('in an email signature, the label is tidied and the rest is ignored', () => {
    const line = 'Regards Priya CIN: L17110MH1973PLC019786 priya@example.com'
    const { ignoredText, numbers } = checkOne(line)
    expect(ignoredText).toEqual(['Regards Priya', 'priya@example.com'])
    expect(numbers).toHaveLength(1)
    expect(numbers[0].status).toBe('valid')
    expect(numbers[0].tidied).toEqual(['Removed the "CIN:" label'])
  })

  test.each([
    ['Infosys Ltd: L85110KA1981PLC013115;', ['Infosys Ltd']],
    ['Infosys Ltd | L85110KA1981PLC013115 | Bengaluru', ['Infosys Ltd', 'Bengaluru']],
    ['L85110KA1981PLC013115, AAA-1234', []],
    ['L85110KA1981PLC013115 ,;:| AAA-1234', []],
    ['Flat 12, MG Road, L85110KA1981PLC013115', ['Flat 12, MG Road']],
  ])('trims the ends of ignored text in "%s"', (line, ignored) => {
    expect(checkOne(line).ignoredText).toEqual(ignored)
  })

  test('checks an almost-CIN inside other text as an attempt', () => {
    const { ignoredText, numbers } = checkOne('Infosys Ltd L85110KA1981PLC01311')
    expect(ignoredText).toEqual(['Infosys Ltd'])
    expect(numbers).toHaveLength(1)
    expect(numbers[0].kind).toBe('CIN')
    expect(numbers[0].problems.map((p) => p.part)).toEqual(['Registration number'])
  })

  test('accepts an LLPIN in capitals with its hyphen', () => {
    const { ignoredText, numbers } = checkOne('Our LLP is AAA-1234')
    expect(ignoredText).toEqual(['Our LLP is'])
    expect(numbers[0].cleaned).toBe('AAA-1234')
    expect(numbers[0].status).toBe('valid')
  })

  test.each(['Our LLP is aaa-1234', 'Our LLP is AAA1234', 'Companies Act 2013'])(
    'does not read an LLPIN in "%s"',
    (line) => {
      const { numbers } = checkOne(line)
      expect(numbers).toHaveLength(1)
      expect(numbers[0].kind).toBeNull()
      expect(numbers[0].problems).toEqual([{ part: null, message: 'This is not a CIN or LLPIN.' }])
    },
  )
})

describe('suggestions (rules 3 and 18)', () => {
  test.each([
    ['O for 0', 'L1711OMH1973PLC019786', 'L17110MH1973PLC019786'],
    ['I for 1', 'LI7110MH1973PLC019786', 'L17110MH1973PLC019786'],
    ['L for 1', 'L17L10MH1973PLC019786', 'L17110MH1973PLC019786'],
    ['1 for L', 'L17110MH1973P1C019786', 'L17110MH1973PLC019786'],
    ['0 for O', 'U74999DL20090PC123456', 'U74999DL2009OPC123456'],
    ['O for 0 in an LLPIN', 'AAA-12O4', 'AAA-1204'],
  ])('%s: suggests the fix but does not apply it', (_, input, suggestion) => {
    const number = firstNumber(input)
    expect(number.suggestion).toBe(suggestion)
    expect(number.cleaned).toBe(input)
    expect(number.status).toBe('not valid')
  })

  test.each([
    ['the number is valid', 'L17110MH1973PLC019786'],
    ['the corrected number would still have a problem', 'X1711OMH1973PLC019786'],
    ['the length is wrong', 'L17110MH1973PLC01978'],
    ['1 could be I or L', 'A1A-1234'],
  ])('gives none when %s', (_, input) => {
    expect(firstNumber(input).suggestion).toBeNull()
  })

  test('says which position has a digit instead of a letter', () => {
    expect(firstNumber('L17110MH1973P1C019786').problems).toEqual([
      { part: 'Company type', message: 'Position 14 is the digit 1. It should be a letter.' },
    ])
  })
})

describe('duplicates (rule 25)', () => {
  function duplicatesOf(text) {
    const { lines } = checkList(text, 2026)
    return lines.flatMap((line) => line.numbers.map((n) => n.duplicateOf))
  }

  test('compares after tidying, points to the first line and still counts', () => {
    const text = 'L17110MH1973PLC019786\nAAA-1234\nl17110mh1973plc019786\nL17110MH1973PLC019786'
    expect(duplicatesOf(text)).toEqual([null, null, 1, 1])
    expect(checkList(text, 2026).counts).toEqual({
      total: 4, valid: 4, worthChecking: 0, notValid: 0, duplicates: 2,
    })
  })

  test('marks a repeated number that is not valid', () => {
    const text = 'L17110XX1973PLC019786\nL17110XX1973PLC019786'
    expect(duplicatesOf(text)).toEqual([null, 1])
    expect(checkList(text, 2026).counts.notValid).toBe(2)
  })

  test('marks a number repeated on the same line', () => {
    expect(duplicatesOf('AAA-1234 and AAA-1234')).toEqual([null, 1])
  })

  test('does not mark repeated ordinary text', () => {
    expect(duplicatesOf('Not a number\nNot a number')).toEqual([null, null])
  })
})

describe('lines (rules 14 and 22)', () => {
  test('skips blank lines and keeps the original line numbers', () => {
    const { counts, lines } = checkList('\nAAA-1234\r\n   \r\nAAA-7538\n\n', 2026)
    expect(lines.map((line) => line.lineNumber)).toEqual([2, 4])
    expect(lines.map((line) => line.input)).toEqual(['AAA-1234', 'AAA-7538'])
    expect(counts.total).toBe(2)
  })

  test('empty text gives no lines', () => {
    expect(checkList('', 2026)).toEqual({
      counts: { total: 0, valid: 0, worthChecking: 0, notValid: 0, duplicates: 0 },
      lines: [],
    })
  })

  test('counts each status, and a line of text as one not valid', () => {
    const text = 'AAA-1234\nL17110MH1973PTC019786\nAAA-123\nReliance Industries Limited'
    expect(checkList(text, 2026).counts).toEqual({
      total: 4, valid: 1, worthChecking: 1, notValid: 2, duplicates: 0,
    })
  })
})

describe('codes.js matches docs/cin-rules.md', () => {
  // Returns the lines under one "## " heading.
  function section(heading) {
    const rules = readFileSync('docs/cin-rules.md', 'utf8').replaceAll('\r', '')
    return rules.split(`## ${heading}\n`)[1].split('\n\n')[0].split('\n')
  }

  test('has the same 47 state codes and names, and nothing extra', () => {
    const expected = {}
    for (const line of section('State codes')) {
      // One line can hold several codes: "DL, DC Delhi"
      const [, codes, name] = line.match(/^([A-Z]{2}(?:, [A-Z]{2})*) (.+)$/)
      for (const code of codes.split(', ')) expected[code] = name
    }
    expect(Object.keys(expected)).toHaveLength(47)
    expect(stateNames).toEqual(expected)
  })

  test('has the same 12 company types and names, and nothing extra', () => {
    const expected = {}
    for (const line of section('Company types')) {
      const [, code, name] = line.match(/^([A-Z]{3}) +(.+)$/)
      expected[code] = name
    }
    expected.FLC = 'Public company' // rule 21: users see only this
    expect(Object.keys(expected)).toHaveLength(12)
    expect(companyTypes).toEqual(expected)
  })
})
