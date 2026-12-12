// All archetype content lives here so it is easy to edit in one place.
// Source: PRODUCT.md §6.

export type Intensity = "Soft" | "Balanced" | "Bold";
export type Essence = "Romantic" | "Classic" | "Natural" | "Edgy";

export type Archetype = {
  slug: string;
  /** The character name, the big headline: "The Siren". */
  title: string;
  /** The poetic name: "Velvet Siren". */
  name: string;
  intensity: Intensity;
  essence: Essence;
  tagline: string;
  vibe: string;
  makeup: string;
  hair: string;
  signatureLip: string;
  palette: [string, string, string];
};

export const INTENSITIES: Intensity[] = ["Soft", "Balanced", "Bold"];
export const ESSENCES: Essence[] = ["Romantic", "Classic", "Natural", "Edgy"];

export const ARCHETYPES: Archetype[] = [
  {
    slug: "porcelain-rose",
    title: "The Dreamer",
    name: "Porcelain Rose",
    intensity: "Soft",
    essence: "Romantic",
    tagline: "Delicate, dreamy, impossible to forget.",
    vibe: "Gentle and sweet, like a pressed flower in a love letter.",
    makeup: "Sheer blush high on the cheeks, soft-focus skin, wispy lashes, glossy lips.",
    hair: "Soft waves, ribbons, loose romantic updos.",
    signatureLip: "Sheer petal pink",
    palette: ["#F4D9D6", "#E8B4B8", "#C98B96"],
  },
  {
    slug: "silk-muse",
    title: "The Muse",
    name: "Silk Muse",
    intensity: "Balanced",
    essence: "Romantic",
    tagline: "Graceful warmth with a quiet pull.",
    vibe: "Feminine and warm, the kind of beauty people feel drawn to.",
    makeup: "Warm rose blush, satin skin, soft brown smoky eye, defined but soft brows.",
    hair: "Glossy blowout with big soft curls.",
    signatureLip: "Rosewood satin",
    palette: ["#EBC9B8", "#C58C7A", "#8E5A50"],
  },
  {
    slug: "velvet-siren",
    title: "The Siren",
    name: "Velvet Siren",
    intensity: "Bold",
    essence: "Romantic",
    tagline: "Lush, magnetic, unforgettable entrance.",
    vibe: "Sensual and rich, old-world glamour with heat.",
    makeup: "Sculpted cheeks, smoky winged eye, full lashes, velvet lips.",
    hair: "Voluminous bombshell waves, deep side part.",
    signatureLip: "Deep wine velvet",
    palette: ["#7A1F2B", "#B04A5A", "#2B1416"],
  },
  {
    slug: "pearl-ingenue",
    title: "The Princess",
    name: "Pearl Ingénue",
    intensity: "Soft",
    essence: "Classic",
    tagline: "Fresh, refined, quietly luminous.",
    vibe: "Polished but gentle, effortless good taste.",
    makeup: "Luminous skin, soft taupe eye, thin liner, neat brushed-up brows.",
    hair: "Smooth low ponytail, neat bob, soft blowout.",
    signatureLip: "Your-lips-but-better nude pink",
    palette: ["#F5EEE6", "#DCC8C0", "#A89088"],
  },
  {
    slug: "champagne-classic",
    title: "The Heiress",
    name: "Champagne Classic",
    intensity: "Balanced",
    essence: "Classic",
    tagline: "Timeless, polished, effortlessly expensive.",
    vibe: "Elegant symmetry, the “quiet luxury” woman.",
    makeup: "Even satin skin, neutral contour, classic brown liner, groomed brows.",
    hair: "Sleek blowout, chignon, polished long layers.",
    signatureLip: "Rosy nude satin",
    palette: ["#E9DCC6", "#C2A27A", "#5E4B3C"],
  },
  {
    slug: "noir-icon",
    title: "The Queen",
    name: "Noir Icon",
    intensity: "Bold",
    essence: "Classic",
    tagline: "Regal, striking, born for the red carpet.",
    vibe: "Old-Hollywood power, commanding elegance.",
    makeup: "Sharp winged liner, defined brows, sculpted skin, statement lip.",
    hair: "Sleek high bun, glossy Hollywood waves.",
    signatureLip: "Classic blue-red",
    palette: ["#1A1A1A", "#9E1B32", "#E8E1D9"],
  },
  {
    slug: "morning-dew",
    title: "The Wildflower",
    name: "Morning Dew",
    intensity: "Soft",
    essence: "Natural",
    tagline: "Fresh-faced, glowing, sunlight on skin.",
    vibe: "Barefaced beauty, light and approachable.",
    makeup: "Skin tint, freckles shown not hidden, cream blush, clear brow gel.",
    hair: "Air-dried texture, loose braids, effortless half-up.",
    signatureLip: "Tinted balm",
    palette: ["#F3E3D3", "#E3B79B", "#A7C4A0"],
  },
  {
    slug: "golden-hour",
    title: "The Golden Girl",
    name: "Golden Hour",
    intensity: "Balanced",
    essence: "Natural",
    tagline: "Sun-kissed, warm, effortlessly radiant.",
    vibe: "Relaxed confidence, beach-at-sunset glow.",
    makeup: "Bronzer, warm cream highlight, bronze eye wash, fluffy brows.",
    hair: "Lived-in beach waves, face-framing layers.",
    signatureLip: "Warm caramel gloss",
    palette: ["#E8C49A", "#C98A4B", "#7C4A2A"],
  },
  {
    slug: "wild-amber",
    title: "The Goddess",
    name: "Wild Amber",
    intensity: "Bold",
    essence: "Natural",
    tagline: "Strong, earthy, statuesque.",
    vibe: "Powerful and free, a goddess with nothing to prove.",
    makeup: "Bronzed sculpted skin, warm smoky eye, bold natural brows.",
    hair: "Big textured curls, long and loose, or sleek with gold accessories.",
    signatureLip: "Terracotta matte",
    palette: ["#B5651D", "#8B3A1E", "#E3C08D"],
  },
  {
    slug: "silver-sprite",
    title: "The Sprite",
    name: "Silver Sprite",
    intensity: "Soft",
    essence: "Edgy",
    tagline: "Playful, sharp, a little mischievous.",
    vibe: "Cool and youthful, chic with a wink.",
    makeup: "Graphic mini liner, bare skin, brushed-up brows, cool pink cheek.",
    hair: "Pixie cut, blunt bob, bangs.",
    signatureLip: "Cool sheer berry",
    palette: ["#D9DDE3", "#A7AFBD", "#5B6270"],
  },
  {
    slug: "ice-couture",
    title: "The Rebel",
    name: "Ice Couture",
    intensity: "Balanced",
    essence: "Edgy",
    tagline: "Sleek, cool, editorial.",
    vibe: "Fashion-week composure, effortlessly cool.",
    makeup: "Glass skin, cool contour, sharp brows, minimal eye.",
    hair: "Slick-back, sharp middle part, glossy straight lengths.",
    signatureLip: "Cool mauve",
    palette: ["#E6E8EC", "#8C8FA3", "#2E3140"],
  },
  {
    slug: "obsidian-edge",
    title: "The Witch",
    name: "Obsidian Edge",
    intensity: "Bold",
    essence: "Edgy",
    tagline: "Dramatic, fearless, unforgettable.",
    vibe: "Striking angles, avant-garde confidence.",
    makeup: "Graphic smoky eye, sharp contour, strong brows, dark lip.",
    hair: "Dramatic sleek ponytail, sharp lob, wet look.",
    signatureLip: "Black cherry",
    palette: ["#0D0D0D", "#4A1C2B", "#C0C0C8"],
  },
];

