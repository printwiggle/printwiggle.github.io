/* Tooth Fairy Certificate Maker. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';

  // ---------- Wording. All copy is original to this site. ----------
  // A page in another language sets window.CARD_TEXT before this file loads. "@" stands for the name, the date or the number.
  // "{a|b}" lets a line change with the signer: b is used when the name in "Signed by" matches T.altSign.
  var T = Object.assign({
    BODY: {
      sparkling: [
        'The tooth was inspected by moonlight and found to be sparkling clean. It now holds a place of honor in the royal collection.',
        'After careful inspection, this tooth earned top marks for shine. It was clearly brushed every morning and every night.',
        'This tooth passed inspection with flying colors and has been filed under \u201CExtra Shiny.\u201D'
      ],
      good: [
        'The tooth was inspected by moonlight and found to be in fine condition. A little extra brushing and the next one will dazzle.',
        'After careful inspection, this tooth was accepted with thanks. Two minutes of brushing, twice a day, will make the next one shine.',
        'This tooth passed inspection and has been added to the collection. Keep up the brushing!'
      ],
      needs: [
        'The tooth was inspected by moonlight and accepted, with a friendly reminder to brush for two minutes, morning and night.',
        'After careful inspection, a few sugar bug footprints were found. The holder promises to brush extra well from now on.',
        'This tooth has been accepted on one condition: more brushing, especially at the back.'
      ],
      lost: [
        'The tooth itself went missing before collection, which happens more often than you would think. It has been counted all the same.',
        'No tooth was found at the scene, but the gap in the smile is proof enough. This loss is officially on record.',
        'Although the tooth escaped, the Tooth Fairy\u2019s records confirm that it came out fair and square.'
      ]
    },
    // The line under the name. {on} is the date phrase, or nothing when the date is hidden.
    first: 'has lost a very first tooth{on}. ', nth: 'has lost a @ baby tooth{on}. ', any: 'has lost a baby tooth{on}. ', on: ' on @',
    blankText: 'has lost tooth number ______ on ______________________. The tooth has been inspected, counted and added to the Tooth Fairy\u2019s collection.',
    ordinal: function (n) {
      var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    },
    title: 'Official Lost Tooth Certificate', name: 'Your Child\u2019s Name', sign: 'The Tooth Fairy', seal: 'Tooth No. @', sealPlain: 'Official',
    blank: 'Blank version', back: 'Back to filled-in version',
    locale: 'en-US'
  }, window.CARD_TEXT);

  var $ = function (id) { return document.getElementById(id); };
  var wrap = $('sheetWrap'), sheet = $('sheet'), bodyEl = $('c-body'), nameEl = $('c-name'), textEl = $('c-text'), titleEl = $('c-title');
  var variant = 0, blank = false, edited = false;
  var DEFAULT_TITLE = T.title;

  function val(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function voice(line) {
    var other = T.altSign && T.altSign.test($('f-sign').value);
    return line.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, other ? '$2' : '$1');
  }
  function dateText() {
    var d = $('f-date').value;
    if (!d) return '';
    var dt = new Date(d + 'T12:00:00');
    return isNaN(dt) ? '' : dt.toLocaleDateString(T.locale, { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function buildText() {
    var num = parseInt($('f-num').value, 10) || 0;
    var date = dateText();
    if (blank) {
      textEl.textContent = voice(T.blankText);
      textEl.contentEditable = 'false';
      return;
    }
    textEl.contentEditable = 'true';
    var lead = num === 1 ? T.first : num > 1 ? T.nth.replace('@', T.ordinal(num)) : T.any;
    textEl.textContent = lead.replace('{on}', date ? T.on.replace('@', date) : '') + voice(T.BODY[val('care')][variant % 3]);
  }

  function applyLook() {
    sheet.className = 'sheet theme-' + val('theme') + ' style-' + val('style') + ' font-' + val('font');
    wrap.classList.toggle('paper-a4', val('paper') === 'a4');

    var num = parseInt($('f-num').value, 10) || 0;
    nameEl.textContent = blank ? '' : (clean($('f-name').value) || T.name);
    $('c-date').textContent = blank ? '' : dateText();
    $('c-sign').textContent = clean($('f-sign').value) || T.sign;
    $('c-seal-text').textContent = blank || !num ? T.sealPlain : T.seal.replace('@', num);

    // The page size has to be set in an @page rule, which cannot read CSS variables.
    var tag = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    tag.textContent = '@page { size: ' + (val('paper') === 'a4' ? 'A4' : 'letter') + ' landscape; margin: 0; }';
  }

  // Shrink the name until it fits on its line.
  function fitName() {
    var nk = 1, guard = 0;
    nameEl.style.setProperty('--nk', nk);
    while (nameEl.scrollWidth > nameEl.clientWidth + 1 && nk > 0.2 && guard++ < 60) {
      nk = Math.round((nk - 0.03) * 100) / 100;
      nameEl.style.setProperty('--nk', nk);
    }
  }
  // Start large and shrink everything until it fits the sheet. The name is refitted at each size.
  function fit() {
    var k = 1.3, guard = 0;
    sheet.style.setProperty('--k', k);
    fitName();
    while (bodyEl.scrollHeight > bodyEl.clientHeight + 1 && k > 0.55 && guard++ < 40) {
      k = Math.round((k - 0.025) * 1000) / 1000;
      sheet.style.setProperty('--k', k);
      fitName();
    }
  }

  function render(rewrite) {
    applyLook();
    if (rewrite !== false) {
      buildText();
      edited = false;
      $('edit-note').hidden = true;
    }
    fit();
  }

  // ---------- Wiring ----------
  var looksOnly = { theme: 1, style: 1, font: 1, paper: 1 };
  var looksOnlyIds = { 'f-name': 1, 'f-sign': 1 };

  function onForm(e) {
    var t = e.target;
    var keepText = (t.name && looksOnly[t.name]) || looksOnlyIds[t.id];
    render(!(keepText && edited));
  }
  $('controls').addEventListener('input', onForm);
  $('controls').addEventListener('change', onForm);

  textEl.addEventListener('input', function () {
    edited = true;
    $('edit-note').hidden = false;
    fit();
  });
  titleEl.addEventListener('input', fit);
  titleEl.addEventListener('blur', function () {
    if (!clean(titleEl.textContent)) { titleEl.textContent = DEFAULT_TITLE; fit(); }
  });

  // Paste as plain text so the certificate keeps its own styling. No line breaks in the title.
  [textEl, titleEl].forEach(function (el) {
    el.addEventListener('paste', function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData('text');
      document.execCommand('insertText', false, clean(text));
    });
  });
  titleEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); titleEl.blur(); } });

  $('btn-shuffle').addEventListener('click', function () {
    variant = (variant + 1) % 3;
    render(true);
  });

  $('btn-blank').addEventListener('click', function () {
    blank = !blank;
    this.setAttribute('aria-pressed', String(blank));
    this.textContent = blank ? T.back : T.blank;
    $('btn-shuffle').disabled = blank;
    render(true);
  });

  // Buttons that fill in "Signed by". Only some languages have them.
  document.querySelectorAll('[data-sign]').forEach(function (b) {
    b.addEventListener('click', function () { $('f-sign').value = b.dataset.sign; $('f-sign').dispatchEvent(new Event('input', { bubbles: true })); });
  });

  $('btn-print').addEventListener('click', function () {
    fit();
    window.print();
  });

  window.addEventListener('beforeprint', fit);
  window.addEventListener('resize', fit);

  // ---------- Start-up ----------
  // Optional presets from the address bar, e.g. ?name=Mia&num=3&care=needs&theme=gold&paper=a4
  var q = new URLSearchParams(location.search);
  ['care', 'theme', 'style', 'font', 'paper'].forEach(function (n) {
    var v = q.get(n);
    if (!v) return;
    var el = document.querySelector('input[name="' + n + '"][value="' + v.replace(/[^a-z0-9]/gi, '') + '"]');
    if (el) el.checked = true;
  });
  if (q.get('name')) $('f-name').value = q.get('name').slice(0, 28);
  if (q.get('sign')) $('f-sign').value = q.get('sign').slice(0, 30);
  if (q.has('num')) { var n = parseInt(q.get('num'), 10); $('f-num').value = n >= 1 && n <= 20 ? String(n) : ''; }
  if (/^[0-2]$/.test(q.get('v') || '')) variant = +q.get('v');
  if (q.get('blank') === '1') { blank = true; $('btn-blank').setAttribute('aria-pressed', 'true'); $('btn-blank').textContent = T.back; $('btn-shuffle').disabled = true; }

  var now = new Date();
  var iso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  $('f-date').value = q.get('date') === 'none' ? '' : (/^\d{4}-\d{2}-\d{2}$/.test(q.get('date') || '') ? q.get('date') : iso);
  $('year').textContent = now.getFullYear();

  render(true);
  // Fonts can finish loading after the first layout; fit once more when they have.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
