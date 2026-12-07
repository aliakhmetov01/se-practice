/* scene.js: the pixel valley behind every page (AGENTS.md), no text on it.
 * build*() draw each layer once as a byte map of material ids; mats(s) gives the ids their colours
 * for palette step s (0 day, 4 dusk, 8 night); sheet(s) paints all layers into one canvas per step,
 * so a frame is mostly drawImage() copies. Debug: window.__scene.stats() */
(function () {
'use strict';
var doc = document, root = doc.documentElement, win = window, MA = Math, rnd = MA.round, flr = MA.floor, ceil = MA.ceil,
  sin = MA.sin, mn = MA.min, mx = MA.max, abs = MA.abs, rand = MA.random, PI = MA.PI,
  mqR = matchMedia('(prefers-reduced-motion: reduce)'), mqF = matchMedia('(forced-colors: active)');

// PAL: the valley colours for day, dusk and night (fishing.js keeps a copy). st(s) blends them into
// 9 steps: 0 day, 4 dusk, 8 night.
var PAL = {
  day: {
    sky: ['#5bb8f0', '#74c6f4', '#8fd3f7', '#a9def9', '#c3e9fb', '#dcf3fc'],
    sun: '#ffd24d', sunCore: '#fff3b0', sunRim: '#ffb238', ray: '#ffe58a',
    cloud: '#ffffff', cloudBody: '#f1f9ff', cloudShade: '#cfe6f6',
    mtn: '#8fb3d9', mtnLit: '#a9c6e6', mtnDark: '#7f9fcc', farHill: '#8ec9a4', farHillTop: '#a6d8b2', snow: '#f6fbff', snowShade: '#d3e3f3',
    hill: '#74bf6c', hillLit: '#8fd07f', hillDark: '#5aa857', tree: '#3f9a4f', treeDark: '#2e7d3a', trunk: '#6b4420', apple: '#e53935',
    meadow: '#5fae52', meadowLit: '#7cc566', tuft: '#3f9a4f', flowerA: '#ffd24d', flowerB: '#ff8fb1', flowerC: '#ffffff',
    bank: '#7a5a34', bankDark: '#5c4226',
    water: ['#7fcdf2', '#5fb6e8', '#4a9fdc', '#3a89cb', '#2f78bd', '#24619d'],
    flow: '#d9f3ff', glint: '#ffffff', foam: '#f4fbff',
    reed: '#2e7d32', reedTop: '#7a4a22',
    bird: '#14213d', firefly: '#00000000', fish: '#f08a24', fishDark: '#c0661a', splash: '#e8f8ff',
    star: ['#00000000', '#00000000', '#00000000', '#00000000']
  },
  dusk: {
    sky: ['#2b2d6e', '#4c3a86', '#8a4d96', '#d46a8c', '#ff9a6b', '#ffc98a'],
    sun: '#ff8a3d', sunCore: '#ffd08a', sunRim: '#e0603a', ray: '#ffb36b',
    cloud: '#ffc2a6', cloudBody: '#f59aa0', cloudShade: '#a8628f',
    mtn: '#5b4b8a', mtnLit: '#8a5f9a', mtnDark: '#463c74', farHill: '#4a4f7a', farHillTop: '#5f5f86', snow: '#ffd2c2', snowShade: '#c48aa6',
    hill: '#3f5f6a', hillLit: '#5c6f6a', hillDark: '#324f5e', tree: '#2b4652', treeDark: '#223a46', trunk: '#3b2a2f', apple: '#a83a5a',
    meadow: '#355a5a', meadowLit: '#4a6a5f', tuft: '#2b4652', flowerA: '#e0a05a', flowerB: '#c46a8a', flowerC: '#d8b8c8',
    bank: '#4a3a3a', bankDark: '#352a2e',
    water: ['#d07a8f', '#9a5a92', '#6a4a8a', '#4a3f7e', '#3a3670', '#2c2b5e'],
    flow: '#ffb8a0', glint: '#ffd08a', foam: '#e8b8c0',
    reed: '#2b4652', reedTop: '#5a3a3a',
    bird: '#1a1a3a', firefly: '#00000000', fish: '#c0663a', fishDark: '#8a4a3a', splash: '#ffc8b8',
    star: ['#00000000', '#00000000', '#00000000', '#00000000']
  },
  night: {
    sky: ['#050b20', '#08112c', '#0b1738', '#0f1f46', '#142a55', '#1b3766'],
    sun: '#fff1b8', sunCore: '#fff8dc', sunRim: '#e8c870', ray: '#23407a',
    cloud: '#2a3f70', cloudBody: '#1d3060', cloudShade: '#142550',
    mtn: '#15294f', mtnLit: '#1f3866', mtnDark: '#13254a', farHill: '#0f2546', farHillTop: '#18335c', snow: '#9fb6de', snowShade: '#6a84b4',
    hill: '#10284a', hillLit: '#163259', hillDark: '#0c2040', tree: '#0b1f3a', treeDark: '#081830', trunk: '#0b1830', apple: '#3a2a4a',
    meadow: '#0e3040', meadowLit: '#14404f', tuft: '#0a2636', flowerA: '#5a6a8a', flowerB: '#4a4a7a', flowerC: '#7a8ab0',
    bank: '#1c2436', bankDark: '#141a28',
    water: ['#1b3766', '#16305e', '#122a56', '#0e244c', '#0b1e42', '#081836'],
    flow: '#5b86cf', glint: '#ffe08a', foam: '#3d5a90',
    reed: '#1f5a43', reedTop: '#5a3f34',
    bird: '#000000', firefly: '#fff27a', fish: '#7a8ab0', fishDark: '#4a5a80', splash: '#9fc4ff',
    star: ['#4a6299', '#7f98cf', '#cfe0ff', '#fff6d5']
  }
};

function hex(c) { var n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, c.length < 8]; }
function mix(a, b, t) {
  var A = hex(a), B = hex(b), o = '#', i;
  if (!A[3] || !B[3]) { return t < 0.5 ? a : b; }
  for (i = 0; i < 3; i++) { o += (256 + rnd(A[i] + (B[i] - A[i]) * t)).toString(16).slice(1); }
  return o;
}
function lerp(p, q, t) {
  var o = {}, k, f = function (c, i) { return mix(c, q[k][i], t); };
  for (k in p) { o[k] = p[k].map ? p[k].map(f) : mix(p[k], q[k], t); }
  return o;
}
var STEPS = [], i; // steps 0 day, 4 dusk, 8 night
function st(s) { return STEPS[s] || (STEPS[s] = s < 5 ? lerp(PAL.day, PAL.dusk, s / 4) : lerp(PAL.dusk, PAL.night, s / 4 - 1)); }

var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return BAY[(y & 3) << 2 | x & 3]; }
function hash(n) { n = MA.imul(n ^ n >>> 16, 0x7feb352d); n = MA.imul(n ^ n >>> 15, 0x846ca68b); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function h2(x, y) { return hash(MA.imul(x, 0x27d4eb2d) ^ MA.imul(y + 977, 0x165667b1)); }
function n1(x, s) { var i = flr(x), f = x - i, a = h2(i, s); return a + (h2(i + 1, s) - a) * f * f * (3 - 2 * f); }
function n2(x, y) {
  var i = flr(x), j = flr(y), u = x - i, v = y - j, a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return a + (b - a) * u + (c - a + (a - b + d - c) * u) * v;
}
function rng(a) { return function () { a = a + 0x6d2b79f5 | 0; var t = MA.imul(a ^ a >>> 15, 1 | a); t = t + MA.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function clamp(v, a, b) { return mx(a, mn(b, v)); }
function band(x, y, bh, r, q) { var b = mn(5, flr(y / bh)), e = rnd((b + 1) * bh) - y; return b < 5 && e < r && bay(x, y) < (r - e) * q ? b + 1 : b; }
function pn() { return performance.now(); }
function box(e) { return e.getBoundingClientRect(); }

// Material ids: a layer pixel stores one of these numbers, not a colour. mats() lists the colours in
// the same order (0 transparent, 30 free; SKY, WAT, CLD, SUN, RB and STR take several ids each), so
// adding or removing an id means changing mats() at the same place.
var SKY = 1, BR = 19, BRD = 20, BSN = 21, MLIT = 22, MTN = 23, MDK = 24, SNOW = 25, SNSH = 26, CREV = 27, FAR = 28, FART = 29,
  HILL = 31, HLIT = 32, HDK = 33, TREE = 34, TDK = 35, TRUNK = 36, APPLE = 37, TLIT = 38, MEAD = 39, MLT = 40, TUFT = 41, DEEP = 42,
  FLA = 43, FLB = 44, FLC = 45, BANK = 46, BDK = 47, SAND = 48, WAT = 49, CLD = 55, SUN = 58, RB = 62, FLW = 69, FOAM = 70,
  REED = 71, RTOP = 72, STR = 73,
  RAIN = ['#ef5350', '#ff9800', '#ffd54f', '#66bb6a', '#42a5f5', '#5c6bc0', '#ab47bc'], LUT = [];
function mats(s) {
  var p = st(s), k = p.sky, m = [''], i;
  for (i = 0; i < 6; i++) { m.push(k[i], mix(k[i], p.star[1], 0.14), mix(k[i], p.star[2], 0.26)); }
  return m.concat(mix(p.mtn, k[5], 0.5), mix(p.mtnDark, k[5], 0.3), mix(p.snow, k[5], 0.4), p.mtnLit, p.mtn, p.mtnDark, p.snow,
    p.snowShade, mix(p.mtnDark, p.bird, 0.18), p.farHill, p.farHillTop, '', p.hill, p.hillLit, p.hillDark,
    p.tree, p.treeDark, p.trunk, p.apple, mix(p.tree, p.hillLit, 0.5), p.meadow, p.meadowLit, p.tuft, mix(p.meadow, p.tuft, 0.5),
    p.flowerA, p.flowerB, p.flowerC, p.bank, p.bankDark, mix(p.bank, p.flowerA, 0.5), p.water, p.cloud, mix(p.cloudBody, k[2], s / 14),
    mix(p.cloudShade, k[1], s / 14), p.sun, p.sunCore, p.sunRim, p.ray, RAIN, p.flow, p.foam, p.reed, p.reedTop, p.star);
}
function lut(s) {
  if (!LUT[s]) {
    var m = mats(s), u = LUT[s] = new Uint32Array(m.length), i, n;
    for (i = 1; i < m.length; i++) { if (m[i].length === 7) { n = parseInt(m[i].slice(1), 16); u[i] = 0xff000000 | (n & 255) << 16 | n & 0xff00 | n >> 16; } }
  }
  return LUT[s];
}
var LS, SH, SHD, SHW, shX, shY, shH; // layer: w x h map at row t, world x x0, pan factor f; sx, sy in the sheet
function layer(w, t, h, x0, f) {
  if (shX + w > SHW) { shY += shH; shX = shH = 0; }
  var L = { w: w, t: t, h: h, x0: x0 || 0, f: f || 0, m: new Uint8Array(w * h), sx: shX, sy: shY };
  shX += w; shH = mx(shH, h); LS.push(L);
  return L;
}
function put(L, x, y, v) { x = rnd(x) - L.x0; y = rnd(y) - L.t; if (x >= 0 && x < L.w && y >= 0 && y < L.h) { L.m[y * L.w + x] = v; } }
function cnv(w, h) { var c = doc.createElement('canvas'); c.width = w; c.height = h; return c; }
function pix32(c) { var g = c.getContext('2d'), im = g.createImageData(c.width, c.height); return [g, im, new Uint32Array(im.data.buffer)]; }
function sheet(s) { // all layers in one canvas per step
  if (!SH[s]) {
    var u = lut(s), c = SH[s] = cnv(SHW, shY + shH), a = pix32(c), d = a[2], i, L, m, x, y, o, j;
    for (i = 0; i < LS.length; i++) {
      L = LS[i]; m = L.m;
      for (y = 0; y < L.h; y++) { o = (L.sy + y) * SHW + L.sx; j = y * L.w; for (x = 0; x < L.w; x++) { d[o + x] = u[m[j + x]]; } }
    }
    a[0].putImageData(a[1], 0, 0);
    if (s > 4) { SHD[s] = d; }
  }
  return SH[s];
}

// canvas and geometry
var scene = doc.querySelector('.scene'), cv, ctx, el;
if (!scene) {
  scene = doc.createElement('div'); scene.className = 'scene'; scene.setAttribute('aria-hidden', 'true');
  el = doc.querySelector('.skip-link'); doc.body.insertBefore(scene, el ? el.nextSibling : doc.body.firstChild);
}
cv = scene.querySelector('canvas');
if (!cv) { cv = doc.createElement('canvas'); cv.className = 'scene__cv'; scene.appendChild(cv); }
ctx = cv.getContext('2d', { alpha: false });

// Camera: each page shows its own stretch of the valley (OFF, in valley pixels from Home). A layer
// moves by f times the camera (far layers less: strip(f)); PF adds a small parallax on page scroll.
var OFF = { index: 0, about: 64, projects: 128, contact: 192, notFound: 256, 404: 256 },
  PF = [0.02, 0.03, 0.04, 0.06],
  W, H, P, S, hz, rt, dep, sunX, sunY, M, m0, hpx, lo, hi, sy = pageYOffset || 0,
  camTo = OFF[doc.body.getAttribute('data-page')] || 0, camFrom = camTo, cam = camTo,
  skyL, ridL, farL, hilL, medL, watL, sunL, moonL, clouds, stars, flwL, fmL, rdL, flies;

function pix() { var d = devicePixelRatio || 1; return mx(1, rnd((innerWidth >= 768 ? 4 : 3) * d)) / d; }
// The sun or moon stands at 80 % of the width; from 48em it also keeps clear of the last sign,
// whose width depends on the language (+4: the sign's shadow, +13: the reach of the rays).
function sunAt() {
  var x = rnd(0.8 * W), ls = innerWidth >= 768 && doc.querySelector('.nav-list li:last-child a');
  return ls ? mn(W - 14, mx(x, ceil((box(ls).right + 4) / P) + 13)) : x;
}
function geom() {
  var iw = innerWidth, y0 = pageYOffset || 0, a = doc.querySelector('[data-scene-anchor]'), b = doc.querySelector('.header-bar'),
    at = a ? box(a).top + y0 : 0, bb = b ? box(b).bottom + y0 : 0;
  P = pix(); W = ceil(iw / P);
  hpx = box(scene).height || innerHeight; H = ceil(hpx / P);
  dep = mx(24, rnd(0.17 * H), ceil(72 / P)); rt = H - dep;
  hz = clamp(a && iw < 768 ? rnd((at + 12) / P) : rnd(0.6 * H), rnd(0.2 * H), rt - 28);
  S = hz / 0.6; sunX = sunAt();
  sunY = clamp(a && b ? rnd((bb + at) / 2 / P) : rnd(0.15 * H), 9, hz - 10);
  M = rnd(clamp(mn(0.23 * S, (hz - bb / P) * 0.85), 8, 0.5 * hz));
  m0 = hz + rnd(S * 0.05);
}
function strip(f, t, h) { var x0 = rnd(lo * f) - 8; return layer(rnd(hi * f) - x0 + W + 8, t, h, x0, f); }

// static layers, seeded by world x (seamless)
function buildSky() {
  var L = layer(W, 0, hz + 20), bt = [], x, y, c, w, d, m, n, e; // at 0, 0
  for (y = 0; y < L.h * 4; y++) { bt[y] = SKY + band(y & 3, y >> 2, hz / 6, 5, 3.2) * 3; }
  for (x = 0; x < W; x++) {
    c = hz * (0.1 + 0.4 * x / W) + 3 * sin(x * 0.03); w = hz * (0.05 + 0.05 * sin(PI * x / W)) + 2; e = c + w * 0.35 * sin(x * 0.045); // Milky Way
    for (y = 0; y < L.h; y++) {
      d = abs(y - c) / w; m = 0;
      if (d < 1.3 && (d < 0.6 || bay(x, y) < (1.3 - d) * 9.5)) {
        n = n2(x * 0.11, y * 0.17);
        if (abs(y - e) > 0.7 + n) {
          m = bay(x, y) < (1.3 - d) * (0.2 + 0.75 * n) * 10 ? 1 : 0;
          if (d < 0.6 && bay(x + 1, y + 2) < (0.6 - d) * n * 26) { m = 2; }
        }
      }
      L.m[y * W + x] = bt[y * 4 + (x & 3)] + m;
    }
  }
  return L;
}

var pkTop;
function peaks(sd, end, gap, h0, h1) {
  var r = rng(sd), o = [], x = -90;
  while (x < end) { o.push([x, M * (h0 + r() * h1), 0.45 + r() * 0.5, 0.45 + r() * 0.5]); x += gap * (0.6 + r() * 0.9); }
  return o;
}
function peakH(pk, x) {
  var b = -99, i, p, v;
  for (i = 0; i < pk.length; i++) { p = pk[i]; v = p[1] - (x < p[0] ? (p[0] - x) * p[2] : (x - p[0]) * p[3]); if (v > b) { b = v; pkTop = p[1]; } }
  return b;
}
function buildRidge() { // ridge: back range, lit faces, rock, snow, mist
  var top = hz - M - 6, L = strip(0.5, top, hz + 4 - top), w = L.w, x0 = L.x0, e = x0 + w + 90, lim = hz - sunY - 9,
    big = peaks(6, e, M * 0.8, 0.55, 0.45), sml = peaks(7, e, M * 0.3, 0.22, 0.4), bk = peaks(8, e, M * 1.15, 0.72, 0.3),
    hs = [], hb = [], hm = [], sn = [], sb = [], ex = [], lit = [], jt = [], i, x, y, d, v, up, l, t, b, cap;
  for (i = 0; i < w + 8; i++) { // cap: no peak covers the sun, at either end of a camera pan
    x = x0 + i - 4; cap = lim + mx(0, mn(abs(x - rnd(camTo / 2) - sunX), abs(x - rnd(camFrom / 2) - sunX)) - 14) * 0.8;
    hs[i] = mn(cap, peakH(big, x)); sn[i] = mx(M * 0.5, pkTop * 0.64) + (n1(x * 0.12, 13) - 0.5) * 4;
    hb[i] = mn(cap + 3, peakH(bk, x)); sb[i] = pkTop * 0.68;
    hm[i] = mn(cap, mx(hs[i], peakH(sml, x)) + (n1(x * 0.23, 11) - 0.5) * 2.6 - (hash(x * 13 + 5) > 0.82));
  }
  for (i = 0; i < w; i++) {
    d = hs[i + 7] - hs[i + 1]; lit[i] = d < -1 ? 1 : d > 1 ? -1 : 0;
    t = n1((x0 + i) * 0.45, 14); ex[i] = t > 0.6 ? (t - 0.6) * 24 : 0;
  }
  for (i = 0; i < w; i++) {
    x = x0 + i;
    for (y = top; y < hz + 4; y++) {
      up = hz - y; v = 0; b = BAY[(y & 3) << 2 | x & 3];
      if (up < hm[i + 4]) {
        d = hm[i + 4] - up; t = rnd((d * 0.17 + x * 0.05) * 8) + 9; if (jt[t] === undefined) { jt[t] = n1((t - 9) / 8, 15); }
        t = clamp(i + rnd(d * 0.7 + (jt[t] - 0.5) * 4), 0, w - 1); l = lit[t];
        if (up > sn[i + 4] - ex[t] + (b > 7)) { v = l > 0 ? SNOW : SNSH; } else {
          v = l > 0 ? MLIT : l < 0 ? MDK : MTN;
          if (l > 0 && lit[mn(w - 1, t + 1)] < 0 && d > 2) { v = CREV; } else if (b < 6 && n2(x * 0.21 + d * 0.33, d * 0.1) > 0.64) { v = l < 0 ? CREV : l > 0 ? MTN : MDK; }
          if (up < M * 0.3 && b < (1 - up / (M * 0.3)) * 12) { v = BR; }
        }
      } else if (up < hb[i + 4]) { v = up > sb[i + 4] + (b > 7) ? BSN : hb[i + 6] < hb[i + 2] ? BR : BRD; }
      L.m[(y - top) * w + i] = v;
    }
  }
  return L;
}

function buildFar() {
  var top = hz - ceil(S * 0.07) - 3, L = strip(0.65, top, hz + 10 - top), i, x, y, h;
  for (i = 0; i < L.w; i++) {
    x = L.x0 + i; h = hz + 1 - rnd(S * (0.02 + 0.032 * n1(x * 0.028, 41) + 0.014 * n1(x * 0.09, 42)));
    for (y = h; y < hz + 10; y++) { put(L, x, y, y === h || (y === h + 1 && bay(x, y) < 8) ? FART : FAR); }
  }
  return L;
}

function crown(L, cx, cy, rx, ry, ap) { // crown lit from the upper right
  var x, y, e, g, v;
  for (y = -ceil(ry); y <= ry; y++) {
    for (x = -ceil(rx); x <= rx; x++) {
      e = h2(cx + x, cy + y);
      if (x * x / (rx * rx + 0.5) + y * y / (ry * ry + 0.5) > 1.05 - e * 0.25) { continue; }
      g = x / (rx + 0.5) * 0.55 - y / (ry + 0.5) * 0.65 + (e - 0.5) * 0.4; v = g > 0.38 ? TLIT : g < -0.4 ? TDK : TREE;
      put(L, cx + x, cy + y, ap && e > 0.9 && v !== TLIT ? APPLE : v);
    }
  }
}
function tree(L, x, y, k, kind, sh) {
  if (kind) { crown(L, x, y - 3 * k - 1, 2.6 * k, 2.2 * k, 1); } else { crown(L, x, y - 5 * k - 1, 1, 4.5 * k, 0); }
  put(L, x, y, TRUNK); put(L, x, y - 1, TRUNK); put(L, x - 1, y + 1, sh); put(L, x - 2, y + 1, sh); put(L, x - 3, y + 1, sh);
}
function hh(x) { return rnd(M * (0.13 + 0.15 * (sin(x * 0.03 + 0.5) + 0.6 * sin(x * 0.071 + 2) + 1))); }
function buildHills() {
  var base = hz + 4, k = clamp(M / 46, 0.5, 1), top = base - ceil(M * 0.53) - 14, L = strip(0.8, top, m0 + 10 - top), w = L.w, i, x, y, h, sl, d, v, b, f, g, u;
  for (i = 0; i < w; i++) {
    x = L.x0 + i; h = hh(x); sl = hh(x + 2) - hh(x - 2);
    for (y = base - h; y < m0 + 10; y++) {
      d = y - base + h; b = BAY[(y & 3) << 2 | x & 3]; v = HILL; f = flr(d / 7); g = x + 999 + f * 17;
      if (sl < 0 ? d < 2 || (d < 6 && b < (6 - d) * 3) : sl > 0 && d < 5 && b < 9 - d * 2) { v = sl < 0 ? HLIT : HDK; } else if (d > 4) { // fields along the crest, hedgerows
        u = hash(flr(g / 29) * 5 + f); v = (d % 7 && g % 29) ? (u > 0.62 && b < 8 ? HLIT : u < 0.25 && b < 4 ? HDK : v) : b < 8 ? HDK : v;
      }
      L.m[(y - top) * w + i] = v;
    }
  }
  for (x = -40; x < L.x0 + w + 20; x += 3) {
    if (hash(x * 7 + 3) > 0.86) { tree(L, x, base - hh(x) - 1, k, hash(x * 13) > 0.5 ? 0 : 1, HDK); x += 4; }
  }
  return L;
}

var CF = [0, 0.3, 0.56, 0.8], CA = [0, 2, 2.5, 1.4], CQ = [0, 0.035, 0.027, 0.04]; // meadow: swells, flowers, dark front, sandy bank
function crest(x, j) {
  var t = m0 + rnd(1.6 * sin(x * 0.021 + 1) + 1.6 * n1(x * 0.07, 51));
  return j > 3 ? rt : j ? t + (rt - t) * CF[j] + CA[j] * sin(x * CQ[j] + j) + 1.5 * n1(x * 0.05, 60 + j) : t;
}
function buildMead() {
  var D = rt - m0, sc = clamp(46 / D, 0.5, 1), th = rnd(S * 0.11) + 8, top = m0 - 4 - th, L = strip(1, top, rt - top), w = L.w, x0 = L.x0,
    c = [], i, j, x, y, d, k, v, b, t, sw, q, r, cx, cy, rx, ry, c1, c2, den, u;
  for (i = 0; i < w; i++) {
    x = x0 + i; for (j = 0; j < 5; j++) { c[j] = crest(x, j); }
    sw = rnd(n1(x * 0.09, 52) * 3.4 - 0.6); j = 0;
    for (y = c[0]; y < rt; y++) {
      d = y - c[0]; b = BAY[(y & 3) << 2 | x & 3];
      if (d < 5 && b >= (d + 1) * 3) { continue; }
      while (y >= c[j + 1]) { j++; }
      u = (y - c[j]) / (c[j + 1] - c[j]); v = MEAD;
      if (j === 3) { v = b < 3 + u * 9 ? TUFT : DEEP; } else {
        if (j && (y === rnd(c[j]) || (u < 0.22 && b < (0.22 - u) * 55))) { v = MLT; }
        if (u > 0.62 && b < (u - 0.62) * 28) { v = DEEP; }
      }
      if (y >= rt - sw) { v = h2(x, y) > 0.86 ? BANK : y === rt - 1 && h2(x + 5, y) > 0.55 ? BDK : SAND; }
      L.m[(y - top) * w + i] = v;
    }
    if (sw && hash(x * 7 + 1) > 0.5) { put(L, x, rt - sw, TUFT); if (sw > 1 && hash(x * 5 + 2) > 0.6) { put(L, x, rt - sw + 1, TUFT); } }
    if (hash(x * 11 + 3) > 0.4) { y = rnd(c[3]); k = 1 + flr(hash(x * 19) * 3); for (d = 1; d <= k; d++) { put(L, x, y - d, d === k && hash(x * 23) > 0.5 ? MLT : TUFT); } }
  }
  r = rng(53); // flowers
  for (x = -60; x < x0 + w + 60; x += (8 + r() * 18) * sc) {
    cy = m0 + D * (0.3 + r() * 0.42); k = (cy - m0) / D; rx = 3 + k * 12 + r() * 4; ry = 1 + k * 2.2 + r() * 0.8; t = r();
    c1 = t < 0.4 ? FLA : t < 0.7 ? FLC : FLB; c2 = t < 0.5 ? FLB : FLA; den = 0.25 + r() * 0.35; cx = x;
    for (y = ceil(cy - ry); y <= cy + ry; y++) {
      for (i = ceil(cx - rx); i <= cx + rx; i++) {
        q = (i - cx) * (i - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry);
        if (q < 1 && h2(i, y) < den * (1 - q * 0.7)) { put(L, i, y, h2(y, i) > 0.82 ? c2 : c1); }
      }
    }
  }
  r = rng(54); // tufts
  for (x = -40; x < x0 + w + 40; x += (1 + r() * 3) * sc) { y = m0 + 3 + r() * D * 0.72; put(L, x - 1, y - 1, TUFT); put(L, x + 1, y - 1, TUFT); put(L, x, y, TUFT); }
  r = rng(55); // big apple trees
  for (x = -30; x < x0 + w + 40; x += 64 + r() * 90) {
    cx = rnd(x); y = rt - 3 - rnd(r() * 3); t = mx(3, rnd(th * 0.2));
    for (j = 0; j < rnd(th * 0.35); j++) { put(L, cx, y - j, TRUNK); put(L, cx + 1, y - j, j < 2 ? TRUNK : TDK); }
    crown(L, cx - t + 1, y - th * 0.45, t, t * 0.8, 1); crown(L, cx + t, y - th * 0.48, t, t * 0.8, 1); crown(L, cx, y - th * 0.68, t + 1, t, 1);
  }
  return L;
}

function buildWater() {
  var h = H - rt + 18, L = layer(W, rt, h), x, y;
  for (y = 0; y < h; y++) { for (x = 0; x < W; x++) { L.m[y * W + x] = x < 4 ? WAT + band(x, y, dep / 6, 3, 5) : L.m[y * W + x - 4]; } }
  return L;
}

function disc(L, cx, cy, r, v) { for (var y = -r, x, w; y <= r; y++) { w = flr(MA.sqrt(r * r - y * y) + 0.3); for (x = -w; x <= w; x++) { put(L, cx + x, cy + y, v); } } }
function buildSprites() { // sun and moon
  var f, a, d, x, y, L;
  sunL = [];
  for (f = 0; f < 2; f++) {
    sunL.push(L = layer(27, 0, 27));
    for (a = 0; a < 8; a++) { for (d = 9; d < ((a + f) % 2 ? 11 : 12); d++) { put(L, 13 + MA.cos(a * PI / 4 + f * PI / 8) * d, 13 + sin(a * PI / 4 + f * PI / 8) * d, SUN + 3); } }
    disc(L, 13, 13, 6, SUN + 2); disc(L, 13, 13, 5, SUN); disc(L, 11, 11, 2, SUN + 1); put(L, 15, 16, SUN + 2); put(L, 16, 15, SUN + 2);
  }
  moonL = L = layer(29, 0, 29);
  for (y = -14; y < 15; y++) { for (x = -14; x < 15; x++) { d = x * x + y * y; if (d > 49 && d < 196 && bay(x + 14, y + 14) < (d < 90 ? 7 : d < 140 ? 3 : 1)) { put(L, 14 + x, 14 + y, SUN + 3); } } }
  disc(L, 14, 14, 6, SUN + 2); disc(L, 14, 14, 5, SUN);
  for (a = 0; a < 7; a++) { put(L, [11, 12, 11, 16, 17, 13, 14][a], [12, 12, 13, 15, 15, 17, 17][a], SUN + 2); }
  put(L, 11, 10, SUN + 1); put(L, 12, 10, SUN + 1); put(L, 10, 11, SUN + 1);
}

function buildMoving() {
  var r = rng(11), n = rnd(W * hz / 100), i, x, y, k, L, cw, ch, lb, j, rl;
  stars = [];
  for (i = 0; i < n; i++) {
    y = flr(r() * (hz - 3)); k = r(); x = 1600 + r() * 3200; k = k < 0.06 ? 2 : k < 0.26 ? 1 : 0;
    stars.push({ x: flr(r() * W), y: y, k: k, w: 2 * PI / mx(1200, x / (1 + 0.8 * y / hz)), ph: r() * 6.283, v: hash(i * 7 + 1), l: k === 2 ? 3 : k ? 2 + (r() > 0.5) : 1 + (hash(i) > 0.6) });
  }
  clouds = []; r = rng(21); // clouds
  for (i = 0; i < mx(4, rnd(W / 55)); i++) {
    cw = 16 + flr(r() * 30); lb = []; rl = 0;
    for (j = 0, k = 3 + flr(r() * 3); j < k; j++) { lb.push([cw * (0.12 + 0.76 * j / (k - 1)) + (r() - 0.5) * 3, 2 + r() * cw * (j && j < k - 1 ? 0.24 : 0.12)]); rl = mx(rl, lb[j][1]); }
    ch = ceil(rl / 1.2) + 3; k = cw + 4; L = layer(k, 0, ch + 1);
    for (y = 0; y <= ch; y++) {
      for (x = 0; x < k; x++) {
        n = y >= ch - 2 && x >= 2 + (y === ch) && x <= cw + 1 - (y === ch);
        for (j = 0; !n && j < lb.length; j++) { n = (x - 2 - lb[j][0]) * (x - 2 - lb[j][0]) + (y - ch + 2) * (y - ch + 2) * 1.44 <= lb[j][1] * lb[j][1]; }
        if (n) { L.m[y * k + x] = !y || !L.m[(y - 1) * k + x] || ((y < 2 || !L.m[(y - 2) * k + x]) && bay(x, y) < 6) ? CLD : y === ch || (y === ch - 1 && bay(x, y) < 5) ? CLD + 2 : CLD + 1; }
      }
    }
    clouds.push({ L: L, x: r() * (W + k * 2), y: rnd(hz * (0.08 + r() * 0.5)), sp: 0.6 + r() * 2.2, nt: r() < 0.5 });
  }
  flwL = L = layer(W + 12, 0, dep * 2 + 4); r = rng(31); // flow lines; rows from dep: lengths +-1
  for (i = 0, n = rnd(W * dep / 55); i < n; i++) {
    y = 3 + flr(r() * (dep - 3)); k = r() < 0.4 ? FLW : WAT + mn(5, flr(y * 6 / dep) + 2); x = r() * L.w;
    cw = 1 + flr(r() * (2 + 5 * y / dep)); ch = cw + (r() < 0.5 ? 1 : -1);
    for (j = 0; j < cw || j < ch; j++) { if (j < cw) { L.m[y * L.w + (x + j) % L.w | 0] = k; } if (j < ch) { L.m[(y + dep) * L.w + (x + j) % L.w | 0] = k; } }
  }
  fmL = L = strip(1, 0, 2); // foam
  for (i = 0; i < L.w; i++) { k = hash(L.x0 + i + 977); if (k > 0.84) { L.m[(k <= 0.9) * L.w + i] = FOAM; } }
  lb = []; r = rng(32); // reeds, 2 sway frames
  for (x = -30; x < hi + W + 40; x += 22 + r() * 50) { for (i = 0, k = 3 + flr(r() * 4); i < k; i++) { lb.push([rnd(x + i * 1.7 + r() * 1.5), 4 + flr(r() * 8), r() < 0.55]); } }
  rdL = [];
  for (n = 0; n < 2; n++) {
    rdL.push(L = strip(1, rt - 14, 16));
    for (k = 0; k < 2; k++) {
      for (i = 0; i < lb.length; i++) {
        x = lb[i][0]; j = lb[i][1]; y = x + (x + n & 1);
        if (!k) { for (cw = 0; cw < j + 2; cw++) { put(L, cw < 3 ? y : x, rt - j + cw, REED); } } else if (lb[i][2]) { put(L, y, rt - j - 1, RTOP); put(L, y, rt - j, RTOP); }
      }
    }
  }
  flies = []; r = rng(34);
  for (i = 0; i < (W < 200 ? 8 : 14); i++) { flies.push([r() * W, m0 + 2 + r() * (rt - m0 - 6), 5 + r() * 10, 2 + r() * 4, 0.2 + r() * 0.4, r() * 6.28, 2400 + r() * 2600, r() * 5000]); }
}

function buildRainbow() {
  var o = [], cx = rnd(W * 0.3), R0 = rnd(mn(W * 0.45, hz * 1.1)), cy = hz + rnd(R0 * 0.3), bw = mx(1, rnd(hz / 55)), u = lut(0), lv, x, y, b, a;
  for (lv = 0; lv < 3; lv++) {
    o.push(cnv(W, hz)); a = pix32(o[lv]);
    for (y = 0; y < hz; y++) { for (x = 0; x < W; x++) { b = flr((R0 - MA.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy))) / bw); if (b >= 0 && b < 7 && bay(x, y) < (lv + 1) * 4) { a[2][y * W + x] = u[RB + b]; } } }
    a[0].putImageData(a[1], 0, 0);
  }
  return o;
}

function rebuild() {
  geom();
  cv.width = W; cv.height = H; cv.style.setProperty('width', W * P + 'px'); cv.style.setProperty('height', H * P + 'px');
  ctx.imageSmoothingEnabled = false;
  lo = mn(camFrom, camTo); hi = mx(camFrom, camTo);
  LS = []; SH = []; SHD = []; SHW = W + 18 + hi - lo; shX = shY = shH = 0;
  skyL = buildSky(); ridL = buildRidge(); farL = buildFar(); hilL = buildHills(); medL = buildMead(); watL = buildWater();
  buildSprites(); buildMoving(); cele = null;
}

// per-frame drawing
var curC, NOW = 0, PAT = {}, SKI, SKD;
function R(x, y, w, h, c) { if (c !== curC) { ctx.fillStyle = curC = c; } ctx.fillRect(x, y, w, h); }
function pat(c, t) {
  var k = c + t, pc, g, i;
  if (!PAT[k]) {
    pc = cnv(4, 4); g = pc.getContext('2d'); g.fillStyle = c;
    for (i = 0; i < 16; i++) { if (BAY[i] < t) { g.fillRect(i & 3, i >> 2, 1, 1); } }
    PAT[k] = ctx.createPattern(pc, 'repeat');
  }
  curC = null;
  return PAT[k];
}
function sub(L, x, y, w, h, dx, dy) { ctx.drawImage(sheet(level), L.sx + x, L.sy + y, w, h, dx, dy, w, h); }
function img(L, x, y) { sub(L, 0, 0, L.w, L.h, x, y); }
function blit(L, c, off) { sub(L, rnd(c * L.f) - L.x0, 0, W, L.h, 0, L.t - off); }
function moonY(v) { return sunY + rnd(MA.pow(2 - 2 * v, 3) * (hz - sunY)); } // v 0.5: at the horizon, v 1: up
function cloudX(c, T) { return rnd((c.x + T / 1000 * c.sp) % (W + c.L.w * 2) - c.L.w); }

function drawStars(T, still, n, v) { // stars are written into the sky pixels, none round the moon
  var vis = mn(1, (n - 0.55) / 0.4), my = moonY(v), u = lut(level), d, i, s, lv, a, b, j;
  sheet(level);
  if (!SKI || SKI.width !== SHW || SKI.height !== skyL.h) { SKI = ctx.createImageData(SHW, skyL.h); SKD = new Uint32Array(SKI.data.buffer); }
  d = SKD; d.set(SHD[level].subarray(0, SHW * skyL.h));
  for (i = 0; u[STR] && i < stars.length; i++) {
    s = stars[i]; a = s.x - sunX; b = s.y - my;
    if (s.v > vis || a * a + b * b < 150) { continue; }
    lv = still ? s.l : rnd(1.5 + 1.5 * sin(T * s.w + s.ph)); if (!s.k && lv > 2) { lv = 2; }
    j = s.y * SHW + s.x; d[j] = u[STR + lv];
    if (lv > 2) {
      a = u[STR + 1]; d[j - 1] = d[j + 1] = d[j - SHW] = d[j + SHW] = a;
      if (s.k > 1) { a = u[STR]; d[j - 2] = d[j + 2] = d[j - 2 * SHW] = d[j + 2 * SHW] = a; }
    }
  }
  ctx.putImageData(SKI, 0, 0, 0, 0, W, skyL.h);
}
// v: how far the night has come (0 day, 1 night). The palette changes in 8 steps (n), but during a
// sunset or sunrise (tl) the sun and moon follow the clock smoothly: slowly at first, then faster.
function drawSky(T, still, n) {
  var v = tl ? mn(1, (NOW - tl.t0) / 1400) : n, i, c;
  if (tl && tl.b < tl.a) { v = 1 - v; } // sunrise: the same path backwards
  if (n > 0.55) { drawStars(T, still, n, v); } else { img(skyL, 0, 0); }
  for (i = 0; i < clouds.length; i++) { c = clouds[i]; if (!(n > 0.6 && c.nt)) { img(c.L, cloudX(c, T), c.y); } }
  if (v < 0.5) { // the sun goes down from sunY to the horizon (hz) at v 0.5
    img(sunL[still ? 0 : flr(T / 600) % 2], sunX - 13, sunY + rnd(MA.pow(2 * v, 3) * (hz - sunY)) - 13);
  } else {
    img(moonL, sunX - 14, moonY(v) - 14);
  }
}
function drawShadows(p, T, off) {
  var y0 = m0 + 4, y1 = rt - 5, i, c, w, cx, cy, h, r, hw, k;
  ctx.fillStyle = pat(mix(p.meadow, p.treeDark, 0.55), 8);
  for (i = 0; i < clouds.length; i++) {
    c = clouds[i]; w = c.L.w; k = 1 - c.y / hz; cx = cloudX(c, T) + (w >> 1) - 10; cy = rnd(y0 + k * (y1 - y0)) - off; h = 1 + rnd(2 * k);
    for (r = -h; r <= h; r++) { hw = rnd(w * (0.5 + k * 0.4) * MA.sqrt(1 - r * r / ((h + 1) * (h + 1)))); ctx.fillRect(cx - hw, cy + r, hw * 2, 1); }
  }
}
function drawRiver(p, T, still, n, c, off) {
  var top = rt - off, ep = still ? 0 : flr(T / 400), t = T / 1000, m = flwL.w,
    i, x, y, k, len, L;
  img(watL, 0, top);
  for (i = 0; i < 3; i++) { // far bank in 3 wobbling rows
    sub(medL, c - medL.x0 + (still ? 0 : rnd(sin(T / 520 + i * 1.7))), rt - medL.t - 4 - i, W, 1, 0, top + i);
    ctx.fillStyle = pat(p.water[1], 4 + i * 4); ctx.fillRect(0, top + i, W, 1);
  }
  for (i = 0; i < 2; i++) { k = still ? 0 : rnd(sin(t / (0.9 + i * 0.4) + i * 2) * 1.5); sub(fmL, c - fmL.x0 - k, i, W, 1, 0, top + i); } // foam
  ctx.globalAlpha = 0.4; L = rdL[0]; // reed reflections: every other row, wobbling
  for (i = 0; i < 13; i += 2) { sub(L, c - L.x0 + (still ? 0 : rnd(sin(t * 3 + i))), 15 - i, W, 1, 0, top + 2 + i); }
  ctx.globalAlpha = 1;
  if (n <= 0.25 || n >= 0.75) { // glitter or moon column
    for (y = top + 4; y < H; y += 2) {
      k = (y - top) / dep; len = rnd(3 + k * 5 + (h2(y, ep) > 0.5 ? 2 : 0));
      if (n > 0.5 || h2(y + 7, ep) <= 0.55) { R(sunX - (len >> 1) + (still ? 0 : rnd(sin(y * 0.9 + T / 260))), y, len, 1, p.glint); }
    }
  }
  for (y = 0; y < dep; y += 4) { // flow: 4-row bands, 3 + 9k px/s
    x = ((rnd(still ? 0 : t * (3 + 9 * (y + 2) / dep)) - c) % m + m) % m - 6; k = still ? y : y + (flr(T / 700 + y * 0.31) & 1) * dep;
    sub(flwL, 0, k, m, 4, x, top + y); sub(flwL, 0, k, m, 4, x - m, top + y);
  }
  for (i = 0; i < 10 + (W >> 4); i++) { // glints
    if (h2(i, ep + 99) >= 0.45) { R(i < 10 ? sunX + rnd((h2(i, ep) - 0.5) * 26) : flr(h2(i, ep) * W), top + 3 + flr(h2(i + 50, ep) * (dep - 4)), 1, 1, p.glint); }
  }
  blit(rdL[still ? 0 : flr(T / 800) % 2], c, off); // reeds
}
function drawFlies(p, T, still, off) {
  var t = T / 1000, g = mix(p.firefly, p.meadow, 0.6), i, f, x, y, b;
  for (i = 0; i < flies.length; i++) {
    f = flies[i]; x = rnd(f[0] + sin(t * f[4] + f[5]) * f[2]); y = rnd(f[1] + sin(t * f[4] * 1.7 + f[5]) * f[3]) - off;
    b = still ? i & 1 : sin((T + f[7]) % f[6] / f[6] * PI);
    if (b < 0.25) { continue; }
    if (b > 0.7) { R(x - 1, y, 1, 1, g); R(x + 1, y, 1, 1, g); R(x, y - 1, 1, 1, g); R(x, y + 1, 1, 1, g); }
    R(x, y, 1, 1, p.firefly);
  }
}

// events (at most 2 at once)
var evs = [], cele = null, nextB = 0, nextF = 0, nextS = 0, holdTo = 0, catching = false,
  FLOCK = [0, 0, -5, 3, -9, 6, -5, -3, -9, -6], BOAT = ['    I', '   ICI', '  ICCCI', 'IIIIIIIII', ' ICCCCCI', '  IIIII'];
function mkShoot(t0) { var d = rand() < 0.5 ? 1 : -1; return { k: 's', t0: t0, dur: 700, d: d, x: W * (d > 0 ? 0.1 : 0.4) + rand() * W * 0.5, y: hz * (0.05 + rand() * 0.3) }; }
function drawShoot(e, p) {
  var u = (NOW - e.t0) / 700, x = rnd(e.x + u * 70 * e.d), y = rnd(e.y + u * 28), k;
  if (u >= 0 && u <= 1) { for (k = 8; k >= 0; k--) { R(x - rnd(k * 2.5) * e.d, y - k, 1, 1, p.star[k ? k < 3 ? 2 : k < 6 ? 1 : 0 : 3]); } }
}
function drawEvent(e, p, n, off) {
  var t = NOW - e.t0, i, x, y, u, k, j;
  if (e.k === 'b') { // birds
    for (i = 0; i < e.n; i++) {
      x = rnd(e.x + e.d * t * 0.026 + FLOCK[i * 2] * e.d); y = e.y + FLOCK[i * 2 + 1]; k = flr(t / 170 + i * 0.5) % 2 ? -1 : 1;
      R(x - 2, y + k, 2, 1, p.bird); R(x + 1, y + k, 2, 1, p.bird); R(x, y, 1, 1, p.bird);
    }
  } else if (e.k === 'f') { // fish jump
    y = e.y - off;
    if (t < 220 || t > 860) { j = 2 + rnd((t < 220 ? t / 220 : (t - 860) / 340) * 6); R(e.x - j, y, 2, 1, p.splash); R(e.x + j - 1, y, 2, 1, p.splash); }
    if (t >= 160 && t <= 860) {
      u = (t - 160) / 700; x = rnd(e.x + (u - 0.5) * 14 * e.d); y -= rnd(sin(u * PI) * 9); k = u < 0.36 ? -1 : u > 0.64 ? 1 : 0;
      for (j = -1; j < 3; j++) { R(x + j * e.d, y + rnd(j * k * 0.5), 1, 1, j > 1 ? p.fishDark : p.fish); }
      R(x - 2 * e.d, y - k - 1, 1, 1, p.fishDark); R(x - 2 * e.d, y - k + 1, 1, 1, p.fishDark);
    }
  } else if (e.k === 'o') { // paper boat
    x = rnd(-10 + (W + 20) * t / 8000); y = rt + rnd(dep * 0.4) - off + flr(t / 450) % 2;
    for (j = 0; j < 6; j++) { for (i = 0; i < BOAT[j].length; i++) { k = BOAT[j].charAt(i); if (k !== ' ') { R(x + i, y + j, 1, 1, k === 'I' ? '#14213d' : '#fff3d6'); } } }
    for (i = 1; i < 8; i += 2) { R(x + i, y + 7, 1, 1, '#fff3d6'); }
    if (n > 0.5) { R(x + 4, y, 1, 1, '#ffd24d'); R(x + 4, y + 8, 1, 1, '#ffd24d'); }
  }
}
function spawn(now) {
  var n = level / 8, i, e;
  evs = evs.filter(function (e) { return now - e.t0 <= e.dur; });
  if (cele && now - cele.t0 > cele.dur) { cele = null; }
  if (catching || now < holdTo || cele || evs.length > 1) { return; }
  e = rand() < 0.5 ? 1 : -1;
  if (now > nextS) { if (n >= 0.9) { evs.push(mkShoot(now)); } nextS = now + 7000 + rand() * 9000; } else if (now > nextB) {
    if (n < 0.4) { evs.push({ k: 'b', t0: now, dur: (W + 40) / 0.026, d: e, x: e > 0 ? -12 : W + 12, y: rnd(hz * (0.25 + rand() * 0.4)), n: 3 + flr(rand() * 3) }); }
    nextB = now + 26000;
  } else if (now > nextF) { evs.push({ k: 'f', t0: now, dur: 1200, d: e, x: rnd(W * (0.1 + rand() * 0.8)), y: rt + 5 + rnd(rand() * (dep - 10)) }); nextF = now + 10000 + rand() * 14000; }
}

var level = root.getAttribute('data-theme') === 'dark' ? 8 : 0, tl = null, pan = 0;
function draw(still) { frame(Date.now() % 1e7, still); }
// One frame, back to front: sky (stars, clouds, sun or moon), shooting stars, rainbow, ridge, far
// hills, hills, meadow, cloud shadows by day, river, fireflies at night, birds, fish and the boat.
function frame(T, still) {
  var s = level, p = st(s), n = s / 8, c = rnd(cam), o = [0, 0, 0, 0], i, u;
  if (!still) { for (i = 0; i < 4; i++) { o[i] = mn(16, rnd(sy * PF[i] / P)); } }
  curC = null;
  drawSky(T, still, n);
  for (i = 0; i < evs.length; i++) { if (evs[i].k === 's') { drawShoot(evs[i], p); } }
  if (cele && cele.k === 'r') { u = NOW - cele.t0; ctx.drawImage(cele.rb[u < 250 || u > 3750 ? 0 : u < 500 || u > 3500 ? 1 : 2], 0, 0); }
  blit(ridL, c, o[0]); blit(farL, c, o[1]); blit(hilL, c, o[2]); blit(medL, c, o[3]);
  if (s < 3) { drawShadows(p, T, o[3]); }
  drawRiver(p, T, still, n, c, o[3]);
  if (n >= 0.75) { drawFlies(p, T, still, o[3]); }
  for (i = 0; i < evs.length; i++) { if (evs[i].k !== 's') { drawEvent(evs[i], p, n, o[3]); } }
}

// loop and state
var timer = 0, raf = 0, last = 0, started = false, lastIn = 0, ft = [], nav = navigator,
  low = !!(nav.connection && nav.connection.saveData) || nav.hardwareConcurrency <= 4 || nav.deviceMemory <= 2;
function motionOK() { return !mqR.matches && !root.classList.contains('motion-paused'); }
function canRun() { return (started || !!tl) && motionOK() && !doc.hidden && !mqF.matches; }
function fps() {
  if (low || NOW - lastIn > 60000) { return 6; }
  return pan || (cele && cele.k === 's') || evs.some(function (e) { return e.k !== 'f'; }) ? 24 : 12;
}
// Main loop: wait with setTimeout until the next frame is due (fps(): 6, 12 or 24 a second), then
// draw in one requestAnimationFrame. halt() cancels both; refresh() restarts or draws a still frame.
function due() { // 8 ms early, so the rAF after the timer still gets the due refresh (60 Hz: not 10 fps)
  var t = last + 1000 / fps() - 8;
  if (tl) { t = mn(t, tl.t0 + 175 * (1 + flr((last - tl.t0) / 175))); } // or the next sunset step
  return t;
}
function schedule() {
  if (!timer && !raf && canRun()) { timer = setTimeout(function () { timer = 0; raf = requestAnimationFrame(tick); }, mx(0, due() - pn())); }
}
// Sunset/sunrise: tl walks the 8 palette steps, one every 175 ms (1.4 s); drawSky() moves the sun and
// moon on the same clock. Camera pan: 800 ms from camFrom to camTo with a cubic ease-in-out (slow
// start, slow stop).
function update(now) {
  var u;
  if (tl) {
    u = now - tl.t0;
    level = u >= 1400 ? tl.b : tl.a + (tl.b > tl.a ? 1 : -1) * mn(8, 1 + flr(u / 175));
    if (u >= 1400) { tl = null; }
  }
  if (pan) {
    u = mn(1, (now - pan) / 800); cam = rnd(camFrom + (camTo - camFrom) * (u < 0.5 ? 4 * u * u * u : 1 - MA.pow(2 - 2 * u, 3) / 2));
    if (u >= 1) { pan = 0; cam = camTo; }
  }
  spawn(now);
}
function tick() {
  raf = 0;
  if (!canRun()) { return; }
  var t0 = pn();
  NOW = last = t0; update(t0); draw(false);
  ft.push(pn() - t0); if (ft.length > 120) { ft.shift(); }
  schedule();
}
function halt() { clearTimeout(timer); cancelAnimationFrame(raf); timer = raf = 0; }
function refresh() {
  halt();
  if (canRun()) { tick(); return; }
  if (tl) { level = tl.b; tl = null; }
  if (!motionOK()) { pan = 0; cam = camTo; evs = []; cele = null; }
  NOW = pn();
  if (!doc.hidden) { draw(true); }
}

function on(t, ev, fn, o) { if (t.addEventListener) { t.addEventListener(ev, fn, o); } }
on(doc, 'theme:change', function (e) {
  var d = e.detail || {}, to = d.theme === 'dark' ? 8 : 0;
  if (!tl && d.user === true && to !== level && motionOK() && !doc.hidden) { // time-lapse, step 1 drawn now
    tl = { a: level, b: to, t0: pn() }; level += to > level ? 1 : -1;
    halt(); NOW = last = pn(); draw(false); schedule();
  } else { tl = null; level = to; refresh(); }
});
on(doc, 'motion:change', refresh); on(mqR, 'change', refresh); on(mqF, 'change', refresh);
on(doc, 'visibilitychange', refresh); on(win, 'pageshow', refresh);
on(doc, 'catch:start', function () { catching = true; });
on(doc, 'catch:end', function () { catching = false; holdTo = pn() + 4000; });
on(doc, 'scene:celebrate', function () {
  if (!canRun()) { return; }
  var now = pn(), i;
  if ((tl ? tl.b : level) < 4) { cele = { k: 'r', t0: now, dur: 4000, rb: buildRainbow() }; } else { cele = { k: 's', t0: now, dur: 2400 }; for (i = 0; i < 6; i++) { evs.push(mkShoot(now + i * 340)); } }
  refresh();
});
on(doc, 'scene:boat', function () { if (canRun()) { evs.push({ k: 'o', t0: pn(), dur: 8000 }); refresh(); } });
on(doc, 'i18n:change', function () { var x = sunAt(); if (x !== sunX) { sunX = x; refresh(); } }); // new sign widths
on(win, 'scroll', function () { sy = pageYOffset; lastIn = pn(); }, { passive: true });
['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { on(win, t, function () { lastIn = pn(); }, { passive: true }); });

var rzT = 0;
function resized() {
  var p = pix();
  if (p !== P || ceil(innerWidth / p) !== W || abs(box(scene).height - hpx) > 80) { rebuild(); refresh(); if (started) { warm(1); } }
}
on(win, 'resize', function () { clearTimeout(rzT); rzT = setTimeout(resized, 150); });
(function watchDpr() {
  var m = matchMedia('(resolution: ' + (devicePixelRatio || 1) + 'dppx)'), h = function () { m.removeEventListener('change', h); resized(); watchDpr(); };
  on(m, 'change', h);
})();

// start
try { // pan from the referrer page
  if (/^https?:$/.test(location.protocol) && doc.referrer && motionOK()) {
    el = new URL(doc.referrer); i = OFF[el.pathname.split('/').pop().replace(/\.html$/, '') || 'index'];
    if (el.origin === location.origin && i !== undefined && i !== camTo) { camFrom = cam = i; }
  }
} catch (err) { /* no pan */ }
rebuild();
NOW = pn(); draw(!motionOK());
scene.classList.add('is-live');

function boot() {
  var now = pn(), vt = win.Theme && win.Theme.viewTransition, go = function () { if (camFrom !== camTo) { if (motionOK()) { pan = pn(); } else { cam = camTo; } } refresh(); };
  started = true; lastIn = now; nextB = now + 4000 + rand() * 6000; nextF = now + 5000 + rand() * 8000; nextS = now + 6000 + rand() * 4000;
  if (camFrom !== camTo && vt && vt.finished) { vt.finished.then(go, go); } else { go(); }
  warm(1);
}
// After the start, build the other palette steps' sheets in idle moments, so a sunset or sunrise
// never builds one inside a frame (not on the low-power tier, nor while motion is off).
function warm(i) {
  if (i < 9 && !low && motionOK() && win.requestIdleCallback) {
    requestIdleCallback(function () { sheet(level ? 8 - i : i); warm(i + 1); });
  }
}
function idle() { if (win.requestIdleCallback) { requestIdleCallback(boot, { timeout: 1500 }); } else { setTimeout(boot, 300); } }
if (doc.readyState === 'complete') { idle(); } else { on(win, 'load', idle); }

win.__scene = Object.freeze({
  stats: function () {
    var a = ft.slice().sort(function (x, y) { return x - y; }), l = a.length;
    return { n: l, median: a[l >> 1] || 0, p95: a[flr(l * 0.95)] || 0, max: a[l - 1] || 0, W: W, H: H, P: P, fps: canRun() ? fps() : 0, running: canRun(),
      step: level, cam: cam, events: evs.length };
  }
});
})();
