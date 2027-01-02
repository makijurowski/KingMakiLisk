// The pages read their numbers from data/totals.json. This writes them in, and Vercel runs it ahead of every deploy.
// node data/stamp.mjs            writes the numbers into every page
// node data/stamp.mjs --check    changes nothing, and fails if a page does not say what the file says
// In the text of a page a number sits between <!--n:mail.counted--> and <!--/n-->. Where a comment cannot go (an attribute, a script,
// the README) the place is listed in PLACES below, with the words around it.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { draw } from "./cards.mjs";

const ROOT = new URL("..", import.meta.url), check = process.argv.includes("--check"), problems = [];
const read = (f) => readFileSync(new URL(f, ROOT), "utf8"), t = JSON.parse(read("data/totals.json")), before = read("data/totals.json");
const say = (n) => n.toLocaleString("en-US"), usd = (n) => `$${say(n)}`, cents = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), down2 = (n, by) => (Math.floor(n / (by / 100)) / 100).toFixed(2);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ord = (d) => d + (d % 100 > 10 && d % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][d % 10] ?? "th");

// A page is called by its own headline, never by its address.
const headline = (p) => { const f = p.slice(1) + (p.endsWith("/") ? "index.html" : ""); let h; try { h = read(f); } catch { return p; } if (p === "/") return "The Front Door";
  let x = (h.match(/<title>([^<]*)/)?.[1] ?? p).replace(/&amp;/g, "&").replace(/&rsquo;|&#x27;|&#39;/g, "’").split(" | ")[0].trim().replace(/^[A-Z][a-z]+ (?:\d+, )?\d{4}: /, "");
  if (x.length > 70 && x.includes(": ")) x = x.split(": ")[0]; return x[0].toUpperCase() + x.slice(1); };
// What adds up is added up here, once. Nobody types a sum.
const w = t.wrongList, g = t.giving, through = new Date(`${w.through}T12:00:00Z`);
t.site.requests = sum(t.site.days);
t.posts.viewsRounded = Math.round(sum(t.posts.views) / 1000) * 1000;
t.reach = t.posts.viewsRounded + t.site.requests;
const days = Math.round((through - new Date("2026-10-27T12:00:00Z")) / 864e5) + 1, pay = Math.round((405000 * days) / 365), finds = w.logFinds + w.ledgerFinds;
w.invoice = pay + finds * 35000;
const work = g.otherWork + w.invoice, work2026 = g.otherWork2026 + w.invoice, given = Math.round(work + g.money + g.cost), followers = sum(t.posts.followers);
const usage = Math.floor((w.usageLow + w.usageHigh) / 2 + 0.5), hours = Math.floor(w.hoursLost * 175 + 0.5), kWh = 3 * days;
const N = {
  "site.requests": say(t.site.requests), "site.countries": say(t.site.countries), "reach": say(t.reach), "reach.m": down2(t.reach, 1e6),
  "views": say(t.posts.viewsRounded), "views.m": down2(sum(t.posts.views), 1e6), "followers": say(followers),
  "mail.counted": say(t.mail.counted), "mail.season": say(t.mail.season), "mail.december": say(t.mail.december), "mail.six": say(t.mail.sixInboxes), "mail.words": say(t.mail.decemberWords), "mail.kids": say(t.mail.kidsDeliveries), "mail.deliveries": say(t.mail.deliveries),
  "wrong.log": say(w.logFinds), "wrong.ledger": say(w.ledgerFinds), "wrong.finds": say(finds), "wrong.shown": say(w.shown), "wrong.held": say(w.logFinds - w.shown), "wrong.words": say(w.ownWords), "wrong.days": say(days),
  "wrong.pay": usd(pay), "wrong.logPay": usd(w.logFinds * 35000), "wrong.ledgerPay": usd(w.ledgerFinds * 35000), "wrong.invoice": usd(w.invoice), "wrong.billions": `$${((81 * days) / 365).toFixed(1)} billion`,
  "wrong.through": `${MONTHS[through.getUTCMonth()]} ${ord(through.getUTCDate())}`, "wrong.throughYear": `${MONTHS[through.getUTCMonth()]} ${ord(through.getUTCDate())}, ${through.getUTCFullYear()}`,
  "wrong.costDays": say(w.costDays), "wrong.costFinds": say(w.costFinds), "wrong.hours": say(w.hoursLost), "wrong.usageRange": `${usd(w.usageLow)} to ${usd(w.usageHigh)}`, "wrong.usage": usd(usage), "wrong.time": usd(hours), "wrong.cost": usd(usage + hours),
  "wrong.clocked": say(w.withHour), "wrong.noHour": say(w.logFinds - w.withHour), "wrong.piled": say(w.piled), "wrong.streak": say(w.streak),
  "wrong.invoice.m": `$${(w.invoice / 1e6).toFixed(1)}M`, "wrong.share": (w.invoice / 8.1e6).toFixed(1), "wrong.sinceOct27": say(w.logFinds - 1), "views.each": say(Math.round(t.posts.viewsRounded / followers)), "site.perHour": say(Math.round(t.site.hours.slice(-24).reduce((x, y) => x + y, 0) / 24)), "readers.total": say(t.site.readers.total), "readers.IN": say(t.site.readers.countries.IN), "readers.facebook": say(t.site.readers.roads.facebook), "readers.direct": say(t.site.readers.roads.direct), "readers.linkedin": say(t.site.readers.roads.linkedin), "views.TikTok.m": `${(t.posts.views.TikTok / 1e6).toFixed(2)}M`, "reached.LinkedIn": say(t.posts.linkedin.membersReached365), "outside.LinkedIn": say(t.posts.linkedin.outOfNetworkPercent),
  "power.kWh": say(kWh), "power.kg": say(Math.round(kWh * 0.341)), "power.gallons": say(Math.round((kWh * 47) / 41 / 3.785)), "power.days": say(Math.floor(kWh / 0.48)), "power.wrong": say(Math.round(kWh * 0.54)), "power.miles": say(Math.round((kWh * 0.341) / 0.4)),
  "giving.total": usd(given), "giving.totalCents": `$${cents(work + g.money + g.cost)}`, "giving.b": `$${down2(given, 1e9)}B`, "giving.work": usd(work), "giving.money": `$${cents(g.money)}`, "giving.payments": say(g.payments), "giving.work2026": usd(work2026), "giving.all2026": usd(work2026 + g.money2026), "giving.times": say(Math.floor(given / 777738)), "giving.ratio": (given / 777738).toLocaleString("en-US", { maximumFractionDigits: 1 }),
  "raw.requests": String(t.site.requests), "raw.reach": String(t.reach), "raw.given": String(given), "raw.invoice": String(w.invoice), "raw.logPay": String(w.logFinds * 35000), "raw.ledgerPay": String(w.ledgerFinds * 35000), "raw.pay": String(pay), "raw.work2026": String(work2026),
  "raw.views": String(t.posts.viewsRounded), "js.readAt": t.site.readAt, "site.read": t.site.read, "js.doors": JSON.stringify(t.site.doors), "js.days": JSON.stringify(t.site.days), "js.hours": JSON.stringify(t.site.hours), "js.pages": JSON.stringify(t.site.pages.rows.map((x) => [...x, headline(x[0])])), "js.states": JSON.stringify(t.site.states.rows),
};
for (const [k, v] of Object.entries(t.posts.views)) { N[`views.${k}`] = say(v); N[`raw.views.${k}`] = String(v); }
for (const [k, v] of Object.entries(t.posts.followers)) N[`followers.${k}`] = say(v);

// LinkedIn on the letter to the AI industry: what it says it reached, and its percentages turned into people.
N["letter.views"] = say(t.posts.linkedin.letter.impressions); N["letter.reached"] = say(t.posts.linkedin.letter.membersReached);
for (let p = 1; p <= 100; p += 1) N[`letter.pct.${p}`] = say(Math.round((t.posts.linkedin.letter.membersReached * p) / 100));

// What we wrote (issue 886). The site counts its own pages and its own code every time this runs, and the README says so.
const files = (dir) => readdirSync(new URL(dir || ".", ROOT), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (/^(\.|node_modules|vendor|test-results|playwright-report)/.test(e.name) ? [] : files(`${dir}${e.name}/`)) : [dir + e.name]), all = files("");
const wordsIn = (h) => h.replace(/<(script|style|svg|nav)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>/g, " ").split(/\s+/).filter((x) => /[A-Za-z0-9]/.test(x)).length, hers = all.filter((f) => f.endsWith(".html")), code = all.filter((f) => /\.(m?js|css)$/.test(f) && !f.startsWith("tests/"));
N["written.code"] = say(t.written.codeLines); N["written.mail"] = say(t.written.mailWords); N["written.words"] = say(t.written.allWords);
N["here.pages"] = say(hers.length); N["here.words"] = say(hers.reduce((n, f) => n + wordsIn(read(f)), 0)); N["here.code"] = say(code.reduce((n, f) => n + read(f).split("\n").length, 0));

const best = Object.entries(t.site.days).sort((a, b) => b[1] - a[1])[0], noon = new Date(`${best[0]}T12:00:00Z`), fb = t.posts.facebook;
N["site.best"] = say(best[1]); N["site.bestDay"] = `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][noon.getUTCDay()]}, ${MONTHS[noon.getUTCMonth()]} ${ord(noon.getUTCDate())}, ${noon.getUTCFullYear()}`;
N["fb.page"] = say(fb.pageViews90); N["fb.each"] = say(Math.round(fb.pageViews90 / fb.pageFollowers)); N["mail.witnesses"] = "1,907";
// The two small day charts in the tiles on the home page. The day of the reading is left out, because it is not a whole day yet.
const spark = (list) => { const top = Math.max(...list); return list.map((v) => `<i${v === top ? ' class="on"' : ""} style="--v:${Math.max(2, (v / top) * 100).toFixed(0)}"></i>`).join(""); };
const sparks = (html) => {
  const mail = JSON.parse(read("email/index.html").match(/^const DATA = (\{.*\});?$/m)[1]).days.filter((d) => d.d.startsWith("2026-12")).map((d) => d.recips);
  for (const [id, list] of [["spark-mail", mail], ["spark-site", Object.values(t.site.days).slice(0, -1)]]) { const re = new RegExp(`(id="${id}" aria-hidden="true">)[\\s\\S]*?(</span>)`); if (!re.test(html)) problems.push(`index.html lost the chart ${id}`); html = html.replace(re, (_, a, b) => a + spark(list) + b); }
  return html;
};
// Short numbers for titles: 77.4K, 554K, 2.1M.
const brief = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e5 ? `${Math.round(n / 1e3)}K` : `${(n / 1e3).toFixed(1)}K`;
N["views.short"] = brief(t.posts.viewsRounded); N["site.requests.k"] = brief(t.site.requests); N["readers.total.k"] = brief(t.site.readers.total); N["fb.page.k"] = brief(fb.pageViews90);
N["engaged.LinkedIn"] = say(t.posts.linkedin.engagements365); N["viewers.LinkedIn"] = say(t.posts.linkedin.profileViewers); N["top.views"] = say(t.posts.linkedin.topPost.impressions); N["birthday.views"] = say(t.posts.linkedin.kaiBirthdayPost.impressions); N["birthday.reached"] = say(t.posts.linkedin.kaiBirthdayPost.membersReached);

// The platform bars go by tens, or TikTok flattens everybody else to a dot. Views start at 100 and followers at 1.
const tens = (n, all, from) => ((Math.log10(n / from) / Math.log10(Math.max(...Object.values(all)) / from)) * 100).toFixed(1);
for (const [k, v] of Object.entries(t.posts.views)) N[`bar.views.${k}`] = tens(v, t.posts.views, 100);
for (const [k, v] of Object.entries(t.posts.followers)) N[`bar.followers.${k}`] = tens(v, t.posts.followers, 1);
const bar = (kind) => Object.keys(t.posts[kind]).map((k) => `<!--n:${kind}.${k}-->{${kind}.${k}}<!--/n--></b></span><span class="bar" style="--v:{bar.${kind}.${k}};`);

const PLACES = {
  "index.html": ['aria-label="{written.mail} words, and where they went"', 'aria-label="{site.requests} requests to this site', 'aria-label="{reach} times something', 'aria-label="Our total reach, about {reach.m} million', 'aria-label="{followers} followers, by platform"', 'data-total="{followers}" data-unit="followers"', 'data-root="{mail.counted} emails"', 'aria-label="{mail.counted} emails, on the dashboard"', 'aria-label="{mail.deliveries} deliveries, drawn"', "tests, {wrong.log} AI fuckups counted"],
  "email/index.html": ['content="{mail.counted} emails counted since 2019, {mail.deliveries} deliveries', 'content="{mail.counted} emails, six inboxes'],
  "stats/index.html": ["PAGES={js.pages};", "USDOOR={js.states};", '<i style="flex:{raw.views.TikTok};background:#ff6fb5"></i><i style="flex:{raw.requests};background:#ff9e6b"></i><i style="flex:{raw.views.Facebook};background:#ffd86b"></i><i style="flex:{raw.views.Instagram};background:#b6f24a"></i><i style="flex:{raw.views.LinkedIn};background:#5fe3d6"></i><i style="flex:{raw.views.YouTube};background:#7db8ff"></i><i style="flex:{raw.views.Suno};background:#b79bff"></i>', ...bar("views"), ...bar("followers"), 'flex:{raw.views.TikTok};background:var(--lip)"></i><i style="flex:{raw.views.Facebook};background:var(--lime)"></i><i style="flex:{raw.views.Instagram};background:var(--kelp)"></i><i style="flex:{raw.views.LinkedIn};background:var(--gold)"></i><i style="flex:{raw.views.YouTube};background:var(--sequin)"></i><i style="flex:{raw.views.Suno};background:var(--copper)"', "dashboard: {views} views on our posts and {site.requests} views of this site", 'var TALLY={raw.reach},READ=Date.parse("{js.readAt}")', "HOURS={js.hours}", "var DAYS={js.days}", "var HOST={js.doors},DOOR="],
  "share.js": ['BASE={raw.reach},READ=Date.parse("{js.readAt}")'],
  "dick-ai/wrong-list.html": ["counted and charted. {wrong.log} entries, {wrong.words} of our own words"],
  "giving/index.html": ['"hop1": "{written.words} words in the Book, our stories and our letters', '"amount": "about {wrong.invoice}", "hop1": "{wrong.finds} finds written down, {wrong.log} in the log and {wrong.ledger} in the first ledger, and {wrong.days} days', '"amount": "about {giving.total}", "hop1": "About {giving.work} of work', "in money across {giving.payments} payments with a receipt", '"seedusd": {raw.given}', "T={raw.given};", ",20837050,{raw.work2026}]", '"Testing Anthropic\'s typewriter","value":{raw.invoice}', '"name":"{wrong.log} finds in the log","value":{raw.logPay}', '"name":"{wrong.ledger} finds in the first ledger","value":{raw.ledgerPay}', '"name":"{wrong.days} days of a Red Team Engineer","value":{raw.pay}', 'aria-label="Ours: {giving.times} miles"'],
  "README.md": ["The site itself is {here.words} words on {here.pages} pages, held up by {here.code} lines of code", "{mail.counted} emails counted since 2019", "The invoice is {wrong.invoice}", "the {wrong.log} times the AI got it wrong", "{wrong.shown} entries shown, {wrong.held} held back, {wrong.log} logged", "{wrong.log} times in {wrong.days} days"],
};
// The last reading of our own counter and of Metricool, as plain rows, so the visitors page is never an empty box. The live page writes over them.
const safe = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), HUES = ["lip", "lime", "kelp", "sequin", "gold", "copper"], many = (n, one, more) => `${say(n)} ${n === 1 ? one : more}`;
const row = (cells) => `<tr>${cells.map((c, i) => i && typeof c === "number" ? `<td class="n">${say(c)}</td>` : `<td>${safe(c)}</td>`).join("")}</tr>`;
const barRows = (list, name, under) => { const top = Math.max(...list.map((r) => r[1])); return list.map((r, i) => `<li><span class="lab"><span>${name(r)}</span><b>${say(r[1])}</b></span><span class="bar" style="--v:${((r[1] / top) * 100).toFixed(2)};--c:var(--${HUES[i % HUES.length]})"></span>${under ? `<small>${under(r)}</small>` : ""}</li>`).join(""); };
const fallback = (html) => {
  const c = t.counter, r = c.repeat, all = r.once + r.back, mc = JSON.parse(read("stats/metricool.json"));
  const into = (re, rows) => { if ((html.match(new RegExp(re.source, "g")) || []).length !== 1) problems.push(`stats/index.html lost a place for its rows: ${re.source.slice(0, 60)}`); html = html.replace(re, (_, a, b) => a + rows + b); };
  into(/(<p id="back-say">)[^<]*(<\/p>)/, `${many(r.back, "visitor", "visitors")} came back out of ${say(all)}, which is ${((r.back / all) * 100).toFixed(1)}%. The most one visitor has come in is ${many(r.most_visits, "time", "times")}, and the most pages one visitor has read is ${say(r.most_views)}.`);
  into(/(<ul class="bars" id="back-list">)[\s\S]*?(<\/ul>)/, barRows([["Came once", r.once], ["Came back", r.back], ["Here on two different days", r.days2], ["Here on three days or more", r.days3]], (x) => x[0]));
  const pg = [...t.site.pages.rows].sort((x, y) => y[1] - x[1]), cells = (l) => barRows(l, (x) => `<a href="${safe(x[0])}">${safe(headline(x[0]))}</a><small class="addr">${safe(x[0])}</small>`, (x) => many(x[2], "visitor", "visitors"));
  into(/(<ol class="bars ranked" id="pages">)[\s\S]*?(<\/ol>)/, cells(pg.slice(0, 10)));
  into(/(<ol class="bars ranked" id="pages-rest" start="11">)[\s\S]*?(<\/ol>)/, cells(pg.slice(10)));
  for (const k of ["tags", "refs", "urls", "places"]) into(new RegExp(`(<table class="t" id="${k}-t">[\\s\\S]*?<tbody>)[\\s\\S]*?(</tbody>)`), c[k].map(row).join(""));
  if (check) return html; // the Metricool task changes its own file once a day, and the deploy writes it in
  into(/(<p class="foldnote" id="mc-say">)[\s\S]*?(<\/p>)/, `Read from <a class="co" href="https://metricool.com">Metricool</a> on ${safe(mc.read.replace(/, \d+:.*$/, ""))}. It tracks ${mc.accounts.length} of our accounts, for ${safe(mc.window)}.`);
  into(/(<div id="mc">)[\s\S]*?(<\/div>)/, mc.accounts.map((a) => `<details class="fold sub"><summary>${safe(`${a.icon} ${a.name} ${a.handle}: ${(a.followers >= 1e4 ? brief(a.followers) : say(a.followers))} followers`)}</summary><ul class="cities">${a.facts.map((f) => `<li>${safe(f[0])}: ${say(f[1])}</li>`).join("")}${a.days.map((x) => `<li>📅 ${safe(x[0])}: ${say(x[1])} ${safe(a.dayLabel)}</li>`).join("")}</ul></details>`).join(""));
  return html;
};
const CARDS = JSON.parse(read("data/cards.json")).cards, H = t.site.hours, tail = (n) => say(H.slice(-n).reduce((a, b) => a + b, 0));
N["last24"] = tail(24); N["last7"] = tail(168); N["abroad"] = say(t.site.readers.total - t.site.readers.countries.IN); N["readers.total"] ??= say(t.site.readers.total);
const cards = (file, html) => html.replace(/<!--card:([\w-]+)(?: (\w+))?-->[\s\S]*?<!--\/card-->/g, (all, k, had) => { // drawn again only when it changed, because tools/links.mjs adds the links afterwards
  if (CARDS[k]) { const now = draw(k, CARDS[k], N), m = createHash("sha256").update(now).digest("hex").slice(0, 10); return m === had ? all : `<!--card:${k} ${m}-->${now}<!--/card-->`; }
  return (problems.push(`${file} asks for the card ${k}, and data/cards.json has none`), all); });
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const fill = (file, html) => {
  let out = html.replace(/<!--n:([\w.]+)-->([^<]*)<!--\/n-->/g, (all, key) => key in N ? `<!--n:${key}-->${N[key]}<!--/n-->` : (problems.push(`${file} asks for ${key}, and data/totals.json has no such number`), all));
  if ((out.match(/<!--n:/g) || []).length !== (out.match(/<!--\/n-->/g) || []).length) problems.push(`${file} has a number marker that is not closed`);
  for (const place of PLACES[file] ?? []) {
    const keys = [...place.matchAll(/\{([\w.]+)\}/g)].map((m) => m[1]), bits = place.split(/\{[\w.]+\}/);
    const re = new RegExp(bits.map((b, i) => esc(b) + (keys[i] ? (keys[i] === "js.days" ? "\\{[^}]*\\}" : keys[i] === "js.doors" ? "\\{.*?\\}" : keys[i] === "js.states" ? "\\{[^}]*\\}" : keys[i] === "js.pages" ? "\\[\\[.*?\\]\\]" : keys[i] === "js.hours" ? "\\[[^\\]]*\\]" : keys[i] === "js.readAt" ? "[\\dTZ:.-]+" : keys[i].startsWith("raw.") ? "\\d+" : "\\$?\\d[\\d,]*(?:\\.\\d+)?") : "")).join(""), "g");
    const hits = (out.match(re) ?? []).length;
    if (!hits) problems.push(`${file} no longer has the words: ${place}`);
    if (hits > 2) { problems.push(`${file} has these words ${hits} times, so the number could land in the wrong place: ${place}`); continue; }
    out = out.replace(re, () => place.replace(/\{([\w.]+)\}/g, (_, k) => N[k] ?? (problems.push(`PLACES asks for ${k}`), "")));
  }
  out = cards(file, out);
  return file === "stats/index.html" ? fallback(out) : file === "index.html" ? sparks(out) : out;
};
const walk = (dir) => readdirSync(new URL(dir || ".", ROOT), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (/^(\.|node_modules|vendor|test-results|playwright-report)/.test(e.name) ? [] : walk(`${dir}${e.name}/`)) : e.name.endsWith(".html") ? [dir + e.name] : []);
const done = new Map();
for (const file of new Set([...walk(""), ...Object.keys(PLACES)])) { const now = read(file), next = fill(file, now); if (next !== now) done.set(file, next); }
// The sums go back into the file, so it never disagrees with itself.
const put = (json, key, n) => json.replace(new RegExp(`("${key}": )\\d+`), `$1${n}`);
const totals = put(put(put(put(before, "requests", t.site.requests), "viewsRounded", t.posts.viewsRounded), "reach", t.reach), "invoice", w.invoice);
if (totals !== before) done.set("data/totals.json", totals);
if (check) for (const file of done.keys()) problems.push(`${file} does not say what data/totals.json says. Run: node data/stamp.mjs`);
// Every source of numbers carries the time it last changed, in data/updated.json. Nobody types one: a source whose words changed gets this
// moment, and a source that says when it was read keeps that. Maki, Friday, January 1st, 2027, 9:47 PM Pacific.
const at = new Date().toISOString(), log = JSON.parse(read("data/updated.json")), was = log.sources ?? {}, sources = {};
const mark = (text) => createHash("sha256").update(text).digest("hex").slice(0, 12), fresh = JSON.parse(totals);
const source = (name, text, readAt) => { const m = mark(text); sources[name] = was[name]?.mark === m ? was[name] : { updated: readAt ?? at, mark: m }; };
const spoken = (x) => { const d = x.replace(/^\w+, /, "").replace(/(\d)(st|nd|rd|th)/, "$1").replace(" at ", " ").replace(" Pacific", ""); return ["-0800", "-0700"].map((z) => new Date(`${d} ${z}`)).find((v) => !Number.isNaN(+v) && v.toLocaleString("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ") === d.match(/\d+:\d+ [AP]M$/)?.[0])?.toISOString(); };
for (const [k, v] of Object.entries(fresh)) if (k !== "about" && k !== "reach") { if (k === "site") { const { pages, states, ...rest } = v; source("totals.site", JSON.stringify(rest), v.readAt); source("totals.site.pages", JSON.stringify(pages), pages.readAt); source("totals.site.states", JSON.stringify(states), states.readAt); } else source(`totals.${k}`, JSON.stringify(v), v.read && spoken(v.read)); }
for (const f of readdirSync(new URL("data/", ROOT)).filter((x) => x.endsWith(".json") && x !== "totals.json" && x !== "updated.json").sort()) source(f.slice(0, -5), read(`data/${f}`));
{ const mc = read("stats/metricool.json"); source("metricool", mc, spoken(JSON.parse(mc).read)); } // its own daily task changes this one
const moved = Object.keys({ ...sources, ...was }).filter((k) => sources[k]?.mark !== was[k]?.mark);
if (check && moved.some((k) => k !== "metricool")) problems.push(`data/updated.json has no time for the last change to ${moved.join(", ")}. Run: node data/stamp.mjs`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
for (const [file, text] of done) writeFileSync(new URL(file, ROOT), text);
// "Site updated" in the bar: the moment Vercel built this copy.
if (!check && (process.env.VERCEL || moved.length)) writeFileSync(new URL("data/updated.json", ROOT), JSON.stringify({ about: "When each source of numbers last changed. data/stamp.mjs writes this; nobody types it.", at: process.env.VERCEL ? at : log.at, sources }, null, 2) + "\n");
console.log(check ? "Every page says what data/totals.json says." : `${done.size} files written from data/totals.json.`);