export function getArchetype(slug: string): Archetype | undefined {
  return ARCHETYPES.find((a) => a.slug === slug);
}

// ─────────────────────────────────────────────────────────────
// The quiz (PRODUCT.md §7). Q1–Q4 give intensity points, Q5–Q10 an essence vote.
// ─────────────────────────────────────────────────────────────

export type EssenceLetter = "R" | "C" | "N" | "E";

export type QuizOption = {
  label: string;
  hint?: string;
  /** Intensity points (1–3) for Q1–Q4, or an essence letter for Q5–Q10. */
  value: number | EssenceLetter;
  /** Line illustration for picture answers (see components/Illustrations.tsx). */
  illustration?: string;
  /** Colour examples as [hair, skin, eyes], shown on a lighter and a deeper skin tone. */
  swatches?: [string, string, string][];
};

export type QuizQuestion = {
  id: string;
  kind: "intensity" | "essence";
  prompt: string;
  /** Small helper line under the question. */
  note?: string;
  /** "tiles": 2×2 grid of picture answers. Default: list of text rows. */
  layout?: "list" | "tiles";
  options: QuizOption[];
};

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    kind: "intensity",
    prompt: "How much contrast is there between your hair, skin and eyes?",
    note: "Each chip shows hair, skin and eye colour, left to right. Pick the one closest to you.",
    options: [
      {
        label: "Low",
        hint: "Everything blends softly",
        value: 1,
        swatches: [["#C9A777", "#F0D8C4", "#A88F6A"], ["#5A3B28", "#7A5038", "#4A3022"]],
      },
      {
        label: "Medium",
        hint: "Some difference",
        value: 2,
        swatches: [["#8A5E3C", "#EBCBB2", "#6E5A44"], ["#2E1D14", "#9C6A4A", "#3A2618"]],
      },
      {
        label: "High",
        hint: "Dark hair or eyes against lighter skin, or very striking colouring",
        value: 3,
        swatches: [["#1B1512", "#F3DFD0", "#2A1D17"], ["#120E0C", "#D9AE8A", "#1A120E"]],
      },
    ],
  },
  {
    id: "q2",
    kind: "intensity",
    prompt: "Your facial features feel…",
    options: [
      { label: "Small and delicate", value: 1 },
      { label: "Balanced and in proportion", value: 2 },
      { label: "Strong and defined", hint: "Bold brows, full lips, sharp cheekbones", value: 3 },
    ],
  },
  {
    id: "q3",
    kind: "intensity",
    prompt: "A bold red lipstick on you looks…",
    options: [
      { label: "Too much", hint: "It wears me", value: 1 },
      { label: "Lovely for special events", value: 2 },
      { label: "Like I was born for it", value: 3 },
    ],
  },
  {
    id: "q4",
    kind: "intensity",
    prompt: "When people first meet you, they think you're…",
    options: [
      { label: "Sweet and approachable", value: 1 },
      { label: "Put-together and calm", value: 2 },
      { label: "Striking, even a little intimidating", value: 3 },
    ],
  },
  {
    id: "q5",
    kind: "essence",
    prompt: "Pick a fabric.",
    layout: "tiles",
    options: [
      { label: "Silk and lace", illustration: "fabric-silk", value: "R" },
      { label: "Cashmere and crisp tailoring", illustration: "fabric-tailoring", value: "C" },
      { label: "Linen and soft denim", illustration: "fabric-denim", value: "N" },
      { label: "Leather and metallics", illustration: "fabric-leather", value: "E" },
    ],
  },
  {
    id: "q6",
    kind: "essence",
    prompt: "Your dream evening.",
    layout: "tiles",
    options: [
      { label: "Candlelit garden dinner", illustration: "evening-garden", value: "R" },
      { label: "Opera or a gala", illustration: "evening-opera", value: "C" },
      { label: "Sunset on the beach", illustration: "evening-beach", value: "N" },
      { label: "Gallery opening or rooftop party", illustration: "evening-rooftop", value: "E" },
    ],
  },
  {
    id: "q7",
    kind: "essence",
    prompt: "The compliment you love most.",
    options: [
      { label: "“You're so lovely”", value: "R" },
      { label: "“You look so elegant”", value: "C" },
      { label: "“You're so effortless”", value: "N" },
      { label: "“You're so cool”", value: "E" },
    ],
  },
  {
    id: "q8",
    kind: "essence",
    prompt: "The hair you feel best with.",
    options: [
      { label: "Soft waves", value: "R" },
      { label: "Sleek blowout or chignon", value: "C" },
      { label: "Undone natural texture", value: "N" },
      { label: "Sharp bob or slick-back", value: "E" },
    ],
  },
  {
    id: "q9",
    kind: "essence",
    prompt: "Pick a scent.",
    layout: "tiles",
    options: [
      { label: "Rose and peony", illustration: "scent-rose", value: "R" },
      { label: "White florals", illustration: "scent-white", value: "C" },
      { label: "Sea salt and citrus", illustration: "scent-citrus", value: "N" },
      { label: "Oud and leather", illustration: "scent-oud", value: "E" },
    ],
  },
  {
    id: "q10",
    kind: "essence",
    prompt: "Pick your jewellery.",
    layout: "tiles",
    options: [
      { label: "Dainty pearls and gold drops", value: "R", illustration: "jewellery-pearls" },
      { label: "Classic studs and a fine watch", value: "C", illustration: "jewellery-watch" },
      { label: "Layered, earthy, handmade", value: "N", illustration: "jewellery-layered" },
      { label: "Chunky silver and ear cuffs", value: "E", illustration: "jewellery-chunky" },
    ],
  },
];

