// US state codes → how to color them on the tile map
// "R>D" / "D>R" = flipped: drawn in the old party's color, then flips to the new one
export type StateMap = Record<string, "D" | "R" | "pending" | "highlight" | "R>D" | "D>R">;

export type Visual = {
  type: "photo" | "clip" | "illustration" | "graphic";
  // relative to the project folder, or to the Video/ root when it starts with "library/"
  asset: string | null;
  map?: StateMap; // graphic: draw the US tile map with these states colored
  mapZoom?: boolean; // start on the full map, then zoom into the colored/flipped states
  // "contain": whole (landscape) photo over a blurred copy of itself
  // "pan": full-screen, camera glides across the photo from `pan.from` to `pan.to`
  fit?: "cover" | "contain" | "pan";
  // points are fractions of the photo (0–1); zoom 1 = photo height fills the screen
  pan?: { from: { x: number; y: number }; to: { x: number; y: number }; zoom?: number };
  size?: { width: number; height: number }; // photo pixel size, needed for "pan"
  // photo-mix: the full prompt. illustrated: just the scene action — the dashboard prepends the
  // style preset and the scene character's description so every image stays on-model.
  aiPrompt: string | null;
  // id from library/animation-styles/styles.json: the dashboard adds "Copy restyle" / "Copy motion"
  // prompts that turn this scene's image into that look and animate it (image-to-video, 9:16, 8 s)
  animStyle?: string;
  searchTerms?: string[]; // stock-photo search queries (Pexels / Wikimedia)
  source: string | null;
  license: string | null;
  credit: string | null;
};

// ── Cinematic template (16:9): a scene is one camera shot over stacked image layers ──────────
// Points are fractions of the 1920×1080 frame ([0.5, 0.5] = center).
export type Pt = [number, number];

// When something happens: at a narration word (`cue`), else `start` seconds into the scene.
export type ShotTiming = { cue?: string; start?: number; duration?: number };

export type ShotLayer = {
  id?: string; // labels can `follow` a layer by id
  src: string; // image (relative to the project, or "library/...")
  stages?: string[]; // cross-fade from `src` through these images during `move` (e.g. apoptosis)
  fill?: boolean; // full-frame background plate
  at?: Pt; // center at the start (cut-outs)
  width?: number; // share of the frame width (cut-outs)
  to?: { at?: Pt; scale?: number; rotate?: number; opacity?: number; blur?: number }; // end state of `move`
  move?: ShotTiming & { ease?: "inOut" | "out" | "in" | "linear" };
  depth?: number; // 0 = far (barely moves with the camera) … 1 = near (default 0.5; plates 0)
  blur?: number; // px, depth of field
  opacity?: number;
  float?: number; // px of gentle bobbing in the bloodstream
  spin?: number; // degrees of slow rotation over the scene
  enter?: ShotTiming & { from?: "fade" | "left" | "right" | "below" }; // how the layer arrives
  glow?: { color: string; size?: number; pulse?: boolean; cue?: string; start?: number; strength?: number };
  blend?: "screen" | "normal";
};

export type ShotFx =
  // sprites (red blood cells) carried across the frame by the flow; `back` = behind the layers
  | { type: "drift"; src: string; count: number; seed?: number; size?: [number, number]; speed?: number; dir?: 1 | -1; back?: boolean; blur?: number; opacity?: number; depth?: number }
  // floating specks of light
  | { type: "particles"; count: number; color?: string; seed?: number; size?: number }
  // granules / granzymes travelling from one point to another
  | ({ type: "stream"; from: Pt; to: Pt; count: number; colors?: string[]; spread?: number; size?: number; seed?: number; depth?: number } & ShotTiming)
  // holes opening in a membrane (perforin)
  | ({ type: "pores"; points: Pt[]; size?: number; depth?: number } & ShotTiming)
  // a bloom of light (binding, activation); `hold` keeps it pulsing afterwards
  | ({ type: "flash"; at: Pt; color: string; size?: number; hold?: boolean; ring?: boolean; depth?: number } & ShotTiming);

export type ShotLabel = {
  text: string; // "CAR receptor"
  sub?: string; // "(anti-CD19)"
  at?: Pt; // point the leader line touches (no `at` / `follow`: just the box)
  follow?: string; // …or a layer id: the point moves with that layer
  offset?: Pt; // with `follow`: offset from the layer center, in frame fractions
  depth?: number; // with `at`: depth of what it points at (0 = on the background plate)
  box: Pt; // where the label box sits on screen (its center)
  tone?: "blue" | "red" | "gold" | "violet" | "white";
  cue?: string;
  start?: number;
  until?: number | string; // hide again: seconds, or a narration word
};

// Big text over the shot: a chapter card ("CHAPTER 1" / "The enemy"), a date stamp, or a callout ("1 in 1,000").
export type ShotCard = { kind: "chapter" | "date" | "callout"; text: string; kicker?: string; sub?: string; until?: number | string } & ShotTiming;

// A stat tile; `count` makes the number count up (value is then `prefix + count + suffix`).
export type ShotStat = { value?: string; count?: number; prefix?: string; suffix?: string; label: string; tone?: "blue" | "red" | "gold" | "violet" | "white" } & ShotTiming;

// A sound effect from library/sfx/<sound>.wav; `loop` repeats it for `duration` seconds (default: the rest of the shot).
export type ShotSound = { sound: string; volume?: number; loop?: boolean } & ShotTiming;

// ── true-crime overlays (crime.tsx) ──
// Corkboard item, in board pixels (board = 4800×3000). `new` items pin in on their cue; `sealed`
// shows the card's back ("?"), `flip` turns it face-up on `flipCue`. `pins`: extra pins on a map
// (fractions of the item) that strings can attach to as "itemId:pinId".
export type BoardItem = {
  id: string;
  kind: "polaroid" | "note" | "clip" | "stamp" | "tag" | "map" | "question" | "verdict";
  at: Pt;
  w: number;
  h: number;
  rot?: number;
  img?: string;
  title?: string;
  text?: string;
  label?: string;
  tone?: "red" | "gold" | "white" | "blue";
  sealed?: boolean;
  sealedText?: string;
  flip?: boolean;
  flipCue?: string;
  flipStart?: number;
  new?: boolean;
  dim?: boolean;
  pins?: { id: string; at: Pt }[];
} & ShotTiming;
export type BoardString = { from: string; to: string; new?: boolean; tone?: "red" | "gold" | "white" | "blue"; dashed?: boolean; label?: string } & ShotTiming;

export type Shot = {
  // detective corkboard; view x/y = board pixel at the screen centre, zoom = screen px per board px
  board?: { items: BoardItem[]; strings: BoardString[]; focus?: string[]; view: { from?: { x: number; y: number; zoom: number }; to: { x: number; y: number; zoom: number } } };
  reveal?: { kicker?: string; title: string; subtitle?: string; tagline?: string } & ShotTiming; // title disclosure
  warning?: { text: string; sub?: string };
  stamp?: { text: string; kicker?: string; size?: number; side?: "left" | "right" | "center"; pos?: "top" | "middle" | "center" } & ShotTiming; // *word* = red
  thumb?: { lines: string[]; badge?: string; sub?: string; size?: number };
  grain?: number; // film grain strength (0–0.4)
  camera?: { from?: { zoom?: number; x?: number; y?: number }; to?: { zoom?: number; x?: number; y?: number }; ease?: "inOut" | "out" | "linear" };
  layers: ShotLayer[];
  fx?: ShotFx[];
  labels?: ShotLabel[];
  // end card; `question` pops in under it (comment bait)
  title?: { text: string; subtitle?: string; side?: "left" | "right" | "center"; size?: number; cue?: string; start?: number; question?: { text: string } & ShotTiming };
  brand?: { line?: string } & ShotTiming; // calm end card: channel logo, name and handle, plus an optional line ("Full story on our channel")
  steps?: { title?: string; items: ({ text: string } & ShotTiming)[]; side?: "left" | "right" }; // numbered process list
  tint?: string | { color: string; strength?: number; pulse?: boolean }; // color wash over the shot; pulse = warning
  grade?: string; // CSS filter over the picture (not the overlays), e.g. "saturate(0.6) hue-rotate(-25deg)"
  hideCaptions?: boolean; // title cards that already show the line
  card?: ShotCard;
  stats?: ShotStat[];
  bars?: { title?: string; side?: "left" | "center" | "right"; items: { label: string; value: number; highlight?: boolean; display?: string }[] } & ShotTiming; // values 0–1; `display` = the number drawn on the bar
  // comparison table: rows slide in (each on its cue); `highlight` = column index drawn in the accent
  table?: { title?: string; columns: string[]; rows: ({ cells: string[] } & ShotTiming)[]; highlight?: number; side?: "left" | "center" | "right" } & ShotTiming;
  tracker?: { items: string[]; active: number }; // corner step tracker; active = index lit (−1 = none)
  timeline?: { points: { year: string; label: string }[]; active: number } & ShotTiming;
  quote?: { text: string; who: string; where?: string } & ShotTiming;
  sfx?: ShotSound[];
  // animated route on a map plate (points in plate fractions): the road draws itself from `from` to `to`
  // (share of the whole line) with a vehicle at its head; stops pin in as the line reaches them
  route?: {
    points: Pt[];
    stops: { at: Pt; t?: number; label: string; sub?: string; side?: "left" | "right" | "above" | "below"; dim?: boolean }[];
    from?: number;
    to?: number;
    vehicle?: string;
    color?: string;
  } & ShotTiming;
  // "coming up" teaser: a framed photo that slides in with a kicker and a line (re-hooks)
  teaser?: { src: string; kicker?: string; text: string; side?: "left" | "right" } & ShotTiming;
  // a place's chip in the top corner: "📍 JIBHI · DAY 1"
  place?: { text: string; sub?: string };
  // glass side panel of pointers that tick in on cue words
  points?: { title: string; sub?: string; items: ({ icon?: string; text: string } & ShotTiming)[]; side?: "left" | "right" };
};

