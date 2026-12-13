// The Archelle Report content library.
// The photo analysis decides undertone, colour season and face shape; everything a
// buyer reads is written here once and picked for her. Edit freely: it is all plain text.

import type { Essence, Intensity } from "./archetypes";

export type Swatch = { name: string; hex: string };

/* ───────────────────────── Undertones ───────────────────────── */

export const UNDERTONE_KEYS = ["warm", "cool", "neutral", "olive"] as const;
export type UndertoneKey = (typeof UNDERTONE_KEYS)[number];

export const UNDERTONES: Record<
  UndertoneKey,
  { label: string; summary: string; meaning: string[]; foundation: string; rule: { title: string; body: string } }
> = {
  warm: {
    label: "Warm",
    summary:
      "Your skin has a golden-peach base. Warm, sunlit shades make you glow, while icy, blue-based shades can make skin look tired or grey.",
    meaning: [
      "Choose foundations labelled W (warm) or Y (yellow), never P (pink)",
      "Peach, coral and terracotta blush look natural on you",
      "Gold jewellery lights up your face more than silver",
    ],
    foundation: "Warm or yellow undertone (W / Y)",
    rule: { title: "Warm over cool", body: "When two shades look alike, choose the one with more gold, peach or brown in it." },
  },
  cool: {
    label: "Cool",
    summary:
      "Your skin has a rosy, pink or blue-ish base. Cool, blue-based shades look fresh and clear on you, while golden or orange shades can make skin look sallow.",
    meaning: [
      "Choose foundations labelled C (cool) or P (pink)",
      "Rose, berry and cool pink blush look natural on you",
      "Silver, white gold and platinum light up your face",
    ],
    foundation: "Cool or pink undertone (C / P)",
    rule: { title: "Cool over warm", body: "When two shades look alike, choose the one with more blue, rose or berry in it." },
  },
  neutral: {
    label: "Neutral",
    summary:
      "Your skin sits between warm and cool, so you can wear both. The trick is avoiding the extremes: very orange and very icy shades are the only ones that fight you.",
    meaning: [
      "Choose foundations labelled N (neutral)",
      "Soft rose, peach-pink and mauve blush all work",
      "Mix gold and silver freely",
    ],
    foundation: "Neutral undertone (N)",
    rule: { title: "The middle path", body: "Avoid the extremes: not too orange, not too icy. Soft, balanced shades are yours." },
  },
  olive: {
    label: "Olive",
    summary:
      "Your skin has a muted green-gold base, often with a warm surface. Earthy, softened shades flatter you; very pink or very orange shades can look off against it.",
    meaning: [
      "Look for olive (O) or neutral-warm (NW) foundations; many brands call them neutral-olive",
      "Terracotta, soft rose and brick blush look natural on you",
      "Antique gold and bronze suit you best",
    ],
    foundation: "Olive or neutral-warm undertone (O / NW)",
    rule: { title: "Muted and earthy", body: "Choose softened, earthy shades over very pink or very orange ones." },
  },
};

/* ───────────────────────── Colour seasons ───────────────────────── */

export const SEASON_KEYS = [
  "light-spring",
  "warm-spring",
  "bright-spring",
  "light-summer",
  "cool-summer",
  "soft-summer",
  "soft-autumn",
  "warm-autumn",
  "deep-autumn",
  "deep-winter",
  "cool-winter",
  "bright-winter",
] as const;
export type SeasonKey = (typeof SEASON_KEYS)[number];

type ShopList = {
  bronzer: string;
  blush: string;
  highlighter: string;
  eyeshadow: string;
  liner: string;
  brows: string;
  lipEveryday: string;
  lipStatement: string;
};

export type Season = {
  name: string;
  summary: string;
  traits: { temperature: string; depth: string; clarity: string };
  bestWhite: string;
  avoid: string;
  palette: { neutrals: Swatch[]; signature: Swatch[]; statement: Swatch[] };
  avoidColours: Swatch[];
  metals: { best: string[]; note: string };
  hair: { best: Swatch[]; avoid: string };
  /** Named shades used inside the makeup looks. */
  swatches: { blush: Swatch; bronze: Swatch; shimmer: Swatch; liner: Swatch; nude: Swatch; bold: Swatch };
  shop: ShopList;
};

const s = (name: string, hex: string): Swatch => ({ name, hex });

