# Behaviour: sequence diagrams

Editable Mermaid source (GitHub renders it). Two flows: switching the language on the same page
(FR-02, US-02, AC-02) and sending the contact form (FR-08, US-05, AC-05, NFR-05).

## 1. Switching the language on the same page

```mermaid
sequenceDiagram
    actor V as Visitor
    participant B as Browser - projects.html
    participant I as i18n.js
    participant T as translations.js
    participant S as localStorage
    V->>B: opens /projects.html?lang=ru
    B->>I: DOMContentLoaded
    I->>I: pick the language: ?lang, then localStorage, then browser language, then en
    I->>T: texts for ru
    T-->>I: navigation, page texts, title, meta description
    I->>B: fill every data-i18n element, set html lang=ru, title and meta description
    I->>B: add ?lang=ru to every internal link
    I->>S: save lang = ru
    V->>B: presses KK in the header
    B->>I: setLanguage kk
    I->>B: replace the URL with /projects.html?lang=kk, no reload, same page
    I->>T: texts for kk
    T-->>I: Kazakh texts
    I->>B: re-render texts, html lang=kk, links keep ?lang=kk
    I->>S: save lang = kk
    B-->>V: the same Projects page in Kazakh
```

## 2. Sending the contact form

```mermaid
sequenceDiagram
    actor V as Visitor
    participant F as contact.html and contact.js
    participant P as contact.php on InfinityFree
    participant D as data/messages.jsonl
    V->>F: fills name, e-mail and message, presses Send
    F->>F: check the fields in the browser
    alt a field is empty or the e-mail is invalid
        F-->>V: error under the field, in the current language, nothing sent
    else all fields valid
        F->>P: POST over HTTPS: name, email, message, lang, hidden honeypot field
        P->>P: check again on the server: required, lengths, e-mail format, honeypot empty
        alt invalid or a bot filled the honeypot
            P-->>F: 400 with error codes
            F-->>V: the translated error messages
        else valid
            P->>D: append one JSON line with the escaped message and the time
            P-->>F: 200 ok
            F-->>V: Thank you message in the current language
        end
    end
    Note over P,D: data/ is closed by .htaccess, so the messages cannot be opened from the web
```
