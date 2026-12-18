# MyFit tests

```
node tests/run.cjs            # everything
node tests/run.cjs --quick    # only the fast node tests (no browser)
node tests/run.cjs myday      # only files whose name contains "myday"
```

**Node tests** (`tests/*.cjs`) check the app's logic and data. They need only Node 18 or later.

**Browser tests** (`tests/browser/*.test.cjs`) open the real app on a phone-sized screen in Chromium. They walk through setup, the six tabs, food search and logging, a live workout, the Profile editor, My day and schedules, and coach reminders. Each one:
- starts its own small web server for this folder,
- sets the clock to a fixed date so results don't depend on when you run it,
- creates its test user by running the app's own setup,
- blocks all outside network traffic. Health Canada food search is answered from `tests/browser/fixtures/cnf-food.json`.

They need Playwright. To set it up once:

```
npm install --no-save playwright
npx playwright install chromium
```

Without Playwright the browser tests print "skipped" and pass, so `node tests/run.cjs` still works anywhere. When a browser test fails, it saves a screenshot as `tests/browser/failed-<name>.png`.