export const SEASONS: Record<SeasonKey, Season> = {
  "light-spring": {
    name: "Light Spring",
    summary:
      "Your colouring is light, warm and fresh, like a spring morning. Clear, delicate colours make you glow; heavy, dark colours sit on top of you instead of with you.",
    traits: { temperature: "Warm", depth: "Light", clarity: "Clear" },
    bestWhite: "Soft ivory",
    avoid: "Black, charcoal and very dark, heavy colours",
    palette: {
      neutrals: [s("Ivory", "#FFF4DC"), s("Warm beige", "#E6CFAE"), s("Light camel", "#D8B98C"), s("Warm grey", "#B9AE9C")],
      signature: [s("Peach", "#F6B48F"), s("Warm pink", "#F49A9A"), s("Aqua", "#7FD1C7"), s("Butter yellow", "#F6DE8D")],
      statement: [s("Coral", "#F27B63"), s("Light turquoise", "#3FBFB3"), s("Periwinkle", "#8FA3E0"), s("Golden yellow", "#F2C14E")],
    },
    avoidColours: [s("Black", "#111111"), s("Burgundy", "#6B1E2E"), s("Charcoal", "#36393D")],
    metals: { best: ["Light gold", "Rose gold", "Champagne gold"], note: "Keep metals light and polished rather than heavy or antique." },
    hair: {
      best: [s("Golden blonde", "#D9B26F"), s("Strawberry blonde", "#D7955E"), s("Light honey", "#B98A5A"), s("Butterscotch", "#C69152")],
      avoid: "Ash blonde, very dark brown and blue-black, which drain your lightness.",
    },
    swatches: {
      blush: s("Peach pink", "#F4A58A"),
      bronze: s("Light golden bronze", "#C79A6E"),
      shimmer: s("Champagne", "#E6C9A0"),
      liner: s("Soft brown", "#7A5A43"),
      nude: s("Peach nude", "#E3A58C"),
      bold: s("Coral", "#EE6F57"),
    },
    shop: {
      bronzer: "Light golden bronze, used softly",
      blush: "Peach, warm pink or apricot",
      highlighter: "Champagne or pearl-gold",
      eyeshadow: "Champagne, peach, light bronze, soft khaki",
      liner: "Soft brown or bronze",
      brows: "Light warm brown or golden taupe",
      lipEveryday: "Peach nude or warm pink gloss",
      lipStatement: "Coral or warm watermelon",
    },
  },
  "warm-spring": {
    name: "Warm Spring",
    summary:
      "Your colouring is warm, golden and lively. Sunny, clear, warm colours echo your natural glow; cool, icy or dusty shades make you look washed out.",
    traits: { temperature: "Warm", depth: "Medium-light", clarity: "Clear" },
    bestWhite: "Warm ivory",
    avoid: "Icy pastels, cool greys and black",
    palette: {
      neutrals: [s("Cream", "#F5E6C4"), s("Camel", "#C8A06E"), s("Warm taupe", "#A88A6A"), s("Golden brown", "#8A5A2B")],
      signature: [s("Apricot", "#F4A261"), s("Warm coral", "#F26B4F"), s("Leaf green", "#7DB249"), s("Golden yellow", "#F2B630")],
      statement: [s("Tomato red", "#E0402A"), s("Bright turquoise", "#1FB5A8"), s("Marigold", "#F09A1E"), s("Kelly green", "#2E9E4F")],
    },
    avoidColours: [s("Icy pink", "#F4CADB"), s("Cool grey", "#9EA3AB"), s("Black", "#111111")],
    metals: { best: ["Yellow gold", "Brass", "Copper"], note: "Shiny yellow gold is your easiest jewellery." },
    hair: {
      best: [s("Golden blonde", "#D2A45C"), s("Honey", "#B9874B"), s("Strawberry copper", "#C26B3A"), s("Golden brown", "#7E5430")],
      avoid: "Ash tones and blue-black, which pull the warmth out of your skin.",
    },
    swatches: {
      blush: s("Apricot", "#F0A27A"),
      bronze: s("Golden bronze", "#B98352"),
      shimmer: s("Gold", "#D4A85A"),
      liner: s("Warm brown", "#6A4429"),
      nude: s("Warm peach", "#D9967A"),
      bold: s("Tomato red", "#D9412E"),
    },
    shop: {
      bronzer: "Golden bronze",
      blush: "Apricot, coral or warm peach",
      highlighter: "Gold or champagne",
      eyeshadow: "Gold, bronze, warm brown, leaf green",
      liner: "Warm brown or bronze",
      brows: "Warm golden brown",
      lipEveryday: "Warm peach or coral nude",
      lipStatement: "Tomato red or bright coral",
    },
  },
  "bright-spring": {
    name: "Bright Spring",
    summary:
      "Your colouring is clear, vivid and warm-leaning, with natural sparkle. Bright, saturated colours match your energy; dusty, muted shades make you look tired.",
    traits: { temperature: "Warm-neutral", depth: "Medium", clarity: "Bright" },
    bestWhite: "Clean soft white",
    avoid: "Dusty, muted and greyed colours",
    palette: {
      neutrals: [s("Soft white", "#FAF6EC"), s("Light camel", "#CFA978"), s("Warm grey", "#8C8578"), s("Warm navy", "#253A6B")],
      signature: [s("Hot coral", "#FF5A4E"), s("Bright aqua", "#00B5B8"), s("Clear yellow", "#FFD23F"), s("Warm pink", "#F2617A")],
      statement: [s("Poppy red", "#E3242B"), s("Emerald", "#009B77"), s("Bright periwinkle", "#6C7FE0"), s("Orange", "#FF7A1A")],
    },
    avoidColours: [s("Dusty rose", "#C9A0A0"), s("Mushroom", "#A89A8C"), s("Muted olive", "#7F7D5A")],
    metals: { best: ["Polished gold", "Rose gold"], note: "Love silver? Choose it polished and mix it with gold." },
    hair: {
      best: [s("Golden brown", "#7A4E2A"), s("Warm chestnut", "#6B3A22"), s("Honey highlights", "#C08B48"), s("Rich dark brown", "#3F2A1E")],
      avoid: "Ashy, flat or greyed tones that dull your brightness.",
    },
    swatches: {
      blush: s("Bright coral pink", "#F0727A"),
      bronze: s("Warm bronze", "#B0784A"),
      shimmer: s("Bright gold", "#D9A93A"),
      liner: s("Deep brown", "#3F2A1E"),
      nude: s("Warm rose", "#D47D78"),
      bold: s("Poppy red", "#E3242B"),
    },
    shop: {
      bronzer: "Warm bronze, applied lightly",
      blush: "Bright coral, warm pink or poppy",
      highlighter: "Gold or bright champagne",
      eyeshadow: "Gold, bronze, teal, warm plum",
      liner: "Deep brown or black-brown",
      brows: "Warm medium-to-dark brown",
      lipEveryday: "Warm rose or coral gloss",
      lipStatement: "Poppy red or bright coral",
    },
  },
  "light-summer": {
    name: "Light Summer",
    summary:
      "Your colouring is light, cool and soft, like a hazy summer sky. Gentle, cool pastels flatter you; heavy, dark or orange shades overpower your delicacy.",
    traits: { temperature: "Cool", depth: "Light", clarity: "Soft" },
    bestWhite: "Soft white",
    avoid: "Black, orange and heavy earthy browns",
    palette: {
      neutrals: [s("Soft white", "#F7F5F0"), s("Rose beige", "#D9BFB7"), s("Light grey", "#C9CBD0"), s("Soft navy", "#4A5A7A")],
      signature: [s("Powder blue", "#A9C6E8"), s("Lavender", "#C3B4E0"), s("Rose pink", "#E8A5B8"), s("Soft mint", "#A8DCC8")],
      statement: [s("Raspberry", "#C8456E"), s("Periwinkle", "#8494D8"), s("Soft teal", "#4FA3A5"), s("Watermelon", "#E86A7E")],
    },
    avoidColours: [s("Orange", "#F07A1E"), s("Black", "#111111"), s("Mustard", "#C9992F")],
    metals: { best: ["Silver", "White gold", "Rose gold"], note: "Delicate, shiny pieces suit you better than chunky ones." },
    hair: {
      best: [s("Ash blonde", "#C8B48E"), s("Beige blonde", "#D6C3A0"), s("Light ash brown", "#8E7A62"), s("Soft mushroom", "#7A6A5A")],
      avoid: "Brassy gold, copper and very dark shades.",
    },
    swatches: {
      blush: s("Soft pink", "#EBA3B4"),
      bronze: s("Soft taupe", "#A98A78"),
      shimmer: s("Pearl pink", "#E8CFD4"),
      liner: s("Grey-brown", "#6A5E5A"),
      nude: s("Rosy nude", "#D6A0A4"),
      bold: s("Raspberry", "#C8456E"),
    },
    shop: {
      bronzer: "Soft taupe instead of orange bronzer",
      blush: "Soft pink, rose or cool peach-pink",
      highlighter: "Pearl or soft pink",
      eyeshadow: "Taupe, lavender, soft grey, pearl pink",
      liner: "Grey-brown or soft navy",
      brows: "Ash light brown or taupe",
      lipEveryday: "Rosy nude or sheer pink",
      lipStatement: "Raspberry or cool watermelon",
    },
  },
  "cool-summer": {
    name: "Cool Summer",
    summary:
      "Your colouring is cool, rosy and softly defined. Blue-based colours with a gentle finish look effortless on you; orange and golden shades fight your skin.",
    traits: { temperature: "Cool", depth: "Medium", clarity: "Soft" },
    bestWhite: "Soft white",
    avoid: "Orange, golden yellow and warm browns",
    palette: {
      neutrals: [s("Soft white", "#F5F4F2"), s("Blue-grey", "#7D8A9E"), s("Cocoa", "#6E5A55"), s("Navy", "#2C3E66")],
      signature: [s("Rose", "#D47A93"), s("Cool blue", "#5B8BD0"), s("Soft plum", "#8E5B86"), s("Sea green", "#5BA79A")],
      statement: [s("Raspberry", "#C2385F"), s("Blue-red", "#B8233A"), s("Sapphire", "#2F5BB7"), s("Orchid", "#A85BAE")],
    },
    avoidColours: [s("Orange", "#F07A1E"), s("Mustard", "#C9992F"), s("Camel", "#C19A6B")],
    metals: { best: ["Silver", "White gold", "Platinum"], note: "Cool, bright metals keep your skin looking clear." },
    hair: {
      best: [s("Soft ash blonde", "#B8A88A"), s("Mushroom", "#857463"), s("Ash brown", "#6F5E50"), s("Cool medium brown", "#5A4A42")],
      avoid: "Golden, copper and brassy tones.",
    },
    swatches: {
      blush: s("Cool rose", "#D98A9E"),
      bronze: s("Taupe", "#8E7B72"),
      shimmer: s("Mauve", "#B48A9A"),
      liner: s("Charcoal", "#3C3C44"),
      nude: s("Mauve nude", "#C08A90"),
      bold: s("Blue-red", "#B8233A"),
    },
    shop: {
      bronzer: "Cool taupe contour instead of bronzer",
      blush: "Cool rose, berry or soft pink",
      highlighter: "Pearl or icy champagne",
      eyeshadow: "Mauve, taupe, plum, slate",
      liner: "Charcoal or navy",
      brows: "Ash brown",
      lipEveryday: "Mauve nude or rose",
      lipStatement: "Blue-red or raspberry",
    },
  },
  "soft-summer": {
    name: "Soft Summer",
    summary:
      "Your colouring is gentle, muted and slightly cool, like a misty morning. Dusty, blended colours look elegant on you; bright or stark colours compete with your softness.",
    traits: { temperature: "Neutral-cool", depth: "Medium", clarity: "Muted" },
    bestWhite: "Off-white or oyster",
    avoid: "Neon brights and stark black-and-white",
    palette: {
      neutrals: [s("Oyster", "#E5DED3"), s("Taupe", "#9C8E84"), s("Grey-blue", "#7A8A99"), s("Charcoal", "#4A4A50")],
      signature: [s("Dusty rose", "#C99AA3"), s("Sage", "#9DAE97"), s("Soft teal", "#6D9A9A"), s("Mauve", "#A88599")],
      statement: [s("Berry", "#A04B6C"), s("Deep teal", "#2F6B6E"), s("Plum", "#6E4A6B"), s("Slate blue", "#5A6E9A")],
    },
    avoidColours: [s("Neon orange", "#FF7A1A"), s("Optic white", "#FFFFFF"), s("Bright yellow", "#FFD23F")],
    metals: { best: ["Brushed silver", "Pewter", "Rose gold"], note: "Matte or brushed metals suit you better than high shine." },
    hair: {
      best: [s("Mushroom blonde", "#A6957C"), s("Smoky light brown", "#85735F"), s("Ash brown", "#6E6052"), s("Soft dark ash", "#4A3F38")],
      avoid: "Brassy gold and harsh blue-black.",
    },
    swatches: {
      blush: s("Dusty rose", "#C9909C"),
      bronze: s("Soft taupe", "#9A8476"),
      shimmer: s("Rose taupe", "#B59990"),
      liner: s("Grey-brown", "#5E534E"),
      nude: s("Rose-beige", "#BE8E8A"),
      bold: s("Berry", "#A04B6C"),
    },
    shop: {
      bronzer: "Soft taupe, never orange",
      blush: "Dusty rose or soft mauve",
      highlighter: "Soft pearl, low shine",
      eyeshadow: "Rose taupe, grey-brown, sage, plum",
      liner: "Grey-brown or soft charcoal",
      brows: "Ash or smoky brown",
      lipEveryday: "Rose-beige or dusty rose",
      lipStatement: "Berry or soft plum",
    },
  },
  "soft-autumn": {
    name: "Soft Autumn",
    summary:
      "Your colouring is warm-leaning, gentle and blended, like autumn light through mist. Soft, earthy colours flatter you; icy brights and stark black feel harsh.",
    traits: { temperature: "Neutral-warm", depth: "Medium", clarity: "Muted" },
    bestWhite: "Warm off-white",
    avoid: "Icy brights, black and stark white",
    palette: {
      neutrals: [s("Warm off-white", "#EFE5D2"), s("Mushroom", "#A3907A"), s("Soft olive", "#8A8A5C"), s("Coffee", "#6A4E3C")],
      signature: [s("Salmon", "#E0957A"), s("Sage", "#A3AE8A"), s("Soft teal", "#5E8F86"), s("Warm rose", "#C98A7E")],
      statement: [s("Terracotta", "#B8654A"), s("Moss", "#6B7A3A"), s("Deep teal", "#2F5F5C"), s("Brick", "#9E4A3A")],
    },
    avoidColours: [s("Icy blue", "#CDE6F5"), s("Black", "#111111"), s("Fuchsia", "#D63384")],
    metals: { best: ["Brushed gold", "Bronze", "Rose gold"], note: "Soft, brushed finishes suit you better than mirror shine." },
    hair: {
      best: [s("Light caramel", "#B08354"), s("Bronde", "#A6835E"), s("Soft golden brown", "#8A6A48"), s("Warm mushroom", "#8E7660")],
      avoid: "Blue-black, ash platinum and very bright copper.",
    },
    swatches: {
      blush: s("Soft peach", "#DA987E"),
      bronze: s("Soft bronze", "#A27A5A"),
      shimmer: s("Bronze-rose", "#B98270"),
      liner: s("Soft brown", "#6A4E3C"),
      nude: s("Warm rose-nude", "#C68A78"),
      bold: s("Terracotta", "#B8654A"),
    },
    shop: {
      bronzer: "Soft, neutral bronze",
      blush: "Soft peach, warm rose or terracotta",
      highlighter: "Soft gold, low shine",
      eyeshadow: "Bronze-rose, olive, soft brown, moss",
      liner: "Soft brown or olive",
      brows: "Soft warm brown",
      lipEveryday: "Warm rose-nude",
      lipStatement: "Terracotta or soft brick",
    },
  },
  "warm-autumn": {
    name: "Warm Autumn",
    summary:
      "Your colouring is warm, rich and softly blended, like late-afternoon light. Earthy, spiced colours echo your natural warmth; very bright or icy colours compete with it.",
    traits: { temperature: "Warm", depth: "Medium", clarity: "Soft, rich" },
    bestWhite: "Warm ivory or cream",
    avoid: "Icy pastels, optic white and blue-black",
    palette: {
      neutrals: [s("Warm ivory", "#F3E5C8"), s("Camel", "#C19A6B"), s("Olive", "#6B6B2F"), s("Chocolate", "#5C3A21")],
      signature: [s("Terracotta", "#C0603B"), s("Mustard", "#C9992F"), s("Warm teal", "#2F6F6A"), s("Rust", "#A0482A")],
      statement: [s("Chili red", "#A8322A"), s("Burnt orange", "#CC6A2A"), s("Forest green", "#2F4F2F"), s("Aubergine brown", "#4E2A2E")],
    },
    avoidColours: [s("Icy pink", "#F4CADB"), s("Optic white", "#FFFFFF"), s("Blue-black", "#1A1C26")],
    metals: { best: ["Yellow gold", "Bronze", "Brass", "Rose gold"], note: "Love silver? Mix it with gold so the warmth stays near your face." },
    hair: {
      best: [s("Honey", "#B9874B"), s("Caramel", "#9A6233"), s("Golden brown", "#6E4524"), s("Copper", "#9C4E28")],
      avoid: "Ash tones, blue-black and platinum, which pull the warmth out of your skin.",
    },
    swatches: {
      blush: s("Peach cream", "#E59A7A"),
      bronze: s("Soft bronze", "#A8714A"),
      shimmer: s("Terracotta shimmer", "#B5643F"),
      liner: s("Deep chocolate", "#3F2616"),
      nude: s("Caramel gloss", "#B9764E"),
      bold: s("Brick red", "#9E3B2B"),
    },
    shop: {
      bronzer: "Soft golden bronze",
      blush: "Peach, apricot or terracotta",
      highlighter: "Champagne gold",
      eyeshadow: "Bronze, copper, olive, warm brown",
      liner: "Warm brown or deep chocolate",
      brows: "Warm brown",
      lipEveryday: "Caramel or peach-nude",
      lipStatement: "Brick red or terracotta",
    },
  },
  "deep-autumn": {
    name: "Deep Autumn",
    summary:
      "Your colouring is deep, warm and rich, like a forest in October. Dark, spiced colours look luxurious on you; pastels and icy shades look faded against you.",
    traits: { temperature: "Warm", depth: "Deep", clarity: "Rich" },
    bestWhite: "Cream",
    avoid: "Pastels, icy colours and greyed tones",
    palette: {
      neutrals: [s("Cream", "#F2E3C6"), s("Olive", "#5E5A2A"), s("Chocolate", "#4A2C1C"), s("Espresso", "#2E1F17")],
      signature: [s("Rust", "#A0482A"), s("Pumpkin", "#C8642A"), s("Deep teal", "#1F5A57"), s("Antique gold", "#C9992F")],
      statement: [s("Chili red", "#9E2B25"), s("Burnt orange", "#CC6A2A"), s("Forest green", "#224A2E"), s("Aubergine", "#4A2236")],
    },
    avoidColours: [s("Pastel pink", "#F6C6D2"), s("Icy blue", "#CDE6F5"), s("Cool grey", "#9EA3AB")],
    metals: { best: ["Antique gold", "Bronze", "Copper"], note: "Rich, heavier pieces carry your depth beautifully." },
    hair: {
      best: [s("Dark auburn", "#6E2F1E"), s("Mahogany", "#5E2A20"), s("Rich chocolate", "#4A2E1E"), s("Espresso", "#2E1F17")],
      avoid: "Ash, platinum and pale blonde.",
    },
    swatches: {
      blush: s("Terracotta", "#B9654A"),
      bronze: s("Deep bronze", "#8A5A36"),
      shimmer: s("Copper", "#B0592F"),
      liner: s("Espresso", "#2E1F17"),
      nude: s("Cinnamon nude", "#A86A52"),
      bold: s("Brick red", "#9E3B2B"),
    },
    shop: {
      bronzer: "Deep warm bronze",
      blush: "Terracotta, brick or deep peach",
      highlighter: "Bronze-gold",
      eyeshadow: "Copper, deep bronze, olive, chocolate",
      liner: "Espresso or deep olive",
      brows: "Rich dark brown",
      lipEveryday: "Cinnamon or warm brown-nude",
      lipStatement: "Brick red, rust or deep terracotta",
    },
  },
  "deep-winter": {
    name: "Deep Winter",
    summary:
      "Your colouring is deep, cool and high-contrast, made for drama. Dark, clear, jewel colours look regal on you; dusty or earthy shades make you look dull.",
    traits: { temperature: "Cool-neutral", depth: "Deep", clarity: "Clear" },
    bestWhite: "Pure white",
    avoid: "Dusty, muted and warm earthy colours",
    palette: {
      neutrals: [s("Pure white", "#FFFFFF"), s("Charcoal", "#333438"), s("Navy", "#1F2A4A"), s("Black", "#111111")],
      signature: [s("True red", "#C8102E"), s("Emerald", "#00704A"), s("Royal purple", "#5B2C8F"), s("Icy pink", "#F4CADB")],
      statement: [s("Burgundy", "#6B1E2E"), s("Sapphire", "#0F4C9E"), s("Fuchsia", "#C2185B"), s("Pine", "#1E4D3B")],
    },
    avoidColours: [s("Camel", "#C19A6B"), s("Mustard", "#C9992F"), s("Peach", "#F6B48F")],
    metals: { best: ["Silver", "Platinum", "White gold"], note: "Bold, polished pieces match your contrast." },
    hair: {
      best: [s("Black-cherry", "#3B1A22"), s("Cool dark brown", "#3A2C28"), s("Dark espresso", "#2A1E1B"), s("Blue-black", "#15151A")],
      avoid: "Golden highlights, caramel and copper.",
    },
    swatches: {
      blush: s("Berry", "#B03A5B"),
      bronze: s("Cool deep bronze", "#6E5048"),
      shimmer: s("Silver-taupe", "#8E8A8C"),
      liner: s("Black", "#111111"),
      nude: s("Deep rose", "#A45A68"),
      bold: s("True red", "#C8102E"),
    },
    shop: {
      bronzer: "Cool deep contour, not orange bronzer",
      blush: "Berry, plum or deep rose",
      highlighter: "Icy silver or cool pearl",
      eyeshadow: "Silver-taupe, charcoal, plum, deep navy",
      liner: "Black",
      brows: "Cool dark brown or soft black",
      lipEveryday: "Deep rose or berry stain",
      lipStatement: "True red or burgundy",
    },
  },
  "cool-winter": {
    name: "Cool Winter",
    summary:
      "Your colouring is cool, crisp and clear. Icy and jewel tones with blue undertones make you look radiant; orange and golden browns fight your skin.",
    traits: { temperature: "Cool", depth: "Medium-deep", clarity: "Clear" },
    bestWhite: "Pure white",
    avoid: "Orange, golden browns and warm earthy shades",
    palette: {
      neutrals: [s("White", "#FFFFFF"), s("Grey", "#8E9096"), s("Navy", "#1F2D55"), s("Black", "#111111")],
      signature: [s("Icy blue", "#CDE6F5"), s("Cool pink", "#E15A8C"), s("Pine green", "#1E5C4A"), s("Violet", "#6A3FA0")],
      statement: [s("Blue-red", "#B8233A"), s("Magenta", "#C2185B"), s("Royal blue", "#2346A8"), s("Emerald", "#00704A")],
    },
    avoidColours: [s("Orange", "#F07A1E"), s("Camel", "#C19A6B"), s("Olive", "#6B6B2F")],
    metals: { best: ["Silver", "Platinum", "White gold"], note: "Crisp, polished silver is your signature." },
    hair: {
      best: [s("Silver grey", "#B8B8BE"), s("Ash brown", "#5E5048"), s("Cool dark brown", "#3A2E2C"), s("Blue-black", "#15151A")],
      avoid: "Golden, copper and caramel tones.",
    },
    swatches: {
      blush: s("Cool pink", "#D9708F"),
      bronze: s("Cool taupe", "#7E6E6A"),
      shimmer: s("Icy silver", "#C9CBD2"),
      liner: s("Charcoal", "#2E2E34"),
      nude: s("Cool rose", "#B9737E"),
      bold: s("Blue-red", "#B8233A"),
    },
    shop: {
      bronzer: "Cool taupe contour",
      blush: "Cool pink or fuchsia, sheer",
      highlighter: "Icy silver or pearl",
      eyeshadow: "Icy silver, grey, navy, plum",
      liner: "Charcoal or black",
      brows: "Cool ash brown",
      lipEveryday: "Cool rose or berry",
      lipStatement: "Blue-red or magenta",
    },
  },
  "bright-winter": {
    name: "Bright Winter",
    summary:
      "Your colouring is vivid, cool-leaning and high-contrast. Electric, clear colours make you shine; dusty, muddy shades make you look flat.",
    traits: { temperature: "Cool-neutral", depth: "Medium-deep", clarity: "Bright" },
    bestWhite: "Pure white",
    avoid: "Dusty, muted and greyed colours",
    palette: {
      neutrals: [s("Pure white", "#FFFFFF"), s("Charcoal", "#333438"), s("Cool navy", "#1F2A55"), s("Black", "#111111")],
      signature: [s("Hot pink", "#E5257A"), s("Cobalt", "#1F4FD1"), s("Emerald", "#00916E"), s("Lemon", "#F7E64A")],
      statement: [s("Cherry red", "#D0103A"), s("Electric purple", "#7A2BC9"), s("Turquoise", "#00A8B5"), s("Magenta", "#C2185B")],
    },
    avoidColours: [s("Mushroom", "#A89A8C"), s("Dusty rose", "#C9A0A0"), s("Camel", "#C19A6B")],
    metals: { best: ["Polished silver", "Platinum", "White gold"], note: "High-shine metal matches your brightness." },
    hair: {
      best: [s("Deep cherry", "#4A1A24"), s("Dark brown", "#2E211C"), s("Cool espresso", "#2A1E1B"), s("Blue-black", "#15151A")],
      avoid: "Muddy, golden or brassy tones.",
    },
    swatches: {
      blush: s("Bright pink", "#E0588A"),
      bronze: s("Neutral bronze", "#7E5E4E"),
      shimmer: s("Silver", "#C0C0C8"),
      liner: s("Black", "#111111"),
      nude: s("Pink-nude", "#C67A86"),
      bold: s("Cherry red", "#D0103A"),
    },
    shop: {
      bronzer: "Neutral bronze, very light",
      blush: "Bright pink or clear berry",
      highlighter: "Silver or bright pearl",
      eyeshadow: "Silver, charcoal, cobalt, emerald",
      liner: "Black",
      brows: "Cool dark brown",
      lipEveryday: "Pink-nude or clear berry",
      lipStatement: "Cherry red or hot pink",
    },
  },
};

