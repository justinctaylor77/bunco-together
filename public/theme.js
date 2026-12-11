/* BUNCO Together: seasonal themes. Date-based, original CSS/SVG art only, light on the phone, off with reduced motion or the toggle. */
(function () {
  'use strict';
  var KEY = 'bt.fx';

  function easter(y) { // Anonymous Gregorian algorithm
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  function thanksgiving(y) { var d = new Date(y, 10, 1); var first = (4 - d.getDay() + 7) % 7; return new Date(y, 10, 1 + first + 21); }

  // Theme for a date (device-local). Ranges (inclusive):
  //   Dec 27 - Jan 3   newyear    (gold sparkles)
  //   Jan 4 - Feb 9    winter     (gentle snow)
  //   Feb 10 - Feb 15  valentines
  //   Feb 16 - Mar 9   winter
  //   Mar 10 - May 31  spring     (Easter eggs from the Sunday a week before Easter through Easter Monday)
  //   Jun 1 - Jun 30   summer
  //   Jul 1 - Jul 7    july4
  //   Jul 8 - Aug 31   summer
  //   Sep 1 - Oct 14   fall
  //   Oct 15 - Nov 1   halloween
  //   Nov 2 - Nov 30   thanksgiving (warm leaves; Thanksgiving week highlights)
  //   Dec 1 - Dec 26   christmas
  function themeFor(dt) {
    var y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate(), n = m * 100 + d;
    var day = new Date(y, m - 1, d).getTime(), E = easter(y).getTime(), DAY = 86400000;
    if (day >= E - 7 * DAY && day <= E + DAY) return 'easter';
    if (n >= 1227) return 'newyear';
    if (n >= 1201) return 'christmas';
    if (n >= 1102) return 'thanksgiving';
    if (n >= 1015) return 'halloween';
    if (n >= 901) return 'fall';
    if (n >= 708) return 'summer';
    if (n >= 701) return 'july4';
    if (n >= 601) return 'summer';
    if (n >= 310) return 'spring';
    if (n >= 216) return 'winter';
    if (n >= 210) return 'valentines';
    if (n >= 104) return 'winter';
    return n <= 103 ? 'newyear' : 'winter';
  }

  // Particle recipe per theme: count, size range (px), fall seconds range, drift (px), and a CSS class for the shape.
  var FX = {
    christmas:    { shape: 'snow',    n: 16, s: [4, 9],   t: [11, 20], drift: 26, lights: true },
    winter:       { shape: 'snow',    n: 12, s: [4, 8],   t: [12, 22], drift: 22 },
    newyear:      { shape: 'spark',   n: 12, s: [8, 14],  t: [5, 9],   drift: 6, rise: true },
    valentines:   { shape: 'heart',   n: 10, s: [10, 18], t: [10, 17], drift: 22, rise: true },
    spring:       { shape: 'petal',   n: 11, s: [8, 13],  t: [10, 18], drift: 40 },
    easter:       { shape: 'egg',     n: 9,  s: [11, 17], t: [11, 18], drift: 20 },
    summer:       { shape: 'firefly', n: 12, s: [5, 9],   t: [6, 12],  drift: 18, glow: true },
    july4:        { shape: 'burst',   n: 6,  s: [40, 70], t: [3.5, 6], drift: 0, glow: true },
    fall:         { shape: 'leaf',    n: 11, s: [12, 18], t: [10, 17], drift: 44 },
    halloween:    { shape: 'bat',     n: 6,  s: [16, 24], t: [9, 14],  drift: 60, sway: true },
    thanksgiving: { shape: 'leaf',    n: 12, s: [12, 19], t: [10, 17], drift: 44 }
  };

  var qs = new URLSearchParams(location.search);
  var forced = qs.get('theme');
  var theme = FX[forced] ? forced : themeFor(new Date());
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enabled() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }

  var layer = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function build() {
    if (layer) { layer.remove(); layer = null; }
    var root = document.documentElement;
    root.setAttribute('data-season', theme);
    root.setAttribute('data-fx', enabled() ? (reduced ? 'still' : 'on') : 'off');
    if (!enabled()) return;
    var cfg = FX[theme]; if (!cfg) return;
    layer = document.createElement('div');
    layer.id = 'fx'; layer.setAttribute('aria-hidden', 'true'); layer.className = 'fx fx-' + cfg.shape;
    if (cfg.lights) {
      var colors = ['#E14A3A', '#F0C14B', '#2FA37C', '#3D7EA6', '#B5487A'];
      var s = '<div class="fx-lights"><svg viewBox="0 0 400 18" preserveAspectRatio="none" class="fx-wire"><path d="M0 2 Q 25 14 50 2 T 100 2 T 150 2 T 200 2 T 250 2 T 300 2 T 350 2 T 400 2" fill="none" stroke="rgba(20,40,30,.55)" stroke-width="1.2"/></svg>';
      for (var i = 0; i < 16; i++) s += '<i style="left:' + (i * 6.25 + 1.5) + '%;--c:' + colors[i % colors.length] + ';--d:' + (i % 5) * 0.35 + 's;top:' + (i % 2 ? 7 : 3) + 'px"></i>';
      layer.innerHTML = s + '</div>';
    }
    if (!reduced) {
      var frag = document.createDocumentFragment();
      for (var k = 0; k < cfg.n; k++) {
        var p = document.createElement('span');
        var size = rnd(cfg.s[0], cfg.s[1]);
        p.className = 'fx-p' + (cfg.rise ? ' rise' : '') + (cfg.sway ? ' sway' : '');
        var st = p.style;
        st.setProperty('--x', rnd(2, 96).toFixed(1) + 'vw');
        st.setProperty('--s', size.toFixed(1) + 'px');
        st.setProperty('--t', rnd(cfg.t[0], cfg.t[1]).toFixed(1) + 's');
        st.setProperty('--dl', (-rnd(0, cfg.t[1])).toFixed(1) + 's');
        st.setProperty('--dx', (rnd(-cfg.drift, cfg.drift)).toFixed(0) + 'px');
        st.setProperty('--o', rnd(0.35, 0.7).toFixed(2));
        st.setProperty('--r', Math.round(rnd(-40, 40)) + 'deg');
        if (cfg.shape === 'burst') { st.setProperty('--y', rnd(10, 55).toFixed(0) + 'vh'); st.setProperty('--c', ['#E14A3A', '#FFFFFF', '#3D7EA6'][k % 3]); }
        if (cfg.shape === 'leaf') st.setProperty('--c', ['#D9772B', '#C45B4A', '#C48E10', '#8C4A2F'][k % 4]);
        if (cfg.shape === 'petal') st.setProperty('--c', ['#F4B6C8', '#FADADD', '#FFFFFF', '#E7D3F5'][k % 4]);
        if (cfg.shape === 'egg') st.setProperty('--c', ['#F4B6C8', '#BFE3D0', '#F8E4A8', '#C9D8F5'][k % 4]);
        if (cfg.shape === 'spark') st.setProperty('--c', ['#F0C14B', '#FFFFFF', '#F8E4A8'][k % 3]);
        frag.appendChild(p);
      }
      layer.appendChild(frag);
    }
    document.body.appendChild(layer);
  }

  window.BTTheme = {
    theme: theme,
    enabled: enabled,
    label: function () { return enabled() ? 'Seasonal effects: on' : 'Seasonal effects: off'; },
    toggle: function () { try { localStorage.setItem(KEY, enabled() ? 'off' : 'on'); } catch (e) {} build(); return enabled(); },
    themeFor: themeFor
  };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
  // Re-check the date when the app comes back to the foreground (a phone left open overnight).
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && !FX[forced]) { var t = themeFor(new Date()); if (t !== theme) { theme = t; window.BTTheme.theme = t; build(); } }
  });
})();
