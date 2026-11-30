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
| Validation | | |
| Availability calculation | | |
| UI display | | |

### 4.2 How to run it

```text
(paste here)
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
(paste here)
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
(paste here)
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| | | | |
| | | | |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | |
| Plan (must be a free one: say so) | |
| Built-in AI used (`no`, or `yes` and for what) | |
| Export (what is in `lowcode/`) | |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | |
| Duration control | |
| Room-status control | |
| Current-time control | |
| Bookings data (where B1 and B2 live) | |
| Availability workflow (the rules, in order) | |
| Expressions or scripts (paste each one) | |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| | |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | | | | |
| T2 | 10:30, 60 min | Unavailable · `overlap` | | | | |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | | | | |
| T4 | 11:30, 0 min | validation error · `invalid_time` | | | | |
| T5 | 11:30, 121 min | validation error · `too_long` | | | | |
| T6 | 08:00, 30 min | validation error · `past_time` | | | | |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | | | | |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | | | | |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | | |
| Implementation | | |
| Debugging | | |
| Testing | | |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | | |
| Unresolved defects (a number) | | |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | | |
| How it is exported | | |
| How it is version-controlled | | |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| | |
| | |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | | | | |
| Permissions and public sharing | | | | |
| Secrets | | | | |
| Connector access | | | | |
| Dependency and platform updates (SCA) | | | | |
| Safe manual runtime checks (DAST) | | | | |

**Only my own builds and my own account were tested:** yes / no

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
