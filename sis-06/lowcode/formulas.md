# Club Night Seats — low-code configuration (Google Sheets)

Spreadsheet "Club Night Seats (low-code, SIS 06)" in my own Google Drive, free personal Google
account, sharing **Restricted** (owner only). Two sheets, formulas only: no Apps Script, no add-ons,
no `IMPORT*` functions, no linked Google Form.

The sheet's locale is Russian, so arguments are separated by `;` and Sheets shows the function
names in Russian (`ЕСЛИ`, `ВПР`, `СУММЕСЛИМН` …). Below is every formula exactly as it was typed,
in English names (Sheets translates them on entry).

## Sheet `Events` (sample data from report §2.3)

| | A Code | B Title | C Capacity | D Seats left |
| --- | --- | --- | --- | --- |
| 1 | Code | Title | Capacity | Seats left |
| 2 | E1 | Board Games Night | 10 | `=C2-SUMIFS(Requests!$C$2:$C$28;Requests!$B$2:$B$28;A2;Requests!$D$2:$D$28;"confirmed")` |
| 3 | E2 | Robotics Demo | 5 | same, with row 3 |
| 4 | E3 | Chess Workshop | 3 | same, with row 4 |

## Sheet `Requests` (inputs A-C, outputs D-G)

One row is one request; typing a row is the "submit". Row 2 is the seeded reservation
(Dana Seed, E3, 2). The formulas of row 2 were filled down to row 28 with the fill handle, so every
row looks only at the rows above it.

| Column | Role | Row 2 formula (rows 3-28 are the same, shifted) |
| --- | --- | --- |
| A Name | input | typed |
| B Event | input | typed, `E1` / `E2` / `E3` |
| C Seats | input | typed |
| D Status | rules R1-R6 | see below |
| E Message | output | see below |
| F Seats left | output | `=IF(OR(D2="";D2="unknown_event");"";VLOOKUP(B2;Events!$A$2:$C$4;3;0)-SUMIFS(C$1:C2;B$1:B2;B2;D$1:D2;"confirmed"))` |
| G Event title | helper for E | `=IFERROR(VLOOKUP(B2;Events!$A$2:$B$4;2;0);"")` |

`D2` (status; R1 → R6, the first failing rule wins):

```text
=IF(AND(A2="";B2="";C2="");"";
 IF(OR(LEN(TRIM(A2))<2;LEN(TRIM(A2))>40);"invalid_name";
 IF(SUMPRODUCT(EXACT(Events!$A$2:$A$4;B2)*1)=0;"unknown_event";
 IF(NOT(IF(ISNUMBER(C2);AND(C2=INT(C2);C2>=1;C2<=4);1=0));"invalid_seats";
 IF(SUMPRODUCT((LOWER(TRIM(A$1:A1))=LOWER(TRIM(A2)))*(B$1:B1=B2)*(D$1:D1="confirmed"))>0;"duplicate";
 IF(C2>VLOOKUP(B2;Events!$A$2:$C$4;3;0)-SUMIFS(C$1:C1;B$1:B1;B2;D$1:D1;"confirmed");"not_enough_seats";
 "confirmed"))))))
```

(typed as one line; the line breaks here are only for reading)

`E2` (message, exact sentences of the contract):

```text
=IF(D2="";"";SWITCH(D2;
 "confirmed";"Reserved "&C2&IF(C2=1;" seat";" seats")&" for "&TRIM(A2)&" at "&G2&". Seats left: "&F2&".";
 "invalid_name";"Enter a name of 2 to 40 characters.";
 "unknown_event";"Choose an event from the list.";
 "invalid_seats";"Choose 1 to 4 seats.";
 "duplicate";TRIM(A2)&" already has a reservation for "&G2&".";
 "not_enough_seats";"Only "&F2&IF(F2=1;" seat";" seats")&" left for "&G2&".";
 ""))
```

## Why `1=0` and `IF(ISNUMBER(…);AND(…))`

Sheets' `AND` evaluates every argument, so `AND(ISNUMBER(C2);C2=INT(C2))` returns an error for a
text value instead of FALSE. The nested `IF` checks the type first. `1=0` is FALSE without typing a
locale-specific `FALSE`/`ЛОЖЬ`.

## Export

The `.xlsx` / `.csv` download (File → Download) was not made by the assistant: a file download
needs the owner's explicit approval. This file, typed from the same text that was entered into the
cells, is the configuration export; the screenshots `evidence/lowcode-*.jpg|png` show the sheet
working. See `README.md`.
