import React, { useState } from "react";
import {
  Mic, Menu, X, User, Moon, Sunrise, Heart, Brain, Wind, Thermometer,
  Battery, Clock, Check, ChevronRight, Sparkles, Coffee, Snowflake,
  ArrowRight, Plus, Activity, Scale, Compass, TrendingUp, MessageCircle,
  Lightbulb, ShieldCheck, AlarmClock, Utensils, Volume2, Zap, Eye, Bed,
  Briefcase, Dumbbell, Users,
} from "lucide-react";

/* Icon names the LLM is allowed to return, mapped to components.
   Live reflections send icon names back as strings; scripted cases pass
   the component directly. The render resolves either form. */
const ICONMAP = {
  Utensils, AlarmClock, Eye, Sparkles, Wind, Snowflake, Moon, Sunrise,
  MessageCircle, Brain, ShieldCheck, Heart, Zap, Clock, Coffee, Activity,
  Compass, Users, Briefcase, Dumbbell, Bed, Battery, Thermometer, Volume2,
  Lightbulb, Scale, TrendingUp,
};
const resolveIcon = (raw) =>
  typeof raw === "string" ? ICONMAP[raw] || Compass : raw || Compass;
const asText = (v, ...args) => (typeof v === "function" ? v(...args) : v);

/* ---------------------------------------------------------------- tokens */
const C = {
  night: "#1B1A22", nightDeep: "#131218", surface: "#262430", surfaceUp: "#312F3C",
  line: "rgba(255,255,255,0.08)", line2: "rgba(255,255,255,0.16)",
  text: "#ECE7E0", sub: "#ABA4B4", faint: "#746D80",
  body: "#8FC2A6", mind: "#9CA8E6", env: "#E2B679", accent: "#EB9270",
  bodyG: "rgba(143,194,166,0.15)", mindG: "rgba(156,168,230,0.15)",
  envG: "rgba(226,182,121,0.15)", accentG: "rgba(235,146,112,0.16)",
};
const F = {
  serif: 'Georgia, "Iowan Old Style", "Palatino Linotype", serif',
  sans: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

/* --------------------------------------------------------------- content */
const USER = {
  name: "Sofia",
  place: "Dubai",
  sleep: "10:00 PM – 6:30 AM",
  energy: "Sharp till noon · dips ~3 PM · second wind ~7 PM · fades fast after 10",
  food: "Light eater — skips lunch when busy, crashes on sugar",
  sensitive: ["Runs cold", "Loud, crowded rooms", "Over-air-conditioning"],
  routines: "Morning walk · evening wind-down · no screens past 10:30",
  treatment: "Fertility treatment — hormone injections, evenings",
  values: "Real connection · energy reserved for creative work · intentional yeses",
  boundaries: "Protect sleep on weeknights · max two evening commitments a week",
  good: "Clear-headed, warm, present — not wired",
};

function formatTime(mins) {
  let h = Math.floor(mins / 60), m = mins % 60;
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12; if (h === 0) h = 12;
  return `${h}:${m.toString().padStart(2, "0")} ${ap}`;
}

/* Each "case" is a decision the person is weighing. The app's logic —
   body/mind/environment, cost vs value, plan, reflect — stays fixed;
   only the content underneath it changes with the case. */
const CASES = {
  generic: {
    icon: Compass,
    chip: null,
    label: "Something else",
    transcript: "",
    eventT: 1110, eventLabel: "your plan",
    venue: "Wherever it happens", setting: "Unknown yet",
    intro: (evt, soft, bed) =>
      `Whatever this is, the same questions apply: what does the boundary protect, what's the actual value on offer, and where's your line.`,
    showPeople: false,
    altNote: "There's no counterpart to prep questions for here — but the same trade-off holds: know what you're spending, and what you're hoping to get.",
    prepItems: [
      [Utensils, "Cover the basics first", "Eaten, rested, warm enough — rule out the obvious before anything else."],
      [AlarmClock, "Set a soft line", "A gentle check-in point, not a hard rule."],
      [Eye, "Watch your body", "Notice the shift from present to just pushing through."],
      [Sparkles, "Worth extending if", "you're getting something you can't get later."],
      [Wind, "Clear signal to stop", "you're performing energy instead of feeling it."],
    ],
    costTags: ["Time", "Energy", "Focus"],
    valueTags: ["Progress", "Clarity"],
    costLevel: "Moderate", valueLevel: "Worth weighing",
    verdict: (evt, why, exitTime, buffer) =>
      `Hard to call this one without more detail — but the mechanics hold: know why the line matters (${why}), hold to ${exitTime} unless something genuine changes your mind, and build in ${buffer} to recover.`,
    recItems: [
      [Utensils, "Cover the basics", "Food, warmth, rest — before anything else."],
      [AlarmClock, "Set your line", "Decide it now, before you're in the middle of it."],
      [Sunrise, "Protect what comes after", "Build in recovery time in advance, not once you're depleted."],
    ],
    reflectNote: "It went a certain way — worth noting what you'd repeat and what you wouldn't.",
    reflectInsight: "Even without a template for this one, the pattern worth keeping is the same: decide your line before you're in it, not during.",
  },
  evening: {
    icon: Users,
    chip: "An evening commitment",
    label: "Evening commitment",
    transcript: "Tonight I have plans that start at 6:30. I usually go to bed at 10. What should I consider?",
    eventT: 1110, eventLabel: "plans 6:30",
    venue: "Restaurant", setting: "Restaurant — moderate",
    intro: (evt, soft, bed) =>
      `Plans at ${evt} against a bedtime that protects real things. Before deciding how to hold the evening — let's find out what the bedtime is actually protecting.`,
    showPeople: true,
    who: "A founder you're meeting for the first time, introduced by a mutual contact.",
    questions: [
      "What are they building right now, and why?",
      "What's the hardest lesson from their last company?",
      "Who do they know here that might matter to your work?",
      "What's a belief they've changed their mind about this year?",
    ],
    prepItems: [
      [Utensils, "Eat before, not after", "You crash by 9 if you skip dinner — front-load it."],
      [AlarmClock, "Soft exit around bedtime minus 30", "A gentle cue, not a rule."],
      [Eye, "Watch your body", "Warmth fading and the wired-but-tired edge late in the night."],
      [Sparkles, "Worth extending if", "you're learning something you couldn't get anywhere else."],
      [Wind, "Clear signal to leave", "you're performing energy instead of feeling it."],
    ],
    costTags: ["Late night", "Cold venue", "Skipped dinner"],
    valueTags: ["Real connection", "New network", "Fresh ideas"],
    costLevel: "Moderate", valueLevel: "High",
    verdict: (evt, why, exitTime, buffer) =>
      `Go. The value is real and the cost is mostly the morning after — which you can buffer in advance. Treat ${exitTime} as your line, and start tomorrow ${buffer} later. Cross the line only if something genuine is opening, not out of momentum.`,
    recItems: [
      [Utensils, "Eat before, not after", "Warm meal early — beat the crash."],
      [Snowflake, "Bring a layer", "You run cold and the venue won't."],
      [AlarmClock, "Soft-exit cue", "A quiet check-in alarm, labelled that way — not \"leave.\""],
      [MessageCircle, "Carry a few real questions", "Ones that make the conversation worth the energy."],
      [Sunrise, "Protect the morning", "Start later, nothing demanding before you've eaten."],
      [Moon, "If you stay late", "Lights low on the way home, water, no screens."],
    ],
    reflectNote: "It ran long — stayed past the line. Worth it — real conversation, two useful introductions. Wired going to bed, a little flat this morning.",
    reflectInsight: "You crossed the line and it paid off. The cost landed exactly where predicted. The pattern worth keeping: cross the boundary for genuine value, and protect the next morning in advance, not after.",
  },
  negotiation: {
    icon: Briefcase,
    chip: "A high-stakes work conversation",
    label: "High-stakes work conversation",
    transcript: "I have a negotiation call at 4 today about my contract. I'm already tired from the week. What should I consider?",
    eventT: 960, eventLabel: "call 4:00",
    venue: "Meeting room", setting: "Meeting room — quiet",
    intro: (evt, soft, bed) =>
      `A call at ${evt}, and you're already running on a depleted week. Fatigue changes what you'll accept — worth naming that before you're on the call.`,
    showPeople: true,
    who: "The other side likely has more information than you about their real constraints.",
    questions: [
      "What's my walk-away number, really — not the tired version?",
      "What can I give cheaply that costs them little and buys goodwill?",
      "What's the cost of asking for a day to think it over?",
      "What am I about to concede because I'm tired, not because it's fair?",
    ],
    prepItems: [
      [Utensils, "Eat and hydrate beforehand", "Low fuel makes you concede faster — don't negotiate hungry."],
      [AlarmClock, "Give yourself an out", "\"Let me get back to you\" is always available, tired or not."],
      [Eye, "Watch your body", "Tightness in the chest or jaw is a sign you're deciding from stress, not judgment."],
      [Sparkles, "Worth pushing through if", "the terms genuinely improve and you can tell the difference clearly."],
      [Wind, "Clear signal to pause", "you can't tell anymore if a number feels fair or just feels like relief."],
    ],
    costTags: ["End-of-week fatigue", "High stakes", "Time pressure"],
    valueTags: ["Better terms", "Resolved uncertainty", "Momentum"],
    costLevel: "High", valueLevel: "High",
    verdict: (evt, why, exitTime, buffer) =>
      `Take the call, but don't decide anything final on it. Fatigue is compressing your judgment — protect that by treating ${exitTime} as the point you table anything unresolved for tomorrow, and build in ${buffer} before you look at it again.`,
    recItems: [
      [Utensils, "Eat first", "Don't negotiate on empty — it changes what you accept."],
      [AlarmClock, "Pre-decide your walk-away", "Write your number down before the call, not during it."],
      [MessageCircle, "Have your out ready", "\"Let me think it over\" — say it before you need it."],
      [Eye, "Notice the tell", "Jaw, chest, breath — your body flags stress before your mind catches up."],
      [Sunrise, "Don't sign tired", "If anything's unresolved by your line, table it for a rested morning."],
      [Moon, "Decompress after", "Whatever the outcome, don't move straight into the next task."],
    ],
    reflectNote: "Held the line on the number, but agreed to revisit timeline next week. Didn't sign anything final. Slept fine — the pre-decided walk-away point did the work.",
    reflectInsight: "Deciding your walk-away number before the call, while rested, meant tired-you didn't have to invent one live. Worth doing for every high-stakes conversation, not just this one.",
  },
  conversation: {
    icon: MessageCircle,
    chip: "A difficult conversation",
    label: "Difficult conversation",
    transcript: "I need to give my co-founder difficult feedback this afternoon. What should I think about first?",
    eventT: 840, eventLabel: "talk 2:00",
    venue: "Office", setting: "Office — quiet",
    intro: (evt, soft, bed) =>
      `A hard conversation at ${evt}. The prep that matters most here isn't logistics — it's knowing what actually has to land.`,
    showPeople: true,
    who: "Someone whose reaction you can't fully predict, and whose trust you want to keep either way.",
    questions: [
      "What's the one thing that has to land, even if nothing else does?",
      "What's genuinely mine to own here, and what's theirs?",
      "How will I actually know if they've heard me?",
      "What do I do if it goes badly in the room?",
    ],
    prepItems: [
      [Brain, "Name the one point", "If only one thing lands, what should it be? Say that first."],
      [AlarmClock, "Time-box it", "Open-ended hard conversations drift — give it a natural end point."],
      [Eye, "Watch your own defensiveness", "Notice if you start explaining instead of listening."],
      [Sparkles, "Worth staying longer if", "the conversation is actually going somewhere, not just circling."],
      [Wind, "Clear signal to pause", "you're both repeating positions instead of hearing each other."],
    ],
    costTags: ["Relational risk", "Emotional load", "Uncertain outcome"],
    valueTags: ["Honesty", "Trust, long-term", "Resolution"],
    costLevel: "High", valueLevel: "High",
    verdict: (evt, why, exitTime, buffer) =>
      `Have it. Delaying a conversation you've already decided to have usually costs more than having it imperfectly. Say the one thing early, hold ${exitTime} as a natural pause point if it stalls, and give yourself ${buffer} afterward before the next thing.`,
    recItems: [
      [Brain, "Lead with the one thing", "Don't bury it — say it in the first two minutes."],
      [AlarmClock, "Set a natural end point", "Prevents it spiraling into a longer, less useful conversation."],
      [Eye, "Notice your own reaction", "Defensiveness is a sign to slow down, not push harder."],
      [MessageCircle, "Ask, don't just tell", "\"How does that land for you?\" keeps it a conversation."],
      [Sunrise, "Don't schedule anything demanding right after", "Give yourself room to process, whichever way it goes."],
      [Moon, "Write down what happened", "While it's fresh — useful for the reflection after."],
    ],
    reflectNote: "It landed better than expected — they'd noticed the same thing. Some defensiveness early on, softened once I asked instead of just stated.",
    reflectInsight: "Leading with the one real point instead of easing into it meant less circling. Worth doing again — the version where you soften it too much usually takes longer and lands less clearly.",
  },
  training: {
    icon: Dumbbell,
    chip: "A hard training session",
    label: "Hard training session",
    transcript: "I have a heavy gym session planned tonight but I've barely slept. Should I go?",
    eventT: 1080, eventLabel: "session 6:00",
    venue: "Gym", setting: "Gym — loud",
    intro: (evt, soft, bed) =>
      `A heavy session at ${evt}, on a bad night's sleep. This is less "should I go" and more "what should today's session actually be."`,
    showPeople: false,
    altNote: "No counterpart to prep questions for — the decision is entirely between you and what your body can actually do today.",
    prepItems: [
      [Utensils, "Fuel properly beforehand", "Under-slept and under-fed is a bad combination for a heavy session."],
      [AlarmClock, "Decide the ceiling in advance", "Cap intensity before you start, so you're not negotiating with yourself mid-set."],
      [Eye, "Watch for the difference", "Sluggish-but-capable vs. genuinely impaired — they feel different once you're moving."],
      [Sparkles, "Worth pushing through if", "the first few sets feel normal once you're warm."],
      [Wind, "Clear signal to stop", "form breaking down, or the fatigue feeling more like illness than tiredness."],
    ],
    costTags: ["Under-slept", "Injury risk", "Slower recovery"],
    valueTags: ["Routine intact", "Mental win", "Progress"],
    costLevel: "Moderate", valueLevel: "Moderate",
    verdict: (evt, why, exitTime, buffer) =>
      `Go, but downgrade it before you start — plan on a technical or moderate session, not a personal-best attempt. Give yourself until ${exitTime} to decide whether it's a full session or a short one, and build in ${buffer} extra recovery either way.`,
    recItems: [
      [Utensils, "Eat enough beforehand", "Don't add low fuel on top of low sleep."],
      [AlarmClock, "Pre-cap the intensity", "Decide today's ceiling before you're warm and tempted to chase a number."],
      [Eye, "Check in after the warm-up", "That's when sluggish vs. impaired usually becomes clear."],
      [ShieldCheck, "Prioritize form over load", "The injury risk is higher than usual today — respect that."],
      [Sunrise, "Extend the cooldown", "Under-slept bodies recover slower — give it more time."],
      [Moon, "Protect tonight's sleep hard", "This is the one that actually fixes the underlying problem."],
    ],
    reflectNote: "Downgraded to a technical session, kept the weights light. Felt fine once warm — no regrets, and slept better after moving.",
    reflectInsight: "Deciding the ceiling before starting meant no mid-session bargaining. That's the piece worth repeating whenever sleep is the limiting factor, not the plan itself.",
  },
};

const CASE_LIST = ["evening", "negotiation", "conversation", "training"];

const QUICKNOTE =
  "I'm recording a video right now and I feel angry, slow, tired, unfocused. It's already 8 PM.";

/* ------------------------------------------------------------- utilities */
function smoothPath(pts) {
  if (pts.length < 2) return "";
  const d = [`M ${pts[0][0]} ${pts[0][1]}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d.push(`C ${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`);
  }
  return d.join(" ");
}

/* ---------------------------------------------------------------- pieces */
const Eyebrow = ({ children, color = C.faint }) => (
  <div style={{ fontFamily: F.sans, color, letterSpacing: "0.18em", fontSize: 10.5,
    textTransform: "uppercase", fontWeight: 600 }}>{children}</div>
);

const Voice = ({ children, size = 21 }) => (
  <p style={{ fontFamily: F.serif, color: C.text, fontSize: size, lineHeight: 1.45,
    margin: 0, letterSpacing: "0.01em" }}>{children}</p>
);

const Card = ({ children, style, onClick, tint }) => (
  <div onClick={onClick} style={{
    background: tint || C.surface, border: `1px solid ${C.line}`, borderRadius: 18,
    padding: 16, cursor: onClick ? "pointer" : "default", ...style }}>{children}</div>
);

const Btn = ({ children, onClick, full, ghost }) => (
  <button onClick={onClick} style={{
    fontFamily: F.sans, fontWeight: 600, fontSize: 14.5,
    color: ghost ? C.text : C.nightDeep, background: ghost ? "transparent" : C.accent,
    border: ghost ? `1px solid ${C.line2}` : "none", borderRadius: 999,
    padding: "12px 20px", width: full ? "100%" : "auto", cursor: "pointer",
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  }}>{children}</button>
);

const Chip = ({ children, active, onClick, color = C.accent }) => (
  <button onClick={onClick} style={{
    fontFamily: F.sans, fontSize: 13, fontWeight: 500, cursor: "pointer",
    color: active ? C.nightDeep : C.sub,
    background: active ? color : "transparent",
    border: `1px solid ${active ? color : C.line2}`, borderRadius: 999,
    padding: "7px 13px", whiteSpace: "nowrap",
  }}>{children}</button>
);

/* signature element: the day as an energy arc */
function EnergyArc({ compact, eventT = 1110, eventLabel = "event" }) {
  const W = 320, H = compact ? 84 : 132;
  const x0 = 18, x1 = 302, baseY = H - 18, topY = 16;
  const tMin = 390, tMax = 1380; // 6:30a → 11p
  const X = (t) => x0 + ((t - tMin) / (tMax - tMin)) * (x1 - x0);
  const Y = (e) => baseY - (e / 100) * (baseY - topY);
  const curve = [
    [390, 58], [540, 88], [720, 74], [900, 44], [1020, 62],
    [1110, 76], [1200, 66], [1290, 50], [1320, 42], [1380, 26],
  ].map(([t, e]) => [X(t), Y(e)]);
  const line = smoothPath(curve);
  const fill = `${line} L ${X(1380)} ${baseY} L ${X(390)} ${baseY} Z`;
  const softT = Math.min(eventT + 180, 1375);
  const bedT = Math.min(eventT + 210, 1379);
  const nowT = Math.max(eventT - 42, 410);
  const marks = [
    { t: nowT, e: 64, label: "now", c: C.accent, big: true },
    { t: eventT, e: 76, label: eventLabel, c: C.env },
    { t: softT, e: 50, label: `soft line ${formatTime(softT)}`, c: C.mind },
    { t: bedT, e: 42, label: `bed ${formatTime(bedT)}`, c: C.sub },
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      <defs>
        <linearGradient id="arcfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={C.accent} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="arcline" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.body} />
          <stop offset="55%" stopColor={C.env} />
          <stop offset="100%" stopColor={C.accent} />
        </linearGradient>
      </defs>
      <path d={fill} fill="url(#arcfill)" />
      <path d={line} fill="none" stroke="url(#arcline)" strokeWidth="2.4"
        strokeLinecap="round" className="arc-glow" />
      {marks.map((m, i) => {
        const cx = X(m.t), cy = Y(m.e);
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={cx} y2={baseY} stroke={m.c} strokeOpacity="0.35"
              strokeWidth="1" strokeDasharray="2 3" />
            <circle cx={cx} cy={cy} r={m.big ? 5 : 3.4} fill={m.c}
              className={m.big ? "arc-now" : ""} />
            {!compact && (
              <text x={cx} y={baseY + 12} fill={m.c} fontSize="8.4"
                fontFamily={F.sans} textAnchor="middle" letterSpacing="0.04em">
                {m.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Waveform({ active }) {
  const bars = [12, 22, 34, 18, 40, 26, 46, 30, 20, 38, 24, 44, 16, 30, 22];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3, height: 48 }}>
      {bars.map((h, i) => (
        <span key={i} style={{
          width: 3, height: h, borderRadius: 3, background: C.accent,
          transformOrigin: "center",
          animation: active ? `wave 1s ease-in-out ${i * 0.06}s infinite` : "none",
          opacity: active ? 1 : 0.3,
        }} />
      ))}
    </div>
  );
}

const LayerRow = ({ icon: Icon, label, value, color, bar }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0" }}>
    <Icon size={16} color={color} style={{ flexShrink: 0 }} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: F.sans, fontSize: 13, color: C.text }}>{label}</div>
      {bar != null && (
        <div style={{ marginTop: 5, height: 4, background: C.line, borderRadius: 4 }}>
          <div style={{ width: `${bar}%`, height: "100%", background: color, borderRadius: 4 }} />
        </div>
      )}
    </div>
    <div style={{ fontFamily: F.sans, fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{value}</div>
  </div>
);

/* ------------------------------------------------------------------- app */
export default function Attune() {
  const [screen, setScreen] = useState("speak");
  const [listening, setListening] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [text, setText] = useState("");
  const [caseId, setCaseId] = useState("generic");
  const [why, setWhy] = useState(null);
  const [exit, setExit] = useState(30);
  const [plan, setPlan] = useState({});
  const [wearable, setWearable] = useState(false);
  const [moment, setMoment] = useState(false);
  const [menu, setMenu] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [worth, setWorth] = useState(null);
  const [live, setLive] = useState(null);      // LLM-generated case
  const [loading, setLoading] = useState(false);
  const [liveErr, setLiveErr] = useState(null);
  // Access code for the live demo. Pre-filled from the URL (?code=...) so a
  // shared link can unlock it automatically; otherwise entered by hand.
  const [code, setCode] = useState(() => {
    try { return new URL(window.location.href).searchParams.get("code") || ""; }
    catch { return ""; }
  });
  const [gated, setGated] = useState(false);   // true once the server asks for a code

  const kase = caseId === "live" && live ? live : CASES[caseId] || CASES.generic;

  // Send the free-typed decision + baseline to our serverless function,
  // which calls the LLM and returns a case that the rest of the app renders.
  async function reflect() {
    const preset = ["evening", "negotiation", "conversation", "training"];
    if (preset.includes(caseId) || !text.trim()) {
      go("prepare");
      return;
    }
    setLoading(true);
    setLiveErr(null);
    try {
      const r = await fetch("/api/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: text, baseline: USER, code }),
      });
      if (r.status === 401) {
        // Server wants an access code — reveal the unlock field, stay on Speak.
        setGated(true);
        setLiveErr("Enter the access code to try the live reflection.");
        setLoading(false);
        return;
      }
      if (r.status === 429) {
        // Daily cap hit — stay on Speak and point to the always-on examples.
        setLiveErr("The live reflection has reached today's limit. Try one of the example decisions below.");
        setLoading(false);
        return;
      }
      if (!r.ok) throw new Error("status " + r.status);
      const data = await r.json();
      setGated(false);
      setLive({
        icon: Compass,
        showPeople: !!data.showPeople,
        who: data.who || "",
        questions: Array.isArray(data.questions) ? data.questions : [],
        altNote: data.altNote || "The same trade-off holds: know what you're spending, and what you're hoping to get.",
        intro: data.intro || "Here's what's worth thinking through before you decide.",
        eventT: Number(data.eventT) || 1110,
        eventLabel: data.eventLabel || "your decision",
        venue: data.venue || "Wherever it happens",
        setting: data.setting || "As you described it",
        prepItems: Array.isArray(data.prepItems) ? data.prepItems : [],
        costTags: Array.isArray(data.costTags) ? data.costTags : [],
        valueTags: Array.isArray(data.valueTags) ? data.valueTags : [],
        costLevel: data.costLevel || "Moderate",
        valueLevel: data.valueLevel || "Worth weighing",
        verdict: data.verdict || "The mechanics hold: know why the line matters, hold to it unless something genuine changes your mind, and build in time to recover.",
        recItems: Array.isArray(data.recItems) ? data.recItems : [],
        reflectNote: data.reflectNote || "It went a certain way — worth noting what you'd repeat and what you wouldn't.",
        reflectInsight: data.reflectInsight || "Decide your line before you're in it, not during.",
      });
      setCaseId("live");
      go("prepare");
    } catch (e) {
      // Graceful fallback: if the API isn't configured, use the general script.
      setLiveErr("Live reflection unavailable — showing the general version. (Add your API key in Vercel to enable it.)");
      setCaseId("generic");
      go("prepare");
    } finally {
      setLoading(false);
    }
  }

  const go = (s) => { setScreen(s); setMenu(false); window.scrollTo?.(0, 0); };

  const softT = Math.min(kase.eventT + 180, 1375);
  const bedT = Math.min(kase.eventT + 210, 1379);
  const exitTime = exit < 40 ? formatTime(softT) : exit < 75 ? formatTime(bedT) : formatTime(Math.min(bedT + 45, 1439));
  const buffer = exit < 40 ? "30 min" : exit < 75 ? "45 min" : "75 min";
  const whyText = {
    tomorrow: "feeling good tomorrow",
    routine: "keeping your routine intact",
    sustain: "sustaining energy over the weeks",
  }[why] || "whatever you decide it's protecting";

  const pickCase = (id, sampleText) => {
    setCaseId(id);
    setText(sampleText);
    setCaptured(true);
    setWhy(null);
  };

  /* ----------------------------------------------------------- screens */
  const SpeakScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow>Tuesday · 5:48 PM</Eyebrow>
      <div style={{ marginTop: 14 }}>
        <Voice size={26}>Good evening, {USER.name}.</Voice>
        <Voice size={26}>What's on your mind?</Voice>
      </div>

      <div style={{
        marginTop: 26, background: C.surface, border: `1px solid ${C.line}`,
        borderRadius: 22, padding: 22, textAlign: "center",
      }}>
        {!captured ? (
          <>
            <div style={{ display: "flex", justifyContent: "center", minHeight: 48,
              alignItems: "center" }}>
              {listening ? <Waveform active /> : (
                <button onClick={() => { setListening(true);
                  setTimeout(() => { setListening(false); setCaptured(true); setCaseId("generic");
                    setText("I'm trying to decide whether to fly to Berlin for two days of investor meetings next week, right in the middle of a product deadline. Is it worth it?"); }, 1600); }}
                  className="mic-pulse"
                  style={{ width: 74, height: 74, borderRadius: 999, border: "none",
                    background: C.accent, cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center",
                    boxShadow: `0 0 0 8px ${C.accentG}` }}>
                  <Mic size={28} color={C.nightDeep} />
                </button>
              )}
            </div>
            <div style={{ fontFamily: F.sans, fontSize: 13, color: C.faint, marginTop: 16 }}>
              {listening ? "Listening…" : "Describe any decision, out loud. Tap to speak."}
            </div>
          </>
        ) : (
          <div style={{ textAlign: "left" }}>
            <Eyebrow color={C.accent}>Heard you</Eyebrow>
            <textarea value={text} onChange={(e) => setText(e.target.value)}
              rows={3} style={{ width: "100%", marginTop: 10, background: "transparent",
                border: "none", outline: "none", resize: "none", color: C.text,
                fontFamily: F.serif, fontSize: 18, lineHeight: 1.5 }} />
            <div style={{ marginTop: 8 }}>
              <Btn full onClick={reflect}>
                {loading ? "Thinking\u2026" : <>Reflect on this <ArrowRight size={16} /></>}
              </Btn>
              {gated && (
                <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Access code"
                    style={{ flex: 1, background: C.surfaceUp, border: `1px solid ${C.line2}`,
                      borderRadius: 999, padding: "10px 14px", color: C.text,
                      fontFamily: F.sans, fontSize: 13, outline: "none" }}
                  />
                  <button onClick={reflect} style={{ fontFamily: F.sans, fontWeight: 600,
                    fontSize: 13, color: C.nightDeep, background: C.accent, border: "none",
                    borderRadius: 999, padding: "10px 16px", cursor: "pointer" }}>
                    Unlock
                  </button>
                </div>
              )}
              {liveErr && (
                <div style={{ fontFamily: F.sans, fontSize: 11.5, color: C.faint,
                  marginTop: 10, textAlign: "center", lineHeight: 1.4 }}>{liveErr}</div>
              )}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>Or start from a kind of decision</Eyebrow>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          {CASE_LIST.map((id) => {
            const c = CASES[id];
            const Ic = c.icon;
            return (
              <Card key={id} onClick={() => pickCase(id, c.transcript)}
                style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Ic size={17} color={C.accent} style={{ flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: F.sans, fontSize: 13.5, color: C.text, fontWeight: 600 }}>{c.chip}</div>
                  <div style={{ fontFamily: F.sans, fontSize: 12, color: C.sub, marginTop: 1 }}>{c.transcript}</div>
                </div>
                <ChevronRight size={16} color={C.faint} />
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );

  const PrepareScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow color={C.env}>Prepare · this decision</Eyebrow>
      <div style={{ marginTop: 12 }}>
        <Voice>{asText(kase.intro, kase.eventLabel, formatTime(softT), formatTime(bedT))}</Voice>
      </div>

      <Card style={{ marginTop: 18 }} tint={C.envG}>
        <Eyebrow color={C.env}>Where this sits in your day</Eyebrow>
        <div style={{ marginTop: 8 }}><EnergyArc eventT={kase.eventT} eventLabel={kase.eventLabel} /></div>
      </Card>

      <div style={{ marginTop: 18 }}>
        <Voice size={18}>What's the boundary actually protecting?</Voice>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          {[
            ["tomorrow", "How I'll feel afterward"],
            ["routine", "A routine or commitment I've made"],
            ["sustain", "Energy I need to sustain over weeks"],
          ].map(([k, label]) => (
            <Card key={k} onClick={() => setWhy(k)}
              tint={why === k ? C.accentG : C.surface}
              style={{ borderColor: why === k ? C.accent : C.line,
                display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: F.sans, fontSize: 14, color: C.text }}>{label}</span>
              {why === k ? <Check size={17} color={C.accent} /> : <ChevronRight size={17} color={C.faint} />}
            </Card>
          ))}
        </div>
      </div>

      {why && (
        <>
          <Card style={{ marginTop: 18 }}>
            <Eyebrow color={C.accent}>Your prep brief</Eyebrow>
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 12 }}>
              {kase.prepItems.map(([rawIc, t, d], i) => {
                const Ic = resolveIcon(rawIc);
                return (
                <div key={i} style={{ display: "flex", gap: 12 }}>
                  <Ic size={16} color={C.accent} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontFamily: F.sans, fontSize: 13.5, color: C.text, fontWeight: 600 }}>{t}</div>
                    <div style={{ fontFamily: F.sans, fontSize: 12.5, color: C.sub, marginTop: 2 }}>{d}</div>
                  </div>
                </div>
                );
              })}
            </div>
          </Card>

          {kase.showPeople ? (
            <Card style={{ marginTop: 14 }} tint={C.mindG}>
              <Eyebrow color={C.mind}>Worth it for the mind, too</Eyebrow>
              <div style={{ fontFamily: F.sans, fontSize: 12.5, color: C.sub, marginTop: 6 }}>
                {kase.who} Questions worth carrying in:
              </div>
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {kase.questions.slice(0, 3).map((q, i) => (
                  <div key={i} style={{ fontFamily: F.serif, fontSize: 14.5, color: C.text,
                    lineHeight: 1.4 }}>"{q}"</div>
                ))}
              </div>
            </Card>
          ) : (
            <Card style={{ marginTop: 14 }} tint={C.mindG}>
              <Eyebrow color={C.mind}>One more thing</Eyebrow>
              <div style={{ fontFamily: F.serif, fontSize: 15, color: C.text, marginTop: 8, lineHeight: 1.5 }}>
                {kase.altNote}
              </div>
            </Card>
          )}

          <div style={{ marginTop: 16 }}>
            <Btn full onClick={() => go("decide")}>
              Weigh it out <Scale size={15} />
            </Btn>
          </div>
        </>
      )}
    </div>
  );

  const SenseScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Eyebrow color={C.body}>Sense · body · mind · environment</Eyebrow>
        <button onClick={() => setWearable(!wearable)} style={{
          fontFamily: F.sans, fontSize: 11, color: wearable ? C.body : C.faint,
          background: "transparent", border: `1px solid ${wearable ? C.body : C.line2}`,
          borderRadius: 999, padding: "4px 10px", cursor: "pointer" }}>
          {wearable ? "Wearable on" : "Wearable off"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <Chip active={!moment} onClick={() => setMoment(false)} color={C.surfaceUp}>Right now</Chip>
        <Chip active={moment} onClick={() => setMoment(true)} color={C.surfaceUp}>In-the-moment note</Chip>
      </div>

      {!moment ? (
        <>
          <Card style={{ marginTop: 14 }} tint={C.bodyG}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Heart size={15} color={C.body} /><Eyebrow color={C.body}>Body</Eyebrow>
            </div>
            <LayerRow icon={Battery} label="Energy" value="Second wind" color={C.body} bar={64} />
            <LayerRow icon={Utensils} label="Fuel" value="Low — no lunch" color={C.body} bar={28} />
            {wearable && <LayerRow icon={Activity} label="Recovery (Oura)" value="58%" color={C.body} bar={58} />}
            {wearable && <LayerRow icon={Heart} label="Resting HR" value="62 bpm" color={C.body} bar={70} />}
          </Card>
          <Card style={{ marginTop: 12 }} tint={C.mindG}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Brain size={15} color={C.mind} /><Eyebrow color={C.mind}>Mind</Eyebrow>
            </div>
            <LayerRow icon={Sparkles} label="Mood" value="Curious, a little on edge" color={C.mind} bar={66} />
            <LayerRow icon={Eye} label="Focus" value="Settling" color={C.mind} bar={58} />
          </Card>
          <Card style={{ marginTop: 12 }} tint={C.envG}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Wind size={15} color={C.env} /><Eyebrow color={C.env}>Environment</Eyebrow>
            </div>
            <LayerRow icon={Clock} label="Time" value="5:48 PM" color={C.env} />
            <LayerRow icon={Thermometer} label="Venue" value={kase.venue} color={C.env} bar={40} />
            <LayerRow icon={Volume2} label="Setting" value={kase.setting} color={C.env} bar={55} />
          </Card>
          <Card style={{ marginTop: 12 }}>
            <Eyebrow color={C.accent}>What this points to</Eyebrow>
            <div style={{ fontFamily: F.serif, fontSize: 15, color: C.text, marginTop: 8, lineHeight: 1.5 }}>
              You're on a real second wind, but running on empty fuel. Eat first,
              and you'll arrive present instead of bracing.
            </div>
          </Card>
        </>
      ) : (
        <>
          <Card style={{ marginTop: 14 }}>
            <Eyebrow color={C.accent}>You said</Eyebrow>
            <div style={{ fontFamily: F.serif, fontSize: 16, color: C.text, marginTop: 8,
              lineHeight: 1.5 }}>"{QUICKNOTE}"</div>
          </Card>
          <Card style={{ marginTop: 12 }}>
            <Eyebrow>Possible causes — let's rule them out</Eyebrow>
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 9 }}>
              {[
                [Utensils, "Have you eaten?", "Irritability + slowness often reads as low blood sugar."],
                [Snowflake, "Are you cold?", "Being chilled drains focus quietly."],
                [Volume2, "Overstimulated?", "Anger under fatigue is usually too much input, not too little."],
                [Moon, "Is it just late?", "It's 8 PM, past your sharp hours. Some of this is the clock."],
              ].map(([Ic, t, d], i) => (
                <div key={i} style={{ display: "flex", gap: 11 }}>
                  <Ic size={15} color={C.env} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontFamily: F.sans, fontSize: 13, color: C.text, fontWeight: 600 }}>{t}</div>
                    <div style={{ fontFamily: F.sans, fontSize: 12, color: C.sub, marginTop: 1 }}>{d}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card style={{ marginTop: 12 }} tint={C.accentG}>
            <Eyebrow color={C.accent}>Push through, adjust, or stop?</Eyebrow>
            <div style={{ fontFamily: F.serif, fontSize: 15.5, color: C.text, marginTop: 8, lineHeight: 1.5 }}>
              This is an <b>adjust</b> moment, not a push-through one. Warm food,
              raise the temperature, take twelve quiet minutes — then try again.
              Anything done angry at 8 PM you'll likely redo tomorrow anyway.
            </div>
          </Card>
        </>
      )}
    </div>
  );

  const DecideScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow color={C.accent}>Decide · energy cost vs. value</Eyebrow>
      <div style={{ marginTop: 12 }}>
        <Voice>Most "should I do this?" questions aren't yes or no. They're: at
          what cost, for what value, and on what terms.</Voice>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
        <Card style={{ flex: 1 }} tint={C.envG}>
          <Eyebrow color={C.env}>Energy cost</Eyebrow>
          <div style={{ fontFamily: F.serif, fontSize: 26, color: C.env, marginTop: 4 }}>{kase.costLevel}</div>
          <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
            {kase.costTags.map((t) => (
              <span key={t} style={{ fontFamily: F.sans, fontSize: 11, color: C.env,
                border: `1px solid ${C.line2}`, borderRadius: 999, padding: "3px 8px" }}>{t}</span>
            ))}
          </div>
        </Card>
        <Card style={{ flex: 1 }} tint={C.bodyG}>
          <Eyebrow color={C.body}>Potential value</Eyebrow>
          <div style={{ fontFamily: F.serif, fontSize: 26, color: C.body, marginTop: 4 }}>{kase.valueLevel}</div>
          <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
            {kase.valueTags.map((t) => (
              <span key={t} style={{ fontFamily: F.sans, fontSize: 11, color: C.body,
                border: `1px solid ${C.line2}`, borderRadius: 999, padding: "3px 8px" }}>{t}</span>
            ))}
          </div>
        </Card>
      </div>

      <Card style={{ marginTop: 14 }}>
        <Eyebrow>If it's going well past your soft line…</Eyebrow>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
          <span style={{ fontFamily: F.sans, fontSize: 12, color: C.sub }}>Hold the line</span>
          <span style={{ fontFamily: F.sans, fontSize: 12, color: C.sub }}>Let it run</span>
        </div>
        <input type="range" min="0" max="100" value={exit}
          onChange={(e) => setExit(+e.target.value)}
          style={{ width: "100%", marginTop: 6, accentColor: C.accent }} />
        <div style={{ display: "flex", gap: 18, marginTop: 8 }}>
          <div>
            <div style={{ fontFamily: F.sans, fontSize: 10.5, color: C.faint, textTransform: "uppercase",
              letterSpacing: "0.12em" }}>Your line</div>
            <div style={{ fontFamily: F.serif, fontSize: 22, color: C.text }}>{exitTime}</div>
          </div>
          <div>
            <div style={{ fontFamily: F.sans, fontSize: 10.5, color: C.faint, textTransform: "uppercase",
              letterSpacing: "0.12em" }}>Recovery buffer</div>
            <div style={{ fontFamily: F.serif, fontSize: 22, color: C.text }}>+{buffer}</div>
          </div>
        </div>
      </Card>

      <Card style={{ marginTop: 14 }} tint={C.accentG}>
        <Eyebrow color={C.accent}>The verdict</Eyebrow>
        <div style={{ fontFamily: F.serif, fontSize: 16.5, color: C.text, marginTop: 8, lineHeight: 1.5 }}>
          {asText(kase.verdict, kase.eventLabel, whyText, exitTime, buffer)}
        </div>
        <div style={{ marginTop: 14 }}>
          <Btn full onClick={() => go("recommend")}>
            Turn this into a plan <ArrowRight size={15} />
          </Btn>
        </div>
      </Card>
    </div>
  );

  const RecommendScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow color={C.accent}>Your plan</Eyebrow>
      <div style={{ marginTop: 12 }}>
        <Voice>A few small moves. Tap the ones you'll actually do — the rest is noise.</Voice>
      </div>
      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
        {kase.recItems.map(([rawIc, t, d], i) => {
          const Ic = resolveIcon(rawIc);
          const on = plan[i];
          return (
            <Card key={i} onClick={() => setPlan({ ...plan, [i]: !on })}
              tint={on ? C.accentG : C.surface}
              style={{ borderColor: on ? C.accent : C.line, display: "flex", gap: 12,
                alignItems: "center" }}>
              <Ic size={18} color={on ? C.accent : C.sub} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: F.sans, fontSize: 14, color: C.text, fontWeight: 600 }}>{t}</div>
                <div style={{ fontFamily: F.sans, fontSize: 12.5, color: C.sub, marginTop: 2 }}>{d}</div>
              </div>
              <div style={{ width: 22, height: 22, borderRadius: 999, flexShrink: 0,
                border: `1.5px solid ${on ? C.accent : C.line2}`, background: on ? C.accent : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center" }}>
                {on ? <Check size={13} color={C.nightDeep} /> : <Plus size={12} color={C.faint} />}
              </div>
            </Card>
          );
        })}
      </div>
      <div style={{ marginTop: 16 }}>
        <Btn full ghost onClick={() => go("reflect")}>
          I'll reflect after <ArrowRight size={15} />
        </Btn>
      </div>
    </div>
  );

  const ReflectScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow color={C.mind}>Reflect · afterward</Eyebrow>
      <Card style={{ marginTop: 14 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Mic size={15} color={C.accent} />
          <Eyebrow color={C.accent}>Your voice note, next morning</Eyebrow>
        </div>
        <div style={{ fontFamily: F.serif, fontSize: 16, color: C.text, marginTop: 10, lineHeight: 1.55 }}>
          "{kase.reflectNote}"
        </div>
      </Card>

      <Card style={{ marginTop: 14 }} tint={C.mindG}>
        <Eyebrow color={C.mind}>What Attune noticed</Eyebrow>
        <div style={{ fontFamily: F.serif, fontSize: 16, color: C.text, marginTop: 8, lineHeight: 1.55 }}>
          {kase.reflectInsight}
        </div>
      </Card>

      <div style={{ marginTop: 16 }}>
        <Eyebrow>Was it worth the energy?</Eyebrow>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          {["Yes", "Mostly", "No"].map((w) => (
            <Chip key={w} active={worth === w} onClick={() => setWorth(w)}>{w}</Chip>
          ))}
        </div>
      </div>

      {worth && (
        <Card style={{ marginTop: 16 }} tint={C.bodyG}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Check size={15} color={C.body} />
            <span style={{ fontFamily: F.sans, fontSize: 13, color: C.text }}>
              Logged. This becomes a data point in your patterns.
            </span>
          </div>
        </Card>
      )}

      <div style={{ marginTop: 16 }}>
        <Btn full onClick={() => go("dashboard")}>
          See the pattern <TrendingUp size={15} />
        </Btn>
      </div>
    </div>
  );

  const DashboardScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow color={C.body}>Patterns · last 14 days</Eyebrow>

      <Card style={{ marginTop: 14 }}>
        <Eyebrow>Energy & the decisions you said yes to</Eyebrow>
        <div style={{ marginTop: 12 }}>
          <MiniLine />
        </div>
      </Card>

      <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
        {[
          ["7 / 9", "yeses across all kinds\nof decisions — worth it", C.body],
          ["3", "boundary crossings\n2 worth it", C.accent],
        ].map(([n, l, col], i) => (
          <Card key={i} style={{ flex: 1 }}>
            <div style={{ fontFamily: F.serif, fontSize: 30, color: col }}>{n}</div>
            <div style={{ fontFamily: F.sans, fontSize: 11.5, color: C.sub, marginTop: 4,
              whiteSpace: "pre-line", lineHeight: 1.35 }}>{l}</div>
          </Card>
        ))}
      </div>

      <Card style={{ marginTop: 12 }} tint={C.mindG}>
        <Eyebrow color={C.mind}>What's emerging</Eyebrow>
        <div style={{ fontFamily: F.serif, fontSize: 15.5, color: C.text, marginTop: 8, lineHeight: 1.55 }}>
          Decisions you said yes to for <i>growth or connection</i> scored higher
          than the ones you said yes to from obligation — across work and
          personal alike. And your best next-days follow decisions where you
          set the line in advance.
        </div>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Eyebrow>Sleep vs. next-day energy</Eyebrow>
        <div style={{ marginTop: 12 }}><MiniBars /></div>
      </Card>
    </div>
  );

  const OnboardingScreen = (
    <div style={{ padding: "8px 20px 20px" }}>
      <Eyebrow color={C.accent}>Your baseline</Eyebrow>
      <div style={{ marginTop: 12 }}>
        <Voice>The more Attune knows about your normal, the better it reads your
          unusual — for any kind of decision. Nothing here is fixed — edit anytime.</Voice>
      </div>

      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          [Bed, "Sleep", USER.sleep],
          [Zap, "Energy pattern", USER.energy],
          [Utensils, "Food", USER.food],
          [Compass, "Routines", USER.routines],
          [Heart, "Values", USER.values],
          [ShieldCheck, "Boundaries", USER.boundaries],
          [Sparkles, "Good energy means", USER.good],
        ].map(([Ic, t, v], i) => (
          <Card key={i} style={{ display: "flex", gap: 12 }}>
            <Ic size={16} color={C.sub} style={{ marginTop: 2, flexShrink: 0 }} />
            <div>
              <Eyebrow>{t}</Eyebrow>
              <div style={{ fontFamily: F.sans, fontSize: 13.5, color: C.text, marginTop: 4,
                lineHeight: 1.4 }}>{v}</div>
            </div>
          </Card>
        ))}

        <Card style={{ display: "flex", gap: 12 }}>
          <Snowflake size={16} color={C.sub} style={{ marginTop: 2, flexShrink: 0 }} />
          <div>
            <Eyebrow>Sensitive to</Eyebrow>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
              {USER.sensitive.map((s) => (
                <span key={s} style={{ fontFamily: F.sans, fontSize: 11.5, color: C.sub,
                  border: `1px solid ${C.line2}`, borderRadius: 999, padding: "4px 10px" }}>{s}</span>
              ))}
            </div>
          </div>
        </Card>

        <Card tint={C.bodyG}>
          <div style={{ display: "flex", gap: 12 }}>
            <Heart size={16} color={C.body} style={{ marginTop: 2, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <Eyebrow color={C.body}>Treatment & medication</Eyebrow>
              <div style={{ fontFamily: F.sans, fontSize: 13.5, color: C.text, marginTop: 4 }}>
                {USER.treatment}
              </div>
              {!photo ? (
                <button onClick={() => setPhoto(true)} style={{ marginTop: 10, fontFamily: F.sans,
                  fontSize: 12, color: C.body, background: "transparent",
                  border: `1px dashed ${C.line2}`, borderRadius: 10, padding: "8px 12px",
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  <Plus size={13} /> Attach a label or plan
                </button>
              ) : (
                <div style={{ marginTop: 10, borderTop: `1px solid ${C.line}`, paddingTop: 10 }}>
                  <div style={{ fontFamily: F.sans, fontSize: 12.5, color: C.sub, lineHeight: 1.5 }}>
                    Read, not diagnosed. Some hormone treatments can affect energy
                    and sleep, so Attune will build in extra buffer around them. It
                    won't interpret anything medically — keep those questions with
                    your doctor.
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const screens = {
    speak: SpeakScreen, onboarding: OnboardingScreen, prepare: PrepareScreen,
    sense: SenseScreen, decide: DecideScreen, recommend: RecommendScreen,
    reflect: ReflectScreen, dashboard: DashboardScreen,
  };

  const titles = {
    speak: "Attune", onboarding: "Baseline", prepare: "Prepare", sense: "Sense",
    decide: "Decide", recommend: "Plan", reflect: "Reflect", dashboard: "Patterns",
  };

  const nav = [
    ["speak", Mic, "Speak"], ["prepare", Compass, "Prepare"],
    ["sense", Activity, "Sense"], ["decide", Scale, "Decide"],
    ["dashboard", TrendingUp, "Patterns"],
  ];

  const menuItems = [
    ["speak", "Speak", "Capture any decision by voice"],
    ["onboarding", "Baseline", "Your normal, so it reads your unusual"],
    ["prepare", "Prepare", "Think through a decision in advance"],
    ["sense", "Sense", "Body · mind · environment check"],
    ["decide", "Decide", "Weigh energy cost against value"],
    ["recommend", "Plan", "Turn the decision into small moves"],
    ["reflect", "Reflect", "Learn from how it actually went"],
    ["dashboard", "Patterns", "What's emerging over time"],
  ];

  return (
    <div style={{ minHeight: "100vh", width: "100%", fontFamily: F.sans,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      background: `radial-gradient(120% 80% at 50% -10%, #322B3A 0%, ${C.nightDeep} 60%)` }}>
      <style>{`
        @keyframes wave { 0%,100%{transform:scaleY(0.3)} 50%{transform:scaleY(1)} }
        @keyframes micp { 0%,100%{box-shadow:0 0 0 8px ${C.accentG}} 50%{box-shadow:0 0 0 16px rgba(235,146,112,0.05)} }
        @keyframes glow { 0%,100%{opacity:.75} 50%{opacity:1} }
        @keyframes nowp { 0%,100%{r:5;opacity:1} 50%{r:7;opacity:.7} }
        .mic-pulse{animation:micp 2.4s ease-in-out infinite}
        .arc-glow{filter:drop-shadow(0 0 6px rgba(235,146,112,0.4));animation:glow 4s ease-in-out infinite}
        .arc-now{animation:nowp 2.4s ease-in-out infinite}
        .scroll::-webkit-scrollbar{width:0}
        input[type=range]{height:4px;border-radius:4px;background:${C.line};-webkit-appearance:none}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:999px;background:${C.accent};cursor:pointer}
        @media (prefers-reduced-motion: reduce){*{animation:none !important}}
      `}</style>

      {/* phone */}
      <div style={{ width: "100%", maxWidth: 412, height: "min(880px, 94vh)",
        background: C.night, borderRadius: 38, border: `1px solid ${C.line2}`,
        boxShadow: "0 40px 120px rgba(0,0,0,0.6)", overflow: "hidden",
        display: "flex", flexDirection: "column", position: "relative" }}>

        {/* status bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "12px 22px 4px", color: C.sub, fontSize: 12, fontWeight: 600 }}>
          <span>5:48</span>
          <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <span style={{ width: 16, height: 9, border: `1px solid ${C.sub}`, borderRadius: 2,
              display: "inline-block" }} />
          </span>
        </div>

        {/* header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "6px 18px 10px" }}>
          <button onClick={() => setMenu(true)} style={{ background: "transparent", border: "none",
            cursor: "pointer", padding: 6 }}>
            <Menu size={20} color={C.sub} />
          </button>
          <div style={{ fontFamily: F.serif, fontSize: 16, color: C.text, letterSpacing: "0.04em" }}>
            {titles[screen]}
          </div>
          <button onClick={() => go("onboarding")} style={{ background: "transparent",
            border: "none", cursor: "pointer", padding: 6 }}>
            <User size={20} color={C.sub} />
          </button>
        </div>

        {/* content */}
        <div className="scroll" style={{ flex: 1, overflowY: "auto", paddingBottom: 90 }}>
          {screens[screen]}
        </div>

        {/* bottom nav */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0,
          background: "rgba(20,19,25,0.86)", backdropFilter: "blur(12px)",
          borderTop: `1px solid ${C.line}`, display: "flex", padding: "10px 10px 16px" }}>
          {nav.map(([s, Ic, label]) => {
            const on = screen === s;
            return (
              <button key={s} onClick={() => go(s)} style={{ flex: 1, background: "transparent",
                border: "none", cursor: "pointer", display: "flex", flexDirection: "column",
                alignItems: "center", gap: 4 }}>
                <Ic size={19} color={on ? C.accent : C.faint} />
                <span style={{ fontSize: 10, color: on ? C.accent : C.faint, fontWeight: 600 }}>{label}</span>
              </button>
            );
          })}
        </div>

        {/* menu overlay */}
        {menu && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(15,14,20,0.72)",
            backdropFilter: "blur(6px)", zIndex: 20, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "18px 22px" }}>
              <div style={{ fontFamily: F.serif, fontSize: 20, color: C.text }}>Where to?</div>
              <button onClick={() => setMenu(false)} style={{ background: "transparent",
                border: "none", cursor: "pointer" }}><X size={22} color={C.sub} /></button>
            </div>
            <div className="scroll" style={{ overflowY: "auto", padding: "0 18px 24px" }}>
              {menuItems.map(([s, t, d]) => (
                <button key={s} onClick={() => go(s)} style={{ width: "100%", textAlign: "left",
                  background: screen === s ? C.surface : "transparent",
                  border: `1px solid ${screen === s ? C.line2 : "transparent"}`,
                  borderRadius: 14, padding: 14, marginBottom: 6, cursor: "pointer",
                  display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontFamily: F.serif, fontSize: 16, color: C.text }}>{t}</div>
                    <div style={{ fontFamily: F.sans, fontSize: 12, color: C.sub, marginTop: 2 }}>{d}</div>
                  </div>
                  <ChevronRight size={18} color={C.faint} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- dash charts */
function MiniLine() {
  const data = [62, 70, 48, 75, 58, 66, 80, 52, 72, 60, 78, 55, 68, 64];
  const yes = [false, true, false, true, false, true, true, false, true, false, true, false, true, true];
  const W = 300, H = 90, pad = 6;
  const X = (i) => pad + (i / (data.length - 1)) * (W - pad * 2);
  const Y = (v) => H - pad - (v / 100) * (H - pad * 2);
  const path = smoothPath(data.map((v, i) => [X(i), Y(v)]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%">
      <defs>
        <linearGradient id="dl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.body} stopOpacity="0.28" />
          <stop offset="100%" stopColor={C.body} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L ${X(data.length - 1)} ${H - pad} L ${X(0)} ${H - pad} Z`} fill="url(#dl)" />
      <path d={path} fill="none" stroke={C.body} strokeWidth="2" strokeLinecap="round" />
      {data.map((v, i) => yes[i] && (
        <circle key={i} cx={X(i)} cy={Y(v)} r="3.4" fill={C.accent} />
      ))}
    </svg>
  );
}

function MiniBars() {
  const sleep = [6.5, 7.5, 5.5, 8, 6, 7, 8.5];
  const energy = [55, 72, 42, 84, 50, 70, 88];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const W = 300, H = 96, bw = 16, gap = (W - bw * 7) / 8;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%">
      {sleep.map((s, i) => {
        const x = gap + i * (bw + gap);
        const eh = (energy[i] / 100) * (H - 22);
        return (
          <g key={i}>
            <rect x={x} y={H - 18 - eh} width={bw} height={eh} rx="4"
              fill={energy[i] > 70 ? C.body : C.env} opacity={0.9} />
            <text x={x + bw / 2} y={H - 5} fill={C.faint} fontSize="9"
              fontFamily={F.sans} textAnchor="middle">{days[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}