export type ArgonKind = "crash-hook" | "refactor-split" | "token-editor" | "autonomous-ide" | "deepswe-loop";

export type SceneSound = { sound: string; at?: number; cue?: string; volume?: number };

export type Scene = {
  id: string;
  kind: "hook" | "item" | "character" | "beat" | "scoreboard" | "measure" | "stats" | "chart" | "quiz" | "comment" | "diagram" | "map" | "roadmap" | "ladder" | "aida" | "bab" | "pas" | "fw" | "postcard" | "shot" | "doc" | "outro";
  doc?: DocSpec; // documentary template: what this scene shows (layout + its data)
  argon?: ArgonKind; // programmatic UI scenes for the 60s Gemini Argon hybrid short
  shot?: Shot; // cinematic template: every scene (hook / shot / outro) is a shot
  rank?: number; // listicle items
  tag?: string; // explainer items without a rank: badge text ("FLIP", "FIRST")
  factStyle?: "strip" | "card"; // item fact: colored strip under the name (default) or calm card beside the badge
  name?: string; // listicle: item name · analogy: role ("The Big Eaters")
  realName?: string; // analogy: what it really is ("Macrophages")
  character?: string; // id in library/characters/ drawn in this scene
  narration: string;
  ttsText?: string; // optional phonetic respelling for the voice; captions still show `narration`
  pauses?: { after: string; seconds: number }[]; // dramatic beats: silence after these narration words ("dead?" → 0.7 s → "No.")
  onScreenText: string;
  scoreboard?: Scoreboard;
  stats?: Stat[]; // "stats" scenes: 1–3 big-number tiles
  chart?: Chart; // "chart" scenes: animated bar chart
  portraits?: Portrait[];
  measures?: Measure[];
  quiz?: Quiz; // "quiz" scenes: a question asked in one scene, answered in the next
  comment?: CommentPrompt; // "comment" scenes: ask viewers to answer in the comments
  diagram?: DiagramStep;
  roadmap?: RoadmapStep; // "roadmap" scenes: the marker drives to this stop on the project's road
  pas?: PasStep; // "pas" scenes (or a hook teaser / outro finale): build an ad with Problem → Agitate → Solution
  pw?: PwStep; // wall being painted (paintwall.tsx)
  atm?: AtmStep; // ATM machine (atm.tsx)
  sig?: SigStep; // traffic signal street (signal.tsx)
  ep?: EpStep; // series app episodes (series.tsx)
  sl?: SlStep; // snakes and ladders board (board.tsx)
  cs?: CsStep; // retro radio + cassette (cassette.tsx)
  st?: StStep; // phone stories (story.tsx)
  gf?: StStep; // gift unboxing (gift.tsx)
  sp?: SpStep; // speed-test app (speed.tsx)
  tp?: TpStep; // chai-tapri newspaper (chai.tsx)
  sb?: SbStep; // slam book (slambook.tsx)
  jb?: JbStep; // jewellery box (jewelbox.tsx)
  wa?: WaStep; // wedding album (album.tsx)
  ot?: OtStep; // parcel tracking (parcel.tsx)
  bl?: OtStep; // billing receipt (receipt.tsx)
  ms?: OtStep; // himalayan milestone (milestone.tsx)
  bp?: OtStep; // engineering blueprint (blueprint.tsx)
  db?: OtStep; // driver's seat dashboard (dashboard.tsx)
  mg?: OtStep; // magazine cover (magazine.tsx)
  ch?: OtStep; // group chat (groupchat.tsx, unused draft)
  vm?: OtStep; // vanity mirror (mirror.tsx)
  ec?: OtStep; // eye test room (eyechart.tsx)
  al?: OtStep; // assembly line (assembly.tsx)
  tm?: import("./templates/explainer/terminal").TmStep; // code terminal (terminal.tsx)
  ww?: OtStep; // wristwatch (wristwatch.tsx)
  vd?: import("./templates/explainer/vending").VdStep; // AEM startup vending machine (vending.tsx)
  mk?: import("./templates/explainer/mistakes").MkStep; // "N mistakes" agency reel kit (mistakes.tsx)
  adm?: any; // Admivera reels: compare / night / form / calc / browser looks (admivera.tsx)
  dk?: OtStep; // DIL vs DIMAAG split screen with heartbeat line (dhadkan.tsx)
  wm?: WmStep; // washing machine (washer.tsx)
  vf?: VfStep; // camcorder viewfinder (viewfinder.tsx)
  sk?: SkStep; // pencil sketch studio (sketch.tsx)
  fr?: FrStep; // cold-drink fridge (fridge.tsx)
  os?: OsStep; // retro desktop (retro.tsx)
  dv?: DvStep; // space-jump descent (descent.tsx)
  cm?: CmStep; // comic-book pages (comic.tsx)
  rc?: RcStep; // race broadcast (race.tsx)
  cn?: CnStep; // cinematic chaptered format (cine.tsx)
  nw?: NwStep; // brand story as a TV news bulletin (news.tsx)
  chat?: ChatStep; // brand story told as a messaging-app chat (chat.tsx)
  kt?: KtStep; // light fast-cut kinetic format for the brand-story series (kinetic.tsx)
  bs?: BsStep; // brand-story series motion graphics (brandstory.tsx), on a hook / item / beat / outro
  fw?: FwStep; // "fw" scenes (or hook teaser / outro finale): generic ad-framework builder (4P, HVC, PASTOR, QUEST, ACCA, STAR, Open Loop)
  bab?: BabStep; // "bab" scenes (or a hook teaser / outro finale): Before → After → Bridge transformation builder
  aida?: AidaStep; // "aida" scenes (or a hook teaser): build an ad stage by stage with the AIDA framework
  ladder?: LadderStep; // "ladder" scenes: raise this level of the project's value ladder (or teaser / summary)
  postcard?: Postcard; // "postcard" scenes: fast travel-reel day card (postcard.tsx)
  geo?: GeoMap; // "map" scenes: satellite map with highlighted states, pins and a camera move
  hemicycle?: Hemicycle; // beat: seating chart under the statement (blueprint look)
  scribbles?: string[];
  quotes?: Quote[]; // beat: quote cards (a podcast clip, a social post) stacked under the statement
  priceTag?: { label: string; cue?: string }; // beat: a drawn phone with RAM inside and a price tag that grows ("+14%")
  outroStyle?: "channel" | "plain"; // outro: "channel" = calm end card with the channel logo, name and handle (onScreenText = the line under it); "plain" = the big line only, no handle
  logo?: { asset: string; source?: string; license?: string; credit?: string }; // hook: brand logo on a white card above the title (relative to the project, or "library/...")
  titlePosition?: "center" | "lower"; // hook / beat: "lower" keeps a face in the photo clear of the title // hook on the blueprint theme: handwritten questions around the drawing // "diagram" scenes: what this scene adds to / looks at on the project's diagram
  hold?: number; // seconds of silence after the narration (the quiz countdown)
  // stats / chart / quiz / comment: a visual with an asset becomes a faded photo background;
  // `strip` adds one or two labelled photos below the content
  strip?: StripPhoto[];
  widget?: NewsWidget; // newsroom template: the data card under the headline
  source?: string; // newsroom template: "OpenAI · Help Net Security", shown under the photo
  visual: Visual;
  // Opt-in sound effects from library/sfx/<sound>.wav (own synthesized or real Openverse recordings),
  // `at` seconds into the scene (or on the first word matching `cue`). Empty/absent = no SFX.
  sfx?: SceneSound[];
  recording?: string | null; // own-voice take, relative to the project folder; replaces TTS
};

