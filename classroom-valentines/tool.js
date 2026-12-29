/* Classroom valentines. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';
  var FLAT = window.VALENTINE_ART, CATS = window.STAND_CATS, ART = Object.assign({}, FLAT, CATS), IDS = Object.keys(FLAT), PER = 8, MAX = 40;
  var $ = function (id) { return document.getElementById(id); };
  var wrap = $('sheetWrap'), variant = 0, custom = {}, page = 0, pages = 1;
  function val(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  /* "1. Ava" and "- Ava" come out as Ava. On a list with one child per line, "Smith, Tom" comes out as Tom Smith. A single line, or a line with several commas, is split at the commas. */
  var flipped = '';
  function names() {
    var rows = $('f-names').value.split(/\n/).map(function (s) { return clean(s).replace(/^(\d+[.)]|[-*•])\s*/, '').replace(/[\s,;]+$/, ''); }).filter(Boolean), out = [];
    flipped = '';
    rows.forEach(function (s) {
      var p = s.split(/\s*[,;]\s*/).filter(Boolean);
      if (rows.length > 1 && p.length === 2 && s.indexOf(',') > 0) { flipped = flipped || s; out.push(p[1] + ' ' + p[0]); } else out = out.concat(p);
    });
    return out.map(function (s) { return s.slice(0, 24).trim(); }).filter(Boolean);
  }
  function cats() { return val('shape') === 'cats'; }
  function picked() { if (cats()) return Object.keys(CATS); return Array.prototype.map.call(document.querySelectorAll('input[name="art"]:checked'), function (i) { return i.value; }); }

  function card(id, to, from) {
    var a = ART[id], c = el('div', 'v'), box = el('div', a.stand ? 'cat' : 'v-in'), art = el('div', 'v-art'), mid = el('div', 'v-mid'), who = el('div', 'v-who');
    box.style.setProperty('--v', a.bg); box.style.setProperty('--vi', a.ink);
    if (a.stand) box.innerHTML = a.art; else art.innerHTML = a.art;
    var say = el('div', 'v-say', custom[id] != null ? custom[id] : a.say[variant]);
    say.contentEditable = 'true'; say.spellcheck = true; say.dataset.art = id;
    say.setAttribute('role', 'textbox'); say.setAttribute('aria-label', a.label + ' card message. You can edit it.');
    mid.appendChild(say);
    [['To', to], ['From', from]].forEach(function (p) { var s = el('span', '', p[0]); s.appendChild(el('b', '', p[1])); who.appendChild(s); });
    if (!a.stand) box.appendChild(art);
    box.appendChild(mid); box.appendChild(who);
    if (a.stand) return box;
    c.appendChild(box);
    return c;
  }

  function show() {
    page = Math.max(0, Math.min(page, pages - 1));
    wrap.querySelectorAll('.sheet').forEach(function (s, i) { s.classList.toggle('is-on', i === page); });
    $('pager').hidden = pages < 2;
    $('pg-now').textContent = 'Page ' + (page + 1) + ' of ' + pages;
    $('pg-prev').disabled = page === 0; $('pg-next').disabled = page === pages - 1;
  }
  function render() {
    var list = names(), over = list.length > MAX, art = picked(), from = clean($('f-from').value);
    list = list.slice(0, MAX);
    PER = cats() ? 6 : 8; $('arts').hidden = cats(); $('cat-how').hidden = !cats();
    pages = list.length ? Math.ceil(list.length / PER) : +val('pages');
    $('row-pages').hidden = list.length > 0;
    var spare = pages * PER - list.length;
    $('count').textContent = !list.length ? 'No list yet, so the cards have a line to write on.'
      : list.length + (list.length === 1 ? ' name, ' : ' names, ') + pages + (pages === 1 ? ' page' : ' pages') + (spare ? ', with ' + spare + ' blank to spare.' : '.') + (over ? ' Only the first ' + MAX + ' names fit. Print the rest separately.' : '') + (flipped ? ' “' + flipped + '” is read as last name, first name. Two children? Put each on a separate line.' : '');
    wrap.classList.toggle('paper-a4', val('paper') === 'a4');
    wrap.textContent = '';
    for (var p = 0; p < pages; p++) {
      var s = el('article', 'sheet ink-' + val('ink') + (cats() ? ' is-cats' : ''));
      for (var i = 0; i < PER; i++) { var n = p * PER + i; s.appendChild(card(art[n % art.length], list[n] || '', from)); }
      wrap.appendChild(s);
    }
    /* The page size has to be set in an @page rule, which cannot read CSS variables. */
    var tag = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    tag.textContent = '@page { size: ' + (val('paper') === 'a4' ? 'A4' : 'letter') + ' portrait; margin: 0; }';
    /* The last drawing cannot be switched off. */
    document.querySelectorAll('input[name="art"]').forEach(function (i) { i.disabled = !cats() && i.checked && art.length === 1; });
    show(); fit();
  }

  /* Shrink what does not fit. Pages that are not showing are measured too, so they print right. */
  function fitSay(t) {
    var mid = t.parentNode, fs = 3.7;
    t.style.setProperty('--fs', fs);
    while (fs > 1.3 && (mid.scrollHeight > mid.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1)) { fs = Math.round((fs - .1) * 10) / 10; t.style.setProperty('--fs', fs); }
  }
  function fit() {
    var sheets = wrap.querySelectorAll('.sheet');
    sheets.forEach(function (s, i) {
      sheets.forEach(function (o, j) { o.classList.toggle('is-on', i === j); });
      s.querySelectorAll('.v-say').forEach(fitSay);
      s.querySelectorAll('.v-who b').forEach(function (b) { var k = 1; b.style.setProperty('--nk', k); while (b.scrollWidth > b.clientWidth + 1 && k > .4) { k -= .05; b.style.setProperty('--nk', k); } });
    });
    show();
  }

  /* ---------- Wiring ---------- */
  IDS.forEach(function (id) {
    var l = el('label'), i = el('input'); i.type = 'checkbox'; i.name = 'art'; i.value = id; i.checked = !ART[id].extra;
    l.appendChild(i); l.appendChild(el('b', '', ART[id].label)); $('arts').appendChild(l);
  });
  $('controls').addEventListener('input', render);
  $('pg-prev').addEventListener('click', function () { page--; show(); });
  $('pg-next').addEventListener('click', function () { page++; show(); });
  $('btn-shuffle').addEventListener('click', function () { variant = 1 - variant; custom = {}; render(); });
  /* A reworded message goes on every card with the same drawing. */
  wrap.addEventListener('input', function (e) {
    var t = e.target.closest('.v-say'); if (!t) return;
    custom[t.dataset.art] = clean(t.innerText); fitSay(t);
    wrap.querySelectorAll('.v-say[data-art="' + t.dataset.art + '"]').forEach(function (o) { if (o !== t) o.textContent = custom[t.dataset.art]; });
  });
  wrap.addEventListener('focusout', function (e) {
    var t = e.target.closest('.v-say'); if (!t || custom[t.dataset.art] == null) return;
    var id = t.dataset.art;
    if (!custom[id]) delete custom[id];
    wrap.querySelectorAll('.v-say[data-art="' + id + '"]').forEach(function (o) { o.textContent = custom[id] != null ? custom[id] : ART[id].say[variant]; });
    fit();
  });
  wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.closest('.v-say')) { e.preventDefault(); e.target.blur(); } });
  wrap.addEventListener('paste', function (e) { if (!e.target.closest('.v-say')) return; e.preventDefault(); document.execCommand('insertText', false, clean((e.clipboardData || window.clipboardData).getData('text'))); });
  $('btn-print').addEventListener('click', function () { fit(); window.print(); });
  window.addEventListener('beforeprint', fit);
  window.addEventListener('resize', fit);

  /* Optional presets from the address bar, e.g. ?art=rocket,robot&ink=save */
  var q = new URLSearchParams(location.search), want = (q.get('art') || '').split(',').filter(function (id) { return IDS.indexOf(id) >= 0; });
  if (want.length) document.querySelectorAll('input[name="art"]').forEach(function (i) { i.checked = want.indexOf(i.value) >= 0; });
  ['shape', 'ink', 'paper', 'pages'].forEach(function (n) {
    var v = (q.get(n) || '').replace(/[^a-z0-9]/gi, ''), i = v && document.querySelector('input[name="' + n + '"][value="' + v + '"]');
    if (i) i.checked = true;
  });
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
