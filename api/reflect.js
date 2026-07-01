// Vercel Serverless Function — runs on the server, NOT in the browser.
// Your API key lives here as an environment variable and is never sent to
// the client. The browser only calls POST /api/reflect.
//
// PROVIDER: set whichever key you have in Vercel —
//   ANTHROPIC_API_KEY  -> uses Claude (default when present)
//   OPENAI_API_KEY     -> uses OpenAI
//
// COST PROTECTION (Option B): a hard per-day cap on live reflections.
//   Set DAILY_LIMIT (a number of reflections/day; default 75 ≈ ~$1/day on Sonnet).
//   Requires a small free datastore for the counter — set EITHER pair:
//     UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN   (Upstash direct)
//     KV_REST_API_URL        + KV_REST_API_TOKEN          (Vercel KV)
//   If no store is configured, the cap is skipped (app still works); the real
//   hard ceiling in that case is the spend limit you set in the Anthropic Console.
//
// OPTIONAL access code: set DEMO_PASSCODE to also require a shared code.
//   Leave it unset to keep the demo open (recommended for judges).

const ICON_NAMES = [
  "Utensils", "AlarmClock", "Eye", "Sparkles", "Wind", "Snowflake", "Moon",
  "Sunrise", "MessageCircle", "Brain", "ShieldCheck", "Heart", "Zap", "Clock",
  "Coffee", "Activity", "Compass",
];

const SYSTEM = `You are the reasoning engine inside "Attune", a calm decision-support app.
The user describes a real decision they are weighing. Using their baseline profile,
you help them think it through across body, mind, and environment, and weigh the
energy cost against the potential value.

You must reply with ONLY a single JSON object (no prose, no markdown fences) with
exactly these fields:

{
  "intro": string,            // 1-2 warm sentences naming the real trade-off. Serif "voice" of the app.
  "eventT": number,           // the event's start time in MINUTES since midnight if one is implied, else 1110 (6:30pm)
  "eventLabel": string,       // 2-3 words for the timeline marker, e.g. "flight 9am"
  "venue": string,            // 1-3 words, e.g. "Conference room"
  "setting": string,          // short phrase, e.g. "Busy, high-stakes"
  "showPeople": boolean,      // true if the decision involves a specific person/counterpart worth preparing for
  "who": string,              // if showPeople: one sentence about the counterpart. else ""
  "questions": string[],      // if showPeople: 3-4 sharp questions to carry in. else []
  "altNote": string,          // if NOT showPeople: one reflective sentence. else ""
  "prepItems": [ [iconName, title, description], ... ],   // 4-5 items. iconName MUST be from the allowed list.
  "costTags": string[],       // 2-4 short energy-cost factors
  "valueTags": string[],      // 2-4 short potential-value factors
  "costLevel": string,        // one of: "Low", "Moderate", "High"
  "valueLevel": string,       // short phrase, e.g. "High", "Worth weighing"
  "verdict": string,          // 2-3 sentences: a conditional recommendation with a clear line and a recovery buffer
  "recItems": [ [iconName, title, description], ... ],    // 5-6 concrete moves. iconName from allowed list.
  "reflectNote": string,      // a plausible first-person "morning after" voice note about how it went
  "reflectInsight": string    // one sentence naming the transferable pattern worth keeping
}

Allowed iconName values (use ONLY these): ${ICON_NAMES.join(", ")}.

Tone: calm, intelligent, specific, never clinical or preachy. Ground every item in the
user's baseline (sleep, energy pattern, food, sensitivities, boundaries, treatment).
Never give medical advice; if health is relevant, keep it general and defer to a professional.`;

/* --------------------------------------------- daily cap (Redis via REST) */
export function storeCreds() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function redisCmd(creds, parts) {
  const path = parts.map(encodeURIComponent).join("/");
  const r = await fetch(`${creds.url}/${path}`, {
    headers: { Authorization: `Bearer ${creds.token}` },
  });
  if (!r.ok) throw new Error("store error " + r.status);
  const j = await r.json();
  return j.result;
}

// Increments today's counter and reports whether we're still under the limit.
// DAILY_LIMIT reflections are allowed per UTC day. Fails OPEN on any error so
// a store hiccup never takes the demo down.
export async function checkDailyCap() {
  const creds = storeCreds();
  if (!creds) return { ok: true, skipped: true };
  const limit = parseInt(process.env.DAILY_LIMIT || "75", 10);
  const day = new Date().toISOString().slice(0, 10); // UTC YYYY-MM-DD
  const key = `attune:day:${day}`;
  try {
    const n = await redisCmd(creds, ["incr", key]);
    if (n === 1) {
      try { await redisCmd(creds, ["expire", key, "172800"]); } catch {}
    }
    return { ok: n <= limit, count: n, limit };
  } catch (e) {
    return { ok: true, skipped: true, error: String(e) };
  }
}

/* --------------------------------------------------------- LLM providers */
async function callOpenAI(key, system, user) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.7,
      max_tokens: 1600,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!r.ok) throw new Error("OpenAI API error: " + (await r.text()));
  const data = await r.json();
  return data.choices?.[0]?.message?.content || "";
}

async function callAnthropic(key, system, user) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6", // ~1.5c/reflection. Use "claude-haiku-4-5-20251001" for ~0.5c.
      max_tokens: 1600,
      temperature: 0.7,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!r.ok) throw new Error("Anthropic API error: " + (await r.text()));
  const data = await r.json();
  return (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
}

/* -------------------------------------------------------------- handler */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!anthropicKey && !openaiKey) {
    return res.status(500).json({
      error: "No API key set. Add ANTHROPIC_API_KEY (or OPENAI_API_KEY) in Vercel.",
    });
  }

  try {
    const body =
      typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const { decision, baseline, code } = body;

    // Optional access code (off unless DEMO_PASSCODE is set).
    const passcode = process.env.DEMO_PASSCODE;
    if (passcode && code !== passcode) {
      return res.status(401).json({ error: "Invalid or missing access code" });
    }

    // Hard daily cap — refuse BEFORE spending tokens once the limit is hit.
    const cap = await checkDailyCap();
    if (!cap.ok) {
      return res.status(429).json({ error: "Daily demo limit reached", limit: cap.limit });
    }

    const userMsg =
      `The person's baseline profile:\n${JSON.stringify(baseline, null, 2)}\n\n` +
      `The decision they are weighing:\n"${decision}"\n\n` +
      `Return the JSON object.`;

    const raw = anthropicKey
      ? await callAnthropic(anthropicKey, SYSTEM, userMsg)
      : await callOpenAI(openaiKey, SYSTEM, userMsg);

    let text = raw.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("No JSON in model output");
    const parsed = JSON.parse(text.slice(start, end + 1));

    return res.status(200).json(parsed);
  } catch (e) {
    return res.status(500).json({ error: "Reflection failed", detail: String(e) });
  }
}
