# AGENTS.md: instructions for an AI coding assistant working on this site

## Scope

**What this is:** the personal website of Ali Akhmetov, a 2nd-year Information Systems student at
KBTU (Almaty), built for the university course "AI-Driven Software Engineering" (TSIS #01).
Four pages (Home, About, Projects, Contact) plus a 404 page, in Kazakh (kk), Russian (ru) and
English (en), light and dark themes, an original pixel-art style, a "Cast the rod" animation and a
contact form handled by `contact.php` on InfinityFree (free plan: Apache + `.htaccess`, PHP 8, file
writes allowed, no `mail()`, no Node).

**What this is not:** not a framework app, not a blog, not a CMS. No build step, no npm, no
database, no login, no e-mail sending, no cookies, no analytics, no third-party requests of any kind.

**Facts about Ali:** every sentence about him must come from the existing texts in
`assets/js/translations.js`. Never invent projects, awards, places in olympiads, years, numbers,
skills or quotes. Olympiads are "took part" only. The Gym Booking System card links to the live
demo only: never link its repository, never name the teammates.

**Private data, never anywhere** (pages, comments, URLs, file names, commit messages): student ID,
phone number, home address, grades, documents, personal e-mail address, photos of people.

## Commands

There is nothing to install or build.

- **Run without a server:** open `index.html` in a browser. Languages, themes, the menu and the
  fishing rod work from `file://`. The form needs PHP.
- **Run with PHP:** `php -S localhost:8000` inside `site/`, then open <http://localhost:8000/>.
  Sent messages go to `data/messages.jsonl` (`.htaccess` is ignored by this server).
- **Check PHP syntax:** `php -l contact.php`.
- **Check JavaScript syntax (optional, if Node is on the machine):** `node --check assets/js/i18n.js`
  (and the same for the other files). Node is only a checking tool here, never a dependency.
- **Check translations:** open any page, then paste in the browser console:

  ```js
  const L = TRANSLATIONS, k = Object.keys(L.en);
  ['kk', 'ru'].forEach(c => console.log(c, 'missing:', k.filter(x => !(x in L[c])), 'extra:', Object.keys(L[c]).filter(x => !(x in L.en))));
  console.log('unknown keys in this page:', [...document.querySelectorAll('[data-i18n]')].map(e => e.dataset.i18n).filter(x => !(x in L.en)));
  ```

  All three lists must be empty. Repeat on every page.
- **Validate HTML:** upload each `.html` file to <https://validator.w3.org/nu/> ("File upload"),
  or check the deployed URLs. Zero errors required.
- **Lighthouse:** Chrome DevTools → Lighthouse → Mobile → Performance, Accessibility, Best
  practices, SEO. Required: Accessibility ≥ 90, Performance ≥ 85 (mobile), on every page, in both
  themes for contrast.
- **Deploy:** upload the contents of `site/` into `htdocs/` on InfinityFree (Online File Manager
  or FTP), including `.htaccess` and `data/.htaccess`; turn on the free SSL certificate; check that
  `http://` redirects to `https://`, `/no-such-page` shows the 404 page and
  `/data/messages.jsonl` answers 403. Details in `README.md`.

## Conventions

### File layout

| File | Job |
| --- | --- |
| `index.html`, `about.html`, `projects.html`, `contact.html`, `404.html` | The pages. Each repeats the same header (logo, menu, KK / RU / EN, theme button) and footer |
| `assets/css/style.css` | All styles. Mobile first, one breakpoint for the burger at `48em` (768 px) |
| `assets/js/theme.js` | Theme. The only script without `defer`: it runs in `<head>` before the first paint |
| `assets/js/translations.js` | `window.TRANSLATIONS = { kk: {...}, ru: {...}, en: {...} }`, same keys in each |
| `assets/js/i18n.js` | Language choice and rendering; exposes `window.I18N.t(key)`, `I18N.lang()`, `I18N.set(code)` |
| `assets/js/menu.js` | Burger menu |
| `assets/js/fishing.js` | Pond canvas and fact card (Home only) |
| `assets/js/contact.js` | Form checks and sending (Contact only) |
| `contact.php` | Form handler; writes `data/messages.jsonl` |
| `.htaccess`, `data/.htaccess` | HTTPS, 404 page, closed `data/` and dotfiles, security headers |

When a header or footer changes, change it in all five pages. `404.html` uses root paths
(`/assets/...`, `/index.html`) because Apache serves it at any URL; the other pages use relative paths.

### Texts and data-i18n keys

- Every visible text lives in `assets/js/translations.js`, in all three languages, under the same
  key. Keys are dotted and grouped by page: `nav.*`, `home.*`, `fish.*`, `about.*`, `gym.*`,
  `port.*`, `contact.*`, `form.*`, `privacy.*`, `notFound.*`.
- In HTML: `data-i18n="key"` replaces the element's text (`textContent`, never HTML), so the
  element must contain only text; put icons next to it, not inside it.
  `data-i18n-attr="aria-label:key; title:key2"` sets attributes.
- Each page's `<title>` and meta description come from `<page>.metaTitle` and
  `<page>.metaDescription`, where `<page>` is `<body data-page="...">`.
- The English text also stays in the HTML as the default, word for word, so the page reads
  correctly without JavaScript.
- **To add a text:** (1) add `"area.name": "..."` to the `kk`, `ru` and `en` blocks of
  `translations.js`; (2) put the English text in the HTML element with `data-i18n="area.name"`;
  (3) run the translation check above. Kazakh must use the real letters ә ғ қ ң ө ұ ү һ і.
- Fishing-rod facts are the keys `fish.fact1` … `fish.factN`; `fishing.js` counts them itself.
  Every fact must repeat something already said elsewhere on the site.
- Code that writes text (fishing.js, contact.js, theme.js) uses `I18N.t(key)` and listens to the
  `i18n:change` event to re-translate what it shows.

### CSS

- Colours only through the custom properties at the top of `style.css`: light values on `:root`,
  dark values on `[data-theme="dark"]` (`--c-bg`, `--c-surface`, `--c-text`, `--c-muted`,
  `--c-heading`, `--c-border`, `--c-primary`, `--c-secondary`, `--c-link`, `--c-focus`,
  `--c-error`, `--c-success`, ...). A new colour needs a value in both blocks, and text colours
  must keep WCAG AA contrast (4.5:1) against `--c-bg` and `--c-surface` in both themes.
- Pixel style: square corners, `var(--px)` (4 px) borders, hard shadows (`var(--shadow)`), no
  blur, no rounded corners, no gradients except hard-stop ones. Graphics are drawn in code (CSS,
  inline SVG with `shape-rendering="crispEdges"`, canvas). No textures, logos, characters, block
  names or fonts from Minecraft or any other game.
- Press Start 2P only for the logo, headings, buttons, menu and small labels; body text in
  `var(--font-body)`. Sizes in `rem`. Check that headings do not overflow at 320 px.
- Mobile first, `min-width` media queries, no `!important`, no inline `style` attributes
  (the Content-Security-Policy in `.htaccess` blocks them).
- Every `transition` and `animation` goes inside `@media (prefers-reduced-motion: no-preference)`.

### Accessibility rules

- One `<h1>` per page; headings in order; landmarks `header`, `nav[aria-label]`, `main#main`,
  `footer`; the skip link first in `<body>`.
- Buttons are `<button>`, links are `<a>`; no inline event handlers; scripts use `defer`
  (except `theme.js`).
- Visible `:focus-visible` outline everywhere; everything usable with the keyboard alone.
- Images: decorative SVG gets `aria-hidden="true"`; meaningful graphics need a text alternative
  (the canvas has `role="img"` and a translated `aria-label`). Links that open a new tab say so in
  a visually hidden text.
- Form fields have a visible `<label>`, hint and error linked with `aria-describedby`; errors set
  `aria-invalid` and move focus to the first invalid field.
- Valid HTML (W3C validator, zero errors).

### Security and privacy

- No external requests: no CDN, no Google Fonts, no analytics, no iframes, no remote images.
  External links (LinkedIn, GitHub, the Gym Booking System demo) use
  `target="_blank" rel="noopener noreferrer"`.
- `localStorage` holds only `lang` and `theme`. No cookies.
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

## Done when

- [ ] AC-01 … AC-07 pass, checked by hand on the deployed site (desktop and a 375 px phone).
- [ ] Every page works in kk, ru and en; the translation check shows no missing or extra keys.
- [ ] Both themes checked; Lighthouse Accessibility ≥ 90 and Performance ≥ 85 (mobile) on every page.
- [ ] No horizontal scrolling from 320 px to 1920 px; burger menu below 768 px.
- [ ] W3C validator: zero errors on every page.
- [ ] Keyboard only: skip link, menu, language and theme buttons, fishing rod, form all usable.
- [ ] Reduced motion on: no animation anywhere, the fact card still appears.
- [ ] Form: client and server errors translated; honeypot saves nothing; `/data/messages.jsonl`
      answers 403; `http://` redirects to `https://`.
- [ ] No student ID, phone, address, grades, documents or personal e-mail anywhere; no external
      requests (DevTools Network tab shows only this site); no secrets in the code.
- [ ] Every fact about Ali matches the content he approved; nothing invented.
- [ ] `README.md` and this file still describe the code.
