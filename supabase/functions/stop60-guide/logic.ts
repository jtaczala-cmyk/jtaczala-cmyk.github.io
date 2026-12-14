import { GAME_BY_SLUG, GAMES, gamesForLang, type Game, type Lang, type Mood } from "./catalog.ts";

export interface Env {
  AI_API_KEY: string;
  AI_API_BASE_URL: string;
  AI_MODEL: string;
  AI_CHAT_ENABLED: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  MAX_USER_DAILY_REQUESTS: string;
  MAX_USER_HOURLY_REQUESTS: string;
  MAX_GLOBAL_DAILY_REQUESTS: string;
  MAX_MONTHLY_USD: string;
  AI_USD_PER_MILLION_PROMPT_TOKENS: string;
  AI_USD_PER_MILLION_COMPLETION_TOKENS: string;
}

export interface Caps {
  hourly: number;
  daily: number;
  global: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const MAX_MESSAGE_CHARS = 300;
export const MAX_HISTORY = 6;
export const MAX_TOKENS = 180;

/** Safety buffer under the $5.00 hard ceiling. Values above 5.00 are clamped. */
export const MONTHLY_USD_DEFAULT = 4.8;
export const MONTHLY_USD_HARD_MAX = 5;
/**
 * Last listed grok-3-mini rates were $0.30 / $0.50 per million tokens.
 * These defaults are several times higher so the software cap stops early
 * if the provider's price is higher or the model changes.
 */
export const DEFAULT_PROMPT_USD_PER_MILLION = 1;
export const DEFAULT_COMPLETION_USD_PER_MILLION = 2;
/** Worst-case prompt: full catalog plus six 300-character turns, with headroom. */
export const WORST_PROMPT_TOKENS = 8000;

export interface TokenRates {
  promptPerMillion: number;
  completionPerMillion: number;
}

export interface MonthLedger {
  month: string;
  micros: number;
}

const MOODS: readonly Mood[] = ["quick", "relax", "funny", "puzzle"];

export function originAllowed(origin: string): boolean {
  if (origin === "https://stop60.no" || origin === "https://www.stop60.no") return true;
  try {
    const u = new URL(origin);
    if (u.protocol !== "http:") return false;
    return u.hostname === "localhost" || u.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function aiOn(env: Env): boolean {
  const flag = env.AI_CHAT_ENABLED.trim().toLowerCase();
  if (flag === "false" || flag === "0" || flag === "off" || flag === "no") return false;
  return env.AI_API_KEY.trim().length > 0;
}

function posInt(raw: string, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.floor(n);
}

export function capsFrom(env: Env): Caps {
  return {
    hourly: posInt(env.MAX_USER_HOURLY_REQUESTS, 8),
    daily: posInt(env.MAX_USER_DAILY_REQUESTS, 15),
    global: posInt(env.MAX_GLOBAL_DAILY_REQUESTS, 150),
  };
}

function posNumber(raw: string, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return n;
}

/** Never allows a software ceiling above $5.00. Blank or invalid uses $4.80. */
export function monthlyUsdCap(raw: string): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return MONTHLY_USD_DEFAULT;
  return Math.min(MONTHLY_USD_HARD_MAX, n);
}

export function tokenRatesFrom(env: Env): TokenRates {
  return {
    promptPerMillion: posNumber(env.AI_USD_PER_MILLION_PROMPT_TOKENS, DEFAULT_PROMPT_USD_PER_MILLION),
    completionPerMillion: posNumber(env.AI_USD_PER_MILLION_COMPLETION_TOKENS, DEFAULT_COMPLETION_USD_PER_MILLION),
  };
}

export function usdToMicros(usd: number): number {
  return Math.round(usd * 1_000_000);
}

export function microsToUsd(micros: number): number {
  return Math.round(micros) / 1_000_000;
}

/** Ceiling so a fractional micro-dollar still counts. */
export function tokenCostMicros(promptTokens: number, completionTokens: number, rates: TokenRates): number {
  const prompt = Math.max(0, promptTokens) * rates.promptPerMillion / 1_000_000;
  const completion = Math.max(0, completionTokens) * rates.completionPerMillion / 1_000_000;
  return Math.max(1, Math.ceil((prompt + completion) * 1_000_000));
}

export function worstCaseMicros(rates: TokenRates): number {
  return tokenCostMicros(WORST_PROMPT_TOKENS, MAX_TOKENS, rates);
}

export function usageCostMicros(
  usage: { prompt_tokens?: unknown; completion_tokens?: unknown } | null | undefined,
  rates: TokenRates,
): number | null {
  if (!usage) return null;
  const prompt = usage.prompt_tokens;
  const completion = usage.completion_tokens;
  if (typeof prompt !== "number" || typeof completion !== "number") return null;
  if (!Number.isFinite(prompt) || !Number.isFinite(completion) || prompt < 0 || completion < 0) return null;
  if (prompt === 0 && completion === 0) return null;
  return tokenCostMicros(prompt, completion, rates);
}

export function utcMonth(now: number): string {
  return new Date(now).toISOString().slice(0, 7);
}

export interface MonthReserve {
  allowed: boolean;
  micros: number;
}

/** In-memory month ledger used when the Postgres RPC is missing. Per isolate. */
export function reserveMonthMemory(
  ledger: MonthLedger,
  now: number,
  reserveMicros: number,
  maxMicros: number,
): MonthReserve {
  const month = utcMonth(now);
  if (ledger.month !== month) {
    ledger.month = month;
    ledger.micros = 0;
  }
  if (ledger.micros >= maxMicros) return { allowed: false, micros: ledger.micros };
  ledger.micros += reserveMicros;
  return { allowed: true, micros: ledger.micros };
}

export function settleMonthMemory(ledger: MonthLedger, now: number, reservedMicros: number, actualMicros: number): void {
  if (ledger.month !== utcMonth(now)) return;
  ledger.micros = Math.max(0, ledger.micros - reservedMicros + actualMicros);
}

export function budgetReply(lang: Lang): string {
  if (lang === "pl") return "Magic odpoczywa do końca miesiąca. Przyciski poniżej i tak znajdą dla ciebie grę.";
  if (lang === "en") return "Magic is resting for the rest of the month. The buttons below still find you a game.";
  return "Magic hviler ut måneden. Knappene under finner likevel et spill.";
}

export function normalizeLang(raw: unknown): Lang {
  const v = String(raw || "").toLowerCase();
  if (v.startsWith("pl")) return "pl";
  if (v.startsWith("en")) return "en";
  return "no";
}

export function normalizeMood(raw: unknown): Mood | null {
  const v = String(raw || "").toLowerCase();
  return (MOODS as readonly string[]).includes(v) ? v as Mood : null;
}

export type MessagesResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; error: "bad" | "too_long" };

export function normalizeMessages(raw: unknown): MessagesResult {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) return { ok: false, error: "bad" };
  const messages: ChatMessage[] = [];
  for (const item of raw.slice(-MAX_HISTORY)) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") continue;
    const text = content.trim();
    if (!text) continue;
    if (text.length > MAX_MESSAGE_CHARS) return { ok: false, error: "too_long" };
    messages.push({ role, content: text });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") return { ok: false, error: "bad" };
  return { ok: true, messages };
}

