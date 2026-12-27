# Rep Your World (was MyFit): notes for picking up the work

Read this first in a new session. It covers how the app is built, how to change it safely, and what is still open.

## How it's built

- **No build step.** GitHub Pages serves the repo's `main` branch as is. Editing a file and merging to `main` is the release.
- **Plain JavaScript in layers.** `index.html` loads about 90 scripts in order. `app.js` is the original app. Each later file adds or changes behaviour by wrapping a global function, e.g.:
  ```js
  var r0 = render;
  window.render = render = function () { var x = r0.apply(this, arguments); /* add things */ return x; };
  ```
  The file loaded last runs outermost. Order matters: add new layers at the end of `index.html`.
- **The redesigned tabs** (`redesign.js`, `redesign.css`) draw over the original screens. The originals stay in the page, hidden, because many buttons in the new layout press the old ones. Code that searches the page should skip elements with class `rd` (see the 7.12.1 fix in `features.js`).
- **Data** lives in `localStorage` under `myfit-` keys, in the global `S`; `save()` writes it.

## Releasing a change

Do all three every time, or phones keep the old file:
1. Bump the file's `?v=` number in **both** `index.html` and `sw.js` (the offline cache list).
2. Change the cache name in `sw.js` (`myfit-fresh-v7-<word>-<version>`).
3. Update the version on the splash screen in `index.html` (`YOUR PERSONAL FITNESS STUDIO · x.y.z`).

Current version: **7.45.0**.

7.45.0 (training that progresses, `progress745.js`, loaded last): smaller steps (`inc594` in `features.js`: +5 lb barbell, +2.5 lb dumbbells under 25 lb, 10 lb only on a leg press from 200 lb), weight holds on a low or sore check-in or a lighter day (`rec()` in the last-time layer); exercises rotate every 17 days (`CYCLE`, up to two small moves from `exerciseAlternatives`); a low check-in offers a lighter or shorter session for the next training day (`S.ease745`, card above the Today/Workout page); week 1 for brand-new lifters is 2 sets a move and about 22 minutes of lifting; first-time weighted moves show a suggested start and an "I don't know my weight" button; strength goal choices come from the person's own lifts or body weight (`aims518.strong.presets` rewritten on each render); moves that break a stated limit are swapped on the way out of `exerciseList` and single-leg moves go when a leg limit is ticked; no box jumps for brand-new lifters; the water goal scales with weight and a training day until the person types one. The spotter is a safety tip, never a lock (`livequick.js`).

7.44.0 (groceries and budget, `groceries744.js`): one grocery number everywhere, "This week's groceries: about $X of your $Y" (the food the meals use, which is what the budget fit works on; the till amount is a quiet note, not a second headline; `redesign.js` Planner card, `groclist.js` `costText`). The budget starts empty for new profiles (`prefs()` wrapper returns 0 unless `S.prep.budget` is set; profiles that already have one keep it, and 0 means no budget), with a start amount from the plan cost (rounded to $5, or $60 a person) and a "Use $X a week" button; the Planner settings box shows "Not set". Over budget: `render` wrapper runs `fitWeekToBudget516` once per week, budget, household, cuisines and diet (`S.auto744[weekStart]` holds the signature), so a household or budget change swaps in cheaper meals and chosen foods stay (fits.js). The Planner card says "I swapped in cheaper meals" from `S.budgetFit516`, and a "You shop every week / every 2 weeks" row opens the existing `cycle582` chooser. `weekfit.test` already failed before this release ("at most a few snacks from elsewhere").

7.43.0 (food that fits, `fits.js`): setup Food step and Planning settings ask "Who are you cooking for?" (`S.prep.household743` 1-6; `shoppingRecipeParts` is multiplied, so the grocery list, its cost and the budget fit cover the household; changing it in Planning settings reloads the page because a few layers cache shopping amounts) and "Foods you eat most" (`S.prep.usual743`, 22 chips, dish-name regexes in `USUAL`). Automatic plans only: `picks` offers about two matching dishes for every other when a slot has 6+ matches, `buildThemedWeekSlots` makes sure each chosen food shows up at least once, `planned` keeps a chosen dish if a later layer swaps it, `fitWeekToBudget516` puts one back if the budget fit removed the last one, and `mealPreferences.rank` counts a match so coach swaps keep it. `portions.js` step 3b tops up plans that still fall 10% short (3,300 kcal and up: bigger rice/bread side cap, dish up to 1.5x, snacks 1.8x). Measured on 5 profiles x 3 weeks: 93-101% of target, worst day 80-90%. The "1,250 of 3,300 kcal" in the persona run was what the simulated user logged, not what was planned. Cuisines already gave 100% of lunch and dinner on a plain plan; the diluted share came from 60 pre-ticked boxes, gone since 7.41.0. Not done: budget and grocery number fixes (Release 5), new recipes for rare chips (only one bannock dish).

