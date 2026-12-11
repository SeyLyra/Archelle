// The downloadable PDF of a report, drawn with @react-pdf/renderer in the browser.
// Loaded only when she taps "Download PDF", so it adds nothing to the page's first load.
import { Children } from "react";
import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Archetype } from "./archetypes";
import type { OutfitGuide } from "./outfits";
import type { PlanKey } from "./plans";
import { PLANS } from "./plans";
import type { Report, Swatch } from "./report";

const C = {
  ivory: "#FAF7F2",
  cream: "#F2ECE3",
  espresso: "#2B2420",
  taupe: "#7A6E66",
  line: "#E4DCD1",
  gold: "#B8976A",
  goldDeep: "#8A6A3F",
};

let fontsReady = false;
function registerFonts(origin: string) {
  if (fontsReady) return;
  const f = (name: string) => `${origin}/fonts/pdf/${name}.woff`;
  Font.register({
    family: "Serif",
    fonts: [
      { src: f("cormorant-garamond-latin-500-normal"), fontWeight: 500 },
      { src: f("cormorant-garamond-latin-500-italic"), fontWeight: 500, fontStyle: "italic" },
      { src: f("cormorant-garamond-latin-600-normal"), fontWeight: 600 },
      { src: f("cormorant-garamond-latin-600-italic"), fontWeight: 600, fontStyle: "italic" },
    ],
  });
  Font.register({
    family: "Sans",
    fonts: [
      { src: f("inter-latin-400-normal"), fontWeight: 400 },
      { src: f("inter-latin-500-normal"), fontWeight: 500 },
      { src: f("inter-latin-600-normal"), fontWeight: 600 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  fontsReady = true;
}

const s = StyleSheet.create({
  page: { backgroundColor: C.ivory, color: C.espresso, fontFamily: "Sans", fontSize: 10.5, paddingTop: 54, paddingBottom: 60, paddingHorizontal: 54 },
  footer: { position: "absolute", bottom: 28, left: 54, right: 54, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: C.taupe },
  caps: { fontSize: 8, letterSpacing: 1.6, textTransform: "uppercase", fontWeight: 500 },
  h1: { fontFamily: "Serif", fontWeight: 500, fontSize: 54, lineHeight: 1 },
  h2: { fontFamily: "Serif", fontWeight: 500, fontSize: 28, lineHeight: 1.1, marginTop: 4 },
  h3: { fontFamily: "Serif", fontWeight: 600, fontSize: 17, lineHeight: 1.15 },
  italic: { fontFamily: "Serif", fontStyle: "italic", fontWeight: 500 },
  section: { marginTop: 30, paddingTop: 20, borderTopWidth: 1, borderTopColor: C.line },
  body: { marginTop: 8 },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 14, marginTop: 10 },
  creamCard: { backgroundColor: C.cream, borderRadius: 10, padding: 16, marginTop: 12 },
  row: { flexDirection: "row" },
  bullet: { flexDirection: "row", marginTop: 4 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.gold, marginTop: 5.5, marginRight: 8 },
});

function Section({ n, title, result, children, breakBefore }: { n: number; title: string; result?: string; children: React.ReactNode; breakBefore?: boolean }) {
  const [first, ...rest] = Children.toArray(children);
  return (
    <>
    {breakBefore && <View break />}
    <View style={breakBefore ? [s.section, { marginTop: 0, paddingTop: 0, borderTopWidth: 0 }] : s.section} wrap>
      {/* Keep the heading with the first block under it, so a heading never sits alone at the bottom of a page. */}
      <View wrap={false}>
        <Text style={[s.caps, { color: C.goldDeep }]}>
          {String(n).padStart(2, "0")} · {title}
        </Text>
        {result && <Text style={s.h2}>{result}</Text>}
        {first}
      </View>
      {rest}
    </View>
    </>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <View style={{ marginTop: 6 }}>
      {items.map((t) => (
        <View key={t} style={s.bullet} wrap={false}>
          <View style={s.dot} />
          <Text style={{ flex: 1 }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Swatches({ colours, size = 34 }: { colours: Swatch[]; size?: number }) {
  return (
    <View style={[s.row, { flexWrap: "wrap", marginTop: 8 }]}>
      {colours.map((c) => (
        <View key={c.name + c.hex} style={{ width: size + 34, alignItems: "center", marginRight: 6, marginBottom: 8 }} wrap={false}>
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.hex, borderWidth: 0.5, borderColor: "#00000022" }} />
          <Text style={{ fontSize: 8, marginTop: 4, textAlign: "center" }}>{c.name}</Text>
        </View>
      ))}
    </View>
  );
}

export type PdfInput = {
  report: Report;
  archetype: Archetype;
  plan: PlanKey;
  createdAt?: string;
  /** Face crop for the colour drape. */
  photo?: string;
  /** Each look painted on her photo, in look order. */
  lookImages?: (string | null)[];
  outfit?: OutfitGuide;
  origin: string;
};

export function ReportPdf({ report: r, archetype: a, plan, createdAt, photo, lookImages, outfit, origin }: PdfInput) {
  registerFonts(origin);
  let n = 0;
  const next = () => ++n;
  const made = createdAt ? new Date(createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <Document title={`${a.title} · ${PLANS[plan].name}`} author="Archelle" subject="Your personal beauty report">
      <Page size="A4" style={s.page}>
        <View fixed style={s.footer}>
          <Text>Archelle · {PLANS[plan].name}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>

        {/* lineHeight lives here, not on the Page: a fixed footer re-applies an inherited unitless lineHeight on every page. */}
        <View style={{ lineHeight: 1.5 }}>
        {/* Cover */}
        <Text style={[s.caps, { color: C.goldDeep }]}>{PLANS[plan].name}</Text>
        <Text style={[s.h1, { marginTop: 14 }]}>{a.title}</Text>
        <Text style={{ fontFamily: "Serif", fontWeight: 500, fontSize: 22, color: C.goldDeep, marginTop: 6 }}>{a.name}</Text>
        <Text style={[s.italic, { fontSize: 17, marginTop: 6 }]}>{a.tagline}</Text>
        <View style={[s.row, { marginTop: 10 }]}>
          {a.palette.map((hex) => (
            <View key={hex} style={{ width: 70, height: 16, backgroundColor: hex }} />
          ))}
        </View>

        <View style={[s.row, { marginTop: 24, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line }]}>
          {[
            ["Undertone", r.undertone.result],
            ["Season", r.season.result],
            ["Face shape", r.faceShape.result],
          ].map(([k, v], i) => (
            <View key={k} style={{ flex: 1, paddingVertical: 12, paddingLeft: i ? 12 : 0, borderLeftWidth: i ? 1 : 0, borderLeftColor: C.line }}>
              <Text style={[s.caps, { color: C.taupe }]}>{k}</Text>
              <Text style={{ fontFamily: "Serif", fontSize: 18, marginTop: 4 }}>{v}</Text>
            </View>
          ))}
        </View>
        <Text style={{ fontSize: 9, color: C.taupe, marginTop: 8 }}>
          An AI estimate from {r.isSample ? "photos" : "your photos"} and answers.{made ? ` Made ${made}.` : ""}
        </Text>

        {r.note && (
          <View style={s.creamCard}>
            <Text style={s.caps}>{r.isSample ? "A note for her" : "A note for you"}</Text>
            <Text style={[s.italic, { fontSize: 15, marginTop: 6, lineHeight: 1.3 }]}>{r.note}</Text>
          </View>
        )}

        {/* Undertone */}
        <Section n={next()} title="Your undertone" result={r.undertone.result}>
          <Text style={s.body}>{r.undertone.summary}</Text>
          {r.undertone.signs.length > 0 && (
            <>
              <Text style={[s.caps, { marginTop: 12 }]}>What we saw</Text>
              <Bullets items={r.undertone.signs} />
            </>
          )}
          <Text style={[s.caps, { marginTop: 12 }]}>What it means for you</Text>
          <Bullets items={r.undertone.meaning} />
        </Section>

        {/* Season */}
        <Section n={next()} title="Your colour season" result={r.season.result}>
          <Text style={s.body}>{r.season.summary}</Text>
          <View style={[s.row, { marginTop: 10 }]}>
            {r.season.traits.map((t) => (
              <View key={t.label} style={{ flex: 1, marginRight: 8 }}>
                <Text style={[s.caps, { color: C.taupe }]}>{t.label}</Text>
                <Text style={{ marginTop: 2 }}>{t.value}</Text>
              </View>
            ))}
          </View>
          <Text style={{ marginTop: 10 }}>
            Your white: {r.season.bestWhite}. Avoid: {r.season.avoid}.
          </Text>
        </Section>

        {/* Drape */}
        <Section n={next()} title="You in your colours" result="These light you up" breakBefore>
          <View style={[s.row, { flexWrap: "wrap", marginTop: 10 }]}>
            {r.drape.best.map((c) => (
              <View key={c.name} style={{ width: "48%", marginRight: "2%", marginBottom: 10 }} wrap={false}>
                <View style={{ backgroundColor: c.hex, height: 150, borderRadius: 6, alignItems: "center", justifyContent: "center" }}>
                  {photo ? <Image src={photo} style={{ width: 100, height: 100, borderRadius: 50, objectFit: "cover" }} /> : null}
                </View>
                <Text style={{ fontSize: 9, marginTop: 4 }}>{c.name}</Text>
              </View>
            ))}
          </View>
          <Text style={[s.caps, { marginTop: 6 }]}>These dim you</Text>
          <Swatches colours={r.drape.avoid} size={26} />
        </Section>

        {/* Face */}
        <Section n={next()} title="Your face shape" result={r.faceShape.result}>
          <Text style={s.body}>{r.faceShape.summary}</Text>
          {r.faceShape.tips.map((t) => (
            <View key={t.area} style={s.card} wrap={false}>
              <Text style={[s.caps, { color: C.goldDeep }]}>{t.area}</Text>
              <Text style={{ marginTop: 4 }}>{t.tip}</Text>
            </View>
          ))}
        </Section>

        {/* Features */}
        {r.features && (
          <Section n={next()} title="Your features" result="Read from your photo">
            <Text style={s.body}>
              Eye colour: {r.features.eyeColour}. Hair colour: {r.features.hairColour}.
            </Text>
            {r.features.readings.map((f) => (
              <View key={f.label} style={s.card} wrap={false}>
                <Text style={[s.caps, { color: C.goldDeep }]}>{f.label}</Text>
                <Text style={[s.h3, { marginTop: 3 }]}>{f.result}</Text>
                <Text style={{ marginTop: 4 }}>{f.summary}</Text>
                <Bullets items={f.tips} />
              </View>
            ))}
          </Section>
        )}

        {/* Palette */}
        <Section n={next()} title="Your palette" result="Your 12 colours" breakBefore>
          {r.palette.map((g) => (
            <View key={g.group} style={{ marginTop: 10 }} wrap={false}>
              <Text style={s.caps}>{g.group}</Text>
              <Swatches colours={g.colours} />
            </View>
          ))}
          <View style={{ marginTop: 6 }} wrap={false}>
            <Text style={s.caps}>Keep away from your face</Text>
            <Swatches colours={r.avoidColours} size={26} />
          </View>
          <Text style={{ marginTop: 6 }}>
            Your metals: {r.metals.best.join(", ")}. {r.metals.note}
          </Text>
        </Section>

        {/* Looks */}
        <Section n={next()} title="Three makeup looks" result="Your looks" breakBefore>
          <Text style={s.body}>{r.looksIntro}</Text>
          {r.looks.map((l, i) => (
            <View key={l.name} style={[s.card, { flexDirection: "row" }]} wrap={false}>
              {lookImages?.[i] ? (
                <Image src={lookImages[i]!} style={{ width: 120, height: 150, borderRadius: 6, objectFit: "cover", marginRight: 14 }} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={[s.caps, { color: C.goldDeep }]}>
                  {l.occasion} · {l.time}
                </Text>
                <Text style={[s.h3, { marginTop: 3 }]}>{l.name}</Text>
                <View style={[s.row, { marginTop: 6, flexWrap: "wrap" }]}>
                  {l.shades.map((c) => (
                    <View key={c.name} style={[s.row, { alignItems: "center", marginRight: 10, marginBottom: 3 }]}>
                      <View style={{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: c.hex, marginRight: 4 }} />
                      <Text style={{ fontSize: 8.5 }}>{c.name}</Text>
                    </View>
                  ))}
                </View>
                {l.steps.map((step, k) => (
                  <View key={step} style={[s.row, { marginTop: 3 }]}>
                    <Text style={{ width: 14, color: C.goldDeep, fontFamily: "Serif", fontSize: 11 }}>{k + 1}</Text>
                    <Text style={{ flex: 1, fontSize: 9.5, lineHeight: 1.45 }}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </Section>

        {/* Hair */}
        <Section n={next()} title="Hair: cuts and colour" result="Three hairstyles for you">
          <Text style={s.body}>{r.hairNote}</Text>
          {r.hairstyles.map((h) => (
            <View key={h.name} style={s.card} wrap={false}>
              <Text style={s.h3}>{h.name}</Text>
              <Text style={{ marginTop: 4 }}>{h.why}</Text>
              <Text style={[s.caps, { color: C.goldDeep, marginTop: 8 }]}>Ask your stylist</Text>
              <Text style={[s.italic, { fontSize: 13, marginTop: 2 }]}>“{h.askYourStylist}”</Text>
            </View>
          ))}
          <View wrap={false} style={{ marginTop: 12 }}>
            <Text style={s.caps}>Your best hair colours</Text>
            <Swatches colours={r.hairColour.best} />
            <Text style={{ fontSize: 9, color: C.taupe }}>Skip: {r.hairColour.avoid}</Text>
          </View>
        </Section>

        {/* Outfits */}
        {outfit && (
          <Section n={next()} title="Your outfits" result={`Dressing ${a.title}`} breakBefore>
            <Text style={[s.italic, { fontSize: 15, marginTop: 8, lineHeight: 1.3 }]}>{outfit.summary}</Text>
            {(
              [
                ["Shapes", outfit.silhouettes],
                ["Necklines", outfit.necklines],
                ["Fabrics", outfit.fabrics],
              ] as const
            ).map(([label, items]) => (
              <View key={label} style={[s.row, { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line }]} wrap={false}>
                <Text style={[s.caps, { width: 90, color: C.goldDeep, paddingTop: 2 }]}>{label}</Text>
                <Text style={{ flex: 1 }}>{items.join("  ·  ")}</Text>
              </View>
            ))}
            <View style={[s.row, { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line }]} wrap={false}>
              <Text style={[s.caps, { width: 90, color: C.goldDeep, paddingTop: 2 }]}>Jewellery</Text>
              <Text style={{ flex: 1 }}>
                {outfit.jewellery} Best metals for you: {r.metals.best.join(", ").toLowerCase()}.
              </Text>
            </View>
            <View style={s.creamCard} wrap={false}>
              <Text style={s.caps}>Your key pieces</Text>
              <Bullets items={outfit.pieces} />
              <Text style={{ marginTop: 8 }}>Skip: {outfit.skip}</Text>
            </View>
          </Section>
        )}

        {/* Shades */}
        <Section n={next()} title="Your shade list" result="Take this shopping" breakBefore>
          {r.shades.map((row) => (
            <View key={row.category} style={[s.row, { paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.line }]} wrap={false}>
              <Text style={[s.caps, { width: 110, color: C.goldDeep, paddingTop: 2 }]}>{row.category}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 500 }}>
                  {row.shade} <Text style={{ color: C.taupe, fontWeight: 400 }}>· {row.finish}</Text>
                </Text>
                <Text style={{ fontSize: 9.5, color: C.taupe, marginTop: 2 }}>{row.tip}</Text>
              </View>
            </View>
          ))}
        </Section>

        {/* Rules */}
        <Section n={next()} title="Your golden rules" result="Keep these close">
          {r.rules.map((rule, i) => (
            <View key={rule.title} style={[s.row, { marginTop: 12 }]} wrap={false}>
              <Text style={{ width: 26, fontFamily: "Serif", fontSize: 22, color: C.goldDeep, lineHeight: 1 }}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.h3}>{rule.title}</Text>
                <Text style={{ marginTop: 2 }}>{rule.body}</Text>
              </View>
            </View>
          ))}
          <Text style={{ fontSize: 8.5, color: C.taupe, marginTop: 24 }}>
            Your results are an AI estimate from your photos and answers; lighting can change them. Real products look a
            little different on skin, so use this report to choose, then trust the mirror.
          </Text>
        </Section>
        </View>
      </Page>
    </Document>
  );
}
