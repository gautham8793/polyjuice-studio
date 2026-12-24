// Copywriting frameworks the writer agent can draft an approved idea in (trend-writer.md uses the same list).
export type Framework = { id: string; name: string; steps: string[]; best: string; scene?: string };

export const FRAMEWORKS: Framework[] = [
  { id: "aida", name: "AIDA", steps: ["Attention", "Interest", "Desire", "Action"], best: "Ads tips, offers, launches", scene: "aida" },
  { id: "pas", name: "PAS", steps: ["Problem", "Agitate", "Solution"], best: "Pain-led tips, mistakes to fix", scene: "pas" },
  { id: "bab", name: "BAB", steps: ["Before", "After", "Bridge"], best: "Transformations, results", scene: "bab" },
  { id: "hvc", name: "Hook–Value–CTA", steps: ["Hook", "Value", "CTA"], best: "Quick daily tips, 20–40 s", scene: "fw" },
  { id: "hso", name: "Hook–Story–Offer", steps: ["Hook", "Story", "Offer"], best: "Brand campaign lessons, case stories", scene: "fw" },
  { id: "4p", name: "4P", steps: ["Picture", "Promise", "Prove", "Push"], best: "Premium offers, positioning", scene: "fw" },
  { id: "pastor", name: "PASTOR", steps: ["Problem", "Amplify", "Story", "Transformation", "Offer", "Response"], best: "Longer sales-style reels", scene: "fw" },
  { id: "quest", name: "QUEST", steps: ["Qualify", "Understand", "Educate", "Stimulate", "Transition"], best: "B2B, niche audiences", scene: "fw" },
  { id: "acca", name: "ACCA", steps: ["Awareness", "Comprehension", "Conviction", "Action"], best: "Platform updates, how-it-works", scene: "fw" },
  { id: "star", name: "STAR", steps: ["Situation", "Task", "Action", "Result"], best: "Case studies, what a brand did", scene: "fw" },
  { id: "open-loop", name: "Open Loop", steps: ["Tease", "Context", "Payoff", "Next loop"], best: "Retention, series, cliffhangers", scene: "fw" },
  { id: "fab", name: "FAB", steps: ["Feature", "Advantage", "Benefit"], best: "New tool or feature explainers", scene: "fw" },
  { id: "myth-fact", name: "Myth vs Fact", steps: ["Myth", "Why people believe it", "Fact", "What to do"], best: "Algorithm myths, SEO myths", scene: "fw" },
  { id: "listicle", name: "3-Tip Listicle", steps: ["Hook", "Tip 1", "Tip 2", "Tip 3", "CTA"], best: "Save-worthy tip reels and carousels", scene: "fw" },
];

export const FRAMEWORK_IDS = new Set(FRAMEWORKS.map((f) => f.id));
export const frameworkName = (id?: string) => FRAMEWORKS.find((f) => f.id === id)?.name ?? id ?? "";
