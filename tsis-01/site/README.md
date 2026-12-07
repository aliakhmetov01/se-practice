# ALI.dev: personal website of Ali Akhmetov

The personal website of Ali Akhmetov, a 2nd-year Information Systems student at KBTU (Almaty).
Four pages (Home, About, Projects, Contact) and a 404 page, in Kazakh, Russian and English, with a
light and a dark theme, an original pixel-art look and a contact form whose messages are saved on
the server.

Every page stands in front of **Riverside Valley**, a living pixel-art valley drawn on a canvas.
By day it has a dithered sky, drifting clouds, a snowy ridge, hills with trees, a flower meadow and
a flowing river; by night a Milky Way, twinkling stars, a moon, shooting stars and fireflies. The
theme button plays a short sunset or sunrise, and each page shows its own stretch of the valley.
On Home, "Cast the rod" plays a whole catch: the cast, the splash, the bite, the paper breaking out
of the water and flying into the catch slot, where it unfolds into a ruled-paper card with a fact
about Ali. All text sits on opaque panels, never on the scene. One key in the header pauses every
animation, and nothing moves for visitors who ask their system for reduced motion.

Plain HTML5, CSS3 and JavaScript. No framework, no library, no CDN, no build step, no npm, no
external requests (no web fonts from other sites, no analytics, no trackers). PHP is used only for
the contact form handler.

## File structure

```text
site/
├── index.html            Home: name, study, goal; the river pond, "Cast the rod", the catch slot
├── about.html            About: four cards: Education, Interests, Olympiads, Plans
├── projects.html         Projects: Gym Booking System card, learning portfolio card
├── contact.html          Contact: LinkedIn, GitHub, the form, the privacy statement (#privacy)
├── 404.html              Not found, a small pixel river, link back to Home (uses /assets/... paths)
├── contact.php           Form handler: POST only, server-side checks, honeypot, saves to data/
├── .htaccess             HTTPS only, ErrorDocument 404, data/ and dotfiles closed, security headers
├── data/
│   └── .htaccess         "Require all denied": messages.jsonl is created here, never served
├── assets/
│   ├── css/style.css     Layout, panels, header and signs, buttons, both themes as CSS custom
│   │                     properties, page animations, view transitions
│   ├── css/scene.css     The fixed valley layer behind every page and its CSS fallback
│   ├── css/pond.css      Home only: the pond, the catch slot, the fact card and the catch line
│   ├── js/theme.js       Theme, pause key and view-transition hooks (in <head>, not deferred)
│   ├── js/translations.js  window.TRANSLATIONS = { kk: {...}, ru: {...}, en: {...} }
│   ├── js/i18n.js        Picks the language, fills data-i18n texts, keeps ?lang= on links
│   ├── js/menu.js        Burger menu below 768 px
│   ├── js/scene.js       The valley canvas: sky, river, stars, sunset and sunrise, camera pan
│   ├── js/fishing.js     Home only: the pond canvas, the catch and the fact card
│   ├── js/contact.js     Form checks in the current language, sends with fetch
│   ├── img/favicon.svg   Pixel fish icon, drawn as SVG
│   └── fonts/            Press Start 2P (PressStart2P-Regular.ttf) and its licence (OFL.txt)
├── README.md             This file
└── AGENTS.md             Instructions for an AI coding assistant working on this site
```

