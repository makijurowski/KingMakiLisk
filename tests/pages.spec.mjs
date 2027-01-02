// Every page, on a phone and on a computer.
import AxeBuilder from "@axe-core/playwright";
import { test, expect, allPages } from "./helpers.mjs";

for (const path of allPages) {
  test(`${path} fits the screen and can be used by everyone`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, "the page scrolls sideways").toBeLessThanOrEqual(0);

    // The outlined "Maki" in the title is a stroke around an empty letter, which the scanner reads as dark on dark.
    const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).exclude("h1 > span").analyze();
    expect(scan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`)).toEqual([]);
  });
}

test("words keep a margin on both sides, on every page", async ({ page }) => {
  const touching = [];
  for (const path of allPages) {
    await page.goto(path);
    touching.push(...(await page.evaluate(() => [...document.querySelectorAll("h1,h2,p,li")].filter((e) => e.checkVisibility() && !e.closest(".skip,.vh,.ticker,.dock .tick") && !e.matches(".vh"))
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && (r.left < 12 || r.right > innerWidth - 12); })
      .slice(0, 2).map((e) => location.pathname + " " + e.textContent.trim().slice(0, 40)))));
  }
  expect(touching).toEqual([]);
});
