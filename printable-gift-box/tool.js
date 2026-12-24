/* Printable Gift Box Maker. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';

  /* ---------- Drawing. One unit is a hundredth of an inch. Everything is original to this site. ---------- */
  var SHAPE = { cube: { w: 240, l: 240, h: 240 }, card: { w: 370, l: 250, h: 72 } }, TUCK = 50, DUST = 30, GLUE = 32;
  var PAPER = { letter: [850, 1100], a4: [827, 1169] };
  var LOOK = {
    candy: { base: '#fff', flap: '#d8232f', ink: '#a30f1d', rib: ['#12824f', '#0b5e38'], tag: '#fff' },
    night: { base: '#14235f', flap: '#14235f', ink: '#14235f', rib: ['#f1c453', '#b98112'], tag: '#fff6dc' },
    trees: { base: '#f7efdc', flap: '#c8202d', ink: '#12563a', rib: ['#d8232f', '#9d0f1b'], tag: '#fff' },
    deer: { base: '#a8693b', flap: '#a8693b', ink: '#3f200c', rib: ['#d8232f', '#9d0f1b'], tag: '#fff6e4', face: 1 },
    snow: { base: '#eaf4ff', flap: '#bfdcf7', ink: '#1b2f5b', rib: ['#e0483e', '#a92a22'], tag: '#fff', face: 1 },
    party: { base: '#ffd84a', flap: '#ff7a45', ink: '#3a2600', rib: ['#ff5c8a', '#c92f5c'], tag: '#fff' },
    heart: { base: '#ffd3dd', flap: '#e23d68', ink: '#7a0f30', rib: ['#e23d68', '#aa1f45'], tag: '#fff' },
    color: { base: '#fff', flap: '#fff', ink: '#222', rib: ['#fff', '#fff'], tag: '#fff', line: 1 }
  };
  var NAMES = ['lid', 'back', 'bottom', 'front', 'left', 'right'];
  var FONT = '"Bricolage Grotesque", system-ui, sans-serif';
  var DEFS = '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe39a"/><stop offset=".45" stop-color="#e0a92e"/><stop offset=".6" stop-color="#fff0b8"/><stop offset="1" stop-color="#b98112"/></linearGradient>';
  var API = window.GiftBox = { font: FONT };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(seed) { var s = seed; return function (a, b) { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; }
  function f1(n) { return (+n).toFixed(1); }
  function rect(x, y, w, h, fill, more) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" fill="' + fill + '"' + (more || '') + '/>'; }
  function dot(x, y, r, fill, more) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (more || '') + '/>'; }
  function star(x, y, r, fill, more) {
    var d = '';
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * q) + ' ' + f1(y + Math.sin(a) * q); }
    return '<path d="' + d + 'Z" fill="' + fill + '"' + (more || '') + '/>';
  }
  function flake(x, y, r, c) {
    var s = '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')" fill="none" stroke="' + c + '" stroke-width="' + f1(r * .13) + '" stroke-linecap="round">';
    for (var i = 0; i < 6; i++) s += '<path transform="rotate(' + i * 60 + ')" d="M0 0V' + f1(-r) + 'M0 ' + f1(-r * .62) + 'L' + f1(r * .26) + ' ' + f1(-r * .86) + 'M0 ' + f1(-r * .62) + 'L' + f1(-r * .26) + ' ' + f1(-r * .86) + '"/>';
    return s + '</g>';
  }
  function tree(x, y, h, line, n) {
    var g = line ? '#fff' : ['#1c7a4c', '#12563a', '#2f9a5f'][n % 3], o = line ? ' stroke="#222" stroke-width="2" stroke-linejoin="round"' : '';
    var s = rect(x - h * .06, y - h * .16, h * .12, h * .16, line ? '#fff' : '#7a4a25', o);
    for (var i = 0; i < 3; i++) { var b = y - h * .14 - i * h * .24, w = h * (.36 - i * .08); s += '<path d="M' + f1(x - w) + ' ' + f1(b) + 'Q' + f1(x) + ' ' + f1(b + h * .07) + ' ' + f1(x + w) + ' ' + f1(b) + 'L' + f1(x) + ' ' + f1(b - h * .38) + 'Z" fill="' + g + '"' + o + '/>'; }
    return s + star(x, y - h * .99, h * .11, line ? '#fff' : '#f1b62e', o);
  }
  function heart(x, y, r, c, a) { return '<path transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(a) + ') scale(' + (r / 50).toFixed(3) + ')" d="M0 42C-70 -8 -34 -52 0 -22C34 -52 70 -8 0 42Z" fill="' + c + '"/>'; }

  function pattern(k, w, h, seed) {
    var r = rnd(seed * 7919 + 13), s = '', i, x, y, row, col;
    if (k === 'candy') for (x = -h - 40; x < w + 40; x += 40) s += '<path d="M' + x + ' ' + h + 'L' + (x + h) + ' 0h20L' + (x + 20) + ' ' + h + 'Z" fill="#d8232f"/><path d="M' + (x + 28) + ' ' + h + 'L' + (x + h + 28) + ' 0h4L' + (x + 32) + ' ' + h + 'Z" fill="#f08c93"/>';
    if (k === 'night') {
      for (i = 0; i < w * h / 700; i++) s += dot(r(0, w), r(0, h), r(.8, 2.4), r(0, 1) < .3 ? '#f1c453' : '#fff');
      for (y = 34, row = 0; y < h + 20; y += 60, row++) for (x = row % 2 ? 66 : 28, col = 0; x < w + 20; x += 78, col++) s += (row + col) % 3 ? flake(x + r(-5, 5), y + r(-5, 5), r(15, 24), '#dfe9ff') : star(x, y, 13, 'url(#gold)');
    }
    if (k === 'trees' || k === 'color') for (y = 66, row = 0; y < h + 50; y += 68, row++) for (x = row % 2 ? 62 : 24, col = 0; x < w + 30; x += 76, col++) s += tree(x, y, 58, k === 'color', row + col) + (k === 'color' ? dot(x + 38, y - 26, 5, '#fff', ' stroke="#222" stroke-width="1.8"') : flake(x + 38, y - 28, 9, '#e7b7a5'));
    if (k === 'deer') for (i = 0; i < w * h / 380; i++) s += '<path d="M' + f1(r(0, w)) + ' ' + f1(r(0, h)) + 'q2 5 0 10" stroke="' + (r(0, 1) < .5 ? '#94572c' : '#bb7e4e') + '" stroke-width="2" stroke-linecap="round" fill="none"/>';
    if (k === 'snow') {
      for (i = 0; i < w * h / 900; i++) s += dot(r(0, w), r(0, h), r(2, 6), '#fff');
      for (i = 0; i < w * h / 6500; i++) s += flake(r(10, w - 10), r(10, h - 10), r(8, 13), '#b9d6f3');
    }
    if (k === 'party') {
      var c = ['#ff5c8a', '#2f7de1', '#17a673', '#fff', '#ff7a45', '#8a5bd6'];
      for (i = 0; i < w * h / 330; i++) s += i % 3 ? '<rect transform="translate(' + f1(r(0, w)) + ' ' + f1(r(0, h)) + ') rotate(' + f1(r(0, 180)) + ')" width="11" height="5" rx="1.500" fill="' + c[i % 6] + '"/>' : dot(r(0, w), r(0, h), 4, c[i % 6]);
    }
    if (k === 'heart') for (y = 24, row = 0; y < h + 20; y += 42, row++) for (x = row % 2 ? 46 : 20, col = 0; x < w + 20; x += 52, col++) s += heart(x, y, row % 3 ? 11 : 15, ['#e23d68', '#ff8fae', '#fff'][(row + col) % 3], r(-14, 14));
    return s;
  }

  function band(x, y, w, h, L, up) {
    var s = rect(x, y, w, h, L.rib[0], L.line ? ' stroke="#222" stroke-width="2"' : '');
    if (!L.line) [.12, .83].forEach(function (k) { s += up ? rect(x + w * k, y, w * .05, h, L.rib[1]) : rect(x, y + h * k, w, h * .05, L.rib[1]); });
    return s;
  }
  function bow(x, y, k, L) {
    var a = L.rib[0], b = L.rib[1], o = ' stroke="' + (L.line ? '#222' : b) + '" stroke-width="2.400" stroke-linejoin="round"', s = '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + k.toFixed(3) + ')">';
    [-1, 1].forEach(function (d) { s += '<g transform="scale(' + d + ' 1)"><path d="M6 6C20 26 34 44 52 66L60 48L80 50C60 34 34 16 12 0Z" fill="' + a + '"' + o + '/><path d="M4 0C24 -46 78 -52 84 -22C90 8 44 18 4 4Z" fill="' + a + '"' + o + '/><path d="M16 0C34 -26 62 -30 66 -18C70 -4 42 6 16 2Z" fill="' + (L.line ? '#fff' : b) + '"' + (L.line ? o : '') + '/></g>'; });
    return s + '<rect x="-13" y="-13" width="26" height="25" rx="8" fill="' + a + '"' + o + '/></g>';
  }

  /* Words are measured with a canvas, so the same drawing works without a page around it. */
  var meter = document.createElement('canvas').getContext('2d');
  function wide(t, size) { meter.font = '800 100px ' + API.font; return meter.measureText(t).width * size / 100; }
  function wrap(t, w, h, max) {
    // Very long words are cut into pieces of twelve letters.
    var list = t.split(/\s+/).filter(Boolean).join(' ').replace(/(\S{12})(?=\S{3})/g, '$1 ').split(' '), size = max, lines;
    for (; size > 7; size -= .5) {
      lines = [''];
      list.forEach(function (x) { var n = lines[lines.length - 1], c = n ? n + ' ' + x : x; if (n && wide(c, size) > w) lines.push(x); else lines[lines.length - 1] = c; });
      if (lines.length * size * 1.05 <= h && lines.every(function (l) { return wide(l, size) <= w; })) break;
    }
    return [lines, size];
  }
  function words(t, x, y, w, h, max, color) {
    var q = wrap(t, w, h, max), n = q[0].length, z = q[1];
    return q[0].map(function (l, i) { return '<text x="' + f1(x) + '" y="' + f1(y + (i - (n - 1) / 2) * z * 1.05 + z * .34) + '" font-size="' + z + '" font-weight="800" text-anchor="middle" fill="' + color + '">' + esc(l) + '</text>'; }).join('');
  }
  function plate(t, w, h, L) {
    if (!t) return '';
    var q = wrap(t, w * .7, h * .56, 34), pw = Math.max.apply(0, q[0].map(function (l) { return wide(l, q[1]); })) + 34, ph = q[0].length * q[1] * 1.05 + 20;
    return rect((w - pw) / 2, (h - ph) / 2, pw, ph, L.tag, ' rx="10" stroke="' + L.ink + '" stroke-width="2.500"') + words(t, w / 2, h / 2, w * .7, h * .56, 34, L.ink);
  }
  function tag(o, w, h, L, beside) {
    if (!o.name && !o.from) return '';
    var from = o.from ? 'from ' + o.from : '', two = o.name && from, tw = Math.min(w * (beside ? .36 : .84), Math.max(wide(o.name, 27), wide(from, 15)) + 40), th = two ? 60 : 42, y = beside ? (h - th) / 2 : h - th - h * .06;
    return '<g transform="' + (beside ? 'translate(' + f1(w * .28) + ' 0) ' : '') + 'rotate(-3 ' + w / 2 + ' ' + f1(y + th / 2) + ')">' + rect((w - tw) / 2, y, tw, th, L.tag, ' rx="9" stroke="' + L.ink + '" stroke-width="2.500"') +
      (o.name ? words(o.name, w / 2, y + (two ? 23 : 21), tw - 22, 32, 27, L.ink) : '') + (from ? words(from, w / 2, y + (two ? 46 : 21), tw - 20, 18, 15, L.ink) : '') + '</g>';
  }
  function face(k, w, h) {
    var m = Math.min(w, h), x = w / 2, s = '', y, r;
    if (k === 'deer') {
      y = h * .4; r = m * .1;
      s = '<ellipse cx="' + x + '" cy="' + f1(h * .7) + '" rx="' + f1(m * .3) + '" ry="' + f1(m * .23) + '" fill="#d9a679"/>';
      [-1, 1].forEach(function (d) {
        s += '<ellipse cx="' + f1(x + d * m * .19) + '" cy="' + f1(y) + '" rx="' + f1(r) + '" ry="' + f1(r * 1.2) + '" fill="#fff"/>' + dot(x + d * m * .17, y + r * .2, r * .55, '#26130a') + dot(x + d * m * .17 + r * .2, y - r * .05, r * .18, '#fff') +
          '<path d="M' + f1(x + d * m * .29) + ' ' + f1(y - r * 1.5) + 'q' + f1(-d * m * .08) + ' ' + f1(-m * .06) + ' ' + f1(-d * m * .17) + ' ' + f1(-m * .01) + '" fill="none" stroke="#5d3214" stroke-width="' + f1(m * .025) + '" stroke-linecap="round"/>';
      });
      return s + '<ellipse cx="' + x + '" cy="' + f1(h * .62) + '" rx="' + f1(m * .11) + '" ry="' + f1(m * .092) + '" fill="#e2202c"/><ellipse cx="' + f1(x - m * .035) + '" cy="' + f1(h * .592) + '" rx="' + f1(m * .03) + '" ry="' + f1(m * .018) + '" fill="#fff"/>' +
        '<path d="M' + f1(x - m * .1) + ' ' + f1(h * .79) + 'q' + f1(m * .1) + ' ' + f1(m * .09) + ' ' + f1(m * .2) + ' 0" fill="none" stroke="#5d3214" stroke-width="' + f1(m * .022) + '" stroke-linecap="round"/>';
    }
    [-1, 1].forEach(function (d) { s += dot(x + d * m * .17, h * .36, m * .052, '#1d2230') + dot(x + d * m * .17 + m * .015, h * .36 - m * .017, m * .015, '#fff') + dot(x + d * m * .3, h * .55, m * .06, '#ffc3c3'); });
    s += '<path d="M' + f1(x - m * .03) + ' ' + f1(h * .45) + 'L' + f1(x + m * .27) + ' ' + f1(h * .53) + 'L' + f1(x - m * .02) + ' ' + f1(h * .545) + 'Q' + f1(x - m * .075) + ' ' + f1(h * .5) + ' ' + f1(x - m * .03) + ' ' + f1(h * .45) + 'Z" fill="#ff8a2b" stroke="#d9641a" stroke-width="2" stroke-linejoin="round"/>';
    for (var i = -2; i <= 2; i++) s += dot(x + i * m * .075, h * .69 - i * i * m * .013, m * .02, '#1d2230');
    return s;
  }
  function side(o, name, w, h) {
    var L = LOOK[o.look], m = Math.min(w, h), rw = 34, flat = SHAPE[o.shape].h < 100;
    if (name === 'bottom') return rect(0, 0, w, h, L.flap) + words('If you can read this, turn it over.', w / 2, h / 2, w * .66, h * .4, 22, L.line || o.look === 'snow' ? L.ink : '#fff');
    var s = rect(0, 0, w, h, L.base) + pattern(o.look, w, h, NAMES.indexOf(name) + 1), v = band(w / 2 - rw / 2, 0, rw, h, L, 1), low = h < 100;
    /* The low box has no room for a face on its front, so the animals look up from the lid. */
    if (L.face && flat) return name === 'lid' ? s + face(o.look, w * .62, h) + tag(o, w, h, L, 1) : s + (name === 'front' ? plate(o.words, w, h, L) : '');
    if (name === 'lid') return s + v + band(0, h * .4 - rw / 2, w, rw, L) + bow(w / 2, h * .4, m / 215, L) + tag(o, w, h, L);
    if (name === 'front' && L.face && !low) return s + face(o.look, w, h);
    return s + (name === 'left' || name === 'right' ? band(w * (name === 'left' ? .6 : .4) - rw / 2, 0, rw, h, L, 1) : v) + (name === (L.face && !low ? 'back' : 'front') ? plate(o.words, w, h, L) : '');
  }

  /* Where each side sits on the sheet: x, y, width, height on paper, then its turn and its own size. */
  function net(o) {
    var S = SHAPE[o.shape], P = PAPER[o.paper], w = S.w, l = S.l, h = S.h, x = (P[0] - w) / 2, y = (P[1] - (2 * h + 2 * l + TUCK)) / 2 + TUCK, b = y + l + h;
    function at(x0, y0, w0, h0, turn, s) { return { x: x0, y: y0, w: w0, h: h0, t: turn, s: s }; }
    return {
      P: P, S: S, x: x,
      lid: at(x, y, w, l, 'translate(' + (x + w) + ' ' + (y + l) + ') rotate(180)', [w, l]), back: at(x, y + l, w, h, 'translate(' + x + ' ' + (y + l) + ')', [w, h]),
      bottom: at(x, b, w, l, 'translate(' + x + ' ' + b + ')', [w, l]), front: at(x, b + l, w, h, 'translate(' + (x + w) + ' ' + (b + l + h) + ') rotate(180)', [w, h]),
      left: at(x - h, b, h, l, 'translate(' + (x - h) + ' ' + (b + l) + ') rotate(-90)', [l, h]), right: at(x + w, b, h, l, 'translate(' + (x + w + h) + ' ' + b + ') rotate(90)', [l, h])
    };
  }
  function sheetSvg(o) {
    var N = net(o), L = LOOK[o.look], w = N.S.w, h = N.S.h, l = N.S.l, x = N.x, y = N.lid.y, b = N.bottom.y, f = b + l, e = f + h, G = GLUE, X = x + w;
    var tuck = 'M' + x + ' ' + y + 'L' + (x + 8) + ' ' + (y - TUCK + 16) + 'Q' + (x + 10) + ' ' + (y - TUCK) + ' ' + (x + 28) + ' ' + (y - TUCK) + 'H' + (X - 28) + 'Q' + (X - 10) + ' ' + (y - TUCK) + ' ' + (X - 8) + ' ' + (y - TUCK + 16) + 'L' + X + ' ' + y;
    var dr = 'L' + (X + h + DUST) + ' ' + (b + 14) + 'V' + (f - 14) + 'L' + (X + h) + ' ' + f, dl = 'L' + (x - h - DUST) + ' ' + (f - 14) + 'V' + (b + 14) + 'L' + (x - h) + ' ' + b;
    function tab(x1, x2, yy, d) { var c = Math.min(9, h / 6), k = x2 > x1 ? c : -c; return 'L' + (x1 + k) + ' ' + (yy + d * G) + 'H' + (x2 - k) + 'L' + x2 + ' ' + yy; }
    var outline = tuck + 'V' + b + tab(X, X + h, b, -1) + dr + tab(X + h, X, f, 1) + 'V' + e + 'H' + x + 'V' + f + tab(x, x - h, f, 1) + dl + tab(x - h, x, b, -1) + 'Z';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + N.P[0] + ' ' + N.P[1] + '" font-family=\'' + API.font + '\'><defs>' + DEFS + NAMES.map(function (n) { return '<clipPath id="c-' + n + '"><rect width="' + N[n].s[0] + '" height="' + N[n].s[1] + '"/></clipPath>'; }).join('') + '</defs>' +
      '<path d="' + tuck + 'Z" fill="' + L.flap + '"/><path d="M' + (X + h) + ' ' + b + dr + 'Z" fill="' + L.flap + '"/><path d="M' + (x - h) + ' ' + f + dl + 'Z" fill="' + L.flap + '"/>';
    NAMES.forEach(function (n) { s += '<g transform="' + N[n].t + '"><g clip-path="url(#c-' + n + ')">' + side(o, n, N[n].s[0], N[n].s[1]) + '</g></g>'; });
    var fold = 'M' + x + ' ' + y + 'h' + w + 'm' + -w + ' ' + l + 'h' + w + 'M' + (x - h) + ' ' + b + 'h' + (w + 2 * h) + 'M' + (x - h) + ' ' + f + 'h' + (w + 2 * h);
    [x - h, x, X, X + h].forEach(function (q) { fold += 'M' + q + ' ' + b + 'v' + l; });
    s += '<path d="' + fold + '" fill="none" stroke="#fff" stroke-width="2.600"/><path d="' + fold + '" fill="none" stroke="#333" stroke-width="1.200" stroke-dasharray="6 5"/><path d="' + outline + '" fill="none" stroke="#333" stroke-width="1.600" stroke-linejoin="round"/>';
    [x - h / 2, X + h / 2].forEach(function (p) { [b - G / 2, f + G / 2].forEach(function (q) { s += '<text x="' + p + '" y="' + (q + 4.5) + '" font-size="13" font-weight="700" text-anchor="middle" fill="#555">glue</text>'; }); });
    return s + '</svg>';
  }
  /* One side on its own, turned the way it is on the sheet. For the folding preview. */
  function piece(o, n) {
    var N = net(o), q = N[n];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [q.x, q.y, q.w, q.h].join(' ') + '" font-family=\'' + API.font + '\'><g transform="' + q.t + '">' + side(o, n, q.s[0], q.s[1]) + '</g></svg>';
  }
  API.sheet = sheetSvg; API.piece = piece; API.net = net; API.looks = LOOK; API.shapes = SHAPE; API.defs = DEFS;
  if (!document.getElementById('controls')) return;

  /* ---------- The page ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var wrapEl = $('sheetWrap'), sheet = $('sheet'), box = $('box3d'), both = $('both'), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, timer = 0;
  function val(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function read() { return { shape: val('shape'), look: val('theme'), paper: val('paper'), name: clean($('f-name').value), from: clean($('f-from').value), words: clean($('f-words').value) }; }
  function size() {
    var S = SHAPE[val('shape')], flat = Math.min(both.clientWidth / (S.w + 2 * S.h + 10), both.clientHeight / (2 * S.l + 2 * S.h + 10)), shut = Math.min(both.clientWidth * .6 / S.w, both.clientHeight * .5 / Math.max(S.h, S.l));
    box.style.setProperty('--u', Math.max(.2, Math.min(shut, 1.5)).toFixed(3)); box.style.setProperty('--open', Math.min(1, flat / shut).toFixed(3));
  }
  var HINT = {
    cube: { letter: 'Folds into a 2.4 inch cube. Good for wrapped candy, earrings or a tiny toy.', a4: 'Folds into a cube of about 6 cm. Good for wrapped sweets, earrings or a tiny toy.' },
    card: { letter: 'About 3.7 by 2.5 by 0.7 inches. A standard gift card lies flat inside.', a4: 'About 9.4 by 6.4 by 1.8 cm. A standard gift card lies flat inside.' }
  };
  function render() {
    var o = read(), S = SHAPE[o.shape];
    wrapEl.classList.toggle('paper-a4', o.paper === 'a4');
    sheet.innerHTML = sheetSvg(o);
    NAMES.forEach(function (n) { $('p-' + n).innerHTML = piece(o, n); });
    ['w', 'l', 'h'].forEach(function (k) { box.style.setProperty('--' + k, S[k]); });
    $('size-hint').textContent = HINT[o.shape][o.paper];
    var t = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    t.textContent = '@page { size: ' + (o.paper === 'a4' ? 'A4' : 'letter') + ' portrait; margin: 0; }';
    size();
  }
  function show(folded) {
    clearTimeout(timer);
    both.classList.toggle('is-flat', !folded);
    $('btn-fold').textContent = folded ? 'See the sheet' : 'Fold it up';
    box.classList.remove('is-shut');
    if (!folded) return;
    if (still) { box.classList.add('is-shut'); return; }
    timer = setTimeout(function () { box.classList.add('is-shut'); }, 500);
  }
  $('controls').addEventListener('input', render);
  $('controls').addEventListener('change', render);
  $('btn-fold').addEventListener('click', function () { show(both.classList.contains('is-flat')); });
  $('btn-print').addEventListener('click', function () { window.print(); });
  window.addEventListener('resize', size);

  // Optional presets from the address bar, e.g. ?theme=deer&name=Mia&from=Dad&words=Do+not+shake&shape=card&paper=a4
  var q = new URLSearchParams(location.search);
  ['shape', 'theme', 'paper'].forEach(function (n) { var v = q.get(n), e = v && document.querySelector('input[name="' + n + '"][value="' + v.replace(/[^a-z0-9]/gi, '') + '"]'); if (e) e.checked = true; });
  [['name', 18], ['from', 18], ['words', 48]].forEach(function (p) { if (q.has(p[0])) $('f-' + p[0]).value = q.get(p[0]).slice(0, p[1]); });
  $('year').textContent = new Date().getFullYear();
  render(); show(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
})();
