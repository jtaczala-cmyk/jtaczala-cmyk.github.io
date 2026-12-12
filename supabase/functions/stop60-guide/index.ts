// Magic, the Stop60 guide.
//
// Deploy (project oqvqvpvlmmyxivqpaifl):
//   supabase secrets set AI_API_KEY=… AI_CHAT_ENABLED=true
//   supabase functions deploy stop60-guide
// verify_jwt is false in supabase/config.toml so the public site can call this
// without a user account. AI_API_KEY stays in secrets, never in the browser.
//
// Kill switch: set AI_CHAT_ENABLED to "false" or "0" (or remove AI_API_KEY).
// The function then returns HTTP 200 { mode: "fallback", aiEnabled: false }
// and does not call the model.
//
// Optional durable limits: run guide_usage.sql once in the SQL editor.
// Without that table the function uses an in-memory per-isolate guard.
// MAX_MONTHLY_USD defaults to 4.80 and is clamped at 5.00. At or above that
// accumulated UTC-month estimate, the model is not called.

import { handleRequest, type Deps } from "./handle.ts";
import type { Bucket, Env, MonthLedger } from "./logic.ts";

const memory = new Map<string, Bucket>();
const monthLedger: MonthLedger = { month: "", micros: 0 };

export function liveDeps(): Deps {
  return {
    env: (): Env => ({
      AI_API_KEY: Deno.env.get("AI_API_KEY") ?? "",
      AI_API_BASE_URL: Deno.env.get("AI_API_BASE_URL") ?? "",
      AI_MODEL: Deno.env.get("AI_MODEL") ?? "",
      AI_CHAT_ENABLED: Deno.env.get("AI_CHAT_ENABLED") ?? "",
      SUPABASE_URL: Deno.env.get("SUPABASE_URL") ?? "",
      SUPABASE_SERVICE_ROLE_KEY: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      MAX_USER_DAILY_REQUESTS: Deno.env.get("MAX_USER_DAILY_REQUESTS") ?? "",
      MAX_USER_HOURLY_REQUESTS: Deno.env.get("MAX_USER_HOURLY_REQUESTS") ?? "",
      MAX_GLOBAL_DAILY_REQUESTS: Deno.env.get("MAX_GLOBAL_DAILY_REQUESTS") ?? "",
      MAX_MONTHLY_USD: Deno.env.get("MAX_MONTHLY_USD") ?? "",
      AI_USD_PER_MILLION_PROMPT_TOKENS: Deno.env.get("AI_USD_PER_MILLION_PROMPT_TOKENS") ?? "",
      AI_USD_PER_MILLION_COMPLETION_TOKENS: Deno.env.get("AI_USD_PER_MILLION_COMPLETION_TOKENS") ?? "",
    }),
    now: () => Date.now(),
    memory,
    monthLedger,
    fetch: globalThis.fetch.bind(globalThis),
  };
}

Deno.serve((req) => handleRequest(req, liveDeps()));
