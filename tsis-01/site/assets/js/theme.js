/*
 * theme.js: light / dark theme (FR-03, AC-06), the motion key and the view-transition hooks.
 * Loaded in <head> WITHOUT defer, right after the stylesheets, so everything below is in place before
 * the first paint (no flash).
 *
 * Theme: the saved choice in localStorage ("theme"), else the system setting (prefers-color-scheme),
 * followed live while nothing is saved. Every change fires "theme:change" on document with
 * detail { theme, user }; user is true only for a click on the theme button. That click also adds
 * html.is-theming for 450 ms (it only drives the theme-icon drop in style.css). The theme, the
 * button's aria-label and its title change synchronously inside the click handler (AC-06).
 *
 * Motion key: localStorage "motion" is 'paused' or absent. html.motion-paused is set before the first
 * paint; a click on [data-motion-toggle] flips it, updates aria-pressed, stores the choice and fires
 * "motion:change" with detail { paused }. Paused stops every ambient animation: style.css gates them
 * with html:not(.motion-paused), and scene.js and fishing.js draw one still frame.
 *
 * View transitions between pages (style.css opts in, only when motion is allowed): "pagereveal"
 * skips the incoming transition while paused (or under reduced motion, as a safety net); otherwise it
 * adds html.is-vt (never removed; it turns off the first-load entrances) and keeps the transition in
 * window.Theme.viewTransition, so scene.js can wait for it. "pageswap" skips the outgoing transition
 * in the same cases. A transition the browser aborts on its own is kept out of the console
 * ("unhandledrejection" below). The theme switch itself never uses a view transition.
 *
 * Also adds the "js" class to <html>, so CSS can hide controls that need JavaScript.
 * Public: window.Theme = { current(), motionPaused(), viewTransition } (a ViewTransition or null).
 */
(function () {
  'use strict';

  var THEME_KEY = 'theme';
  var MOTION_KEY = 'motion';
  var THEMING_MS = 450;
  var root = document.documentElement;
  var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var themingTimer = 0;
  var api = { current: current, motionPaused: motionPaused, viewTransition: null };

  root.classList.add('js');
  window.Theme = api;

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null; // storage blocked: nothing is remembered
    }
  }

  // value null removes the key, so localStorage only ever holds lang, theme and motion.
  function write(key, value) {
    try {
      if (value === null) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, value);
      }
    } catch (err) {
      /* storage blocked: the choice simply is not remembered */
    }
  }

  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail: detail }));
  }

  function each(selector, fn) {
    var list = document.querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) {
      fn(list[i]);
    }
  }

  /* ---------- Theme ---------- */

  function savedTheme() {
    var value = read(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  }

  function systemTheme() {
    return systemDark && systemDark.matches ? 'dark' : 'light';
  }

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  // The button names the theme it switches TO, in the current language.
  function label() {
    var key = current() === 'dark' ? 'theme.toLight' : 'theme.toDark';
    var fallback = current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    return (window.I18N && window.I18N.t(key)) || fallback;
  }

  function updateThemeButtons() {
    var text = label();
    each('[data-theme-toggle]', function (button) {
      button.setAttribute('aria-label', text);
      button.setAttribute('title', text);
    });
  }

  // user is true only for the toggle click: the valley and the pond then play the sunset or sunrise.
  // Every other change (first load, system change, back/forward restore) jumps to the final palette.
  function apply(theme, user) {
    root.setAttribute('data-theme', theme);
    updateThemeButtons();
    emit('theme:change', { theme: theme, user: !!user });
  }

  function toggleTheme() {
    var next = current() === 'dark' ? 'light' : 'dark';
    write(THEME_KEY, next);
    apply(next, true);
    root.classList.add('is-theming');
    clearTimeout(themingTimer); // a quick second click restarts the 450 ms
    themingTimer = setTimeout(function () {
      root.classList.remove('is-theming');
    }, THEMING_MS);
  }

  /* ---------- Motion key ---------- */

  function motionPaused() {
    return root.classList.contains('motion-paused');
  }

  function updateMotionButtons() {
    var pressed = motionPaused() ? 'true' : 'false';
    each('[data-motion-toggle]', function (button) {
      button.setAttribute('aria-pressed', pressed);
    });
  }

  function setMotion(paused, store) {
    root.classList.toggle('motion-paused', paused);
    updateMotionButtons();
    if (store) {
      write(MOTION_KEY, paused ? 'paused' : null);
    }
    emit('motion:change', { paused: paused });
  }

  /* ---------- Start: before the first paint ---------- */

  if (read(MOTION_KEY) === 'paused') {
    root.classList.add('motion-paused');
  }
  apply(savedTheme() || systemTheme(), false);

  // Follow the system while the visitor has not chosen a theme.
  if (systemDark) {
    var onSystemChange = function () {
      if (!savedTheme()) {
        apply(systemTheme(), false);
      }
    };
    if (systemDark.addEventListener) {
      systemDark.addEventListener('change', onSystemChange);
    } else if (systemDark.addListener) {
      systemDark.addListener(onSystemChange);
    }
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }
    if (target.closest('[data-theme-toggle]')) {
      toggleTheme();
    } else if (target.closest('[data-motion-toggle]')) {
      setMotion(!motionPaused(), true);
    }
  });

  /* ---------- View transitions (registered here so they exist before the first render) ---------- */

  // A skipped transition rejects its "ready" promise with an AbortError by design (skipped here while
  // paused, or cut short by the browser). Keep that one out of the console; any other error still shows.
  function quietSkip(transition) {
    if (transition.ready && transition.ready.catch) {
      transition.ready.catch(function (err) {
        if (!err || err.name !== 'AbortError') {
          throw err;
        }
      });
    }
  }

  // style.css opts in only when motion is allowed; reduced motion is checked here too, as a safety net.
  function transitionsOff() {
    return motionPaused() || !!(reduce && reduce.matches);
  }

  // The browser can also abort a page transition before "pagereveal" runs (for example when the tab
  // is hidden during the switch). Its rejected promise then has no handler here, so keep that one
  // error out of the console too; the page itself simply shows without the transition.
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    if (reason && (reason.name === 'InvalidStateError' || reason.name === 'AbortError') &&
        /transition/i.test(reason.message || '')) {
      event.preventDefault();
    }
  });

  window.addEventListener('pagereveal', function (event) {
    var transition = event.viewTransition || null;
    if (transition) {
      quietSkip(transition);
      if (transitionsOff()) {
        transition.skipTransition();
        transition = null;
      } else {
        root.classList.add('is-vt');
      }
    }
    api.viewTransition = transition;
  });

  window.addEventListener('pageswap', function (event) {
    if (event.viewTransition && transitionsOff()) {
      quietSkip(event.viewTransition);
      event.viewTransition.skipTransition();
    }
  });

  // Back / forward cache: the visitor may have changed the theme or the motion key on another page
  // meanwhile. Catch up with the saved choices (no time-lapse, nothing written).
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) {
      return;
    }
    var theme = savedTheme() || systemTheme();
    if (theme !== current()) {
      apply(theme, false);
    }
    var paused = read(MOTION_KEY) === 'paused';
    if (paused !== motionPaused()) {
      setMotion(paused, false);
    }
  });

  // Labels follow the language: i18n.js fires "i18n:change" after every render.
  document.addEventListener('i18n:change', updateThemeButtons);
  document.addEventListener('DOMContentLoaded', function () {
    updateThemeButtons();
    updateMotionButtons();
  });
})();
