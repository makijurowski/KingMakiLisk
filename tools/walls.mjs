// Finds walls of statistics: paragraphs that are mostly numbers. People have no attention span, and a paragraph with ten numbers in it is a chart that nobody drew.
// node tools/walls.mjs   (from the repository root) lists every one, worst first. tests/files.mjs fails a page that has one.
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
// Letters as they were sent, stories, journals, footnotes, source notes and the log of her own words keep the words they have.
const THEIRS = /^receipts\/sources\/(?!index|2026-12-31-report)|^stories\/|^journals\/|^email\/joyce|^dick-ai\/wrong-list|^giving\/receipts\//;
// data/walls.json holds the ones that stay words, each with the reason: a proof, a law, a numbered rule, or a paragraph with its chart right beside it.
export const LIMIT = 8, KEPT = JSON.parse(readFileSync(new URL("../data/walls.json", import.meta.url), "utf8")).kept;
export function walls(file, html) {
  if (THEIRS.test(file)) return [];
  const at = html.indexOf('id="letter"'), page = (at > 0 ? html.slice(0, at) : html).replace(/<(script|style|svg|nav|footer|table|form)\b[\s\S]*?<\/\1>|<ol class="f?notes"[\s\S]*?<\/ol>|<div class="typed">[\s\S]*?<\/div>|<li id="(?:fn|n|mn)\d+">[\s\S]*?<\/li>/g, "");
  return [...page.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<sup\b[\s\S]*?<\/sup>|<[^>]+>/g, "").replace(/&[#\w]+;/g, "'").replace(/\s+/g, " ").trim()).map((text) => {
    const figures = text.replace(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}(?:st|nd|rd|th)?(?:, \d{4})?|\b(?:19|20)\d\d\b|\d{1,2}:\d\d(?: [AP]M)?/g, "").match(/\$?\d[\d,.]*(?:%|[KMB]\b)?/g) ?? [];
    return { file, n: figures.length, text };
  }).filter((w) => w.n >= LIMIT && !KEPT.some((k) => k.file === file && w.text.startsWith(k.starts)));
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const found = execSync("git ls-files '*.html'", { encoding: "utf8" }).trim().split("\n").flatMap((f) => walls(f, readFileSync(f, "utf8"))).sort((a, b) => b.n - a.n);
  for (const w of found) console.log(`${w.n} numbers, ${w.file}: ${w.text.slice(0, 170)}`);
  console.log(`${found.length} walls of statistics.`);
}
