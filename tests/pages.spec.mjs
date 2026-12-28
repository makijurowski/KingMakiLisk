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
