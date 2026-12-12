// Preferences rank eligible dishes. Recipe eligibility stays with MyFit's diet filters.
const mealPreferences = (() => {
  const cuisines = ['Canadian-inspired','Caribbean','Mediterranean','Mexican','Italian',
    'African','Indian-inspired','Asian-inspired','Japanese','Chinese','Thai','Korean','Vietnamese','Everyday'];
  const mains = {
    'Chicken & turkey': /chicken|turkey/,
    'Fish & seafood': /salmon|tuna|fish|cod\b|shrimp|prawn|tilapia|trout|haddock/,
    'Beef & steak': /beef|steak/,
    'Beans, lentils & tofu': /bean|lentil|chickpea|tofu|tempeh|dal\b/,
    'Rice & grain bowls': /rice|quinoa|couscous|grain bowl/,
    'Pasta & noodles': /pasta|noodle|spaghetti|lasagna|penne|macaroni|ramen|udon/,
    'Salads': /salad|slaw/,
    'Wraps & sandwiches': /wrap|sandwich|burrito|taco|quesadilla|pita/,
    'Soups & stews': /soup|stew|chili|chilli|chowder/,
    'Curries': /curry|masala|butter chicken|korma/,
    'Stir-fries': /stir[ -]?fr/,
    'Potato dishes': /potato|poutine|fries/
  };
  const groups = {
    Cuisines: Object.fromEntries(cuisines.map(c=>[c.replace('-inspired',''),c])),
    Breakfast: {
      'Eggs & omelettes': /egg|omelet|frittata|shakshuka/,
      'Oats & porridge': /oat|porridge/,
      'Toast & bagels': /toast|bagel/,
      'Pancakes & waffles': /pancake|waffle/,
      'Yogurt & fruit': /yogurt|yoghurt|fruit|berr|banana|apple/,
      'Breakfast bowls': /bowl|hash/,
      'Wraps & tacos': /wrap|burrito|taco/
    },
    Lunch: mains, Dinner: mains,
    Snack: {
      'Fruit': /fruit|apple|peach|pear|banana|berr/,
      'Yogurt & cheese': /yogurt|cheese|ricotta/,
      'Nuts & nut butters': /peanut|almond|walnut|cashew/,
      'Veggies & dips': /carrot|hummus|cucumber|guacamole|tzatziki/,
      'Protein shakes': /shake|smoothie/,
      'Eggs': /egg/,
      'Toast & crackers': /toast|cracker|bagel/
    }
  };
  const names = {Cuisines:'Favourite cuisines',Snack:'Snacks'};
  const keys = Object.keys(groups);
  const chosen = (data,key) => Array.isArray(data?.[key]) ?
    Object.keys(groups[key]).filter(label=>data[key].includes(label)) : [];
  const format = (data,key) => chosen(data,key).join(', ') || 'Any';
  function controls(data,setup) {
    return '<div class="meal-pref"><h3>What do you like to eat?</h3><small>Choose as many as you like. Skip any section for more variety. Diet and allergy filters come first.</small>'+
      keys.map((key,i)=>'<details '+(setup && !i ? 'open':'')+'><summary>'+ (names[key] || key) +
        '<span>'+esc(format(data,key))+'</span></summary><div>'+
        Object.keys(groups[key]).map((label,j)=>'<label><input type="checkbox" '+
          (chosen(data,key).includes(label)?'checked ':'')+'onchange="mealPreferences.toggle(this,'+setup+','+i+','+j+')">'+esc(label)+'</label>').join('')+
      '</div></details>').join('')+
      (setup?'':'<small>Applies to new plans and suggestions. Your saved meals stay in place.</small>')+'</div>';
  }
  function toggle(input,setup,i,j) {
    const key = keys[i], label = Object.keys(groups[key])[j];
    const owner = setup ? setup596().draft : (S.prep ??= {});
    const previous = owner.likes, data = {...(previous ?? S.prep?.likes)};
    const selections = new Set(chosen(data,key));
    if (input.checked) selections.add(label);
    else selections.delete(label);
    data[key] = [...selections];
    owner.likes = data;
    if (!save()) {
      owner.likes = previous;
      input.checked = !input.checked;
      return;
    }
    input.closest('details').querySelector('summary span').textContent = format(data,key);
  }
  const drawSetup = setupHTML596;
  setupHTML596 = function() {
    const html = drawSetup.apply(this,arguments);
    const {step,draft} = setup596();
    if (step !== 4 && step !== 6) return html;
    const data = draft.likes ?? S.prep?.likes;
    if (step === 4) return html.replace('<h3>Dietary preferences</h3>', heading=>controls(data,true)+heading);
    const lines = keys.filter(k=>chosen(data,k).length).map(k=>
      '<div><b>'+(names[k]||k)+'</b> · '+esc(format(data,k))+'</div>');
    return lines.length ? html.replace('<h3>Your setup</h3>',heading=> heading+'<div class="meal-review">'+lines.join('')+'</div>') : html;
  };
  const planning = prepControls;
  prepControls = function() {
    return planning.apply(this,arguments).replace('<summary>Planning settings</summary>', heading=>heading+controls(S.prep?.likes,false));
  };
  // Expose the draft only while setup builds the first week. Failed saves leave the profile unchanged.
  let pending;
  const finish = setupFinish596;
  setupFinish596 = function() {
    pending = setup596().draft.likes;
    try { return finish.apply(this,arguments); }
    finally { pending = undefined; }
  };
  const preferences = prefs;
  prefs = function() {
    const p = preferences();
    if (pending) p.likes = pending;
    if (poolMode521 && !p.pool521 && chosen(p.likes,"Cuisines").some(c=>!["Everyday","Canadian"].includes(c))) p.pool521 = "mix";
    return p;
  };
  const score = nutritionScore;
  nutritionScore = function(recipe,totals,slot) {
    const base = score.apply(this,arguments);
    const data = pending ?? S.prep?.likes;
    if (!data || !mealTypes.includes(slot)) return base;
    const style = chosen(data,'Cuisines').some(label=>groups.Cuisines[label]===recipe[0]);
    const dish = chosen(data,slot).some(label=>groups[slot][label].test(recipe[1].toLowerCase()));
    return base + (style ? 18 : 0) + (dish ? 14 : 0);
  };
  document.head.insertAdjacentHTML('beforeend',`<style>
    .meal-pref{margin:16px 0}.meal-pref details{margin:8px 0;padding:10px;border:1px solid #89958b66;border-radius:14px}
    .meal-pref summary{cursor:pointer;font-weight:700;min-height:40px}
    .meal-pref summary span{display:block;font-size:13px;font-weight:400;margin-top:4px;opacity:.85}
    .meal-pref details>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:6px;margin-top:8px}
    .meal-pref details label{display:flex;align-items:center;gap:6px;padding:7px;min-height:44px;border:1px solid #89958b66;border-radius:10px;font-size:13px;margin:0;cursor:pointer}
    .meal-pref details label:has(:checked){border-color:#74ba32;background:#82c74124}
    .meal-pref details input[type=checkbox]{width:16px;height:16px;flex:none;margin:0}
    .meal-review{font-size:14px;line-height:1.55}
  </style>`);
  return {toggle};
})();
if (!S.setup596?.completed && [4,6].includes(S.setup596?.step)) render();
