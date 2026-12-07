# TSIS #01 — Report: Vibe-Coded Personal Website

**Name:** Ali Akhmetov
**Group:** Monday 16:00-19:00
**Date:** 2026-12-04

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Vibe-coding platform and plan (`free` and its name) | Claude Code (desktop app) on my paid Claude subscription, which I already had before this TSIS. Not a free plan; nothing was bought for this TSIS (see §9.3, L1) |
| Assistant (tool) | Claude Code |
| Exact model (with its version, or `not displayed`) | claude-opus-5-5 (Claude Opus 5.5) |
| Stack (HTML/CSS/JS, PHP, React…, and any CSS framework) | HTML5, CSS3 (no CSS framework; themes as CSS variables), plain JavaScript (no libraries, no build step), PHP only for the contact form handler; font Press Start 2P (OFL) |
| Languages of the site (Kazakh, Russian, English; a mother tongue in place of one: say which) | Kazakh, Russian, English |
| Hosting (InfinityFree, the subdomain) | InfinityFree (free plan), `aliakhmetov-portfolio.infinityfreeapp.com` |

---

## 2. Task 1 — requirements baseline and Agile plan

### 2.1 Baseline

| | |
| --- | --- |
| Target audience | Recruiters and team leads hiring Java interns; KBTU teachers and classmates |
| User goals | Understand in a few seconds who I am and what I am aiming for; see my projects and skills; contact me without needing my private details |
| Scope | A static personal website with 4 pages (Home, About, Projects, Contact) and a 404 page; Kazakh, Russian and English; light and dark themes; an original pixel-art style; a "cast the fishing rod" animation; a contact form saved on the server with PHP |
| Constraints | Free plans only (InfinityFree hosting: static files + PHP, free subdomain, automatic HTTPS); all work turned in by 6 December 2026, 23:59, for the 7 December defence; no private data; no build step, so the release can be uploaded through the File Manager as it is |
| Risks | A pixel font may lack the Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і); translation mistakes; copying the look of an existing game (Minecraft) by accident; spam through the form; not enough time before 6 December |
| Exclusions | No login or authentication; no blog; no photo of me; no grades, student ID, phone or address; no Caspian Global website (it belongs to a company); no 3D work (it was made for a company) |

### 2.2 Requirements

At least 8 functional requirements:

| ID | Functional requirement |
| --- | --- |
| FR-01 | The site has 4 pages (Home, About, Projects, Contact), and every page has the same navigation menu |
| FR-02 | Every page has a kk / ru / en language switch. Switching keeps the visitor on the same page, and the choice is remembered on later visits |
| FR-03 | Every page has a light / dark theme switch. The choice is remembered; by default the site follows the system theme |
| FR-04 | Home shows my name, "2nd-year Information Systems student at KBTU" and my goal of becoming a Java developer |
| FR-05 | Home has a "Cast the rod" button: an animation pulls a card with a fact about me out of the water |
| FR-06 | About shows KBTU (Information Systems, 2nd year), Finbridge International School (Shymkent), my interests (programming, building websites, 3D animation with AI, sport), my participation in school olympiads in mathematics and programming, and my plans |
| FR-07 | Projects shows Gym Booking System (a team project: my role, the stack, a live demo link) and a learning portfolio (the labs of this course, described in words) |
| FR-08 | Contact shows LinkedIn and GitHub links and a form (name, e-mail, message). The fields are checked, error messages appear in the current language, and a valid message is saved on the server |
| FR-09 | A privacy statement is available in all three languages |
| FR-10 | A 404 page in all three languages links back to Home |

At least 6 non-functional requirements. **Quality:** responsiveness, usability, accessibility,
privacy, security, performance, maintainability: all seven covered between them.

| ID | Quality | Non-functional requirement (measurable) |
| --- | --- | --- |
| NFR-01 | responsiveness | No horizontal scrolling at any width from 320 px to 1920 px; below 768 px the menu collapses into a burger button |
| NFR-02 | usability | Every page can be reached in at most 2 clicks from any page; the language and the theme each change in 1 click |
| NFR-03 | accessibility | Lighthouse Accessibility ≥ 90 on every page; every image has an `alt`; everything works with the keyboard alone; animations stop when the system asks for reduced motion |
| NFR-04 | privacy | No student ID, phone number, home address, grades or documents anywhere on the site or in its URL |
| NFR-05 | security | HTTPS only; the form is validated on the server, input is escaped, a honeypot field stops simple spam bots, and the file with saved messages cannot be opened from the web; no password, key or token in the repository |
| NFR-06 | performance | Lighthouse Performance ≥ 85 on mobile; each page with its assets weighs under 1 MB; images are compressed |
| NFR-07 | maintainability | The texts of all three languages live in one translation file, not in three copies of each page; the HTML passes the W3C validator with no errors; `site/README.md` and `site/AGENTS.md` describe the project |

### 2.3 User stories and acceptance criteria

At least 6 stories:

| ID | As a … I want … so that … |
| --- | --- |
| US-01 | As a recruiter, I want to see on the home page who Ali is and what he is aiming for, so that I can decide quickly whether to read on |
| US-02 | As a Kazakh-speaking visitor, I want to read the site in Kazakh, so that I understand everything in my language |
| US-03 | As a visitor on a phone, I want the pages to fit my screen, so that I can read them comfortably |
| US-04 | As a recruiter, I want to see projects with my role and a working demo, so that I can judge Ali's skills |
| US-05 | As a visitor, I want to write to Ali through a form, so that I can contact him without knowing his private details |
| US-06 | As a visitor, I want a dark theme that stays on, so that the site is comfortable to read at night |
| US-07 | As a curious visitor, I want to play with the fishing rod, so that I learn a fact about Ali in a fun way |

At least one criterion per story, in Given / When / Then:

| ID | Story | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | US-01 | the Home page is open | I look at the first screen | my name, my study (2nd-year Information Systems, KBTU) and the goal "Java developer" are visible without scrolling |
| AC-02 | US-02 | the Projects page is open in Russian | I press "KK" | the same Projects page appears in Kazakh, `<html lang="kk">` is set and the letters ә ғ қ ң ө ұ ү һ і display correctly |
| AC-03 | US-03 | a 375 px wide screen | I open any page and press the burger button | there is no horizontal scrolling and the menu opens with all 4 pages |
| AC-04 | US-04 | the Projects page is open | I press the live demo link of Gym Booking System | the working demo opens in a new tab |
| AC-05 | US-05 | the Contact form with an empty e-mail field | I press "Send" | an error message appears in the current language and nothing is sent; with valid data a "Thank you" message appears instead |
| AC-06 | US-06 | the light theme is on | I switch to dark and go to another page | the other page opens in the dark theme |
| AC-07 | US-07 | the Home page is open | I press "Cast the rod" | an animation plays and a card with a fact about me appears; with reduced motion on, the card appears at once without the animation |

### 2.4 Backlog

**Priority:** `must`, `should` or `could`. **Iteration:** 1, 2, … (at least two).

| Item | Stories / requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| Four pages and the navigation menu | FR-01, NFR-02 | must | 1 | done |
| Translation file and language switch (kk / ru / en) | FR-02, US-02, NFR-07 | must | 1 | done |
| Responsive layout and burger menu | NFR-01, US-03 | must | 1 | done |
| Home, About and Projects content | FR-04, FR-06, FR-07, US-01, US-04 | must | 1 | done |
| Light / dark theme switch | FR-03, US-06 | should | 1 | done |
| Contact form with PHP validation and storage | FR-08, US-05, NFR-05 | must | 2 | done |
| Privacy statement | FR-09, NFR-04 | must | 2 | done |
| 404 page | FR-10 | should | 2 | done |
| "Cast the rod" animation | FR-05, US-07 | could | 2 | done |
| Accessibility and performance fixes from Lighthouse and the review | NFR-03, NFR-06 | must | 2 | done |
| Redesign "Riverside Valley" (added in iteration 2 at my request): a living pixel valley behind every page (flowing river, twinkling stars at night, a sunset or sunrise on the theme switch), a full catch-the-paper sequence on Home, a pause key for animations | FR-05, US-07, NFR-03, NFR-06 | could | 2 | done |

