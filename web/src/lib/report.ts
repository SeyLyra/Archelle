// The Archelle Report: types and the sample report.
// A real report uses the same shape: the personal parts (undertone, season, face shape)
// come from the photo analysis, the rest is picked from a written content library.

export type Swatch = { name: string; hex: string };

export type MakeupLook = {
  name: string;
  occasion: string;
  time: string;
  shades: Swatch[];
  steps: string[];
};

export type Hairstyle = {
  name: string;
  why: string;
  askYourStylist: string;
};

export type ShadeRow = { category: string; shade: string; finish: string; tip: string };

export type Report = {
  isSample: boolean;
  archetypeSlug: string;
  undertone: {
    result: string;
    summary: string;
    signs: string[];
    meaning: string[];
  };
  season: {
    result: string;
    summary: string;
    traits: { label: string; value: string }[];
    bestWhite: string;
    avoid: string;
  };
  faceShape: {
    result: string;
    summary: string;
    tips: { area: string; tip: string }[];
  };
  palette: { group: string; colours: Swatch[] }[];
  avoidColours: Swatch[];
  metals: { best: string[]; note: string };
  looks: MakeupLook[];
  hairstyles: Hairstyle[];
  hairColour: { best: Swatch[]; avoid: string };
  shades: ShadeRow[];
  rules: { title: string; body: string }[];
};

export const REPORT_CONTENTS = [
  "Your undertone",
  "Your colour season",
  "Your face shape",
  "Your 12-colour palette",
  "3 makeup looks, step by step",
  "3 hairstyles for your face",
  "Your shade list",
];

