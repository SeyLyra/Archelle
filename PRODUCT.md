# PRODUCT.md — Beauty Archetype Quiz

> Working name: **Beauty Archetype** (final brand name not chosen yet).
> This file is the product brief. Read it together with `DESIGN.md` before building anything.

## 1. The idea in one line

A luxury-feeling website where women take a 2-minute quiz to discover their **beauty archetype**
(one of 12), then pay for a **personal photo analysis** that tells them exactly which makeup,
hair and colours suit their face.

## 2. Who it is for

- Women (mostly 18–35) who discover us on **TikTok**.
- They love beauty content, compare themselves to actresses, and want to know
  *"what is MY look?"* but have never had a professional colour or style analysis.
- They arrive on a **phone**, from a link in a TikTok bio, in an impulse mood.
  → The site is **mobile-first**. Desktop is secondary.

## 3. The funnel

```
TikTok video ──► Landing page ──► Quiz (10 questions) ──► Email gate ──► Free result
 "Why Zendaya                                                              │
  looks expensive"                                                         ├─► Share card (story 9:16)
                                                                           └─► Paid photo analysis (later phase)
```

1. **TikTok content** talks about actresses and their archetypes (see §8).
2. **Landing page**: one strong promise + "Discover your archetype" button. No sign-up.
3. **Quiz**: 10 questions, one per screen, mostly picture answers, about 2 minutes.
4. **Email gate**: "Where should we send your full archetype?" (email required, name optional).
5. **Free result page**: archetype name, tagline, vibe, makeup and hair keys, palette, share card.
   Below that, a **blurred preview** of the paid photo report with an unlock button.
6. **Share card**: 1080×1920 image for Instagram/TikTok stories, so results spread for free.

## 4. Business model (decided direction)

| Phase | What | Price |
|---|---|---|
| 1 | Free quiz + free result + email list | Free |
| 1 | Affiliate links on recommended products | Commission |
| 2 | **Full Beauty Archetype Report** (photo analysis) | One-time, **$14.99–19.99** (launch price **$9.99**) |
| 3 | Subscription app: AR try-on, weekly looks, occasion stylist, vanity | ~$7.99/month or $49/year |

- Sell on the **website with Stripe** first (no app-store fee).
- **Paid report contains:** undertone, colour season, face shape, best palette (12 colours),
  3 makeup looks with steps, 3 hairstyles, shade list with product links, a beautiful report page.

## 5. Build phases

- **Phase 1 (build now):** landing page, quiz, email gate, 12 result pages, share card. No payments yet.
  Collect emails (store in a simple database or an email tool).
- **Phase 2:** photo upload + AI analysis + Stripe payment + report page.
- **Phase 3:** the subscription app.

## 6. The 12 archetypes

Two axes:

- **Intensity** (how strong the features and contrast are): **Soft · Balanced · Bold**
- **Essence** (the overall energy): **Romantic · Classic · Natural · Edgy**

3 × 4 = 12 archetypes. These names are our own (do not use Kibbe or other existing system names).

| | Romantic | Classic | Natural | Edgy |
|---|---|---|---|---|
| **Soft** | Porcelain Rose | Pearl Ingénue | Morning Dew | Silver Sprite |
| **Balanced** | Silk Muse | Champagne Classic | Golden Hour | Ice Couture |
| **Bold** | Velvet Siren | Noir Icon | Wild Amber | Obsidian Edge |

### Archetype details

Each archetype has: tagline, vibe, makeup keys, hair keys, signature lip, palette (3 hex colours for the card).

**1. Porcelain Rose** (Soft Romantic)
- Tagline: *Delicate, dreamy, impossible to forget.*
- Vibe: gentle and sweet, like a pressed flower in a love letter.
- Makeup: sheer blush high on the cheeks, soft-focus skin, wispy lashes, glossy lips.
- Hair: soft waves, ribbons, loose romantic updos.
- Signature lip: sheer petal pink.
- Palette: `#F4D9D6` `#E8B4B8` `#C98B96`

**2. Silk Muse** (Balanced Romantic)
- Tagline: *Graceful warmth with a quiet pull.*
- Vibe: feminine and warm, the kind of beauty people feel drawn to.
- Makeup: warm rose blush, satin skin, soft brown smoky eye, defined but soft brows.
- Hair: glossy blowout with big soft curls.
- Signature lip: rosewood satin.
- Palette: `#EBC9B8` `#C58C7A` `#8E5A50`

