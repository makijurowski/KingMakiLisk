// Takes the picture of the visitors page that sits on the home page (img/sites/stats.jpg).
// Usage: node tools/statcard.mjs stats.json shares.json
// The two files hold what maki_site_stats() and maki_site_share_stats() returned, read that day. Real readings only.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
const [stats, shares] = process.argv.slice(2).map((f) => readFileSync(f, "utf8"));
const server = spawn("python3", ["-m", "http.server", "4199"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 900));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 760, height: 470 }, deviceScaleFactor: 2 });
await page.route("**/rpc/maki_site_stats", (r) => r.fulfill({ contentType: "application/json", body: stats }));
await page.route("**/rpc/maki_site_share_stats", (r) => r.fulfill({ contentType: "application/json", body: shares }));
await page.goto("http://localhost:4199/stats/");
await page.waitForFunction(() => document.getElementById("live-text").textContent.startsWith("Live"));
await page.evaluate(() => document.querySelectorAll(".findit, .totop").forEach((e) => e.remove()));
await page.locator("h1").scrollIntoViewIfNeeded();
const top = await page.locator("h1").evaluate((h) => h.getBoundingClientRect().top + scrollY - 16);
await page.screenshot({ path: "img/sites/stats.jpg", type: "jpeg", quality: 82, clip: { x: 0, y: top, width: 760, height: 470 } });
await browser.close();
server.kill();
