// Draws the graph under "They keep hitting mute" on /stats/ from data/totals.json and nothing else.
// node tools/mute-chart.mjs writes it. tests/files.mjs draws it again and fails if the page disagrees.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const H = 3600000, say = (n) => Math.round(n).toLocaleString("en-US"), k = (n) => `${(n / 1000).toFixed(1)}k`;

export function numbers(t) {
  const m = t.mute, start = Date.parse(t.site.hoursStart), all = [...t.site.hours, ...m.after], from = (Date.parse(m.from) - start) / H;
  const hours = all.slice(from), total = all.reduce((a, b) => a + b, 0), at = (iso) => (Date.parse(iso) - Date.parse(m.from)) / H;
  const mailing = new Set(m.letters.flatMap((l) => l.hours.map((h) => at(h)))), avg = (f) => { const x = hours.filter((_, i) => f(i)); return x.reduce((a, b) => a + b, 0) / x.length; };
  return { hours, total, before: all.slice(0, from).reduce((a, b) => a + b, 0), at,
    loud: avg((i) => mailing.has(i)), quiet: avg((i) => !mailing.has(i)),
    hits: m.hits.map((x) => ({ ...x, since: hours.slice(Math.floor(at(x.at)) + 1).reduce((a, b) => a + b, 0) })) };
}

