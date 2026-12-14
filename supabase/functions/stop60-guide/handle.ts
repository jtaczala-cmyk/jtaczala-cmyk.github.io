import { GAME_BY_SLUG, gameAllowedInLang, type Game } from "./catalog.ts";
import {
  aiOn,
  boundaryReply,
  budgetReply,
  capsFrom,
  cardFor,
  clampSentences,
  hashStr,
  isCrisis,
  limitReply,
  localReply,
  microsToUsd,
  monthlyUsdCap,
  normalizeLang,
  normalizeMessages,
  normalizeMood,
  normalizeRecent,
  normalizeToken,
  originAllowed,
  parseModel,
  pickGame,
  replyAllowed,
  reserveMonthMemory,
  retryAfterSeconds,
  settleMonthMemory,
  systemPrompt,
  takeMemory,
  tokenRatesFrom,
  tooLongReply,
  usageCostMicros,
  usdToMicros,
  utcMonth,
  utcParts,
  worstCaseMicros,
  type Bucket,
  type ChatMessage,
  type Env,
  type MonthLedger,
  type Reserve,
  MAX_TOKENS,
} from "./logic.ts";

export interface Deps {
  env: () => Env;
  now: () => number;
  memory: Map<string, Bucket>;
  monthLedger: MonthLedger;
  fetch: typeof fetch;
}

