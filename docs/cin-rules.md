# CIN and LLPIN rules

## CIN: 21 characters
Position 1      Listing        L = listed, U = unlisted
Position 2-6    Industry code  5 digits
Position 7-8    State code     2 letters, see list
Position 9-12   Year           4 digits, year of incorporation
Position 13-15  Company type   3 letters, see list
Position 16-21  Registration   6 digits, leading zeros are normal

There is no check digit. A well-formed CIN may still not exist.

## LLPIN: 3 letters, hyphen, 4 digits (AAA-1234)
It tells you only that this is an LLP.
It holds no state, year, listing status or type.

## Company types
PTC  Private limited company
PLC  Public limited company
OPC  One person company
NPL  Not-for-profit company (Section 8)
GOI  Central government company
SGC  State government company
FTC  Private company, subsidiary of a foreign company
FLC  Public company (sources disagree on the rest)
GAP  Public company limited by guarantee
GAT  Private company limited by guarantee
ULL  Public company with unlimited liability
ULT  Private company with unlimited liability

## State codes
AN Andaman and Nicobar Islands
AP Andhra Pradesh
AR Arunachal Pradesh
AS Assam
BR Bihar
CH Chandigarh
CT Chhattisgarh
DN Dadra and Nagar Haveli
DD Daman and Diu
DL, DC Delhi
GA Goa
GJ Gujarat
HR Haryana
HP Himachal Pradesh
JK Jammu and Kashmir
JH Jharkhand
KA Karnataka
KL Kerala
LH Ladakh
LD Lakshadweep
MP Madhya Pradesh
MH, PN, MR, ME Maharashtra
MN Manipur
ML Meghalaya
MZ Mizoram
NL Nagaland
OD, OR Odisha
PY Puducherry
PB Punjab
RJ Rajasthan
SK Sikkim
TN, TZ Tamil Nadu
TS, TG Telangana
TR Tripura
UP, UW Uttar Pradesh
UT, UR Uttarakhand
WB, WR West Bengal

## Decisions
1. Valid means the format is right. It does not prove the company exists.
2. Tidy harmless things and say so: lower case, spaces, odd dashes,
   a "CIN:" label, a comma at the end, a missing LLPIN hyphen.
3. Never swap O for 0 or I for 1 silently. Mark it not valid and suggest the fix.
4. Report every problem, not only the first one.
5. If the length is wrong, name the part that is too short or too long.
6. Year must be from 1850 to the current year. Read the year from the clock.
7. L with a private type (PTC, OPC, FTC, GAT, ULT) is well formed but odd.
   Show "worth checking", not "not valid".
8. A registration number of 000000 is also "worth checking".
9. An OPC with a year before 2014 is fine. A company can convert later
   and keep its original year.
10. Show the industry code as digits only. Do not name the industry.
11. For an LLP, say "Not in an LLPIN" for state and year. Never leave a blank.
12. If it looks like a PAN, GSTIN, DIN or FCRN, say which one it looks like.
13. Text with no digits is not a CIN attempt. Say it is not a CIN or LLPIN.
14. Never drop a line silently.
15. If a line holds one or more complete CINs or LLPINs plus other text (a company
    name, a label, an email signature), check each number and show which text was
    ignored.
16. In a long mix of letters and digits that is almost a CIN, check it as an
    attempt and report its problems, even inside other text.
17. Inside other text, accept an LLPIN only in capitals and with its hyphen
    (AAA-1234). Alone on a line, the tidying in rule 2 applies in full.
18. Rule 3 also covers L and 1. Show a suggestion only if the corrected number
    has no problems. Never apply it automatically.
19. Text that has digits but is not a CIN or LLPIN attempt, such as
    "Flat 12, MG Road", gets the same message as rule 13.
20. A "CIN:" or "LLPIN:" label counts as tidied. All other extra text counts as
    ignored.
21. Show FLC to users as "Public company" only.
22. Skip blank lines without a message. This is the only exception to rule 14.
    Keep the original line numbers for the other lines.
23. For an LLP, listing says "Not applicable to an LLP" and type says
    "Limited liability partnership". State and year follow rule 11.
24. For an unknown state code, say "not a state code we know". It is not valid.
25. Mark a number that appears more than once in the paste.
26. Write each message as short sentences: what is there, then what it should
    be. Never join the two with a comma. For example: "The first letter is X.
    It should be L or U."
27. If the length is wrong, give the total length, then the part: "This CIN has
    20 characters. It needs 21. The registration number has 5 digits. It needs
    6." If two wrong parts still add up to 21, name only the parts.
28. If the length is wrong and the parts cannot be found, give the total length
    and add "Fix the length first, then check again. There may be other
    problems." This is the only exception to rule 4.
29. If the year is out of range, still show it in the details.
30. For a line with no CIN or LLPIN, show no cleaned number, no details and no
    ignored text. The problem belongs to the whole line, not to one part.
31. Remove spaces, commas, semicolons, colons and | from the ends of ignored
    text. If nothing is left, drop it.
32. A number repeated on the same line is also a duplicate. Mark repeated
    numbers that are not valid too, but not repeated ordinary text.
33. A line with only spaces counts as blank.
34. A warning says what is odd, then what to do. For rule 7: "This CIN says the
    company is listed, but its type is private. Check it against the original
    document." For rule 8: "The registration number is all zeros. Check it
    against the original document."
