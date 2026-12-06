(() => {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const icons = { Dashboard: '⌂', Food: '♨', Workout: '↔', Coach: '☏', Planner: '▦', Profile: '♙' };
  let foodMethodsOpen = false;

  function refresh() {
    for (const button of nav.querySelectorAll('button')) {
      const icon = button.firstElementChild;
      if (!icon || icon.tagName !== 'SPAN') continue;
      const label = button.textContent.slice(icon.textContent.length).trim();
      if (!icons[label]) continue;
      icon.setAttribute('aria-hidden', 'true');
      if (icon.textContent !== icons[label]) icon.textContent = icons[label];
      if (button.classList.contains('active')) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }

    const methods = app.querySelector('.meth538');
    if (methods && !methods.closest('.visual-food-methods')) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      details.className = 'visual-food-methods';
      details.open = foodMethodsOpen;
      summary.textContent = 'More ways to log';
      details.append(summary);
      methods.before(details);
      details.append(methods);
      details.addEventListener('toggle', () => { foodMethodsOpen = details.open; });
    }

    const next = app.querySelector('.dash > .next591');
    const rings = app.querySelector('.dash > .dash-rings');
    if (next && rings && (rings.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      rings.before(next);
    }

    const profile = app.querySelector('.ph524');
    const profileCard = profile?.querySelector('.who524');
    const progress = profile?.querySelector('.g538 > button[onclick*="Progress"]');
    const progressGroup = progress?.closest('.g538');
    const progressHeading = progressGroup?.previousElementSibling;
    if (profileCard && progressHeading?.classList.contains('gh538') &&
        progressHeading.textContent.trim() === 'PROGRESS' &&
        profileCard.nextElementSibling !== progressHeading) {
      profileCard.after(progressHeading, progressGroup);
      progressGroup.classList.add('visual-profile-progress');
    }

    for (const button of app.querySelectorAll('.prim538 > button, .list524 > button')) {
      const label = button.textContent.trim();
      const icon = Object.keys(actionIcons).find((name) => label.startsWith(name) || label.endsWith(name));
      if (icon) button.dataset.visualIcon = actionIcons[icon];
    }
  }

  const actionIcons = {
    'Search food': '⌕', 'Goals & targets': '◎', 'My Gym': '↔', Progress: '↗',
    'Data & backup': '⇩', 'Help & tours': '?', 'My activity': '◷', 'Switch profile': '⇄'
  };

  // Existing renderers and their observers still own content and actions.
  let frame = 0;
  const observer = new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      refresh();
    });
  });
  observer.observe(app, { childList: true, subtree: true });
  observer.observe(nav, { childList: true });
  refresh();
})();
