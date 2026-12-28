// The footer lives here once. `npm run footer` writes it into every page but the front
// door, which has the full rolodex. The file checks fail if a page falls out of step.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const HOME = "https://maki-lisk.vercel.app/";
const GROUPS = [
  ["Our sites", [
    ["King Maki Lisk", HOME],
    ["Starwoven", "https://starwoven.app"],
    ["Deception Pass", "https://deception-pass.vercel.app"],
    ["TransTrackr", "https://transtrackr.vercel.app"],
    ["TranscribeMe", "https://transcribe-me-site.vercel.app"],
    ["Audio Queendom", "https://fl-server-site.vercel.app"],
    ["Letters from a Ghost", "https://lettersfromaghost.com"],
    ["Summer Save File", "https://www.summersavefile.com/"],
    ["Fuck the Seahawks", "https://www.fucktheseahawks.com/"],
    ["Frank Lisk", "https://www.franklisk.com/"],
    ["Not Frank Lisk", "https://www.notfranklisk.com/"],
    ["For All My Children", "https://toallmychildren.wordpress.com"],
    ["Tesar the Cat", "https://tesarthecat.wordpress.com"],
  ]],
  ["Find us", [
    ["TikTok", "https://www.tiktok.com/@makijane0"],
    ["YouTube", "https://www.youtube.com/@MakiLisk77"],
    ["Instagram", "https://www.instagram.com/makimotherfuckinglisk"],
    ["Instagram, @liskmaki", "https://www.instagram.com/liskmaki"],
    ["LinkedIn", "https://www.linkedin.com/in/makijurowski"],
    ["Reddit", "https://www.reddit.com/user/Qthulu"],
    ["GitHub", "https://github.com/makijurowski"],
    ["Glass Finch", "https://github.com/Glass-Finch"],
  ]],
];

const item = ([name, url]) => (url === HOME ? `<li><a href="/">${name}</a></li>` : `<li><a href="${url}">${name}</a></li>`);
export const FOOTER = `<!-- footer: edit scripts/footer.mjs, then npm run footer -->
<footer class="site-foot">
${GROUPS.map(([title, links]) => `<nav aria-label="${title}"><p>${title}</p><ul>${links.map(item).join("")}</ul></nav>`).join("\n")}
</footer>
<!-- /footer -->`;
export const MARKED = /<!-- footer:[\s\S]*?<!-- \/footer -->/;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const file of process.argv.slice(2)) {
    const html = readFileSync(file, "utf8");
    writeFileSync(file, MARKED.test(html) ? html.replace(MARKED, FOOTER) : html.replace(/<\/body>/, `${FOOTER}\n</body>`));
  }
}
