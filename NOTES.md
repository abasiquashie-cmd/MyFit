# MyFit: notes for picking up the work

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

Current version: **7.19.0**.

## Tests

See `tests/README.md`. In short:
- `node tests/run.cjs`: everything (92 tests, about 12–14 minutes). Run it in the background.
- `coachmoves.test.cjs` fails about one run in four when several tests run at once ("plan page lists and explains"); 7.16.0 does it too. Cause not found yet.
- `portions.test.cjs` fails now and then: on a small plan about 1 day in 20 lands at 111–122% of the calorie target with some coaches (14 of 294 days, the same in 7.16.0 and 7.18.0). Not fixed yet.
- `mealstyle.test.cjs` failed once in a full 7.19.0 run (the same protein two dinners in a row), then passed 8 of 8 on both 7.18.0 and 7.19.0. Cause unknown.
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
- MyFit's own 302 foods still use their own values ("Generic estimate"). 28 of 112 differ from Health Canada by 5% or more on calories. Changing them shifts recipes and meal plans, so do that as its own release.

## Groceries

- `groclist.js` (loaded last) rearranges what `shoppingView()` and its layers draw: dates, cost, aisles, then pull-downs. It moves the app's own controls and works nothing out itself. Anything it doesn't recognise goes under **More**, and if it fails the plain page stays.
- Opens on the period the person shops for (`S.cycle582`). That moves only Planner's own date, which goes back to today on leaving.
- An item's page (`priceSheet517`) also shows its meals (`basket583.meals`) and its amount. The page's own **Adjust a shopping quantity** form does the saving, so keep that form.
- Ticks are saved per range, so a tick on "This week" doesn't show on "2 weeks" (as before).

## Prompts and nudges

- `nudge.js` (loaded last) decides what asks for attention. Today has one slot above the workout card: freezer reminder, then meal or workout check-in, then **one suggestion a day** (missed training day, level-up, meal time). Coach opens one suggestion and keeps the others a tap away. Suggestions take turns.
- Add a new prompt to `suggestions()` in `nudge.js`; don't draw another card. Anything put straight into `#app` on Today is hidden by the redesign, so it won't be seen.
- **Simplifying must not remove anything.** When something is folded away, keep it reachable, and compare the buttons on every tab with `main` before releasing.
- **Pull-down menus first (owner's rule).** When a tab is cluttered, fold secondary things into a pull-down. Keep the main action and moving between sections one tap away.
- Every tab's **More** is one (`moreTop()` in `redesign.js`): closed at first, then stays as the person left it. Add rows to its `.rd-more-list`. Planner's month calendar opens from the date range, and **How you like to eat** (`mealstyle.js`) is folded unless the week is over budget.
- State is in `S.nudge714`: what was shown today, and what is resting after "Not now" (7 days).

## Still open

- **MyFit Pro server:**
  - The trainer dashboard (`pro/`) talks to a Cloudflare Worker, `myfit-pro`, whose code isn't in the repo yet. The owner plans to add it as `pro/worker.js`.
  - It then needs to store and share the new `health` section, keep the `health2` consent flag, and remove health details when consent is off.
- **Rename to "Duora"** with the Linked-D logo, once the name checks are done. Keep the `myfit-` storage keys so saved data survives.
- **French**, later. Canada is the focus.
- **Redo the tour, after the design is settled (owner's plan).** Don't shape the design around the current tour (`spotlight.js`). Until then two recorded lines still say "Dashboard", one says "More ways to log" (now **Add food**), and the Planner and More steps predate the pull-downs.
- **Simplifying pass:** more ways to make the app easier to navigate. (One nudge at a time shipped in 7.14.0, the three-choice meal swap in 7.15.0: see `swap.js`, the Add food page in 7.16.0: see `foodlog.js`, Planner meals first and the More pull-downs in 7.17.0, the grocery list first in 7.18.0.)
