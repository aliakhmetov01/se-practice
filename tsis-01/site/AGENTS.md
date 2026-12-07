# AGENTS.md: instructions for an AI coding assistant working on this site

## Scope

**What this is:** the personal website of Ali Akhmetov, a 2nd-year Information Systems student at
KBTU (Almaty), built for the university course "AI-Driven Software Engineering" (TSIS #01).
Four pages (Home, About, Projects, Contact) plus a 404 page, in Kazakh (kk), Russian (ru) and
English (en), light and dark themes, an original pixel-art style, a "Cast the rod" animation and a
contact form handled by `contact.php` on InfinityFree (free plan: Apache + `.htaccess`, PHP 8, file
writes allowed, no `mail()`, no Node).

The look is **Riverside Valley**: a living pixel-art valley drawn on a fixed canvas behind opaque
pixel panels on every page (day in the light theme, a starry night in the dark theme, a sunset or
sunrise when the theme button is pressed, a flowing river), and on Home a full catch-the-paper
sequence that ends in a ruled-paper fact card.

**What this is not:** not a framework app, not a blog, not a CMS. No build step, no npm, no
database, no login, no e-mail sending, no cookies set by the site's code, no analytics, no
third-party requests of any kind.

**Facts about Ali:** every sentence about him must come from the existing texts in
`assets/js/translations.js`. Never invent projects, awards, places in olympiads, years, numbers,
skills or quotes. Olympiads are "took part" only. The Gym Booking System card links to the live
demo only: never link its repository, never name the teammates. New text may only be interface
wording (button names, labels, announcements), in all three languages.

**Private data, never anywhere** (pages, comments, URLs, file names, commit messages): student ID,
phone number, home address, grades, documents, personal e-mail address, photos of people.

## Commands

There is nothing to install or build.

- **Run without a server:** open `index.html` in a browser. Languages, themes, the menu, the valley
  and the fishing rod work from `file://`; the camera pan and the page transitions do not run
  there (by design). The form needs PHP.
- **Run with PHP:** `php -S localhost:8000` inside `site/`, then open <http://localhost:8000/>.
  Sent messages go to `data/messages.jsonl` (`.htaccess` is ignored by this server).
- **Check PHP syntax:** `php -l contact.php`.
- **Check JavaScript syntax (optional, if Node is on the machine):** `node --check assets/js/i18n.js`
  (and the same for the other files). Node is only a checking tool here, never a dependency.
- **Check translations:** open any page, then paste in the browser console:

  ```js
  const L = TRANSLATIONS, k = Object.keys(L.en);
  ['kk', 'ru'].forEach(c => console.log(c, 'missing:', k.filter(x => !(x in L[c])), 'extra:', Object.keys(L[c]).filter(x => !(x in L.en))));
  const used = [...document.querySelectorAll('[data-i18n]')].map(e => e.dataset.i18n)
    .concat([...document.querySelectorAll('[data-i18n-attr]')].flatMap(e => e.dataset.i18nAttr.split(';').map(p => p.split(':')[1].trim())));
  console.log('unknown keys in this page:', used.filter(x => !(x in L.en)));
  ```

  All three lists must be empty. Repeat on every page.
- **Check the stored keys and the pause key:** `Object.keys(localStorage)` shows only `lang`,
  `theme` and `motion`. Press the pause key and open another page: `<html>` has the class
  `motion-paused` from the first paint and the key shows `aria-pressed="true"`; press it again and
  `motion` disappears from `localStorage`.
- **Check reduced motion:** DevTools → Rendering → "Emulate CSS media feature
  prefers-reduced-motion: reduce". Nothing may move, the pause key is hidden, and "Cast the rod"
  shows the card at once.
- **Validate HTML:** upload each `.html` file to <https://validator.w3.org/nu/> ("File upload"),
  or check the deployed URLs. Zero errors required.
- **Lighthouse:** Chrome DevTools → Lighthouse → Mobile → Performance, Accessibility, Best
  practices, SEO. Required: Accessibility ≥ 90, Performance ≥ 85 (mobile), on every page, in both
  themes for contrast, with the canvases running.
- **Deploy:** upload the contents of `site/` (without `README.md` and `AGENTS.md`) into `htdocs/` on InfinityFree (Online File Manager
  or FTP), including `.htaccess` and `data/.htaccess`; turn on the free SSL certificate; check that
  `http://` redirects to `https://`, `/no-such-page` shows the 404 page and
  `/data/messages.jsonl` answers 403. Details in `README.md`.

## Conventions

### File layout

| File | Job |
| --- | --- |
| `index.html`, `about.html`, `projects.html`, `contact.html`, `404.html` | The pages. Each repeats the same scene layer, header (logo, KK / RU / EN, theme key, pause key, burger, signs) and footer |
| `assets/css/style.css` | Everything visual except the valley and the pond: tokens, panels, header and signs, buttons, page animations, view transitions, `.motion-btn`. Mobile first; the burger and the phone header below `48em` (768 px), with more steps at `22.5em`, `56em`, `64em` and `90em` |
| `assets/css/scene.css` | Only `.scene` and `.scene__cv`: the fixed valley layer and its hard-stop CSS fallback, shown until the first frame is drawn |
| `assets/css/pond.css` | Home only: `.pond` itself and every `.pond__*`, `.catch-*` and `.fact-card*` rule. It never restyles `.panel` or `.btn` |
| `assets/js/theme.js` | Theme, pause key and view-transition hooks. The only script without `defer`: it runs in `<head>`, right after the stylesheets, before the first paint |
| `assets/js/translations.js` | `window.TRANSLATIONS = { kk: {...}, ru: {...}, en: {...} }`, same keys in each |
| `assets/js/i18n.js` | Language choice and rendering; exposes `window.I18N.t(key)`, `I18N.lang()`, `I18N.set(code)` |
| `assets/js/menu.js` | Burger menu |
| `assets/js/scene.js` | The valley canvas on every page: sky, clouds, ridge, hills, meadow, river, stars, moon, events, sunset and sunrise, camera pan |
| `assets/js/fishing.js` | Home only: the pond canvas, the catch sequence, the fact card and the catch line |
| `assets/js/contact.js` | Form checks and sending (Contact only) |
| `contact.php` | Form handler; writes `data/messages.jsonl` |
| `.htaccess`, `data/.htaccess` | HTTPS, 404 page, closed `data/` and dotfiles, security headers |

When a header or footer changes, change it in all five pages. `404.html` uses root paths
(`/assets/...`, `/index.html`) because Apache serves it at any URL; the other pages use relative paths.

### Load order (every page)

1. `style.css`, then `scene.css`, then `pond.css` (Home only).
2. `theme.js`, synchronous (no `defer`): it sets the theme and the pause choice before the first
   paint. It comes after the stylesheets so that the page-transition opt-in in `style.css` is known
   before the page can show; with `theme.js` first, a late `style.css` made Chrome abort the
   transition ("ViewTransition opt-in disabled").
3. Deferred, in this order: `translations.js` and `i18n.js` with `blocking="render"` (nothing is
   painted before the texts are in the visitor's language), then `menu.js`, `scene.js`, then
   `fishing.js` (Home) or `contact.js` (Contact), without `blocking`, so their start-up work never
   delays the first paint.

`scene.js` and `fishing.js` never depend on each other: they share only the events below and the same
palette values (the colours of the valley: day, dusk and night, in 9 steps).

### Events, classes and globals

Events are `CustomEvent`s on `document`:

| Event | Detail | Fired by | Heard by |
| --- | --- | --- | --- |
| `theme:change` | `{ theme, user }`; `user` is true only for a click on the theme key | theme.js, synchronously, inside the change | scene.js, fishing.js |
| `motion:change` | `{ paused }` | theme.js, when the pause key is pressed | scene.js, fishing.js |
| `i18n:change` | `{ lang }` | i18n.js, after every render | theme.js, scene.js (keeps the sun right of the last sign), fishing.js, contact.js |
| `catch:start` | `{ quick }` | fishing.js, when a cast starts | scene.js (no new sky events during a cast) |
| `catch:end` | none | fishing.js, in `finish()` | scene.js |
| `scene:celebrate` | none | fishing.js, after the 8th catch, never while paused | scene.js (rainbow by day, shooting stars by night) |
| `scene:boat` | none | contact.js, after a successful send | scene.js (a paper boat crosses the river) |

Both canvases also follow the reduced-motion media query, `visibilitychange` and `pageshow`.
After a back/forward-cache restore, theme.js re-applies the saved theme (`user: false`) and the
saved pause choice, firing the events only if something changed.

| Class or attribute | Set by | Meaning |
| --- | --- | --- |
| `html.js` | theme.js | JavaScript runs: `.js-only` controls show, ambient CSS loops may run |
| `html[data-theme="light" or "dark"]` | theme.js, synchronously | Which token set applies |
| `html.motion-paused` | theme.js, before the first paint (from `localStorage.motion`) | The pause key is on |
| `html.is-theming` | theme.js, for 450 ms after a click on the theme key | Only drives the theme-icon drop; never on load |
| `html.is-vt` | theme.js, on `pagereveal` with a view transition | First-load entrances are skipped; never removed |
| `.scene.is-live` | scene.js, after the first frame | Removes the CSS fallback |
| `#fact-card.is-unfolding`, `#fact-card.is-drying` | fishing.js | Card unfold, then drying |
| `.catch-line__paper.is-caught`, `.is-current`; `.catch-line.is-wave` | fishing.js | The papers pegged on the catch line |
| `.catch-line__paper.is-popping` | fishing.js, for 400 ms on the newly caught paper | Its peg pop (not while paused) |
| `.catch-slot` custom property `--catch-h` | fishing.js (`el.style.setProperty`) | Height of the tallest fact card in the current language; measured with hidden `.catch-measure` copies at start-up, again after `load` only if the font was still loading, then on `i18n:change` and when the slot width changes |

Globals: `window.TRANSLATIONS`; `window.I18N` (`t`, `lang`, `set`, `supported`); `window.Theme`
(`current()`, `motionPaused()`, `viewTransition`: the incoming `ViewTransition` or `null`, which
scene.js waits for before panning); `window.__scene.stats()` (read-only numbers for measuring).

Layers (`z-index`): `.scene` −1 (fixed, `100lvh`); `main` auto, no background; `.site-footer` 1;
`.site-header` 10 (static, not sticky); `.skip-link` 100. Inside `.pond`: frame 0, catch slot 1,
sparks 2, the flying paper 3.

### Texts and data-i18n keys

- Every visible text lives in `assets/js/translations.js`, in all three languages, under the same
  key. Keys are dotted and grouped by page: `nav.*`, `home.*`, `fish.*`, `about.*`, `projects.*`,
  `gym.*`, `port.*`, `contact.*`, `form.*`, `privacy.*`, `notFound.*`, plus `theme.*` and
  `motion.*` for the header keys, and `skip`, `logo.*`, `menu.*`, `lang.*`, `a11y.*` and
  `footer.*` for the shared header and footer.
- In HTML: `data-i18n="key"` replaces the element's text (`textContent`, never HTML), so the
  element must contain only text; put icons next to it, not inside it.
  `data-i18n-attr="aria-label:key; title:key2"` sets attributes.
- Each page's `<title>` and meta description come from `<page>.metaTitle` and
  `<page>.metaDescription`, where `<page>` is `<body data-page="...">`.
- The English text also stays in the HTML as the default, word for word (attributes too), so the
  page reads correctly without JavaScript.
- **To add a text:** (1) add `"area.name": "..."` to the `kk`, `ru` and `en` blocks of
  `translations.js`; (2) put the English text in the HTML element with `data-i18n="area.name"`;
  (3) run the translation check above. Kazakh must use the real letters ә ғ қ ң ө ұ ү һ і.
- **Native-speaker check:** Ali checks every new or changed Kazakh and Russian text himself before
  it goes live; until then treat it as a draft. The redesign added `motion.pause`,
  `fish.slotEmpty` and `fish.allCaught` and changed `fish.canvasLabel`, `privacy.storage` and
  `about.intro`.
- Fishing-rod facts are the keys `fish.fact1` … `fish.factN`; `fishing.js` collects them from the
  English keys matching `/^fish\.fact\d+$/`, in order, and counts them itself.
  Every fact must repeat something already said elsewhere on the site.
- Code that writes text (fishing.js, contact.js, theme.js) uses `I18N.t(key)` and listens to the
  `i18n:change` event to re-translate what it shows. Changing the language never replays an effect.

### CSS

- Colours only through the custom properties at the top of `style.css`: light values on `:root`,
  dark values on `[data-theme="dark"]` (base and surfaces `--c-bg`, `--c-surface*`; text
  `--c-text`, `--c-muted`, `--c-heading`, `--c-border`, `--c-shadow`; `--c-primary*`,
  `--c-secondary*`, `--c-link*`, `--c-focus`, `--c-error`, `--c-success`, `--c-tag`, `--c-input`;
  the title extrusion `--c-h1-*`; the footer `--c-footer*`; the paper card `--c-paper*`,
  `--c-wet`, `--c-glow`; wood and rope `--c-wood*`, `--c-rope`; keys `--c-sky-window`,
  `--c-key-on*`; the hover fill of keys, signs and profile links `--c-hover`). A new colour needs
  a value in both blocks, and text colours must keep WCAG AA contrast (4.5:1) against `--c-bg`
  and `--c-surface` in both themes (and against `--c-hover` where it is a hover fill). The
  canvases and the `scene.css` fallback use the valley palette's own hex values. Also allowed,
  never for text: translucent `rgb(255 255 255 / a)`, `rgb(0 0 0 / a)`, `rgb(20 33 61 / a)` and
  `rgb(141 177 242 / a)` for bevel highlights, shades, the theme key's hover veil and the paper's
  fold lines, and the spark
  colours `--spark-1` … `--spark-5` (light and dark) at the top of `pond.css`.
- Pixel style: square corners, 4 px borders, hard shadows, no blur, no gradients except hard-stop
  ones. `border-radius` appears only inside `@supports (corner-shape: notch)` (a notched corner),
  and only on `.panel` and `.slot`: notched borders and shadows are slow to paint, and with more
  notched elements the theme switch frame passed 50 ms at 4× CPU. Wood is flat colour bands. Graphics are drawn in code (CSS, inline SVG with
  `shape-rendering="crispEdges"`, data-URI SVG masks, canvas). No textures, logos, characters,
  block names, cursors, HUDs or fonts from Minecraft or any other game.
- **No text on the scene.** Text sits only on opaque panels (`.panel`, `.slot`, the header bar,
  the signs, the catch slot, the footer), never on the valley canvas or its fallback, also not on
  the 404 page. Check by hand in both themes and in the middle of a sunset or sunrise.
- **Pixel font sizes.** Press Start 2P only for the logo, headings, signs, buttons and small
  labels, and only at 16, 24, 32 and 40 px, plus 64 px for the 404 code. 12 px only where 16 px
  does not fit: the phone language keys, the signs between 48em and 64em, phone buttons and the
  fact card's label ("Fact about me 1 / 8"). No
  `clamp()`, no 10 or 11 px. Headings: `h1` 24 px on phones, 32 px from 48em, 40 px from 90em;
  `h2` 16 px, then 24 px from 48em; `.btn` 12 px, then 16 px. Body text in `var(--font-body)`.
  Check that headings do not overflow at 320 px.
- Mobile first, `min-width` media queries, no `!important`, no inline `style` attributes and no
  `<style>` elements (the Content-Security-Policy in `.htaccess` blocks them). JavaScript may set
  styles only with `el.style.setProperty()`, the CSSOM or the Web Animations API, never with
  `setAttribute('style')` or HTML strings that carry `style`.
- `color`, `background-color` and `border-color` are never transitioned, so the theme switch is
  instant. Buttons transition only `transform` and `box-shadow`.

### Motion

- Every `transition` and `animation` goes inside `@media (prefers-reduced-motion: no-preference)`.
- Every animation also needs `html:not(.motion-paused)`. Ambient loops (the 404 bob, hook and
  river strip, the busy bobber) also need `html.js`. First-load entrances (About icons, Projects
  sweep and chips, the Contact form unroll, the 404 fish) also need `html:not(.is-vt)`.
- Turning motion off removes the animation (`animation: none`); never use `animation-play-state`.
- Entrances move with `transform` only and never start hidden (no `opacity: 0`, no hiding
  `clip-path`), and nothing animates `.hero__text` or `.page-head`. Below-the-fold reveals use
  `animation-timeline: view()` inside `@supports`, from `translateY(24px)` to none, so content is
  always visible.
- The one exception to the pause key: a cast the visitor starts still plays while paused (the
  cast, the flying paper, the card unfold and drying), but without rays, glow, sparks, the
  catch-line wave or the celebration. Under reduced motion even that is replaced by the final
  frame and the card appears at once.
- Canvases: scene.js and fishing.js stop their loops and draw one composed still frame while the
  tab is hidden, under reduced motion and while paused; the pond also stops off screen. They react
  to `motion:change`, the reduced-motion `change`, `visibilitychange` and `pageshow`.
- The pond's first-load moment: when its loop first starts, an iris tinted by the sky opens inside
  the canvas and the float drops in with a ring; it is skipped under `is-vt`, while paused and
  under reduced motion.
- Nothing flashes more than 3 times per second: sparkles re-roll at most every 350 ms, and a star
  twinkles no faster than a 1.2 s period.

### View transitions

- `@view-transition { navigation: auto; }` only inside `@media (prefers-reduced-motion:
  no-preference)`; there is none under reduce.
- Unique names: `scene` (`.scene`), `site-header`, `page` (`main`), `site-footer`, and
  `nav-current` on `.nav-list a[aria-current="page"]` at ≥ 48em only.
- The root, the scene, the header and the footer have `animation: none`; the new scene image is
  also `opacity: 0`, so the old valley frame stays for the whole transition and the CSS fallback
  never flashes. The page leaves in 180 ms `steps(3)` and enters in 260 ms `steps(4)` after 80 ms;
  the lit sign slides to the new page in 300 ms `steps(6)`.
- theme.js skips transitions while paused, and under reduced motion as a safety net (`pagereveal`
  and `pageswap`), and otherwise adds `html.is-vt`. The theme switch never uses `startViewTransition`, so AC-06 stays synchronous.
- When the browser aborts a page transition itself, its promise rejects (`InvalidStateError` or
  `AbortError`); theme.js ignores only those rejections, so they do not show as console errors.
- From `file://` and in browsers without cross-document view transitions, pages simply load.

### Accessibility rules

- One `<h1>` per page; headings in order; landmarks `header`, `nav[aria-label]`, `main#main`,
  `footer`; the skip link first in `<body>`.
- Buttons are `<button>`, links are `<a>`; no inline event handlers; scripts use `defer`
  (except `theme.js`).
- Visible `:focus-visible` outline everywhere: `outline: 3px solid var(--c-focus);
  outline-offset: 3px`, never drawn on a fill, at least 3:1 against everything it touches (also
  the sky behind the signs; during the 1.4 s sunset or sunrise the sky passes through dusk colours
  and the ring around a sign can drop below 3:1 for about a second; the day and night skies meet
  it). Containers holding focusable elements have at least 8 px padding; a
  focused segmented key gets `position: relative; z-index: 1`. Everything is usable with the
  keyboard alone.
- Tab order equals the visual order at every width: logo, KK / RU / EN, theme key, pause key,
  (burger on phones), then the page links.
- The pause key has a constant translated name (`motion.pause`) and `aria-pressed`; the pressed
  state is never shown by colour alone. Under reduced motion it is hidden.
- Images: decorative SVG gets `aria-hidden="true"`; meaningful graphics need a text alternative
  (the pond canvas has `role="img"` and a translated `aria-label`). The scene, the catch line, the
  flying paper, the sparks, the 404 reflection and river, and all icons are `aria-hidden`. Links
  that open a new tab say so in a visually hidden text.
- The fact card is real text, announced through `#fish-status` ("Fact about me n / 8: …", plus
  "All facts caught!" after the 8th catch).
- Form fields have a visible `<label>`, hint and error linked with `aria-describedby`; errors set
  `aria-invalid` and move focus to the first invalid field.
- Windows High Contrast (`forced-colors: active`): `CanvasText` borders on panels, signs and keys,
  `Highlight` on pressed keys and the current sign (plus an underline, and on the pause key, which
  has no text, a 3 px `Highlight` bar), `GrayText` on disabled buttons; the scene is hidden.
- 200 % and 400 % zoom work, and a text-spacing override wraps the signs instead of overflowing.
- Valid HTML (W3C validator, zero errors).

### Performance

- Size limits: `scene.js` 40 KB, `fishing.js` 44 KB, `style.css` 56 KB, `pond.css` 12 KB,
  `scene.css` 4 KB; every page under 1 MB (Home is about 320 KB, 115 KB of it the font). The
  files stay readable (spaces and comments); there is no minifier and no build step.
- Loops: `setTimeout` to the next due time, then one `requestAnimationFrame`; both cancelled when
  stopping. The timers fire 8 ms early, so the `requestAnimationFrame` still gets the screen
  refresh the frame is due on (otherwise 12 fps becomes 10 on a 60 Hz screen); during a sunset or
  sunrise scene.js also aims its timer at the next 175 ms palette step. The valley draws 12 frames
  per second, 24 only while a fast sprite runs (shooting star, boat, pan, birds), and 6 on the
  low-power tier (`saveData`, `hardwareConcurrency <= 4` or `deviceMemory <= 2`) and after 60 s
  without input. The pond idles at 12 and runs a cast at 30.
- After its start, scene.js builds the other palette steps' sheets one per idle callback (not on
  the low-power tier, not while motion is off), so a sunset never builds a sheet inside a frame.
  All 9 sheets then exist up front: about 3 MB on a phone, 6 MB at 1280×800, 39 MB at 3840×2160.
- At most 2 ms per tick and no long task over 50 ms at 4× CPU throttle. Layout is read only on
  resize, measuring or the paper's hand-off, never per frame. No heavy work before `load`.
- Known exception: scene.js and fishing.js draw their first frame synchronously when they run, so
  the CSS fallback never flashes during page transitions; on a direct load it can show until
  scene.js runs. That start-up work sits in tasks before `load` of roughly 100–380 ms at 4× CPU
  (about 30 ms more on Home, where fishing.js also measures the catch slot), up to about 65 ms
  without throttling, and on About and Projects the first paint can follow `load` as a 50–80 ms
  task. Do not move it after `load` without keeping the no-flash rule. Apart from that first
  paint, there must be no long task after `load`.

### Security and privacy

- No external requests: no CDN, no Google Fonts, no analytics, no iframes, no remote images.
  External links (LinkedIn, GitHub, the Gym Booking System demo) use
  `target="_blank" rel="noopener noreferrer"`.
- `localStorage` holds only `lang`, `theme` and `motion` (`'paused'`, or absent). The site's
  code sets no cookies (InfinityFree may add its `__test` browser-check cookie; `privacy.storage`
  must name it). The privacy statement (`privacy.storage`) must name exactly these choices.
- Never commit or publish `data/messages.jsonl`: it holds visitors' names and e-mail addresses.
- `contact.php`: keep the same limits as `contact.js` (name 2–80, e-mail ≤ 120, message 10–2000),
  the honeypot field `website`, `LOCK_EX`, no IP addresses, no echo of user input.
- No password, key or token in any file.

## Acceptance criteria

- **AC-01** Given the Home page, when I look at the first screen, then my name, my study
  (2nd-year Information Systems, KBTU) and the goal "Java developer" are visible without scrolling.
- **AC-02** Given the Projects page in Russian, when I press "KK", then the same Projects page
  appears in Kazakh, `<html lang="kk">` is set and the letters ә ғ қ ң ө ұ ү һ і display correctly.
- **AC-03** Given a 375 px wide screen, when I open any page and press the burger button, then
  there is no horizontal scrolling and the menu opens with all 4 pages.
- **AC-04** Given the Projects page, when I press the live demo link of Gym Booking System, then
  the working demo opens in a new tab.
- **AC-05** Given the Contact form with an empty e-mail field, when I press "Send", then an error
  message appears in the current language and nothing is sent; with valid data a "Thank you"
  message appears instead.
- **AC-06** Given the light theme, when I switch to dark and go to another page, then the other
  page opens in the dark theme.
- **AC-07** Given the Home page, when I press "Cast the rod", then an animation plays and a card
  with a fact about me appears; with reduced motion on, the card appears at once without the
  animation.

### Implementation notes for AC-01, AC-06 and AC-07

- **AC-01:** check it in kk, ru and en at 320×568, 375×667 and 1280×800 (the header is static, so
  it takes space at the top of every page).
- **AC-06:** `data-theme`, the theme key's `aria-label` and its `title` change synchronously inside
  the click handler; the sunset or sunrise on the canvases only follows.
- **AC-07 timing:** the first cast takes 2.9 s (`CUTS.full.total = 2900`): by 400 ms the button
  is disabled and the card hidden, and `finish()` runs at 2900 ms. From the 2nd cast on, a quick
  cut of 2.2 s (`CUTS.quick.total = 2200`). Esc, or a tap on the pond canvas, skips straight to
  the card. A backstop ends the cast at `cut.total + 300` ms, a hidden tab finishes at once, and
  `endCast()` makes sure `finish()` runs exactly once per cast. If focus was on the button and fell to `body`, `finish()` returns it to `#cast-btn`.
- **AC-07 reduced motion:** the click draws the final catch and shows the card synchronously, with
  no disabled state and a computed `animation-name` of `none`.
- The catch slot keeps the height of the tallest fact in the current language, so the page never
  jumps, and at 1280×800 it ends within the first 760 px.

## Done when

- [ ] AC-01 … AC-07 pass, checked by hand on the deployed site (desktop and a 375 px phone).
- [ ] Every page works in kk, ru and en; the translation check shows no missing or extra keys.
- [ ] Ali has checked every new or changed Kazakh and Russian text.
- [ ] Both themes checked; Lighthouse Accessibility ≥ 90 and Performance ≥ 85 (mobile) on every
      page, with the canvases running.
- [ ] No horizontal scrolling from 320 px to 1920 px, also while the fact card appears; burger menu
      below 768 px.
- [ ] W3C validator: zero errors on every page.
- [ ] Keyboard only: skip link, menu, language, theme and pause keys, fishing rod, form all usable.
- [ ] Reduced motion on: no animation anywhere, the fact card still appears.
- [ ] Pause key: one press stops every ambient animation, and the choice holds on every page.
- [ ] No text on the valley scene in either theme, also in the middle of a sunset or sunrise.
- [ ] Form: client and server errors translated; honeypot saves nothing; `/data/messages.jsonl`
      answers 403; `http://` redirects to `https://`.
- [ ] No student ID, phone, address, grades, documents or personal e-mail anywhere; no external
      requests (DevTools Network tab shows only this site); no secrets in the code;
      `localStorage` holds only `lang`, `theme` and `motion`.
- [ ] Every fact about Ali matches the content he approved; nothing invented.
- [ ] `README.md` and this file still describe the code.
