/* MyFit 5.61.1 cook layer: "Heat and best method" moves to the top of the
   cooking guide and reads like the Method (numbered steps, tick box,
   Read aloud, timer). Wraps cookGuide(); heat531() supplies the text. */
(function () {
  if (typeof cookGuide !== 'function' || typeof heat531 !== 'function') return;
  const prev = cookGuide;
  const HC = 'https://www.canada.ca/en/health-canada/services/general-food-safety-tips/safe-internal-cooking-temperatures.html';
  function mins(s) {
    const all = [...s.matchAll(/(?<![\d.])(\d+)(?:\s*(?:to|[-–—])\s*\d+)?\s*(?:minutes?|mins?)\b/gi)];
    if (all.length !== 1) return 0;
    const n = +all[0][1];
    return n >= 1 && n <= 180 ? n : 0;
  }
  function step(s) {
    const m = s.match(/^([^:]{2,40}):\s*(.*)$/);
    return m ? '<b>' + esc(m[1]) + ':</b> ' + esc(m[2].charAt(0).toUpperCase() + m[2].slice(1)) : esc(s);
  }
  function block(r, i) {
    const list = heat531(r);
    if (!list.length) return '';
    return '<div class="best562"><h4>Heat and best method</h4><ol class="recipe-best562">' +
      list.map((s, k) => {
        const t = mins(s);
        return '<li><label><input type="checkbox"><span>' + step(s) + '</span></label>' +
          '<button class="alt" aria-label="Read heat step ' + (k + 1) + ' aloud" onclick="speakBest562(' + i + ',' + k + ')">Read aloud</button>' +
          (t ? '<button class="alt" onclick="startCookTimer(' + t + ')">Start ' + t + '-minute timer</button>' : '') + '</li>';
      }).join('') + '</ol><small class="muted">Oven temperatures are for a conventional oven; lower them by 15°C / 25°F for a fan oven. Times are estimates. Check the centre of the thickest piece with a food thermometer, avoiding bone.</small>' +
      '<a class="best562-link" href="' + HC + '" target="_blank" rel="noopener noreferrer">Health Canada cooking temperatures</a></div>';
  }
  window.speakBest562 = function (i, k) {
    const s = heat531(recipes[i])[k];
    if (!s) return;
    if (!('speechSynthesis' in window)) { alert('Read aloud is unavailable in this browser.'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(s);
    u.lang = 'en-CA';
    speechSynthesis.speak(u);
  };
  cookGuide = function (r, i) {
    let a = prev(r, i);
    try {
      const s = a.indexOf('<h4>Heat and best method</h4>');
      if (s < 0) return a;
      const e = a.indexOf('</small>', s);
      if (e < 0) return a;
      a = a.slice(0, s) + a.slice(e + 8);
      const top = block(r, i);
      const at = a.indexOf('<h4>Seasoning</h4>') >= 0 ? a.indexOf('<h4>Seasoning</h4>') : a.indexOf('<h4>Method</h4>');
      a = at >= 0 ? a.slice(0, at) + top + a.slice(at) : top + a;
    } catch (err) { console.warn('cook562', err); }
    return a;
  };
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.recipe-best562{padding-left:1.5rem;margin:6px 0}' +
    '.recipe-best562 li{padding:.6rem 0 .75rem;border-bottom:1px solid var(--k-34443b,#34443b)}' +
    '.recipe-best562 label{display:flex!important;gap:.65rem;align-items:baseline;line-height:1.5}' +
    '.recipe-best562 input{flex:none;width:auto;margin:0}' +
    '.recipe-best562 button{margin:.45rem 0 0 1.5rem;padding:.45rem .7rem}' +
    '.best562 small{display:block;margin:8px 0}' +
    '.best562-link{display:flex;align-items:center;justify-content:center;min-height:52px;padding:6px 14px;border-radius:14px;background:var(--k-2a3a31,#2a3a31);color:var(--k-eef5ec,#eef5ec)!important;font-weight:700;text-decoration:none;margin:4px 0 14px}' +
    '</style>');
})();