**3. Velvet Siren** (Bold Romantic)
- Tagline: *Lush, magnetic, unforgettable entrance.*
- Vibe: sensual and rich, old-world glamour with heat.
- Makeup: sculpted cheeks, smoky winged eye, full lashes, velvet lips.
- Hair: voluminous bombshell waves, deep side part.
- Signature lip: deep wine velvet.
- Palette: `#7A1F2B` `#B04A5A` `#2B1416`

**4. Pearl Ingénue** (Soft Classic)
- Tagline: *Fresh, refined, quietly luminous.*
- Vibe: polished but gentle, effortless good taste.
- Makeup: luminous skin, soft taupe eye, thin liner, neat brushed-up brows.
- Hair: smooth low ponytail, neat bob, soft blowout.
- Signature lip: your-lips-but-better nude pink.
- Palette: `#F5EEE6` `#DCC8C0` `#A89088`

**5. Champagne Classic** (Balanced Classic)
- Tagline: *Timeless, polished, effortlessly expensive.*
- Vibe: elegant symmetry, the "quiet luxury" woman.
- Makeup: even satin skin, neutral contour, classic brown liner, groomed brows.
- Hair: sleek blowout, chignon, polished long layers.
- Signature lip: rosy nude satin.
- Palette: `#E9DCC6` `#C2A27A` `#5E4B3C`

**6. Noir Icon** (Bold Classic)
- Tagline: *Regal, striking, born for the red carpet.*
- Vibe: old-Hollywood power, commanding elegance.
- Makeup: sharp winged liner, defined brows, sculpted skin, statement lip.
- Hair: sleek high bun, glossy Hollywood waves.
- Signature lip: classic blue-red.
- Palette: `#1A1A1A` `#9E1B32` `#E8E1D9`

**7. Morning Dew** (Soft Natural)
- Tagline: *Fresh-faced, glowing, sunlight on skin.*
- Vibe: barefaced beauty, light and approachable.
- Makeup: skin tint, freckles shown not hidden, cream blush, clear brow gel.
- Hair: air-dried texture, loose braids, effortless half-up.
- Signature lip: tinted balm.
- Palette: `#F3E3D3` `#E3B79B` `#A7C4A0`

**8. Golden Hour** (Balanced Natural)
- Tagline: *Sun-kissed, warm, effortlessly radiant.*
- Vibe: relaxed confidence, beach-at-sunset glow.
- Makeup: bronzer, warm cream highlight, bronze eye wash, fluffy brows.
- Hair: lived-in beach waves, face-framing layers.
- Signature lip: warm caramel gloss.
- Palette: `#E8C49A` `#C98A4B` `#7C4A2A`

**9. Wild Amber** (Bold Natural)
- Tagline: *Strong, earthy, statuesque.*
- Vibe: powerful and free, a goddess with nothing to prove.
- Makeup: bronzed sculpted skin, warm smoky eye, bold natural brows.
- Hair: big textured curls, long and loose, or sleek with gold accessories.
- Signature lip: terracotta matte.
- Palette: `#B5651D` `#8B3A1E` `#E3C08D`

**10. Silver Sprite** (Soft Edgy)
- Tagline: *Playful, sharp, a little mischievous.*
- Vibe: cool and youthful, chic with a wink.
- Makeup: graphic mini liner, bare skin, brushed-up brows, cool pink cheek.
- Hair: pixie cut, blunt bob, bangs.
- Signature lip: cool sheer berry.
- Palette: `#D9DDE3` `#A7AFBD` `#5B6270`

**11. Ice Couture** (Balanced Edgy)
- Tagline: *Sleek, cool, editorial.*
- Vibe: fashion-week composure, effortlessly cool.
- Makeup: glass skin, cool contour, sharp brows, minimal eye.
- Hair: slick-back, sharp middle part, glossy straight lengths.
- Signature lip: cool mauve.
- Palette: `#E6E8EC` `#8C8FA3` `#2E3140`

**12. Obsidian Edge** (Bold Edgy)
- Tagline: *Dramatic, fearless, unforgettable.*
- Vibe: striking angles, avant-garde confidence.
- Makeup: graphic smoky eye, sharp contour, strong brows, dark lip.
- Hair: dramatic sleek ponytail, sharp lob, wet look.
- Signature lip: black cherry.
- Palette: `#0D0D0D` `#4A1C2B` `#C0C0C8`

