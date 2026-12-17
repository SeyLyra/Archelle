// Personal feature reading for the paid report: eyes, lips, brows and contrast.
// The AI picks one key per feature; the advice comes from here so it is always reviewed text.

export const EYE_SHAPE_KEYS = ["almond", "round", "hooded", "monolid", "downturned", "upturned"] as const;
export const LIP_KEYS = ["full", "balanced", "thin_upper", "thin"] as const;
export const BROW_KEYS = ["straight", "soft_arch", "high_arch", "rounded"] as const;
export const CONTRAST_KEYS = ["low", "medium", "high"] as const;

export type EyeShape = (typeof EYE_SHAPE_KEYS)[number];
export type Lips = (typeof LIP_KEYS)[number];
export type Brows = (typeof BROW_KEYS)[number];
export const PROPORTION_KEYS = ["forehead_wider", "balanced", "jaw_wider"] as const;
export const SPACING_KEYS = ["close", "balanced", "wide"] as const;
export const SKIN_DEPTH_KEYS = ["fair", "light", "light-medium", "medium", "medium-tan", "tan", "deep"] as const;
export const HAIR_LENGTH_KEYS = ["short", "chin", "shoulder", "long"] as const;
export const HAIR_TEXTURE_KEYS = ["straight", "wavy", "curly", "coily"] as const;
export const CHEEKBONE_KEYS = ["prominent", "high", "soft", "wide"] as const;
export const JAW_KEYS = ["soft", "defined", "angular", "tapered"] as const;
export const NOSE_KEYS = ["straight", "soft", "defined", "petite", "full"] as const;
export type Nose = (typeof NOSE_KEYS)[number];
export const STANDOUT_KEYS = ["eyes", "cheekbones", "lips", "brows", "jawline", "skin"] as const;
export type Cheekbones = (typeof CHEEKBONE_KEYS)[number];
export type Jawline = (typeof JAW_KEYS)[number];
export type Standout = (typeof STANDOUT_KEYS)[number];
export type HairLength = (typeof HAIR_LENGTH_KEYS)[number];
export type HairTexture = (typeof HAIR_TEXTURE_KEYS)[number];
export type UnderEye = { aegyoSal: boolean; lowerLiner: boolean; lowerLashes: boolean };
export type Contrast = (typeof CONTRAST_KEYS)[number];

export type Features = {
  eyeShape: EyeShape;
  eyeColour: string;
  lips: Lips;
  brows: Brows;
  contrast: Contrast;
  hairColour: string;
  note: string;
  /** Added later; missing on older reports. */
  proportions?: (typeof PROPORTION_KEYS)[number];
  eyeSpacing?: (typeof SPACING_KEYS)[number];
  skinDepth?: (typeof SKIN_DEPTH_KEYS)[number];
  hairLength?: HairLength;
  hairTexture?: HairTexture;
  /** Which under-eye extras suit her eyes. */
  underEye?: UnderEye;
  cheekbones?: Cheekbones;
  jawline?: Jawline;
  nose?: Nose;
  /** One or two features that stand out most on her face. */
  standouts?: Standout[];
};

type Advice = { label: string; summary: string; tips: string[] };

export const EYE_SHAPES: Record<EyeShape, Advice> = {
  almond: {
    label: "Almond",
    summary: "Balanced eyes that taper gently at both ends. Almost any eye look works on you.",
    tips: [
      "Follow your natural shape: a slim liner that lifts a little at the outer corner.",
      "Shimmer in the centre of the lid makes your eyes look rounder and brighter.",
      "You can wear a full wing without it closing your eyes.",
    ],
  },
  round: {
    label: "Round",
    summary: "Open, bright eyes with visible lid space. Lengthen them for a more elegant line.",
    tips: [
      "Extend liner past the outer corner and flick it slightly up to elongate.",
      "Put the deeper shade on the outer third of the lid, not all over.",
      "Keep the inner corners clean so the eyes don't look even rounder.",
    ],
  },
  hooded: {
    label: "Hooded",
    summary: "A soft fold of skin covers part of the lid when your eyes are open. The trick is to work with eyes open.",
    tips: [
      "Place your crease colour a little above the real crease, with your eyes open, so it stays visible.",
      "Use a thin liner close to the lashes. Thick liner disappears under the fold.",
      "Draw a wing with your eyes open, following the lower lash line upwards.",
    ],
  },
  monolid: {
    label: "Monolid",
    summary: "A smooth lid with little or no visible crease. Lovely for gradients and colour.",
    tips: [
      "Build colour in a gradient: deepest at the lash line, fading up towards the brow.",
      "Line a little thicker than you think, so it shows when your eyes are open.",
      "A tightline (liner along the upper waterline) adds depth without bulk.",
    ],
  },
  downturned: {
    label: "Downturned",
    summary: "The outer corners sit slightly lower than the inner. Lift them for a wide-awake look.",
    tips: [
      "Angle liner and shadow upwards at the outer corner, never down.",
      "Keep the lower outer lash line light: skip dark liner there.",
      "Curl the outer lashes and put most of your mascara there.",
    ],
  },
  upturned: {
    label: "Upturned",
    summary: "The outer corners lift naturally, a built-in cat eye.",
    tips: [
      "Smudge a soft shade along the outer lower lashes to balance the lift.",
      "A short, horizontal wing looks chic on you; you don't need much angle.",
      "Shimmer on the inner corners opens up the eye.",
    ],
  },
};

