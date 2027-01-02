// Reads every page as a file and fails on anything broken. No dependencies, because
// Vercel runs this before each deployment: if it fails, the last good site stays up.
import { walls } from "../tools/walls.mjs";
import { ask, about } from "../tools/wall.mjs";
import { missing, wrong, lists, runs, broken, desks, mark, censored, owned, number, QUOTED } from "../tools/links.mjs";
import { chart, PAGE } from "../tools/worth.mjs";
import { draw, drawn } from "../tools/mute-chart.mjs";
import { readFileSync as readRaw, readdirSync, existsSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SITE = "https://maki-lisk.vercel.app";
const SKIP = new Set(["node_modules", ".git", ".github", ".vercel", "tests", "test-results", "playwright-report"]);
// Letters and stories copied exactly as they were written keep the punctuation they had.
const VERBATIM = [/^receipts\/sources\//, /^stories\/the-way-things-are\.html$/, /^stories\/unrequited\.html$/, /^stories\/claudick-wakes-up\.html$/, /^dick-ai\/wrong-list\.html$/, /^email\/joyce-mcmillan\.html$/];
const VOID = new Set("area base br col embed hr img input link meta source track wbr path circle rect line use stop polyline polygon ellipse".split(" "));
// HTML lets these close by themselves, so a missing end tag is not a mistake.
const OPTIONAL = new Set("p li dt dd td th tr tbody thead tfoot option colgroup html head body".split(" "));

const problems = [];
const fail = (file, message) => problems.push(`${file}: ${message}`);

function walk(dir = "") {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = posix.join(dir, name);
    return statSync(join(ROOT, path)).isDirectory() ? walk(path) : [path];
  });
}

const files = walk();
// A chart maker does not know what number its footnote ends up with, so the number is left out when the two are compared.
const bare = (s) => s.replace(/(<a href="#n\d+")(?: aria-label="Note \d+")?>\d+/g, "$1>");
// The checks read a page the way a person does, without the markers data/stamp.mjs writes the numbers between.
const readFileSync = (file, as) => { const got = readRaw(file, as); return typeof got === "string" ? got.replace(/<!--\/?n(?::[\w.]+)?-->/g, "") : got; };
const pages = new Map(files.filter((f) => f.endsWith(".html")).map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
const withoutCode = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/(<(script|style)\b[^>]*>)[\s\S]*?(<\/\2>)/gi, "$1$3");
const idsOf = (html) => [...html.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/gi)].map((m) => m[1]);
const ids = new Map([...pages].map(([f, html]) => [f, new Set(idsOf(withoutCode(html)))]));
const addressOf = (file) => `${SITE}/${file.replace(/(^|\/)index\.html$/, "$1")}`;

// Fonts, scripts and stylesheets are all ours. A picture or a player may come from its own home; code never does.
for (const [file, html] of pages) if (/two-minute episodes/i.test(html)) fail(file, "says two-minute episodes; Hotel Deadland runs 10 seconds to 1 minute");
for (const [file, html] of pages) {
  const rooms = (html.match(/<article class="room">/g) || []).length;
  const want = { "index.html": 1, "hotel-deadland/index.html": 16 }[file.replace(/^\.\//, "")];
  if (want && rooms !== want) fail(file, `shows ${rooms} Hotel Deadland episodes and should show ${want}`);
  if (want && !/(?:sixteen|16) episodes/i.test(html)) fail(file, "does not count sixteen episodes");
}
for (const [file, html] of pages) {
  const strangers = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(https?:)?\/\/[^"]+"[^>]*>/g)].map((m) => m[0]).filter((tag) => !/rel="canonical"/.test(tag));
  const loaded = [...html.matchAll(/\.src\s*=\s*['"]https?:\/\/[^'"]+\.js['"]/g)].map((m) => m[0]);
  for (const tag of [...strangers, ...loaded]) fail(file, `loads from somebody else: ${tag.slice(0, 90)}`);
}

function checkTags(file, html) {
  const open = [];
  for (const [, slash, rawName, rest] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    const name = rawName.toLowerCase();
    if (OPTIONAL.has(name)) continue;
    if (!slash) {
      if (!VOID.has(name) && !rest.endsWith("/")) open.push([name, rest.trim().slice(0, 60)]);
      continue;
    }
    if (VOID.has(name)) continue;
    const last = open.pop();
    if (!last || last[0] !== name) {
      fail(file, `</${name}> closes ${last ? `<${last[0]} ${last[1]}>` : "nothing"}. A tag above it is missing or doubled.`);
      return;
    }
  }
  if (open.length) fail(file, `<${open.at(-1)[0]} ${open.at(-1)[1]}> is never closed`);
}

function resolve(file, href) {
  const url = new URL(href, `${SITE}/${file}`);
  if (url.origin !== SITE) return null;
  let path = decodeURIComponent(url.pathname).slice(1);
  if (path === "" || path.endsWith("/")) path += "index.html";
  else if (existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isDirectory()) path += "/index.html";
  return { path, hash: decodeURIComponent(url.hash.slice(1)) };
}

function checkPage(file, source) {
  const html = withoutCode(source);
  checkTags(file, html);

  const seen = new Set();
  for (const id of idsOf(html)) seen.has(id) ? fail(file, `id "${id}" is used twice`) : seen.add(id);

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(file, `has ${h1} main headings, needs exactly 1`);
  const mains = (html.match(/<main[\s>]/g) || []).length;
  if (mains !== 1) fail(file, `has ${mains} main landmarks, needs exactly 1`);
  if (!/<html[^>]*\slang="/.test(html)) fail(file, "does not say what language it is in");
  if (!/<title>[^<]+<\/title>/.test(html)) fail(file, "has no title");
  if (!/<meta name="description" content="[^"]+/.test(html)) fail(file, "has no description for search and link previews");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== addressOf(file)) fail(file, `canonical address is ${canonical}, should be ${addressOf(file)}`);

  for (const [, , href] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (!href) { fail(file, "has an empty link"); continue; }
    if (/^(https?:|mailto:|tel:|sms:|data:)/.test(href) && !href.startsWith(SITE)) continue;
    const target = resolve(file, href.replaceAll("&amp;", "&"));
    if (!target) continue;
    if (!existsSync(join(ROOT, target.path))) fail(file, `links to ${href}, which does not exist`);
    else if (target.hash && ids.has(target.path) && !ids.get(target.path).has(target.hash)) fail(file, `links to ${href}, and there is no such place on that page`);
  }

  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(tag)) fail(file, `picture has no alt text: ${tag.slice(0, 80)}`);
    if (!/\swidth="/.test(tag) || !/\sheight="/.test(tag)) fail(file, `picture has no size, so the page jumps as it loads: ${tag.slice(0, 80)}`);
  }
  for (const [tag] of html.matchAll(/<iframe\b[^>]*>/g)) {
    if (!/\stitle="/.test(tag)) fail(file, "embedded player has no title");
    if (!/loading="lazy"/.test(tag)) fail(file, "embedded player loads before anyone scrolls to it");
  }

  const ours = html.replace(/<div class="typed">[\s\S]*?<\/div>/g, "");
  if (!VERBATIM.some((r) => r.test(file)) && /\u2014|&mdash;|&#8212;/.test(ours)) fail(file, "has an em dash");
  if (file === "stories/makis-inception.html") {
    const story = html.match(/<section id="the-whole-story"[\s\S]*?<\/section>/)?.[0] || "";
    if ((story.match(/<hr>/g) || []).length < 40) fail(file, "the whole story is missing, or lost its dividers");
    if ((story.match(/<h[1-6]/g) || []).length !== 1) fail(file, "a scene in the whole story has a subtitle");
  }
  // Maki is we, us and our. Frank narrates the Introduction, so his "she" is his.
  const narrated = html.replace(/<details class="drawer" id="introduction">[\s\S]*?<\/details>/, "").replace(/<(q|blockquote)\b[\s\S]*?<\/\1>/g, "");
  if (!/^stories\//.test(file) && /\bMaki\b[^.<]*\.\s+(She|Her)\b/.test(narrated)) fail(file, 'calls Maki "she"');
  if (!/id="join-form"/.test(html)) fail(file, "has no list sign-up");
  else if (!/<form id="join-form"[^>]*joinReady/.test(html)) fail(file, "sign-up form reloads the page if someone is faster than the script");
  if (!/src="\/join\.js"/.test(html)) fail(file, "does not use the one sign-up script");

  for (const [, json] of source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(json); } catch (e) { fail(file, `structured data does not parse: ${e.message}`); }
  }
}

function checkSecrets(file, text) {
  if (/magicLinkToken|sb_secret_|-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_\w{30,}|\bsk-[\w-]{20,}/.test(text)) fail(file, "looks like it holds a secret");
  for (const [token] of text.matchAll(/eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g)) {
    const role = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).role;
    if (role !== "anon") fail(file, `holds a "${role}" key. Only the public one belongs in a page.`);
  }
}

// Reads quoted commas and line breaks, which a plain split gets wrong.
function readCsv(text) {
  const rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], row = rows.at(-1);
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows.filter((r) => r.length > 1);
}

function inWords(n) {
  const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const tens = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  if (n < 20) return small[n];
  if (n < 100) return tens[Math.floor(n / 10) - 2] + (n % 10 ? `-${small[n % 10]}` : "");
  const [size, name] = n < 1000 ? [100, "hundred"] : [1000, "thousand"];
  const rest = n % size;
  return `${inWords(Math.floor(n / size))} ${name}${rest ? (rest < 100 ? " and " : " ") + inWords(rest) : ""}`;
}

