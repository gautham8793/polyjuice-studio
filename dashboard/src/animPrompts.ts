// Prompt text for the "10 viral animation styles" library (library/animation-styles/styles.json).
// The library holds the owner's prompts verbatim. Two things here are derived from them:
//  1. "My character / place": the base Claymation prompt rebuilt from a few fields, with the locked
//     framing rules (strict side view, centred full body, 22% headroom, 20% floor) kept word for word,
//     and the 9 restyles + motion prompts adapted to match.
//  2. Scene restyles: any project scene's image restyled into one of the looks, plus a short motion prompt.
import type { AnimStyle, AnimStyleLibrary } from "./api";

export type Pronoun = "she" | "he" | "they";
export type Custom = {
  who: string; // short, goes into every restyle's KEEP sentence
  outfit: string; // OUTFIT / WARDROBE section
  hair: string;
  skin: string;
  prop: string; // held at chest height; empty = arms swing free
  place: string;
  set: string; // background + midground props
  foreground: string;
  palette: string;
  pronoun: Pronoun;
};

export const DEFAULT_CUSTOM: Custom = {
  who: "young man (short curly black hair, mustard kurta, white sneakers)",
  outfit:
    "young Indian man in his twenties wearing a mustard-yellow sculpted clay knee-length kurta with a pressed clay placket and rolled sleeves over slim off-white sculpted clay trousers; chunky white sculpted clay sneakers with thick matte soles; matte hand-modelled clay thickness throughout, no fabric weave, no logos. Friendly and relaxed.",
  hair: "short curly black sculpted plasticine hair, solid hand-modelled clay mass with carved sculpting-tool curl grooves and a soft matte sheen band on the crown",
  skin: "warm medium-brown",
  prop: "steaming clay cup of cutting chai",
  place: "miniature handcrafted plasticine Mumbai street-side tea stall lane in the early morning",
  set: "a row of small clay shopfronts with rolled-up shutters, a clay chai stall with a dented kettle on a stove, hanging clay marigold garlands, a parked clay bicycle and a few potted clay tulsi plants",
  foreground: "marigold flowers in a clay pot",
  palette: "warm morning palette of soft saffron, cream, teal and terracotta",
  pronoun: "he",
};

const P = {
  she: { subj: "she", obj: "her", poss: "her" },
  he: { subj: "he", obj: "him", poss: "his" },
  they: { subj: "they", obj: "them", poss: "their" },
} as const;

// The framing lines are copied unchanged (only "oak floor" → "floor"): they make every style match.
const LOCKED_POSE =
  "POSE: full-body 90-degree orthogonal side profile facing strictly frame right, caught mid-stride walking from frame left toward frame right; leading leg toward frame right extended forward in heel-strike with the shoe sole angled 20 degrees upward, trailing leg toward frame left planted on the floor rolling onto the toe; upright relaxed torso, head level looking straight ahead toward frame right with a small content smile.";
const LOCKED_FRAMING =
  "FRAMING / CAMERA ANGLE: full-body wide miniature shot, waist-height camera with a subtle 4-degree downward tilt revealing the floor; the whole figure occupies only the middle 56% of the frame height: 22% empty headroom above the hair crown (top of head at 22% Y) and 20% visible floor below the shoes (shoe soles at 80% Y); subject torso centered at 48% X, full stride spanning 33% X to 72% X; leave generous space on both sides.";