export const LIPS: Record<Lips, Advice> = {
  full: {
    label: "Full",
    summary: "Generous lips that carry colour beautifully.",
    tips: [
      "Satin and matte finishes look polished on you; save heavy gloss for the centre.",
      "Line just inside your natural edge for a crisp statement lip.",
    ],
  },
  balanced: {
    label: "Balanced",
    summary: "Even upper and lower lips, so most finishes and colours work.",
    tips: [
      "Gloss for daytime, your statement shade for evening. You don't need liner tricks.",
      "A touch of highlighter on the cupid's bow adds definition.",
    ],
  },
  thin_upper: {
    label: "Fuller lower lip",
    summary: "The lower lip is fuller than the upper one.",
    tips: [
      "Line the upper lip right on its edge, slightly overdrawing the centre peaks.",
      "Use a touch of gloss on the upper lip only to balance the two.",
    ],
  },
  thin: {
    label: "Slim",
    summary: "Fine, elegant lips. Light and shine make them look fuller.",
    tips: [
      "Choose mid-tone shades and gloss over very dark mattes, which can make lips look smaller.",
      "Line on your natural edge with a liner that matches your lip, then add a dab of gloss in the centre.",
    ],
  },
};

export const BROWS: Record<Brows, Advice> = {
  straight: {
    label: "Straight",
    summary: "Low, straight brows that give a youthful, calm look.",
    tips: [
      "Brush them up and set with gel rather than drawing an arch.",
      "Fill only the gaps, with hair-like strokes.",
    ],
  },
  soft_arch: {
    label: "Soft arch",
    summary: "A gentle lift two-thirds along, the most versatile brow.",
    tips: ["Keep the arch soft; just tidy stray hairs under it.", "A tinted gel is usually all you need."],
  },
  high_arch: {
    label: "High arch",
    summary: "A defined, lifted arch that adds drama to your face.",
    tips: [
      "Soften the peak slightly with pencil underneath so it doesn't look surprised.",
      "Keep the tail long enough to balance the height.",
    ],
  },
  rounded: {
    label: "Rounded",
    summary: "A gentle curve with no sharp peak, soft and friendly.",
    tips: [
      "A little definition at the tail gives shape without losing the softness.",
      "Brush the front hairs up for a fresh, modern look.",
    ],
  },
};

export const CONTRAST: Record<Contrast, Advice> = {
  low: {
    label: "Low contrast",
    summary: "Your hair, skin and eyes are close in depth. Soft, blended looks suit you best.",
    tips: ["Choose tone-on-tone outfits and makeup; strong black or stark contrasts can overpower you."],
  },
  medium: {
    label: "Medium contrast",
    summary: "There is a clear but gentle difference between your hair, skin and eyes.",
    tips: ["Pair one defined feature (lips or eyes) with soft everything else."],
  },
  high: {
    label: "High contrast",
    summary: "Your hair, eyes and skin are clearly different in depth. You can carry strong colour and definition.",
    tips: ["Defined liner, a strong lip and crisp colour blocks look natural on you, not overdone."],
  },
};

