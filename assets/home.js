/* Home page: teeth, coins, eggs and stars to push around. */
(function () {
  'use strict';
  var M = window.Motion, stage = document.getElementById('stage'), title = document.querySelector('.hero h1'), run = M.sequence();
  M.setLine(title, title.textContent);
  run.line(title, 60);

  var dust = M.bits(stage), x = 0, y = 0;
  stage.addEventListener('pointermove', function (e) {
    if (Math.hypot(e.clientX - x, e.clientY - y) < 16) return;
    x = e.clientX; y = e.clientY;
    dust.emit(x, y, { count: 2, colors: ['#ffffff', '#fff3b0', '#ffd23f'], speed: 46, size: 9, gravity: 70, life: .95, spark: true });
  }, { passive: true });

  M.stage(stage, {
    shapes: ['tooth', 'egg', 'coin', 'star'], drift: [0, 0], max: [34, 64], size: 1.15,
    colors: { tooth: ['#ffffff', '#f3f7ff'], coin: ['#ffc62e'], star: ['#1746d1', '#ffffff'], egg: ['#ff7fa8', '#ffffff', '#7fd86b', '#b48cff', '#ff9a4d'] }
  }, function (layer) { layer.pour.apply(null, M.middle(stage)); });
})();
