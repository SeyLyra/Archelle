// Outfit style guides for the Signature report: one per archetype.
// Colours come from her season (in report.ts); this file holds the shapes, fabrics and pieces.

export type OutfitGuide = {
  summary: string;
  silhouettes: string[];
  necklines: string[];
  fabrics: string[];
  pieces: string[];
  /** Which of the pieces (by position) make up the one outfit in her outfit photo. */
  photo: number[];
  jewellery: string;
  skip: string;
  /** Older description of the photo outfit; the photo now uses `photo` pieces. */
  photoOutfit: string;
};

export const OUTFITS: Record<string, OutfitGuide> = {
  "porcelain-rose": {
    summary: "Soft movement and delicate details. Your clothes should look like they float.",
    silhouettes: ["Fit-and-flare dresses", "Bias-cut midi skirts", "Soft blouses tucked into high waists"],
    necklines: ["Sweetheart", "Scoop", "Soft ruffled collar"],
    fabrics: ["Chiffon", "Silk", "Fine knit", "Lace trim"],
    pieces: ["A floaty floral midi dress", "A cropped cardigan with pearl buttons", "A silk ribbon for your hair", "Ballet flats or delicate strappy heels"],
    photo: [0, 1, 3],
    jewellery: "Small and fine: pearl studs, a thin chain with a tiny pendant.",
    skip: "Stiff, boxy tailoring and heavy chunky hardware, which overpower your softness.",
    photoOutfit: "a floaty chiffon midi dress with a soft sweetheart neckline and delicate ruffles, fine pearl earrings",
  },
  "silk-muse": {
    summary: "Fluid, warm and touchable. Fabrics that move with you are your signature.",
    silhouettes: ["Wrap dresses", "Slip skirts with soft knits", "Draped blouses"],
    necklines: ["Wrap V", "Cowl", "Off-the-shoulder"],
    fabrics: ["Silk satin", "Cashmere", "Soft jersey", "Velvet in winter"],
    pieces: ["A silk wrap dress", "A satin slip skirt", "An oversized cashmere jumper", "Strappy block heels"],
    photo: [0, 3],
    jewellery: "Warm and gently statement: drop earrings, a layered chain.",
    skip: "Very sharp, rigid shapes and harsh graphic prints.",
    photoOutfit: "a fluid silk wrap dress with a soft draped V neckline, drop earrings",
  },
  "velvet-siren": {
    summary: "Lush, body-skimming and rich. You can carry drama and texture.",
    silhouettes: ["Body-skimming midi and maxi dresses", "Corset or bustier tops", "High-waisted wide trousers"],
    necklines: ["Plunging V", "Sweetheart", "Off-the-shoulder"],
    fabrics: ["Velvet", "Satin", "Silk charmeuse", "Fine lace"],
    pieces: ["A velvet slip dress", "A satin corset top", "A long faux-fur or velvet coat", "Pointed heels"],
    photo: [0, 3],
    jewellery: "One big statement: a pearl drop, a cocktail ring, chandelier earrings.",
    skip: "Flat, washed-out cottons and shapeless oversized pieces.",
    photoOutfit: "an elegant velvet evening dress with an off-the-shoulder neckline, a single large pearl pendant",
  },
  "pearl-ingenue": {
    summary: "Neat, refined and light. Clean lines with one sweet detail.",
    silhouettes: ["A-line skirts", "Fitted cardigans", "Shirt dresses with a belt"],
    necklines: ["Round", "Peter Pan collar", "Boat neck"],
    fabrics: ["Fine wool", "Cotton poplin", "Light tweed", "Silk"],
    pieces: ["A tweed jacket", "A pleated midi skirt", "A crisp white blouse with a bow", "Mary Jane flats"],
    photo: [0, 1, 2, 3],
    jewellery: "Pearls, always: studs, a single strand, a pearl hair clip.",
    skip: "Loud, heavy, oversized pieces that hide your neatness.",
    photoOutfit: "a refined light tweed jacket over a silk blouse with a neat round neckline, a single strand of pearls",
  },
  "champagne-classic": {
    summary: "Quiet luxury: tailored, simple and beautifully made. Fewer, better pieces.",
    silhouettes: ["Tailored straight trousers", "Sheath dresses", "Long belted coats"],
    necklines: ["Crew", "Shallow V", "Collared shirts"],
    fabrics: ["Cashmere", "Fine wool", "Silk", "Crisp cotton"],
    pieces: ["A camel wrap coat", "A silk shirt", "Straight-leg tailored trousers", "Leather loafers"],
    photo: [0, 1, 2, 3],
    jewellery: "Simple and refined: a slim watch, small hoops, one fine chain.",
    skip: "Logos, loud trends and cheap shine.",
    photoOutfit: "a tailored cashmere coat over a silk shirt, a slim watch and small hoop earrings",
  },
  "noir-icon": {
    summary: "Structured, striking and high-contrast. Clothes with presence.",
    silhouettes: ["Sharp-shouldered blazers", "Column gowns", "Pencil skirts"],
    necklines: ["Off-the-shoulder", "Square", "Strapless"],
    fabrics: ["Crepe", "Satin", "Structured wool", "Leather"],
    pieces: ["A black tuxedo blazer", "A red column dress", "A sleek pencil skirt", "Pointed stilettos"],
    photo: [0, 2, 3],
    jewellery: "Bold and polished: statement earrings, a cuff, a red lip as your accessory.",
    skip: "Wishy-washy pastels and limp, shapeless fabrics.",
    photoOutfit: "a striking structured off-the-shoulder gown with sharp lines, bold statement earrings",
  },
  "morning-dew": {
    summary: "Fresh, easy and natural. Light layers that look effortless.",
    silhouettes: ["Relaxed shirt dresses", "Straight jeans with soft knits", "Tiered sundresses"],
    necklines: ["Open collar", "Square", "Soft scoop"],
    fabrics: ["Linen", "Cotton", "Chambray", "Light knits"],
    pieces: ["A linen shirt dress", "A cream cable cardigan", "Light straight jeans", "Clean white trainers or sandals"],
    photo: [0, 1, 3],
    jewellery: "Delicate and organic: a thin chain, tiny studs, a woven bracelet.",
    skip: "Heavy formal fabrics and anything stiff or shiny.",
    photoOutfit: "a relaxed linen dress with a soft square neckline and a light knit cardigan, tiny studs",
  },
  "golden-hour": {
    summary: "Sun-warmed and relaxed with a polished edge.",
    silhouettes: ["Relaxed tailoring", "Maxi dresses", "Wide-leg trousers with fitted tops"],
    necklines: ["Open V", "Halter", "Square"],
    fabrics: ["Linen", "Suede", "Silk", "Crochet"],
    pieces: ["A caramel suede jacket", "A silk midi slip", "Wide-leg linen trousers", "Gold sandals"],
    photo: [0, 1, 3],
    jewellery: "Jewellery you can see: hoops, layered chains, a chunky ring.",
    skip: "Cold icy colours and harsh black near your face.",
    photoOutfit: "a sun-warmed silk midi dress with an open V neckline under a soft suede jacket, hoop earrings and layered chains",
  },
  "wild-amber": {
    summary: "Earthy power. Rich textures, bold shapes and plenty of movement.",
    silhouettes: ["Flowing maxi dresses", "Wide-leg jumpsuits", "Belted long coats"],
    necklines: ["Deep V", "One-shoulder", "Cowl"],
    fabrics: ["Suede", "Raw silk", "Leather", "Chunky knits"],
    pieces: ["A rust maxi dress", "A suede trench", "A wide-leg jumpsuit", "Knee-high boots"],
    photo: [0, 1, 3],
    jewellery: "Big and sculptural: cuffs, statement earrings, stacked bangles.",
    skip: "Small, fussy, delicate details that get lost on you.",
    photoOutfit: "a flowing one-shoulder maxi dress with draped fabric, sculptural cuffs and statement earrings",
  },
  "silver-sprite": {
    summary: "Playful and light with a little edge. Short, sharp and fun.",
    silhouettes: ["Cropped jackets", "Mini skirts and shift dresses", "Slim trousers"],
    necklines: ["Crew", "Mock neck", "Small collar"],
    fabrics: ["Light denim", "Fine knits", "Metallic accents", "Crisp cotton"],
    pieces: ["A cropped silver-grey jacket", "A short shift dress", "Slim cropped trousers", "Chunky loafers"],
    photo: [0, 1, 3],
    jewellery: "Small and playful: ear cuffs, mixed tiny hoops, a fine chain.",
    skip: "Long heavy layers and big romantic ruffles.",
    photoOutfit: "a playful cropped jacket over a fine mock-neck knit, small ear cuffs",
  },
  "ice-couture": {
    summary: "Sleek, minimal, editorial. Sharp lines and cool calm.",
    silhouettes: ["Oversized tailored coats", "Straight column trousers", "Minimal slip dresses"],
    necklines: ["High neck", "Funnel neck", "Clean V"],
    fabrics: ["Structured wool", "Neoprene", "Satin", "Leather"],
    pieces: ["A long steel-grey coat", "A high-neck knit", "Straight trousers with a sharp crease", "Square-toe boots"],
    photo: [0, 1, 2, 3],
    jewellery: "Minimal: one sculptural earring, a slim cuff.",
    skip: "Fussy prints, frills and warm earthy browns.",
    photoOutfit: "a sleek minimal tailored steel-grey coat over a high-neck knit, one sculptural earring",
  },
  "obsidian-edge": {
    summary: "Dark, dramatic and fearless. Strong shapes with a gothic touch.",
    silhouettes: ["Long fitted coats", "Corset dresses", "Leather trousers with sheer tops"],
    necklines: ["High neck", "Deep V", "Square"],
    fabrics: ["Leather", "Velvet", "Mesh", "Lace"],
    pieces: ["A black leather coat", "A velvet corset dress", "A sheer black blouse", "Platform boots"],
    photo: [0, 1, 3],
    jewellery: "Jewellery with attitude: chains, layered rings, a choker.",
    skip: "Sweet pastels and soft, shapeless knits.",
    photoOutfit: "a dramatic black velvet high-neck dress with a long fitted coat, layered rings and a fine choker",
  },
};
