/* The printable wall: filter the sheets, and bring the one being pointed at close enough to read. */
(function () {
  'use strict';
  var form = document.getElementById('filters'), found = document.getElementById('found'), grid = document.getElementById('all');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.item'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, when = '';

  /* ---------- What comes first ---------- */
  /* The page starts with Valentine's Day. In other seasons what fits them moves up, the ones made only for them first,
     and what is only for a day that has passed goes to the end. */
  var now = new Date(), day = (now.getMonth() + 1) * 100 + now.getDate();
  var season = day >= 1101 && day <= 1226 ? 'christmas' : day >= 215 && day <= 425 ? 'easter' : day > 425 && day < 1101 ? 'tooth' : '';
  var past = season === 'christmas' ? [] : season === 'easter' ? ['christmas', 'valentine'] : ['christmas', 'valentine', 'easter'];
  function tags(t) { return t.dataset.when.split(' '); }
  function rank(t) { var g = tags(t); return g.indexOf(season) >= 0 ? g.length : g.every(function (x) { return past.indexOf(x) >= 0; }) ? 99 : 50; }
  if (season) {
    tiles.sort(function (a, b) { return rank(a) - rank(b); });
    tiles.forEach(function (t, n) { if (n < 8) t.querySelector('img').loading = 'eager'; grid.appendChild(t); });
    var chip = form && form.querySelector('input[value="' + season + '"]');
    if (chip) form.querySelector('label').after(chip.parentNode);
  }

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
  if (!form) { feed(tiles.filter(onScreen)); return; }   /* The short walls in other languages have none. */
  function fits(t, w) { return !w || tags(t).indexOf(w) >= 0; }
  /* With a filter on, what is made only for that day comes first. */
  var laid = '';
  function lay(pick) {
    if (pick === laid) return;
    laid = pick;
    (pick ? tiles.slice().sort(function (a, b) { return tags(a).length - tags(b).length; }) : tiles).forEach(function (t) { grid.appendChild(t); });
  }
  function apply(quiet) {
    lay(when);
    var shown = tiles.filter(function (t) { t.hidden = !fits(t, when); if (t.hidden) away(t); return !t.hidden; });
    form.querySelectorAll('input').forEach(function (i) { i.checked = i.value === when; });
    found.textContent = shown.length + (shown.length === 1 ? ' printable' : ' printables');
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