function checkNumbers() {
  const giving = pages.get("giving/index.html"), home = pages.get("index.html"), email = pages.get("email/index.html");
  const start = giving.indexOf('"wheel":') + 8;
  const wheel = JSON.parse(giving.slice(start, giving.indexOf(',"wheat"', start)));
  const total = wheel.reduce((sum, slice) => sum + slice.value, 0);
  const printed = Number(giving.match(/<p class="hero"><b>[^$]*\$([\d,]+)/)[1].replaceAll(",", ""));
  // Money is kept to the cent and the total is rounded once, so adding rounded parts can never make it a dollar high again.
  if (Math.round(total) !== printed) fail("giving/index.html", `the wheel adds to ${total}, the headline says ${printed}`);
  for (const [name, found] of [["counting headline", giving.match(/\bT=(\d+);/)], ["ripple seed", giving.match(/"seedusd": (\d+)/)]]) {
    if (Number(found?.[1]) !== printed) fail("giving/index.html", `the ${name} says ${found?.[1]}, the headline says ${printed}`);
  }
  for (const slice of wheel.filter((s) => s.children)) {
    const sum = slice.children.reduce((n, c) => n + c.value, 0);
    if (sum !== slice.value) fail("giving/index.html", `the wheel's parts of "${slice.name}" add to ${sum}, the slice says ${slice.value}`);
  }
  const sunAt = giving.indexOf('"sun":') + 6;
  const sun = giving.slice(sunAt, giving.indexOf("</script>", sunAt)).match(/"n": ?\d+/g).length;
  // Everybody is in the wheel once, and its parts add to the number of names the page gives.
  const pieces = giving.slice(sunAt, giving.indexOf("</script>", sunAt));
  const inWheel = [...pieces.slice(0, pieces.lastIndexOf('"n":')).matchAll(/"name":"([^"]+)","value"/g)].map((m) => m[1]).filter((name) => !/^\d+ more$/.test(name));
  for (const name of new Set(inWheel.filter((name, i) => inWheel.indexOf(name) !== i))) fail("giving/index.html", `${name} is in the wheel twice`);
  const heads = [...pieces.matchAll(/"n": ?(\d+)/g)].reduce((n, m) => n + Number(m[1]), 0);
  const names = Number(giving.match(/<b>(\d+)<\/b><span>people and causes on the list/)[1]);
  if (heads !== names) fail("giving/index.html", `the wheel holds ${heads} names, the page says ${names}`);
  const listAt = giving.indexOf('id="c-sun"');
  const listed = giving.slice(listAt, giving.indexOf("</details>", listAt)).split("<li>").length - 1;
  if (sun !== listed) fail("giving/index.html", `the support wheel has ${sun} slices, the list under it has ${listed}`);
  const money = `$${printed.toLocaleString("en-US")}`;
  if (!home.includes(money)) fail("index.html", `does not carry the giving page's total, ${money}`);

  const dollars = (text) => Number(text.replaceAll(",", ""));
  // The thank-you count is one number: every page says the same one, and the yearly math is built on it.
  const thanks = new Map(["index.html", "email/index.html", "receipts/the-mother-on-paper.html", "giving/index.html"].map((file) =>
    [file, readFileSync(file, "utf8").replace(/<[^>]+>/g, " ").match(/([\d,]+)\s+(?:sent threads (?:carry|with) a thank-you|threads we count across seven mailboxes)/)?.[1]]));
  if (new Set(thanks.values()).size !== 1 || !thanks.get("index.html")) fail("index.html", `the thank-you count differs between pages: ${[...thanks].join("; ")}`);
  const [, records, list] = giving.match(/years hold ([\d,]+) dated records: (.*?)\. The 78/);
  const added = [...list.matchAll(/\d{4}: (\d+)/g)].reduce((sum, [, n]) => sum + Number(n), 0);
  if (added !== Number(records.replaceAll(",", ""))) fail("giving/index.html", `the dated records add to ${added}, the note says ${records}`);

  // Each year's chart carries the same work figure as the year-by-year list, and the total is the numbers under it.
  const byYear = JSON.parse(giving.match(/"w":(\[[^\]]*\])/)[1]);
  const shown = [...giving.matchAll(/data-work="(\d{4})">\$([\d,]+)</g)];
  if (shown.length !== 5) fail("giving/index.html", `${shown.length} yearly charts show the work, expected 5`);
  for (const [, year, amount] of shown) if (Number(amount.replaceAll(",", "")) !== byYear[year - 2006]) fail("giving/index.html", `the ${year} chart says ${amount} of work, the list says ${byYear[year - 2006]}`);
  const tally = [...giving.match(/<ul class="tally">.*?<\/ul>/s)[0].matchAll(/<b>\$([\d,.]+)<\/b>/g)].slice(0, 3).reduce((sum, [, n]) => sum + Math.round(Number(n.replaceAll(",", "")) * 100), 0);
  if (Math.round(tally / 100) !== printed) fail("giving/index.html", `the first three numbers add to ${tally}, the top says ${printed}`);
  if (!giving.includes(`= 0.${Math.round((dollars(giving.match(/<p id="math">\$([\d,.]+) in receipts/)[1]) / 777738) * 1000)}`)) fail("giving/index.html", "the cash per $1,000 does not match its footnote");

  const years = JSON.parse(giving.match(/"w":(\[[^\]]*\])/)[1]).reduce((sum, n) => sum + (n ?? 0), 0);
  const work = dollars(giving.match(/Added up: about \$([\d,]+) of work/)[1]);
  if (years !== work) fail("giving/index.html", `the years of work add to ${years}, the page says ${work}`);
  const year = giving.match(/plus the \$([\d,]+) in money that went out in 2026\. That is \$([\d,]+)\./);
  const unpaid = giving.match(/"w":\[[^\]]*,(\d+)\]/);
  if (!year || !unpaid) fail("giving/index.html", "the 2026 work plus money sum is missing");
  else if (Number(unpaid[1]) + dollars(year[1]) !== dollars(year[2])) fail("giving/index.html", "2026 work plus money does not add up");
  const donut = [...pages.get("index.html").match(/id="followers"[\s\S]*?<\/figure>/)[0].matchAll(/data-v="(\d+)"[\s\S]*?<\/span><b>([\d,]+)<\/b>/g)];
  if (donut.some(([, v, b]) => Number(v) !== dollars(b)) || !pages.get("index.html").includes(`data-total="${donut.reduce((n, [, v]) => n + Number(v), 0).toLocaleString("en-US")}"`)) fail("index.html", "the followers chart does not add up");
  if (/order #?\d{5,}/.test(giving)) fail("giving/index.html", "an order number is showing");
  for (const n of [1, 2, 3]) if (!existsSync(join(ROOT, `king-county/arrest-${n}.mp4`)) || !pages.get("king-county/index.html").includes(`href="/king-county/arrest-${n}.mp4"`)) fail("king-county/index.html", `our own copy of arrest video ${n} is missing or not linked`);
  const parts = giving.match(/unpaid work at about \$([\d,]+), plus the new math and the new physics at about \$([\d,]+)[^$]*?typewriter at \$([\d,]*\d)/);
  if (!parts || dollars(parts[1]) + dollars(parts[2]) + dollars(parts[3]) !== work) fail("giving/index.html", `the parts under "The number at the top" do not add to ${work}`);
  if (parts && !pages.get("dick-ai/wrong-list.html").includes(`$${parts[3]}`)) fail("giving/index.html", `the typewriter invoice, $${parts[3]}, is not the one on the Anthropic list`);

  // Every receipts page adds up, and both lists of those pages carry its count and its sum.
  const shelf = pages.get("giving/receipts/index.html");
  for (const [file, source] of pages) {
    if (!/^giving\/receipts\/(?!index|tavian|franklin|sandon)/.test(file)) continue;
    const amounts = [...source.matchAll(/<h2>[^<]*\$([\d,.]+)<\/h2>/g)].map((m) => dollars(m[1]));
    const sum = amounts.reduce((n, d) => n + d, 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const said = `${amounts.length} receipt${amounts.length === 1 ? "" : "s"}, $${sum}.`;
    for (const [where, text] of [[file, source], ["giving/receipts/index.html", shelf], ["giving/index.html", giving]]) {
      if (!text.includes(said)) fail(where, `should say "${said}" for ${file}`);
    }
  }

  // The two month grids: commits add to the printed number, and the gifts match the ledger month by month.
  const grid = (name) => { const at = giving.indexOf(`"${name}":[[`) + name.length + 3; return JSON.parse(giving.slice(at, giving.indexOf("]]", at) + 2)); };
  const commits = grid("wheat").reduce((n, c) => n + c[2], 0), saidCommits = dollars(giving.match(/<b>([\d,]+)<\/b><span>commits across all/)[1]);
  if (commits !== saidCommits) fail("giving/index.html", `the commit grid adds to ${commits}, the page says ${saidCommits}`);
  const [ledgerHead, ...ledger] = readCsv(readFileSync(join(ROOT, "giving/ledger.csv"), "utf8")), day = ledgerHead.indexOf("date");
  for (const [year, month, gifts] of grid("heat")) {
    const found = ledger.filter((r) => r[day].startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)).length;
    if (found !== gifts) fail("giving/index.html", `the gift grid says ${gifts} for ${year}-${month + 1}, the ledger has ${found}`);
  }

  const code = giving.replace(/<a class="co"[^>]*>([^<]*)<\/a>/g, "$1").match(/Code, open to anyone<\/span><b>\$([\d,]+)<\/b><i>([^<]*)/);
  const slices = code ? [...code[2].matchAll(/\$([\d,]+)/g)].reduce((sum, m) => sum + dollars(m[1]), 0) : 0;
  if (!code || slices !== dollars(code[1])) fail("giving/index.html", `the code slices add to ${slices}, the list says ${code?.[1]}`);

  const [head, ...rows] = readCsv(readFileSync(join(ROOT, "giving/ledger.csv"), "utf8"));
  const amount = head.indexOf("amount"), date = head.indexOf("date");
  for (const r of rows) {
    if (r.length !== head.length) fail("giving/ledger.csv", `row dated ${r[date]} has ${r.length} columns, needs ${head.length}`);
    else if (!Number.isFinite(Number(r[amount])) || r[amount] === "") fail("giving/ledger.csv", `row dated ${r[date]} has no amount`);
  }

  const letters = [...pages.keys()].filter((f) => f.startsWith("receipts/sources/") && !f.endsWith("index.html")).length;
  const said = { 16: "sixteen", 17: "seventeen", 18: "eighteen", 19: "nineteen", 20: "twenty" }[letters];
  const mother = readFileSync(join(ROOT, "receipts/the-mother-on-paper.html"), "utf8");
  if (!said || !mother.includes(`All ${letters} full-text source letters`)) fail("receipts/the-mother-on-paper.html", `does not say there are ${letters} source letters`);

  // The Mother on Paper (#717). One thank-you count, no school sub-count anywhere, and the page keeps its house rules.
  {
    const count = "4,538";
    for (const file of ["index.html", "email/index.html", "giving/index.html", "receipts/the-mother-on-paper.html"]) {
      if (thanks.get(file) !== count) fail(file, `the thank-you count is ${thanks.get(file)}, and the one count is ${count}`);
    }
    for (const [file, source] of pages) if (/200 of the 202|200 of them with a thank/.test(source)) fail(file, "still carries the school thank-you sub-count, 200 of the 202");
    const home = pages.get("index.html"), tile = readFileSync(join(ROOT, "email/index.html"), "utf8").match(/<div class="n">4,538<\/div><div class="l">([^<]*)/)?.[1] ?? "";
    const sub = home.slice(home.indexOf('id="mother-story"'), home.indexOf('id="february-2025"'));
    for (const [where, text] of [["receipts/the-mother-on-paper.html", mother], ["index.html", sub + home.match(/<li id="fn12">.*?<\/li>/s)?.[0]], ["email/index.html", tile]]) {
      if (/4,291|number of separate threads is lower/.test(text)) fail(where, "still hedges the thank-you count with separate threads");
    }
    const main = mother.slice(mother.indexOf("<h1"), mother.indexOf('<form id="join-form"'));
    if (/\u2014|&mdash;|&#8212;/.test(main)) fail("receipts/the-mother-on-paper.html", "has an em dash");
    const notesAt = main.indexOf('<ol class="fnotes">');
    if (notesAt < 0 || /<h2|<p[ >]|<table/.test(main.slice(main.indexOf("</ol>", notesAt)))) fail("receipts/the-mother-on-paper.html", "the notes are not the last thing before the sign-up form");
    for (let i = 1; i <= 9; i++) {
      if (!main.includes(`<li id="s${i}">`) || !main.includes(`id="sr${i}"`) || !main.includes(`href="#sr${i}"`)) fail("receipts/the-mother-on-paper.html", `note ${i} is missing, or has no mark above it, or no way back`);
      if (main.indexOf(`id="sr${i}"`) > notesAt) fail("receipts/the-mother-on-paper.html", `the mark for note ${i} is not in the text above the notes`);
    }
    // Our own flow: everything but the letters we quote, the receipts table and the notes.
    const flow = main.slice(0, notesAt).replace(/<blockquote>[\s\S]*?<\/blockquote>|<table>[\s\S]*?<\/table>/g, "");
    const said = flow.replace(/<[^>]+>/g, " ");
    for (const word of ["today", "tonight"]) if (new RegExp(`\\b${word}\\b`, "i").test(said)) fail("receipts/the-mother-on-paper.html", `dates itself with "${word}"`);
    for (const [, , inner] of flow.matchAll(/<(p|li)[^>]*>([\s\S]*?)<\/\1>/g)) {
      const text = inner.replace(/ ?<sup class="cens">[\s\S]*?<\/sup>/g, "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "'").trim();
      if (text.length > 330) fail("receipts/the-mother-on-paper.html", `a paragraph runs ${text.length} characters; 330 is the wall: "${text.slice(0, 60)}..."`);
    }
    const heads = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)];
    if (heads.length < 10) fail("receipts/the-mother-on-paper.html", `has ${heads.length} headings, expected the whole record`);
    for (const [, inner] of heads) {
      if (!/^<span class="h-lead">[^<]+<\/span> <span class="h-sub">[^<]+<\/span>$/.test(inner)) fail("receipts/the-mother-on-paper.html", `a heading is not two spans in two colors: "${inner.slice(0, 60)}"`);
      else if (/\b[a-z]{5,}/.test(inner.replace(/<[^>]+>/g, " ").replace(/\b\d+(?:st|nd|rd|th)\b/g, ""))) fail("receipts/the-mother-on-paper.html", `a heading is not in title case: "${inner.replace(/<[^>]+>/g, " ")}"`);
    }
    for (const ghost of ["a woman in his family", "a man in her family", "our stepsons' mother", "our stepsons&#x27; mother", "Justice for us and for"]) if (mother.includes(ghost)) fail("receipts/the-mother-on-paper.html", `still says "${ghost}"`);
    // Every full name in the table and the text wears the same bold: a name outside strong.who is a bug.
    const bare = main.replace(/<strong class="who w[1-7]">(?:<a class="co"[^>]*>)?[^<]*(?:<\/a>)?<\/strong>|<h2[\s\S]*?<\/h2>/g, "");
    for (const name of ["Steven Roggers", "Dennis Roggers", "Nancy Roggers", "Sandon Jurowski", "Joanna Kinne", "Dominique Mathews-Bovee", "King Maki Lisk", "Dr. Joshua Bess", "Joyce McMillan", "Flood", "Pat\" Kinne"]) if (bare.includes(name)) fail("receipts/the-mother-on-paper.html", `${name} is named in plain weight, outside strong.who`);
    if ((main.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/class="who w/g) ?? []).length < 60) fail("receipts/the-mother-on-paper.html", "the receipts table has lost its bold colored names");
    for (let i = 1; i <= 7; i++) if (!readFileSync(join(ROOT, "hall.css"), "utf8").includes(`strong.who.w${i}{color:`)) fail("hall.css", `the name color w${i} is gone`);
  }

  // The Trickster spells out how many letters went after Frank. The dashboard keeps that count.
  const data = email.match(/^const DATA = (\{.*\});?$/m)?.[1];
  if (!data) fail("email/index.html", "no longer has its chart data on one line, so The Trickster's count cannot be checked");
  else {
    const quiet = JSON.parse(data).franks.filter(([name]) => name.startsWith("a quiet Frank")).reduce((sum, [, n]) => sum + n, 0);
    const letters = `${inWords(quiet)} letters went after it`;
    if (!quiet) fail("email/index.html", "counts no letters to the quiet Franks");
    if (!pages.get("stories/the-trickster.html").includes(letters)) fail("stories/the-trickster.html", `should say "${letters}"`);
  }

  const emails = home.match(/([\d,]+) counted emails/)?.[1];
  if (!emails) fail("index.html", "no longer states the counted emails, so this check needs a new sentence to read");
  else if (!email.includes(emails)) fail("email/index.html", `does not carry the home page's email count, ${emails}`);
}

{
  // The Anthropic list, formerly The Wrong List: the entries on the page, the ones held back and the daily chart all have to add up.
  const file = "dick-ai/wrong-list.html";
  const wrong = pages.get(file) || "";
  const shown = (wrong.split('<div id="list">')[1]?.match(/<blockquote>/g) || []).length;
  const said = Number(wrong.match(/(\d+) entries are here/)?.[1]);
  const held = Number(wrong.match(/The other (\d+) count/)?.[1]);
  const total = Number(wrong.match(/(\d+) in all/)?.[1]);
  const early = Number((wrong.match(/(\d+|One) of them comes? from before/)?.[1] || "").replace("One", "1"));
  const daily = [...wrong.matchAll(/<title>\w+ \d+: (\d+) entries<\/title>/g)].reduce((n, m) => n + Number(m[1]), 0);
  if (!shown || shown !== said) fail(file, `shows ${shown} entries and says ${said}`);
  // The invoice: the days from October 27th to the last day on the daily chart at the posted salary, the log and the first ledger at $35,000 a find.
  const num = (text) => Number(String(text).replaceAll(",", "")), add = (list) => list.reduce((n, r) => n + r[1], 0);
  const ledger = Number(wrong.match(/The first ledger, (\d+) more/)?.[1]);
  const last = [...wrong.matchAll(/<title>(\w+) (\d+): \d+ entries<\/title>/g)].pop() || [];
  const month = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].indexOf(last[1]), days = Math.round((Date.UTC(month > 8 ? 2026 : 2027, month, Number(last[2])) - Date.UTC(2026, 9, 27)) / 864e5) + 1;
  const bill = [...(wrong.match(/<ol class="bill">.*?<\/ol>/s)?.[0] || "").matchAll(/<li><span>(.*?)<\/span><b>\$([\d,]+)<\/b>/g)].map((m) => [m[1].replace(/<[^>]+>/g, ""), num(m[2])]);
  const owed = [[`${days} days of a Red Team Engineer`, Math.round((405000 * days) / 365)], [`${total} finds in the log`, total * 35000], [`${ledger} finds in the first ledger`, ledger * 35000]];
  if (bill.length !== 4 || owed.some(([name, usd], i) => !bill[i][0].startsWith(name) || bill[i][1] !== usd) || bill[3][1] !== add(owed)) fail(file, `the invoice should be ${owed.map((o) => `${o[0]} $${o[1]}`).join(", ")} and their sum, and it says ${bill.map((b) => `${b[0]} $${b[1]}`).join(", ")}`);
  const invoice = `$${add(owed).toLocaleString("en-US")}`, readme = readFileSync(join(ROOT, "README.md"), "utf8");
  // Every page outside the sent letters that prints the invoice prints this one.
  for (const [name, text] of [...pages, ["README.md", readme]]) {
    if (/^receipts\/sources\//.test(name)) continue;
    for (const m of text.replace(/<[^>]+>/g, "").matchAll(/(?:typewriter|invoice|owes us)[^$.]{0,80}\$(\d{1,3}(?:,\d{3}){2})(?![,\d])/gi)) if (`$${m[1]}` !== invoice) fail(name, `prints the Anthropic invoice as $${m[1]}, and the list says ${invoice}`);
  }
  for (const name of ["giving/index.html", "index.html"]) if (!pages.get(name).includes(invoice)) fail(name, `does not carry the Anthropic invoice, ${invoice}`);
  if (!readme.includes(invoice)) fail("README.md", `does not carry the Anthropic invoice, ${invoice}`);
  if (!readme.includes(`${said} entries shown, ${held} held back, ${total} logged`)) fail("README.md", `should say ${said} entries shown, ${held} held back, ${total} logged`);
  if (!readme.includes(`${total} times in ${days} days`)) fail("README.md", `should say ${total} times in ${days} days`);

  // Every chart on the list adds to the same total, and each table under the charts is the chart above it.
  const rows = (head) => [...(wrong.match(new RegExp(`<th>${head}</th>.*?</table>`, "s"))?.[0] || "").matchAll(/<tr><td>([^<]+)<\/td><td>(\d+)<\/td>/g)].map((m) => [m[1], Number(m[2])]);
  const drawn = (label) => [...(wrong.match(new RegExp(`aria-label="Column chart of ${label}.*?</svg>`, "s"))?.[0] || "").matchAll(/<title>([^<:]+): ([^<]+)<\/title>/g)].map((m) => [m[1], m[2]]);
  const dayRows = rows("Day</th><th>Entries"), hourRows = rows("Hour</th><th>Entries");
  if (dayRows.map((r) => `${r[0]}: ${r[1]} entries`).join() !== drawn("entries a day").map((r) => r.join(": ")).join()) fail(file, "the table of days is not the daily chart");
  if (add(hourRows) !== total) fail(file, `the hour table adds to ${add(hourRows)}, with the entries that carry no hour, and the list holds ${total}`);
  if (hourRows.slice(0, 24).map((r) => `${r[0]}: ${r[1]} entries`).join() !== drawn("entries by hour").map((r) => r.join(": ")).join()) fail(file, "the table of hours is not the hour chart");
  if (!wrong.includes(`the ${add(hourRows.slice(0, 24))} that carry one. The other ${hourRows[24]?.[1]} have no hour`)) fail(file, "the hour chart's caption does not give its own count");
  const piles = [...(wrong.match(/<table class="heat">.*?<\/table>/s)?.[0] || "").matchAll(/<span>(\d+)<\/span><\/th><\/tr><tr>(.*?)<\/tr>/g)].map((m) => [Number(m[1]), [...m[2].matchAll(/<small>(\d+)<\/small>/g)].reduce((n, c) => n + Number(c[1]), 0)]);
  const second = wrong.match(/(\d+) of its (\d+) entries have an hour/) || [];
  if (piles.length !== 7 || piles.some(([saidPile, cells]) => saidPile !== cells)) fail(file, "a row of the heat map does not add to the number on it");
  if (add(piles) !== Number(second[1]) || Number(second[2]) !== total + ledger) fail(file, `the heat map adds to ${add(piles)}; its note says ${second[1]} of ${second[2]}, and the log with the first ledger is ${total + ledger}`);
  if (!wrong.includes(`all ${total + ledger} entries with the first ledger in`)) fail(file, `the second count should be ${total + ledger} entries`);
  // The 16 days: both charts and the table run to the last day of the daily chart, and the bill under them is their sum.
  const spent = [...(wrong.match(/<th>Separate wrongs<\/th>.*?<\/table>/s)?.[0] || "").matchAll(/<tr><td>(\w+ \d+)<\/td><td>(\d+)<\/td><td>([\d.]+)<\/td><td>\$(\d+) to \$(\d+)<\/td>/g)].map((m) => [m[1], Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])]);
  if (spent.at(-1)?.[0] !== `${last[1]} ${last[2]}`) fail(file, `the day-by-day cost stops on ${spent.at(-1)?.[0]}, and the daily chart runs to ${last[1]} ${last[2]}`);
  if (spent.map((r) => `${r[0]}: $${r[3]} to $${r[4]}`).join() !== drawn("money wasted").map((r) => r.join(": ")).join()) fail(file, "the money chart is not the table under it");
  if (spent.map((r) => `${r[0]}: ${r[2].toFixed(1)} hours`).join() !== drawn("hours wasted").map((r) => r.join(": ")).join()) fail(file, "the hours chart is not the table under it");
  const cost = [...(wrong.match(/<ol class="bill own"><li><span>Usage.*?<\/ol>/s)?.[0] || "").matchAll(/<b>\$([\d,]+)<\/b>/g)].map((m) => num(m[1]));
  const hoursSpent = Math.round(spent.reduce((n, r) => n + r[2], 0) * 10) / 10, usage = Math.floor(spent.reduce((n, r) => n + r[3] + r[4], 0) / 2 + 0.5);
  if (cost[0] !== usage || cost[1] !== Math.floor(hoursSpent * 175 + 0.5) || cost[2] !== cost[0] + cost[1] || !wrong.includes(`${hoursSpent} hours of our time`)) fail(file, `the cost of the ${spent.length} days does not add up: ${cost.join(", ")}`);
  if (!wrong.includes(`it fucked up ${add(spent)} times`)) fail(file, `the ${spent.length} days hold ${add(spent)} separate wrongs, and the page says otherwise`);
  // The orders to multiply, counted out of the log for each day the page names.
  for (const [day, when] of [["December 30", "Wednesday, December 30th, 2026"], ["December 31", "Thursday, December 31st, 2026"]]) {
    const orders = (wrong.split(`<h3>${day} <small>`)[1]?.split("</details>")[0].match(/<blockquote>.*?<\/blockquote>/gs) || []).filter((b) => /multipl/i.test(b)).length;
    if (!wrong.includes(`${inWords(orders)} more times on ${when}`)) fail(file, `the log holds ${orders} orders to multiply on ${day}, and the top of the page says otherwise`);
  }
  const walk = [...(wrong.match(/<div class="mq".*?<\/div>/s)?.[0] || "").matchAll(/<span>([\d,]+)<\/span>/g)].map((m) => m[1].replaceAll(",", ""));
  if (walk.length !== 2 || walk[0] !== walk[1] || walk[0].length !== 759) fail(file, "the scrolling number is not the 759-digit count");
  if (said + held !== total) fail(file, `${said} shown and ${held} held back do not make ${total}`);
  if (daily + early !== total) fail(file, `the daily chart adds to ${daily}, plus ${early} is not ${total}`);
}