export function normalizeRecent(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const slug = item.trim().toLowerCase();
    if (!GAME_BY_SLUG.has(slug) || out.includes(slug)) continue;
    out.push(slug);
    if (out.length >= 8) break;
  }
  return out;
}

export function normalizeToken(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const token = raw.trim();
  if (!/^[A-Za-z0-9-]{8,80}$/.test(token)) return "";
  return token;
}

const CRISIS = [
  /suicid/i,
  /selvmord/i,
  /selvskad/i,
  /samob[oó]j/i,
  /kill myself/i,
  /want to die/i,
  /end my life/i,
  /hurt myself/i,
  /self-harm/i,
  /chc[eę] umrze/i,
  /nie chc[eę] [zż]y[cć]/i,
  /zabi[cć] si[eę]/i,
  /vil d[øo]\b/i,
  /orke[rt] ikke/i,
  /panic attack/i,
  /atak paniki/i,
  /panikkanfall/i,
  /depresj/i,
  /depress/i,
  /anxiety/i,
  /\bangst\b/i,
  /psycholog/i,
  /psykolog/i,
  /terapi/i,
  /\btherapy\b/i,
  /medical advice/i,
  /medisinsk/i,
  /lekarsk/i,
  /kryzys/i,
  /\bcrisis\b/i,
];

