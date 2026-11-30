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
| Input validation | | |
| Core logic | | |
| User-facing output | | |

### 3.2 Build and run

The commands, exactly as in `code/README.md`:

```text
(paste here)
```

### 3.3 Demonstration

<!-- Name the screenshot(s) in evidence/ (code-....png) and say what each shows. Write below this line -->

### 3.4 AI prompts, edits and my own decisions

**Kind:** `prompt` (what you asked), `edit` (a substantive change to the AI's output) or `decision`
(a choice you made yourself). At least three rows, at least one `prompt` and one `decision`.

| # | Kind | What | Why |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |
| 3 | | | |

---

## 4. Task 3 — low-code implementation

### 4.1 Platform

| | |
| --- | --- |
| Platform | |
| Plan (`free` and its name) | |
| Built-in AI used? (`no` / `yes`: what it generated) | |
| Export in `lowcode/` (the file names, or `none`: see `lowcode/README.md`) | |

### 4.2 Configuration

How each part of the contract (§2.3) is configured in the builder.

| Part | How I configured it |
| --- | --- |
| Inputs | |
| Rules | |
| Outputs | |
| Sample data | |
| Expressions | |

### 4.3 Restrictions and workarounds

| Restriction | Workaround |
| --- | --- |
| | |

### 4.4 Incomplete, mocked or simulated

<!-- Everything in the low-code version that is incomplete, mocked or simulated, clearly labelled.
     "None" only if it is true. Write below this line -->

---

## 5. Task 4 — common test suite

At least eight cases, T1–T8, written **before** either version was built. **Category:** `normal`,
`boundary`, `invalid`, `repeated`, `error`, every one at least once. **Verdict:** `PASS`, `FAIL`,
`SIMULATED` or `NOT RUN`. A simulated result is never `PASS`.

| ID | Category | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | normal | Ainur Test · E1 · 2 | `confirmed` · "Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8." · E1 left 8 | | | | |
| T2 | boundary (last allowed seats value) | Bolat Test · E2 · 4 | `confirmed` · "Reserved 4 seats for Bolat Test at Robotics Demo. Seats left: 1." · E2 left 1 | | | | |
| T3 | boundary (one past the last) | Bolat Test · E2 · 5 | `invalid_seats` · "Choose 1 to 4 seats." · E2 left 5, nothing stored | | | | |
| T4 | boundary (one below the first) | Bolat Test · E2 · 0 | `invalid_seats` · "Choose 1 to 4 seats." · E2 left 5, nothing stored | | | | |
| T5 | invalid (empty name) | name of three spaces · E1 · 2 | `invalid_name` · "Enter a name of 2 to 40 characters." · E1 left 10, nothing stored | | | | |
| T6 | invalid (not a whole number) | Erlan Test · E1 · 2.5 | `invalid_seats` · "Choose 1 to 4 seats." · E1 left 10, nothing stored | | | | |
| T7 | repeated (same request twice) | Ainur Test · E1 · 2, submitted twice in a row | 1st: `confirmed`, E1 left 8. 2nd: `duplicate` · "Ainur Test already has a reservation for Board Games Night." · E1 still 8, one reservation stored | | | | |
| T8 | error (not enough seats) | Chen Test · E3 · 2 (E3 has 1 left after the seed) | `not_enough_seats` · "Only 1 seat left for Chess Workshop." · E3 left 1, nothing stored | | | | |

Every case starts from the sample data of section 2.3: E1 has 10 seats left, E2 has 5, E3 has 1 after Dana Seed's 2 seats. Code-based: reload the page before each case. Low-code: clear the request rows below the seed row before each case.

---

## 6. Task 5 — agentic code review

### 6.1 The review

How you made sure the assistant made no automatic changes, and what it was given:

<!-- Write below this line -->

What you sent, exactly:

```text
(paste here)
```

The answer, pasted unedited:

```text
(paste here)
```

### 6.2 The findings, investigated

At least **five**. **Area:** `correctness`, `security`, `maintainability`, `testing` or
`failure handling`. **Label:** `confirmed`, `plausible` or `unsupported`. A confirmed finding's
evidence names a file in `code/` or a test case (T1…).

| # | Finding (short) | Area | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

### 6.3 The first fix

**Finding:** #?

**What I changed, and why:**

The diff (`git diff`), or `not feasible` and why:

```text
(paste here)
```

The re-test (the real output, or the T-cases run again and their results):

```text
(paste here)
```

### 6.4 The second fix

**Finding:** #?

**What I changed, and why:**

The diff (`git diff`), or `not feasible` and why:

```text
(paste here)
```

The re-test (the real output, or the T-cases run again and their results):

```text
(paste here)
```

---

## 7. Task 6 — security assessment

### 7.1 Threat model

| Element | For this application |
| --- | --- |
| Assets | |
| Trust boundaries | |
| Attack surfaces | |
| Likely misuse | |

### 7.2 Inspection

**Result:** `ok`, `issue` or `n/a`.

| Area | What I inspected | Result | Evidence |
| --- | --- | --- | --- |
| Input / output handling | | | |
| Injection or XSS | | | |
| Permissions | | | |
| Public sharing | | | |
| Secrets | | | |

### 7.3 SAST, DAST and SCA

| Kind | What it is, in my words | What I applied to this project | Result |
| --- | --- | --- | --- |
| SAST | | | |
| DAST | | | |
| SCA | | | |

### 7.4 Agent tool permissions and prompt-injection exposure

<!-- At least 30 words: what the coding assistant could read, run and change, and where text a
     user types could reach a model as instructions. Write below this line -->

---

## 8. Task 7 — compare the approaches

### 8.1 Time, in minutes

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | | |
| Implementation | | |
| Debugging | | |
| Testing | | |

### 8.2 Comparison matrix

Evidence, not opinions. **Test pass count** as `N/M`, exactly as your §5 table counts it.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Test pass count | | | |
| Customization | | | |
| Maintainability | | | |
| Security controls | | | |
| Portability / versioning | | | |
| Cost | | | |

### 8.3 My selection

**Selected:** code-based / low-code

<!-- At least 40 words: why, for THIS feature, from the evidence above. Write below this line -->

---

## 9. Task 8 — final engineering decision

### 9.1 Summary

| | |
| --- | --- |
| Confirmed defects | |
| Fixes | |
| Remaining limitations | |
| Residual security risks | |

### 9.2 Release decision

**Decision:** Ready / Ready with conditions / Not ready

<!-- Keep one answer above. Ready is not allowed while a code-based case in section 5 is FAIL.
     Then at least 30 words: why, naming the findings or test cases it rests on. -->

<!-- Write your justification below this line -->

---

## 10. Reflection

<!-- 150-200 words, in your own words, without the assistant: how useful the AI was, which of its
     suggestions were wrong, and what you verified yourself.
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) found that seats=2.5 was accepted (finding 1,
     confirmed by T5). It also claimed the counter could go negative; T7 showed it cannot." -->

<!-- Write your reflection below this line -->

**Next improvement:**

---

## 11. AI evidence appendix

At least **two** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| Verification sources | |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| Verification sources | |

### 11.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |
