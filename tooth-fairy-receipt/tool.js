/* Tooth Fairy Receipt Maker. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';

  // ---------- Wording. All copy is original to this site. ----------
  var CARE_LABEL = { sparkling: 'Sparkling', good: 'Good', needs: 'Needs more brushing', lost: 'Not found' };
  var PLACE_LABEL = { pillow: 'Under the pillow', box: 'Tooth box', table: 'Bedside table', glass: 'Glass of water' };
  var SYMBOL = { usd: '$', gbp: '\u00A3', eur: '\u20AC', none: '' };

  var NOTE = {
    sparkling: [
      'Thank you for your business. This was one of the shiniest teeth of the week.',
      'A top-quality tooth. Keep brushing and the next one will be worth just as much.',
      'Inspected by moonlight and passed with full marks. See you at the next wiggle!'
    ],
    good: [
      'Thank you for your business. A fine tooth, well looked after.',
      'A good, strong tooth. Brush morning and night to keep the others just as nice.',
      'Inspected by moonlight and accepted with thanks. See you at the next wiggle!'
    ],
    needs: [
      'Thank you for your business. Please brush for two minutes, morning and night.',
      'Accepted, with a note: the teeth at the back would like more attention.',
      'Sugar bug footprints were found during inspection. More brushing, please!'
    ],
    lost: [
      'Tooth not found at pickup. Payment approved anyway, because a lost tooth still counts.',
      'No tooth on site, but the gap in the smile was checked and confirmed.',
      'The tooth got away. The Tooth Fairy has paid in full all the same.'
    ]
  };

  var $ = function (id) { return document.getElementById(id); };
  var wrap = $('sheetWrap'), sheet = $('sheet'), bodyEl = $('r-body'), noteEl = $('r-note');
  var variant = 0, edited = false;

  function val(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function newNumber() {
    var d = ($('f-date').value || '').replace(/-/g, '').slice(2);
    var n = String(Math.floor(Math.random() * 9000) + 1000);
    return 'TF-' + (d ? d + '-' : '') + n;
  }

  // "2" becomes "$2.00"; anything that is not a plain number is printed as typed.
  function amountText() {
    var raw = clean($('f-amount').value);
    if (!raw) return '';
    var sym = SYMBOL[val('cur')];
    var plain = raw.replace(/^[$\u00A3\u20AC]\s*/, '').replace(',', '.');
    if (/^\d+(\.\d{1,2})?$/.test(plain)) return sym + Number(plain).toFixed(2);
    return raw;
  }

  function apply() {
    var care = val('care'), num = parseInt($('f-num').value, 10) || 0;
    sheet.className = 'sheet theme-' + val('theme');
    wrap.classList.toggle('paper-a4', val('paper') === 'a4');
    wrap.classList.toggle('size-tiny', val('size') === 'tiny');
    $('size-hint').hidden = val('size') !== 'tiny';
    $('preview-note').textContent = val('size') === 'tiny' ? '\u00B7 prints at quarter-page size' : '';

    var sign = clean($('f-sign').value) || 'The Tooth Fairy';
    $('r-shop').textContent = sign;
    $('r-sign').textContent = sign;

    var no = clean($('f-no').value);
    $('row-no').hidden = !no;
    $('r-no').textContent = no;

    var d = $('f-date').value, out = '';
    if (d) {
      var dt = new Date(d + 'T12:00:00');
      if (!isNaN(dt)) out = dt.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }
    $('row-date').hidden = !out;
    $('r-date').textContent = out;

    $('r-name').textContent = clean($('f-name').value) || '____________';
    $('r-item').textContent = num === 1 ? 'Baby tooth (first)' : num > 1 ? 'Baby tooth (' + ordinal(num) + ')' : 'Baby tooth';
    $('r-care').textContent = CARE_LABEL[care];
    $('r-place').textContent = care === 'lost' ? 'Taken on trust' : PLACE_LABEL[val('place')];

    var amount = amountText();
    $('r-amount').textContent = amount;
    $('r-amount').classList.toggle('is-empty', !amount);

    var stamp = $('r-stamp');
    var stampText = care === 'lost' ? 'Approved' : amount ? 'Paid' : 'Received';
    stamp.textContent = stampText;
    stamp.classList.toggle('is-small', stampText.length > 4);

    // The page size has to be set in an @page rule, which cannot read CSS variables.
    var tag = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    tag.textContent = '@page { size: ' + (val('paper') === 'a4' ? 'A4' : 'letter') + ' portrait; margin: 0; }';
  }

  // Shrink everything until the receipt fits the sheet.
  function fit() {
    var k = 1;
    sheet.style.setProperty('--k', k);
    var guard = 0;
    while (bodyEl.scrollHeight > bodyEl.clientHeight + 1 && k > 0.55 && guard++ < 40) {
      k = Math.round((k - 0.025) * 1000) / 1000;
      sheet.style.setProperty('--k', k);
    }
  }

  function render(rewrite) {
    apply();
    if (rewrite !== false) {
      noteEl.textContent = NOTE[val('care')][variant % 3];
      edited = false;
      $('edit-note').hidden = true;
    }
    fit();
  }

  // ---------- Wiring ----------
  // Only the condition changes the message; everything else leaves a hand-edited message alone.
  function onForm(e) {
    render(!(edited && e.target.name !== 'care'));
  }
  $('controls').addEventListener('input', onForm);
  $('controls').addEventListener('change', onForm);

  noteEl.addEventListener('input', function () {
    edited = true;
    $('edit-note').hidden = false;
    fit();
  });
  noteEl.addEventListener('paste', function (e) {
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text');
    document.execCommand('insertText', false, clean(text));
  });

  $('btn-shuffle').addEventListener('click', function () {
    variant = (variant + 1) % 3;
    render(true);
  });
  $('btn-newno').addEventListener('click', function () {
    $('f-no').value = newNumber();
    render(false);
  });
  $('btn-print').addEventListener('click', function () {
    fit();
    window.print();
  });

  window.addEventListener('beforeprint', fit);
  window.addEventListener('resize', fit);

  // ---------- Start-up ----------
  // Optional presets from the address bar, e.g. ?name=Mia&amount=2&care=needs&size=full&paper=a4
  var q = new URLSearchParams(location.search);
  ['care', 'place', 'cur', 'theme', 'paper', 'size'].forEach(function (n) {
    var v = q.get(n);
    if (!v) return;
    var el = document.querySelector('input[name="' + n + '"][value="' + v.replace(/[^a-z0-9]/gi, '') + '"]');
    if (el) el.checked = true;
  });
  if (q.get('name')) $('f-name').value = q.get('name').slice(0, 24);
  if (q.get('sign')) $('f-sign').value = q.get('sign').slice(0, 30);
  if (q.get('amount')) $('f-amount').value = q.get('amount').slice(0, 18);
  if (q.has('num')) { var n = parseInt(q.get('num'), 10); $('f-num').value = n >= 1 && n <= 20 ? String(n) : ''; }
  if (/^[0-2]$/.test(q.get('v') || '')) variant = +q.get('v');

  var now = new Date();
  var iso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  $('f-date').value = q.get('date') === 'none' ? '' : (/^\d{4}-\d{2}-\d{2}$/.test(q.get('date') || '') ? q.get('date') : iso);
  $('f-no').value = q.has('no') ? q.get('no').slice(0, 16) : newNumber();
  $('year').textContent = now.getFullYear();

  render(true);
  // Fonts can finish loading after the first layout; fit once more when they have.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