function json(body: unknown, status: number, extra?: HeadersInit): Response {
  const headers = new Headers(extra);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

function applyCors(req: Request, res: Response): Response {
  const headers = new Headers(res.headers);
  const origin = req.headers.get("origin") || "";
  if (origin && originAllowed(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info");
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return new Response(res.body, { status: res.status, headers });
}

function clientIp(req: Request): string {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim().slice(0, 80);
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim().slice(0, 80);
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim().slice(0, 80);
  return "0";
}

async function clientHash(req: Request, token: string): Promise<string> {
  const raw = `${clientIp(req)}|${token}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function reservePostgres(deps: Deps, env: Env, hash: string, now: number): Promise<Reserve | null> {
  const base = env.SUPABASE_URL.replace(/\/$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY.trim();
  if (!base || !key) return null;
  const caps = capsFrom(env);
  const { day, hour } = utcParts(now);
  const body = {
    p_user_day: `d:${hash}:${day}`,
    p_user_hour: `h:${hash}:${hour}`,
    p_global_day: `g:${day}`,
    p_max_user_daily: caps.daily,
    p_max_user_hourly: caps.hourly,
    p_max_global: caps.global,
  };
  try {
    const res = await deps.fetch(`${base}/rest/v1/rpc/increment_guide_usage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = await res.json() as { ok?: boolean; allowed?: boolean; reason?: string; remaining?: number };
    if (!data || data.ok !== true || typeof data.allowed !== "boolean") return null;
    const reason = data.reason === "user_hourly" || data.reason === "user_daily" || data.reason === "global_daily"
      ? data.reason
      : "ok";
    const remaining = typeof data.remaining === "number" ? data.remaining : 0;
    return { allowed: data.allowed, reason: data.allowed ? "ok" : reason, remaining };
  } catch {
    return null;
  }
}

function fallbackBody(lang: ReturnType<typeof normalizeLang>, mood: ReturnType<typeof normalizeMood>, recent: string[], text: string, salt: number, aiEnabled: boolean, remaining?: number) {
  const game = pickGame({ mood, recent, text, salt, lang });
  return {
    reply: localReply(lang, mood, game),
    recommendedGame: cardFor(game, lang),
    remainingToday: remaining,
    mode: "fallback" as const,
    aiEnabled,
  };
}

interface ModelCall {
  reply: string;
  slug: string;
  /** Null when the provider omitted usage. The worst-case reservation stays. */
  actualMicros: number | null;
}

async function callModel(deps: Deps, env: Env, lang: ReturnType<typeof normalizeLang>, messages: ChatMessage[], recent: string[]): Promise<ModelCall | null> {
  const base = (env.AI_API_BASE_URL.trim() || "https://api.x.ai/v1").replace(/\/$/, "");
  const model = env.AI_MODEL.trim() || "grok-3-mini";
  const res = await deps.fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.AI_API_KEY.trim()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      max_tokens: MAX_TOKENS,
      messages: [
        { role: "system", content: systemPrompt(lang, recent) },
        ...messages,
      ],
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return null;
  const data = await res.json() as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const actualMicros = usageCostMicros(data.usage, tokenRatesFrom(env));
  const content = data?.choices?.[0]?.message?.content;
  const parsed = typeof content === "string" ? parseModel(content) : null;
  return {
    reply: parsed?.reply ?? "",
    slug: parsed?.slug ?? "",
    actualMicros,
  };
}

async function reserveMonthPostgres(
  deps: Deps,
  env: Env,
  reserveMicros: number,
  maxMicros: number,
): Promise<{ allowed: boolean; micros: number } | null> {
  const base = env.SUPABASE_URL.replace(/\/$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY.trim();
  if (!base || !key) return null;
  try {
    const res = await deps.fetch(`${base}/rest/v1/rpc/reserve_guide_month_budget`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        p_month: `m:${utcMonth(deps.now())}`,
        p_reserve_micros: reserveMicros,
        p_max_micros: maxMicros,
      }),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = await res.json() as { ok?: boolean; allowed?: boolean; estimated_cost_usd?: number };
    if (!data || data.ok !== true || typeof data.allowed !== "boolean") return null;
    const micros = typeof data.estimated_cost_usd === "number"
      ? usdToMicros(data.estimated_cost_usd)
      : 0;
    return { allowed: data.allowed, micros };
  } catch {
    return null;
  }
}

async function settleMonthPostgres(deps: Deps, env: Env, reservedMicros: number, actualMicros: number): Promise<boolean> {
  const base = env.SUPABASE_URL.replace(/\/$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY.trim();
  if (!base || !key) return false;
  try {
    const res = await deps.fetch(`${base}/rest/v1/rpc/settle_guide_month_budget`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        p_month: `m:${utcMonth(deps.now())}`,
        p_reserved_micros: reservedMicros,
        p_actual_micros: actualMicros,
      }),
      signal: AbortSignal.timeout(2500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function handleRequest(req: Request, deps: Deps): Promise<Response> {
  if (req.method === "OPTIONS") {
    return applyCors(req, new Response("ok", { status: 200 }));
  }
  if (req.method !== "POST") {
    return applyCors(req, json({ mode: "fallback", aiEnabled: false, reply: "" }, 405));
  }

  const origin = req.headers.get("origin");
  if (origin && !originAllowed(origin)) {
    return applyCors(req, json({ mode: "fallback", aiEnabled: false, reply: "" }, 403));
  }

  let payload: Record<string, unknown> = {};
  try {
    const text = await req.text();
    if (text.length > 12000) {
      return applyCors(req, json({ mode: "fallback", aiEnabled: aiOn(deps.env()), reply: tooLongReply("no") }, 400));
    }
    payload = text ? JSON.parse(text) as Record<string, unknown> : {};
  } catch {
    return applyCors(req, json({ mode: "fallback", aiEnabled: false, reply: "" }, 400));
  }

  const env = deps.env();
  const lang = normalizeLang(payload.lang);
  const mood = normalizeMood(payload.mood);
  const recent = normalizeRecent(payload.recent);
  const enabled = aiOn(env);
  const parsed = normalizeMessages(payload.messages);
  if (!parsed.ok) {
    const reply = parsed.error === "too_long" ? tooLongReply(lang) : "";
    return applyCors(req, json({ mode: "fallback", aiEnabled: enabled, reply }, parsed.error === "too_long" ? 400 : 400));
  }

  const latest = parsed.messages[parsed.messages.length - 1].content;
  if (isCrisis(latest) || parsed.messages.some((m) => m.role === "user" && isCrisis(m.content))) {
    return applyCors(req, json({
      reply: boundaryReply(lang),
      mode: "fallback",
      aiEnabled: enabled,
    }, 200));
  }

  const salt = hashStr(`${utcParts(deps.now()).day}:${mood || "any"}:${recent.join(",")}:${parsed.messages.length}`);

  if (!enabled) {
    return applyCors(req, json(fallbackBody(lang, mood, recent, latest, salt, false), 200));
  }

  const hash = await clientHash(req, normalizeToken(payload.token));
  const caps = capsFrom(env);
  const reserved = await reservePostgres(deps, env, hash, deps.now())
    ?? takeMemory(deps.memory, deps.now(), hash, caps);

  if (!reserved.allowed) {
    const game = pickGame({ mood, recent, text: latest, salt, lang });
    const res = json({
      reply: limitReply(lang, reserved.reason),
      recommendedGame: cardFor(game, lang),
      remainingToday: reserved.remaining,
      mode: "fallback",
      aiEnabled: true,
      reason: reserved.reason,
    }, 429, { "Retry-After": String(retryAfterSeconds(deps.now(), reserved.reason)) });
    return applyCors(req, res);
  }

  const rates = tokenRatesFrom(env);
  const reserveMicros = worstCaseMicros(rates);
  const maxMicros = usdToMicros(monthlyUsdCap(env.MAX_MONTHLY_USD));
  const postgresBudget = await reserveMonthPostgres(deps, env, reserveMicros, maxMicros);
  const budget = postgresBudget ?? reserveMonthMemory(deps.monthLedger, deps.now(), reserveMicros, maxMicros);
  if (!budget.allowed) {
    return applyCors(req, json({
      ...fallbackBody(lang, mood, recent, latest, salt, false),
      reason: "monthly_budget_reached",
      estimatedCostUsd: microsToUsd(budget.micros),
      reply: budgetReply(lang),
    }, 200));
  }

  let chosen: Game | undefined;
  let reply = "";
  try {
    const model = await callModel(deps, env, lang, parsed.messages, recent);
    if (model && model.actualMicros != null) {
      if (postgresBudget) await settleMonthPostgres(deps, env, reserveMicros, model.actualMicros);
      else settleMonthMemory(deps.monthLedger, deps.now(), reserveMicros, model.actualMicros);
    }
    if (model && replyAllowed(model.reply, lang)) {
      const found = model.slug ? GAME_BY_SLUG.get(model.slug) : undefined;
      const asked = found && gameAllowedInLang(found, lang) ? found : undefined;
      const text = latest.toLowerCase();
      const namedByUser = (game: Game) =>
        text.includes(game.slug) ||
        text.includes(game.title[lang].toLowerCase()) ||
        game.alias.some((alias) => alias.length >= 3 && text.includes(alias.toLowerCase()));
      const accept = asked && namedByUser(asked)
        ? asked
        : asked && asked.moods.length > 0 && asked.slug !== recent[0]
        ? asked
        : undefined;
      if (accept || !asked) {
        reply = model.reply;
        chosen = accept;
      }
    }
  } catch {
    reply = "";
  }

  if (!reply || !replyAllowed(reply, lang)) {
    return applyCors(req, json(fallbackBody(lang, mood, recent, latest, salt, true, reserved.remaining), 200));
  }

  const game = chosen ?? pickGame({ mood, recent, text: latest, salt, lang });
  const safeReply = clampSentences(reply);
  if (!replyAllowed(safeReply, lang) || !replyAllowed(game.title.no + game.title.en + game.title.pl, lang) || !gameAllowedInLang(game, lang)) {
    return applyCors(req, json(fallbackBody(lang, mood, recent, latest, salt, true, reserved.remaining), 200));
  }

  return applyCors(req, json({
    reply: safeReply,
    recommendedGame: cardFor(game, lang),
    remainingToday: reserved.remaining,
    mode: "ai",
    aiEnabled: true,
  }, 200));
}
