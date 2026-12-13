# Ideas for later

Things the owner asked to remember.

**Already done (December 2026):** brows now agree (one tip from face shape + her brows); close-ups
explain each look; "Where it goes", colour dots and steps match (tightline, mascara, nose contour
included); blotted-lip-with-smoky-eye line; no "Drag to compare" in the PDF; "blush blush" fixed;
light swatches no longer look like empty boxes; lining numbers instead of Roman-looking ones; one
footer stamp; statement colours note in the outfit guide; no invented shade names in the personal
note; no near-empty PDF pages; makeovers keep her own hair and take off headphones, hats and clips;
the three looks are told to step up clearly from 1 to 3.

**Also done (December 2026, second round):** photo check with "use a new photo / continue"; more
specific readings (forehead vs jaw, eye spacing, skin depth, hair length and texture); under-eye
extras (aegyo sal, lower liner, lower lashes) only when they suit her; optional questions (climate,
everyday style, height, hair texture) shaping outfit and hair advice; dark-base hair colour advice;
styling vs haircut flags; "this, not that" colours (Warm and Deep Autumn now use chili red); how to
wear clothes she already owns; archetype × season lines; outfit photo built from the listed pieces;
shade list with swatches and hex codes, plus affiliate slots (see web/src/lib/affiliate.ts); quick
card with "Save as image" and a next step; cover card framed like a print; "Email me my summary";
share card (1080×1920) on the result page.

Still to do: payments (after all features are good), the email gate from PRODUCT.md (needs an email
service), and a dashboard page for affiliate links.

Everything below is the original list, kept for reference.

## Makeup looks

Three under-eye extras. **Each one is optional and decided on its own, per person. The only test is
whether it suits her.** Not by archetype or a fixed eye-shape rule.

- **Aegyo sal (fake under-eye "smile pouch")**: a soft, light shimmer just under the lower lash line,
  with a fine shadow line below it to shape the little pouch.
- **Lower liner**: a soft line under the eye (smudged, or only on the outer third).
- **Lower lashes**: mascara on the lower lashes, or a few individual lower lashes.

To work out: how we tell whether each one suits her. For example, the photo analysis judges it from
her own eyes and under-eye area, or she answers a quick question, or both. A look only includes the
ones that suit her. It also needs an "Under the eyes" row in the steps list and a line in the makeover
prompt.

## Product

- Payments for the Essential and Signature plans.
  - Charge the price from lib/discount.ts quote() on the server (admin prices, sale, discount code), and
    count a code's use only when the payment goes through.
  - Keep the promise on the plan cards: one free remake per paid report (new photos, same plan) when the
    first photos were too dark or blurry.
  - Match the Refunds page: at checkout, EU/UK buyers tick "I agree my report starts now, so the 14-day
    cancellation right ends once it is made". Use a Merchant of Record (Lemon Squeezy first, Paddle
    second) so it handles VAT/GST, receipts and refunds worldwide.
- Email a link to the report.
- A share card for the result.
- An optional height question (petite, average, tall) for the outfit advice.

### Affiliate programs (once the site is live)

Most programs want a live public site before they accept you, so this waits for launch.

- **Plan:** start with **Skimlinks** (or Sovrn Commerce): one sign-up, and normal shop links (Sephora,
  LookFantastic, Cult Beauty, YesStyle, ASOS...) earn without joining each shop. They keep a share.
  Check which Sephora regions Skimlinks covers. Without it, each Sephora region is a separate sign-up.
- **Countries:** shops like Sephora have a separate site per region, and a link only goes where it points.
  Prefer shops that ship worldwide, or build a **Region** field for shop links (US, UK, Europe, Canada,
  Australia, Asia, Everywhere): the report picks links by the shopper's country, falling back to
  Everywhere. This also replaces the Global/Local label, which doesn't fit buyers abroad.
- **Amazon (later, for basics):** use OneLink for other countries' stores. Before adding Amazon links:
  link straight to Amazon with the tag (no /go/ redirect; count clicks in the background), leave Amazon
  links out of the PDF, and show "As an Amazon Associate I earn from qualifying purchases."
- Re-check each program's current terms before applying; rates and rules change.

### "Does this suit me?" check (after payments)

She snaps a lipstick, top or scarf (in a shop or her closet) and gets: yes, in your palette / close, try
the warmer one / skip it. Unlike the report, this runs again and again after she has paid, so:

- **Cost:** roughly 1–2 cents per AI check (estimate). Unlimited checks could cost more than she paid.
- **Limits must be counted on the server**, tied to her order. Reports live only in her browser, so a
  browser-side limit is easy to reset. That is why this waits for payments.
- **Accuracy:** shop light and phone cameras shift colours, and a lipstick in the tube differs from one on
  the lips. Show "Best in daylight. Swatch it on your hand." with every answer.
- **Options:**
  - A. A free tap-to-check colour picker with no AI: she taps the item in her photo and we compare that
    colour to her 12 with maths. No cost and nothing to abuse, but it can't correct for lighting.
  - B. AI checks included in Signature (e.g. 10), counted on the server.
  - C. Extra check packs (e.g. $3 for 20 more): income after the first sale.
- **Plan:** A first as a free Signature feature, then B + C once payments are on.

## Report review: where personalisation still feels thin

### Contradictions and repetition between sections

- **Brows contradict each other.** Face shape (Round) says "A lifted arch adds length to the face", but
  Features (Brows: Straight) says "Brush them up and set with gel rather than drawing an arch". The
  face-shape and archetype rules and her detected features need to be reconciled in one piece of logic.
