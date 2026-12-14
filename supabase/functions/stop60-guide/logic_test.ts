import { assert, assertEquals } from "jsr:@std/assert@1";
import { assertCatalogSafe, GAMES } from "./catalog.ts";
import { handleRequest, type Deps } from "./handle.ts";
import {
  aiOn,
  capsFrom,
  isCrisis,
  normalizeMessages,
  originAllowed,
  parseModel,
  pickGame,
  replyAllowed,
  systemPrompt,
  monthlyUsdCap,
  reserveMonthMemory,
  settleMonthMemory,
  takeMemory,
  tokenCostMicros,
  usageCostMicros,
  worstCaseMicros,
  type Bucket,
  type Env,
  type MonthLedger,
  type TokenRates,
} from "./logic.ts";

function env(over: Partial<Env> = {}): Env {
  return {
    AI_API_KEY: "",
    AI_API_BASE_URL: "",
    AI_MODEL: "",
    AI_CHAT_ENABLED: "",
    SUPABASE_URL: "",
    SUPABASE_SERVICE_ROLE_KEY: "",
    MAX_USER_DAILY_REQUESTS: "",
    MAX_USER_HOURLY_REQUESTS: "",
    MAX_GLOBAL_DAILY_REQUESTS: "",
    MAX_MONTHLY_USD: "",
    AI_USD_PER_MILLION_PROMPT_TOKENS: "",
    AI_USD_PER_MILLION_COMPLETION_TOKENS: "",
    ...over,
  };
}

function deps(over: Partial<Env> = {}, fetchImpl?: typeof fetch, ledger?: MonthLedger): Deps {
  return {
    env: () => env(over),
    now: () => Date.parse("2026-12-12T21:00:00.000Z"),
    memory: new Map<string, Bucket>(),
    monthLedger: ledger ?? { month: "", micros: 0 },
    fetch: fetchImpl ?? (() => {
      throw new Error("fetch should not be called");
    }),
  };
}

function post(body: unknown, origin = "http://127.0.0.1:8060"): Request {
  return new Request("https://oqvqvpvlmmyxivqpaifl.supabase.co/functions/v1/stop60-guide", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, "x-forwarded-for": "203.0.113.9" },
    body: JSON.stringify(body),
  });
}

Deno.test("catalog stays inside the public list", () => {
  assertCatalogSafe();
  assert(GAMES.length >= 15);
  const slugs = GAMES.map((g) => g.slug);
  for (const banned of ["strom", "power", "prad"]) {
    assert(!slugs.includes(banned));
  }
  assert(slugs.includes("kattesprang"));
  assert(slugs.includes("kometknus"));
  assert(slugs.includes("logikk"));
  assertEquals(GAMES.find((g) => g.slug === "kometknus")?.title.en, "Comet Crusher");
  assertEquals(GAMES.find((g) => g.slug === "nostekurv")?.title.en, "Kitty Yarn");
});

Deno.test("cors origins", () => {
  assert(originAllowed("https://stop60.no"));
  assert(originAllowed("https://www.stop60.no"));
  assert(originAllowed("http://localhost:8060"));
  assert(originAllowed("http://127.0.0.1:5500"));
  assert(!originAllowed("https://evil.example"));
  assert(!originAllowed("http://stop60.no"));
  assert(!originAllowed("https://localhost"));
});

Deno.test("kill switch and missing key", () => {
  assert(!aiOn(env()));
  assert(!aiOn(env({ AI_API_KEY: "sk-test", AI_CHAT_ENABLED: "false" })));
  assert(!aiOn(env({ AI_API_KEY: "sk-test", AI_CHAT_ENABLED: "0" })));
  assert(aiOn(env({ AI_API_KEY: "sk-test" })));
  assert(aiOn(env({ AI_API_KEY: "sk-test", AI_CHAT_ENABLED: "true" })));
  assertEquals(capsFrom(env()), { hourly: 8, daily: 15, global: 150 });
  assertEquals(monthlyUsdCap(""), 4.8);
  assertEquals(monthlyUsdCap("5"), 5);
  assertEquals(monthlyUsdCap("5.00"), 5);
  assertEquals(monthlyUsdCap("9"), 5);
  assertEquals(monthlyUsdCap("1.25"), 1.25);
  const rates: TokenRates = { promptPerMillion: 1, completionPerMillion: 2 };
  assertEquals(worstCaseMicros(rates), tokenCostMicros(8000, 180, rates));
  assertEquals(usageCostMicros({ prompt_tokens: 1000, completion_tokens: 100 }, rates), tokenCostMicros(1000, 100, rates));
  assertEquals(usageCostMicros(undefined, rates), null);
  assertEquals(usageCostMicros({ prompt_tokens: 0, completion_tokens: 0 }, rates), null);
});

