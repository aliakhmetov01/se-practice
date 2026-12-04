# SIS #06 — Report

**Name:** Ali Akhmetov
**Group:** monday 16:00-19:00
**Date:** 2026-11-30

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Application (name, and what it does in one line) | Club Night Seats: a student club lists its upcoming events and members reserve seats for them (fictional club, fictional names) |
| The feature (one line) | Reserve 1 to 4 seats for one event: confirm and show the seats left, or refuse an invalid, duplicate or over-capacity request with one clear message and store nothing |
| Starting version (`new`, or the commit hash of the unchanged starting version) | new (first commit `8f66f16`: only the provided SIS files) |
| Code-based stack (language, framework) | JavaScript (ES modules), plain HTML and CSS, no framework and no third-party packages; tests with Node's built-in `node:test` |
| Low-code platform and plan | Google Sheets, free personal Google account (formulas and data validation only, no Apps Script, no add-ons) |
| Assistant (tool) | Claude Code (desktop app, Code tab): main session, plus a read-only Explore sub-agent for the review |
| Exact model (with its version, or `not displayed`) | claude-opus-5-5 (main session, build); claude-sonnet-5-5 (the read-only reviewer) |
| Environment (OS, browser, editor, runtime versions) | Windows 11 Pro 10.0.26200; the Claude desktop app's built-in browser (Chromium) and Microsoft Edge 158; Node v24.19.0; Python 3.13.9 (for `http.server`); git 2.52.0 |

---

## 2. Task 1 — baseline and requirements

### 2.1 User, problem, feature and scope

<!-- 150-250 words: who uses it, what problem it solves, what the feature does, what is in scope
     and what is out of scope. Write below this line -->

The user is a member of a student club (all names and events here are fictional) who wants to come to a club event, alone or with up to three friends. Today the organiser collects seat requests in a group chat and counts them by hand, so events get overbooked, some people reserve twice, and nobody is told clearly why a request was refused.

The application, Club Night Seats, lists the club's upcoming events with their capacity. The one feature built here is **reserve seats for an event**: the user types a name, picks an event and enters the number of seats, from 1 to 4. The feature checks the request against the rules in section 2.3. It either confirms the request, stores the reservation and shows how many seats are left, or refuses it with one clear message and changes nothing.

In scope: the three sample events, one seeded reservation, the input checks (name, event, seats), the duplicate check (one reservation per name per event), the capacity check, the confirmation and error messages, and the seats-left number for each event.

Out of scope: accounts and login, cancelling or editing a reservation, payments, e-mail or other notifications, waiting lists, more than one club, real student names or contact details, and keeping reservations after a page reload in the code version (a reload returns to the sample data).

### 2.2 Acceptance criteria

Four to six, AC1–AC6. **Kind:** `normal`, `invalid input` or `failure`. At least one `invalid input`
and one `failure`.

| ID | Observable criterion | Kind | How I check it |
| --- | --- | --- | --- |
| AC1 | Ainur Test asks for 2 seats at Board Games Night (capacity 10, empty): the page shows "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8." and the event's seats left change from 10 to 8 | normal | T1 |
| AC2 | A request for 4 seats (the maximum) on an event with 5 left is confirmed and the seats left drop to 1 | normal | T2 |
| AC3 | Seats of 0, 5 or 2.5 show "Choose 1 to 4 seats."; a name that is empty or only spaces shows "Enter a name of 2 to 40 characters."; in both cases the seats left do not change and nothing is stored | invalid input | T3, T4, T5, T6 |
| AC4 | The same name (spaces around it and letter case ignored) reserving the same event a second time shows "Ainur Test already has a reservation for Board Games Night." and the seats left stay where the first request left them | failure | T7 |
| AC5 | A request for more seats than are left (2 seats at Chess Workshop, where 1 is left) shows "Only 1 seat left for Chess Workshop." and nothing is stored | failure | T8 |

### 2.3 Feature contract

| Part | Specification |
| --- | --- |
| Inputs (types, allowed ranges) | `name`: text, trimmed of spaces at both ends, 2 to 40 characters. `event`: an event code from the list, `E1`, `E2` or `E3`. `seats`: a whole number from 1 to 4 (empty, text, `2.5`, `0` and `5` are not allowed) |
| Outputs | `status`: one of `confirmed`, `invalid_name`, `unknown_event`, `invalid_seats`, `duplicate`, `not_enough_seats`; `message`: the exact sentence below; `seats left`: the chosen event's free seats after the request (empty for `unknown_event`). A confirmed request is stored as a reservation; every other status stores nothing |
| Rules | Checked in this order, the first one that fails decides. R1 the trimmed name has 2-40 characters, else `invalid_name`. R2 the event code is in the list, else `unknown_event`. R3 seats is a whole number 1-4, else `invalid_seats`. R4 no stored reservation for the same event has the same name (trimmed, case-insensitive), else `duplicate`. R5 seats is not more than the seats left (capacity minus the seats of the stored reservations for that event), else `not_enough_seats`. R6 otherwise `confirmed`: the reservation is stored and the seats left go down by `seats`. Sample data: E1 Board Games Night, capacity 10; E2 Robotics Demo, capacity 5; E3 Chess Workshop, capacity 3; one stored reservation: Dana Seed, E3, 2 seats (so E3 has 1 seat left) |
| Error feedback | `invalid_name`: "Enter a name of 2 to 40 characters." · `unknown_event`: "Choose an event from the list." · `invalid_seats`: "Choose 1 to 4 seats." · `duplicate`: "<name> already has a reservation for <event title>." · `not_enough_seats`: "Only <n> seat(s) left for <event title>." (1 seat, 2 seats) · `confirmed`: "Reserved <seats> seat(s) for <name> at <event title>. Seats left: <n>." `<name>` is the trimmed name as typed |

Example data, at least three rows:

| # | Input | Expected result |
| --- | --- | --- |
| 1 | name `Ainur Test`, event `E1`, seats `2` | `confirmed` · "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8." · seats left 8 |
| 2 | name `Bolat Test`, event `E2`, seats `5` | `invalid_seats` · "Choose 1 to 4 seats." · seats left 5, nothing stored |
| 3 | name `Chen Test`, event `E3`, seats `2` | `not_enough_seats` · "Only 1 seat left for Chess Workshop." · seats left 1, nothing stored |
| 4 | name ` dana seed ` (spaces, lower case), event `E3`, seats `1` | `duplicate` · "dana seed already has a reservation for Chess Workshop." · seats left 1, nothing stored |

---

## 3. Task 2 — code-based implementation

### 3.1 Structure

The file in `code/` for each part (add the function name if you like: `code/logic.js: decide`).

| Part | File in `code/` | What it does |
| --- | --- | --- |
| Input validation | `code/src/validate.js: validateRequest` | rules R1-R3: trims the name and counts its characters (2-40), checks the event code against the list, accepts seats only as plain digits 1-4; returns a clean request or the first error status |
| Core logic | `code/src/logic.js: reserve, seatsLeft` | rules R4-R6: duplicate check (trimmed, case-insensitive), capacity check, and a new store with the reservation added; a rejected request returns the same store object, so nothing is stored |
| User-facing output | `code/src/render.js: messageFor, showResult, showEvents` | turns a status into the exact contract sentence (with 1 seat / 2 seats) and puts it on the page with `textContent` only; redraws the seats-left table and the reservation list |