export function draw(t) {
  // Two panels on one clock. The line starts at the first total, so every climb shows. The bars start at zero.
  const n = numbers(t), m = t.mute, L = 6, W = 348, plot = 270, top = 132, low = 322, base = 500, tall = 130, step = plot / n.hours.length, x = (i) => L + i * step, peak = Math.max(...n.hours), p = [];
  const line = (v) => low - ((v - n.before) / (n.total - n.before)) * (low - top), bar = (v) => (v / peak) * tall;
  const mailed = new Set(m.letters.flatMap((l) => l.hours.map((h) => n.at(h))));
  let run = n.before; const sums = [run]; for (const v of n.hours) sums.push((run += v));
  const upto = (at) => { const i = Math.min(at, sums.length - 1), f = Math.floor(i); return sums[f] + (sums[Math.min(f + 1, sums.length - 1)] - sums[f]) * (i - f); };
  for (let d = 0; d * 24 < n.hours.length; d++) {
    const day = new Date(Date.parse(m.from) + d * 24 * H), opt = { timeZone: "America/Los_Angeles" }, X = x(d * 24).toFixed(1), T = (x(d * 24) + 3).toFixed(1);
    p.push(`<line x1="${X}" x2="${X}" y1="${top - 8}" y2="${base}" stroke="rgba(207,195,245,.22)"/><text x="${T}" y="${base + 17}" class="ax">${day.toLocaleDateString("en-US", { ...opt, weekday: "short" })}</text><text x="${T}" y="${base + 32}" class="ax">${day.toLocaleDateString("en-US", { ...opt, month: "short", day: "numeric" })}</text>`);
  }
  const pts = sums.map((v, i) => `${x(i).toFixed(1)},${line(v).toFixed(1)}`).join(" ");
  n.hours.forEach((v, i) => p.push(`<rect class="hr${mailed.has(i) ? " ours" : ""}" x="${x(i).toFixed(1)}" y="${(base - bar(v)).toFixed(1)}" width="${(step - 0.5).toFixed(1)}" height="${bar(v).toFixed(1)}"/>`));
  for (const l of m.letters) {
    const at = l.hours.map((h) => n.at(h)), c = x(at.reduce((a, b) => a + b, 0) / at.length + 0.5), r = Math.sqrt(l.people) * 0.5, big = Math.max(...at.map((i) => n.hours[i])), where = x(at.find((i) => n.hours[i] === big) + 0.5);
    p.push(`<line x1="${c.toFixed(1)}" x2="${c.toFixed(1)}" y1="${(40 + r).toFixed(1)}" y2="${base}" class="drop"/><circle cx="${c.toFixed(1)}" cy="40" r="${r.toFixed(1)}" class="mailed"/><text x="${c.toFixed(1)}" y="45" text-anchor="middle" class="in">${say(l.people)}</text><text x="${c.toFixed(1)}" y="81" text-anchor="middle" class="ax bg">mailed</text><text x="${where.toFixed(1)}" y="${(base - bar(big) - 6).toFixed(1)}" text-anchor="middle" class="pk">${say(big)}</text>`);
  }
  p.push(`<polygon class="under" points="${x(0)},${low} ${pts} ${x(n.hours.length).toFixed(1)},${low}"/>`);
  // Hits that land together stand in a row, left to right, at the height the line had reached.
  const placed = [], flags = [];
  n.hits.forEach((h, i) => { let cx = x(n.at(h.at)); const cy = line(upto(n.at(h.at))); while (placed.some(([a, b]) => Math.hypot(a - cx, b - cy) < 21)) cx += 1; placed.push([cx, cy]);
    flags.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="10" class="hit"/><text x="${cx.toFixed(1)}" y="${(cy + 5).toFixed(1)}" text-anchor="middle" class="no">${i + 1}</text>`); });
  p.push(`<line class="on" x1="${x(n.hours.length).toFixed(1)}" x2="354" y1="${top}" y2="${top}"/><polyline class="run" points="${pts}"/>`, ...flags);
  p.push(`<text x="8" y="${low + 18}" class="val">${say(n.before)}</text><text x="354" y="${top - 18}" text-anchor="end" class="tot">${say(n.total)}</text><text x="8" y="${base - tall - 8}" class="key">Loads every hour</text>`);
  const a = m.answered, full = W, y2 = 572;
  p.push(`<text x="6" y="${y2}" class="key">Got our letter: ${say(a.served)}</text><rect x="6" y="${y2 + 8}" width="${full}" height="26" rx="4" class="got"/><text x="6" y="${y2 + 58}" class="key">Had the guts to write back: ${a.desks}</text><rect x="6" y="${y2 + 66}" width="${((a.desks / a.served) * full).toFixed(1)}" height="26" rx="2" class="back"/>`);
  const label = `From Monday, December 28th, 2026 to 10:00 AM Pacific on Friday, January 1st, 2027. The running total of loads climbs from ${say(n.before)} to ${say(n.total)} through ${n.hits.length} attempts to shut us up: ${n.hits.map((h) => h.who).join(", ")}. The tallest hours are the ones when our letters went out. ${say(a.served)} people got the last letter and ${a.desks} wrote back.`;
  const list = n.hits.map((h) => `<li><b><a class="co" href="${h.href}">${h.who}</a></b> ${h.did} <b>${h.since < 1000 ? "That was January 1st, and the line is still going up." : `${say(h.since)} loads since.`}</b></li>`).join("\n");
  return `<figure class="mute"><svg viewBox="0 0 360 672" role="img" aria-label="${label}">${p.join("")}</svg>
<p class="so"><em>Cash App shut our complaint in 27 seconds, so we mailed ${say(m.letters[0].people)} people. Then ${say(m.letters[1].people)}. Then ${say(m.letters[2].people)}, and the site took ${say(peak)} loads in a single hour, which is a lot of rubbernecking for people who swear there is nothing to see. ${a.desks} offices wrote back. The rest are very busy, we are sure, deleting absolutely nothing.</em></p>
<figcaption><span><i class="k w"></i>Everybody who ever loaded this site, added up.</span><span><i class="k l"></i>Loads each hour.</span><span><i class="k g"></i>The hours our letters were going out.</span><span><i class="k r"></i>Somebody trying to shut us up.</span></figcaption></figure>
<ol class="hits">
${list}
</ol>
<p class="say"><a href="#muzzle">See every door they slammed, sorted by who slammed it</a>.</p>
<p class="say"><b>We mail, they swarm.</b> An hour with our letter going out averages ${say(n.loud)} loads. Every other hour averages ${say(n.quiet)}. That is ${(n.loud / n.quiet).toFixed(0)} times as many.<sup class="nref"><a href="#n11" aria-label="Note 11">11</a></sup></p>
<p class="say"><b>They read, then they clam up.</b> ${say(a.served)} people got the last letter and ${a.desks} offices wrote back. <a href="/receipts/sources/2026-12-31-report-card.html#receipts-back">Here is every one of them</a>.</p>`;
}

const OPEN = "<!--mute-->", SHUT = "<!--/mute-->";
export const drawn = (html) => html.slice(html.indexOf(OPEN) + OPEN.length, html.indexOf(SHUT));
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const page = new URL("../stats/index.html", import.meta.url), t = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")), s = readFileSync(page, "utf8");
  if (!s.includes(OPEN)) throw new Error("stats/index.html has no place for the graph");
  writeFileSync(page, s.replace(OPEN + drawn(s) + SHUT, () => OPEN + "\n" + draw(t) + "\n" + SHUT)); console.log("Graph drawn.");
}
