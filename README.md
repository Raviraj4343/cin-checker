"# cin-checker" 

## Known limits
- Inside other text, anything shaped like AAA-1234 is read as an LLPIN.
  "ISO-9001" will match.
- If a CIN has the wrong length and a typo hides where its parts end, only the
  total length is reported. In "L1711OMH1973PLC01978", the letter O is not
  mentioned until the length is fixed.