// An official-style round portrait badge (real photo, credited), shown over a scene.
export type Portrait = {
  name: string;
  party: "D" | "R" | "I";
  // no licensed photo → an initials badge in the party color
  photo?: string; // relative to the Video/ root, e.g. "library/assets/people/gina-hinojosa.jpg"
  width?: number; // photo pixel size, for cropping
  height?: number;
  focus?: { x: number; y: number; size: number }; // face center (% of width/height), crop side (× shorter edge)
  winner?: boolean;
  cue?: string; // pop in when the narration says this word (e.g. the surname or state)
  credit?: string | null;
  license?: string | null;
  source?: string | null;
};

// A multiple-choice question. Write it as two scenes with the same options: phase "ask"
// (options pop in, then a 3-2-1 countdown during `hold`) and phase "reveal" (the answer lights up).
export type Quiz = {
  question: string;
  options: { label: string; portrait?: Portrait; reveal?: string }[]; // reveal: shown once answered, e.g. "−63 · 2010"
  answer: number; // index into options
  phase: "ask" | "reveal";
};

// A blueprint org chart drawn once per project (`project.diagram`) and built up across
// consecutive "diagram" scenes: each scene reveals nodes, points the camera at some of them and
// adds handwritten notes, so the chart feels like one continuous shot.
export type DiagramNode = {
  id: string;
  label: string; // orange label box, e.g. "LOK SABHA"
  parent?: string; // id of the node above it
  icon?: "parliament" | "palace" | "people" | "state" | "factory" | "server" | "phone"; // white line drawing above the label
  image?: string; // cut-out PNG instead of an icon (relative to the project, or "library/...")
  value?: string; // big yellow number under the label, e.g. "543" (counts up when numeric)
  people?: number; // pictogram rows of people icons (drawn up to 60, `value` gives the real count)
};

export type DiagramNote = {
  at: string; // node id
  text: string; // "every 5 years"
  side?: "left" | "right" | "below";
  cue?: string; // appear when the narration says this word
};

export type DiagramCompare = {
  at: string; // node id it hangs under
  items: { label: string; value: number; cue?: string }[]; // e.g. Uttar Pradesh 80 · Sikkim 1
};

// Row(s) of wafer / chip icons under a node; `lit` of `total` light up, e.g. 4 of 10 = 40%.
export type DiagramTally = { at: string; icon: "wafer" | "chip"; total: number; lit: number; label?: string; cue?: string };

// A journey drawn as a winding road. Each "roadmap" scene drives the marker to its stop; back-to-back
// roadmap scenes form one continuous camera move.
export type RoadStop = {
  id: string;
  tag: string; // badge above the card: a year or "DAY 1"
  title: string; // 1–3 words
  value?: string; // big number; "₹6,196" or "45,000" counts up
  label?: string; // one short line under the value (trip layout: the area pill, "North Goa")
  ride?: string; // trip layout: emoji that drives to this stop ("🛵", "🚗")
};
// layout "trip": white travel-guide page with photo stack + points (trip.tsx), no sound effects
// decor (trip layout): "beach" (default: sun, gulls, palms, waves), "city" (skyline, trees, no sea) or "cliffs" (red sandstone ridges, temple tower, lake: Badami)
export type Roadmap = { title?: string; stops: RoadStop[]; layout?: "trip"; decor?: "beach" | "city" | "cliffs" };
export type RoadmapStep = {
  stop: string; // stop id the marker drives to
  cue?: string; // word in the narration that pops the card in (default: on arrival)
  finale?: boolean; // last stop: bigger number, confetti and a hit
  teaser?: string; // trip layout: re-hook sticker that opens the scene ("MOST PEOPLE *MISS* THIS")
  teaserEnd?: string; // word where the sticker shrinks away and the stop appears
  points?: { icon: string; text: string; cue?: string }[]; // trip layout: 4–5 short points
};

// A price / value ladder drawn as a staircase (project.ladder, cheapest level first). Each "ladder"
// scene raises one level; the top level stays padlocked until its scene (FOMO).
export type LadderLevel = {
  id: string;
  tag: string; // badge: "LEVEL 3"
  title: string; // 1–3 words
  price: string; // "₹5,000 – ₹10,000": every number counts up
  short: string; // on the step: "₹5K"
  label?: string; // one short line
  chips?: string[]; // up to 3 short tags
  sarees?: string[]; // which sarees to stock at this stage, 2–3 short lines
  purity?: string; // the purity / authenticity standard for this stage ("Silk Mark pure silk")
  meta?: string[]; // Meta ads audience for this stage, 2–3 short lines
  google?: string[]; // Google ads audience for this stage, 2–3 short lines
  next?: string; // when to move up to the next stage
};
export type Ladder = { title?: string; levels: LadderLevel[] };
export type LadderStep = {
  mode?: "level" | "teaser" | "summary"; // teaser: hook with locked top step · summary: all lit + chips
  level?: string; // mode "level": the level raised in this scene
  cue?: string; // word that raises the step and pops the card
  priceCue?: string; // word that starts the price count (default: just after the card)
  sareeCue?: string; // word that pops in the saree-options card (default "stock")
  metaCue?: string; // words that pop in the Meta / Google cards and the "next stage" strip
  googleCue?: string;
  nextCue?: string;
  badge?: string; // teaser: the red FOMO badge text
  chips?: { text: string; cue?: string }[]; // summary: big ticked lines
};

// AIDA ad builder: a phone mockup whose ad builds Attention → Interest → Desire → Action on cue words,
// with a callout explaining each block. Modes: "ad" (one industry example), "teaser" (hook: an ad
// being scrolled past + industry strip with the last one locked), "framework" (AIDA funnel),
// "platforms" (where each stage lives on Meta, Google and a landing page).
export type AidaAd = {
  industry: string; // "JEWELLERY"
  campaign: string; // "Bridal & festive collection"
  handle: string; // "your.jewelbrand"
  platform?: string; // "Meta Ads · Instagram feed"
  attention: string; // headline stamped on the image
  interest: string[]; // 1–2 short lines
  desire: string[]; // 2–4 short proof / offer chips
  action: string; // CTA button
  why: { attention: string; interest: string; desire: string; action: string }; // callouts, ≤ 40 chars
};
export type AidaStep = {
  mode?: "ad" | "teaser" | "framework" | "platforms" | "finale";
  ad?: AidaAd;
  index?: number; // "EXAMPLE 2/5"
  total?: number;
  cues?: { attention?: string; interest?: string; desire?: string; action?: string };
  // teaser
  industries?: { emoji: string; label: string; cue?: string }[]; // cue: pop the tile when its name is said
  // finale: end slide (logo, AIDA recap, the ads built ticked off, a comment box typing the keyword,
  // gift card, floating reactions and a Follow button that gets tapped). Cues are words in the narration.
  finale?: { keyword: string; gift: string; recapCue?: string; commentCue?: string; giftCue?: string; followCue?: string };
  slam?: { text: string; cue?: string; until?: string }; // teaser: big stamp slammed over the phone at `cue`, gone at `until`
  lockLast?: boolean; // default true: the last tile is padlocked (FOMO)
  badge?: string;
  badgeCue?: string;
  // framework
  rows?: { word: string; hint: string; cue?: string }[];
  footnote?: { text: string; cue?: string };
  // platforms
  platforms?: { kind: "meta" | "google" | "landing"; name: string; cue?: string; parts: string[]; note?: string }[];
};

// PAS ad builder: Problem → Agitate → Solution, built on a Meta lead ad or a Google search ad in a phone,
// with a "customer pain" meter that climbs on Agitate and drops on Solution.
export type PasAd = {
  industry: string;
  campaign: string;
  handle: string;
  format: "meta" | "google";
  platform?: string;
  query?: string; // google: what the customer types
  url?: string; // google: display url
  problem: string; // headline
  agitate: string[]; // 2–3 short lines
  solution: { title: string; chips: string[] };
  cta: string;
  ctaIcon?: string;
  form?: { title: string; fields: string[] }; // lead form sheet after the CTA
  why: { problem: string; agitate: string; solution: string };
};
export type PasStep = {
  mode?: "ad" | "teaser" | "framework" | "platforms" | "finale";
  ad?: PasAd;
  index?: number;
  total?: number;
  cues?: { problem?: string; agitate?: string; solution?: string; cta?: string };
  // teaser
  feature?: { label: string; title: string; lines: string[]; cue?: string };
  pain?: { label: string; title: string; lines: string[]; cue?: string };
  industries?: { emoji: string; label: string }[];
  stripCue?: string;
  badge?: string;
  badgeCue?: string;
  // framework
  rows?: { word: string; hint: string; cue?: string }[];
  footnote?: { text: string; cue?: string };
  // platforms
  platforms?: { icon: string; name: string; color: string; cue?: string; note?: string; parts: [string, string, string] }[];
  // finale
  finale?: { keyword: string; gift: string; recapCue?: string; commentCue?: string; giftCue?: string; followCue?: string };
};

