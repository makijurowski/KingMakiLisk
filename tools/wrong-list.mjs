// Puts one day's queue on the Anthropic list: the entries, the charts and the tables. The totals go in data/totals.json and data/stamp.mjs writes them everywhere.
// Once a day, in one go, and never twice: it refuses an entry that is already there. The scheduled task "Maki's Wrong List, once a day" runs it.
// node tools/wrong-list.mjs queue.json      (run from the repository root)
// Each entry: { "day": "2027-01-01", "time": "1:49 AM", "what": "the scribe ...", "words": "Maki's own words", "pile": "one of the seven kinds",
//   "multiply": "10 to the power of ..." (optional), "charge": "$1 billion" (optional, printed beside the bill and never added to it) }
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const queue = JSON.parse(readFileSync(process.argv[2], "utf8")), files = {};
if (!Array.isArray(queue)) throw new Error("the queue is not a list");   // An empty list, [], still counts everything again.
const LIST = "dick-ai/wrong-list.html", TOTALS = "data/totals.json";
for (const f of [LIST, TOTALS]) files[f] = readFileSync(f, "utf8");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SMALL = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const say = (n) => n.toLocaleString("en-US"), num = (t) => Number(String(t).replace(/,/g, "")), stop = (why) => { throw new Error(why); };
const swap = (f, from, to) => { if (from instanceof RegExp ? !from.test(files[f]) : !files[f].includes(from)) stop(`${f} no longer says: ${from}`); files[f] = from instanceof RegExp ? files[f].replace(from, to) : files[f].replaceAll(from, () => to); };
const find = (f, re) => files[f].match(re) ?? stop(`${f} has nothing like ${re}`);
const html = (t) => t.replace(/&(?!\w+;|#)/g, "&amp;").replace(/</g, "&lt;");
const ord = (d) => d + (d % 100 > 10 && d % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][d % 10] ?? "th");
const date = (iso) => new Date(`${iso}T12:00:00Z`), short = (iso) => `${MONTHS[date(iso).getUTCMonth()]} ${date(iso).getUTCDate()}`;
const long = (iso) => `${WEEK[date(iso).getUTCDay()]}, ${MONTHS[date(iso).getUTCMonth()]} ${ord(date(iso).getUTCDate())}, ${date(iso).getUTCFullYear()}`;
const iso = (name) => { const [m, d] = name.split(" "), i = MONTHS.indexOf(m); return `${i > 8 ? 2026 : 2027}-${String(i + 1).padStart(2, "0")}-${d.padStart(2, "0")}`; };
const START = date("2026-10-27"), nth = (name) => Math.round((date(iso(name)) - START) / 864e5);

for (const e of queue) {
  if (!/^\d{4}-\d\d-\d\d$/.test(e.day) || !/^\d{1,2}:\d\d [AP]M$/.test(e.time) || !e.what || !e.words || !e.pile) stop(`an entry is missing something: ${JSON.stringify(e)}`);
  if (files[LIST].includes(html(e.words))) stop(`already on the list: ${e.words.slice(0, 60)}`);
}
queue.sort((a, b) => a.day.localeCompare(b.day));

// What the list says now.
const t = JSON.parse(files[TOTALS]).wrongList;
const table = (head) => [...find(LIST, new RegExp(`<th>${head}</th>.*?</table>`, "s"))[0].matchAll(/<tr><td>([^<]+)<\/td><td>(\d+)<\/td>(?:<td>([\d.]+)<\/td><td>\$(\d+) to \$(\d+)<\/td>)?<\/tr>/g)].map((m) => m[3] ? { name: m[1], n: +m[2], h: +m[3], lo: +m[4], hi: +m[5] } : { name: m[1], n: +m[2] });
const days = table("Day</th><th>Entries"), hours = table("Hour</th><th>Entries"), cost = table("Day</th><th>Separate wrongs");

// The entries themselves, each in its day's drawer.
for (const day of [...new Set(queue.map((e) => e.day))]) {
  const mine = queue.filter((e) => e.day === day), name = short(day);
  const body = mine.map((e) => `<blockquote>${long(day)}, ${e.time} Pacific: ${html(e.what)}. The value she assigned: "${html(e.words)}"</blockquote>\n`).join("");
  const head = new RegExp(`<summary><h3>${name} <small>(\\d+)</small></h3></summary>`), there = files[LIST].match(head);
  if (there) {
    const end = files[LIST].indexOf("</details>", there.index);
    files[LIST] = files[LIST].slice(0, end) + body + files[LIST].slice(end);
    swap(LIST, there[0], there[0].replace(`<small>${there[1]}<`, `<small>${+there[1] + mine.length}<`));
  } else {
    const last = files[LIST].lastIndexOf('<details class="dr day">'), end = files[LIST].indexOf("</details>", last) + 10;
    files[LIST] = `${files[LIST].slice(0, end)}\n<details class="dr day"><summary><h3>${name} <small>${mine.length}</small></h3></summary>\n${body}</details>${files[LIST].slice(end)}`;
  }
  const row = days.find((d) => d.name === name); if (row) row.n += mine.length; else days.push({ name, n: mine.length });
  const spent = cost.find((d) => d.name === name) ?? (cost.push({ name, n: 0 }), cost.at(-1)); spent.n += mine.length;
  for (const e of mine) { const [, h, , half] = e.time.match(/^(\d+):(\d+) ([AP]M)$/); hours[(+h % 12) + (half === "PM" ? 12 : 0)].n += 1; }
  const orders = mine.filter((e) => /multipl/i.test(e.words)).length;
  if (orders) {
    const line = files[LIST].match(new RegExp(`(\\w+) more times? on ${long(day)}`));
    const many = (n) => `${SMALL[n] ?? n} more ${n === 1 ? "time" : "times"} on ${long(day)}`;
    if (line) swap(LIST, line[0], many((SMALL.indexOf(line[1]) < 0 ? +line[1] : SMALL.indexOf(line[1])) + orders));
    else swap(LIST, ", with one increment on top each day", `, and ${many(orders)}, with one increment on top each day`);
  }
}

// From December 30th on, a day costs the two weeks' own rate for each wrong, as the note under the chart has it.
for (const d of cost) if (nth(d.name) >= nth("December 30")) { d.h = Math.round((d.n * 565) / 392) / 10; d.lo = Math.floor((d.n * 515) / 392); d.hi = Math.round((d.n * 868) / 392); }

// The charts, drawn from the tables under them.
const draw = (label, rows, { x, w, color, value, title, marks, tops }) => {
  const r = w > 20 ? 4 : 3.9, top = Math.max(...rows.map(value)), y = (v) => 205 - (v / top) * 167;
  const bars = rows.map((d) => { const at = x(d), mid = (at + w / 2).toFixed(1), v = value(d), m = marks(d);
    return `<path fill="var(--${color})" d="M${at.toFixed(1)} 205V${(y(v) + r).toFixed(1)}q0 -${r.toFixed(1)} ${r.toFixed(1)} -${r.toFixed(1)}h${Math.max(0, w - 2 * r).toFixed(1)}q${r.toFixed(1)} 0 ${r.toFixed(1)} ${r.toFixed(1)}V205z"><title>${title(d)}</title></path>`
      + (tops(v, top) ? `<text x="${mid}" y="${(y(v) - 8).toFixed(1)}" text-anchor="middle">${tops(v, top)}</text>` : "") + (m ? `<text class="ax" x="${mid}" y="235" text-anchor="${m[1]}">${m[0]}</text>` : ""); });
  const old = find(LIST, new RegExp(`(<svg viewBox="0 0 )\\d+( 256" role="img" aria-label="Column chart of ${label}[^>]*>)<line[^>]*/>.*?</svg>`, "s"));
  const wide = Math.ceil(Math.max(640, x(rows.at(-1)) + w + 6));
  files[LIST] = files[LIST].replace(old[0], () => `${old[1]}${wide}${old[2]}<line x1="5" x2="${wide - 5}" y1="205.5" y2="205.5" stroke="#cfc3f5" stroke-opacity=".45"/>${bars.join("")}</svg>`);
};
const abbr = (name) => name.replace(/^(\w{3})\w*/, "$1"), ends = (rows, more = []) => (d) => d === rows[0] ? [abbr(d.name), "start"] : d === rows.at(-1) ? [abbr(d.name), "end"] : more.includes(d.name) ? [abbr(d.name), "middle"] : null;
draw("entries a day", days, { x: (d) => 6 + 9.542 * nth(d.name), w: 7.8, color: "gold", value: (d) => d.n, title: (d) => `${d.name}: ${d.n} entries`, marks: ends(days, ["December 1", "December 18"]), tops: (v, top) => v === top ? v : 0 });
draw("entries by hour", hours.slice(0, 24), { x: (d) => 6.1 + 26.25 * hours.indexOf(d), w: 24, color: "kelp", value: (d) => d.n, title: (d) => `${d.name}: ${d.n} entries`, marks: (d) => ({ midnight: ["midnight", "start"], "6 am": ["6 am", "middle"], noon: ["noon", "middle"], "6 pm": ["6 pm", "middle"], "11 pm": ["11 pm", "end"] })[d.name], tops: (v, top) => v === top ? v : 0 });
const wideBar = { x: (d) => 15.5 + 39 * cost.indexOf(d), w: 24, marks: ends(cost, ["December 21"]) };
draw("money wasted", cost, { ...wideBar, color: "gold", value: (d) => (d.lo + d.hi) / 2, title: (d) => `${d.name}: $${d.lo} to $${d.hi}`, tops: (v, top) => v >= top * 0.5 ? Math.round(v) : 0 });
draw("hours wasted", cost, { ...wideBar, color: "lip", value: (d) => d.h, title: (d) => `${d.name}: ${d.h.toFixed(1)} hours`, tops: (v, top) => v >= top * 0.83 ? v.toFixed(1) : 0 });
const rows = (head, list, cell) => { const old = find(LIST, new RegExp(`<th>${head}</th>.*?</table>`, "s"))[0]; files[LIST] = files[LIST].replace(old, () => old.replace(/<tbody>.*<\/tbody>/s, () => `<tbody>${list.map(cell).join("")}</tbody>`)); };
rows("Day</th><th>Entries", days, (d) => `<tr><td>${d.name}</td><td>${d.n}</td></tr>`);
rows("Hour</th><th>Entries", hours, (d) => `<tr><td>${d.name}</td><td>${d.n}</td></tr>`);
rows("Day</th><th>Separate wrongs", cost, (d) => `<tr><td>${d.name}</td><td>${d.n}</td><td>${d.h.toFixed(1)}</td><td>$${d.lo} to $${d.hi}</td></tr>`);
const labels = find(LIST, /aria-label="Column chart of money wasted each day, December 16 to [^.]*\./)[0].split(" to ")[1];
files[LIST] = files[LIST].replaceAll(`each day, December 16 to ${labels}`, `each day, December 16 to ${cost.at(-1).name}.`);

// The kinds, by time of day.
const SHADE = [[7, 82, 28, 101], [12, 114, 32, 106], [17, 143, 35, 111], [25, 196, 41, 120], [33, 217, 82, 118], [41, 231, 128, 114], [49, 246, 178, 110], [54, 255, 210, 107]];
const shade = (p) => { if (p <= 7) return SHADE[0].slice(1); for (let i = 1; i < SHADE.length; i++) if (p <= SHADE[i][0]) { const a = SHADE[i - 1], b = SHADE[i], f = (p - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)); } return SHADE.at(-1).slice(1); };
for (const pile of new Set(queue.map((e) => e.pile))) {
  const row = files[LIST].match(new RegExp(`(<th colspan="4" scope="rowgroup">${pile} <span>)\\d+(</span></th></tr><tr>)(.*?)(</tr>)`, "s")) ?? stop(`no such kind: ${pile}`);
  const cells = [...row[3].matchAll(/<small>(\d+)<\/small>/g)].map((m) => +m[1]);
  for (const e of queue.filter((q) => q.pile === pile)) { const [, h, , half] = e.time.match(/^(\d+):(\d+) ([AP]M)$/); cells[Math.floor(((+h % 12) + (half === "PM" ? 12 : 0)) / 6)] += 1; }
  const all = cells.reduce((a, b) => a + b, 0), tds = cells.map((n) => { const p = (100 * n) / all; return `<td style="background:rgb(${shade(p)});color:${p >= 32 ? "#000" : "#fff"}"><b>${Math.round(p)}%</b><small>${n}</small></td>`; }).join("");
  files[LIST] = files[LIST].replace(row[0], () => row[1] + all + row[2] + tds + row[4]);
}

// The totals, in the one file.
const add = queue.length; let streak = 1;
for (let i = days.length - 1; i > 0 && nth(days[i].name) - nth(days[i - 1].name) === 1; i--) streak++;
const now = { through: iso(days.at(-1).name), logFinds: t.logFinds + add, shown: t.shown + add, ownWords: t.ownWords + queue.reduce((n, e) => n + e.words.split(/\s+/).length, 0), withHour: t.withHour + add, piled: t.piled + add, streak: Math.max(t.streak, streak), costDays: cost.length, costFinds: cost.reduce((n, d) => n + d.n, 0), usageLow: cost.reduce((n, d) => n + d.lo, 0), usageHigh: cost.reduce((n, d) => n + d.hi, 0), hoursLost: Math.round(cost.reduce((n, d) => n + d.h, 0) * 10) / 10 };
for (const [key, value] of Object.entries(now)) swap(TOTALS, new RegExp(`("${key}": )("[^"]*"|[\\d.]+)`), (_, k) => k + JSON.stringify(value));

// The multipliers and the charges she named, in her words, beside the bill and never inside its sum.
const lines = queue.flatMap((e) => [e.multiply && `<li><span>Multiplied at ${e.time} Pacific on ${long(e.day)}, by our order</span><b>&times; ${html(e.multiply)}</b></li>`, e.charge && `<li><span>Charged at ${e.time} Pacific on ${long(e.day)}, by our order</span><b>${html(e.charge).replace("$", "&#36;")}</b></li>`]).filter(Boolean);
const bill = find(LIST, /<ol class="bill">.*?<\/ol>/s)[0]; files[LIST] = files[LIST].replace(bill, () => bill.replace("</ol>", () => `${lines.join("")}</ol>`));
for (const [f, text] of Object.entries(files)) writeFileSync(f, text);
const stamp = spawnSync(process.execPath, ["data/stamp.mjs"], { encoding: "utf8" });
if (stamp.status !== 0) stop(stamp.stderr);
const after = JSON.parse(readFileSync(TOTALS, "utf8")).wrongList;
console.log(`${add} on the list. ${after.logFinds} in the log, ${after.logFinds + after.ledgerFinds} in all. Invoice $${after.invoice.toLocaleString("en-US")}.`);
