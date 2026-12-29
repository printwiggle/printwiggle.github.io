/* Certificates with a layout of their own. Loaded before tool.js, which asks for a drawing by award.
   Every drawing is a page 100 units wide and H units high, so it scales with the paper. */
window.CERT_LAYOUT = (function () {
  'use strict';
  var INK = '#1d1a2b';
  function f(n) { return (Math.round(n * 100) / 100).toString(); }
  function page(H, s) { return '<svg viewBox="0 0 100 ' + f(H) + '">' + s + '</svg>'; }

  /* ---------- Day 100: a centipede in one hundred shoes ---------- */
  var SHOES = [
    /* sneaker */ '<path d="M-2.100 -.3V3q0 1 1 1H3q.900 0 .8-.900-.2-1.300-1.900-1.600L.700-.3z"/><path d="M-2.100 3.200H3.700" class="t"/>',
    /* rain boot */ '<path d="M-1.900-1.200H1.300V1.300l1.500.4q1 .4.900 2.300H-1.900z"/><path d="M-1.900-.4H1.300" class="t"/>',
    /* strap shoe */ '<path d="M-2.200.6Q-2.300 4-1.500 4H3q1 0 .8-1Q3.300 1.300 1.800 1 1.300.300.500.300H-1.900q-.3 0-.3.3z"/><path d="M-1.700.300Q-.6-1.600.500.300" class="t strap"/>',
    /* roller skate */ '<path d="M-2.200-1.100V3H4Q3.900 1.500 2.300 1L1.300-1.100z"/><circle cx="-1.200" cy="3.600" r=".55"/><circle cx="3" cy="3.600" r=".55"/>',
    /* slipper with a pompom */ '<path d="M-2.200.8Q-2.400 4-1.400 4H2.900q1.100 0 .9-1.100Q3.300.9 1.300.6-.4.200-1.500.200-2.200.200-2.200.8z"/><circle cx="2.900" cy=".7" r=".8"/>'
  ];
  function centipede(top, gap) {
    var a = 23.500, b = 76.500, r = gap / 2, OUT = 5.300, pts = [], i, k, d, t, s, body = '', legs = '', shoes = '', seed = 11;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    /* walk from the head: right to left, round, left to right, and so on */
    for (k = 0; k < 4; k++) {
      var y = top + k * gap, left = k % 2 === 0;
      for (d = 0; d <= b - a; d += .25) pts.push({ x: left ? b - d : a + d, y: y, dx: left ? -1 : 1, dy: 0, tight: 0 });
      if (k < 3) for (d = .25; d < Math.PI * r; d += .25) { t = d / r; s = left ? -1 : 1; pts.push({ x: (left ? a : b) + s * r * Math.sin(t), y: y + r - r * Math.cos(t), dx: s * Math.cos(t), dy: Math.sin(t), tight: left ? -1 : 1 }); }
    }
    /* Feet are spread evenly along both sides, except on the tight inside of a turn. */
    var places = [], total = 0, feet = [];
    [1, -1].forEach(function (side) {
      var last = null;
      pts.forEach(function (p, n) {
        if (p.tight === side || n < 14) { last = null; return; }
        var q = [p.x - p.dy * OUT * side, p.y + p.dx * OUT * side];
        if (last) total += Math.hypot(q[0] - last[0], q[1] - last[1]);
        last = q; places.push({ n: n, p: p, side: side, at: total });
      });
    });
    var step = total / 100, next = step / 2;
    places.forEach(function (q) { if (q.at >= next && feet.length < 100) { feet.push(q); next += step; } });
    feet.sort(function (u, v) { return u.n - v.n || v.side - u.side; });
    feet.forEach(function (q, n) {
      var p = q.p, nx = -p.dy * q.side, ny = p.dx * q.side, ax = p.x + nx * OUT, ay = p.y + ny * OUT, flip = ny * -p.dx + nx * p.dy > 0 ? 1 : -1; /* every toe points to the head */
      legs += 'M' + f(p.x) + ' ' + f(p.y) + 'L' + f(ax) + ' ' + f(ay);
      var kind = Math.floor(rnd() * 5); if (kind === 3 && p.tight) kind = 4; /* a skate has no room for its number when it leans */
      shoes += '<g class="' + ((n + 1) % 10 ? 'shoe' : 'ten') + '"><g transform="translate(' + f(ax) + ' ' + f(ay) + ') rotate(' + f(Math.atan2(ny, nx) * 180 / Math.PI - 90) + ') scale(' + flip * .92 + ' .92)">' + SHOES[kind] + '</g><text x="' + f(ax + nx * 1.950 - p.dx * .55) + '" y="' + f(ay + ny * 1.950 - p.dy * .55 + .58) + '">' + (n + 1) + '</text></g>';
    });
    var N = Math.round(pts.length / 21);
    for (i = N; i >= 1; i--) { var o = pts[Math.min(pts.length - 1, Math.round(i * (pts.length - 1) / N))]; body += '<circle cx="' + f(o.x) + '" cy="' + f(o.y) + '" r="' + f(i > N - 4 ? 4.200 - (i - N + 4) * .35 : 4.200) + '" class="b' + (i % 2 + 1) + '"/>'; }
    return '<path d="' + legs + '" class="leg"/>' + shoes + body
      + '<g transform="translate(' + (b + 5) + ' ' + top + ')"><path d="M-2-7Q-4-12-8-11.500M3-7Q4-12 7.500-12" class="line"/><circle cx="-8" cy="-11.500" r="1.500" class="dot"/><circle cx="7.500" cy="-12" r="1.500" class="dot"/><circle r="8.200" class="b2"/><g class="glass"><circle cx="-2.400" cy="-1.300" r="2.900"/><circle cx="4.300" cy="-1.300" r="2.900"/><path d="M.5-1.500q.4-.5.9 0M-5.300-1.600-8-2.200"/></g><circle cx="-1.900" cy="-1.100" r="1.050" fill="' + INK + '"/><circle cx="4.700" cy="-1.100" r="1.050" fill="' + INK + '"/><path d="M-1.700 3.300Q1.200 6 4.200 3.300" class="line"/></g>';
  }

  /* ---------- First haircut: a ticket from the barber shop ---------- */
  function ticket(i, H, r, x) {
    var n = 2.300, c = 'a' + r + ' ' + r + ' 0 0 0 ', m = 'a' + n + ' ' + n + ' 0 0 0 ';
    return 'M' + (i + r) + ' ' + i + 'H' + (x - n) + m + 2 * n + ' 0H' + (100 - i - r) + c + r + ' ' + r + 'V' + f(H - i - r) + c + -r + ' ' + r + 'H' + (x + n) + m + -2 * n + ' 0H' + (i + r) + c + -r + ' ' + -r + 'V' + (i + r) + c + r + ' ' + -r + 'z';
  }
  function barber(H) {
    var X = 64, m = 81, my = H * .43, s = '', y, i = 0, t = 13.500, b = H - 12;
    for (y = t - 12; y < b + 2; y += 4.600, i++) if (i % 2 === 0) s += '<path d="M8 ' + f(y + 9) + 'L20 ' + f(y) + 'v4.600L8 ' + f(y + 13.600) + 'z" fill="var(--' + (i % 4 ? 'c' : 'd') + ')"/>';
    return page(H, '<defs><clipPath id="pole"><rect x="9.500" y="' + t + '" width="9" height="' + f(b - t) + '"/></clipPath></defs>'
      + '<path d="' + ticket(2.800, H, 4.500, X) + '" fill="#fff" stroke="var(--d)" stroke-width=".6"/>'
      + '<path d="M' + X + ' 7V' + f(H - 7) + '" stroke="var(--d)" stroke-width=".5" stroke-dasharray=".1 1.500" stroke-linecap="round"/>'
      + '<g clip-path="url(#pole)">' + s + '</g><g fill="#fff" stroke="' + INK + '" stroke-width=".6" stroke-linejoin="round"><rect x="9.500" y="' + t + '" width="9" height="' + f(b - t) + '" fill="none"/><circle cx="14" cy="8.800" r="2.600"/><path d="M8.200 13.600q0-3 3-3h5.600q3 0 3 3zM8.200 ' + f(b) + 'h11.600q0 3-3 3h-5.600q-3 0-3-3z"/></g>'
      + '<g fill="none" stroke="var(--d)"><ellipse cx="' + m + '" cy="' + f(my) + '" rx="12.600" ry="17.200" stroke-width="1.500"/><ellipse cx="' + m + '" cy="' + f(my) + '" rx="10.900" ry="15.500" stroke-width=".35"/></g><g fill="#fff" stroke="var(--d)" stroke-width=".7"><circle cx="' + m + '" cy="' + f(my - 17.600) + '" r="1.900"/><circle cx="' + m + '" cy="' + f(my + 17.600) + '" r="1.900"/></g>'
      + '<path d="M' + (m - 1) + ' ' + f(my - 10.500) + 'q7 3 4 8.500t-7 3q-3-2 0-4.300 4-1.500 5 2.500 1 5-5 7" fill="none" stroke="var(--c)" stroke-width=".8" stroke-linecap="round" stroke-dasharray=".1 1.350"/>'
      + '<text x="' + m + '" y="' + f(my + 9) + '" class="tape">Tape the</text><text x="' + m + '" y="' + f(my + 11.300) + '" class="tape">first curl here</text>'
      + '<path transform="translate(' + m + ' ' + f(H - 11.500) + ')" fill="none" stroke="' + INK + '" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round" d="M-11-3.200H11V-1H-11zM-10-1v3M-8-1v3M-6-1v3M-4-1v3M-2-1v3M0-1v3M2-1v3M4-1v3M6-1v3M8-1v3M10-1v3"/>');
  }

  return {
    hundred: { tall: true, cap: ['c-name', 23], more: '<p class="count-line">100 shoes. Count them by tens, then color them in.</p>',
      art: function (H) { return page(H, centipede(41, Math.min(21, (H - 72.500) / 3))); },
      mini: '<rect x="13" y="8" width="74" height="96" rx="5" fill="#fff" stroke="var(--c)" stroke-width="5"/><path d="M70 28H36a11 11 0 0 0 0 22h28a11 11 0 0 1 0 22H30" fill="none" stroke="var(--c)" stroke-width="9" stroke-linecap="round"/><path d="M38 36v4M48 36v4M58 36v4M44 58v4M54 58v4M34 80v4M44 80v4M54 80v4M64 80v4" stroke="var(--c)" stroke-width="5" stroke-linecap="round"/><circle cx="68" cy="28" r="10" fill="#fff" stroke="var(--c)" stroke-width="4"/><circle cx="65" cy="27" r="1.900" fill="var(--c)"/><circle cx="72" cy="27" r="1.900" fill="var(--c)"/>' },
    haircut: { cap: ['c-title', 19.500], art: barber, more: '<div class="c-age"><b id="c-age"></b><span>Age</span></div><p class="ticks"><span><i></i>Sat still</span><span><i></i>Wiggled</span><span><i></i>Asked for it back</span></p>',
      mini: '<path d="M4 27H96V43a8 8 0 0 0 0 16V89H4V59a8 8 0 0 0 0-16z" fill="#fff" stroke="var(--c)" stroke-width="5" stroke-linejoin="round"/><path d="M18 37h13v42H18z" fill="none" stroke="var(--c)" stroke-width="3"/><path d="M18 49l13-9v9l-13 9zM18 67l13-9v9l-13 9z" fill="var(--c)"/><g fill="none" stroke="var(--c)" stroke-width="5" stroke-linecap="round"><circle cx="49" cy="71" r="6"/><circle cx="70" cy="71" r="6"/><path d="M53 66 71 38M66 66 49 38"/></g>' }
  };
})();
