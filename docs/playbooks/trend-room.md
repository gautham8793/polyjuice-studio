# Trend Room — daily Ads / Organic / Marketing trends → analysis → tip reels

**Scope: Ads, Organic and Marketing only.** Every topic, idea and reel must sit in exactly one of three buckets:

| Bucket | Covers | Examples |
|---|---|---|
| **Ads** | Paid media | Meta / Instagram ads, Google Ads (Search, PMax, YouTube), LinkedIn ads, ChatGPT / Gemini ads, targeting, budgets, creatives, tracking, ad policy changes |
| **Organic** | Unpaid growth | Instagram / YouTube / LinkedIn algorithm and reach, content formats, hooks, SEO and AI-search visibility, Google Business Profile, community |
| **Marketing** | Strategy & craft | Branding, campaigns (what a brand did, and the lesson), copywriting, funnels, email / WhatsApp, positioning, offers, AI marketing tools, the marketing calendar (sale days, festivals as marketing moments) |

**Out of scope, drop it:** general news, celebrity / influencer drama, creator payouts and monetisation rules,
platform features that don't change reach or ads, tech launches with no marketing use, finance, politics, and
anything about platforms not available in India (e.g. TikTok). A viral moment only counts when a **brand** used it
or it teaches a clear ads / organic / marketing lesson. Every idea the strategist proposes is a tip in one bucket.

