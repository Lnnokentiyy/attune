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


## Notes

The preset decision types are scripted so the core experience is deterministic and demo-safe; the live path (above) wires the same experience to a real model for any decision you type. Voice input is simulated in this version; real speech-to-text and optional wearable data (sleep, heart rate, recovery) are on the roadmap.

The health handling is deliberately conservative: Attune organises observations and flags general considerations, but it does not interpret anything medically and always defers to a qualified professional.
