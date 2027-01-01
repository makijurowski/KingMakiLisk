// How much money is on the other side. data/owners.json holds what each company is worth, in billions of dollars.
// node tools/worth.mjs   (from the repository root) draws the chart on the report card. tests/files.mjs fails if the two disagree.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { money } from "./links.mjs";
export const PAGE = "receipts/sources/2026-12-31-report-card.html";
// Every company we accuse, by the name its door carries.
const ACCUSED = ["Google", "Microsoft", "xAI", "Anthropic", "Facebook", "OpenAI", "Chase", "Citi", "American Express", "Venmo", "Cash App", "TikTok", "WordPress.com", "Sezzle", "Opendoor"];
export const total = (owners) => ACCUSED.reduce((sum, n) => sum + owners[n].worth, 0);
const LINKS = JSON.parse(readFileSync(new URL("../data/links.json", import.meta.url), "utf8")), at = (n, o) => o.url ?? LINKS.links[n] ?? LINKS.words[n];
export function chart(owners) {
  const rows = ACCUSED.map((n) => ({ n, o: owners[n] })).sort((a, b) => b.o.worth - a.o.worth), top = rows[0].o.worth, sum = total(owners);
  return `<!--worth--><div class="worth"><p class="bigworth"><b>$${(sum / 1000).toFixed(1)} trillion</b> <span>is what the ${rows.length} companies we accuse are worth. We are one mother with a phone.</span><sup class="nref" id="r7"><a href="#n7" aria-label="Note 7">7</a></sup></p><ul class="ppl">${rows.map(({ n, o }) => `<li><span><a class="co desk" href="${at(n, o)}">${o.parent ?? n}</a>${o.parent ? ` (${n})` : ""}</span><b>${money(o.worth)}</b><i style="--w:${Math.max(1, o.worth / top * 100).toFixed(1)}%"></i></li>`).join("")}</ul><p class="so"><em>All that money, and the scariest thing in the room is our Sent folder.</em></p></div><!--/worth-->`;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const owners = JSON.parse(readFileSync("data/owners.json", "utf8")), html = readFileSync(PAGE, "utf8");
  writeFileSync(PAGE, html.replace(/<!--worth-->[\s\S]*?<!--\/worth-->/, () => chart(owners))); console.log(`$${(total(owners) / 1000).toFixed(1)} trillion on the other side.`);
}