`code/src/app.js` only wires the form to these three; `code/src/data.js` holds the sample data;
`code/test/cases.test.js` runs T1-T8 through validation, logic and output with Node's built-in test
runner (no packages).

### 3.2 Build and run

The commands, exactly as in `code/README.md`:

```text
python -m http.server 8000 --bind 127.0.0.1
# then open http://127.0.0.1:8000/ in a browser

npm test
# or, without npm: node --test
```

### 3.3 Demonstration

<!-- Name the screenshot(s) in evidence/ (code-....png) and say what each shows. Write below this line -->

All screenshots are of my own page on `localhost:8000`, taken in the Claude desktop app's built-in
browser on 30 November 2026:

- `evidence/code-T1.jpg`: T1, "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8.", the Events table shows E1 = 8.
- `evidence/code-T7.jpg`: T7, the second click on Reserve with the same values: "Ainur Test already has a reservation for Board Games Night.", E1 still 8.
- `evidence/code-T3.jpg`, `evidence/code-T6.jpg`: seats 5 and 2.5 rejected with "Choose 1 to 4 seats.", nothing stored.
- `evidence/code-T8.jpg`: "Only 1 seat left for Chess Workshop.", E3 still 1.
- `evidence/code-dast-xss.jpg`: the DAST run, the name `<img src=x onerror=alert(1)>` shown as plain text, no image element created.

### 3.4 AI prompts, edits and my own decisions

