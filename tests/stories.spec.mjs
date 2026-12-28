// One test for each promise in USER-STORIES.md that a browser can check.
import { test, expect, allPages, storyPages } from "./helpers.mjs";

const signUp = async (page, address) => {
  await page.locator("#join-email").fill(address);
  await page.locator("#join-go").click();
};

test("the old friend: name, face and front desk are at the top", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/King\s*Maki\s*Lisk/);
  const jump = page.locator("nav.doors");
  const top = await jump.evaluate((e) => e.getBoundingClientRect().top + scrollY);
  expect(top, "the three doors start more than two screens down").toBeLessThan(2 * page.viewportSize().height);
});

test("every button at the front desk lands where it says", async ({ page }) => {
  await page.goto("/");
  const links = page.locator('nav.jump a[href^="#"]');
  const count = await links.count();
  expect(count).toBeGreaterThan(5);
  for (let i = 0; i < count; i++) {
    const href = await links.nth(i).getAttribute("href");
    await links.nth(i).click();
    await expect(page.locator(href)).toBeInViewport();
  }
});

for (const path of ["/", "/email/", "/stories/the-trickster.html"]) {
  test(`the one who just fell for her: signing up on ${path} works`, async ({ page, signups }) => {
    await page.goto(path);
    await signUp(page, "Friend@Example.com");
    await expect(page.locator("#join-out")).toContainText(/you(?:'re| are) on (?:it|the list)/i);
    expect(signups.sent).toHaveLength(1);
    expect(signups.sent[0]).toMatchObject({ email: "friend@example.com", agreed_never_leaving: true });
  });

  test(`signing up twice on ${path} does not tell a stranger who is on the list`, async ({ page, signups }) => {
    await page.goto(path);
    await signUp(page, "friend@example.com");
    await expect(page.locator("#join-out")).not.toHaveText(/^\s*$|Adding/);
    const first = await page.locator("#join-out").textContent();
    signups.status = 409;
    await page.reload();
    await signUp(page, "friend@example.com");
    await expect(page.locator("#join-out")).toHaveText(first);
  });

  test(`a failed sign-up on ${path} says so`, async ({ page, signups }) => {
    signups.status = 500;
    await page.goto(path);
    await signUp(page, "friend@example.com");
    await expect(page.locator("#join-out")).toContainText(/not on it/i);
  });

  test(`a bad address on ${path} is caught before it is sent`, async ({ page, signups }) => {
    await page.goto(path);
    await signUp(page, "not an address");
    await expect(page.locator("#join-out")).not.toBeEmpty();
    expect(signups.sent).toEqual([]);
  });
}

test("every sign-up asks for one thing, and complaints go to the right department", async ({ page }) => {
  for (const path of ["/", "/email/", "/giving/", "/stories/filbert.html"]) {
    await page.goto(path);
    await expect(page.locator("#join-form input"), path).toHaveCount(1);
    await expect(page.locator("#join-form .fine a"), path).toHaveAttribute("href", "/dick-ai/");
  }
});

test("nobody gets stuck: the same small menu is on every page", async ({ page }) => {
  for (const path of allPages) {
    await page.goto(path);
    await expect(page.locator("nav.hall a"), path).toHaveText(["Home", "The Book", "Stories", "Receipts", "Emails", "Giving", "Deadland", "Frank", "Get help"]);
  }
});

test("the three doors are on the first two screens and open", async ({ page }) => {
  await page.goto("/");
  const box = await page.locator(".doors").boundingBox();
  expect(box.y).toBeLessThan(page.viewportSize().height * 2);
  await page.locator(".doors a").first().click();
  await expect(page.locator("#help")).toBeInViewport();
});

test("a footnote opens the folded sources", async ({ page }) => {
  await page.goto("/#fn1");
  await expect(page.locator("#fn1")).toBeVisible();
});

test("the front page stays under 50 phone screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollHeight / 844)).toBeLessThan(50);
});

test("the dashboard's dock never covers the sign-up, and comes back after it", async ({ page }) => {
  await page.goto("/email/");
  const dock = page.locator(".goblin-dock");
  await expect(dock).toBeHidden();
  await page.locator("#join-go").scrollIntoViewIfNeeded();
  await expect(dock).toBeHidden();
  await page.locator("#wire").evaluate((e) => e.scrollIntoView());
  await expect(dock).toBeVisible();
});

test("the official: the dashboard opens calm, says what it is, and remembers who wanted chaos", async ({ page }) => {
  await page.goto("/email/");
  await expect(page.locator(".what")).toBeInViewport();
  await expect(page.locator("body")).toHaveClass("almanac-mode");
  await expect(page.locator(".ticker").first()).toBeHidden();
  await page.getByRole("button", { name: "Full goblin chaos" }).click();
  await expect(page.locator(".ticker").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Full goblin chaos" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/email/?mode=almanac");
  await expect(page.locator(".ticker").first()).toBeHidden();
});

test("the front page keeps its text off the sunrise until the last screen", async ({ page }) => {
  await page.goto("/");
  const fixed = await page.evaluate(() => getComputedStyle(document.body, "::before").position);
  expect(fixed, "a fixed backdrop puts the sunrise behind every line").not.toBe("fixed");
  const gap = await page.evaluate(() => {
    const foot = document.querySelector("footer"), box = foot.getBoundingClientRect();
    return (Math.max(...[...foot.querySelectorAll("p")].map((p) => p.getBoundingClientRect().bottom)) - box.top) / box.height;
  });
  expect(gap, "footer words sit in the bright half").toBeLessThan(0.5);
});

test("the reporter: the giving total is whole at every width", async ({ page }) => {
  await page.goto("/giving/");
  for (const width of [320, 390, 600, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const cut = await page.locator(".hero b").evaluate((e) => {
      const text = document.createRange();
      text.selectNodeContents(e);
      return Math.ceil(text.getBoundingClientRect().right - e.getBoundingClientRect().right);
    });
    expect(cut, `the last digits are cut off at ${width} pixels`).toBeLessThanOrEqual(0);
  }
});

test("the skeptic: every drawer opens and closes from the keyboard", async ({ page }) => {
  await page.goto("/");
  const drawers = page.locator("main details.drawer");
  const count = await drawers.count();
  expect(count).toBeGreaterThan(3);
  for (let i = 0; i < count; i++) {
    const drawer = drawers.nth(i);
    if (!(await drawer.isVisible())) continue;
    const before = await drawer.evaluate((d) => d.open);
    await drawer.locator("> summary").press("Enter");
    expect(await drawer.evaluate((d) => d.open)).toBe(!before);
  }
});

test("nothing below the Book is trapped inside a closed drawer", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Lines from the Book", "Watch Hotel Deadland", "Listen", "Work with us", "Find us", "Check our sources"]) {
    await expect(page.getByRole("heading", { name, exact: true }).first()).toBeVisible();
  }
});

