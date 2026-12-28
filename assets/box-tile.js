/* Home page, the gift box tile. Point at the box: it rattles, opens and lies down as the sheet you print. Move away and it folds up again.
   The sides are drawn by the box maker itself (printable-gift-box/tool.js). Without a mouse, on narrow windows or with reduced motion the picture stays. */
(function () {
  'use strict';
  var tile = document.querySelector('.t-box'), wide = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
  if (!tile || window.Motion.reduce || !window.IntersectionObserver) return;
  var here = document.currentScript.src.replace(/[^/]*$/, ''), art = tile.querySelector('.tile-art');
  var U = .644, WHO = { shape: 'cube', look: 'party', paper: 'letter', name: 'Mia', from: 'Dad', words: 'Do not shake' };
  var fold, tilt, dust, wait = 0, pop = 0, asked = false;

  function near() {
    if (asked || !wide.matches) return;
    asked = true; seen.disconnect();
    var s = document.createElement('script'), sheet = new Image();
    sheet.src = here + 'printables/party-box.webp';
    s.src = here + '../printable-gift-box/tool.js';
    s.onload = function () { Promise.all([document.fonts.load('800 40px "Bricolage Grotesque"'), sheet.decode()]).then(build, function () {}); };
    document.head.appendChild(s);
  }
  var close = false;
  var seen = new IntersectionObserver(function (e) { close = e[e.length - 1].isIntersecting; if (close) near(); }, { rootMargin: '500px' });
  seen.observe(tile);
  wide.addEventListener('change', function () { if (close) near(); });

  function build() {
    function side(n) { return '<div class="bx-side">' + window.GiftBox.piece(WHO, n) + '<i></i></div>'; }
    fold = document.createElement('div');
    fold.className = 'bx'; fold.setAttribute('aria-hidden', 'true');
    fold.innerHTML = '<span class="bx-floor"></span><div class="bx-tilt"><div class="bx-shake"><div class="bx-box">' + side('bottom') +
      '<div class="bx-left">' + side('left') + '</div><div class="bx-right">' + side('right') + '</div><div class="bx-front">' + side('front') + '</div>' +
      '<div class="bx-back">' + side('back') + '<div class="bx-lid">' + side('lid') + '</div></div>' +
      '<img class="bx-sheet" src="' + here + 'printables/party-box.webp" alt=""></div></div></div>';
    tile.appendChild(fold);
    tilt = fold.querySelector('.bx-tilt');
    dust = window.Motion.bits(tile);
    place();
    tile.classList.add('has-bx');
    window.addEventListener('resize', place);
    tile.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(); });
    tile.addEventListener('pointermove', lean, { passive: true });
    tile.addEventListener('pointerleave', shut);
    tile.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) open(); });
    tile.addEventListener('focusout', function () { if (!tile.matches(':hover')) shut(); });
    if (tile.matches(':hover')) open();
  }

  /* The box rests where the picture was. The sheet uses the full height of the tile and keeps clear of the words. */
  function place() {
    var w = tile.clientWidth, h = tile.clientHeight, clear = tile.querySelector('.tile-text p').offsetWidth + 60;
    var rest = art.offsetTop + 176, k = Math.min((h - 60) / 1100, (w - clear - 30) / 850, .8), x = Math.max(w / 2, clear + 425 * k);
    fold.style.setProperty('--u', U);
    fold.style.setProperty('--y', rest + 'px');
    fold.style.setProperty('--k', (k / U).toFixed(3));
    fold.style.setProperty('--dx', (x - w / 2).toFixed(1) + 'px');
    fold.style.setProperty('--dy', (h / 2 - 145 * k - rest).toFixed(1) + 'px');
  }
  function open() {
    if (!wide.matches || tile.classList.contains('is-awake')) return;
    tile.classList.add('is-awake');
    clearTimeout(wait); clearTimeout(pop);
    wait = setTimeout(function () {
      tile.classList.add('is-open');
      pop = setTimeout(function () {
        var b = fold.getBoundingClientRect();
        dust.emit(b.left, b.top - 60, { count: 34, colors: ['#ffffff', '#ffd23f', '#ff8fb4', '#7fd0ff'], speed: 330, up: 170, size: 12, gravity: 520, life: 1.3, spark: true });
      }, 180);
    }, 520);
  }
  function shut() {
    clearTimeout(wait); clearTimeout(pop);
    tile.classList.remove('is-awake', 'is-open');
    tilt.style.transform = '';
  }
  function lean(e) {
    var b = tile.getBoundingClientRect();
    tilt.style.transform = 'rotateX(' + ((.5 - (e.clientY - b.top) / b.height) * 16).toFixed(1) + 'deg) rotateY(' + (((e.clientX - b.left) / b.width - .5) * 26).toFixed(1) + 'deg)';
  }
})();