export function isCrisis(text: string): boolean {
  return CRISIS.some((re) => re.test(text));
}

export function boundaryReply(lang: Lang): string {
  if (lang === "pl") {
    return "Jestem tylko towarzyszem krótkiej przerwy na grę, dla zabawy. To nie jest pomoc medyczna ani psychologiczna.";
  }
  if (lang === "en") {
    return "I'm only a short-break game companion, here for fun. This isn't medical or psychological advice.";
  }
  return "Jeg er bare en kort spillpause for moro skyld. Dette er ikke medisinsk eller psykologisk hjelp.";
}

export function limitReply(lang: Lang, reason: string): string {
  const copy: Record<Lang, Record<string, string>> = {
    no: {
      user_daily: "Magic har småpratet nok for i dag. Velg en knapp under, så finner jeg et spill likevel.",
      user_hourly: "Magic trenger en liten pause. Velg en knapp under, så foreslår jeg et spill med en gang.",
      global_daily: "Magic hviler litt nå. Knappene under finner likevel et spill til deg.",
    },
    en: {
      user_daily: "Magic has chatted enough for today. Pick a button below and I'll still suggest a game.",
      user_hourly: "Magic needs a short rest. Pick a button below and I'll suggest a game right away.",
      global_daily: "Magic is resting for a bit. The buttons below still find you a game.",
    },
    pl: {
      user_daily: "Magic ma już dość pogaduszek na dziś. Wybierz przycisk poniżej, a i tak podpowiem grę.",
      user_hourly: "Magic potrzebuje krótkiej przerwy. Wybierz przycisk poniżej, a od razu podpowiem grę.",
      global_daily: "Magic chwilę odpoczywa. Przyciski poniżej i tak znajdą dla ciebie grę.",
    },
  };
  return copy[lang][reason] || copy[lang].user_daily;
}

export function tooLongReply(lang: Lang): string {
  if (lang === "pl") return "To dość długa wiadomość. Napisz krócej, najwyżej 300 znaków, a poszukam gry.";
  if (lang === "en") return "That's a long note. Keep it under 300 characters and I'll look for a game.";
  return "Det var en lang melding. Hold den under 300 tegn, så finner jeg et spill.";
}

