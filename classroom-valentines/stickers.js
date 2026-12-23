/* Shows each drawing next to its switch. */
(function () {
  'use strict';
  document.querySelectorAll('#arts label').forEach(function (l) {
    var a = window.VALENTINE_ART[l.querySelector('input').value], i = document.createElement('i');
    i.setAttribute('aria-hidden', 'true'); i.style.background = a.bg; i.innerHTML = a.art;
    l.insertBefore(i, l.querySelector('b'));
  });
})();