export type DiagramStep = {
  reveal?: string[]; // node ids that appear in this scene (stay for later scenes)
  cues?: Record<string, string>; // node id → word in the narration that pops it in
  focus?: string[]; // camera frames these nodes (default: everything revealed so far)
  highlight?: string[]; // glowing ring this scene only
  notes?: DiagramNote[]; // this scene only
  compare?: DiagramCompare; // pictogram comparison; stays until another compare at the same node
  flow?: { from: string; to: Record<string, number> }; // chips stream down the lines, weight = how many (e.g. { ai: 4, phone: 1 })
  tally?: DiagramTally;
};

// Satellite map (library/maps/<map>/) with state outlines. The camera moves from the previous
// map scene's framing (or the whole country) to `focus`; consecutive map scenes form one move.
export type GeoMap = {
  map: string; // folder in library/maps, e.g. "india"
  focus?: string[] | [number, number, number, number]; // state ids, or [lonMin, latMin, lonMax, latMax]
  highlight?: { state: string; label?: string; value?: string; cue?: string; tone?: "accent" | "secondary" }[];
  pins?: { lon: number; lat: number; label: string; cue?: string; tag?: string }[]; // tag: draw a price tag ("₹ ↑") instead of a dot
  counters?: { value: number; prefix?: string; suffix?: string; label: string; cue?: string }[]; // big numbers that count up under the map
  photo?: { cue?: string }; // cross-fade into the scene's visual.asset when this word is said
  // phone-maps road style (map.json "style": "road", e.g. library/maps/goa): see routemap.tsx
  style?: "road";
  mode?: "intro" | "day" | "overview";
  day?: string; // key in routes.json
  stops?: { id: string; label: string; cue?: string; side?: "left" | "right" }[]; // pins in order (ids in stops.json)
  dayCues?: string[]; // overview: word that draws each day's route
  legend?: string[]; // overview: bottom-sheet chips, one per day
  vehicle?: string; // emoji at the head of the route ("🛵", "🚗")
  search?: string; // text typed into the search bar
  badge?: string; // round badge in the search bar
  chips?: string[]; // category chips under the search bar
  panel?: { title: string; sub: string }; // bottom sheet
  from?: [number, number, number, number]; // intro: start the zoom here instead of all of India (chain India → state → district)
  outline?: string[]; // ids (region.json, then india.json) outlined in red; default map.json "highlight"
  pin?: [number, number]; // intro: where the big red pin drops (lon, lat); default map.json "pin"
  dots?: boolean; // intro: false hides the small red dot for every stop
};

// A real quote shown as a card. "podcast" = dark card with a moving waveform, "post" = light
// social-post card. `cue`: the card appears when the narration says this word.
export type Quote = { text: string; who: string; where: string; kind: "podcast" | "post"; photo?: string; cue?: string };

export type Hemicycle = { total: number; highlight: number; label?: string; cue?: string }; // 543 seats, 272 lit; cue: word that starts the fill

export type CommentPrompt = { prompt: string; choices: string[]; faces?: { photo?: string; label: string }[] }; // faces: who each choice stands for, drawn above it (no photo = a person icon) // "SHOULD INDIA HAVE MIDTERMS?", ["YES", "NO"]

export type StripPhoto = Visual & { label?: string; focus?: { x: number; y: number } }; // focus: % of the photo kept in view

export type Stat = { value: string; label: string; tone?: "accent" | "D" | "R" | "text"; icon?: "megaphone" | "home" | "scales" };

export type Chart = {
  bars: { label: string; value: number; party?: "D" | "R"; highlight?: boolean }[];
  unit?: string; // appended to values, e.g. "%"
  showValues?: "all" | "highlights";
  note?: string; // small print under the chart (source)
};

export type Scoreboard = {
  total: number; // seats in the chamber
  majority: number; // seats needed to control it
  segments: { label: string; value: number; party: "D" | "R" | "pending" }[];
  note?: string; // small print, e.g. "AP count · as of Nov 4"
};

export type Measure = {
  state: string; // "MO"
  name: string; // "Amendment 3"
  about: string; // "Would have reinstated a near-total abortion ban"
  result: "passed" | "rejected" | "counting";
  resultLabel?: string; // overrides the stamp text, e.g. "STRUCK DOWN", "REMOVED"
  detail?: string; // "55% no"
};

// Newsroom template (AI news shorts): a top bar on every scene, and one data widget per beat.
// Widgets animate in when the narration says their `cue` word.
// Series episodes: day (DAY 1 badge in the bar), episode (short name under it, "OVERVIEW"),
// kicker (hook line above the headline, default "> breaking"), dim "strong" = darker photos behind beats.
export type NewsInfo = { tag?: string; date: string; day?: number; episode?: string; kicker?: string; dim?: "normal" | "strong" }; // tag default "AI NEWS"; date "NOV 5, 2026"
export type NewsTone = "accent" | "danger" | "up" | "neutral";
// A big number that counts up on its cue. text: shown as-is instead of counting (e.g. "$70–78").
export type NewsNumber = { value: number; prefix?: string; suffix?: string; decimals?: number; label: string; cue?: string; tone?: NewsTone; text?: string };
export type NewsWidget =
  | { type: "funnel"; rows: { label: string; value: number; cue?: string; tone?: NewsTone }[] }
  | { type: "counter"; items: NewsNumber[] }
  | { type: "ticker"; trend: "down" | "up"; tone?: NewsTone; label?: string; cue?: string; items?: { label: string; change: number; cue?: string }[] } // tone: line color when "up" isn't good news
  | { type: "compare"; title?: string; prefix?: string; unit?: string; decimals?: number; items: { label: string; value: number; max?: number; cue?: string; tone?: NewsTone }[] }
  | { type: "terminal"; title?: string; lines: { text: string; cue?: string; tone?: NewsTone }[] }
  | { type: "checklist"; columns: { label: string; done: number; total: number; cue?: string; tone?: NewsTone }[] }
  // Real daily data, two series on one plot, each scaled to its own range (e.g. Nasdaq 100 and the 10-yr yield).
  // revealTo: draw the lines up to this date · revealFrom: show up to this date at once, then draw the rest.
  // draw: frames the drawing takes, starting on `cue`. step: use every n-th point.
  // labels: axis text per date instead of "Sep 30" (e.g. "Q3 '25" for quarterly data).
  | { type: "linechart"; dates: string[]; series: ChartSeries[]; cue?: string; draw?: number; from?: string; step?: number; note?: string; revealTo?: string; revealFrom?: string; markers?: { date: string; label: string; tone?: NewsTone }[]; labels?: string[] }
  // Company logos on white tiles, each popping in on its cue word, with numbers under them
  // (`total`: one big number · `totals`: 2–3 side by side). src: a file in library/logos; no src =
  // the name as a text wordmark (for companies without a freely licensed logo)
  // (record its source + license in library/logos/sources.json).
  | { type: "logos"; title?: string; items: { name: string; src?: string; cue?: string }[]; total?: NewsNumber; totals?: NewsNumber[] }
  // Share-price history since the IPO, one mini chart per company: the price line draws itself on its
  // cue over a dashed IPO-price line, ending on a % chip (red below the IPO price, green above).
  // Real closes only (e.g. monthly closes from Yahoo Finance), recorded in research.md.
  | { type: "stocks"; items: { label: string; ticker?: string; ipo: number; ipoLabel?: string; dates: string[]; values: number[]; cue?: string; prefix?: string }[]; note?: string }
  // A country's map (official outline from library/maps, built by tools/make_map_fill.py) filling up
  // from the bottom until `share` of its AREA is covered, e.g. Anthropic = 38% of India's GDP.
  | { type: "mapfill"; map: "india"; share: number; whole: { label: string; value: string; cue?: string }; part: { label: string; value: string; note?: string; cue?: string; tone?: NewsTone }; title?: string }
  // Nested circles sized by AREA: a big circle (the whole, e.g. India's economy) with a smaller one
  // inside it covering `share` of its area (0.38 = 38%), each popping in on its cue.
  | { type: "circles"; title?: string; outer: { label: string; value: string; cue?: string }; inner: { label: string; value: string; share: number; note?: string; cue?: string; tone?: NewsTone } }
  // A donut showing a share of a whole (e.g. 4.6% of a company sold): the slice sweeps in on its cue.
  | { type: "pie"; value: number; center?: string; label: string; cue?: string; note?: string; tone?: NewsTone }
  // A price tag that swings in: the old price struck through, then the new one counting up from it.
  | { type: "pricetag"; was: { text: string; label?: string; cue?: string }; now: NewsNumber & { from?: number }; note?: string }
  // Long history (log scale, series[0]) up to baseDate, then a zoomed-in future where past falls are
  // replayed from today's peak as dashed paths, each drawn on its cue. Not a forecast.
  | { type: "pathschart"; dates: string[]; series: ChartSeries[]; baseDate: string; paths: ChartPath[]; draw?: number; from?: string; step?: number; note?: string };

