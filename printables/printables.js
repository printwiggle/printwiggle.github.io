/* The printable wall: filter the sheets, and bring the one being pointed at close enough to read. */
(function () {
  'use strict';
  var form = document.getElementById('filters'), found = document.getElementById('found'), grid = document.getElementById('all');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.item'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, when = '';

  /* ---------- Reading ---------- */
  function near(t) { t.classList.add('near'); }
  function away(t) { t.classList.remove('near'); }
  tiles.forEach(function (t) {
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') near(t); });
    t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') away(t); });
    t.addEventListener('focusin', function () { if (t.querySelector(':focus-visible')) near(t); });
    t.addEventListener('focusout', function () { away(t); });
  });
  /* No mouse: the row in the middle of the screen comes close by itself. */
  if (!still && !matchMedia('(hover: hover)').matches && window.IntersectionObserver) {
    var mid = new IntersectionObserver(function (list) { list.forEach(function (e) { if (e.isIntersecting) near(e.target); else away(e.target); }); }, { rootMargin: '-54% 0px -45% 0px' });
    tiles.forEach(function (t) { mid.observe(t); });
  }

  /* ---------- Printing in ---------- */
  function feed(list) {
    if (still) return;
    list.forEach(function (t, n) { t.classList.remove('feed'); void t.offsetWidth; t.style.setProperty('--n', Math.min(n, 9)); t.classList.add('feed'); });
  }
  grid.addEventListener('animationend', function (e) { var t = e.target.closest('.item'); if (t) t.classList.remove('feed'); });
  function onScreen(t) { var b = t.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; }

  /* ---------- Filters ---------- */
  function fits(t, w) { return !w || t.dataset.when.split(' ').indexOf(w) >= 0; }
  function apply(quiet) {
    var shown = tiles.filter(function (t) { t.hidden = !fits(t, when); if (t.hidden) away(t); return !t.hidden; });
    form.querySelectorAll('input').forEach(function (i) { i.checked = i.value === when; });
    found.textContent = shown.length + ' ' + (shown.length === 1 ? found.dataset.one || 'printable' : found.dataset.many || 'printables');
    if (!quiet) {
      /* Far down the wall: go back up to where the results start. */
      var start = grid.getBoundingClientRect().top + scrollY - form.offsetHeight;
      if (getComputedStyle(form).position === 'sticky' && scrollY > start) scrollTo(0, start);
    }
    feed(shown.filter(onScreen));
  }
  /* printables/#birthday can be linked to directly. */
  function fromAddress() {
    var w = location.hash.slice(1);
    when = /^[a-z]+$/.test(w) && form.querySelector('input[value="' + w + '"]') ? w : '';
  }
  form.addEventListener('change', function (e) {
    when = e.target.value;
    history.replaceState(null, '', when ? '#' + when : location.pathname);
    apply();
  });
  addEventListener('hashchange', function () { if (location.hash !== '#all') { fromAddress(); apply(); } });
  form.hidden = false;
  fromAddress(); apply(true);
})();
