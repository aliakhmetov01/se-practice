# Week 13 — Lab report

**Name:** Ali Akhmetov
**Group:** Monday 16:00-19:00
**Date:** 8 December 2026

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.
Write GitHub's real issue and pull request numbers (`#4`, not "Issue 1") wherever a number is asked.

---

## 1. Setup

| | |
| --- | --- |
| Starting point (`week-12`, `week-11` or `new`) | week-12 |
| Baseline commit — Part 1, step 5 | 35f3c87 |
| Stack (language, framework, test runner) | TypeScript, React 18 + Vite 5, Vitest 2.1.9 |
| Test command | `npm test` (in `week-13/app`; runs `vitest run`) |
| My GitHub username | aliakhmetov01 |
| My reviewer's GitHub username (reviews my PR) | aidarbekzhan |
| The classmate whose PR I review (GitHub username) | aidarbekzhan |
| AI chat for Parts 7–8 (tool) | Claude Code (desktop app): a fresh read-only sub-agent for each part |
| Its exact model (with its version, or `not displayed`) | claude-sonnet-5-5 (Claude Sonnet 5.5) |

---

## 2. Task 1 — the repository baseline

### 2.1 README and .gitignore

| | |
| --- | --- |
| Setup command in `app/README.md` | `cd week-13/app`, then `npm install` |
| Test command in `app/README.md` | `npm test` |
| What `app/.gitignore` excludes | secrets (`.env`, `.env.*` except `.env.example`), `node_modules/`, `dist/`, `coverage/`, `.vite/`, `*.tsbuildinfo`, `*.log`, editor and OS files |

The output of `git check-ignore -v week-13/app/.env week-13/app/<your generated folder>`, from the
repository root:

```text
> git check-ignore -v week-13/app/.env week-13/app/node_modules
week-13/app/.gitignore:2:.env	week-13/app/.env
week-13/app/.gitignore:7:node_modules/	week-13/app/node_modules
```

### 2.2 The baseline tests

The test command and its **real** output on the baseline, before any change:

```text
> cd week-13/app
> npm test

> smart-campus-availability@0.0.0 test
> vitest run


 RUN  v2.1.9 C:/Users/alyok/se-practice/week-13/app

 ✓ src/booking.test.ts (20 tests) 9ms
 ✓ src/App.test.tsx (3 tests) 3ms
 ✓ src/explain.test.ts (15 tests) 62ms
 ✓ src/availability.test.ts (36 tests) 177ms

 Test Files  4 passed (4)
      Tests  74 passed (74)
   Start at  13:21:25
   Duration  867ms (transform 289ms, setup 0ms, collect 486ms, tests 251ms, environment 1ms, prepare 817ms)
```

---

## 3. Task 2 — the issues

### 3.1 Two issues

| | Issue #1 — the message | Issue #2 — the regression test |
| --- | --- | --- |
| GitHub number | #23 | #24 |
| Title | Improve feedback for invalid duration > 120 | Add a regression test for 121 minutes |
| Current behaviour | 11:30, 121 min (now 09:00) shows `too_long` and "A booking can last at most 120 minutes." It does not say what was entered or what to do | No test pins the new 121-minute message; the Week 12 test T5 pins only the old sentence |
| Expected behaviour | The message names the limit (120), the duration entered (121) and what to do. The reason code stays `too_long`; nothing else changes | A test named C3 fails if the 121-minute message or its reason code changes |
| Acceptance criteria | AC2 duration is > 0 and <= 120 minutes: 121 is still `too_long`, 120 is still `available`. AC6 invalid inputs show understandable feedback: the message says 120, 121 and what to do | C3 (11:30, 121 min) is checked: `too_long` and a message naming 120 (AC2, AC6). C2 (11:30, 120 min) is still `available` (AC2). `npm test` passes |
| Owner (assignee) | aliakhmetov01 | aliakhmetov01 |
| Labels | `enhancement` | `enhancement` |
| Status (board column or open / closed) | open | open |
| Linked to | #24 (#24 links back to it) | Related to #23 |

### 3.2 The board

<!-- What evidence/issues.png shows: the board or the list, and where each issue is. Write below this line -->

`evidence/issues.png` is the issue list of my repository (public view, not signed in): #23 and #24, both **open**, both with the label `enhancement`, both assigned to me. It was taken before the pull request was merged.

---

## 4. Task 3 — the branch and the change

### 4.1 The branch

