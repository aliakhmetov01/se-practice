# ALI.dev: personal website of Ali Akhmetov

The personal website of Ali Akhmetov, a 2nd-year Information Systems student at KBTU (Almaty).
Four pages (Home, About, Projects, Contact) and a 404 page, in Kazakh, Russian and English, with a
light and a dark theme, an original pixel-art look, a "Cast the rod" animation that pulls a fact
about Ali out of a pixel pond, and a contact form whose messages are saved on the server.

Plain HTML5, CSS3 and JavaScript. No framework, no library, no CDN, no build step, no npm, no
external requests (no web fonts from other sites, no analytics, no trackers). PHP is used only for
the contact form handler.

## File structure

```text
site/
├── index.html            Home: name, study, goal; "Cast the rod" pixel pond and fact card
├── about.html            About: four "inventory slot" cards: Education, Interests, Olympiads, Plans
├── projects.html         Projects: Gym Booking System card, learning portfolio card
├── contact.html          Contact: LinkedIn, GitHub, the form, the privacy statement (#privacy)
├── 404.html              Not found, link back to Home (uses /assets/... paths, see below)
├── contact.php           Form handler: POST only, server-side checks, honeypot, saves to data/
├── .htaccess             HTTPS only, ErrorDocument 404, data/ and dotfiles closed, security headers
├── data/
│   └── .htaccess         "Require all denied": messages.jsonl is created here, never served
├── assets/
│   ├── css/style.css     Layout, pixel style, light and dark themes as CSS custom properties
│   ├── js/theme.js       Light / dark theme (loaded in <head>, not deferred, to avoid a flash)
│   ├── js/translations.js  window.TRANSLATIONS = { kk: {...}, ru: {...}, en: {...} }
│   ├── js/i18n.js        Picks the language, fills data-i18n texts, keeps ?lang= on links
│   ├── js/menu.js        Burger menu below 768 px
│   ├── js/fishing.js     The pixel pond on a <canvas> and the fact card
│   ├── js/contact.js     Form checks in the current language, sends with fetch
│   ├── img/favicon.svg   Pixel fish icon, drawn as SVG
│   └── fonts/            Press Start 2P (PressStart2P-Regular.ttf) and its licence (OFL.txt)
├── README.md             This file
└── AGENTS.md             Instructions for an AI coding assistant working on this site
```

## Run it locally

- **Without a server:** open `index.html` in a browser (double click). Every page, the languages,
  the themes, the menu and the fishing rod work from `file://`, because the translations are a
  JavaScript file, not JSON loaded with `fetch`. The contact form cannot be sent this way (there is
  no PHP): it shows the "no connection to the server" message, which is expected. Chrome also
  refuses to load font files from `file://` (a CORS rule), so from disk the headings use a local
  monospace fallback of the same width instead of Press Start 2P; through any local server or on
  the host the pixel font loads normally.
- **With PHP (to try the form):** in a terminal, inside the `site` folder, run
  `php -S localhost:8000` and open <http://localhost:8000/>. Sent messages appear in
  `data/messages.jsonl`. The PHP built-in server ignores `.htaccess`, so `data/` is not protected
  there and unknown URLs do not show `404.html`; both work on the real host.
- `404.html` uses root paths (`/assets/...`, `/index.html`) because Apache shows it for any wrong
  URL, also deep ones like `/a/b/c`. Opened straight from disk it therefore has no styles; look at
  it through `php -S` (<http://localhost:8000/404.html>) or on the host.

## Deploy to InfinityFree

1. Create the free hosting account and the subdomain (without a student ID in the name).
2. Open the control panel's **Online File Manager** (or connect with an FTP client using the FTP
   details from the control panel; never write them into this repository).
3. Upload the **contents** of `site/` into `htdocs/`, keeping the folders: `index.html` must end up
   directly in `htdocs/`. Make sure the dotfiles `.htaccess` and `data/.htaccess` are uploaded too
   (some FTP clients hide them).
4. Delete InfinityFree's default `htdocs/index2.html` if it is there.
5. In the control panel, turn on the free SSL certificate for the domain and wait until it is
   active. Then open `http://` + your domain: it must redirect to `https://`.
6. Check after upload: every page in kk / ru / en, the 404 page (open `/no-such-page`),
   `/data/messages.jsonl` and `/.htaccess` must answer **403 Forbidden**, and one test message
   through the form must show "Thank you".

If the host ever answers "500 Internal Server Error" for every page, the most likely cause is the
`Options -Indexes` line in `.htaccess`; remove that line and try again.

## Messages from the contact form

- `contact.php` appends one line of JSON per message to `data/messages.jsonl`:
  `{"time":"2026-12-04T10:00:00Z","lang":"ru","name":"...","email":"...","message":"..."}`.
  No IP address is stored. `<`, `>` and `&` are written as `<`, `>`, `&`.
- The file cannot be opened from the web (`data/.htaccess` and a rule in the root `.htaccess`).
- To read the messages: InfinityFree control panel → Online File Manager → `htdocs/data/` →
  open or download `messages.jsonl`. Each line is one message. Treat the text as plain text from a
  stranger: do not paste it into a web page.
- To delete a message (privacy statement): remove its line from the file and save.
- The handler stops saving (and answers with a server error) if the file grows past 5 MB.
- Never commit `data/messages.jsonl` (not even test messages from `php -S`): it holds visitors'
  names and e-mail addresses. Only `data/.htaccess` belongs in the repository.

## Licence of the font

The pixel font **Press Start 2P** (Copyright 2012 The Press Start 2P Project Authors) is used
unchanged under the **SIL Open Font License 1.1**; the licence text is in
[`assets/fonts/OFL.txt`](assets/fonts/OFL.txt). It is used only for the logo, headings and buttons;
body text uses the visitor's system font.

All graphics (the pond, the icons, the clouds, stars, grass and water) are drawn in code for this
site: CSS, inline SVG and `<canvas>`. There are no photos and no image files besides the SVG icon.