export const customBasePrompt = (c: Custom) => {
  const hands = c.prop.trim()
    ? `HANDS: both arms bent 90 degrees at the elbows close to the ribs, forearms extending toward frame right holding the ${c.prop} at chest height; sculpted clay hands with exactly five slim sculpted clay fingers per hand, soft pressed knuckle creases, visible clay thumb joints.`
    : "HANDS: both arms swinging naturally in rhythm with the stride, sculpted clay hands with exactly five slim sculpted clay fingers per hand, soft pressed knuckle creases, visible clay thumb joints.";
  return [
    "Stop-motion miniature film still photographed on a physical tabletop stage, 35mm motion picture film, vertical 9:16, high-resolution sharp film scan; crisp detail in hand-sculpted plasticine clay, subtle sculptor fingerprint ridges, pressed clay seam lines, and matte miniature props.",
    `SKIN (TOP PRIORITY): authentic unretouched macro-sculpted plasticine clay skin in a ${c.skin} tone — matte-waxy clay surface with microscopic clay grain and tiny pin-prick clay pores, subtle sculptor fingerprint ridges along the nose bridge, cheeks, chin, and ear, slight hand-modelled unevenness, subtle satin clay sheen on the nose bridge and brow, carved matte clay lip line.`,
    [
      "EYES: small expressive dark brown sculpted clay bead eyes set beneath neat arched clay eyebrows, tiny pinpoint studio catchlight, clean hand-pressed clay eyelids in side profile.",
      `HAIR: ${c.hair}.`,
      `OUTFIT / WARDROBE: ${c.outfit}`,
    ].join("\n"),
    [
      LOCKED_POSE,
      hands,
      `SCENE / LOCATION: ${c.place}; the sculpted clay floor across the bottom 30% with neat pressed seams.`,
      `SET / PROPS: ${c.prop.trim() ? `held prop: one ${c.prop} held in front of the chest. ` : ""}Background and midground behind the walking path: ${c.set}. Foreground: ${c.foreground} entering from the bottom-left corner edge of the frame (0%–14% X), slightly out of focus, never covering the body. Every vertical edge stands straight upright.`,
      LOCKED_FRAMING,
    ].join("\n"),
    "LIGHTING: bright soft-diffused daylight streaming in from frame left, soft fill from the floor, short soft grounded contact shadows falling slightly toward frame right beneath both shoes and furniture legs; the light rakes across the sculpted face from the left and reveals the clay grain and fingerprint texture.",
    `CAMERA: 55mm macro cinema lens, f/4.5, sharp focus on the clay character's head, hands, outfit${c.prop.trim() ? " and held prop" : ""}; moderate miniature depth of field with gentle natural optical softening on the bottom 10% foreground floor edge and the far background while keeping every prop clearly readable.`,
    `FILM AND GRADE: Kodak Vision3 250D miniature stop-motion film look, ${c.palette}, fine organic grain, crisp tactile micro-contrast, bright and clean.`,
    "AVOID: skin smoothing, beauty filter, plastic skin, airbrushed look, photorealistic human pores, real hair strands, glossy CGI 3D render, smooth vinyl toy shine, revealing clothing, overall blur, haze, soft focus on the subject, extra fingers, missing fingers, extra limbs, extra people, floating feet, crooked walls, vignette, text, numbers, watermark.",
  ].join("\n\n");
};

const customKeep = (c: Custom, gloves: boolean) => {
  const p = P[c.pronoun];
  const prop = c.prop.trim()
    ? `the same ${c.prop} held at chest height with ${gloves ? "white cartoon gloves" : "five fingers per hand"}, `
    : "";
  return `Keep the same ${c.who}, ${prop}the same strict 90-degree side-view walking pose facing frame right, and the same centered full-body 9:16 framing with about 22% headroom above ${p.poss} head and about 20% floor visible below ${p.poss} shoes. Only one person. No text, no letters, no numbers, no logos.`;
};

// "the woman" / "her" / "the whole office" in the owner's text → the custom character and place.
const swapPeople = (text: string, c: Custom) => {
  const p = P[c.pronoun];
  return text
    .replace(/\bthe woman\b/g, "the character")
    .replace(/\(blouse folds, ponytail, paper stack edges\)/g, "(clothing folds, hair, prop edges)")
    .replace(/\bher (?=(planted|crayon|face|head|chest|shoes|feet|steps|walking|shoulders|body|hands|arms|stride|back))/g, `${p.poss} `)
    .replace(/\bher\b/g, p.obj)
    .replace(/\bponytail\b/g, "hair")
    .replace(/paper stack/g, "held prop");
};

const walkCycle = (c: Custom, gloves: boolean) => {
  const p = P[c.pronoun];
  const hands = c.prop.trim()
    ? `Both bent arms and ${gloves ? "white cartoon-gloved " : ""}hands hold the ${c.prop} steady in front of ${p.poss} chest.`
    : `Both arms swing naturally in rhythm with the stride${gloves ? ", white cartoon gloves on the hands" : ""}.`;
  return `CHARACTER WALK CYCLE: The ${c.who.replace(/\s*\(.*\)$/, "")} walks steadily from left to right facing strictly frame right in a clean rhythmic side-profile walk cycle (~2 steps per second). The legs alternate cleanly from the hip: the leading heel strikes the floor, rolls flat onto the sole with firm grounded contact and zero foot sliding, pushes off at the back toe and swings forward. The torso has a subtle natural walk-bob, the hair moves lightly with each step, and ${p.subj} ${c.pronoun === "they" ? "blink" : "blinks"} twice. ${hands}`;
};

