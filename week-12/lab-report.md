# Week 12 — Lab report

**Name:** Ali Akhmetov
**Group:** Monday 16:00-19:00
**Date:** 30 November 2026

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Starting point (`week-11`, `week-10`, `week-08` or `new`) | week-11 |
| Baseline commit — Part 1, step 5 | 19f791a |
| Code-based stack (language, framework, test runner) | TypeScript, React 18 + Vite 5, Vitest 2.1.9 |
| Low-code builder | Google Sheets (free personal Google account), formulas only, no Apps Script |
| Assistant (tool) | Claude Code (desktop app, Code tab) |
| Its exact model (with its version, or `not displayed`) | claude-opus-5-5 (Claude Opus 5.5) |
| Where the code build ran (Bolt.new / my computer / Codespace) | my computer (Windows 11, Node + Vite dev server on localhost) |

---

## 2. Task 1 — the baseline

### 2.1 The frozen version

| | |
| --- | --- |
| Current version (commit hash) | d26be0f: the tip of my `week-11` branch, whose `week-11/app` was brought over unchanged as `week-12/app` on a new `week-12` branch cut from `main` (f5047c5) |
| The availability function (file and name) | `app/src/booking.ts`: `availabilityReason` (the six reason codes, in order) and `canBook`; `checkRequestWithReason` turns the form's `HH:MM` strings into minutes |
| The booking data the page holds now | Room A-101: one booking, B1 10:00-11:00, not blocked; Room B-204: no bookings. B2 14:00-15:00 is **not** there yet. The page asks for a start and an **end** (or "Ends at 24:00"), not a duration |
| The behaviour I expect, in one sentence | With now = 09:00, a request for Room A-101 shows Available only when it starts after now, lasts at most 120 minutes, the room is not blocked and it does not overlap 10:00-11:00 (touching is fine); otherwise it shows Unavailable or an error message, and it never shows the reason code on the page |

### 2.2 The existing checks

The command you ran and its **real** output, before any change. A project with no checks yet: write
`none:` and why, in the block.

```text
> cd week-12/app
> npx vitest run --reporter=verbose

RUN  v2.1.9 C:/Users/alyok/se-practice/week-12/app

 ✓ src/booking.test.ts > canBook - First Suite > T01 AC4: 660-720 touching after
 ✓ src/booking.test.ts > canBook - First Suite > T02 AC1: 540-570 starts now
 ✓ src/booking.test.ts > canBook - First Suite > T03 AC1: 720-720 zero duration
 ✓ src/booking.test.ts > canBook - First Suite > T04 AC1: 750-720 reversed
 ✓ src/booking.test.ts > canBook - First Suite > T05 AC1: 1380-1441 past day end
 ✓ src/booking.test.ts > canBook - First Suite > T06 AC2: 720-840 (120 min)
 ✓ src/booking.test.ts > canBook - First Suite > T07 AC2: 720-841 (121 min)
 ✓ src/booking.test.ts > canBook - First Suite > T08 AC4: 570-600 touching before
 ✓ src/booking.test.ts > canBook - First Suite > T09 AC4: 630-690 partial overlap
 ✓ src/booking.test.ts > canBook - First Suite > T10 AC4: 570-690 contains booking
 ✓ src/booking.test.ts > canBook - First Suite > T11 AC4: 615-645 inside booking
 ✓ src/booking.test.ts > canBook - First Suite > T12 AC4: 600-660 identical
 ✓ src/booking.test.ts > canBook - First Suite > T13 AC3: 660-720, blocked = true
 ✓ src/booking.test.ts > canBook - First Suite > T14 AC4: 630-690, bookings = []
 ✓ src/booking.test.ts > canBook - First Suite > AC5: Available request does not mutate bookings array
 ✓ src/booking.test.ts > canBook - First Suite > X1 AC1: 539-600 starts in past
 ✓ src/booking.test.ts > canBook - First Suite > X2 AC2: 1320-1440 ends at midnight
 ✓ src/booking.test.ts > Practice 08: Bug Reproduction > BUG-A: touching endpoints (adjacent slots) should be allowed
 ✓ src/booking.test.ts > Practice 08: Bug Reproduction > BUG-B: Available request that touches nothing does not mutate bookings array
 ✓ src/booking.test.ts > Week 10: regression tests named after a risk > R2 AC1/AC6: a reversed interval gives one error and no Available/Unavailable verdict
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E1 F2: 11:00-12:00 at 09:00 is available and the explanation says so
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E2 F2: 10:30-11:30 overlaps the 10:00-11:00 booking; the explanation says unavailable and names the overlap
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E3 F2: a blocked room gives room_blocked and an unavailable explanation
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E4 F1: 12:30-12:00 is invalid_time and is still explained as unavailable
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E5 F1: 08:00-08:30 at 09:00 is past_time
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E6 F3: a blank room label is rejected before the adapter is called
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E7 F3: a 500-character room label is rejected before the adapter is called
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E8 F4: an adapter that never answers times out into the fallback, within the timeout
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > E9 F4: an adapter that throws (simulated API failure) gives the fallback
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > F2: an answer that contradicts the decision is replaced by the fallback
 ✓ src/explain.test.ts > Week 11: explain availability, E1-E9 > F2: an answer that names a time not in the request is replaced by the fallback
 ✓ src/explain.test.ts > Week 11: regression tests named after a review finding > V2 F2: an answer naming 11 o'clock, a time the request does not contain, is replaced by the fallback
 ✓ src/explain.test.ts > Week 11: regression tests named after a review finding > V2 F2: an answer naming a bare-hour range 10-11 is replaced by the fallback
 ✓ src/explain.test.ts > Week 11: regression tests named after a review finding > V2 F2: an answer inventing a duration and a start hour is replaced by the fallback
 ✓ src/explain.test.ts > Week 11: regression tests named after a review finding > V2 F2: the mock still passes the output check for all six reason codes

 Test Files  2 passed (2)
      Tests  35 passed (35)
   Start at  17:26:58
   Duration  557ms (transform 87ms, setup 0ms, collect 131ms, tests 76ms, environment 0ms, prepare 258ms)
```

