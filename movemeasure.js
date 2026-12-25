/* Rep Your World 7.37.0 The measure has to fit the move.
   - Sled push, pull or drag: the weight on the sled and how far it went. A saved set keeps `dist` in metres with
     `reps: 1`, so metres are never counted as reps. Progress is more weight over the same distance.
   - Assisted pull-up, chin-up or dip: the machine's weight is help, so less of it is harder. A saved set keeps
     `assist` in pounds with `load: 0`, so help is never counted as weight lifted. Progress is less help.
   - Box jumps: boxjump.js.
   On screen the usual boxes hold these numbers (#entryLoad, #entryReps). save() turns them into the fields above
   when a set is saved, and read() does the same for sets logged before 7.37.0 without changing what's stored. */
(function () {
  'use strict';
  if (window.measure737) return;
  function kind(name) {
    var n = String(name || '');
    if (window.boxJump737 && boxJump737.is(n)) return 'box';
    if (/\b(sled|prowler)\b/i.test(n) && /\b(push|pull|drag|march|sprint)(es|s|ing)?\b/i.test(n) && !/squat|press|row\b/i.test(n)) return 'sled';
    if (/\bassisted\b/i.test(n) && /\b(pull|chin|dip)/i.test(n) && !/\b(band|partner)/i.test(n)) return 'help';
    return '';
  }
  function put(s, k, v, zero) { var o = Object.assign({}, s); o[k] = v; o[zero] = zero === 'reps' ? 1 : 0; return o; }
  function sled(s) { return s.dist > 0 ? s : put(s, 'dist', Math.min(100, +s.reps || 0), 'reps'); }
  function save(name, sets) {
    var k = kind(name);
    if (k === 'box') return boxJump737.list(name, sets);
    if (k === 'sled') return sets.map(sled);
    if (k === 'help') return sets.map(function (s) { return s.assist != null ? s : put(s, 'assist', Math.min(500, +s.load || 0), 'load'); });
    return sets;
  }
  /* Older sets: the screen asked for "target 20" on a 20 m plan, so that number was metres; and a weight on an
     assisted machine was always help. An old 0 there could have meant "I didn't say", so it stays as it is. */
  function read(name, sets) {
    var k = kind(name);
    if (k === 'sled') return sets.map(function (s) { return s && s.reps > 0 ? sled(s) : s; });
    if (k === 'help') return sets.map(function (s) { return s && s.assist == null && s.load > 0 ? put(s, 'assist', +s.load, 'load') : s; });
    return sets;
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function amount(s) {
    if (s.height > 0) return r1(s.height) + ' in box';
    if (s.assist != null) return s.assist > 0 ? r1(s.assist) + ' lb of help' : 'No help';
    if (+s.load) return r1(s.load) + ' lb';
    return s.dist > 0 ? 'Empty sled' : 'Bodyweight';
  }
  function count(s) { return s.dist > 0 ? s.dist + ' m' : s.reps + ''; }
  function line(s) { return amount(s) + ' × ' + count(s); }
  /* the number the weight box shows for a saved set */
  function num(s) { return !s ? '' : s.height > 0 ? s.height : s.assist != null ? s.assist : s.load != null ? s.load : ''; }
  function reps(s) { return !s ? '' : s.dist > 0 ? s.dist : s.reps != null ? s.reps : ''; }
  var LABEL = { box: 'Box height (in)', sled: 'Weight on the sled (lb)', help: 'Machine help (lb)' };
  function label(name, plain) { return LABEL[kind(name)] || plain; }
  function repLabel(name, plain) { return kind(name) === 'sled' ? 'Distance (m)' : plain; }
  /* what a pound of help is worth: the body weight that's left to lift. Only ever used to compare the same move. */
  function lifted(s) {
    var w = 0; try { w = +latestWeight518(); } catch (e) { } if (!(w > 0)) { try { w = +S.profile.weight; } catch (e) { } }
    return Math.max(1, (w > 0 ? w : 180) - (+s.assist || 0));
  }
  /* the next step: how much less help, or how much more on the sled */
  function step(name, w) { var k = kind(name); return k === 'help' ? (w > 40 ? 10 : 5) : k === 'sled' ? 10 : 0; }
  window.measure737 = { kind: kind, save: save, read: read, amount: amount, count: count, line: line, num: num, reps: reps, label: label, repLabel: repLabel, lifted: lifted, step: step, FAR: [10, 15, 20, 30, 40] };
})();
