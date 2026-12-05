/* fishing.js: the "Cast the rod" pond on Home (FR-05, AC-07). A 160x100 pixel river, scaled by a
 * whole number. castState(t) is a pure function: the picture t ms into a cast. castTick() draws it
 * about 30 times a second from one clock; at the burst the paper flies to the slot as a DOM copy
 * (handOff); at the end endCast(), exactly once per cast, shows the card and it unfolds (reveal). */
(function () {
	'use strict';
	var doc = document, root = doc.documentElement, win = window, M = Math, rnd = M.round, flr = M.floor, abs = M.abs, sin = M.sin, cos = M.cos, mn = M.min, mx = M.max, PI = M.PI,
		byId = doc.getElementById.bind(doc), canvas = byId('pond-canvas'), button = byId('cast-btn'), card = byId('fact-card'),
		cardText = byId('fact-text'), cardCount = byId('fact-count'), status = byId('fish-status'), pond = canvas && canvas.closest('.pond');
	if (!pond || !canvas.getContext || !button || !card || !cardText || !cardCount || !status) return;
	var slot = card.parentNode, empty = slot.querySelector('.catch-slot__empty'), ctx = canvas.getContext('2d', { alpha: false }),
		reduce = matchMedia('(prefers-reduced-motion: reduce)'), W = 160, H = 100, WY = 62, buf = mk('canvas'), raf = requestAnimationFrame.bind(win), b; // WY: first water row
	buf.width = W;
	buf.height = H;
	b = buf.getContext('2d');

	// PAL: the valley colours of scene.js, packed as text: PK names them, each PAL string holds the hex
	// values in that order (T = transparent). decode() unpacks them (names ending in a digit, such as
	// sky0..sky5, become arrays) and STEPS blends them into 9 steps, 0 day to 8 night. A colour changed
	// in scene.js must be changed here too.
	// EX: the pond's colours (wood: the --c-wood tokens).
	var PK = 'sky0 sky1 sky2 sky3 sky4 sky5 cloud cloudBody cloudShade mtnLit mtnDark farHill farHillTop snow snowShade hill hillLit tree treeDark trunk meadow meadowLit tuft flowerA flowerB flowerC bankDark water0 water1 water2 water3 water4 water5 flow glint foam refl reed reedTop firefly fish splash star0 star1 star2 star3 milky',
		PAL = {
			day: '5bb8f0 74c6f4 8fd3f7 a9def9 c3e9fb dcf3fc ffffff f1f9ff cfe6f6 a9c6e6 7f9fcc 8ec9a4 a6d8b2 f6fbff d3e3f3 74bf6c 8fd07f 3f9a4f 2e7d3a 6b4420 5fae52 7cc566 3f9a4f ffd24d ff8fb1 ffffff 5c4226 7fcdf2 5fb6e8 4a9fdc 3a89cb 2f78bd 24619d d9f3ff ffffff f4fbff 3f8f6a 2e7d32 7a4a22 T f08a24 e8f8ff T T T T T',
			dusk: '2b2d6e 4c3a86 8a4d96 d46a8c ff9a6b ffc98a ffc2a6 f59aa0 a8628f 8a5f9a 463c74 4a4f7a 5f5f86 ffd2c2 c48aa6 3f5f6a 5c6f6a 2b4652 223a46 3b2a2f 355a5a 4a6a5f 2b4652 e0a05a c46a8a d8b8c8 352a2e d07a8f 9a5a92 6a4a8a 4a3f7e 3a3670 2c2b5e ffb8a0 ffd08a e8b8c0 8a5a8a 2b4652 5a3a3a T c0663a ffc8b8 T T T T T',
			night: '050b20 08112c 0b1738 0f1f46 142a55 1b3766 2a3f70 1d3060 142550 1f3866 13254a 0f2546 18335c 9fb6de 6a84b4 10284a 163259 0b1f3a 081830 0b1830 0e3040 14404f 0a2636 5a6a8a 4a4a7a 7a8ab0 141a28 1b3766 16305e 122a56 0e244c 0b1e42 081836 5b86cf ffe08a 3d5a90 0d2a3c 1f5a43 5a3f34 fff27a 7a8ab0 9fc4ff 4a6299 7f98cf cfe0ff fff6d5 132650'
		},
		EK = 'wood woodLit woodDark rod rodLit reel line bob bobLit paper wet',
		EX = { day: 'b9773c e0a868 6b4420 6b3f1d b9773c 4a5568 14213d e53935 ffffff fffdf5 cdc4ab', night: '5a3f34 7a5a48 2a1d18 d9a066 f0c48f a0aec0 dfe8ff ff5a52 f1f5ff f6ecd2 b9ae93' },
		INK = '#14213d', LABEL = '#8a3b12', GOLD = '#ffd24d', WHITE = '#ffffff';

	function decode(s, keys) { // to { sky: [...], cloud: '#ffffff' }
		var o = {}, ks = keys.split(' ');
		s.split(' ').forEach(function (v, i) {
			var m = ks[i].match(/^(\D+)(\d)$/);
			v = '#' + (v === 'T' ? '00000000' : v);
			if (m) (o[m[1]] = o[m[1]] || [])[+m[2]] = v;
			else o[ks[i]] = v;
		});
		return o;
	}
	function mix(a, c, t) { // transparent: the nearer end wins
		if (a.length > 7 || c.length > 7) return t < 0.5 ? a : c;
		for (var A = parseInt(a.slice(1), 16), B = parseInt(c.slice(1), 16), o = 1, s = 16; s >= 0; s -= 8) o = o << 8 | rnd(lerp(A >> s & 255, B >> s & 255, t));
		return '#' + o.toString(16).slice(1);
	}
	function lerpPal(p, q, t) {
		var o = {}, k;
		for (k in p) o[k] = p[k].map ? p[k].map(function (c, i) { return mix(c, q[k][i], t); }) : mix(p[k], q[k], t);
		return o;
	}
	var STEPS = [], P0 = decode(PAL.day, PK), P4 = decode(PAL.dusk, PK), P8 = decode(PAL.night, PK), E0 = decode(EX.day, EK), E8 = decode(EX.night, EK);
	for (var si = 0, sq, sp, se, sk; si <= 8; si++) {
		sq = si/8;
		sp = sq <= 0.5 ? lerpPal(P0, P4, sq*2) : lerpPal(P4, P8, sq*2 - 1);
		se = lerpPal(E0, E8, sq);
		for (sk in se) sp[sk] = se[sk];
		sp.halfWet = mix(sp.wet, sp.paper, 0.5);
		STEPS.push(sp);
	}

	// Helpers
	function rect(el) { return el.getBoundingClientRect(); }
	function on(t, type, fn, o) { t.addEventListener(type, fn, o); }
	function css(el, k, v) { el.style.setProperty(k, v); }
	function mk(tag, cls) { // cls: an aria-hidden effect node
		var el = doc.createElement(tag);
		if (cls) {
			el.className = cls;
			el.setAttribute('aria-hidden', 'true');
		}
		return el;
	}
	var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
	function bay(x, y) { return BAYER[(y & 3)*4 + (x & 3)]; }
	function hash(n) {
		n = M.imul(n ^ 61, 0x27d4eb2d);
		n = M.imul(n ^ n >>> 15, 0x2c1b3c6d);
		return ((n ^ n >>> 12) >>> 0)/4294967296;
	}
	function clamp01(u) { return u < 0 ? 0 : u > 1 ? 1 : u; }
	function seg(t, a, c) { return clamp01((t - a)/(c - a)); }
	function lerp(a, c, u) { return a + (c - a)*u; }
	function track(k, u) { // piecewise linear keys [[u, value], ...]
		for (var i = 1; i < k.length; i++) if (u <= k[i][0]) return lerp(k[i-1][1], k[i][1], (u - k[i-1][0])/(k[i][0] - k[i-1][0]));
		return k[k.length-1][1];
	}
	function R(x, y, w, h, c) { // c optional: current colour
		if (c) b.fillStyle = c;
		b.fillRect(rnd(x), rnd(y), w, h);
	}
	function D(x, y, c) { // one pixel
		R(x, y, 1, 1, c);
	}
	function line(x0, y0, x1, y1, c) { // Bresenham, whole pixels
		x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
		var dx = abs(x1 - x0), dy = -abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, e2, g = 0;
		for (b.fillStyle = c; g < 300; g++) {
			D(x0, y0);
			if (x0 === x1 && y0 === y1) break;
			e2 = 2*err;
			if (e2 >= dy) { err += dy; x0 += sx; }
			if (e2 <= dx) { err += dx; y0 += sy; }
		}
	}
	function quad(x0, y0, cx, cy, x1, y1, c, from, to) { // part [from, to] of a curve
		for (var i = 0, px, py, u, v, x, y; i <= 16; i++) {
			u = lerp(from, to, i/16);
			v = 1 - u;
			x = v*v*x0 + 2*v*u*cx + u*u*x1;
			y = v*v*y0 + 2*v*u*cy + u*u*y1;
			if (i) line(px, py, x, y, c);
			px = x;
			py = y;
		}
	}
	function ring(cx, cy, r, c) { // a flat ellipse of dots, water only
		b.fillStyle = c;
		for (var n = mx(12, rnd(r*5)), i = 0, y; r >= 1 && i < n; i++) if ((y = cy + sin(i/n*6.283)*r/3) > WY + 0.5) D(cx + cos(i/n*6.283)*r, y);
	}

	// The world (fixed layout)
	var PIVOT = { x: 59, y: 47 }, ROD = 40, REST = -34, DIP = 66, // rod pivot; posts dip in at row DIP
		BOB = { x: 110, y: 67 }, SPOT = { x: 128, y: 64 }, // float at rest; cast spot
		IRIS = [8, 18, 32, 52, 80, 118], RIDGE = 58,
		PEAKS = [[6, 15, 0.7], [34, 23, 0.62], [66, 14, 0.8], [98, 25, 0.58], [128, 16, 0.75], [158, 21, 0.66]],
		POPLARS = [9, 23, 40, 57, 76, 91, 117, 134, 149],
		CLOUDS = [[18, 10, 16, 1.2], [92, 22, 22, 0.7], [138, 7, 12, 1.8]], // x, y, width, art px per second
		REEDS = [[147, 69, 16], [150, 70, 22], [153, 69, 13], [156, 70, 19], [14, 100, 14], [17, 100, 19], [20, 100, 12]],
		FLIES = [[6, 41, 5, 2, 0.2], [21, 45, 6, 3, 1.9], [40, 40, 7, 2, 3.3], [143, 47, 5, 3, 4.6]],
		STARS = [], FLOWS = [];

	function ridgeAt(x) {
		var best = 0, lit = false, pk = PEAKS[0];
		PEAKS.forEach(function (k) {
			var v = k[1] - abs(x - k[0])*k[2];
			if (v > best) { best = v; lit = x >= k[0]; pk = k; }
		});
		return { h: mx(0, rnd(best) - (hash(x*9 + 1) > 0.72 ? 1 : 0)), lit: lit, pk: pk };
	}
	function hillTop(x) { return 52 - rnd(2*(sin(x*0.07 + 1) + 1) + (hash(x*5 + 2) > 0.8 ? 1 : 0)); }
	function bankTop(x) { return x > 32 ? H : rnd(44 + 9*(1 - cos(PI*x/32))); }
	function shoreAt(y) { return y < WY ? 32 : 32 - (y - WY)*0.55 + 2*sin((y - WY)*PI/38); }

	for (var n = 0, x0, y0, k0; STARS.length < 64 && n < 600; n++) {
		x0 = flr(hash(n*3 + 1)*W);
		y0 = 1 + flr(hash(n*7 + 2)*46);
		k0 = hash(n*11 + 5);
		if (y0 <= mn(RIDGE - ridgeAt(x0).h, hillTop(x0) - 10) - 3 && (x0 > 5 || y0 > 5)) {
			STARS.push({ x: x0, y: y0, kind: k0 < 0.07 ? 2 : k0 < 0.27 ? 1 : 0, per: mx(1200, (1600 + hash(n*13 + 7)*3200)/(1 + 0.8*y0/48)), ph: hash(n*17 + 3)*6.283, vis: hash(n*19 + 9) });
		}
	}
	for (n = 0; n < 52; n++) {
		y0 = WY + 3 + flr(hash(n*23 + 4)*35);
		FLOWS.push({ x: hash(n*29 + 6)*W, y: y0, len: 2 + flr(hash(n*31 + 8)*5), ph: hash(n*37)*6.283, hi: hash(n*41 + 1) < 0.38, k: (y0 - WY)/38 });
	}

	// Layers, cached per palette step
	var bgCache = [], fgCache = [];
	function layer(list, i, build) {
		if (!list[i]) {
			var cv = mk('canvas'), keep = b;
			cv.width = W;
			cv.height = H;
			b = cv.getContext('2d');
			build(STEPS[i], i/8);
			b = keep;
			list[i] = cv;
		}
		return list[i];
	}

	function rep(y, h, n) { // copy columns 0..n-1 across the width
		for (; n < W; n *= 2) b.drawImage(b.canvas, 0, y, n, h, n, y, n, h);
	}

	function buildSky(p, q) {
		var x, y, i, y0, y1, c, d;
		for (i = 0; i < 6; i++) { // 6 bands dithered over 4 rows
			y0 = rnd(i*56/6);
			y1 = i === 5 ? H : rnd((i + 1)*56/6);
			R(0, y0, W, y1 - y0, p.sky[i]);
			if (i < 5) {
				for (y = y1 - 4, b.fillStyle = p.sky[i+1]; y < y1; y++) for (x = 0; x < 4; x++) if (bay(x, y) < (y - y1 + 5)*3.2) D(x, y);
				rep(y1 - 4, 4, 4);
			}
		}
		for (x = 0; q >= 0.6 && x < W; x++) { // the Milky Way
			c = 7 + x*0.22;
			for (y = mx(4, flr(c - 7)); y <= c + 7 && y < 52; y++) {
				d = abs(y - c);
				if (bay(x, y) < (d < 3 ? 7 : d < 6 ? 3 : 0) && hash(x*131 + y*7) > 0.12) D(x, y, d < 2 && hash(x*7 + y*3) > 0.9 ? p.star[0] : p.milky);
			}
		}
	}

	function buildBg(p, q) {
		var x, y, t, m, cap, w, y0, y1;
		buildSky(p, q);
		for (x = 0; x < W; x++) { // snowy ridge, lit from the right
			m = ridgeAt(x);
			t = RIDGE - m.h;
			R(x, t, 1, m.h + 3, m.lit ? p.mtnLit : p.mtnDark);
			cap = RIDGE - m.pk[1] + rnd(m.pk[1]*0.32) + rnd(hash((x >> 1)*3 + 7)*2) - 1;
			if (m.pk[1] >= 18 && t < cap) R(x, t, 1, cap - t, m.lit ? p.snow : p.snowShade);
		}
		for (x = 0, b.fillStyle = p.farHill; x < W; x++) R(x, hillTop(x), 1, 61 - hillTop(x)); // far hills
		for (x = 0, b.fillStyle = p.farHillTop; x < W; x++) D(x, hillTop(x));
		POPLARS.forEach(function (px) {
			var tt = hillTop(px + 1);
			R(px, tt - 8, 3, 8, p.tree);
			R(px + 1, tt - 10, 1, 2);
			R(px + 2, tt - 7, 1, 7, p.treeDark);
			D(px + 1, tt, p.trunk);
		});
		R(0, 59, W, 2, p.hill); // the far bank
		D(0, 59, p.hillLit);
		D(3, 59);
		rep(59, 1, 4);
		R(0, 61, W, 1, p.bankDark);
		for (w = 0; w < 6; w++) { // 6 water bands
			y0 = WY + rnd(w*38/6);
			y1 = WY + rnd((w + 1)*38/6);
			R(0, y0, W, y1 - y0, p.water[w]);
			if (w) {
				D(y0 & 1, y0, p.water[w-1]);
				rep(y0, 1, 2);
			}
		}
		for (x = 0, b.fillStyle = p.foam; x < W; x++) if (hash(x*5) > 0.58) D(x, WY); // foam at the waterline
		for (y = 0; y < 3; y++) { // the far bank mirrored
			for (x = 0, b.fillStyle = p.refl; x < 4; x++) if (bay(x, WY + 1 + y) < 12 - y*4) D(x, WY + 1 + y);
			rep(WY + 1 + y, 1, 4);
		}
		b.globalAlpha = 0.4; // reflections: near bank, posts, deck
		for (y = WY + 1, b.fillStyle = p.treeDark; y < H; y++) R(shoreAt(y) - 2, y, 4 + (y & 1), 1);
		b.fillStyle = p.woodDark;
		[32, 45, 58].forEach(function (px) {
			for (y = DIP + 1; y < DIP + 11; y++) if ((y + px)%5) R(px + (y >> 1 & 1), y, 2, 1);
		});
		for (y = DIP + 11; y < DIP + 14; y++) for (x = 12; x < 64; x++) if (hash(x*7 + y*131) > (y < DIP + 13 ? 0.12 : 0.6)) D(x, y);
		b.globalAlpha = 1;
	}

	function buildFg(p) {
		var x, y, top, e, k, c, a, i, cols = {};
		function put(c, px, py) { (cols[c] = cols[c] || []).push(px, py); } // batched by colour
		for (x = 0; x <= 32; x++) { // the grass bank: lit crest, darker front, wet edge
			top = bankTop(x);
			for (y = top; y < H && x <= (e = shoreAt(y)); y++) {
				k = bay(x, y);
				put(y >= WY && x > e - 2 ? (x > e - 1 ? p.bankDark : p.tuft) : y - top < 3 && (y === top || k < 8) ? p.meadowLit : k < (y - 73)*4 ? p.tuft : p.meadow, x, y);
			}
			if (hash(x*13 + 1) > 0.55 && x < 31) put(p.tuft, x, top - 1);
		}
		[[3, p.flowerA], [8, p.flowerB], [12, p.flowerC], [19, p.flowerA]].forEach(function (f) {
			put(f[1], f[0], bankTop(f[0]) - 2);
			put(p.tuft, f[0], bankTop(f[0]) - 1);
		});
		for (c in cols) for (b.fillStyle = c, a = cols[c], i = 0; i < a.length; i += 2) b.fillRect(a[i], a[i+1], 1, 1);
		for (i = 0; i < 44; i++) { // grass strokes
			x = flr(hash(i*7 + 3)*30);
			y = bankTop(x) + 4 + flr(hash(i*11 + 5)*40);
			if (y < 98 && x < shoreAt(y + 1) - 2 && abs(y - 75) > 2) R(x, y, 1, 2, y < 75 ? p.tuft : p.meadow);
		}
		[32, 45, 58].forEach(function (px) { // posts down to the water
			R(px, 57, 2, DIP - 57, p.wood);
			R(px, 57, 1, DIP - 57, p.woodDark);
			D(px - 1, DIP, p.foam);
			D(px + 2, DIP);
		});
		R(12, 53, 52, 1, p.woodLit); // the deck: flat wood bands
		R(12, 54, 52, 2, p.wood);
		R(12, 56, 52, 1, p.woodDark);
		R(58, 46, 2, 7, p.wood); // the end post holds the rod
		R(58, 46, 1, 7, p.woodDark);
		R(58, 45, 2, 1, p.woodLit);
	}

	// Live drawing (a: ambient ms)
	function stars(p, q, a, still) {
		var vis = (q - 0.55)/0.4, lv = [[], [], [], []];
		STARS.forEach(function (s, i) {
			if (s.vis > vis) return;
			var l = mx(0, mn(s.kind ? 3 : 2, still ? 1 + i%3 : rnd(1.5 + 1.5*sin(a/s.per*6.283 + s.ph)))), x = s.x, y = s.y;
			lv[l].push(x, y);
			if (s.kind && l === 3) { // bright stars grow arms
				lv[1].push(x - 1, y, x + 1, y, x, y - 1, x, y + 1);
				if (s.kind === 2) lv[0].push(x - 2, y, x + 2, y, x, y - 2, x, y + 2);
			}
		});
		lv.forEach(function (list, j) {
			b.fillStyle = p.star[j];
			for (var k = 0; k < list.length; k += 2) D(list[k], list[k+1]);
		});
	}

	function clouds(p, q, a, still) {
		CLOUDS.forEach(function (c, i) {
			var w = c[2], y = c[1], x = rnd(still ? c[0] : (c[0] + a/1000*c[3])%(W + 44) - 22);
			if (q > 0.6 && i !== 1) return;
			R(x + 3, y, w - 8, 2, p.cloud);
			R(x + rnd(w*0.55), y - 2, rnd(w*0.25), 2);
			R(x + 1, y + 2, w - 3, 3, p.cloudBody);
			R(x, y + 5, w, 2);
			R(x + 1, y + 7, w - 2, 1, p.cloudShade);
		});
	}

	function water(p, a, still) {
		var y, r, wb, len, tt = a/1000, g = still ? 7 : flr(a/400), k, bg = bgCache[step];
		for (r = 0; r < 16 && !still; r++) if ((wb = rnd(sin(a/500 + r*1.7)))) { // the mirrored rows wobble
			k = r < 3 ? 0 : 12; // the far bank, then the jetty
			y = r < 3 ? WY + 1 + r : DIP - 2 + r;
			b.drawImage(bg, k, y, W - k*8, 1, k + wb, y, W - k*8, 1);
		}
		for (y = WY + 2; y < H; y += 2) { // the sun or moon column
			len = rnd(7 - (y - WY)/38*3 + (hash(y*13 + g) > 0.5 ? 2 : 0));
			R(colX - (len >> 1) + (still ? 0 : rnd(sin(y*0.9 + a/260)*1.5)), y, len, 1, (y >> 1) & 1 ? p.glint : p.flow);
		}
		FLOWS.forEach(function (f) { // flow lines: 3 + 9k px/s (k = 0 far, 1 near)
			R(still ? f.x : (f.x + tt*(3 + 9*f.k))%(W + 10) - 5, f.y, mx(1, f.len + (still ? 0 : rnd(sin(tt*2 + f.ph)))), 1, f.hi ? p.flow : p.water[1]);
		});
		for (k = 0; k < 9; k++) if (hash(k*5 + g*17) > 0.45) D(colX + (hash(k*41 + g*3) - 0.5)*26, WY + 3 + flr(hash(k*7 + g*11)*34), p.glint); // glints, re-rolled every 400 ms
	}

	function reeds(p, a, still) {
		REEDS.forEach(function (r, i) {
			var top = r[1] - r[2], sw = still ? 0 : (flr(a/800) + i)%2;
			R(r[0], top + 3, 1, r[2] - 3, p.reed);
			R(r[0] + sw, top - 1, 1, 4);
			R(r[0] + sw, top + 1, 2, 4, p.reedTop);
		});
	}

	function flies(p, a, still) {
		FLIES.forEach(function (f, i) {
			var per = 2400 + i*700, on = still ? 1 : sin((a + f[4]*1000)%per/per*PI),
				x = rnd(f[0] + (still ? 0 : sin(a/2860 + f[4])*f[2])), y = rnd(f[1] + (still ? 0 : sin(a/1670 + f[4])*f[3]));
			if (on > 0.7) {
				R(x - 1, y, 3, 1, mix(p.firefly, p.meadow, 0.6));
				R(x, y - 1, 1, 3);
			}
			if (on > 0.25) D(x, y, p.firefly);
		});
	}

	function rodTip(a, bend) {
		var r = (a + bend*1.5)*PI/180;
		return { x: PIVOT.x + ROD*cos(r), y: PIVOT.y + ROD*sin(r) };
	}

	function drawRod(p, a, bend) {
		var r = a*PI/180, cs = cos(r), sn = sin(r), tip = rodTip(a, bend), X = PIVOT.x, Y = PIVOT.y, mX = (X + tip.x)/2 - sn*bend, mY = (Y + tip.y)/2 + cs*bend;
		line(X - 6*cs, Y - 6*sn, X, Y, p.rod); // handle and reel
		line(X - 6*cs, Y - 6*sn + 1, X, Y + 1, p.rod);
		R(X - 4*cs - 1 - sn, Y - 4*sn + cs, 3, 3, p.reel);
		quad(X, Y, mX, mY, tip.x, tip.y, p.rod, 0, 1);
		quad(X, Y + 1, mX, mY + 1, tip.x, tip.y + 1, p.rod, 0, 0.45);
		quad(X, Y - 1, mX, mY - 1, tip.x, tip.y - 1, p.rodLit, 0.06, 0.3);
		R(X - 1, Y, 3, 2, p.woodDark); // the holder's clamp
		return tip;
	}

	function drawLine(p, tip, x, y, taut, sag) {
		if (taut) line(tip.x, tip.y, x, y, p.line);
		else if (y > tip.y + 4) quad(tip.x, tip.y, lerp(tip.x, x, 0.28), lerp(tip.y, y, 0.82), x, y, p.line, 0, 1); // hanging from the tip
		else quad(tip.x, tip.y, (tip.x + x)/2, mx(tip.y, y) + sag, x, y, p.line, 0, 1);
	}

	function float(p, x, y, air, sunk) {
		x = rnd(x);
		y = rnd(y);
		if (air) { // the whole float, its bottom at y
			D(x, y - 5, p.line);
			R(x - 1, y - 4, 3, 2, p.bob);
			R(x - 1, y - 2, 3, 2, p.bobLit);
			D(x, y);
			return;
		}
		[p.line, p.bob, p.bob, p.bobLit].forEach(function (c, i) { // afloat: the waterline is row y
			if (i + sunk < 4) R(i ? x - 1 : x, y - 4 + i + sunk, i ? 3 : 1, 1, c);
		});
		D(x - 2, y, p.foam);
		D(x + 2, y);
	}

	var PAPER = [[6, 8], [9, 11], [12, 14]]; // folded, half open, open
	function paperBox(pp) {
		var w = PAPER[pp.stage][0];
		return { x: rnd(pp.x - w/2), y: rnd(pp.y), w: w, h: PAPER[pp.stage][1] };
	}
	function drawPaper(p, pp) {
		var r = paperBox(pp), x = r.x, y = r.y, w = r.w, h = r.h, i;
		R(x, y, w, h, INK);
		R(x + 1, y + 1, w - 2, h - 2, pp.wet >= 1 ? p.wet : pp.wet > 0 ? p.halfWet : p.paper);
		if (pp.stage === 0) {
			R(x + 2, y + 3, 2, 1, INK);
			D(x + 2, y + 5);
			R(x + w - 2, y + 1, 1, h - 2, p.wet);
		} else if (pp.stage === 1) {
			R(x + (w >> 1), y + 1, 1, h - 2, p.halfWet);
			for (i = 0; i < 3; i++) R(x + 2, y + 3 + i*2, i === 1 ? 2 : 3, 1, INK);
		} else {
			R(x + 2, y + 2, 4, 1, LABEL);
			for (i = 0; i < 4; i++) R(x + 2, y + 5 + i*2, [8, 7, 8, 5][i], 1, INK);
		}
		D(pp.x, y, INK); // the hook hole
	}

	function sparkle(x, y, f) { // 4 frames: dot, plus, big plus, cross
		x = rnd(x);
		y = rnd(y);
		if (f === 3) return [-1, 1].forEach(function (o) { D(x + o, y - 1, GOLD); D(x + o, y + 1); });
		if (f === 2) {
			R(x - 2, y, 5, 1, GOLD);
			R(x, y - 2, 1, 5);
		}
		if (f) {
			R(x - 1, y, 3, 1, f === 2 ? WHITE : GOLD);
			R(x, y - 1, 1, 3);
		}
		D(x, y, WHITE);
	}

	// The cast, in ms from the click. Each number is the END of a phase: wind (wind-up), whip (the float
	// flies), splash, wait, bite (two nibbles until strike, then the "!"), pull (the float is dragged
	// under until crown; from crown a crown of water splashes up and the paper rises), burst (rays, the
	// paper opens). From burst to total the paper flies to the slot (handOff); at total castTick()
	// calls endCast(). full: the first cast, 2.9 s; quick: from the 2nd cast on, 2.2 s.
	var CUTS = {
			full: { wind: 180, whip: 640, splash: 920, wait: 1500, strike: 1760, bite: 1850, crown: 1900, pull: 2400, burst: 2600, total: 2900 },
			quick: { wind: 120, whip: 440, splash: 640, wait: 960, strike: 1180, bite: 1240, crown: 1280, pull: 1700, burst: 1900, total: 2200 }
		},
		WHIP_A = [[0, -64], [0.12, -40], [0.22, -14], [0.36, -32], [0.5, -24], [0.66, -29], [1, -28]], // rod angle and bend keys
		WHIP_B = [[0, -3], [0.12, -4], [0.22, 3], [0.36, -1], [0.5, 1], [0.66, 0], [1, 0]],
		PULL_A = [[0, -25], [0.18, -66], [0.34, -55], [0.5, -61], [0.68, -58], [1, -59]],
		PULL_B = [[0, 4], [0.18, -3], [0.34, 2], [0.5, -1], [0.68, 0], [1, 0]],
		BACK_A = [[0, -59], [0.4, -29], [0.65, -37], [0.85, -33], [1, -34]],
		BACK_B = [[0, 0], [0.4, 2], [0.65, -1], [1, 0]],
		CROWN = [4, 8, 12, 12, 10, 7, 4, 2], // the crown column, every 30 ms
		RELEASE = rodTip(track(WHIP_A, 0.16), track(WHIP_B, 0.16)), HANG = rodTip(-59, 0),
		STILL_T = CUTS.full.pull + 160; // the still catch (reduced motion)

	function base() {
		return { a: REST, bend: 0, bx: BOB.x, by: BOB.y, air: false, sunk: 0, taut: false, sag: 3, paper: null, drops: [], rings: [], crown: 0, dots: 0, bang: 0, fish: null, rays: -1, trail: null, iris: 0 };
	}
	function rod(s, a, bend) { // set the rod, return its tip
		s.a = a;
		s.bend = bend || 0;
		return rodTip(a, s.bend);
	}
	function bob(s, x, y) {
		s.bx = x;
		s.by = y;
	}
	function splash(s, x0, y0, e, n, power) { // droplets with gravity
		for (var i = 0, tt = e/1000, ang, v, y; i < n; i++) {
			ang = (-160 + i*140/(n - 1))*PI/180;
			v = (40 + i%3*14)*(power || 1);
			y = y0 + sin(ang)*v*tt + 300*tt*tt;
			if (y < y0) s.drops.push(x0 + cos(ang)*v*tt, y);
		}
	}
	function rings(s, x, y) { // rings of radii ... at (x, y)
		for (var i = 3; i < arguments.length; i++) s.rings.push(x, y + 1, arguments[i]);
	}
	function arc(f) { // the float's flight
		f = clamp01(f);
		return { x: lerp(RELEASE.x, SPOT.x, f), y: lerp(RELEASE.y, SPOT.y, f) - 110*f*(1 - f) };
	}

	function idleState(a, still) { // bob 1 px every 600 ms, a ripple now and then
		var s = base();
		if (!still) {
			s.by += flr(a/600)%2;
			if (a%4600 < 1000) rings(s, BOB.x, BOB.y, 2 + a%4600/125);
		}
		return s;
	}

	function heroState(e, a, still) { // the iris opens, the float drops in
		var s = idleState(a, still), tip = rodTip(REST, 0), u = clamp01((e - 380)/180), v = (e - 560)/600;
		s.iris = e < 360 ? IRIS[flr(e/60)] : 0;
		s.rings = [];
		if (e < 560) {
			bob(s, lerp(tip.x + 1, BOB.x, u), lerp(tip.y + 9, BOB.y, u*u));
			s.air = true;
			s.taut = !u;
		} else {
			s.by = BOB.y;
			rings(s, BOB.x, BOB.y, 2 + v*9, v*9 - 4);
		}
		return s;
	}

	function castState(t, c, flew) {
		var s = base(), X = SPOT.x, Y = SPOT.y, u, e, tip, v, k, px, py;
		if (t < c.wind) { // wind-up: the rod pulls back in 3 steps
			k = mn(2, flr(t/c.wind*3));
			tip = rod(s, -44 - 10*k, -1 - k);
			v = [0.22, 0.6, 1][k];
			bob(s, lerp(BOB.x, tip.x - 4, v), lerp(BOB.y - 2, tip.y + 6, v));
			s.air = s.taut = true;
			rings(s, BOB.x, BOB.y, 3 + k*2);
			splash(s, BOB.x, BOB.y, t, 5);
		} else if (t < c.whip) { // whip: the float flies with a trail
			u = seg(t, c.wind, c.whip);
			tip = rod(s, track(WHIP_A, u), track(WHIP_B, u));
			s.air = true;
			if (u < 0.16) {
				bob(s, tip.x - 4 + 25*u, tip.y + 6 - 30*u);
				s.taut = true;
			} else {
				v = (u - 0.16)/0.84;
				k = arc(v);
				bob(s, k.x, k.y);
				s.trail = [arc(v - 0.05), arc(v - 0.1)];
				s.sag = 2;
			}
		} else if (t < c.splash) { // splash: a 2-frame freeze, droplets, rings
			e = t - c.whip - 67;
			v = e/(c.splash - c.whip - 67);
			rod(s, -28);
			bob(s, X, Y);
			s.sag = 5;
			s.sunk = e < 0 ? 1 : v < 0.2 ? 2 : v < 0.45 ? 0 : v < 0.7 ? 1 : 0;
			if (e >= 0) {
				splash(s, X, Y, e, 10);
				rings(s, X, Y, 2 + 10*v, 10*v - 4);
			}
		} else if (t < c.wait) { // wait: "...", a fish shadow circles
			e = t - c.splash;
			u = e/1150*6.283 + 1.2;
			rod(s, -28);
			bob(s, X, Y + flr(t/240)%2);
			s.sag = 6;
			s.dots = 1 + flr(e/120)%3;
			s.fish = { x: X + cos(u)*10, y: Y + 6 + sin(u)*2.5, d: sin(u) > 0 ? 1 : -1 };
			rings(s, X, Y, 3 + e%760/152);
		} else if (t < c.bite) { // bite: two nibbles, then the strike ("!")
			e = t - c.wait;
			v = c.strike - c.wait;
			bob(s, X, Y);
			s.sag = 4;
			if (t < c.strike) {
				k = (e > v*0.18 && e < v*0.36) || (e > v*0.56 && e < v*0.74);
				rod(s, k ? -27 : -28);
				s.sunk = k ? 1 : 0;
				s.fish = { x: X + 3, y: Y + 5, d: -1 };
				if (k) rings(s, X, Y, 4);
			} else {
				e = t - c.strike;
				k = e < 67;
				rod(s, k ? -20 : -23, k ? 6 : 4);
				s.bang = k ? 2 : 1;
				s.shake = k;
				s.sunk = k ? 2 : 3;
				s.taut = true;
				rings(s, X, Y, 3 + e/25, e/25 - 3);
			}
		} else if (t < c.pull) { // pull: the wet paper rises, swinging, dripping
			u = seg(t, c.bite, c.pull);
			tip = rod(s, track(PULL_A, u), track(PULL_B, u));
			s.taut = true;
			if (t < c.crown) {
				bob(s, X, Y);
				s.sunk = 3;
				s.bang = 1;
				rings(s, X, Y, 6 + (t - c.bite)/20);
			} else {
				e = t - c.crown;
				v = 1 - M.pow(1 - seg(t, c.crown, c.pull - 60), 2);
				px = lerp(X, tip.x + 1, v) + 3*M.exp(-e/300)*sin(6.283*e/260)*v;
				py = lerp(WY - 2, tip.y + 8, v);
				s.paper = { x: px, y: py, stage: 0, wet: v < 0.65 ? 1 : 0.5 };
				bob(s, px, py - 1);
				s.air = true;
				s.crown = CROWN[flr(e/30)] || 0;
				s.shake = e < 60;
				if (e < 360) splash(s, X, WY, e, 12, 1.3);
				for (k = 0; k < 3; k++) if ((v = py + 9 + (e/40 + k*5)%13) < WY) s.drops.push(px - 2 + k*2, v);
				rings(s, X, Y, 5 + e/18, e/18 - 3);
			}
		} else if (t < c.burst) { // burst: rays and sparkles; the paper opens
			e = t - c.pull;
			rod(s, -59);
			s.taut = s.air = true;
			s.paper = { x: HANG.x + 1, y: HANG.y + 8, stage: e < 67 ? 0 : e < 133 ? 1 : 2, wet: e < 67 ? 0.5 : 0 };
			bob(s, HANG.x + 1, HANG.y + 7);
			s.rays = flr(e/80);
			s.halo = 7 + e/12;
		} else { // hand-off: the rod settles, the float drops back
			u = seg(t, c.burst, c.total);
			tip = rod(s, track(BACK_A, u), track(BACK_B, u));
			v = seg(u, 0.1, 0.78);
			s.air = true;
			if (flew) {
				bob(s, lerp(HANG.x + 1, BOB.x, v), lerp(HANG.y + 7, BOB.y, v*v));
				s.air = v < 1;
				s.sag = 2;
				if (v >= 1) rings(s, BOB.x, BOB.y, 2 + (u - 0.78)*32);
			} else { // no flight: the paper stays on the hook
				s.paper = { x: tip.x + 1, y: tip.y + 8, stage: 2, wet: 0 };
				bob(s, tip.x + 1, tip.y + 7);
				s.taut = true;
			}
		}
		return s;
	}

	// The frame
	var step = root.getAttribute('data-theme') === 'dark' ? 8 : 0, // palette step 0..8
		scale = 0, colX = 128, cast = null, // cast: the running cast, its once-token
		running = false, shownT = null, started = false, visible = true,
		loopOn = false, loopTimer = 0, loopRaf = 0, hero = null, heroDone = false, tl = 0;

	function motionOK() { return !reduce.matches; }
	function paused() { return root.classList.contains('motion-paused'); }
	function effectsOK() { return motionOK() && !paused(); }
	function heroWaiting() { return !heroDone && !running && effectsOK() && !root.classList.contains('is-vt'); }

	function paint(t) {
		var p = STEPS[step], q = step/8, still = !effectsOK(), a = still ? 4200 : Date.now()%1e7, X = SPOT.x, s, i, j, tip, he, f, cr;
		if (t !== null) s = castState(t, cast ? cast.cut : CUTS.full, !!(cast && cast.flew));
		else if (hero || heroWaiting()) {
			he = hero ? performance.now() - hero.t0 : 0;
			if (he > 1160) hero = null;
			s = heroState(he, a, still);
		} else s = idleState(a, still);
		b.drawImage(layer(bgCache, step, buildBg), 0, 0);
		if (q > 0.55) stars(p, q, a, still);
		clouds(p, q, a, still);
		water(p, a, still);
		if ((f = s.fish)) { // a dithered fish shadow
			b.fillStyle = p.water[5];
			for (i = -4; i <= 4; i++) for (j = -1; j <= 1; j++) if (!j || (abs(i) < 3 && (i + j) & 1)) D(f.x + i*f.d, f.y + j);
			R(f.x - 6*f.d, f.y - 1, 1, 3);
			D(f.x + 4*f.d, f.y, p.fish);
		}
		for (i = 0; i < s.rings.length; i += 3) ring(s.rings[i], s.rings[i+1], s.rings[i+2], p.flow);
		b.drawImage(layer(fgCache, step, buildFg), 0, 0);
		reeds(p, a, still);
		if (q >= 0.75) flies(p, a, still);
		tip = drawRod(p, s.a, s.bend);
		if (s.trail) {
			D(s.trail[0].x, s.trail[0].y, p.foam);
			D(s.trail[1].x, s.trail[1].y, p.flow);
		}
		for (i = 0; s.rays >= 0 && !still && i < 8; i++) { // 8 rays, 15 degrees on every 80 ms
			f = (i*45 + s.rays*15)*PI/180;
			j = (i%2 ? 13 : 18) + s.rays%2;
			line(s.paper.x + cos(f)*9, s.paper.y + 7 + sin(f)*9, s.paper.x + cos(f)*j, s.paper.y + 7 + sin(f)*j, i%2 ? WHITE : GOLD);
		}
		for (i = 0; s.halo && !still && i < 30; i++) if (i%3) { // a halo ring pops outward
			f = i*PI/15;
			D(s.paper.x + cos(f)*s.halo, s.paper.y + 7 + sin(f)*s.halo*0.9, s.halo > 18 ? WHITE : GOLD);
		}
		if (s.paper) {
			drawLine(p, tip, s.bx, s.by - 5, true);
			float(p, s.bx, s.by, true);
			drawPaper(p, s.paper);
		} else if (s.sunk > 2) { // the float pulled under
			drawLine(p, tip, s.bx, s.by + 1, true);
			D(s.bx, s.by + 1, p.bob);
		} else {
			drawLine(p, tip, s.bx, s.by - (s.air ? 5 : 4) + s.sunk, s.taut, s.sag);
			float(p, s.bx, s.by, s.air, s.sunk);
		}
		for (i = 0; i < s.drops.length; i += 2) D(s.drops[i], s.drops[i+1], p.splash);
		if ((cr = s.crown)) { // the crown where the paper breaks the surface
			R(X - 1, WY - cr, 3, cr, p.splash);
			R(X - 3, WY - (cr >> 1), 1, cr >> 1);
			R(X + 3, WY - (cr >> 1), 1, cr >> 1);
			D(X - 5, WY - (cr >> 2) - 2);
			D(X + 5, WY - (cr >> 2) - 2);
			D(X, WY - cr - 2);
			R(X - 4, WY - 1, 9, 1, p.foam);
		}
		for (i = 0; i < s.dots; i++) R(s.bx - 5 + i*4, s.by - 12, 2, 2, p.line);
		if (s.bang) { // the "!" of the strike
			j = SPOT.y - 19 - (s.bang - 1)*2;
			R(X - 2, j - 1, 5, 11, INK);
			R(X - 1, j, 3, 6, GOLD);
			R(X - 1, j, 1, 2, WHITE);
			R(X - 1, j + 7, 3, 2, GOLD);
		}
		for (i = 0; s.rays >= 0 && !still && i < 6; i++) {
			f = [[-13, -7], [12, -10], [-10, 11], [14, 8], [1, -15], [-16, 2]][i];
			sparkle(s.paper.x + f[0], s.paper.y + 7 + f[1], (s.rays + i)%4);
		}
		R(0, 0, 3, 3, p.sky[0]); // art px (0-2, 0-2): plain top sky
		if (s.iris) iris(s.iris);
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(buf, 0, s.shake && !still ? (flr(t/34)%2*2 - 1)*scale : 0, canvas.width, canvas.height);
	}

	function iris(r) { // a dark iris, tinted by the sky so a theme change shows
		for (var y = 0, c = mix(STEPS[step].sky[0], INK, 0.75), d, hw; y < H; y++) {
			d = r*r - (y - BOB.y + 4)*(y - BOB.y + 4);
			hw = d > 0 ? flr(M.sqrt(d)) : -W;
			R(0, y, BOB.x - hw, 1, c);
			R(BOB.x + hw + 1, y, W, 1);
		}
	}

	var draw = paint; // for finish()
	function repaint() {
		paint(cast ? performance.now() - cast.t0 : shownT);
	}

	// Size, idle loop, theme
	function place() { // the sun or moon column under the valley's sun: the x of scene.js sunAt(), in CSS px
		var r = rect(canvas), ls = innerWidth >= 768 && doc.querySelector('.nav-list li:last-child a'), sx = 0.8*innerWidth;
		if (ls) sx = mn(innerWidth - 56, mx(sx, rect(ls).right + 56)); // 56 = the sign's 4 px shadow + 13 valley px of 4 px
		colX = mx(60, mn(150, rnd((sx - r.left)/(r.width || W)*W)));
		return r;
	}

	function resize() {
		var cssW = place().width || W, k = mx(M.ceil(cssW/W), mn(8, M.ceil(cssW*devicePixelRatio/W)));
		if (k !== scale) {
			scale = k;
			canvas.width = W*k;
			canvas.height = H*k;
		}
		repaint();
	}

	function tick() { // 12 fps (30 in the iris): a timer, then one rAF
		loopRaf = 0;
		if (!loopOn) return;
		paint(shownT);
		loopTimer = setTimeout(function () { loopRaf = raf(tick); }, hero ? 25 : 75); // 8 ms early, as in scene.js due()
	}

	function stopLoop() {
		loopOn = false;
		clearTimeout(loopTimer);
		cancelAnimationFrame(loopRaf);
		loopRaf = 0;
	}

	function refresh() { // start or stop the loop (stop: a still frame)
		if (running) return;
		if (!heroWaiting()) heroDone = true; // the iris only if nothing stopped it
		if (started && effectsOK() && !doc.hidden && visible) {
			if (loopOn) return;
			loopOn = true;
			shownT = null;
			if (!heroDone) {
				heroDone = true;
				hero = { t0: performance.now() };
			}
			loopRaf = raf(tick);
		} else {
			stopLoop();
			hero = null;
			paint(shownT);
		}
	}

	on(doc, 'theme:change', function (e) {
		var d = e.detail || {}, target = (d.theme || root.getAttribute('data-theme')) === 'dark' ? 8 : 0, dir = target > step ? 1 : -1;
		if (tl) { // a change mid time-lapse jumps
			clearInterval(tl);
			tl = 0;
			step = target;
		} else if (d.user === true && effectsOK() && visible && !doc.hidden && target !== step) {
			step += dir; // sunset or sunrise: 8 x 175 ms, step 1 drawn now
			tl = setInterval(function () {
				step += dir;
				if (step === target) {
					clearInterval(tl);
					tl = 0;
				}
				repaint();
			}, 175);
		} else step = target;
		repaint();
	});

	// Fact card, slot, catch line
	var facts = Object.keys((win.TRANSLATIONS && win.TRANSLATIONS.en) || {}).filter(function (k) {
			return /^fish\.fact\d+$/.test(k);
		}).sort(function (x, y) { return x.slice(9) - y.slice(9); }),
		factIndex = -1, caught = 0, casts = 0, papers = [], line8, revealTimer = 0, dryTimer = 0, bursts = [];

	function tr(key) {
		return win.I18N ? win.I18N.t(key) : null;
	}

	if (facts.length) { // the catch line: one paper per fact
		line8 = mk('div', 'catch-line');
		facts.forEach(function (k, i) {
			var el = mk('span', 'catch-line__paper');
			css(el, '--i', i);
			line8.appendChild(el);
			papers.push(el);
		});
		button.parentNode.appendChild(line8);
	}

	function renderFact() {
		if (factIndex < 0) return;
		cardText.textContent = tr(facts[factIndex]) || '';
		cardCount.textContent = (factIndex + 1) + ' / ' + facts.length;
	}

	function announce(text) {
		status.textContent = '';
		window.setTimeout(function () {
			status.textContent = text;
		}, 60);
	}

	function reveal() { // unfold, then dry; sparks only when not paused
		clearTimeout(revealTimer);
		clearTimeout(dryTimer);
		card.classList.remove('is-unfolding', 'is-drying');
		void card.offsetWidth; // restart the CSS animations
		card.classList.add('is-unfolding');
		if (effectsOK()) raf(sparks);
		revealTimer = setTimeout(function () {
			card.classList.remove('is-unfolding');
			card.classList.add('is-drying');
			dryTimer = setTimeout(function () { card.classList.remove('is-drying'); }, 950);
		}, 300);
	}

	function updateLine(animate, all) {
		papers.forEach(function (el, i) {
			if (animate && i === caught - 1 && !el.classList.contains('is-caught')) { // the new peg pops
				el.classList.add('is-popping');
				setTimeout(function () { el.classList.remove('is-popping'); }, 400);
			}
			el.classList.toggle('is-caught', i < caught);
			el.classList.toggle('is-current', i === factIndex);
		});
		if (all && animate && effectsOK()) { // 8th catch: wave, then celebrate
			line8.classList.add('is-wave');
			setTimeout(function () { line8.classList.remove('is-wave'); }, facts.length*60 + 700);
			setTimeout(function () {
				if (!paused()) doc.dispatchEvent(new CustomEvent('scene:celebrate'));
			}, facts.length*60 + 300);
		}
	}

	function showNextFact(animate) {
		var all = caught === facts.length - 1;
		factIndex = (factIndex + 1)%facts.length;
		renderFact();
		card.hidden = false;
		caught = mn(facts.length, caught + 1);
		updateLine(animate, all);
		if (animate) reveal();
		else card.classList.remove('is-unfolding', 'is-drying');
		announce((tr('fish.cardLabel') || '') + ' ' + (factIndex + 1) + ' / ' + facts.length + ': ' + cardText.textContent + (all ? ' ' + (tr('fish.allCaught') || '') : ''));
	}

	// Slot height: the tallest fact. Measured once in the start-up (before the first paint), again after
	// load only if the font was still loading, then on i18n:change and when the slot width changes.
	var measureRaf = 0, slotW = -1, measuredW = -1, fontsLate = false;
	function measure() {
		var box = mk('div', 'catch-measure'), tallest = 0, i;
		measureRaf = 0;
		facts.forEach(function (key) {
			var c = card.cloneNode(true), ids = c.querySelectorAll('[id]');
			for (var k = 0; k < ids.length; k++) ids[k].removeAttribute('id');
			c.removeAttribute('id');
			c.hidden = false;
			c.className = 'fact-card';
			c.querySelector('.fact-card__count').textContent = facts.length + ' / ' + facts.length;
			c.querySelector('.fact-card__text').textContent = tr(key) || '';
			box.appendChild(c);
		});
		slot.appendChild(box);
		measuredW = rnd(rect(box).width); // = the slot's content width, which the ResizeObserver reports
		fontsLate = !!doc.fonts && doc.fonts.status !== 'loaded';
		for (i = 0; i < box.children.length; i++) tallest = mx(tallest, rect(box.children[i]).height);
		slot.removeChild(box);
		if (tallest) css(slot, '--catch-h', M.ceil(tallest) + 'px');
	}
	function measureSoon() {
		if (!measureRaf && facts.length) measureRaf = raf(measure);
	}

	// Effects in the page
	function pondPoint(x, y) { // viewport to .pond coordinates
		var r = rect(pond);
		return { x: x - r.left - pond.clientLeft, y: y - r.top - pond.clientTop };
	}

	function sparks() { // 12-16 sparks (pond.css animates them)
		while (bursts.length > 2) killBurst(bursts[0]);
		var cr = rect(card), at = pondPoint(cr.left + cr.width/2, cr.top + 6),
			box = mk('div', 'catch-sparks'), n = 12 + flr(M.random()*5), rec = { el: box, left: n }, i, sp, ang, v;
		css(box, 'left', rnd(at.x) + 'px');
		css(box, 'top', rnd(at.y) + 'px');
		for (i = 0; i < n; i++) {
			sp = mk('i');
			ang = (-168 + 156*(i + M.random()*0.8)/n)*PI/180;
			v = 110 + M.random()*60;
			css(sp, '--ox', rnd((M.random() - 0.5)*cr.width*0.7) + 'px');
			css(sp, '--sx', rnd(cos(ang)*v) + 'px');
			css(sp, '--sy', rnd(sin(ang)*v) + 'px');
			css(sp, '--sd', 520 + rnd(M.random()*170) + 'ms');
			box.appendChild(sp);
		}
		on(box, 'animationend', function (e) {
			if (e.animationName === 'catch-spark' && --rec.left <= 0) killBurst(rec);
		});
		rec.timer = setTimeout(function () { killBurst(rec); }, 900);
		pond.appendChild(box);
		bursts.push(rec);
	}

	function killBurst(rec) {
		clearTimeout(rec.timer);
		if (rec.el.parentNode) rec.el.parentNode.removeChild(rec.el);
		if (bursts.indexOf(rec) >= 0) bursts.splice(bursts.indexOf(rec), 1);
	}

	// Hand-off: at the burst a DOM copy of the paper (.catch-ghost) flies from the pond to the slot on a
	// quadratic Bezier curve with control point (x1, y1), flipping (scaleX), and squashes as it lands
	// (Web Animations, total - burst = 300 ms). The canvas paper hides (c.flew). endCast() removes the
	// copy at total; the 400 ms dropGhost() timer is only a fallback.
	function handOff(c, el) {
		var box = paperBox(castState(c.cut.burst - 1, c.cut, false).paper), g = mk('div', 'catch-ghost'),
			cr = rect(canvas), sr = rect(slot), to = rect(card.hidden && empty ? empty : card),
			s = cr.width/W, px = cr.left + box.x*s, py = cr.top + box.y*s, pw = box.w*s, ph = box.h*s, vw = innerWidth, vh = innerHeight;
		if (!to.width || px + pw <= 0 || px >= vw || py + ph <= 0 || py >= vh || sr.bottom <= 0 || sr.top >= vh) return; // off screen: no flight
		var o = pondPoint(px, py), e = pondPoint(to.left, to.top), x1 = lerp(o.x, e.x, 0.35), y1 = mn(o.y, e.y) - 0.35*abs(e.y - o.y) - 40,
			tumble = [[0, 1], [0.25, 0.35], [0.5, -1], [0.75, 0.35], [1, 1]], frames = [], i, u, k, m;
		for (i = 0; i <= 8; i++) { // 9 eased samples, then the squash
			u = i/8;
			k = u < 0.5 ? 2*u*u : 1 - 2*(1 - u)*(1 - u);
			m = 1 - k;
			frames.push({
				offset: u*0.85,
				transform: 'translate(' + rnd(m*m*o.x + 2*m*k*x1 + k*k*e.x) + 'px,' + rnd(m*m*o.y + 2*m*k*y1 + k*k*e.y) + 'px) scaleX(' + track(tumble, u).toFixed(3) + ')',
				width: rnd(lerp(pw, to.width, k)) + 'px',
				height: rnd(lerp(ph, to.height, k)) + 'px'
			});
		}
		frames.push({ offset: 1, transform: 'translate(' + rnd(e.x) + 'px,' + rnd(e.y) + 'px) scale(1.15,0.8)', width: to.width + 'px', height: to.height + 'px' });
		pond.appendChild(g);
		c.ghost = g;
		c.flew = true; // hides the canvas paper
		g.animate(frames, { duration: mx(160, c.cut.total - el), easing: 'linear', fill: 'forwards' });
		c.ghostTimer = setTimeout(function () { dropGhost(c); }, 400);
	}

	function dropGhost(c) {
		clearTimeout(c.ghostTimer);
		if (c.ghost && c.ghost.parentNode) c.ghost.parentNode.removeChild(c.ghost);
		c.ghost = null;
	}

	function slotInView(behavior) {
		var r = rect(slot);
		if (r.top < 0 || r.bottom > innerHeight) slot.scrollIntoView({ block: 'nearest', behavior: behavior });
	}

	// The cast
	function finish(hadFocus) {
		running = false; button.disabled = false;
		if (hadFocus && (document.activeElement === document.body || document.activeElement === null)) { button.focus(); }
		shownT = null; draw(null); showNextFact(true);
		doc.dispatchEvent(new CustomEvent('catch:end'));
	}

	function endCast(c) { // once per cast (on time, skip, backstop, hidden tab)
		if (!c || cast !== c) return;
		cast = null;
		clearTimeout(c.backstop);
		cancelAnimationFrame(c.raf);
		doc.removeEventListener('keydown', onKey);
		dropGhost(c);
		finish(c.hadFocus);
		refresh();
	}

	function castTick(now) { // 30 fps, one clock
		var c = cast, el;
		if (!c) return;
		c.raf = raf(castTick);
		if (now - c.last < 30) return;
		c.last = now;
		el = performance.now() - c.t0;
		if (el >= c.cut.total) return endCast(c);
		if (!c.scrolled && el >= c.cut.crown) {
			c.scrolled = true;
			slotInView(effectsOK() ? 'smooth' : 'instant');
		}
		if (!c.handed && el >= c.cut.burst) {
			c.handed = true;
			handOff(c, el);
		}
		paint(el);
	}

	function onKey(e) {
		if (e.key === 'Escape') endCast(cast);
	}

	on(button, 'click', function () {
		if (running || !facts.length) return;
		casts++;
		heroDone = true;
		hero = null;
		if (!motionOK()) { // reduced motion: still catch, card at once
			shownT = STILL_T;
			paint(shownT);
			showNextFact(false);
			slotInView('instant');
			return;
		}
		var c = { t0: performance.now(), cut: casts > 1 ? CUTS.quick : CUTS.full, hadFocus: document.activeElement === button, last: -1e9 };
		running = true;
		button.disabled = true;
		stopLoop();
		cast = c;
		announce(tr('fish.casting') || '');
		doc.dispatchEvent(new CustomEvent('catch:start', { detail: { quick: casts > 1 } }));
		c.backstop = setTimeout(function () { endCast(c); }, c.cut.total + 300);
		on(doc, 'keydown', onKey);
		paint(0);
		c.raf = raf(castTick);
	});

	on(canvas, 'pointerdown', function () { endCast(cast); });

	// Page events and start
	on(doc, 'i18n:change', function () {
		renderFact();
		measureSoon();
		resize(); // the signs changed width: the sun column follows the valley's sun (also when still)
	});
	on(doc, 'motion:change', refresh);
	on(reduce, 'change', function () {
		if (!motionOK()) endCast(cast);
		refresh();
	});
	on(doc, 'visibilitychange', function () {
		if (doc.hidden) endCast(cast);
		refresh();
	});
	on(win, 'pageshow', function () {
		resize();
		refresh();
	});
	on(win, 'pagereveal', refresh);
	on(win, 'resize', resize);
	(function dpr() { // new pixel ratio: new backing store
		on(matchMedia('(resolution: ' + devicePixelRatio + 'dppx)'), 'change', function () { resize(); dpr(); }, { once: true });
	})();
	new ResizeObserver(resize).observe(canvas);
	new ResizeObserver(function (entries) {
		var w = rnd(entries[0].contentRect.width);
		if (w !== slotW) {
			if (slotW < 0) { // the first call: measure() already ran at this width in the start-up
				if (w !== measuredW) measure();
			} else measureSoon();
			slotW = w;
		}
	}).observe(slot);
	new IntersectionObserver(function (entries) {
		visible = entries[entries.length-1].isIntersecting;
		refresh();
	}).observe(canvas);

	if (!heroWaiting()) heroDone = true;
	if (facts.length) measure(); // the slot height before the first paint: no shift
	paint(null); // the first frame

	function begin() {
		started = true;
		refresh();
		warm(0);
	}
	function warm(i) { // time-lapse layers ahead, one per task
		if (i < 18 && effectsOK()) {
			layer(i & 1 ? fgCache : bgCache, i >> 1, i & 1 ? buildFg : buildBg);
			setTimeout(warm, 40, i + 1);
		}
	}
	function afterLoad() {
		if (fontsLate) measureSoon(); // the pixel font came after the first measure
		if (win.requestIdleCallback) win.requestIdleCallback(begin, { timeout: 1500 });
		else setTimeout(begin, 300);
	}
	if (doc.readyState === 'complete') afterLoad();
	else on(win, 'load', afterLoad);
})();
