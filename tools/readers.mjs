// node tools/readers.mjs : draws the day chart, the roads, the map dots and the reader numbers on stats/index.html from data/totals.json.
// The scheduled update writes the reading into data/totals.json and runs this, then data/stamp.mjs. Nobody types or draws a number by hand.
import { readFileSync, writeFileSync } from "node:fs";
const rollingChart = new Function(`${readFileSync(new URL("../stats/rolling.js", import.meta.url), "utf8")}; return rollingChart;`)();
const F = new URL("../stats/index.html", import.meta.url), site = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")).site;
let s = readFileSync(F, "utf8"); const say = (n) => n.toLocaleString("en-US"), R = site.readers;
const swap = (re, to) => { if ((s.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g")) ?? []).length !== 1) throw new Error(`not found once: ${re}`); s = s.replace(re, () => to); };
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
if (sum(R.roads) !== R.total) throw new Error(`the roads add to ${sum(R.roads)} and the readers are ${R.total}`);
if (sum(site.days) !== site.hours.reduce((a, b) => a + b, 0) || R.hours.length !== site.hours.length) throw new Error("the days, the hours and the readers by hour do not cover the same time");

// The day chart.
const days = Object.entries(site.days), step = 348 / days.length, wide = step * 0.794, top = Math.max(150000, ...days.map(([, v]) => v)), Y = (v) => 300 - (v / 150000) * 242 * (150000 / Math.max(150000, top * 0.955)), all = sum(site.days);
const end = Date.parse(site.readAt), short = (v) => (v < 1000 ? String(v) : v < 99950 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v / 1000)}k`), f = (n) => n.toFixed(1);
let run = 0, cols = "", tags = "", dots = []; const grid = [0, 50, 100, 150].map((k) => `<line x1="6" x2="354" y1="${f(Y(k * 1000))}" y2="${f(Y(k * 1000))}" stroke="rgba(207,195,245,.22)"/>${k ? `<text x="8" y="${f(Y(k * 1000) - 4)}" class="ax">${k}k</text>` : ""}`).join("");
const day24 = site.hours.slice(-24).reduce((a, b) => a + b, 0), px = (300 - Y(1000)) / 1000;
// The last column is the last 24 hours, the same number as the tile at the top, and the live page moves both together (Maki, January 1st, 2027, 7:57 PM).
days.forEach(([d, whole], i) => {
  const now = i === days.length - 1, v = now ? day24 : whole; run += whole; const at = new Date(`${d}T20:00:00Z`), wd = at.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }), mid = 6 + step * (i + 0.5), h = Math.max(2, 300 - Y(v)), m = site.mailDays[d] ?? 0, part = Date.parse(`${d}T08:00:00Z`) + 864e5 > end, prev = days[i - 1]?.[1];
  if (now) { cols += `<rect class="day" id="last24" data-px="${px.toFixed(6)}" x="${f(mid - wide / 2)}" y="${f(300 - h)}" width="${f(wide)}" height="${f(h)}" rx="5" tabindex="0"><title>The last 24 hours: ${say(v)} views. Running total <!--n:site.requests-->${say(run)}<!--/n-->.</title></rect><text x="${f(mid)}" y="317" text-anchor="middle" class="ax">Last</text><text x="${f(mid)}" y="333" text-anchor="middle" class="dn">24h</text>`; tags += `<text id="last24-n" x="${f(mid)}" y="${f(300 - h - 6)}" text-anchor="middle" class="val">${short(v)}</text>`; dots.push([mid, 300 - (run / all) * 240]); return; }
  cols += `<rect class="day${m ? " sent" : ""}" x="${f(mid - wide / 2)}" y="${f(300 - h)}" width="${f(wide)}" height="${f(h)}" rx="5" tabindex="0"><title>${wd} ${at.getUTCDate()} ${at.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" })}${part ? ", so far" : ""}: ${say(v)} views${m ? `, ${m} of our emails went out` : ""}. Running total ${i === days.length - 1 ? `<!--n:site.requests-->${say(run)}<!--/n-->` : say(run)}.</title></rect><text x="${f(mid)}" y="317" text-anchor="middle" class="ax">${wd}</text><text x="${f(mid)}" y="333" text-anchor="middle" class="dn">${at.getUTCDate()}</text>${prev && !part ? `<text x="${f(mid)}" y="353" text-anchor="middle" class="mul">&times;${(v / prev).toFixed(1)}</text>` : ""}${m ? `<text x="${f(mid)}" y="373" text-anchor="middle" class="mail">&#9993;${m}</text>` : ""}`;
  tags += `<text x="${f(mid)}" y="${f(300 - h - 6)}" text-anchor="middle" class="val">${short(v)}</text>`; dots.push([mid, 300 - (run / all) * 240]);
});
const last = new Date(`${days.at(-1)[0]}T20:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
swap(/<figure class="combo"><svg [\s\S]*?<\/svg>/, `<figure class="combo"><svg viewBox="0 0 360 400" role="img" aria-label="Views each day from December 23 to ${last}, the running total, and the days we sent mail">${grid}${cols}<polyline fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" points="${dots.map((p) => p.map(f).join(",")).join(" ")}"/>${dots.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="3.5" fill="#fff"/>`).join("")}${tags}<text x="354" y="22" text-anchor="end" class="tot"><!--n:site.requests-->${say(all)}<!--/n--> in all</text><text x="6" y="393" class="key"><tspan class="k1">■</tspan> a day we sent mail, and how many letters</text></svg>`);

// The rolling chart comes first. Its drawing lives in stats/rolling.js, and the live page uses the same one.
swap(/(?<=<svg id="rolling"[^>]*>)[\s\S]*?(?=<\/svg>)/, rollingChart(Date.parse(site.hoursStart), site.hours, [], Date.parse(site.readAt), site.mailDays));

// The little bars in the three tiles.
const big = Math.max(...days.map(([, v]) => v)), spark = (from) => `<span class="spark" aria-hidden="true">${days.map(([, v], i) => `<i style="--v:${Math.max(4, Math.round((v / big) * 100))}"${i >= days.length - from ? ' class="on"' : ""}></i>`).join("")}</span>`;
let k = 0; s = s.replace(/<span class="spark" aria-hidden="true">.*?<\/span>/g, () => spark([1, 7, 999][k++]));
const back = (h) => site.hours.slice(-h).reduce((a, b) => a + b, 0);
swap(/<b id="f-today">[\d,]+</, `<b id="f-today">${say(back(24))}<`); swap(/<b id="f-week">[\d,]+</, `<b id="f-week">${say(back(168))}<`);

// Readers: the tile, the roads and the countries.
const hourly = Math.round(R.hours.slice(-24).reduce((a, b) => a + b, 0) / 24);
swap(/<b id="f-readers">[\d,]+</, `<b id="f-readers">${say(R.total)}<`); swap(/<b id="f-pages">[\d,]+</, `<b id="f-pages">${say(R.pages)}<`); swap(/(?<=id="t-hour-v">)[^<]*/, `${say(hourly)} visitors an hour`);
swap(/var ROADS=\{[^}]*\},LANDS=\{[^}]*\}/, `var ROADS=${JSON.stringify(R.roads).replace(/"/g, "")},LANDS=${JSON.stringify(R.countries).replace(/"/g, "")}`);
swap(/\/\*mail\*\/\{[^}]*\}\/\*mail\*\//, `/*mail*/${JSON.stringify(site.mailDays)}/*mail*/`);
swap(/PERHR=\[[^\]]*\]/, `PERHR=[${R.hours}]`);
const A = s.indexOf('<details class="fold" id="before-from">'), B = s.indexOf("</ul>", A), box = s.slice(A, B), old = Object.fromEntries([...box.matchAll(/<svg class="ic"[\s\S]*?<\/svg><a href="[^"]*">([^<]*)<\/a>/g)].map((m) => [m[1], m[0]]));
const face = { facebook: [/^Facebook/, "Facebook"], direct: [/^No site/, "No site named"], instagram: [/^Instagram/, "Instagram"], search: [/^(Bing|Google|Search)/, "Google and Bing"], email: [/^(Outlook|Mail)/, "Mail programs"], linkedin: [/^LinkedIn/, "LinkedIn"] }, hue = ["lime", "kelp", "sequin", "lip", "gold", "copper"], max = Math.max(...Object.values(R.roads));
const rows = Object.entries(R.roads).sort((a, b) => b[1] - a[1]).map(([key, v], i) => { const look = old[Object.keys(old).find((n) => face[key][0].test(n))]; return `<li><span class="lab"><span>${look.replace(/>[^<]*<\/a>$/, `>${face[key][1]}</a>`)}</span><b>${say(v)}</b></span><span class="bar" style="--v:${((v / max) * 100).toFixed(2)};--c:var(--${hue[i]})"></span></li>`; }).join("\n");
s = s.slice(0, A) + box.slice(0, box.indexOf("<li>")) + rows + "\n" + s.slice(B);
const most = Math.max(...Object.values(R.countries));
s = s.replace(/(<circle [^>]*?r=")[\d.]+("[^>]*?data-cc="([A-Z]{2})" aria-label="([^:"]+): )[\d,]+( readers\." data-say="[^:"]+: )[\d,]+/g, (_, a, b, cc, _n, c) => `${a}${f(Math.max(5.5, 38.6 * Math.sqrt(R.countries[cc] / most)))}${b}${say(R.countries[cc])}${c}${say(R.countries[cc])}`);
writeFileSync(F, s); console.log(`${say(R.total)} readers, ${say(hourly)} an hour, ${days.length} days drawn.`);