export type ChartSeries = { label: string; values: (number | null)[]; tone?: NewsTone; decimals?: number; suffix?: string; prefix?: string; fred?: string };
// days: trading days after the peak; values: the level replayed from today's peak
export type ChartPath = { label: string; days: number[]; values: number[]; peak?: string; low?: string; cue?: string; tone?: NewsTone; color?: string };

export type Series = {
  name: string; // "Election 2026 Explained"
  part: number;
  total: number;
  source?: string; // "AP"
  asOf?: string; // "Nov 4, 2026"
};

// tempo: speed the finished take up afterwards (ffmpeg atempo, pitch kept), e.g. 1.1 = 10 % faster
// google: "en-IN-Chirp3-HD-…"; sarvam (opt-in, secrets/sarvam.json): "sarvam-v3-<speaker>" / "sarvam-v4-<persona>"
export type Voice = {
  source: "tts";
  engine: "kokoro" | "google" | "sarvam";
  voiceId: string;
  speed: number;
  tempo?: number;
  language?: "en" | "hi"; // caption language (and Sarvam's language_code); default from the voice
  transcription?: "whisper" | "sarvam"; // caption text source; word timings are always whisper.cpp's
};

export type Music = {
  track: string; // relative to the Video/ root, e.g. "library/music/calm-ocean.mp3"
  volume: number; // 0–1 when no one is speaking
  duckTo: number; // 0–1 under the voice
  startAt?: number; // seconds into the track
};

// Post text. Rules for writing it: .claude/skills/new-video/SKILL.md → "Publish text".
export type Publish = {
  title: string; // YouTube title, ≤ 100 chars — hook in the first ~40, search phrase after
  description: string; // written by hand (hook, summary, key facts, glossary, FAQ, disclaimer…); sources/credits/hashtags are appended on export
  hashtags: string[]; // "#CARTCellTherapy" — 5–8 relevant ones; YouTube ignores all of them above 15
  tags?: string[]; // YouTube Studio "Tags" field (≤ 500 chars in total) → tags.txt
  pinnedComment?: string; // a question to pin under the video → pinned-comment.txt
  instagramCaption?: string; // Instagram Reels caption written for Instagram (short lines, hook first); used instead of `description`
  instagramHashtags?: string[]; // 3–5 hashtags for Instagram; defaults to the first 5 of `hashtags`
};

export type Project = {
  title: string;
  publish?: Publish;
  template: string;
  cut?: "desk"; // a hand-built one-camera cut (remotion/src/desk) rendered instead of the template
  format?: string; // "short-9x16" (Shorts / Reels) or "long-16x9" (YouTube long-form)
  style: "photo-mix" | "illustrated";
  stylePreset?: string; // illustrated: key in library/characters/styles.json
  characters?: string[]; // illustrated: ids in library/characters/
  series?: Series;
  news?: NewsInfo; // newsroom template: the tag and story date in the top bar
  theme?: string; // per-video color preset from brand/brand.json (default: brand.active)
  captions?: Partial<CaptionStyle>; // per-video caption overrides (e.g. fontSize)
  branding?: Partial<Branding>; // per-video channel-name / source display overrides
  voice?: Voice;
  music?: Music | null;
  diagram?: { nodes: DiagramNode[] }; // explainer: the org chart "diagram" scenes build up
  docBackground?: "grid"; // documentary: faint graph-paper rules over the page (markets / chips videos)
  cover?: { text: string; highlight?: string; kicker?: string; inVideo?: boolean; art?: "bank" | "chips" | "object"; object?: DocIcon }; // art: the picture beside the title (default: the bank) · "object": minimal cover, one engraved `object` + the words // documentary: the thumbnail's words (Export → cover.png) · inVideo: also show it as the first 0.5 s of the video (Shorts: Instagram/YouTube pick their cover from a video frame)
  ladder?: Ladder; // explainer: the staircase "ladder" scenes climb
  roadmap?: Roadmap; // explainer: the winding road "roadmap" scenes drive along, stop by stop
  scenes: Scene[];
};

export type Word = { text: string; start: number; end: number };

// ── Documentary template: paper collage look (templates/documentary) ─────────────────────────
export type DocIcon = "bank" | "card" | "smartphone" | "phone" | "house" | "cash" | "shop" | "sms" | "person" | "coin" | "vault" | "lock" | "newspaper" | "chart" | "globe" | "office" | "antenna" | "document" | "briefcase" | "people" | "qr" | "laptop" | "gavel" | "piggy" | "chip" | "wafer" | "machine" | "factory" | "plane" | "server" | "lens";
export type DocSide = { title?: string; sub?: string; icon?: DocIcon; logo?: DocLogo; accent?: boolean; cue?: string };
export type DocPhoto = { src: string; credit?: string; label?: string }; // src relative to the project or "library/..."
export type DocLogo = { name: string; src?: string; zoom?: number; caption?: string; color?: string; cue?: string; credit?: string }; // credit: for logos whose licence needs attribution (CC BY / BY-SA) // no src: placeholder wordmark · cue: appears on this spoken word
export type DocMap = {
  view: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
  focus: string | string[]; // ISO-3 code(s) of the kraft cut-out countries ("KEN", ["GBR", "USA", "BRA"])
  lit?: string[]; // other countries tinted kraft on the atlas (no cut-out)
  marks?: { lon: number; lat: number; label: string; labelSide?: "left" | "right" | "top" | "bottom" }[];
};
export type DocSpec = {
  layout: "title" | "chapter" | "date" | "photos" | "logos" | "crossed" | "stat" | "statement" | "map" | "bars" | "end" | "pillars" | "document" | "flow" | "versus" | "ticks" | "constellation" | "question" | "opener" | "chart" | "stack" | "print" | "queue" | "route" | "receipt" | "dollar";
  photo?: DocPhoto; // statement / stat / logos: a taped print beside the content
  paper?: "aged" | "torn" | "tornAged" | "figma" | "manila"; // preview only: try a paper look on this scene
  stamp?: string; // rubber stamp on the thing it marks ("HALTED")
  stampAt?: { h?: [number, number]; v?: [number, number] }; // stamp centre as frame fractions, 16:9 (h) and 9:16 (v)
  pillars?: { mode: "intro" | "take" | "standing" | "wobble"; take?: number; taken?: number[]; cues?: string[] }; // pillars layout: 0 payments · 1 customer · 2 deposits · 3 lending · intro cues: the spoken word for each pillar
  nodes?: { label: string; icon?: DocIcon; logo?: DocLogo; accent?: boolean; cue?: string }[]; // flow layout
  versus?: { left: DocSide; right: DocSide }; // versus layout
  india?: boolean; // adds the "IN INDIA" stamp
  kicker?: string; // small mono line above the main text
  text?: string; // title / statement / map headline / end line
  highlight?: string; // a phrase inside `text` swept with the highlighter
  sub?: string; // smaller line under the main text
  date?: string; // date layout: "March 2007"
  place?: string; // date layout: "Kenya"
  coords?: string; // date layout: "1.29° S · 36.82° E · Nairobi"
  chapter?: { n: number; title: string; pillar?: number; stack?: number }; // chapter card; sets the corner tag + pillar (banking) or AI-stack layer (chips) for later scenes
  // chart layout: a real price line inked on graph paper (dates/values same length), red-pen loop on
  // the peak, optional ticker-tape strip under it. draw: frames the line takes.
  // chips/markets motion graphics (documentary/motion.tsx)
  stack?: { mode?: "build" | "active" | "pressure"; active?: number; cues?: string[] }; // stack layout: the AI stack (0 apps … 4 machine)
  circuit?: boolean; // copper circuit traces drawn behind the scene
  queue?: { gate: string; logos: DocLogo[]; passCue?: string }; // queue layout: logos waiting at a gate · passCue: the word on which the front one goes through
  route?: { from: { label: string; sub?: string }; to: { label: string; sub?: string }; roundTrip?: boolean; outLabel?: string; backLabel?: string }; // route layout
  receipt?: { title: string; lines: { label: string; value: string; cue?: string }[]; total?: { label: string; value: string; cue?: string } }; // receipt layout
  dollars?: { label: string; share: number; note?: string; accent?: boolean; cue?: string }[]; // dollar layout: share kept of every $1
  chart?: { label: string; dates: string[]; values: number[]; prefix?: string; suffix?: string; decimals?: number; draw?: number; ticker?: { symbol: string; price: string; change?: string; down?: boolean }[] };
  photos?: DocPhoto[]; // 1–3 taped prints
  logos?: DocLogo[]; // sticker logos (logos layout, or under a map headline)
  connectors?: string[]; // words between logos: ["by", "part-owned by"]
  steps?: { icon: DocIcon; label: string; cue?: string }[]; // logos layout: icon flow under the logos
  items?: { icon: DocIcon; label: string; cue?: string }[]; // crossed layout: icons struck through with red pen
  pin?: "thumbtack" | "paperclip" | "tape" | "tapeCorners"; // preview only: how an index card is fixed to the page
  stampCue?: string; // the stamp lands on this spoken word
  stat?: {
    value: number; prefix?: string; suffix?: string; decimals?: number; label: string; grid?: "dots" | "houses" | "people" | "stacks" | "scale" | "icons"; gridValue?: number; // grid "icons": 10 engraved `object`s, gridValue (or value/10) of them lit
    style?: "card" | "clipping" | "object" | "flap"; // big-number look (no grid): pinned index card · newspaper headline · number beside an engraved object · split-flap board
    cue?: string; // the number starts counting on this spoken word
    split?: [string, string]; // grid "scale" / "stacks": labels — scale: [lighter side, the value's side] · stacks: [the value's side, the rest]
    object?: DocIcon; // style "object": the engraved object shown beside the number
  };
  map?: DocMap;
  bars?: { label: string; value: number; display?: string; accent?: boolean; cue?: string }[]; // bars layout, or a share bar under a map
  source?: string; // "SOURCE · …" chip
};

