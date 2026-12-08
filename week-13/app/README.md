# Smart Campus Room Availability Checker

A one-page React + TypeScript app. A student enters a start time and a duration for the fictional
Room A-101, and the page says whether the room is free, with a reason code and a message.

- Fictional data only: bookings B1 10:00-11:00 and B2 14:00-15:00, kept in `src/booking.ts`.
- No login, no database, no backend, no API key. Nothing to configure.

## Setup

You need [Node.js](https://nodejs.org) 18 or newer (built with Node 24). From the repository root:

```text
cd week-13/app
npm install
```

## Run the tests

```text
npm test
```

This runs the whole Vitest suite once and exits. All tests must pass. `npx vitest run --reporter=verbose`
lists them one by one.

## Run the page

```text
npm run dev
```

Open the address it prints (normally http://localhost:5173). The page starts with 11:30, 60 minutes and
current time 09:00: press **Check availability**.

`npm run build` type-checks the project and writes the production files to `dist/` (not committed).

## Where things are

| File | What it does |
| --- | --- |
| `src/booking.ts` | the booking rules, the reason codes and the messages (pure functions) |
| `src/validate.ts` | turns the form's text into numbers for the rules |
| `src/App.tsx` | the page: shows the result, decides nothing |
| `src/explain.ts` | the Week 11 mock explanation of a result |
| `src/*.test.ts`, `src/App.test.tsx` | the tests |
| `AGENTS.md` | the rules for a coding agent working in this project |
