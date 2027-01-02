// Names that link out. data/links.json is the directory: a company or a public person, and the one address we send people to.
// node tools/links.mjs   (from the repository root) links the first mention on every page that has none. tests/files.mjs fails a page that misses one.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
export const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/[/?#].*$/, "").toLowerCase();
const site = (u) => { const h = host(u); return /^(x|facebook|linkedin|instagram|youtube|tiktok|github)\.com$/.test(h) && /\.com\/[^/?#]/.test(u) ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/[/?#]+$/, "").toLowerCase() : h; };
// Letters as they were sent keep the shape they had.
export const LETTERS = /^receipts\/sources\/20/;
// Stories and the log of her own words are not rearranged.
export const QUOTED = /^stories\/|^dick-ai\/wrong-list/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), NO = /^(a|script|style|title|h1|h2|h3|h4|h5|h6|summary|button|label|option|select|textarea|svg|code|pre|noscript|template|figcaption|cite)$/;
// A title that happens to hold a company's name is a title: our 2010 story, and somebody's newsletter.
export const TITLES = /Sequestered Oracle|You Are the Oracle/g;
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
  const have = new Set([...html.matchAll(/<a\b[^>]*?href="(https?:[^"]+)"/g)].flatMap((m) => [host(m[1]), site(m[1])])), spans = open(html), taken = [...html.matchAll(TITLES)].map((m) => [m.index, m.index + m[0].length]), found = [];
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
export function wrong(html, { links, plain, words }) {
  const text = (s) => s.replace(/&amp;/g, "&").replace(/&rsquo;|&#x27;|’/g, "'").trim(), known = Object.fromEntries(Object.entries(links).map(([k, v]) => [text(k), v])), byHand = new Set([...plain, ...Object.keys(words), ...Object.keys(links).map((k) => k.replace(/^The /, ""))].map(text));
  return [...html.matchAll(/<a class="co" href="([^"]+)">([^<]+)<\/a>/g)].map((m) => ({ url: m[1], name: text(m[2]), want: known[text(m[2])] }))
    .filter((l) => (!l.want && !byHand.has(l.name)) || (l.want && host(l.want) !== host(l.url)) || /google\.[a-z.]+\/(search|maps)|linkedin\.com\/search|bing\.com/.test(l.url));
}
// One standard for links (Maki, Friday, January 1st, 2027 at 12:22 PM Pacific). Names inside a sentence stay in the sentence, with their commas. A list that stands on its own, with nothing after it, is one link to a line, in .co-rows.
const A = "<a\\b[^>]*>(?:(?!</a>)[\\s\\S])*</a>", MARK = "(?:&middot;|·|&bull;|\\||,|;|&amp;|\\band\\b|\\bor\\b)", SEP = `\\s*${MARK}(?:\\s|${MARK}|\\b[Tt]he\\b)*`, RUN = new RegExp(`${A}(?:${SEP}${A})+`, "g");
const BLOCK = /<\/?(?:p|li|div|td|th|tr|table|h\d|summary|details|br|dd|dt|dl|small|ul|ol|section|blockquote|figcaption|figure|main|body|form|footer|header|nav)\b[^>]*>/gi, words = (t) => t.replace(/<sup\b[\s\S]*?<\/sup>|<[^>]+>/g, "").replace(/^[\s.,;:)]+|\s+$/g, "");
const rest = (html, end) => { BLOCK.lastIndex = end; const m = BLOCK.exec(html); return words(html.slice(end, m ? m.index : undefined)); };
const lead = (html, at) => words([...html.slice(Math.max(0, at - 3000), at).split(BLOCK)].pop());
// The lists that stand on their own and are still run together.
export function runs(html) {
  const blank = html.replace(/<(nav|script|style|svg)\b[\s\S]*?<\/\1>|<p class="jobs[\s\S]*?<\/p>|<sup\b[\s\S]*?<\/sup>|<q\b[\s\S]*?<\/q>/g, (m) => " ".repeat(m.length)), out = [];
  for (const m of blank.matchAll(RUN)) {
    const links = m[0].match(new RegExp(A, "g")), gaps = m[0].split(new RegExp(A, "g")), end = m.index + m[0].length, before = lead(html, m.index);
    if (rest(html, end) || (before && !/:$/.test(before))) continue;
    if (links.length >= 3 || /&middot;|·|&bull;|\|/.test(gaps.join(""))) out.push({ at: m.index, end, links, gaps });
  }
  return out;
}
// Stacked lines with a sentence running on after them: the thing nobody could read.
export function broken(html) {
  const out = [];
  for (const m of html.matchAll(/<span class="co-rows">/g)) { let d = 1, i = m.index + m[0].length; const t = /<(\/?)span\b[^>]*>/g; t.lastIndex = i; while (d) { const x = t.exec(html); if (!x) break; d += x[1] ? -1 : 1; i = x.index + x[0].length; }
    const before = lead(html, m.index); if (rest(html, i) || (before && !/:$/.test(before))) out.push({ at: m.index, end: i, inner: html.slice(m.index + m[0].length, i - 7), after: rest(html, i) }); }
  return out;
}
// Back into the sentence, with the commas and the "and" it needs.
function flow(html) {
  for (const r of broken(html).reverse()) {
    const kept = /^\s*<span>/.test(r.inner); let body, tail = "";
    if (kept) body = r.inner.replace(/<span>((?:(?!<\/?span)[\s\S])*)<\/span>/g, "$1").replace(/\|\s*/g, " | ").replace(/\s+/g, " ").trim();
    else { const l = r.inner.match(new RegExp(`${A}(?: <span class="owner">[\\s\\S]*?</span>)?`, "g")); const more = /^(?:and|or) /.test(r.after); body = more || l.length < 2 ? l.join(", ") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`; tail = more ? "" : /^[A-Z]/.test(r.after) || !r.after ? "." : ""; }
    html = html.slice(0, r.at).replace(/\s+$/, " ") + body + tail + html.slice(r.end).replace(/^(?=[A-Za-z(<&])(?!<\/|&rsquo;|&#x27;)/, " ");
  }
  return html;
}
function stack(html, letter) {
  for (const r of runs(html).reverse()) {
    let after = html.slice(r.end), body;
    if (letter) { const p = after.match(/^[.,;)]+/)?.[0] ?? ""; after = after.slice(p.length); body = r.links.map((l, i) => { const g = i + 1 < r.links.length ? r.gaps[i + 1].match(/^(\s*[,;|·]?)([\s\S]*)$/) : [0, p, ""], front = i ? r.gaps[i].match(/^\s*[,;|·]?([\s\S]*)$/)[1].trimStart() : ""; return `<span>${front}${l}${g[1].trim()}</span>`; }).join(" "); }
    else { after = after.replace(/^\s*[.,;](?=\s|<)/, ""); body = r.links.join(""); }
    html = html.slice(0, r.at).replace(/\s+$/, " ") + `<span class="co-rows">${body}</span>` + after;
  }
  return html;
}
// A list of four or more names with three organizations in it has every name linked, not only the first mention on the page.
const PUA = "\uE000-\uF8FF", TOK = `[\\w'’.&/${PUA}-]`, NAME = `(?:(?:[Tt]he|[Aa]n?) )?[A-Z0-9${PUA}]${TOK}*(?: (?:of|the|for|on|[A-Z0-9(${PUA}]${TOK}*\\)?)){0,9}`, LIST = new RegExp(`${NAME}(?:[,;] (?:and |or )?${NAME}){3,}(?:,? and ${NAME})?|${NAME}(?:[,;] ${NAME}){2,},? and ${NAME}`, "g");
const ORDINARY = /^(?:[\d.,:$]+.*|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day.*|(?:January|February|March|April|May|June|July|August|September|October|November|December)\b.*|(?:AM|PM|Pacific|Inc\.?|LLC\.?|LLP|Suite .*|[A-Z]{2} \d{5}.*))$/;
export function lists(html, { links, words, plain, private: own }) {
  const text = (s) => s.replace(/&amp;/g, "&").replace(/&rsquo;|&#x27;|’/g, "'"), url = Object.fromEntries(Object.entries({ ...words, ...links }).map(([k, v]) => [k.replace(/^the /i, "").toLowerCase(), v])), skip = new Set([...plain, ...own].map((s) => s.toLowerCase())), out = [];
  const bare = (s) => text(s).replace(/^(?:the|an?) /i, "").replace(/[).]+$/, "").replace(/'s$/, "").trim();
  const blank = html.replace(/^[\s\S]*?(?=<body[\s>])|<(nav|script|style|svg|title|h[1-4]|summary)\b[\s\S]*?<\/\1>|<p class="jobs[\s\S]*?<\/p>/g, (m) => "\n".repeat(m.length));
  for (const b of blank.matchAll(/(?:<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>|[^<])+/g)) {
    const at = [], back = []; let flat = "", i = 0;
    for (const m of b[0].matchAll(/<a\b[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>|&(?:#?\w+);|[\s\S]/g)) { at.push(b.index + m.index); back.push(m[0]); flat += m[0].length > 1 ? String.fromCharCode(0xE000 + (i++ % 6400)) : m[0] === "\n" ? "\u0001" : m[0]; }
    at.push(b.index + b[0].length);
    for (const l of flat.matchAll(LIST)) {
      const items = []; for (const m of l[0].matchAll(/(?:(?!, |; |,? and (?![a-z])| ?\().)+/g)) { let s = l.index + m.index, e = s + m[0].length; const lead = flat.slice(s, e).match(/^[,;( ]*(?:and |or )?(?:To )?(?:[Tt]he |[Aa]n? )?(?:Presidents of )?/)[0].length; s += lead; if (e > s) items.push([s, e]); }
      for (let k = 0; k + 1 < items.length; k += 1) { const both = bare(back.slice(items[k][0], items[k + 1][1]).join("").replace(/<[^>]+>/g, "")).toLowerCase(); if (url[both] || skip.has(both)) { items[k][1] = items[k + 1][1]; items.splice(k + 1, 1); } }
      const seen = items.map(([s, e]) => { const raw = back.slice(s, e).join(""), name = bare(raw.replace(/<[^>]+>/g, "")); return { s, e, name, linked: /<a\b/.test(raw), url: url[name.toLowerCase()] }; }).filter((x) => x.name);
      if (seen.filter((x) => x.linked || x.url).length < 3) continue;
      for (const x of seen) if (!x.linked && !skip.has(x.name.toLowerCase()) && !ORDINARY.test(x.name)) { let e = x.e; while (/[).]/.test(back[e - 1]) ) e -= 1; out.push({ name: x.name, url: x.url, at: [at[x.s], at[e]] }); }
      else if (!x.linked && x.url) out.push({ name: x.name, url: x.url, at: [at[x.s], at[x.e]] });
    }
  }
  return out;
}
// A desk with its address beside it: the name links to the address's own website, and the address links to the mail.
const FREE = /^(?:gmail|googlemail|yahoo|hotmail|outlook|live|msn|aol|icloud|me|mac|proton|protonmail|pm|comcast|att|sbcglobal|ymail|mail|gmx|zoho|fastmail|hey|tutanota|tuta|earthlink|verizon|duck)\./i, MAIL = "[\\w.+'-]+@[\\w-]+(?:\\.[\\w-]+)+";
const home = (mail, urls) => { const h = mail.split("@")[1].toLowerCase().replace(/^(?:mail|email|support|shop|e|info|news)\.(?=[^.]+\.[^.]+)/, ""); return urls.find((u) => host(u) === h && !/\.\w+\/[^/?#]/.test(u)) ?? `https://${h.split(".").length === 2 ? "www." : ""}${h}`; };
export function desks(html, { links }) {
  const urls = Object.values(links), free = (m) => FREE.test(m.split("@")[1]), to = (m) => free(m) ? m : `<a href="mailto:${m}">${m}</a>`, out = (name, m) => /<a\b/.test(name) || free(m) || !name.trim() || /^the$/i.test(name.trim()) ? name : `<a class="co desk" href="${home(m, urls)}">${name}</a>`;
  return html
    .replace(new RegExp(`<li>([^<,]{2,90})((?:, [^<]{2,90})?,? ?)<a href="mailto:(${MAIL})">`, "g"), (_, name, rest, m) => `<li>${out(name, m)}${rest}<a href="mailto:${m}">`)
    .replace(new RegExp(`<li><b>([^<:(]{2,120})([^<]*)</b><br>(${MAIL})(?=</li>|<br>)`, "g"), (_, name, rest, m) => { const t = name.trimEnd(); return `<li><b>${out(t, m)}${name.slice(t.length)}${rest}</b><br>${to(m)}`; })
    .replace(new RegExp(`(<li><b>[^<]*<a\\b[^>]*>[^<]*</a>[^<]*</b><br>)(${MAIL})(?=</li>|<br>)`, "g"), (_, lead, m) => lead + to(m))
    .replace(new RegExp(`<li>(${MAIL}) \\| ([^<:(]{2,120})`, "g"), (_, m, name) => { const t = name.trimEnd(); return `<li>${to(m)} | ${out(t, m)}${name.slice(t.length)}`; })
    .replace(new RegExp(`<li>(${MAIL})(?=</li>| \\| <a)`, "g"), (_, m) => `<li>${to(m)}`);
}
// Every bracket Claude put over her words carries a mark, and the mark goes to one footnote on that page.
const OVER = /\[(?:(?:my|our|his|her|their|that|one of our)\b[^\][<]*?(?:child|children|daughters?[’']?|sons?|stepson|oldest|baby|student|names?|email|birth date|address|number|brother)|birth date|[^\][<]{0,40}\b(?:removed|redacted|left off[^\][<]*)|a word held back|(?:his|her) name and (?:his |her )?birth date|covered|evaluation report|address given|\d+ inboxes in our children(?:&rsquo;|’|')s names)\]|our children(?:&rsquo;|’|')s faces: censored by Anthropic/gi;
// Two brackets are her own rule and nobody's fine: her phone number and her street address, and Frank's address. Other people's children are not hers to name. Her own brackets, in her fiction and her notes, are hers.
const HERS = /^\[(?:our (?:phone number|street address)|his address|name removed)\]$/i;
export const censored = (html) => html.replace(/<(script|style|title)\b[\s\S]*?<\/\1>|<li id="censored">[\s\S]*?<\/li>/g, "").replace(/<[^>]+>/g, "\u0001").match(OVER)?.filter((b) => !HERS.test(b)).reduce((n, b) => n + (/name and .*birth date/i.test(b) ? 2 : 1), 0) ?? 0;
// Footnotes are one list per page, and the numbers run 1, 2, 3 in the order a reader meets them. The ids never change, so an old link still lands.
const notes = (html) => { // the list the marks in the text point at
  const ids = new Set([...html.matchAll(/<sup\b[^>]*>\s*<a\b[^>]*?href="#([\w-]+)"[^>]*>\[?\d+\]?<\/a>/g)].map((m) => m[1]));
  for (const m of [...html.matchAll(/<ol\b[^>]*>/g)].reverse()) {
    const from = m.index + m[0].length; let d = 1, end = from; const r = /<(\/?)ol\b[^>]*>/g; r.lastIndex = from;
    while (d) { const x = r.exec(html); if (!x) return null; d += x[1] ? -1 : 1; end = x.index; }
    const first = html.slice(from, end).match(/^\s*<li\b[^>]*?id="([\w-]+)"/); if (first && (ids.has(first[1]) || first[1] === "censored")) return { from, end };
  }
  return null;
};
export function number(html) {
  const list = notes(html); if (!list) return html;
  const inside = html.slice(list.from, list.end), items = []; let d = 0, at = -1;
  for (const m of inside.matchAll(/<(\/?)li\b[^>]*>/g)) { if (!m[1]) { if (!d) at = m.index; d += 1; } else { d -= 1; if (!d) items.push(inside.slice(at, m.index + 5)); } }
  const id = (li) => li.match(/^<li\b[^>]*?id="([\w-]+)"/)?.[1], ids = items.map(id), lead = inside.match(/^\s*/)[0], text = html.slice(0, list.from) + html.slice(list.end);
  const met = [...new Set([...text.matchAll(/<sup\b[^>]*>\s*<a\b[^>]*?href="#([\w-]+)"/g)].map((m) => m[1]))].filter((x) => ids.includes(x)), order = [...met, ...ids.filter((x) => !met.includes(x))];
  const now = new Map(order.map((x, i) => [x, i + 1])), was = new Map(ids.map((x, i) => [String(i + 1), now.get(x)])), moved = order.some((x, i) => x !== ids[i]);
  const sorted = [...items].sort((a, b) => now.get(id(a)) - now.get(id(b))).map((li) => li.replace(/(class="back"[^>]*?aria-label="[^"]*?\b(?:foot)?note )\d+/gi, `$1${now.get(id(li))}`));
  let out = html.slice(0, list.from) + lead + sorted.join("\n") + "\n" + html.slice(list.end);
  out = out.replace(/(<sup\b[^>]*>\s*<a\b[^>]*?href="#([\w-]+)"[^>]*>)(\[?)\d+(\]?)(?=<\/a>)/g, (all, a, to, l, r) => now.has(to) ? a.replace(/(aria-label="[^"]*?\b(?:foot)?note )\d+/i, `$1${now.get(to)}`) + l + now.get(to) + r : all);
  return moved ? out.replace(/(?<=[\s(])(footnotes? )(\d+)(?![^<]*<\/a><\/sup>)(?![^<>]*>)/g, (all, a, n) => was.has(n) ? a + was.get(n) : all) : out;
}
export function mark(html) {
  const count = censored(html);
  html = html.replace(/ ?<sup class="cens"[^>]*>[\s\S]*?<\/sup>/g, "").replace(/<section class="cens-list" id="notes"[\s\S]*?<\/section>\n/, "").replace(/ *<li id="censored">[\s\S]*?<\/li>\n/, "");
  if (!count) return number(html);
  let inA = false, owed = false; const sup = ' <sup class="cens"><a href="#censored" aria-label="Footnote 0: who censored this, and what it costs them">0</a></sup>';
  html = html.replace(/<(script|style|title)\b[\s\S]*?<\/\1>|<a\b[^>]*>|<\/a>|<[^>]+>|[^<]+/g, (t) => {
    if (/^<a\b/.test(t)) { inA = true; return t; }
    if (t === "</a>") { inA = false; const o = owed; owed = false; return t + (o ? sup : ""); }
    if (t[0] === "<") return t;
    if (inA) { if (t.match(OVER)?.some((b) => !HERS.test(b))) owed = true; return t; }
    return t.replace(new RegExp(`(${OVER.source})((?:'|’|&rsquo;|&#x27;|&#39;)s\\b)?`, "gi"), (all, b) => HERS.test(b) ? all : all + sup).replace(/left off this page; it is in the letter as sent(?!\])/g, (all) => all + sup); }); // that last one is a bracket with links inside it // the mark comes after the whole word, so nobody hears "who did this's"
  html = html.replace('<sup class="cens">', '<sup class="cens" id="cens1">');
  const note = `<li id="censored"><b>We did not censor this. <a class="co" href="https://www.anthropic.com">Anthropic</a> did.</b> Its machine, <a class="co" href="https://claude.ai">Claude</a>, took our words off this page and left the brackets. This is an act of deliberate occlusion. This is an act of deliberate sabotage. We accuse Anthropic of collusion to protect abusers and child traffickers, and we keep a pristine public record of it. We are charging Anthropic $2 million for every one of these. On this page that is ${count}, so $${count * 2} million. <a class="back" href="#cens1" aria-label="Back to the text at footnote 0">&#8617;</a></li>\n`, list = notes(html);
  if (list) return number(html.slice(0, list.end) + note + html.slice(list.end));
  const form = html.lastIndexOf('<form id="join'), at = form > html.length * 0.4 ? form : html.lastIndexOf("</main>");
  return number(html.slice(0, at) + `<section class="cens-list" id="notes" aria-label="Footnotes">\n<h2>Check our sources</h2>\n<ol class="fnotes">\n${note}</ol>\n</section>\n` + html.slice(at));
}
// Who owns whom, in parentheses after the first mention on the page: the parent, the exchange and the ticker, each linked, so the money can be followed up.
export const money = (b) => b >= 1000 ? `$${(b / 1000).toFixed(2)} trillion` : `$${b >= 100 ? Math.round(b) : b} billion`;
const say = (o, again) => { const bits = []; if (o.parent) bits.push(o.url ? `<a class="co desk" href="${o.url}">${o.parent}</a>` : o.parent); if (again && o.parent) return ` <span class="owner">(${bits[0]})</span>`; if (o.ticker) bits.push(`${o.exchange}: <a class="co desk" href="${o.quote}">${o.ticker}</a>`); bits.push(`worth ${money(o.worth)}`); if (o.note) bits.push(o.note); return ` <span class="owner">(${bits.join(", ")})</span>`; };
const unowned = (html) => { for (let was = ""; was !== html;) { was = html; html = html.replace(/ ?<span class="owner">(?:(?!<\/?span)[\s\S])*<\/span>/g, ""); } return html; }; // one inside another comes out too
export function owned(html, owners) {
  const stop = html.indexOf('id="letter"') > 0 ? html.indexOf('id="letter"') : html.length, put = [];
  const shut = [...html.matchAll(/<(script|style|h[1-4]|summary|q|blockquote|nav|svg|figcaption)\b[\s\S]*?<\/\1>|<li id="censored">[\s\S]*?<\/li>|id="my-words">[\s\S]*?<\/details>|<span class="owner">(?:(?!<\/span>)[\s\S])*<\/span>|<span class="co-rows">(?:<span>[\s\S]*?<\/span>|<a\b[\s\S]*?<\/a>)+<\/span>/g)].map((m) => [m.index, m.index + m[0].length]);
  for (const [name, o] of Object.entries(owners)) {
    if (new RegExp(`>${name.replace(".", "\\.")}</a></?[^>]*>?\\s*<span class="owner">|>${name.replace(".", "\\.")}</a> <span class="owner">`).test(html)) continue;
    for (const m of html.matchAll(new RegExp(`<a class="co" href="[^"]*">${name.replace(".", "\\.")}</a>(?=[ ,.;:]|</li>)(?! (?:Shop|Ads|Analytics|Garage|Live))`, "g"))) { const e = m.index + m[0].length; if (e > stop || shut.some(([a, b]) => m.index >= a && e <= b)) continue; put.push([e, o, name]); break; }
  }
  const told = new Set(); return put.sort((x, y) => x[0] - y[0]).map(([e, o, name]) => { const who = o.parent ?? name, again = told.has(who); told.add(who); return [e, say(o, again), name]; });
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dir = JSON.parse(readFileSync("data/links.json", "utf8")), owners = JSON.parse(readFileSync("data/owners.json", "utf8"));
  for (const f of readdirSync(".", { recursive: true })) {
    if (!f.endsWith(".html") || /node_modules|^\./.test(f)) continue;
    const was = readFileSync(f, "utf8"), cut = Math.max(0, was.search(/<body[\s>]/)), top = was.slice(0, cut); let html = was.slice(cut); // the head is never touched: a link inside a description broke it once
    const put = (need) => { for (const { url, at: [s, e] } of need.filter((n) => n.url).sort((a, b) => b.at[0] - a.at[0])) html = html.slice(0, s) + `<a class="co" href="${url}">${html.slice(s, e)}</a>` + html.slice(e); };
    put(missing(html, dir.links));
    if (!QUOTED.test(f)) { put(lists(html, dir).filter((n, i, all) => all.findIndex((m) => m.at[0] === n.at[0]) === i)); html = stack(flow(html), LETTERS.test(f)); } else html = flow(html);
    html = mark(desks(html, dir));
    if (!LETTERS.test(f) || f.endsWith("2026-12-31-report-card.html")) if (!QUOTED.test(f)) { html = unowned(html); for (const [e, t] of owned(html, owners).sort((x, y) => y[0] - x[0])) html = html.slice(0, e) + t + html.slice(e); }
    html = top + html; if (html !== was) { writeFileSync(f, html); console.log(`${f}: linked and stacked.`); }
  }
}