### 2.5 Checkpoints

The commit you pushed for each checkpoint, and what changed since the previous one. *Questions asked*
is optional: a question you asked me, and the answer, if any.

| Checkpoint | Date | Commit | Questions asked | What changed |
| --- | --- | --- | --- | --- |
| CP1 Requirements | 2026-12-04 | cb4d5ed | none | The baseline, FR-01–FR-10, NFR-01–NFR-07, US-01–US-07 with AC-01–AC-07, the backlog in two iterations, and the content and privacy plan (§3). No code yet |
| CP2 Design | 2026-12-04 | b1fdb68 | none | §1 setup (platform, model, stack); §4: sitemap, desktop and mobile wireframes, a sequence and a component diagram in Mermaid, the architecture with the language-switching mechanism, three design decisions, the reused font. Requirements unchanged |
| CP3 Prototype | 2026-12-04 | 09a09dc | none | FR-07, US-04 and AC-04 changed before any code: the site links only the live demo of Gym Booking System and describes the course labs in words, because both repositories show student IDs (2152813). The first AI output in `site/`, committed unchanged (09a09dc); §5.1 |
| CP4 Quality | 2026-12-06 | 218c79b | none | Tests T-01–T-19 recorded with the regression script in Chrome and Edge, the translation and deployed-site checks (§7.1–§7.3, §7.5, 1de55ae); the agentic review (§8.2–§8.3): R-04 (HSTS) and R-06 (Unicode spaces) accepted, R-01 corrected (a new message file every 5 MB instead of refusing messages), the other six rejected with reasons |
| CP5 Launch | 2026-12-06 | 586999f | none | The site live at the public URL (§9.1): every page and language, HTTPS, HSTS and `contact.php` checked after the review fixes (463172b); a classmate's test with a real message (§7.4, T-20, d8fab56); Lighthouse on Home 91 / 100 / 100 / 100 (fde4cf1); `contact.js` simplified with identical behaviour (586999f), the last change to `site/` |

---

## 3. Task 2 — content, privacy and ethics

### 3.1 Content inventory

Every page section, photograph, icon, certificate or external item. **kk / ru / en:** `yes` when that
language version exists (`n/a` for an image without text).

