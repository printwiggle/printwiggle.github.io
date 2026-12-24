/* The marbled sheets are wet: pointing at one drips paint on it, as a tap does in the bookmark maker.
   Each drop opens as rings of color and pushes the pattern aside; the labels and cut lines lie on top and stay still.
   When the pointer leaves, the sheet goes back to its picture. Without WebGL, with reduced motion or on save-data it stays a picture. */
(function () {
  'use strict';
  var tiles = [].slice.call(document.querySelectorAll('.item.water')), net = navigator.connection;
  if (!tiles.length || matchMedia('(prefers-reduced-motion: reduce)').matches || net && net.saveData) return;
  /* The same paints as in the maker. The first is the water. */
  var INK = { classic: ['#f1e6cf', '#1f3a5f', '#a8392a', '#d69a3c', '#2f6458', '#e3a78f'], ocean: ['#eaf6f4', '#0f4c81', '#2a9d9a', '#8fd6cf', '#f2b880', '#133a5e'] };
  var hover = matchMedia('(hover: hover)').matches, GROW = .3, MOST = 8;
  var VERT = 'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a*2.-1.,0,1);}';
  var HEAD = 'precision highp float;varying vec2 u;uniform vec2 R;uniform float A;uniform sampler2D X;' +
    'vec4 cub(vec2 p){vec2 s=p*R-.5,i=floor(s),f=s-i;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;vec2 a=(i-.5)/R,b=(i+.5+o)/R,c=(i+2.5)/R;' +
    'vec4 r=texture2D(X,vec2(b.x,a.y))*w.x*w0.y+texture2D(X,vec2(a.x,b.y))*w0.x*w.y+texture2D(X,b)*w.x*w.y+texture2D(X,vec2(c.x,b.y))*w3.x*w.y+texture2D(X,vec2(b.x,c.y))*w.x*w3.y;return clamp(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.,1.);}';
  /* A drop pushes the rest outward and keeps every area the same, as it does on water. */
  var DROP = HEAD + 'uniform vec3 D;uniform vec4 K;void main(){vec2 p=vec2(u.x*A,u.y),d=p-D.xy;float an=atan(d.y,d.x),r=D.z*(1.+.016*sin(an*2.+D.x*40.)+.008*sin(an*3.+D.y*50.)),l=length(d),e=1.2/R.y;vec4 o=l>r?cub((D.xy+d*sqrt(max(0.,1.-r*r/(l*l))))/vec2(A,1.)):K;if(l>r-e&&l<r+e){vec4 q=cub((D.xy+d/l*.002)/vec2(A,1.));o=mix(K,q,smoothstep(r-e,r+e,l));}gl_FragColor=o;}';
  /* With no ring on the water this is exactly the picture underneath. */
  var SHOW = HEAD + 'uniform vec4 RP[4];void main(){vec2 p=vec2(u.x*A,u.y),s=vec2(0.);for(int i=0;i<4;i++){vec2 d=p-RP[i].xy;float l=length(d),t=RP[i].z;s+=d/max(l,.001)*sin((l-t*.42)*90.)*exp(-abs(l-t*.42)*22.)*exp(-t*1.9)*RP[i].w;}' +
    'vec3 c=cub((p+s*.006)/vec2(A,1.)).rgb;float g=s.y-s.x*.6;gl_FragColor=vec4(c+max(0.,g)*.2-max(0.,-g)*.07,1.);}';

  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function Sheet(tile) {
    var paper = tile.querySelector('.paper'), img = paper.querySelector('img'), src = img.getAttribute('src').replace(/\.webp$/, '');
    var ink = INK[new URLSearchParams(tile.querySelector('a').search).get('theme')] || INK.classic;
    var cv, gl, pd, ps, P, A, flat, top, asked = false, ready = false, dead = false, on = false, waiting = null;
    var queue = [], act = null, rings = [], ri = 0, col = 1, drips = 0, frame = 0, last = 0, off = 0;

    function load() {
      if (asked) return; asked = true;
      var left = 2, bad = function () { dead = true; };
      flat = new Image(); top = new Image();
      [[flat, '-paint'], [top, '-cut']].forEach(function (k) { k[0].onload = function () { if (!--left && !dead) { ready = begin(); if (ready && waiting) { var w = waiting; waiting = null; w(); } } }; k[0].onerror = bad; k[0].alt = ''; k[0].src = src + k[1] + '.webp'; });
    }
    function make(fs, us) {
      var p = gl.createProgram(), u = {};
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      us.split(' ').forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); return { p: p, u: u };
    }
    function texture(w, h) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f };
    }
    function begin() {
      cv = document.createElement('canvas'); cv.width = flat.naturalWidth; cv.height = flat.naturalHeight; A = cv.width / cv.height;
      cv.className = 'wet'; top.className = 'wet'; cv.setAttribute('aria-hidden', 'true');
      gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
      if (!gl || !(pd = make(DROP, 'R A X D K')) || !(ps = make(SHOW, 'R A X RP'))) { dead = true; return false; }
      cv.addEventListener('webglcontextlost', function () { dead = true; clear(); });
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      P = [texture(cv.width, cv.height), texture(cv.width, cv.height)];
      return fresh();
    }
    /* The pattern as it is on the picture. */
    function fresh() {
      queue = []; act = null; drips = 0; rings = [0, 1, 2, 3].map(function () { return [0, 0, 9, 0]; });
      gl.bindTexture(gl.TEXTURE_2D, P[0].t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat); } catch (e) { dead = true; return false; }   /* opened from disk */
      return true;
    }
    function use(g, t, to) { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(g.p); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(g.u.X, 0); gl.uniform2f(g.u.R, cv.width, cv.height); gl.uniform1f(g.u.A, A); }
    function step(o, grow) {
      use(pd, P[0].t, P[1].f); gl.uniform3f(pd.u.D, o.x * A, o.y, o.r * grow); gl.uniform4f(pd.u.K, o.c[0], o.c[1], o.c[2], 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (grow !== 1) return P[1].t; P.reverse(); return P[0].t;
    }
    function draw(now) {
      var dt = Math.max(0, Math.min(.04, (now - last) / 1000)), t = P[0].t;   /* the first frame can be stamped before the drop */
       last = now; frame = 0;
      rings.forEach(function (r) { r[2] += dt; });
      if (!act && queue.length) act = { o: queue.shift(), t: 0 };
      if (act) { act.t += dt / GROW; if (act.t >= 1) { t = step(act.o, 1); act = null; } else t = step(act.o, Math.pow(Math.sin(act.t * 1.5708), .8)); }
      use(ps, t, null); gl.uniform4fv(ps.u.RP, [].concat.apply([], rings)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!on) { on = true; paper.appendChild(cv); paper.appendChild(top); }
      /* Nothing moves any more: keep the last picture and rest. */
      if (act || queue.length || rings.some(function (r) { return r[3] && r[2] < 2.4; })) go();
    }
    function go() { if (!frame && !dead) { frame = requestAnimationFrame(draw); } }
    function clear() { cancelAnimationFrame(frame); frame = 0; if (on) { cv.remove(); top.remove(); on = false; } }

    /* The part of the sheet that shows in its tile, in sheet units with y up. */
    function seen() {
      var s = img.getBoundingClientRect(), t = tile.querySelector('.show').getBoundingClientRect(), L = Math.max(s.left, t.left), Rr = Math.min(s.right, t.right), T = Math.max(s.top, t.top), B = Math.min(s.bottom, t.bottom);
      return { L: L, R: Rr, T: T, B: B, at: function (x, y) { return [(x - s.left) / s.width, 1 - (y - s.top) / s.height]; } };
    }
    function drip(x, y) {
      if (drips >= MOST) return; drips++;
      rings[ri++ % 4] = [x * A, y, 0, 1];
      for (var i = 0; i < 3; i++) queue.push({ x: x + rnd(-.004, .004), y: y + rnd(-.004, .004), r: .072 - i * .019, c: rgb(ink[i === 1 && col % 2 ? 0 : 1 + (col + i * 2) % 5]) });
      col++; last = performance.now(); go();
    }
    return {
      load: load,
      /* x and y on the screen, or parts of what shows when far is true. */
      drip: function me(x, y, far) {
        if (dead) return; if (!ready) { waiting = function () { me(x, y, far); }; load(); return; }
        clearTimeout(off); cv.classList.remove('is-off'); top.classList.remove('is-off');
        var v = seen(), w = v.R - v.L, h = v.B - v.T; if (w < 10 || h < 10) return;
        if (far) { x = v.L + w * x; y = v.T + h * y; }
        var p = v.at(Math.max(v.L + w * .16, Math.min(v.R - w * .16, x)), Math.max(v.T + h * .16, Math.min(v.B - h * .16, y))); drip(p[0], p[1]);
      },
      stay: function () { clearTimeout(off); if (cv) { cv.classList.remove('is-off'); top.classList.remove('is-off'); } },
      leave: function (ms) {
        waiting = null; if (!ready || dead) return; clearTimeout(off);
        off = setTimeout(function () { queue = []; cv.classList.add('is-off'); top.classList.add('is-off'); off = setTimeout(function () { clear(); cv.classList.remove('is-off'); top.classList.remove('is-off'); fresh(); }, 520); }, ms);
      }
    };
  }

  var sheets = tiles.map(Sheet), grid = tiles[0].parentNode;
  if (hover) grid.addEventListener('pointerover', function once() { grid.removeEventListener('pointerover', once); sheets.forEach(function (s) { s.load(); }); });
  tiles.forEach(function (tile, n) {
    var s = sheets[n], x = 0, y = 0, dx = 0, dy = 0, when = 0, wait = 0, inside = false;
    function here() { wait = 0; dx = x; dy = y; when = performance.now(); s.drip(x, y); }
    tile.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; inside = true; x = e.clientX; y = e.clientY; s.stay(); clearTimeout(wait); wait = setTimeout(here, 420); });   /* the sheet comes closer first */
    tile.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (!wait && performance.now() - when > 750 && Math.hypot(x - dx, y - dy) > 56) here(); });
    tile.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; inside = false; clearTimeout(wait); wait = 0; s.leave(350); });
    tile.addEventListener('focusin', function () { if (!inside && tile.querySelector(':focus-visible')) setTimeout(function () { s.drip(.5, .45, true); }, 420); });
    tile.addEventListener('focusout', function () { if (!inside) s.leave(350); });
  });

  /* No mouse: two drops, once, when the sheet reaches the middle of the screen. */
  if (!hover && window.IntersectionObserver) {
    var eye = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (!e.isIntersecting) return; eye.unobserve(e.target);
        var s = sheets[tiles.indexOf(e.target)]; s.load();
        setTimeout(function () { s.drip(.36, .36, true); }, 500); setTimeout(function () { s.drip(.68, .62, true); s.leave(3200); }, 1500);
      });
    }, { rootMargin: '-25% 0px -25% 0px', threshold: .3 });
    tiles.forEach(function (t) { eye.observe(t); });
  }
})();