/* ───────────────────────── Face shapes ───────────────────────── */

export const FACE_SHAPE_KEYS = ["oval", "round", "square", "heart", "oblong", "diamond"] as const;
export type FaceShapeKey = (typeof FACE_SHAPE_KEYS)[number];

/** Glasses frames and earring shapes that balance each face shape. */
export const FRAMES_AND_EARRINGS: Record<FaceShapeKey, { frames: string; earrings: string }> = {
  oval: {
    frames: "Most shapes suit you. Pick frames about as wide as the widest part of your face.",
    earrings: "Almost anything works: studs, hoops or drops. Let your outfit decide.",
  },
  round: {
    frames: "Angular or rectangular frames, a touch wider than your face, add gentle structure.",
    earrings: "Long drops and linear shapes add length. Go easy on big round hoops.",
  },
  square: {
    frames: "Round, oval or cat-eye frames soften a strong jaw.",
    earrings: "Hoops and curved drops. Skip sharp, square shapes.",
  },
  heart: {
    frames: "Light, rimless, oval or bottom-heavy frames. Avoid heavy detail along the top.",
    earrings: "Teardrops and shapes wider at the bottom balance a narrower chin.",
  },
  oblong: {
    frames: "Deep or oversized frames with strong sides shorten and widen the face.",
    earrings: "Studs, buttons and wide hoops add width. Skip very long drops.",
  },
  diamond: {
    frames: "Oval, cat-eye or rimless frames, with detail along the top line.",
    earrings: "Studs and teardrops balance a narrow forehead and chin.",
  },
};