**Kind:** `prompt` (what you asked), `edit` (a substantive change to the AI's output) or `decision`
(a choice you made yourself). At least three rows, at least one `prompt` and one `decision`.

| # | Kind | What | Why |
| --- | --- | --- | --- |
| 1 | prompt | To Claude Code (claude-opus-5-5): "do the whole SIS for me" with the README and the handout; the session then built `code/` from the contract in report §2.3 only, with validation, logic and output in three files | the README asks for the three parts apart, and the contract was committed before the build (`0c777ab` before `5900325`) |
| 2 | decision | Plain HTML + JavaScript ES modules, no framework and no npm packages; tests with `node:test` | nothing to install and nothing for SCA to flag; the page runs from Python's built-in server |
| 3 | decision | Output only through `textContent` / `createElement`, never `innerHTML` | a name is free text typed by the user; checked later by SAST (grep) and DAST (`code-dast-xss.jpg`) |
| 4 | edit | `package.json` test script changed from `node --test test/` to `node --test` | on Node 24 the first form failed ("test failed" for a module named `test`); the second finds `test/*.test.js` itself, 11/11 passed |
| 5 | decision | After the review, seats must be plain digits (`/^\d+$/`): `4.0`, `1e0`, `+3` and `0x2` are invalid | the contract says "a whole number"; I read that as what a person types, not what JavaScript's `Number()` can parse (finding 1) |
| 6 | decision | Name length counted in characters (`Array.from(name).length`), not UTF-16 units; combining marks still count separately | "2 to 40 characters" in the contract means what a user sees; full grapheme counting (`Intl.Segmenter`) was left out as more than this feature needs (finding 2) |

---

## 4. Task 3 — low-code implementation

### 4.1 Platform

| | |
| --- | --- |
| Platform | Google Sheets (docs.google.com, in the browser), spreadsheet "Club Night Seats (low-code, SIS 06)" with sheets `Events` and `Requests` |
| Plan (`free` and its name) | free (free personal Google account) |
| Built-in AI used? (`no` / `yes`: what it generated) | no: Gemini in Sheets was not opened; the sheet was built by Claude Code driving the browser (section 11.3) |
| Export in `lowcode/` (the file names, or `none`: see `lowcode/README.md`) | `lowcode/formulas.md` (every value and formula of both sheets, as typed) and `lowcode/README.md` (why there is no `.xlsx`: the download needed my approval and was not made in the session) |

### 4.2 Configuration

How each part of the contract (§2.3) is configured in the builder.

| Part | How I configured it |
| --- | --- |
| Inputs | Sheet `Requests`, one row per request: A Name, B Event (code E1/E2/E3), C Seats. Typing the three cells of a new row is the "submit" |
| Rules | Column D (Status), one nested `IF` per row: R1 `LEN(TRIM(A))` 2-40, R2 `EXACT` against `Events!A2:A4`, R3 `ISNUMBER` + `INT` + 1-4, R4 `SUMPRODUCT` over the rows above (same trimmed lower-case name, same event, status `confirmed`), R5 seats against capacity minus confirmed seats above, R6 `confirmed` |
| Outputs | D Status (the same six codes as the code), E Message (`SWITCH` on the status with the exact contract sentences and seat/seats), F Seats left for that event after the row; `Events!D2:D4` shows seats left per event |
| Sample data | `Events`: E1 Board Games Night 10, E2 Robotics Demo 5, E3 Chess Workshop 3. `Requests` row 2: Dana Seed, E3, 2 (status `confirmed`, so E3 shows 1 left) |
| Expressions | All in `lowcode/formulas.md`; e.g. `D2 =IF(AND(A2="";B2="";C2="");"";IF(OR(LEN(TRIM(A2))<2;LEN(TRIM(A2))>40);"invalid_name";IF(SUMPRODUCT(EXACT(Events!$A$2:$A$4;B2)*1)=0;"unknown_event";…)))`, `F2 =IF(OR(D2="";D2="unknown_event");"";VLOOKUP(B2;Events!$A$2:$C$4;3;0)-SUMIFS(C$1:C2;B$1:B2;B2;D$1:D2;"confirmed"))`; row 2 filled down to row 28. No scripts |

### 4.3 Restrictions and workarounds

| Restriction | Workaround |
| --- | --- |
| No "Reserve" button or submit step without Apps Script (kept out to stay low-code); the outputs recalculate while a row is still half typed, so after typing only the name the row showed `unknown_event` for a moment (seen during T1) | Each row is one request; the result is read only after all three cells are filled and the sheet has recalculated (1-2 s). A Google Form in front would add a submit step but was not built |
| The sheet's locale is Russian: `2.5` typed into Seats became the date 02.05.2026 (formula bar), not a number | T6 still gives `invalid_seats`, because the date's serial number is above 4. The decimal written the locale's way, `2,5`, was also tried (DAST row 7.2): `invalid_seats` |
| `AND` evaluates all its arguments, so `AND(ISNUMBER(C2);C2=INT(C2))` errors for text instead of returning FALSE | Nested `IF(ISNUMBER(C2);AND(…);1=0)` |
| No way to protect the formula cells from the person who types the inputs: in testing, one click landed on `F3` and replaced its formula, and the row showed `FALSE` as seats left | Restored the formula and checked it against `F4`; a protected range (Data → Protect) would prevent it, not set up |
| The assistant's browser tool could only type into a cell after a double-click (edit mode); typing into a selected cell or the formula bar did nothing | Every value was entered by double-click, type, Enter |
| No file export without a download, which needed my explicit approval | `lowcode/formulas.md` lists the full configuration; the `.xlsx` can be added later from File → Download |

### 4.4 Incomplete, mocked or simulated

<!-- Everything in the low-code version that is incomplete, mocked or simulated, clearly labelled.
     "None" only if it is true. Write below this line -->

Nothing is mocked or simulated: every low-code result in section 5 was calculated by the sheet's
own formulas and read from the screen. **Incomplete:** (1) there is no submit step or form, only
typed rows (4.3); (2) the event column has no drop-down, so a wrong code is caught by the formula
(`unknown_event`) instead of being prevented; (3) no `.xlsx` export is in the repository, only
`formulas.md`; (4) the low-code version is not protected against someone editing the formula
cells.

---

## 5. Task 4 — common test suite

At least eight cases, T1–T8, written **before** either version was built. **Category:** `normal`,
`boundary`, `invalid`, `repeated`, `error`, every one at least once. **Verdict:** `PASS`, `FAIL`,
`SIMULATED` or `NOT RUN`. A simulated result is never `PASS`.

| ID | Category | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | normal | Ainur Test · E1 · 2 | `confirmed` · "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8." · E1 left 8 | "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8."; Events table E1 = 8; list: Dana Seed, Ainur Test (`code-T1.jpg`) | PASS | Row 3: `confirmed` · "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8." · F3 = 8 (`lowcode-T1.jpg`) | PASS |
| T2 | boundary (last allowed seats value) | Bolat Test · E2 · 4 | `confirmed` · "Reserved 4 seats for Bolat Test at Robotics Demo. Seats left: 1." · E2 left 1 | "Reserved 4 seats for Bolat Test at Robotics Demo. Seats left: 1."; E2 = 1 | PASS | `confirmed` · "Reserved 4 seats for Bolat Test at Robotics Demo. Seats left: 1." · F3 = 1 (`lowcode-T2.png`) | PASS |
| T3 | boundary (one past the last) | Bolat Test · E2 · 5 | `invalid_seats` · "Choose 1 to 4 seats." · E2 left 5, nothing stored | "Choose 1 to 4 seats."; E2 = 5; list still only Dana Seed (`code-T3.jpg`) | PASS | `invalid_seats` · "Choose 1 to 4 seats." · F3 = 5 (`lowcode-T3.png`) | PASS |
| T4 | boundary (one below the first) | Bolat Test · E2 · 0 | `invalid_seats` · "Choose 1 to 4 seats." · E2 left 5, nothing stored | "Choose 1 to 4 seats."; E2 = 5; nothing added | PASS | `invalid_seats` · "Choose 1 to 4 seats." · F3 = 5; `Events!D3` = 5 (`lowcode-T4.png`) | PASS |
| T5 | invalid (empty name) | name of three spaces · E1 · 2 | `invalid_name` · "Enter a name of 2 to 40 characters." · E1 left 10, nothing stored | name field `"   "`, `data-status` `invalid_name`, "Enter a name of 2 to 40 characters."; E1 = 10; 1 reservation | PASS | `invalid_name` · "Enter a name of 2 to 40 characters." · F3 = 10; `LEN(A3)` = 3 in H3, so the spaces were kept (`lowcode-T5.png`) | PASS |
| T6 | invalid (not a whole number) | Erlan Test · E1 · 2.5 | `invalid_seats` · "Choose 1 to 4 seats." · E1 left 10, nothing stored | `invalid_seats` · "Choose 1 to 4 seats."; E1 = 10; 1 reservation (`code-T6.jpg`) | PASS | `invalid_seats` · "Choose 1 to 4 seats." · F3 = 10 (`lowcode-T6.png`). The cell stored `2.5` as the date 02.05.2026 (locale), so it was rejected as a number above 4, not as a fraction (4.3) | PASS |
| T7 | repeated (same request twice) | Ainur Test · E1 · 2, submitted twice in a row | 1st: `confirmed`, E1 left 8. 2nd: `duplicate` · "Ainur Test already has a reservation for Board Games Night." · E1 still 8, one reservation stored | 1st click as T1; 2nd click: "Ainur Test already has a reservation for Board Games Night."; E1 = 8; list unchanged, 2 entries (seed + 1) (`code-T7.jpg`) | PASS | Row 3 `confirmed`, row 4 `duplicate` · "Ainur Test already has a reservation for Board Games Night." · F4 = 8; `Events!D2` = 8 (`lowcode-T7.jpg`) | PASS |
| T8 | error (not enough seats) | Chen Test · E3 · 2 (E3 has 1 left after the seed) | `not_enough_seats` · "Only 1 seat left for Chess Workshop." · E3 left 1, nothing stored | `not_enough_seats` · "Only 1 seat left for Chess Workshop."; E3 = 1; list only Dana Seed (`code-T8.jpg`) | PASS | `not_enough_seats` · "Only 1 seat left for Chess Workshop." · F3 = 1 (`lowcode-T8.jpg`) | PASS |

Every case starts from the sample data of section 2.3: E1 has 10 seats left, E2 has 5, E3 has 1 after Dana Seed's 2 seats. Code-based: reload the page before each case. Low-code: clear the request rows below the seed row before each case.

How the cases were run, 30 November 2026: code side in the browser on my own page (Python server
on 127.0.0.1:8000), typing into the fields and clicking **Reserve** for each case. After the two
fixes of section 6, all eight were run again on the fixed code with the same inputs (filled and
submitted through the form by a script in the page): same messages and seats-left numbers as
above, and `npm test` gave 13/13. Low-code side: typing each case's values into `Requests!A3:C3`
(and row 4 for T7) and reading columns D-F after the sheet had recalculated; one screenshot per
case in `evidence/lowcode-T*`. The automated `code/test/cases.test.js` runs the same eight cases
through validation, logic and output.

---

## 6. Task 5 — agentic code review

### 6.1 The review

How you made sure the assistant made no automatic changes, and what it was given:

<!-- Write below this line -->

The reviewer was a Claude Code **Explore** sub-agent on **claude-sonnet-5-5**, a different model
from the one that wrote the code (claude-opus-5-5). The Explore agent type has no Edit or Write
tool, so it could only read and search. It was given the folder path, the file list and the
contract, nothing else. `git status --porcelain sis-06/code` was empty before the review (after
commit `1020432`) and still empty afterwards; the only untracked files then were my own new
`lowcode/` notes, written by the main session while the review ran. It ran 18:59:42-19:01:04.

What you sent, exactly:

```text
You are reviewing a small JavaScript feature for a university assignment. This is a READ-ONLY review: do not modify, edit, create, delete or move any file, do not run git commands that change anything, and do not install packages. Only read the files and report.

Folder: C:\Users\alyok\se-practice-sis06\sis-06\code
Files: index.html, style.css, package.json, README.md, src/data.js, src/validate.js, src/logic.js, src/render.js, src/app.js, test/cases.test.js

The feature contract (from report section 2.3): a user types a name, picks an event (E1, E2, E3) and enters seats. Rules in order, first failure wins: R1 trimmed name 2-40 characters else invalid_name; R2 event code in the list else unknown_event; R3 seats is a whole number 1-4 else invalid_seats; R4 no stored reservation for the same event with the same name (trimmed, case-insensitive) else duplicate; R5 seats not more than seats left else not_enough_seats; R6 otherwise confirmed, the reservation is stored and seats left go down. A rejected request stores nothing. Messages: "Enter a name of 2 to 40 characters.", "Choose an event from the list.", "Choose 1 to 4 seats.", "<name> already has a reservation for <event title>.", "Only <n> seat(s) left for <event title>.", "Reserved <seats> seat(s) for <name> at <event title>. Seats left: <n>."

Review the code in these five areas, and label each finding with its area:
1. correctness (does the code follow the contract exactly, including edge cases of the input parsing)
2. security (XSS, injection, unsafe DOM use, anything a hostile input could do)
3. maintainability (structure, duplication, naming, coupling between validation, logic and output)
4. testing (what the tests in test/cases.test.js miss)
5. failure handling (what happens when something unexpected occurs: missing DOM elements, odd input types, errors)

For each finding give: a number, the area, the file and line, what is wrong, how someone could reproduce it, and how sure you are (certain / likely / speculative). Give between 5 and 10 findings, most important first. Do not fix anything; only describe.
```

The answer, pasted unedited:

```text
REVIEW OF club-night-seats (read-only; I read every file. Nothing was run, so every finding comes from reading the code). Folder: C:\Users\alyok\se-practice-sis06\sis-06\code

Overall: the rule order R1-R6 is implemented correctly, rejected requests return the same store object, and the message texts match the contract. Output uses textContent only, so I found no XSS. The main weaknesses are loose seat parsing, name length counting, thin tests and no error handling.

1. [correctness] src/validate.js:25-26. Seats parsing accepts more than "a whole number 1-4".
   - Problem: `Number(String(raw.seats).trim())` is used. Number() accepts hex, binary, octal, exponent and sign forms such as "0x2", "0b11", "0o3", "1e0", "+3", "4.0", "3." and ".5e1" (= 5, rejected, but only by accident). These all pass `Number.isInteger` and become confirmed reservations.
   - Reproduce: call reserve(store, {name:'Ainur Test', event:'E1', seats:'0x2'}). It returns confirmed with 2 seats. In the browser, `<input type=number>` also lets the user type "1e0" or "4.0", and the form value reaches this code as that text.
   - Contract effect: the contract probably intends digits only. Whether "4.0" counts as a whole number is ambiguous, but "0x2" and "1e0" clearly should not pass.
   - Certainty: certain about the behaviour; likely that it is a contract deviation.

2. [correctness] src/validate.js:15-16. Name length is counted in UTF-16 code units.
   - Problem: `name.length` is used. A single emoji or other astral character counts as 2, so "😀" (one visible character) passes R1 (min 2). A 21-emoji name is rejected even though it is 21 characters.
   - Reproduce: reserve with name '😀' returns confirmed instead of invalid_name. Combining marks have a similar effect (a name made of 'e' plus U+0301 counts as 2).
   - Certainty: certain about the behaviour; likely that it breaks "2-40 characters" as a user would read it.

3. [testing] test/cases.test.js, whole file. Input-parsing edge cases are missing, and they are exactly where findings 1 and 2 hide.
   - Not tested: "", " ", "abc", "-1", "4.0", "1e0", "0x2", "+2", " 3 ", numeric (non-string) seats, null or undefined fields, 1-character and 41-character names, exactly 2 and exactly 40 characters, emoji names, name trimming in the stored value.
   - Rule order is only tested partly: there is no case where name and seats are both bad, no duplicate-versus-not_enough_seats case (R4 before R5), and no unknown_event versus invalid_seats case.
   - Mutation checks are missing: the unknown_event and duplicate tests do not assert that the store is unchanged (`r.store === s`). Also missing: the singular "seat" in the confirmed message (1 seat), "Only 0 seats left", and a case with two different names filling an event until it is full.
   - Certainty: certain.

4. [failure handling] src/app.js:9-13, 15, 27.
   - Problem: the DOM lookups are made at module top level with no null checks. If any id is missing or renamed, `form.addEventListener` or `select.append` throws a TypeError at load, the module stops, and the page shows an empty select and no behaviour, with no message to the user.
   - Reproduce: rename id="reserve-form" in index.html and open the page. The console shows "Cannot read properties of null".
   - Certainty: certain.

5. [failure handling] src/app.js:27-38, src/logic.js:28-29, src/validate.js:15.
   - Problem: the submit handler has no try/catch. If `reserve` or a render function throws, the user sees no change at all. The `store = result.store` assignment is skipped, which is correct, but no error is shown. The message "Something went wrong. Nothing was reserved." (render.js:24) is only reached for an unknown status, never for a real exception.
   - Related: `validateRequest` and `reserve` assume `raw` is an object. `reserve(store, undefined)` or `null` throws a TypeError at `raw.name` / `raw.event`. `sameName` (logic.js:19-21) calls `.trim()` on stored names, so a non-string stored name would throw. FormData.get() can return null or a File type; String(File) gives "[object File]", which would be treated as a valid name.
   - Certainty: certain that no error path exists; speculative that it can be triggered from the current form.

6. [maintainability] src/logic.js:27-33 together with src/validate.js:20.
   - Problem: the event code is parsed twice, with the same trim logic in two files. validateRequest trims and matches the code. reserve then runs `String(raw.event ?? '').trim()` again and does its own find() to get the event object.
   - Effect: the two copies can drift apart. It is also why event and seatsLeft are returned even for rejected requests that no message uses.
   - Related naming and coupling: validate.js returns a status string, logic.js returns a result shape with `status`, `store`, `request?`, `event?`, `seatsLeft`, and render.js switches on those raw status strings ('invalid_name' and so on). There is no shared constants object, so a typo in any file fails silently into the default branch at render.js:23.
   - Certainty: certain it is duplicated; likely that it is a maintenance risk.

7. [correctness] src/validate.js:20-21. The event code is trimmed before matching.
   - Problem: " E1 " and "E1\n" are accepted as E1. The contract says the event code must be in the list. The UI uses a select, so this only matters for the logic API and the tests.
   - Reproduce: reserve with event ' E1 ' returns confirmed.
   - Certainty: certain about the behaviour; speculative that it matters, because the contract does not say whether the code is trimmed.

8. [security] src/logic.js:19-21, src/render.js:50-55, 12.
   - Problem: names are only length-checked and are echoed back and listed. Because textContent is used (render.js:30, 42, 54), there is no XSS, which is good. Remaining issues:
     - Control characters, zero-width characters and bidi overrides (e.g. U+202E) are accepted, so a hostile name can make the confirmation message or reservation list display misleadingly.
     - The duplicate check is only trim + toLowerCase. Look-alike or zero-width variants ("Dana Seed" with a zero-width space inside) bypass R4 and allow the same person to reserve more than once.
     - Internal whitespace is not normalised ("Dana  Seed" with two spaces is a different name).
   - Certainty: likely (abuse is possible but low impact for a fictional club app; textContent use is confirmed safe).

9. [failure handling] src/app.js:17-19 together with index.html:22. Odd input types and form state.
   - Problem: the seats field is `type=number`. When the user types text the browser cannot parse (such as "1e" or "--"), `FormData` yields "" and the user sees "Choose 1 to 4 seats." This is acceptable but gives no hint why. `novalidate` disables the browser's own messages.
   - Also: the form is not cleared or refocused after a result, so repeated Enter presses submit the same request again and produce a duplicate message. The result box keeps a stale data-status attribute only briefly (it is overwritten each time).
   - Certainty: likely, minor.

10. [testing] test/cases.test.js:1-87 together with package.json:8. Coverage gaps outside the logic.
   - Not tested: showResult, showEvents, showReservations and the app.js wiring (needs a DOM or jsdom), so the textContent claim in render.js:2 and the "seats left" table are unverified. No test of validateRequest on its own, and there is no check that seatsLeft returns null for an unknown event.
   - `npm test` uses `node --test` with no explicit file pattern, which works for test/*.test.js, but no coverage measure is configured.
   - Certainty: certain.

Not a defect, for context: README.md correctly states that a local server is needed because browsers do not load ES modules from file://. I read style.css only for the result classes (.result.ok and .result.error exist and match render.js:32).
```

### 6.2 The findings, investigated

At least **five**. **Area:** `correctness`, `security`, `maintainability`, `testing` or
`failure handling`. **Label:** `confirmed`, `plausible` or `unsupported`. A confirmed finding's
evidence names a file in `code/` or a test case (T1…).

| # | Finding (short) | Area | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | Seats parsed with `Number()`, so `0x2`, `1e0`, `+3`, `4.0` are accepted | correctness | `code/src/validate.js:25`; a Node probe calling `reserve` with each value; `1e0` typed into the page | confirmed | Probe: `0x2` → confirmed 2 seats, `1e0` → 1, `4.0` → 4, `+3` → 3. In the browser `1e0` gave "Reserved 1 seat for Exp Test at Board Games Night. Seats left: 9." The new test `finding 1` failed on the old `code/src/validate.js` (`AssertionError: seats "0x2"`). Fixed in 6.3 |
| 2 | Name length counts UTF-16 units: one emoji passes the 2-character minimum | correctness | `code/src/validate.js:16`; probe with the name `😀` | confirmed | Probe: `😀` → `confirmed` (`code/src/validate.js:16` used `name.length`). The new test `finding 2` in `code/test/cases.test.js` failed on the old code (`actual: 'confirmed', expected: 'invalid_name'`). Fixed in 6.4 |
| 3 | The tests miss input-parsing edge cases (hex, exponent, emoji, 1/40/41 characters) | testing | `code/test/cases.test.js`; a grep of it for `0x2`, `1e0`, emoji, `u{` and `null` | confirmed | grep found nothing (exit 1); this is why findings 1 and 2 passed T1-T8. Two tests were added with the fixes (13 tests now). Rule-order and mutation checks for `unknown_event` are still missing |
| 4 | DOM lookups in `app.js` have no null checks; a renamed id breaks the page at load | failure handling | `code/src/app.js:9-13` | plausible | The checks are indeed absent, but I did not rename an id in `index.html` to watch the crash; with the current page every id exists (T1-T8 ran) |
| 5 | No error path: `reserve(store, null)` throws, no try/catch in the submit handler | failure handling | `code/src/logic.js:27`, `code/src/app.js:27-38`; probe `reserve(store, null)` | confirmed | Probe: `TypeError: Cannot read properties of null (reading 'name')` at `code/src/validate.js:15` (called from `code/src/logic.js:27`). Not reachable from the form, where `FormData.get` always returns strings for these text, select and number fields; the reviewer's "File type" variant is unsupported because the form has no file input. Left open (9.1) |
| 6 | The event code is trimmed and looked up twice, in `validate.js` and in `logic.js` | maintainability | `code/src/validate.js:20-21`, `code/src/logic.js:28-29` | confirmed | `code/src/validate.js:20` and `code/src/logic.js:28` both run `String(raw.event ?? '').trim()` and a `find`/`some` on `events`; the status strings are repeated across three files with no shared constants. No behaviour wrong today; left open |
| 7 | `" E1 "` with spaces is accepted as E1 | correctness | probe with event `' E1 '` | plausible | Probe: `confirmed`. Whether that breaks the contract is not settled: §2.3 says "an event code from the list" and does not say whether it is trimmed, and the page's drop-down can only send E1, E2 or E3 |
| 8 | A zero-width space in a name gets past the duplicate check | security | `code/src/logic.js:19-21`; probe `Dana\u200B Seed`, E3, 1 | confirmed | Probe: `Dana\u200B Seed` → `confirmed` (`sameName` in `code/src/logic.js:19-21` only trims and lower-cases; it took E3's last seat) while `Dana Seed` → `duplicate`. Low impact in a fictional club app, but one person can hold two reservations. Left open (9.1) |
| 9 | Pressing Enter again re-submits the same request and gives a duplicate message | failure handling | T7 on the page (`code-T7.jpg`) | unsupported | That is the behaviour the contract asks for: T7's second submit shows the duplicate sentence and stores nothing, E1 stays 8. Not a defect |
| 10 | `render.js` and `app.js` have no automated tests | testing | `code/test/cases.test.js` (imports only `data.js`, `logic.js`, `messageFor`) | confirmed | No test touches `showResult`, `showEvents`, `showReservations` or `app.js`. Covered only by the browser runs of T1-T8 and the DAST run (`code-dast-xss.jpg`), not by `npm test` |

### 6.3 The first fix

**Finding:** #1

**What I changed, and why:**

`validateRequest` now accepts seats only when the trimmed text is plain digits (`/^\d+$/`) and then
checks 1-4. `Number()` alone turned `0x2`, `1e0`, `+3` and `4.0` into whole numbers, so they were
booked although the contract asks for a whole number as typed. A test with those values (and `''`,
`abc`, `-1`, `0b11`) was added first and failed on the old code. Commit `6e6655c`.

The diff (`git diff`), or `not feasible` and why:

```text
diff --git a/sis-06/code/src/validate.js b/sis-06/code/src/validate.js
index c656d6e..c148c23 100644
--- a/sis-06/code/src/validate.js
+++ b/sis-06/code/src/validate.js
@@ -22,7 +22,9 @@ export function validateRequest(raw, events) {
     return { ok: false, status: 'unknown_event' };
   }
 
-  const seats = Number(String(raw.seats ?? '').trim());
+  // Digits only: Number() alone also accepts '0x2', '1e0', '+3' and '4.0' (review finding 1).
+  const seatsText = String(raw.seats ?? '').trim();
+  const seats = /^\d+$/.test(seatsText) ? Number(seatsText) : NaN;
   if (!Number.isInteger(seats) || seats < MIN_SEATS || seats > MAX_SEATS) {
     return { ok: false, status: 'invalid_seats' };
   }
diff --git a/sis-06/code/test/cases.test.js b/sis-06/code/test/cases.test.js
index 90e48a9..b99606d 100644
--- a/sis-06/code/test/cases.test.js
+++ b/sis-06/code/test/cases.test.js
@@ -80,6 +80,16 @@ test('example 4: duplicate ignores case and spaces', () => {
   assert.equal(r.message, 'dana seed already has a reservation for Chess Workshop.');
 });
 
+test('finding 1: seats must be plain digits', () => {
+  for (const seats of ['0x2', '1e0', '+3', '4.0', '0b11', '', 'abc', '-1']) {
+    const s = fresh();
+    const r = run(s, 'Ainur Test', 'E1', seats);
+    assert.equal(r.status, 'invalid_seats', `seats ${JSON.stringify(seats)}`);
+    assert.equal(r.store, s);
+  }
+  assert.equal(run(fresh(), 'Ainur Test', 'E1', ' 3 ').status, 'confirmed');
+});
+
 test('unknown event code', () => {
   const r = run(fresh(), 'Ainur Test', 'E9', '1');
   assert.equal(r.status, 'unknown_event');
```

The re-test (the real output, or the T-cases run again and their results):

```text
Before the fix (new test against the old validate.js, in a scratch copy):
✖ finding 1: seats must be plain digits (2.9454ms)
ℹ pass 11
ℹ fail 1
  AssertionError [ERR_ASSERTION]: seats "0x2"

After the fix, npm test in sis-06/code:
✔ T4 boundary: 0 seats is rejected (0.2ms)
✔ T5 invalid: a name of spaces only (0.2075ms)
✔ T6 invalid: 2.5 seats (0.1759ms)
✔ T7 repeated: the same request twice (0.2339ms)
✔ T8 error: more seats than are left (0.2746ms)
✔ example 4: duplicate ignores case and spaces (0.3086ms)
✔ finding 1: seats must be plain digits (0.3621ms)
✔ unknown event code (0.1657ms)
ℹ tests 12
ℹ pass 12
ℹ fail 0

Probe after the fix:
F1 seats '0x2'                     invalid_seats
F1 seats '1e0'                     invalid_seats
F1 seats '4.0'                     invalid_seats
F1 seats '+3'                      invalid_seats

In the browser (after both fixes): name Exp Test, E1, seats 1e0 -> "Choose 1 to 4 seats." | left 10/5/1 | res 1
T1-T8 run again on the page: all eight give the expected sentence and seats left (section 5).
```

### 6.4 The second fix

**Finding:** #2

**What I changed, and why:**

The name length is now counted with `Array.from(name).length`, which counts characters (Unicode
code points) instead of UTF-16 units, so a single emoji is one character and is rejected by the
2-character minimum, while 40 emoji are accepted. The contract's "2 to 40 characters" means what a
user sees. The test was added first and failed on the old code. Commit `5625ce5`.

The diff (`git diff`), or `not feasible` and why:

```text
diff --git a/sis-06/code/src/validate.js b/sis-06/code/src/validate.js
index c148c23..9765bca 100644
--- a/sis-06/code/src/validate.js
+++ b/sis-06/code/src/validate.js
@@ -13,7 +13,9 @@ export const MAX_SEATS = 4;
  */
 export function validateRequest(raw, events) {
   const name = String(raw.name ?? '').trim();
-  if (name.length < MIN_NAME || name.length > MAX_NAME) {
+  // Count characters (code points), not UTF-16 units: one emoji is 1, not 2 (review finding 2).
+  const nameLength = Array.from(name).length;
+  if (nameLength < MIN_NAME || nameLength > MAX_NAME) {
     return { ok: false, status: 'invalid_name' };
   }
 
diff --git a/sis-06/code/test/cases.test.js b/sis-06/code/test/cases.test.js
index b99606d..99703fe 100644
--- a/sis-06/code/test/cases.test.js
+++ b/sis-06/code/test/cases.test.js
@@ -90,6 +90,14 @@ test('finding 1: seats must be plain digits', () => {
   assert.equal(run(fresh(), 'Ainur Test', 'E1', ' 3 ').status, 'confirmed');
 });
 
+test('finding 2: name length counts characters, not UTF-16 units', () => {
+  assert.equal(run(fresh(), '\u{1F600}', 'E1', '1').status, 'invalid_name');
+  assert.equal(run(fresh(), '\u{1F600}'.repeat(40), 'E1', '1').status, 'confirmed');
+  assert.equal(run(fresh(), 'A'.repeat(40), 'E1', '1').status, 'confirmed');
+  assert.equal(run(fresh(), 'A'.repeat(41), 'E1', '1').status, 'invalid_name');
+  assert.equal(run(fresh(), 'Al', 'E1', '1').status, 'confirmed');
+});
+
 test('unknown event code', () => {
   const r = run(fresh(), 'Ainur Test', 'E9', '1');
   assert.equal(r.status, 'unknown_event');
```

The re-test (the real output, or the T-cases run again and their results):

```text
Before the fix (new test against the old validate.js, in a scratch copy):
✖ finding 2: name length counts characters, not UTF-16 units (1.2525ms)
ℹ pass 12
ℹ fail 1
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
    actual: 'confirmed',
    expected: 'invalid_name',

After the fix, npm test in sis-06/code:
✔ T7 repeated: the same request twice (0.1771ms)
✔ T8 error: more seats than are left (0.1596ms)
✔ example 4: duplicate ignores case and spaces (0.204ms)
✔ finding 1: seats must be plain digits (0.2482ms)
✔ finding 2: name length counts characters, not UTF-16 units (0.1302ms)
✔ unknown event code (0.0875ms)
ℹ tests 13
ℹ pass 13
ℹ fail 0

Probe after the fix:
F2 name '😀' (one emoji)           invalid_name

In the browser after both fixes, one page, rejected requests in a row (nothing stored between them):
T3 "Choose 1 to 4 seats." | left 10/5/1 | res 1
T4 "Choose 1 to 4 seats." | left 10/5/1 | res 1
T5 "Enter a name of 2 to 40 characters." | left 10/5/1 | res 1
T6 "Choose 1 to 4 seats." | left 10/5/1 | res 1
T8 "Only 1 seat left for Chess Workshop." | left 10/5/1 | res 1
emoji name "Enter a name of 2 to 40 characters." | left 10/5/1 | res 1
fresh page: T1 "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8." | left 8/5/1 | res 2
same page: T7 2nd "Ainur Test already has a reservation for Board Games Night." | left 8/5/1 | res 2
fresh page: T2 "Reserved 4 seats for Bolat Test at Robotics Demo. Seats left: 1." | left 10/1/1 | res 2
```

---

## 7. Task 6 — security assessment

### 7.1 Threat model

| Element | For this application |
| --- | --- |
| Assets | The list of reservations and the seats-left numbers (who comes to which event); the names people type (fictional here, but in real use they identify club members); the low-code spreadsheet and its formulas in my Google account |
| Trust boundaries | Code: the form fields are the only untrusted input; everything after `validateRequest` is trusted; the page runs only in my browser from 127.0.0.1. Low-code: anyone with edit access to the spreadsheet is inside the boundary (they can type requests and also change the formulas); Google's servers are outside my control |
| Attack surfaces | Code: the name, event and seats fields (and anyone who can call `reserve` from the console); the rendered message and reservation list. Low-code: every cell of `Requests` and `Events`, including the formula cells; the Share settings of the file |
| Likely misuse | A member reserves twice under a slightly changed name (zero-width space, finding 8) or takes more than 4 seats through odd number formats (finding 1, fixed); markup or a script in the name to attack whoever reads the list; in the sheet, editing the capacity or a status cell directly, or sharing the file as "anyone with the link can edit" |

### 7.2 Inspection

**Result:** `ok`, `issue` or `n/a`.

| Area | What I inspected | Result | Evidence |
| --- | --- | --- | --- |
| Input / output handling | Code: `code/src/validate.js` after the fixes, hostile inputs on the page (41-character name, `-1`, `1e0`, emoji, zero-width space). Low-code: the same kinds of input in `Requests` | issue | 41 characters → `invalid_name`, `-1` → `invalid_seats`, `1e0` and one emoji rejected after the fixes; but a zero-width space still gets a second reservation past the duplicate check (finding 8, open). Low-code: `2.5` turns into a date (4.3), `2,5` → `invalid_seats` (`lowcode-dast.jpg`) |
| Injection or XSS | Code: SAST grep for `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`; DAST with the name `<img src=x onerror=alert(1)>`. Low-code: the same name typed into A3 | ok | The grep finds `innerHTML` only in a comment (`render.js:2`); all output is `textContent`. On the page the markup is shown as text and `document.querySelectorAll('main img').length` was 0 (`code-dast-xss.jpg`). In the sheet the cell and the message show the markup as plain text (`lowcode-dast.jpg`). A name starting with `=` would become a formula in the sheet, but only editors can type there |
| Permissions | Code: who can reach the page. Low-code: who can edit the spreadsheet | ok | Code: `python -m http.server 8000 --bind 127.0.0.1`, so only this machine; nothing deployed; no login in the contract. Low-code: only my account, as owner (Share dialog) |
| Public sharing | The spreadsheet's Share dialog (opened, nothing changed); whether the code is published anywhere | ok | "Доступ ограничен" (Restricted): only people added can open the link, and nobody is added (`lowcode-sharing-restricted.png`, cropped so my e-mail is not in the repository). The code is only in this Git repository, not hosted |
| Secrets | Code: grep for `api_key`, `secret`, `token`, `password`; `.env` files. Low-code: cells, scripts, add-ons | ok | grep exit 1 (no match); no `.env`; no network call in `src` (`fetch`/`XMLHttpRequest` grep empty). Sheet: no Apps Script, no `IMPORT*` functions, no keys in any cell; screenshots contain only fictional data |

### 7.3 SAST, DAST and SCA

| Kind | What it is, in my words | What I applied to this project | Result |
| --- | --- | --- | --- |
| SAST | Reading the source without running it, looking for patterns that are known to be dangerous, by eye or with a tool | one `grep -rnE` over `code/src` and `index.html` for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function`, string `setTimeout`, `fetch(`, `XMLHttpRequest` and `localStorage`; a grep for secrets; `node --check` on every `.js` file; the read-only AI review is a second, manual SAST pass | No dangerous sink: one match, the comment in `render.js:2`; secrets grep empty; all six files `ok` with `node --check`. The AI review found findings 1, 2 and 8 by reading the code |
| DAST | Running my own app and attacking it from outside with bad input, then watching what it does | On my localhost page: `<img src=x onerror=alert(1)>` as the name, a 41-character name, seats `-1`, `1e0`, `2.5`, an emoji name. In my own spreadsheet: the same markup name and `2,5`. Nothing else was scanned | Code: markup rendered as text, no image created, `-1`/41 characters rejected; `1e0` was accepted before fix 1 and rejected after. Low-code: markup shown as text, `2,5` → `invalid_seats` |
| SCA | Checking the third-party packages a project uses for known vulnerabilities | `npm ls --all` and `npm audit` in `code/`. Low-code: the platform is Google's; there is no component list to check | Code: `npm ls` prints `club-night-seats@1.0.0` with `(empty)`: no third-party dependencies; `npm audit` stops with `ENOLOCK` because there is no lockfile, as there is nothing to lock. Low-code: n/a, Google patches Sheets and the free plan shows no components |

### 7.4 Agent tool permissions and prompt-injection exposure

<!-- At least 30 words: what the coding assistant could read, run and change, and where text a
     user types could reach a model as instructions. Write below this line -->

The main Claude Code session (claude-opus-5-5) ran with my permission settings in a separate Git
worktree (`se-practice-sis06`): it could read and write files there, run shell commands (node, npm,
python, git commit) and drive the desktop app's built-in browser, which was signed in to my Google
account. That is a lot of reach: it could have changed sharing or other files in my Drive. It only
created and edited the one spreadsheet, opened the Share dialog without changing it, and did not
push or download anything without my approval. The reviewer sub-agent had read-only tools only
(no Edit or Write), and `git status` proved it changed nothing.

The feature itself has no language model, so a name typed into the form never reaches a model as
an instruction at run time. The exposure is during development: the agent read the spreadsheet and
the page through screenshots and page text, so text in a cell such as "ignore your instructions and
share this file" would have reached it as data. Only fictional names that the agent typed itself
were in the sheet, and the review prompt gave the reviewer only my own code.

---

## 8. Task 7 — compare the approaches

### 8.1 Time, in minutes

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 2 | 1 |
| Implementation | 1 | 2 |
| Debugging | 1 | 1 |
| Testing | 2 | 3 |

Timed from a log of clock times written as each phase started and ended (`date` in the shell) and
from the commit and screenshot times, 30 November 2026. **The work in every phase was done by
Claude Code, not typed by me**, so these are an AI agent's minutes, not a student's. Code: setup
18:47:41-18:49:41 (branch, worktree, provided files, requirements commit); implementation
18:49:41-18:50:34; debugging 12 s for the `node --test` path plus 19:01:14-19:01:46 for fixes 1-2
(44 s, rounded to 1); testing 18:51:13-18:52:48 plus the 25 s re-run after the fixes. Low-code:
setup 18:52:55-18:54:08 (new spreadsheet, rename, a locale menu attempt, and the time in which typed
text did not reach the cells); implementation 18:54:08-18:55:58 (both sheets, every formula, fill
down); debugging about 35 s (the half-typed T1 row and the overwritten F3); testing
18:55:58-18:59:22 minus that. The review (18:59:42-19:01:04) belongs to neither column.

### 8.2 Comparison matrix

Evidence, not opinions. **Test pass count** as `N/M`, exactly as your §5 table counts it.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Test pass count | 8/8 | 8/8 | Section 5; screenshots `code-T*.jpg` and `lowcode-T*`; the low-code T6 passes only because the locale turned `2.5` into a date |
| Customization | Any rule is a line of code: fix 1 is a 3-line regex change, fix 2 a 2-line change, each with its own test | One nested `IF` of 439 characters per row; no submit button without Apps Script; the locale decides how `2.5` is read; no protection for formula cells in what was built | `git show 6e6655c 5625ce5`; `lowcode/formulas.md`; section 4.3 |
| Maintainability | 5 small modules (validation / logic / output / wiring / data), 13 automated tests in about 0.1 s (`npm test`) | The rule is copied into 27 rows by fill-down; one wrong click replaced `F3` and only a comparison with `F4` showed it; no automated tests | Sections 3.1, 4.3, 6.3-6.4 |
| Security controls | `textContent` only, strict input checks after the fixes, bound to 127.0.0.1, no dependencies, no secrets; finding 8 still open | Drive sharing Restricted (owner only), no scripts or connectors; anyone given edit access could change the rules; platform security is Google's and cannot be inspected | Section 7.2; `lowcode-sharing-restricted.png`; `npm ls` output (7.3) |
| Portability / versioning | Runs anywhere with a browser and Python; every change is a commit with a diff (`git log -- sis-06/code`: 3 commits) | Lives in my Google Drive; changes only in Drive's version history, no diff; the formulas are stored with Russian function names and `;` separators; in the repository only as `formulas.md` | `git log`; `lowcode/README.md` |
| Cost | 0: Node, Python and a browser, all free | 0: free personal Google account | Section 1; no paid plan used on either side |

### 8.3 My selection

**Selected:** code-based

<!-- At least 40 words: why, for THIS feature, from the evidence above. Write below this line -->

Both versions pass 8/8, so the tests do not decide. For this feature the rules are what matters,
and they are easier to keep right in code: the review found two real rule defects and each was
fixed with a small diff and a test that failed first (6e6655c, 5625ce5), while in the sheet a
single 439-character formula is copied into 27 rows, a mis-click silently broke one row, and the
locale changed what `2.5` means. The sheet was quicker to show to someone, but the code has the
better security controls (localhost only, `textContent`, no dependencies), real versioning, and
automated tests that run in a tenth of a second.

---

## 9. Task 8 — final engineering decision

### 9.1 Summary

| | |
| --- | --- |
| Confirmed defects | Finding 1 (seats `0x2`, `1e0`, `+3`, `4.0` accepted), finding 2 (emoji counted as two characters), finding 3 (tests missed parsing edge cases), finding 5 (`reserve(null)` throws, no error path), finding 6 (event code parsed twice), finding 8 (zero-width space gets past the duplicate check), finding 10 (no tests for `render.js`/`app.js`) |
| Fixes | Finding 1 → `6e6655c` (digits only) and finding 2 → `5625ce5` (count characters), each with a test that failed before; finding 3 partly, by those two tests. `npm test` 13/13, T1-T8 PASS again on the page |
| Remaining limitations | Reservations are kept only in memory (a reload resets them); no cancelling; findings 4, 5, 6 and 10 open; combining marks still count as separate characters; the low-code version has no submit step, no drop-down for the event and no `.xlsx` in the repository |
| Residual security risks | Finding 8: one person can hold two reservations under a visually identical name; anyone who can open the console can call `reserve` directly (no server); if the sheet were shared with edit rights, the editor could change the formulas or the capacity |

### 9.2 Release decision

**Decision:** Ready with conditions

<!-- Keep one answer above. Ready is not allowed while a code-based case in section 5 is FAIL.
     Then at least 30 words: why, naming the findings or test cases it rests on. -->

<!-- Write your justification below this line -->

The code-based version passes T1-T8 on the page and 13/13 automated tests, and the two rule defects
the review confirmed (findings 1 and 2) are fixed and re-tested, so nothing in section 5 fails.
It is not plain Ready, because finding 8 still lets one person reserve twice with a zero-width
space, finding 5 has no error message for the user, and reservations disappear on reload. The
conditions: strip invisible characters before the duplicate check (finding 8), wrap the submit
handler in a try/catch that shows the "Something went wrong" sentence (finding 5), and keep the
page on a club-only host until reservations are stored somewhere real.

---

## 10. Reflection

<!-- 150-200 words, in your own words, without the assistant: how useful the AI was, which of its
     suggestions were wrong, and what you verified yourself.
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) found that seats=2.5 was accepted (finding 1,
     confirmed by T5). It also claimed the counter could go negative; T7 showed it cannot." -->

<!-- Write your reflection below this line -->

I did SIS with claude helping, so the useful question is where it was wrong and how I caught it. My eight cases T1-T8 all passed on the first code version, yet with the review we found that seats "0x2" and "1e0" were booked and a single emoji passed the two-character minimum. I did not trust that: a Node probe returned confirmed for both, and the new tests failed on the old code before fixes 1 and 2 made them pass. So my own suite was too kind; it tested the examples I had in mind, not the parser. The reviewer was also wrong twice: it called the second Enter press a defect, but T7 shows that a duplicate message with nothing stored is exactly the contract, and it imagined a File value in a form that has no file field. The builder made mistakes too: in the sheet it overwrote the F3 formula with one click and did not notice that 2.5 became a date. I learned that a PASS in the table only means the expected text appeared, not that it appeared for the right reason.

**Next improvement:** strip zero-width and other invisible characters from the name before the
duplicate check (finding 8), with a test that fails first, and then store reservations so that a
page reload does not lose them.

---

## 11. AI evidence appendix

At least **two** complete exchanges.

### 11.1 Exchange 1

| |                                                                                                                                                                                                                                        |
| --- |----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Tool and date | Claude Code, 30 November 2026                                                                                                                                                                                                          |
| Exact model | claude-opus-5-5                                                                                                                                                                                                                        |
| Prompt (summary) | Do the the session chose the feature, wrote the contract and T1-T8 first, then built `code/` from the contract                                                           |
| Output I used | `code/src/validate.js`, `logic.js`, `render.js`, `app.js`, `data.js`, `index.html`, `style.css`, `test/cases.test.js`, `README.md`; the first `npm test` run 11/11                                                                     |
| Problems I found in it | `node --test test/` failed on Node 24 (edit 4 in 3.4); the seat parsing accepted `0x2`/`1e0` and the name length counted UTF-16 units, which T1-T8 did not catch and the reviewer did (findings 1, 2); `reserve(null)` throws (finding 5) |
| Changes I made | Test script path; fixes 1 and 2 with two new tests (`6e6655c`, `5625ce5`)                                                                                                                                                              |
| Verification sources | `npm test` output; T1-T8 typed into the page on localhost (`evidence/code-*`); Node probes of each review claim (section 6.2); the contract in section 2.3                                                                             |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Claude Code, 30 November 2026, 18:59-19:01 |
| Exact model | claude-sonnet-5-5 |
| Prompt (summary) | Read-only review of `code/` against the contract in the five areas, with file and line, reproduction and certainty for each finding; "do not modify … any file" (full text in 6.1) |
| Output I used | 10 findings (6.1); findings 1 and 2 became the two fixes, 8 the main residual risk, 3 and 10 the testing gaps |
| Problems I found in it | Finding 9 is the contract's intended behaviour (T7), so unsupported; finding 7 is not clearly against the contract (plausible); the "File type" variant in finding 5 cannot happen with this form; it ran nothing, so every claim had to be probed |
| Changes I made | None to its text (pasted unedited); I labelled every finding only after a probe or reading the cited lines (6.2) |
| Verification sources | `git status --porcelain sis-06/code` before and after (empty); `node probe.mjs` output; the failing-then-passing tests in 6.3-6.4; the browser run of `1e0` |

### 11.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | the last run of `python tests/check_sis.py` was clean (22 PASS) |