7.42.0 (goals and health): health check adds blood sugar and low salt (`health.js`: `lowSugar742` hides sugary dishes, `lowSalt680` also from the salt answer, gentler cardio build for any health answer in `features.js` `targets()`); setup asks how you eat (Vegetarian / Pescatarian, `diet742` in the setup draft; Pescatarian is a new eating style added in `diets.js`); Include pork is ticked by default in setup (existing users unchanged); new goals Play my sport, Calm my stress, Stronger bones and joints, Stop the diet roller coaster (rows in `goalDirs518` in `app.js`, training goals in `features.js`, mapped in fitfix/coachpick/orientation-targets/goalmix); Run a distance plans real run days (`runWeek` in `features.js`: long run grows at most 15% a week, easier every 4th week, race week); Sport goal keeps heavy legs off game days (`sportFix`, data `S.sport742`, box in `goals742.js`); Québécois cuisine (`quebec.js`, 12 recipes with detailed steps). Known and left alone: now and then lunch and dinner come out as the same dish on one day (the layers that reshape the week can end that way; a last-look guard on `planned()` was tried and made the app and tests slow and unstable). `weekfit.js` `note()` now compares the fit signature fresh (a cached "no" could hide the over-budget note). The tests `livequick`, `proteinfit`, `weekfit` and `workout` are sensitive to timing or to the size of the recipe list: adding any recipe or script can flip them, so check them after adding recipes. French is on hold.

7.41.0 (setup that listens): setup starts blank (sex, where you train, training experience must be chosen; Home / Home gym presets; 3 days, 40 min), Look is the last step (looks.js), Maya's notes stay one line behind More, tour skip is remembered, cardio and warm-ups follow the gear (`gearOk` in features.js; new gear boxes Cardio machine and Pool access), My Gym saves by itself (`setupfix.js`). Known and left alone: coach "Priya" can clash with a user named Priya in messages; rare breakfast flip on reload.

## Tests

See `tests/README.md`. In short:
- `node tests/run.cjs`: everything (120 tests, about 12–14 minutes). Run it in the background.
- **Saved data has to pass `validState()` in `app.js` or the app opens an empty profile and turns saving off.** 7.35.0 let people pick 2 training days and that rule still said 3 to 6, so they were locked out (fixed in 7.37.1; their data was never overwritten and loads again). When a new choice changes a value that rule checks, change the rule too. Every browser test now ends by checking its own saved data against it (`helpers.cjs`; set `t.broken` when a test saves bad data on purpose).
- **`app.js` draws the page once before the later files load.** If that first draw throws, the rest of `app.js` never runs and the app stays broken on every open. 7.34.0 added setup step 7 in `kitchen.js`, so closing the app on that step broke it (fixed in 7.37.1). Anything `app.js` reads from saved data has to cope with values only a later file understands; `setupreopen.test.cjs` reopens the app on every setup step.
- `frontdesk.test.cjs` failed once in the full 7.37.0 run (the tap on Skip the tour timed out), then passed 9 of 9 repeats and with the browser slowed 4 and 8 times. Cause not found.
- `coachmoves.test.cjs` fails about one run in four when several tests run at once ("plan page lists and explains"); 7.16.0 does it too. Cause not found yet.
- `portions.test.cjs` was unsteady until 7.24.1: on small plans about 1 day in 20 was 111–122% of the calorie target, because fixed portions were only shrunk from 30% over their share. Now from 10% over; every snack can shrink to about a third of the recipe; a light breakfast on a small plan can get one slice of toast (`portions.js`, steps 2 and 3). Measured on 378 small-plan days: 94–105% of calories; protein about 88% of target (93% before, from the bigger portions). `redesign-workout` ("every exercise listed") failed 1 run in 8 on 7.24.0.
- `meals.test.cjs` failed once in five runs of 7.20.0 (one day with the same dish twice) and once in four of 7.19.0 (a different check). 448 days in each version showed no repeats, so it is rare. Cause unknown.
- `mealstyle.test.cjs` can fail on back-to-back proteins in a Balanced week (once in 42 runs of 7.19.0). Cause unknown.
- `foodlearn.test.cjs` failed 2 of 37 runs on 7.20.0 (a turned-down dish still planned), 0 of 34 on 7.19.0. Too few to say it is new. Likely cause, not confirmed: `choose()` in `foodhabits.js` keeps the dish when no replacement is close enough in calories and cost.
- `weekfit`, `lookup`, `meals`, `quickswap` and `coachfood` were explained and fixed in 7.29.1. `weekfit` failed once more in 7.31.2: the planner may use another cuisine rather than the same dish three times in a week (`times(cur) >= 3` in `weekfit.js`), so 1 or 2 meals can be off on a tight budget with two cuisines. The test now allows that.
- `node tests/browser/<name>.test.cjs`: one browser test.
- To wipe saved data between profiles in a test, use `await t.reset()`, not `localStorage.clear()`.
- When the machine is busy (for example while the full suite runs), browser tests can time out. Rerun a failure on its own before treating it as a real bug.
- Delete `tests/browser/failed-*.png` before committing.

## Coaches and food (the newest work)

- Seven coach styles, from `coachMethod730.style()`: 0 Beast, 1 Drill Sergeant, 2 Athlete, 3 Scientist, 4 Personal Trainer, 5 Cheerleader, 6 Zen.
- **Workouts:**
  - `coachmethod.js`: each coach's training method.
  - `coachmoves.js`: each coach's exercises.
  - `coachplan.js`: the "Read your plan" page.
  - `growth.js` and `adapt.js`: the plan adapts as the person logs.
