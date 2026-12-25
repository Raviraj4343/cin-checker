# CIN checker

A web page that checks pasted CINs and LLPINs, one per line. No backend.
The author explains every file in a live interview, so keep the code simple.

## Stack and commands
React, Vite, JavaScript, plain CSS, Vitest. No UI library.
- `npm install` once, then `npm run dev` to run
- `npm test` to test
- `npm run build` to build

## Rules for Claude
- Never commit or push. The user reads all changes and commits them.
- `docs/cin-rules.md` is the source of truth. If code and rules disagree,
  stop and ask. Do not change either one quietly.
- All format logic stays in `src/lib`, with no React in it.
  Components only display results.
- Never change a test just to make it pass.
- Run the tests before saying a task is done.

## Files in src/lib
- `codes.js`: state and company type tables, private types
- `findNumbers.js`: tidies a line, finds the numbers, notes ignored text
- `checkCin.js`: checks one CIN, part by part
- `checkLlpin.js`: checks one LLPIN
- `checkLine.js`: checks one line, spots PAN, GSTIN, DIN and FCRN
- `checkList.js`: splits lines, calls checkLine, marks duplicates, counts

## Result shapes
`checkList(text, currentYear)` returns:
```js
{ counts: { total, valid, worthChecking, notValid, duplicates },
  lines: [] }                // one checkLine result per non-blank line
```
`checkLine(line, lineNumber, currentYear)` returns:
```js
{ lineNumber, input, ignoredText: [],
  numbers: [{                // always at least one
    cleaned,                 // or null, see below
    kind,                    // "CIN", "LLPIN" or null
    status,                  // "valid", "worth checking" or "not valid"
    problems: [{ part, message }],
    warnings: [], tidied: [],  // lists of strings
    suggestion,              // corrected number or null
    duplicateOf,             // first line number or null, set by checkList
    details: { listing, industryCode, state, year, companyType, registration }
  }] }
```
- Any problem: "not valid". Else any warning: "worth checking". Else "valid".
- Counts are of numbers, not lines. Duplicates keep their status and still count.
- If a line has no CIN or LLPIN, `cleaned` and `details` are null.
- In a CIN, an unreadable part is null in `details`; the page shows "Could not read".
- In an LLPIN, `industryCode` and `registration` are null and are not shown.
- `App.jsx` reads the year from the clock and passes it in. Tests pass 2026.