/** An illustrative example. Not a real person's results. */
export const SAMPLE_REPORT: Report = {
  isSample: true,
  archetypeSlug: "golden-hour",
  undertone: {
    result: "Warm",
    summary:
      "Your skin has a golden-peach base. Warm, sunlit shades make you glow, while icy, blue-based shades can make skin look tired or grey.",
    signs: [
      "In daylight, your skin reads golden or peachy rather than pink",
      "Gold jewellery brightens your face more than silver",
      "You tan easily and rarely burn pink",
    ],
    meaning: [
      "Choose foundations labelled W (warm) or Y (yellow), never P (pink)",
      "Peach, coral and terracotta blush look natural on you",
      "Ivory and cream suit you better than bright white",
    ],
  },
  season: {
    result: "Warm Autumn",
    summary:
      "Your colouring is warm, rich and softly blended, like late-afternoon light. Earthy, spiced colours echo your natural warmth; very bright or icy colours compete with it.",
    traits: [
      { label: "Temperature", value: "Warm" },
      { label: "Depth", value: "Medium" },
      { label: "Clarity", value: "Soft, rich" },
    ],
    bestWhite: "Warm ivory or cream",
    avoid: "Icy pastels, optic white and blue-black",
  },
  faceShape: {
    result: "Heart",
    summary:
      "Your forehead and cheekbones are the widest part of your face, and your jaw tapers to a softer chin. The goal is gentle balance: soften the top, add a little width lower down.",
    tips: [
      { area: "Brows", tip: "A soft, rounded arch. Avoid very high, sharp peaks that widen the forehead." },
      { area: "Contour", tip: "A light sweep at the temples and along the hairline. Skip contour on the chin." },
      { area: "Blush", tip: "On the apples, blended outwards towards the ears, slightly lower than the cheekbone." },
      { area: "Highlight", tip: "Centre of the chin and the top of the cheekbones, to bring light to the lower face." },
    ],
  },
  palette: [
    {
      group: "Neutrals",
      colours: [
        { name: "Warm ivory", hex: "#F3E5C8" },
        { name: "Camel", hex: "#C19A6B" },
        { name: "Olive", hex: "#6B6B2F" },
        { name: "Chocolate", hex: "#5C3A21" },
      ],
    },
    {
      group: "Signature",
      colours: [
        { name: "Terracotta", hex: "#C0603B" },
        { name: "Mustard", hex: "#C9992F" },
        { name: "Warm teal", hex: "#2F6F6A" },
        { name: "Rust", hex: "#A0482A" },
      ],
    },
    {
      group: "Statement",
      colours: [
        { name: "Tomato red", hex: "#C8402E" },
        { name: "Burnt orange", hex: "#CC6A2A" },
        { name: "Forest green", hex: "#2F4F2F" },
        { name: "Aubergine brown", hex: "#4E2A2E" },
      ],
    },
  ],
  avoidColours: [
    { name: "Icy pink", hex: "#F4CADB" },
    { name: "Optic white", hex: "#FFFFFF" },
    { name: "Blue-black", hex: "#1A1C26" },
  ],
  metals: {
    best: ["Yellow gold", "Bronze", "Brass", "Rose gold"],
    note: "Love silver? Mix it with gold so the warmth stays near your face.",
  },
  looks: [
    {
      name: "Everyday glow",
      occasion: "Errands, coffee, no-makeup days",
      time: "5 minutes",
      shades: [
        { name: "Peach cream blush", hex: "#E59A7A" },
        { name: "Soft bronze", hex: "#A8714A" },
        { name: "Caramel gloss", hex: "#B9764E" },
      ],
      steps: [
        "Tap a golden skin tint only where you need it: centre of the face, around the nose.",
        "Warm the skin with cream bronzer on the temples and under the cheekbones, blended up.",
        "Press peach cream blush onto the apples of the cheeks and blend outwards.",
        "Sweep a bronze eyeshadow across the lid with your finger. No brush needed.",
        "One coat of brown mascara and a clear gel to brush brows up.",
        "Finish with caramel gloss.",
      ],
    },
    {
      name: "Golden polish",
      occasion: "Work, brunch, first dates",
      time: "10 minutes",
      shades: [
        { name: "Terracotta shimmer", hex: "#B5643F" },
        { name: "Warm brown liner", hex: "#5C3A21" },
        { name: "Peach-nude satin", hex: "#C98A6E" },
      ],
      steps: [
        "Even out skin with a satin foundation in a warm (W) shade, then conceal where needed.",
        "Sculpt lightly with a matte bronzer at the temples and under the cheekbones.",
        "Pat terracotta shimmer on the lid and blend the edge with a fluffy brush.",
        "Smudge warm brown pencil along the upper lash line, close to the lashes.",
        "Fill brows with a warm brown pencil in small hair-like strokes.",
        "Line and fill lips with a peach-nude satin lipstick.",
      ],
    },
    {
      name: "Sunset evening",
      occasion: "Dinners, parties, weddings",
      time: "20 minutes",
      shades: [
        { name: "Copper", hex: "#B0592F" },
        { name: "Deep chocolate", hex: "#3F2616" },
        { name: "Brick red", hex: "#9E3B2B" },
      ],
      steps: [
        "Start from your Golden polish base, adding a little more bronzer for depth.",
        "Blend copper shadow over the lid and into the crease for a warm smoky eye.",
        "Draw deep chocolate liner along the upper lashes, flicking out into a soft wing.",
        "Smudge the same liner under the outer half of the lower lashes.",
        "Add two coats of black-brown mascara or a natural wispy lash.",
        "Highlight the top of the cheekbones and the centre of the chin.",
        "Finish with a brick red lip, blotted for a soft-focus edge.",
      ],
    },
  ],
  hairstyles: [
    {
      name: "Lived-in waves with curtain bangs",
      why: "Curtain bangs soften a wider forehead, and loose waves add movement at the jaw. Pure Golden Hour.",
      askYourStylist:
        "Long layers starting at the chin, curtain bangs that fall to the cheekbones, and a texturising finish rather than a smooth blow-dry.",
    },
    {
      name: "Collarbone lob with face-framing layers",
      why: "Length that ends at the collarbone adds width below the chin, balancing a heart shape.",
      askYourStylist:
        "A collarbone-length lob, face-framing layers starting at the jaw, and soft, slightly undone ends.",
    },
    {
      name: "Low, undone bun with loose pieces",
      why: "Keeps volume low and lets a few face-framing strands soften the forehead. Easy for evenings.",
      askYourStylist:
        "Not a cut: a styling idea. Keep your face-framing layers long enough to leave out of an updo.",
    },
  ],
  hairColour: {
    best: [
      { name: "Honey", hex: "#B9874B" },
      { name: "Caramel", hex: "#9A6233" },
      { name: "Golden brown", hex: "#6E4524" },
      { name: "Copper", hex: "#9C4E28" },
    ],
    avoid: "Ash tones, blue-black and platinum, which pull the warmth out of your skin.",
  },
  shades: [
    { category: "Foundation", shade: "Warm or yellow undertone (W / Y)", finish: "Satin", tip: "Test on your jawline in daylight." },
    { category: "Bronzer", shade: "Soft golden bronze", finish: "Matte or cream", tip: "Avoid grey-toned contour shades." },
    { category: "Blush", shade: "Peach, apricot or terracotta", finish: "Cream", tip: "Cream melts into warm skin best." },
    { category: "Highlighter", shade: "Champagne gold", finish: "Soft glow", tip: "Skip icy silver or pink pearl." },
    { category: "Eyeshadow", shade: "Bronze, copper, olive, warm brown", finish: "Shimmer and matte", tip: "One shimmer and one matte cover every look here." },
    { category: "Eyeliner", shade: "Warm brown or deep chocolate", finish: "Pencil", tip: "Softer than black on your colouring." },
    { category: "Brows", shade: "Warm brown", finish: "Pencil or tinted gel", tip: "One shade lighter than your hair." },
    { category: "Lips: everyday", shade: "Caramel or peach-nude", finish: "Gloss or satin", tip: "Your signature lip." },
    { category: "Lips: statement", shade: "Brick red or terracotta", finish: "Matte or satin", tip: "Choose orange-based reds, not blue-based." },
  ],
  rules: [
    { title: "Warm over cool", body: "When two shades look alike, choose the one with more gold, peach or brown in it." },
    { title: "Glow, don't glitter", body: "Cream and satin finishes flatter you more than chunky glitter or frost." },
    { title: "Keep contrast balanced", body: "Pair one stronger feature (eyes or lips) with soft everything else." },
    { title: "Soft above, width below", body: "For a heart face: soften the forehead, bring light and volume to the jaw and chin." },
    { title: "Ivory, not white", body: "Near your face, warm ivory beats bright white every time." },
  ],
};
