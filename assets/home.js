/* Home page: things to push around. The English page changes them with the season (data-season). */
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

  /* A browser that draws 3D without a graphics card says so here. It keeps the picture and skips the 3D file. */
  function weak() {
    var g = null;
    try { g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); } catch (e) {}
    var i = g && g.getExtension('WEBGL_debug_renderer_info'), soft = i && /swiftshader|llvmpipe|softpipe|basic render/i.test(g.getParameter(i.UNMASKED_RENDERER_WEBGL));
    var x = g && g.getExtension('WEBGL_lose_context');
    if (x) x.loseContext();
    return !g || !!soft;
  }
  var plain = M.reduce || !window.WebGLRenderingContext || weak();

  var PILE = {
    valentine: { shapes: ['heart', 'heart', 'star'], colors: { heart: ['#e3123f', '#ffffff', '#ff4f7d', '#a90f3c'], star: ['#ffc62e'] } },
    easter: { shapes: ['egg', 'egg', 'star'], colors: { egg: ['#ff7fa8', '#ffffff', '#7fd86b', '#b48cff', '#ff9a4d'], star: ['#1746d1', '#ffffff'] } },
    plain: { shapes: ['tooth', 'coin', 'star'], colors: { tooth: ['#ffffff', '#f3f7ff'], coin: ['#ffc62e'], star: ['#1746d1', '#ffffff'] } }
  }[document.documentElement.getAttribute('data-season')] || {
    shapes: ['tooth', 'egg', 'coin', 'star'],
    colors: { tooth: ['#ffffff', '#f3f7ff'], coin: ['#ffc62e'], star: ['#1746d1', '#ffffff'], egg: ['#ff7fa8', '#ffffff', '#7fd86b', '#b48cff', '#ff9a4d'] }
  };
  if (!plain) M.stage(stage, { shapes: PILE.shapes, drift: [0, 0], max: [34, 64], size: 1.15, colors: PILE.colors }, function (layer) {
    layer.pour.apply(null, M.middle(stage));
    /* If the picture is already up, it drops away while the live pile falls in. */
    if (stage.classList.contains('is-flat')) {
      flat(false);
      stage.classList.add('is-leaving');
      setTimeout(function () { stage.classList.remove('is-leaving'); }, 650);
    }
    var canvas = stage.querySelector('.stage-3d');
    if (canvas) canvas.addEventListener('webglcontextlost', function () { flat(true); });
    watch();
  });

  /* A still picture of the pile stands in when the live one cannot be drawn:
     reduced motion, no graphics card, the 3D file missing or not here within a second, the graphics context lost, or under ten frames a second. */
  function flat(on) { stage.classList.toggle('is-flat', on); }
  if (plain) flat(true);
  else setTimeout(function () { if (!stage.classList.contains('has-3d')) flat(true); }, 1000);

  /* Counts three seconds of frames. Time in a hidden tab or scrolled away does not count. */
  function watch() {
    var frames = 0, start = 0;
    function tick(now) {
      if (document.hidden || stage.getBoundingClientRect().bottom < 0) { start = 0; frames = 0; }
      else if (!start) start = now;
      else frames++;
      if (start && now - start > 3000) { if (frames < 30) flat(true); return; }
      requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', function () { start = 0; frames = 0; });
    requestAnimationFrame(tick);
  }
})();
