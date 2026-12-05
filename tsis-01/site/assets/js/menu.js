/*
 * menu.js: the burger menu below 768 px (NFR-01, AC-03).
 * The button toggles aria-expanded and the "is-open" class of the menu it controls.
 * The menu closes on Esc (focus goes back to the button), on a link click, on a click outside
 * and when the window grows to the desktop layout. Without JavaScript the menu is always shown.
 */
(function () {
  'use strict';

  var button = document.querySelector('[data-menu-toggle]');
  var menu = button ? document.getElementById(button.getAttribute('aria-controls')) : null;
  if (!button || !menu) {
    return;
  }
  var desktop = window.matchMedia('(min-width: 48em)');

  function isOpen() {
    return button.getAttribute('aria-expanded') === 'true';
  }

  function setOpen(open) {
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.classList.toggle('is-open', open);
  }

  button.addEventListener('click', function () {
    setOpen(!isOpen());
  });

  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if ((event.key === 'Escape' || event.key === 'Esc') && isOpen()) {
      setOpen(false);
      button.focus();
    }
  });

  document.addEventListener('click', function (event) {
    if (isOpen() && !menu.contains(event.target) && !button.contains(event.target)) {
      setOpen(false);
    }
  });

  function onBreakpoint() {
    if (desktop.matches) {
      setOpen(false);
    }
  }
  if (desktop.addEventListener) {
    desktop.addEventListener('change', onBreakpoint);
  } else if (desktop.addListener) {
    desktop.addListener(onBreakpoint);
  }
})();