- **Close-ups repeat across looks.** The "Your eyes / Your lips / Your cheeks" blocks repeat the same
  sentences in all three looks (e.g. "Follows your natural almond shape…", "Following your natural lip
  line"), even when look 3 uses a winged liner and brick red. Each look should explain its own choices.
- **"Where it goes" misses steps.** In look 1, the "Where it goes" list has no eyeshadow, but step 4 says
  "Sweep terracotta shimmer across the lid with your finger". The chart and the steps must match.

### Not specific enough to her photo and her real life

- **Features stay at category level** (Round, Almond, Balanced, Straight). Name what the photo actually
  shows: forehead vs jaw proportion, eye spacing, a more precise skin depth (e.g. light-medium vs
  medium-tan), and notes about the photo itself (e.g. headphones, or a deep red batik top that can change
  how contrast and colour reflect on the face).
- **Shade list is too vague** for something she takes to a beauty counter ("Take this shopping"): add
  concrete shade names, a hex swatch for each colour, and product examples across budgets
  (drugstore, mid-range, high-end).
- **Outfit and hair are archetype-driven only** (caramel suede jacket, silk midi slip, wide-leg linen
  trousers, lived-in beach waves). Adapt them to her climate (tropical and humid vs four seasons), her
  everyday style (casual, work, modest), and her real hair texture.

### Visual details and PDF export that make it feel less premium

- **Colour drape** in the PDF is still a flat half-circle of colour under the chin: no light or
  reflection, and no explanation of what changes on her face (under the eyes, the jaw) in this photo.
- **Web-only text in the PDF:** "Drag to compare before and after" appears in the static PDF.
- **Typos and export artefacts:**
  - "Peach cream blush blush" (a shade name that already ends in "blush", plus "blush")
  - ☐ / ☑ boxes rendered next to colour names (PDF pages 9 and 21)
  - Roman numerals (I, II) mixed with Arabic numbers in the contents and the Golden Rules

### Photo quality check before making anything

- Check the photo before analysis and makeovers: over-ear headphones, a dangling cord and a patterned
  dark-red top were reused in every drape and all three try-ons (the outfit shot removed the headphones).
  Do a quick pre-check, or ask for a bare-neck, hair-back, daylight selfie, so the colour read is
  trustworthy and accessories don't frame every makeover.

### Drift in the generated pictures

- **Look 1 (5-minute everyday glow)** also restyles the hair into waves. Show the makeup change and the
  hairstyle preview separately, so a 5-minute routine looks realistic.
- **Look 3 (evening)** asks for a smoky eye and a low undone bun, but the headphones stay on over the
  bun. Remove accessories like headphones in makeovers.
- **Outfit photo** doesn't match the listed pieces: a rust/copper satin wrap top instead of the caramel
  suede jacket + silk midi slip. The picture should follow the listed outfit.

### "Why this, not that" in the colours

- Warm Autumn lists **Tomato red** as a statement colour, but classic Warm Autumn leans to muted,
  spiced reds (brick, chili). Either explain why a slightly muted tomato works for her, or swap it for
  spiced chili.
- **Clothes she already owns** in off-palette colours: how to wear them (e.g. optic white or blue-black
  on the bottom half, a warm ivory scarf near the face, gold hoops, a terracotta lip). Often the first tip
  buyers use.

### Archetype × season, and the ending

- Explain the two axes: two lines on how the same Warm Autumn colouring would look with a sharper or
  softer archetype, so archetype × season feels custom, not decorative.
- The PDF ends abruptly on the golden rules. Add:
  - a **quick-reference card** (phone wallpaper or screenshot page): undertone, season, face shape,
    top 6 swatches, metals and 2 lip shades
  - a clear **next step for remaking the report** if the lighting was off (page 1 invites it)

### Naming and taxonomy inside the report

- **Lip name changes between pages:** page 2 previews "brick-rose" lips, while look 3, the palette and
  the shade list say "Brick red". At a makeup counter those are different (muted rosy-brown vs warmer
  rust-red). One name per shade, everywhere.
- **Outfit colours drop four palette colours:** page 21 lists 8 outfit colours (Warm ivory, Camel, Olive,
  Chocolate, Terracotta, Mustard, Warm teal, Rust) and leaves out Tomato red, Burnt orange, Forest green
  and Aubergine brown from the 12-colour palette, with no note on whether they're for makeup, nails or
  evening wear.
- **Brand stamp differs:** "Archelle. The Signature Report" vs "Archelle The Signature Report" (no full
  stop on pages 10, 12, 14, 19 and 22).

### Hair blind spots

- **Hair colour ignores her base:** her hair is very dark, almost black-brown, yet "Your best hair
  colours" suggests Honey, Caramel, Golden brown and Copper with nothing about lift or bleach level,
  keeping brassiness away, or subtle placement (babylights, gloss) vs all-over colour on dark hair.
- **Styling vs haircut isn't flagged:** look 1 (lived-in beach waves) keeps her long hair, while look 2
  (face-framing collarbone lob) shortens it to the collarbone. Say clearly which is just styling and
  which needs a haircut.

### Small copy and formatting polish

- Page 14: "EYES: A fine tightline in deep chocolate" isn't in look 1's 6 steps.
- Page 16: "NOSE: Soft contour…" (and look 3's "Defined contour") isn't in the step-by-step instructions
  (pages 11–12) or the face-shape placement guide (page 6). The steps list and the instructions must match.
- Look 3 pairs a blotted brick red with a soft smoky eye, which seems to break the report's own rule
  ("one stronger feature at a time, the eyes or the lips", pages 8, 9 and 24). Add one line on why
  blotting keeps the lip soft enough to wear with a smoky eye.
- The cover card (ornate, tarot-like border, golden fantasy illustration) jumps in style from the
  minimal editorial inside pages.