export const FACE_SHAPES: Record<
  FaceShapeKey,
  { label: string; summary: string; tips: { area: string; tip: string }[]; hair: string; rule: { title: string; body: string } }
> = {
  oval: {
    label: "Oval",
    summary:
      "Your face is a little longer than it is wide, with a softly rounded jaw: naturally balanced. You can wear most shapes, so the goal is simply to keep that balance.",
    tips: [
      { area: "Brows", tip: "A soft, natural arch that follows your brow bone." },
      { area: "Contour", tip: "Very light, just under the cheekbones." },
      { area: "Blush", tip: "On the apples, blended up towards the cheekbones." },
      { area: "Highlight", tip: "Top of the cheekbones and down the bridge of the nose." },
    ],
    hair: "Most lengths and partings suit you. Skip heavy, blunt bangs that hide your balance.",
    rule: { title: "Let the colour lead", body: "Your shape needs little correction, so let your palette do the work." },
  },
  round: {
    label: "Round",
    summary:
      "Your face is about as wide as it is long, with soft curves and full cheeks. The goal is gentle length and a little definition.",
    tips: [
      { area: "Brows", tip: "A lifted arch adds length to the face." },
      { area: "Contour", tip: "Under the cheekbones angled towards the mouth corners, and softly along the jaw." },
      { area: "Blush", tip: "Slightly above the apples, swept up towards the temples." },
      { area: "Highlight", tip: "Centre of the forehead and the chin, to lengthen." },
    ],
    hair: "Add height at the crown and length past the chin. Skip rounded, chin-length bobs.",
    rule: { title: "Lift and lengthen", body: "Angle blush upwards and keep volume on top, not at the sides." },
  },
  square: {
    label: "Square",
    summary:
      "Your forehead, cheekbones and jaw are similar in width, with a strong, defined jawline. The goal is to soften the corners.",
    tips: [
      { area: "Brows", tip: "A rounded arch softens strong angles." },
      { area: "Contour", tip: "Soft shading at the jaw corners and the temples." },
      { area: "Blush", tip: "On the apples, blended in soft circles." },
      { area: "Highlight", tip: "Centre of the forehead and the chin." },
    ],
    hair: "Soft waves and layers around the jaw. Skip blunt cuts that end exactly at the jawline.",
    rule: { title: "Soften the corners", body: "Rounded shapes and soft edges balance a strong jaw." },
  },
  heart: {
    label: "Heart",
    summary:
      "Your forehead and cheekbones are the widest part of your face, and your jaw tapers to a softer chin. The goal is gentle balance: soften the top, add a little width lower down.",
    tips: [
      { area: "Brows", tip: "A soft, rounded arch. Avoid very high, sharp peaks that widen the forehead." },
      { area: "Contour", tip: "A light sweep at the temples and along the hairline. Skip contour on the chin." },
      { area: "Blush", tip: "On the apples, blended outwards towards the ears, slightly lower than the cheekbone." },
      { area: "Highlight", tip: "Centre of the chin and the top of the cheekbones, to bring light to the lower face." },
    ],
    hair: "Add width at the jaw with layers or waves from the chin down, and soften the forehead with curtain or side-swept bangs.",
    rule: { title: "Soft above, width below", body: "Soften the forehead, bring light and volume to the jaw and chin." },
  },
  oblong: {
    label: "Long",
    summary:
      "Your face is noticeably longer than it is wide, with straighter sides. The goal is to add width and visually shorten the length.",
    tips: [
      { area: "Brows", tip: "Flatter, straighter brows that extend slightly outwards." },
      { area: "Contour", tip: "Softly along the hairline and just under the chin." },
      { area: "Blush", tip: "Across the apples, blended outwards horizontally." },
      { area: "Highlight", tip: "The outer cheekbones, to add width." },
    ],
    hair: "Volume at the sides and a fringe to shorten length. Skip long, flat, very straight hair.",
    rule: { title: "Go wide, not long", body: "Horizontal blush and volume at the sides balance length." },
  },
  diamond: {
    label: "Diamond",
    summary:
      "Your cheekbones are the widest part of your face, with a narrower forehead and jaw. The goal is to soften the cheekbones and add width above and below.",
    tips: [
      { area: "Brows", tip: "A soft, rounded arch with slightly longer tails." },
      { area: "Contour", tip: "Very light, just below the widest point of the cheekbones." },
      { area: "Blush", tip: "On the apples, not on the tops of the cheekbones." },
      { area: "Highlight", tip: "Centre of the forehead and the chin." },
    ],
    hair: "Fullness at the forehead and jaw, such as side bangs and chin-length layers. Skip height on top.",
    rule: { title: "Balance the cheekbones", body: "Bring light to the forehead and chin and keep the cheekbones soft." },
  },
};