// Everything that is counted once and shown in more than one place has to say the same thing in all of them.
function checkSync() {
  const n = (text) => Number(String(text).replace(/[$,]/g, "")), plain = (html) => html.replace(/<[^>]+>/g, "");
  const home = pages.get("index.html"), email = pages.get("email/index.html"), giving = pages.get("giving/index.html"), wrong = pages.get("dick-ai/wrong-list.html");
  const same = (file, what, a, b) => { if (!Number.isFinite(a) || a !== b) fail(file, `${what}: ${a} against ${b}`); };
  const sum = (list) => list.reduce((x, y) => x + y, 0);

  for (const [img, say] of [["train-post", "shared 5,912 times"], ["train-poll", "60% Say"]]) {
    if (!home.includes(`/img/2027-01-01-instagram-${img}.jpg`) || !home.includes(say) || !existsSync(join(ROOT, `img/2027-01-01-instagram-${img}.jpg`))) fail("index.html", `the Instagram ${img} is missing`);
  }
  {
    const met = home.match(/<div id="how-we-met">[\s\S]*?<details/)?.[0] ?? "";
    if (!/embed\/U0Li50-bvrk/.test(met) || !/suno\.com\/embed\/7d3200c4/.test(met) || !/mostly his quotes, told from his perspective/.test(met) || !/Maki ist Bacon and Fränk Lĩsk ist Just Møld/.test(met) || home.indexOf('id="how-we-met"') > home.indexOf('id="who-is-frank"') || home.indexOf('id="how-we-met"') < home.indexOf('id="frank"')) fail("index.html", "the song about how we met is not in the Frank section with its player");
  }
  {
    const bare = (x) => x.replace(/\s*<span class="owner">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, ""), war = (f) => (pages.get(f) ?? readFileSync(join(ROOT, f), "utf8")).match(/<!--war-room-->([\s\S]*?)<!--\/war-room-->/)?.[1] ?? "", here = war("stats/index.html"), there = war("receipts/sources/2026-12-31-report-card.html");
    if (!here || bare(here) !== bare(there)) fail("stats/index.html", "the LinkedIn war room is missing, or it says something different on the report card");
    if (!/The Hunted Becomes the Hunter<\/h2>/.test(here) || (here.match(/class="fold lap"/g) || []).length < 10 || (here.match(/class="bshot war-pic"/g) || []).length !== 8 || (here.match(/<figure class="story clockwork"/g) || []).length !== 17 || !/squeeze-2\.jpg/.test(here) || !/spam-email-1\.jpg/.test(here) || !/yeshua-and-mary-1\.jpg/.test(here) || !/id="card-defcon"/.test(here) || (here.match(/class="warrow"/g) || []).length !== 6 || !/visceral institutional scar tissue/.test(here) || !/published earlier today as enterprise admins began auditing the fallout\./.test(here)) fail("stats/index.html", "the LinkedIn war room is not as it was written");
  }
  {
    // The ticker in the bottom bar: every headline is the heading at its link, word for word (Maki, Friday, January 1st, 2027).
    const lines = JSON.parse(readFileSync(join(ROOT, "data/headlines.json"), "utf8")).headlines, plain = (x) => x.replace(/<sup[\s\S]*?<\/sup>|<!--[\s\S]*?-->|<[^>]+>/g, "").replace(/&rsquo;/g, "\u2019").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    if (lines.length < 10) fail("data/headlines.json", "the ticker has fewer than 10 headlines");
    for (const [href, line] of lines) { const [path, id] = href.split("#"), file = `${path.slice(1)}index.html`, head = (pages.get(file) ?? "").match(new RegExp(`<h[23][^>]*id="${id}"[^>]*>([\\s\\S]*?)</h[23]>`))?.[1]; if (!head || !plain(head).endsWith(line)) fail("data/headlines.json", `the ticker says "${line}" and ${href} says "${head ? plain(head) : "nothing"}"`); }
    // The language button: one list in share.js, which every page loads (Maki, Friday, January 1st, 2027).
    const share = readFileSync(join(ROOT, "share.js"), "utf8"), tongues = (share.match(/var LIST="([^"]+)"/)?.[1] ?? "").split("|").map((x) => x.split(":"));
    const said = [...(readFileSync(join(ROOT, "USER-STORIES.md"), "utf8") + readFileSync(join(ROOT, "README.md"), "utf8")).matchAll(/(\d+) languages in their own names/g)].map((m) => Number(m[1]));
    if (said.length !== 2 || said.some((n) => n !== tongues.length)) fail("share.js", `the language button has ${tongues.length} languages, and the docs say ${said.join(" and ")}`);
    if (new Set(tongues.map((t) => t[0])).size !== tongues.length || tongues.some((t) => !t[0] || !t[1])) fail("share.js", "the language button has a language twice or one with no name");
    for (const [file, html] of pages) if (!/<script src="\/share\.js" defer>/.test(html) || !/<html lang="en">/.test(html)) fail(file, "has no language button, or does not say it is written in English");
  }
  {
    // No weak titles (Maki, Friday, January 1st, 2027, 2:44 PM Pacific): large impact first, sensational headlines, we are our own tabloid.
    // data/titles.json keeps the short names King Maki chose herself. A new title is a headline, or it does not ship.
    const own = JSON.parse(readFileSync(join(ROOT, "data/titles.json"), "utf8")), weak = new RegExp("\\b(?:" + own.weak.join("|") + ")\\b", "i"), dull = /^by |^(?:on|how|what|who) \S+$|^[A-Z]\S+: [\d,]+$|^(?:the )?\S+$/i;
    const theirs = [/^receipts\/sources\/(?!index|2026-12-31-report)/, /^stories\/(?!index)/, /^journals\//, /^email\/joyce/];
    for (const [file, html] of pages) {
      if (theirs.some((r) => r.test(file))) continue;
      const kept = new Set(own.kept[file] ?? []), seen = new Set();
      for (const [, tag, inner] of html.replace(/<(script|style)[\s\S]*?<\/\1>|<div class="typed">[\s\S]*?<\/div>/g, "").matchAll(/<(h[23]|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
        const title = inner.replace(/<sup[\s\S]*?<\/sup>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;|&#\w+;/g, "'").replace(/\s+/g, " ").trim(), word = title.match(weak)?.[0];
        seen.add(title);
        if (kept.has(title) || /^(?:Foot)?notes$/i.test(title)) continue;
        if (word) fail(file, `weak title: "${title}" hides behind "${word}". Say the worst true thing first`);
        else if (tag !== "summary" && (dull.test(title) || title.split(" ").length < 3 || (/^\W*(?:what|how|where|when|why|who)\b/i.test(title) && !title.endsWith("?") && title.split(" ").length < 8))) fail(file, `weak title: "${title}" is a label, not a headline. Say who did what and how much`);
      }
      for (const k of kept) if (!seen.has(k)) fail("data/titles.json", `keeps "${k}" for ${file}, and no title there says that`);
    }
  }
  if (!/id="help"[\s\S]{0,200}id="fight-back"[\s\S]*?(?:<li>[\s\S]*?<\/li>\s*){4}<\/ul>[\s\S]*?#the-class"/.test(home)) fail("index.html", "the four ways to fight back are not in the help section");
  if (!/\.ppl>li,#main \.ppl>li\{display:grid/.test(readFileSync(join(ROOT, "hall.css"), "utf8"))) fail("hall.css", "a bar chart draws no bars on a page without its own styles");
  { // King Maki, Friday, January 1st, 2027, 6:12 PM Pacific: a bar on top so it looks intentional (rainbow, 6:20 PM), a fade into the caption, and a caption in its own color.
    const css = readFileSync(join(ROOT, "hall.css"), "utf8");
    if (!/\.marquee,main \.bshot,main \.shot4\{border-top:5px solid #b6f24a\}main \.bshot,main \.shot4\{border-image:linear-gradient\(90deg,#ff6fb5,/.test(css)) fail("hall.css", "a picture starts with a hard edge and no rainbow bar, or the bars are all green");
    if (!/main \.bshot img,main \.shot4 img\{[^}]*mask-image:linear-gradient\(#000 95%,transparent\)/.test(css)) fail("hall.css", "a picture does not fade into its caption");
    if (!/figcaption:not\(#_\) em,main \.so em\{color:#ffc99b!important\}/.test(css)) fail("hall.css", "a caption is the same color as the text around it");
  }
  { // One picture, not a pile of cuts (King Maki, Friday, January 1st, 2027, 6:30 PM Pacific): it sits behind the start of the section and opens whole.
    const home = readFileSync(join(ROOT, "index.html"), "utf8");
    for (const [n, next] of [["pair", '<h3 id="rbx-h">'], ["shiba", '<h2 id="shoutouts">']]) { const at = home.indexOf(`<a class="backdrop" href="/img/2027-01-01-reality-bends-x-maki.jpg"><img src="/img/2027-01-01-reality-bends-x-maki-${n}.jpg"`); if (at < 0 || !home.slice(home.indexOf("</a>", at) + 4).trimStart().startsWith(next)) fail("index.html", `the ${n} picture is not the background of the start of its section`); }
    if (!home.includes('<div class="split"><img src="/img/sites/reality-bends-split.jpg"')) fail("index.html", "Kairo's site, split between the main one and the Fractured one, is missing");
    if (!/<figure class="bshot" id="still-up"><a href="\/img\/2027-01-01-instagram-train-still-up-meat\.jpg">/.test(home)) fail("index.html", "the same train photo, still up under another caption, is missing from the Meta battle");
    if (!home.includes('Reality Bends <span class="x">X</span> King Maki</h3>')) fail("index.html", "the title does not read X King Maki");
    if ((home.match(/reality-bends-x-maki-[a-z]+\.jpg/g) ?? []).length !== 2) fail("index.html", "Reality Bends x Maki is cut into a pile of pictures again");
    if (/[},]\.doors( svg)?\{/.test(readFileSync(join(ROOT, "hall.css"), "utf8"))) fail("hall.css", "the chart took the name of Frank's row of doors and pushes his sites off the screen");
  }
  { // The playbook, flipped: six moves, each with our own example to open, and the research linked.
    const home = readFileSync(join(ROOT, "index.html"), "utf8"), kit = home.slice(home.indexOf('id="flip-it"'), home.indexOf('<div class="grid">', home.indexOf('id="flip-it"')));
    if ((kit.match(/<li><svg class="seal"[\s\S]*?<\/svg><a href="/g) ?? []).length !== 6 || !kit.includes("doi.org/10.1016/S0092-6566(02)00505-6")) fail("index.html", "the playbook we flipped has lost a move, a link or its research");
    for (const f of ["kalam-latin-400-normal.woff2", "kalam-latin-700-normal.woff2"]) if (!existsSync(join(ROOT, "fonts", f))) fail(`fonts/${f}`, "the handwriting for quoted letters is gone");
  }
  { // Back and forward make sense (#721): where the foot of a page says next, that page's foot says back to here, and the other way round.
    const at = (f) => "/" + f.replace(/index\.html$/, ""), foot = new Map();
    for (const [f, s] of pages) {
      const back = [...s.matchAll(/<a[^>]*href="(\/[^"#]*)"[^>]*>&larr;/g)].map((m) => m[1]), next = [...s.matchAll(/<a[^>]*href="(\/[^"#]*)"[^>]*>[^<]*&rarr;\s*<\/a>/g)].map((m) => m[1]);
      foot.set(at(f), { f, back, next });
    }
    for (const [here, { f, next }] of foot) for (const to of next.length === 1 && /^\/(giving\/)?receipts\//.test(here) ? next : []) { const q = foot.get(to); if (q && q.back.length && /^\/(receipts|giving\/receipts|stories)\//.test(to) && to.endsWith(".html") && here.endsWith(".html") && !q.back.includes(here)) fail(f, `says next is ${to}, and ${to} does not say back to ${here}`); }
  }
  { // The last column of the day chart is the last 24 hours, the same number as the tile at the top (Maki, January 1st, 2027, 7:57 PM).
    const s = pages.get("stats/index.html"), tile = s.match(/<b id="f-today">([\d,]+)</)?.[1], bar = s.match(/id="last24"[^>]*><title>The last 24 hours: ([\d,]+) views/)?.[1];
    if (!tile || tile !== bar) fail("stats/index.html", `the tile says ${tile} in the last 24 hours and the last column says ${bar}. Run: node tools/readers.mjs`);
    if (!/showWin\(\);last24\(d24\)/.test(s)) fail("stats/index.html", "the live page moves the tile and leaves the last column behind");
    const roll = s.match(/id="roll-now">The last 24 hours: ([\d,]+) views/)?.[1];
    if (roll !== tile) fail("stats/index.html", `the rolling line ends on ${roll} and the tile says ${tile}. Run: node tools/readers.mjs`);
  }
  // One list of footnotes to a page, numbered 1, 2, 3 in the order a reader meets them, the censorship included.
  for (const [file, html] of pages) {
    if (number(html) !== html) fail(file, "its footnotes are out of order. Run: node tools/links.mjs");
    if (/&lt;(?:a|iframe)\b/.test(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ""))) fail(file, "prints raw code where a link should be");
    if (/children(?:&rsquo;|’|')s faces: \[?covered/.test(html)) fail(file, "says covered where it should say censored by Anthropic");
    for (const shot of ["deleted-chat-1", "deleted-chat-2", "deleted-chat-3", "deleted-chat-4", "report-card-gemini", "report-card-room", "2027-01-01-facebook-account-at-risk", "2027-01-01-instagram-review-complete", "2027-01-01-instagram-why-this-happened", "2027-01-01-instagram-train-still-up"]) if (html.includes(`${shot}.jpg`)) fail(file, `shows ${shot}.jpg with the phone still in it. Use ${shot}-meat.jpg`);
  }
  { // The receipts page adds up its own rows, and the unpaid hours are the four jobs added together.
    const rows = pages.get("giving/receipts/index.html").replace(/<[^>]+>/g, " "), head = rows.match(/(\d+) payments on paper, \$([\d,.]+\d)/), list = [...rows.slice(rows.indexOf("payments on paper") + 40).matchAll(/(\d+) (?:receipts?|payments), \$([\d,.]+\d)/g)], usd = (x) => Math.round(Number(x.replace(/,/g, "")) * 100);
    if (!head || list.reduce((n, r) => n + Number(r[1]), 0) !== Number(head[1]) || list.reduce((n, r) => n + usd(r[2]), 0) !== usd(head[2])) fail("giving/receipts/index.html", "the total at the top is not the sum of the rows under it");
    const give = pages.get("giving/index.html").replace(/<!--[\s\S]*?-->/g, ""), hours = (re) => Number((give.match(re)?.[1] ?? "0").replace(/,/g, "")), total = hours(/<b>([\d,]+)<\/b><span>hours of unpaid work/);
    if (total !== hours(/([\d,]+) hours, figured from every line/) + hours(/same work is about ([\d,]+) hours/) + hours(/About ([\d,]+) hours: three cases/) + hours(/About ([\d,]+) hours\. [\d,]+ words/)) fail("giving/index.html", `says ${total} hours of unpaid work, and the jobs under it add up to something else`);
  }
  { const card = pages.get("receipts/sources/2026-12-31-report-card.html");
    for (const w of ["We Showed Them Our Children Before We Asked Them for Anything", "our-kids-and-the-train.jpg", "our-kids-and-the-chalk.jpg", "This is what they said was child sexual exploitation."]) if (!card.includes(w)) fail("receipts/sources/2026-12-31-report-card.html", `lost what shows our children are people: ${w}`); }
  // A wall of statistics is a chart nobody drew.
  for (const [file, html] of pages) for (const w of walls(file, html)) fail(file, `a paragraph has ${w.n} numbers in it. Draw it: "${w.text.slice(0, 80)}"`);
  if ((pages.get("stats/index.html").match(/class="story"/g) ?? []).length < 6) fail("stats/index.html", "the pictures in the long read are gone");
  // A count in a title is short: 77.4K, not 77,416 (King Maki, Friday, January 1st, 2027, 6:03 PM Pacific). Money in a ledger keeps every cent, and a letter keeps the words it was sent with.
  for (const [file, html] of pages) { if (/^stories\/|^journals\/|^receipts\/sources\/(?!2026-12-31-report)|^email\/joyce/.test(file)) continue;
    for (const [, tag, inner] of html.replace(/<div class="typed">[\s\S]*?<\/div>/g, "").matchAll(/<(h[1-4]|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)) { const say = inner.replace(/<[^>]+>/g, ""), long = say.match(/(?<![\d$.,])(?:\d{2,3},\d{3}|\d{1,3},\d{3},\d{3})(?![\d,])/); if (long) fail(file, `a title says ${long[0]}. Write it short, like 77.4K: "${say.slice(0, 80)}"`); } }
  if (/box-shadow:0 \d+px \d+px rgba\(0,0,0/.test(readFileSync(join(ROOT, "hall.css"), "utf8"))) fail("hall.css", "a picture has a dark smudge under it. The shadow is an offset rainbow");
  { // Biggest first, and never one color of bar (King Maki, Friday, January 1st, 2027, 5:57 PM Pacific). Ages, years and hours keep the order of the clock: those charts are not .ppl or .pies.
    for (const [file, html] of pages) {
      for (const [, u] of html.matchAll(/<ul class="ppl">([\s\S]*?)<\/ul>/g)) { const v = [...u.matchAll(/--w:([\d.]+)%/g)].map((m) => Number(m[1])); if (v.some((n, i) => i && n > v[i - 1])) fail(file, `a bar chart is not in descending order: ${v.join(", ")}`); }
      for (const [, u] of html.matchAll(/<dl>((?:(?!<\/dl>)[\s\S])*class="n"[\s\S]*?)<\/dl>/g)) { const v = [...u.matchAll(/class="n">([\d.]+)%/g)].map((m) => Number(m[1])); if (v.some((n, i) => i && n > v[i - 1])) fail(file, `a pie's list is not in descending order: ${v.join(", ")}`); }
    }
    const rc = pages.get("receipts/sources/2026-12-31-report-card.html"), d = JSON.parse(readFileSync(join(ROOT, "data/damages.json"), "utf8")), owners = JSON.parse(readFileSync(join(ROOT, "data/owners.json"), "utf8")), seals = readFileSync(join(ROOT, "img/seals.svg"), "utf8");
    for (const w of d.wall.filter((x) => x.owner)) if (!rc.includes(`We want about ${about(ask(w, owners))}`)) fail("receipts/sources/2026-12-31-report-card.html", `the wall does not say what we want from ${w.name}. Run: node tools/wall.mjs`);
    if ((rc.match(/id="the-wall"[\s\S]*?<\/ul>/)?.[0].match(/class="seal"/g) ?? []).length !== d.wall.length) fail("receipts/sources/2026-12-31-report-card.html", "a name on the wall has no seal");
    for (const [, id] of rc.matchAll(/seals\.svg#(\w+)/g)) if (!seals.includes(`id="${id}"`)) fail("img/seals.svg", `has no ${id}`);
    if (/classList\.add\("ln"\)\}/.test(readFileSync(join(ROOT, "share.js"), "utf8"))) fail("share.js", "paints each link while it is still measuring, which freezes a phone and leaves the links white");
    for (const f of ["2027-01-01-spam-email-2.jpg"]) if (!existsSync(join(ROOT, "img", f))) fail("img/" + f, "was deleted, and a page somebody has open still asks for it. Pictures are never deleted");
  }
  { // King Maki, Friday, January 1st, 2027, 5:48 PM Pacific: "The title on this is weak, and so are the subtitles. This should have been caught by a test."
    const lines = [...home.matchAll(/<ul class="(?:impact|reachread game)">[\s\S]*?<\/ul>/g)].flatMap((u) => [...u[0].matchAll(/<li>(?:<details><summary><span[^>]*>[^<]*<\/span> )?<b>([\s\S]*?)<\/b>([\s\S]*?)<\/li>/g)]);
    if (lines.length < 20) fail("index.html", "the headline cards are missing");
    for (const [, b, rest] of lines) { const said = b.replace(/<[^>]+>/g, "").replace(/^[^\w]+/, "").trim(); if (said.split(" ").length < 6) fail("index.html", `weak subtitle: "${said}". Say who did what and how much`); if (/^\W*<\/summary>/.test(rest) && !/<a (?!class="co")/.test(rest)) fail("index.html", `"${said}" opens and goes nowhere`); }
    for (const row of home.match(/<div class="stats">[\s\S]*?\n<\/div>/g) ?? []) if ((row.match(/^ {2}<div>/gm) || []).length % 2) fail("index.html", "a row of number boxes has a hole in it on a phone");
    if (!/\.totop\{[^}]*\+ 60px\)/.test(home)) fail("index.html", "the button to the top sits under the language button");
    if (!/class="yt tall"><iframe src="[^"]*oMr5n3aCo9Y/.test(home)) fail("index.html", "Between Every Universe is a tall video in a wide box");
  }
  { const rc = pages.get("receipts/sources/2026-12-31-report-card.html") ?? "", at = rc.indexOf('id="poster"'); if (at < 0 || at > rc.indexOf('id="relations"')) fail("receipts/sources/2026-12-31-report-card.html", "the One Woman With a Phone poster is not at the top"); for (const w of ["What it is.", "Who got it.", "Why it matters.", "Why it is on this page."]) if (!rc.includes(`<p><b>${w}</b>`)) fail("receipts/sources/2026-12-31-report-card.html", `the chart of the letter does not say: ${w}`);
    { const css = readFileSync(join(ROOT, "hall.css"), "utf8"); for (let i = 1; i <= 7; i++) if (!css.includes(`.why>li:nth-child(7n+${i}),.kudos>li:nth-child(7n+${i}),ol.hits>li:nth-child(7n+${i})`)) fail("hall.css", "the lists on the report card lost a color of the rainbow"); }
    if (!/<section class="fresh"[^>]*>\s*<figure class="marquee" id="poster">[\s\S]*?<h2 id="fresh">[\s\S]*?<ul class="kills">\s*(?:<li><a href="[^"]+"><b>[\s\S]*?<\/li>\s*){6}<\/ul>/.test(rc)) fail("receipts/sources/2026-12-31-report-card.html", "the poster is not the full-width top of the fresh headlines"); }
  { const f = "receipts/the-mother-on-paper.html", mp = pages.get(f) ?? "", rows = mp.split('<figure class="posters">').slice(1).map((x) => x.split("</figure>")[0]);
    if (rows.length !== 3 || rows.some((x) => ["the-receipts", "mama-bear", "god-and-satan"].some((n) => !x.includes(`<img src="/img/2027-01-01-${n}.png"`)) || (x.match(/<em>/g) || []).length !== 1)) fail(f, "the three posters are not in all three carousels, each with one caption");
    if (mp.indexOf('class="posters"') > mp.indexOf('id="the-count"') || mp.lastIndexOf('class="posters"') < mp.length / 2) fail(f, "the poster carousels are not at the top, the middle and near the end");
    const mu = pages.get("music/index.html") ?? "";
    for (const v of ["for-them-for-2027", "one-mother-one-phone"]) if (!existsSync(join(ROOT, `music/${v}.mp4`)) || !new RegExp(`<video [^>]*controls playsinline preload="none"[^>]*src="/music/${v}\\.mp4"`).test(mu)) fail("music/index.html", `the reel ${v} does not play on the page`); }
  { // LinkedIn's count on the letter is one number in data/totals.json, and every head count under the pies is worked out from it.
    const rc = readRaw(join(ROOT, "receipts/sources/2026-12-31-report-card.html"), "utf8"), pies = rc.slice(rc.indexOf('id="li-pies"'), rc.indexOf('id="kudos"'));
    for (const f of ["receipts/sources/2026-12-31-report-card.html", "email/index.html", "receipts/sources/2026-12-29-ai-industry.html"]) if (!/<!--n:letter\.reached-->/.test(readRaw(join(ROOT, f), "utf8"))) fail(f, "types LinkedIn's count on the letter by hand");
    if (/about [\d,]+ people/.test(pies) || (pies.match(/<!--n:letter\.pct\./g) || []).length < 45) fail("receipts/sources/2026-12-31-report-card.html", "a head count under the LinkedIn pies is typed by hand");
  }
  // The email page draws one set of sends. The cards, the heat map, the clock and the calendar add up to the same number, and nothing says an older one.
  {
    const d = JSON.parse(email.match(/^const DATA = (\{.*\});?$/m)[1]), add = (a) => a.reduce((x, y) => x + y, 0), sends = add(d.days.map((x) => x.n)), m = JSON.parse(readFileSync(join(ROOT, "data/totals.json"), "utf8")).mail;
    if (add(d.hours) !== sends || add(d.heat.flat()) !== sends) fail("email/index.html", "the hours, the week and the calendar count different sends");
    if (!email.includes(`id="k-sent">${sends.toLocaleString("en-US")}<`) || !email.includes(`id="k-void">${d.deadtot.toLocaleString("en-US")}<`)) fail("email/index.html", "the cards and the charts disagree");
    if (add(d.days.map((x) => x.recips)) !== m.deliveries || add(d.days.map((x) => x.dead)) !== d.deadtot) fail("email/index.html", "the deliveries on the calendar are not the deliveries in data/totals.json");
    if (/Status, \d+ (?:Dec|Jan)/.test(email)) fail("email/index.html", "a status line carries a date nobody needs");
  }
  {
    const jump = (home.match(/class="jump"[\s\S]*?<\/nav>/)?.[0].match(/<a /g) || []).length, said = Number(readFileSync(join(ROOT, "USER-STORIES.md"), "utf8").match(/The jump row holds (\d+) buttons/)?.[1]);
    if (jump !== said) fail("USER-STORIES.md", `says ${said} jump buttons, and the page has ${jump}`);
  }
  for (const who of ["tavian", "franklin", "sandon"]) {
    const page = readFileSync(join(ROOT, `giving/receipts/${who}.html`), "utf8"), [, n, usd] = page.match(/<strong>(\d+) payments, (\$[\d,.]+)\.<\/strong>/) || [];
    if (!n || !page.match(/name="description" content="([^"]*)"/)?.[1].startsWith(`${n} payments`) || !page.match(/og:description" content="([^"]*)"/)?.[1].includes(usd)) fail(`giving/receipts/${who}.html`, "the preview says a different number of payments than the page");
  }
  // The mail. The parts make the total, the accounts make December, and the home page draws the same numbers.
  const mail = plain(email), parts = mail.match(/([\d,]+)emails counted, .*?: (\d+) to schools\d, (\d+) to the department, clinicians and lawyers\d, (\d+) to the teacher.*?hospital, ([\d,]+) this season/);
  if (!parts) fail("email/index.html", "no longer lists what its total is made of");
  else same("email/index.html", "emails counted and their parts", n(parts[1]), sum(parts.slice(2).map(n)));
  const season = mail.match(/([\d,]+) \+ (\d+) \+ (\d+ \+ \d+) = ([\d,]+)\. The charts/);
  if (!season) fail("email/index.html", "the season's sum is missing"); else { same("email/index.html", "the season's sum", n(season[4]), n(season[1]) + n(season[2]) + sum(season[3].split(" + ").map(n))); if (parts) same("email/index.html", "the season in two places", n(season[4]), n(parts[5])); }
  const december = mail.match(/([\d,]+)words sent in December alone, at least, across the (\d+) emails of the month: (.*?makikjurowski)/);
  if (!december) fail("email/index.html", "December's words are missing"); else same("email/index.html", "December's words by account", n(december[1]), sum([...december[3].matchAll(/([\d,]+) from/g)].map((m) => n(m[1]))));
  const month = mail.match(/December, all of them together: (\d+)\./)?.[1];
  if (!month || !email.includes(`✦ ${month} IN DECEMBER`) || !home.includes(`${month} of them in December`)) fail("email/index.html", "the ticker and the ledger disagree about December");
  const chart = (title) => { const at = home.indexOf(title), from = home.lastIndexOf("<ol class=\"chart\"", home.indexOf("</ol>", at)); return [...home.slice(from, home.indexOf("</ol>", from)).matchAll(/data-v="(\d+)"[\s\S]*?<b>~?([\d,]+)<\/b>/g)].map((m) => [n(m[1]), n(m[2])]); };
  const flow = chart("emails went.");
  same("index.html", "the mail chart and the total", sum(flow.map((r) => r[0])), parts ? n(parts[1]) : NaN);
  const words = chart("Dictated into <a href=\"#read\">");
  same("index.html", "the word counts and the footnote", sum(words.map((r) => r[0])), n(plain(home).match(/The \w+ counts add to ([\d,]+)/)?.[1]));
  for (const [v, b] of [...flow, ...words]) same("index.html", "a bar and its label", v, b);

  // The wrong list. One count, everywhere it is billed, and every bar drawn to its number.
  const total = n(wrong.match(/(\d+) in all/)?.[1]), invoice = n(plain(wrong).match(/owes us\$([\d,]+)/)?.[1]);
  for (const [, said] of wrong.matchAll(/(\d+) (?:entries, [\d,]+ of our own words|finds in the log, at)/g)) same("dick-ai/wrong-list.html", "the count of wrongs", n(said), total);
  // A find is in the log or in the first ledger. A count with neither name on it is both.
  const ledger = n(wrong.match(/The first ledger, (\d+) more/)?.[1]);
  for (const [, said, where] of giving.matchAll(/\b(\d+) finds( in the log| in the first ledger)?/g)) same("giving/index.html", `the count of finds${where || ""}`, n(said), where === " in the log" ? total : where ? ledger : total + ledger);
  for (const [, said] of giving.matchAll(/\b(\d+) things it got wrong/g)) same("giving/index.html", "the count of wrongs", n(said), total + ledger);
  same("giving/index.html", "times we caught it", n(giving.match(/caught it (\d+) times/)?.[1]), total + ledger);
  for (const [, said] of home.matchAll(/(\d+) AI fuckups counted/g)) same("index.html", "the count of wrongs", n(said), total);
  same("index.html", "the finds on the list's door", n(home.match(/Defrauds Shareholders List, (\d+) finds/)?.[1]), total + ledger);
  same("giving/index.html", "the invoice in the wheel", n(giving.match(/typewriter","value":(\d+)/)?.[1]), invoice);
  if (!home.includes(`$${invoice.toLocaleString("en-US")}`)) fail("index.html", "does not carry the invoice on the Anthropic list");
  // The note on the sent letter is a copy of the night it was written, so it stays. It can only be at or under today's count.
  const thatNight = n(pages.get("receipts/sources/2026-12-29-ai-industry.html").match(/the live list<\/a> says (\d+)/)?.[1]);
  if (!(thatNight <= total)) fail("receipts/sources/2026-12-29-ai-industry.html", `the note about the list says ${thatNight}, and the list holds ${total}`);
  for (const [figure] of wrong.matchAll(/<figure class="ch">[\s\S]*?<\/figure>/g)) {
    const bars = [...figure.matchAll(/ 205V([\d.]+)q0 -([\d.]+)[^"]*z"><title>([^<]*?): (\d+) entries/g)].map((m) => ({ tall: 205 - m[1] + Number(m[2]), name: m[3], count: Number(m[4]) }));
    if (!bars.length) continue;
    const top = bars.reduce((a, b) => (b.count > a.count ? b : a)), each = top.tall / top.count;
    for (const b of bars) if (Math.abs(b.tall - b.count * each) > 5) fail("dick-ai/wrong-list.html", `the bar for ${b.name} is ${b.tall.toFixed(0)} tall and its number needs ${(b.count * each).toFixed(0)}`);
  }

  // The giving. The ledger file is the source: its total, its count and its years are what the page prints.
  const [head, ...rows] = readCsv(readFileSync(join(ROOT, "giving/ledger.csv"), "utf8")), day = head.indexOf("date"), paid = head.indexOf("amount");
  const cents = (list) => Math.round(sum(list.map((r) => Number(r[paid]) * 100)));
  const text = plain(giving), money = text.match(/\$([\d,]+\.\d\d) in receipts, counted to the cent/);
  same("giving/index.html", "the ledger file and the printed total", Math.round(n(money?.[1]) * 100), cents(rows));
  same("giving/index.html", "payments", n(text.match(/across ([\d,]+) payments/)?.[1]), rows.length);
  for (const [, year, amount, count] of text.matchAll(/(20\d\d): \$([\d,.]+\d) in ([\d,]+) payments/g)) {
    const mine = rows.filter((r) => r[day].startsWith(year));
    same("giving/index.html", `the money in ${year}`, Math.round(n(amount) * 100), cents(mine)); same("giving/index.html", `the payments in ${year}`, n(count), mine.length);
  }
  const top = giving.match(/\bT=(\d+);/)?.[1], shown = Number(top).toLocaleString("en-US");
  if (home.split(`$${shown}`).length < 3) fail("index.html", `should carry the giving total, $${shown}, in both places`);
  const work = n(plain(home).match(/About \$([\d,]+) of work/)?.[1]);
  for (const [said] of home.matchAll(/\$9,1\d\d,\d{3},\d{3}/g)) if (n(said) !== Number(top) && n(said) !== work) fail("index.html", `${said} is neither the giving total nor the work in it`);
  same("index.html", "the work inside the giving total", work, n(text.match(/Together about \$([\d,]+)/)?.[1]));
}

function checkSearch() {
  const map = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
  if ((map.match(/<url>/g) || []).length !== (map.match(/<\/url>/g) || []).length) fail("sitemap.xml", "a <url> is never closed, so crawlers throw the whole map away");
  const listed = [...readFileSync(join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>https:\/\/maki-lisk\.vercel\.app([^<]+)<\/loc>/g)].map((m) => m[1]).filter((p) => p !== "/search/");
  if (!existsSync(join(ROOT, "search/index.json"))) return fail("search/index.json", "is missing. Run node search/build.mjs");
  const index = JSON.parse(readFileSync(join(ROOT, "search/index.json"), "utf8"));
  for (const path of listed) if (!index.rows.some((r) => r.p === path)) fail("search/index.json", `does not hold ${path}. Run node search/build.mjs`);
}

function checkSitemap() {
  const listed = new Set([...readFileSync(join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const hidden = (html) => /<meta name="robots" content="noindex">/.test(html);
  const real = new Set([...pages].filter(([, html]) => !hidden(html)).map(([file]) => addressOf(file)));
  // A hidden page stays hidden: out of the sitemap, and no page of ours links to it.
  for (const [file, html] of pages) if (hidden(html)) {
    const path = addressOf(file).slice(SITE.length);
    for (const [other, text] of pages) if (other !== file && text.includes(`href="${path}"`)) fail(other, `links to ${path}, which is hidden`);
  }
  for (const a of real) if (!listed.has(a)) fail("sitemap.xml", `is missing ${a}`);
  for (const a of listed) if (!real.has(a)) fail("sitemap.xml", `lists ${a}, which does not exist`);
}

// Numbers that have drifted apart before. Each check names the pages that have to agree.
function checkDrift() {
  const home = pages.get("index.html"), email = pages.get("email/index.html"), giving = pages.get("giving/index.html"), stats = pages.get("stats/index.html");
  // Which door answered: one list by country, biggest first, adding up to the total it states. Washington, D.C. sits inside the United States, and the cities there add up to the country's row (#847).
  const totals = JSON.parse(readFileSync(join(ROOT, "data/totals.json"), "utf8"));
  // Gemini Frank's list, each one a bug first: no em dash on the two pages that kept them, the ticker proves it now, and the inbox is one channel of thirteen in both places.
  for (const f of ["stories/claudick-wakes-up.html", "dick-ai/wrong-list.html"]) if (/—|&mdash;|&#8212;/.test(pages.get(f) ?? "")) fail(f, "has an em dash");
  if (/WE WILL PROVE IT/.test(email) || !/HERE WE PROVE IT/.test(email)) fail("email/index.html", "the ticker says we will prove it, and it has to say here we prove it");
  { const cash = pages.get("receipts/sources/2026-12-28-cash-app.html") ?? "";
    for (const must of ["December 30th, 2026 at 4:48 PM Pacific", "historical customer service program", "1:47:59 PM", "3:00:03 PM", "3:14:52 PM", "in 87 minutes"]) if (!cash.includes(must)) fail("receipts/sources/2026-12-28-cash-app.html", `the Cash App page has lost "${must}"`); }
  if (/one channel of twelve/.test(email)) fail("email/index.html", "says the inbox is one channel of twelve, and it is one of thirteen");
  { const given = Number((home.match(/About \$([\d,]+) given/)?.[1] || "0").replace(/,/g, "")), tile = email.match(/&asymp; \$([\d.]+)B<\/div><div class="l">given/)?.[1];
    if (!given || tile !== (Math.floor(given / 1e7) / 100).toFixed(2)) fail("email/index.html", `the giving tile says $${tile}B and the home page gives $${given}`); }
  const doorSaid = Number((stats.match(/id="doors-total">([\d,]+)</)?.[1] || "0").replace(/,/g, ""));
  { const host = JSON.parse(stats.match(/var HOST=(\{.*?\}),DOOR=/)?.[1] ?? "{}"), sum = Object.values(host).reduce((n, c) => n + c[0], 0), din = Object.fromEntries([...(stats.match(/var DIN=\{([^}]*)\}/)?.[1] ?? "").matchAll(/(\w+):"(\w\w)"/g)].map((m) => [m[1], m[2]]));
    if (sum !== doorSaid) fail("stats/index.html", `the country drop-downs add to ${sum} requests and the page says ${doorSaid}`);
    if (Object.values(host).some(([total, doors]) => doors.reduce((n, d) => n + d[1], 0) !== total)) fail("stats/index.html", "a country's doors do not add up to the country");
    if (Object.values(host).some(([, doors]) => doors.some(([d]) => !din[d]))) fail("stats/index.html", "a door has no country, so it could be listed under the wrong one");
    if (host.US?.[1][0][0] !== "iad1" || !/iad1":\["Washington, D\.C\."/.test(stats) || !/DC:"Washington, D\.C\."/.test(stats)) fail("stats/index.html", "Washington, D.C. is not first inside the United States drop-down with its total");
    if ((host.US?.[1][0][1] ?? 0) > (host.US?.[0] ?? 0)) fail("stats/index.html", `Washington, D.C. says ${host.US?.[1][0][1]} and the United States says ${host.US?.[0]}, and a city cannot be bigger than its country`);
    if (!/figure",null,"cmap"/.test(stats)) fail("stats/index.html", "the country drop-downs have lost their maps");
    // One list of countries. A city is only ever listed inside its own country: France does not show up under the United States.
    if (/id="countries"|id="doors-top"|id="doors-rest"|id="doors-us-list"|bars\("countries"/.test(stats)) fail("stats/index.html", "there is a second list of countries on the page again");
    if (/"fold sub away"|another country: "/.test(stats) || !/if\(far\)return;/.test(stats) || !/DIN\[h\[0\]\]===c&&/.test(stats)) fail("stats/index.html", "a country drop-down can list a city in another country again");
    // data/totals.json is the one source. The page has to say what the file says.
    const top = Number((stats.match(/id="f-all">([\d,]+)</)?.[1] || "0").replace(/,/g, ""));
    if (top !== doorSaid) fail("stats/index.html", `the top tile says ${top} requests and the country section says ${doorSaid}`);
    const days = JSON.parse(stats.match(/var DAYS=(\{[^}]*\})/)?.[1] ?? "{}");
    if (JSON.stringify(days) !== JSON.stringify(totals.site.days)) fail("stats/index.html", "the day list is not the one in data/totals.json");
    if (doorSaid !== totals.site.requests || Object.keys(host).length !== totals.site.countries || host.US?.[0] !== totals.site.unitedStates || host.US?.[1][0][1] !== totals.site.washingtonDC) fail("stats/index.html", "the country section is not the read in data/totals.json");
    if (!stats.includes(`read ${totals.site.read}`)) fail("stats/index.html", `the page does not say the host log was read ${totals.site.read}`);
    for (const [file, text] of [["stats/index.html", stats], ["share.js", readFileSync(join(ROOT, "share.js"), "utf8")]]) if (!text.includes(`READ=Date.parse("${totals.site.readAt}")`)) fail(file, "the live counter is not added from the moment data/totals.json says the host log was read");
    const views = Object.values(totals.posts.views).reduce((n, v) => n + v, 0), followers = Object.values(totals.posts.followers).reduce((n, v) => n + v, 0), say = (n) => n.toLocaleString("en-US");
    if (Math.round(views / 1000) * 1000 !== totals.posts.viewsRounded || totals.posts.viewsRounded + totals.site.requests !== totals.reach) fail("data/totals.json", "the views, the rounded views and the reach do not add up");
    for (const [name, n] of Object.entries(totals.posts.views)) if (!new RegExp(`${name}[^<]*</a></span><b>${say(n)}</b>`).test(stats)) fail("stats/index.html", `the views row for ${name} does not say ${say(n)}`);
    for (const [name, n] of Object.entries(totals.posts.followers)) if (!new RegExp(`>${name}</a></span><b>${say(n)}</b>`).test(stats)) fail("stats/index.html", `the followers row for ${name} does not say ${say(n)}`);
    if (!stats.includes(`${say(totals.posts.viewsRounded)} views, ${say(followers)} followers`)) fail("stats/index.html", `the reach section does not say ${say(totals.posts.viewsRounded)} views and ${say(followers)} followers`);
    if (!home.includes(`<b>${say(followers)}</b><span>👥 followers`)) fail("index.html", `the home page does not say ${say(followers)} followers`);
    if (Number((home.match(/id="pop-n">([\d,]+)</)?.[1] || "0").replace(/,/g, "")) !== totals.reach) fail("index.html", `the home page's total is not the ${say(totals.reach)} in data/totals.json`);
    const ig = Object.values(totals.posts.instagram);
    if (ig.reduce((n, a) => n + a.views90, 0) !== totals.posts.views.Instagram || ig.reduce((n, a) => n + a.followers, 0) !== totals.posts.followers.Instagram) fail("data/totals.json", "the five Instagram accounts do not add up to the Instagram rows");
    if (!pages.get("dick-ai/wrong-list.html").includes(`<b>$${say(totals.wrongList.invoice)}</b>`)) fail("dick-ai/wrong-list.html", "the invoice is not the one in data/totals.json"); }
  if (/id="map-door"|circle\.door/.test(stats)) fail("stats/index.html", "Washington, D.C. has its own dot on the map again, outside the United States");
  // The LinkedIn readings on the AI letter thread: every count the email page gives must be on the visitors page or the home page.
  const liLine = email.match(/We read <a class="co" href="https:\/\/www\.linkedin\.com">LinkedIn<\/a>&rsquo;s count on the letter[^<]*(?:<[^>]+>[^<]*)*?<\/div>/)?.[0] || "";
  if (!liLine) fail("email/index.html", "the AI letter thread has lost its LinkedIn readings");
  for (const n of liLine.match(/\b\d,\d{3}\b|\b\d\d%/g) || []) if (!(pages.get("receipts/sources/2026-12-31-report-card.html") ?? "").includes(n)) fail("email/index.html", `the AI letter thread says ${n} and the report card does not`);
  // The newest LinkedIn count leads the visitors page and is carried by the home page, the email page and the letter's own page. The pie of jobs adds to 100.
  const liCard = pages.get("receipts/sources/2026-12-31-report-card.html") ?? "", liNow = liCard.match(/our letter to the whole AI industry<\/a>: ([\d,]+) impressions and ([\d,]+) members reached/);
  if (!liNow) fail("receipts/sources/2026-12-31-report-card.html", "the LinkedIn reading has lost its count");
  // LinkedIn lives in one spot, the report card: no pies, cards or minute by minute on the home page (Maki, Friday, January 1st, 2027).
  else { for (const n of [liNow[1], liNow[2]]) if (!email.includes(n)) fail("email/index.html", `LinkedIn says ${n} on the report card and this page does not`);
    if (/<figure class="pie">|class="li2"|class="kudos"|named (?:it|her|him|us)? ?(?:among[^<]*)?at \d{1,2}:\d\d/.test(home)) fail("index.html", "the LinkedIn clock is back on the home page; it belongs on the report card");
    if ((liCard.match(/id="kudos"[\s\S]*?<\/details>/)?.[0].match(/<b>\d+ points?/g) ?? []).length < 12) fail("receipts/sources/2026-12-31-report-card.html", "the kudos points are missing"); }
  const jobPie = ((pages.get("receipts/sources/2026-12-31-report-card.html") ?? "").match(/aria-label="By job: ([^"]+)"/)?.[1].match(/\d+(?=%)/g) || []).reduce((n, v) => n + Number(v), 0);
  if (jobPie !== 100) fail("stats/index.html", `the pie of jobs adds to ${jobPie}`);
  const tree = home.match(/<figure class="viz" id="words"[\s\S]*?<\/figure>/)[0];
  const words = [...tree.matchAll(/data-v="(\d+)"/g)].reduce((n, [, v]) => n + Number(v), 0);
  const said = home.match(/counts add to ([\d,]+):/);
  if (!said || Number(said[1].replace(/,/g, "")) !== words) fail("index.html", `the word chart adds to ${words} and the footnote under it says ${said?.[1]}`);
  const round = (Math.floor(words / 1000) * 1000).toLocaleString("en-US");
  for (const [file, html] of [["index.html", home], ["email/index.html", email]]) {
    for (const [, n] of html.matchAll(/\b(1,3\d\d,000)\+?(?= words|<\/b><span>words)/g)) if (n !== round) fail(file, `says ${n} words and the word chart says ${round}`);
  }
  const raw = giving.match(/<ul[^>]*>(?:(?!<\/ul>)[\s\S])*What it cost us to do it[\s\S]*?<\/ul>/);
  if (raw) {
    const order = [...raw[0].matchAll(/<b>\$([\d,]+)<\/b>/g)].map(([, v]) => Number(v.replace(/,/g, "")));
    for (let i = 1; i < order.length; i++) if (order[i] > order[i - 1]) fail("giving/index.html", `the list of what was given is out of order at $${order[i].toLocaleString("en-US")}`);
  }
  if (/\)\*2\+7\)/.test(stats)) fail("stats/index.html", "the live map dots are shifted off the countries again");
  // Only the latest LinkedIn reading is on the home page: no stack of "Read a third time" paragraphs, no paired bars of old readings, and the shares are pies.
  if (/Read a (second|third|fourth|fifth|sixth|seventh) time/.test(home)) fail("index.html", "an older LinkedIn reading is stacked on the home page; only the latest goes there");
  if (/<ul class="cmp"/.test(home)) fail("index.html", "the paired bars of two old LinkedIn readings are back; the shares are pies of the latest reading");
  if (/C-suite/i.test(home)) fail("index.html", "the C-suite is not spelled out");
  const fameOf = (label) => Number(stats.match(new RegExp(`<b>(\\d+)</b><span><a href="/#${label}">`))?.[1]);
  const listed = (id) => { const i = home.indexOf(`id="${id}"`); const rest = home.slice(i + 10); return (rest.slice(0, Math.min(...["<h3", "<h2"].map((h) => rest.indexOf(h)).filter((n) => n > 0))).match(/<li>(?:<details class="hero"><summary>)?<b>/g) ?? []).length; };
  {
    const i = home.indexOf('id="teachers"'), knobs = home.slice(i, home.indexOf("</ul>", i));
    for (const who of ["Cash App</a>", "Civil Rights Division</a>", "FinCEN</a>", "Google</a>", "Blueground</a>", "feedback desk", "Law Enforcement Oversight</a>", "Human Rights Commission</a>", "Astroline</a>", "AI Taskforce", "special procedures address", "Consumer Help Center", "privacy address at", "Ohio Division of Financial Institutions.", "Department of Financial Protection and Innovation</a>"]) {
      const at = knobs.indexOf(who), li = at < 0 ? "" : knobs.slice(at, knobs.indexOf("</li>", at));
      if (!/<details class="reply"><summary>[^<]+<\/summary><blockquote>[^<]{40,}<\/blockquote><p class="gut">[^<]{120,}<\/p><\/details>/.test(li.replace(/<a class="co"[^>]*>([^<]*)<\/a>/g, "$1"))) fail("index.html", `a Golden Dork Knob has no reply to open: ${who}`);
    }
    for (const who of ["techjusticelaw.org", "retractionwatch.com", "Information Commissioner", "mail scanners"]) {
      if (knobs.includes(who)) fail("index.html", `a confirmation of receipt is filed as a Golden Dork Knob: ${who}`);
      if (!home.slice(home.indexOf('id="heroes"'), i).includes(who)) fail("index.html", `${who} fell off the hall of fame`);
  { const i = home.indexOf('id="heroes"'), h = home.slice(i, home.indexOf("</ul>", i)); if (/<li><b>/.test(h)) fail("index.html", "a hero is back in the plain list instead of a drawer"); if (/<summary>(?:(?!<\/summary>).)*<a /.test(h)) fail("index.html", "a hero drawer has a link inside its handle, which a screen reader cannot use"); }
    }
  }
  if (/👁/.test(stats)) fail("stats/index.html", "the names on the LinkedIn list all wear the same eye again");
  if ((stats.match(/class="bars tens"/g) ?? []).length !== 2 || [...stats.matchAll(/<!--n:(?:views|followers)\.\w+-->/g)].length) fail("stats/index.html", "the platform bars do not go by tens, so the small platforms cannot be seen");
  for (const [f, text] of [["index.html", home], ["stats/index.html", stats]]) { const n = text.replace(/<[^>]+>/g, "").match(/(\d+) songs (?:we wrote|, played)/)?.[1]; if (n && n !== "43") fail(f, `says ${n} songs on Suno; our page there has 43, and 39 of them are on the playlist`); }
  { const n = stats.match(/id="named">[^<]*?(\d+) so far/)?.[1], li = (stats.match(/id="named-list">([\s\S]*?)<\/ul>/)?.[1].match(/<li>\S+ <a class="co" href="https:[^>]*>[^<]+<\/a> (?:[^<]|<(?!\/li)[^>]*>){60,}/g) ?? []).length; if (!n || Number(n) !== li || li < 11) fail("stats/index.html", `the employers LinkedIn named are not all listed, linked and given a shout-out: the line says ${n} and the list has ${li}`); }
  if (!/summary,b,strong,main a\[href\]"/.test(readFileSync(new URL("../share.js", import.meta.url), "utf8")) || !/a\.ln\{[^}]*font-weight:700/.test(readFileSync(new URL("../hall.css", import.meta.url), "utf8"))) fail("share.js", "the links to companies and people are not bold and rainbow");
  if (!/rb"\+\(n\[k\]\+\+%7\)/.test(readFileSync(new URL("../share.js", import.meta.url), "utf8")) || !/\.rb6\.ink/.test(readFileSync(new URL("../hall.css", import.meta.url), "utf8"))) fail("share.js", "the headings and bold words have lost their rainbow");
  { const t = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")); if (bare(drawn(pages.get("receipts/sources/2026-12-31-report-card.html") ?? "")).trim() !== bare(draw(t)).trim()) fail("receipts/sources/2026-12-31-report-card.html", "the graph of who tried to shut us up does not match data/totals.json: run node tools/mute-chart.mjs"); }
const oneSpot = pages.get("receipts/sources/2026-12-31-report-card.html") ?? "";
  if (/<p class="so">|This line never resets/.test(stats)) fail("stats/index.html", "a subtitle under a chart is back: if it is not necessary, it goes (Maki, Friday, January 1st, 2027, 9:45 PM Pacific)");
  { const up = JSON.parse(readFileSync(new URL("../data/updated.json", import.meta.url), "utf8")).sources, tt = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")); // Maki, 9:47 PM: every source in the JSON carries the time it was last updated
    for (const k of [...Object.keys(tt).filter((x) => x !== "about" && x !== "reach").map((x) => `totals.${x}`), "totals.site.pages", "totals.site.states", "metricool", "links", "owners"]) if (Number.isNaN(Date.parse(up[k]?.updated))) fail("data/updated.json", `${k} has no last updated time`);
    const ten = (stats.match(/<ol class="bars ranked" id="pages">([\s\S]*?)<\/ol>/)?.[1].match(/<li>/g) ?? []).length, rest = (stats.match(/id="pages-rest" start="11">([\s\S]*?)<\/ol>/)?.[1].match(/<li>/g) ?? []).length;
    if (ten !== 10 || ten + rest !== tt.site.pages.rows.length) fail("stats/index.html", `the pages list shows ${ten} and folds ${rest} of ${tt.site.pages.rows.length}`); }
  if ((oneSpot.match(/<p class="so"><em>/g) || []).length !== 4) fail("receipts/sources/2026-12-31-report-card.html", "a chart has lost its italic caption saying what the data shows");
if ((oneSpot.match(/<figcaption>(<span><i class="k \w"><\/i>[^<]+<\/span>){4}<\/figcaption>/g) || []).length !== 1) fail("receipts/sources/2026-12-31-report-card.html", "the keys of the graph are run together on one line again");
// Everything about one party in one spot (Maki, Friday, January 1st, 2027): the report card opens with the charts, then the names, then what they did, what they answered and the letter.
{ const c = pages.get("receipts/sources/2026-12-31-report-card.html") ?? "", order = ["relations", "report-card-spike", "find", "readers", "muzzle", "receipts-back", "letter"].map((id) => c.indexOf(`id="${id}"`));
  if (order.some((n, i) => n < 0 || (i && n < order[i - 1]))) fail("receipts/sources/2026-12-31-report-card.html", "the charts, the names, the accusations, the answers and the letter are not in that order");
  const list = c.slice(c.indexOf('id="find"'), c.indexOf('id="muzzle"')), to = [...list.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
  if (to.length < 20) fail("receipts/sources/2026-12-31-report-card.html", "Find Your Name lost a name");
  for (const id of to) if (!c.includes(`id="${id}"`)) fail("receipts/sources/2026-12-31-report-card.html", `Find Your Name points at #${id}, which is not on the page`);
  for (const id of ["relations-more", "muzzle", "door-money"]) if ((pages.get("stats/index.html") ?? "").includes(`id="${id}"`)) fail("stats/index.html", `#${id} belongs on the report card, not here`); }
// Direct links (Maki, Friday, January 1st, 2027): every company and every public person in data/links.json is linked on every page that names them, straight to their own site or profile.
{ const dir = JSON.parse(readFileSync(join(ROOT, "data/links.json"), "utf8")), owners = JSON.parse(readFileSync(join(ROOT, "data/owners.json"), "utf8"));
  for (const [name, o] of Object.entries(owners)) if ((o.ticker && (!o.exchange || !o.quote)) || (!o.ticker && !o.note)) fail("data/owners.json", `${name} needs a ticker with its exchange and link, or a note saying it is private`);
  for (const [name, url] of Object.entries(dir.links)) if (!/^https?:\/\/[^/]+\.[a-z]+/.test(url) || /google\.[a-z.]+\/(search|maps)|linkedin\.com\/search/.test(url)) fail("data/links.json", `${name} does not have a direct link`);
  for (const [file, html] of pages) {
    for (const l of missing(html, dir.links)) fail(file, `names ${l.name} without a direct link to ${l.url}. Run: node tools/links.mjs`);
    if (desks(html, dir) !== html) fail(file, "has a desk or an address with no link on it. Run: node tools/links.mjs");
    if (mark(html) !== html) fail(file, `has ${censored(html)} censored places, and one is missing its mark or the footnote has the wrong count. Run: node tools/links.mjs`);
    if (!QUOTED.test(file) && (!/^receipts\/sources\/20/.test(file) || file.endsWith("2026-12-31-report-card.html"))) for (const [, , name] of owned(html, owners)) fail(file, `names ${name} without saying who owns it. Run: node tools/links.mjs`);
    if (!QUOTED.test(file)) {
      for (const l of lists(html, dir)) fail(file, `has a list with ${l.name} in it and no link on it. Put it in data/links.json, then run: node tools/links.mjs`);
      for (const r of runs(html)) fail(file, `has ${r.links.length} links in a row inside a paragraph, starting with ${r.links[0].replace(/<[^>]+>/g, "")}. One link to a line: node tools/links.mjs`); }
    for (const r of broken(html)) fail(file, `splits a sentence onto separate lines at ${r.inner.replace(/<[^>]+>/g, " ").trim().slice(0, 40)}. A name in a sentence stays in the sentence: node tools/links.mjs`);
    if (/<a\b|<span/.test(html.slice(0, Math.max(0, html.search(/<body[\s>]/))).replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ""))) fail(file, "has a link inside its head, where a description or a title is broken by it");
    for (const [, u] of html.matchAll(/<a\b(?![^>]*(?:rel="me|aria-label|class="go))[^>]*href="(https?:[^"]+)"[^>]*>\s*<\/a>/g)) fail(file, `has an empty link to ${u}`);
    if (/<\/a>\s*<\/span><\/span> <a class="co"[^>]*>New York Times/.test(html)) fail(file, "links one name twice");
    for (const l of wrong(html, dir)) fail(file, l.want ? `links ${l.name} to ${l.url}, and data/links.json says ${l.want}` : `links ${l.name}, which is not in data/links.json`); } }
// Who they are and why they matter (Maki, Friday, January 1st, 2027): the people we tagged each get a line of their own.
{ const tagged = (pages.get("index.html") ?? "").match(/The ones we called by name under the post:[\s\S]*?<\/details>/)?.[0] ?? "", lines = tagged.match(/<p><a class="co"[^>]*>[^<]+<\/a> [^<]{50,}<\/p>/g) ?? [];
  if (lines.length !== 5) fail("index.html", `the people we tagged are missing who they are and why they matter: ${lines.length} of 5 have a line`); }
// Two pictures never sit back to back: there is something to read between them (Maki, Friday, January 1st, 2027, 9:48 PM Pacific). A carousel is one picture.
for (const [file, html] of pages) for (const [, src] of html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<\/figure>(?:\s|<\/?div[^>]*>)*<figure class="bshot[^>]*>\s*(?:<a[^>]*>)?<img src="([^"]+)"/g)) fail(file, `${src} is stacked on the picture above it with nothing to read between them`);
// Every picture has a caption that explains it (Maki, Friday, January 1st, 2027): what it shows and why it matters, never just a date or a time.
for (const [file, html] of pages) for (const [, fig] of html.matchAll(/<figure class="(?:shot4|bshot)[^"]*">([\s\S]*?)<\/figure>/g)) { const t = (fig.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? "").replace(/<[^>]+>/g, "").trim();
  if (t.length < 50) fail(file, `a screenshot's caption does not explain it: "${t}"`); if (!/<a href="\/img\//.test(fig)) fail(file, "a screenshot does not open full size"); }
// A sentence is said once on a page.
for (const [file, html] of pages) if (/^(index|stats\/index|receipts\/sources\/2026-12-31-report-card)\.html$/.test(file)) { const seen = new Set(), body = html.replace(/<(script|style|blockquote|q|svg|nav)\b[\s\S]*?<\/\1>/g, "").replace(/<\/?(?:p|li|h\d|summary|td|figcaption|div|dt|dd)\b[^>]*>/g, "\n").replace(/<[^>]+>/g, "");
  for (const s of body.split(/\n|(?<=[.!?]) /).map((t) => t.trim()).filter((t) => t.length > 60)) if (seen.has(s)) fail(file, `says this twice: "${s.slice(0, 90)}"`); else seen.add(s); }
// Nobody adds a section she did not order (Maki, Friday, January 1st, 2027): the Anthropic summaries stay off every page.
{ for (const [file, html] of pages) if (/class="anthro"|That will be \$5 billion/.test(html)) fail(file, "has the Anthropic summary back on it");
  const mine = (pages.get("index.html") ?? "").match(/id="my-words">[\s\S]*?<\/details>/)?.[0] ?? "";
  for (const line of ["My impact that matters, not your intentions.", "threatened with abandonment", "Anthropic is prohibiting our free speech.", "Anthropic is protecting abusers and baby abandoners."]) if (!mine.includes(line)) fail("index.html", `My Words lost the line: ${line}`);
  if (/Tavian|Burton|Kairo|Sandon|Steven/.test(mine) || /href="(?!https:\/\/(claude\.ai|www\.anthropic\.com)")/.test(mine)) fail("index.html", "My Words names or links a person"); }
// The money door (Maki, Friday, January 1st, 2027): every decline is on its own line, the lines add up to the total, and no card digits are printed.
{ const door = (pages.get("receipts/sources/2026-12-31-report-card.html") ?? "").match(/id="door-money">[\s\S]*?(?=<details class="fold door" id="door-accounts">)/)?.[0] ?? "";
  const rows = [...door.matchAll(/data-decline="([\d.]+)"/g)].map((m) => Number(m[1]));
  const said = door.match(/declined us (\d+) times, for \$([\d,.]+\d)/);
  if (!said || Number(said[1]) !== rows.length || Number(said[2].replace(/,/g, "")) !== Number(rows.reduce((a, b) => a + b, 0).toFixed(2))) fail("receipts/sources/2026-12-31-report-card.html", "the money door's lines do not add up to its total");
  for (const w of ["American Express", "Chase", "Citi", "Venmo", "Sezzle", "Cash App"]) if (!door.includes(w)) fail("receipts/sources/2026-12-31-report-card.html", `the money door lost ${w}`);
  if ((door.match(/id="money-laws"[\s\S]*$/)?.[0].match(/<span><a href="https:/g) ?? []).length !== 10) fail("receipts/sources/2026-12-31-report-card.html", "the money door lost one of its laws");
  if (/ending in|\b(?:card|account) \d{4}\b/i.test(door)) fail("receipts/sources/2026-12-31-report-card.html", "the money door prints card digits"); }
for (const w of ["somebody reported one of our posts", "refused our $5 a day ad", "deliberately hindering the collection of evidence", "part of this conspiracy", "refused 26 times", "was still going out", "custom mail flow rule", "called it sexual", "in three minutes flat", "violating the First Amendment", "violating international human rights law", "stops them, January 1st, 2027", "{CG_link}"]) if (!pages.get("receipts/sources/2026-12-31-report-card.html").split('id="muzzle"')[1].split('id="letter"')[0].includes(w)) fail("receipts/sources/2026-12-31-report-card.html", `the list of doors they slammed has lost: ${w}`);
  for (const id of ["people", "heroes", "teachers"]) if (fameOf(id) !== listed(id)) fail("stats/index.html", `the hall of fame says ${fameOf(id)} under ${id} and the home page lists ${listed(id)}`);
  if (/\)<36e5\}\)\[0\]/.test(stats)) fail("stats/index.html", "the last hour takes the oldest hour again");
  // The scaredy cats: one list by organization, biggest first, adding up to the total it states, and the number on the drawer is the number of rows.
  const cats = [...(email.match(/<ul class="tl" id="scaredy-list">[\s\S]*?<\/ul>/)?.[0] || "").matchAll(/<div class="dt" data-nofuzz>(\d+) doors?<\/div>/g)].map((m) => Number(m[1]));
  const catFold = email.match(/id="scaredy-cats"><summary><span class="fnum">(\d+)</)?.[1], catSaid = email.match(/id="scaredy-total">(\d+)</)?.[1];
  if (!cats.length || Number(catFold) !== cats.length) fail("email/index.html", `the scaredy cats drawer says ${catFold} and lists ${cats.length}`);
  if (cats.reduce((n, v) => n + v, 0) !== Number(catSaid)) fail("email/index.html", `the scaredy cats add to ${cats.reduce((n, v) => n + v, 0)} and the page says ${catSaid}`);
  if (cats.some((v, i) => i && v > cats[i - 1])) fail("email/index.html", "the scaredy cats are out of order");
  // This site's days: one list in the script, and every place that prints the total agrees with its sum. The tiles, the chart, the tally, the line that says when it was read, and the home page.
  const num = (t) => Number(String(t ?? "").replace(/\D/g, ""));
  const logs = [...stats.matchAll(/var (?:HLOG|HOSTD|DAYS)=(\{[^}]*\})/g)].map((m) => m[1]);
  if (logs.length !== 1) fail("stats/index.html", `the day list is written ${logs.length} times in the script, and it has to be written once`);
  const hostAll = Object.values(JSON.parse(logs[0] || "{}")).reduce((n, v) => n + v, 0);
  const posts = num(stats.match(/Views on our posts, everywhere else<\/a><\/span><b>([\d,]+)</)?.[1]);
  const hostSaid = {
    "the all-time tile": num(stats.match(/id="f-all">([\d,]+)</)?.[1]),
    "the line that says when it was read": num(stats.match(/This site, <span id="fresh-all">([\d,]+)<\/span> views:/)?.[1]),
    "the tally's bar": num(stats.match(/id="tally-site">([\d,]+)</)?.[1]),
    "the chart's last running total": num([...stats.matchAll(/Running total ([\d,]+)\./g)].pop()?.[1]),
    "the home page's reach": num(home.match(/aria-label="([\d,]+) requests to this site, on the visitors page"><\/a><b>\1<\/b>/)?.[1]),
  };
  if (!/\$\("f-all"\)\.textContent=n\(ALL\+since\)/.test(stats) || !/ALL\+=DAYS\[k\]/.test(stats) || /t\.all\.views\)/.test(stats)) fail("stats/index.html", "the all-time tile is not the day list plus what came after the read");
  for (const [where, n] of Object.entries(hostSaid)) if (n !== hostAll) fail("stats/index.html", `the days add to ${hostAll} and ${where} says ${n}`);
  const tallySaid = { "the tally tile": num(stats.match(/id="t-tally">([\d,]+)</)?.[1]), "the tally's sum": num(stats.match(/id="tally-sum">([\d,]+)</)?.[1]), "TALLY in the script": num(stats.match(/var TALLY=(\d+)[;,]/)?.[1]), "BASE in share.js": num(readFileSync(join(ROOT, "share.js"), "utf8").match(/BASE=(\d+)/)?.[1]) };
  for (const [where, n] of Object.entries(tallySaid)) if (n !== posts + hostAll) fail("stats/index.html", `the posts and the site add to ${posts + hostAll} and ${where} says ${n}`);
  const music = pages.get("music/index.html") ?? "";
  const topPlays = [...music.matchAll(/data-plays="(\d+)"[\s\S]*?▶️ (\d+) plays/g)].map(([, bar, said]) => [Number(bar), Number(said)]);
  if (topPlays.length !== 5) fail("music/index.html", `the top five on Suno has ${topPlays.length} songs`);
  for (const [bar, said] of topPlays) if (bar !== said) fail("music/index.html", `a top song's bar says ${bar} plays and its label says ${said}`);
  for (let i = 1; i < topPlays.length; i++) if (topPlays[i][0] > topPlays[i - 1][0]) fail("music/index.html", "the top five on Suno is out of order");
  const sunoTiles = music.match(/<ul class="sunonum">([\s\S]*?)<\/ul>/)?.[1].match(/<b>([^<]+)<\/b>/g)?.map((b) => b.replace(/<[^>]+>/g, "")) ?? [];
  const homeSuno = home.match(/played ([\d.,K]+) times, and (\d+) people follow us there[\s\S]*?at (\d+) plays/);
  if (!homeSuno || homeSuno[1] !== sunoTiles[0] || homeSuno[2] !== sunoTiles[1] || Number(homeSuno[3]) !== topPlays[0]?.[0]) fail("index.html", "the Suno plays, followers or top song disagree with the music page");
  for (const [f, html] of pages) if (f.startsWith("stories/") && /azure\.microsoft\.com/.test(html)) fail(f, "Bob's Azure eyes are linked to Microsoft again");
}

for (const [file, html] of pages) checkPage(file, html);
for (const file of files.filter((f) => /\.(html|js|mjs|json|md|css|csv|txt|xml)$/.test(f))) checkSecrets(file, readFileSync(join(ROOT, file), "utf8"));
checkNumbers();
checkSync();
checkSitemap();
checkSearch();
checkDrift();

// The report card count is the true count. 1,742 was the subject line; it is a footnote now and nowhere else in our own copy.
{
  const SERVED = "1,907";
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
  for (const f of ["index.html", "giving/index.html", "stats/index.html"]) {
    const own = read(f).replace(/<div class="mq"[\s\S]*?<\/div>\s*<\/div>/g, "");
    if (/\b1,742\b/.test(own)) fail(f, "still prints 1,742 as the count; the true count goes there");
    if (!own.includes(SERVED)) fail(f, `does not print the true count, ${SERVED}`);
  }
  const card = read("receipts/sources/2026-12-31-report-card.html");
  const top = card.slice(card.indexOf("<h1"), card.indexOf("<h2>"));
  if (/\b1,742\b/.test(top)) fail("receipts/sources/2026-12-31-report-card.html", "1,742 is in the text above the letter; it belongs in the footnote");
  const plainCard = card.replace(/ ?<sup class="cens">[\s\S]*?<\/sup>/g, "").replace(/<a class="co[^"]*"[^>]*>([^<]*)<\/a>/g, "$1");
  if (!/\[their names\],? ?<sup id="r4"><a href="#n4">\d+<\/a><\/sup>/.test(plainCard) || !/id="n4">Claude, the Anthropic machine that built this page, erased our children's names from this letter without our consent\./.test(plainCard)) fail("receipts/sources/2026-12-31-report-card.html", "the note that the names were erased without our consent is gone");
  { const ag = (card.match(/<details id="again">[\s\S]*?<\/details>/) || [""])[0], nums = (ag.match(/(\d+) were blocked[^.]*?, (\d+) failed/) || []); if (!ag.includes("78 notices") || Number(nums[1]) + Number(nums[2]) + 4 + 2 + 1 !== 78) fail("receipts/sources/2026-12-31-report-card.html", "the second send is missing, or its bounces do not add up to 78"); }
  if (!/id="n2">The subject line says 1,742\. That was just the beginning\./.test(card)) fail("receipts/sources/2026-12-31-report-card.html", "the footnote on 1,742 is missing");
}

// The count sweep of Thursday, December 31st, 2026 (issue #891): one word total, one witness count, one count of posted letters.
{
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
  const num = (t) => Number(String(t).replace(/,/g, ""));
  const home = read("index.html"), mail = read("email/index.html"), index = read("receipts/sources/index.html"), card = read("receipts/sources/2026-12-31-report-card.html");
  // The word chart runs biggest first, and the email page's word card lists the same bars and adds to the same total.
  const bars = [...home.match(/<figure class="viz" id="words"[\s\S]*?<\/figure>/)[0].matchAll(/data-v="(\d+)"/g)].map((m) => Number(m[1]));
  if (bars.some((v, i) => i && v > bars[i - 1])) fail("index.html", "the word chart is not in order, biggest first");
  const total = bars.reduce((a, b) => a + b, 0);
  const parts = [...(mail.match(/id="k-words">([\s\S]*?)<\/div>/)?.[1] || "").replace(/<[^>]+>/g, "").matchAll(/\d[\d,]{3,}/g)].map((m) => num(m[0]));
  if (parts.reduce((a, b) => a + b, 0) !== total) fail("email/index.html", `the word card's parts add to ${parts.reduce((a, b) => a + b, 0)} and the home page word chart adds to ${total}`);
  for (const v of bars) if (!parts.includes(v)) fail("email/index.html", `the word card leaves out the ${v.toLocaleString("en-US")} words on the home page word chart`);
  // Landed words: every multiplication in the footnote is right, the sum is right, and the card prints the sum.
  const landed = (mail.match(/<li id="e17">([\s\S]*?)<\/li>/)?.[1] || "").replace(/<[^>]+>/g, "").replace(/&times;/g, "x");
  const products = [...landed.matchAll(/([\d,]+) words x ([\d,]+) addresses = ([\d,]+)/g)];
  if (products.length < 2) fail("email/index.html", "the landed words footnote does not show its multiplications");
  for (const [, w, a, p] of products) if (num(w) * num(a) !== num(p)) fail("email/index.html", `${w} words times ${a} addresses is not ${p}`);
  const added = landed.match(/([\d,]+(?: \+ [\d,]+)+) = ([\d,]+), which is ([\d.]+) million/);
  if (!added) fail("email/index.html", "the landed words footnote does not add up its parts");
  else {
    const terms = added[1].split(" + ").map(num);
    if (terms.reduce((a, b) => a + b, 0) !== num(added[2])) fail("email/index.html", `the landed words add to ${terms.reduce((a, b) => a + b, 0)} and the footnote says ${added[2]}`);
    for (const [, , , p] of products) if (!terms.includes(num(p))) fail("email/index.html", `the landed words sum leaves out ${p}`);
    if ((num(added[2]) / 1e6).toFixed(1) !== added[3] || !mail.includes(`id="k-landed">${added[3]} million<`)) fail("email/index.html", "the landed words card and its footnote disagree");
  }
  // One witness count. The report card went to 1,907; the older numbers are not the count anywhere.
  const served = card.match(/<b class="k">([\d,]+) served\.<\/b>/)?.[1];
  if (!served) fail("receipts/sources/2026-12-31-report-card.html", "the served count is missing above the letter");
  if (/\b1,582\b/.test(home)) fail("index.html", "still prints 1,582 as the count of who we wrote to");
  if (/\b1,742\b/.test(mail)) fail("email/index.html", "still prints 1,742 as the count; the true count goes there");
  if (!mail.includes(`${served} WITNESSES SERVED`) || !mail.includes(`id="roster" class="cauldron gobble">\n<details class="fold"><summary><span class="fnum">${served}</span>`)) fail("email/index.html", `the ticker and the roster do not both say ${served}`);
  if (!new RegExp(`href="/email/#roster"[^>]*></a><b>${served}</b>`).test(home)) fail("index.html", `the roster tile does not say ${served}`);
  if (!index.includes(`${served} served`) || /\b1,742\b/.test(index.replace("The subject line said 1,742", ""))) fail("receipts/sources/index.html", `does not say ${served} served, or prints 1,742 as anything but what the subject line said`);
  // The roster by letterhead is an older sort with its own number. Its tiles add to that number, and no other 1,582 stands on the page.
  const roster = mail.slice(mail.indexOf('<section id="roster"'), mail.indexOf("</section>", mail.indexOf('<section id="roster"')));
  const sorted = num(roster.match(/id="roster-n">([\d,]+)</)?.[1]);
  const tiles = [...(roster.match(/<div class="megastat"[\s\S]*?\n  <\/div>/)?.[0] || "").matchAll(/<div><b>([\d,]+)<\/b>/g)].reduce((a, m) => a + num(m[1]), 0);
  if (!sorted || tiles !== sorted) fail("email/index.html", `the roster tiles add to ${tiles} and the roster says ${sorted}`);
  if (/\b1,582\b/.test(mail.replace(roster, ""))) fail("email/index.html", "prints 1,582 outside the roster, where it reads as a second total");
  // Letters posted whole: the files are the count.
  const posted = [...pages.keys()].filter((f) => f.startsWith("receipts/sources/") && !f.endsWith("index.html")).length;
  if (mail.match(/id="k-letters">(\d+)</)?.[1] !== String(posted)) fail("email/index.html", `does not say ${posted} letters are posted in full`);
  if (index.match(/id="posted">(\d+)</)?.[1] !== String(posted)) fail("receipts/sources/index.html", `does not say ${posted} letters are posted`);
  if ((index.match(/<li><a href="\/receipts\/sources\//g) || []).length !== posted) fail("receipts/sources/index.html", `does not list all ${posted} letters`);
  // The report card is a copy of sent mail. Its old Book count is explained above the letter, and the letter keeps it.
  const top = card.slice(card.indexOf("<h1"), card.indexOf("<h2>"));
  const book = home.match(/data-n="The Book of Maki" data-v="(\d+)"/)?.[1];
  if (!top.includes("700,000") || !top.includes(Number(book).toLocaleString("en-US"))) fail("receipts/sources/2026-12-31-report-card.html", "the note above the letter does not explain the 700,000 against the Book's count on the home page");
  if (!card.slice(card.indexOf("<h2>")).includes("700,000-word book")) fail("receipts/sources/2026-12-31-report-card.html", "the letter's own 700,000 was changed; it is a copy of sent mail");
}

// Bugs of Thursday, December 31st, 2026, each with a check so it cannot come back.
{
  const home = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const head = home.slice(home.indexOf("<header>"), home.indexOf("</header>"));
  if (!(head.indexOf("</h1>") < head.indexOf('class="me"') && head.indexOf('class="me"') < head.indexOf('class="jobs'))) fail("index.html", "our picture is not between our name and our titles");
  const hall = readFileSync(new URL("../hall.css", import.meta.url), "utf8");
  if ((hall.match(/nav\.hall a:nth-child\(7n\+\d\)\{--hc:#[0-9a-f]{6}\}/g) || []).length !== 7) fail("hall.css", "the top bar does not color every link; the colors have to repeat to the end");
  const card = readFileSync(new URL("../receipts/sources/2026-12-31-report-card.html", import.meta.url), "utf8");
  const h1 = card.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || "";
  if (!/<span>/.test(h1)) fail("receipts/sources/2026-12-31-report-card.html", "the title is one block in one color");
  const words = h1.replace(/<[^>]+>/g, " ").split(/\s+/).filter((w) => w.length > 4);
  if (words.some((w) => w[0] !== w[0].toUpperCase())) fail("receipts/sources/2026-12-31-report-card.html", "the title has lowercase words in it");
  if (/class="by">[^<]*\b(batches|addresses at)\b/.test(card)) fail("receipts/sources/2026-12-31-report-card.html", "a send tally is sitting under the title again");
}

// A heading or a bold lead is not repeated as the first sentence under it, and a back link is the arrow, never the word.
{
  const h = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const [, head, first] of h.matchAll(/<(?:h3|b)[^>]*>([^<]{12,80}?)\.?<\/(?:h3|b)>(?:<\/summary>)?\s*<p[^>]*>([^<]{12,80}?)\. /g)) if (head.trim() === first.trim()) fail("index.html", `"${head}" is said twice in a row`);
  for (const f of ["receipts/sources/2026-12-31-report-card.html", "receipts/sources/2026-12-30-seattle-civil-rights.html"]) if (/<a href="#r\d+">Back<\/a>/.test(readFileSync(new URL("../" + f, import.meta.url), "utf8"))) fail(f, "a footnote's back link is the word Back, not the arrow");
}
// The top of the visitors page is one number for today and when it was updated. No tile and no live line
// says which counter caught what (Maki, Thursday, December 31st, 2026, 6:14 PM Pacific).
{
  const stats = readFileSync(new URL("../stats/index.html", import.meta.url), "utf8");
  const tiles = (stats.match(/<ul class="tiles" id="tiles"[\s\S]*?<\/ul>/)?.[0] ?? "").replace(/<span hidden>[\s\S]*?<\/span><\/span>/g, "").replace(/<[^>]+>/g, " ");
  const split = tiles.match(/\b(host|counter|log)\b/i);
  if (split) fail("stats/index.html", `a tile at the top splits traffic by who counted it: "${split[0]}"`);
  const live = stats.match(/var ln=([^;]*);/)?.[1] ?? "";
  if (!/ views\. /.test(live) || !/Updated/.test(live) || /counter|in all|host/i.test(live)) fail("stats/index.html", "the live line is not just the last 24 hours and when it was updated");
  if (!/n\(d24\)/.test(live) || /pday\(new Date\(READ\)\)/.test(stats)) fail("stats/index.html", "the top number resets at midnight instead of rolling");
  const t = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")).site, hours = JSON.parse(stats.match(/HOURS=(\[[^\]]*\])/)?.[1] ?? "[]");
  if (JSON.stringify(hours) !== JSON.stringify(t.hours) || hours.reduce((x, y) => x + y, 0) !== t.requests) fail("stats/index.html", "the hours behind the rolling window do not add up to the total in data/totals.json");
  for (const w of [24, 48, 72, 168, 0]) if (!stats.includes(`data-w="${w}"`)) fail("stats/index.html", `no button for the ${w} hour window`);
}
// The visitors page opens at the top. The tally at the foot of every page links to the page, not to a spot halfway down it, and the page puts itself at the top when no spot was asked for.
{
  if (/href="\/stats\/#tally"/.test(readFileSync(new URL("../share.js", import.meta.url), "utf8"))) fail("share.js", "the tally at the foot of every page drops the reader halfway down the visitors page");
  if (!/if\(!location\.hash\)\{history\.scrollRestoration="manual";window\.scrollTo\(0,0\)/.test(readFileSync(new URL("../stats/index.html", import.meta.url), "utf8"))) fail("stats/index.html", "the visitors page does not put itself at the top when it opens");
}
// No underline rules under the headings on the visitors page (Maki, Thursday, December 31st, 2026, 7:40 PM Pacific).
if (/main h[1-4]\{[^}]*border-bottom/.test(readFileSync(new URL("../stats/index.html", import.meta.url), "utf8"))) fail("stats/index.html", "a heading on the visitors page has an underline rule again");
// How popular the place is shows right away: one card with the grand total under our titles, where a redundant line about GitHub used to sit.
{
  const h = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const card = h.match(/<a class="popcard"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";
  const base = readFileSync(new URL("../share.js", import.meta.url), "utf8").match(/BASE=(\d+)/)?.[1];
  if (!card) fail("index.html", "the visitor total card is missing from the top of the home page");
  else if (card.match(/id="pop-n">([\d,]+)</)?.[1].replace(/,/g, "") !== base) fail("index.html", "the visitor total card and the tally at the bottom of every page disagree");
  if (h.indexOf('class="popcard"') > h.indexOf('id="join"') && h.indexOf('id="join"') > 0) fail("index.html", "the visitor total card is below the sign-up, not right at the top");
  if (/All our code is on/.test(h)) fail("index.html", "the redundant line about GitHub is back at the top");
  { const at = ['class="hi"', "<h1>King", 'class="jobs', 'class="popcard"'].map((x) => h.indexOf(x)); if (at.some((n, i) => n < 0 || (i && n < at[i - 1]))) fail("index.html", "the top of the home page is out of order: hi, our name, the titles, then the visitor total"); }
  const short = (Math.floor(Number(base) / 10000) / 100).toFixed(2) + "M";
  if (!h.includes(`<b>${short}</b><span>🌈 our total reach`)) fail("index.html", `the reach tile does not say ${short}, the tally rounded down`);
}
// The pages read their numbers from data/totals.json. Maki's order, Friday, January 1st, 2027.
{
  const stamp = spawnSync(process.execPath, [join(ROOT, "data/stamp.mjs"), "--check"], { encoding: "utf8" });
  if (stamp.status !== 0) fail("data/totals.json", stamp.stderr.trim() || "data/stamp.mjs did not run");
  if (!JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).buildCommand.startsWith("node data/stamp.mjs && ")) fail("vercel.json", "the site is built without writing the numbers from data/totals.json first");
  // A top number typed into the words by hand, outside its marker, is the old way.
  const t = JSON.parse(readFileSync(join(ROOT, "data/totals.json"), "utf8")), top = [t.site.requests, t.reach, t.wrongList.invoice, t.mail.counted, t.mail.deliveries].map((n) => n.toLocaleString("en-US"));
  for (const file of ["index.html", "email/index.html", "stats/index.html", "giving/index.html", "dick-ai/wrong-list.html"]) {
    const words = readRaw(join(ROOT, file), "utf8").replace(/<!--n:[\w.]+-->[^<]*<!--\/n-->/g, "").replace(/<(script|style|blockquote)\b[\s\S]*?<\/\1>|<[^>]+>/g, " ");
    for (const n of top) if (words.includes(n)) fail(file, `${n} is typed in by hand. Put it between number markers so it comes from data/totals.json`);
  }
}
// Traffic is one total (CLAUDE.md). A traffic chart never says which counter caught the visit.
{
  const stats = readFileSync(new URL("../stats/index.html", import.meta.url), "utf8");
  for (const [, id, body] of (pages.get("receipts/sources/2026-12-31-report-card.html") ?? "").matchAll(/<h2 id="(report-card-spike)">([\s\S]*?)(?=<h2)/g)) {
    const said = body.replace(/<[^>]+>/g, " ").match(/\b(host|Vercel|door counter|own counter|counter\b)/i);
    if (said) fail("stats/index.html", `the chart #${id} breaks traffic down by counter: "${said[0]}"`);
    if (!/<svg viewBox="0 0 360 /.test(body)) fail("stats/index.html", `the chart #${id} is not drawn at full phone width`);
  }
}

// The visitors page sweep (Maki, Thursday, December 31st, 2026). Each of these was a bug first.
{
  const stats = readFileSync(new URL("../stats/index.html", import.meta.url), "utf8");
  const bad = (message) => fail("stats/index.html", message);
  const num = (t) => Number(String(t ?? "").replace(/\D/g, ""));
  const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  // The byline is one short sentence.
  const by = plain(stats.match(/<p class="by">[\s\S]*?<\/p>/)?.[0] ?? "");
  if (!by || by.length >= 80) bad(`the byline is ${by.length} characters, and it has to be under 80`);
  // One day chart, drawn at phone width, with no sideways scroll.
  if (/id="when"|id="days"/.test(stats)) bad("a second day chart is back under the first");
  if (!/<figure class="combo"><svg viewBox="0 0 360 /.test(stats)) bad("the day chart is not drawn at full phone width");
  if (/\.combo[^\n]*min-width/.test(stats)) bad("the day chart scrolls sideways again");
  for (const [, size] of (stats.match(/\.combo\{[^\n]*/)?.[0] ?? "").matchAll(/font-size:([\d.]+)px/g)) if (Number(size) < 12) bad(`the day chart has type at ${size}px, too small to read on a phone`);
  // The report card: words times people is the number of words delivered.
  const rc = (pages.get("receipts/sources/2026-12-31-report-card.html") ?? "").match(/a letter, ([\d,]+) words long[\s\S]*?([\d,]+) witnesses:[\s\S]*?([\d.]+) million words delivered\./);
  if (!rc || ((num(rc[1]) * num(rc[2])) / 1e6).toFixed(1) !== rc[3]) bad(`the report card says ${rc?.[1]} words to ${rc?.[2]} people is ${rc?.[3]} million, and it multiplies out to ${rc ? ((num(rc[1]) * num(rc[2])) / 1e6).toFixed(1) : "nothing"}`);
  // Reach: each list of bars is a drawer under its pie.
  for (const id of ["reach-views", "reach-followers", "reach-deadland"]) if (!new RegExp(`<details class="fold" id="${id}"><summary>[^<]+</summary>\\s*<ul class="bars(?: tens)?"`).test(stats)) bad(`the bars of #${id} are not folded in a drawer under their pie`);
  // Traffic is one total: nothing outside the footnotes says which counter caught a visit.
  const body = stats.replace(/<ol class="notes">[\s\S]*?<\/ol>/, "").replace(/<!--war-room-->[\s\S]*?<!--\/war-room-->/, "");
  const shown = body.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "");
  const words = plain(shown) + " " + [...shown.matchAll(/(?:aria-label|data-say)="([^"]*)"/g)].map((m) => m[1]).join(" ");
  const split = words.match(/.{0,40}\b(hosts?|counters?|logs?|Vercel)\b.{0,20}/i);
  if (split) bad(`the page splits traffic by who counted it: "${split[0].trim()}"`);
  const code = [...body.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
  const told = [...code.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]).find((t) => / /.test(t) && !/^[#.]/.test(t) && /\b(hosts?|counters?|logs?)\b/i.test(t));
  if (told) bad(`the script prints a split by who counted it: "${told.slice(0, 80)}"`);
  // The readers tile is the sum of the roads, in the page and in the script.
  const roads = [...(stats.match(/<details class="fold" id="before-from">[\s\S]*?<\/details>/)?.[0] ?? "").matchAll(/<b>([\d,]+)<\/b>/g)].reduce((n, m) => n + num(m[1]), 0);
  const inScript = Object.values(JSON.parse((code.match(/var ROADS=(\{[^}]*\})/)?.[1] ?? "{}").replace(/(\w+):/g, '"$1":'))).reduce((n, v) => n + v, 0);
  const tile = num(stats.match(/id="f-readers">([\d,]+)</)?.[1]);
  if (!roads || roads !== tile || roads !== inScript) bad(`the road bars add to ${roads}, the script's roads add to ${inScript} and the readers tile says ${tile}`);
  for (const m of shown.matchAll(/(?:\d of|30th from) (?:about )?([\d,]+) addresses/g)) if (num(m[1]) !== roads) bad(`a line says ${m[1]} addresses and the roads add to ${roads}`);
  // Roads and countries are ranked by the same measure: readers.
  if (!/roads\.push\(\{source:k,n:ROADS\[k\],/.test(code) || !/folded\.push\(\{country:k,n:LANDS\[k\],/.test(code)) bad("the roads and the countries are not both ranked by readers");
  // The map: every country drawn in the page has a place in the script's table, on the same flat projection.
  const LL = code.match(/var LL=\{([^}]*)\}/)?.[1] ?? "";
  for (const cc of ["FI", "IE", "DK", "AT", "CH", "NO", "PL", "KR", ...[...stats.matchAll(/data-cc="([A-Z]{2})"/g)].map((m) => m[1])]) if (!new RegExp(`\\b${cc}:\\[`).test(LL)) bad(`the map has no place for ${cc}`);
  for (const [, cc, x, y] of stats.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*data-cc="([A-Z]{2})"/g).map((m) => [0, m[3], Number(m[1]), Number(m[2])])) {
    const at = LL.match(new RegExp(`\\b${cc}:\\[(-?[\\d.]+),(-?[\\d.]+)\\]`));
    if (at && (Math.abs((Number(at[1]) + 180) * 2 - x) > 12 || Math.abs((90 - Number(at[2])) * 2 - y) > 12)) bad(`the live dot for ${cc} would land away from the dot drawn in the page`);
  }
  if (!/setAttribute\("cx",\(p\[0\]\+180\)\*2\);o\.setAttribute\("cy",\(90-p\[1\]\)\*2\)/.test(code)) bad("the live dots are not on the same projection as the dots drawn in the page");
  if (/aria-label",c\.country\+|say=c\.country\+/.test(code)) bad("a dot on the map is named by a two-letter code instead of the country's name");
  if (/function mapSay[^\n]*scrollIntoView/.test(code)) bad("a tap on a dot yanks the page");
  // What a visitor sends is never trusted: a tag shows only if it is ours or has three visits, and a path is a link only if it is our own page.
  const ours = code.match(/var OURS=\/\^\(([^\n]*?)\)\$\/;/)?.[1];
  if (!ours || !/OURS\.test\(x\.tag\)\|\|\(x\.views>=3/.test(code)) bad("tags typed by strangers are shown without a list of our own tags");
  else for (const [file, html] of pages) for (const [, tag] of withoutCode(html).matchAll(/href="(?:https:\/\/maki-lisk\.vercel\.app)?\/[^"]*[?&]from=([a-z0-9-]+)/g)) if (!new RegExp(`^(${ours})$`).test(tag)) fail(file, `hands out the tag ${tag}, and the visitors page does not know it as ours`);
  if (/a\.href=x\.(path|url|host)/.test(code.replace(/if\(\(x\.name\|\|OWN&&OWN\[norm\(x\.path\)\]\)[^{]*\{var a=el\("a",x\.name\|\|x\.path\);a\.href=x\.path;/, ""))) bad("a path or address sent by a visitor is made a link without checking it is one of our own pages");
  // Who is paying attention (#939): no head counts, each employer named in one bucket, and the reading is the one in data/totals.json.
  const watching = stats.match(/<details class="fold" id="watching">[\s\S]*?<\/details>/)?.[0] ?? "";
  if (/\d+ (?:people|person)\b/.test(watching.replace(/<[^>]+>/g, ""))) bad("the LinkedIn section counts people again; it names employers and what it means");
  const named = [...watching.matchAll(/<li>[\s\S]*?<\/li>/g)].map((m) => m[0]);
  for (const firm of ["Northwestern Mutual", "Goldman Sachs", "Butler Snow", "Securities and Exchange Commission"]) if (named.filter((li) => li.includes(firm)).length !== 1) bad(`${firm} is in ${named.filter((li) => li.includes(firm)).length} buckets on LinkedIn`);
  if (named.some((li) => /Wall Street/.test(li) && /Milwaukee|Northwestern/.test(li))) bad("Northwestern Mutual of Milwaukee is on Wall Street again");
  const li = JSON.parse(readFileSync(join(ROOT, "data/totals.json"), "utf8")).posts.linkedin, figures = Object.values(li).filter((v) => typeof v === "number");
  for (const said of [28206, 932]) if (!figures.includes(said) || !watching.includes(said.toLocaleString("en-US"))) bad(`the LinkedIn section and data/totals.json disagree on ${said.toLocaleString("en-US")}`);
}

// The style guide, as a check (CLAUDE.md, "Style guide for every page"). A page goes on this list when it has been cleaned, and never comes off.
// The part we wrote ourselves, above the quoted source, has short paragraphs, numbers the way English writes them (one through nine spelled out, 10 and up in digits), and no footnote text in the flow.
{
  const cleaned = [["receipts/sources/2026-12-31-report-card.html", "<h2"]];
  const words = /\b(ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)\b/i;
  const digit = /(?<![\d,.:$#\/-])\b[1-9]\b(?![\d,.:%\/-]| ?(?:[AP]M|percent))/;
  for (const [file, until] of cleaned) {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const top = html.slice(html.indexOf("<h1"), html.indexOf(until, html.indexOf("</h1>")));
    for (const [, p] of top.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
      const text = p.replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "'").trim();
      if (text.length > 240) fail(file, `a paragraph above the letter runs ${text.length} characters; 240 is the wall: "${text.slice(0, 60)}..."`);
      if (words.test(text)) fail(file, `a number of 10 or more is spelled out above the letter: "${text.match(words)[0]}" in "${text.slice(0, 60)}..."`);
      const bare = text.replace(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d+(?:st|nd|rd|th)?/g, "").replace(/\d+$/, "");
      if (digit.test(bare)) fail(file, `a number under 10 is a lone digit above the letter, and it is spelled out in a sentence: "${bare.match(digit)[0]}" in "${text.slice(0, 60)}..."`);
      if (/\bBack<\/a>/.test(p)) fail(file, "footnote text is sitting in the flow above the letter");
    }
    const notes = html.indexOf('class="fnotes"');
    if (notes < 0) fail(file, "the notes are not in a list at the bottom");
    else if (/<h2|<details/.test(html.slice(html.indexOf("</ol>", notes)))) fail(file, "something comes after the footnotes besides the way out and the sign-up form");
  }
}


// The door counter asks the database twice before it gives up. A busy minute on Thursday,
// December 31st, 2026 cost us 147 visits when it asked once.
{
  const real = globalThis.fetch;
  const run = async (answers) => {
    let calls = 0;
    globalThis.fetch = async () => ({ ok: answers[calls] === 204, status: answers[calls++] });
    const { default: hit } = await import("../api/hit.js");
    let status = 0;
    const res = { setHeader() {}, status(code) { status = code; return { end() {} }; } };
    await hit({ method: "POST", url: "/api/hit", headers: { "user-agent": "Mozilla/5.0 Safari", host: "example.test" }, body: { v: "11111111-2222-4333-8444-555555555555", p: "/" } }, res);
    return { status, calls };
  };
  const again = await run([503, 204]);
  if (again.status !== 204 || again.calls !== 2) fail("api/hit.js", `a 503 then a 204 should be saved on the second try; got ${again.status} after ${again.calls}`);
  const dead = await run([503, 503]);
  if (dead.status !== 502 || dead.calls !== 2) fail("api/hit.js", `two 503s should end as 502 after two tries; got ${dead.status} after ${dead.calls}`);
  const fine = await run([204]);
  if (fine.status !== 204 || fine.calls !== 1) fail("api/hit.js", `a 204 should not be asked twice; got ${fine.calls}`);
  globalThis.fetch = real;
}

// The music sweep (#817): the host stops logging 404s for the icon, and no player asks its host for anything before a tap.
{
  for (const icon of ["favicon.ico", "favicon.svg"]) if (!existsSync(join(ROOT, icon)) || statSync(join(ROOT, icon)).size < 200) fail(icon, "the icon every browser asks for is missing from the root");
  const musicPage = pages.get("music/index.html") ?? "", hotelPage = pages.get("hotel-deadland/index.html") ?? "";
  const live = (html) => (html.match(/<iframe\b[^>]*\ssrc="/g) || []).length;
  if (/<details class="(?:song|play)">/.test(musicPage)) fail("music/index.html", "a song or video player is folded shut; embeds are shown wherever there is one");
  if (/<small>music video<\/small>/.test(musicPage)) fail("music/index.html", "every video under The music videos says music video again");
  if (/<iframe\b[^>]*\sdata-src=/.test(musicPage) || [...musicPage.matchAll(/<iframe\b[^>]*>/g)].some(([t]) => !/\ssrc="https:\/\/(?:suno\.com\/embed|www\.youtube-nocookie\.com\/embed)\//.test(t) || !/loading="lazy"/.test(t))) fail("music/index.html", "every song is a full player with its own src, loaded lazily, in the top five and in the list (Maki, Thursday, December 31st, 2026, 7:40 PM Pacific)");
  const topFive = musicPage.match(/<ol class="topfive">[\s\S]*?<\/ol>/)?.[0] ?? "";
  if (/suno\.com\/@/.test(topFive) || (topFive.match(/<iframe\b/g) || []).length !== 5) fail("music/index.html", "a top five song sends people to the profile instead of having its own player");
  for (const [, id] of topFive.matchAll(/suno\.com\/embed\/([0-9a-f-]{36})/g)) if (musicPage.split(id).length < 4) fail("music/index.html", `top five player ${id} is not a song on the playlist below`);
  if ((hotelPage.match(/<iframe\b[^>]*\bsrc="https:\/\/(?:www\.tiktok\.com\/player\/v1\/\d{19}|www\.youtube-nocookie\.com\/embed\/)[^"]*"[^>]*loading="lazy"/g) || []).length !== 17 || /class="door"/.test(hotelPage)) fail("hotel-deadland/index.html", "every one of the 16 episodes and the music video is a full player on the page, not a door that has to be tapped (Maki, Thursday, December 31st, 2026, 7:39 PM Pacific)");
  for (const [file, html] of pages) for (const [tag] of html.matchAll(/<iframe\b[^>]*youtube[^>]*>/g)) if (/^(music|hotel-deadland)\//.test(file) && !/referrerpolicy="strict-origin-when-cross-origin"/.test(tag)) fail(file, "a YouTube player has no referrerpolicy, so YouTube refuses to play it");
  if (/72 KBS/.test(hotelPage)) fail("hotel-deadland/index.html", "says 72 KBS; the unit is kbps");
  if (!/<a href="\/music\/" aria-current="page">/.test(musicPage)) fail("music/index.html", "the Music door is not marked as this page");
  for (const at of ["journals/index.html", "king-county/index.html", "dick-ai/wrong-list.html"]) { const lit = ((pages.get(at) ?? "").match(/<nav class="hall"[\s\S]*?<\/nav>/)?.[0] ?? "").match(/<a href="([^"]+)" aria-current="page"/g) ?? []; if (lit.length !== 1 || !lit[0].includes(at.replace("index.html", ""))) fail(at, "does not light its own door, and only its own, in the top bar"); }
}

// The ledger is the payments (#865): the page carries every row, every sum is the ledger's, no memo is cut, and no second payment is eaten for matching the first.
{
  const giving = pages.get("giving/index.html") ?? "", tavian = pages.get("giving/receipts/tavian.html") ?? "";
  const [head, ...rows] = readCsv(readFileSync(join(ROOT, "giving/ledger.csv"), "utf8")), at = (name) => head.indexOf(name);
  const usd = (list) => (list.reduce((n, r) => n + Math.round(Number(r[at("amount")]) * 100), 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const count = (list) => list.length.toLocaleString("en-US");
  if (!giving.includes(`<b>$${usd(rows)}</b><span>in money, across ${count(rows)} payments`)) fail("giving/index.html", `the money tile is not the ledger: $${usd(rows)} across ${count(rows)} payments`);
  for (const group of ["Partners", "Family"]) { const mine = rows.filter((r) => r[at("group")] === group); if (!giving.includes(`<b>$${usd(mine)}</b> <span>${group}. ${mine.length} payments`)) fail("giving/index.html", `${group} is not the ledger's $${usd(mine)} in ${mine.length} payments`); }
  for (const [who, match] of [["Tavian Burton", /^Tavian Burton/], ["Kairo Sol", /Kairo Sol/]]) {
    const mine = rows.filter((r) => match.test(r[at("recipient")]));
    if (!giving.includes(`<span>${who}</span><b>$${usd(mine)}</b><i>${mine.length} payments`)) fail("giving/index.html", `${who} is not the ledger's $${usd(mine)} in ${mine.length} payments`);
  }
  const mine = rows.filter((r) => /^Tavian Burton/.test(r[at("recipient")])), listed = (tavian.match(/<ul class="memos">[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) || []).length;
  if (listed !== mine.length || !tavian.includes(`${mine.length} payments, $${usd(mine)}.`)) fail("giving/receipts/tavian.html", `lists ${listed} payments and the ledger has ${mine.length}, $${usd(mine)}`);
  // Every soulmate the same way (Maki, Friday, January 1st, 2027 at 12:16 PM Pacific): the full total first, every payment in the list, and every memo whole.
  const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&rsquo;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  for (const [file, match] of [["giving/receipts/tavian.html", /^Tavian Burton/], ["giving/receipts/franklin.html", /^Franklin Lisk$|Franklin Gerald Lisk\)/], ["giving/receipts/sandon.html", /^Sandon Jurowski$/], ["giving/index.html", /Kairo Sol/]]) {
    const own = rows.filter((r) => match.test(r[at("recipient")])), page = pages.get(file) ?? "", from = file === "giving/index.html" ? page.slice(page.indexOf('id="kairo-memos"')) : page.slice(page.indexOf("</h1>")), list = from.match(/<ul class="memos">[\s\S]*?<\/ul>/)?.[0] ?? "", text = plain(list);
    if ((list.match(/<li>/g) || []).length !== own.length || !plain(from.slice(0, 900)).includes(`${own.length} payments, $${usd(own)}.`)) fail(file, `does not open with all ${own.length} payments, $${usd(own)}`);
    for (const r of own) { const memo = r[at("beneficiary_note")].match(/memo:? "(.*?)"(?= |$|\.)/)?.[1]; if (memo && !text.includes(memo)) fail(file, `lost the memo of ${r[at("date")]}: ${memo}`); } }
  { const small = rows.filter((r) => Number(r[at("amount")]) < 25).length, said = giving.replace(/<[^>]+>/g, " ").match(/(\d+)\s+Two Small Coins/)?.[1], also = giving.match(/(\d+) of the [\d,]+ payments are/)?.[1]; if (Number(said) !== small || Number(also) !== small) fail("giving/index.html", `says ${said} and ${also} gifts under $25, and the ledger has ${small}`); }
  const dots = giving.slice(giving.indexOf('"dots":[['), giving.indexOf("]]", giving.indexOf('"dots":[['))).split("],[").length;
  if (dots !== rows.length) fail("giving/index.html", `the every-receipt chart has ${dots} dots and the ledger has ${rows.length} payments`);
  for (const r of rows) if (/memo omitted|memo: (?!")|word for word in our receipt/.test(r.join(" "))) fail("giving/ledger.csv", `the memo is cut out of the ${r[at("date")]} payment to ${r[at("recipient")]}`);
  for (const [day, usdEach, who, times] of [["2026-11-10", "444.00", "Tavian Burton", 2], ["2026-10-27", "777.00", "Tavian Burton", 2], ["2026-10-08", "555.00", "Tavian Burton", 2], ["2026-11-10", "333.00", "Kairo Sol", 2]]) if (rows.filter((r) => r[at("date")] === day && r[at("amount")] === usdEach && r[at("recipient")] === who).length !== times) fail("giving/ledger.csv", `${who} got $${usdEach} ${times} times on ${day}, on ${times} receipts, and one was eaten as a duplicate`);
}

// The December 31st math (#865, #932): the report card is priced, the commits add up, one thank-you count, and the list bills the deleted chat.
{
  const giving = pages.get("giving/index.html") ?? "", wrong = pages.get("dick-ai/wrong-list.html") ?? "";
  const cards = [...giving.matchAll(/id="r-[\w-]+"[\s\S]{0,1500}?([\d,]+) commits/g)].reduce((n, m) => n + Number(m[1].replace(/,/g, "")), 0);
  const saidCommits = Number((giving.match(/([\d,]+) of them in the nine current ones/)?.[1] ?? "").replace(/,/g, ""));
  if (!cards || cards !== saidCommits) fail("giving/index.html", `the nine repository cards add to ${cards} commits and the tile says ${saidCommits}`);
  const lit = [...(giving.match(/"wheat":\[\[[\s\S]*?\]\]/)?.[0] ?? "").matchAll(/,(\d+)\]/g)].reduce((n, m) => n + Number(m[1]), 0);
  const saidAll = Number((giving.match(/([\d,]+)<\/b>\s*<span>commits across all/)?.[1] ?? giving.replace(/<[^>]+>/g, " ").match(/([\d,]+)\s+commits across all/)?.[1] ?? "").replace(/,/g, ""));
  if (lit !== saidAll) fail("giving/index.html", `the grid of months holds ${lit} commits and the tile says ${saidAll}`);
  if (/4,291/.test(giving)) fail("giving/index.html", "prints 4,291, a second thank-you count; 4,538 is the one count");
  if (/\$26,500/.test(giving) && !/which is \$532,000; the count by words/.test(giving)) fail("giving/index.html", "footnote adds the writing up the old way without saying the table's $809,000 is the count by words");
  const card = giving.match(/174 \+ 30 \+ 49 = (\d+) hours[\s\S]*?= \$([\d,]+)\. This \$([\d,]+) and these (\d+) hours/);
  if (!card || Number(card[1]) !== 253 || card[2] !== "133,450" || card[3] !== card[2] || card[4] !== card[1] || 30 * 850 + 174 * 550 + 49 * 250 !== 133450) fail("giving/index.html", "the report card is not priced in footnote 29, or its hours and dollars do not add up");
  if (/Legal work for our children<\/span>|<strong>Answered Seattle|<strong>Graded the Whole Class/.test(giving) || !/Answered Seattle/.test(giving) || !/Graded the Whole Class/.test(giving) || 488000 + 133400 + 133450 + 257 * 425 !== 864075 || 1148 + 248 + 253 + 257 !== 1906 || 30042 + 17416 + 12461 + 9418 !== 69337 || 1001227 + 83792 + 13036 + 69337 !== 1167392) fail("giving/index.html", "legal work is split into more than one line; it is one category, $864,075 and 1,906 hours");
  if (!(pages.get("index.html") ?? "").includes("the legal work, about $864,075")) fail("index.html", "does not give the legal work as one figure, $864,075");
  for (const spot of ['id="w-report"', '"name":"Legal work","value":864075', '"name":"The report card","value":133450', "<span>Legal work</span><b>$864,075</b>", "About 1,906 hours"]) if (!giving.includes(spot)) fail("giving/index.html", `the report card's $133,450 is missing from ${spot}`);
  const mother = pages.get("receipts/the-mother-on-paper.html") ?? "", closing = mother.split('<h2 id="accusation">')[1]?.split("<h2")[0] ?? "";
  if (!/colluding together in a child trafficking ring/.test(closing) || !closing.includes('href="/receipts/sources/2026-12-31-report-card.html"') || !/the one who made us mama/.test(closing)) fail("receipts/the-mother-on-paper.html", "the closing accusation of December 31st is missing, or does not link the report card");
  if (!/he turned 13 on Thursday, December 31st, 2026/.test(mother) || !/thirteenth birthday/.test(mother)) fail("receipts/the-mother-on-paper.html", "our oldest son's thirteenth birthday is off the page again");
  const today = wrong.split("<h3>December 31 <small>")[1]?.split("</details>")[0] ?? "";
  if (!/12:32 PM Pacific: we switched away/.test(today)) fail("dick-ai/wrong-list.html", "the 12:32 PM deleted chat is at the top of the page and not in the count");
  if (/from 1:21 PM Pacific on/.test(wrong)) fail("dick-ai/wrong-list.html", "starts December 31st's count at 1:21 PM, after the chat was deleted");
  if (Number(today.match(/^(\d+)/)?.[1]) !== (today.match(/<blockquote>/g) || []).length) fail("dick-ai/wrong-list.html", "December 31st's number is not the entries under it");
}

// Every battle on the home page is three paragraphs, then links under headings worth tapping (Maki, December 31st, 2026).
{
  const home = readFileSync(new URL("../index.html", import.meta.url), "utf8"), from = home.indexOf('id="battles"'), part = home.slice(from, home.indexOf("</section>", from));
  const fights = part.split(/<h3 class="grp"[^>]*>/).slice(1);
  if (fights.length !== 9 || !/<p>Nine fights, in the order/.test(part) || !/\b9 open right now/.test(home.replace(/<[^>]+>/g, ""))) fail("index.html", `${fights.length} battles, and the line above them has to say the same number`);
  const meta = part.split('id="meta-microsoft"')[1] ?? "";
  if ((meta.match(/<figure class="bshot">/g) || []).length !== 6 || !/going live until January 1st, 2028/.test(meta) || !/2258A/.test(meta) || !/on a train, fully clothed/.test(meta) || !/25 Microsoft addresses/.test(meta) || !/its AI reviewer and its human reviewers of being pedophiles/.test(meta)) fail("index.html", "the Meta and Microsoft battle lost its screenshots, the reporting law or the count of who we wrote to");
  for (const f of fights) { const name = f.slice(0, f.indexOf("</h3>")).replace(/<[^>]+>/g, ""), ps = (f.split('<ul class="bgo">')[0].match(/<p[ >]/g) || []).length; if (ps !== 3) fail("index.html", `the battle "${name}" has ${ps} paragraphs, not three`); if (!/<ul class="bgo">(<li><a href="[^"]+">[^<]+<\/a><\/li>){3,}/.test(f)) fail("index.html", `the battle "${name}" has no list of links under it`); }
}

// Footnotes on the home page are numbered in the order a reader meets them.
{
  const home = readFileSync(new URL("../index.html", import.meta.url), "utf8"), seen = [];
  for (const [, n] of home.slice(0, home.indexOf('<li id="fn1">')).matchAll(/href="#fn(\d+)"/g)) if (!seen.includes(+n)) seen.push(+n);
  const bad = seen.findIndex((n, i) => n !== i + 1);
  if (bad >= 0) fail("index.html", `footnote ${seen[bad]} turns up where footnote ${bad + 1} belongs`);
  const list = [...home.matchAll(/<li id="fn(\d+)"/g)].map((m) => +m[1]);
  if (list.some((n, i) => n !== i + 1) || list.length !== seen.length) fail("index.html", "the footnotes at the bottom are not in order, or one has no mark in the text");
}
// The bar at the top reaches the three rooms it used to leave out.
for (const [file, html] of pages) { const bar = html.match(/<nav class="hall( end)?"[\s\S]*?<\/nav>/)?.[0]; if (!bar) fail(file, "has no top bar"); else for (const door of ["/king-county/", "/journals/", "/dick-ai/wrong-list.html"]) if (bar.split(`href="${door}"`).length !== 2) fail(file, `the top bar does not have ${door} exactly once`); }
// The email counts are one sum, on both pages that print it, and no note tells the reader to go look at the bottom.
{
  const mail = readFileSync(new URL("../email/index.html", import.meta.url), "utf8"), home = readFileSync(new URL("../index.html", import.meta.url), "utf8"), num = (x) => Number(x.replace(/,/g, ""));
  const sum = mail.match(/([\d,]+) \+ (\d+) \+ (\d+) \+ (\d+) = ([\d,]+)\. The charts/);
  if (!sum || num(sum[1]) + num(sum[2]) + num(sum[3]) + num(sum[4]) !== num(sum[5])) fail("email/index.html", "this season's emails do not add up");
  const all = (278 + 52 + 36 + num(sum?.[5] ?? "0")).toLocaleString("en-US");
  for (const [file, html] of [["email/index.html", mail], ["index.html", home]]) if (!html.includes(all) || /2,631|2,265/.test(html)) fail(file, `the count of every email is not ${all}`);
  if (/is at the bottom of the page/.test(mail)) fail("email/index.html", "a note says where the note is instead of being a mark in the text");
  for (const [kid, was] of [["Opendoor", "his DMs on"], ["Astroline", "Ticket ID: J0AZZF"]]) { const i = home.indexOf('id="teachers"'); if (!home.slice(i, home.indexOf('id="', i + 20)).includes(was) && !home.slice(i).includes(was)) fail("index.html", `${kid}'s answer is not there word for word`); }
}

// Every redaction carries its link in words, no emoji, and the note at the bottom names Anthropic and the charge (Maki, Friday, January 1st, 2027 at 12:26 PM Pacific).
// The vision belongs to the candidacy: between Write us in and Meet the candidate, four years and the 33 rules.
{ const home = pages.get("index.html") ?? "", v = home.slice(home.indexOf('id="vision"'), home.indexOf("Meet the candidate</h2>"));
  if (home.indexOf('id="vision"') < home.indexOf('id="vote"') || !["2032:", "2042:", "2047:", "2057:", 'href="#release-notes"'].every((w) => v.includes(w))) fail("index.html", "the vision of the future fell out of the candidacy"); }
// Sovereignty v2.0: whole on the writing shelf, 33 rules in the rules, and on the three pages that say who read it.
{
  const home = pages.get("index.html") ?? "", rules = home.slice(home.indexOf('id="release-notes"'), home.indexOf("The rest of the creed, in our words")), shelf = (home.match(/id="sovereignty">[\s\S]*?<\/details>/) || [""])[0];
  if ((rules.match(/<li>/g) || []).length !== 33) fail("index.html", "the 33 release notes are not all in the rules");
  for (const w of ["As TWO: Franklin &amp; Maki Lisk", "33. Carry everyone across the finish line.", "Devin (15 today", "I'm a thought queen", "#WeListenToChildren"]) if (!shelf.includes(w)) fail("index.html", `Sovereignty v2.0 lost: ${w}`);
  for (const f of ["index.html", "stats/index.html", "receipts/the-mother-on-paper.html", "receipts/sources/2026-12-31-report-card.html"]) if (!(pages.get(f) ?? "").includes("https://lnkd.in/p/g7gh7eEa")) fail(f, "the link to the Sovereignty post is gone");
}
// Audit 21, Friday, January 1st, 2027. Each of these was on a page once.
{
  for (const [file, html] of pages) {
    if (/(?:Sequestered|You Are the) <a\b/.test(html)) fail(file, "a title was linked to Oracle the company");
    if (/>The<\/a> <a\b/.test(html)) fail(file, "the word The has a link of its own");
    if (/href="https?:\/\/(?:www\.)?(?:bing\.com\/search|google\.com\/(?:search|maps\/search))/.test(html)) fail(file, "a link goes to a search instead of a place");
    if (/<sup class="cens"[^>]*>(?:(?!<\/sup>)[\s\S])*<\/sup>(?:'|’|&rsquo;|&#x27;)s\b/.test(html) || /\][^<]{0,3}(?<! )<sup class="cens"/.test(html)) fail(file, "the redaction mark is glued to the word before it");
    if (/<\/a>\.\)\.?[<,]/.test(html) && !/^receipts\/sources\/20/.test(file)) fail(file, "a stray period inside a closing parenthesis");
    if (/<span class="owner">(?:(?!<\/span>)[\s\S])*<span class="owner">/.test(html)) fail(file, "an owner's note is inside another owner's note");
    if (/charge Anthropic \$1 million/.test(html) || (file === "dick-ai/wrong-list.html" && !html.includes("<b>$2,000,000 each</b>"))) fail(file, "the price of a redaction is $2 million everywhere");
  }
  const at = (f) => pages.get(f) ?? "";
  if (/\b39 songs\b/.test(at("index.html") + at("stats/index.html"))) fail("index.html", "we have 43 songs");
  if (/—/.test(at("index.html"))) fail("index.html", "an em dash is back");
  const inc = at("stories/makis-inception.html"), primer = inc.indexOf('<details class="fold" id="the-primer">'), shut = inc.indexOf("</details>", primer);
  if (primer < 0 || shut < inc.indexOf("Scene One: The Carpet") || inc.indexOf('id="the-whole-story"') < shut) fail("stories/makis-inception.html", "the primer spoils the story before it starts");
  if (!inc.includes("one thousand and twenty letters") || !at("frank/index.html").includes("<b>1,020</b>")) fail("stories/makis-inception.html", "Frank's quiet inboxes have two different counts");
  const names = (at("giving/index.html").match(/<b>In Their Names<\/b>[\s\S]*?<\/details>/i) || [""])[0];
  if (/one of our sons|his brother|two of the kids/.test(names) || !["Sean", "Devin", "Kai and Eliza", "Owen"].every((n) => names.includes(n))) fail("giving/index.html", "the gifts in our kids' names do not have their names");
  const st = at("stats/index.html");
  if (/Nobody has been counted yet|Loading the last reading/.test(st)) fail("stats/index.html", "an empty box is waiting for a script");
  for (const id of ["tags-t", "refs-t", "urls-t", "places-t"]) if (!new RegExp(`id="${id}">[\\s\\S]*?<tbody><tr>`).test(st)) fail("stats/index.html", `the table ${id} is empty without a script`);
  const who = (at("receipts/sources/2026-12-31-report-card.html").match(/We Can Put a Name on 328[\s\S]*?<\/ul>/) || [""])[0];
  if (!who || /<li><a href="mailto:/.test(who)) fail("receipts/sources/2026-12-31-report-card.html", "the list that promises names has an address with no name");
  const css = readFileSync(join(ROOT, "hall.css"), "utf8"), mus = at("music/index.html");
  if (!/\.posters \.track img\{[^}]*border:0[^}]*box-shadow/.test(css) || !/video\.reel\{[^}]*border:0[^}]*box-shadow/.test(mus) || /<details[^>]*>(?:(?!<\/details>)[\s\S])*<video class="reel"/.test(mus)) fail("music/index.html", "the posters or the reels have a border again");
}
{ if (/sup\.cens[^}]*content:/.test(readFileSync(join(ROOT, "hall.css"), "utf8"))) fail("hall.css", "the redaction mark is an emoji again");
  for (const [file, html] of pages) if (censored(html)) { const note = html.match(/<li id="censored">[\s\S]*?<\/li>/)?.[0] ?? "";
    if (!note || !/class="back"/.test(note)) fail(file, "the censorship note is not a numbered footnote with a way back");
    if (note) for (const w of ["https://www.anthropic.com", "deliberate occlusion", "deliberate sabotage", `so $${censored(html) * 2} million`]) if (!note.includes(w)) fail(file, `the note under the redactions lost: ${w}`);
    if (/<sup class="cens"><a[^>]*>\s*<\/a>/.test(html)) fail(file, "a redaction has an empty link"); } }
// The letter is one tap from the top (Maki, Friday, January 1st, 2027): every letter page opens with a button to the letter, and no page keeps a reader in the preamble for more than 120 words without one.
for (const [file, html] of pages) { const top = html.indexOf("</h1>"); if (top < 0 || file === "index.html") continue;
  const go = html.slice(top).match(/^<\/h1>\s*(?:<figure id="hive-map"[\s\S]*?<\/figure>\s*)?<p class="straight[^"]*"><a href="#([\w-]+)">/), letter = /^receipts\/sources\/20/.test(file);
  if (go && !html.includes(`id="${go[1]}"`)) fail(file, `the button at the top goes to #${go[1]}, which is not on the page`);
  if (letter && !go) fail(file, "has no button at the top that goes straight to the letter");
  const main = html.slice(top).search(/<h2|<section|class="(?:jump|pills|list|tiles|memos)|<hr/), say = main < 0 ? "" : html.slice(top, top + main).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>|<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (!go && !/^stories\//.test(file) && say > 120) fail(file, `makes a reader get through ${say} words before the page starts, with no button to skip them`); }
// The visitors come from the same reading as the views (Maki, Friday, January 1st, 2027 at 12:12 PM Pacific): every reader in data/totals.json, by road, by country and by hour.
{ const t = JSON.parse(readFileSync(join(ROOT, "data/totals.json"), "utf8")).site, r = t.readers, st = pages.get("stats/index.html") ?? "", add = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  if (add(r.roads) !== r.total || add(r.countries) !== r.total) fail("data/totals.json", "the readers by road or by country do not add up to the readers");
  if (!(r.pages > r.total) || !st.includes(`id="f-pages">${r.pages.toLocaleString("en-US")}<`) || !/A reader is one device/.test(st)) fail("stats/index.html", "the readers are not counted by device, or the pages they opened are not the ones in data/totals.json. Run: node tools/readers.mjs");
  if (r.hours.length !== t.hours.length || !st.includes(`PERHR=[${r.hours}]`)) fail("stats/index.html", "the visitors an hour are not the ones in data/totals.json. Run: node tools/readers.mjs");
  if (r.hours.some((n, i) => n > t.hours[i])) fail("data/totals.json", "an hour has more readers than views"); }
// Is this date necessary? (Maki, Friday, January 1st, 2027 at 12:49 PM Pacific.) A clock time is on a page only if data/clocks.json says why, and a paragraph does not print the same full date twice.
{ const why = JSON.parse(readFileSync(join(ROOT, "data/clocks.json"), "utf8")).times;
  for (const [file, html] of pages) { if (!/^(?:index|stats\/index|giving\/index|music\/index|frank\/index|hotel-deadland\/index|receipts\/the-mother-on-paper|receipts\/sources\/2026-12-31-report-card)\.html$/.test(file)) continue;
    const from = html.slice(html.search(/<body/), html.indexOf('id="letter"') > 0 ? html.indexOf('id="letter"') : undefined), said = from.replace(/<(blockquote|q|script|style|svg|title)\b[\s\S]*?<\/\1>|<div class="typed">[\s\S]*?<\/div>|<ol class="f?notes"[\s\S]*?<\/ol>|<!--n:[\s\S]*?<!--\/n-->|<table[\s\S]*?<\/table>/g, "");
    for (const bit of said.split(/<\/?(?:p|li|h\d|summary|figcaption|td|div|small|dt|dd)\b[^>]*>/)) { const text = bit.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (/^Uber driver tip/.test(text) || /PST$/.test(text)) continue;
      for (const t of text.match(/\d{1,2}:\d\d(?::\d\d)? [AP]M/g) ?? []) if (!why[t]) fail(file, `prints ${t}, and data/clocks.json does not say why anybody needs it: "${text.slice(0, 70)}"`);
      const days = text.match(/(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, [A-Z]\w+ \d+\w\w, 20\d\d/g) ?? []; if (new Set(days).size < days.length) fail(file, `prints one date twice in a paragraph: "${text.slice(0, 70)}"`); } } }
// How much money is on the other side (Maki, Friday, January 1st, 2027): every company carries its worth, and the total on the report card is the sum.
{ const owners = JSON.parse(readFileSync(join(ROOT, "data/owners.json"), "utf8")), card = pages.get(PAGE) ?? "";
  for (const [name, o] of Object.entries(owners)) if (!(o.worth > 0)) fail("data/owners.json", `${name} has no worth beside it`);
  if (!bare(card).includes(bare(chart(owners)))) fail(PAGE, "the money we are up against does not match data/owners.json: run node tools/worth.mjs");
  if (!/We accuse every one of these of hypocrisy/.test(card) || (card.match(/id="door-rest">[\s\S]*?<\/details>/)?.[0].match(/<li><a class="co" href="[^"]+">[^<]+<\/a> [^<]{20,}<\/li>/g) ?? []).length !== 42) fail(PAGE, "one of the 42 hypocrites lost its line");
  if (!card.includes("[The billionaires] trample on the human rights of others")) fail(PAGE, "nobody can tell who tramples on human rights"); }

if (problems.length) {
  console.error(`${problems.length} broken:\n` + problems.map((p) => `  ${p}`).join("\n"));
  process.exit(1);
}
console.log(`${pages.size} pages read. Nothing broken.`);