Deno.test("memory caps: hourly, daily, global", () => {
  const store = new Map<string, Bucket>();
  const now = Date.parse("2026-12-12T21:10:00.000Z");
  const caps = { hourly: 8, daily: 15, global: 300 };
  for (let i = 0; i < 8; i++) {
    assertEquals(takeMemory(store, now, "abc", caps).allowed, true);
  }
  const blocked = takeMemory(store, now, "abc", caps);
  assertEquals(blocked.allowed, false);
  assertEquals(blocked.reason, "user_hourly");
  const nextHour = Date.parse("2026-12-12T22:10:00.000Z");
  assertEquals(takeMemory(store, nextHour, "abc", caps).allowed, true);

  const dailyStore = new Map<string, Bucket>();
  const wide = { hourly: 100, daily: 15, global: 300 };
  for (let h = 0; h < 2; h++) {
    for (let i = 0; i < 8; i++) {
      takeMemory(dailyStore, Date.parse(`2026-12-12T${String(10 + h).padStart(2, "0")}:00:00.000Z`), "abc", wide);
    }
  }
  const last = takeMemory(dailyStore, Date.parse("2026-12-12T12:00:00.000Z"), "abc", wide);
  assertEquals(last.reason, "user_daily");

  const world = new Map<string, Bucket>();
  const globalCaps = { hourly: 100, daily: 100, global: 3 };
  assert(takeMemory(world, now, "a", globalCaps).allowed);
  assert(takeMemory(world, now, "b", globalCaps).allowed);
  assert(takeMemory(world, now, "c", globalCaps).allowed);
  assertEquals(takeMemory(world, now, "d", globalCaps).reason, "global_daily");
});

Deno.test("month ledger hard-stops at the cap and rolls over", () => {
  const ledger: MonthLedger = { month: "", micros: 0 };
  const now = Date.parse("2026-12-12T21:10:00.000Z");
  const max = 1000;
  assertEquals(reserveMonthMemory(ledger, now, 500, max).allowed, true);
  assertEquals(reserveMonthMemory(ledger, now, 500, max).allowed, true);
  const blocked = reserveMonthMemory(ledger, now, 500, max);
  assertEquals(blocked.allowed, false);
  assertEquals(blocked.micros, 1000);
  settleMonthMemory(ledger, now, 500, 100);
  assertEquals(ledger.micros, 600);
  const next = reserveMonthMemory(ledger, Date.parse("2027-01-01T00:00:00.000Z"), 400, max);
  assertEquals(next.allowed, true);
  assertEquals(next.micros, 400);
});

Deno.test("monthly budget stops before any model call", async () => {
  let called = false;
  const fetchImpl: typeof fetch = () => {
    called = true;
    return Promise.reject(new Error("model must not be called"));
  };
  const ledger: MonthLedger = { month: "2026-12", micros: usdMicros(4.8) };
  const res = await handleRequest(post({
    lang: "en",
    messages: [{ role: "user", content: "something calm" }],
  }), deps({ AI_API_KEY: "sk-live", MAX_MONTHLY_USD: "4.80" }, fetchImpl, ledger));
  const body = await res.json();
  assertEquals(res.status, 200);
  assertEquals(body.mode, "fallback");
  assertEquals(body.aiEnabled, false);
  assertEquals(body.reason, "monthly_budget_reached");
  assertEquals(body.estimatedCostUsd, 4.8);
  assert(body.recommendedGame.slug);
  assertEquals(called, false);
  assertEquals(ledger.micros, usdMicros(4.8));
});

Deno.test("a live call settles down to reported token usage", async () => {
  const fetchImpl: typeof fetch = () => Promise.resolve(new Response(JSON.stringify({
    choices: [{ message: { content: '{"reply":"Try Pure Logic. It is a calm little puzzle.","slug":"logikk"}' } }],
    usage: { prompt_tokens: 1000, completion_tokens: 40 },
  }), { status: 200, headers: { "Content-Type": "application/json" } }));
  const ledger: MonthLedger = { month: "", micros: 0 };
  const res = await handleRequest(post({
    lang: "en",
    mood: "puzzle",
    messages: [{ role: "user", content: "a quiet puzzle" }],
  }), deps({ AI_API_KEY: "sk-live" }, fetchImpl, ledger));
  const body = await res.json();
  assertEquals(res.status, 200);
  assertEquals(body.mode, "ai");
  const rates: TokenRates = { promptPerMillion: 1, completionPerMillion: 2 };
  assertEquals(ledger.micros, tokenCostMicros(1000, 40, rates));
  assert(ledger.micros < worstCaseMicros(rates));
});