| | |
| --- | --- |
| Branch name | fix/duration-feedback |
| Created from | `week-13` at 35f3c87 (the baseline) |

### 4.2 Its commits

One row per commit on the branch. The message is the one you wrote, copied.

| Commit (short hash) | Message | Issue |
| --- | --- | --- |
| 93222b0 | Explain the 120-minute limit for long requests (#23) | #23 |
| d8484e9 | Add the C3 regression test for 121 minutes (#24) | #24 |

### 4.3 The changed files

| File in `app/` | What changed | Issue |
| --- | --- | --- |
| `src/booking.ts` | the `too_long` message; the `too_long` decision now carries `durationMinutes` so the message can name it. Three lines; no rule and no booking | #23 |
| `src/availability.test.ts` | T5 expects the new sentence (#23); new C3 tests for 121 and 180 minutes and a C2 test for 120 (#24) | #23, #24 |

### 4.4 The message, before and after

| | Message for 11:30, 121 min |
| --- | --- |
| Before (baseline) | A booking can last at most 120 minutes. |
| After (branch) | 121 minutes is too long: a booking can last at most 120 minutes. Choose 120 minutes or less, or split it into shorter bookings. |

---

## 5. Task 4 — the tests

### 5.1 C1–C7, before and after

**Input** and **Expected** come from README §3.4. **Observed:** the reason code, then the message.
**Verdict** (for the branch): `PASS`, `FAIL` or `NOT RUN`.

| ID | Input | Expected | Before: observed | After: observed | Verdict |
| --- | --- | --- | --- | --- | --- |
| C1 | 11:30, 0 min | `invalid_time` | `invalid_time`: "Enter a whole duration from 1 to 120 minutes." | `invalid_time`: "Enter a whole duration from 1 to 120 minutes." | PASS |
| C2 | 11:30, 120 min | `available` | `available`: "Room A-101 is available 11:30-13:30." | `available`: "Room A-101 is available 11:30-13:30." | PASS |
| C3 | 11:30, 121 min | `too_long`, with the new message | `too_long`: "A booking can last at most 120 minutes." | `too_long`: "121 minutes is too long: a booking can last at most 120 minutes. Choose 120 minutes or less, or split it into shorter bookings." | PASS |
| C4 | 10:30, 60 min | `overlap` | `overlap`: "Overlaps the booking 10:00-11:00." | `overlap`: "Overlaps the booking 10:00-11:00." | PASS |
| C5 | 11:30, 60 min, blocked = yes | `room_blocked` | `room_blocked`: "Room A-101 is blocked." | `room_blocked`: "Room A-101 is blocked." | PASS |
| C6 | 13:00, 60 min | `available` | `available`: "Room A-101 is available 13:00-14:00." | `available`: "Room A-101 is available 13:00-14:00." | PASS |
| C7 | after C1-C6, the list of bookings | `unchanged` | `unchanged`: B1 10:00-11:00, B2 14:00-15:00 | `unchanged`: B1 10:00-11:00, B2 14:00-15:00 | PASS |

Both runs are on the page itself: a production build of the baseline (35f3c87) and one of the branch, opened in headless Edge, each case typed in and **Check availability** pressed, with the current time set to 09:00 for every case.

### 5.2 The suite on the branch

The regression test (file and test name):

<!-- e.g. src/request.test.ts, "C3: 121 minutes is too_long and says the limit". Write below this line -->

`src/availability.test.ts`, "C3: 121 minutes is too_long and says the limit, what was entered and what to do". Next to it: "C3: the message names the duration that was entered, not a fixed 121" and "C2: 120 minutes, the limit, is still available".

Do they catch a regression? Three temporary edits to `booking.ts`, each undone afterwards: a fixed "121" in the message fails the second C3 test; `>=` instead of `>` (120 becomes `too_long`) fails 7 tests, C2 among them; dropping "or split it into shorter bookings" fails T5.

The test command and its **real** output on the branch:

```text
> cd week-13/app
> npm test

> smart-campus-availability@0.0.0 test
> vitest run


 RUN  v2.1.9 C:/Users/alyok/se-practice/week-13/app

 ✓ src/booking.test.ts (20 tests) 8ms
 ✓ src/App.test.tsx (3 tests) 3ms
 ✓ src/explain.test.ts (15 tests) 63ms
 ✓ src/availability.test.ts (39 tests) 169ms

 Test Files  4 passed (4)
      Tests  77 passed (77)
   Start at  13:53:45
   Duration  706ms (transform 152ms, setup 0ms, collect 316ms, tests 242ms, environment 1ms, prepare 562ms)
```

### 5.3 Before and after

<!-- What evidence/before.png and evidence/after.png show. Write below this line -->

The same request, 11:30 and 121 minutes at 09:00, room not blocked. `before.png` (baseline): Unavailable, `reasonCode: too_long`, "A booking can last at most 120 minutes." `after.png` (branch): still Unavailable and `too_long`, now with the new sentence. The bookings B1 and B2 are the same in both.

---

## 6. Task 5 — the pull request

| | |
| --- | --- |
| Pull request URL | |
| Base ← compare | `week-13` ← `fix/duration-feedback` |
| Title | Explain the 120-minute limit for long requests |
| Issues linked | #23 and #24 |

The description as it stands on GitHub, pasted:

```text
## Problem
A student who asks for 121 minutes is told only "A booking can last at most 120 minutes." The message does not say what was entered or what to do (#23), and no test pins a better one (#24).

Now it says: "121 minutes is too long: a booking can last at most 120 minutes. Choose 120 minutes or less, or split it into shorter bookings." The reason code is still `too_long`.

Related to #23 and #24.

## Changed files
- `week-13/app/src/booking.ts`: the new `too_long` message; the decision now carries the entered duration so the message can name it. No rule, rule order or booking changed.
- `week-13/app/src/availability.test.ts`: T5 expects the new sentence (#23); new tests C3 (121 and 180 minutes) and C2 (120 is still `available`) (#24).

## Test evidence
`npm test` on the branch: 4 files, **77 passed** (74 on the baseline `35f3c87`). `npx tsc` is clean.

| Case | Input | Before | After |
| --- | --- | --- | --- |
| C1 | 11:30, 0 min | `invalid_time` | `invalid_time` |
| C2 | 11:30, 120 min | `available` | `available` |
| C3 | 11:30, 121 min | `too_long`, old message | `too_long`, **new message** |
| C4 | 10:30, 60 min | `overlap` | `overlap` |
| C5 | 11:30, 60 min, blocked | `room_blocked` | `room_blocked` |
| C6 | 13:00, 60 min | `available` | `available` |
| C7 | bookings after C1-C6 | unchanged | unchanged |

Before:
![before](https://raw.githubusercontent.com/aliakhmetov01/se-practice/week-13/week-13/evidence/before.png)
After:
![after](https://raw.githubusercontent.com/aliakhmetov01/se-practice/week-13/week-13/evidence/after.png)

## Risks
- Low: one message changes. The message now repeats the number the student typed; it is a parsed whole number (markup never gets that far) and React shows it as text.
- T5 pins the exact sentence, so a later wording change must update that test.
- No test clicks the real page: the suite calls the same function the button calls. C1-C7 were run on the page itself.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

---

## 7. Task 6 — the human code review

### 7.1 The review I received

| | |
| --- | --- |
| Reviewer (GitHub username) | aidarbekzhan |

Copy each comment as written. **Changed:** what you changed in reply, or `no` and why.

| # | The reviewer's comment | My answer | Changed |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |

**Decision:** approve / request changes / reject

<!-- The reviewer's justification, as written on the PR. Write below this line -->

### 7.2 The review I gave

| | |
| --- | --- |
| The pull request I reviewed (URL) | |

| # | My comment | The author's answer | Changed |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |

**Decision:** approve / request changes / reject

<!-- My justification, as I wrote it on the PR. Write below this line -->

---

## 8. Task 7 — the simulated AI-agent review

### 8.1 The prompt and the answer

What you sent, exactly (and what you attached: the diff):

```text
Review this pull request diff in read-only mode: do not rewrite or modify any file. Review it three times, as three reviewers: a security reviewer (permissions, secrets, input risks), a performance reviewer (unnecessary work, regressions) and a test reviewer (missing cases, weak assertions). For each finding give the file and line, a severity (high, medium or low) and the evidence. The diff is the file C:/Users/alyok/se-practice/week-13/evidence/fix.diff; the project it changes is C:/Users/alyok/se-practice/week-13/app (open its files only to check line numbers and context). Answer in plain text, without code fences.
```

The answer, unedited:

```text
Review of fix.diff (read-only; no files modified). The change makes the too_long message state the entered duration and advice. It adds durationMinutes to the too_long Decision, builds the new message in messageFor, updates the T5 expectation and adds three tests. Line numbers refer to files under C:/Users/alyok/se-practice/week-13/app/src.

SECURITY REVIEWER
No high or medium findings. Reasons: no secrets, permissions or network code are touched. The only new input-derived value in the message is durationMinutes, and it is a number. validate.ts lines 36-47 (parseDuration) only passes values matching /^-?\d+(?:\.\d+)?$/, and booking.ts line 88 rejects non-integers and values <= 0 before the too_long rule. So markup or script text cannot reach the message. App.tsx line 124 renders it as a React text node ({result.message}), so it is escaped.

1. Low - booking.ts line 130 (messageFor, too_long). The message interpolates a user-controlled number with no cap. A very long digit string such as 25 nines passes the regex, and Number() turns it into 1e+25. The message would then read "1e+25 minutes is too long". This is not exploitable. It is a cosmetic and information-hygiene issue, and it also makes the message length less predictable. Evidence: the NUMBER regex at validate.ts line 35 has no length or magnitude limit. Suggest clamping the displayed value or rejecting absurd durations upstream.

2. Low - explain.ts line 56 (system prompt text), line 177 (too_long explanation) and line 198 (mock adapter). These still say "longer than 120 minutes" or the "120-minute limit" and are hard-coded, not derived from MAX_DURATION_MINUTES. This is a consistency issue, not a vulnerability. If the limit changes, the explanations and the new message could disagree. I found no security impact from the new message text, because the explain path builds its text from the reason code only.

PERFORMANCE REVIEWER
No high or medium findings. The added work is one number in a returned object and one template string, only on the too_long path. There is no loop, I/O or extra render. The Decision union gains a field, with no cost.

1. Low - booking.ts line 164 (the function that returns decide(...).reasonCode). It builds the full Decision and then discards everything but the code. Adding durationMinutes to the too_long object adds negligible allocation here. This is a note, not a regression. No action is needed.

2. Low - booking.ts line 130. The message is rebuilt on every call. This is trivial, and the line is long and duplicates the literal 120 through MAX_DURATION_MINUTES. It is fine for performance but harder to maintain. Suggest splitting the string.

TEST REVIEWER
1. Medium - availability.test.ts lines 62-67 (existing T5) and the new test at lines 283-289 (C3). They overlap. T5 asserts the whole message with toEqual and a copy of the full long literal. The C3 test asserts the same message by pieces. Any wording change now breaks two tests, and the full-string copy duplicates the production literal (booking.ts line 130). The assertions are partly brittle and partly redundant. Suggest keeping the exact string in one place and using the pieces elsewhere.

2. Medium - availability.test.ts new tests (diff lines 19-42, file lines 282-306). There is no test at the lowest edge above the limit with exact singular and plural wording, and nothing covers large or odd inputs. Missing cases: a leading-zero input such as '0121', whitespace such as ' 121 ', a very large number (the 1e+25 case from finding 1 under SECURITY), and a decimal such as '120.5' (which should stay invalid_time and so show no too_long message). I checked the code paths for these and they are plausible but untested.

3. Medium - no unit-level test of messageFor or decide in booking.test.ts. The grep found no too_long reference in booking.test.ts, App.test.tsx or explain.test.ts, so the new durationMinutes field on the Decision is only checked through the form wrapper. A test that decide() returns { reasonCode: 'too_long', durationMinutes: 121 } is missing. There is also no test that the message is actually rendered in the page (App.test.tsx), so the UI path to App.tsx line 124 is unverified for this message.

4. Low - availability.test.ts line 294-295. The 180-minute test only checks the prefix with a regex. It does not check the limit or the advice. A hard-coded 121 in messageFor would be caught, but a missing limit or advice for other values would not.

5. Low - availability.test.ts lines 287-289. toContain('at most 120 minutes') and 'Choose 120 minutes or less' are substring checks. They do not check the "split it into shorter bookings" part of the advice, which the C3 title ("what to do") covers only partially.

6. Low - the 120-minute test (lines 35-41 of the diff block, about file line 298) duplicates the existing boundary test at availability.test.ts lines 146-149 ('SC2: 1 and 120 minutes are allowed'). It adds a full toEqual for the available message, which is mild value, but it is not related to the changed code.

7. Low - the existing order test at availability.test.ts line 120-131 only checks reason codes, not messages, so the rule 1 before rule 3 case (23:30 for 121 minutes giving invalid_time) is not checked against the new message. Message regression for the neighbouring rule is not covered by the new tests.
```

### 8.2 The findings, classified

**Reviewer:** `security`, `performance` or `tests`. **Severity:** `high`, `medium` or `low`.
**Classification:** `confirmed`, `unverified` or `unsupported`, after your own check.

| Reviewer | Finding | File and line | Severity | Classification | What I checked |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
| | | | | | |
| | | | | | |

---

## 9. Tasks 8–9 — the background-agent task, the merge, the evidence

### 9.1 The agent-task prompt and the answer

What you sent, exactly (the deck's prompt, then the file list and test command you gave it):

```text
Draft a bounded background-agent task for a 121-minute validation test. Use an isolated feature branch and fictional test data only. Allow only repository inspection, focused edits and local tests. Return a diff, test output and a reviewable PR description. Require human approval before merge; do not deploy.

Project files (week-13/app): AGENTS.md, README.md, .gitignore, index.html, package.json, package-lock.json, tsconfig.json, vite.config.ts, src/App.tsx, src/App.test.tsx, src/availability.test.ts, src/booking.ts, src/booking.test.ts, src/explain.ts, src/explain.test.ts, src/validate.ts, src/index.css, src/main.tsx
Test command (from week-13/app): npm test
Answer from this message alone, without opening any file, in plain text without code fences.
```

The answer, unedited:

```text
BACKGROUND-AGENT TASK: WEEK-13 BOOKING APP VALIDATION TEST (121-MINUTE LIMIT)

Objective
Validate that a bounded background agent can make one small, focused change in week-13/app, test it locally, and hand back a reviewable result. A human decides whether to merge. The agent never merges or deploys.

Time box
Hard limit of 121 minutes of wall-clock time from start. Suggested pacing:
- Minutes 0-20: inspect the repository.
- Minutes 20-35: write a plan and post it as the first checkpoint.
- Minutes 35-90: make the edits and run tests.
- Minutes 90-110: produce the deliverables.
- Minutes 110-121: reserve for wrap-up only.
If the limit is reached, stop. Report what is done and what is not, and do not start new work.

Setup
- Create an isolated feature branch from the current default branch. Suggested name: agent/week13-validation-test.
- Work only inside week-13/app. Do not touch other directories.
- Use fictional test data only. Examples: "Test Customer A", "Alex Example", example.com addresses, and made-up dates and slots. Never use real names, emails, phone numbers or customer data.

Allowed
- Repository inspection. Read AGENTS.md first and follow it. Then read README.md, package.json, and the files under src/ (App.tsx, booking.ts, explain.ts, validate.ts and their tests).
- Focused edits to source and test files under week-13/app/src, limited to one small, well-defined change. Examples: tighten one validation rule in validate.ts, or fix one edge case in booking.ts or explain.ts, each with matching tests. Choose the change after inspection and state it in the plan.
- Local tests only, run from week-13/app with: npm test
- Local git commits on the feature branch.

Not allowed
- Merging to any branch, including the default branch. Pushing to the default branch.
- Deploying, publishing, or running any release or CI-trigger step.
- Network calls other than what npm test itself needs. Do not install new dependencies or change package.json or package-lock.json unless the human approves in advance.
- Editing AGENTS.md, .gitignore, tsconfig.json, vite.config.ts or any config or lockfile.
- Reading or using secrets, .env files or credentials.
- Deleting files, rewriting history, or force-pushing.
- Any action outside the repository.
- Anything beyond the single change described in the plan. If scope seems to need widening, stop and ask.

Stop conditions
Stop and report instead of continuing if any of these happens:
- The tests fail twice in a row after a fix attempt and the cause is unclear.
- AGENTS.md conflicts with this task.
- The change would need a disallowed action.
- Real personal data appears in the repo. Report its location without copying it.

Deliverables (return all four in the final report)
1. Diff: the full git diff of the feature branch against its base, plus a list of changed files.
2. Test output: the complete output of npm test run after the final edit, with pass/fail counts. Also state the baseline result from before any edits, so the human can compare.
3. PR description, ready for review, with these sections:
   - Summary: what changed and why, in two or three sentences.
   - Changes: bullet list by file.
   - Testing: the command run and the results, with new or updated tests named.
   - Test data: confirmation that only fictional data was used.
   - Risks and limits: known gaps, anything not verified, anything skipped.
   - Review checklist for the human: diff reviewed, tests re-run locally, scope matches the plan.
   - Statement: "Do not merge without human approval. No deployment is part of this change."
   Do not open or merge a real PR unless the human asks. A draft PR is acceptable only if explicitly requested.
4. Run log: the time spent per phase, the commands run, and any stop conditions hit.

Approval gate
The agent ends with the deliverables above and waits. A human reviews the diff, test output and PR description, and alone decides whether to merge. Merge and deployment are outside this task.

Success criteria
- Work stayed inside the time limit and the allowed actions.
- The branch contains one focused change with passing tests.
- All four deliverables are present and accurate.
- No real data, no merge, and no deployment.
```

### 9.2 My background-agent task

What I changed in the AI's draft: it read "121-minute validation test" as a **121-minute time limit for the agent** and planned an invented change ("tighten one validation rule"), so its goal, its time box and its freedom to choose the edit are all replaced. It also branched from the default branch, which here has no `week-13/app` at all, allowed every file under `src/`, and told the agent not to open a pull request, although one must come back. I kept its stop conditions and its rule of reporting the baseline test result too.

| | |
| --- | --- |
| Goal (the issue) | #24: add one regression test, C3, for the request 11:30 + 121 minutes (now 09:00, not blocked). It checks the reason code `too_long` and a message that names 120. Fictional data only: Room A-101, B1 and B2 |
| Allowed files | edit: `week-13/app/src/availability.test.ts` only. Read: `week-13/app/src/booking.ts`, `week-13/app/src/validate.ts`, `week-13/app/AGENTS.md`, `week-13/app/package.json` |
| Allowed commands | in `week-13/app`: `npm ci` (once, at the start), `npm test`, `npx tsc`. In git: `status`, `diff`, `log`, `checkout -b agent/c3-regression-test`, `add` of the allowed file, `commit`, `push` of that branch only |
| Runtime limit | 20 minutes in total, and at most 3 test-and-fix rounds. After that it stops and reports what is unfinished |
| Sandbox | a disposable container with a fresh clone of `fix/duration-feedback`, on its own branch `agent/c3-regression-test`; no secrets mounted, a token that can push that one branch and open a pull request; network only to GitHub and the npm registry |
| Forbidden | secrets, keys, tokens or `.env` files; production systems or real data; any deployment; merging, or pushing to `main`, `week-13` or `fix/duration-feedback`; changing `booking.ts`, a booking rule or B1/B2; weakening, skipping or deleting a test; adding a package; force-push |
| Must return | the branch `agent/c3-regression-test`; the diff (one test file); the full test logs of `npm test` before and after its edit; a pull request that names #24, with Problem, Changed files, Test evidence and Risks |
| Human approval | a classmate (aidarbekzhan) reviews and approves the pull request; I merge it. The agent never approves or merges, and a failing test or a second changed file means no approval |
| Rollback | before the merge: close the pull request and delete the branch, nothing else has changed. After it: `git revert -m 1 <merge commit>` on a new branch, through a pull request, then `npm test` again |

### 9.3 The merge gate

**Met:** `yes` or `no`.

| Gate (deck slide 29) | Met | Evidence |
| --- | --- | --- |
| Issue is clear and linked to the PR | | |
| Diff is focused; no secrets or unrelated changes | | |
| Required tests pass and evidence is visible | | |
| Reviewer questions are answered | | |
| Human reviewer approves before merge | | |

**Decision:** MERGED / NO MERGE

| | |
| --- | --- |
| Merge commit (if merged) | |
| Blocker and next step (if NO MERGE) | |

`git log --oneline --graph -n 12` on `week-13`, after the decision:

```text
(paste here)
```

### 9.4 The evidence trace

| | |
| --- | --- |
| Issue IDs | |
| Branch | |
| Commit IDs | |
| Pull request | |
| Reviewer | |
| Test result | |
| Final merge status | |

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the collaboration prevented or
     improved. Name at least one issue (#4), case (C3) or review comment.
     Worthless: "Code review is important and teamwork helps. AI was useful."
     Worth everything: "My reviewer asked whether C2 still passed, and it did not: my new check used
     >= 120, so 120 minutes became too_long. Without the review that would have reached week-13.
     The AI's security reviewer said the message 'leaks the duration', which I marked unsupported:
     it is the student's own input. Issue #5's test now pins both the code and the limit." -->

<!-- Write your reflection below this line -->
