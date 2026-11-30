# Low-code build: Google Sheets "Smart Campus A-101 (low-code)"

Builder: Google Sheets on a free personal Google account (no paid plan, no add-ons, no Apps Script).
The spreadsheet is private ("Restricted": only the owner can open it). This folder holds what the
free plan lets me export:

| File | What it is |
| --- | --- |
| `smart-campus-a101-lowcode.xlsx` | File > Download > Microsoft Excel (.xlsx) of the whole spreadsheet (sheets `Check` and `Bookings`), downloaded on 30 November 2026 after T1-T8 |
| `bookings.csv` | The fixed data of the `Bookings` sheet (B1, B2), the same rows as in the export |
| `formulas.md` | This file: every formula exactly as typed in the sheet |

The account's locale is Russian, so the sheet's own formulas use `;` between arguments and Sheets
displays the function names in Russian (`ЕСЛИ` for `IF`). The `.xlsx` export converts them to `,`.

## Sheet `Bookings` (the data; a check never writes here)

| | A `id` | B `start` | C `end` | D `label` | E `startMin` | F `endMin` |
| --- | --- | --- | --- | --- | --- | --- |
| 2 | B1 | 10:00 | 11:00 | B1 10:00-11:00 | `=ROUND(B2*1440)` | `=ROUND(C2*1440)` |
| 3 | B2 | 14:00 | 15:00 | B2 14:00-15:00 | `=ROUND(B3*1440)` | `=ROUND(C3*1440)` |

## Sheet `Check` (inputs, helpers, outputs)

| Cell | Field | Content |
| --- | --- | --- |
| B2 | `start` | a time typed as `11:30` |
| B3 | `durationMinutes` | a number typed as `60` (no validation on purpose: rule 1 must handle bad input) |
| B4 | `roomBlocked` | drop-down (data validation) with `no` / `yes`, "reject input" for anything else |
| B5 | `now` | a time typed as `09:00` |
| E2 | helper `startMin` | `=IF(ISNUMBER(B2);ROUND(B2*1440);"")` |
| E3 | helper `endMin` | `=IF(AND(ISNUMBER(B2);ISNUMBER(B3));ROUND(B2*1440)+B3;"")` |
| E4 | helper `nowMin` | `=IF(ISNUMBER(B5);ROUND(B5*1440);"")` |
| E5 | helper `overlapLabel` (added while debugging T2) | `=IFERROR(INDEX(FILTER(Bookings!D2:D3;(E2<Bookings!F2:F3)*(E3>Bookings!E2:E3));1);"")` |
| B7 | `isAvailable` | `=IF(B8="available";"TRUE";"FALSE")` |
| B8 | `reasonCode` (the rules, README 3.3 order) | see below |
| B9 | `message` | see below |

B8, `reasonCode`:

```text
=IF(OR(E2="";E3="";E4="");"invalid_time";IF(OR(B3<>INT(B3);B3<=0;E3>1440);"invalid_time";IF(E2<=E4;"past_time";IF(B3>120;"too_long";IF(B4="yes";"room_blocked";IF(SUMPRODUCT((E2<Bookings!F2:F3)*(E3>Bookings!E2:E3))>0;"overlap";"available"))))))
```

B9, `message` (final version, after the T2 fix):

```text
=SWITCH(B8;"invalid_time";"Enter a start time HH:MM and a whole duration from 1 to 120 minutes that ends by 24:00.";"past_time";"Choose a start time later than now ("&IFERROR(TEXT(B5;"hh:mm");B5)&").";"too_long";"A booking can last at most 120 minutes.";"room_blocked";"Room A-101 is blocked.";"overlap";"Overlaps the booking "&E5&".";"available";"Room A-101 is available "&IFERROR(TEXT(B2;"hh:mm")&"-"&TEXT(B2+B3/1440;"hh:mm");"")&".")
```

The first version of B9 had `INDEX(FILTER(...);1)` inline in the `overlap` branch. Inside `SWITCH` it
came back empty, so T2 showed "Overlaps the booking ." (`evidence/lowcode-T2-before-fix.jpg`). The
same FILTER in a plain cell worked, so it moved to the helper E5.

## Known export loss

In the `.xlsx`, cell E5 is written as `__xludf.DUMMYFUNCTION("IFERROR(INDEX(FILTER(...`: Excel has no
Google-style `FILTER` in that file format, so outside Google Sheets the overlap label keeps only its
last cached value. The other formulas export as plain Excel formulas.
