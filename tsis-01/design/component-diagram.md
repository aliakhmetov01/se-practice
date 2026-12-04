# Structure: component diagram

Editable Mermaid source (GitHub renders it). The components of the site, where they run and what
each one depends on. Arrows read "uses".

```mermaid
flowchart LR
    subgraph Browser["Visitor's browser"]
        pages["Pages: index, about, projects, contact, 404 (.html)"]
        css["style.css: layout, pixel style, light and dark themes as CSS variables"]
        font["Press Start 2P font (OFL): headings, logo, buttons"]
        i18n["i18n.js: picks the language, fills data-i18n texts, sets html lang, title, meta"]
        tr["translations.js: kk, ru, en texts in one object"]
        theme["theme.js: light or dark, system default"]
        menu["menu.js: burger menu below 768 px"]
        fish["fishing.js: canvas animation and fact cards"]
        cjs["contact.js: form checks, sends with fetch"]
        ls[("localStorage: lang, theme")]
    end
    subgraph Host["InfinityFree: Apache + PHP, HTTPS"]
        ht[".htaccess: redirect to HTTPS, 404 page"]
        php["contact.php: server checks, honeypot, escaping"]
        data[("data/messages.jsonl, closed by data/.htaccess")]
    end
    pages --> css
    css --> font
    pages --> i18n
    i18n --> tr
    i18n --> ls
    pages --> theme
    theme --> ls
    pages --> menu
    pages --> fish
    fish --> tr
    pages --> cjs
    cjs --> tr
    cjs --> php
    php --> data
    ht --> pages
```
