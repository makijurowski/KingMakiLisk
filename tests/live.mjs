// Reads the live site after a deployment and proves it is serving this exact commit.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const SITE = process.env.SITE_URL || "https://maki-lisk.vercel.app";
const TRIES = Number(process.env.TRIES || 6);
const sitemap = readFileSync(new URL("../sitemap.xml", import.meta.url), "utf8");
const paths = [...sitemap.matchAll(/<loc>https:\/\/[^/]+([^<]+)<\/loc>/g)].map((m) => m[1]).concat("/join.js", "/stories/story.css", "/giving/ledger.csv");
const hash = (data) => createHash("sha256").update(data).digest("hex");
const local = (path) => readFileSync(new URL(`..${path.endsWith("/") ? path + "index.html" : path}`, import.meta.url));

async function check(path) {
  const response = await fetch(SITE + path, { headers: { "cache-control": "no-cache" } });
  if (response.status !== 200) return `${path} answered ${response.status}`;
  const body = Buffer.from(await response.arrayBuffer());
  return hash(body) === hash(local(path)) ? null : `${path} is not the version in this commit`;
}

let wrong = [];
for (let attempt = 1; attempt <= TRIES; attempt++) {
  wrong = (await Promise.all(paths.map((p) => check(p).catch((e) => `${p} could not be reached: ${e.message}`)))).filter(Boolean);
  if (!wrong.length) break;
  if (attempt < TRIES) await new Promise((r) => setTimeout(r, 10_000));
}
if (wrong.length) {
  console.error(`${SITE}: ${wrong.length} of ${paths.length} wrong\n  ${wrong.join("\n  ")}`);
  process.exit(1);
}
console.log(`${SITE}: all ${paths.length} files are live and match this commit.`);