- **Food:**
  - `coachfood.js`: the coach's approach, explained.
  - `foodhabits.js`: coach habits and swaps in the meal plan.
  - `foodlearn.js`: learns from logged swaps and skips.
  - `foodtrend.js`: calories follow the weight trend, plus protein tracking.
- Meal plan order, innermost first: the planner, then `variety.js` (each dish a week apart, about twice a month), then `weekfit.js` (budget and cuisines), then the coach layers above. `weekMap()` in `foodhabits.js` sees the plan as shown, so it also makes the last check that a meal doesn't come back within 7 days, or more than about twice in four weeks (7.16.1). While layers underneath work out a meal, `planned()` gives them the plan without coach swaps, so the plan does not move between two looks.

## Adding food

- `foodlog.js` + `foodlog.css` draw one Add food page (`foodPage === 'Log'`) with steps: add, photo, barcode, label, review, done. It **moves** the app's own controls (`#mealtext`, `#lookupResults`, the photo and barcode tools, `#draft`) into the new layout; it doesn't replace them. Parts with no place wait in the hidden `#flStore`.
- `foodlog716.open()` starts adding. `foodOpen('Log')` with foods already in `draft` opens "Check and log", so recipes and saved meals land on the review.
- Describing a meal **adds to** `draft` (it used to replace it). `slot58` is the meal being logged, `#date` the day.
- "Eaten before" comes from `S.meals` for the last 90 days, usual foods for this meal first. Nothing new is stored.

## Food values

- `cnf.js` (loaded last) + `cnf.1.json`: Health Canada's Canadian Nutrient File (2015), 5,690 foods with calories, protein, carbs, fat, fibre and servings, as published. Kept on the phone with the app (170 KB compressed), so search works offline. It answers the app's own `cnf()`; if the file is missing the app goes online as before. A new file needs a new number in its name.
- Typed foods: `LIST` in `cnf.js` says which Health Canada food a name means. Choose each match by hand: automatic matching is what made "duck" find duck sauce. Foods not in `LIST` use MyFit's own list, then USDA (`foods-world.1.json`), which is mostly dishes.
- `amounts()` rewrites "150g", "250 ml", "1 lb", "2 apples" and "7 almonds" before `parse()` reads them.
- `foodvalues.js` (loaded after `plant.js`) sets 241 of MyFit's own 302 foods to Health Canada values, by code. The other 61 keep their estimate: mostly home dishes the file does not have (jerk chicken, perogies, pho), plus firm tofu (the file only has soft raw tofu, half the protein) and salt beef (the published fat does not add up). A new food added by a later file is not covered: add it here with its code.
- Meal prep (7.20.0, `foodhabits.js`): when the coach swaps a batch's dish, the whole batch gets the same replacement. Before, each day got its own.
- Changing a food's values makes the coaches' meal suggestions reshuffle, because dishes are scored on calories and protein. Meals the person picked or logged don't move.

## Maya's tour (7.32.0, own plan 7.33.0)

