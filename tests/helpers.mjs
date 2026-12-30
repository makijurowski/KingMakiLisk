import { readFileSync, readdirSync } from "node:fs";
import { test as base, expect } from "@playwright/test";

export { expect };
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

export const allPages = [...read("../sitemap.xml").matchAll(/<loc>https:\/\/maki-lisk\.vercel\.app([^<]+)<\/loc>/g)].map((m) => m[1]).concat("/book/", "/journals/");
export const storyPages = readdirSync(new URL("../stories", import.meta.url)).filter((f) => f.endsWith(".html") && f !== "index.html");

// Nothing leaves the machine. The real
// sign-up list is never written to, so a test run cannot put a fake name on it.
export const test = base.extend({
  signups: async ({}, use) => use({ status: 201, sent: [] }),
  page: async ({ page, signups }, use) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
      const request = route.request();
      if (!request.url().includes("/rest/v1/maki_email_list")) return route.abort();
      const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      signups.sent.push(request.postDataJSON());
      return route.fulfill({ status: signups.status, headers: cors, body: "" });
    });
    await use(page);
    expect(errors, "the page threw a script error").toEqual([]);
  },
});