/* ───────────────────────── Makeup looks (by essence) ───────────────────────── */
// Placeholders are replaced with the season's named shades:
// {blush} {bronze} {shimmer} {liner} {nude} {bold}

type LookTemplate = { name: string; occasion: string; time: string; shades: (keyof Season["swatches"])[]; steps: string[] };

export const LOOKS: Record<Essence, LookTemplate[]> = {
  Romantic: [
    {
      name: "Soft focus",
      occasion: "Work-from-home, video calls, errands",
      time: "5 minutes",
      shades: ["blush", "shimmer", "nude"],
      steps: [
        "Even out skin with a light, dewy tint only where you need it.",
        "Tap {blush} high on the cheeks and blend upwards. This flush is your signature.",
        "Sweep {shimmer} over the lids with a fingertip.",
        "Curl your lashes and add one soft coat of mascara.",
        "Brush brows up and set them softly.",
        "Pat {nude} onto the lips, with a touch of gloss in the centre.",
      ],
    },
    {
      name: "Satin romance",
      occasion: "Office days, family lunches, brunch",
      time: "10 minutes",
      shades: ["shimmer", "liner", "nude"],
      steps: [
        "Satin foundation, blended out with a damp sponge.",
        "{blush} on the apples, blended outwards, with {bronze} just under the cheekbones for shape.",
        "{shimmer} on the lid, with a slightly deeper shade in the crease.",
        "Smudge {liner} along the upper lashes and soften it with a brush.",
        "Two coats of mascara, focused on the outer lashes.",
        "Line and fill lips with {nude}, blotted for a velvety finish.",
      ],
    },
    {
      name: "Evening glamour",
      occasion: "Weddings, dinners, celebrations",
      time: "20 minutes",
      shades: ["bronze", "liner", "bold"],
      steps: [
        "Start from your Satin romance base and deepen the crease with {bronze}.",
        "Press {shimmer} into the centre of the lid to catch the light.",
        "Draw a soft, flicked wing with {liner}.",
        "Add wispy lashes, or extra mascara on the outer corners.",
        "Highlight the tops of the cheekbones.",
        "Finish with {bold} on the lips.",
      ],
    },
  ],
  Classic: [
    {
      name: "Polished minimal",
      occasion: "Work-from-home, errands, travel days",
      time: "5 minutes",
      shades: ["bronze", "blush", "nude"],
      steps: [
        "Spot-conceal, then set the centre of the face with a light veil of powder.",
        "A touch of {bronze} under the cheekbones for quiet structure.",
        "{blush} on the apples, blended neatly towards the temples.",
        "Sweep {shimmer} across the lid.",
        "Fill and brush brows into a neat shape.",
        "Finish with {nude}: neat edges, satin finish.",
      ],
    },
    {
      name: "The classic",
      occasion: "Office, meetings, family gatherings",
      time: "10 minutes",
      shades: ["shimmer", "liner", "nude"],
      steps: [
        "Satin foundation, blended to an even finish.",
        "Define under the cheekbones with {bronze}, blended well.",
        "{shimmer} on the lid with a slightly deeper matte shade in the crease.",
        "Draw a thin line of {liner} close to the upper lashes.",
        "Groom brows with pencil and gel.",
        "Line and fill lips with {nude}.",
      ],
    },
    {
      name: "Red carpet",
      occasion: "Weddings, gala dinners, big nights",
      time: "20 minutes",
      shades: ["liner", "bronze", "bold"],
      steps: [
        "Start from The classic, perfecting skin with concealer.",
        "Draw a clean, lifted wing with {liner}.",
        "Two coats of lengthening mascara.",
        "Sculpt with {bronze} and highlight the high points of the face.",
        "Line the lips precisely and fill with {bold}.",
        "Blot, reapply, and sharpen the edges with a little concealer.",
      ],
    },
  ],
  Natural: [
    {
      name: "Everyday glow",
      occasion: "Work-from-home, errands, travel days",
      time: "5 minutes",
      shades: ["blush", "bronze", "nude"],
      steps: [
        "Tap a skin tint only where you need it: the centre of the face and around the nose.",
        "Warm the skin with {bronze} on the temples and under the cheekbones, blended up.",
        "Press {blush} onto the apples of the cheeks and blend outwards.",
        "Sweep {shimmer} across the lid with your finger. No brush needed.",
        "One coat of mascara and a clear gel to brush the brows up.",
        "Finish with {nude}.",
      ],
    },
    {
      name: "Effortless polish",
      occasion: "Office, meetings, family lunches",
      time: "10 minutes",
      shades: ["shimmer", "liner", "nude"],
      steps: [
        "Even out skin with a satin foundation, then conceal where needed.",
        "Sculpt lightly with {bronze} at the temples and under the cheekbones.",
        "Pat {shimmer} on the lid and blend the edge with a fluffy brush.",
        "Smudge {liner} along the upper lash line, close to the lashes.",
        "Fill brows in small, hair-like strokes.",
        "Line and fill the lips with {nude}.",
      ],
    },
    {
      name: "Sunset evening",
      occasion: "Weddings, dinners, celebrations",
      time: "20 minutes",
      shades: ["shimmer", "liner", "bold"],
      steps: [
        "Start from your Effortless polish base, adding a little more {bronze} for depth.",
        "Blend {shimmer} over the lid and into the crease for a soft smoky eye.",
        "Draw {liner} along the upper lashes, flicking out into a soft wing.",
        "Smudge the same liner under the outer half of the lower lashes.",
        "Two coats of mascara or a natural, wispy lash.",
        "Highlight the tops of the cheekbones.",
        "Finish with {bold}, blotted for a soft-focus edge.",
      ],
    },
  ],
  Edgy: [
    {
      name: "Clean and sharp",
      occasion: "Work-from-home, city days, travel",
      time: "5 minutes",
      shades: ["liner", "blush", "nude"],
      steps: [
        "Glass-skin base: a hydrating primer and a thin, even layer of foundation.",
        "Brush brows straight up and set them with clear gel.",
        "A tiny flick of {liner} at the outer corners.",
        "{blush}, sheer, high on the cheekbones.",
        "Mascara on the top lashes only.",
        "Finish with {nude}.",
      ],
    },
    {
      name: "Graphic edge",
      occasion: "Office, meetings, hangouts with friends",
      time: "10 minutes",
      shades: ["bronze", "liner", "nude"],
      steps: [
        "Even, satin skin.",
        "Sculpt sharply with {bronze} under the cheekbones and along the jaw.",
        "Draw a graphic line with {liner}, extended past the eye in a clean point.",
        "Press {shimmer} on the inner corners.",
        "Bold, brushed-up brows.",
        "Finish with {nude}, blotted matte.",
      ],
    },
    {
      name: "After dark",
      occasion: "Weddings, parties, late nights",
      time: "20 minutes",
      shades: ["bronze", "liner", "bold"],
      steps: [
        "Start from your Graphic edge base.",
        "Build a smoky eye: {bronze} all over the lid, deepened with {liner} at the lash line.",
        "Smudge {liner} along the lower lash line.",
        "Two coats of black mascara.",
        "A sharp highlight on the cheekbones.",
        "Finish with {bold}, lined precisely.",
      ],
    },
  ],
};