const ESSENCE_BY_LETTER: Record<EssenceLetter, Essence> = {
  R: "Romantic",
  C: "Classic",
  N: "Natural",
  E: "Edgy",
};

/**
 * Scoring (PRODUCT.md §7). `answers[i]` is the chosen option index for QUESTIONS[i].
 * - Intensity = sum of Q1–Q4: 4–6 Soft, 7–9 Balanced, 10–12 Bold.
 * - Essence = most votes in Q5–Q10. Tie: Q7's letter if tied, else Q5's,
 *   else the first tied letter in R, C, N, E order.
 */
export function scoreQuiz(answers: number[]): Archetype {
  if (answers.length !== QUESTIONS.length) throw new Error("Quiz is not complete");
  const picked = QUESTIONS.map((q, i) => q.options[answers[i]]?.value);
  if (picked.some((v) => v === undefined)) throw new Error("Invalid answer");

  const points = picked.slice(0, 4).reduce<number>((sum, v) => sum + (v as number), 0);
  const intensity: Intensity = points <= 6 ? "Soft" : points <= 9 ? "Balanced" : "Bold";

  const votes: Record<EssenceLetter, number> = { R: 0, C: 0, N: 0, E: 0 };
  for (const v of picked.slice(4)) votes[v as EssenceLetter] += 1;
  const top = Math.max(...Object.values(votes));
  const tied = (Object.keys(votes) as EssenceLetter[]).filter((l) => votes[l] === top);
  const q7 = picked[6] as EssenceLetter;
  const q5 = picked[4] as EssenceLetter;
  const letter = tied.length === 1 ? tied[0] : tied.includes(q7) ? q7 : tied.includes(q5) ? q5 : tied[0];

  const essence = ESSENCE_BY_LETTER[letter];
  return ARCHETYPES.find((a) => a.intensity === intensity && a.essence === essence)!;
}