Nine agents (in `.claude/agents/`) run as one pipeline. Everything is a JSON file under
`<content root>/trends/<YYYY-MM-DD>/` (content root = `workspace/`). The **Trend Room app** (`trend-room/`,
start with `npm run trends` → http://localhost:3300, separate from Video Studio) reads those files and writes approvals.

```
 6 researchers (parallel)          analyst            strategist          OWNER (dashboard)      creator
 trend-youtube    ─┐
 trend-instagram  ─┤
 trend-google     ─┼─► research/*.json ─► analysis.json ─► strategy.json ─► approvals.json ─► projects/<slug>/ + created.json
 trend-x          ─┤
 trend-community  ─┤
 trend-news       ─┘
```

* **Daily run** (`/daily-trends`, scheduled every morning): researchers → analyst → strategist. Stops there.
* **Owner** opens the Trend Room app (`npm run trends`, http://localhost:3300) → *Strategy & approval*, approves / rejects each idea and adds their own input
  (angle, language, format, anything). Saved to `approvals.json`.
* **Create run** (`/trend-create`, scheduled a few times a day, or run by hand): the creator makes every
  approved idea that has no entry in `created.json` yet.

Settings: `trends/config.json` (region, buckets, brand, languages, topics to avoid). Every agent reads it first.

## File formats

All times ISO-8601 with IST offset (`+05:30`). `date` = `YYYY-MM-DD` (IST).

### `research/<agent>.json` — one per researcher, exactly 20 topics

```json
{
  "agent": "trend-youtube", "platform": "YouTube", "date": "2026-12-08", "region": "IN",
  "generatedAt": "2026-12-08T07:05:00+05:30", "status": "done",          // done | partial | failed
  "notes": "what was hard to get, what to trust less",
  "sources": [{ "title": "YouTube Trending India", "url": "https://..." }],
  "topics": [{
    "rank": 1,
    "topic": "Short name of the trend (≤ 60 chars)",
    "bucket": "Ads",                       // Ads | Organic | Marketing — nothing else
    "category": "Meta ads | Google ads | YouTube ads | LinkedIn ads | Other ads | Instagram organic | YouTube organic | LinkedIn organic | SEO & AI search | Content & hooks | Branding | Campaign | Copywriting | Funnels, email & WhatsApp | AI marketing tools | Marketing calendar",
    "summary": "Why it is trending, in 1–2 sentences, with the concrete fact",
    "signal": "The evidence: '#2 on YouTube Trending, 4.1M views in 18h'",
    "velocity": "rising",                 // rising | peak | fading
    "heat": 88,                           // 0–100, your judgement of how hot it is on THIS platform
    "ageHours": 18,                       // roughly how long it has been trending
    "formats": ["reaction", "explainer"], // what content forms are winning on this trend
    "hashtags": ["#example"],
    "sourceUrls": ["https://..."]         // at least one link that shows the trend
  }]
}
```

### `analysis.json` — trend-analyst

```json
{
  "date": "...", "generatedAt": "...",
  "summary": "3–5 sentence read of the day",
  "platformHealth": [{ "agent": "trend-youtube", "status": "done", "count": 20 }],
  "themes": ["Big theme of the day", "..."],
  "buckets": [{ "name": "Ads", "count": 8 }, { "name": "Organic", "count": 7 }, { "name": "Marketing", "count": 5 }],
  "categories": [{ "name": "Meta ads", "count": 4 }],
  "topics": [{                              // exactly 20, best first
    "id": "t01", "topic": "...", "bucket": "Ads", "category": "...",
    "platforms": ["trend-youtube", "trend-x"], "crossPlatform": 2,
    "score": 91,                            // 0–100 overall opportunity
    "heat": 90, "velocity": "rising",
    "fit": 80,                              // 0–100 fit with config.niche + brand
    "competition": "medium",                // low | medium | high (how saturated)
    "windowHours": 24,                      // how long the content window stays open
    "safety": "ok",                         // ok | careful | avoid (tragedy, politics, legal risk)
    "why": "Why this score",
    "sourceUrls": ["..."]
  }]
}
```

Score = 35 % heat · 20 % cross-platform · 25 % fit · 10 % velocity · 10 % (inverse competition).
`safety: "avoid"` topics stay in the list but get score ≤ 20.

### `strategy.json` — trend-strategist, 6–10 ideas

```json
{
  "date": "...", "generatedAt": "...",
  "summary": "What to make today and why, 2–3 sentences",
  "ideas": [{
    "id": "i01", "rank": 1, "topicId": "t01", "topic": "...", "bucket": "Ads",
    "title": "Working title (hook first)",
    "angle": "Our specific take — what makes it ours, not a copy",
    "why": "Why now, why us",
    "format": "reel",                      // reel | long-form | carousel | post
    "platforms": ["Instagram", "YouTube Shorts"],
    "language": "Hinglish",                // Hinglish | English | Hindi
    "seconds": 45,
    "hook": "First 3 seconds, word for word",
    "outline": ["beat 1", "beat 2", "beat 3", "CTA"],
    "visuals": "Scene kinds / style from this repo that fit (e.g. postcard, fw, aida, explainer)",
    "hashtags": ["#..."],
    "urgency": "post today",               // post today | within 48h | this week
    "effort": "low",                       // low | medium | high
    "goal": "reach",                       // reach | followers | leads | authority
    "risk": "Anything to be careful about (facts, rights, sensitivity)"
  }],
  "skip": [{ "topic": "...", "reason": "why we should not touch it" }]
}
```

### `approvals.json` — written by the dashboard only

```json
{ "ideas": { "i01": { "decision": "approved", "note": "owner's input", "format": "reel",
  "language": "Hinglish", "at": "...", "by": "harsh" } } }
```

`decision`: `approved` | `rejected` | `pending`. The owner's `note`, `format` and `language` override the strategist.

### `created.json` — trend-creator

```json
{ "items": [{ "ideaId": "i01", "slug": "2026-12-trend-...", "status": "rendered",
  "video": "out/<slug>/<slug>.mp4", "at": "...", "notes": "what was made, what still needs review" }] }
```

`status`: `working` | `script` | `rendered` | `failed`.

## Rules for every agent

* Facts only from pages you actually opened or search results that state them; every topic carries a URL.
* Never invent view counts or ranks: if you only have a rough signal, say "rough".
* No sound effects in anything we make (owner rule). Voice + music only.
* Never export, upload or post anything. The owner publishes from the dashboard.

## Dashboard actions (Trend Room app)

| Button | Job | Who does it | Writes |
|---|---|---|---|
| **Check search volume** | `volume` | `tools/search_volume.py <date>` (no Claude) | `volumes.json` |
| **Research a topic** (type anything) | `research` | agent `trend-custom` | `custom/cNN.json` (findings + 2–3 ideas `cNNa…`) |
| **Write drafts** (pick frameworks on an approved idea) | `drafts` | agent `trend-writer` | `drafts/<ideaId>.json` |
| **Use this draft** | — | dashboard | `approvals.json` → `draft` |
| **Create reel** (approved idea) | `create` | agent `trend-creator` (one idea) | `workspace/projects/<slug>/`, `created.json` |

Jobs are listed in `jobs.json` (`queued` → `running` → `done` / `failed`, logs in `logs/<job>.log`).
If the Claude Code CLI is signed in on this Mac, the app starts the job itself (`claude -p`, headless, with a fixed
list of allowed tools). If not, the job waits as `queued` until someone runs **`/trend-queue`** in Claude Code.

### `volumes.json`

```json
{ "chatgpt ads": { "keyword": "chatgpt ads", "source": "dataforseo", "monthly": 12100, "level": "high",
  "cpcInr": 38.5, "competition": "LOW", "trend": [/* 12 months */], "related": [], "checkedAt": "...", "note": "..." } }
```

`source: "dataforseo"` = real Google Ads monthly searches for India (needs `secrets/dataforseo.json`
= `{"login": "...", "password": "..."}`, paid per lookup). Without it, `source: "autocomplete"` = a free **estimate**
(`monthly: null`, `level` from how many related searches Google India autocomplete offers). The dashboard always
labels estimates as estimates. Topics get their `keyword` from the analyst.

### Writing frameworks

AIDA, PAS, BAB, Hook–Value–CTA, Hook–Story–Offer, 4P, PASTOR, QUEST, ACCA, STAR, Open Loop, FAB, Myth vs Fact,
3-Tip Listicle — steps in `trend-room/src/frameworks.ts`. `approvals.ideas[id].frameworks` = the ones the owner
asked drafts for; `approvals.ideas[id].draft` = the one they picked for the reel.
