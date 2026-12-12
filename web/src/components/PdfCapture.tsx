"use client";

import { useEffect, useRef } from "react";
import { isPdfMode } from "@/lib/pdf-mode";

// Runs only inside the hidden copy of the report that "Download PDF" opens.
// It takes a picture of each report section, cuts the pictures into A4 pages
// between paragraphs and pictures (never through them), and hands the PDF back.

const IVORY = "#FAF7F2";
const PAGE_W = 595.28; // A4 in points
const PAGE_H = 841.89;
const MARGIN_X = 40;
const MARGIN_TOP = 40;
const MARGIN_BOTTOM = 46;
// Blocks that must not be cut in half, from biggest to smallest.
const KEEP = "[data-pdf-keep], .rounded-card, figure, li, p, h1, h2, h3, dt, dd, blockquote, img, svg, a, span";
const KEEP_SMALL = "figure, li, p, h1, h2, h3, dt, dd, blockquote, img, svg";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Slice = { src: string; y: number; h: number };

async function waitUntilReady(root: HTMLElement) {
  await sleep(400);
  await document.fonts.ready;
  const started = Date.now();
  while (Date.now() - started < 25_000) {
    root.querySelectorAll("img").forEach((img) => {
      if (img.loading === "lazy") img.loading = "eager";
    });
    const waiting = root.querySelector("[data-pdf-pending]") || [...root.querySelectorAll("img")].some((img) => !img.complete);
    if (!waiting) break;
    await sleep(150);
  }
  await Promise.all([...root.querySelectorAll("img")].map((img) => img.decode().catch(() => undefined)));
  await sleep(200);
}

/** Where, at or above `limit`, the section can be cut without slicing through a block. */
function findCut(blocks: [number, number][], from: number, limit: number) {
  for (let y = Math.floor(limit); y > from + 60; y -= 2) {
    if (!blocks.some(([top, bottom]) => top < y - 1 && bottom > y + 1)) return y;
  }
  return -1;
}

/** The visible part of each block, top and bottom, measured from the top of the section. */
function blocksIn(section: HTMLElement, selector: string): [number, number][] {
  const top = section.getBoundingClientRect().top;
  const out: [number, number][] = [];
  for (const el of section.querySelectorAll<HTMLElement>(selector)) {
    let { top: a, bottom: b } = el.getBoundingClientRect();
    // A photo cropped by its frame only takes up the frame's space.
    for (let p = el.parentElement; p && p !== section; p = p.parentElement) {
      if (getComputedStyle(p).overflow !== "visible") {
        const r = p.getBoundingClientRect();
        a = Math.max(a, r.top);
        b = Math.min(b, r.bottom);
      }
    }
    if (b > a) out.push([a - top, b - top]);
  }
  return out;
}

function slice(canvas: HTMLCanvasElement, scale: number, y0: number, y1: number) {
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = Math.max(1, Math.round((y1 - y0) * scale));
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = IVORY;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, Math.round(y0 * scale), canvas.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL("image/jpeg", 0.9);
}