export type TimelineScene = {
  id: string;
  hash?: string; // changes whenever the scene's voice is regenerated
  narration?: string; // narration the audio was generated from
  voiceKey?: string; // "<voiceId>@<speed>" or "rec:<file>" — what produced the audio
  audio: string | null; // relative to the Video/ root (served via remotion/public); null = no voice yet
  duration: number;
  hold?: number; // silent seconds added after the audio (copied from the scene)
  words: Word[];
};

export type Timeline = { scenes: TimelineScene[] };

export type BrandPreset = {
  label: string;
  colors: {
    background: string;
    surface: string;
    accent: string;
    secondary: string;
    text: string;
    textOnAccent: string;
    textOnSecondary: string;
    // optional, newsroom template (defaults keep the AI News look): up = rising numbers,
    // card / cardBorder = widget cards (card may carry alpha), tag / textOnTag = the top-bar tag pill
    up?: string;
    card?: string;
    cardBorder?: string;
    tag?: string;
    textOnTag?: string;
  };
  // hand: handwritten notes on diagrams · mono: small labels (newsroom) · numbers: big counting numbers (default: headline)
  fonts: { headline: string; body: string; hand?: string; mono?: string; numbers?: string };
  pattern?: "blueprint"; // background drawn behind template scenes (default: radial glow)
};

// style "pop": big word-by-word captions (default) · "lower-third": one small calm phrase at a time
// · "none": no captions drawn (bottomOffset still keeps the layout clear of the platform UI)
export type CaptionStyle = { wordsPerGroup: number; fontSize: number; bottomOffset: number; strokeWidth: number; style?: "pop" | "lower-third" | "none" };

// How the channel name and the source line appear on screen.
export type WatermarkStyle = "footer" | "pill" | "corner" | "intro" | "none";
export type SourceStyle = "footer" | "chip" | "none";
export type Branding = {
  watermark: WatermarkStyle;
  source: SourceStyle;
  sourceText?: string;
  // "intro" card: when it slides in — seconds into the video, or a scene id ("s3" = that scene's start).
  // Default 0 (the opening seconds). The channel default (brand.json) is mid-video, around 20 s.
  introAt?: number | string;
  introCta?: "subscribe" | "none"; // "subscribe": the card carries a Subscribe button that gets tapped
};

export type Brand = {
  channelName: string;
  handle: string;
  logo?: string; // round, transparent channel icon, relative to the content root (e.g. "brand/logo/icon.png")
  active: string;
  presets: Record<string, BrandPreset>;
  captions: CaptionStyle;
  branding?: Branding; // channel defaults; a project can override
};

// BAB (Before → After → Bridge) transformation builder. Modes: "example" (split Before/After card that wipes,
// then a Bridge card of steps + CTA), "teaser" (hook: before/after slider + industry strip, last locked),
// "framework" (two cliffs and a bridge), "platforms" (Reels / case study / video ad), "finale" (outro end slide).
export type BabSide = { title: string; points: string[]; emoji?: string; metric?: { label: string; value: string } };
export type BabExample = {
  industry: string; // "FITNESS & WELLNESS"
  short?: string; // label on the finale thumbnails
  campaign: string;
  emoji?: string;
  before: BabSide;
  after: BabSide;
  bridge: { steps: string[]; cta: string; label?: string };
  why: { before: string; after: string; bridge: string };
  tip?: string; // industry pro tip, shown on cue `cues.tip`
};
export type BabStep = {
  mode?: "example" | "teaser" | "framework" | "platforms" | "finale";
  example?: BabExample;
  index?: number;
  total?: number;
  cues?: { before?: string; after?: string; bridge?: string; tip?: string };
  industries?: { emoji: string; label: string }[];
  stripCue?: string;
  lockLast?: boolean;
  badge?: string;
  badgeCue?: string;
  rows?: { word: string; hint: string; cue?: string }[];
  footnote?: { text: string; cue?: string };
  platforms?: { kind: "reels" | "case" | "video"; name: string; cue?: string; parts: string[]; note?: string }[];
  finale?: { keyword: string; gift: string; recapCue?: string; commentCue?: string; giftCue?: string; followCue?: string };
};

// Generic copy-framework builder (fw.tsx). The hook (or any scene) carries `fw.stages`; the others inherit them.
// mode "example": a mockup `chrome` (browser landing page, phone reel, LinkedIn post, YouTube player) fills,
// stage by stage on cue words, with one widget per stage; a strip says why each part works, then a pro tip.
export type FwStage = { letter: string; word: string; short?: string; color: string; hint?: string };
export type FwItem = { value?: string; label?: string; emoji?: string; to?: number; prefix?: string; suffix?: string };
export type FwPart = {
  widget: "hero" | "headline" | "stats" | "cta" | "list" | "meter" | "quote" | "compare" | "crowd" | "chat" | "chart" | "offer" | "loop" | "payoff";
  title?: string;
  lines?: string[];
  items?: FwItem[];
  value?: string; // meter: "₹2 lakh / month" · cta: urgency line · compare: "from|to" · offer: price
  label?: string;
  pct?: number; // meter fill 0..1, crowd share kept
  why: string;
  cue?: string;
};
export type FwExample = {
  industry: string;
  short?: string;
  campaign: string;
  emoji?: string;
  chrome: "browser" | "phone" | "linkedin" | "youtube";
  url?: string; // browser: address bar · linkedin / phone / youtube: handle or channel
  cta?: string;
  parts: FwPart[]; // one per stage, in stage order
  tip?: string;
};
export type FwStep = {
  mode?: "example" | "teaser" | "framework" | "platforms" | "finale";
  name?: string; // "4P"
  stages?: FwStage[];
  example?: FwExample;
  index?: number;
  total?: number;
  tipCue?: string;
  industries?: { emoji: string; label: string }[];
  stripCue?: string;
  lockLast?: boolean;
  badge?: string;
  badgeCue?: string;
  rows?: { hint: string; cue?: string }[];
  footnote?: { text: string; cue?: string };
  platforms?: { icon: string; name: string; color?: string; cue?: string; parts: string[]; note?: string }[];
  finale?: { keyword: string; gift: string; recapCue?: string; commentCue?: string; giftCue?: string; followCue?: string };
};

// Fast travel-reel scene (postcard.tsx): full-bleed photos wipe from place to place on cue, story bars,
// a postage-stamp day badge, kinetic place names and a mini map whose pin hops between stops.
export type Postcard = {
  mode?: "day" | "hook"; // hook: photo montage + big title, no place names
  stamp?: string; // "DAY 1"
  area?: string; // "North Goa"
  day?: number; // 0-based index into the story bars (and the slab colour)
  days?: number; // how many story bars (default 4)
  title?: string; // big title, lines split by "|" ("4 DAYS|14 PLACES")
  map?: string; // library/maps/<id> for the mini map (needs region.json + stops.json)
  mapState?: string; // state id in region.json to outline (default "goa")
  places: { name: string; line?: string; photo: string; photos?: string[]; stop?: string; cue?: string }[]; // photos: more shots of the same place
  points?: { icon: string; text: string; cue?: string }[]; // glass chips under the place name
  teaser?: { text: string; end?: string }; // re-hook sticker that opens the scene, until the word `end`
  ride?: string; // "🛵 5.4 km · Candolim se"
  mapStops?: string[]; // mini map: the day's stops (ids in stops.json) …
  mapCur?: number; // … and which one this scene is at (the pin hops from the one before)
  mapLabel?: string;
  exitToMap?: boolean; // the mini map grows to fill the screen at the end (into a route-map scene)
  dayProgress?: [number, number]; // story bar: stop i of n in this day
  stopIndex?: number; // "STOP 3/14"
  stopTotal?: number;
  counter?: { to: number; range?: number; prefix?: string; suffix?: string; label: string; cue?: string }; // ₹12,000–₹22,000
};

