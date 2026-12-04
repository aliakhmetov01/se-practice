# Club Night Seats — code-based version

Reserve 1 to 4 seats for a club event (SIS #06, contract in `../report.md` section 2.3).
Plain HTML, CSS and JavaScript ES modules. No framework and no third-party packages, so there is
nothing to install.

| Part | File |
| --- | --- |
| Input validation (rules R1-R3) | `src/validate.js` — `validateRequest` |
| Core logic (rules R4-R6) | `src/logic.js` — `reserve`, `seatsLeft` |
| User-facing output | `src/render.js` — `messageFor`, `showResult`, `showEvents` |
| Wiring (form → logic → output) | `src/app.js` |
| Sample data | `src/data.js` |
| T1-T8 as automated tests | `test/cases.test.js` |

## Run it

Needs Python 3 (only for its built-in web server; browsers do not load ES modules from `file://`)
and Node 18 or newer for the tests. From the `sis-06/code` folder:

```text
python -m http.server 8000 --bind 127.0.0.1
# then open http://127.0.0.1:8000/ in a browser

npm test
# or, without npm: node --test
```

A page reload returns to the sample data: reservations live only in memory.
