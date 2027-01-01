/* 5.59.3: photos for the 36 Canadian recipes (by Abasi). */
(() => {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const icons = {
    Today: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',
    Food: 'M3 4v5a3 3 0 0 0 6 0V4 M6 4v16 M17 4c-3 0-4 4-4 8h4 M17 4v16',
    Workout: 'M2 9v6 M5 6v12 M19 6v12 M22 9v6 M5 12h14',
    Coach: 'M21 11a8 8 0 0 1-8 8H5l1.5-3A8 8 0 1 1 21 11z M9 11h6',
    Planner: 'M3 6h18v15H3z M3 10h18 M8 3v5 M16 3v5 M8 15h2 M14 15h2',
    'Front Desk': 'M15 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0z M6.5 15a5.5 5.5 0 0 1 11 0 M2.5 15h19 M4.5 15v6h15v-6'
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

  const expandedPanels = new Map();

  function foldContent(key, label, ...nodes) {
    const content = nodes.filter(Boolean);
    const first = content[0];
    if (!first || first.closest('.visual-disclosure')) return;
    const panel = document.createElement('details');
    panel.className = 'visual-disclosure';
    panel.open = expandedPanels.get(key) || false;
    const summary = document.createElement('summary');
    summary.textContent = label;
    panel.append(summary);
    first.before(panel);
    panel.append(...content);
    panel.addEventListener('toggle', () => expandedPanels.set(key, panel.open));
    return panel;
  }

  function compactMainViews() {
    if (typeof cuePlan519 !== 'undefined' && cuePlan519 != null) return;

    const dashboard = app.querySelector(':scope > .dash');
    const setup = app.querySelector(':scope > .ask543');
    if (dashboard && setup) foldContent('setup', 'Set up Rep Your World', setup);
    const next = dashboard?.querySelector(':scope > .next522');
    const rings = dashboard?.querySelector(':scope > .dash-rings');
    if (next && rings && (rings.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      rings.before(next);
    }

    const food = app.querySelector(':scope > .nutrition-hub');
    const primary = food?.querySelector(':scope > .prim538');
    const methods = food?.querySelector(':scope > .visual-food-methods');
    const totals = food && [...food.querySelectorAll(':scope > section')].find(section =>
      section.querySelector(':scope > .metric'));
    if (totals && primary && methods) {
      const addLabel = primary.previousElementSibling;
      const title = food.querySelector(':scope > h2');
      if (title && addLabel?.matches('.gh538') && title.nextElementSibling !== addLabel) {
        title.after(addLabel, primary, methods);
      }
      const metric = totals.querySelector(':scope > .metric')?.textContent.trim();
      foldContent('nutrition', metric ? metric + ' · Nutrition details' : 'Nutrition details', totals);
    }

    const meals = app.querySelector(':scope > .seg517 [aria-selected="true"]');
    if (meals?.textContent.trim() === 'Meals' && !app.querySelector('#fullRecipe')) {
      const prefs = app.querySelector(':scope > .pair538');
      const note = app.querySelector(':scope > .one538');
      const prefsPanel = foldContent('planner-preferences', 'Diet & meal preferences', prefs);
      const notePanel = foldContent('planner-note', 'Coach tip', note);
      const tools = app.querySelector(':scope > .tools517');
      if (tools) {
        if (prefsPanel) tools.after(prefsPanel);
        if (notePanel) (prefsPanel || tools).after(notePanel);
      }
    }

    // 7.47.0 the redesign may already have moved it into its own box: then About was left out of More
    const coach = app.querySelector(':scope > .head538 .hrow538, :scope > .rd-coach .head538 .hrow538');
    const descriptions = coach ? [...coach.querySelectorAll('.tag538')] : [];
    if (descriptions.length) foldContent('coach-bio', 'About this coach', ...descriptions);
  }

  function tabBar() {
    for (const button of nav.querySelectorAll('button')) {
      const icon = button.firstElementChild;
      if (!icon || icon.tagName !== 'SPAN') continue;
      const name = button.lastChild;
      if (name && name.nodeType === 3 && name.nodeValue === 'Dashboard') name.nodeValue = 'Today'; // app.js still draws the old name
      const label = button.textContent.slice(icon.textContent.length).trim();
      if (!icons[label]) continue;
      icon.setAttribute('aria-hidden', 'true');
      if (!icon.querySelector('svg')) drawIcon(icon, icons[label]);
      if (button.classList.contains('active')) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }
  // 7.34.0 with the page itself, not a frame later: the first tab used to say Dashboard for a moment on every change
  if (typeof render === 'function') {
    const draw = render;
    render = function () { const r = draw.apply(this, arguments); try { tabBar(); } catch (e) { } return r; };
  }

  function refresh() {
    refreshMovementPhotos();
    tabBar();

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

    compactMainViews();

    const hunger = app.querySelector('.nutrition-hub button[onclick="nutritionAsk()"]');
    hunger?.closest('section')?.classList.add('visual-meal-ideas');

    for (const card of app.querySelectorAll('.meal517, .planner-meal, #fullRecipe')) {
      if (card.querySelector('.visual-recipe-photo')) continue;
      const title = card.querySelector('.recipe-title, summary b, h3');
      const photo = mealArtwork(title?.textContent, card.dataset.type || card.querySelector('small')?.textContent);
      if (!photo) continue;

      const image = recipeArtworkElement(photo);
      const summary = card.querySelector(':scope > summary');
      if (summary) summary.prepend(image);
      else title.before(image);

      if (photo.illustrative && card.id === 'fullRecipe') {
        const caption = document.createElement('small');
        caption.className = 'visual-recipe-caption';
        caption.textContent = 'Meal category illustration';
        image.after(caption);
      } else if (!photo.illustrative) {
        card.classList.add('visual-recipe-specific');
      }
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
    }
    if (progressGroup) progressGroup.classList.add('visual-profile-progress'); // also when redesign.js has already moved it into its pull-down

    for (const button of app.querySelectorAll('.prim538 > button, .list524 > button, .pf-list > button')) {
      const label = button.textContent.trim();
      const icon = Object.keys(actionIcons).find((name) => label.startsWith(name) || label.endsWith(name));
      if (icon) button.dataset.visualIcon = actionIcons[icon];
    }
  }

  const recipePhotos = new Map([
    // 5.93.5 designed photos for the 38 new dishes
    ["peanut butter overnight oats", "img/35be419f00.webp"],
    ["tofu scramble on toast", "img/131554e06f.webp"],
    ["tofu and black bean breakfast burrito", "img/fc70d9986f.webp"],
    ["quinoa breakfast bowl with berries", "img/da6f32d473.webp"],
    ["sweet potato and tofu hash", "img/7196191f9f.webp"],
    ["banana peanut butter soy smoothie", "img/3279cdec7c.webp"],
    ["berry hemp smoothie bowl", "img/9d996f6d01.webp"],
    ["plantain and black bean breakfast plate", "img/3ee76dd9a8.webp"],
    ["pumpkin seed and almond trail mix", "img/dc91309eb6.webp"],
    ["chickpea salad lettuce cups", "img/efa8851303.webp"],
    ["soy milk and banana", "img/579a9de4cc.webp"],
    ["crispy sesame tofu bites", "img/468d2a0843.webp"],
    ["coconut rice porridge with mango", "img/ff9caf8989.webp"],
    ["ginger congee with tofu", "img/91f658e64d.webp"],
    ["polenta with black beans and salsa", "img/1bdf333dd3.webp"],
    ["banana chickpea griddle cakes", "img/ebb95021c9.webp"],
    ["savory quinoa and black bean breakfast bowl", "img/c51f3b390d.webp"],
    ["mango soy smoothie", "img/bf66856e9c.webp"],
    ["mango with lime and chili", "img/33ff9fcba5.webp"],
    ["apple and almonds", "img/7af9a788ca.webp"],
    ["guacamole with cucumber and carrots", "img/26774161aa.webp"],
    ["black bean and corn salsa cup", "img/b9a0480883.webp"],
    ["berries and cashews", "img/e5ea8f50c3.webp"],
    ["spiced roasted pumpkin seeds", "img/ef9f578342.webp"],
    ["pineapple and coconut cup", "img/abea1d914b.webp"],
    ["spinach and feta omelette", "img/2e6dab3d29.webp"],
    ["mushroom and swiss omelette", "img/9d6764430c.webp"],
    ["avocado and egg breakfast plate", "img/339a566493.webp"],
    ["smoked salmon scrambled eggs", "img/eecd0ee474.webp"],
    ["steak with mushrooms and spinach", "img/a54596d854.webp"],
    ["chicken and cauliflower coconut curry", "img/8b298a7cce.webp"],
    ["ground beef and cabbage skillet", "img/173ab13ec7.webp"],
    ["lamb kofta with cucumber salad", "img/332f71c153.webp"],
    ["tuna salad lettuce wraps", "img/83f9ec5fab.webp"],
    ["baked cod with zucchini and olives", "img/b74d690097.webp"],
    ["cheddar and almonds", "img/249a8bf3f2.webp"],
    ["celery with peanut butter", "img/1702cd6abd.webp"],
    ["smoked salmon cucumber bites", "img/da6d2e9345.webp"],
    // keto dishes
    ["keto big breakfast: eggs, back bacon and mushrooms", "img/c396ec3cd1.webp"],
    ["cheddar and spinach omelette with turkey bacon", "img/586121a45c.webp"],
    ["greek yogurt power bowl with hemp hearts and pecans", "img/373c12121b.webp"],
    ["smoked salmon and cream cheese egg roll-ups", "img/2d5af71188.webp"],
    ["sausage and egg breakfast skillet", "img/2100ea962c.webp"],
    ["cottage cheese and avocado breakfast plate", "img/555be078b6.webp"],
    ["protein coffee shake", "img/712b3805da.webp"],
    ["baked egg cups with ham and swiss", "img/749cc3c484.webp"],
    ["turkey sausage and kale scramble", "img/faa96671d4.webp"],
    ["tempeh and tofu breakfast scramble", "img/ab39433aef.webp"],
    ["chicken caesar lettuce bowl", "img/d514d3311a.webp"],
    ["tuna salad stuffed avocado", "img/90e75820d4.webp"],
    ["cobb salad with chicken and egg", "img/9658a0841a.webp"],
    ["turkey lettuce-wrap burgers", "img/df9f0e9cb3.webp"],
    ["sardines on greens with lemon", "img/b4c0e33022.webp"],
    ["egg salad lettuce cups", "img/bb2187c208.webp"],
    ["smoked meat lettuce wraps with pickle and mustard", "img/bf76ba23f7.webp"],
    ["chicken and broccoli cheddar bowl", "img/bbe8f0f4ec.webp"],
    ["shrimp and avocado salad", "img/095cfa2c31.webp"],
    ["tempeh and peanut slaw bowl", "img/9e712e1a8d.webp"],
    ["garlic butter steak with asparagus", "img/e4251edc63.webp"],
    ["lemon herb salmon with green beans", "img/02f0c8c09c.webp"],
    ["cauliflower mac and cheese with ham", "img/3f6f907ace.webp"],
    ["bunless bacon cheeseburger bowl", "img/4549daace2.webp"],
    ["roast chicken thighs with brussels sprouts", "img/4b8fc33da3.webp"],
    ["pork tenderloin with creamy mustard sauce and green beans", "img/429cae2e80.webp"],
    ["turkey taco lettuce bowls", "img/6dc094888b.webp"],
    ["chicken drumsticks with garlic cauliflower mash", "img/c8ff6c1a57.webp"],
    ["lamb chops with greek salad", "img/adbbd1aae4.webp"],
    ["shrimp and zucchini garlic noodles", "img/c1f52e932d.webp"],
    ["cod with brown butter and bok choy", "img/9ff2f9d082.webp"],
    ["beef and broccoli with cauliflower rice", "img/5cbb9f10a5.webp"],
    ["sheet pan chicken, sausage, peppers and zucchini", "img/c4a95b865d.webp"],
    ["keto tourtière bowl with cauliflower mash", "img/c9c6577020.webp"],
    ["palak paneer with chicken", "img/ed09103e68.webp"],
    ["crispy tofu and tempeh stir-fry", "img/09c32f4c16.webp"],
    ["paneer tikka with cauliflower rice", "img/a404325186.webp"],
    ["ham and swiss roll-ups", "img/4492e28b00.webp"],
    ["spicy pork rinds and cheese", "img/a39d2915bd.webp"],
    ["skyr with pumpkin seeds", "img/d15fafa755.webp"],
    ["deviled eggs", "img/7da0a43226.webp"],
    ["turkey and avocado lettuce roll", "img/1daa9b56e0.webp"],
    ["tuna cucumber bites", "img/57139d4eba.webp"],
    ["big breakfast plate", "img/011f9bb538.webp"],
    ["lighter big breakfast", "img/09444a55db.webp"],
    ["steak and eggs with home fries", "img/87f2bd1ee4.webp"],
    ["lighter steak and eggs", "img/c10601c160.webp"],
    ["peameal bacon on a bun", "img/559e496ee9.webp"],
    ["peameal bacon on whole wheat toast", "img/abaa6ebe0a.webp"],
    ["pancakes with maple syrup and bacon", "img/ecd2d94485.webp"],
    ["lighter pancakes with yogurt and berries", "img/195a98967d.webp"],
    ["montreal bagel with cream cheese", "img/45a4e90ad1.webp"],
    ["cereal with milk and banana", "img/6e701ad99a.webp"],
    ["homemade poutine", "img/bbdd8391ae.webp"],
    ["lighter oven-fry poutine", "img/fed8cdcc98.webp"],
    ["calgary ginger beef with rice", "img/40c6328e85.webp"],
    ["halifax donair", "img/de3ce38581.webp"],
    ["lighter donair bowl", "img/1c3686df88.webp"],
    ["montreal smoked meat sandwich", "img/074f2d52c8.webp"],
    ["smoked meat half-sandwich and salad", "img/29dea3d0d2.webp"],
    ["jiggs dinner", "img/8dbe6f9e49.webp"],
    ["lighter jiggs dinner", "img/87f2550718.webp"],
    ["fish and chips with coleslaw", "img/e6d585e5d4.webp"],
    ["lighter baked fish and oven fries", "img/d9a929ae1e.webp"],
    ["burger and fries", "img/12fee636df.webp"],
    ["wings and fries", "img/7359d6ce4a.webp"],
    ["lighter baked wings with veggies", "img/d324180a7a.webp"],
    ["club sandwich", "img/12eb143404.webp"],
    ["blt sandwich", "img/eec5605993.webp"],
    ["roast beef dinner", "img/9eb972f4a9.webp"],
    ["lighter roast beef dinner", "img/6c11b0ac2b.webp"],
    ["meatloaf, mashed potatoes and corn", "img/448e965342.webp"],
    ["chicken fingers and fries", "img/b952cc3ebf.webp"],
    ["lighter oven chicken strips", "img/ff06ca3571.webp"],
    ["kraft dinner with hot dogs", "img/483eadb8f3.webp"],
    ["lighter mac and cheese with tuna and peas", "img/d85b3c458f.webp"],
    ["bannock with baked beans", "img/7eb6a0a6e0.webp"],
    ["beef pho", "img/94b49ea79a.webp"],
    ["butter chicken with rice", "img/d0caa3b869.webp"],
    ["peperonata", "img/21c6d74eb4.webp"],
    ["pollo alla pizzaiola", "img/8b85d67b6a.webp"],
    ["pasta con broccoli", "img/7951a1badd.webp"],
    ["greek gigantes style beans", "img/834ee1c24f.webp"],
    ["turkish cacik", "img/341ca91260.webp"],
    ["lebanese batata harra", "img/7e6de558e7.webp"],
    ["turkish chicken kebab", "img/634f34e9ed.webp"],
    ["egg drop soup", "img/b8d62c94bc.webp"],
    ["garlic eggplant", "img/b7bdb62a8a.webp"],
    ["beef and broccoli", "img/6b4bf94148.webp"],
    ["hiyayakko", "img/cb2a05d3ff.webp"],
    ["gyudon", "img/6fa5bfdafe.webp"],
    ["sake shioyaki", "img/cf5400305f.webp"],
    ["dubu jorim", "img/c4070ea69b.webp"],
    ["kimchi jjigae adaptation", "img/891fd521f6.webp"],
    ["larb chicken", "img/c8b0069ac1.webp"],
    ["thai cucumber salad", "img/b41e704600.webp"],
    ["goi ga", "img/b9404196f0.webp"],
    ["moroccan zaalouk", "img/28393eb313.webp"],
    ["ethiopian tikil gomen", "img/5aba28f22c.webp"],
    ["maple glazed chicken", "img/f09accb17a.webp"],
    ["apple walnut yogurt", "img/952678a23f.webp"],
    ["salmon chowder", "img/24fbeca90c.webp"],
    ["turkey breakfast hash", "img/b27dd0b420.webp"],
    ["hard-boiled eggs", "img/7c1b7daf9c.webp"],
    ["eggs and toast", "img/246b8ee2fa.webp"],
    ["greek yogurt and banana", "img/c2c875430d.webp"],
    ["apple and peanut butter", "img/62e75aa8e4.webp"],
    ["tuna and cucumber wrap", "img/fdcba6dbd7.webp"],
    ["salsa bean bowl", "img/8f2806985c.webp"],
    ["chickpea and cucumber salad", "img/494b9c825d.webp"],
    ["beef and salsa rice bowl", "img/77009740b8.webp"],
    ["beef and pepper wraps", "img/01727e2310.webp"],
    ["pork and broccoli rice bowl", "img/10f12c29d3.webp"],
    ["pork and pepper wraps", "img/15490ce6a9.webp"],
    ["jok moo · pork breakfast rice porridge", "img/3ec291a3c1.webp"],
    ["cháo gà · ginger chicken rice porridge", "img/4847f3f338.webp"],
    ["bánh mì ốp la · fried eggs and bread", "img/b01d033f58.webp"],
    ["akara · nigerian black-eyed pea fritters", "img/68b6fa5a97.webp"],
    ["tomato beans on toast", "img/f13bbc9d5f.webp"],
    ["breakfast egg and bean tacos", "img/de4113087f.webp"],
    ["avocado bean toast", "img/cc4414cb66.webp"],
    ["chicken salsa wrap", "img/afd51aa9b6.webp"],
    ["banana oat porridge", "img/7009f014d4.webp"],
    ["plantain and eggs", "img/9edf9d60c0.webp"],
    ["jerk chicken wrap", "img/f41bef1a71.webp"],
    ["banana yogurt cup", "img/985ded5c12.webp"],
    ["spinach egg toast", "img/f05efc440b.webp"],
    ["tomato tuna pasta salad", "img/1fedd09656.webp"],
    ["tomato cheese toast", "img/deef9fd356.webp"],
    ["pasta alla norma", "img/cf83438c31.webp"],
    ["chicken cacciatore", "img/f94aaa78c1.webp"],
    ["ribollita", "img/029304afc0.webp"],
    ["panzanella", "img/68d064411b.webp"],
    ["ricotta and honey toast", "img/c42ded6873.webp"],
    ["pasta al limone", "img/0944704e7b.webp"],
    ["greek lemon potatoes", "img/f06fc04a63.webp"],
    ["spanakorizo", "img/3c5f866d5c.webp"],
    ["turkish menemen", "img/1888fcaf9a.webp"],
    ["lebanese fattoush", "img/287442d5b0.webp"],
    ["turkish mercimek soup", "img/be4e2f71e3.webp"],
    ["greek tzatziki", "img/42b1e013ec.webp"],
    ["steamed ginger fish", "img/e3ae59ef21.webp"],
    ["chinese smashed cucumber", "img/43c3129c59.webp"],
    ["chicken and cashew stir fry", "img/e1b0e670f7.webp"],
    ["scallion pancakes", "img/71bbc4e812.webp"],
    ["chicken katsu adaptation", "img/d7c6d8512c.webp"],
    ["soba noodle salad", "img/79940b00e4.webp"],
    ["japanese curry rice adaptation", "img/c05bcc111a.webp"],
    ["kimchi fried rice", "img/9e8f13d6b8.webp"],
    ["bulgogi adaptation", "img/39064406a5.webp"],
    ["kongnamul muchim", "img/2af8f297ea.webp"],
    ["thai basil tofu", "img/756ffee95c.webp"],
    ["thai pineapple fried rice", "img/296e9313db.webp"],
    ["vietnamese caramel fish adaptation", "img/767980e64e.webp"],
    ["vietnamese chicken cabbage salad", "img/346556c8a9.webp"],
    ["nigerian jollof rice adaptation", "img/59c0069f9c.webp"],
    ["ethiopian gomen", "img/ab3cb6e657.webp"],
    ["moroccan carrot salad", "img/6fce635eb0.webp"],
    ["maple overnight oats", "img/13b3f38755.webp"],
    ["tourtiere inspired skillet", "img/6668fa5d33.webp"],
    ["smoked salmon bagel", "img/9553d14f03.webp"],
    ["turkey chili", "img/420761b46a.webp"],
    ["banana oat muffins", "img/73ebb53cb1.webp"],
    ["chicken caesar salad adaptation", "img/2dc5dd44b4.webp"],
    ["jamaican cabbage and saltfish", "img/49f60ed0aa.webp"],
    ["trinidad sada roti and pumpkin", "img/f060a3993d.webp"],
    ["jamaican coconut rundown fish", "img/42b823d995.webp"],
    ["trinidad geera chicken", "img/ad26e0d9b4.webp"],
    ["bajan steamed flying fish style cod", "img/2fe069a38c.webp"],
    ["lemon rice", "img/426421d3da.webp"],
    ["jeera rice and dal", "img/9f5e5f612c.webp"],
    ["paneer bhurji", "img/a875d675bf.webp"],
    ["cabbage poriyal", "img/43896c89d4.webp"],
    ["chicken pepper fry", "img/60619f94ec.webp"],
    ["tacos de papa", "img/5447e1dd5a.webp"],
    ["molletes", "img/735727292b.webp"],
    ["sopa de fideo", "img/14d83b157e.webp"],
    ["tacos de champiñones", "img/2dc2a5089a.webp"],
    ["pasta e fagioli", "img/b37507e4cd.webp"],
    ["greek village salad", "img/fbd56d6347.webp"],
    ["mujadara", "img/34099eee61.webp"],
    ["baba ganoush", "img/903cfc9c6d.webp"],
    ["ful medames", "img/37a66a4409.webp"],
    ["onigiri with salmon", "img/364378597c.webp"],
    ["tamagoyaki", "img/ff8f542321.webp"],
    ["miso soup with tofu", "img/e5ee8f5b98.webp"],
    ["chicken teriyaki", "img/364f31f9b6.webp"],
    ["garlic green beans", "img/cf2aac6ca5.webp"],
    ["congee with egg", "img/9e6520ec9a.webp"],
    ["mapo tofu adaptation", "img/5fd104107e.webp"],
    ["egg fried rice", "img/5c0fa986b0.webp"],
    ["bibimbap", "img/52c8470355.webp"],
    ["gyeran jjim", "img/d4763bd57e.webp"],
    ["oi muchim", "img/87c3ca4e5c.webp"],
    ["pad kra pao chicken", "img/cde56aa027.webp"],
    ["som tam adaptation", "img/cda75e9d26.webp"],
    ["tom kha gai", "img/502ace0337.webp"],
    ["fresh shrimp summer rolls", "img/d8c78f1162.webp"],
    ["banh mi chicken adaptation", "img/05ac3dc2fd.webp"],
    ["ghanaian red red", "img/57dc42c7e5.webp"],
    ["ethiopian misir wat", "img/18792d7811.webp"],
    ["west african peanut stew", "img/ad988ee131.webp"],
    ["blueberry pancakes", "img/23f76e0bdb.webp"],
    ["tuna melt", "img/24a095d275.webp"],
    ["split pea soup", "img/cd1e4cab46.webp"],
    ["maple baked salmon", "img/0b2098dcc4.webp"],
    ["egg salad sandwich", "img/e695c3ff02.webp"],
    ["peanut butter banana smoothie", "img/5bdc060d12.webp"],
    ["trinidad doubles adaptation", "img/adfd70daea.webp"],
    ["jamaican brown stew chicken", "img/95c4b3fc4c.webp"],
    ["trinidad curry chicken", "img/f1c1eccb9c.webp"],
    ["jamaican banana fritters", "img/d25d98de46.webp"],
    ["bajan cou cou and fish adaptation", "img/6eddd0ca2c.webp"],
    ["jamaican pumpkin soup", "img/974cfb2950.webp"],
    ["trinidad baigan choka", "img/93ed4d2590.webp"],
    ["jamaican ackee and saltfish", "img/f926fdfcdd.webp"],
    ["aloo paratha", "img/ba9b509d6f.webp"],
    ["matar paneer", "img/53855415b0.webp"],
    ["bhindi masala", "img/2277f66cfa.webp"],
    ["chicken biryani adaptation", "img/a824809d93.webp"],
    ["masoor dal", "img/f401a1fc06.webp"],
    ["dahi aloo", "img/7c34b2c827.webp"],
    ["coconut chutney", "img/a452c4338e.webp"],
    ["sopa de tortilla", "img/5452ef0305.webp"],
    ["pescado a la veracruzana", "img/bffcee7756.webp"],
    ["frijoles de la olla", "img/5ff6d9816c.webp"],
    ["nopales and eggs", "img/682d3019f7.webp"],
    ["chicken enchiladas verdes", "img/ad28dae6d1.webp"],
    ["guacamole with tortilla chips", "img/20ebfab807.webp"],
    ["jamaican escovitch fish", "img/e723ca77b9.webp"],
    ["barbadian fish cakes", "img/03256f4a21.webp"],
    ["coconut rice and beans", "img/ea72b832f7.webp"],
    ["cucumber chow", "img/1cbe6d2a3f.webp"],
    ["cornmeal porridge", "img/6cbcc6a589.webp"],
    ["curry shrimp", "img/d9bd78a809.webp"],
    ["pico de gallo with chips", "img/547be5e65c.webp"],
    ["chilaquiles verdes", "img/b32bc3aba8.webp"],
    ["tostadas de tinga", "img/2770263720.webp"],
    ["calabacitas", "img/d5e004276a.webp"],
    ["sopa de frijol", "img/d6071ee775.webp"],
    ["esquites", "img/26ba7153b7.webp"],
    ["pasta aglio e olio", "img/aa2296880c.webp"],
    ["pasta puttanesca", "img/15f05a3642.webp"],
    ["frittata di zucchine", "img/016596582f.webp"],
    ["bruschetta al pomodoro", "img/99f14a416f.webp"],
    ["minestrone", "img/aea2e54f5d.webp"],
    ["insalata caprese", "img/567b3330fb.webp"],
    ["hummus with pita", "img/4458037cde.webp"],
    ["tabbouleh", "img/7e7d9b1618.webp"],
    ["chicken burrito bowl", "img/cddd072802.webp"],
    ["shrimp fajita tacos", "img/6dc924f04a.webp"],
    ["jerk chicken rice bowl", "img/1bf31b8f34.webp"],
    ["salmon and plantain", "img/1d85ffca60.webp"],
    ["turkey tomato spaghetti", "img/2eeaff56e6.webp"],
    ["shrimp tomato pasta", "img/33b4be6f4b.webp"],
    ["chicken quinoa salad", "img/a85dbb2c31.webp"],
    ["tofu rice stir-fry", "img/09c914d05e.webp"],
    ["chicken and chickpea bowl", "img/2f6c21a598.webp"],
    ["salmon potato plate", "img/e46e6c9463.webp"],
    ["poha", "img/893a2ffa5b.webp"],
    ["aloo jeera", "img/1a3d50c470.webp"],
    ["palak paneer", "img/e7087e4ca4.webp"],
    ["baingan bharta", "img/551ac44836.webp"],
    ["cucumber raita", "img/abd534a4c4.webp"],
    ["mango lassi", "img/becd57543f.webp"],
    ["chicken saag", "img/e6f7751909.webp"],
    ["kheer", "img/ddfca21df2.webp"],
    ["jamaican steamed cabbage", "img/f1b38b3f3a.webp"],
    ["trinidad tomato choka", "img/c3caf2f6e7.webp"],
    ["enfrijoladas with scrambled eggs", "img/recipe-enfrijoladas.ff1071e5c5.webp"],
    ["jamaican peanut porridge", "img/recipe-jamaican-peanut-porridge.184780dfce.webp"],
    ["ciambellone all’acqua · breakfast ring cake", "img/recipe-ciambellone.8c235c5c62.webp"],
    ["çılbır · turkish eggs and yogurt", "img/recipe-cilbir.a4d2197f44.webp"],
    ["dan bing · taiwanese egg crepes", "img/recipe-dan-bing.e97d022b57.webp"],
    ["rava upma · savoury semolina", "img/recipe-rava-upma.ab182781d8.webp"],
    ["pain doré with maple syrup", "img/recipe-pain-dore.793f762567.webp"],
    ["salmon ochazuke · rice with green tea", "img/recipe-salmon-ochazuke.1023435b44.webp"],
    ["ji dan bing · chinese breakfast egg pancakes", "img/recipe-ji-dan-bing.2b12c98bc8.webp"],
    ["ganjang gyeranbap · egg and soy sauce rice", "img/recipe-ganjang-gyeranbap.fd01c32e84.webp"],
    ["dakjuk · chicken and vegetable porridge", "img/recipe-dakjuk.33baa1e6d6.webp"],
    ["khao tom goong · shrimp breakfast rice soup", "img/recipe-khao-tom-goong.fab80766b2.webp"],
    ['banana and peanut butter rice bowl', 'img/meal-banana-rice-bowl.55d6db23cf.webp'],
    ['pita pizza', 'img/meal-pita-pizza.cf1ef6a780.webp'],
    ['peanut butter and banana toast', 'img/meal-banana-toast.060b7a915f.webp'],
    ['huevos a la mexicana', 'img/recipe-huevos.7fa723a677.webp'],
    ['beef and black bean tacos', 'img/recipe-tacos.1bf4fc3aa4.webp'],
    ['peach and peanut quinoa cup', 'img/recipe-quinoa.a0af590621.webp'],
    ['lentil and carrot potato plate', 'img/recipe-lentils.f4c52599f6.webp']
  ]);

  const recipePhotoTiles = new Map([
    ["yogurt berry oats", ["img/04b0df59eb.webp"]],
    ["chickpea tuna salad", ["img/67ecc296be.webp"]],
    ["yogurt and almonds", ["img/fda2561018.webp"]],
    ["egg rice bowl", ["img/9652032065.webp"]],
    ["shrimp vegetable rice", ["img/496ecb7e72.webp"]],
    ["tofu cucumber bites", ["img/7fd9d76682.webp"]],
    ["spiced egg wrap", ["img/d37390cf72.webp"]],
    ["lentil rice bowl", ["img/fec50e3f7e.webp"]],
    ["spiced chickpea snack", ["img/acddeb2f72.webp"]],
    ["berry protein oatmeal", ["img/9bfd900f32.webp"]],
    ["turkey potato bowl", ["img/74156a41cd.webp"]],
    ["masala omelette", ["img/69c4d4a0ab.webp"]],
    ["egg bhurji", ["img/c77fa3e7b3.webp"]],
    ["chana masala with rice", ["img/e6e3ec4c62.webp"]],
    ["chicken tikka masala with rice", ["img/e0daefbadd.webp"]],
    ["dal tadka", ["img/d5f5c6b6d2.webp"]],
    ["huevos rancheros", ["img/82effa8e35.webp"]],
    ["chicken quesadilla", ["img/fe83bc37a4.webp"]],
    ["jamaican-style callaloo and eggs", ["img/f41f94c5e2.webp"]],
    ["pasta e ceci", ["img/cc9e506f23.webp"]],
    ["shakshuka", ["img/70040f5fbf.webp"]],
    ["japanese-style salmon rice bowl", ["img/a595be05d3.webp"]],
    ["apple cinnamon oatmeal", ["img/f43a07704a.webp"]],
    ["besan chilla", ["img/7383a51982.webp"]],
    ["rajma chawal", ["img/b71419bbb1.webp"]],
    ["fish tacos", ["img/449ef27886.webp"]],
    ["trinidad channa and aloo", ["img/7873a79930.webp"]],
    ["caprese toast", ["img/3ee960cff4.webp"]],
    ["chicken souvlaki", ["img/505db4fd66.webp"]],
    ["japanese oyakodon", ["img/fe031301aa.webp"]],
    ["chinese tomato egg stir-fry", ["img/fdbb5dc162.webp"]],
    ["cottage cheese peach bowl", ["img/2c192702a2.webp"]],
    ["chicken, rice and broccoli", ["img/a79d8b6320.webp"]],
    ["chicken, potatoes and green beans", ["img/786ab745f0.webp"]],
    ["chicken and sweet potato plate", ["img/a58dd15772.webp"]],
    ["chicken and tomato pasta", ["img/de28f908e3.webp"]],
    ["chicken and cheddar sandwich", ["img/bae90ca8f4.webp"]],
    ["chicken and corn lettuce bowl", ["img/4dcffd245c.webp"]],
    ["chicken and carrot rice skillet", ["img/91bde1aa95.webp"]],
    ["turkey and cheddar wrap", ["img/9fd7d50e08.webp"]],
    ["turkey, mashed potatoes and peas", ["img/c4d74e6115.webp"]],
    ["turkey and spinach rice bowl", ["img/91b4f62608.webp"]],
    ["beef and tomato spaghetti", ["img/6eb1c1b556.webp"]],
    ["ground beef and potato hash", ["img/2ed49e8a79.webp"]],
    ["cheeseburger rice bowl", ["img/926a0b0fb1.webp"]],
    ["beef and bean chilli", ["img/4340cf67a4.webp"]],
    ["beef jacket potato", ["img/db8e3d5c8d.webp"]],
    ["salmon, rice and green beans", ["img/3ed6a07bf8.webp"]],
    ["salmon and cucumber salad bowl", ["img/e67bc1f756.webp"]],
    ["tuna and white bean toast", ["img/230bac294e.webp"]],
    ["tuna jacket potato", ["img/902ae3f019.webp"]],
    ["tuna, peas and rice bowl", ["img/f32a2462a4.webp"]],
    ["egg and cucumber sandwich", ["img/46ae63035e.webp"]],
    ["cheddar and black bean quesadilla", ["img/0dd5d3f94b.webp"]],
    ["lentil and tomato pasta", ["img/38435a851e.webp"]],
    ["tofu and broccoli rice bowl", ["img/9024af178f.webp"]],
    ["white bean and potato bowl", ["img/24a2567745.webp"]],
    ["pork and potato skillet", ["img/bec1473503.webp"]],
    ["pork, cabbage and rice bowl", ["img/d18ef6c995.webp"]],
    ["warm apple and peanut rice", ["img/e25dc99657.webp"]],
    ["pear and crunchy peanut cup", ["img/3c05a3ba25.webp"]],
    ["sweet potato with peanut butter and banana", ["img/d5d013c598.webp"]],
    ["breakfast potato and black bean hash", ["img/59556fc291.webp"]],
    ["tomato and spinach breakfast tofu", ["img/b037aaeb7e.webp"]],
    ["chickpea and tomato breakfast bowl", ["img/15ab8e6e8c.webp"]],
    ["chickpea and cucumber snack cup", ["img/83a16582f2.webp"]],
    ["white bean mash with carrots", ["img/f43b1c9d45.webp"]],
    ["banana and peanuts", ["img/5303a6e8d8.webp"]],
    ["lentil and sweet potato bowl", ["img/3ba9ccbf44.webp"]],
    ["black bean and corn rice bowl", ["img/50280d3fc0.webp"]],
    ["crispy tofu and potato skillet", ["img/87258f06a1.webp"]],
    ["chickpea and broccoli quinoa bowl", ["img/01b158df32.webp"]],
    ["white bean and tomato rice skillet", ["img/be45b2b98c.webp"]],
    ["peanut tofu and cabbage rice bowl", ["img/93170fbd32.webp"]],
    ["kidney bean and pepper potato bowl", ["img/0647693a4f.webp"]],
    ["chickpea and spinach quinoa salad", ["img/59bed74fad.webp"]],
    ["lentil and tomato rice bowl", ["img/48a8a228ac.webp"]],
    ["scrambled eggs, toast and fruit", ["img/fece0dac67.webp"]],
    ["breakfast sandwich", ["img/54d4829f8a.webp"]],
    ["oatmeal with banana and peanut butter", ["img/ea79163f04.webp"]],
    ["pancakes with eggs and syrup", ["img/e52e8cd03b.webp"]],
    ["yogurt, berries and toast", ["img/bcf5ffac7a.webp"]],
    ["granola, yogurt and banana", ["img/b8b6f6304b.webp"]],
    ["egg and cheese wrap", ["img/048546e97e.webp"]],
    ["overnight oats with berries", ["img/ae09c27df3.webp"]],
    ["bacon, eggs and toast", ["img/7c6c329b25.webp"]],
    ["sausage and egg breakfast plate", ["img/48d36cfbfe.webp"]],
    ["cottage cheese and fruit toast", ["img/42df0eec28.webp"]],
    ["breakfast potato hash with egg", ["img/66f672b561.webp"]],
    ["grilled cheese and tomato soup", ["img/5f1260cb8a.webp"]],
    ["turkey and cheese sandwich with carrots", ["img/41f7b1cc48.webp"]],
    ["ham and cheese wrap", ["img/a6a889b88a.webp"]],
    ["tuna melt on toast", ["img/d732aa839f.webp"]],
    ["chicken wrap with lettuce and tomato", ["img/7733503658.webp"]],
    ["macaroni and cheese with peas", ["img/41e5601edf.webp"]],
    ["chicken noodle soup", ["img/15491c17f2.webp"]],
    ["bean and cheese quesadilla", ["img/bb5a9608a4.webp"]],
    ["leftover chicken, rice and broccoli", ["img/7e5fe843d6.webp"]],
    ["egg salad lunch with toast", ["img/5143cfd260.webp"]],
    ["peanut butter and jam sandwich with milk", ["img/581d8c9cf3.webp"]],
    ["chicken salad sandwich", ["img/552e06d3f1.webp"]],
    ["hot dogs with corn", ["img/cb60b4b992.webp"]],
    ["veggie and cheese omelette with toast", ["img/f8ce5b4bdb.webp"]],
    ["pea soup with ham and bread", ["img/231ae1c2bd.webp"]],
    ["hamburger with oven fries and salad", ["img/13e4af65f3.webp"]],
    ["spaghetti with meat sauce", ["img/0e7c2a3227.webp"]],
    ["meatballs, pasta and green beans", ["img/5d0a7769e4.webp"]],
    ["shepherd’s pie", ["img/db117be118.webp"]],
    ["baked chicken thighs, potatoes and carrots", ["img/a61bd7d9d2.webp"]],
    ["beef chili with rice", ["img/2e2507e181.webp"]],
    ["beef and vegetable stir-fry with rice", ["img/7218001b9d.webp"]],
    ["chicken fried rice", ["img/5420983970.webp"]],
    ["pork chops, mashed potatoes and corn", ["img/da4639edbd.webp"]],
    ["sausage, peppers and potatoes sheet pan", ["img/c5ace3f94d.webp"]],
    ["tacos with ground beef", ["img/a6c4862129.webp"]],
    ["baked fish, rice and green beans", ["img/2fab7ce29a.webp"]],
    ["tuna noodle casserole", ["img/de3ecab1cd.webp"]],
    ["sloppy joes with a side salad", ["img/0dfe1740dc.webp"]],
    ["perogies with sausage and onions", ["img/9ebb32a65c.webp"]],
    ["tourtière-style meat pie", ["img/98c553d40e.webp"]],
    ["egg fried rice with mixed vegetables", ["img/4fc09261a0.webp"]],
    ["pasta with tuna and peas", ["img/48a5ebb92a.webp"]],
    ["slow-cooker pulled pork on buns", ["img/b2bccd75b2.webp"]],
    ["chicken and vegetable sheet-pan dinner", ["img/8f51af733a.webp"]],
    ["chicken and rice casserole", ["img/baa3c5ce54.webp"]],
    ["salmon, rice and broccoli", ["img/0bb0646e5e.webp"]],
    ["turkey burgers with sweet potato fries", ["img/a249235f63.webp"]],
    ["grilled chicken, baked potato and salad", ["img/0a83a90f89.webp"]],
    ["spaghetti with turkey meat sauce", ["img/11f67dbda8.webp"]],
    ["chili cheese baked potato", ["img/e2084ca911.webp"]],
    ["honey garlic chicken with rice and broccoli", ["img/3014b1d0ee.webp"]],
    ["pork stir-fry with noodles", ["img/1fb46bd0fb.webp"]],
    ["creamy tomato pasta with chicken", ["img/6def1e2d2b.webp"]],
    ["bean and beef burritos", ["img/58fc957794.webp"]],
    ["cheeseburger pasta skillet", ["img/93e03699f1.webp"]],
    ["baked potato with tuna and cheese", ["img/7067e14c15.webp"]],
    ["rice and beans with fried eggs", ["img/ed56d4cad1.webp"]],
    ["chicken and vegetable soup with bread", ["img/a94702d08c.webp"]],
    ["salmon and potatoes with green beans", ["img/a8620625cc.webp"]],
    ["turkey chili with rice", ["img/56993b45ae.webp"]],
    ["beef and potato hash with eggs", ["img/d2f8989404.webp"]],
    ["pork chops with rice and broccoli", ["img/5b251c6ce1.webp"]],
    ["fruit and cottage cheese", ["img/df4bd0c1ac.webp"]],
    ["hard-boiled eggs and crackers", ["img/5f3e59355d.webp"]],
    ["cheese and crackers with an apple", ["img/4b091c799a.webp"]],
    ["banana with peanut butter", ["img/ebc94c7034.webp"]],
    ["carrots and hummus", ["img/4948de6ad7.webp"]],
    ["toast and jam with milk", ["img/84c1e036da.webp"]],
    ["turkey and cheese roll-ups", ["img/959cf2f2d6.webp"]],
    ["protein shake with banana", ["img/703d0852fb.webp"]],
  ]);

  const mealCategories = [
    // 7.51.0 Québécois dishes without a photo of their own: the closest one there is, before the general ones below (never ham for the vegetarian soup).
    [/^crêpes with maple/, 'img/23f76e0bdb.webp'],
    [/^fèves au lard/, 'img/f13bbc9d5f.webp'],
    [/pâté chinois/, 'img/db117be118.webp'],
    [/^tourtière with green salad/, 'img/98c553d40e.webp'],
    [/^soupe aux pois with toast/, 'img/231ae1c2bd.webp'],
    [/\b(soup|broth|chowder)\b/i, 'img/meal-soup.8360527e29.webp'],
    [/\b(pasta|spaghetti|penne|rigatoni|macaroni)\b/i, 'img/meal-pasta.d409b14b5b.webp'],
    [/\bsalad\b/i, 'img/meal-salad.fd5299bcba.webp'],
    [/\b(chicken|poultry)\b/i, 'img/meal-chicken.4867b3de16.webp'],
    [/\b(fish|salmon|tuna|cod|trout)\b/i, 'img/meal-fish.d8f6dde51c.webp'],
    [/\b(beef|steak)\b/i, 'img/meal-beef.c069d18063.webp'],
    [/\b(oat|oats|oatmeal|porridge)\b/i, 'img/meal-oatmeal.1c1a01a11e.webp'],
    [/\bbreakfast\b/i, 'img/meal-oatmeal.1c1a01a11e.webp'],
    [/\bsnack\b/i, 'img/meal-snack.d258288730.webp']
  ];

  function mealArtwork(title, slot = '') {
    const name = title?.trim().toLowerCase();
    if (!name || name === 'no recipe') return null;
    const exact = recipePhotos.get(name);
    if (exact) return { path: exact, illustrative: false };
    const tile = recipePhotoTiles.get(name);
    if (tile) return { path: tile[0], illustrative: false };
    const category = mealCategories.find(([pattern]) => pattern.test(name + ' ' + slot));
    return { path: category?.[1] || 'img/meal-vegetable-bowl.0a839d55ff.webp', illustrative: true };
  }

  // Shared with the app-wide layout layer (layout-ui.*.js): photo path for a dish, or null.
  window.visualMealPhoto = (title, slot) => mealArtwork(title, slot)?.path || null;

  function recipeArtworkElement(photo) {
    if (photo.tile === undefined) {
      const image = document.createElement('img');
      image.className = 'visual-recipe-photo';
      image.src = photo.path;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      return image;
    }

    // Each sheet contains five columns of 320 px photos across two rows.
    const ns = 'http://www.w3.org/2000/svg';
    const size = 320;
    const preview = document.createElementNS(ns, 'svg');
    preview.classList.add('visual-recipe-photo');
    preview.setAttribute('aria-hidden', 'true');
    preview.setAttribute('width', size);
    preview.setAttribute('height', size);
    preview.setAttribute('viewBox', `${photo.tile % 5 * size} ${Math.floor(photo.tile / 5) * size} ${size} ${size}`);
    preview.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    preview.style.overflow = 'hidden';

    const sheet = document.createElementNS(ns, 'image');
    sheet.setAttribute('href', photo.path);
    sheet.setAttribute('width', size * 5);
    sheet.setAttribute('height', size * 2);
    preview.append(sheet);
    return preview;
  }

  const actionIcons = {
    'Search food': '⌕', 'Goals & targets': '◎', 'My Gym': '↔', Progress: '↗',
    'App look': '◉', 'Data & backup': '⇩', 'Help & tours': '?', 'My activity': '◷', 'Switch profile': '⇄'
  };

  const movementPhotos = {
    "Machine chest press": "img/a7dc045ee4.webp",
    "Incline machine press": "img/a3c078b5cc.webp",
    "Decline barbell bench press": "img/de96159b67.webp",
    "Decline dumbbell press": "img/f58ccaa0c4.webp",
    "Incline dumbbell fly": "img/698127b0e2.webp",
    "Low-to-high cable fly": "img/218c712ac9.webp",
    "High-to-low cable fly": "img/181d85078e.webp",
    "Smith machine bench press": "img/319fb799aa.webp",
    "Dumbbell pullover": "img/4700a54551.webp",
    "Parallel bar dip": "img/80ffedc3a4.webp",
    "Svend press": "img/8a60020827.webp",
    "Landmine press": "img/f1928db568.webp",
    "T-bar row": "img/ae1d848fad.webp",
    "Seated machine row": "img/4c129b3262.webp",
    "Single-arm cable row": "img/c1db94602b.webp",
    "Close-grip lat pulldown": "img/c7e17b4b77.webp",
    "Single-arm lat pulldown": "img/e0683475d7.webp",
    "Pendlay row": "img/aef25d0715.webp",
    "Rack pull": "img/24fbb16539.webp",
    "Inverted row": "img/35efe2dede.webp",
    "Assisted pull-up": "img/4352ee9360.webp",
    "Neutral-grip pull-up": "img/a09fdb836b.webp",
    "Seal row": "img/87806f9024.webp",
    "Machine high row": "img/ce4a1205d5.webp",
    "Back extension": "img/dc0c4f42c1.webp",
    "Renegade row": "img/8d415308cc.webp",
    "Machine shoulder press": "img/d3ad100aa4.webp",
    "Smith machine overhead press": "img/da7dc12162.webp",
    "Push press": "img/21a5b2ef4f.webp",
    "Dumbbell front raise": "img/4799885720.webp",
    "Cable front raise": "img/a64c47e53c.webp",
    "Reverse pec deck": "img/57c858bfb4.webp",
    "Cable rear delt fly": "img/f3621fb4f1.webp",
    "Upright row": "img/7d0a266015.webp",
    "Barbell shrug": "img/a0312ea054.webp",
    "Dumbbell shrug": "img/0fd80753c9.webp",
    "Incline Y raise": "img/3965cc8ab7.webp",
    "Preacher curl": "img/ed7c4ed817.webp",
    "EZ-bar curl": "img/4f51277e2f.webp",
    "Incline dumbbell curl": "img/03927c132c.webp",
    "Spider curl": "img/dab4f5be3f.webp",
    "Rope hammer curl": "img/dd95a3e013.webp",
    "Reverse curl": "img/73a152b6f4.webp",
    "Cable overhead triceps extension": "img/2fe377ae9d.webp",
    "Rope triceps pushdown": "img/222c72bf12.webp",
    "Close-grip bench press": "img/c1556d2a7d.webp",
    "EZ-bar skull crusher": "img/f9f49d0902.webp",
    "Dumbbell kickback": "img/61f0af8ca2.webp",
    "Single-arm cable pushdown": "img/5992ca3493.webp",
    "Machine biceps curl": "img/4cc19157ea.webp",
    "Wrist curl": "img/d1677a6864.webp",
    "Hack squat": "img/d759482378.webp",
    "Smith machine squat": "img/e0c7faffd8.webp",
    "Box squat": "img/0a02df83bf.webp",
    "Pause squat": "img/f7bcdf7594.webp",
    "Sissy squat": "img/6ca9278437.webp",
    "Leg press calf raise": "img/607ca015da.webp",
    "Single-leg leg press": "img/3231a828b1.webp",
    "Lateral lunge": "img/78ae560a30.webp",
    "Curtsy lunge": "img/f13936a811.webp",
    "Barbell lunge": "img/c5cc0a1732.webp",
    "Standing machine calf raise": "img/fcec56a070.webp",
    "Cossack squat": "img/f187121893.webp",
    "Heel-elevated goblet squat": "img/c63504135f.webp",
    "Dumbbell split squat": "img/e16651cee3.webp",
    "Lying leg curl": "img/c2b8c518cf.webp",
    "Nordic hamstring curl": "img/80da4c1fa8.webp",
    "Single-leg Romanian deadlift": "img/1875120925.webp",
    "Sumo deadlift": "img/7ba972749e.webp",
    "Trap bar deadlift": "img/96669ebe0f.webp",
    "Cable glute kickback": "img/628f4976e3.webp",
    "Hip abduction machine": "img/2cdfe74157.webp",
    "Hip adduction machine": "img/5b8de0ce3d.webp",
    "Frog pump": "img/994a1fb2e7.webp",
    "Reverse hyperextension": "img/576498f8b3.webp",
    "Stiff-leg deadlift": "img/d18e971a33.webp",
    "Hanging leg raise": "img/50546e0694.webp",
    "Ab wheel rollout": "img/199f004c86.webp",
    "Cable woodchop": "img/3ff9363b15.webp",
    "Decline sit-up": "img/72d9fef309.webp",
    "Toes-to-bar": "img/8182eafb21.webp",
    "Suitcase carry": "img/536cd17eb3.webp",
    "Landmine rotation": "img/43ab8beb23.webp",
    "V-up": "img/6493027862.webp",
    "Flutter kicks": "img/8bae1dbc9e.webp",
    "Copenhagen plank": "img/d9e8d320d2.webp",
    "Stir the pot": "img/8949051fe7.webp",
    "Weighted plank": "img/be75ac38c1.webp",
    "Power clean": "img/71d91df716.webp",
    "Hang clean": "img/dc2b5680a2.webp",
    "Kettlebell snatch": "img/6113a1540d.webp",
    "Turkish get-up": "img/70fe9afc5e.webp",
    "Sled push": "img/ca89f4e254.webp",
    "Sled pull": "img/02932e7e00.webp",
    "Battle ropes": "img/2991ddac01.webp",
    "Box jump": "img/1136858558.webp",
    "Wall ball": "img/b54eaba1a0.webp",
    "Medicine ball slam": "img/4e1ecb4f6b.webp",
    "Air bike sprint": "img/348ab07fb6.webp",
    "Ski erg": "img/31a936a5a2.webp",
    "Dumbbell goblet squat": "img/527d8bda88.webp",
    "Bodyweight squat": "img/12b04100c1.webp",
    "Reverse lunge": "img/acdb39529f.webp",
    "Dumbbell Romanian deadlift": "img/4ea0760228.webp",
    "Calf stretch at the wall": "img/9b7a44052b.webp",
    "Hip flexor lunge stretch": "img/efd2009353.webp",
    "Standing quad stretch": "img/a3d04f9fc9.webp",
    "Figure 4 glute stretch": "img/0cdd240be0.webp",
    "Bodyweight squats": "img/12b04100c1.webp"
  };

  const movementPhotoTiles = {
    "Leg press": ["img/3e124feab9.webp"],
    "Leg extension": ["img/035a2eef2d.webp"],
    "Seated hamstring curl": ["img/b295179b79.webp"],
    "Calf raise": ["img/9aef26f150.webp"],
    "Standing calf raise": ["img/9aef26f150.webp"],
    "Hip thrust": ["img/187513653d.webp"],
    "Dumbbell bench press": ["img/699cd538a6.webp"],
    "Incline dumbbell press": ["img/6f88b572cf.webp"],
    "Seated shoulder press": ["img/8dd9caa47d.webp"],
    "Lateral raise": ["img/724c7156a7.webp"],
    "Triceps pushdown": ["img/05911abc3c.webp"],
    "Lat pulldown": ["img/90c27ac115.webp"],
    "Chest-supported row": ["img/aaf31f13d1.webp"],
    "Cable row": ["img/991707df09.webp"],
    "Face pull": ["img/3cec6f167b.webp"],
    "Biceps curl": ["img/ee74276bc0.webp"],
    "Plank": ["img/70b68e6550.webp"],
    "Dead bug": ["img/4ca894f527.webp"],
    "Bird dog": ["img/54375dac8d.webp"],
    "Glute bridge": ["img/0b77589f96.webp"],
    "Glute bridges": ["img/0b77589f96.webp"],
    "Dumbbell step-up": ["img/4824d08001.webp"],
    "Push-up": ["img/eb2782c4c0.webp"],
    "Wall push-up": ["img/e76de2c4a7.webp"],
    "Incline push-up": ["img/53f4687975.webp"],
    "Dumbbell row": ["img/c974f51026.webp"],
    "Dumbbell shoulder press": ["img/48bc89b521.webp"],
    "Barbell back squat": ["img/78ef5dd323.webp"],
    "Kettlebell goblet squat": ["img/a332f6fd2e.webp"],
    "Walking lunge": ["img/0647b2b575.webp"],
    "Walking lunges": ["img/0647b2b575.webp"],
    "Split squat": ["img/9ceda9f879.webp"],
    "Bulgarian split squat": ["img/21d06c42c4.webp"],
    "Hammer curl": ["img/c038be4b0c.webp"],
    "Overhead triceps extension": ["img/4c962d6a54.webp"],
    "Rear delt fly": ["img/d912c7a0fb.webp"],
    "Band pull-apart": ["img/108e7581d8.webp"],
    "Band pull-aparts": ["img/108e7581d8.webp"],
    "Machine chest fly": ["img/37ad334305.webp"],
    "Side plank": ["img/25ae587301.webp"],
    "Side-lying hip abduction": ["img/160050cd3d.webp"],
    "Seated knee straightening": ["img/26ceda62de.webp"],
    "Bodyweight hip hinge": ["img/3ea66a86ce.webp"],
    "Farmer carry": ["img/16c8be7f83.webp"],
    "Doorway chest stretch": ["img/048a5b8474.webp"],
    "Cross-body shoulder stretch": ["img/a78ff16999.webp"],
    "Triceps stretch": ["img/438e8ebdc3.webp"],
    "Child pose": ["img/f3b02308d2.webp"],
    "Cat cow": ["img/d26f38b014.webp"],
    "Open-book rotation": ["img/9c402ea8ac.webp"],
    "Hamstring stretch": ["img/224fcd777f.webp"],
    "Knees to chest": ["img/947640252e.webp"],
    "Butterfly stretch": ["img/180c6b4f7b.webp"],
    "Standing side bend": ["img/19fdc4a54c.webp"],
    "Front squat": ["img/c98fb2ad37.webp"],
    "Barbell Romanian deadlift": ["img/e5aa79b7f3.webp"],
    "Deadlift": ["img/563b96a250.webp"],
    "Kettlebell deadlift": ["img/8112c8f44b.webp"],
    "Kettlebell swing": ["img/9f50a07873.webp"],
    "Seated calf raise": ["img/d66a557056.webp"],
    "Single-leg glute bridge": ["img/38b969bc57.webp"],
    "Standing band leg curl": ["img/cdeec99bb9.webp"],
    "Hamstring walkout": ["img/231d132258.webp"],
    "Cable pull-through": ["img/c468a54e48.webp"],
    "Barbell bench press": ["img/00400f02e6.webp"],
    "Incline barbell press": ["img/e12e2ca961.webp"],
    "Dumbbell floor press": ["img/7cdfcbbec5.webp"],
    "Decline push-up": ["img/d76b98912b.webp"],
    "Dumbbell fly": ["img/145ffd0166.webp"],
    "Cable crossover": ["img/63ec7a5248.webp"],
    "Standing band chest press": ["img/5a718b3d32.webp"],
    "Pull-up": ["img/8b1c062e9c.webp"],
    "Chin-up": ["img/5be1d07b20.webp"],
    "Band pulldown": ["img/ef05a45b4e.webp"],
    "Barbell row": ["img/dc3022ac4b.webp"],
    "Kettlebell row": ["img/019a6a6e21.webp"],
    "Resistance band row": ["img/65bf336a5b.webp"],
    "Straight-arm pulldown": ["img/fa0a2fc2f2.webp"],
    "Prone W raise": ["img/4968279299.webp"],
    "Barbell overhead press": ["img/8bdec2dff2.webp"],
    "Kettlebell shoulder press": ["img/89b403c9dc.webp"],
    "Arnold press": ["img/f9ec8d1fc6.webp"],
    "Band shoulder press": ["img/3c36424682.webp"],
    "Pike push-up": ["img/a2dc776697.webp"],
    "Cable lateral raise": ["img/0ee5926820.webp"],
    "Band lateral raise": ["img/164158e2a8.webp"],
    "Prone T raise": ["img/bfa7c4708e.webp"],
    "Concentration curl": ["img/cf37c4c46d.webp"],
    "Barbell curl": ["img/04dc32d02b.webp"],
    "Cable curl": ["img/add969b42e.webp"],
    "Band curl": ["img/2125e9707b.webp"],
    "Dumbbell skull crusher": ["img/25873100fb.webp"],
    "Band triceps extension": ["img/155fee7fb4.webp"],
    "Bench dip": ["img/6019f08793.webp"],
    "Band lateral walk": ["img/fa0c40d459.webp"],
    "Wall sit": ["img/9ab416f6ca.webp"],
    "Ankle rocks": ["img/9bb21bf506.webp"],
    "Lying spinal twist": ["img/bd87e9dda1.webp"],
    "90/90 hip rotation": ["img/089b57ce76.webp"],
    "Downward dog": ["img/a8f12a4b59.webp"],
    "Seated chair twist": ["img/e931168a20.webp"],
    "Seated figure 4": ["img/e50c4fee84.webp"],
    "Chair hamstring stretch": ["img/2c6fcac5fe.webp"],
    "Legs up the wall": ["img/ea33a3440c.webp"],
    "Band knee extension": ["img/eb40fba677.webp"],
    "Barbell hip thrust": ["img/5439802fcb.webp"],
    "Good morning": ["img/f8d235a229.webp"],
    "Superman hold": ["img/af8783ae50.webp"],
    "Close-grip push-up": ["img/688fa75ba0.webp"],
    "Crunch": ["img/8d69a5f40d.webp"],
    "Bicycle crunch": ["img/a505e524e0.webp"],
    "Reverse crunch": ["img/2865ce0fff.webp"],
    "Hollow hold": ["img/802fdecd5e.webp"],
    "Russian twist": ["img/9b0e3aac6e.webp"],
    "Mountain climber": ["img/a38a337dc5.webp"],
    "Hanging knee raise": ["img/21bace93a3.webp"],
    "Cable crunch": ["img/3d0ce1bb60.webp"],
    "Pallof press": ["img/b8efb71f37.webp"],
    "Burpee": ["img/3f45bd693a.webp"],
    "Jump squat": ["img/486c4c1bb3.webp"],
    "Dumbbell thruster": ["img/17ae5a49a6.webp"],
    "Dumbbell clean and press": ["img/3eb933b090.webp"],
    "Kettlebell clean and press": ["img/9e7a602b40.webp"],
    "Jumping jacks": ["img/706543e977.webp"],
    "Hamstring curl": ["img/19fb181323.webp"],
    "Incline press": ["img/e1634a9efb.webp"],
    "Brisk walk": ["img/5f667ff230.webp"],
    "Hip flexor stretch": ["img/41c4197635.webp"],
    "90/90 hip stretch": ["img/da97b4d948.webp"],
    "Close-grip wall push-up": ["img/229c1428f8.webp"],
    "Prone lat pull": ["img/e80320679d.webp"],
    "Backpack row": ["img/c974f51026.webp"], // 5.94.0 same one-arm row as the dumbbell version
    "Reverse snow angel": ["img/314d301a0a.webp"],
    "Prone Y raise": ["img/4806d3f759.webp"],
    "Self-resisted curl": ["img/6281fd0a36.webp"],
    "Bodyweight step-up": ["img/48d2533cb6.webp"],
    "Band chest fly": ["img/d953e468c9.webp"],
    "Kettlebell carry": ["img/8211cbcd3f.webp"],
    "March in place": ["img/a2af93ac10.webp"],
    "Easy cardio to warm up": ["img/fb53a51113.webp"],
    "Scapular push-ups": ["img/58f8ea4501.webp"],
    "Good mornings (no weight)": ["img/afd895c7e9.webp"],
    "Lat stretch on a rack": ["img/412d0ef43c.webp"],
    "Biceps wall stretch": ["img/6beb9bb085.webp"],
    "Neck side tilt": ["img/d3e8663a12.webp"],
    "Shoulder rolls": ["img/1bb5a9a119.webp"],
    "Wrist and forearm stretch": ["img/1b341622da.webp"],
    "Chin tuck": ["img/e83b104a89.webp"],
    "Upper back reach": ["img/1b03ac1873.webp"],
    "Thread the needle": ["img/c6582e9733.webp"],
    "Gentle cobra": ["img/920aa38e77.webp"],
    "Standing hamstring reach": ["img/5e1ff8eabb.webp"],
    "Bent-knee calf stretch": ["img/b673eb757f.webp"],
    "Wide side lunge stretch": ["img/13f707615f.webp"],
    "Forward fold": ["img/9b117c212f.webp"],
    "Arm circles": ["img/35b5fffed1.webp"],
    "Leg swings": ["img/4750cd9606.webp"],
    "Standing torso twist": ["img/18eacbf61f.webp"],
    "Hip circles": ["img/cb82d06aa2.webp"],
    "World's greatest stretch": ["img/951e93c62e.webp"],
    "Ankle circles": ["img/a1e253b733.webp"],
    "Slow belly breathing": ["img/6eeedb26f5.webp"],
    "Happy baby": ["img/a8b00d381e.webp"],
    "Body scan": ["img/a0ed50acf7.webp"],
    "Foam roll quads": ["img/8f928dccf5.webp"],
    "Foam roll upper back": ["img/08fd94ac9d.webp"],
    "Foam roll calves": ["img/499ff2e72a.webp"],
    "Foam roll glutes": ["img/5aa5f038a9.webp"],
    "Tai chi opening": ["img/c4d30f2549.webp"],
    "Tai chi cloud hands": ["img/acdfc00ff1.webp"],
    "Tai chi brush knee": ["img/6f2507b9f5.webp"],
    "Single-leg balance": ["img/40ef28053f.webp"],
    "Pelvic tilt": ["img/e3ff452fa6.webp"],
    "Side plank (knees)": ["img/826f2d805a.webp"],
    "Glute bridge hold": ["img/0b77589f96.webp"]
  };


  // Shared with the workout layout (workout-ui.*.js): photo path for an exercise name, or null.
  const mainLift = (name) => String(name || '').replace(/ back-off sets$/i, ''); // 7.53.1 back-off sets show their lift's photo
  window.visualMovementPhoto = (name) => {
    if (!name) return null;
    name = mainLift(name);
    const entry = Object.hasOwn(movementPhotoTiles, name) ? movementPhotoTiles[name] : null;
    return (entry && entry[0]) || (Object.hasOwn(movementPhotos, name) ? movementPhotos[name] : null);
  };

  function movementPhotoElement(path, tile) {
    if (tile === undefined) {
      const image = document.createElement('img');
      image.src = path;
      image.alt = '';
      image.decoding = 'async';
      return image;
    }

    // Five photos share a 3-column, 2-row WebP. The viewBox selects one tile.
    const ns = 'http://www.w3.org/2000/svg';
    const width = 320;
    const height = 320;
    const preview = document.createElementNS(ns, 'svg');
    preview.setAttribute('width', width);
    preview.setAttribute('height', height);
    preview.setAttribute('viewBox', `${tile % 3 * width} ${Math.floor(tile / 3) * height} ${width} ${height}`);
    preview.setAttribute('aria-hidden', 'true');
    preview.style.overflow = 'hidden';

    const sheet = document.createElementNS(ns, 'image');
    sheet.setAttribute('href', path);
    sheet.setAttribute('width', width * 3);
    sheet.setAttribute('height', height * 2);
    preview.append(sheet);
    return preview;
  }

  function showMovementPhoto(name, anchor) {
    if (!anchor) return;
    name = name && mainLift(name);
    const next = anchor.nextElementSibling;
    const existing = next?.classList.contains('visual-movement-photo') ? next : null;
    const entry = Object.hasOwn(movementPhotoTiles, name) ? movementPhotoTiles[name] : null;
    const [path, tile] = entry || [Object.hasOwn(movementPhotos, name) ? movementPhotos[name] : null];
    if (!path) {
      existing?.remove();
      return;
    }
    const key = tile === undefined ? path : `${path}#${tile}`;
    if (existing?.dataset.photoKey === key) return;

    const image = movementPhotoElement(path, tile);
    image.classList.add('visual-movement-photo');
    image.dataset.photoKey = key;
    Object.assign(image.style, {
      display: 'block', width: tile === undefined ? '100%' : 'min(100%, 240px)', maxHeight: '240px', marginInline: 'auto',
      objectFit: 'contain', borderRadius: '12px', marginBlock: '8px 12px'
    });
    if (existing) existing.replaceWith(image);
    else anchor.after(image);
  }

  function refreshMovementPhotos() {
    const heading = app.querySelector('#entryPanel .live-exercise-heading');
    showMovementPhoto(heading?.querySelector('h3')?.textContent.trim(), heading);

    const swap = app.querySelector('#liveSwapChoice');
    showMovementPhoto(swap?.value, swap?.closest('label'));

    const stretch = document.querySelector('#sheet517 .c537:has(#sl537) > h2');
    showMovementPhoto(stretch?.textContent.trim(), stretch);
  }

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
  window.visuals756 = refresh;
  app.addEventListener('change', event => {
    if (event.target.id === 'liveSwapChoice') refreshMovementPhotos();
  });
  const sheetObserver = new MutationObserver(records => {
    if (records.some(record => record.target.id === 'sheet517' ||
      Array.from(record.addedNodes).some(node => node.id === 'sheet517'))) observeSheet();
  });
  sheetObserver.observe(document.body, { childList: true });
  const observeSheet = () => {
    const sheet = document.getElementById('sheet517');
    if (sheet) sheetObserver.observe(sheet, { childList: true });
    refreshMovementPhotos();
  };
  observeSheet();
  observer.observe(nav, { childList: true });
  if (typeof plannerRange === 'string' && plannerRange === 'Week') plannerRange = 'Day';
  refresh();
})();
