// Names that link out. data/links.json is the directory: a company or a public person, and the one address we send people to.
// node tools/links.mjs   (from the repository root) links the first mention on every page that has none. tests/files.mjs fails a page that misses one.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
export const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/[/?#].*$/, "").toLowerCase();
const site = (u) => { const h = host(u); return /^(x|facebook|linkedin|instagram|youtube|tiktok|github)\.com$/.test(h) && /\.com\/[^/?#]/.test(u) ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/[/?#]+$/, "").toLowerCase() : h; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), NO = /^(a|script|style|title|h1|h2|h3|h4|h5|h6|summary|button|label|option|select|textarea|svg|code|pre|noscript|template|figcaption|cite)$/;
// Every stretch of plain text a link may go into, as [start, end].
export function open(html) {
  const out = [], stack = []; let at = html.search(/<body[\s>]/); if (at < 0) at = 0;
  for (const m of html.slice(at).matchAll(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+/g)) {
    const i = at + m.index;
    if (m[3]) { const t = m[3].toLowerCase(); if (m[2]) { const k = stack.lastIndexOf(t); if (k >= 0) stack.length = k; } else if (NO.test(t) && !/\/$/.test(m[4])) stack.push(t); }
    else if (!m[0].startsWith("<") && !stack.length) out.push([i, i + m[0].length]);
  }
  return out;
}
export function missing(html, links) {
  const have = new Set([...html.matchAll(/<a\b[^>]*?href="(https?:[^"]+)"/g)].flatMap((m) => [host(m[1]), site(m[1])])), spans = open(html), taken = [], found = [];
  for (const [name, url] of Object.entries(links).sort((a, b) => b[0].length - a[0].length)) {
    const forms = [name, name.replace(/&/g, "&amp;"), name.replace(/'/g, "&rsquo;"), name.replace(/'/g, "’"), name.replace(/'/g, "&#x27;")].map(esc).join("|");
    const re = new RegExp(`(?<![\\w@./&#-])(?:${forms})(?![\\w@/]|-\\w|\\.\\w)`, "g"), hits = [];
    for (const [a, b] of spans) for (const m of html.slice(a, b).matchAll(re)) { const s = a + m.index, e = s + m[0].length; if (!taken.some(([x, y]) => s < y && e > x)) hits.push([s, e]); }
    taken.push(...hits);
    if (hits.length && !have.has(site(url))) { found.push({ name, url, at: hits[0] }); have.add(site(url)); }
  }
  return found;
}
// Company links that are not in the directory, or that go somewhere else than the directory says.
export function wrong(html, { links, plain }) {
  const text = (s) => s.replace(/&amp;/g, "&").replace(/&rsquo;|&#x27;|’/g, "'").trim(), known = Object.fromEntries(Object.entries(links).map(([k, v]) => [text(k), v])), byHand = new Set(plain.map(text));
  return [...html.matchAll(/<a class="co" href="([^"]+)">([^<]+)<\/a>/g)].map((m) => ({ url: m[1], name: text(m[2]), want: known[text(m[2])] }))
    .filter((l) => (!l.want && !byHand.has(l.name)) || (l.want && host(l.want) !== host(l.url)) || /google\.[a-z.]+\/(search|maps)|linkedin\.com\/search|bing\.com/.test(l.url));
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { links } = JSON.parse(readFileSync("data/links.json", "utf8")), dry = process.argv.includes("--dry"); let n = 0;
  for (const f of readdirSync(".", { recursive: true })) {
    if (!f.endsWith(".html") || /node_modules|^\./.test(f)) continue;
    let html = readFileSync(f, "utf8"); const need = missing(html, links).sort((a, b) => b.at[0] - a.at[0]);
    for (const { name, url, at: [s, e] } of need) { n += 1; if (dry) console.log(`${f}: ${name}: ${html.slice(s - 45, e + 30).replace(/\s+/g, " ")}`); html = html.slice(0, s) + `<a class="co" href="${url}">${html.slice(s, e)}</a>` + html.slice(e); }
    if (!dry && need.length) writeFileSync(f, html);
  }
  console.log(`${n} names ${dry ? "need" : "were given"} a link.`);
}
