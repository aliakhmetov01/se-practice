# AI Usage Disclosure — Week 12

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code (desktop app), fresh general-purpose sub-agent | claude-opus-5-5 | the code-based build, with the deck's implementation prompt and the contract (Task 3) | `app/src/booking.ts`, `app/src/validate.ts` (new), `app/src/App.tsx`, `app/src/index.css`, `app/src/availability.test.ts` (new), `app/src/App.test.tsx` (new). It also built `app/dist/` once and deleted it. |
| Google Sheets' built-in AI (Gemini) | not used | the low-code build: the builder's own AI was **not** opened (Task 4) | none |
| Claude Code, main session, driving the desktop app's browser pane | claude-opus-5-5 | the low-code build itself: it created the spreadsheet in my Google account (I signed in myself), typed every cell and formula, set the drop-down, ran T1-T8 and the hostile inputs, opened the Share dialog (read only), and downloaded the .xlsx export with my permission (Task 4, 5, 7) | the Google Sheet "Smart Campus A-101 (low-code)"; `lowcode/` (export, `bookings.csv`, `formulas.md`); `evidence/lowcode-*` |
| Claude Code, fresh general-purpose sub-agent with only the attached sections to read | claude-sonnet-5-5 (a different model from the builder) | the comparison, with the deck's comparison prompt exactly as written (Part 8) | none — a chat; it read two extracts of `lab-report.md` (sections 3 and 6-8) and nothing else |
| Claude Code, main session | claude-opus-5-5 | ran the whole lab on my instruction: branch and commits, baseline run and screenshot, the contract, review of every changed file, test/build/audit runs, T1-T8 on the code page, the screenshots (headless Edge and the browser pane), the clock log behind section 7, checking three claims of the comparison, and drafting `lab-report.md`, this file, `submission.yml` and the PR description | `week-12/` (everything except `README.md` and `tests/`) |

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.4):** yes
<!-- Name anything you accepted without reading. -->
Each file was read as a diff against §3.3 before the commit `week-12: code-based build`, the main Claude Code session doing the reading and the runs on my instruction. The six decisions and their reasons are in §4.4; all six are `accept`, because no rule had been added, loosened or reordered.

**The contract and T1–T8's expected results were committed before either build:** yes
`7e940ad week-12: contract and test inputs before implementation` comes before `c42ecf9 week-12: code-based build` and `0983b80 week-12: low-code build`.

**No booking rule was changed to make one build pass:** yes
The one change during testing was the low-code *message* (T2: the overlap sentence lost the booking name); the `reasonCode` formula in `Check!B8` was not touched. In the code build nothing was changed after the builder's answer.

**No simulated, mocked or hand-typed result is counted as a PASS in §6:** yes
Every observed cell is what the page or the sheet showed, read off the screen or a screenshot. The code page's T3 first came back `available` because the browser tool had not really ticked the checkbox; that run is recorded in §6 and not counted, only the re-run with a real click is.

**I tested only my own builds and my own account in §8:** yes
My localhost dev server and my own private spreadsheet. No scanner was run against Google or anything else.

**I labelled every claim in §9.3 after checking it myself:** yes
Each label rests on a file, a command or a screenshot named in the "What I checked" column; the main Claude Code session did those checks on my instruction, not the comparing sub-agent.

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** yes
<!-- If "yes": which one, the exact model, and for which section. -->
No other product. The same tool, Claude Code (claude-opus-5-5) in the main session, drafted the text of every section of `lab-report.md`. That includes §9.5 and §10, which the README asks to be my own, so I have to rewrite §10 myself before the PR is graded.

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes
The outputs were captured with `NO_COLOR=1` and pasted from those files. One change, noted where it happens: in §4.3 the builder's answer had its own triple-backtick fence around its test output, shown as `~~~` so the block stays one block.

**Anything I accepted from the AI without fully understanding it:**
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->
`app/src/availability.test.ts`: the grid test that compares the code with "an independent copy" of the README 3.3 table. I rely on it passing, but I did not check line by line that the copy really is independent of `decide()`. Also why Google Sheets' `FILTER` returned nothing inside `SWITCH` but worked in a plain cell: I worked around it (helper `E5`) without knowing the cause.

Signed: Ali Akhmetov
Date: 30 November 2026