### 2.3 The baseline screenshot

<!-- What evidence/baseline.png shows. Write below this line -->

`evidence/baseline.png` is the unchanged Week 11 page at 1200x800 (headless Edge, `npm run dev` on localhost) before any change: Room A-101 selected, current time 09:00, start 11:00, end 12:00, the "Ends at 24:00" and "Room blocked" boxes, the Check availability button, and Existing bookings with only 10:00–11:00 (B1). There is no duration field, no B2 and no reason code on the page yet.

---

## 3. Task 2 — the common contract, before any build

### 3.1 The user story

<!-- One story both builds share: As a ..., I want ..., so that ... -->

As a student, I want to enter a start time and a duration for Room A-101 and see Available or Unavailable with a reason code and a clear sentence, so that I know whether I can book the room before I ask for it, without changing anyone's existing booking.

### 3.2 SC1–SC6, for both builds

How each build will **show** the criterion: the field, the message, the rule.

| ID | Criterion (the deck's) | Code-based build | Low-code build |
| --- | --- | --- | --- |
| SC1 | Start time must be in the future. | Field **Start** (`<input type="time">`) is compared with field **Current time** (default 09:00). Rule 2: `start <= now` gives `past_time` and the message "Choose a start time later than now (09:00)." | Cell `Check!B2` (start) is compared with `Check!B5` (now, 09:00) in the `reasonCode` formula (`Check!B8`). Rule 2: start <= now gives `past_time` and the same message in `Check!B9` |
| SC2 | Duration must be greater than zero and at most 120 minutes. | Field **Duration (minutes)** (a text box with `inputMode="numeric"`, so the page's own validation sees what was typed). Rule 1: not a whole number, 0 or less, or ending after 24:00 gives `invalid_time` ("Enter a whole duration from 1 to 120 minutes."); rule 3: more than 120 gives `too_long` ("A booking can last at most 120 minutes.") | Cell `Check!B3` (duration). The same rule 1 and rule 3 inside the `Check!B8` formula: `invalid_time` for a non-number, a fraction, 0 or less, or an end after 24:00; `too_long` above 120; the messages in `Check!B9` |
| SC3 | Overlapping bookings are unavailable. | Rule 5 over the fixed list B1 10:00-11:00, B2 14:00-15:00: `start < b.end && end > b.start` gives `overlap` and "Overlaps the booking 10:00-11:00." (the booking it hits). Touching (ends 14:00) is not an overlap | Rule 5 in `Check!B8` over the sheet `Bookings` (rows B1, B2): `SUMPRODUCT((start<end_i)*(end>start_i))>0` gives `overlap`; `Check!B9` names the first booking hit. Touching is not an overlap |
| SC4 | Blocked room is unavailable. | Checkbox **Room blocked** (yes when ticked). Rule 4 gives `room_blocked` and "Room A-101 is blocked." | Cell `Check!B4`, a yes/no drop-down (data validation). Rule 4 in `Check!B8`: `B4="yes"` gives `room_blocked` and the same message |
| SC5 | Display a clear decision without changing existing bookings. | After **Check availability** the page shows `isAvailable` (Available / Unavailable), the `reasonCode` and the `message` as plain React text. The bookings are a frozen constant; the check is a pure function and the "Existing bookings" list still shows B1 and B2 after any check | `Check!B7` (`isAvailable`, TRUE/FALSE), `Check!B8` (`reasonCode`), `Check!B9` (`message`) recalculate from formulas. The bookings sit in their own sheet `Bookings`; a check only reads them, and nothing ever writes a row |
| SC6 | Invalid input receives understandable feedback. | Empty, non-numeric (`abc`), negative (`-5`), fractional or markup input in the duration gives `invalid_time` and a sentence that says what to enter, shown as text (never `innerHTML`) | The same inputs in `Check!B3` give `invalid_time` and the sentence in `Check!B9`; the cells show text, never run it |

### 3.3 Inputs and outputs

| Field | Type and allowed values | Code-based control or value | Low-code control or value |
| --- | --- | --- | --- |
| `start` | a time `HH:MM`, the same day | `<input type="time">` labelled Start, default 11:30 | cell `Check!B2`, a time typed as `11:30` |
| `durationMinutes` | a whole number of minutes (1-120 to be bookable) | text box labelled Duration (minutes), `inputMode="numeric"`, default 60 | cell `Check!B3`, a number typed as `60` |
| `roomBlocked` | yes / no | checkbox labelled Room blocked (ticked = yes), default no | cell `Check!B4`, a drop-down with `yes` / `no`, default `no` |
| `now` | a time `HH:MM` (09:00 in the tests) | `<input type="time">` labelled Current time, default 09:00 | cell `Check!B5`, typed as `09:00` |
| `bookings` | the fixed list B1 10:00-11:00, B2 14:00-15:00, never changed by a check | a read-only constant `BOOKINGS` in the code, listed under "Existing bookings" | sheet `Bookings`, rows `B1 10:00 11:00` and `B2 14:00 15:00` |
| `isAvailable` | true / false | text "Available" / "Unavailable" plus `isAvailable: true/false` | cell `Check!B7`, a formula: TRUE / FALSE |
| `reasonCode` | one of `invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, `available` | text `reasonCode: …` under the verdict | cell `Check!B8`, the rules formula |
| `message` | the sentence the student sees | a paragraph under the verdict | cell `Check!B9`, a `SWITCH` formula on `B8` |

---

## 4. Task 3 — the code-based build

### 4.1 Three parts

| Part | File in `app/` (and function) | What it does |
| --- | --- | --- |
| Validation | `app/src/validate.ts`: `parseTime`, `parseDuration`, `validateForm`, `checkAvailabilityForm` | Reads the raw form text: a start and a current time must be exactly `HH:MM`, the duration a plain number; anything it cannot read becomes `invalid_time` (rule 1) with a sentence naming the field. Never touches the bookings |
| Availability calculation | `app/src/booking.ts`: `decide`, `checkAvailability`, `messageFor`; data `BOOKINGS` (B1, B2, frozen) | The five rules of README 3.3 in order (`invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, else `available`), pure, then the three outputs `isAvailable`, `reasonCode`, `message` |
| UI display | `app/src/App.tsx`: `App` (styles in `app/src/index.css`) | Holds the four inputs, calls `checkAvailabilityForm` on submit and shows Available/Unavailable, `isAvailable`, `reasonCode` and the message as React text; lists B1 and B2; clears the verdict when an input changes |

### 4.2 How to run it

```text
cd week-12/app
npm install            # once; no new packages were added this week
npm run dev            # Vite dev server (I ran: npx vite --port 5179), open the printed localhost URL
npm test               # vitest run: 74 tests
npm run build          # tsc && vite build (delete dist/ afterwards, it is not committed)
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
(1) The message sent to a fresh Claude Code sub-agent (general-purpose, claude-opus-5-5), verbatim:

Act as a software engineering assistant. Implement the Smart Campus availability contract in my Claude Code project week-12/app (React 18 + TypeScript, Vite 5, Vitest) at C:\Users\alyok\se-practice\week-12\app. Keep all six acceptance criteria unchanged. Use fictional data only. Separate deterministic booking rules from presentation. Explain limitations and provide tests. Do not invent successful test results.

The contract (README section 3 verbatim, then how each build shows it, lab-report.md sections 3.2 and 3.3) and the project rules are in this file - read it in full first:
C:\Users\alyok\AppData\Local\Temp\claude\…\scratchpad\impl-prompt.txt   [session temp path, shortened here]
(its first paragraph is this same prompt; everything after "--- The contract" is the attached contract and rules).

Shell notes: Windows, use the Bash tool (Git Bash). Dependencies are already installed in week-12/app/node_modules. A Vite dev server may already be running on port 5179 - do not start or stop servers. Do not run git commit, git add or git checkout.

(2) The attached file held, after the same first paragraph:
--- The contract (README section 3, verbatim) ---   [README.md section 3.1-3.5, unchanged]
--- How each build shows it ---                     [lab-report.md 3.2 and 3.3 as committed in 7e940ad]
--- Project rules ---
Read week-12/app/AGENTS.md first and follow it (edit src/ only, no new packages, no backend, no secrets; run npm test and npm run build and show their real output). Keep validation, the availability calculation and the UI display in parts I can point at (for example src/validate.ts, src/booking.ts, src/App.tsx), and keep all six reason codes as quoted strings in the source. The page takes a start and a duration (not an end), holds B1 and B2, and shows isAvailable, the reasonCode and the message; it must work at phone width (about 375 px). The Week 11 "Explain availability" feature may stay if it keeps working. Do not delete or weaken existing test assertions; if an existing test no longer fits the new contract, say which and why instead of silently changing it. Do not commit anything. In your answer, list every file you changed with a one-line description of the change, the limitations, and paste the real npm test and npm run build output.
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
## Week 12 availability contract: implemented in week-12/app/src (nothing committed, staged or checked out)

`npm test` and `npm run build` both pass on the real run below: 74 tests, exit 0 for each. I also loaded the page from the already-running dev server on port 5179 at 375 px and it works there.

### Files changed (all in `C:\Users\alyok\se-practice\week-12\app\src`)
- `booking.ts` (modified): now holds only the booking rules and the fixed data:
  - `ROOM_NAME`, and `BOOKINGS` = B1 10:00-11:00 and B2 14:00-15:00, frozen.
  - `decide()` runs the 5 rules in the README 3.3 order. `messageFor()` writes the sentence, `checkAvailability()` returns `{isAvailable, reasonCode, message}`.
  - All six codes are quoted strings in the source.
  - The old start/end functions (`canBook`, `availabilityReason`, `checkRequest*`) are kept so the old tests run unchanged. They now call the same `decide()`.
- `validate.ts` (new): reads the form text. It has `parseTime` (strict `HH:MM`), `parseDuration` (plain number only), `validateForm`, and `checkAvailabilityForm`, which is what the page calls. Text it cannot read gets `invalid_time`. Numbers it can read (`-5`, `1.5`, `0`, `121`, a late end) are left to the rules in `booking.ts`.
- `App.tsx` (modified): display only.
  - Inputs: Start (`type="time"`, 11:30), Duration (minutes) (text box, `inputMode="numeric"`, 60), Current time (09:00), Room blocked checkbox. There is no End field and no room picker, so the old fictional Room B-204 is gone.
  - Output: "Available"/"Unavailable", `isAvailable: …`, `reasonCode: …` and the message, all as React text.
  - The "Existing bookings" list shows B1 and B2.
  - Changing any input clears the shown result.
  - The Week 11 "Explain availability" button still works but is offered only when the code is not `invalid_time`, because those cases have no valid time range to explain.
- `index.css` (modified): styles for the result box, full-width inputs and button at 480 px or less, and `box-sizing`.
- `availability.test.ts` (new, 36 tests):
  - T1–T8 through the form, checking the exact `{isAvailable, reasonCode, message}`.
  - T8 runs T1–T7, then checks `BOOKINGS` still deep-equals B1/B2 and is frozen.
  - One test per rule-order pair, for example 23:30 + 121 min gives `invalid_time`, not `too_long`.
  - Edge values: 1/120/121 min, start = now, touching B1 on both sides, ending exactly at 24:00.
  - SC6 inputs: empty, spaces, `abc`, `-5`, `1.5`, markup, `1e2`, `60min`, 400 digits.
  - A check on a copy of the bookings leaves it unchanged.
  - A grid test compares the code with a separate copy of the README 3.3 rules written inside the test file, and with the old start/end function.
- `App.test.tsx` (new, 3 tests): checks the page's first render with `react-dom/server` (fields, defaults, B1/B2 listed, no result yet).

No existing test or assertion was changed or deleted; all 35 old tests (`booking.test.ts` 20, `explain.test.ts` 15) still pass. `AGENTS.md`, `package.json` and the config files are untouched, and no packages were added.

### Real output
~~~
> smart-campus-availability@0.0.0 test
> vitest run

 RUN  v2.1.9 C:/Users/alyok/se-practice/week-12/app

 ✓ src/booking.test.ts (20 tests) 9ms
 ✓ src/explain.test.ts (15 tests) 68ms
 ✓ src/App.test.tsx (3 tests) 3ms
 ✓ src/availability.test.ts (36 tests) 179ms

 Test Files  4 passed (4)
      Tests  74 passed (74)
   Start at  17:36:04
   Duration  759ms (transform 171ms, setup 0ms, collect 336ms, tests 259ms, environment 1ms, prepare 760ms)

EXIT=0

> smart-campus-availability@0.0.0 build
> tsc && vite build

vite v5.4.21 building for production...
transforming...
✓ 34 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.43 kB │ gzip:  0.29 kB
dist/assets/index-D_zlzyDj.css    2.01 kB │ gzip:  0.74 kB
dist/assets/index-um71w-b8.js   153.41 kB │ gzip: 49.52 kB
✓ built in 689ms
EXIT=0
~~~
The build created `app/dist/`, which git does not ignore, so I deleted it afterwards.

### Checked in the page at 375×812
- Default input (T1) shows "Available / isAvailable: true / reasonCode: available / Room A-101 is available 11:30-12:30."
- Bookings list shows B1 10:00-11:00 and B2 14:00-15:00.
- No horizontal scroll (scrollWidth is 375).
- Typing `<b>abc</b>` as the duration gives `invalid_time` with "Enter a whole duration from 1 to 120 minutes.", and no `<b>` element appears on the page.
- No console errors.
- Not checked in the page: T2–T7 one by one, and clicking the Explain button.
- I took no screenshots for `evidence/` (`code-desktop.png`, `code-narrow.png`); those still need to be taken.

### Limitations
- **Behaviour the contract order causes:** an end after 24:00 is `invalid_time`, which beats `too_long`. So 23:30 + 121 min reports `invalid_time`.
- **Choices I made where the contract is silent:**
  - An empty or badly formed Start or Current time also gives `invalid_time`, with its own sentence.
  - Duration text like `1e2`, `+60` or `60min` is rejected as `invalid_time`.
  - The overlap message names only the first booking hit in list order.
  - Time inputs must be exactly `HH:MM`. A browser that sends `HH:MM:SS` would get `invalid_time`.
- **Tests:** no clicks or typing are simulated in the test suite, because there is no DOM test library and adding one needs your approval. The button calls `checkAvailabilityForm`, which is fully tested, but the page itself is only covered by the first-render tests and my manual check above.
- **Explain feature:** its fallback and mock wording still describe a start and an end ("the end must be after the start"), not a duration.
- **The old Week 10 functions** (`checkRequest`, `checkRequestWithReason`) stay in `booking.ts` only for their existing test, R2. The page no longer uses them.
- **`AGENTS.md` is out of date:** it still lists Week 10's AC1–AC6 and describes the project around `canBook`. I left it alone because it is outside `src/`.
- **Comparison checker** (`python tests/check_comparison.py`): A1 passes (11 source files, all six codes). A2 fails only because `app/node_modules` is on disk; it was already there, untracked. The remaining FAIL/ERROR lines are lab-report and evidence sections that are yours to fill in.
```

Only change for pasting: the answer's own inner code fence (around its test output) is shown as `~~~` so this block stays one block. Nothing else was edited.

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| `app/src/booking.ts` | Rewrote the rules as `decide()` in README 3.3 order for a start + duration; added `BOOKINGS` B1 and B2 (frozen), `messageFor`, `checkAvailability`; kept `canBook` / `availabilityReason` / `checkRequest*` as wrappers over `decide()` so the Week 8-11 tests still run | accept | I compared each rule with README 3.3: the order, `start < b.end && end > b.start` (touching allowed), `> 120` for too_long and `> 24:00` for invalid_time are the contract's. No rule was added or loosened; the extra `invalid_time` checks for a malformed start/now are where the contract is silent. All 35 old tests still pass |
| `app/src/validate.ts` (new) | Parses the form text (`HH:MM`, plain-number duration) and calls the rules | accept | Keeps validation apart from the rules (deck slide 25). I checked that `abc`, `-5`, `1.5`, `0`, `<img …>` all end as `invalid_time` on the page, not as an exception |
| `app/src/App.tsx` | Start + Duration (text, `inputMode="numeric"`) + Current time + Room blocked; shows `isAvailable`, `reasonCode`, message; removed the End field, the "Ends at 24:00" box and the room picker (Room B-204); Explain only when not `invalid_time` | accept | Matches 3.2/3.3 of the contract (one fictional room, start + duration). No `innerHTML` or `dangerouslySetInnerHTML` (grep). I ran T1-T7 by hand on it (section 6) |
| `app/src/index.css` | Styles for the decision box; full-width inputs and button at 480 px or less; `box-sizing` | accept | Needed for phone width: at 375 px `scrollWidth` is 375 (no sideways scroll), see `evidence/code-narrow.jpg` |
| `app/src/availability.test.ts` (new) | 36 tests: T1-T8 through the form, rule order, boundaries, SC6 inputs, bookings unchanged, a grid against an independent copy of the 3.3 table | accept | The expected values are README 3.5's, not values copied from the code; I read T1-T8 one by one against section 6 |
| `app/src/App.test.tsx` (new) | 3 first-render tests with `react-dom/server` (no new package) | accept | Checks the fields, defaults and B1/B2. It cannot click; that gap is covered by my manual run in section 6 and noted as a limitation |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

`evidence/code-desktop.jpg` is the page in the browser at a 1280x800 viewport after T1 (11:30, 60 min, now 09:00): "Available", `isAvailable: true  reasonCode: available`, "Room A-101 is available 11:30-12:30.", the Explain button and the bookings B1 10:00-11:00 and B2 14:00-15:00. `evidence/code-narrow.jpg` is the same state at 375x812 (the browser's mobile preset): the inputs and the button stack full width, the decision box wraps, and `document.documentElement.scrollWidth` was 375, so there is no sideways scroll. The phone-width CSS (`@media (max-width: 480px)` in `index.css`) came from the assistant; I did not have to change anything. The screenshots are `.jpg` because the browser tool saves them that way.

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | Google Sheets (docs.google.com, in the browser), spreadsheet "Smart Campus A-101 (low-code)", sheets `Check` and `Bookings` |
| Plan (must be a free one: say so) | free personal Google account (no Workspace subscription, no paid add-on, no Apps Script) |
| Built-in AI used (`no`, or `yes` and for what) | no: the Gemini button in Sheets was not opened. The sheet was typed in by Claude Code driving the browser pane on my instruction (see `AI_USAGE.md`) |
| Export (what is in `lowcode/`) | `smart-campus-a101-lowcode.xlsx` (File > Download > .xlsx), `bookings.csv` (the Bookings rows) and `formulas.md` (every formula as typed, with the T2 fix) |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | cell `Check!B2`, a time typed as `11:30` (Sheets has no time-picker for a cell) |
| Duration control | cell `Check!B3`, a number typed as `60`; deliberately no data validation, so rule 1 itself has to handle `0`, `abc`, `-5`, fractions |
| Room-status control | cell `Check!B4`, a drop-down (Insert > Dropdown) with `no` / `yes`, set to reject other input |
| Current-time control | cell `Check!B5`, typed `09:00`; nothing in the sheet uses `NOW()`, so the tests do not depend on the clock |
| Bookings data (where B1 and B2 live) | its own sheet `Bookings`: rows B1 10:00-11:00 and B2 14:00-15:00 (A id, B start, C end, D label, E/F the same times in minutes). The `Check` sheet only reads it; no check writes a row |
| Availability workflow (the rules, in order) | one nested `IF` in `Check!B8` in README 3.3 order: (1) start, end or now not a number, or duration not whole, <= 0 or end > 1440 min: `invalid_time`; (2) start <= now: `past_time`; (3) duration > 120: `too_long`; (4) B4 = yes: `room_blocked`; (5) `SUMPRODUCT((start<end_i)*(end>start_i))>0`: `overlap`; (6) else `available`. `B7` = TRUE/FALSE from B8, `B9` = message from B8. The sheet recalculates on every edit; there is no button |
| Expressions or scripts (paste each one) | `E2 =IF(ISNUMBER(B2);ROUND(B2*1440);"")` · `E3 =IF(AND(ISNUMBER(B2);ISNUMBER(B3));ROUND(B2*1440)+B3;"")` · `E4 =IF(ISNUMBER(B5);ROUND(B5*1440);"")` · `E5 =IFERROR(INDEX(FILTER(Bookings!D2:D3;(E2<Bookings!F2:F3)*(E3>Bookings!E2:E3));1);"")` · `B7 =IF(B8="available";"TRUE";"FALSE")` · `B8 =IF(OR(E2="";E3="";E4="");"invalid_time";IF(OR(B3<>INT(B3);B3<=0;E3>1440);"invalid_time";IF(E2<=E4;"past_time";IF(B3>120;"too_long";IF(B4="yes";"room_blocked";IF(SUMPRODUCT((E2<Bookings!F2:F3)*(E3>Bookings!E2:E3))>0;"overlap";"available"))))))` · `B9 =SWITCH(B8;…)` with one sentence per code, in full in `lowcode/formulas.md` · Bookings `E2:F3 =ROUND(B2*1440)` etc. No scripts |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| A real boolean `isAvailable` | In this account's Russian locale a formula boolean shows as ИСТИНА/ЛОЖЬ, so `B7` returns the text `TRUE` / `FALSE`. The value is right, the type is text |
| A "Check availability" button and a form with a submit step | A plain sheet has no button without Apps Script (which I kept out, to stay low-code). The outputs recalculate as soon as an input cell changes. A Google Form in front would append every request as a new row, which is what T8 must not do, so I did not add one |
| A time picker for `start` and `now` | Cells take typed text. A malformed time such as `11.30` is not a number, so rule 1 gives `invalid_time` |
| Using `FILTER` inside `SWITCH` for the overlap message | It returned nothing there (T2 message "Overlaps the booking ."). Moved to the helper cell `E5`; see section 7 debugging |
| Protecting the bookings from edits | Only I can open the file (Restricted), but Sheets would let me, as the owner, edit `Bookings` by hand. No check writes to it, and T8 shows it unchanged. A protected range is possible but I did not add one |
| A portable export of the whole logic | The `.xlsx` keeps E5's `FILTER` only as `__xludf.DUMMYFUNCTION(...)` with a cached value, so in Excel the overlap label would not update. Recorded in `lowcode/formulas.md` |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

No test result is mocked: every output in section 6 is what the formulas in the sheet calculated, read off the screenshots. What is not real or not complete:

- All data is fictional: Room A-101, B1 and B2 are typed-in rows, not a campus booking system, and `roomBlocked` is a cell I set, not a status feed.
- `now` is a typed cell set to 09:00, not the clock (on purpose, so the tests are repeatable).
- There is no student-facing form and no button; the "app" is the spreadsheet itself, opened by its owner.
- `isAvailable` is the text TRUE/FALSE, not a boolean (section 5.3).

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | Available · `isAvailable: true` · `reasonCode: available` · "Room A-101 is available 11:30-12:30." (`code-desktop.jpg`) | PASS | B7 TRUE · B8 `available` · B9 "Room A-101 is available 11:30-12:30.", same after the T2 fix (`lowcode-T1.jpg`) | PASS |
| T2 | 10:30, 60 min | Unavailable · `overlap` | Unavailable · `isAvailable: false` · `reasonCode: overlap` · "Overlaps the booking 10:00-11:00." | PASS | First run: FALSE · `overlap`, but B9 said "Overlaps the booking ." with no booking (`lowcode-T2-before-fix.jpg`). After the E5 fix: FALSE · `overlap` · "Overlaps the booking B1 10:00-11:00." (`lowcode-T2.jpg`) | PASS |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | First try: Available · `available`, because my browser tool set the checkbox without React's change event (the box was not really ticked for the page). With a real click on "Room blocked": Unavailable · `isAvailable: false` · `reasonCode: room_blocked` · "Room A-101 is blocked." (`code-T3.jpg`) | PASS | B4 `yes` from the drop-down: FALSE · `room_blocked` · "Room A-101 is blocked." (`lowcode-T3.jpg`) | PASS |
| T4 | 11:30, 0 min | validation error · `invalid_time` | Unavailable · `isAvailable: false` · `reasonCode: invalid_time` · "Enter a whole duration from 1 to 120 minutes."; no Explain button | PASS | FALSE · `invalid_time` · "Enter a start time HH:MM and a whole duration from 1 to 120 minutes that ends by 24:00." (`lowcode-T4.jpg`) | PASS |
| T5 | 11:30, 121 min | validation error · `too_long` | Unavailable · `isAvailable: false` · `reasonCode: too_long` · "A booking can last at most 120 minutes." | PASS | FALSE · `too_long` · "A booking can last at most 120 minutes." (`lowcode-T5.jpg`) | PASS |
| T6 | 08:00, 30 min | validation error · `past_time` | Unavailable · `isAvailable: false` · `reasonCode: past_time` · "Choose a start time later than now (09:00)." | PASS | FALSE · `past_time` · "Choose a start time later than now (09:00)." (`lowcode-T6.jpg`) | PASS |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | Available · `isAvailable: true` · `reasonCode: available` · "Room A-101 is available 13:00-14:00." | PASS | TRUE · `available` · "Room A-101 is available 13:00-14:00." (`lowcode-T7.jpg`) | PASS |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | After T1-T7 on the page, "Existing bookings" still lists exactly B1 10:00-11:00 and B2 14:00-15:00 · `unchanged`. The automated T8 in `availability.test.ts` also passes (`BOOKINGS` deep-equals B1/B2 and is frozen) | PASS | After T1-T7 the `Bookings` sheet still has exactly the rows B1 10:00-11:00 and B2 14:00-15:00, no row added · `unchanged` (`lowcode-T8-bookings.jpg`) | PASS |

How the cases were run, 30 November 2026: code side in the browser on my own `npm run dev` (localhost), filling the fields and clicking **Check availability** for each case; the automated `availability.test.ts` runs the same eight through the form functions (74/74, section 7). Low-code side: typing each case's values into `Check!B2:B4` and reading B7:B9, one screenshot per case in `evidence/lowcode-T*.jpg`. T2 on the low-code side counts as PASS only for the re-run after the fix; the first run's wrong message is the debugging in section 7.1. T3 on the code side counts as PASS for the run with the real click; the first try was my tool's fault, not the page's (the checkbox had not changed).

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 1 | 3 |
| Implementation | 6 | 4 |
| Debugging | 0 | 1 |
| Testing | 2 | 2 |

Timed from a log of clock times written as each phase started and ended (`date` in the shell, Almaty time). **The work in every phase was done by Claude Code, not typed by me**, so these are an AI agent's minutes, not a student's. Code: setup 17:26:13-17:26:38 (25 s: new branch, `week-11/app` moved, `node_modules` already there; counted as 1); implementation 17:30:54-17:37:19 (the builder sub-agent ran 352.7 s); debugging 0, no defect found; testing 17:44:28-17:46:00 (review of the diff, `npm test`, `npm run build`, `npm audit`, T1-T8 and hostile inputs in the browser, screenshots). Low-code: setup 17:34:05-17:37:19 (new spreadsheet, plus about three minutes in which the browser tool's typing, pasting and clicks did not reach the sheet; my own Google sign-in before 17:34 is not counted); implementation 17:37:19-17:41:46 (both sheets, all formulas, drop-down, formats); testing 17:41:53-17:44:12 minus debugging 17:42:10-17:42:43 (the T2 message fix). Code implementation and low-code setup overlapped from 17:34 to 17:37, because the sub-agent worked in the background. Baseline and contract (17:26-17:30) belong to neither build.

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | 8/8 | 8/8 |
| Unresolved defects (a number) | 0 | 1 |

Low-code, 1: `isAvailable` is the text TRUE/FALSE, not a boolean (section 5.3). Also noticed but not counted, because no output shows it: with a text duration such as `abc`, the helper `E5` shows "B2 14:00-15:00", since Sheets compares text as greater than any number in `E3>Bookings!E2:E3`. Code, 0 against the contract; the 6 `npm audit` findings are dev-tool dependencies (section 8), not defects of the feature.

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | `git diff` per file and a pull request on GitHub; `npm test` (74 tests) and `npm run build` re-run on every change | Only by opening the sheet and reading cell by cell; File > Version history shows which cells changed and when, but there is no reviewable diff of a formula and no pull request |
| How it is exported | It is the export: plain source files, `git clone` and `npm run build` give static files any web host can serve | File > Download (.xlsx, .csv, .pdf). The .xlsx lost E5's `FILTER` (`__xludf.DUMMYFUNCTION`, cached value only), so it does not run the same outside Sheets |
| How it is version-controlled | git, one commit per step on branch `week-12` (`c42ecf9` is the build) | Google's own version history inside Drive; for the course I committed the .xlsx snapshot to git, where it is a binary file that `git diff` cannot show |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| Build and repair (implementation + debugging) took 6 min for the code build and 5 min for the low-code build, both done by Claude Code | measured |
| Setup took 1 min for code (the project existed) against 3 min for the sheet (a new file plus tool trouble) | measured |
| T1-T8 found 1 defect in the low-code build (T2's message) and 0 in the code build; both end at 8/8 | measured |
| The code build has 74 automated tests that re-run in under a second; the sheet has 0 automated tests, so all 8 cases are re-typed after every change | measured |
| A second person would find the TypeScript diff easier to review than nested formulas in single cells | impression |
| Typing formulas into cells felt more fragile than editing files: one wrong separator, or a function that behaves differently inside `SWITCH`, is only seen when a case runs | impression |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | Code: grep of `app/src` for `innerHTML` / `dangerouslySetInnerHTML` (none); React renders the message as text; `validate.ts` only accepts `HH:MM` and a plain number. Both: typed `abc`, `-5` and `<img src=x onerror=alert(1)>` as the duration | ok | ok | Code: all three give `invalid_time` and "Enter a whole duration from 1 to 120 minutes."; `document.querySelectorAll('main img').length` was 0 after the markup (`code-dast-xss.jpg`); SC6 tests in `availability.test.ts`. Low-code: all three give `invalid_time`; B3 shows the markup as plain text (`lowcode-dast-abc.png`, `lowcode-dast-minus5.png`, `lowcode-dast-xss.jpg`) |
| Permissions and public sharing | Code: where it runs and who can reach it. Low-code: the spreadsheet's Share dialog (opened, nothing changed) | ok | ok | Code: only `npm run dev` on my machine, Vite listens on localhost (no `host` option in `vite.config.ts`), nothing deployed; the contract has no login. Low-code: "Доступ ограничен" (Restricted): only the owner can open it, no "anyone with the link" (`lowcode-sharing-restricted.png`, cropped so the account e-mail is not in the repo). If it were shared as editor, anyone could change B1/B2: that would be an issue |
| Secrets | Code: grep of `app/src` for key / secret / token / password, `.env` files, the checker's key patterns (A2). Low-code: every cell, the absence of Apps Script, and every screenshot | ok | ok | Code: no matches, no `.env`, no network call that would need a key (the Week 11 explainer uses a mock adapter). Low-code: no key or token anywhere; screenshots show only fictional data, the sharing screenshot was cropped to drop my e-mail |
| Connector access | Code: grep for `fetch(`, `XMLHttpRequest`, `WebSocket`, `axios`. Low-code: any `IMPORTRANGE` / `IMPORTDATA` / `IMPORTXML`, add-ons, Apps Script, linked forms | ok | ok | Code: no network calls in `src`; the only data source is the frozen `BOOKINGS` constant. Low-code: none of these; the sheet reads only its own `Bookings` tab, with my account's rights as owner (`lowcode/formulas.md` lists every formula) |
| Dependency and platform updates (SCA) | Code: `npm audit` and `npm audit --omit=dev` in `app/`. Low-code: who patches Google Sheets and whether I can see its components | issue | n/a | Code: `npm audit`: 6 vulnerabilities (3 moderate, 1 high, 2 critical), all in dev tools: esbuild <=0.24.2 via vite 5.4 (any website can read the dev server), vitest 2.1.9 with @vitest/mocker and tinypool (critical prototype pollution). The fix is a breaking upgrade (vite 8, vitest 5), not done this week. `npm audit --omit=dev`: 0, so the built page ships none of them. Low-code n/a: Google patches the platform; the free plan shows no component list or version, so I cannot run SCA on it, only trust it |
| Safe manual runtime checks (DAST) | The hostile inputs above, typed into my own two builds only: my localhost page and my own private spreadsheet | ok | ok | Code: `invalid_time` for each, no script ran, no `<img>` created, the page kept working. Low-code: `invalid_time` for each, cells show text only; the side effect found is the misleading helper E5 ("B2 14:00-15:00" for a text duration), not shown to the student. No scanner was pointed at Google's servers or any other system |

**Only my own builds and my own account were tested:** yes

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | | | |
| Build and repair time | | | |
| Customization | | | |
| Security controls | | | |
| Versioning / portability | | | |
| Ongoing cost | | | |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
(paste here)
```

The answer, unedited:

```text
(paste here)
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| | | |
| | | |
| | | |

### 9.4 My recommendation

**Recommended:** code-based / low-code

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI produced, what it got
     wrong, and what you verified yourself. Name at least one test case (T1...).
     Worthless: "Low-code was easier but code is more flexible. AI helped a lot."
     Worth everything: "The builder's AI wrote the overlap rule with <=, so T7 (13:00, 60 min) came
     back Unavailable; I fixed the expression to <. The comparison answer said the builder 'encrypts
     all data', which I marked unsupported: nothing on the free plan's settings page says so. Setup
     took 34 minutes against 6." -->

<!-- Write your reflection below this line -->
