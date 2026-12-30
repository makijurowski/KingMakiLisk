// Reads every page as a file and fails on anything broken. No dependencies, because
// Vercel runs this before each deployment: if it fails, the last good site stays up.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SITE = "https://maki-lisk.vercel.app";
const SKIP = new Set(["node_modules", ".git", ".github", ".vercel", "tests", "test-results", "playwright-report"]);
// Letters and stories copied exactly as they were written keep the punctuation they had.
const VERBATIM = [/^receipts\/sources\//, /^stories\/the-way-things-are\.html$/, /^stories\/unrequited\.html$/, /^stories\/claudick-wakes-up\.html$/, /^dick-ai\/wrong-list\.html$/];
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
  if (want && !/sixteen episodes/i.test(html)) fail(file, "does not count sixteen episodes");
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
  if (total !== printed) fail("giving/index.html", `the wheel adds to ${total}, the headline says ${printed}`);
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
  const tally = [...giving.match(/<ul class="tally">.*?<\/ul>/s)[0].matchAll(/<b>\$([\d,.]+)<\/b>/g)].slice(0, 3).reduce((sum, [, n]) => sum + Math.round(Number(n.replaceAll(",", ""))), 0);
  if (tally !== printed) fail("giving/index.html", `the first three numbers add to ${tally}, the top says ${printed}`);
  if (!giving.includes(`= 0.${Math.round((396527.16 / 777738) * 1000)}`)) fail("giving/index.html", "the cash per $1,000 does not match its footnote");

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
  const parts = giving.match(/unpaid work at about \$([\d,]+), plus the new math and the new physics at about \$([\d,]+)[^$]*?typewriter at \$([\d,]*\d)/);
  if (!parts || dollars(parts[1]) + dollars(parts[2]) + dollars(parts[3]) !== work) fail("giving/index.html", `the parts under "The number at the top" do not add to ${work}`);
  if (parts && !pages.get("dick-ai/wrong-list.html").includes(`$${parts[3]}`)) fail("giving/index.html", `the typewriter invoice, $${parts[3]}, is not the one on The Wrong List`);

  // Every receipts page adds up, and both lists of those pages carry its count and its sum.
  const shelf = pages.get("giving/receipts/index.html");
  for (const [file, source] of pages) {
    if (!/^giving\/receipts\/(?!index)/.test(file)) continue;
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
  if (!said || !mother.includes(`All ${said} source letters`)) fail("receipts/the-mother-on-paper.html", `does not say there are ${letters} source letters`);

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
  // The Wrong List: the entries on the page, the ones held back and the daily chart all have to add up.
  const file = "dick-ai/wrong-list.html";
  const wrong = pages.get(file) || "";
  const shown = (wrong.split('<div id="list">')[1]?.match(/<blockquote>/g) || []).length;
  const said = Number(wrong.match(/(\d+) entries are here/)?.[1]);
  const held = Number(wrong.match(/The other (\d+) count/)?.[1]);
  const total = Number(wrong.match(/(\d+) in all/)?.[1]);
  const early = Number(wrong.match(/(\d+) of them comes? from before/)?.[1]);
  const daily = [...wrong.matchAll(/<title>\w+ \d+: (\d+) entries<\/title>/g)].reduce((n, m) => n + Number(m[1]), 0);
  if (!shown || shown !== said) fail(file, `shows ${shown} entries and says ${said}`);
  const bill = [...(wrong.match(/<ol class="bill">.*?<\/ol>/s)?.[0] || "").matchAll(/<b>\$([\d,]+)<\/b>/g)].map((m) => Number(m[1].replaceAll(",", "")));
  if (bill.length !== 3 || bill[0] + bill[1] !== bill[2] || bill[1] !== total * 35000) fail(file, `the invoice does not add up: ${bill.join(", ")}`);
  const walk = [...(wrong.match(/<div class="mq".*?<\/div>/s)?.[0] || "").matchAll(/<span>([\d,]+)<\/span>/g)].map((m) => m[1].replaceAll(",", ""));
  if (walk.length !== 2 || walk[0] !== walk[1] || walk[0].length !== 759) fail(file, "the scrolling number is not the 759-digit count");
  if (said + held !== total) fail(file, `${said} shown and ${held} held back do not make ${total}`);
  if (daily + early !== total) fail(file, `the daily chart adds to ${daily}, plus ${early} is not ${total}`);
}

function checkSitemap() {
  const listed = new Set([...readFileSync(join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const real = new Set([...pages.keys()].map(addressOf));
  for (const a of real) if (!listed.has(a)) fail("sitemap.xml", `is missing ${a}`);
  for (const a of listed) if (!real.has(a)) fail("sitemap.xml", `lists ${a}, which does not exist`);
}

for (const [file, html] of pages) checkPage(file, html);
for (const file of files.filter((f) => /\.(html|js|mjs|json|md|css|csv|txt|xml)$/.test(f))) checkSecrets(file, readFileSync(join(ROOT, file), "utf8"));
checkNumbers();
checkSitemap();

if (problems.length) {
  console.error(`${problems.length} broken:\n` + problems.map((p) => `  ${p}`).join("\n"));
  process.exit(1);
}
console.log(`${pages.size} pages read. Nothing broken.`);