test("the person who is not safe at home: the help tools come first", async ({ page }) => {
  await page.goto("/");
  await page.locator("nav.jump").getByRole("link", { name: "Get help" }).click();
  const start = await page.locator("#built").evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const firstThree = await page.locator("main a b, main a h3, main .card b, main article h3").evaluateAll((all, top) => all.filter((e) => e.getBoundingClientRect().top + scrollY > top).slice(0, 3).map((e) => e.textContent.trim()), start);
  expect(firstThree.join(", ")).toMatch(/Starwoven/);
  expect(firstThree.join(", ")).toMatch(/Deception Pass/);
  expect(firstThree.join(", ")).toMatch(/TransTrackr/);
});

for (const [path, ids] of [["/giving/", ["c-all", "c-wheel"]], ["/email/", ["drawn"]]]) {
  test(`the charts on ${path} draw`, async ({ page }) => {
    await page.goto(path);
    for (const id of ids) {
      await page.locator(`figure:has(#${id}), section#${id}`).first().scrollIntoViewIfNeeded();
      await expect(page.locator(`#${id} canvas, #${id} svg`).first()).toBeVisible();
    }
  });
}

test("the skeptic reads the wheel without the picture, and can follow the biggest stream", async ({ page }) => {
  await page.goto("/giving/");
  await page.getByRole("button", { name: "The new math and the new physics" }).click();
  await expect(page.locator("#said")).toContainText("$9,007,540,000");
});

test("the writing fan: every story is on the list, with a way back and a way on", async ({ page }) => {
  await page.goto("/stories/");
  for (const file of storyPages) await expect(page.locator(`main a[href$="${file}"], #main a[href$="${file}"]`).first()).toBeVisible();
  for (const file of storyPages) {
    await page.goto(`/stories/${file}`);
    await expect(page.locator('nav:not(.hall) a[href="/stories/"]')).toBeVisible();
    expect(await page.locator(`.more a[href^="/stories/"]:not([href$="${file}"])`).count(), `${file} has no next story`).toBeGreaterThan(0);
  }
});