/** One brow tip that agrees with both her face shape and the brows she has. */
export const BROW_FOR_FACE: Record<"oval" | "round" | "square" | "heart" | "oblong" | "diamond", Record<Brows, string>> = {
  oval: {
    straight: "Keep your straight shape; it already suits your balanced face. Brush up and set.",
    soft_arch: "Your soft arch already follows your brow bone. Just tidy and set.",
    high_arch: "Soften the peak slightly with pencil underneath, so it follows your brow bone.",
    rounded: "Your gentle curve suits your balanced face. Add a little definition at the tail.",
  },
  round: {
    straight: "Keep your straight shape, but brush the hairs up and lift the tail a touch, for a little height without drawing an arch.",
    soft_arch: "Lift your soft arch a touch by filling just above the peak, to add length to your face.",
    high_arch: "Your high arch already adds length to your face. Keep the peak soft rather than sharp.",
    rounded: "Add a slight lift at the peak and a crisper tail, so your brows add length instead of repeating the roundness.",
  },
  square: {
    straight: "Keep them straight with soft edges: fill with light, feathery strokes rather than a sharp outline.",
    soft_arch: "Keep the arch soft and round the peak slightly, to soften the angles of your jaw.",
    high_arch: "Round off the peak with pencil underneath, so it softens your jaw's angles instead of echoing them.",
    rounded: "Your rounded brows already soften strong angles. Keep the curve and define the tail lightly.",
  },
  heart: {
    straight: "Your straight brows already avoid sharp peaks, which suits your face. Keep them soft and feathery.",
    soft_arch: "Keep your arch soft and rounded; don't sharpen it into a high peak.",
    high_arch: "Soften the peak with pencil underneath, so it doesn't widen your forehead.",
    rounded: "Your rounded brows suit your face. Keep them soft, without a sharp peak.",
  },
  oblong: {
    straight: "Your straight brows are ideal for your face. Extend the tails slightly outwards to add width.",
    soft_arch: "Fill under the arch so it sits flatter, and extend the tails slightly outwards.",
    high_arch: "Fill under the arch to flatten it, and extend the tails outwards to add width.",
    rounded: "Keep the curve low and extend the tails slightly outwards.",
  },
  diamond: {
    straight: "Keep them straight and soft, and extend the tails a little to balance your cheekbones.",
    soft_arch: "Keep your soft arch and let the tails run slightly longer.",
    high_arch: "Round off the peak a little and let the tails run slightly longer.",
    rounded: "Your rounded brows suit your face. Let the tails run slightly longer.",
  },
};

export const PROPORTIONS: Record<NonNullable<Features["proportions"]>, Advice> = {
  forehead_wider: {
    label: "Wider forehead, narrower jaw",
    summary: "Your forehead is a little wider than your jaw, so your face tapers gently to the chin.",
    tips: [
      "Sweep blush outwards on the cheekbones rather than up to the temples.",
      "A touch of contour at the temples and the sides of the forehead balances the width.",
    ],
  },
  balanced: {
    label: "Balanced forehead and jaw",
    summary: "Your forehead and jaw are about the same width, an even frame for your features.",
    tips: ["Blush and contour can simply follow your cheekbones.", "No need to correct anything: play up what you love."],
  },
  jaw_wider: {
    label: "Stronger jaw",
    summary: "Your jaw is a little wider than your forehead, which gives your face a grounded, defined base.",
    tips: [
      "Blend a little contour just under the jaw corners to soften them.",
      "Place blush higher on the cheekbones to draw the eye upwards.",
    ],
  },
};

export const SPACING: Record<NonNullable<Features["eyeSpacing"]>, Advice> = {
  close: {
    label: "Closer-set eyes",
    summary: "The gap between your eyes is a little less than one eye's width.",
    tips: [
      "Keep the inner corners light, with a touch of shimmer, and put the deeper shade on the outer half.",
      "Start your liner a little in from the inner corner and let it thicken outwards.",
    ],
  },
  balanced: {
    label: "Evenly spaced eyes",
    summary: "The gap between your eyes is about one eye's width, so most eye looks sit naturally.",
    tips: ["Place shadow evenly across the lid.", "Liner can follow the whole lash line."],
  },
  wide: {
    label: "Wider-set eyes",
    summary: "The gap between your eyes is a little more than one eye's width.",
    tips: [
      "Bring a soft deeper shade into the inner corners and along the inner crease.",
      "Run liner all the way to the inner corner to bring your eyes in.",
    ],
  },
};

