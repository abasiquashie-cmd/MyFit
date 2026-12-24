# Rep Your World smart coach chat: setup (about 10 minutes)
1. Anthropic Console (console.anthropic.com): add prepaid credits (e.g. $10), set a monthly spend limit, create an API key. Keep it private.
2. Cloudflare dashboard > Workers & Pages > Create > Worker, name it `myfit-ai`. Paste `worker.js` in and deploy.
3. Storage & Databases > KV > Create namespace `myfit-caps`. In the Worker: Settings > Bindings > add KV namespace, variable name `CAPS`.
4. Worker Settings > Variables and Secrets: add secret `ANTHROPIC_KEY` (paste your key there, nowhere else) and text variable `ALLOWED_ORIGINS` = `https://abasiquashie-cmd.github.io`. Optional: `DAILY_PER_USER` (10), `DAILY_GLOBAL` (300).
5. In the repo, edit `voices.js`: set `ai: {server: 'https://myfit-ai.<your-subdomain>.workers.dev'}`, then bump the ?v= tag as in the PR notes.
Until step 5 the feature is hidden and the app behaves exactly as before.
