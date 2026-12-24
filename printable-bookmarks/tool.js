/* Marbled bookmarks. The paint floats in a tray the shape of the paper: tap to drip, drag to draw through it.
   Every touch is kept as a list, so the page can be painted again in other colors, or much larger for the printer. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* First color is the one the water starts with. */
  var INK = {
    classic: ['#f1e6cf', '#1f3a5f', '#a8392a', '#d69a3c', '#2f6458', '#e3a78f'], candy: ['#fff1f4', '#ff5c8a', '#ffc93c', '#37b7a5', '#7a5bd6', '#ff9a6b'],
    ocean: ['#eaf6f4', '#0f4c81', '#2a9d9a', '#8fd6cf', '#f2b880', '#133a5e'], sunset: ['#fff0dc', '#d8433b', '#f58b3c', '#f9c74f', '#7b2d59', '#f3a6b0'],
    forest: ['#f3efdc', '#27523a', '#7a9a4a', '#c9a13b', '#8c4a2b', '#b9cfa5'], holly: ['#fbf4e6', '#b3202c', '#1d5b3d', '#d8a53a', '#e9d9bd', '#7a1420'],
    night: ['#1b2550', '#f3c84b', '#5e7fe0', '#e8e6f5', '#9b5bd0', '#0d1330'], save: ['#ffffff', '#c9cfda', '#ffffff', '#98a2b5', '#ffffff', '#dfe3ea']
  };
  var DOWN = { bookmarks: ['6 bookmarks on one page, about 2 by 6 inches each.', '6 bookmarks on one page, about 5 by 15 cm each.'], tags: ['12 gift tags on one page, about 1.9 by 3.3 inches each. Punch the dot for the string.', '12 gift tags on one page, about 4.9 by 8.4 cm each. Punch the dot for the string.'], card: ['One card. Fold the page in half, then write inside.', 'One card. Fold the page in half, then write inside.'], sheet: ['The whole page: small wrapping, book covers, envelopes.', 'The whole page: small wrapping, book covers, envelopes.'] };
  var wrap = $('sheetWrap'), cv = $('tray'), out = $('ink'), over = $('over'), stage = $('stage');
  function val(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- Paint ---------- */
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  var HEAD = 'precision highp float;varying vec2 u;uniform vec2 R;uniform float A;uniform sampler2D X;' +
    'vec4 cub(vec2 p){vec2 s=p*R-.5,i=floor(s),f=s-i;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;vec2 a=(i-.5)/R,b=(i+.5+o)/R,c=(i+2.5)/R;' +
    'vec4 r=texture2D(X,vec2(b.x,a.y))*w.x*w0.y+texture2D(X,vec2(a.x,b.y))*w0.x*w.y+texture2D(X,b)*w.x*w.y+texture2D(X,vec2(c.x,b.y))*w3.x*w.y+texture2D(X,vec2(b.x,c.y))*w.x*w3.y;return clamp(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.,1.);}' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
  /* A drop pushes the rest outward and keeps every area the same, as it does on water. */
  var DROP = HEAD + 'uniform vec3 D;uniform vec4 K;void main(){vec2 p=vec2(u.x*A,u.y),d=p-D.xy;float an=atan(d.y,d.x),r=D.z*(1.+.016*sin(an*2.+D.x*40.)+.008*sin(an*3.+D.y*50.)),l=length(d),e=1.2/R.y;vec4 o=l>r?cub((D.xy+d*sqrt(max(0.,1.-r*r/(l*l))))/vec2(A,1.)):K;if(l>r-e&&l<r+e){vec4 q=cub((D.xy+d/l*.002)/vec2(A,1.));o=mix(K,q,smoothstep(r-e,r+e,l));}gl_FragColor=o;}';
  var TINE = HEAD + 'uniform vec4 S;uniform vec3 G;void main(){vec2 p=vec2(u.x*A,u.y),v=S.zw-S.xy,n=normalize(vec2(-v.y,v.x)+1e-6);float L=max(1e-6,dot(v,v)),m=0.;for(int i=0;i<41;i++){float k=float(i)-20.;if(abs(k)>G.x)continue;vec2 a=S.xy+n*k*G.y;float t=clamp(dot(p-a,v)/L,0.,1.);m=max(m,exp(-length(p-a-v*t)/G.z));}gl_FragColor=cub((p-v*m)/vec2(A,1.));}';
  /* WET 1: in the tray, with light on the water. WET 0: dry, on paper. */
  var SHOW = HEAD + 'uniform float T,WET;uniform vec4 RP[4];void main(){vec2 p=vec2(u.x*A,u.y);vec2 sl=vec2(0.);for(int i=0;i<4;i++){vec2 d=p-RP[i].xy;float l=length(d),t=RP[i].z;sl+=d/max(l,.001)*sin((l-t*.42)*90.)*exp(-abs(l-t*.42)*22.)*exp(-t*1.9)*RP[i].w;}' +
    'vec2 fl=vec2(ns(p*3.+T*.1)-.5,ns(p*3.+9.-T*.09)-.5)*.006+sl*.006;vec2 q=(p+fl*WET)/vec2(A,1.);vec3 c=cub(q).rgb;vec2 e=1.3/R;float g=length(texture2D(X,q+vec2(e.x,0.)).rgb-texture2D(X,q-vec2(e.x,0.)).rgb)+length(texture2D(X,q+vec2(0.,e.y)).rgb-texture2D(X,q-vec2(0.,e.y)).rgb);c*=1.-.16*smoothstep(.15,.9,g);' +
    'float gr=ns(p*420.)*.6+ns(p*190.)*.4;vec3 dry=mix(c,vec3(1.),smoothstep(.82,1.,gr)*.22);' +
    'vec2 nn=vec2(ns(p*6.+T*.18+.03)-ns(p*6.+T*.18),ns(p*6.+vec2(0.,.05)+T*.18)-ns(p*6.+T*.18))*2.+sl*.6;float sp=pow(max(0.,1.-length(nn*4.+vec2(p.x-A*.24,p.y-.86)*1.6)),7.);vec3 wet=c*(.93+.1*ns(p*2.2+T*.06))+sp*.38+max(0.,sl.y-sl.x*.6)*.14;float b=min(min(p.x,A-p.x),min(p.y,1.-p.y));wet*=mix(.72,1.,smoothstep(0.,.045,b));gl_FragColor=vec4(mix(dry,wet,WET),1.);}';
  function make(fs, us) {
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); var u = {}; us.split(' ').forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); return { p: p, u: u };
  }
  function target(w, h) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
    var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h };
  }
  var pd, pt, ps, big, A = 8.5 / 11, ops = [], T = null, group = 0, dirty = true, rings = [0, 0, 0, 0].map(function () { return [0, 0, 9, 0]; }), ri = 0;
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  function pal() { return INK[val('theme')] || INK.classic; }
  function pool(w, h) { var c = rgb(pal()[0]), l = [target(w, h), target(w, h)]; l.forEach(function (t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(c[0], c[1], c[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); }); return { l: l, n: 0 }; }
  function free(p) { if (p) p.l.forEach(function (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); }
  /* x runs 0..1 across the sheet, y 0..1 up it, sizes are parts of its height: the list fits any paper. */
  function step(P, o, grow) {
    var s = P.l[P.n], d = P.l[1 - P.n], g = o.k === 'd' ? pd : pt; gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.viewport(0, 0, d.w, d.h); gl.useProgram(g.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform1i(g.u.X, 0); gl.uniform2f(g.u.R, d.w, d.h); gl.uniform1f(g.u.A, A);
    if (o.k === 'd') { var c = rgb(pal()[o.c]); gl.uniform3f(g.u.D, o.x * A, o.y, o.r * (grow || 1)); gl.uniform4f(g.u.K, c[0], c[1], c[2], 1); } else { gl.uniform4f(g.u.S, o.s[0] * A, o.s[1], o.s[2] * A, o.s[3]); gl.uniform3f(g.u.G, o.n, o.gap, o.z); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!grow) P.n = 1 - P.n; return d;
  }
  function show(src, t, wet) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(ps.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(ps.u.X, 0); gl.uniform2f(ps.u.R, src.w, src.h); gl.uniform1f(ps.u.A, A); gl.uniform1f(ps.u.T, still ? 2 : t); gl.uniform1f(ps.u.WET, wet); gl.uniform4fv(ps.u.RP, [].concat.apply([], rings)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function rebuild() { if (!gl) return; free(T); var h = Math.min(1500, Math.max(700, cv.height * 1.2)) | 0; T = pool(h * A | 0, h); ops.forEach(function (o) { step(T, o); }); queue = []; act = null; dirty = true; }

  /* ---------- Patterns to start from ---------- */
  function add(o) { o.g = group; ops.push(o); return o; }
  function drops(n, r, live) { for (var i = 0; i < n; i++) { var g = (i + .5) / n, a = i * 2.39996, x = .5 + Math.cos(a) * .62 * Math.sqrt(g), y = .5 + Math.sin(a) * .62 * Math.sqrt(g), k = 1 + i % 5; for (var j = 0; j < 3; j++) add({ k: 'd', x: x + rnd(-.02, .02), y: y + rnd(-.02, .02), r: r * (1 - j * .28) * rnd(.8, 1.2), c: j === 1 && i % 2 ? 0 : 1 + (k + j * 2) % 5 }); } }
  function pull(x0, y0, x1, y1, n, gap, z) { add({ k: 't', s: [x0, y0, x1, y1], n: n, gap: gap, z: z }); }
  var START = {
    stone: function () { drops(26, .085); },
    comb: function () { var i, j; drops(24, .085); for (i = 0; i < 9; i++) for (j = 0; j < 3; j++) { var d = i % 2, a = .02 + j * .34, b = a + .22; pull(d ? 1 - a : a, .05 + i * .112, d ? 1 - b : b, .05 + i * .112, 0, .1, .034); } for (i = 0; i < 5; i++) pull(.5, 1 - i * .21, .5, .915 - i * .21, 20, .058, .013); },
    feather: function () { var i, j; drops(24, .085); for (i = 0; i < 7; i++) for (j = 0; j < 3; j++) { var d = i % 2, a = .02 + j * .34, b = a + .24, x = .03 + i * .157; pull(x, d ? 1 - a : a, x, d ? 1 - b : b, 0, .1, .036); } for (i = 0; i < 4; i++) pull(.02 + i * .26, .5, .16 + i * .26, .5, 20, .115, .024); },
    swirl: function () { drops(22, .09); [[.28, .74], [.74, .5], [.3, .24], [.8, .9], [.78, .1]].forEach(function (c, q) { var px, py; for (var i = 0; i <= 26; i++) { var a = i * .36 * (q % 2 ? -1 : 1) + q, r = .17 * (1 - i / 30), x = c[0] + Math.cos(a) * r / A, y = c[1] + Math.sin(a) * r; if (i) pull(px, py, x, y, 0, .1, .03); px = x; py = y; } }); }
  };
  /* The pictures before this one, so Undo can bring back a pattern that New drops replaced. */
  var past = [], from = '';
  function fresh() { past = past.concat([{ ops: ops, from: from }]).slice(-10); from = val('start') || 'stone'; ops = []; group = 0; START[from](); group = 1; rebuild(); later(); undoable(); }
  function undoable() { $('btn-undo').disabled = !past.length && !ops.some(function (o) { return o.g > 0; }); }
  function back() { var p = past.pop(), e = p && document.querySelector('input[name="start"][value="' + p.from + '"]'); if (!p) return; ops = p.ops; from = p.from; group = ops.reduce(function (m, o) { return Math.max(m, o.g); }, 1); if (e) { e.checked = true; var s = document.querySelector('[data-pick="Start with"] select'); if (s) s.value = p.from; } }

  /* ---------- Hands ---------- */
  var queue = [], act = null, dn = null, col = 1, comb = false;
  function at(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height]; }
  function flush() { if (act) { step(T, act.o); act = null; } while (queue.length) step(T, queue.shift()); dirty = true; }
  function ring(x, y, a) { rings[ri++ % 4] = [x * A, y, 0, a]; }
  function touched() { $('tip').hidden = true; undoable(); later(); }
  cv.addEventListener('pointerdown', function (e) { if (e.button || !T) return; var p = at(e); dn = { id: e.pointerId, x: p[0], y: p[1], sx: e.clientX, sy: e.clientY, mv: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) {
    if (!dn || e.pointerId !== dn.id) return; if (!dn.mv) { if (Math.hypot(e.clientX - dn.sx, e.clientY - dn.sy) < 8) return; dn.mv = true; group++; flush(); }
    var p = at(e), dx = (p[0] - dn.x) * A, dy = p[1] - dn.y; if (Math.hypot(dx, dy) < .012) return;
    step(T, add({ k: 't', s: [dn.x, dn.y, p[0], p[1]], n: comb ? 6 : 0, gap: .045, z: comb ? .0085 : .032 })); dn.x = p[0]; dn.y = p[1]; dirty = true;
  });
  function up(e) {
    if (!dn || e.pointerId !== dn.id) return; if (!dn.mv && e.type === 'pointerup') drip(dn.x, dn.y); dn = null; touched();
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function drip(x, y) { group++; ring(x, y, 1); for (var i = 0; i < 3; i++) { queue.push(add({ k: 'd', x: x + rnd(-.004, .004), y: y + rnd(-.004, .004), r: .072 - i * .019, c: i === 1 && col % 2 ? 0 : 1 + (col + i * 2) % 5 })); } col++; }
  cv.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); drip(rnd(.12, .88), rnd(.12, .88)); touched(); });

  var last = performance.now(), t0 = last;
  function tick(ts) {
    requestAnimationFrame(tick); var dt = Math.min(.04, (ts - last) / 1000); last = ts; if (!T || busy) return; rings.forEach(function (r) { r[2] += dt; });
    if (!act && queue.length) act = { o: queue.shift(), t: 0 }; var src = T.l[T.n];
    if (act) { act.t += dt / (still ? .01 : .26); if (act.t >= 1) { step(T, act.o); act = null; src = T.l[T.n]; } else src = step(T, act.o, Math.pow(Math.sin(act.t * 1.5708), .8)); dirty = true; }
    if (still && !dirty) return; dirty = false; show(src, (ts - t0) / 1000, 1);
  }

  /* ---------- For the printer: the same touches again, on a larger sheet ---------- */
  var busy = false, timer = 0;
  function large(h) {
    if (!gl) return false; flush(); h = Math.min(h, big) | 0; var w = h * A | 0, P = pool(w, h); ops.forEach(function (o) { step(P, o); });
    var ow = cv.width, oh = cv.height; cv.width = w; cv.height = h; show(P.l[P.n], 0, 0); out.width = w; out.height = h; out.getContext('2d').drawImage(cv, 0, 0); cv.width = ow; cv.height = oh; free(P); dirty = true; return gl.getError() === 0;
  }
  function later() { clearTimeout(timer); timer = setTimeout(function () { if (dn || busy) later(); else large(1400); }, 700); }
  function best(then) { clearTimeout(timer); large(matchMedia('(pointer: coarse)').matches ? 2200 : 3300); then(); }

  /* ---------- What is cut out of the sheet ---------- */
  var FONT = '"Bricolage Grotesque", system-ui, sans-serif', mc = document.createElement('canvas').getContext('2d');
  function fit(s, w, h, max) { /* the largest size at which the words fit, over as many lines as needed */
    var t = s.split(' ').reduce(function (l, k) { return l.concat(k.length > 13 ? k.match(/.{1,11}/g) : k); }, []), f, L; for (f = max; f > 7; f -= .5) { mc.font = '800 ' + f + 'px ' + FONT; L = ['']; t.forEach(function (k) { var n = L[L.length - 1], q = n ? n + ' ' + k : k; if (!n || mc.measureText(q).width * .97 <= w) L[L.length - 1] = q; else L.push(k); }); if (L.length * f * 1.04 <= h && L.every(function (l) { return mc.measureText(l).width * .97 <= w; })) break; } return { f: f, L: L };
  }
  function label(x, y, w, h, s, max) { /* a paper label, words in the middle */
    if (!s) return ''; var q = fit(s, w - 26, h - 22, max), lh = q.f * 1.04, y0 = y + h / 2 - q.L.length * lh / 2 + q.f * .80;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="#fffdf6"/><rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + (w - 10) + '" height="' + (h - 10) + '" rx="4" fill="none" stroke="#0e2148" stroke-width="1.300"/>' + q.L.map(function (l, i) { return '<text x="' + (x + w / 2) + '" y="' + (y0 + i * lh).toFixed(1) + '" font-size="' + q.f + '" font-weight="800" letter-spacing="-.02em" text-anchor="middle" fill="#0e2148">' + esc(l) + '</text>'; }).join('');
  }
  function cut(d) { return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="3"/><path d="' + d + '" fill="none" stroke="#0e2148" stroke-width="1.200" stroke-dasharray="6 5"/>'; }
  function box(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'z'; }
  function layout(o) {
    var W = o.a4 ? 794 : 816, H = o.a4 ? 1123 : 1056, s = '', i, x, y;
    function white(cells) { return '<path fill="#fff" fill-rule="evenodd" d="' + box(0, 0, W, H) + cells.map(function (c) { return box(c[0], c[1], c[2], c[3]); }).join('') + '"/>'; }
    if (o.make === 'bookmarks') {
      var bw = 184, bh = 580, mx = (W - bw * 4) / 2, my = (H - bh - bw * 2) / 2, c = []; for (i = 0; i < 4; i++) c.push([mx + i * bw, my, bw, bh]); var hw = 580, hx = mx; for (i = 0; i < 2; i++) c.push([hx, my + bh + i * bw, hw, bw]);
      s = white(c) + c.map(function (q, n) { var t = n > 3 ? 'translate(' + (q[0] + q[2]) + ' ' + q[1] + ') rotate(90)' : 'translate(' + q[0] + ' ' + q[1] + ')'; return '<g transform="' + t + '">' + label(18, 330, bw - 36, 150, o.words, 34) + '</g>' + cut(box(q[0], q[1], q[2], q[3])); }).join('');
    } else if (o.make === 'tags') {
      var tw = 184, th = 316, tx = (W - tw * 4) / 2, ty = (H - th * 3) / 2, r = []; for (i = 0; i < 12; i++) r.push([tx + (i % 4) * tw, ty + (i / 4 | 0) * th, tw, th]);
      s = white(r) + r.map(function (q) { x = q[0]; y = q[1]; return (o.words ? label(x + 18, y + 128, tw - 36, 84, o.words, 28) : '') + '<rect x="' + (x + 18) + '" y="' + (y + 222) + '" width="' + (tw - 36) + '" height="74" rx="7" fill="#fffdf6"/><g font-size="13" font-weight="700" fill="#0e2148"><text x="' + (x + 28) + '" y="' + (y + 248) + '">To</text><text x="' + (x + 28) + '" y="' + (y + 280) + '">From</text></g><path d="M' + (x + 48) + ' ' + (y + 250) + 'H' + (x + tw - 28) + 'M' + (x + 64) + ' ' + (y + 282) + 'H' + (x + tw - 28) + '" stroke="#0e2148" stroke-width="1"/><circle cx="' + (x + tw / 2) + '" cy="' + (y + 32) + '" r="10" fill="#fff" stroke="#0e2148" stroke-width="1.200"/>' + cut(box(x, y, tw, th)); }).join('');
    } else if (o.make === 'card') {
      s = label(W / 2 - 190, H * .75 - 95, 380, 190, o.words, 60) + '<path d="M0 ' + H / 2 + 'H26M' + (W - 26) + ' ' + H / 2 + 'H' + W + '" stroke="#fff" stroke-width="4"/><path d="M0 ' + H / 2 + 'H26M' + (W - 26) + ' ' + H / 2 + 'H' + W + '" stroke="#0e2148" stroke-width="1.500" stroke-dasharray="6 5"/>';
    } else s = label(W / 2 - 170, H / 2 - 80, 340, 160, o.words, 52);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" font-family=\'' + FONT + '\'>' + s + '</svg>';
  }
  function read() { return { make: val('make'), a4: val('paper') === 'a4', words: clean($('f-words').value).slice(0, 40) }; }
  function dress() {
    var o = read(), r = o.a4 ? 210 / 297 : 8.5 / 11; wrap.classList.toggle('paper-a4', o.a4); over.innerHTML = layout(o); $('size-hint').textContent = DOWN[o.make][o.a4 ? 1 : 0]; stage.dataset.theme = val('theme');
    $('btn-print').textContent = { bookmarks: 'Print bookmarks', tags: 'Print gift tags', card: 'Print the card', sheet: 'Print the paper' }[o.make];
    var t = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' })); t.textContent = '@page { size: ' + (o.a4 ? 'A4' : 'letter') + ' portrait; margin: 0; }'; if (Math.abs(r - A) > 1e-4) { A = r; size(true); }
  }
  function size(force) { var b = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!b || !gl) return; if (!force && Math.abs(cv.width - Math.round(b * d)) < 2) return; cv.width = Math.round(b * d); cv.height = Math.round(h * d); rebuild(); later(); }

  $('controls').addEventListener('input', function (e) { if (e.target.id === 'f-words') dress(); });
  $('controls').addEventListener('change', function (e) { var n = e.target.name; if (n === 'start') fresh(); else if (n === 'theme') { dress(); rebuild(); later(); } else dress(); });
  $('btn-comb').addEventListener('click', function () { comb = !comb; this.setAttribute('aria-pressed', String(comb)); });
  $('btn-undo').addEventListener('click', function () { var g = ops.reduce(function (m, o) { return Math.max(m, o.g); }, 0); if (g) ops = ops.filter(function (o) { return o.g !== g; }); else if (past.length) back(); else return; rebuild(); undoable(); later(); });
  $('btn-new').addEventListener('click', fresh);
  /* The paper goes down on the paint and comes up printed. */
  $('btn-print').addEventListener('click', function () {
    if (busy) return; if (still || !gl) { best(function () { window.print(); }); return; } busy = true; wrap.classList.add('is-laid');
    setTimeout(function () { best(function () { wrap.classList.add('is-dry'); wrap.classList.remove('is-laid'); setTimeout(function () { busy = false; window.print(); setTimeout(function () { wrap.classList.remove('is-dry'); }, 400); }, 950); }); }, 700);
  });

  /* Presets from the address bar, e.g. ?make=tags&theme=holly&start=comb&words=Merry+Christmas&paper=a4 */
  var q = new URLSearchParams(location.search);
  ['make', 'theme', 'start', 'paper'].forEach(function (n) { var v = q.get(n), e = v && document.querySelector('input[name="' + n + '"][value="' + v.replace(/[^a-z0-9]/gi, '') + '"]'); if (e) e.checked = true; });
  if (q.has('words')) $('f-words').value = q.get('words').slice(0, 40);
  $('year').textContent = new Date().getFullYear();
  if (gl) { pd = make(DROP, 'R A X D K'); pt = make(TINE, 'R A X S G'); ps = make(SHOW, 'R A X T WET RP'); big = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), 3300); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); T = null; plain(); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); }); }
  /* No graphics card: rings of color, still printable. */
  function plain() { var w = out.width = 1275, h = out.height = Math.round(1275 / A), g = out.getContext('2d'), c = pal(), i, j; g.fillStyle = c[0]; g.fillRect(0, 0, w, h); for (i = 0; i < 70; i++) { var x = rnd(0, w), y = rnd(0, h), r = rnd(60, 190); for (j = 0; j < 4; j++) { g.fillStyle = c[(i + j * 2) % 6]; g.beginPath(); g.ellipse(x, y, r * (1 - j * .24), r * (1 - j * .24) * rnd(.85, 1.1), i, 0, 7); g.fill(); } } wrap.classList.add('is-plain'); $('tip').hidden = true; }
  dress(); size(true); from = val('start') || 'stone'; START[from](); group = 1; if (gl) { rebuild(); later(); requestAnimationFrame(tick); } else { plain(); $('controls').addEventListener('change', function (e) { if (e.target.name === 'theme') plain(); }); } undoable();
  window.addEventListener('resize', function () { size(); }); if (document.fonts && document.fonts.ready) document.fonts.load('800 30px "Bricolage Grotesque"').then(dress, dress);
  window.__marble = { get ops() { return ops.length; }, get print() { return [out.width, out.height]; }, get busy() { return busy; }, get queue() { return queue.length + (act ? 1 : 0); } };
})();
