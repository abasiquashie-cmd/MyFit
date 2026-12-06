(() => {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const icons = {
    Dashboard: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',
    Food: 'M3 4v5a3 3 0 0 0 6 0V4 M6 4v16 M17 4c-3 0-4 4-4 8h4 M17 4v16',
    Workout: 'M2 9v6 M5 6v12 M19 6v12 M22 9v6 M5 12h14',
    Coach: 'M21 11a8 8 0 0 1-8 8H5l1.5-3A8 8 0 1 1 21 11z M9 11h6',
    Planner: 'M3 6h18v15H3z M3 10h18 M8 3v5 M16 3v5 M8 15h2 M14 15h2',
    Profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0z M4 21v-2a8 8 0 0 1 16 0v2'
  };

  function drawIcon(container, pathData) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', pathData);
    svg.append(path);
    container.replaceChildren(svg);
  }
  let foodMethodsOpen = false;

  function refresh() {
    for (const button of nav.querySelectorAll('button')) {
      const icon = button.firstElementChild;
      if (!icon || icon.tagName !== 'SPAN') continue;
      const label = button.textContent.slice(icon.textContent.length).trim();
      if (!icons[label]) continue;
      icon.setAttribute('aria-hidden', 'true');
      if (!icon.querySelector('svg')) drawIcon(icon, icons[label]);
      if (button.classList.contains('active')) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }

    const methods = app.querySelector('.meth538');
    if (methods && !methods.closest('.visual-food-methods')) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      details.className = 'visual-food-methods';
      const guided = typeof cuePlan519 !== 'undefined' && cuePlan519 != null;
      details.open = foodMethodsOpen || guided;
      summary.textContent = 'More ways to log';
      details.append(summary);
      methods.before(details);
      details.append(methods);
      details.addEventListener('toggle', () => { foodMethodsOpen = details.open; });
    }

    const hunger = app.querySelector('.nutrition-hub button[onclick="nutritionAsk()"]');
    hunger?.closest('section')?.classList.add('visual-meal-ideas');

    for (const card of app.querySelectorAll('.meal517, .planner-meal, #fullRecipe')) {
      const title = card.querySelector('.recipe-title, summary b, h3');
      const photo = title && recipePhotos.get(title.textContent.trim().toLowerCase());
      if (!photo || card.querySelector('.visual-recipe-photo')) continue;
      const image = document.createElement('img');
      image.className = 'visual-recipe-photo';
      image.src = photo;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      const summary = card.querySelector(':scope > summary');
      if (summary) summary.prepend(image);
      else title.before(image);
    }

    const budget = app.querySelector(':scope > section > .budget516');
    const schedule = app.querySelector(':scope > .week-overview');
    if (budget && schedule) {
      const note = budget.querySelector(':scope > .coachline516');
      const details = budget.querySelector('.in538');
      if (note && details) details.prepend(note);
      if (budget.parentElement.nextElementSibling === schedule) {
        schedule.after(budget.parentElement);
      }
    }

    const week = app.querySelector('section.wk538');
    if (week) week.classList.add('visual-training-card');

    const exerciseCard = app.querySelector('.workout-example')?.closest('section');
    if (week && exerciseCard?.parentElement === week.parentElement) {
      exerciseCard.classList.add('visual-exercise-photo');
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

  const recipePhotos = new Map([
    ['huevos a la mexicana', 'img/recipe-huevos.7fa723a677.webp'],
    ['beef and black bean tacos', 'img/recipe-tacos.1bf4fc3aa4.webp'],
    ['peach and peanut quinoa cup', 'img/recipe-quinoa.a0af590621.webp'],
    ['lentil and carrot potato plate', 'img/recipe-lentils.f4c52599f6.webp']
  ]);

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
