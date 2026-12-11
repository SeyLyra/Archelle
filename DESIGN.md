# DESIGN.md — "Quiet Luxury" design system

> The feeling: a high-end beauty counter at a luxury department store. Calm, warm, confident, personal.
> Never: loud, cute-cartoon, neon, crowded, or "generic AI startup".

## 1. Colours

| Token | Hex | Use |
|---|---|---|
| `ivory` (background) | `#FAF7F2` | Page background |
| `cream` (surface) | `#F2ECE3` | Cards, answer tiles |
| `espresso` (text) | `#2B2420` | Headings and body text |
| `taupe` (muted text) | `#7A6E66` | Secondary text, captions |
| `line` | `#E4DCD1` | 1px borders and dividers |
| `gold` (accent) | `#B8976A` | Buttons, progress line, small details |
| `gold-deep` (accent text) | `#8A6A3F` | Accent **text** (plain gold is too light to read on ivory) |

- **One accent only (gold).** Each archetype's 3-colour palette appears only inside its own result and share card.
- All text must reach at least **4.5:1 contrast**. Check gold on ivory; use `gold-deep` for text.
- No gradients unless it is an archetype's palette on the share card. No neon, no pure black on pure white.

## 2. Typography

- **Headings:** *Cormorant Garamond* (serif), weight 500–600, generous size.
  The archetype name on the result page is the biggest moment: 44–56px on mobile.
- **Body / UI:** *Inter* or *DM Sans*, 16px minimum on mobile, line-height 1.5.
- **Small caps labels:** Inter, 12px, uppercase, letter-spacing 0.12em (for "YOUR ARCHETYPE", "QUESTION 3 OF 10").
- Max 2 font families. No emoji in the interface chrome (buttons, headings, labels).

## 3. Shape, space, depth

- **Corner radius scale:** 4px (small chips), 16px (cards, tiles, buttons). Nothing else.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64.
- Page side margins on mobile: 24px. Lots of empty space; at most 3–4 things competing on one screen.
- Depth: 1px `line` borders and very soft shadows only (`0 8px 24px rgba(43,36,32,0.06)`).

## 4. Motion

- Slow and soft: fades and small slide-ups, 300–400ms, ease-out.
- Quiz: the next question fades in; the selected answer gets a gold border before moving on.
- Result reveal: the archetype name fades in letter by letter or line by line (once, ~1.2s total).
- Respect `prefers-reduced-motion`: replace movement with simple fades.
- Nothing bouncy, no confetti.

## 5. Imagery

- Editorial beauty photography: close-ups, soft natural light, warm tones, real skin texture.
- Show **women of every skin tone, age range and hair type** across the quiz and results.
- Use stock or AI-generated models. **Never** real celebrities' photos.
- Answer tiles can use photos or delicate line illustrations; pick one style and keep it consistent.

## 6. Screens (Phase 1)

### 6.1 Landing page
- Small wordmark at the top (serif).
- Full-width editorial photo.
- Headline (serif): *"Discover your beauty archetype."*
- Subline: *"12 archetypes. 10 questions. The look you were born for."*
- One gold button: **Begin the quiz** (below: "2 minutes · free").
- Below the fold: a slow horizontal strip of the 12 archetype names, and a short "How it works" in 3 steps.
- No sign-up, no menu clutter.

### 6.2 Quiz question (×10)
- Top: thin gold progress line + small caps "QUESTION 3 OF 10", and a quiet back arrow.
- Question in serif, 28–32px.
- Answers: 2×2 grid of photo/illustration tiles (16px radius) with a short label under each,
  or a vertical list of large tappable rows for text answers. Min tap target 48px.
- Selecting an answer: gold 1.5px border + small check, then auto-advance after ~400ms.

### 6.3 Email gate
- *"Your archetype is ready."* (serif)
- *"Where should we send your full archetype?"*
- Email field (required), first name (optional), gold button **Reveal my archetype**.
- Small text: privacy note + link to privacy policy. One consent checkbox for marketing emails (not pre-ticked).
- States: empty, typing, invalid email, sending, error (with retry), success.

### 6.4 Loading moment
- 2–3 seconds max, calm: *"Reading your features… finding your archetype…"* with a thin animated gold line.

### 6.5 Result page
1. Small caps "YOUR ARCHETYPE" → archetype name (huge serif) → tagline in italic.
2. Editorial photo that matches the archetype vibe.
3. The 3-colour palette as three circles.
4. Sections in calm cards: **Your vibe**, **Makeup keys**, **Hair keys**, **Signature lip**.
5. Buttons: **Share my archetype** (opens the share card) and **Retake the quiz** (quiet text link).
6. **Locked preview of the paid report:** a blurred card with the list of what's inside
   (undertone, colour season, face shape, 12-colour palette, 3 looks, 3 hairstyles, shade list)
   and a gold button **Unlock my photo analysis**. In phase 1 this goes to a waitlist ("Coming soon, join the list").
7. Footer: privacy, terms, contact.

### 6.6 Share card (1080×1920 image)
- Background: the archetype's lightest palette colour, or a soft gradient between its two lightest colours.
- Top: small caps "MY BEAUTY ARCHETYPE".
- Centre: archetype name in large serif, tagline under it.
- The 3 palette circles.
- Bottom: the site name/URL and *"Discover yours"*.
- Generate as a downloadable PNG; on mobile use the native share sheet when available.

## 7. Accessibility and quality bar

- Everything works one-handed on a 375–430px wide phone; also check 768px and desktop.
- Keyboard and screen-reader friendly quiz (radio-group semantics, visible focus ring in `gold-deep`).
- Every data step has loading, empty and error states.
- No placeholder links (`href="#"`), no dead buttons, no fake numbers or testimonials.