export const INTENSITY_NOTES: Record<Intensity, { note: string; rule: { title: string; body: string } }> = {
  Soft: {
    note: "Your intensity is soft: keep every layer sheer and blend the edges well. Less really is more on you.",
    rule: { title: "Keep it sheer", body: "Light layers and soft edges. Heavy contrast overwhelms delicate features." },
  },
  Balanced: {
    note: "Your intensity is balanced: choose one stronger feature at a time, the eyes or the lips.",
    rule: { title: "Keep contrast balanced", body: "Pair one stronger feature (eyes or lips) with soft everything else." },
  },
  Bold: {
    note: "Your intensity is bold: your features can carry depth, so build the eye and lip with confidence.",
    rule: { title: "Go for depth", body: "Strong colour and definition suit you. Don't be afraid of a statement lip or a defined eye." },
  },
};

export const ESSENCE_RULES: Record<Essence, { title: string; body: string }> = {
  Romantic: { title: "Soft and touchable", body: "Choose curves, glow and soft focus over sharp lines." },
  Classic: { title: "Polished and precise", body: "Neat edges, groomed brows and one elegant focal point." },
  Natural: { title: "Glow, don't glitter", body: "Cream and satin finishes flatter you more than chunky glitter or frost." },
  Edgy: { title: "One sharp detail", body: "A graphic line, a slick part or a strong brow: one sharp detail makes the look yours." },
};

