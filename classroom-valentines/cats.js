/* Six cats that stand up. Each has a front and a back, printed head to head: fold on the line between the ears, then cut once through both layers. */
window.STAND_CATS = (function () {
  'use strict';
  var E = '#2a1230', S = 'M19 0C15 11 9 24 7 41 5 56 9 66 17 72 9 81 6 92 6 105Q6 114 15 114H105Q114 114 114 105C114 92 111 81 103 72 111 66 115 56 113 41 111 24 105 11 101 0H85C83 9 80 17 75 22Q60 18 45 22C40 17 37 9 35 0Z';
  function lines(d) { return '<path d="' + d + '" fill="none" stroke="var(--m)" stroke-width="5" stroke-linecap="round"/>'; }
  /* markings: [front, back] */
  var MARK = {
    plain: ['', ''],
    tabby: [lines('M60 23v9M50 24l2 8M70 24l-2 8M11 48l8 2M11 59l8-1M109 48l-8 2M109 59l-8-1'), lines('M60 24v11M49 25l2 9M71 25l-2 9M14 46l14 3M14 57l13-1M106 46l-14 3M106 57l-13-1')],
    tuxedo: ['<path d="M60 24c-3 10-8 16-16 20-10 5-13 12-10 19 4 9 14 12 26 12s22-3 26-12c3-7 0-14-10-19-8-4-13-10-16-20z" fill="#fff"/>', ''],
    calico: ['<path d="M19 0C15 11 9 24 7 41c-.5 4-.3 8 .4 12C30 55 50 44 54 20.300Q49 21 45 22C40 17 37 9 35 0z" fill="var(--m)"/><path d="M85 0C83 9 80 17 75 22q-4-1.200-8-1.600c2 16 16 27 46 23.600V41C111 24 105 11 101 0z" fill="var(--n)"/>', '<path d="M85 0C83 9 80 17 75 22q-7-2-14-2c-2 22 18 34 52 26V41C111 24 105 11 101 0z" fill="var(--m)"/><path d="M19 0C15 11 9 24 7 41c14 5 32-4 35-22-4-5-6-12-7-19z" fill="var(--n)"/>'],
    grey: [lines('M53 25q7 5 14 0M51 32.500q9 6 18 0M13 55q5 3 9 0M107 55q-5 3-9 0'), lines('M47 27q13 6 26 0M44 34q16 9 32 0M41 45q19 10 38 0M39 56q21 10 42 0')],
    points: ['<ellipse cx="60" cy="49" rx="33" ry="22" fill="var(--m)"/><path d="M19 0C15 10 11 20 9 31q17 0 36-9C40 17 37 9 35 0zM85 0C83 9 80 17 75 22q19 9 36 9C109 20 105 10 101 0z" fill="var(--m)"/>', '<path d="M19 0C15 10 11 20 9 31q17 0 36-9C40 17 37 9 35 0zM85 0C83 9 80 17 75 22q19 9 36 9C109 20 105 10 101 0z" fill="var(--m)"/>']
  };
  function front(o) {
    var eyes = o.sleepy ? '<path d="M34 42q7-8 14 0M72 42q7-8 14 0" fill="none" stroke="' + E + '" stroke-width="3.600" stroke-linecap="round"/>'
      : [41, 79].map(function (x) { return '<circle cx="' + x + '" cy="42" r="9" fill="' + o.iris + '" stroke="' + E + '" stroke-width="1"/><circle cx="' + x + '" cy="42" r="6.200" fill="' + E + '"/><circle cx="' + (x + 2.200) + '" cy="39.700" r="2.300" fill="#fff"/>'; }).join('');
    return MARK[o.mark][0] + '<path d="M20.500 6q-5 11-6.500 23 9-1 21-8-4-6-5-15zM99.500 6q5 11 6.500 23-9-1-21-8 4-6 5-15z" fill="var(--e)"/>' + eyes
      + '<ellipse cx="60" cy="57" rx="12.500" ry="8.500" fill="var(--l)"/><path d="M55 49h10q1.500 0 .5 1.400L61.200 54q-1.200 1-2.400 0L54.500 50.400q-1-1.400.5-1.400z" fill="#ff6f91" stroke="' + E + '" stroke-width=".8"/><path d="M60 55v2.500q-4.500 5-9 .5M60 57.500q4.500 5 9 .5" fill="none" stroke="' + E + '" stroke-width="2.200" stroke-linecap="round"/>'
      + '<g fill="#ff6f91" opacity=".6"><ellipse cx="29" cy="55" rx="5.500" ry="3.600"/><ellipse cx="91" cy="55" rx="5.500" ry="3.600"/></g>'
      + (o.heart ? '<path d="M60 36c-9-6-6-12-3-12 1.700 0 3 1.500 3 2.500 0-1 1.300-2.500 3-2.500 3 0 6 6-3 12z" fill="#ffc62e" stroke="' + E + '" stroke-width=".8"/>' : '')
      + '<rect x="19" y="71" width="82" height="37" rx="5" fill="#fff" stroke="' + E + '" stroke-width="1.600"/><g fill="var(--p)" stroke="' + E + '" stroke-width="1.600"><rect x="12" y="80" width="13" height="18" rx="6.500"/><rect x="95" y="80" width="13" height="18" rx="6.500"/></g><path d="M21 86h3.500M21 91h3.500M95.500 86h3.500M95.500 91h3.500" stroke="' + E + '" stroke-width="1.300" stroke-linecap="round"/>';
  }
  function back(o) {
    var t = 'M96 107C112 97 108 80 98 71 88 61 88 46 103 45';
    return MARK[o.mark][1] + '<path d="' + t + '" fill="none" stroke="' + E + '" stroke-width="12.500" stroke-linecap="round"/><path d="' + t + '" fill="none" stroke="var(--t)" stroke-width="9.500" stroke-linecap="round"/><rect x="15" y="68" width="66" height="38" rx="5" fill="#fff" stroke="' + E + '" stroke-width="1.600"/>';
  }
  function art(o) {
    var cut = '<path d="' + S + '" fill="none" stroke="#7d7889" stroke-width="7" stroke-dasharray="4 2.600"/>', skin = '<path d="' + S + '" fill="#fff" stroke="#fff" stroke-width="5.600" stroke-linejoin="round"/><path d="' + S + '" class="fur" stroke="' + E + '" stroke-width="1.400" stroke-linejoin="round"/>';
    return '<svg viewBox="0 -118 120 236" aria-hidden="true" style="' + o.look + '"><g transform="rotate(180 60 0)"><g clip-path="url(#catHalf)">' + skin + back(o) + '</g></g><g clip-path="url(#catHalf)">' + cut + skin + front(o) + '</g>'
      + '<path d="M0 0H14M39 0H81M106 0H120" stroke="#7d7889" stroke-width="1.200" stroke-dasharray=".1 3.200" stroke-linecap="round"/><path d="M20 0H35M86 0H101" stroke="#fff" stroke-width="1.500" stroke-dasharray=".1 3" stroke-linecap="round"/><text x="60" y="-7">fold back</text></svg>';
  }
  function look(f, m, l, e, t, p, n) { return '--f:' + f + ';--m:' + m + ';--l:' + l + ';--e:' + e + ';--t:' + t + ';--p:' + (p || f) + ';--n:' + (n || m); }
  var list = {
    midnight: { label: 'Midnight cat', mark: 'plain', heart: 1, iris: '#ffe07a', look: look('#8672b8', '#5a4a7d', '#f4ecff', '#ff9fb9', '#6b5a94'), say: ['You are a purr-\u2060fect friend', 'If I had nine lives, I would be your friend in all of them'] },
    orange: { label: 'Orange cat', mark: 'tabby', sleepy: 1, look: look('#f59a45', '#d9701f', '#fff1dc', '#ffb3a0', '#e8842f'), say: ['I would share my sunny spot with you', 'You make my whole day toasty'] },
    tuxedo: { label: 'Tuxedo cat', mark: 'tuxedo', iris: '#ffd84a', look: look('#4a4668', '#fff', '#fff', '#ff9fb9', '#4a4668', '#fff'), say: ['I dressed up to say hi', 'If I fits, I sits next to you'] },
    calico: { label: 'Calico cat', mark: 'calico', iris: '#9fdc8c', look: look('#fffaf2', '#f0934a', '#fff', '#ffb3b3', '#f0934a', '#fffaf2', '#6b5242'), say: ['I would never get tangled up with anyone else', 'You are the best part of the whole ball of yarn'] },
    gray: { label: 'Gray cat', mark: 'grey', iris: '#a9e4ff', look: look('#b4bacf', '#7f86a1', '#f3f5ff', '#ffc2cf', '#8d93ab'), say: ['I saved you a seat. I am sitting on it', 'You are better than a new box'] },
    siamese: { label: 'Siamese cat', mark: 'points', iris: '#8fdcff', look: look('#f7ead6', '#8a6a56', '#f7ead6', '#e9b0a6', '#8a6a56'), say: ['I only sit with my favorite people', 'You are worth getting up from a nap for'] }
  };
  Object.keys(list).forEach(function (k) { list[k].stand = 1; list[k].art = art(list[k]); });
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="catHalf"><path d="M-2 0H122V119H-2z"/></clipPath></defs></svg>');
  return list;
})();