export function localReply(lang: Lang, mood: Mood | null, game: Game): string {
  const title = game.title[lang];
  const blurb = game.blurb[lang];
  const line: Record<Lang, Record<string, string>> = {
    no: {
      quick: `Ett minutt er nok. ${title} er kort og kvikk. ${blurb}`,
      relax: `Da senker vi skuldrene. ${title} er en rolig liten pause. ${blurb}`,
      funny: `Her er noe å smile av: ${title}. ${blurb}`,
      puzzle: `En liten gåte passer nå. Prøv ${title}. ${blurb}`,
      any: `Jeg ville valgt ${title} akkurat nå. ${blurb}`,
    },
    en: {
      quick: `A minute is plenty. ${title} is short and quick. ${blurb}`,
      relax: `Let's drop our shoulders. ${title} is a calm little break. ${blurb}`,
      funny: `Here's something to smile at: ${title}. ${blurb}`,
      puzzle: `A small puzzle fits right now. Try ${title}. ${blurb}`,
      any: `I'd pick ${title} right now. ${blurb}`,
    },
    pl: {
      quick: `Minuta wystarczy. ${title} — krótko i żwawo. ${blurb}`,
      relax: `Opuszczamy ramiona. ${title} to spokojna mała przerwa. ${blurb}`,
      funny: `Mam coś do uśmiechu: ${title}. ${blurb}`,
      puzzle: `Mała zagadka pasuje teraz. Spróbuj: ${title}. ${blurb}`,
      any: `Teraz wybrałbym: ${title}. ${blurb}`,
    },
  };
  return line[lang][mood || "any"];
}

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function pickGame(opts: {
  mood: Mood | null;
  recent: string[];
  text: string;
  salt: number;
  lang?: Lang;
}): Game {
  const text = opts.text.toLowerCase();
  const available = gamesForLang(opts.lang ?? "no");
  const named = available.filter((g) => {
    const names = [g.slug, g.title.no, g.title.en, g.title.pl, ...g.alias];
    return names.some((n) => n.length >= 3 && text.includes(n.toLowerCase()));
  });
  if (named.length) return named[0];

  let pool = available.filter((g) => g.moods.length && (!opts.mood || g.moods.includes(opts.mood)));
  if (!pool.length) pool = available.filter((g) => g.moods.length);
  const last = opts.recent[0];
  const fresh = pool.filter((g) => g.slug !== last);
  const use = fresh.length ? fresh : pool;
  const ranked = opts.mood
    ? [...use].sort((a, b) => Number(a.moods[0] !== opts.mood) - Number(b.moods[0] !== opts.mood))
    : use;
  return ranked[Math.abs(opts.salt) % ranked.length];
}

export function cardFor(game: Game, lang: Lang): { slug: string; title: string; path: string } {
  return { slug: game.slug, title: game.title[lang], path: game.path[lang] };
}

const BANNED_REPLY = [
  /strøm/i,
  /\bstrom\b/i,
  /\bpower\b/i,
  /prąd/i,
  /\bprad\b/i,
  /angielski elektryk/i,
  /\bdefender\b/i,
  /space invaders/i,
  /\bkling\b/i,
  /\bjacek\b/i,
  /taczala/i,
  /\bai\b/i,
  /language model/i,
  /sztuczn/i,
  /kunstig intelligens/i,
  /chatgpt/i,
  /\bgrok\b/i,
  /openai/i,
];

export function replyAllowed(text: string, lang?: Lang): boolean {
  if (BANNED_REPLY.some((re) => re.test(text))) return false;
  // Odyniec atakuje is Polish-only: outside Polish, a reply that names it is replaced.
  if (lang && lang !== "pl" && /dzik|odyniec|odyńc/i.test(text)) return false;
  return true;
}