/* ───────────────────────── Hairstyles (by archetype) ───────────────────────── */

type Hair = { name: string; why: string; askYourStylist: string };
const h = (name: string, why: string, askYourStylist: string): Hair => ({ name, why, askYourStylist });

export const HAIRSTYLES: Record<string, Hair[]> = {
  "porcelain-rose": [
    h("Soft waves with a ribbon", "Loose, gentle waves echo your delicate softness. Add a ribbon and it is pure Dreamer.", "Long layers with soft, rounded ends, styled in a loose wave."),
    h("Loose romantic updo", "A low, loose updo with face-framing strands keeps everything soft around your face.", "Keep face-framing pieces long enough to leave out of an updo."),
    h("Long hair with a wispy fringe", "A see-through fringe adds sweetness without weight.", "A wispy, see-through fringe and soft long layers. No blunt lines."),
  ],
  "silk-muse": [
    h("Glossy blowout with big curls", "Big, soft curls and shine: warm, feminine and magnetic.", "Long layers starting below the chin, so curls fall in large, soft shapes."),
    h("Side-swept waves", "A side part with soft waves frames your face with warmth.", "Long layers and a side part, finished with a round brush."),
    h("Soft half-up with volume", "Lifts the face while keeping length and movement.", "Not a cut: a styling idea. Tie the top section back loosely and curl the lengths."),
  ],
  "velvet-siren": [
    h("Bombshell waves", "Big, brushed-out waves with a deep side part: lush and magnetic, just like you.", "Long layers with volume at the crown, styled in large brushed-out curls."),
    h("Voluminous side-part blowout", "Old-world glamour with movement and shine.", "Long layers, a deep side part and a big round-brush blow-dry."),
    h("Glamour ponytail with a wrap", "Sleek at the top, full at the ends: a red-carpet entrance.", "Keep long layers so the ponytail has volume. Wrap a strand around the band."),
  ],
  "pearl-ingenue": [
    h("Smooth low ponytail", "Polished and gentle, with effortless good taste.", "Even, healthy lengths with light layers, so a low ponytail sits smoothly."),
    h("Neat bob", "A tidy bob between the chin and the collarbone looks fresh and refined.", "A soft bob between chin and collarbone, with a gently bevelled edge."),
    h("Soft blowout", "Smooth with a soft bend at the ends: quietly luminous.", "Long layers with a soft round-brush finish, turning under at the ends."),
  ],
  "champagne-classic": [
    h("Sleek blowout", "Glossy, polished and effortlessly expensive.", "Polished long layers and a smooth blow-dry with a soft bend at the ends."),
    h("Chignon", "A low, smooth chignon is timeless elegance.", "Not a cut: a styling idea. Keep length past the shoulders for a full chignon."),
    h("Polished long layers", "Long, even layers keep movement without losing polish.", "Long layers starting at the collarbone, with a clean, healthy perimeter."),
  ],
  "noir-icon": [
    h("Glossy Hollywood waves", "Deep, sculpted waves are old-Hollywood power.", "Shoulder-length or longer with minimal layers, set in deep S-waves."),
    h("Sleek high bun", "A high, tight bun shows off your bone structure.", "Not a cut: a styling idea. Ask for a sleek finish with a smoothing serum."),
    h("Sharp, polished lob", "A clean lob with a precise edge looks commanding.", "A collarbone-length lob with a precise, blunt edge and a deep side part."),
  ],
  "morning-dew": [
    h("Air-dried texture", "Your natural texture, enhanced, looks fresh and approachable.", "Soft layers that work with your natural texture. A cut you can air-dry."),
    h("Loose braids", "Undone braids with pieces falling out feel light and easy.", "Long layers, so pieces fall softly out of a braid."),
    h("Effortless half-up", "Lifts the hair off the face while keeping that barefaced ease.", "Not a cut: a styling idea. Clip the top section back loosely."),
  ],
  "golden-hour": [
    h("Lived-in beach waves", "Loose, sunlit waves with movement at the jaw: pure Golden Hour.", "Long layers starting at the chin and a texturising finish, not a smooth blow-dry."),
    h("Face-framing collarbone lob", "Length at the collarbone with framing layers adds warmth around the face.", "A collarbone-length lob, face-framing layers starting at the jaw, slightly undone ends."),
    h("Low, undone bun", "Low volume and loose face-framing strands for easy evenings.", "Not a cut: a styling idea. Keep face-framing layers long enough to leave out."),
  ],
  "wild-amber": [
    h("Big textured curls", "Volume and texture: a goddess with nothing to prove.", "Layers that release your curl or wave and add volume, cut to your natural texture."),
    h("Long and loose", "Long, free lengths carry your strong, earthy presence.", "Long layers with weight left in the ends, and minimal thinning."),
    h("Sleek back with gold accessories", "A sleek style with gold cuffs or clips is statuesque.", "Not a cut: a styling idea. A sleek low ponytail with gold accents."),
  ],
  "silver-sprite": [
    h("Pixie cut", "Short, playful and sharp, with a wink.", "A textured pixie with longer pieces on top and soft, piecey edges."),
    h("Blunt bob", "A sharp, blunt bob is chic and youthful.", "A chin-length blunt bob with no layers and a crisp line."),
    h("Bangs", "Micro or full bangs bring out your mischievous side.", "Straight-across bangs, cut short or to the brows, depending on your hair."),
  ],
  "ice-couture": [
    h("Slick-back", "Wet-look, slicked-back hair is fashion-week composure.", "Not a cut: a styling idea. Ask for a high-shine slick-back with gel."),
    h("Sharp middle part", "A precise middle part with glossy lengths is effortlessly cool.", "Long, one-length hair with a precise middle part and a glossy finish."),
    h("Sleek low bun", "Minimal, polished and editorial.", "Not a cut: a styling idea. A sharp middle part, sleeked into a low bun."),
  ],
  "obsidian-edge": [
    h("Dramatic sleek ponytail", "A high, sleek ponytail is fearless and striking.", "Keep long lengths. Ask for a tight, high ponytail with a slicked finish."),
    h("Sharp lob", "An angular lob with a hard edge echoes your strong lines.", "A sharp, angled lob, shorter at the back and longer at the front."),
    h("Wet look", "Glossy, wet-look hair is pure avant-garde confidence.", "Not a cut: a styling idea. A slicked, wet-look finish with strong gel."),
  ],
};

