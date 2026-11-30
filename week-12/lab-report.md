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
| Baseline commit — Part 1, step 5 | |
| Code-based stack (language, framework, test runner) | TypeScript, React 18 + Vite 5, Vitest 2.1.9 |
| Low-code builder | |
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

### 3.2 SC1–SC6, for both builds

How each build will **show** the criterion: the field, the message, the rule.

| ID | Criterion (the deck's) | Code-based build | Low-code build |
| --- | --- | --- | --- |
| SC1 | Start time must be in the future. | | |
| SC2 | Duration must be greater than zero and at most 120 minutes. | | |
| SC3 | Overlapping bookings are unavailable. | | |
| SC4 | Blocked room is unavailable. | | |
| SC5 | Display a clear decision without changing existing bookings. | | |
| SC6 | Invalid input receives understandable feedback. | | |

### 3.3 Inputs and outputs

| Field | Type and allowed values | Code-based control or value | Low-code control or value |
| --- | --- | --- | --- |
| `start` | | | |
| `durationMinutes` | | | |
| `roomBlocked` | | | |
| `now` | | | |
| `bookings` | | | |
| `isAvailable` | | | |
| `reasonCode` | | | |
| `message` | | | |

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
| T1 | | | | | | |
| T2 | | | | | | |
| T3 | | | | | | |
| T4 | | | | | | |
| T5 | | | | | | |
| T6 | | | | | | |
| T7 | | | | | | |
| T8 | | | | | | |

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