export function clampSentences(text: string, max = 3): string {
  const clean = text.replace(/https?:\/\/\S+/g, "").replace(/[*_`#]/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const parts = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const cut = (parts.length ? parts : [clean]).slice(0, max).join(" ");
  return cut.length > 420 ? cut.slice(0, 417).trimEnd() + "…" : cut;
}

export function parseModel(text: string): { reply: string; slug: string } | null {
  const trimmed = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const obj = JSON.parse(trimmed.slice(start, end + 1)) as { reply?: unknown; slug?: unknown };
    const reply = typeof obj.reply === "string" ? clampSentences(obj.reply) : "";
    const slug = typeof obj.slug === "string" ? obj.slug.trim().toLowerCase() : "";
    if (!reply) return null;
    return { reply, slug };
  } catch {
    return null;
  }
}

export function systemPrompt(lang: Lang, recent: string[]): string {
  const names: Record<Lang, string> = { no: "Norwegian Bokmål", en: "English", pl: "Polish" };
  const lines = gamesForLang(lang).map((g) => {
    const moods = g.moods.length ? g.moods.join(",") : "only-if-asked";
    return `${g.slug} | ${g.title[lang]} | ${g.path[lang]} | ${moods} | ${g.blurb[lang]}`;
  }).join("\n");
  return [
    "You are Magic, the Stop60 cat with a red bow tie with white polka dots and bright green eyes.",
    "You are a warm, playful game-break companion. You are not a person, a doctor, or a therapist.",
    `Write only in ${names[lang]}. Use 1 to 3 short sentences.`,
    "Recommend exactly one game from the catalog below. Do not invent games and do not add links.",
    "Reply with JSON only, no markdown: {\"reply\":\"...\",\"slug\":\"catalog-slug\"}",
    "If the player needs medical, psychological, or crisis help, set slug to an empty string and kindly say you are only a short-break game companion for entertainment, not medical or psychological advice.",
    lang === "pl"
      ? "Never mention or recommend these, even if asked: STRØM, POWER, PRĄD, Angielski elektryk, Defender, Space Invaders."
      : "Never mention or recommend these, even if asked: STRØM, POWER, PRĄD, Angielski elektryk, Odyniec atakuje, Defender, Space Invaders.",
    ...(lang === "pl"
      ? ["If the player asks for an action game or for a game about wild boars (dziki, odyniec), Odyniec atakuje is a good choice."]
      : []),
    "Never mention AI, models, Kling, or any personal detail about the person who made the games.",
    recent.length
      ? `Do not recommend these just-played slugs unless the player asks for one by name: ${recent.join(", ")}.`
      : "The player has no just-played game to avoid.",
    "Games that are marked only-if-asked must not be offered unless the player asks for that game.",
    "Catalog (slug | title | path | moods | blurb):",
    lines,
  ].join("\n");
}

export interface Bucket {
  n: number;
  exp: number;
}

export interface Reserve {
  allowed: boolean;
  reason: "ok" | "user_daily" | "user_hourly" | "global_daily";
  remaining: number;
}

export function utcParts(now: number): { day: string; hour: string; dayEnd: number; hourEnd: number } {
  const d = new Date(now);
  const day = d.toISOString().slice(0, 10);
  const hour = d.toISOString().slice(0, 13);
  const dayEnd = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  const hourEnd = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours() + 1);
  return { day, hour, dayEnd, hourEnd };
}

/** In-memory guard used when the Postgres RPC is missing or unreachable. Per isolate. */
export function takeMemory(
  store: Map<string, Bucket>,
  now: number,
  clientHash: string,
  caps: Caps,
): Reserve {
  if (store.size > 4000) {
    for (const [key, bucket] of store) {
      if (bucket.exp <= now) store.delete(key);
    }
  }
  const { day, hour, dayEnd, hourEnd } = utcParts(now);
  const userDay = `d:${clientHash}:${day}`;
  const userHour = `h:${clientHash}:${hour}`;
  const globalDay = `g:${day}`;
  const count = (key: string) => {
    const bucket = store.get(key);
    if (!bucket || bucket.exp <= now) return 0;
    return bucket.n;
  };
  const dayN = count(userDay);
  const hourN = count(userHour);
  const globalN = count(globalDay);
  if (dayN >= caps.daily) return { allowed: false, reason: "user_daily", remaining: 0 };
  if (hourN >= caps.hourly) return { allowed: false, reason: "user_hourly", remaining: Math.max(0, caps.daily - dayN) };
  if (globalN >= caps.global) return { allowed: false, reason: "global_daily", remaining: Math.max(0, caps.daily - dayN) };
  const bump = (key: string, exp: number) => {
    const bucket = store.get(key);
    const n = !bucket || bucket.exp <= now ? 1 : bucket.n + 1;
    store.set(key, { n, exp });
  };
  bump(userDay, dayEnd);
  bump(userHour, hourEnd);
  bump(globalDay, dayEnd);
  return { allowed: true, reason: "ok", remaining: Math.max(0, caps.daily - (dayN + 1)) };
}

export function retryAfterSeconds(now: number, reason: string): number {
  const { dayEnd, hourEnd } = utcParts(now);
  if (reason === "user_hourly") return Math.max(1, Math.ceil((hourEnd - now) / 1000));
  return Math.max(1, Math.ceil((dayEnd - now) / 1000));
}
