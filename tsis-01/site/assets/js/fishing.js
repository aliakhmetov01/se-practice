/*
 * fishing.js: the "Cast the rod" pixel pond on the Home page (FR-05, AC-07).
 * The scene is drawn on a 160 x 100 "pixel" grid and scaled by a whole number, so it stays sharp
 * (CSS adds image-rendering: pixelated). Pressing the button plays a ~2.8 s cast: the line flies
 * into the water, the bobber dips, the line is pulled up with a card, and then the HTML fact card
 * shows the next fact (real text, translated, announced through the visually hidden live region).
 * With prefers-reduced-motion: reduce there is no animation: the card appears at once.
 * The canvas redraws on resize and on theme change; it never draws text.
 */
(function () {
  'use strict';

  var canvas = document.getElementById('pond-canvas');
  var button = document.getElementById('cast-btn');
  var card = document.getElementById('fact-card');
  var cardText = document.getElementById('fact-text');
  var cardCount = document.getElementById('fact-count');
  var status = document.getElementById('fish-status');
  if (!canvas || !canvas.getContext || !button || !card || !cardText || !cardCount || !status) {
    return;
  }

  var ctx = canvas.getContext('2d');
  var W = 160;
  var H = 100;
  var WATER_Y = 62;
  var TIP = { x: 74, y: 14 };
  var HANG = { x: 74, y: 32 };
  var TARGET = { x: 118, y: WATER_Y + 1 };
  var PULLED = { x: 98, y: 28 };
  var CAST_END = 700;
  var SPLASH_END = 1050;
  var WAIT_END = 1600;
  var BITE_END = 2000;
  var PULL_END = 2700;
  var TOTAL = 2850;

  var PALETTES = {
    light: {
      sky: ['#7fcdf5', '#9ad8f7', '#b8e5fa'], sun: '#ffd24d', sunEdge: '#f2a93b',
      cloud: '#ffffff', cloudShade: '#d6ecfb', hill: '#7cc576', hillTop: '#99d68f',
      water: ['#3d8fd1', '#2f78bd', '#24619d'], wave: '#c9ecff',
      grass: '#3fa34d', grassTop: '#6cc46a', dirt: '#8a5a2b', dirtDark: '#6b4420',
      rod: '#6b3f1d', rodLight: '#b9773c', reel: '#4a5568', line: '#14213d', post: '#6b4420',
      bobberTop: '#e53935', bobberBottom: '#ffffff', reed: '#2e7d32', reedTop: '#7a4a22',
      paper: '#fffaf0', ink: '#14213d', splash: '#e8f6ff'
    },
    dark: {
      sky: ['#050c22', '#0a1638', '#10204a'], moon: '#ffe08a', star: '#fff6d5', starDim: '#8db1f2',
      hill: '#13305a', hillTop: '#1c4275',
      water: ['#12346b', '#0e2a58', '#0a2047'], wave: '#5b86cf', glow: '#ffe08a',
      grass: '#1f6a43', grassTop: '#2f8a58', dirt: '#3b2a1f', dirtDark: '#2a1d15',
      rod: '#d9a066', rodLight: '#f0c48f', reel: '#a0aec0', line: '#dfe8ff', post: '#a0703f',
      bobberTop: '#ff5a52', bobberBottom: '#f1f5ff', reed: '#2f8a58', reedTop: '#c08a5a',
      paper: '#fffaf0', ink: '#14213d', splash: '#9fc4ff'
    }
  };

  // Fixed "random" positions, so every redraw looks the same.
  function seeded(seed) {
    return function () {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
  }
  var random = seeded(7);
  var STARS = [];
  while (STARS.length < 28) {
    var sx = Math.floor(random() * W);
    var sy = Math.floor(random() * 46) + 2;
    if (Math.abs(sx - 132) > 11 || sy > 26) {
      STARS.push({ x: sx, y: sy, big: random() < 0.25 });
    }
  }
  var DIRT = [];
  for (var d = 0; d < 40; d++) {
    DIRT.push({ x: Math.floor(random() * 44), y: 54 + Math.floor(random() * 46) });
  }
  var WAVES = [[52, 66, 5], [70, 71, 4], [96, 67, 6], [124, 75, 5], [60, 81, 6], [104, 85, 4],
    [138, 90, 5], [82, 95, 6], [142, 68, 3], [30, 88, 4]];

  var facts = (function () {
    var en = (window.TRANSLATIONS && window.TRANSLATIONS.en) || {};
    return Object.keys(en).filter(function (key) {
      return /^fish\.fact\d+$/.test(key);
    }).sort(function (a, b) {
      return parseInt(a.slice(9), 10) - parseInt(b.slice(9), 10);
    });
  })();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var scale = 0;
  var factIndex = -1;
  var running = false;
  var shownT = null; // the frame on screen when nothing moves: null = idle

  function t(key) {
    return window.I18N ? window.I18N.t(key) : null;
  }

  function palette() {
    return PALETTES[document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'];
  }

  // ---------------------------------------------------------------- drawing helpers

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function line(x0, y0, x1, y1, color) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0);
    var dy = -Math.abs(y1 - y0);
    var sx = x0 < x1 ? 1 : -1;
    var sy = y0 < y1 ? 1 : -1;
    var err = dx + dy;
    ctx.fillStyle = color;
    for (var guard = 0; guard < 400; guard++) {
      ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) {
        break;
      }
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  // A fishing line that sags between two points (quadratic curve made of pixel segments).
  function curve(x0, y0, x1, y1, sag, color) {
    var cx = (x0 + x1) / 2;
    var cy = Math.max(y0, y1) + sag;
    var px = x0;
    var py = y0;
    for (var i = 1; i <= 20; i++) {
      var u = i / 20;
      var x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
      var y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      line(px, py, x, y, color);
      px = x;
      py = y;
    }
  }

  function disc(cx, cy, r, color) {
    for (var y = -r; y <= r; y++) {
      var half = Math.floor(Math.sqrt(r * r - y * y) + 0.3);
      rect(cx - half, cy + y, half * 2 + 1, 1, color);
    }
  }

  function ring(cx, cy, r, color) {
    if (r < 1) {
      return;
    }
    ctx.fillStyle = color;
    for (var i = 0; i < 32; i++) {
      var a = (i / 32) * Math.PI * 2;
      ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r / 3), 1, 1);
    }
  }

  function skyAt(p, y) {
    return y < 20 ? p.sky[0] : y < 40 ? p.sky[1] : p.sky[2];
  }

  // ---------------------------------------------------------------- the scene

  function drawSky(p, dark) {
    rect(0, 0, W, 20, p.sky[0]);
    rect(0, 20, W, 20, p.sky[1]);
    rect(0, 40, W, WATER_Y - 40, p.sky[2]);
    if (dark) {
      STARS.forEach(function (s) {
        rect(s.x, s.y, 1, 1, p.star);
        if (s.big) {
          rect(s.x - 1, s.y, 1, 1, p.starDim);
          rect(s.x + 1, s.y, 1, 1, p.starDim);
          rect(s.x, s.y - 1, 1, 1, p.starDim);
          rect(s.x, s.y + 1, 1, 1, p.starDim);
        }
      });
      disc(132, 14, 7, p.moon);
      // carve the crescent with the sky colour of each row
      for (var y = -6; y <= 6; y++) {
        var half = Math.floor(Math.sqrt(36 - y * y) + 0.3);
        rect(136 - half, 11 + y, half * 2 + 1, 1, skyAt(p, 11 + y));
      }
    } else {
      disc(132, 14, 7, p.sunEdge);
      disc(132, 14, 6, p.sun);
      cloud(p, 14, 10);
      cloud(p, 88, 20);
    }
  }

  function cloud(p, x, y) {
    rect(x + 3, y, 7, 2, p.cloud);
    rect(x + 1, y + 2, 13, 3, p.cloud);
    rect(x + 9, y + 1, 4, 1, p.cloud);
    rect(x, y + 5, 16, 2, p.cloud);
    rect(x + 1, y + 7, 14, 1, p.cloudShade);
  }

  function drawHills(p) {
    for (var x = 0; x < W; x++) {
      var h = 5 + Math.round(2 * Math.sin(x / 9) + 1.5 * Math.sin(x / 4.3 + 1));
      rect(x, WATER_Y - h, 1, h, p.hill);
      rect(x, WATER_Y - h, 1, 1, p.hillTop);
    }
  }

  function drawWater(p, dark, phase) {
    rect(0, WATER_Y, W, 12, p.water[0]);
    rect(0, WATER_Y + 12, W, 14, p.water[1]);
    rect(0, WATER_Y + 26, W, H - WATER_Y - 26, p.water[2]);
    var shift = Math.floor(phase);
    WAVES.forEach(function (w) {
      var x = ((w[0] + shift) % W + W) % W;
      rect(x, w[1], w[2], 1, p.wave);
    });
    if (dark) {
      // the moon's reflection
      for (var y = WATER_Y + 2; y < H - 4; y += 3) {
        var len = 6 - Math.floor((y - WATER_Y) / 8);
        if (len > 0) {
          rect(132 - Math.floor(len / 2), y, len, 1, p.glow);
        }
      }
    }
  }

  function bankTop(x) {
    return x < 30 ? 50 : x < 36 ? 52 : x < 41 ? 55 : 59;
  }

  function drawBank(p) {
    for (var x = 0; x <= 45; x++) {
      var top = bankTop(x);
      rect(x, top, 1, H - top, p.dirt);
      rect(x, top, 1, 3, p.grass);
      rect(x, top, 1, 1, p.grassTop);
      if (x % 3 === 0 && x < 40) {
        rect(x, top - 1, 1, 1, p.grass);
      }
    }
    DIRT.forEach(function (s) {
      if (s.y > bankTop(s.x) + 3) {
        rect(s.x, s.y, 2, 1, p.dirtDark);
      }
    });
  }

  function drawReeds(p) {
    [[147, 18], [150, 24], [153, 15], [156, 21]].forEach(function (r) {
      rect(r[0], WATER_Y + 4 - r[1], 1, r[1], p.reed);
      rect(r[0], WATER_Y + 4 - r[1] - 5, 2, 5, p.reedTop);
    });
  }

  function drawRod(p) {
    rect(35, 42, 2, bankTop(35) - 42 + 1, p.post); // forked stick that holds the rod
    rect(34, 41, 1, 2, p.post);
    rect(37, 41, 1, 2, p.post);
    line(26, 50, TIP.x, TIP.y, p.rod);
    line(27, 50, TIP.x, TIP.y + 1, p.rod);
    line(26, 49, 40, 39, p.rodLight);
    rect(29, 46, 3, 3, p.reel);
    rect(30, 49, 1, 2, p.reel);
  }

  function drawBobber(p, x, y) {
    rect(x, y - 5, 1, 1, p.line);
    rect(x - 1, y - 4, 3, 2, p.bobberTop);
    rect(x - 1, y - 2, 3, 3, p.bobberBottom);
    rect(x, y + 1, 1, 1, p.bobberBottom);
  }

  function drawCatch(p, x, y) {
    line(x, y + 2, x, y + 5, p.line);
    rect(x - 4, y + 6, 9, 11, p.ink);
    rect(x - 3, y + 7, 7, 9, p.paper);
    rect(x - 2, y + 9, 5, 1, p.ink);
    rect(x - 2, y + 11, 4, 1, p.ink);
    rect(x - 2, y + 13, 5, 1, p.ink);
  }

  // Where everything is at time t (ms since the cast); t = null means idle.
  function stateAt(time) {
    var s = { x: HANG.x, y: HANG.y, sag: 0, straight: true, ripple: 0, splash: 0, card: false, drips: 0, phase: 0 };
    if (time === null) {
      return s;
    }
    s.phase = time / 90;
    s.straight = false;
    var u;
    if (time < CAST_END) {
      u = time / CAST_END;
      s.x = HANG.x + (TARGET.x - HANG.x) * u;
      s.y = HANG.y + (TARGET.y - HANG.y) * u - 30 * 4 * u * (1 - u);
      s.sag = 2;
    } else if (time < SPLASH_END) {
      u = (time - CAST_END) / (SPLASH_END - CAST_END);
      s.x = TARGET.x;
      s.y = TARGET.y;
      s.sag = 6;
      s.ripple = 2 + 8 * u;
      s.splash = u;
    } else if (time < WAIT_END) {
      s.x = TARGET.x;
      s.y = TARGET.y + (Math.floor(time / 180) % 2);
      s.sag = 6;
      s.ripple = 4;
    } else if (time < BITE_END) {
      var local = time - WAIT_END;
      var dip = local < 130 || (local > 230 && local < 360);
      s.x = TARGET.x;
      s.y = TARGET.y + (dip ? 3 : 0);
      s.sag = 5;
      s.ripple = dip ? 6 : 3;
    } else {
      u = Math.min(1, (time - BITE_END) / (PULL_END - BITE_END));
      var ease = 1 - (1 - u) * (1 - u);
      s.x = TARGET.x + (PULLED.x - TARGET.x) * ease;
      s.y = TARGET.y + (PULLED.y - TARGET.y) * ease;
      s.straight = true;
      s.card = true;
      s.ripple = u < 0.6 ? 3 + 12 * u : 0;
      s.drips = u > 0.15 ? time : 0;
    }
    return s;
  }

  function draw(time) {
    var p = palette();
    var dark = p === PALETTES.dark;
    var s = stateAt(time);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    drawSky(p, dark);
    drawHills(p);
    if (s.straight) {
      line(TIP.x, TIP.y, s.x, s.y - 5, p.line);
    } else {
      curve(TIP.x, TIP.y, s.x, s.y - 5, s.sag, p.line);
    }
    drawBobber(p, s.x, s.y);
    if (s.card) {
      drawCatch(p, Math.round(s.x), Math.round(s.y));
    } else if (time === null) {
      line(s.x, s.y + 2, s.x, s.y + 4, p.line); // the empty hook
      rect(s.x + 1, s.y + 4, 1, 1, p.line);
    }
    drawWater(p, dark, s.phase);
    if (s.ripple) {
      ring(TARGET.x, WATER_Y + 1, s.ripple, p.wave);
      if (s.ripple > 5) {
        ring(TARGET.x, WATER_Y + 1, s.ripple - 4, p.wave);
      }
    }
    if (s.splash) {
      for (var i = -2; i <= 2; i++) {
        var h = Math.round(Math.sin(s.splash * Math.PI) * (6 - Math.abs(i) * 2));
        rect(TARGET.x + i * 3, WATER_Y - h, 1, 1, p.splash);
      }
    }
    if (s.drips) {
      for (var k = 0; k < 3; k++) {
        var fall = (s.drips / 40 + k * 6) % 16;
        var dy = Math.round(s.y) + 17 + fall;
        if (dy < WATER_Y) {
          rect(Math.round(s.x) - 2 + k * 2, dy, 1, 1, p.splash);
        }
      }
    }
    drawBank(p);
    drawReeds(p);
    drawRod(p);
  }

  // ---------------------------------------------------------------- size and redraw

  function resize() {
    var cssWidth = canvas.getBoundingClientRect().width || W;
    var ratio = window.devicePixelRatio || 1;
    var next = Math.max(1, Math.ceil((cssWidth * ratio) / W));
    if (next !== scale) {
      scale = next;
      canvas.width = W * scale;
      canvas.height = H * scale;
    }
    if (!running) {
      draw(shownT);
    }
  }

  if (window.ResizeObserver) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }
  document.addEventListener('theme:change', function () {
    if (!running) {
      draw(shownT);
    }
  });
  resize();

  // ---------------------------------------------------------------- the fact card

  function renderFact() {
    if (factIndex < 0) {
      return;
    }
    cardText.textContent = t(facts[factIndex]) || '';
    cardCount.textContent = (factIndex + 1) + ' / ' + facts.length;
  }

  function announce(text) {
    status.textContent = '';
    window.setTimeout(function () {
      status.textContent = text;
    }, 60);
  }

  function showNextFact(animate) {
    factIndex = (factIndex + 1) % facts.length;
    renderFact();
    card.hidden = false;
    card.classList.remove('is-rising');
    if (animate) {
      void card.offsetWidth; // restart the CSS animation
      card.classList.add('is-rising');
    }
    announce((t('fish.cardLabel') || '') + ' ' + (factIndex + 1) + ' / ' + facts.length + ': ' + cardText.textContent);
  }

  document.addEventListener('i18n:change', renderFact);

  function finish(hadFocus) {
    running = false;
    button.disabled = false;
    if (hadFocus && (document.activeElement === document.body || document.activeElement === null)) {
      button.focus();
    }
    shownT = null;
    draw(null);
    showNextFact(true);
  }

  button.addEventListener('click', function () {
    if (running || !facts.length) {
      return;
    }
    if (reduceMotion.matches) {
      shownT = PULL_END; // a still picture of the catch, no movement
      draw(shownT);
      showNextFact(false);
      return;
    }
    var hadFocus = document.activeElement === button;
    running = true;
    button.disabled = true;
    announce(t('fish.casting') || '');
    var start = null;
    function frame(now) {
      if (start === null) {
        start = now;
      }
      var elapsed = now - start;
      if (elapsed >= TOTAL) {
        finish(hadFocus);
        return;
      }
      draw(Math.min(elapsed, PULL_END));
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  });
})();