// Brand-story series (brandstory.tsx): one motion-graphic layout per scene.
export type BsStep = {
  mode: "dialogue" | "timeline" | "reveal" | "board" | "counter" | "emotion" | "asset" | "finale";
  color?: string; // featured brand colour
  line?: string; // dialogue: the famous ad line · reveal: tagline typed in
  cue?: string; // word that ends the typing (dialogue) / starts the tagline (reveal) / pops the tips (asset)
  badge?: string; // dialogue: TV corner label · reveal: sticker
  title?: string; // big title (*emphasis* allowed)
  year?: string; from?: number; place?: string; // timeline
  cards?: string[];
  /** board: card header strip and stamp (defaults: BREAKING NEWS / +1 JOKE) */
  header?: string;
  stamp?: string; // board: "LABEL|emoji"
  value?: number; suffix?: string; label?: string; // counter
  lines?: { text: string; cue?: string }[]; // emotion
  assetType?: string; assetName?: string; points?: string[]; // asset
  keyword?: string; next?: { day: number; total: number; brand: string }; // finale
};

/** "kt" kinetic brand-story scene (kinetic.tsx). p0/p1: the top loop bar's fill at scene start/end (0–1). */
export type KtShot = { asset: string; cue?: string; label?: string; pos?: string; mono?: boolean };
export type KtSide = { asset: string; label?: string; pos?: string };
export type KtStep = {
  mode: "hook" | "cuts" | "quiz" | "split" | "lesson";
  color?: string;
  p0?: number;
  p1?: number;
  line?: string;
  cue?: string;
  loopCue?: string;
  shots?: KtShot[];
  words?: { text: string; cue?: string }[];
  question?: string;
  options?: string[];
  optionCues?: string[];
  answer?: number;
  answerCue?: string;
  before?: KtSide;
  after?: KtSide;
  splitCue?: string;
  title?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "chat" scene (chat.tsx): one message in the chat. cue = narration word it lands on ("start" = frame 0). */
export type ChatMsg = {
  type?: "text" | "photo" | "voice" | "poll" | "big" | "lesson";
  from?: "aem" | "me";
  text?: string;
  sub?: string;
  cue?: string;
  time?: string;
  asset?: string;
  pos?: string;
  open?: boolean;
  openFor?: number;
  openDelay?: number;
  big?: string;
  len?: number;
  options?: string[];
  votes?: number[];
  answer?: number;
  answerCue?: string;
  points?: { text: string; cue?: string }[];
  pointAts?: number[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
  assetAt?: number;
};
export type ChatStep = {
  color?: string;
  accent?: string;
  title?: string;
  subtitle?: string;
  avatar?: string;
  pinned?: string;
  unlock?: string;
  unlocked?: boolean;
  carry?: ChatMsg[];
  messages: ChatMsg[];
};

/** "nw" news-bulletin scene (news.tsx). until = seconds from this scene's start to the lesson scene. */
export type NwNote = { app?: string; title: string; body?: string; cue?: string; boring?: boolean };
export type NwStep = {
  mode: "stinger" | "desk" | "rename" | "exhibit" | "poll" | "lesson";
  color?: string;
  tag?: string;
  headline?: string;
  sub?: string;
  cue?: string;
  label?: string;
  ticker?: string;
  until?: number;
  channelLogo?: string;
  notes?: NwNote[];
  photos?: { asset: string; cue?: string; label?: string; pos?: string }[];
  big?: string;
  bigCue?: string;
  oldName?: string;
  oldYear?: string;
  oldCue?: string;
  newName?: string;
  newYear?: string;
  cue2?: string;
  question?: string;
  options?: string[];
  optionCues?: string[];
  ctaCue?: string;
  title?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "cn" cinematic chaptered scene (cine.tsx). */
export type CnStep = {
  mode: "cold" | "shot" | "versus" | "think" | "lesson";
  color?: string;
  chapters?: string[];
  current?: number;
  chapter?: number;
  chapterSub?: string;
  chapterLen?: number;
  line?: string;
  cue?: string;
  shots?: { asset: string; cue?: string; pos?: string; mono?: boolean }[];
  lines?: { text: string; cue?: string; label?: string }[];
  year?: string;
  bars?: { label: string; value: number; lead?: boolean }[];
  stamp?: string;
  stampCue?: string;
  question?: string;
  endCue?: string;
  slots?: number;
  title?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
  promise?: string;
  pause?: string;
  assetLabel?: string;
};

/** "cm" comic-book page (comic.tsx). */
export type CmPanel = {
  rect?: number[];
  cue?: string;
  asset?: string;
  pos?: string;
  bg?: string;
  dots?: string;
  tilt?: number;
  cap?: string;
  capBottom?: boolean;
  capColor?: string;
  balloon?: string;
  balloonSide?: "l" | "r";
  balloonBottom?: boolean;
  balloonDelay?: number;
  balloonCue?: string;
  word?: string;
  wordPos?: "top" | "center" | "bottom";
  wordSize?: number;
  wordColor?: string;
  wordDelay?: number;
  burst?: string;
  draw?: "egg";
  logo?: string;
  num?: number;
  text?: string;
  counter?: number;
};
export type CmStep = { page: number; pages: number; title?: string; color?: string; layout?: string; panels: CmPanel[] };

/** "rc" race-broadcast scene (race.tsx). */
export type RcStep = {
  mode: "start" | "athlete" | "standings" | "water" | "finish";
  color?: string;
  lap?: number; // 0 start, 1, 2, 3 = final
  p0?: number;
  p1?: number;
  t0?: number; // race clock at scene start, seconds
  cue?: string;
  words?: string[];
  shots?: { asset: string; cue?: string; pos?: string }[];
  plates?: { name: string; info?: string; cue?: string; lane?: number }[];
  rows?: { name: string; gap?: string; lead?: boolean }[];
  stamp?: string;
  stampCue?: string;
  question?: string;
  endCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "dv" space-jump descent scene (descent.tsx). */
export type DvStep = {
  mode: "hook" | "card" | "sonic" | "counter" | "poll" | "chute" | "lesson";
  color?: string;
  a0?: number;
  a1?: number;
  ease?: "in" | "out";
  t0?: number;
  status?: string;
  line?: string;
  cue?: string;
  endCue?: string;
  photo?: string;
  photoCue?: string;
  pos?: string;
  tag?: string;
  title?: string;
  rows?: { k: string; v: string; cue?: string }[];
  value?: number;
  stamp?: string;
  stampCue?: string;
  question?: string;
  options?: { text: string; cue?: string }[];
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "os" retro desktop scene (retro.tsx). */
export type OsStep = {
  mode: "boot" | "solve" | "info" | "shatter" | "poll" | "logo" | "lesson";
  intro?: string;
  introPhoto?: string;
  introCue?: string;
  lineCue?: string;
  p0?: number;
  p1?: number;
  t0?: number;
  line?: string;
  cue?: string;
  endCue?: string;
  stampCue?: string;
  stamp?: string;
  title?: string;
  photo?: string;
  photoH?: number;
  rows?: { k: string; v: string; cue?: string }[];
  note?: string;
  question?: string;
  options?: { text: string; cue?: string }[];
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "fr" cold-drink fridge scene (fridge.tsx). */
export type FrStep = {
  mode: "hook" | "shelf" | "names" | "wall" | "poll" | "gift" | "lesson";
  color?: string;
  c0?: number;
  c1?: number;
  line?: string;
  cue?: string;
  endCue?: string;
  stampCue?: string;
  stamp?: string;
  photo?: string;
  photoH?: number;
  notes?: { text: string; cue?: string }[];
  names?: string[];
  found?: number;
  step?: number;
  photos?: { asset: string; cue?: string; likes?: number }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  giftName?: string;
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "sk" pencil sketch studio scene (sketch.tsx). */
export type SkStep = {
  mode: "hook" | "stat" | "easels" | "poll" | "reveal" | "tear" | "lesson";
  color?: string;
  gold?: string;
  p0?: number;
  p1?: number;
  line?: string;
  cue?: string;
  endCue?: string;
  year?: string;
  num?: string;
  numCue?: string;
  note?: string;
  noteCue?: string;
  photo?: string;
  photoNote?: string;
  figures?: { text: string; cue?: string; h?: number; w?: number }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  cards?: { text: string; cue?: string }[];
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "vf" camcorder viewfinder scene (viewfinder.tsx). */
export type VfStep = {
  mode: "hook" | "photos" | "take" | "replies" | "poll" | "gen" | "lesson";
  take?: string;
  meterLabel?: string;
  doneLabel?: string;
  cam?: string;
  ask?: string;
  askCue?: string;
  promise?: string;
  clap?: string[];
  title?: string;
  assetLabel?: string;
  color?: string;
  cream?: string;
  r0?: number;
  r1?: number;
  t0?: number;
  total?: number;
  line?: string;
  cue?: string;
  endCue?: string;
  year?: string;
  photo?: string;
  photoLabel?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  sepia?: boolean;
  tags?: { text: string; cue?: string }[];
  stamp?: string;
  stampCue?: string;
  chips?: { text: string; cue?: string }[];
  awards?: { text: string; cue?: string }[];
  comments?: { user: string; text: string; cue?: string }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "wm" washing machine scene (washer.tsx). */
export type WmStep = {
  mode: "hook" | "same" | "flip" | "photo" | "poll" | "heart" | "lesson";
  color?: string;
  accent?: string;
  p0?: number;
  p1?: number;
  m0?: number;
  m1?: number;
  line?: string;
  brand?: string;
  cue?: string;
  endCue?: string;
  year?: string;
  note?: string;
  photo?: string;
  photoNote?: string;
  cards?: { text: string; cue?: string }[];
  stamp?: string;
  stampCue?: string;
  tags?: { text: string; cue?: string }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

/** "pw" wall-being-painted scene (paintwall.tsx). */
export type PwStep = {
  mode: "hook" | "street" | "photo" | "cans" | "poll" | "home" | "lesson";
  color?: string;
  red?: string;
  wall?: string;
  bands?: { a: number; b: number; c: string }[];
  photo2?: string;
  photo2Label?: string;
  cue2?: string;
  stamp?: string;
  stampCue?: string;
  p0?: number;
  p1?: number;
  line?: string;
  cue?: string;
  endCue?: string;
  shadeNo?: string;
  shadeName?: string;
  shadeHex?: string;
  photo?: string;
  photoLabel?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  silhouette?: string;
  silCue?: string;
  chips?: { text: string; cue?: string }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  lines?: { text: string; cue?: string }[];
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type AtmStep = {
  mode: "hook" | "night" | "ad" | "stats" | "poll" | "heart" | "lesson";
  accent?: string;
  next?: string;
  ticker?: string;
  f0?: number;
  q0?: number;
  q1?: number;
  line?: string;
  cue?: string;
  cue2?: string;
  endCue?: string;
  alert?: string;
  masthead?: string;
  photo?: string;
  photoLabel?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  rows?: { label: string; pre?: string; value?: number; post?: string; cue?: string }[];
  note?: string;
  question?: string;
  options?: { text: string; cue?: string }[];
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type SigStep = {
  mode: "hook" | "wall" | "twist" | "stats" | "poll" | "heart" | "lesson";
  s0?: number;
  s1?: number;
  accent?: string;
  next?: string;
  line?: string;
  brand?: string;
  cue?: string;
  endCue?: string;
  headline?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  flip?: { from: string; to: string; cue?: string };
  rows?: { label: string; pre?: string; value?: number; post?: string; big?: number; cue?: string }[];
  quote?: string;
  quoteBy?: string;
  quoteCue?: string;
  question?: string;
  options?: { text: string; cue?: string }[];
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type EpStep = {
  mode: "hook" | "photos" | "reveal" | "grid" | "poll" | "heart" | "lesson";
  n?: number;
  total?: number;
  accent?: string;
  next?: string;
  rail?: string[];
  photo?: string;
  photoLabel?: string;
  line?: string;
  cue?: string;
  cue2?: string;
  endCue?: string;
  title?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  from?: string;
  to?: string;
  strikeCue?: string;
  count?: number;
  countLabel?: string;
  gridCue?: string;
  question?: string;
  options?: { text: string; cue?: string }[];
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type SlStep = {
  mode: "hook" | "photos" | "price" | "bars" | "poll" | "heart" | "lesson";
  n?: number;
  total?: number;
  accent?: string;
  next?: string;
  p0?: number;
  p1?: number;
  ladder?: [number, number];
  dice?: number;
  dodge?: string;
  ladders?: [number, number][];
  snakes?: { head: number; tail: number; label?: string }[];
  moveCue?: string;
  photo?: string;
  photoLabel?: string;
  line?: string;
  cue?: string;
  cue2?: string;
  endCue?: string;
  title?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  bigLabel?: string;
  bigPrice?: string;
  bigCue?: string;
  smallLabel?: string;
  smallPrice?: string;
  smallCue?: string;
  guess?: string[];
  stamp?: string;
  barCue?: string;
  barA?: string;
  barB?: string;
  year0?: number;
  year1?: number;
  question?: string;
  options?: { text: string; cue?: string }[];
  nameCue?: string;
  frameName?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type CsStep = SlStep & {
  track?: string;
  tracks?: string[];
  girl?: { cue?: string; x: number; y: number; size?: number };
  jingle?: { asset: string; at: "start" | "end" | "cue"; cue?: string; volume?: number; len?: number; startAt?: number };
};

export type StStep = {
  mode: "hook" | "photos" | "card" | "stats" | "poll" | "heart" | "lesson";
  n?: number;
  total?: number;
  accent?: string;
  accent2?: string;
  next?: string;
  line?: string;
  cue?: string;
  cue2?: string;
  endCue?: string;
  badge?: string;
  title?: string;
  year?: string;
  yearCue?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  bars?: string[];
  minutes?: number;
  shareCue?: string;
  quote?: string;
  quoteCue?: string;
  stats?: { value: number; suffix?: string; label: string; cue?: string }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  pct?: number[];
  pollNote?: string;
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type SpStep = {
  mode: "hook" | "photos" | "counter" | "price" | "poll" | "heart" | "lesson";
  n?: number;
  total?: number;
  accent?: string;
  next?: string;
  d0?: number;
  d1?: number;
  line?: string;
  cue?: string;
  cue2?: string;
  endCue?: string;
  title?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  gauge?: { value: number; max: number; label: string; reading: string; cue?: string };
  marks?: { value: number; day: number; label: string; cue?: string }[];
  oldCue?: string;
  newCue?: string;
  oldValue?: number;
  newValue?: number;
  oldLabel?: string;
  oldText?: string;
  newLabel?: string;
  newText?: string;
  stamp?: string;
  question?: string;
  options?: { text: string; cue?: string }[];
  quote?: string;
  quoteCue?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type TpStep = {
  mode: "hook" | "photos" | "stats" | "poll" | "heart" | "lesson";
  n?: number;
  total?: number;
  next?: string;
  d0?: number;
  d1?: number;
  line?: string;
  cue?: string;
  endCue?: string;
  title?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  stats?: { value: number; suffix?: string; label: string; cue?: string }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  quote?: string;
  quoteCue?: string;
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type SbStep = {
  mode: "hook" | "qa" | "stats" | "list" | "poll" | "heart" | "lesson";
  n?: number;
  total?: number;
  next?: string;
  line?: string;
  cue?: string;
  endCue?: string;
  title?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  rows?: { q: string; a: string; cue?: string }[];
  stat?: { value: number; suffix?: string; label: string; cue?: string };
  items?: { text: string; cue?: string }[];
  question?: string;
  options?: { text: string; cue?: string }[];
  quote?: string;
  quoteCue?: string;
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type JbStep = {
  mode: "hook" | "photos" | "duel" | "meter" | "poll" | "tag" | "heart" | "lesson";
  n?: number;
  total?: number;
  next?: string;
  line?: string;
  cue?: string;
  endCue?: string;
  title?: string;
  photos?: { asset: string; cue?: string; label?: string }[];
  chips?: { text: string; cue?: string }[];
  cards?: { big: string; label: string; note: string; good?: boolean; stamp?: string; cue?: string }[];
  meter?: { value: number; label: string; cue?: string };
  question?: string;
  options?: { text: string; cue?: string }[];
  quote?: string;
  quoteCue?: string;
  stamp?: string;
  stampCue?: string;
  points?: { text: string; cue?: string }[];
  assetType?: string;
  assetName?: string;
  assetCue?: string;
};

export type WaStep = JbStep & { note?: string; noteCue?: string; noteAt?: number };

export type OtStep = Omit<WaStep, "meter" | "noteAt"> & { meter?: { value: number; label: string; cue?: string; unit?: string; sub?: string; from?: number }; issue?: number; memory?: string; km?: number; road?: { scene?: "coast"; capTop?: string; capBig?: string; finaleTop?: string; finaleBig?: string; stop?: string; noteTop?: string; noteSub?: string; next?: string; last?: string; finaleRoute?: string; ask?: string; askCue?: string; promo?: string; lessonSlam?: string; assetLabel?: string }; cover?: { masthead?: string; strip?: string; stripRight?: string; kicker?: string; finale?: string; lastTab?: string; seal?: string; next?: string; ask?: string; promo?: string; corner?: string; tagBtn?: string } };