Every page loads its files in the same order: first `style.css`, `scene.css` and, on Home only,
`pond.css`; then `theme.js`, not deferred (it sets the theme and the pause choice before the first
paint, so nothing flashes; after the stylesheets, so the page transitions are not cancelled); then,
deferred, `translations.js` and `i18n.js` with `blocking="render"` (the page is first painted in
the visitor's language, never in English first), `menu.js`, `scene.js`, and finally `fishing.js`
(Home) or `contact.js` (Contact).

## Run it locally

- **Without a server:** open `index.html` in a browser (double click). Every page, the languages,
  the themes, the menu, the valley and the fishing rod work from `file://`, because the
  translations are a JavaScript file, not JSON loaded with `fetch`. Only the camera pan and the
  page transitions need `http://`; from disk the pages simply load. The contact form cannot be
  sent this way (there is no PHP): it shows the "no connection to the server" message, which is
  expected. Chrome also refuses to load font files from `file://` (a CORS rule), so from disk the
  headings use a local monospace fallback of the same width instead of Press Start 2P; through any
  local server or on the host the pixel font loads normally.
- **With PHP (to try the form):** in a terminal, inside the `site` folder, run
  `php -S localhost:8000` and open <http://localhost:8000/>. Sent messages appear in
  `data/messages.jsonl`. The PHP built-in server ignores `.htaccess`, so `data/` is not protected
  there and unknown URLs do not show `404.html`; both work on the real host.
- `404.html` uses root paths (`/assets/...`, `/index.html`) because Apache shows it for any wrong
  URL, also deep ones like `/a/b/c`. Opened straight from disk it therefore has no styles; look at
  it through `php -S` (<http://localhost:8000/404.html>) or on the host.

## Animations, the pause key and reduced motion

- **Pause key** (the pause-bars button next to the theme button): one press stops every animation
  the visitor did not start. The valley and the pond freeze into one still frame and the small page
  animations stop. The choice is saved and applies on every page from the first paint. Casting the
  rod still works while paused (the cast, the paper's flight and the card unfolding), without rays,
  glow, sparks or celebrations.
- **Reduced motion** (switched on in the operating system): nothing moves. The canvases draw one
  composed still frame, the fact card appears at once, pages change without a transition, and the
  pause key is hidden because there is nothing to pause.
- **Theme button:** the page colours switch at once, and, unless motion is paused or reduced, the
  valley and the pond play a 1.4 s sunset or sunrise.
- **Page changes:** in browsers that support cross-document view transitions, the page content
  slides, the lit sign moves to the new page and the valley stays still, then pans to the new
  page's stretch. Other browsers simply load the page.
- **Catch:** the first cast takes 2.9 s, later casts 2.2 s. Esc or a tap on the pond skips straight
  to the card. The 8th catch sets off a rainbow by day or a shower of shooting stars by night.
- **Saving power:** the valley draws 12 frames per second (24 only while something fast crosses
  the sky) and drops to 6 on low-power devices and after a minute without input; the pond idles
  at 12 and runs a cast at 30. Both stop while the tab is hidden, and the pond also stops off
  screen.

## Stored in the visitor's browser

Only three `localStorage` keys, all on the visitor's own device: `lang` (KK / RU / EN), `theme`
(light or dark) and `motion` (`paused` while the pause key is on; the key is removed when it is
off). The site's code sets no cookies; InfinityFree may add its own `__test` browser-check cookie,
and the privacy statement on the Contact page says so, in all three languages.

## Translations

Every visible text is in `assets/js/translations.js`, in Kazakh, Russian and English, under the same
keys; the English text also stays in the HTML as the default. Every new or changed Kazakh and
Russian text must be checked by Ali (a native speaker) before it goes live. The redesign added
`motion.pause`, `fish.slotEmpty` and `fish.allCaught` and changed `fish.canvasLabel`,
`privacy.storage` and `about.intro`.

## Deploy to InfinityFree

1. Create the free hosting account and the subdomain (without a student ID in the name).
2. Open the control panel's **Online File Manager** (or connect with an FTP client using the FTP
   details from the control panel; never write them into this repository).
3. Upload the **contents** of `site/` into `htdocs/`, **except `README.md` and `AGENTS.md`** (they are for
   developers, not visitors), keeping the folders: `index.html` must end up
   directly in `htdocs/`. Make sure the dotfiles `.htaccess` and `data/.htaccess` are uploaded too
   (some FTP clients hide them).
4. Delete InfinityFree's default `htdocs/index2.html` if it is there.
5. In the control panel, turn on the free SSL certificate for the domain and wait until it is
   active. Then open `http://` + your domain: it must redirect to `https://`.
6. Check after upload: every page in kk / ru / en and in both themes, the 404 page (open
   `/no-such-page`), `/data/messages.jsonl` and `/.htaccess` must answer **403 Forbidden**, the
   pause key must stop the valley, and one test message through the form must show "Thank you".
   In a private window, open DevTools → Application → Cookies: only InfinityFree's `__test` cookie
   (or none) may be listed, as the privacy statement says.

If the host ever answers "500 Internal Server Error" for every page, the most likely cause is the
`Options -Indexes` line in `.htaccess`; remove that line and try again.

## Messages from the contact form

- `contact.php` appends one line of JSON per message to `data/messages.jsonl`:
  `{"time":"2026-12-04T10:00:00Z","lang":"ru","name":"...","email":"...","message":"..."}`.
  No IP address is stored. `<`, `>` and `&` are written as `\u003C`, `\u003E` and
  `\u0026` (JSON_HEX_TAG and JSON_HEX_AMP), so the file can never be read as HTML by accident.
- The file cannot be opened from the web (`data/.htaccess` and a rule in the root `.htaccess`).
- To read the messages: InfinityFree control panel → Online File Manager → `htdocs/data/` →
  open or download `messages.jsonl`. Each line is one message. Treat the text as plain text from a
  stranger: do not paste it into a web page.
- To delete a message (privacy statement): remove its line from the file and save.
- When `messages.jsonl` grows past 5 MB, new messages go to `messages-2.jsonl`, then `messages-3.jsonl`,
  and so on, so a flood of spam never blocks real visitors; only after 50 full files does the handler
  stop saving (and answer with a server error). Check the size of `data/` now and then.
- Never commit `data/messages.jsonl` (not even test messages from `php -S`): it holds visitors'
  names and e-mail addresses. Only `data/.htaccess` belongs in the repository.

## Licence of the font

The pixel font **Press Start 2P** (Copyright 2012 The Press Start 2P Project Authors) is used
unchanged under the **SIL Open Font License 1.1**; the licence text is in
[`assets/fonts/OFL.txt`](assets/fonts/OFL.txt). It is used only for the logo, headings, signs and
buttons; body text uses the visitor's system font.

All graphics (the valley, the pond, the icons, the signs, the grass and the water) are drawn in code
for this site: CSS, inline SVG, small SVG masks inside the CSS, and `<canvas>`. There are no photos
and no image files besides the SVG icon, and nothing is taken from Minecraft or any other game.
