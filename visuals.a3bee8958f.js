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
    refreshMovementPhotos();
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

  const movementPhotos = {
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
    "Leg press": [
      "img/a387653885.webp",
      0
    ],
    "Leg extension": [
      "img/a387653885.webp",
      1
    ],
    "Seated hamstring curl": [
      "img/a387653885.webp",
      2
    ],
    "Calf raise": [
      "img/a387653885.webp",
      3
    ],
    "Standing calf raise": [
      "img/a387653885.webp",
      3
    ],
    "Hip thrust": [
      "img/a387653885.webp",
      4
    ],
    "Dumbbell bench press": [
      "img/ce7fad0460.webp",
      0
    ],
    "Incline dumbbell press": [
      "img/ce7fad0460.webp",
      1
    ],
    "Seated shoulder press": [
      "img/ce7fad0460.webp",
      2
    ],
    "Lateral raise": [
      "img/ce7fad0460.webp",
      3
    ],
    "Triceps pushdown": [
      "img/ce7fad0460.webp",
      4
    ],
    "Lat pulldown": [
      "img/2262c844aa.webp",
      0
    ],
    "Chest-supported row": [
      "img/2262c844aa.webp",
      1
    ],
    "Cable row": [
      "img/2262c844aa.webp",
      2
    ],
    "Face pull": [
      "img/2262c844aa.webp",
      3
    ],
    "Biceps curl": [
      "img/2262c844aa.webp",
      4
    ],
    "Plank": [
      "img/513fded2b6.webp",
      0
    ],
    "Dead bug": [
      "img/513fded2b6.webp",
      1
    ],
    "Bird dog": [
      "img/513fded2b6.webp",
      2
    ],
    "Glute bridge": [
      "img/513fded2b6.webp",
      3
    ],
    "Glute bridges": [
      "img/513fded2b6.webp",
      3
    ],
    "Dumbbell step-up": [
      "img/513fded2b6.webp",
      4
    ],
    "Push-up": [
      "img/e47d2dda7a.webp",
      0
    ],
    "Wall push-up": [
      "img/e47d2dda7a.webp",
      1
    ],
    "Incline push-up": [
      "img/e47d2dda7a.webp",
      2
    ],
    "Dumbbell row": [
      "img/e47d2dda7a.webp",
      3
    ],
    "Dumbbell shoulder press": [
      "img/e47d2dda7a.webp",
      4
    ],
    "Barbell back squat": [
      "img/afa8d50adf.webp",
      0
    ],
    "Kettlebell goblet squat": [
      "img/afa8d50adf.webp",
      1
    ],
    "Walking lunge": [
      "img/afa8d50adf.webp",
      2
    ],
    "Walking lunges": [
      "img/afa8d50adf.webp",
      2
    ],
    "Split squat": [
      "img/afa8d50adf.webp",
      3
    ],
    "Bulgarian split squat": [
      "img/afa8d50adf.webp",
      4
    ],
    "Hammer curl": [
      "img/1899b5d20d.webp",
      0
    ],
    "Overhead triceps extension": [
      "img/1899b5d20d.webp",
      1
    ],
    "Rear delt fly": [
      "img/1899b5d20d.webp",
      2
    ],
    "Band pull-apart": [
      "img/1899b5d20d.webp",
      3
    ],
    "Band pull-aparts": [
      "img/1899b5d20d.webp",
      3
    ],
    "Machine chest fly": [
      "img/1899b5d20d.webp",
      4
    ],
    "Side plank": [
      "img/33f7f94456.webp",
      0
    ],
    "Side-lying hip abduction": [
      "img/33f7f94456.webp",
      1
    ],
    "Seated knee straightening": [
      "img/33f7f94456.webp",
      2
    ],
    "Bodyweight hip hinge": [
      "img/33f7f94456.webp",
      3
    ],
    "Farmer carry": [
      "img/33f7f94456.webp",
      4
    ],
    "Doorway chest stretch": [
      "img/806ad2d0d0.webp",
      0
    ],
    "Cross-body shoulder stretch": [
      "img/806ad2d0d0.webp",
      1
    ],
    "Triceps stretch": [
      "img/806ad2d0d0.webp",
      2
    ],
    "Child pose": [
      "img/806ad2d0d0.webp",
      3
    ],
    "Cat cow": [
      "img/806ad2d0d0.webp",
      4
    ],
    "Open-book rotation": [
      "img/c9f2a33fd1.webp",
      0
    ],
    "Hamstring stretch": [
      "img/c9f2a33fd1.webp",
      1
    ],
    "Knees to chest": [
      "img/c9f2a33fd1.webp",
      2
    ],
    "Butterfly stretch": [
      "img/c9f2a33fd1.webp",
      3
    ],
    "Standing side bend": [
      "img/c9f2a33fd1.webp",
      4
    ],
    "Front squat": [
      "img/03ee2a04a1.webp",
      0
    ],
    "Barbell Romanian deadlift": [
      "img/03ee2a04a1.webp",
      1
    ],
    "Deadlift": [
      "img/03ee2a04a1.webp",
      2
    ],
    "Kettlebell deadlift": [
      "img/03ee2a04a1.webp",
      3
    ],
    "Kettlebell swing": [
      "img/03ee2a04a1.webp",
      4
    ],
    "Seated calf raise": [
      "img/2f2be5255f.webp",
      0
    ],
    "Single-leg glute bridge": [
      "img/2f2be5255f.webp",
      1
    ],
    "Standing band leg curl": [
      "img/2f2be5255f.webp",
      2
    ],
    "Hamstring walkout": [
      "img/2f2be5255f.webp",
      3
    ],
    "Cable pull-through": [
      "img/2f2be5255f.webp",
      4
    ],
    "Barbell bench press": [
      "img/ed2cf8b407.webp",
      0
    ],
    "Incline barbell press": [
      "img/ed2cf8b407.webp",
      1
    ],
    "Dumbbell floor press": [
      "img/ed2cf8b407.webp",
      2
    ],
    "Decline push-up": [
      "img/ed2cf8b407.webp",
      3
    ],
    "Dumbbell fly": [
      "img/ed2cf8b407.webp",
      4
    ],
    "Cable crossover": [
      "img/870b0b76cc.webp",
      0
    ],
    "Standing band chest press": [
      "img/870b0b76cc.webp",
      1
    ],
    "Pull-up": [
      "img/870b0b76cc.webp",
      2
    ],
    "Chin-up": [
      "img/870b0b76cc.webp",
      3
    ],
    "Band pulldown": [
      "img/870b0b76cc.webp",
      4
    ],
    "Barbell row": [
      "img/a21599f0d7.webp",
      0
    ],
    "Kettlebell row": [
      "img/a21599f0d7.webp",
      1
    ],
    "Resistance band row": [
      "img/a21599f0d7.webp",
      2
    ],
    "Straight-arm pulldown": [
      "img/a21599f0d7.webp",
      3
    ],
    "Prone W raise": [
      "img/a21599f0d7.webp",
      4
    ],
    "Barbell overhead press": [
      "img/35a3e48694.webp",
      0
    ],
    "Kettlebell shoulder press": [
      "img/35a3e48694.webp",
      1
    ],
    "Arnold press": [
      "img/35a3e48694.webp",
      2
    ],
    "Band shoulder press": [
      "img/35a3e48694.webp",
      3
    ],
    "Pike push-up": [
      "img/35a3e48694.webp",
      4
    ],
    "Cable lateral raise": [
      "img/08d52526d3.webp",
      0
    ],
    "Band lateral raise": [
      "img/08d52526d3.webp",
      1
    ],
    "Prone T raise": [
      "img/08d52526d3.webp",
      2
    ],
    "Concentration curl": [
      "img/08d52526d3.webp",
      3
    ],
    "Barbell curl": [
      "img/08d52526d3.webp",
      4
    ],
    "Cable curl": [
      "img/a2830efc9a.webp",
      0
    ],
    "Band curl": [
      "img/a2830efc9a.webp",
      1
    ],
    "Dumbbell skull crusher": [
      "img/a2830efc9a.webp",
      2
    ],
    "Band triceps extension": [
      "img/a2830efc9a.webp",
      3
    ],
    "Bench dip": [
      "img/a2830efc9a.webp",
      4
    ],
    "Band lateral walk": [
      "img/4fcbae0891.webp",
      0
    ],
    "Wall sit": [
      "img/4fcbae0891.webp",
      1
    ],
    "Ankle rocks": [
      "img/4fcbae0891.webp",
      2
    ],
    "Lying spinal twist": [
      "img/4fcbae0891.webp",
      3
    ],
    "90/90 hip rotation": [
      "img/4fcbae0891.webp",
      4
    ],
    "Downward dog": [
      "img/eee4a44a57.webp",
      0
    ],
    "Seated chair twist": [
      "img/eee4a44a57.webp",
      1
    ],
    "Seated figure 4": [
      "img/eee4a44a57.webp",
      2
    ],
    "Chair hamstring stretch": [
      "img/eee4a44a57.webp",
      3
    ],
    "Legs up the wall": [
      "img/eee4a44a57.webp",
      4
    ],
    "Band knee extension": [
      "img/8506d328e0.webp",
      0
    ],
    "Barbell hip thrust": [
      "img/8506d328e0.webp",
      1
    ],
    "Good morning": [
      "img/8506d328e0.webp",
      2
    ],
    "Superman hold": [
      "img/8506d328e0.webp",
      3
    ],
    "Close-grip push-up": [
      "img/8506d328e0.webp",
      4
    ],
    "Crunch": [
      "img/f694efdc4d.webp",
      0
    ],
    "Bicycle crunch": [
      "img/f694efdc4d.webp",
      1
    ],
    "Reverse crunch": [
      "img/f694efdc4d.webp",
      2
    ],
    "Hollow hold": [
      "img/f694efdc4d.webp",
      3
    ],
    "Russian twist": [
      "img/f694efdc4d.webp",
      4
    ],
    "Mountain climber": [
      "img/84d989f5bd.webp",
      0
    ],
    "Hanging knee raise": [
      "img/84d989f5bd.webp",
      1
    ],
    "Cable crunch": [
      "img/84d989f5bd.webp",
      2
    ],
    "Pallof press": [
      "img/84d989f5bd.webp",
      3
    ],
    "Burpee": [
      "img/84d989f5bd.webp",
      4
    ],
    "Jump squat": [
      "img/653e4f9ee6.webp",
      0
    ],
    "Dumbbell thruster": [
      "img/653e4f9ee6.webp",
      1
    ],
    "Dumbbell clean and press": [
      "img/653e4f9ee6.webp",
      2
    ],
    "Kettlebell clean and press": [
      "img/653e4f9ee6.webp",
      3
    ],
    "Jumping jacks": [
      "img/653e4f9ee6.webp",
      4
    ],
    "Hamstring curl": [
      "img/e080592239.webp",
      0
    ],
    "Incline press": [
      "img/e080592239.webp",
      1
    ],
    "Brisk walk": [
      "img/e080592239.webp",
      2
    ],
    "Hip flexor stretch": [
      "img/e080592239.webp",
      3
    ],
    "90/90 hip stretch": [
      "img/e080592239.webp",
      4
    ],
    "Close-grip wall push-up": [
      "img/fd4aec5d05.webp",
      0
    ],
    "Prone lat pull": [
      "img/fd4aec5d05.webp",
      1
    ],
    "Reverse snow angel": [
      "img/fd4aec5d05.webp",
      2
    ],
    "Prone Y raise": [
      "img/fd4aec5d05.webp",
      3
    ],
    "Self-resisted curl": [
      "img/fd4aec5d05.webp",
      4
    ],
    "Bodyweight step-up": [
      "img/f4a718f843.webp",
      0
    ],
    "Band chest fly": [
      "img/f4a718f843.webp",
      1
    ],
    "Kettlebell carry": [
      "img/f4a718f843.webp",
      2
    ],
    "March in place": [
      "img/f4a718f843.webp",
      3
    ],
    "Easy cardio to warm up": [
      "img/f4a718f843.webp",
      4
    ],
    "Scapular push-ups": [
      "img/8c145627ce.webp",
      0
    ],
    "Good mornings (no weight)": [
      "img/8c145627ce.webp",
      1
    ],
    "Lat stretch on a rack": [
      "img/8c145627ce.webp",
      2
    ],
    "Biceps wall stretch": [
      "img/8c145627ce.webp",
      3
    ],
    "Neck side tilt": [
      "img/8c145627ce.webp",
      4
    ],
    "Shoulder rolls": [
      "img/f12cfb63d1.webp",
      0
    ],
    "Wrist and forearm stretch": [
      "img/f12cfb63d1.webp",
      1
    ],
    "Chin tuck": [
      "img/f12cfb63d1.webp",
      2
    ],
    "Upper back reach": [
      "img/f12cfb63d1.webp",
      3
    ],
    "Thread the needle": [
      "img/f12cfb63d1.webp",
      4
    ],
    "Gentle cobra": [
      "img/4b80a4cc38.webp",
      0
    ],
    "Standing hamstring reach": [
      "img/4b80a4cc38.webp",
      1
    ],
    "Bent-knee calf stretch": [
      "img/4b80a4cc38.webp",
      2
    ],
    "Wide side lunge stretch": [
      "img/4b80a4cc38.webp",
      3
    ],
    "Forward fold": [
      "img/4b80a4cc38.webp",
      4
    ],
    "Arm circles": [
      "img/1217886592.webp",
      0
    ],
    "Leg swings": [
      "img/1217886592.webp",
      1
    ],
    "Standing torso twist": [
      "img/1217886592.webp",
      2
    ],
    "Hip circles": [
      "img/1217886592.webp",
      3
    ],
    "World's greatest stretch": [
      "img/1217886592.webp",
      4
    ],
    "Ankle circles": [
      "img/70a4e28c9b.webp",
      0
    ],
    "Slow belly breathing": [
      "img/70a4e28c9b.webp",
      1
    ],
    "Happy baby": [
      "img/70a4e28c9b.webp",
      2
    ],
    "Body scan": [
      "img/70a4e28c9b.webp",
      3
    ],
    "Foam roll quads": [
      "img/70a4e28c9b.webp",
      4
    ],
    "Foam roll upper back": [
      "img/60a08a560d.webp",
      0
    ],
    "Foam roll calves": [
      "img/60a08a560d.webp",
      1
    ],
    "Foam roll glutes": [
      "img/60a08a560d.webp",
      2
    ],
    "Tai chi opening": [
      "img/60a08a560d.webp",
      3
    ],
    "Tai chi cloud hands": [
      "img/60a08a560d.webp",
      4
    ],
    "Tai chi brush knee": [
      "img/fcf24ab20a.webp",
      0
    ],
    "Single-leg balance": [
      "img/fcf24ab20a.webp",
      1
    ],
    "Pelvic tilt": [
      "img/fcf24ab20a.webp",
      2
    ],
    "Side plank (knees)": [
      "img/fcf24ab20a.webp",
      3
    ],
    "Glute bridge hold": [
      "img/513fded2b6.webp",
      3
    ]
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