## 7. The quiz (10 questions)

Every answer gives either **Intensity points** (Q1–Q4) or an **Essence vote** (Q5–Q10).
Use picture answers wherever possible (illustrations or stock/AI models, never real celebrities).

### Intensity questions (1 = Soft, 2 = Balanced, 3 = Bold)

**Q1. How much contrast is there between your hair, skin and eyes?**
- Low: everything blends softly → 1
- Medium: some difference → 2
- High: dark hair or eyes against lighter skin, or very striking colouring → 3

**Q2. Your facial features feel…**
- Small and delicate → 1
- Balanced and in proportion → 2
- Strong and defined (bold brows, full lips, sharp cheekbones) → 3

**Q3. A bold red lipstick on you looks…**
- Too much, it wears me → 1
- Lovely for special events → 2
- Like I was born for it → 3

**Q4. When people first meet you, they think you're…**
- Sweet and approachable → 1
- Put-together and calm → 2
- Striking, even a little intimidating → 3

### Essence questions (R = Romantic, C = Classic, N = Natural, E = Edgy)

**Q5. Pick a fabric.** Silk and lace (R) · Cashmere and crisp tailoring (C) · Linen and soft denim (N) · Leather and metallics (E)

**Q6. Your dream evening.** Candlelit garden dinner (R) · Opera or a gala (C) · Sunset on the beach (N) · Gallery opening or rooftop party (E)

**Q7. The compliment you love most.** "You're so lovely" (R) · "You look so elegant" (C) · "You're so effortless" (N) · "You're so cool" (E)

**Q8. The hair you feel best with.** Soft waves (R) · Sleek blowout or chignon (C) · Undone natural texture (N) · Sharp bob or slick-back (E)

**Q9. Pick a scent.** Rose and peony (R) · White florals (C) · Sea salt and citrus (N) · Oud and leather (E)

**Q10. Pick your jewellery.** Dainty pearls and gold drops (R) · Classic studs and a fine watch (C) · Layered, earthy, handmade (N) · Chunky silver and ear cuffs (E)

### Scoring

- **Intensity** = sum of Q1–Q4 (range 4–12): **4–6 Soft · 7–9 Balanced · 10–12 Bold**
- **Essence** = the letter with the most votes in Q5–Q10.
  Tie-break: use the answer to **Q7**. If Q7 is not among the tied letters, use Q5.
- **Archetype** = the table cell for (Intensity, Essence).
- Store the raw answers too (useful for the paid report and for analytics).

## 8. TikTok content (marketing only)

Celebrity names belong **only in TikTok videos** (commentary and opinion).
**Do not** put celebrity photos or names in the website, app, result pages or paid ads in any way
that suggests they endorse us. In the product, describe the vibe in words and use stock/AI models.

Example "vibe twins" for scripts (these are opinions, not facts):

| Archetype | TikTok example ideas |
|---|---|
| Porcelain Rose | Elle Fanning, Amanda Seyfried |
| Silk Muse | Deepika Padukone, Selena Gomez |
| Velvet Siren | Monica Bellucci, Ana de Armas |
| Pearl Ingénue | Lily Collins, Song Hye-kyo |
| Champagne Classic | Gwyneth Paltrow, Michelle Yeoh |
| Noir Icon | Elizabeth Taylor, Priyanka Chopra |
| Morning Dew | Saoirse Ronan, Florence Pugh |
| Golden Hour | Jennifer Aniston, Jessica Alba |
| Wild Amber | Gal Gadot, Jennifer Lopez |
| Silver Sprite | Audrey Hepburn, Zoë Kravitz |
| Ice Couture | Cate Blanchett, Zendaya |
| Obsidian Edge | Angelina Jolie, Lupita Nyong'o |

Hook ideas: *"Why Zendaya always looks expensive"*, *"You're not ugly, you're wearing the wrong archetype"*,
*"3 actresses who are secretly the same archetype"*, *"Take this quiz before you buy another lipstick"*.

## 9. Rules and trust

- Never invent reviews, testimonials, user counts or statistics.
- Photo analysis (phase 2): ask for clear permission, explain lighting tips, delete photos after analysis,
  say "AI estimate" clearly, offer one free retake.
- Many TikTok users are teenagers: check age rules for email collection, payments and photos before launch.
- Get basic legal advice (privacy policy, terms, face-data laws) before phase 2.