/**
 * For someone who said a bold red lipstick is "too much" on her (quiz question 3): her season's bold lip,
 * without the red. Only seasons whose bold lip is a red are listed; the others already use coral, raspberry,
 * berry or terracotta.
 */
export const NOT_RED_LIP: Partial<Record<SeasonKey, { bold: Swatch; shop: string }>> = {
  "warm-spring": { bold: s("Peachy terracotta", "#C4664A"), shop: "Peachy terracotta or warm rosy brown" },
  "bright-spring": { bold: s("Watermelon pink", "#E2566E"), shop: "Watermelon pink or warm rose" },
  "cool-summer": { bold: s("Mauve berry", "#8C4A64"), shop: "Mauve berry or soft plum" },
  "warm-autumn": { bold: s("Cinnamon brown", "#8B4A30"), shop: "Cinnamon brown or rust-brown" },
  "deep-autumn": { bold: s("Chocolate maroon", "#5E2A28"), shop: "Chocolate maroon or deep brown" },
  "deep-winter": { bold: s("Burgundy", "#5E1A2C"), shop: "Burgundy or deep plum" },
  "cool-winter": { bold: s("Plum", "#6E2A4E"), shop: "Plum or deep berry" },
  "bright-winter": { bold: s("Fuchsia berry", "#B0245E"), shop: "Fuchsia berry or hot pink" },
};
