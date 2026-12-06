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
    if (dashboard && setup) foldContent('setup', 'Set up MyFit', setup);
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

    const coach = app.querySelector(':scope > .head538 .hrow538');
    const descriptions = coach ? [...coach.querySelectorAll('.tag538')] : [];
    if (descriptions.length) foldContent('coach-bio', 'About this coach', ...descriptions);
  }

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
      progressGroup.classList.add('visual-profile-progress');
    }

    for (const button of app.querySelectorAll('.prim538 > button, .list524 > button')) {
      const label = button.textContent.trim();
      const icon = Object.keys(actionIcons).find((name) => label.startsWith(name) || label.endsWith(name));
      if (icon) button.dataset.visualIcon = actionIcons[icon];
    }
  }

  const recipePhotos = new Map([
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
    ["yogurt berry oats", ["img/01e5a7f47b.webp", 0]],
    ["chickpea tuna salad", ["img/01e5a7f47b.webp", 1]],
    ["yogurt and almonds", ["img/01e5a7f47b.webp", 2]],
    ["egg rice bowl", ["img/01e5a7f47b.webp", 3]],
    ["shrimp vegetable rice", ["img/01e5a7f47b.webp", 4]],
    ["tofu cucumber bites", ["img/01e5a7f47b.webp", 5]],
    ["spiced egg wrap", ["img/01e5a7f47b.webp", 6]],
    ["lentil rice bowl", ["img/01e5a7f47b.webp", 7]],
    ["spiced chickpea snack", ["img/01e5a7f47b.webp", 8]],
    ["berry protein oatmeal", ["img/01e5a7f47b.webp", 9]],
    ["turkey potato bowl", ["img/06432e8154.webp", 0]],
    ["masala omelette", ["img/06432e8154.webp", 1]],
    ["egg bhurji", ["img/06432e8154.webp", 2]],
    ["chana masala with rice", ["img/06432e8154.webp", 3]],
    ["chicken tikka masala with rice", ["img/06432e8154.webp", 4]],
    ["dal tadka", ["img/06432e8154.webp", 5]],
    ["huevos rancheros", ["img/06432e8154.webp", 6]],
    ["chicken quesadilla", ["img/06432e8154.webp", 7]],
    ["jamaican-style callaloo and eggs", ["img/06432e8154.webp", 8]],
    ["pasta e ceci", ["img/06432e8154.webp", 9]],
    ["shakshuka", ["img/765e35f59a.webp", 0]],
    ["japanese-style salmon rice bowl", ["img/765e35f59a.webp", 1]],
    ["apple cinnamon oatmeal", ["img/765e35f59a.webp", 2]],
    ["besan chilla", ["img/765e35f59a.webp", 3]],
    ["rajma chawal", ["img/765e35f59a.webp", 4]],
    ["fish tacos", ["img/765e35f59a.webp", 5]],
    ["trinidad channa and aloo", ["img/765e35f59a.webp", 6]],
    ["caprese toast", ["img/765e35f59a.webp", 7]],
    ["chicken souvlaki", ["img/765e35f59a.webp", 8]],
    ["japanese oyakodon", ["img/765e35f59a.webp", 9]],
    ["chinese tomato egg stir-fry", ["img/0a8b71887a.webp", 0]],
    ["cottage cheese peach bowl", ["img/0a8b71887a.webp", 1]],
    ["chicken, rice and broccoli", ["img/0a8b71887a.webp", 2]],
    ["chicken, potatoes and green beans", ["img/0a8b71887a.webp", 3]],
    ["chicken and sweet potato plate", ["img/0a8b71887a.webp", 4]],
    ["chicken and tomato pasta", ["img/0a8b71887a.webp", 5]],
    ["chicken and cheddar sandwich", ["img/0a8b71887a.webp", 6]],
    ["chicken and corn lettuce bowl", ["img/0a8b71887a.webp", 7]],
    ["chicken and carrot rice skillet", ["img/0a8b71887a.webp", 8]],
    ["turkey and cheddar wrap", ["img/0a8b71887a.webp", 9]],
    ["turkey, mashed potatoes and peas", ["img/05418a8f13.webp", 0]],
    ["turkey and spinach rice bowl", ["img/05418a8f13.webp", 1]],
    ["beef and tomato spaghetti", ["img/05418a8f13.webp", 2]],
    ["ground beef and potato hash", ["img/05418a8f13.webp", 3]],
    ["cheeseburger rice bowl", ["img/05418a8f13.webp", 4]],
    ["beef and bean chilli", ["img/05418a8f13.webp", 5]],
    ["beef jacket potato", ["img/05418a8f13.webp", 6]],
    ["salmon, rice and green beans", ["img/05418a8f13.webp", 7]],
    ["salmon and cucumber salad bowl", ["img/05418a8f13.webp", 8]],
    ["tuna and white bean toast", ["img/05418a8f13.webp", 9]],
    ["tuna jacket potato", ["img/5e4553fd2e.webp", 0]],
    ["tuna, peas and rice bowl", ["img/5e4553fd2e.webp", 1]],
    ["egg and cucumber sandwich", ["img/5e4553fd2e.webp", 2]],
    ["cheddar and black bean quesadilla", ["img/5e4553fd2e.webp", 3]],
    ["lentil and tomato pasta", ["img/5e4553fd2e.webp", 4]],
    ["tofu and broccoli rice bowl", ["img/5e4553fd2e.webp", 5]],
    ["white bean and potato bowl", ["img/5e4553fd2e.webp", 6]],
    ["pork and potato skillet", ["img/5e4553fd2e.webp", 7]],
    ["pork, cabbage and rice bowl", ["img/5e4553fd2e.webp", 8]],
    ["warm apple and peanut rice", ["img/5e4553fd2e.webp", 9]],
    ["pear and crunchy peanut cup", ["img/4a6aea3ed3.webp", 0]],
    ["sweet potato with peanut butter and banana", ["img/4a6aea3ed3.webp", 1]],
    ["breakfast potato and black bean hash", ["img/4a6aea3ed3.webp", 2]],
    ["tomato and spinach breakfast tofu", ["img/4a6aea3ed3.webp", 3]],
    ["chickpea and tomato breakfast bowl", ["img/4a6aea3ed3.webp", 4]],
    ["chickpea and cucumber snack cup", ["img/4a6aea3ed3.webp", 5]],
    ["white bean mash with carrots", ["img/4a6aea3ed3.webp", 6]],
    ["banana and peanuts", ["img/4a6aea3ed3.webp", 7]],
    ["lentil and sweet potato bowl", ["img/4a6aea3ed3.webp", 8]],
    ["black bean and corn rice bowl", ["img/4a6aea3ed3.webp", 9]],
    ["crispy tofu and potato skillet", ["img/b58494fb96.webp", 0]],
    ["chickpea and broccoli quinoa bowl", ["img/b58494fb96.webp", 1]],
    ["white bean and tomato rice skillet", ["img/b58494fb96.webp", 2]],
    ["peanut tofu and cabbage rice bowl", ["img/b58494fb96.webp", 3]],
    ["kidney bean and pepper potato bowl", ["img/b58494fb96.webp", 4]],
    ["chickpea and spinach quinoa salad", ["img/b58494fb96.webp", 5]],
    ["lentil and tomato rice bowl", ["img/b58494fb96.webp", 6]],
    ["scrambled eggs, toast and fruit", ["img/b58494fb96.webp", 7]],
    ["breakfast sandwich", ["img/b58494fb96.webp", 8]],
    ["oatmeal with banana and peanut butter", ["img/b58494fb96.webp", 9]],
    ["pancakes with eggs and syrup", ["img/09fcddeaa3.webp", 0]],
    ["yogurt, berries and toast", ["img/09fcddeaa3.webp", 1]],
    ["granola, yogurt and banana", ["img/09fcddeaa3.webp", 2]],
    ["egg and cheese wrap", ["img/09fcddeaa3.webp", 3]],
    ["overnight oats with berries", ["img/09fcddeaa3.webp", 4]],
    ["bacon, eggs and toast", ["img/09fcddeaa3.webp", 5]],
    ["sausage and egg breakfast plate", ["img/09fcddeaa3.webp", 6]],
    ["cottage cheese and fruit toast", ["img/09fcddeaa3.webp", 7]],
    ["breakfast potato hash with egg", ["img/09fcddeaa3.webp", 8]],
    ["grilled cheese and tomato soup", ["img/09fcddeaa3.webp", 9]],
    ["turkey and cheese sandwich with carrots", ["img/e2af0d2425.webp", 0]],
    ["ham and cheese wrap", ["img/e2af0d2425.webp", 1]],
    ["tuna melt on toast", ["img/e2af0d2425.webp", 2]],
    ["chicken wrap with lettuce and tomato", ["img/e2af0d2425.webp", 3]],
    ["macaroni and cheese with peas", ["img/e2af0d2425.webp", 4]],
    ["chicken noodle soup", ["img/e2af0d2425.webp", 5]],
    ["bean and cheese quesadilla", ["img/e2af0d2425.webp", 6]],
    ["leftover chicken, rice and broccoli", ["img/e2af0d2425.webp", 7]],
    ["egg salad lunch with toast", ["img/e2af0d2425.webp", 8]],
    ["peanut butter and jam sandwich with milk", ["img/e2af0d2425.webp", 9]],
    ["chicken salad sandwich", ["img/93f8effd48.webp", 0]],
    ["hot dogs with corn", ["img/93f8effd48.webp", 1]],
    ["veggie and cheese omelette with toast", ["img/93f8effd48.webp", 2]],
    ["pea soup with ham and bread", ["img/93f8effd48.webp", 3]],
    ["hamburger with oven fries and salad", ["img/93f8effd48.webp", 4]],
    ["spaghetti with meat sauce", ["img/93f8effd48.webp", 5]],
    ["meatballs, pasta and green beans", ["img/93f8effd48.webp", 6]],
    ["shepherd’s pie", ["img/93f8effd48.webp", 7]],
    ["baked chicken thighs, potatoes and carrots", ["img/93f8effd48.webp", 8]],
    ["beef chili with rice", ["img/93f8effd48.webp", 9]],
    ["beef and vegetable stir-fry with rice", ["img/cf7ede9bd6.webp", 0]],
    ["chicken fried rice", ["img/cf7ede9bd6.webp", 1]],
    ["pork chops, mashed potatoes and corn", ["img/cf7ede9bd6.webp", 2]],
    ["sausage, peppers and potatoes sheet pan", ["img/cf7ede9bd6.webp", 3]],
    ["tacos with ground beef", ["img/cf7ede9bd6.webp", 4]],
    ["baked fish, rice and green beans", ["img/cf7ede9bd6.webp", 5]],
    ["tuna noodle casserole", ["img/cf7ede9bd6.webp", 6]],
    ["sloppy joes with a side salad", ["img/cf7ede9bd6.webp", 7]],
    ["perogies with sausage and onions", ["img/cf7ede9bd6.webp", 8]],
    ["tourtière-style meat pie", ["img/cf7ede9bd6.webp", 9]],
    ["egg fried rice with mixed vegetables", ["img/23ea6ce092.webp", 0]],
    ["pasta with tuna and peas", ["img/23ea6ce092.webp", 1]],
    ["slow-cooker pulled pork on buns", ["img/23ea6ce092.webp", 2]],
    ["chicken and vegetable sheet-pan dinner", ["img/23ea6ce092.webp", 3]],
    ["chicken and rice casserole", ["img/23ea6ce092.webp", 4]],
    ["salmon, rice and broccoli", ["img/23ea6ce092.webp", 5]],
    ["turkey burgers with sweet potato fries", ["img/23ea6ce092.webp", 6]],
    ["grilled chicken, baked potato and salad", ["img/23ea6ce092.webp", 7]],
    ["spaghetti with turkey meat sauce", ["img/23ea6ce092.webp", 8]],
    ["chili cheese baked potato", ["img/23ea6ce092.webp", 9]],
    ["honey garlic chicken with rice and broccoli", ["img/23d5825aef.webp", 0]],
    ["pork stir-fry with noodles", ["img/23d5825aef.webp", 1]],
    ["creamy tomato pasta with chicken", ["img/23d5825aef.webp", 2]],
    ["bean and beef burritos", ["img/23d5825aef.webp", 3]],
    ["cheeseburger pasta skillet", ["img/23d5825aef.webp", 4]],
    ["baked potato with tuna and cheese", ["img/23d5825aef.webp", 5]],
    ["rice and beans with fried eggs", ["img/23d5825aef.webp", 6]],
    ["chicken and vegetable soup with bread", ["img/23d5825aef.webp", 7]],
    ["salmon and potatoes with green beans", ["img/23d5825aef.webp", 8]],
    ["turkey chili with rice", ["img/23d5825aef.webp", 9]],
    ["beef and potato hash with eggs", ["img/ea78c73354.webp", 0]],
    ["pork chops with rice and broccoli", ["img/ea78c73354.webp", 1]],
    ["fruit and cottage cheese", ["img/ea78c73354.webp", 2]],
    ["hard-boiled eggs and crackers", ["img/ea78c73354.webp", 3]],
    ["cheese and crackers with an apple", ["img/ea78c73354.webp", 4]],
    ["banana with peanut butter", ["img/ea78c73354.webp", 5]],
    ["carrots and hummus", ["img/ea78c73354.webp", 6]],
    ["toast and jam with milk", ["img/ea78c73354.webp", 7]],
    ["turkey and cheese roll-ups", ["img/ea78c73354.webp", 8]],
    ["protein shake with banana", ["img/ea78c73354.webp", 9]],
  ]);

  const mealCategories = [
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
    if (tile) return { path: tile[0], tile: tile[1], illustrative: false };
    const category = mealCategories.find(([pattern]) => pattern.test(name + ' ' + slot));
    return { path: category?.[1] || 'img/meal-vegetable-bowl.0a839d55ff.webp', illustrative: true };
  }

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
  if (typeof plannerRange === 'string' && plannerRange === 'Week') plannerRange = 'Day';
  refresh();
})();
