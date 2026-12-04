/*
 * theme.js: light / dark theme (FR-03, AC-06).
 * Loaded in <head> WITHOUT defer, so the theme is set before the first paint (no flash).
 * Order: the saved choice in localStorage ("theme"), else the system setting (prefers-color-scheme).
 * Also adds the "js" class to <html>, so CSS can hide controls that need JavaScript.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'theme';
  var root = document.documentElement;
  var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  root.classList.add('js');

  function readSaved() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (err) {
      return null;
    }
  }

  function save(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      /* storage blocked: the choice simply is not remembered */
    }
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

  function updateButtons() {
    var text = label();
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-label', text);
      buttons[i].setAttribute('title', text);
    }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    updateButtons();
    document.dispatchEvent(new CustomEvent('theme:change', { detail: { theme: theme } }));
  }

  apply(readSaved() || systemTheme());

  // Follow the system while the visitor has not chosen a theme.
  if (systemDark) {
    var onSystemChange = function () {
      if (!readSaved()) {
        apply(systemTheme());
      }
    };
    if (systemDark.addEventListener) {
      systemDark.addEventListener('change', onSystemChange);
    } else if (systemDark.addListener) {
      systemDark.addListener(onSystemChange);
    }
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest ? event.target.closest('[data-theme-toggle]') : null;
    if (!button) {
      return;
    }
    var next = current() === 'dark' ? 'light' : 'dark';
    save(next);
    apply(next);
  });

  // Labels follow the language: i18n.js fires "i18n:change" after every render.
  document.addEventListener('i18n:change', updateButtons);
  document.addEventListener('DOMContentLoaded', updateButtons);

  window.Theme = { current: current };
})();