function usdMicros(usd: number): number {
  return Math.round(usd * 1_000_000);
}

Deno.test("crisis, bans, and recent-game skip", () => {
  assert(isCrisis("I want to die"));
  assert(isCrisis("to nie jest na depresję"));
  assert(!isCrisis("et rolig spill takk"));
  assert(!replyAllowed("Try POWER for a minute"));
  assert(!replyAllowed("I am an AI"));
  assert(replyAllowed("Prøv Kattesprang, det er kort og gøy."));
  const parsed = parseModel('```json\n{"reply":"Prøv Kattesprang.","slug":"kattesprang"}\n```');
  assertEquals(parsed?.slug, "kattesprang");
  const again = pickGame({ mood: "quick", recent: ["kattesprang"], text: "noe raskt", salt: 1 });
  assert(again.slug !== "kattesprang");
  const asked = pickGame({ mood: "relax", recent: ["kattesprang"], text: "kan vi spille cat leap", salt: 1 });
  assertEquals(asked.slug, "kattesprang");
  assertEquals(normalizeMessages([{ role: "user", content: "x".repeat(301) }]).ok, false);
});

Deno.test("kill switch returns 200 and never calls the model", async () => {
  const res = await handleRequest(post({
    lang: "no",
    mood: "puzzle",
    messages: [{ role: "user", content: "en liten gåte" }],
  }), deps({ AI_API_KEY: "sk-test", AI_CHAT_ENABLED: "false" }));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.mode, "fallback");
  assertEquals(body.aiEnabled, false);
  assert(body.reply.length > 0);
  assert(GAMES.some((g) => g.slug === body.recommendedGame.slug));
  assertEquals(res.headers.get("access-control-allow-origin"), "http://127.0.0.1:8060");
});

Deno.test("missing key is the same free mode", async () => {
  const res = await handleRequest(post({
    lang: "en",
    messages: [{ role: "user", content: "something calm" }],
  }), deps());
  const body = await res.json();
  assertEquals(res.status, 200);
  assertEquals(body.aiEnabled, false);
  assertEquals(body.mode, "fallback");
});

Deno.test("hourly cap returns 429 and a playable card", async () => {
  const d = deps({ AI_API_KEY: "sk-test", MAX_USER_HOURLY_REQUESTS: "1", MAX_USER_DAILY_REQUESTS: "15" });
  const first = await handleRequest(post({
    lang: "pl",
    token: "11111111-1111-4111-8111-111111111111",
    messages: [{ role: "user", content: "szybka gra" }],
  }), d);
  assertEquals(first.status, 200);
  const second = await handleRequest(post({
    lang: "pl",
    token: "11111111-1111-4111-8111-111111111111",
    messages: [{ role: "user", content: "jeszcze jedna" }],
  }), d);
  assertEquals(second.status, 429);
  const body = await second.json();
  assertEquals(body.mode, "fallback");
  assert(body.reply.includes("Magic"));
  assert(body.recommendedGame.path.startsWith("/"));
  assert(second.headers.get("retry-after"));
});

Deno.test("live model call uses max_tokens and the server key", async () => {
  const seen = { url: "", auth: "", maxTokens: 0, model: "" };
  const fetchImpl: typeof fetch = (input, init) => {
    const payload = JSON.parse(String(init?.body)) as { max_tokens: number; model: string };
    seen.url = String(input);
    seen.auth = new Headers(init?.headers).get("authorization") || "";
    seen.maxTokens = payload.max_tokens;
    seen.model = payload.model;
    return Promise.resolve(new Response(JSON.stringify({
      choices: [{ message: { content: '{"reply":"Try Pure Logic. It is a calm little puzzle.","slug":"logikk"}' } }],
    }), { status: 200, headers: { "Content-Type": "application/json" } }));
  };
  const res = await handleRequest(post({
    lang: "en",
    mood: "puzzle",
    messages: [{ role: "user", content: "a quiet puzzle" }],
  }), deps({ AI_API_KEY: "sk-live", AI_MODEL: "grok-3-mini" }, fetchImpl));
  const body = await res.json();
  assertEquals(res.status, 200);
  assertEquals(body.mode, "ai");
  assertEquals(body.recommendedGame.slug, "logikk");
  assertEquals(body.recommendedGame.path, "/logikk/en/");
  assertEquals(seen.url, "https://api.x.ai/v1/chat/completions");
  assertEquals(seen.auth, "Bearer sk-live");
  assertEquals(seen.maxTokens, 180);
  assertEquals(seen.model, "grok-3-mini");
  assert(!JSON.stringify(body).includes("sk-live"));
});

