/* Rep Your World 7.38.0: looks with their own character. Colours come from skins.js; a look here can also bring a photo,
   a heading font and its own way of showing today's sets (themes.css has how they look).
   The rule: every button stays in the same place and does the same thing in every look. Only the drawing changes.
   A meter must cope with any day: 1 set or 40, more done than planned, cardio, and rest.
   7.47.1 A look keeps its own meter every day. x.at and x.of are what the words say; x.done and x.plan are the marks drawn:
     sets:          one mark for each set
     cardio, easy:  minutes done of the minutes planned, a mark for every few minutes
     rest:          workouts done this week, a mark for each one planned */
(function () {
  'use strict';
  if (window.themes738) return;
  // each look's small photo, for the page where people choose
  var SMALL = {'metal':'fed4f29506','boxing':'52beec2771','hockey':'ca45780494','skate':'bf652a5cad','basketball':'be18770528','soccer':'fa69556587','football':'f61195adbd','mma':'54919be5b1','baseball':'393660bde5','cricket':'c7aa837945','boombap':'c60a6072c5','trap':'983e17872a','garage':'0cf272faef','arena':'d409db63d4','roots':'2932a2e563','dub':'c283a3bf10','quiet':'f90b076d49','neosoul':'cfbd73122e','house':'7f32977191','techno':'eae2dc2494','honky':'f509e3ae84','americana':'c5a846172e','nightshift':'a9cf4c2dbf','homebase':'ab26ed2393','trailhead':'cf3276e50c','road':'3b172981aa','sunday':'651eb239aa','prairie':'3d0c315783','citynights':'8fa9b9fbbf','y2k':'9565345fdf','seventies':'be4a4c9ca2','denim':'478e25e615','steel':'58c4ddbb2a','terrazzo':'1e39b1375a'};
  var ICO = { cal: 'M12 3c.6 3.2 5 5 5 9.8a5 5 0 0 1-10 0c0-1.9.9-3 1.9-4 .2 1.5.9 2.2 1.6 2.5C10.3 8.3 11 5.2 12 3z', water: 'M12 3.5c3 3.8 5.2 6.5 5.2 9.7a5.2 5.2 0 0 1-10.4 0C6.8 10 9 7.3 12 3.5z' };
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function n(v) { return Math.round(+v || 0).toLocaleString('en-CA'); }
  function hour(t) { var q = String(t).split(':'), h = +q[0]; return ((h + 11) % 12 + 1) + ':' + q[1] + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function r1(v) { return Math.round(v * 10) / 10; }
  /* the numbers a day has, and how many marks stand for them. none = nothing to count (a rest day with no workouts planned) */
  function ready(q) {
    var x = {}, k; for (k in q) x[k] = q[k];
    x.at = x.done; x.of = x.plan; x.none = x.kind !== 'sets' && !x.plan && !x.done;
    if (x.kind === 'cardio' || x.kind === 'easy') {
      var most = Math.max(x.at, x.of), step = [5, 10, 15, 20, 30, 60].filter(function (v) { return most / v <= 12; })[0] || 60;
      x.plan = Math.ceil(x.of / step); x.done = x.at >= x.of ? Math.max(x.plan, Math.ceil(x.at / step)) : Math.floor(x.at * x.plan / x.of);
    }
    return x;
  }
  var DAY = { cardio: 'Cardio day', easy: 'Easy day', rest: 'Rest day' };
  function total(x) { return Math.max(1, x.plan, x.done); }
  function pct(x) { return x.of ? Math.min(100, Math.round(100 * x.at / x.of)) : x.at ? 100 : 0; }
  function line(x) {
    if (x.kind === 'sets') return x.at + ' of ' + x.of + (x.of === 1 ? ' set' : ' sets');
    if (x.kind !== 'rest') return x.at + ' of ' + x.of + ' min';
    return x.at > x.of ? x.at + (x.at === 1 ? ' workout' : ' workouts') : x.at + ' of ' + x.of + (x.of === 1 ? ' workout' : ' workouts');
  }
  /* on days without sets, a line that says what the meter is counting */
  function cap(x) { return x.kind === 'sets' || x.none ? '' : '<span class="th-cap">' + DAY[x.kind] + (x.kind === 'rest' ? ' \u00b7 your week so far' : '') + '</span>'; }
  function head(x) { return '<span class="th-h"><small>' + line(x) + '</small><b>' + pct(x) + '%</b></span>'; }
  function side(x, inner) { return '<span class="th-side"><span class="th-l"><b>' + pct(x) + '%</b><small>' + line(x) + '</small></span>' + inner + '</span>'; }
  function off(x) { return '<span class="th-off"><b>' + DAY[x.kind] + '</b><em>' + (x.kind === 'rest' ? 'No sets today. Recover for the next one.' : 'No sets to count today. Keep moving.') + '</em></span>'; }
  function stat(key, label, big, small, act, art) {
    return '<button class="rd-ring th-stat" data-ring="' + key + '" onclick="' + act + '">' + (art || '') + '<small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICO[key] + '"/></svg>' + label + '</small><b>' + big + '</b><small>' + small + '</small></button>';
  }
  /* own: this look says what kind of day it is itself */
  function sets(cls, x, inner, own) {
    var say = x.kind === 'sets' ? 'Sets today: ' + x.at + ' of ' + x.of : DAY[x.kind] + (x.none ? '' : x.kind === 'rest' ? '. This week: ' + line(x) : ': ' + line(x));
    if (!own) inner = cap(x) + inner;
    return '<button class="rd-ring th-sets ' + cls + '" data-ring="sets" aria-label="' + say + '" onclick="tab=\'Workout\';render()">' + inner + '</button>';
  }
  /* one mark for each set, in rows */
  function marks(x, per, cls, number) {
    var out = ''; for (var i = 1; i <= total(x); i++) out += '<i class="s' + (i % 5) + (i <= x.done ? ' on' : '') + (i % per ? '' : ' e') + '">' + (number ? i : '') + '</i>';
    return '<span class="th-dots ' + (cls || '') + '" style="--per:' + per + '">' + out + '</span>';
  }
  /* how many marks go in a row: up to six stay together, so there is never one left over on its own */
  function inRow(x, least, rows, most) { var all = total(x); return all > least && all <= 6 ? all : Math.min(most, Math.max(least, Math.ceil(all / rows))); }
  /* a line from the first set to the last: solid as far as today got, faint for the rest */
  function route(f, a, b) { var d = ''; for (var i = 0; i <= 60; i++) { var p = f(a + (b - a) * i / 60); d += (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); } return d; }
  function part(x) { return Math.min(1, x.at / Math.max(1, x.of, x.at)); }
  function stops(x, f, r) { var all = total(x), out = ''; if (all > 24) return out; for (var i = 1; i <= all; i++) { var p = f(i / all); out += '<circle class="' + (i <= x.done ? 'on' : 'to') + '" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r + '"/>'; } return out; }
  function svg(cls, w, h, inner) { return '<svg class="th-draw ' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>'; }

  /* the scoreboard's lit digits: which of the seven bars are on */
  var LED = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
  var BAR = ['M5 2h14l-3 4H8z', 'M3 4l4 4v11l-3 3-1-1z', 'M21 4l-4 4v11l3 3 1-1z', 'M6 23l2-2h8l2 2-2 2H8z', 'M3 42l4-4V27l-3-3-1 1z', 'M21 42l-4-4V27l3-3 1 1z', 'M5 44h14l-3-4H8z'];
  function led(v) {
    var s = String(v); if (s.length < 2) s = '0' + s;
    return '<svg class="th-led" viewBox="0 0 ' + (28 * s.length - 4) + ' 46" data-n="' + v + '" aria-hidden="true">' + s.split('').map(function (c, i) {
      return '<g transform="translate(' + 28 * i + ' 0)">' + BAR.map(function (d, k) { return '<path' + (LED[+c].charAt(k) === '1' ? ' class="on"' : '') + ' d="' + d + '"/>'; }).join('') + '</g>';
    }).join('') + '</svg>';
  }

  /* a jug that fills with the water people drink */
  function jug(t) {
    var h = 40 * Math.min(1, Math.max(0, t));
    return '<svg class="th-jug" viewBox="0 0 44 52" aria-hidden="true">' + (h ? '<rect class="fill" x="4" y="' + r1(48 - h) + '" width="26" height="' + r1(h) + '" rx="2"/>' : '') + '<path d="M3 5h28v40a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM31 14h5a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-5M8 18h6M8 27h6M8 36h6"/></svg>';
  }
  /* sets in groups, for meters with a few big marks: how many of each group are done */
  function groups(x, most) {
    var all = total(x), size = Math.max(all <= most ? 1 : 3, Math.ceil(all / most)), out = [];
    for (var a = 0; a < all; a += size) { var b = Math.min(all, a + size); out.push({ from: a + 1, to: b, of: b - a, had: Math.max(0, Math.min(b, x.done) - a) }); }
    return out;
  }
  function train(cls, x, draw) { return sets('th-plain ' + cls, x, x.none ? off(x) : draw(x)); }
  function polar(cx, cy, r, deg) { var a = deg * Math.PI / 180; return r1(cx + r * Math.sin(a)) + ' ' + r1(cy - r * Math.cos(a)); }

  var METERS = {
    /* a fight's round card: one numbered round for each set */
    boxing: function (x) {
      if (x.none) return sets('th-round', x, '<span class="th-l"><small>Today</small><b>' + DAY[x.kind] + '</b></span><span class="th-r"><small>Round card</small><em>No rounds today. Recover for the next one.</em></span>');
      var all = total(x), per = Math.min(8, Math.max(6, Math.ceil(all / 3))), big = x.kind === 'rest' && x.at > x.of ? '' + x.at : x.at + '/' + x.of;
      return sets('th-round' + (all > 12 ? ' th-many' : '') + (big.length > 5 ? ' th-long' : ''), x, '<span class="th-l"><small>' + (x.kind === 'sets' ? 'Sets complete' : x.kind === 'rest' ? 'This week' : 'Minutes') + '</small><b>' + big + '</b><small>' + pct(x) + '%</small></span><span class="th-r"><small>' + (x.kind === 'sets' ? 'Round card' : x.kind === 'rest' ? 'Rest day \u00b7 workouts' : DAY[x.kind]) + '</small>' + marks(x, per, '', true) + '</span>', true);
    },
    /* a ball played up the pitch to the goal */
    soccer: function (x) {
      return train('', x, function () { var t = part(x), bx = r1(20 + 306 * t);
        return head(x) + svg('th-pitch', 340, 100, '<rect class="grass" x="1" y="1" width="338" height="98" rx="8"/><path class="mow" d="M57 1h56v98H57zM169 1h56v98h-56zM281 1h50v98h-50z"/><path class="chalk" d="M12 10h316v80H12zM170 10v80M12 28h34v44H12M328 28h-34v44h34M12 40h12v20H12M328 40h-12v20h12"/><circle class="chalk" cx="170" cy="50" r="17"/><path class="run" d="M20 50H' + bx + '"/><circle class="here" cx="' + bx + '" cy="50" r="8"/><path class="spot" d="M' + bx + ' 46.5l3.4 2.5-1.3 4h-4.2l-1.3-4z"/>'); });
    },
    /* yards gained */
    football: function (x) {
      return train('', x, function () { var t = part(x), bx = r1(12 + 316 * t), d = ''; for (var i = 0; i <= 20; i++) d += 'M' + r1(12 + 15.8 * i) + ' ' + (i % 5 ? 14 : 6) + 'v' + (i % 5 ? 12 : 28);
        return head(x) + svg('', 340, 62, '<rect class="track" x="12" y="8" width="316" height="24"/><rect class="gain" x="12" y="8" width="' + r1(316 * t) + '" height="24"/><path class="yard" d="' + d + '"/><path class="done" d="M12 20H' + bx + '"/><g transform="translate(' + bx + ' 20) rotate(-18)"><ellipse class="here" rx="12" ry="7.5"/><path class="lace" d="M-5 0h10M-3-2v4M0-2v4M3-2v4"/></g>' +
          [0, 25, 50, 75, 100].map(function (v) { return '<text x="' + r1(12 + 3.16 * v) + '" y="54">' + v + '</text>'; }).join('')); });
    },
    /* the cage lights up, a length for each set */
    mma: function (x) {
      return train('th-mid', x, function () {
        var all = total(x), side = 'M66 8L114 8L148 42L148 90L114 124L66 124L32 90L32 42Z', lit = ''; for (var i = 0; i < x.done; i++) lit += '8 2 ';
        return svg('th-oct', 180, 132, '<path class="todo" pathLength="' + all * 10 + '" stroke-dasharray="8 2" d="' + side + '"/>' + (x.done ? '<path class="done" pathLength="' + all * 10 + '" stroke-dasharray="' + (x.done >= all ? '8 2' : lit + '0 ' + all * 10) + '" d="' + side + '"/>' : '') + '<text x="90" y="70">' + pct(x) + '%</text><text class="sub" x="90" y="87">' + line(x) + '</text>'); });
    },
    /* round the bases and home */
    baseball: function (x) {
      return train('', x, function () { var t = part(x) * 4, at = [[80, 104], [132, 56], [80, 8], [28, 56], [80, 104]], d = 'M80 104', i;
        for (i = 0; i < 4 && t > i; i++) { var q = Math.min(1, t - i); d += 'L' + r1(at[i][0] + (at[i + 1][0] - at[i][0]) * q) + ' ' + r1(at[i][1] + (at[i + 1][1] - at[i][1]) * q); }
        var base = function (k, on) { return '<path class="' + (on ? 'on' : 'to') + '" d="M' + at[k][0] + ' ' + (at[k][1] - 7) + 'l7 7-7 7-7-7z"/>'; };
        return side(x, svg('th-diam', 160, 114, '<path class="infield" d="M80 104L132 56L80 8L28 56Z"/><circle class="mound" cx="80" cy="56" r="10"/>' + (t ? '<path class="done" d="' + d + '"/>' : '') + base(1, t >= 1) + base(2, t >= 2) + base(3, t >= 3) + base(0, t >= 4))); });
    },
    /* a scorebook: six balls to an over */
    cricket: function (x) {
      return train('', x, function () { var all = total(x), out = ''; for (var i = 1; i <= all; i++) out += (i % 6 === 1 ? (i > 1 ? '</span>' : '') + '<span class="th-over">' : '') + '<i' + (i <= x.done ? ' class="on"' : '') + '></i>'; return head(x) + '<span class="th-overs">' + out + '</span></span>'; });
    },
    /* a line through the bowl */
    skate: function (x) {
      return train('', x, function () { var f = function (t) { return [10 + 318 * t, 34 + 50 * Math.sin(Math.PI * Math.pow(t, 0.86)) - 16 * t]; }, t = part(x), p = f(t);
        return head(x) + svg('', 340, 96, '<path class="grid" d="M4 18h332M4 41h332M4 64h332M4 88h332"/><path class="todo" d="' + route(f, t, 1) + '"/><path class="done" d="' + route(f, 0, t) + '"/>' + stops(x, f, 3) + '<circle class="here" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="6.5"/>'); });
    },
    /* sampler pads */
    boombap: function (x) { return train('th-dark', x, function () { return side(x, marks(x, inRow(x, 4, 4, 8), 'th-pad')); }); },
    /* guitar picks, one for each set */
    metal: function (x) { return train('th-dark', x, function () { return side(x, marks(x, inRow(x, 4, 4, 8), 'th-pick')); }); },
    /* a waveform with the playhead where today is */
    trap: function (x) {
      return train('', x, function () { var t = part(x), d1 = '', d0 = '', at = r1(6 + 328 * t); for (var i = 0; i < 54; i++) { var u = i / 53, h = 4 + 30 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)) * (0.55 + 0.45 * Math.sin(u * 7 + 1)), s = 'M' + r1(8 + 324 * u) + ' ' + r1(38 - h) + 'v' + r1(2 * h); if (t && u <= t) d1 += s; else d0 += s; }
        return head(x) + svg('th-wave', 340, 84, '<path class="todo" d="' + d0 + '"/><path class="done" d="' + d1 + '"/><path class="head" d="M' + at + ' 2v72"/><circle class="here" cx="' + at + '" cy="77" r="4.5"/>'); });
    },
    /* the needle on an amp */
    garage: function (x) {
      return train('th-dark', x, function () { var d = ''; for (var i = 0; i <= 12; i++) { var a = -80 + 160 / 12 * i; d += 'M' + polar(80, 82, 62, a) + 'L' + polar(80, 82, i % 3 ? 55 : 50, a); }
        return side(x, svg('th-amp', 160, 100, '<rect class="face" x="1" y="1" width="158" height="98" rx="5"/><path class="tick" d="M' + polar(80, 82, 62, -80) + 'A62 62 0 0 1 ' + polar(80, 82, 62, 80) + d + '"/><path class="done" d="M80 82L' + polar(80, 82, 53, -80 + 160 * part(x)) + '"/><circle class="here" cx="80" cy="82" r="6"/><text x="16" y="92">0</text><text x="142" y="92">100</text>')); });
    },
    /* stage lights that come on */
    arena: function (x) {
      return train('', x, function () { var g = groups(x, 6), w = 340 / g.length;
        return head(x) + svg('', 340, 84, '<path class="rail" d="M8 6h324"/>' + g.map(function (q, i) { var c = r1(w * (i + 0.5)), b = r1(Math.min(34, w * 0.42)), on = q.had / q.of; return (on ? '<path class="beam" opacity="' + r1(0.25 + 0.75 * on) + '" d="M' + (c - 11) + ' 25h22l' + r1(b - 11) + ' 57h-' + 2 * b + 'z"/>' : '') + '<rect class="' + (on ? 'on' : 'to') + '" x="' + (c - 13) + '" y="6" width="26" height="17" rx="4"/>'; }).join('')); });
    },
    /* a wooden speaker stack, a speaker for each set */
    roots: function (x) { return train('th-dark', x, function () { return side(x, marks(x, inRow(x, 4, 3, 8), 'th-cone')); }); },
    /* tape winding from one reel to the other */
    dub: function (x) {
      return train('', x, function () { var t = part(x), reel = function (cx, v) { return '<circle class="rim" cx="' + cx + '" cy="44" r="38"/><circle class="tape" cx="' + cx + '" cy="44" r="' + r1(13 + 21 * v) + '"/><circle class="hub" cx="' + cx + '" cy="44" r="11"/><circle class="pin" cx="' + cx + '" cy="44" r="3.5"/>'; }, at = r1(14 + 312 * t);
        return svg('th-reels', 340, 112, reel(48, 1 - t) + reel(292, t) + '<text x="170" y="48">' + pct(x) + '%</text><text class="sub" x="170" y="70">' + line(x) + '</text><path class="todo" d="M14 102h312"/><path class="done" d="M14 102H' + at + '"/><circle class="here" cx="' + at + '" cy="102" r="6"/>'); });
    },
    /* a radio dial */
    quiet: function (x) {
      return train('', x, function () { var d = ''; for (var i = 0; i <= 40; i++) d += 'M' + r1(12 + 7.9 * i) + ' 10v' + (i % 10 ? i % 5 ? 9 : 14 : 20); var at = r1(12 + 316 * part(x));
        return head(x) + svg('', 340, 64, '<path class="tick" d="' + d + '"/><path class="todo" d="M12 38h316"/><path class="done" d="M12 38H' + at + '"/><path class="head" d="M' + at + ' 4v34"/><circle class="here" cx="' + at + '" cy="38" r="7"/>' + [0, 25, 50, 75, 100].map(function (v) { return '<text x="' + r1(12 + 3.16 * v) + '" y="60">' + v + '</text>'; }).join('')); });
    },
    /* piano keys that light up */
    neosoul: function (x) { return train('th-dark', x, function () { var all = total(x), rows = Math.ceil(all / 14); return head(x) + marks(x, rows > 1 ? Math.ceil(all / rows) : Math.max(7, all), 'th-key'); }); },
    /* a lit dance floor */
    house: function (x) { return train('', x, function () { return side(x, '<span class="th-floor">' + marks(x, inRow(x, 4, 4, 8), 'th-tile') + '</span>'); }); },
    /* a patch cable from point to point */
    techno: function (x) {
      return train('', x, function () { var all = total(x), per = inRow(x, 4, 3, 10), rows = Math.ceil(all / per), pt = [], i, d = function (a, b) { return pt.slice(a, b).map(function (p, k) { return (k ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(''); };
        for (i = 0; i < all; i++) { var r = Math.floor(i / per), c = i % per; if (r % 2) c = per - 1 - c; pt.push([r1(14 + 312 / Math.max(1, per - 1) * c), 14 + 30 * r]); }
        return head(x) + svg('', 340, 28 + 30 * (rows - 1), '<path class="todo" d="' + d(0, all) + '"/>' + (x.done > 1 ? '<path class="done" d="' + d(0, x.done) + '"/>' : '') + pt.map(function (p, k) { return '<circle class="' + (k < x.done ? 'on' : 'to') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="8"/><circle class="dot" cx="' + p[0] + '" cy="' + p[1] + '" r="3"/>'; }).join('')); });
    },
    /* the bulbs round a jukebox */
    honky: function (x) {
      return train('th-dark th-mid', x, function () { var all = total(x), out = '', len = 76 + Math.PI * 70 + 76, r = all > 24 ? 4 : 5.5;
        for (var i = 0; i < all; i++) { var s = all === 1 ? len / 2 : len * i / (all - 1), p = s < 76 ? [100, 158 - s] : s > len - 76 ? [240, 82 + (s - len + 76)] : (function (a) { return [170 - 70 * Math.cos(a), 82 - 70 * Math.sin(a)]; })((s - 76) / 70); out += '<circle class="' + (i < x.done ? 'on' : 'to') + '" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r + '"/>'; }
        return svg('th-juke', 340, 168, '<path class="arch" d="M84 166V82a86 86 0 0 1 172 0v84"/>' + out + '<text x="170" y="112">' + pct(x) + '%</text><text class="sub" x="170" y="135">' + line(x) + '</text>'); });
    },
    /* notes on a pinboard */
    homebase: function (x) { return train('', x, function () { var all = total(x); return head(x) + marks(x, all <= 10 ? Math.max(7, all) : Math.min(10, Math.max(6, Math.ceil(all / 2))), 'th-note'); }); },
    /* stitches along a seam */
    streetwear: function (x) { return train('', x, function () { var all = total(x); return head(x) + '<span class="th-seam">' + marks(x, all <= 12 ? Math.max(8, all) : Math.min(12, Math.ceil(all / 2)), 'th-stitch') + '</span>'; }); },
    /* a sunrise with a ray for each set */
    prairie: function (x) {
      return train('', x, function () { var all = total(x), out = ''; for (var i = 0; i < all; i++) { var a = all === 1 ? 0 : -84 + 168 * i / (all - 1); out += '<path class="' + (i < x.done ? 'on' : 'to') + '" d="M' + polar(85, 88, 48, a) + 'L' + polar(85, 88, all > 24 ? 62 : 68, a) + '"/>'; }
        return side(x, svg('th-sun', 170, 104, '<path class="disc" d="M47 88a38 38 0 0 1 76 0z"/>' + out + '<path class="land" d="M4 88h162M24 97h122"/>')); });
    },
    /* a zipper */
    denim: function (x) {
      return train('', x, function () { var t = part(x), at = r1(10 + 320 * t), a = '', b = ''; for (var i = 0; i < 40; i++) { var q = 14 + 8 * i, s = 'M' + q + ' ' + (i % 2 ? 14 : 20) + 'v14'; if (t && q <= 10 + 320 * t) a += s; else b += s; }
        return head(x) + svg('th-zip', 340, 58, '<path class="tapes" d="M6 10h328M6 38h328"/><path class="todo" d="' + b + '"/><path class="done" d="' + a + '"/><rect class="here" x="' + (at - 9) + '" y="8" width="18" height="24" rx="4"/><rect class="here" x="' + (at - 5) + '" y="30" width="10" height="24" rx="4"/>'); });
    },
    /* slots cut in steel */
    steel: function (x) { return train('', x, function () { var all = total(x), rows = Math.ceil(all / 14); return head(x) + marks(x, rows > 1 ? Math.ceil(all / rows) : Math.max(8, all), 'th-slot' + (rows > 1 ? ' th-low' : '')); }); },
    /* an arena scoreboard, and a puck on its way to the net */
    hockey: function (x) {
      var f = function (t) { return [28 + 280 * t, 46 + 15 * Math.sin(t * 2 * Math.PI)]; }, t = x.none ? 0 : part(x), p = f(t);
      var board = !x.none ? '<span class="th-board"><span>' + led(x.at) + '<small>' + (x.kind === 'sets' ? 'Sets done' : x.kind === 'rest' ? 'Workouts' : 'Minutes') + '</small></span><span>' + led(x.of) + '<small>Planned</small></span><span><b>' + pct(x) + '%</b><small>Complete</small></span></span>' : '<span class="th-board th-board1">' + off(x) + '</span>';
      return sets('th-hockey', x, board + svg('th-rink', 340, 92, '<rect class="ice" x="1" y="1" width="338" height="90" rx="38"/><path class="red" d="M34 4v84M170 1v90M306 4v84"/><path class="blue" d="M116 1v90M224 1v90"/><g class="ring"><circle cx="170" cy="46" r="17"/><circle cx="72" cy="24" r="10"/><circle cx="72" cy="68" r="10"/><circle cx="268" cy="24" r="10"/><circle cx="268" cy="68" r="10"/></g><rect class="net" x="308" y="36" width="9" height="20" rx="2"/>' +
        (!x.none ? '<path class="todo" d="' + route(f, t, 1) + '"/><path class="done" d="' + route(f, 0, t) + '"/><circle class="puck" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="7"/>' : '')));
    },
    /* a shot on its way to the hoop */
    basketball: function (x) {
      if (x.none) return train('', x);
      var f = function (t) { var u = 1 - t; return [u * u * 20 + 2 * u * t * 150 + t * t * 283, u * u * 98 - 2 * u * t * 62 + t * t * 44]; }, t = part(x), p = f(t);
      return sets('th-plain th-hoop', x, head(x) + svg('', 340, 116, '<path class="floor" d="M4 111h332"/><path class="post" d="M322 12v46M322 40h-10M326 40v71"/><path class="rim" d="M262 50h50"/><path class="mesh" d="M264 52l8 24h30l8-24M273 52l8 24M287 52v24M301 52l-8 24M267 62h40M270 70h34"/>' +
        '<path class="todo" d="' + route(f, t, 1) + '"/><path class="done" d="' + route(f, 0, t) + '"/>' + stops(x, f, 2.6) + '<g class="ball" transform="translate(' + r1(p[0]) + ' ' + r1(p[1]) + ')"><circle r="10"/><path d="M-10 0h20M0-10v20M-7-7c4 4 4 10 0 14M7-7c-4 4-4 10 0 14"/></g>'));
    },
    /* a setlist with boxes to tick */
    americana: function (x) {
      if (x.none) return train('', x);
      var rows = groups(x, 5).map(function (q) {
        var full = q.had === q.of, one = x.kind === 'sets' ? 'Set' : x.kind === 'rest' ? 'Workout' : 'Minute', by = one === 'Minute' ? Math.max(x.at, x.of) / total(x) : 1;
        var a = Math.round((q.from - 1) * by), b = Math.round(q.to * by); // which sets, workouts or minutes this line stands for
        var had = Math.max(0, Math.min(b, x.at) - a);
        return '<span class="th-row' + (full ? ' on' : '') + '"><i>' + (full ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + '</i><span>' + (b - a === 1 ? one + ' ' + b : one + 's ' + (a + 1) + '\u2013' + b) + '</span><small>' + (full ? 'Complete' : had ? had + ' of ' + (b - a) : 'To go') + '</small></span>';
      }).join('');
      return sets('th-plain', x, head(x) + '<span class="th-list">' + rows + '</span>');
    },
    /* a 24-hour clock with this day's own hours on it, midnight at the top */
    nightshift: function (x) {
      var day = safe(function () { return rhythm(); }, null) || {}, mins = function (t) { var q = String(t || '').split(':'); return q.length > 1 ? +q[0] * 60 + +q[1] : null; };
      var on = function (m, r) { var a = m / 1440 * 2 * Math.PI; return [66 + r * Math.sin(a), 66 - r * Math.cos(a)]; };
      var ticks = '', dots = '', i, p, q;
      for (i = 0; i < 24; i++) { p = on(i * 60, 60); q = on(i * 60, i % 6 ? 56 : 52); ticks += 'M' + r1(p[0]) + ' ' + r1(p[1]) + 'L' + r1(q[0]) + ' ' + r1(q[1]); }
      (day.starts || []).forEach(function (t) { var m = mins(t); if (m == null) return; p = on(m, 60); dots += '<circle class="meal" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="3"/>'; });
      if (x.kind !== 'rest' && mins(day.work) != null) { p = on(mins(day.work), 60); dots += '<circle class="work" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="5.5"/>'; }
      var t = x.none ? 0 : pct(x) / 100, round = 2 * Math.PI * 42, row = function (a, b) { return b ? '<span class="th-row"><span>' + a + '</span><small>' + hour(b) + '</small></span>' : ''; };
      return sets('th-plain th-clock', x, svg('', 132, 132, '<circle class="dial" cx="66" cy="66" r="60"/><path class="tick" d="' + ticks + '"/><circle class="base" cx="66" cy="66" r="42"/>' + (t ? '<circle class="fill" cx="66" cy="66" r="42" stroke-dasharray="' + r1(round * t) + ' ' + r1(round) + '" transform="rotate(-90 66 66)"/>' : '') + dots + '<text x="66" y="74">' + (x.none ? '24h' : pct(x) + '%') + '</text>') +
        '<span class="th-list">' + (x.kind === 'rest' && !x.none ? '<span class="th-cap">This week</span>' : cap(x)) + '<b>' + (x.none ? DAY[x.kind] : line(x)) + '</b>' + row('Up', day.wake) + (x.kind === 'rest' ? '' : row('Workout', day.work)) + row('Bed', day.bed) + '</span>', true);
    },
    /* the climb: a step up the mountain for each set */
    trailhead: function (x) {
      if (x.none) return train('', x);
      var f = function (t) { return [8 + 318 * t, 88 - 60 * t - 6 * Math.sin(t * 9.5) - 3 * Math.sin(t * 23)]; }, t = part(x), p = f(t), top = f(1), way = route(f, 0, t);
      return sets('th-plain th-trail', x, head(x) + svg('', 340, 104, '<path class="grid" d="M4 24h332M4 48h332M4 72h332M4 98h332"/>' + (t ? '<path class="hill" d="' + way + 'L' + r1(p[0]) + ' 98L8 98z"/>' : '') + '<path class="todo" d="' + route(f, t, 1) + '"/><path class="done" d="' + way + '"/>' + stops(x, f, 3) +
        '<path class="flag" d="M' + r1(top[0]) + ' ' + r1(top[1]) + 'v-22l11 5-11 5"/><circle class="here" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="6"/>'));
    },
    /* a boarding pass with a bar for each set */
    road: function (x) {
      if (x.none) return train('', x);
      var bars = ''; for (var i = 1; i <= total(x); i++) bars += '<i class="s' + (i % 5) + (i <= x.done ? ' on' : '') + '"></i>';
      return sets('th-pass', x, '<span class="th-l"><small>' + (x.kind === 'sets' ? 'Boarding pass' : DAY[x.kind] + (x.kind === 'rest' ? ' \u00b7 this week' : '')) + '</small><b>' + line(x) + '</b><span class="th-bars">' + bars + '</span></span><span class="th-r"><b>' + pct(x) + '%</b><small>complete</small></span>', true);
    },
    /* a journal page: movement, food and water, one line each */
    sunday: function (x) {
      var row = function (key, title, say, t, act) {
        var c = 2 * Math.PI * 15, ring = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="base" cx="20" cy="20" r="15"/>' + (t > 0 ? '<circle class="fill" cx="20" cy="20" r="15" stroke-dasharray="' + r1(c * Math.min(1, t)) + ' ' + r1(c) + '" transform="rotate(-90 20 20)"/>' : '') + '</svg>';
        return { ring: ring + '<span><b>' + title + '</b><small>' + say + '</small></span>', key: key, act: act };
      };
      var b = function (q) { return '<button class="rd-ring th-line" data-ring="' + q.key + '" onclick="' + q.act + '">' + q.ring + '</button>'; };
      var move = row('sets', 'Movement', x.kind === 'sets' ? line(x) + ' complete' : x.none ? DAY[x.kind] + '. Take it easy.' : DAY[x.kind] + ' \u00b7 ' + line(x) + (x.kind === 'rest' ? ' this week' : ''), x.none ? 0 : pct(x) / 100);
      return '<section class="rd-card rd-rings th-rings th-journal"><h2>Today so far</h2>' + sets('th-line', x, move.ring, true) +
        b(row('cal', 'Food', n(Math.abs(x.left)) + ' kcal ' + (x.left >= 0 ? 'left' : 'over') + ' \u00b7 ' + n(x.eaten) + ' eaten', x.eaten / Math.max(1, x.goal), "tab='Food';render()")) +
        b(row('water', 'Water', n(x.water) + ' ml of ' + n(x.waterGoal) + ' ml', x.water / Math.max(1, x.waterGoal), 'waterChange(250)')) + '</section>';
    },
    /* windows that light up, one for each set */
    citynights: function (x) { return sets('th-plain th-city', x, x.none ? off(x) : side(x, marks(x, inRow(x, 4, 4, 8), 'th-win'))); },
    /* a glass loading bar */
    y2k: function (x) {
      if (x.none) return train('', x);
      return sets('th-plain', x, head(x) + '<span class="th-glass" style="--at:' + r1(part(x) * 100) + '%;--of:' + total(x) + '"><i></i><em></em></span>');
    },
    /* spots of ink */
    seventies: function (x) {
      if (x.none) return train('', x);
      var all = total(x); return sets('th-plain', x, head(x) + marks(x, all <= 12 ? Math.max(8, all) : Math.min(12, Math.ceil(all / 2)), 'th-ink'));
    },
    /* chips of stone, laid one by one */
    terrazzo: function (x) { return sets('th-plain', x, x.none ? off(x) : side(x, marks(x, Math.min(8, Math.max(6, Math.ceil(total(x) / 4))), 'th-chip'))); }
  };
  /* Today's progress card. Returns '' for looks that use the ordinary rings. */
  function progress(x) {
    var m = METERS[window.skins738 && skins738.now()]; if (!m) return '';
    x = ready(x); var out = m(x); if (out.indexOf('<section') === 0) return out;
    return '<section class="rd-card rd-rings th-rings">' + out +
      stat('cal', x.left >= 0 ? 'Calories left' : 'Calories over', n(Math.abs(x.left)) + ' kcal', n(x.eaten) + ' of ' + n(x.goal) + ' kcal', "tab='Food';render()") +
      stat('water', 'Water', n(x.water) + ' ml', 'of ' + n(x.waterGoal) + ' ml today', 'waterChange(250)', m === METERS.homebase ? jug(x.water / Math.max(1, x.waterGoal)) : '') + '</section>';
  }
  window.themes738 = { progress: progress, has: function (id) { return !!METERS[id]; }, photo: function (id) { return SMALL[id] ? 'img/look-' + id + '-s.' + SMALL[id] + '.webp' : ''; } };
})();
