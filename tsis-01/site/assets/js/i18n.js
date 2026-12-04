/*
 * i18n.js: language switching on the same page (FR-02, AC-02, NFR-07).
 * Language order: ?lang= in the URL, then localStorage ("lang"), then the browser language
 * (kk or ru), then English. Fills every [data-i18n] element and [data-i18n-attr] attribute from
 * window.TRANSLATIONS, sets <html lang>, the title and the meta description, marks the active
 * KK / RU / EN button with aria-pressed and adds ?lang=xx to every internal link.
 * The KK / RU / EN buttons re-render the page in place; the URL is updated without a reload.
 */
(function () {
  'use strict';

  var SUPPORTED = ['kk', 'ru', 'en'];
  var FALLBACK = 'en';
  var STORAGE_KEY = 'lang';
  var dict = window.TRANSLATIONS || {};
  var current = FALLBACK;

  function isSupported(code) {
    return SUPPORTED.indexOf(code) !== -1;
  }

  function readSaved() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return isSupported(value) ? value : null;
    } catch (err) {
      return null;
    }
  }

  function save(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
      /* storage blocked: the choice simply is not remembered */
    }
  }

  function fromUrl() {
    var value = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
    return isSupported(value) ? value : null;
  }

  function fromBrowser() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split('-')[0];
      if (isSupported(code)) {
        return code;
      }
    }
    return null;
  }

  // The text for a key in the current language, falling back to English; null if unknown.
  function t(key, lang) {
    var table = dict[lang || current] || {};
    if (Object.prototype.hasOwnProperty.call(table, key)) {
      return table[key];
    }
    var en = dict[FALLBACK] || {};
    return Object.prototype.hasOwnProperty.call(en, key) ? en[key] : null;
  }

  function each(selector, fn) {
    var list = document.querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) {
      fn(list[i]);
    }
  }

  // Internal link = a relative or root-relative URL (not http:, mailto:, #anchor, //host).
  function isInternal(href) {
    return !!href && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href);
  }

  function withLang(href, lang) {
    var hash = '';
    var query = '';
    var cut = href.indexOf('#');
    if (cut !== -1) {
      hash = href.slice(cut);
      href = href.slice(0, cut);
    }
    cut = href.indexOf('?');
    if (cut !== -1) {
      query = href.slice(cut + 1);
      href = href.slice(0, cut);
    }
    var params = query.split('&').filter(function (part) {
      return part && part.indexOf('lang=') !== 0;
    });
    params.push('lang=' + lang);
    return href + '?' + params.join('&') + hash;
  }

  function localizeLinks() {
    each('a[href]', function (link) {
      var base = link.getAttribute('data-href');
      if (base === null) {
        base = link.getAttribute('href');
        if (!isInternal(base)) {
          return;
        }
        link.setAttribute('data-href', base);
      }
      link.setAttribute('href', withLang(base, current));
    });
  }

  function render() {
    document.documentElement.setAttribute('lang', current);

    each('[data-i18n]', function (el) {
      var value = t(el.getAttribute('data-i18n'));
      if (typeof value === 'string') {
        el.textContent = value;
      }
    });

    // data-i18n-attr="attribute:key; attribute2:key2"
    each('[data-i18n-attr]', function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var cut = pair.indexOf(':');
        if (cut < 1) {
          return;
        }
        var value = t(pair.slice(cut + 1).trim());
        if (typeof value === 'string') {
          el.setAttribute(pair.slice(0, cut).trim(), value);
        }
      });
    });

    var page = document.body.getAttribute('data-page');
    if (page) {
      var title = t(page + '.metaTitle');
      var description = t(page + '.metaDescription');
      var meta = document.querySelector('meta[name="description"]');
      if (title) {
        document.title = title;
      }
      if (description && meta) {
        meta.setAttribute('content', description);
      }
    }

    each('[data-lang]', function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-lang') === current ? 'true' : 'false');
    });

    // Hidden form fields that tell the server the visitor's language.
    each('input[type="hidden"][name="lang"]', function (input) {
      input.value = current;
    });

    localizeLinks();
    document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: current } }));
  }

  function updateUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      params.set('lang', current);
      window.history.replaceState(window.history.state, '',
        window.location.pathname + '?' + params.toString() + window.location.hash);
    } catch (err) {
      /* some browsers block replaceState on file:// pages; the page still switches */
    }
  }

  function setLanguage(lang) {
    if (!isSupported(lang)) {
      return;
    }
    current = lang;
    save(lang);
    updateUrl();
    render();
  }

  var urlLang = fromUrl();
  current = urlLang || readSaved() || fromBrowser() || FALLBACK;
  if (urlLang) {
    save(urlLang);
  }
  render();

  document.addEventListener('click', function (event) {
    var button = event.target.closest ? event.target.closest('button[data-lang]') : null;
    if (button) {
      setLanguage(button.getAttribute('data-lang'));
    }
  });

  window.I18N = {
    t: t,
    lang: function () {
      return current;
    },
    set: setLanguage,
    supported: SUPPORTED.slice()
  };
})();