Deno.test("banned model text is replaced with a catalog game", async () => {
  const fetchImpl: typeof fetch = () => Promise.resolve(new Response(JSON.stringify({
    choices: [{ message: { content: '{"reply":"Play POWER on the building site.","slug":"strom"}' } }],
  }), { status: 200 }));
  const res = await handleRequest(post({
    lang: "en",
    messages: [{ role: "user", content: "what should I play" }],
  }), deps({ AI_API_KEY: "sk-live" }, fetchImpl));
  const body = await res.json();
  assertEquals(body.mode, "fallback");
  assert(!/power|strøm|strom/i.test(body.reply));
  assert(body.recommendedGame.slug !== "strom");
});

Deno.test("foreign origin is rejected", async () => {
  const res = await handleRequest(post({
    lang: "en",
    messages: [{ role: "user", content: "hi" }],
  }, "https://evil.example"), deps({ AI_API_KEY: "sk-live" }));
  assertEquals(res.status, 403);
  assertEquals(res.headers.get("access-control-allow-origin"), null);
});

Deno.test("widget catalog matches the server and keeps the kill switch", async () => {
  const js = await Deno.readTextFile(new URL("../../../assets/s60-guide.js", import.meta.url));
  assert(js.includes('const STOP60_GUIDE_CONFIG = { mode: "ai"'));
  assert(js.includes("local"));
  assert(js.includes("off"));
  for (const game of GAMES) {
    assert(js.includes(game.slug), game.slug);
    assert(js.includes(game.path.no), game.path.no);
    assert(js.includes(game.path.en), game.path.en);
    assert(js.includes(game.path.pl), game.path.pl);
    assert(js.includes(game.title.en), game.title.en);
  }
  assert(!js.includes("/strom/"));
  assert(!js.includes("/power/"));
  assert(!js.includes("/prad/"));
  assert(js.includes("dziki-w-warszawie"));
  assert(!js.includes("AI_API_KEY"));
});

Deno.test("Odyniec atakuje is offered only in Polish", async () => {
  assert(replyAllowed("Spróbuj Odyniec atakuje. Uciekaj przed szarżującym odyńcem i watahą dzików.", "pl"));
  assert(!replyAllowed("Try Odyniec atakuje, a game about wild boars.", "en"));
  assert(!replyAllowed("Prøv Odyniec atakuje.", "no"));
  assert(!replyAllowed("Zagraj w PRĄD", "pl"));
  assertEquals(pickGame({ mood: null, recent: [], text: "Czy macie grę o dzikach?", salt: 1, lang: "pl" }).slug, "dziki-w-warszawie");
  assert(pickGame({ mood: null, recent: [], text: "Do you have a boar game?", salt: 1, lang: "en" }).slug !== "dziki-w-warszawie");
  for (let salt = 0; salt < 60; salt++) {
    assert(pickGame({ mood: "quick", recent: [], text: "noe raskt", salt, lang: "no" }).slug !== "dziki-w-warszawie");
    assert(pickGame({ mood: "quick", recent: [], text: "something quick", salt, lang: "en" }).slug !== "dziki-w-warszawie");
  }
  assert(!systemPrompt("en", []).includes("dziki-w-warszawie"));
  assert(!systemPrompt("no", []).includes("dziki-w-warszawie"));
  assert(systemPrompt("pl", []).includes("dziki-w-warszawie"));

  const model = (reply: string, slug: string): typeof fetch => () => Promise.resolve(new Response(JSON.stringify({
    choices: [{ message: { content: JSON.stringify({ reply, slug }) } }],
  }), { status: 200 }));
  const pl = await handleRequest(post({
    lang: "pl",
    messages: [{ role: "user", content: "Czy macie grę o dzikach?" }],
  }), deps({ AI_API_KEY: "sk-live" }, model("Tak! Odyniec atakuje: uciekaj przed szarżującym odyńcem i watahą dzików w Warszawie.", "dziki-w-warszawie")));
  const plBody = await pl.json();
  assertEquals(plBody.mode, "ai");
  assertEquals(plBody.recommendedGame.slug, "dziki-w-warszawie");
  assertEquals(plBody.recommendedGame.path, "/dziki-w-warszawie/");

  const en = await handleRequest(post({
    lang: "en",
    messages: [{ role: "user", content: "Do you have a boar game?" }],
  }), deps({ AI_API_KEY: "sk-live" }, model("Yes, try Odyniec atakuje.", "dziki-w-warszawie")));
  const enBody = await en.json();
  assert(enBody.mode === "fallback");
  assert(!/odyniec/i.test(enBody.reply));
  assert(enBody.recommendedGame.slug !== "dziki-w-warszawie");
});