| Item | kk | ru | en | Source and owner | Licence or permission |
| --- | --- | --- | --- | --- | --- |
| Home: name, study, goal | yes | yes | yes | my own text; owner: me | my own content |
| Fishing-rod cards (facts about me) | yes | yes | yes | my own text; owner: me | my own content |
| About: education (KBTU, Finbridge International School) | yes | yes | yes | my own text; owner: me | my own content; school named only, no documents |
| About: interests, olympiads, plans | yes | yes | yes | my own text; owner: me | my own content; olympiads described in words, no certificates |
| Projects: Gym Booking System card | yes | yes | yes | my text; a team project for the course Basics of Information Systems, my role (frontend developer) taken from the project's README; demo on Vercel | a link to the live demo only, not to the repository (its README lists the team's student IDs); teammates are not named |
| Projects: learning portfolio (this course's labs) | yes | yes | yes | my own work in this course; owner: me | described in words, no link: the repository's submission files contain my student ID |
| Contact: LinkedIn and GitHub links | yes | yes | yes | my public profiles; owner: me | my own profiles |
| Contact form: labels, buttons, validation messages | yes | yes | yes | my own text; owner: me | my own content |
| Privacy statement | yes | yes | yes | my own text; owner: me | my own content |
| 404 page | yes | yes | yes | my own text; owner: me | my own content |
| Pixel-art graphics (water, rod, fish, icons) | n/a | n/a | n/a | drawn in code (CSS / SVG / canvas) for this site; owner: me | my own work; no textures, logos or characters from any existing game |
| Pixel font | n/a | n/a | n/a | an open-licence font, chosen at CP2 | to be recorded in §4.5 with its licence |

### 3.2 Personal details

**Decision:** `public`, `private` (behind real authentication) or `omitted`. At least one `omitted`.

| Detail | Decision | Why |
| --- | --- | --- |
| Name (Ali Akhmetov) | public | a portfolio needs a name; it is already on my LinkedIn and GitHub |
| University, major and year (KBTU, Information Systems, 2nd year) | public | the main thing a recruiter looks for |
| High school (Finbridge International School, Shymkent) | public | shows my background; only the school and the city, no dates or documents |
| Interests and hobbies | public | shows who I am beyond studies |
| Olympiad participation | public | true and relevant; described in words only |
| LinkedIn and GitHub profiles | public | professional contact without private data |
| Student ID | omitted | a private identifier; the course forbids publishing it, also in the subdomain |
| Phone number and home address | omitted | private data that is not needed to contact me |
| Grades and documents (transcripts, certificates as files) | omitted | private; the course forbids publishing them |
| Photo of me | omitted | my choice: the site works without it |
| Personal e-mail address | omitted | the contact form and LinkedIn replace it, so the address is not exposed to spam |
| Names of my Gym Booking System teammates | omitted | I do not have their permission to publish them |
| Links to the Gym Booking System repository and to my se-practice repository | omitted | both show student IDs (the project README lists the whole team's; the course's submission files list mine), so the site links to the live demo only and describes the labs in words |
| Caspian Global website | omitted | it belongs to a company, and I have no permission to show it |
| 3D projects (Blender scenes) | omitted | made for a company; I have no permission to show them |

### 3.3 Privacy and ethical risks

| Risk | What could go wrong on my site | What I did about it |
| --- | --- | --- |
| Oversharing | My student ID, phone, address or grades end up on a page, in an image, in the URL, or one click away through a link | §3.2 omits them; the subdomain is `aliakhmetov-portfolio`, without the ID; no links to the two repositories that show student IDs; the checker (W3) and a manual check of every page and link before launch. Remaining: my GitHub profile link leads to those repositories in two clicks (§9.1) |
| Copyright | The pixel style copies textures, the logo or the characters of Minecraft; company work (Caspian Global, 3D scenes) is shown without permission | Original pixel graphics drawn in code; only open-licence fonts, recorded in §4.5; company work omitted |
| False claims | The AI invents an award, a prize place, a project or a skill I do not have | Olympiads written as "participated", with no places; every sentence about me checked against §3.1 before each checkpoint |
| Bias in generated text | The AI makes the text boastful or stereotyped, or the Kazakh and Russian versions sound unnatural or say more than the English one | I read and edit every text in all three languages myself (§6.2); the three versions say the same facts |
| Account security | My InfinityFree, GitHub or LinkedIn account is taken over, or a password ends up in the repository | Unique passwords kept outside the repository; no credentials in `tsis-01/`; the form stores messages in a file that cannot be opened from the web |

### 3.4 Contact method

<!-- The method, and why it exposes no unnecessary personal data. Write below this line -->
Visitors contact me through a form on the Contact page (name, e-mail, message), through my LinkedIn
profile, or through my GitHub profile. The form saves messages on the server in a file that cannot be
opened from the web, so my personal e-mail address is not published anywhere and cannot be harvested
by spam bots. LinkedIn and GitHub are public professional profiles that I already use and control.
No phone number or address is needed to reach me.

---

## 4. Task 3 — software design and UML

### 4.1 Sitemap and wireframes

```text
/  index.html           Home: name, study, goal; "Cast the rod" pixel pond and fact card
├── about.html          About: education (KBTU, Finbridge International School), interests,
│                       olympiads, plans; four "inventory slot" cards
├── projects.html       Projects: Gym Booking System (team; live demo link only),
│                       learning portfolio (this course's labs, described in words)
├── contact.html        Contact: LinkedIn, GitHub, the form, the privacy statement (#privacy)
│   └── contact.php     form handler: POST only, answers JSON (or redirects back without JS)
└── 404.html            Not found: a link back to Home

Every page: header (logo, menu of 4 pages, KK / RU / EN, light / dark) and footer (privacy link).
Every page takes ?lang=kk | ru | en; switching the language keeps the visitor on the same page.
At most 2 clicks between any two pages (NFR-02): every page links to every other page in the menu.
```

| Wireframe | File in `design/` |
| --- | --- |
| Desktop | `design/wireframe-desktop.svg`: Home, About, Projects and Contact at ≥ 768 px |
| Mobile | `design/wireframe-mobile.svg`: the same pages at 375 px in one column, plus the open burger menu |

### 4.2 Diagrams

| Diagram | Kind | File in `design/` |
| --- | --- | --- |
| Behaviour | sequence | `design/sequence-diagram.md` (Mermaid): switching the language on the same page; sending the contact form |
| Structure | component | `design/component-diagram.md` (Mermaid): the pages, scripts, styles, font, PHP handler and storage, in the browser and on InfinityFree |

### 4.3 Architecture

| | |
| --- | --- |
| Page or component structure | Five static HTML pages (`index`, `about`, `projects`, `contact`, `404`) share one header and footer and one stylesheet (`assets/css/style.css`). Small plain JavaScript files have one job each: `i18n.js`, `translations.js`, `theme.js`, `menu.js`, `fishing.js`, `contact.js`. `contact.php` is the only server code. No framework, no build step |
| Navigation | A header menu with all 4 pages on every page; the current page is marked with `aria-current="page"`. Below 768 px the menu collapses into a burger button (`aria-expanded`, closes on Esc). The footer links to the privacy statement. Unknown URLs go to `404.html` through `.htaccess` |
| Language switching | Every text element carries a `data-i18n` key; the texts of kk, ru and en live in one object in `translations.js`. `i18n.js` picks the language in this order: `?lang=` in the URL, then the saved choice in `localStorage`, then the browser language, then English. It fills the texts and sets `<html lang>`, the `<title>` and the meta description. The KK / RU / EN buttons switch the language on the current page: the URL changes to `?lang=xx` without a reload, and every internal link keeps it |
| Storage | No database. `localStorage` keeps only the language and the theme. Messages from the contact form are appended by `contact.php` to `data/messages.jsonl` on the hosting; `data/.htaccess` denies all web access to that folder. I read the messages through the InfinityFree File Manager |

### 4.4 Design decisions

At least two.

| # | Decision | Alternative considered | Trade-off |
| --- | --- | --- | --- |
| 1 | Static HTML pages + one JavaScript translation file; the language comes from `?lang=` and `localStorage` | PHP pages that the server renders in the chosen language | Simple, and I can open and test it on my own computer without PHP (PHP is not installed there). The cost: without JavaScript a visitor sees only the default language, and `<html lang>` is set by the script, not by the server |
| 2 | Pixel font **Press Start 2P** (OFL) only for headings, the logo and buttons; body text in a normal system font | The pixel font everywhere; the Pixelify Sans font; no font file at all | Keeps the pixel look and stays readable on a phone. I checked the glyphs with fontTools: Press Start 2P has all 18 Kazakh letters (ә ғ қ ң ө ұ ү һ і and the capitals), and Pixelify Sans lacks 17 of them, so it was dropped. The cost: one 118 KB font file to load |
| 3 | The contact form is handled by my own `contact.php`, which saves messages in a file on the hosting, closed to the web | A third-party form service (e.g. Formspree), or a plain `mailto:` link | No third party receives visitors' data, and my e-mail address stays unpublished. The cost: I have to protect the file myself (`.htaccess`, escaping, honeypot), and I only see messages when I open the File Manager, because the free hosting has no reliable e-mail sending |

### 4.5 Reused components

A template, a CSS framework, an icon set, a font, a library. Write `none` in the first cell if there
is none.

| Component | Where it is used | Licence |
| --- | --- | --- |
| Press Start 2P font, Copyright 2012 The Press Start 2P Project Authors (from github.com/google/fonts, file unchanged) | headings, the logo and buttons (`assets/fonts/`) | SIL Open Font License 1.1; `OFL.txt` shipped next to the font |

---

## 5. Task 4 — vibe-coded implementation

### 5.1 The first version

**First usable output, committed unchanged:** 09a09dc (`tsis-01: first AI output, unchanged`). It was generated by a fresh Claude Code agent (claude-opus-5-5) that received only this prompt. The font files were added unchanged before it, in 2152813.

The exact initial prompt:

```text
Build the first complete version of my personal website: Ali Akhmetov, a 2nd-year Information Systems student at KBTU (Almaty). It is a university assignment, so everything must follow the requirements and the design below, and every fact about me must come from the CONTENT section. Do not invent anything about me.

WHERE TO WRITE
- Write files only inside C:\Users\alyok\se-practice\tsis-01\site\ . Do not touch anything outside that folder. Do not run git.
- site\assets\fonts\PressStart2P-Regular.ttf and site\assets\fonts\OFL.txt already exist: use them, do not change them.

STACK AND CONSTRAINTS
- Plain HTML5, CSS3 and JavaScript. No framework, no library, no CDN, no build step, no npm, no external requests (no Google Fonts, no analytics, no trackers).
- The pages must work when opened straight from disk (file://), so translations are a JavaScript file that sets a global object, not JSON loaded with fetch.
- PHP only for the contact form handler. Hosting: InfinityFree free plan (Apache with .htaccess, PHP 8, file writes allowed, PHP mail() not usable, no Node). HTTPS is provided by the host.
- No student ID, phone number, home address, grades or documents anywhere. No personal e-mail address on the site.
- No placeholder text (no Lorem ipsum, no John Doe, no "Your name"), no fake projects, awards or numbers.

REQUIREMENTS (IDs are fixed)
FR-01 4 pages (Home, About, Projects, Contact); every page has the same navigation menu.
FR-02 Every page has a kk / ru / en language switch. Switching keeps the visitor on the same page, and the choice is remembered on later visits.
FR-03 Every page has a light / dark theme switch. The choice is remembered; by default the site follows the system theme.
FR-04 Home shows my name, "2nd-year Information Systems student at KBTU" and my goal of becoming a Java developer.
FR-05 Home has a "Cast the rod" button: an animation pulls a card with a fact about me out of the water.
FR-06 About shows KBTU (Information Systems, 2nd year), Finbridge International School (Shymkent), my interests, my participation in school olympiads in mathematics and programming, and my plans.
FR-07 Projects shows Gym Booking System (a team project: my role, the stack, a live demo link) and a learning portfolio (the labs of this course, described in words).
FR-08 Contact shows LinkedIn and GitHub links and a form (name, e-mail, message). The fields are checked, error messages appear in the current language, and a valid message is saved on the server.
FR-09 A privacy statement is available in all three languages.
FR-10 A 404 page in all three languages links back to Home.
NFR-01 responsiveness: no horizontal scrolling at any width from 320 px to 1920 px; below 768 px the menu collapses into a burger button.
NFR-02 usability: every page can be reached in at most 2 clicks; the language and the theme each change in 1 click.
NFR-03 accessibility: Lighthouse Accessibility >= 90; every image has an alt; everything works with the keyboard alone (visible focus, skip link); animations stop when the system asks for reduced motion; WCAG AA contrast in both themes.
NFR-04 privacy: no student ID, phone, address, grades or documents anywhere on the site or in its URL.
NFR-05 security: HTTPS only; the form is validated on the server, input is escaped, a honeypot field stops simple bots, and the file with saved messages cannot be opened from the web; no password, key or token in the code.
NFR-06 performance: Lighthouse Performance >= 85 on mobile; each page with its assets under 1 MB; no large images.
NFR-07 maintainability: the texts of all three languages live in one translation file, not in three copies of each page; the HTML passes the W3C validator with no errors; site/README.md and site/AGENTS.md describe the project.

ACCEPTANCE CRITERIA
AC-01 Given the Home page, when I look at the first screen, then my name, my study (2nd-year Information Systems, KBTU) and the goal "Java developer" are visible without scrolling.
AC-02 Given the Projects page in Russian, when I press "KK", then the same Projects page appears in Kazakh, <html lang="kk"> is set and the letters ә ғ қ ң ө ұ ү һ і display correctly.
AC-03 Given a 375 px wide screen, when I open any page and press the burger button, then there is no horizontal scrolling and the menu opens with all 4 pages.
AC-04 Given the Projects page, when I press the live demo link of Gym Booking System, then the working demo opens in a new tab.
AC-05 Given the Contact form with an empty e-mail field, when I press "Send", then an error message appears in the current language and nothing is sent; with valid data a "Thank you" message appears instead.
AC-06 Given the light theme, when I switch to dark and go to another page, then the other page opens in the dark theme.
AC-07 Given the Home page, when I press "Cast the rod", then an animation plays and a card with a fact about me appears; with reduced motion on, the card appears at once without the animation.

DESIGN (already decided, follow it)
Sitemap:
  index.html    Home: name, study, goal; "Cast the rod" pixel pond and fact card
  about.html    About: four "inventory slot" cards: Education, Interests, Olympiads, Plans
  projects.html Projects: Gym Booking System card, learning portfolio card
  contact.html  Contact: LinkedIn, GitHub, the form, the privacy statement (section id="privacy")
  contact.php   form handler
  404.html      Not found, link to Home
Header on every page: logo "ALI.dev" (links to Home), menu with the 4 pages (current page marked with aria-current="page"), KK / RU / EN buttons, light/dark button. Below 768 px: logo + burger button (aria-expanded, aria-controls, closes on Esc and on link click); the open menu shows the 4 pages, the language buttons and the theme button. Footer on every page: link to the privacy statement (contact.html#privacy), "© 2026 Ali Akhmetov", GitHub and LinkedIn links.
Desktop Home: text on the left (name, study, goal, buttons "Projects" and "Contact me"), the pixel pond with the rod on the right, the "Cast the rod" button under it, the fact card appears after the cast. Mobile: one column in the same order.

Files:
  site/index.html, about.html, projects.html, contact.html, 404.html
  site/contact.php
  site/.htaccess                    force HTTPS, ErrorDocument 404 /404.html, deny access to data/ and to dotfiles
  site/data/.htaccess               deny all (Apache 2.4 "Require all denied", with a 2.2 fallback)
  site/assets/css/style.css
  site/assets/js/translations.js   window.TRANSLATIONS = { kk: {...}, ru: {...}, en: {...} } with the same keys in each
  site/assets/js/i18n.js
  site/assets/js/theme.js
  site/assets/js/menu.js
  site/assets/js/fishing.js
  site/assets/js/contact.js
  site/assets/fonts/ (exists)
  site/README.md, site/AGENTS.md

Language switching: every translatable element has data-i18n="key" (and data-i18n-attr for attributes such as placeholder, aria-label, alt, content). i18n.js picks the language in this order: ?lang= in the URL, then localStorage, then the browser language (kk, ru), then English. It fills the texts, sets <html lang>, document.title and <meta name="description"> from the translations, marks the active language button with aria-pressed, and adds ?lang=xx to every internal link. Pressing KK / RU / EN re-renders the current page in place and updates the URL with history.replaceState, no reload. Each page also has real default text in English in its HTML, so it is readable without JavaScript. The 404 page and the form messages are translated too.
Theme: CSS custom properties for both themes on :root and [data-theme="dark"]; theme.js applies the saved theme or prefers-color-scheme as early as possible (in the <head>) to avoid a flash; the button has an accessible name in the current language.
Font: Press Start 2P (assets/fonts, @font-face with font-display: swap) only for the logo, headings and buttons, at sizes that stay readable; body text in a system font stack. Check that headings do not overflow on 320 px.

VISUAL STYLE
An original pixel-art look: square corners, chunky 3-4 px borders, hard offset shadows, block-like cards ("inventory slots"), a limited palette, pixelated graphics drawn in code (CSS, inline SVG with shape-rendering="crispEdges", or canvas with image-rendering: pixelated). It must be my own style: no Minecraft (or any other game's) textures, logos, characters, block names or fonts. Light theme: sky and grass colours; dark theme: night water with stars. Both themes must pass WCAG AA contrast for text. Small hover/press animations on buttons and cards are welcome; all of them respect prefers-reduced-motion.

THE FISHING ROD (FR-05, AC-07)
A pixel pond scene on a <canvas> (with a text alternative: role="img" and a translated aria-label, and a visually hidden live region). Pressing "Cast the rod" plays a short animation (about 2-3 s): the line goes into the water, a bobber dips, the line is pulled up and a card rises out of the water with one fact about me; each press shows the next fact (cycle through all of them). The fact card is real HTML text (translated, announced through aria-live="polite"), not text drawn on the canvas. The button is disabled while the animation runs. With prefers-reduced-motion: reduce, no animation: the card appears at once. The canvas scales to its container without blurring and redraws on theme change.

CONTACT FORM (FR-08, AC-05, NFR-05)
Fields: name (required, 2-80 characters), e-mail (required, valid format, max 120), message (required, 10-2000 characters), a hidden honeypot field named "website" (off-screen, tabindex="-1", autocomplete="off", aria-hidden), and a hidden lang field. Each field has a visible <label>. contact.js validates on submit, shows the error under each field in the current language (aria-invalid, aria-describedby, focus moves to the first invalid field), and sends valid data with fetch (POST, FormData) to contact.php; while sending, the button is disabled. On success it shows a translated "Thank you" message and clears the form; on a server or network error it shows a translated error and keeps the text.
contact.php: accepts POST only (405 otherwise); trims and validates the same rules on the server (mb_ functions, UTF-8); if the honeypot is filled, it pretends success and saves nothing; on invalid input it returns HTTP 400 with JSON {"ok":false,"errors":{"field":"code"}}; on valid input it appends one JSON line (name, email, message, lang, ISO time; json_encode with JSON_UNESCAPED_UNICODE; message stored as text, never as HTML) to data/messages.jsonl with LOCK_EX and returns {"ok":true}; if the write fails, HTTP 500 {"ok":false,"errors":{"form":"server"}}. Without JavaScript the form still works: contact.php then redirects back to contact.html?sent=1 or ?error=1 (detect fetch by a header such as Accept: application/json or X-Requested-With). Never echo user input back unescaped. No IP addresses stored.

CONTENT (only these facts; translate them into natural Kazakh, Russian and English)
- Name: Ali Akhmetov (ru/kk: Али Ахметов).
- Study: 2nd-year student, Information Systems, KBTU (Kazakh-British Technical University), Almaty.
- School before university: Finbridge International School, Shymkent.
- Interests: programming, building websites, making 3D animations with the help of AI, sport.
- Achievements: took part in school olympiads in mathematics and programming (participation only: no places, no awards, no years).
- Plans: become a Java developer, grow in that direction and maybe become a full-stack developer; during the holidays, prepare for next semester's subjects.
- Project 1: Gym Booking System, a team project (4 students) for the course "Basics of Information Systems". A web app where gym members see free places in real time and book a training session, with QR-code tickets for the reception. My role: frontend developer: the single-page interface (schedule, capacity bars, booking flow and QR tickets, profile, admin panel, the EN / RU / KZ languages). Stack of the project: HTML, Tailwind CSS, JavaScript, Python (Flask), SQLite / PostgreSQL, Vercel. Link: live demo only, https://gymbookingsystem.vercel.app/ (target="_blank" rel="noopener noreferrer"). Do not link the repository and do not name the teammates.
- Project 2: Learning portfolio: the labs of my university course "AI-Driven Software Engineering": requirements and acceptance criteria, tests, code review together with AI assistants, and this website. No link.
- Contacts: LinkedIn https://www.linkedin.com/in/ali-akhmetov-184b9a42a and GitHub https://github.com/aliakhmetov01 (both target="_blank" rel="noopener noreferrer"), and the form.
- Fishing-rod facts (6-8 short facts, built only from the facts above).
- Privacy statement: what the form collects (name, e-mail, message), why (only to answer), where it is stored (a file on the hosting that is not public), that it is not shared or used for marketing, that the site uses no cookies, analytics or trackers and keeps only the language and theme in localStorage on the visitor's device, and that a visitor can ask for their message to be deleted through the same form or LinkedIn.
- No photo of me. Images are only the pixel graphics drawn in code; any <img> or <svg> with meaning has a text alternative, decorative ones are hidden from screen readers.

HTML QUALITY
Every page: <!DOCTYPE html>, <html lang="en"> (i18n.js updates it), <meta charset="utf-8">, viewport meta, a <title> and a meta description (translated by i18n.js), a skip link to <main id="main">, landmarks (header, nav with an aria-label, main, footer), one h1 per page, buttons as <button>, links as <a>. Valid HTML (W3C validator, no errors), no inline event handlers, scripts with defer. CSS: mobile first, custom properties, no !important, rem units for text, visible :focus-visible styles.

site/README.md: what the site is, the file structure, how to run it locally (open index.html, or a simple local server; contact.php needs PHP), how to deploy to InfinityFree (upload the contents of site/ into htdocs/ with the File Manager or FTP, check HTTPS), where the messages are stored and how to read them, the licence of the font (OFL, see assets/fonts/OFL.txt).
site/AGENTS.md: instructions for an AI coding assistant working on this site: Scope (what the site is and is not), Commands (how to run, check and deploy), Conventions (file layout, data-i18n keys, how to add a text in all three languages, CSS variables, accessibility rules, no external requests, no private data), and the Acceptance criteria AC-01..AC-07 copied from above, plus a "done when" checklist.

WHEN YOU FINISH
Reply with: the list of files you created with one line each, how each FR-01..FR-10 is met (one line each), anything you could not do or did not check (you cannot run PHP or a browser here), and any assumption you made.
```

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | Found by the agents' review of iteration 2 (finding REQ-3 and REQ-8) and removed in 1769c4e: unused palette keys (`flow`, `foam`, `refl`, `reed`, `pad`, `lotus` and the night-only star colours in the day and dusk sets), the unused material slot 30 (`FTR`) and one unused parameter in `scene.js`; a second name for `paint()` in `fishing.js`; unused CSS rules in `style.css` (`--px`, `--c-paper-muted`, `--img-grass`, the old `--img-river`, `--c-footer-rim`, `.panel--sunken`, a duplicate `h3` rule). Also removed: seven comments that pointed to files that are not in the repository ("spec", "B1", "prototype") |
| Placeholder text | none found: `grep -rniE "lorem|ipsum|john doe|todo|fixme|example\.com"` over every `.html`, `.js`, `.css` and `.php` file in `site/` returns nothing; every visible text lives in `translations.js` and I read it |
| Fabricated claims | none found: the olympiads say "took part" only, and a search of `translations.js` for winner, award, prize, medal, champion, 1st place (also in Kazakh and Russian) returns nothing. One wording was corrected: the About intro said "Four inventory slots", game wording that is not true of a page; it is now "Four sections" in all three languages (1769c4e). The privacy text said "no cookies"; the live site gets InfinityFree's `__test` cookie, so the text now says so (1769c4e) |
| Exposed secrets | none found: a search for password, api key, secret, token and bearer over `site/` finds only CSS comments about colour "tokens"; `contact.php` needs no credentials (no `mail()`, no database); checker W2 and W3 PASS |
| Unnecessary packages | none: there is no `package.json`, `composer.json` or `node_modules` in `site/`; no CDN, library or framework is loaded (the CSP allows only `'self'`) |

---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

At least eight rows. **Kind:** `navigation`, `button`, `validation`, `metadata` or `content`: the
first four each at least once. Use the columns of your three languages.

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| Main menu (`nav.home`, `nav.about`, `nav.projects`, `nav.contact`) | navigation | Басты бет · Мен туралы · Жобалар · Байланыс | Главная · Обо мне · Проекты · Контакты | Home · About · Projects · Contact |
| Skip link (`skip`) | navigation | Негізгі мазмұнға өту | Перейти к основному содержанию | Skip to main content |
| Burger button name (`menu.toggle`) | button | Мәзір | Меню | Menu |
| Theme button name (`theme.toDark`) | button | Қараңғы тақырыпқа ауысу | Включить тёмную тему | Switch to dark theme |
| Fishing button (`fish.cast`) | button | Қармақ салу | Забросить удочку | Cast the rod |
| Form button (`form.send`) | button | Жіберу | Отправить | Send |
| Empty e-mail (`form.err.email.required`) | validation | Электрондық пошта мекенжайын енгізіңіз. | Введите, пожалуйста, адрес электронной почты. | Please enter your e-mail address. |
| Wrong e-mail (`form.err.email.invalid`) | validation | Электрондық пошта мекенжайы қате көрінеді. Тексеріп шығыңыз. | Адрес электронной почты указан неверно. Проверьте его. | This e-mail address does not look valid. Please check it. |
| Home page title (`home.metaTitle`) | metadata | Али Ахметов — ҚБТУ студенті, «Ақпараттық жүйелер» | Али Ахметов — студент КБТУ, «Информационные системы» | Ali Akhmetov — Information Systems student at KBTU |
| Home meta description (`home.metaDescription`) | metadata | Али Ахметовтың жеке сайты. Ол — Алматыдағы ҚБТУ-дың «Ақпараттық жүйелер» мамандығының 2-курс студенті, Java-әзірлеуші болуды мақсат етеді. | Личный сайт Али Ахметова — студента 2 курса КБТУ (Алматы) по направлению «Информационные системы», который хочет стать Java-разработчиком. | Personal website of Ali Akhmetov, a 2nd-year Information Systems student at KBTU in Almaty who wants to become a Java developer. |
| Study line on Home (`home.study`) | content | ҚБТУ-дың «Ақпараттық жүйелер» мамандығының 2-курс студенті, Алматы | Студент 2 курса КБТУ по направлению «Информационные системы», Алматы | 2nd-year Information Systems student at KBTU, Almaty |
| Goal on Home (`home.goal`) | content | Java-әзірлеуші болу | Стать Java-разработчиком | Become a Java developer |
| Server error after sending (`form.errorServer`) | content | Кешіріңіз, сервер қатесінен хабарлама жіберілмеді. Мәтін формада қалды — кейінірек қайталап көріңіз. | Извините, сообщение не отправлено из-за ошибки сервера. Текст остался в форме — попробуйте позже. | Sorry, the message was not sent because of a server error. Your text is still in the form: please try again later. |
| 404 heading (`notFound.title`) | content | Бет табылмады | Страница не найдена | Page not found |

### 6.2 Review and encoding

| |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --- |----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| How I reviewed the translations (and which tools assisted) | i checked the russian translation, then checked other langueges and compared them.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| How the switch keeps the visitor on the same page | The KK / RU / EN buttons sit in the header of every page, on phones too. A press makes `i18n.js` fill the texts of the current page from `translations.js` in place. It also sets `<html lang>`, the `<title>` and the meta description, saves the choice in `localStorage` and replaces the address with `?lang=xx` (`history.replaceState`, no reload), so the visitor stays on the same page. Every internal link then carries `?lang=xx`. Checked by the "AC-02 same page in Kazakh" test: `projects.html` stays `projects.html?lang=kk` |
| `lang` attribute per language | `<html lang="kk">`, `<html lang="ru">` or `<html lang="en">`, set by `i18n.js` on every page together with the texts. The files ship with `lang="en"`, the default for visitors without JavaScript. `<meta charset="utf-8">` is the first element of `<head>` on all five pages                                                                                                                                                                                                                                                              |
| UTF-8 and Kazakh letters checked on the deployed site | Checked on the public URL on 6 Dec 2026 in Chrome 158: all 4 pages in kk, ru and en report `document.characterSet` UTF-8, the server sends `Content-Type: text/html; charset=utf-8`, `<html lang>` matches the language, and the text of every Kazakh page contains the letters ә ғ қ ң ө ұ ү і (`evidence/deploy-check.txt`, `evidence/lang-kk.png`). PASS                                                                                                                                                                                  |

---

## 7. Task 6 — testing, security and quality

### 7.1 Traceability

Every acceptance criterion from §2.3. **Result:** `PASS` or `FAIL`.

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | FR-04, US-01 | T-05 | PASS |
| AC-02 | FR-02, US-02 | T-03 | PASS |
| AC-03 | FR-01, NFR-01, US-03 | T-02, T-06 | PASS |
| AC-04 | FR-07, US-04 | T-07 | PASS |
| AC-05 | FR-08, NFR-05, US-05 | T-08, T-09, T-20 | PASS |
| AC-06 | FR-03, US-06 | T-17 | PASS |
| AC-07 | FR-05, US-07, NFR-03 | T-11, T-18 | PASS |

### 7.2 Executed tests

At least 12. **Category:** navigation, language switching, responsive layout, links, forms,
accessibility, browser compatibility, error handling, deployed-site: all nine at least once.
**Result:** `PASS` or `FAIL`, as observed.

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | navigation | From Home click the About sign, then Contact, then Home | Each page opens with the page transition, the valley stays live, no console errors | about.html, contact.html, index.html opened in turn; view transition on each; errors: none | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-02 | navigation | At 375 px on each of the 4 pages press the burger; press Esc; open it again and click a link | The menu opens with all 4 pages; Esc closes it and focus returns to the burger; a link click closes it | 4/4 pages: `aria-expanded` true, 4 links, 3 language keys; Esc closes, focus on the burger; closes on link click | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-03 | language switching | Open Projects in Russian, press KK | Same page in Kazakh, `lang="kk"`, Kazakh title and heading | URL `/projects.html?lang=kk`, `lang` kk, h1 "Жобалар", title "Жобалар — Али Ахметов" | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-04 | language switching | Choose KK on Home, then open About from a link without `?lang`; switch language with a fact card and a form error shown | Kazakh is remembered; the card and the error are re-translated in place | About opened in Kazakh; the fact card and the e-mail error changed language without a reload | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-05 | responsive layout | Open Home at 320x568, 375x667 and 1280x800 in kk, ru and en | Name, study and the Java goal visible on the first screen | 9/9 cases: the goal line ends at 395–493 px, inside the window height | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-06 | responsive layout | Measure `scrollWidth` at 6 widths (320–1920) x 5 pages x 2 themes, with the menu open on phones and during two casts | No horizontal scrolling anywhere | 0 cases with horizontal scrolling | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-07 | links | Inspect and click the Gym Booking System demo link; follow the 404 page's Home link | The demo opens in a new tab, safely; the 404 page leads Home in the same language | `https://gymbookingsystem.vercel.app/`, `target=_blank`, `rel=noopener noreferrer`; 404 Home link `/index.html?lang=ru` | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-08 | forms | On Contact (Russian) leave the e-mail empty and press Send; then type | A Russian error, focus on the e-mail field, nothing sent; the error clears while typing a valid address | "Введите, пожалуйста, адрес электронной почты.", `aria-invalid=true`, focus `cf-email`, no request sent; live re-check works | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-09 | error handling | Send valid data to a server without PHP (it answers 501) | A translated server error; the typed text stays in the form | Kazakh message "Кешіріңіз, сервер қатесінен хабарлама жіберілмеді…", the message text kept, button enabled again | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-10 | accessibility | Press Tab from the top at 375 px and at 1280 px | The skip link is the first stop and becomes visible; the Tab order follows the visual order | Skip link first (visible at top 12 px); order logo, KK, RU, EN, theme, pause, burger or the 4 signs | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-11 | accessibility | Emulate `prefers-reduced-motion: reduce`; open every page in both themes; press Cast the rod | Nothing moves, the pause key is hidden, the card appears at once | 5 pages x 2 themes: still canvases, no running animations, key hidden; the card appears at once with `animation-name: none` | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-12 | accessibility | Emulate forced colours (Windows High Contrast) | The valley is hidden and stopped, controls keep visible borders | Scene `display: none`, loop stopped, no errors | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-13 | browser compatibility | Run the 35-check regression script (AC-01–AC-07, language, theme, menu, form, 404, console) in two browsers with an en-US locale | All checks pass in both | Chrome 158.0.8127.108: 35/35; Edge 158.0.4370.61: 35/35 | PASS | Chrome 158 and Edge 158 headless, Windows 11, local copy with the production CSP |
| T-14 | error handling | Open `/no-such-page/deeper?lang=kk` | The styled 404 page in Kazakh with a link Home, HTTP 404 | Status 404, `lang` kk, h1 "Бет табылмады", Home link present | PASS | public URL, Chrome 158 headless, Windows 11 |
| T-15 | deployed-site | Open each of the 4 pages in kk, ru and en on the public URL | 200, the right `lang`, UTF-8, Kazakh letters, no failed requests or console errors | 12/12 page-language pairs as expected; failed requests: none; console errors: none | PASS | public URL, Chrome 158 headless, Windows 11 |
| T-16 | deployed-site | Open `http://…/about.html`; read the headers; request every asset, `/data/`, `/data/messages.jsonl` and `/.htaccess` | Redirect to HTTPS; CSP and nosniff headers; assets 200; the closed paths not served | 307 to https; CSP and `nosniff` present; 10 assets 200; `/data/` and the `.jsonl` file redirect to InfinityFree's 403 page; `.htaccess` returns no data | PASS | public URL, Chrome 158 headless, Windows 11 |
| T-17 | navigation | Switch to dark on Home, then open another page | The other page opens dark | before light, after dark, other page dark; the theme key's label changed | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-18 | accessibility | Press Cast the rod on Home | The animation plays with the button disabled, then a fact card appears and is announced | Button disabled during the cast, status "The rod is cast. Waiting for a bite…"; then card "1 / 8" and `#fish-status` "Fact about me 1 / 8: …" | PASS | Chrome 158.0.8127.108 headless, Windows 11, local copy of `site/` served with the production CSP |
| T-19 | deployed-site | Click every menu link from every page on the public URL, on desktop and through the burger at 390 px | Each click reaches the right page in the chosen language, no sideways scroll | 32/32 clicks reached the right page in Kazakh; no horizontal scroll; no exceptions | PASS | public URL, Chrome 158 headless, Windows 11 |
| T-20 | forms | A classmate opens Contact on the public URL, fills the form with valid data and presses Send | The "Thank you" message, no error | The form accepted the message and showed no error (reported by the tester, see §7.4) | PASS | public URL, the tester's own device |

### 7.3 Automated checks

The tool, what it checked, and its real output or score.

| Tool | What it checked | Result |
| --- | --- | --- |
| Regression script (Node + Chrome DevTools Protocol, `regress.js`) | AC-01–AC-07, language and theme memory, burger, form errors, 404, console errors | Chrome 158: 35/35 PASS; Edge 158: 35/35 PASS |
| Lighthouse (Chrome DevTools, run by me) | Home page on the public URL | Performance 91, Accessibility 100, Best Practices 100, SEO 100 (`evidence/lighthouse-home.png`). NFR-03 (≥ 90) and NFR-06 (≥ 85) met. Lighthouse warned that `/?i=1` was redirected to `/?i=2`: that is InfinityFree's own browser check, which sets the `__test` cookie, not the site |
| Gate scripts 1–3 (same tools) | AC-01 at 9 sizes, no horizontal scroll, storage, reduced motion on every page, forced colours, Tab order, page transitions, `file://` | 19/19, 21/21, 13/13 PASS |
| Translation check (`static-checks.js`) | Same keys in kk, ru and en; every `data-i18n` key exists; one `h1` per page; external links | kk missing [] extra []; ru missing [] extra []; unknown keys none on all 5 pages |
| Deployed-site check (`deploy-check.js`) | The public URL: HTTPS, every page in every language, headers, assets, closed paths, 404 | 20 PASS; the 4 "closed path" checks re-checked by hand: closed (see T-16) |
| Course checker (`python tests/check_tsis.py`) | Site, design and evidence checks | W1–W6, D1–D2, E1–E2 PASS |

```text
$ node regress.js   (Edge 158.0.4370.61, en-US)
PASS AC-01 first screen 1280x800  [true,true,true]
PASS AC-02 same page in Kazakh  {"lang":"kk","h1":"Жобалар","url":"/projects.html?lang=kk", ...}
PASS AC-03 burger contact.html  {"exp":"true","links":4,"langs":3,"theme":true,"sw":375,"vw":375}
PASS AC-04 demo link new tab  "https://gymbookingsystem.vercel.app/|_blank|noopener noreferrer"
PASS AC-05 empty e-mail: translated error, focus, nothing sent  {"err":"Введите, пожалуйста, адрес электронной почты.","inv":"true","focus":"cf-email"}
PASS AC-06 light -> dark persists on another page  {"before":"light|Switch to dark theme","after":"dark|Switch to light theme","other":"dark"}
PASS AC-07 reduced motion: card at once, no animation  {"disabled":false,"hidden":false,"anim":"none"}
(35 lines, all PASS: grep -c '^PASS' = 35, grep -c '^FAIL' = 0)

$ node deploy-check.js https://aliakhmetov-portfolio.infinityfreeapp.com
PASS http:// redirects to https:// :: 307 http://.../about.html -> https://.../about.html
PASS index.html kk :: status 200, lang=kk, charset=UTF-8, scene live=true, h1="Али Ахметов", failed requests=none, console errors=none
PASS Content-Security-Policy header :: default-src 'self'; img-src 'self' data:; ...
PASS unknown URL shows the 404 page :: status 404, lang=kk, h1="Бет табылмады"
20 PASS, 4 FAIL   (the 4: /data/, /data/messages.jsonl, /.htaccess, /data/.htaccess; the host
                   redirects them to its own 403 page or sends nothing, so they are closed)
```

### 7.4 Manual user test

With at least one other person. Their role, not their name.

| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| A classmate (2nd-year KBTU student), a first-time visitor of the site | On the public URL, on their own device: went through the pages and sent a real message through the Contact form | No errors; the message was accepted | Nothing: no problem was reported |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | PASS | The free subdomain has InfinityFree's certificate; `http://` answers 307 to `https://` (T-16); `.htaccess` also redirects when the host does not; all requests go to the site itself (CSP `default-src 'self'`) |
| Input validation | PASS | `contact.js` checks name 2–80, e-mail format and at most 120, message 10–2000 with translated errors (T-08); `contact.php` repeats the same limits on the server, accepts only POST (GET gave 405 on the live site), has the honeypot field `website`, writes with `LOCK_EX`, stores no IP address, writes `<`, `>` and `&` escaped and never echoes the input; `data/` and `.jsonl` files are closed (T-16) |
| Secret handling | PASS | No password, key or token anywhere: the form needs none (no `mail()`, no database); a search of `site/` finds none; checker W2 PASS; contact-form messages are kept out of git by `tsis-01/.gitignore` |
| Authentication (`none`, or the threat model) | none | No login. The only input is the contact form; its risks are spam (honeypot, limits), stored script (escaped, file never served) and reading the messages (`data/` closed; only I read them through the File Manager) |
| Graceful failure | PASS | A failed send shows a translated error and keeps the text (T-09); without JavaScript the English HTML works and the form posts to `contact.php`, which redirects to a "Thank you" page; there are no image files to break (graphics are drawn in code, and the valley has a CSS fallback); unknown URLs get the 404 page (T-14) |
| Backup of source files | PASS | All source is in git and pushed to GitHub (branch `tsis-01`, the open pull request); the upload is a copy of `site/`, so the host can be restored from the repository at any time |

---

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

What the assistant received, instead of a vague prompt.

| Context | How I gave it |
| --- | --- |
| Requirements | The initial prompt (§5.1) repeats FR-01–FR-10, NFR-01–NFR-07 and AC-01–AC-07 word for word from §2, with their IDs, and a CONTENT section with the only facts the site may state. For iteration 2 (the redesign) the agents got the same criteria through `site/AGENTS.md`, plus a written design spec with numbered rules (timings, sizes, colours, motion) and the checks to run before reporting |
| Repository map | The initial prompt lists every file to create in `site/` and the job of each. Later prompts point to `site/AGENTS.md`: its file-layout table maps each file to its job, the load order and the events between the scripts. In the redesign each builder agent got the list of files it owned and was told not to touch any other |
| Constraints | Written out in every prompt: plain HTML, CSS and JavaScript with no build step and no external requests; the Content-Security-Policy from `.htaccess` (no inline styles or scripts); the InfinityFree limits (PHP 8, no `mail()`, no Node); no student ID, phone, address, grades or documents; no invented facts; WCAG AA in both themes; reduced motion and a pause key; each page under 1 MB; "do not run git" |
| Relevant files | The prompts name what to read: `report.md` §2–§4 for the requirements and design, `design/` for the sitemap and wireframes, `site/assets/js/translations.js` for every text, `site/AGENTS.md` as the instruction file, and the regression script that checks AC-01–AC-07 in headless Chrome, which every agent had to run before reporting |

### 8.2 The agentic review

The prompt you sent the reviewing agent, exactly. It reviews the code against your requirements,
security, accessibility and maintainability.

A separate Claude Code session on claude-sonnet-5-5, started on 6 Dec 2026 from my session, read-only
on the repository (it changed no file). The text below is everything it received, as it received it
(the app adds the "Background" and "Shared notes" lines). Its complete answer is Exchange 6 in
`ai-evidence.md`.

```text
Background (from the session that started this one):
This is a university assignment (TSIS 01, "AI-Driven Software Engineering", KBTU): a personal website for Ali Akhmetov, static HTML/CSS/vanilla JS plus one PHP form handler, in Kazakh, Russian and English, deployed on InfinityFree at https://aliakhmetov-portfolio.infinityfreeapp.com. The report needs an independent agentic code review whose exact prompt is recorded, and the student then decides which findings to accept, correct or reject. The review must be read-only on the repository: the only file you may write is the report file named in the prompt. Branch `tsis-01` is checked out; do not switch branches, commit or push.

Task:
You are reviewing a student's personal website before its release. Read everything in `tsis-01/site/` (the five pages, `assets/css`, `assets/js`, `contact.php`, `.htaccess`, `data/.htaccess`), the instructions in `tsis-01/site/AGENTS.md`, and the requirements in `tsis-01/report.md` sections 2.2 and 2.3 (FR, NFR, user stories, AC-01 to AC-07). Review the site against four things: (1) the requirements and acceptance criteria; (2) security and privacy: no secrets, no private data, input validation in `contact.js` and `contact.php`, the `.htaccess` rules; (3) accessibility (WCAG 2.2 AA): keyboard use, focus, labels, contrast, reduced motion; (4) maintainability: readability, dead code, documentation that matches the code. Do not change, create or delete any file in the repository. Report at most 10 findings, the most important first. For each finding give: an ID (R-01, R-02, ...), the requirement, story, criterion or file it is about, the exact location (file and line), the evidence, why it matters, and a concrete suggested fix. Say plainly where something is fine. Write your full report to `C:/Users/alyok/AppData/Local/Temp/claude/s/688440376457/scratchpad/review/agent-review.md` (outside the repository; create the folder if needed) and give the same report as your final answer.

Shared notes folder for this group of sessions (outside the repo; read siblings' notes there, leave hand-over notes or large findings there instead of pasting them into messages): C:\Users\alyok\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_1a91541a-21af-43a2-8757-c650566b4a01
```

### 8.3 Suggestions and decisions

At least 3 `accepted`, 1 `corrected` (accepted after you fixed it) and 1 `rejected`.

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | R-04: no `Strict-Transport-Security` header, and the deploy steps say to upload `README.md` and `AGENTS.md` to the public root (NFR-05) | accepted | HTTPS is required (NFR-05) and the redirect alone protects only the first request; the two `.md` files are for developers, not visitors. I checked: `.htaccess` had no HSTS line, and the upload folder already left the `.md` files out, but the instructions did not say so | `.htaccess`: `Header always set Strict-Transport-Security "max-age=31536000"` (no `includeSubDomains`, the domain is not mine); `README.md` step 3 and `AGENTS.md` Deploy now say "except `README.md` and `AGENTS.md`". Regression 35/35 after the change |
| 2 | R-06: the server trims only ASCII spaces, so a message made of Unicode spaces (U+00A0, U+200B) would be saved although the browser rejects it (FR-08, NFR-05) | accepted | The server must not trust the browser. I read `contact.php`: `clean_line` and `clean_text` used PHP `trim()`, which removes only ASCII whitespace | `contact.php`: new `trim_unicode()` (`/^[\s\p{Z}\p{Cf}]+|[\s\p{Z}\p{Cf}]+$/u`) used by both clean functions |
| 3 | R-07: §7.1 had no AC-07 row (traceability) | accepted | Every criterion must be traced to a test. The rest of R-07 (KB or KiB in `AGENTS.md`, the unticked "Done when" list) I left as it is: the list is the checklist for the next release | §7.1 row AC-07 → T-11, T-18, PASS |
| 4 | R-01: once `data/messages.jsonl` passes 5 MB the form refuses every message, so a bot loop could switch off the contact form (NFR-05, AC-05) | corrected | The problem is real: I read `save_line()`, which returned false past 5 MB, so every visitor got the server error. I did not take the suggested time-trap field, `Origin` check and hashed-IP rate limit: they add stored data and would need a new privacy text. I kept only the idea of moving on to a new file | `contact.php`: `current_data_file()` writes to `messages.jsonl`, then `messages-2.jsonl`, `messages-3.jsonl` … (5 MB each, at most 50 files), so spam costs space but never blocks real visitors; `README.md` says to check the size of `data/`. All `*.jsonl` stay closed by `.htaccess` and ignored by git |
| 5 | R-02: the "Thank you" status is written while the form is still `aria-busy`, so a screen reader might not announce it (AC-05) | rejected | Not needed for this release: the reviewer itself marks it "plausible, not confirmed"; the Send button changes to "Sending…" and back and the status text is visible on the page | `contact.js:150`, `:172`; reviewer's own note "a test with NVDA would settle it" |
| 6 | R-03: `fishing.js` is hard to read (one-letter names, tabs, packed palette strings) and its palette is a hand copy of `scene.js` (NFR-07) | rejected | Rewriting a 1,100-line animation file the day before the defence risks breaking the catch sequence; the copy is documented in both files and the colours match today | `fishing.js:17-26`, `scene.js:11-12` |
| 7 | R-05: the privacy statement does not mention the host's own logs or how long messages are kept (FR-09) | rejected | The statement describes what this site's code collects and stores, which is complete; new sentences would mean new Kazakh and Russian text to check before the defence | `translations.js` keys `privacy.*` |
| 8 | R-08: without JavaScript a form error is one English sentence and the typed text is lost (FR-08) | rejected | A rare case: the browser's own `required`, `minlength` and `type=email` checks stop most wrong posts before they reach the server, and the fallback still works | `contact.php` redirect `?error=1`, `contact.html` `.flash` |
| 9 | R-09: buttons and language keys use a 12 px pixel font on phones (NFR-03) | rejected | WCAG sets no minimum font size; 12 px is used only where 16 px does not fit, as part of the pixel style, and readability on a phone is checked in the user test (§7.4) | `AGENTS.md` CSS rules; `style.css` `.btn`, `.lang-btn` below 48em |

---

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | https://aliakhmetov-portfolio.infinityfreeapp.com |
| Final commit | 586999f (the last change to `site/`; later commits only add documentation) |
| Release tag | `tsis-01-release` |
| Launch date | 2026-12-06 |
| Hosting limitations | InfinityFree free plan: no `mail()`, so messages are saved to `data/messages.jsonl` and read through the File Manager; the host runs a JavaScript browser check and sets a `__test` cookie, so clients without JavaScript (curl, some link previews) see a check page instead of the site; closed files redirect to InfinityFree's own 403 page instead of a plain 403; no control over compression; daily traffic limits of the free plan |
| Known limitations | View transitions between pages work only in Chromium browsers (elsewhere pages simply load); at 4x CPU throttling the start-up of the valley is a 100–380 ms task before `load` (documented in `site/AGENTS.md`); during the 1.4 s sunset the focus ring around a sign drops below 3:1 for about a second; the font is blocked when the pages are opened from disk (`file://`), which falls back to a system font; I did not test a screen reader |

### 9.2 Checks on the deployed site

**Result:** `PASS` or `FAIL`, on the public URL.

| Check | Result | Note |
| --- | --- | --- |
| Every language | PASS | 4 pages x kk, ru, en: right `lang`, UTF-8, Kazakh letters, no console errors (T-15) |
| Every navigation path | PASS | 32/32 menu clicks from every page, desktop signs and phone burger (T-19); 404 Home link (T-14) |
| Every asset (images, fonts, styles) | PASS | 10/10 assets (3 stylesheets, 6 scripts, the font) answer 200 with the right type; the favicon is SVG; no failed requests on any page (T-15, T-16) |
| Every form | PASS | The Contact form on the public URL: a classmate sent a real message and got no error (T-20, §7.4); the empty e-mail error is translated (T-08); `contact.php` answers 405 to GET (`evidence/deploy-check.txt`) |
| Mobile layout | PASS | At 390x844 the burger reaches every page with no horizontal scroll (T-19); `evidence/launch-mobile.png` |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | The last run of `python tests/check_tsis.py` passes every check |

---

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement.
     Worthless: "Vibe coding was fun and the AI built my website quickly."
     Worth everything: "The first output had one HTML file per language, three copies of every
     section; T-04 failed when I changed my major in one of them. Moving the texts into
     lang/kk.json, ru.json and en.json made ..." -->

<!-- Write your reflection below this line -->
My first prompt was long and thorough: it listed every requirement, the visual design and all the personal facts about me so the context was clear from the start. Even the first output (09a09dc) already had four complete pages, support for three languages, a working theme switch and a contact form. That initial build established a solid baseline quickly, giving me a real foundation to inspect and refine rather than starting from a blank page.
Then I asked for a much more beautiful design with more visual effects, and the site evolved into the "Riverside Valley": a living pixel valley with a moving river, twinkling stars and a full catch-the-paper animation on Home. Instead of generic templates or flat blocks, the atmosphere turned into an interactive scene where subtle motion and pixel details bring the page to life while keeping the navigation and content intact.
Still, I did not trust the output just because it looked good on the surface. The site was checked by an automated regression script with 35 checks across both Chrome and Edge, as well as by a live check of the public URL. One test, "default lang en", failed only because my computer system locale is in Russian, so the issue was in how the test assumed the default language rather than in the site itself.
Alongside automated and live checks, an agentic code review found nine potential problems across the project. I carefully evaluated each finding instead of blindly changing everything: I fixed R-04 (HSTS), R-06 (Unicode spaces) and R-01 (the 5 MB message limit), and deliberately rejected the other findings with clear technical reasons. After those adjustments, a classmate tested the live deployment and sent a real message through the contact form without any errors.
The contact.js refactoring showed me that recorded tests make changing code safe: the same 20 scenarios passed before and after.
Despite the progress, there are clear limitations I keep in mind. The hosting environment has no mail() support, so I read incoming messages directly inside the file manager rather than receiving email notifications. In addition, fishing.js has grown bulky and hard to read, making maintenance slower than it should be.
Because of that, my next concrete improvement is to rewrite fishing.js into clear, smaller, single-purpose functions. Breaking that logic down will make debugging easier, keep the catch-the-paper animation smooth and predictable, and make future edits far cleaner without breaking the "Riverside Valley" experience already live on the web.