export const customImagePrompt = (s: AnimStyle, c: Custom) => {
  if (s.role === "base") return customBasePrompt(c);
  const gloves = s.id === "rubber-hose";
  const look = swapPeople(s.scene.look, c);
  const world = s.scene.world ? ` Replace the whole background with a completely different world: ${swapPeople(s.scene.world, c).replace(/\boffice scene\b/g, "scene").replace(/\boffice\b/g, "setting")}` : "";
  return `${look}${world} ${customKeep(c, gloves)}`;
};

export const customMotionPrompt = (s: AnimStyle, c: Custom) => {
  const gloves = s.id === "rubber-hose";
  const paras = s.motionPrompt.split("\n\n").map((para) => {
    if (para.startsWith("CHARACTER WALK CYCLE:")) return walkCycle(c, gloves);
    if (s.role === "base" && para.startsWith("MULTI-PLANE PARALLAX"))
      return `MULTI-PLANE PARALLAX & ENVIRONMENT: As the camera tracks rightward alongside ${P[c.pronoun].obj} through the ${c.place}, the environment scrolls smoothly from frame right to frame left with true 3D miniature depth parallax: the out-of-focus foreground ${c.foreground} slide out fastest; the clay floor seams lock precisely to the planted footsteps; the midground ${c.set} pass behind and exit frame left as matching ones enter seamlessly from frame right; the far background drifts slower from right to left in deep parallax.`;
    if (s.role === "base" && para.startsWith("MATERIAL & CONSISTENCY RULES"))
      return "MATERIAL & CONSISTENCY RULES: Preserve handmade matte-waxy plasticine clay texture, subtle fingerprint ridges, pressed clay seams, bright daylight from frame left, and short soft contact shadows under both shoes falling slightly toward frame right throughout all 8 seconds. Rigid sculpted clay volumes only — no liquid morphing, no melting, no smoothing into glossy CGI, no change in outfit, hair or held prop shape, no extra people appearing anywhere, no text, no numbers, no subtitles, no UI overlays, no watermarks.";
    return swapPeople(para, c)
      .replace("the young woman's walking speed", "the character's walking speed")
      .replace(/~20% light-oak floor/g, "~20% floor");
  });
  return paras.join("\n\n");
};

// The request to paste into Claude for a full hand-written rewrite (the guide's tip).
export const claudeRewriteRequest = (lib: AnimStyleLibrary, c: Custom) =>
  [
    `Rewrite the Claymation base image prompt below for my own character and place:`,
    `- Character: ${c.outfit} Hair: ${c.hair}. Skin: ${c.skin} clay.`,
    `- Held at chest height: ${c.prop.trim() || "nothing (arms swing free)"}.`,
    `- Place: ${c.place}; props behind the walking path: ${c.set}; foreground: ${c.foreground}; palette: ${c.palette}.`,
    "Keep the strict 90-degree side view facing frame right, the mid-stride walking pose, and the centered full-body 9:16 framing (22% headroom, 20% floor below the shoes, torso at 48% X) word for word, so every style matches.",
    "Then rewrite the KEEP sentence that ends each of the 9 \"Turn this image into…\" prompts, and the CHARACTER WALK CYCLE paragraph of every motion prompt, for this character. Give me all 10 image prompts and all 10 motion prompts in full.",
    "",
    "Base image prompt:",
    lib.styles.find((s) => s.role === "base")?.imagePrompt ?? "",
  ].join("\n");

// ── Scene restyles (other projects) ──────────────────────────────────────────────────────────
const generic = (text: string) =>
  text
    .replace(/\bthe woman and the whole office\b/g, "the subject and the whole scene")
    .replace(/\bthe woman\b/g, "the subject")
    .replace(/\s*\(blouse folds, ponytail, paper stack edges\)/g, "");

export const sceneRestylePrompt = (lib: AnimStyleLibrary, s: AnimStyle) => `${generic(s.scene.look)} ${lib.sceneKeep}`;

export const sceneMotionPrompt = (s: AnimStyle, action: string | null) =>
  [
    `8-second vertical 9:16 ${s.scene.styleLine}.`,
    `Use the image as the start frame${action?.trim() ? ` and animate it: ${action.trim().replace(/\.$/, "")}` : ""}. Keep the subject, composition and framing of the start frame; slow, steady camera with no zoom jumps and no cuts.`,
    `STYLE & CONSISTENCY RULES: ${s.scene.preserve} No morphing, no change in style, no extra people, no text, no letters, no numbers, no subtitles, no UI overlays, no watermarks.`,
  ].join("\n\n");
