/* Twenty baby teeth in a smile. Tap one to say how many are out; it moves the "which tooth" select. */
(function () {
  'use strict';
  var box = document.getElementById('teeth'), num = document.getElementById('f-num');
  if (!box || !num) return;
  var ART = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12c-6-5-17.500-5-19.600 5.600-1.700 8.800 2.800 14.800 4.800 23.600 1.400 6.300 2 13.800 5.800 13.800 4.400 0 3.600-11.600 9-11.600s4.600 11.600 9 11.600c3.800 0 4.400-7.500 5.800-13.800 2-8.800 6.500-14.800 4.800-23.600C49.500 7 38 7 32 12z"/></svg>';
  var all = [];
  for (var i = 0; i < 20; i++) {
    var b = document.createElement('button'), low = i > 9, k = (low ? 19 - i : i) - 4.5, t = k / 4.5, o = num.querySelector('option[value="' + (i + 1) + '"]');
    b.type = 'button'; b.value = i + 1; b.innerHTML = ART;
    b.setAttribute('aria-label', o ? o.textContent : i + 1);
    /* Two curved rows, like an open smile. */
    b.style.cssText = 'left:' + (50 + t * (low ? 40 : 45)) + '%;top:' + (low ? 80 - t * t * 24 : 34 - t * t * 16 + 6) + '%;--r:' + (low ? 180 - t * 20 : t * -14) + 'deg';
    b.addEventListener('click', function () {
      num.value = num.value === this.value ? '' : this.value;
      num.dispatchEvent(new Event('input', { bubbles: true })); num.dispatchEvent(new Event('change', { bubbles: true }));
    });
    all.push(b); box.appendChild(b);
  }
  function show() { var n = +num.value || 0; all.forEach(function (b, i) { b.classList.toggle('out', i < n - 1); b.classList.toggle('last', i === n - 1); b.setAttribute('aria-pressed', String(i === n - 1)); }); }
  document.getElementById('controls').addEventListener('change', show);
  window.addEventListener('load', show);
  show();
})();
