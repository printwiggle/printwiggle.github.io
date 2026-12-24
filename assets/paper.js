/* The stage behind every printable: paper feeds in like from a printer, tilts toward the pointer,
   and leaves fairy dust. It only watches the page from outside. The tool scripts and the printed sheet
   do not depend on it, and nothing here shows up on paper. */
(function () {
  'use strict';

  var M = window.Motion;
  var stage = document.getElementById('stage');
  var paper = document.getElementById('sheetWrap');
  var form = document.getElementById('controls');
  if (!M || !stage || !paper || !form) return;

  var STARS = {
    lav: ['#7a5bd6', '#ffffff'], mint: ['#1f8f78', '#ffffff'], rose: ['#d9446f', '#ffffff'], night: ['#ffd23f', '#8fb0ff'],
    gold: ['#ffffff', '#e08a00'], ink: ['#1746d1', '#ffffff'], easter: ['#ff7fa8', '#ffffff'], treasure: ['#ff8a5c', '#ffffff'],
    candy: ['#ffffff', '#12824f'], trees: ['#d8232f', '#ffffff'], deer: ['#e2202c', '#ffffff'], snow: ['#ffffff', '#e0483e'], party: ['#ff5c8a', '#ffd84a'], heart: ['#e23d68', '#ffffff'], color: ['#ffffff', '#ff7a45']
  };
  var EGGS = ['#ff7fa8', '#4fc3f7', '#ffffff', '#7fd86b', '#b48cff', '#ff9a4d'];
  var layer = null;
  var dust = M.bits(stage);
  var run = M.sequence();
  var DUST = ['#ffffff', '#fff3b0', '#ffd23f'];

  function theme() {
    var el = form.querySelector('input[name="theme"]:checked');
    return el ? el.value : 'ink';
  }
  function colors() { return { tooth: ['#ffffff', '#f3f7ff'], coin: ['#ffc62e', '#ffb01f'], star: STARS[theme()] || STARS.ink, egg: EGGS }; }
  function dress() {
    stage.dataset.theme = theme();
    if (layer) layer.setColors(colors());
  }

  /* Paper comes out in short pulls, the way a printer feeds it. */
  function feed(ms) {
    if (M.reduce) return;
    var b = paper.getBoundingClientRect(), s = stage.getBoundingClientRect();
    var from = b.bottom - s.top + 20, pulls = 7, frames = [];
    for (var i = 0; i <= pulls; i++) {
      var y = -from * (1 - i / pulls);
      frames.push({ transform: 'translateY(' + y + 'px) rotate(' + (i === pulls ? 0 : i % 2 ? .35 : -.35) + 'deg)', offset: Math.min(1, i / pulls * .94), easing: 'cubic-bezier(.3, 0, .1, 1)' });
    }
    frames.push({ transform: 'none', offset: 1 });
    run.move(paper, frames, { duration: ms });
    run.later(ms, function () {
      var c = paper.getBoundingClientRect();
      dust.emit(c.left + c.width / 2, c.bottom, { count: 26, colors: DUST, speed: 340, up: 60, size: 9, gravity: 160, life: 1.1, spark: true });
      if (layer) layer.poke(c.left + c.width / 2, c.top + c.height / 2, 6);
    });
  }

  function wiggle() {
    if (M.reduce) return;
    run.stop();
    run.move(paper, [
      { transform: 'none' }, { transform: 'rotate(-1.6deg) scale(1.012)' }, { transform: 'rotate(1.2deg) scale(1.012)' }, { transform: 'rotate(-.5deg)' }, { transform: 'none' }
    ], { duration: 480, easing: 'ease-in-out' });
    if (layer) { var m = M.middle(paper); layer.poke(m[0], m[1], 4); }
  }

  /* New wording: the old sheet is tossed aside and a fresh one feeds in. */
  var tossed = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#btn-shuffle, #btn-blank, #btn-order, [data-quick]');
    if (!b || M.reduce) return;
    run.stop();
    if (tossed) tossed.remove();
    tossed = paper.cloneNode(true);
    tossed.removeAttribute('id');
    tossed.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    tossed.querySelectorAll('[contenteditable]').forEach(function (n) { n.removeAttribute('contenteditable'); n.removeAttribute('role'); });
    tossed.setAttribute('aria-hidden', 'true');
    tossed.inert = true;
    tossed.classList.add('no-print', 'is-tossed');
    var p = paper.getBoundingClientRect(), s = stage.getBoundingClientRect();
    tossed.style.cssText = 'transform:none;left:' + (p.left - s.left) + 'px;top:' + (p.top - s.top) + 'px;width:' + p.width + 'px';
    var old = tossed;
    setTimeout(function () {
      stage.appendChild(old);
      var side = Math.random() < .5 ? -1 : 1;
      old.animate([{ transform: 'none' }, { transform: 'translate(' + side * 130 + '%, 45%) rotate(' + side * 38 + 'deg)' }], { duration: 620, easing: 'cubic-bezier(.5, 0, .8, .6)', fill: 'forwards' })
        .onfinish = function () { old.remove(); };
      feed(760);
    }, 0);
  }, true);

  form.addEventListener('change', function (e) {
    if (e.target.name === 'theme') dress();
    if (e.target.type === 'radio' || e.target.type === 'checkbox' || e.target.tagName === 'SELECT') wiggle();
  });

  /* Tilt and dust follow the pointer, but never while someone is typing on the sheet. */
  var lastX = 0, lastY = 0;
  stage.addEventListener('pointermove', function (e) {
    if (M.reduce) return;
    if (e.pointerType === 'mouse' && !paper.contains(document.activeElement)) {
      var m = M.middle(stage), b = stage.getBoundingClientRect();
      paper.style.transform = 'perspective(1500px) rotateY(' + ((e.clientX - m[0]) / b.width * 9).toFixed(2) + 'deg) rotateX(' + ((m[1] - e.clientY) / b.height * 7).toFixed(2) + 'deg)';
    }
    if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 16) return;
    lastX = e.clientX; lastY = e.clientY;
    dust.emit(e.clientX, e.clientY, { count: 2, colors: DUST, speed: 46, size: 8, gravity: 70, life: .95, spark: true });
  }, { passive: true });
  function flat() { paper.style.transform = ''; }
  stage.addEventListener('pointerleave', flat);
  stage.addEventListener('focusin', flat);
  window.addEventListener('beforeprint', function () { run.stop(); flat(); });
  window.addEventListener('afterprint', function () {
    var m = M.middle(paper);
    dust.emit(m[0], m[1], { count: 90, colors: DUST, speed: 620, size: 12, gravity: 240, life: 1.5, spark: true });
    if (layer) layer.poke(m[0], m[1], 16);
  });

  dress();
  feed(1500);
  M.stage(stage, { shapes: (stage.dataset.shapes || 'star').split(','), colors: colors(), drift: [16, 24], max: [16, 24], size: 1.1 }, function (l) {
    layer = l;
    dress();
    layer.drift();
  });
})();
