# TSIS #01 — AI Evidence

At least **six** meaningful exchanges, together covering **planning, implementation, testing,
debugging, refactoring and review**. For each: the exact prompt and the **complete** response, pasted
unedited (a very long response may be cut only where you write `[... N lines of code omitted: the
file site/… as committed in <hash>]`), and your own evaluation.

Copy the block below for every further exchange: `## Exchange 7`, `## Exchange 8`, …

---

## Exchange 1

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | planning |
| Tool and model | Claude Code (desktop app), claude-opus-5-5 |
| Date | 2026-12-04 |
| Context given (files, requirements, constraints) | `tsis-01/README.md` (the whole brief: boundaries, tasks, grading), my earlier answers in the same chat (name, study, interests, olympiads, projects, plans, contacts, no photo, pixel style with animations, light and dark themes, a fishing-rod animation idea), the InfinityFree subdomain, the defence date |

### Prompt

```text
1.учился в шымкенте в школе finbridge international school 
2.тогда не нужно, можно фотки моих работ если это нужно.
3.да проект командный.
4.ок делай.
5.ладно.
6.хорошо
7.ок
8.7 декабря
[5 screenshots of my Blender scenes attached]
```

### Response

```text
Записал: защита **7 декабря**. Значит, всё должно быть запушено **до воскресенья 6 декабря, 23:59**, а после защиты пушить уже нельзя. У нас ~2 дня, это реально, если не тянуть.

**Важно про 3D-работы.** На скриншотах промышленный объект: водоочистка, павильоны, оборудование, в названиях есть «P01 / REVEAL». Похоже на работу для компании или заказчика. Если это **коммерческий проект**, показывать его без разрешения нельзя: могут быть авторские права компании или конфиденциальность объекта. Если это **твой учебный или личный проект**, то можно.

Ниже черновик требований. Проверь: что убрать, добавить или изменить. Решения должны быть твоими, поэтому можешь спокойно вычёркивать и переписывать.

---

### Основа (baseline)
- **Кто заходит:** рекрутеры (стажировки Java), преподаватели и одногруппники KBTU.
- **Зачем:** быстро понять, кто ты, посмотреть проекты и навыки, связаться с тобой.
- **Что делаем:** 4 страницы, 3 языка, светлая и тёмная тема, пиксельный стиль, анимация с удочкой, форма обратной связи.
- **Ограничения:** только бесплатно (InfinityFree: статика + PHP), срок до 6 декабря, никаких личных данных.
- **Риски:** пиксельный шрифт может не поддерживать казахские буквы; ошибки в переводе; копирование стиля Minecraft; спам через форму; нехватка времени.
- **Не делаем:** логин, блог, твоё фото, сайт Caspian Global.

### Что сайт умеет (FR)
| ID | Требование |
|---|---|
| FR-01 | 4 страницы: Главная, Обо мне, Проекты, Контакты; меню на каждой |
| FR-02 | Переключатель kk/ru/en на каждой странице. После переключения остаёшься на той же странице, выбор запоминается |
| FR-03 | Переключатель светлой/тёмной темы. Запоминается, по умолчанию берётся тема системы |
| FR-04 | Главная: имя, «студент 2 курса ИС в KBTU», цель стать Java-разработчиком |
| FR-05 | Кнопка «Забросить удочку»: анимация, из воды вытаскивается карточка с фактом обо мне или с работой |
| FR-06 | Обо мне: KBTU (ИС, 2 курс), Finbridge International School (Шымкент), интересы (программирование, сайты, 3D-анимации с ИИ, спорт), участие в школьных олимпиадах по математике и программированию, планы |
| FR-07 | Проекты: Gym Booking System (командный проект, ссылки на GitHub и демо) и учебное портфолио (репозиторий se-practice) |
| FR-08 | Контакты: ссылки на LinkedIn и GitHub; форма (имя, email, сообщение) с проверкой полей и ошибками на 3 языках; сообщение сохраняется на сервере |
| FR-09 | Заявление о приватности на 3 языках |
| FR-10 | Страница 404 на 3 языках со ссылкой на главную |

### Качество (NFR, все 7 обязательных)
| ID | Качество | Требование |
|---|---|---|
| NFR-01 | Адаптивность | Нет горизонтальной прокрутки от 320 до 1920 px, на телефоне меню-бургер |
| NFR-02 | Удобство | Любой раздел открывается максимум за 2 клика, язык и тема меняются за 1 клик |
| NFR-03 | Доступность | Lighthouse Accessibility ≥ 90; `alt` у всех картинок; всё работает с клавиатуры; анимации выключаются при «уменьшить движение» в системе |
| NFR-04 | Приватность | Нет студенческого ID, телефона, адреса, оценок, документов |
| NFR-05 | Безопасность | Только HTTPS; проверка формы на сервере, экранирование ввода, защита от спама; файл с сообщениями закрыт от доступа извне; никаких паролей в репозитории |
| NFR-06 | Производительность | Lighthouse Performance ≥ 85 на телефоне, страница весит < 1 МБ, картинки сжаты |
| NFR-07 | Поддерживаемость | Тексты всех языков в одном файле переводов, без копий страниц; HTML без ошибок в W3C; есть README и AGENTS.md |

### User stories (критерии в формате «дано / когда / тогда»)
| ID | История | Критерий приёмки |
|---|---|---|
| US-01 | Как рекрутер, хочу сразу на главной понять, кто Али и чего он хочет | Дано: открыта главная. Когда: смотрю первый экран. Тогда: видны имя, учёба и цель «Java-разработчик» |
| US-02 | Как казахоязычный посетитель, хочу читать сайт на казахском | Дано: открыты «Проекты» на русском. Когда: нажимаю «KK». Тогда: та же страница на казахском, `lang="kk"`, буквы ә ғ қ ң ө ұ ү һ і отображаются |
| US-03 | Как посетитель с телефона, хочу удобно читать сайт | Дано: экран 375 px. Когда: открываю любую страницу и меню. Тогда: нет горизонтальной прокрутки, бургер открывает меню |
| US-04 | Как рекрутер, хочу видеть проекты со ссылками | Дано: страница «Проекты». Когда: нажимаю GitHub или демо. Тогда: открывается рабочая ссылка в новой вкладке |
| US-05 | Как посетитель, хочу написать Али через форму | Дано: форма с пустым email. Когда: нажимаю «Отправить». Тогда: ошибка на текущем языке, сообщение не отправлено; с правильными данными появляется «Спасибо» |
| US-06 | Как посетитель, хочу тёмную тему | Дано: светлая тема. Когда: переключаю и перехожу на другую страницу. Тогда: тема остаётся тёмной |
| US-07 | Как любопытный посетитель, хочу поиграть с удочкой | Дано: главная. Когда: нажимаю «Забросить удочку». Тогда: проигрывается анимация и появляется карточка с фактом; при «уменьшить движение» карточка показывается сразу |

### Бэклог
- **Итерация 1 (CP3):** страницы, меню, переводы, адаптивность, тема (FR-01…04, FR-06, FR-07).
- **Итерация 2 (CP4):** удочка, форма на PHP, 404, приватность, исправления доступности и скорости (FR-05, FR-08…10).

### Что публикуем, а что нет
- **Публикуем:** имя Ali Akhmetov; KBTU, ИС, 2 курс; Finbridge International School, Шымкент; участие в олимпиадах; ссылки на GitHub и LinkedIn.
- **Не публикуем:**
  - студенческий ID, телефон, адрес, оценки;
  - твоё фото;
  - личную почту (на сайте только форма);
  - сертификаты олимпиад файлами;
  - имена участников команды Gym Booking;
  - сайт Caspian Global (принадлежит компании).

---

Ответь двумя пунктами:
1. **Требования:** «ок» или твои правки, можно своими словами.
2. **3D-работы:** это твой личный или учебный проект (показываем) или для компании (не показываем)?
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
I checked the draft against my own answers and against the README. The facts about me were all
correct: the assistant wrote "participated" in the olympiads and did not invent places or awards. It
asked about my 3D scenes instead of publishing them. They were made for a company, so I decided not to
show them; that became an `omitted` row in §3.2 and an exclusion in §2.1. Everything else I accepted
as it was ("а так все ок"). I am keeping two points in mind for later. NFR-03 and NFR-06 use Lighthouse
scores, which I can only measure once the site exists (CP4). The pixel-font risk has to be checked on
the real Kazakh letters at CP2. The requirements were translated into English for §2 and §3 without
changing their meaning.

---

## Exchange 2

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | |
| Tool and model | |
| Date | |
| Context given (files, requirements, constraints) | |

### Prompt

```text
(paste here)
```

### Response

```text
(paste here)
```

### My evaluation

<!-- Write below this line -->

---

## Exchange 3

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | |
| Tool and model | |
| Date | |
| Context given (files, requirements, constraints) | |

### Prompt

```text
(paste here)
```

### Response

```text
(paste here)
```

### My evaluation

<!-- Write below this line -->

---

## Exchange 4

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | |
| Tool and model | |
| Date | |
| Context given (files, requirements, constraints) | |

### Prompt

```text
(paste here)
```

### Response

```text
(paste here)
```

### My evaluation

<!-- Write below this line -->

---

## Exchange 5

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | |
| Tool and model | |
| Date | |
| Context given (files, requirements, constraints) | |

### Prompt

```text
(paste here)
```

### Response

```text
(paste here)
```

### My evaluation

<!-- Write below this line -->

---

## Exchange 6

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | |
| Tool and model | |
| Date | |
| Context given (files, requirements, constraints) | |

### Prompt

```text
(paste here)
```

### Response

```text
(paste here)
```

### My evaluation

<!-- Write below this line -->
