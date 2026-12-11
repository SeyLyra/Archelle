# Archelle: beauty archetype quiz

A mobile-first quiz website: answer 10 questions and discover your beauty archetype (one of 12).

- `PRODUCT.md`: what we are building, the 12 archetypes, the quiz and scoring
- `DESIGN.md`: the "Quiet Luxury" design system
- `web/`: the website (Next.js + TypeScript + Tailwind CSS)
- `evidence/`: screenshots and checks from building the pages

## Run it on your computer

1. Get the latest code: `git pull`
2. Make your settings file: copy `web/.env.example` to `web/.env.local`, then paste your
   OpenRouter key after `OPENROUTER_API_KEY=` (no spaces, no quotes).
3. Start it:

```bash
cd web
npm install
npm run dev
```

Then open http://localhost:3000.

If photo analysis says it isn't switched on, run this in the `web` folder. It checks your key, credits and
privacy settings and tells you what to fix (it never prints your key):

```bash
npm run check-ai
```

To try the paid report without a payment step, open
http://localhost:3000/report/create?archetype=velvet-siren&plan=signature
(change `velvet-siren` to any archetype).

All archetype and quiz content lives in `web/src/lib/archetypes.ts`.