- `spotlight.js` holds the whole script: seven chapters, 76 lines: the six tabs in bar order, with "Your own plan" after Coach (going without a coach and building a schedule), each with the page it stands on, what it lights up and what a tap does. The wording is the owner's tour script doc: change both together.
- Body focus is explained in setup only, never in the tour (owner's decision). People who set up earlier get one card on Today for one day (`focus:map` in `nudge.js`).
- Filling in the kitchen is explained in setup too; the tour only shows where My kitchen is (7.34.0).
- **It runs on a copy of `S`** (`practice()` / `handBack()`), and nothing is written to the phone or sent to a trainer while `#mt-root` is on the page. So the lines can use real buttons. A new global that a tour step changes must be added to `kept`.
- The lines light up real things by selector. After a layout change run `tour.test.cjs`: it checks that every line finds the real thing on a training day and on a late rest day on a small phone. Only the spotter line, and training or meal buttons that are not there that day, may use an example card.
- After setup it starts in a `setTimeout`, on purpose: files loaded after `spotlight.js` still save health answers, goals and meal times when setup finishes, and those must land in the real `S`, not the copy.
- **Your own plan** (chapter 5): its lines run as someone On my own. `solo(true)` takes a second copy of the practice data and changes who plans on that; `solo(false)` goes back, so Planner and the Front Desk show the person's own setup again. Always call `monthplan650.leave()` before closing a pop-up there (closing a half-made week reopens the month) and `self543.sync()` after swapping `S` (day names live outside it). `ownplan.test.cjs` checks both. People with a coach get a skip button; the quick look shows them one line, and people On my own the main steps.
- **Recommending the tour (7.33.0):** the first screen marks the full tour as recommended, skipping asks once, and Today shows one "From Maya" card on a later day to anyone who hasn't seen it to the end (`tourCard()` in `nudge.js`, also for people On my own). `myfit-tour` (a profile preference, not in `S`) holds `done` or the day it was last left; it is written after `handBack()`, because nothing is saved while the tour runs.
- **Recordings:** `takes` in `spotlight.js` is null, so the tour is words only. To add sound: `voice/tour4/0.mp3` to `6.mp3`, and in `takes` the second each line starts. In setup, `unrecorded` in `tour.js` lists the lines without a recording: they show open on screen and nothing is played. Take a name out when its recording is in `voice/Maya-Secretary`. A phone keeps a clip after it first plays, so give a replaced recording a new file name.

## Groceries

- `groclist.js` (loaded last) rearranges what `shoppingView()` and its layers draw: dates, cost, aisles, then pull-downs. It moves the app's own controls and works nothing out itself. Anything it doesn't recognise goes under **More**, and if it fails the plain page stays.
- Guided stretches (7.26.0, in `features.js`, `stTick` and friends): each move runs ready, go, and for two-sided moves switch, go. Ready is 10 s, 15 s when the person has to get down, get up or go to a wall (the `F`, `W`, `O` flags in `SM`); switching sides is 5 s, 8 s on the floor. `routineMin` and the workout length still count the moves only, not the breaks. Timed moves in the live workout get 10 s to get ready (was 5).
- Short workouts (7.28.0, `shortday.js`, loads last): under 40 minutes, and with the "20-min option", the warm-up and stretch are their first three moves and the lifting is cut to what's left. `fuller539.limit()` is the time the person has. From 40 minutes nothing changes.
- Rest timer (7.31.2): the last 3 seconds of a rest beep, then a "go" beep, the same sounds as the stretches (`livequick.js`, `restTick`). It stays quiet after a skip, during a timed hold or stretch, when all sets are done, and when the phone wakes after the rest ended. Phones only allow sound after a tap, so every tap in a live workout gets the sound ready (`timer551._t.prime`). The coach's "last reps" voice cue waits about a second so it doesn't talk over the beep. Browsers can't beep while the phone is locked.
- Coach tab (7.31.2): the name and photo come from `character58()` and `avatarArt()`, not from the old coach card, which is built a moment later.
- Speed (7.31.1): never use a caught error for something normal, like answers that aren't saved yet, in code that planning calls (`targets()` and below). A throw records the whole stack, and planning makes thousands: **Plan my 2 weeks** froze for about 16 seconds for anyone with no health-check answers (`care.js`). Look before reading instead. It showed up as `groclist` failing only on a busy computer.
- First screen (7.31.0): the last file in `index.html` (`allergy.js`) ends with one more draw, so Today opens with the real plan. A new last layer must keep that at its end; `opening.test.cjs` checks it.
- New goal, clean start (7.27.0 `fitfix.js`, 7.30.1 `foodtrend.js`): anything that changes calories must be tied to the goal it was made for (`S.foodtrend712.dir`), or be cleared in `cleanGoal`. Only weigh-ins since the goal changed count for the trend.
- Session length (7.30.0, `shortday.js` `fitLong`): the time chosen is the time shown, at most 3 minutes over. Any layer that adds sets or moves loads before `shortday.js`, so it has the last word. Main lift, power move, focus areas (`bodyFocus700.isFocus`), core and balance work, sets the coach added, and what a day or coach is known for are cut last. A back day keeps a row. The Beast's extra sets fit because small moves rest 60 seconds (`dense`). Lighter weeks use about a fifth less time. No length chosen and own workouts are untouched.
- Speed (7.32.0, `allergy.js`): a replacement meal looks at the 6 days before it, which may need replacements too. Without remembering answers (`memo`, dropped on every save) that doubles with each day: ticking milk, eggs and wheat froze Planner for over 45 seconds. `allergyspeed.test.cjs` checks it. If a test only fails now and then with a time-out or a closed browser, look for a freeze like this before blaming the test.
- Allergies (7.29.1, `allergy.js`, loads last): any remembered swap (`S.habit710`, pins) or a saved week must be checked with `recipeAllowed` before it's shown again, and `planned()` has a final check. A new recipe with a prepared food whose name hides an allergen needs adding to `MORE`. An ordinary dish in a treat slot follows cuisines and repeats like any other meal; only `HEAVY` dishes are treats.
- Unsteady tests: find the cause before calling one unsteady. Three hid real bugs (See all exercises, allergies, cuisines).
- Short workouts and goals (7.29.0, `shortday.js`): the 20-min option (first time, and the third in a week) and saving a session under 40 minutes show what it means for the main goal (`GOAL`). `hard()` = harder short sessions for 1+ years of training: shorter rests after the main lift and +1 effort, never past the usual caps. Off for anyone who needs care, under 18, movement limits, a poor check-in, a lighter week, the Zen Coach, or no workout in the last two weeks. Workouts people planned themselves are never cut.
- Add food (7.28.0): the Food tab's second shortcut is By hand; Barcode is last in Add food. The person expects the scanner to be used less.
- Before the pilot (7.27.0):
  - A routine's minutes (`routineMin`, `c537x.min`) include getting into position and changing sides. Never write "5 min" by hand. `fuller539.extras(day)` is moves only, for planning; `extras(day, true)` is what people see.
  - A new main goal clears the old pace, the weekly trim and lower goals that pull the other way (`cleanGoal` in `fitfix.js`).
  - The kitchen subtracts the foods that were logged (`meal.items`), never the plan's. `seen` lists meals logged before an amount was set; `S.kitchenBuys727` is what each tick added.
  - `eaten.js` (loads last) keeps the logged recipe's name on the meal (`rx`), so later plan changes can't rename it.
  - Any new choice on a profile field must also be allowed in `validState` (`app.js`). If it isn't, saved data can't be opened: "Extra active" (1.9) did that until 7.27.0.
- Barbell plates (7.26.0, `livequick.js`): on moves whose library equipment is a barbell or trap bar, tapping a plate adds it to both sides of a 45 lb bar. `needsWeight(name)` lists what can't be done at 0 lb: there 0 is never "Bodyweight" and a set can't be logged without a weight.
- Live workout with quick taps (7.25.0, `livequick.js`, loads last): rearranges `.wo-live` and still saves through `entrySave`/`entryCommit`, so `#entryLoad`, `#entryReps` and `#entryEffort` must stay in the page (reps sit under Other). Tapping a rep number logs the set; the next exercise opens 1.5 s after the last one. **Two efforts are kept apart:** `aim` is what the coach asked for (`liveQuick725.aim`), `effort` is how it felt. `auto: 1` means nobody answered "How did that set feel?" and the effort was worked out from the reps. Progression (`features.js` target, `adapt.js`) must never count a set that only met its `aim` as a grind, or demanding coaches would hold the weights back. A push (`push: true`, the coach's own words in `PUSH`) needs room: never for anyone `careful()`, on a lighter week, a light/recover/pain check-in, after a hard set or a tough last session, never above the method's `MOST`, and effort 9 only on the last set of an exercise. Warm-ups get `liveQuick725.warm`, effort 2 to 5. **Spotter (the owner's rule, free weights only, `liveQuick725.free`: barbell, dumbbells, kettlebell, EZ-bar, trap bar):** recommended on every heavy set (effort 8, or 6 reps and under), and from effort 9 up a set can't be logged until "I have a spotter for this set" is checked, each set, for everyone, typed efforts and "All sets done" included. "No spotter? Stay at effort 8" is the way on for people training alone. "On my own" gets no coach line, `aim` or `auto`.
- Protein on short days (7.24.2, `proteinfit.js`, after `weeklimit.js`): a day planned under 95% of its protein gets a higher-protein snack; still under 90%, breakfast too. Same calories, diet, weekly limits and budget; own picks, favourites, treats and Strict are left alone. Same profiles before and after (1,500 kcal): 89% to 94% of target, days under 85% from 34% to 15%, about 40 cents more a day; on a $60 budget 87% to 89% at no extra cost.
- Produce amounts (7.21.0): one meal has at most 2 potatoes, 2 carrots or 1 banana unless the recipe itself uses more (`CAP` in `portions.js`), and `weeklimit.js` swaps a dish when a week would pass 12 potatoes, 12 carrots or 8 bananas. Own picks, treats and the Strict style are left alone; when nothing fits, the meal stays. Measured over 32 weeks: the most in a week went from 22 potatoes, 22 carrots and 21 bananas to 12, 9 and 10; calories 99.2% to 98.4% of target, protein 113.7% to 112.8%.
- `bags.js` (7.21.0, loaded last): potatoes, onions and carrots are listed and priced by the bag or loose, whichever costs less. Statistics Canada's figures for these are bag prices; the loose prices are in the file. A saved price for a bag wins.
- A ticked food keeps its tick while what was bought covers the shop, even if the same food is needed on days before it (7.20.0, `shoppingBag` in `basket.js`).
- Opens on the period the person shops for (`S.cycle582`). That moves only Planner's own date, which goes back to today on leaving.
- An item's page (`priceSheet517`) also shows its meals (`basket583.meals`) and its amount. The page's own **Adjust a shopping quantity** form does the saving, so keep that form.
- Ticks are saved per range, so a tick on "This week" doesn't show on "2 weeks" (as before).

## What's at home (7.34.0)

- `kitchen.js` holds the setup step "What's in your kitchen?" (step id 7 in `orientationOrder`, between food and the coach), the page where people tap what they have, the coach's planning around it, and "You have 5 of 7 ingredients". `basket.js` still owns the stock (`S.kitchen582`) and the list.
- **How amounts and prices are worked out is the owner's to change, not ours.** The list only subtracts what's at home, this week as well as next, and leaves a food off when it's short by less than about a third of one meal. A ticked food stays on the list, ticked. **I need it** puts one back.
- `stockFor(day)` is what will be left that morning: less logged meals, and less planned meals nobody logged, so old food can't pile up on paper and shorten the list. For the list, fresh food past its days doesn't count.
- The first list starts the day someone joined (`S.joined734`, else the day setup finished): earlier days need nothing.
- Amounts are a little, some or plenty: about 2, 4 or 8 meals of `per(food)` grams. Exact grams are still possible in My kitchen.
- The coach's choice is made once per week and kept in `S.kitWeeks734`, so meals don't move while someone shops. It is made again when the kitchen is filled in or the coach changes; when the week under it changes, only the meals that changed. Own picks, logged meals, treats, favourites and the Strict style are left alone. People who used the app before are asked first (**Yes, use what I have** / **Keep my meals**).
- Measured on eight coach and diet setups with 16 foods at home, over 18 days: 92 to 100% of the value of that food gets used, up from 45 to 87%, with the same calories and protein and at least as many different dishes. Vegetarian and vegan plans can only use the part that fits them.

## The measure fits the move (7.37.0)

- The owner's rule: the measure has to fit the move. A box jump gets harder with a higher box, not with weight.
- `boxjump.js` decides which names count (box or depth jump/hop), the box heights (12, 16, 20, 24, 30 in), the next box up or down, and warm-up jumps. A saved set (and a warm-up) keeps `height` in inches with `load: 0`, so inches never count as pounds. On screen `#entryLoad` holds the height; `boxSets()` in `app.js` turns it into `height` when it's saved. `boxSets()` calls `measure737.save()`.
- The target (`jump()` in the lasttime part of `features.js`) never asks for more reps. It goes one box up after two sessions with every rep made and nothing hard, or one that felt easy, and to a lower box on a tired day or after a break. Coaches stop at 20 in for beginners and anyone who needs care, 30 in for the rest. No last-set push. Jumps saved before 7.37.0 have no height, so they count as history but not as a target.
- `movemeasure.js` covers the other two. **Load `boxjump.js` and `movemeasure.js` before `app.js`**: the first render already reads the history through them.
  - Sled push, pull or drag: a set keeps `dist` (metres) with `reps: 1`. Progress is 10 lb more over the plan's distance, never a longer push. 0 is an empty sled.
  - Assisted pull-up, chin-up or dip: a set keeps `assist` (lb of help) with `load: 0`. Less help is progress: 10 lb less at a time, 5 lb from 40 down, then none. Tired days, breaks and warm-ups get **more** help. The report compares body weight minus the help.
  - `measure737.save()` turns what's on screen into those fields. `read()` does the same for older sets (an old sled number was metres, an old weight on the machine was help) without changing what's stored; `workoutHistory()` already goes through it. Show a set with `measure737.line()`.
  - Adding a move with its own measure? Look for every place that says "more", "heavier" or "reps": targets, warm-ups, comeback days, badges, records, recap, coach voice, report, plan text.
- `liveQuick725.body(name)`: library moves with no equipment start at 0 added weight, so one tap logs them. Lunges and calf raises are left out, because many people hold dumbbells.
- **Log a past workout** was invisible: the redesigned Workout tab (since 5.96–6.x) hides everything outside `.rd`, and the form is outside it. It's now a page of its own (`rd-on-past`), lists the whole week's exercises plus anything logged before, and Done logging goes back to today. A button that exists isn't a button that works: tap it and look.

## Meet your coach (7.36.0)
- `meetcoach.js`. Tapping a coach (setup's row, "Choose …" on the recommended card, or a person's photo on the Change coach page) opens one window: photo, "✓ Selected", who they are, how they train, how they eat, and a pull-down with recovery and progress.
- **Voice:** it plays recordings that were already in the app but never used in setup: `voice/<Coach>/orientation-<name>-01-intro`, `-02-training-philosophy`, `-03-nutrition-philosophy` (about 30 to 45 seconds). It starts by itself in setup unless Maya's voice is off; tapping a part plays from there; closing the window stops it.
- **The words** (`ABOUT`) are a summary of the recording and of `coachrules.js` / `coachfood.js`, not a transcript. If a coach is re-recorded or their rules change, update them together.
- Setup only says Selected after a real tap (`draft.met736`); before that it says "Your coach unless you choose another" (Carlos is the default).
- "Change coach or look" from the Front Desk used to land on Coach with the picker still closed inside Manage coach. `openCoachAppearance` now opens it and scrolls to it.
- Test: `meetcoach`.

## Looks (7.38.0)
People choose how the app looks: Original, or one of 33 looks with their own photo, lettering and progress meter, from the owner's own catalogue.

- **Looks with a photo** (from the 34-look catalogue; the owner sent the photos): Sports (Boxing, Ice Hockey, Skateboarding, Basketball, Soccer, Football, MMA, Baseball, Cricket), Music (Boom Bap, Trap, Garage Rock, Arena Rock, Roots Reggae, Dub, Quiet Storm, Neo-Soul, House, Techno, Honky-Tonk, Americana), Lifestyle (Night Shift, Home Base, Trailhead, On the Road, Slow Sunday), Places and styles (Prairie Mornings, City Nights, Y2K, '70s Print, Denim, Brushed Steel, Terrazzo). Skateboarding (`skate`), Soccer, Football, Denim and Brushed Steel (`steel`) came in 7.39.0.
  - Streetwear, the last look in the catalogue, is left out: the owner could not find its photo and decided to skip it (December 26). Don't ask for it again. Its meter is still in `themes.js`, unused. To add a look: add `img/look-<id>.<hash>.webp` (1000 wide) and `img/look-<id>-s.<hash>.webp` (340×170), a line in `LOOKS` (`skins.js`), one in `SMALL` (`themes.js`) and a `[data-look="<id>"]` line at the top of `themes.css`. The hash is the first 10 characters of the file's SHA-256; the test checks it, because phones keep these files for good.
  - `LOOKS` flags: `light` (a light page), `chrome` (dark top and tab bars on a light page), `nav` (only the tab bar), `split` (the photo sits beside the words instead of behind them), `paper` (the workout card itself is light).
  - **Rule: every button keeps its place and its job in every look; only the drawing changes.** `themes.test.cjs` compares the buttons on a training, cardio and rest day.
  - A meter (`METERS` in `themes.js`) must cope with any day: 1 to 40 sets, more done than planned, cardio, rest, and a 320-pixel phone.
  - Headings read `var(--title738, "MyFit Title")`; the logo keeps its own font. Fonts must be free to use (SIL OFL) and are listed in `fonts/README.md`. A phone only downloads the photo and lettering of the look it uses.
  - Words over photos were measured on the picture itself (320 and 390 wide, long workout names): 4.5:1, large headings 3:1. `--th-k1` and `--th-k2` set how far the dark fade reaches.
- Also in 7.38.0: on Front Desk the icon on Goals & targets and the name of the Progress details row depended on which layer ran first, so about one opening in four looked different. `visuals.js` and `polish.js` now find those rows wherever `redesign.js` has put them.
- Six looks that were colours only (Studio Noir, Redline, Indigo Wash, Alpine Air, Varsity Club, Daybreak) were made first and taken out before release, at the owner's request.
- **Colour alone must not move anything.** `looks.test.cjs` adds a dark and a light look of its own that only change colours, and compares every box and word on every tab with the Original.

- **Never write a plain colour in the app's files.** Every colour is `var(--k-a5ef91,#a5ef91)`: the name is the original colour, and so is the fallback. Write new code with plain colours, then run `node tools/skin-colours.cjs`: it converts them and updates the list in `skins.js`. `--check` only reports. The test fails if a plain colour is left. `KEEP` in that file lists what must not change: the body map, the printed report, camera drawing, dark screens behind windows.
- **Original sets nothing.** With no look chosen every fallback applies, so the app is drawn exactly as before (checked picture by picture over 60 screens).
- `skins.js` loads first, before any stylesheet. A look is 4 colours (page, card, main, water); `painter` works out every other one, keeping greys in their place between page and words. Amber and red stay amber and red.
- **Words on photos** (`.rd-hero`, `.rd-today-wo`, `.lu-wo`) stay light on dark in light looks: those areas use the look's `night` colours. A new area with words on a photo has to be added to `nights` in `skins.js`, and a new colour variable set on `:root` or `#app` to `OWN`.
- `--s-` names are shadows. Maya's welcome photo (`.arrival`) is the same in every look.
- `looks.js`: the choice is setup step 8, shown second, straight after the welcome ("Let’s start creating your world. Which look suits you best?"), then **Front Desk → App and data → App look**, and Settings. Saved per profile in `S.look738`; `myfit-look-v1` keeps a copy so the app opens in the right colours. People who joined before it get one card on Today (`look` in `nudge.js`).
- After adding a look, open every tab in it and measure the text (4.5:1). The list is grouped in pull-downs; the group of the look in use opens first.

## Training days and hours (7.35.0)

- `traindays.js` loads right after `app.js`, so every other layer builds on the week it returns. `S.profile.trainDays` holds the days people picked (0 = Monday, 2 to 6 of them); `S.profile.days` stays the number. If the two disagree, the number wins and the old fixed week is used, which is also what someone who never picked keeps.
- Strength and cardio go only on picked days. When the goal needs fewer strength days than were picked, the ones with the most rest between them lift. Full body is never planned two days running: back-to-back days split the body instead.
- Changing days doesn't rewrite the past: `traindays735.typeOn(date)` is the week as it was, and nothing counts as missed before someone joined or changed their days.
- Different hours at the weekend or on days off are the `off` schedule in `S.rhythm58.sched5925` (`myday.js`). Setup asks for them now. Times nobody touched are suggestions from the usual day; night shifts and a third set are added in My day. For another day's times use `myday5925.on(date)`, not `rhythm()`, which is today's.
- People who set up before this get one card on Today ("Do your training days suit you?").

## Prompts and nudges

- `nudge.js` (loaded last) decides what asks for attention. Today has one slot above the workout card: freezer reminder, then meal or workout check-in, then **one suggestion a day** (missed training day, level-up, meal time). Coach opens one suggestion and keeps the others a tap away. Suggestions take turns.
- Add a new prompt to `suggestions()` in `nudge.js`; don't draw another card. Anything put straight into `#app` on Today is hidden by the redesign, so it won't be seen.
- **Simplifying must not remove anything.** When something is folded away, keep it reachable, and compare the buttons on every tab with `main` before releasing.
- **Pull-down menus first (owner's rule).** When a tab is cluttered, fold secondary things into a pull-down. Keep the main action and moving between sections one tap away.
- Coach tab (7.22.0, `redesign.js`): Talk, today's briefing and the daily check-in first, suggestions above the check-in, then pull-downs **Your plan** (summary, Read your plan, Program), **This week** (bars, Weekly review, Progress) and **More**. `foldTop(key, title, hint)` makes a named pull-down, and `foldHint` changes its small line.
- Meal times (7.24.0, `myday.js` `derive`): training within 90 minutes of waking puts breakfast after the workout; people up from 3:00 to 7:00 have lunch around noon. **The person picks every meal time**: picks are kept in `own7240` ({slot: 'HH:MM'}) and never moved; meals not picked are only suggestions, fitted around the picks (`place`). Setup and My day show all the times; times guessed before 7.24.0 are asked about once on Today (`ask`). `nextMeal522` now follows the person's meal times.
- **Front Desk (7.33.0)** is the name people see on the last tab; inside the code it is still `tab === 'Profile'`, so saved data and links keep working. The person's **Profile** is the first card on it. In words for people, write "at the Front Desk" or "Front Desk → My plan → My day", never "in Profile" (`frontdesk.test.cjs` looks for leftovers).
- The page (7.23.0): You card, weight and Goals & targets first, then pull-downs **My progress**, **My plan** and **App and data**. `layout-ui.js` marks each block with `data-lu-pane`, and `foldProfile()` in `redesign.js` moves it into its pull-down; it runs after every change, so it must change nothing once all is in place. Coach reminders, the music button, the coach and trainer icons, About, the safety guide and update checks are only in Settings; their old blocks stay in the page, hidden, because other layers look for them.
- Every tab's **More** is one (`moreTop()` in `redesign.js`): closed at first, then stays as the person left it. Add rows to its `.rd-more-list`. Planner's month calendar opens from the date range, and **How you like to eat** (`mealstyle.js`) is folded unless the week is over budget.
- State is in `S.nudge714`: what was shown today, and what is resting after "Not now" (7 days).

## Still open

- **MyFit Pro server:**
  - The trainer dashboard (`pro/`) talks to a Cloudflare Worker, `myfit-pro`, whose code isn't in the repo yet. The owner plans to add it as `pro/worker.js`.
  - It then needs to store and share the new `health` section, keep the `health2` consent flag, and remove health details when consent is off.
- **Name (7.31.0): the app is "Rep Your World", short name "RYW" under the phone icon.** The owner chose it over Duora and did the name check. Emblem without letters for icons (`icon-ryw-*.png`, `brand-mark.webp`), full name everywhere else, the app's own colours. Kept on purpose: the web address, the repo name, the `myfit-` storage and backup keys and the manifest `id` (changing any of these loses people's saved data), and "MyFit" in code comments and the `MyFit Title` font name. Still open:
  - Recordings that say "MyFit" (Maya's welcome, and the unused clips in `voice/Maya-Secretary` and `voice/tour3`): none is played since 7.32.0.
  - Exercise photos (7.31.1): "MyFit" is off 31 photos and shoe logos are off 33, 55 files in all. A changed photo always gets a new file name (its content code), because phones keep the old one. The 55 old files stay in `img/` for people still on 7.31.0 or older; nothing points to them now, so a later release can delete them. New exercise photos must have no names or brand logos on them.
  - `ai/worker.js` has the new name, but the live chat Worker only changes when the owner redeploys it.
  - iPhones may keep the old icon and name until the app is removed and added again. Back up first: removing it can erase saved data.
  - A transparent and a vector logo, before any printing.
- **French**, later. Canada is the focus.
- **Record Maya's new lines (the owner picks the voice first).** Built silent in 7.32.0: see "Maya's tour". 15 recordings: seven chapters of the tour, seven setup lines (the kitchen step is new in 7.34.0) and the line after skipping setup. The owner has a recording sheet (a private doc, words identical to 7.36.0) and will upload the MP3s to `voice/` on the working branch. If any line changes, update the app, the tour script and the sheet together.
  - Their names and where they go: `setup-1-welcome` → `voice/Maya-Secretary/tour-01-welcome`, `setup-2-profile` → `tour-03-about-you`, `setup-3-goals` → `tour-04-goals`, `setup-4-gym-and-day` → `tour-05-safety-gym`, `setup-5-food` → `tour-06-food`, `setup-6-kitchen` → `tour-08-kitchen` (new name; `tour-08-coach-chosen` is an old clip), `setup-7-coach` → `tour-07-meet-coaches`, `skip-setup` → `tour-17-skip`. `tour-1-today` to `tour-7-front-desk` → `voice/tour4/0.mp3` to `6.mp3`. A chapter may come in halves (`tour-5a`, `tour-5b`): join them.
  - Then: even out the loudness, find the one-second gaps to fill in `takes` (one start time per line; the last Front Desk line is the coach's own clip), and empty `unrecorded`. Phones keep a clip after it first plays, so check that a changed file under an old name is fetched again.
- **Simplifying pass:** more ways to make the app easier to navigate. (One nudge at a time shipped in 7.14.0, the three-choice meal swap in 7.15.0: see `swap.js`, the Add food page in 7.16.0: see `foodlog.js`, Planner meals first and the More pull-downs in 7.17.0, the grocery list first in 7.18.0, the Coach tab in 7.22.0, Profile in 7.23.0.)
