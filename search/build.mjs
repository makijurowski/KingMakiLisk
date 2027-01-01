// Builds search/index.json: every page in the sitemap, cut into sections at its headings,
// so a search can land on the exact place a name or a topic appears.
// No dependencies. Vercel runs this before the file checks on every deploy, so the index cannot go stale.
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url);
// The number markers data/stamp.mjs writes between are not words.
const read = (path) => readFileSync(new URL(path, ROOT), "utf8").replace(/<!--\/?n(?::[\w.]+)?-->/g, "");
const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c", hellip: "\u2026", ndash: "\u2013", middot: "\u00b7", rarr: "\u2192", larr: "\u2190", asymp: "\u2248", times: "\u00d7", eacute: "\u00e9", copy: "\u00a9" };
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&([a-z]+);/gi, (m, n) => NAMED[n] ?? m);
const text = (html) => decode(html.replace(/<(br|\/p|\/li|\/h\d|\/div|\/tr|\/td|\/th|\/blockquote|\/summary|\/figcaption)\b[^>]*>/gi, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

const paths = [...read("sitemap.xml").matchAll(/<loc>https:\/\/maki-lisk\.vercel\.app([^<]+)<\/loc>/g)].map((m) => m[1]).filter((p) => p !== "/search/");
const out = [];
for (const path of paths) {
  const html = read(`.${path.endsWith("/") ? path + "index.html" : path}`);
  const title = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] || /<title>([^<|]*)/.exec(html)?.[1] || path);
  let body = /<main[\s\S]*<\/main>/.exec(html)?.[0] || html;
  body = body.replace(/<(script|style|template|svg|form|nav)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
  // Cut at every heading and at every row that carries its own id (a dated receipt, a thread, a drawer).
  const cuts = [...body.matchAll(/<(h[1-4]|details|li|section|div|tr|article|p|blockquote)\b([^>]*)>/gi)]
    .filter((m) => /^h[1-4]$/i.test(m[1]) || /\sid="[^"]+"/.test(m[2]))
    .map((m) => ({ at: m.index, heading: /^h[1-4]$/i.test(m[1]), id: /\sid="([^"]+)"/.exec(m[2])?.[1] || "", tag: m[0] }));
  let id = "", head = "";
  const push = (from, to, isHeading) => {
    const piece = body.slice(from, to);
    if (isHeading) head = text(/^<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/i.exec(piece)?.[1] || "") || head;
    const words = text(piece);
    if (!words) return;
    const last = out.at(-1);
    // Small pieces ride with the one before them, so a result has enough around it to read.
    if (last && last.p === path && last.i === id && last.x.length + words.length < 1200) last.x += " " + words;
    else out.push({ p: path, t: title, h: head === title ? "" : head, i: id, x: words });
  };
  if (cuts[0]?.at > 0) push(0, cuts[0].at, false);
  cuts.forEach((cut, n) => {
    if (cut.id) id = cut.id;
    push(cut.at, cuts[n + 1]?.at ?? body.length, cut.heading);
  });
  if (!cuts.length) push(0, body.length, false);
}
writeFileSync(new URL("search/index.json", ROOT), JSON.stringify({ pages: paths, rows: out }));
console.log(`${out.length} places in ${paths.length} pages are searchable.`);
