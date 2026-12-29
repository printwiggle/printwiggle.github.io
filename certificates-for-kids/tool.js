/* Certificates for kids. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';
  /* ---------- Wording. All copy is original to this site. [title, [two sentences], drawing] ---------- */
  var AWARD = {
    brave: ['Bravery Certificate', ['who took a deep breath, held still and got through the hard part.', 'who was a little nervous and did it anyway.'],
      '<path d="M50 24l23 8v17c0 15-9 24-23 30-14-6-23-15-23-30V32z" fill="#fff"/><path d="M50 67C32 55 37 42 44 42c4 0 6 3 6 5 0-2 2-5 6-5 7 0 12 13-6 25z" class="r-in"/>'],
    potty: ['Potty Training Certificate', ['who said goodbye to diapers and hello to big kid underwear.', 'who listened to that wiggly feeling and made it to the potty in time.'],
      '<path d="M32 23h12a4 4 0 0 1 4 4v18h21a4 4 0 0 1 4 4c0 11-6 17-13 20v8H41v-9c-8-4-13-11-13-21V27a4 4 0 0 1 4-4z" fill="#fff"/><path d="M48 52h20" class="r-line"/>'],
    bigbro: ['Big Brother Certificate', ['who has been promoted to big brother. Duties include soft voices, silly faces and sharing the good toys.', 'who is now an official big brother, and already somebody’s favorite person.'], 'two'],
    bigsis: ['Big Sister Certificate', ['who has been promoted to big sister. Duties include soft voices, silly faces and sharing the good toys.', 'who is now an official big sister, and already somebody’s favorite person.'], 'two'],
    helper: ['Super Helper Award', ['who saw something that needed doing and did it without being asked twice.', 'who carried, sorted, wiped and tidied until the job was done.'],
      '<path d="M50 20l6 20 20 7-20 7-6 20-6-20-20-7 20-7z" fill="#fff"/><path d="M72 60l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM29 22l2.500 7 7 2.500-7 2.500-2.500 7-2.500-7-7-2.500 7-2.500z" fill="#fff"/>'],
    kind: ['Kindness Award', ['who noticed that someone needed a friend and went over to be one.', 'who shared, let others join in and said the nice thing out loud.'],
      '<path d="M50 77C16 54 25 28 38 28c7 0 11 5 12 10 1-5 5-10 12-10 13 0 22 26-12 49z" fill="#fff"/>'],
    bike: ['Bike Rider Certificate', ['who wobbled, pedaled, wobbled again and then rode all alone.', 'who got back on every time and kept pedaling until the bike stayed up.'],
      '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="31" cy="59" r="13"/><circle cx="69" cy="59" r="13"/><path d="M31 59l9-22h20l9 22M40 37l10 22H31M50 59l12-20M60 37l-2-7h8M36 32h8"/></g>'],
    swim: ['Swimmer Certificate', ['who blew bubbles, kicked hard and kept going all the way to the other side.', 'who let go of the wall and swam.'],
      '<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M24 57q6.500-7 13 0t13 0 13 0 13 0M24 71q6.500-7 13 0t13 0 13 0 13 0"/><path d="M34 45l12-11 13 11" stroke-linejoin="round"/></g><circle cx="67" cy="34" r="7" fill="#fff"/>'],
    reader: ['Star Reader Award', ['who read a whole book, right to the last page.', 'who sounded out the tricky words and never skipped one.'],
      '<path d="M48 34c-7-6-16-7-25-6v38c9-1 18 0 25 6zM52 34c7-6 16-7 25-6v38c-9-1-18 0-25 6z" fill="#fff"/><path d="M30 38q7 0 12 3M30 48q7 0 12 3M70 38q-7 0-12 3M70 48q-7 0-12 3" class="r-line"/>'],
    sleep: ['Big Bed Certificate', ['who slept in a big kid bed all night long and was still there in the morning.', 'who said good night once, stayed under the covers and woke up with the sun.'],
      '<path d="M57 22a29 29 0 1 0 21 43A25 25 0 0 1 57 22z" fill="#fff"/><path d="M70 28l2.500 7 7 2.500-7 2.500-2.500 7-2.500-7-7-2.500 7-2.500z" fill="#fff"/>'],
    hundred: ['100 Days of School', ['who made it to day 100 on two feet. The centipede needed all of these.', 'who is 100 days taller, 100 days smarter and finally knows which coat hook is which.'], ''],
    haircut: ['First Haircut', ['who sat very still, mostly, while the scissors went snip.', 'who went in with baby hair and came out looking surprisingly grown up.'], ''],
    own: ['Certificate of Awesomeness', ['for doing something today that deserves to be written down.', 'for being exactly the kind of kid you are.'],
      '<path d="M50 20l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="#fff"/>']
  };
  var TWO = '<path d="M42 72C17 55 24 36 33 36c5 0 8 4 9 7 1-3 4-7 9-7 9 0 16 19-9 36z" fill="#fff"/><path d="M66 51C51 41 55 29 61 29c3 0 5 2 5 4 0-2 2-4 5-4 6 0 10 12-5 22z" fill="#fff"/>';
  function rosette(art) {
    var edge = '', i, a;
    for (i = 0; i < 16; i++) { a = i * Math.PI / 8; edge += '<circle class="r-edge" cx="' + (50 + 41 * Math.cos(a)).toFixed(1) + '" cy="' + (50 + 41 * Math.sin(a)).toFixed(1) + '" r="8.600"/>'; }
    return '<svg viewBox="0 0 100 128"><path class="r-tail" d="M31 82 20 124l14-7 9 11 9-38zM69 82l11 42-14-7-9 11-9-38z"/>' + edge + '<circle class="r-edge" cx="50" cy="50" r="42"/><circle class="r-mid" cx="50" cy="50" r="39"/><circle class="r-in" cx="50" cy="50" r="35.500"/>' + (art === 'two' ? TWO : art).replace(/class="r-line"/g, 'fill="none" stroke="var(--c)" stroke-width="3.500" stroke-linecap="round"') + '</svg>';
  }

  var LAY = window.CERT_LAYOUT || {}, drawn = '';
  window.AWARD_ART = function (id) { return LAY[id] ? '<svg viewBox="0 0 100 128">' + LAY[id].mini + '</svg>' : rosette(AWARD[id][2]); };
  var $ = function (id) { return document.getElementById(id); };
  var wrap = $('sheetWrap'), sheet = $('sheet'), bodyEl = $('c-body'), nameEl = $('c-name'), textEl = $('c-text'), titleEl = $('c-title');
  var variant = 0, blank = false;
  function val(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function write() { var a = AWARD[val('award')]; titleEl.textContent = a[0]; textEl.textContent = a[1][variant]; $('c-icon').innerHTML = rosette(a[2]); }
  function look() {
    var id = val('award'), lay = LAY[id], a4 = val('paper') === 'a4', key = lay ? id + a4 : '';
    sheet.className = 'sheet theme-' + val('theme') + ' font-' + val('font') + (lay ? ' lay-' + id : '') + (blank ? ' is-blank' : '');
    wrap.classList.toggle('paper-a4', a4);
    wrap.classList.toggle('is-tall', !!(lay && lay.tall));
    /* An award with its own layout brings a drawing as large as the page. */
    if (key !== drawn) { drawn = key; $('c-art').innerHTML = lay ? lay.art(lay.tall ? (a4 ? 141.43 : 129.41) : (a4 ? 70.71 : 77.27)) : ''; $('c-more').innerHTML = lay ? lay.more : ''; }
    if ($('c-age')) $('c-age').textContent = blank ? '' : clean($('f-age').value);
    nameEl.textContent = blank ? '' : clean($('f-name').value) || 'Your Child’s Name';
    $('c-sign').textContent = blank ? '' : clean($('f-sign').value);
    var d = $('f-date').value, dt = d && new Date(d + 'T12:00:00');
    $('c-date').textContent = !blank && dt && !isNaN(dt) ? dt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    /* The page size has to be set in an @page rule, which cannot read CSS variables. */
    var tag = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    tag.textContent = '@page { size: ' + (a4 ? 'A4' : 'letter') + (lay && lay.tall ? ' portrait' : ' landscape') + '; margin: 0; }';
  }
  function fitName() {
    var nk = 1;
    nameEl.style.setProperty('--nk', nk);
    while (nameEl.scrollWidth > nameEl.clientWidth + 1 && nk > .2) { nk = Math.round((nk - .03) * 100) / 100; nameEl.style.setProperty('--nk', nk); }
  }
  /* Start large and shrink everything until it fits the sheet. */
  function fit() {
    var lay = LAY[val('award')], k = lay ? 1 : 1.36;
    titleEl.style.removeProperty('--tk');
    sheet.style.setProperty('--k', k); fitName();
    while (bodyEl.scrollHeight > bodyEl.clientHeight + 1 && k > .4) { k = Math.round((k - .025) * 1000) / 1000; sheet.style.setProperty('--k', k); fitName(); }
    /* A long title of your own gets smaller until it keeps clear of the drawing. */
    if (lay) { var low = $(lay.cap[0]), tk = 1; while (tk > .3 && ((low.offsetTop + low.offsetHeight) / sheet.clientWidth * 100 > lay.cap[1] || titleEl.scrollWidth > titleEl.clientWidth + 1)) { tk = Math.round((tk - .03) * 100) / 100; titleEl.style.setProperty('--tk', tk); } }
    var age = $('c-age'), ak = 1; if (age) { age.style.setProperty('--nk', ak); while (age.scrollWidth > age.clientWidth + 1 && ak > .4) { ak = Math.round((ak - .05) * 100) / 100; age.style.setProperty('--nk', ak); } }
  }
  function all() { write(); look(); fit(); }

  /* Only a new award or New wording rewrites the text; everything else keeps what was typed. */
  $('controls').addEventListener('input', function (e) { if (e.target.name === 'award') { variant = 0; write(); } look(); fit(); });
  [titleEl, textEl].forEach(function (el) {
    el.addEventListener('input', fit);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
    el.addEventListener('blur', function () { if (!clean(el.textContent)) { var a = AWARD[val('award')]; el.textContent = el === titleEl ? a[0] : a[1][variant]; fit(); } });
    el.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, clean((e.clipboardData || window.clipboardData).getData('text'))); });
  });
  $('btn-shuffle').addEventListener('click', function () { variant = 1 - variant; textEl.textContent = AWARD[val('award')][1][variant]; fit(); });
  function setBlank(b) { blank = b; $('btn-blank').setAttribute('aria-pressed', String(b)); $('btn-blank').textContent = b ? 'Back to filled-in version' : 'Blank version'; }
  $('btn-blank').addEventListener('click', function () { setBlank(!blank); look(); fit(); });
  $('btn-print').addEventListener('click', function () { fit(); window.print(); });
  window.addEventListener('beforeprint', fit);
  window.addEventListener('resize', fit);

  /* Optional presets from the address bar, e.g. ?award=potty&theme=gold */
  var q = new URLSearchParams(location.search);
  ['award', 'theme', 'font', 'paper'].forEach(function (n) {
    var v = (q.get(n) || '').replace(/[^a-z0-9]/gi, ''), el = v && document.querySelector('input[name="' + n + '"][value="' + v + '"]');
    if (el) el.checked = true;
  });
  if (q.get('name')) $('f-name').value = q.get('name').slice(0, 28);
  if (q.get('v') === '1') variant = 1;
  var now = new Date();
  $('f-date').value = /^\d{4}-\d\d-\d\d$/.test(q.get('date') || '') ? q.get('date') : now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  all();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
