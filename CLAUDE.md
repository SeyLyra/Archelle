# CLAUDE.md

This project is a mobile-first "beauty archetype" quiz website with a quiet-luxury look.

- Read `PRODUCT.md` (what we build, the 12 archetypes, the quiz and scoring) and
  `DESIGN.md` (the design system and screens) before any design or code work.
- For UI work, use the project skills in `.claude/skills/`:
  - `anti-ui-slop`: design and build screens, then run its finish gate.
  - `ui-radar`: look up real beauty/fashion app screens for reference before designing a new screen.
  - `image-to-ui`: when the user gives a screenshot or mockup to recreate.
- Current phase: **Phase 1** (landing, quiz, email gate, results, share card). No payments yet.
- Suggested stack unless the user chooses otherwise: Next.js (App Router) + TypeScript + Tailwind CSS,
  deployed on Vercel. Keep the archetype and quiz content in one typed data file so it is easy to edit.
- Never use real celebrity names or photos in the product. Never invent testimonials or statistics.
- Talk to the user in simple, friendly English; they are not a developer.
