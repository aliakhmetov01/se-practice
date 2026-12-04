# AI Usage Disclosure — SIS #06

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code | claude-opus-5-5 | code-based implementation (Task 2), on my instruction "do the whole SIS for me"; also the two fixes of Task 5 | `code/` (all files), the commits `5900325`, `6e6655c`, `5625ce5` |
| Claude Code | claude-sonnet-5-5 | read-only code review (Task 5) | none — "do not modify files"; `git status --porcelain sis-06/code` empty before and after |
| Claude Code | claude-opus-5-5 | the low-code build in Google Sheets in my own Google account (I was already signed in), T1-T8 on both sides, DAST, the Share dialog (opened, not changed), every screenshot; drafting `report.md`, this file, `submission.yml`, `lowcode/` and the PR description | the spreadsheet "Club Night Seats (low-code, SIS 06)"; `evidence/`, `lowcode/`, `report.md`, `AI_USAGE.md`, `submission.yml` |

**The low-code platform's built-in AI:** not used
<!-- Say what it generated, and what you changed afterwards. -->
Gemini in Google Sheets was never opened.

**The code review ran in a mode where the assistant could not modify files, and `git status`
showed no change afterwards:** yes

**Every finding in report.md §6.2 was labelled after I opened the file or ran the case myself:** yes
Each label rests on a Node probe of the claim, the cited lines, or a test that failed before a fix
(report §6.2). The probes were run by the main Claude Code session on my instruction, not by the
reviewer.

**The eight test cases in report.md §5 were written before I built either version:** yes
`0c777ab sis-06: test cases before implementation` comes before `5900325` (code) and `1020432` (low-code).

**No simulated or mocked result is counted as PASS:** yes

**I tested only my own application, on my own machine or my own free account:** yes

**The acceptance criteria, the labels, the verdicts, the threat model, the selection, the decision
and the reflection are my own judgement, written by me:** yes

**Every output in report.md was pasted from a real run, unedited:** yes


**No real credentials, payment details, student records or personal data are anywhere in `sis-06/`:** yes


**Anything I accepted from the AI without fully understanding it:** yes
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->
`lowcode/formulas.md`, the `D2` status formula: the `SUMPRODUCT` duplicate check over the rows
above (`LOWER(TRIM(A$1:A1))=LOWER(TRIM(A2))`). It passed T7, but I have not traced by myself how
the array comparison works row by row.

Signed: Ali Akhmetov
Date: 30 November 2026
