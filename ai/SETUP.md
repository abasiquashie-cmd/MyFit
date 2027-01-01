# Rep Your World smart coach chat: setup (about 10 minutes)
1. Anthropic Console (console.anthropic.com): add prepaid credits (e.g. $10), set a monthly spend limit, create an API key. Keep it private.
2. Cloudflare dashboard > Workers & Pages > Create > Worker, name it `myfit-ai`. Paste `worker.js` in and deploy.
3. Storage & Databases > KV > Create namespace `myfit-caps`. In the Worker: Settings > Bindings > add KV namespace, variable name `CAPS`.
4. Worker Settings > Variables and Secrets: add secret `ANTHROPIC_KEY` (paste your key there, nowhere else) and text variable `ALLOWED_ORIGINS` = `https://abasiquashie-cmd.github.io`. Optional: `DAILY_PER_USER` (10), `DAILY_GLOBAL` (300).
5. In the repo, edit `voices.js`: set `ai: {server: 'https://myfit-ai.<your-subdomain>.workers.dev'}`, then bump the ?v= tag as in the PR notes.
Until step 5 the feature is hidden and the app behaves exactly as before.

## Updating the code later (about 3 minutes)
1. Cloudflare dashboard > Workers & Pages > `myfit-ai` > Edit code.
2. Select all of the old code, delete it, and paste all of `ai/worker.js` from this repo.
3. Deploy. The key, the `CAPS` storage and the variables stay as they are.
4. Check: in the app, send a smart chat message, then a second one. With the 7.60.0 version of the code, the coach asks "Let Marcus see how you're doing?" (with your coach's name) before the second message goes out.