test("the timeline: every stop is reachable, and its button goes where it happened", async ({ page }) => {
  await page.goto("/");
  const line = page.locator("#timeline"), next = line.getByRole("button", { name: "Next" }), go = line.locator(".tl-go");
  const stops = await line.locator(".tl li").evaluateAll((all) => all.map((li) => ({ title: li.querySelector("b").textContent, go: li.dataset.go || li.querySelector("a").getAttribute("href") })));
  expect(stops.length).toBeGreaterThan(50);
  for (const stop of stops) {
    await expect(line.locator(".tl-panel b")).toHaveText(stop.title);
    await expect(go).toHaveAttribute("href", stop.go);
    await next.click();
  }
  await expect(line.locator(".tl-found")).toContainText(`All ${stops.length} found`);

  await line.getByRole("button", { name: "Giving", exact: true }).click();
  await expect(line.locator(".tl-panel .when")).toContainText("Giving");
  await line.getByRole("button", { name: "Surprise me" }).click();
  await expect(line.locator(".tl-panel .when")).toContainText("Giving");
});

test("the timeline: tapping a dot opens it, and it follows a link into a closed drawer", async ({ page }) => {
  await page.goto("/");
  const line = page.locator("#timeline"), first = page.locator("#timeline .dot").nth(1);
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await expect(line.locator(".tl-panel b")).toHaveText(await line.locator(".tl li b").nth(1).textContent());
  await line.locator(".tl-go").click();
  await expect(page.locator("#origin")).toBeInViewport();
});

test("the timeline is in order, and still a list with scripts off", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL + "/");
  const dates = await page.locator(".tl li").evaluateAll((all) => all.map((li) => li.dataset.d));
  expect(dates).toEqual([...dates].sort());
  await expect(page.locator(".tl li").first()).toBeVisible();
  await context.close();
});

test("a keyboard visitor can skip to the page", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator("a.skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("the giving page's drawers say what is in them, open or shut", async ({ page }) => {
  await page.goto("/giving/");
  const names = await page.locator("details.fold > summary").allTextContents();
  expect(new Set(names).size, "two drawers have the same name").toBe(names.length);
  const first = page.locator("details.fold > summary").first();
  await expect(first).toHaveText(/^Open: /);
  await first.click();
  await expect(first).toHaveText(/^Close: /);
});

test("each room has its own surface", async ({ page }) => {
  for (const [path, room] of [["/hotel-deadland/", "deadland"], ["/stories/filbert.html", "story"], ["/receipts/the-mother-on-paper.html", "record"]]) {
    await page.goto(path);
    await expect(page.locator("body")).toHaveClass(room);
  }
});

test("no heading is plain white, on any page", async ({ page }) => {
  const plain = [];
  for (const path of allPages) {
    await page.goto(path);
    plain.push(...(await page.evaluate(() => [...document.querySelectorAll("h1,h2")].filter((h) => !h.closest(".vh") && !h.matches(".vh")).filter((h) => {
      const s = getComputedStyle(h);
      return s.backgroundImage === "none" && Math.min(...s.color.match(/[\d.]+/g).slice(0, 3).map(Number)) > 225;
    }).map((h) => location.pathname + " " + h.textContent.trim().slice(0, 40)))));
  }
  expect(plain).toEqual([]);
});

test("the menu and the ticker never cover each other in full chaos", async ({ page }) => {
  await page.goto("/email/?mode=chaos");
  for (const y of [0, 1500]) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
    const menu = await page.locator("nav.hall").boundingBox(), ticker = await page.locator(".ticker").first().boundingBox();
    expect(menu.y).toBe(0);
    expect(ticker.y).toBeGreaterThanOrEqual(menu.y + menu.height - 1);
  }
});

test("the crown fits inside the labyrinth, even at the top of the outer ring", async ({ page }) => {
  await page.goto("/");
  const next = page.getByRole("button", { name: /next/i }).first();
  const over = async () => page.evaluate(() => {
    const svg = document.querySelector("#timeline svg"), top = svg.getBoundingClientRect().top;
    return Math.min(...[...svg.querySelectorAll("*")].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => r.top)) - top;
  });
  const stops = await page.locator("#timeline svg .dot").count();
  let worst = 0;
  for (let i = 0; i < stops; i++) { await next.click(); worst = Math.min(worst, await over()); }
  expect(worst).toBeGreaterThan(-1);
});