async function buildPdf(article: HTMLElement, label: string, title: string) {
  const [{ toCanvas, getFontEmbedCSS }, { pdf, Document, Page, Image, Text }] = await Promise.all([
    import("html-to-image"),
    import("@react-pdf/renderer"),
  ]);
  const sections = [...article.querySelectorAll<HTMLElement>(":scope > section")].filter((s) => s.offsetHeight > 0);
  const width = sections[0].offsetWidth;
  const k = (PAGE_W - MARGIN_X * 2) / width; // points per CSS pixel
  const pageHeight = (PAGE_H - MARGIN_TOP - MARGIN_BOTTOM) / k; // CSS pixels of report per page
  const fontEmbedCSS = await getFontEmbedCSS(article);

  const pages: Slice[][] = [[]];
  let used = 0;
  const newPage = () => {
    pages.push([]);
    used = 0;
  };

  for (const section of sections) {
    const height = section.offsetHeight;
    // Keep each picture under the ~16 megapixel limit phones put on a canvas.
    const ratio = Math.min(2, Math.sqrt(15_000_000 / (width * height)));
    const canvas = await toCanvas(section, { pixelRatio: ratio, backgroundColor: IVORY, fontEmbedCSS });
    const scale = canvas.width / width;
    const big = blocksIn(section, KEEP);
    // Cards marked data-pdf-keep stay whole even when the cut has to fall between lines.
    const small = [...blocksIn(section, KEEP_SMALL), ...blocksIn(section, "[data-pdf-keep]").filter(([a, b]) => b - a < pageHeight * 0.6)];
    // Labels that sit above what they label (not side labels like a <dt> beside its text).
    const labels = blocksIn(section, ".label-caps:not(dt), h2, h3, header");

    if (used > 0 && (section.hasAttribute("data-pdf-break") || pageHeight - used < 220)) newPage();
    // Where the last words or pictures end; anything below is just padding.
    const contentEnd = Math.max(0, ...small.map(([, bottom]) => bottom));
    // A section that won't fit, and would only get its heading and a line or two on this page: start it fresh.
    if (used > 0 && contentEnd > pageHeight - used) {
      const first = findCut(small, 0, pageHeight - used);
      if (first < 420) newPage();
    }
    let start = 0;
    while (start < contentEnd - 1) {
      const room = pageHeight - used;
      if (contentEnd - start <= room) {
        const end = Math.min(height, start + room);
        pages[pages.length - 1].push({ src: slice(canvas, scale, start, end), y: used, h: end - start });
        used += end - start;
        break;
      }
      let cut = findCut(big, start, start + room);
      if (cut < 0) cut = findCut(small, start, start + room);
      // A short intro followed by a tall card would leave most of the page
      // empty: start the card here instead, cutting it between its lines.
      if (cut > 0 && cut - start < room * 0.4) {
        const fuller = findCut(small, start, start + room);
        if (fuller > cut) cut = fuller;
      }
      // Never leave a line or two alone at the top of the next page.
      if (cut > 0 && contentEnd - cut < 140) {
        const earlier = findCut(big, start, contentEnd - 140);
        if (earlier - start >= room * 0.25) cut = earlier;
      }
      // Keep a label or heading with what comes after it.
      const label = cut > 0 ? labels.find(([top, bottom]) => bottom <= cut && cut - bottom < 40 && top > start + 60) : undefined;
      if (label) {
        const above = findCut(big, start, label[0] - 2);
        if (above - start >= room * 0.25) cut = above;
      }
      if (cut < 0 || cut - start < room * 0.25) {
        if (used > 0) {
          newPage();
          continue;
        }
        if (cut < 0) cut = start + room;
      }
      pages[pages.length - 1].push({ src: slice(canvas, scale, start, cut), y: used, h: cut - start });
      start = cut;
      newPage();
    }
  }
  const filled = pages.filter((p) => p.length);

  const doc = (
    <Document title={title} author="Archelle">
      {filled.map((slices, i) => (
        <Page key={i} size="A4" style={{ backgroundColor: IVORY }}>
          {slices.map((s, j) => (
            // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
            <Image
              key={j}
              src={s.src}
              style={{ position: "absolute", left: MARGIN_X, top: MARGIN_TOP + s.y * k, width: PAGE_W - MARGIN_X * 2, height: s.h * k }}
            />
          ))}
          <Text style={{ position: "absolute", left: MARGIN_X, bottom: 22, fontSize: 7.5, color: "#7A6E66" }}>{label}</Text>
          <Text style={{ position: "absolute", right: MARGIN_X, bottom: 22, fontSize: 7.5, color: "#7A6E66" }}>
            {i + 1} / {filled.length}
          </Text>
        </Page>
      ))}
    </Document>
  );
  return pdf(doc).toBlob();
}

let started = false;

export function PdfCapture({ label, title, fileName }: { label: string; title: string; fileName: string }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isPdfMode() || started) return;
    started = true;
    document.documentElement.classList.add("pdf-mode");
    const article = marker.current?.closest("article");
    if (!article) return;
    const reply = (message: object) => window.parent.postMessage({ source: "archelle-pdf", ...message }, window.location.origin);
    waitUntilReady(article)
      .then(() => buildPdf(article, label, title))
      .then((blob) => reply({ blob, fileName }))
      .catch((e) => {
        console.error("PDF failed", e);
        reply({ error: true });
      });
  }, [label, title, fileName]);

  return <span ref={marker} hidden />;
}
