// Find Your Name: who we accuse, what they are worth and what we ask for. node tools/wall.mjs   (from the repository root)
// The words and the laws are in data/damages.json, and the worth is in data/owners.json. Nobody types a dollar figure on the page.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { money } from "./links.mjs";
export const PAGE = "receipts/sources/2026-12-31-report-card.html";
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8")), safe = (x) => x.replace(/&/g, "&amp;").replace(/'/g, "&rsquo;");
export const ask = (w, owners) => w.ask ?? (owners[w.owner].worth * w.laws.length) / 100;
export const about = (b) => b >= 1 ? `$${b >= 100 ? Math.round(b) : Number(b.toFixed(1))} billion` : `$${Math.round(b * 1000)} million`;
export const seal = (id) => `<svg class="seal" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/img/seals.svg#${id}"/></svg>`;
export function wall(d = read("damages.json"), owners = read("owners.json")) {
  const paid = d.wall.filter((w) => w.owner), sum = paid.reduce((n, w) => n + ask(w, owners), 0);
  const law = (k) => `<a class="law" href="${d.laws[k][1]}">${safe(d.laws[k][0])}</a>`;
  const line = (w) => w.owner
    ? `<span class="bill"><b>Worth ${money(owners[w.owner].worth)}. We want about ${about(ask(w, owners))}</b>${w.plus ? `, ${w.plus}` : ""}.</span><small>${w.why ? `${w.why}. ` : ""}For breaking or trampling: ${w.laws.map(law).join("; ")}.</small>`
    : `<span class="bill"><b>The penalty:</b> ${safe(w.bill)}</span>`;
  return `<!--wall--><p class="bigask"><b>About ${about(sum)}</b> <span>is what we are asking these ${paid.length} companies for.</span><sup class="nref" id="r8"><a href="#n8" aria-label="Note 8">8</a></sup></p>\n<ul class="why" id="the-wall">${d.wall.map((w) => `<li>${seal(w.seal)}<a href="${w.to}">${safe(w.name)}</a> ${safe(w.say)}${line(w)}</li>`).join("\n")}</ul><!--/wall-->`;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) { const html = readFileSync(PAGE, "utf8"); writeFileSync(PAGE, html.replace(/<!--wall-->[\s\S]*?<!--\/wall-->/, () => wall())); console.log("The wall is drawn."); }
