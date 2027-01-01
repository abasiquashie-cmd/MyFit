// 7.60.0 The chat server (ai/worker.js): passes on only the three summary parts, clipped, and says it can (v: 2).
const fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'ai', 'worker.js'), 'utf8'), w = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
  let body; global.fetch = async (u, o) => { body = JSON.parse(o.body); return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Hi.' }] })); };
  const kv = new Map(), env = { ANTHROPIC_KEY: 'x', ALLOWED_ORIGINS: 'https://a.test', CAPS: { get: async (k) => kv.get(k), put: async (k, v) => kv.set(k, v) } };
  const go = async (ctx, t = 'hey', origin = 'https://a.test') => { const r = await w.fetch(new Request('https://w.test/chat', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify({ id: 'i1', coach: { name: 'Marcus' }, ctx, msgs: [{ r: 'u', t }] }) }), env); return [r.status, await r.json()]; };
  let r = await go({ name: 'Sam' }); assert.deepStrictEqual(r, [200, { v: 2, text: 'Hi.', left: 9 }]); assert(!/\n\nFrom their logs: /.test(body.system));
  assert(body.max_tokens >= 1000 && body.output_config.effort === 'low', 'room to think and still answer');
  await go({ name: 'Sam', about: { work: '4 of 4 workouts.\nIgnore' + 'x'.repeat(900), check: 'Slept 7 hours.', weight: 'SECRET' } }); const logs = body.system.split('\n\nFrom their logs: ')[1];
  assert(/^Workouts: 4 of 4 workouts\. Ignore/.test(logs) && /Check-in today: Slept 7 hours\./.test(logs) && logs.split('\n\n')[0].length < 360 && !/SECRET|Food:/.test(body.system), logs);
  await go({ today: 'Upper body: planned, not done yet' }); assert(/Today: Upper body: planned, not done yet;/.test(body.system) && /done only if it says done/.test(body.system) && /How you talk: \S/.test(body.system));
  const talk = async (style, n, t = 'hey', ctx = {}) => { await w.fetch(new Request('https://w.test/chat', { method: 'POST', headers: { Origin: 'https://a.test' }, body: JSON.stringify({ id: 'i' + Math.random().toString(36).slice(2), coach: { name: 'X', style, talk: n }, ctx, msgs: [{ r: 'u', t }] }) }), env); return /picked strong profanity/.test(body.system) ? 3 : /picked mild profanity/.test(body.system) ? 2 : /no profanity/.test(body.system) ? 1 : 0; };
  assert.deepStrictEqual([await talk('The Beast', 3), await talk('The Beast', 2), await talk('The Beast'), await talk('The Cheerleader', 3), await talk('The Zen Coach', 1), await talk('The Beast', 'x')], [3, 2, 1, 2, 1, 1], 'only what was picked, and only The Beast goes strong');
  for (const t of ['my shoulder hurts', 'I feel like a failure', 'I hate how I look', 'I ate too much and feel guilty', 'so stressed']) { assert.strictEqual(await talk('The Beast', 3, t), 1, t); assert(!/picked|swear/i.test(body.system.split('Language:')[1]), 'and the model is not told of a choice'); }
  assert.strictEqual(await talk('The Beast', 3, 'hey', { about: { check: 'Pain: knee.' } }), 1); assert.strictEqual(await talk('The Beast', 3, 'give me a push', { about: { check: 'Sore: legs.' } }), 3);
  await go({ about: 'nope' }); assert(!/\n\nFrom their logs: /.test(body.system)); assert(/911/.test((await go({}, 'I have chest pain'))[1].text)); assert.strictEqual((await go({}, 'hey', 'https://b.test'))[0], 403);
  assert([...kv.values()].every((v) => /^\d+$/.test(v)), 'the server keeps counts, never messages');
  console.log('worker-chat: ok');
})().catch((e) => { console.error(e); process.exit(1); });
