// "Why this, not that" for each season, how the archetype changes the way a palette is worn,
// and how to wear clothes she already owns in colours outside her palette.

import type { Intensity } from "./archetypes";
import type { SeasonKey } from "./report-library";

export type Nuance = { pick: string; over: string; why: string };

export const NUANCE: Record<SeasonKey, Nuance[]> = {
  "light-spring": [
    { pick: "Coral", over: "Hot pink", why: "a light, warm red sits with your delicate colouring; hot pink is too cool and sharp beside it." },
    { pick: "Ivory", over: "Optic white", why: "pure white is brighter than your skin, so it makes it look flat." },
  ],
  "warm-spring": [
    { pick: "Tomato red", over: "Blue-red", why: "your reds should lean orange: clear, warm and sunny. A blue-red turns your gold skin sallow." },
    { pick: "Camel", over: "Grey", why: "warm neutrals keep your glow; grey takes the warmth out of your face." },
  ],
  "bright-spring": [
    { pick: "Hot coral", over: "Dusty rose", why: "you need clear, saturated colour; dusty, greyed shades make you look tired." },
    { pick: "Warm navy", over: "Black", why: "a vivid dark keeps your sparkle, where black can look heavy next to your warm clarity." },
  ],
  "light-summer": [
    { pick: "Powder blue", over: "Royal blue", why: "light, cool colour matches your softness; strong royal blue takes over." },
    { pick: "Soft white", over: "Cream", why: "a cool, gentle white suits you; yellowy cream looks dingy on cool skin." },
  ],
  "cool-summer": [
    { pick: "Raspberry", over: "Orange-red", why: "your reds lean blue and berry. Orange-reds fight the rosiness in your skin." },
    { pick: "Blue-grey", over: "Brown", why: "cool, soft neutrals echo your colouring; warm browns look muddy on you." },
  ],
  "soft-summer": [
    { pick: "Dusty rose", over: "Fuchsia", why: "your colouring is blended and gentle; vivid fuchsia wears you." },
    { pick: "Charcoal", over: "Black", why: "a softened dark keeps your face clear; black creates harsh shadows." },
  ],
  "soft-autumn": [
    { pick: "Terracotta", over: "Bright coral", why: "your warmth is muted, so a softened, earthy shade blends; bright coral looks loud." },
    { pick: "Mushroom", over: "Black", why: "soft warm neutrals frame you gently; black is too stark for your soft contrast." },
  ],
  "warm-autumn": [
    { pick: "Chili red", over: "Tomato red", why: "your reds are spiced and slightly muted, like brick and chili. Tomato red is a touch too clear and bright." },
    { pick: "Olive", over: "Emerald", why: "earthy greens share your warmth; jewel-bright emerald is a cool, clear colour that sits apart from you." },
  ],
  "deep-autumn": [
    { pick: "Chili red", over: "Cherry red", why: "a deep, warm red has the richness of your colouring; cherry leans cool." },
    { pick: "Chocolate", over: "Black", why: "rich brown gives you depth with warmth; black can drain the gold from your skin." },
  ],
  "deep-winter": [
    { pick: "True red", over: "Rust", why: "your reds are deep and clear with a cool lean; rust is too warm and muted." },
    { pick: "Black", over: "Chocolate", why: "you can wear true black; brown softens your striking contrast." },
  ],
  "cool-winter": [
    { pick: "Blue-red", over: "Orange-red", why: "cool, crisp reds match your icy clarity; warm reds turn your skin ruddy." },
    { pick: "White", over: "Ivory", why: "crisp white brightens you; ivory looks yellowish next to your cool skin." },
  ],
  "bright-winter": [
    { pick: "Hot pink", over: "Dusty pink", why: "you need vivid, clear colour to match your contrast; dusty shades fade you." },
    { pick: "Cobalt", over: "Teal", why: "pure, cool blue matches your clarity; teal leans green and muted." },
  ],
};

/** How her archetype's intensity changes the way her season's palette is worn. */
const HOW: Record<Intensity, string> = {
  Soft: "in tonal, blended combinations, mostly neutrals with one signature colour",
  Balanced: "with one clear contrast, a neutral base and one signature colour",
  Bold: "in strong contrast, statement colours worn whole or blocked together",
};

export function archetypeSeasonLines(title: string, intensity: Intensity, season: string, self = true): string[] {
  const you = self ? "you" : "she";
  const softer = intensity === "Soft" ? undefined : "Soft";
  const bolder = intensity === "Bold" ? undefined : "Bold";
  const same = `with the same ${season} colouring`;
  const other =
    softer && bolder
      ? `A softer archetype ${same} would wear it ${HOW[softer]}; a bolder one ${HOW[bolder]}.`
      : softer
        ? `A softer archetype ${same} would wear it ${HOW[softer]}.`
        : `A bolder archetype ${same} would wear it ${HOW[bolder!]}.`;
  return [`As ${title}, ${you} wear${self ? "" : "s"} the ${season} palette ${HOW[intensity]}.`, `${other} Same colours, different energy.`];
}
