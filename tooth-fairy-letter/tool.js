/* Tooth Fairy Letter Generator. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';

  // ---------- Wording. All copy is original to this site. {gift} is replaced with what the fairy left. ----------
  // A page in another language sets window.CARD_TEXT before this file loads. "@" stands for the name, the date or the number.
  // "{a|b}" lets a line change with the signer: b is used when the name in "Signed by" matches T.altSign.
  var T = Object.assign({
    OPEN: {
      first: [
        'I flew past your window tonight and could hardly believe my eyes. Your very first tooth! I have been waiting a long time to meet this one, and it was worth every minute.',
        'Tonight is a big night in my book. A first tooth only happens once, and yours is now the newest treasure in my collection.',
        'First tooth alert! Bells rang all over Fairyland when yours wiggled free, and I flew over so fast I nearly lost a slipper.'
      ],
      another: [
        'Here I am again! I found your tooth tucked in just the right spot, and I knew at once who it belonged to.',
        'Another tooth already? You are growing up faster than I can flap my wings.',
        'I was hoping I would get to visit you again soon, and tonight was the night.'
      ],
      lost: [
        'I heard your tooth went off on an adventure of its own before I could collect it. Please don\'t worry one bit. I only need to know it came out, and I checked my list twice.',
        'A little bird told me your tooth disappeared before bedtime. That happens more often than you would think, and it still counts.',
        'So the tooth escaped! Some teeth are sneaky like that. Lucky for you, I only need your word, and your word is good with me.'
      ],
      late: [
        'I owe you an apology. I meant to come sooner, but a storm over the hills blew me completely off course. Thank you for being so patient.',
        'I am so sorry I am late! There were more wiggly teeth than usual this week, and my wings just could not keep up.',
        'Oops. I took a wrong turn at the moon and ended up three towns away. Thank you for waiting for me.'
      ],
      dentist: [
        'I heard you were very brave at the dentist. A tooth that needs a helping hand to come out is extra special to me, because it comes with a story about courage.',
        'The dentist sent word that you were a real champion today, so I came as quickly as I could.',
        'Word travels fast in Fairyland, and today everyone was talking about how brave you were in the dentist\'s chair.'
      ]
    },
    CARE: {
      sparkling: [
        'And what a tooth it is! Clean, bright and shiny. I can tell you brush every morning and every night.',
        'This one sparkles so much that I may hang it right at the front of my castle.',
        'It is one of the shiniest teeth I have picked up all year. Whatever you are doing, keep doing it.'
      ],
      good: [
        'Your tooth is in lovely shape. Keep brushing morning and night and the next one will shine even brighter.',
        'It is a fine, strong tooth. A little extra brushing near the gums and the next one will be dazzling.',
        'I can see you have been taking care of your teeth. Two minutes of brushing, twice a day, and you will be on my gold star list.'
      ],
      needs: [
        'I did spot a few sugar bug footprints on this one. Could you do me a favor and brush for two whole minutes, morning and night? I know you can.',
        'This tooth has clearly worked hard. Let\'s give the others some extra care: brush twice a day, and don\'t forget the ones hiding at the back.',
        'Between you and me, this tooth could have used a bit more brushing. I will be looking for an extra shiny one next time.'
      ]
    },
    // Used when there is no tooth to inspect.
    CARE_NO_TOOTH: [
      'Keep brushing every morning and every night, so the next tooth is the shiniest one yet.',
      'While you wait for the new tooth to grow in, look after the others: two minutes of brushing, twice a day.',
      'Your grown-up teeth are on their way. Brush them well and they will last you a very long time.'
    ],
    GIFT: {
      normal: [
        'I have left you {gift} to say thank you.',
        'In exchange, please enjoy {gift}. A fair trade, I think.',
        'Look under your pillow and you will find {gift}, with my thanks.'
      ],
      lost: [
        'Tooth or no tooth, you have earned {gift}.',
        'I have left you {gift} all the same, because a lost tooth is still a lost tooth.',
        'Rules are rules, and the rules say you still get {gift}.'
      ],
      late: [
        'To make up for the wait, I have left you {gift}.',
        'I hope {gift} helps make up for my late arrival.',
        'Please accept {gift}, along with my apology.'
      ]
    },
    CLOSE: [
      'Keep smiling, keep brushing, and I will see you next time.',
      'Take good care of that smile. It is one of my favorites.',
      'I am already looking forward to the next wiggle.'
    ],
    SIGNOFF: ['With love and sparkles,', 'Your friend,', 'Sweet dreams,'],
    PS: [
      'Please tell the grown-ups I said they should floss too.',
      'I tried to pet your stuffed animals on the way out. Very soft. Ten out of ten.',
      'You snore a little. It is very cute.'
    ],
    SHORT_OPEN: {
      first: ['Your very first tooth! I am so proud of you.', 'A first tooth is a big day, and I would not have missed it.', 'First tooth, collected. What a night!'],
      another: ['Another tooth! You are growing up fast.', 'Back again, and happy to be here.', 'Tooth collected. Thank you for leaving it where I could find it.'],
      lost: ['No tooth to find, but I know it came out, and that is all I need.', 'A missing tooth still counts. I checked my list.', 'The tooth got away, but you still get a visit.'],
      late: ['I am so sorry I am late. The wind was against me.', 'Late, but I made it. Thank you for waiting.', 'I got a little lost on the way. Sorry for the wait!'],
      dentist: ['I heard how brave you were at the dentist. Well done.', 'The dentist told me you were a champion today.', 'Brave kids get extra sparkle. That means you.']
    },
    // Small pieces around the letter
    hello: 'Dear @,', helloNobody: 'Dear Friend,', helloBlank: 'Dear ____________,',
    gift: 'a little something', sign: 'The Tooth Fairy', ps: 'P.S. ',
    tiny: 'Prints at quarter-page size.', blank: 'Blank version', back: 'Back to written letter',
    locale: 'en-US'
  }, window.CARD_TEXT);

  // ---------- State ----------
  var $ = function (id) { return document.getElementById(id); };
  var wrap = $('sheetWrap'), sheet = $('sheet'), body = $('l-body');
  var variant = 0, blank = false, edited = false;

  function val(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function voice(line) {
    var other = T.altSign && T.altSign.test($('f-sign').value);
    return line.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, other ? '$2' : '$1');
  }
  function pick(list, offset) { return voice(list[(variant + (offset || 0)) % list.length]); }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function addP(text, cls) {
    var p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    body.appendChild(p);
    return p;
  }

  function buildLetter() {
    var name = clean($('f-name').value);
    var occasion = val('occasion'), care = val('care'), length = val('length');
    var gift = clean($('f-gift').value).replace(/[.!]+$/, '') || T.gift;
    var sign = clean($('f-sign').value) || T.sign;
    var noTooth = occasion === 'lost';

    body.textContent = '';
    body.classList.remove('is-blank');
    body.contentEditable = 'true';

    addP(name ? T.hello.split('@').join(name) : T.helloNobody);

    var giftLine = pick(T.GIFT[occasion === 'lost' ? 'lost' : occasion === 'late' ? 'late' : 'normal'], 1).replace('{gift}', gift);

    if (length === 'short') {
      addP(pick(T.SHORT_OPEN[occasion]) + ' ' + giftLine);
      addP(noTooth ? pick(T.CARE_NO_TOOTH, 2) : pick(T.CLOSE, 2));
    } else {
      addP(pick(T.OPEN[occasion]));
      addP(noTooth ? pick(T.CARE_NO_TOOTH, 2) : pick(T.CARE[care], 2));
      addP(giftLine + ' ' + pick(T.CLOSE));
    }

    var sig = addP(pick(T.SIGNOFF, 1), 'sig');
    var b = document.createElement('b');
    b.textContent = sign;
    sig.appendChild(b);

    if ($('f-ps').checked) addP(T.ps + pick(T.PS, 2), 'ps');
  }

  function buildBlank() {
    var name = clean($('f-name').value);
    body.textContent = '';
    body.classList.add('is-blank');
    body.contentEditable = 'false';
    addP(name ? T.hello.split('@').join(name) : T.helloBlank);
    var lines = val('length') === 'short' ? 5 : 9;
    for (var i = 0; i < lines; i++) {
      var d = document.createElement('div');
      d.className = 'rule';
      body.appendChild(d);
    }
  }

  // Shrink the text until it fits the sheet. Sizes are in container units, so a fit on screen is a fit on paper.
  function fit() {
    var fs = blank ? 3.1 : 3.5;
    var min = 1.9;
    sheet.style.setProperty('--fs', fs);
    var guard = 0;
    while (body.scrollHeight > body.clientHeight + 1 && fs > min && guard < 40) {
      fs = Math.round((fs - 0.1) * 100) / 100;
      sheet.style.setProperty('--fs', fs);
      guard++;
    }
  }

  function applyLook() {
    sheet.className = 'sheet theme-' + val('theme') + ' font-' + val('font');
    wrap.classList.toggle('paper-a4', val('paper') === 'a4');
    wrap.classList.toggle('size-tiny', val('size') === 'tiny');
    $('size-hint').hidden = val('size') !== 'tiny';
    $('preview-note').textContent = val('size') === 'tiny' ? T.tiny : '';
    $('row-care').hidden = val('occasion') === 'lost';

    $('l-title').textContent = clean($('f-sign').value) || T.sign;

    var d = $('f-date').value, out = '';
    if (d) {
      var dt = new Date(d + 'T12:00:00');
      if (!isNaN(dt)) out = dt.toLocaleDateString(T.locale, { year: 'numeric', month: 'long', day: 'numeric' });
    }
    $('l-date').textContent = out;

    // The page size has to be set in an @page rule, which cannot read CSS variables.
    var tag = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    tag.textContent = '@page { size: ' + (val('paper') === 'a4' ? 'A4' : 'letter') + ' portrait; margin: 0; }';
  }

  function render(rewrite) {
    applyLook();
    if (rewrite !== false) {
      if (blank) buildBlank(); else buildLetter();
      edited = false;
      $('edit-note').hidden = true;
    }
    fit();
  }

  // ---------- Wiring ----------
  var looksOnly = { theme: 1, font: 1, paper: 1, size: 1 };

  $('controls').addEventListener('input', function (e) {
    var t = e.target;
    var keepText = (t.name && looksOnly[t.name]) || t.id === 'f-date';
    render(!(keepText && edited));
  });

  body.addEventListener('input', function () {
    edited = true;
    $('edit-note').hidden = false;
    fit();
  });

  // Paste as plain text so the letter keeps its own styling.
  body.addEventListener('paste', function (e) {
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text');
    document.execCommand('insertText', false, text);
  });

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
  // Optional presets from the address bar, e.g. ?name=Mia&occasion=late&size=tiny
  var q = new URLSearchParams(location.search);
  ['occasion', 'care', 'length', 'theme', 'font', 'paper', 'size'].forEach(function (n) {
    var v = q.get(n);
    if (!v) return;
    var el = document.querySelector('input[name="' + n + '"][value="' + v.replace(/[^a-z0-9]/gi, '') + '"]');
    if (el) el.checked = true;
  });
  if (q.get('name')) $('f-name').value = q.get('name').slice(0, 24);
  if (q.get('gift')) $('f-gift').value = q.get('gift').slice(0, 40);
  if (q.get('sign')) $('f-sign').value = q.get('sign').slice(0, 30);
  if (q.get('ps') === '1') $('f-ps').checked = true;
  if (q.get('blank') === '1') { blank = true; $('btn-blank').setAttribute('aria-pressed', 'true'); $('btn-blank').textContent = T.back; $('btn-shuffle').disabled = true; }

  var now = new Date();
  var iso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  $('f-date').value = q.get('date') === 'none' ? '' : (/^\d{4}-\d{2}-\d{2}$/.test(q.get('date') || '') ? q.get('date') : iso);
  $('year').textContent = now.getFullYear();

  render(true);
  // Fonts can finish loading after the first layout; fit once more when they have.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
