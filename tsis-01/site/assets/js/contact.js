/*
 * contact.js: checks the contact form and sends it with fetch (FR-08, AC-05, NFR-05).
 * Rules (the same as in contact.php): name 2-80 characters, e-mail valid and at most 120,
 * message 10-2000 characters; all trimmed. Errors appear under each field in the current
 * language (aria-invalid, aria-describedby) and focus moves to the first invalid field.
 * Without JavaScript the browser's own checks apply and contact.php redirects back.
 * After a successful send it fires "scene:boat" on document (scene.js sails a paper boat).
 */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form || !window.fetch || !window.FormData) {
    return; // the plain HTML form still works
  }

  var RULES = {
    name: { min: 2, max: 80 },
    email: { max: 120 },
    message: { min: 10, max: 2000 }
  };
  var EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
  var fields = ['name', 'email', 'message'].map(function (name) {
    return form.elements.namedItem(name);
  });
  var submit = form.querySelector('[type="submit"]');
  var submitLabel = submit.querySelector('[data-i18n]');
  var status = document.getElementById('form-status');
  var statusKey = null;
  var statusType = null;
  var sending = false;
  var tried = false;

  form.noValidate = true; // our messages replace the browser's untranslated ones

  function t(key) {
    return (window.I18N && window.I18N.t(key)) || key;
  }

  // Characters, not UTF-16 units, so the count matches mb_strlen() in PHP.
  function length(value) {
    return Array.from(value).length;
  }

  function check(field) {
    var value = field.value.trim();
    var rule = RULES[field.name];
    var n = length(value);
    if (!value) {
      return 'required';
    }
    if (field.name === 'email') {
      if (n > rule.max) {
        return 'length';
      }
      return EMAIL.test(value) ? null : 'invalid';
    }
    return n < rule.min || n > rule.max ? 'length' : null;
  }

  function errorText(field, code) {
    var key = 'form.err.' + field.name + '.' + code;
    var text = window.I18N ? window.I18N.t(key) : null;
    return text || t('form.err.generic');
  }

  function showError(field, code) {
    var box = document.getElementById(field.id + '-error');
    if (code) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('data-error', code);
      box.textContent = errorText(field, code);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('data-error');
      box.textContent = '';
    }
  }

  function setStatus(key, type) {
    statusKey = key;
    statusType = type;
    status.className = 'form-status' + (type ? ' form-status--' + type : '');
    status.textContent = key ? t(key) : '';
  }

  function setSending(on) {
    sending = on;
    submit.disabled = on;
    form.setAttribute('aria-busy', on ? 'true' : 'false');
    submitLabel.setAttribute('data-i18n', on ? 'form.sending' : 'form.send');
    submitLabel.textContent = t(on ? 'form.sending' : 'form.send');
  }

  function validateAll() {
    var first = null;
    fields.forEach(function (field) {
      var code = check(field);
      showError(field, code);
      if (code && !first) {
        first = field;
      }
    });
    return first;
  }

  // After the first attempt, errors update while the visitor types.
  fields.forEach(function (field) {
    field.addEventListener('input', function () {
      if (tried) {
        showError(field, check(field));
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) {
      return;
    }
    tried = true;
    setStatus(null, null);
    var invalid = validateAll();
    if (invalid) {
      invalid.focus();
      return;
    }

    var hadFocus = document.activeElement === submit;
    setSending(true);
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch' },
      credentials: 'same-origin'
    }).then(function (response) {
      return response.json().catch(function () {
        return null;
      }).then(function (data) {
        return { status: response.status, ok: response.ok, data: data };
      });
    }).then(function (result) {
      var data = result.data;
      if (result.ok && data && data.ok === true) {
        form.reset();
        fields.forEach(function (field) {
          showError(field, null);
        });
        tried = false;
        setStatus('form.success', 'ok');
        document.dispatchEvent(new CustomEvent('scene:boat'));
        return;
      }
      if (result.status === 400 && data && data.errors) {
        var first = null;
        fields.forEach(function (field) {
          var code = data.errors[field.name];
          showError(field, code || null);
          if (code && !first) {
            first = field;
          }
        });
        if (first) {
          first.focus();
          return;
        }
      }
      setStatus('form.errorServer', 'error');
    }).catch(function () {
      setStatus('form.errorNetwork', 'error');
    }).then(function () {
      setSending(false);
      if (hadFocus && (document.activeElement === document.body || document.activeElement === null)) {
        submit.focus();
      }
    });
  });

  // Re-translate visible errors and the status when the language changes.
  document.addEventListener('i18n:change', function () {
    fields.forEach(function (field) {
      var code = field.getAttribute('data-error');
      if (code) {
        showError(field, code);
      }
    });
    if (statusKey) {
      setStatus(statusKey, statusType);
    }
  });
})();