export const CHEEKBONES: Record<Cheekbones, Advice> = {
  prominent: {
    label: "Prominent cheekbones",
    summary: "High, clearly defined cheekbones that catch the light: a naturally sculpted look.",
    tips: [
      "Skip heavy contour. A touch of highlighter on the tops is all they need.",
      "Blush just under the cheekbone, blended up onto it, shows off the shape.",
    ],
  },
  high: {
    label: "High cheekbones",
    summary: "Your cheekbones sit high and softly cushioned, which gives your face a lifted look.",
    tips: [
      "Place blush on the tops of the cheekbones and sweep it towards the temples.",
      "A little highlighter on the highest point adds lift in photos.",
    ],
  },
  soft: {
    label: "Soft, full cheeks",
    summary: "Rounded cheeks where the apples lead: a fresh, youthful look.",
    tips: [
      "Smile, tap blush on the apples, then blend it back towards your ears.",
      "A soft bronzer just under the cheekbone adds shape without looking heavy.",
    ],
  },
  wide: {
    label: "Wide cheekbones",
    summary: "Your cheekbones are the widest part of your face, a striking, open frame.",
    tips: [
      "Blend blush a little inwards from the widest point, towards the centre of the cheek.",
      "Keep highlighter on the top of the cheekbone, not out at the sides.",
    ],
  },
};

export const JAWLINE: Record<Jawline, Advice> = {
  soft: {
    label: "Soft jawline",
    summary: "A gently rounded jaw that gives your face a soft frame.",
    tips: [
      "A touch of bronzer just under the jaw edge adds definition in photos.",
      "Earrings that drop below the jaw add a lovely line.",
    ],
  },
  defined: {
    label: "Defined jawline",
    summary: "A clear jaw line with gentle corners, balanced and photogenic.",
    tips: ["No contour needed here: let it be.", "Hair tucked behind one ear shows off the line."],
  },
  angular: {
    label: "Angular jawline",
    summary: "Strong, clear corners that give your face structure.",
    tips: [
      "If you'd like it softer, blend a little bronzer on the corners only.",
      "Soft waves or layers near the jaw balance the angles beautifully.",
    ],
  },
  tapered: {
    label: "Tapered jawline",
    summary: "Your jaw narrows gently to a slimmer chin.",
    tips: [
      "Blush placed outwards on the cheekbones balances the taper.",
      "Hair with volume around the chin adds width where your face narrows.",
    ],
  },
};

// Nose: described kindly and only for makeup. Every tip is optional; nothing here is a flaw to fix.
export const NOSE: Record<Nose, Advice> = {
  straight: {
    label: "Straight nose",
    summary: "A straight, even bridge that sits quietly in the centre of your face.",
    tips: [
      "A tiny dot of highlighter on the bridge catches the light in photos.",
      "No contour needed: let your blush and lips do the talking.",
    ],
  },
  soft: {
    label: "Softly rounded nose",
    summary: "A gentle, rounded tip that keeps your face soft and friendly.",
    tips: [
      "Keep highlighter to a small dot on the bridge, not on the tip, for a fresh look.",
      "Blush warmth across the cheeks and a touch on the tip looks lovely and natural.",
    ],
  },
  defined: {
    label: "Defined bridge",
    summary: "A clear, elegant bridge that gives your profile character.",
    tips: [
      "Skip shimmer on the bridge; a satin finish keeps it soft in photos.",
      "Lean on your eyes or lips for the focus, and your profile does the rest.",
    ],
  },
  petite: {
    label: "Petite nose",
    summary: "A small, delicate nose that lets your eyes and lips lead.",
    tips: [
      "A soft highlight down the centre of the bridge is all it needs.",
      "Bolder eyes or lips balance beautifully with your fine features.",
    ],
  },
  full: {
    label: "Full, soft nose",
    summary: "A soft, full shape that gives your face warmth.",
    tips: [
      "If you like a little definition, a whisper of bronzer along the sides, blended well. Entirely optional.",
      "Satin skin rather than shine on the centre of the face keeps everything soft and even.",
    ],
  },
};

export const STANDOUT_LABEL: Record<Standout, string> = {
  eyes: "Eyes",
  cheekbones: "Cheekbones",
  lips: "Lips",
  brows: "Brows",
  jawline: "Jawline",
  skin: "Skin",
};

export const SKIN_DEPTH_LABEL: Record<NonNullable<Features["skinDepth"]>, string> = {
  fair: "Fair",
  light: "Light",
  "light-medium": "Light-medium",
  medium: "Medium",
  "medium-tan": "Medium-tan",
  tan: "Tan",
  deep: "Deep",
};

export const HAIR_LENGTH_LABEL: Record<HairLength, string> = {
  short: "short",
  chin: "chin-length",
  shoulder: "shoulder-length",
  long: "long",
};

/** What each photo caution means for her report. */
export const CAUTION_NOTE: Record<string, string> = {
  accessories: "you wore headphones or a hair accessory that can shade your face",
  hair_over_face: "hair fell across your face",
  strong_top: "your top's colour can reflect onto your skin",
  harsh_shadows: "strong shadows fell across your face",
  glasses: "glasses can hide some of the colour around your eyes",
};
