// Checks your OpenRouter setup and says what's wrong, in plain English.
// Run from the web folder:  npm run check-ai
// It never prints your key.
import { existsSync, readFileSync } from "node:fs";

const ok = (t) => console.log(`✅ ${t}`);
const bad = (t) => console.log(`❌ ${t}`);
const info = (t) => console.log(`   ${t}`);

// 1. The settings file
const file = ".env.local";
if (!existsSync(file)) {
  bad(`I can't find ${file} in this folder (${process.cwd()}).`);
  if (existsSync(".env.local.txt")) info("Found .env.local.txt: rename it to .env.local (no .txt).");
  if (existsSync("../.env.local")) info("Found it one folder up: move .env.local into the web folder.");
  info("Copy .env.example to .env.local here, then paste your key into it.");
  process.exit(1);
}
const env = {};
for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=(.*)$/);
  if (m) env[m[1]] = m[2];
}
let key = env.OPENROUTER_API_KEY ?? "";
if (!key.trim()) {
  bad("OPENROUTER_API_KEY is empty in .env.local. Paste your key right after the = sign.");
  process.exit(1);
}
if (/^\s|\s$/.test(key)) info("Note: your key has spaces around it. Please remove them.");
key = key.trim().replace(/^["']|["']$/g, "");
if (!key.startsWith("sk-or-")) info("Note: OpenRouter keys usually start with sk-or-. Is this the right key?");
ok(`Found .env.local with a key (${key.length} characters, ending in ...${key.slice(-4)}).`);
if (env.ARCHELLE_FAKE_SERVICES?.trim() === "1") info("Note: ARCHELLE_FAKE_SERVICES=1, so the site uses practice results, not the real AI.");

const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": "Archelle" };

// 2. The key and its credit
const k = await fetch("https://openrouter.ai/api/v1/key", { headers });
if (k.status === 401) {
  bad("OpenRouter doesn't recognise this key. Make a new one at openrouter.ai/settings/keys and paste it in.");
  process.exit(1);
}
const kd = (await k.json().catch(() => ({}))).data ?? {};
ok("OpenRouter accepts the key.");
if (kd.limit != null) info(`This key has a spending limit of $${kd.limit}; $${kd.limit_remaining ?? "?"} left.`);
if (kd.is_free_tier) info("Your account is on the free tier: add credits to use Claude and the picture models.");

// 3. A tiny real call, like the report makes (same model and privacy rules). Costs a fraction of a cent.
const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers,
  body: JSON.stringify({
    model: "anthropic/claude-opus-5.5",
    max_tokens: 16000,
    reasoning: { effort: "low" },
    provider: { zdr: true, data_collection: "deny" },
    messages: [{ role: "user", content: "Reply with the word ready." }],
  }),
});
const body = await r.text();
if (r.ok) {
  ok("Claude answered. Photo analysis should work: restart the site (Ctrl+C, then npm run dev) and try again. 🎉");
  process.exit(0);
}
const why = {
  402: "Not enough credits. OpenRouter needs enough for the longest possible answer before it starts. Add credits at openrouter.ai/settings/credits (5$ is plenty to start).",
  403: "OpenRouter blocked it. Check the key's limit at openrouter.ai/settings/keys and your settings at openrouter.ai/settings/privacy.",
  404: "No provider matched our privacy rules. At openrouter.ai/settings/privacy, allow providers with zero data retention (don't block Google Vertex or Amazon Bedrock).",
  429: "Too many requests right now. Wait a minute and run this again.",
};
bad(why[r.status] ?? `OpenRouter said no (status ${r.status}).`);
info(`OpenRouter's message: ${body.slice(0, 400)}`);
process.exit(1);
