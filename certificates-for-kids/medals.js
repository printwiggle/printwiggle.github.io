/* Draws the rosette of every award on the wall. The drawings come from tool.js. */
(function () {
  'use strict';
  var C = ['#1f9d84', '#e0446f', '#1746d1', '#e0446f', '#7a5bd6', '#d8443c', '#1746d1', '#0b86b8', '#7a5bd6', '#1c2f80', '#1f9d84'];
  document.querySelectorAll('[data-award]').forEach(function (i, n) { i.style.setProperty('--c', C[n % C.length]); i.innerHTML = window.AWARD_ART(i.dataset.award); });
})();
