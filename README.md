# Attune

A calm, voice-first space for thinking through everyday decisions — before, during, and after they happen. Attune isn't a calendar or a habit tracker. It's a decision-support tool that helps you weigh a choice against three things at once: what's happening in your **body**, what's happening in your **mind**, and what's happening in your **environment** — and whether the thing you're about to do is worth the energy it costs.

You describe a decision out loud (an evening commitment, a high-stakes work call, a hard conversation, a training session, or anything else), and Attune walks you through preparing for it, weighing cost against value, planning a few concrete moves, and reflecting afterward so the next decision gets easier.

## The idea

Most "should I do this?" questions aren't yes or no. They're: at what cost, for what value, and on what terms. Attune is built around that framing. Each decision runs through the same engine — a body / mind / environment check, a cost-vs-value weighing, a soft line and a recovery buffer — while the content underneath adapts to the kind of decision you're facing.

## Screens

- **Speak** — capture any decision by voice
- **Baseline** — your normal (sleep, energy, food, sensitivities, boundaries), so it can read your unusual
- **Prepare** — think a decision through in advance
- **Sense** — a body / mind / environment check, in the moment or ahead of time
- **Decide** — weigh energy cost against potential value, with an adjustable line
- **Plan** — turn the decision into a few small, concrete moves
- **Reflect** — learn from how it actually went
- **Patterns** — what's emerging across your decisions over time

## Signature

The recurring visual is an **energy arc**: your day from wake to sleep, with the decision, your soft line, and bedtime plotted against your own energy curve. The app speaks to you in a serif voice; your data and controls stay in a clean sans. Body, mind, and environment each carry their own colour.

## Stack

- **React 18** + **Vite** — fast dev server and build
- **lucide-react** — icons
- **vite-plugin-pwa** — installable to a phone home screen, works offline
- **Vercel Serverless Function + LLM API (OpenAI or Anthropic)** — optional live reflections (see below)
- No CSS framework — all styling is inline design tokens, so the visual system lives in one place

## Live reflections (optional)

By default the preset decision types are scripted, so the demo runs the same way every time with no setup. There's also a **live path**: when you type your own decision on the Speak screen and tap *Reflect*, the app sends it — plus your baseline — to a serverless function (`api/reflect.js`) that calls an LLM and returns a full, tailored reflection. If no key is configured, it falls back to the scripted version, so nothing breaks.

The function works with **either provider** — set whichever key you have in Vercel:

1. Get an API key — from the [OpenAI Platform](https://platform.openai.com) (`OPENAI_API_KEY`) or the [Anthropic Console](https://console.anthropic.com) (`ANTHROPIC_API_KEY`). Either way it's pay-as-you-go and separate from a chat subscription.
2. In your Vercel project: **Settings → Environment Variables** → add the key. **Never put it in the code or the repo** — the function reads it from the environment at runtime.
3. Redeploy.

The key stays server-side and is never exposed to the browser. To switch providers, just change the env var — no code edit. The default model is `gpt-4o-mini` (about $0.15 / $0.60 per million input/output tokens — roughly a twentieth of a cent per reflection); bump it to `gpt-4.1-mini` in `api/reflect.js` for higher quality.

### Protecting the demo

Because a public URL calls the API on *your* key, there are two layers of protection:

**1. Spend limit in the Console (essential, zero code).** In the [Anthropic Console](https://console.anthropic.com) billing settings, set a low monthly usage limit (e.g. $5). This is a true hard ceiling — the API simply stops once it's reached — and it protects you no matter what, with no setup.

**2. Hard daily cap in the app (Option B).** The function limits live reflections per day and, once the cap is hit, returns "limit reached" *before* spending any tokens; the app then shows the always-on scripted examples. Set these environment variables in Vercel:

- `DAILY_LIMIT` — reflections allowed per day. Default `75` ≈ ~$1/day on Sonnet 4.6 (~$0.30/day on Haiku). A normal evaluation session is only a handful of calls, so 75 leaves judges plenty of room while capping abuse.
- A datastore for the counter (free) — set **either** pair: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (from [Upstash](https://upstash.com)), or `KV_REST_API_URL` + `KV_REST_API_TOKEN` (from Vercel's KV/Marketplace store).

If no datastore is configured, the daily cap is skipped and the app still works — the Console spend limit is your ceiling in that case. The cap also fails open on any datastore error, so a store hiccup never takes the demo down.

**Optional access code.** Set `DEMO_PASSCODE` to *also* require a shared code (off by default; leave unset to keep the demo open for judges).

## Run it locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Deploy

This is a static site — any host works. It's set up for a zero-config deploy on Vercel or Netlify: point the host at this repo, and it runs `npm install` and `npm run build` for you. The build output is the `dist/` folder.

## Notes

The preset decision types are scripted so the core experience is deterministic and demo-safe; the live path (above) wires the same experience to a real model for any decision you type. Voice input is simulated in this version; real speech-to-text and optional wearable data (sleep, heart rate, recovery) are on the roadmap.

The health handling is deliberately conservative: Attune organises observations and flags general considerations, but it does not interpret anything medically and always defers to a qualified professional.
