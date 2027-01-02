// One test for each promise in USER-STORIES.md that a browser can check.
import { readFileSync } from "node:fs";
import { test, expect, allPages, storyPages } from "./helpers.mjs";

const signUp = async (page, address) => {
  await page.locator("#join-email").fill(address);
  await page.locator("#join-go").click();
};

const TOTALS = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")), POSTS = Math.round(Object.values(TOTALS.posts.views).reduce((a, b) => a + b, 0) / 1000) * 1000;
test("the old friend: name, face and front desk are at the top", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/King\s*Maki\s*Lisk/);
  const jump = page.locator("nav.jump");
  const top = await jump.evaluate((e) => e.getBoundingClientRect().top + scrollY);
  expect(top, "the jump row starts more than two screens down").toBeLessThan(2 * page.viewportSize().height);
});

test("every button at the front desk lands where it says", async ({ page }) => {
  await page.goto("/");
  const links = page.locator('nav.jump a[href^="#"]');
  await page.locator("nav.jump .more-doors summary").click();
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

test("the front page keeps its crown on top and its menu at the bottom", async ({ page }) => {
  await page.goto("/");
  const menu = page.locator("footer nav.hall");
  await expect(menu.locator("a")).toHaveCount(32);
  // Every section of the front page with a heading of its own has a door on the bar.
  for (const id of await page.locator("main h2[id], main section[id]:has(> h2)").evaluateAll((els) => els.map((e) => e.id))) {
    if (["receipts", "deadland", "music", "writing", "frank", "give"].includes(id)) continue; // these have a page of their own on the bar
    await expect(menu.locator(`a[href="/#${id}"]`), id).toHaveCount(1);
  }
  // One plain door to Kairo's site, and every link to it carries our tag, so both logs can see who flips.
  await expect(page.locator("#to-kairo")).toHaveAttribute("href", "https://realitybends.vercel.app/?from=maki-lisk");
  for (const href of await page.locator('a[href^="https://realitybends.vercel.app"]').evaluateAll((as) => as.map((x) => x.getAttribute("href")))) expect(href).toContain("?from=maki-lisk");
  const tube = await page.locator("a.tube").boundingBox(), wrap = await page.locator("p.tubewrap").first().boundingBox();
  expect(Math.abs((tube.x + tube.width / 2) - (wrap.x + wrap.width / 2))).toBeLessThan(2);
  await expect(menu).toHaveCSS("position", "static");
});

test("the healers, the tickets and the cost section add up", async ({ page }) => {
  await page.goto("/giving/");
  const sums = await page.evaluate(() => {
    const money = (el) => Math.round(Number(el.textContent.replace(/[$,]/g, "")) * 100);
    const add = (root) => [...root.querySelectorAll("ul.who li > b")].reduce((n, b) => n + money(b), 0);
    const healers = document.getElementById("healers"), cost = document.getElementById("cost"), tickets = document.getElementById("tickets");
    return [money(healers.nextElementSibling.querySelector("b")), add(healers.parentElement.querySelector("#healers ~ details")), money(cost.querySelector(".big b")), add(cost), money(tickets.nextElementSibling.querySelector("b")), [...tickets.parentElement.querySelectorAll("#tickets ~ ul.who > li > b")].reduce((n, b) => n + money(b), 0)];
  });
  expect(sums[1]).toBe(sums[0]);
  expect(sums[3]).toBe(sums[2]);
  expect(sums[5]).toBe(sums[4]);
});

test("nobody gets stuck: the same small menu is on every inside page", async ({ page }) => {
  for (const path of allPages.filter((p) => p !== "/")) {
    await page.goto(path);
    await expect(page.locator("nav.hall a"), path).toHaveText(["Home", "The Book", "Stories", "Receipts", "King County", "Jail Journals", "Wrong List", "Emails", "Giving", "Deadland", "Music & Videos", "Superpowers", "Frank", "About", "Beliefs", "Authority", "Unitarian", "Rules", "love ʞɔnɟ", "Tools & help", "Work with us", "Write us in", "What We Pulled Off", "Impact", "Hive Mind", "Reach", "Blogs", "Shout-outs", "Template", "Find us", "Visitors", "Search"]);
  }
});

test("every footnote is open on the page, with nothing to unfold", async ({ page }) => {
  await page.goto("/");
  const notes = page.locator("#notes ol.fnotes > li");
  const said = Number((await page.locator("#sources > p").innerText()).match(/\d+/)[0]);
  await expect(notes).toHaveCount(said);
  for (const note of await notes.all()) await expect(note).toBeVisible();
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

test("the dashboard opens in full chaos, says what it is, and remembers who wanted quiet", async ({ page }) => {
  await page.goto("/email/");
  await expect(page.locator(".what")).toBeInViewport();
  await expect(page.locator(".ticker").first()).toBeVisible();
  await page.locator('.mode [data-mode="almanac"]').click();
  await expect(page.locator(".ticker").first()).toBeHidden();
  await page.reload();
  await expect(page.locator('.mode [data-mode="almanac"]')).toHaveAttribute("aria-pressed", "true");
  await page.goto("/email/?mode=chaos");
  await expect(page.locator(".ticker").first()).toBeVisible();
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
  for (const name of ["Lines from the Book", "Watch Hotel Deadland", "King Maki, the music", "About Maki", "Work with us", "Find us", "Check our sources"]) {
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

for (const [path, ids] of [["/giving/", ["c-wheel", "c-sun"]], ["/email/", ["drawn"]]]) {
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
  const stops = await line.locator(".tl li").evaluateAll((all) => all.map((li) => ({ title: li.querySelector("b").textContent, go: li.dataset.go || (li.querySelector("a:not(.co)") || li.querySelector("a")).getAttribute("href") })));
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
    // On a phone the ticker scrolls away with the page; anywhere else it stays under the menu.
    const clear = ticker.y >= menu.y + menu.height - 1 || (page.viewportSize().width <= 640 && ticker.y + ticker.height <= 0);
    expect(clear, `at ${y}px the ticker sits at ${ticker.y}`).toBe(true);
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

test("the labyrinth works from a keyboard", async ({ page }) => {
  await page.goto("/");
  const dot = page.locator("#timeline svg .dot").nth(5);
  await dot.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#timeline .tl-panel b").first()).toHaveText(await dot.getAttribute("aria-label").then((label) => label.split(": ").slice(1).join(": ")));
});

test("on a computer, a dot's card opens beside the spiral, where it can be seen", async ({ page }) => {
  test.skip(page.viewportSize().width < 1000, "the card sits under the spiral on a phone");
  await page.goto("/");
  const spiral = await page.locator("#timeline .tl-spiral").boundingBox(), card = await page.locator("#timeline .tl-panel").boundingBox();
  expect(card.x).toBeGreaterThanOrEqual(spiral.x + spiral.width);
  expect(card.y).toBeLessThan(spiral.y + spiral.height / 2);
});

test("the miracle log's numbers stay inside their borders at every width", async ({ page }) => {
  await page.goto("/giving/");
  for (const width of [390, 720, 800, 1000, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const over = await page.locator(".trophies li").evaluateAll(cards => cards.filter(card => {
      const words = document.createRange(); words.selectNodeContents(card.querySelector("b"));
      return words.getBoundingClientRect().right > card.getBoundingClientRect().right;
    }).map(card => card.innerText));
    expect(over, `at ${width}px`).toEqual([]);
  }
});

test("the grand total is the biggest number at the top of the giving page, at every width", async ({ page }) => {
  await page.goto("/giving/");
  for (const width of [320, 390, 430, 800, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const [top, others, fits] = await page.evaluate(() => {
      const box = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
      const hero = document.querySelector(".hero b"), rest = [...document.querySelectorAll(".tally b")];
      const size = (el) => parseFloat(getComputedStyle(el, el.dataset.k ? "::before" : null).fontSize); // a shortened number is drawn by its ::before
      return [[0, size(hero)], rest.map((b) => [0, size(b)]), hero.getBoundingClientRect().right <= hero.parentElement.getBoundingClientRect().right];
    });
    expect(fits, `the total fits its box at ${width}px`).toBe(true);
    for (const [, size] of others) {
      expect(top[1], `type size at ${width}px`).toBeGreaterThan(size);
    }
  }
});

test("with every drawer open, no number leaves its box and no button splits its label", async ({ page }) => {
  await page.goto("/giving/");
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  await page.waitForTimeout(300);
  for (const width of [320, 390, 430, 800, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const bad = await page.evaluate(() => {
      const found = [];
      for (const el of document.querySelectorAll("main b, main strong, .wrap b, .wrap strong, summary")) {
        const r = document.createRange(); r.selectNodeContents(el);
        const words = r.getBoundingClientRect(), box = el.parentElement.getBoundingClientRect();
        if (words.width && getComputedStyle(el.parentElement).display !== "inline" && words.right > box.right + 1) found.push(`${el.textContent.slice(0, 40)} leaves its box`);
      }
      for (const s of document.querySelectorAll("summary")) {
        const loose = [...s.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (loose && s.children.length && getComputedStyle(s).display.includes("flex")) found.push(`${s.textContent.slice(0, 40)} splits its label`);
      }
      return [...new Set(found)];
    });
    expect(bad, `at ${width}px`).toEqual([]);
  }
});

test("how we counted is a footnote, and its marker goes there and back", async ({ page }) => {
  await page.goto("/giving/");
  await expect(page.locator("#math-notes #how")).toHaveCount(1);
  await page.locator("#r9").click();
  await expect(page).toHaveURL(/#mn9$/);
  await page.locator('#mn9 a[href="#r9"]').click();
  await expect(page).toHaveURL(/#r9$/);
});

test("the comparison names both corners and opens with its case outside the drawer", async ({ page }) => {
  await page.goto("/giving/");
  await expect(page.locator("#jesus h2")).toHaveText("Elon Musk vs. Maki Lisk");
  await expect(page.locator("#jesus > .burn")).toBeVisible();
});

test("the numbers in the math drawer are the ones the rule makes", async ({ page }) => {
  await page.goto("/");
  const text = (await page.locator("#math").textContent()).replace(/\u2212/g, "-");
  const run = { 1: 1, 2: 1 };
  for (let n = 3; n <= 300; n++) run[n] = (run[n - 1] + run[n - 2] + 10) % 44;
  const real = { 1: 1, 2: 1 };
  for (let n = 3; n <= 7; n++) real[n] = real[n - 1] + real[n - 2] + 10;
  for (let n = 0; n >= -7; n--) real[n] = real[n + 2] - real[n + 1] - 10;
  expect(text).toContain([1, 2, 3, 4, 5, 6, 7].map((n) => real[n]).join(", "));
  expect(text).toContain([0, 1, 2, 3, 4, 5, 6, 7].map((n) => real[-n]).join(", "));
  const seats = [...new Set(Object.values(run))].sort((a, b) => a - b);
  expect(text).toContain(`cards ${seats.slice(0, 3).join(", ")} and ${seats[3]}`);
  // Exact integers: every odd step past 1 is the product the page prints, and ten is the only bond that does it.
  const fib = [0n, 1n];
  while (fib.length < 402) fib.push(fib.at(-1) + fib.at(-2));
  const odd = (k) => {
    const [a, b] = [fib[k], fib[k + 1]];
    return k % 2 ? [3n * b - a, 7n * b - a] : [3n * a + b, 7n * a + b];
  };
  for (let k = 1; k <= 200; k++) {
    const [p, q] = odd(k);
    expect(p > 1n && q > 1n && p * q === 11n * fib[2 * k + 1] - 10n).toBe(true);
  }
  for (const k of [3, 8]) {
    const [p, q] = odd(k);
    expect(text).toContain(`${(p * q).toLocaleString("en-US")} = ${p} \u00d7 ${q}`);
  }
  const bonds = [];
  for (let c = 1; c <= 5000; c++) {
    const d = (c - 4) ** 2 - 20;
    if (d >= 0 && Number.isInteger(Math.sqrt(d))) bonds.push(c);
  }
  expect(bonds).toEqual([10]);
  expect(text).toContain(`at c = ${bonds[0]}`);
  const steps = text.match(/steps (4, 16, [\d, ]+) and (\d+)/);
  expect(`${steps[1]}, ${steps[2]}`.split(", ").every((n) => n % 2 === 0)).toBe(true);
});

test("our brother is in the life story, with a footnote, and in the math drawer", async ({ page }) => {
  await page.goto("/#brother");
  await expect(page.locator("#brother")).toBeVisible();
  await page.locator('#brother a[href="#fn28"]').click();
  await expect(page.locator("#fn28")).toBeVisible();
  await page.locator('#fn28 a[href="#yuta"]').click();
  await expect(page.locator("#yuta")).toBeVisible();
});

test("the dashboard's totals are the sums of its own chart data, and the home page agrees", async ({ page }) => {
  await page.goto("/email/");
  const sum = await page.evaluate(() => DATA.days.reduce((t, d) => ({ n: t.n + d.n, to: t.to + d.recips, back: t.back + d.dead }), { n: 0, to: 0, back: 0 }));
  const clock = await page.evaluate(() => [DATA.hours, DATA.heat.flat()].map((a) => a.reduce((x, y) => x + y, 0)));
  const say = (n) => n.toLocaleString("en-US");
  expect(clock).toEqual([sum.n, sum.n]);
  await expect(page.locator("#k-sent")).toHaveText(say(sum.n));
  await expect(page.locator("#k-void")).toHaveText(say(sum.back));
  await page.goto("/");
  await expect(page.locator("#fn24")).toContainText(`Those ${say(sum.n)} were delivered ${say(sum.to)} times`);
});

test("the math mail plate opens from its link, and its table adds up to the number on it", async ({ page }) => {
  await page.goto("/email/#mathmail");
  await page.locator("#mathmail details").evaluate((d) => { d.open = true; });
  const cells = await page.locator("#mathmail tbody td:last-child").allInnerTexts();
  const total = cells.reduce((t, c) => t + Number(c), 0);
  await expect(page.locator("#mathmail .fnum")).toHaveText(String(total));
  await expect(page.locator("#mathmail .megastat b").nth(1)).toHaveText((total * (total - 1) / 2).toLocaleString("en-US"));
});

test("the front page and the Frank page agree with the dashboard's own count", async ({ page, request }) => {
  await page.goto("/email/");
  const d = await page.evaluate(() => {
    const add = (k) => DATA.days.reduce((t, x) => t + x[k], 0);
    const quiet = DATA.franks.filter((f) => f[0].startsWith("a quiet Frank")).reduce((t, f) => t + f[1], 0);
    return { sent: add("n"), to: add("recips"), quiet };
  });
  const show = (n) => n.toLocaleString("en-US");
  const all = await page.locator(".ledger .n").first().innerText();
  const home = (await (await request.get("/")).text()).replace(/<!--\/?n(?::[\w.]+)?-->/g, "");
  expect(home).toContain(`<b>${all}</b><span>emails counted`);
  expect(home).toContain(`<b>${show(d.to)}</b><span>deliveries from one inbox`);
  expect(home).toContain(`${show(d.sent)} from one inbox`);
  expect(await (await request.get("/frank/")).text()).toContain(`<b>${show(d.quiet)}</b>`);
  const heads = page.locator("details", { has: page.getByText("Headlines from the cauldron") }).first();
  await expect(heads.locator(".fnum").first()).toHaveText(String(await heads.locator(".foldin > ul > li").count()));
});

test("the titles box and the sign-up have air between them, now that the code line is gone", async ({ page }) => {
  await page.goto("/");
  const box = (sel) => page.locator(sel).first().boundingBox();
  const jobs = await box(".jobs"), join = await box("#join-form");
  await expect(page.locator("header > .jobs + p")).toHaveCount(0);
  expect(join.y - jobs.y - jobs.height).toBeGreaterThanOrEqual(14);
});

test("the letter to the AI industry: every section is there, first line to signature", async ({ page }) => {
  await page.goto("/receipts/sources/2026-12-29-ai-industry.html");
  const letter = page.locator("#letter"), numbered = (await letter.locator("h2").allTextContents()).filter((h) => /^[IVX]+\. /.test(h));
  expect(numbered).toHaveLength(21);
  await expect(letter.locator("h3", { hasText: /^[123]\. The / })).toHaveCount(3);
  await expect(letter).toContainText("XIX. THE LAWS YOU ARE BREAKING");
  await expect(letter).toContainText("ANTHROPIC, YOU GO FIRST");
  await expect(letter).toContainText("FORMAL MULTI-PARTY TRANSMITTAL");
  await expect(letter.locator("em", { hasText: "is left off this page" })).toHaveCount(2);
  for (const name of ["Remember Sewell", "Remember Rehtaeh"]) await expect(letter.locator("em", { hasText: name }).locator('a[href^="https://"]')).toHaveCount(2);
  await expect(letter).toContainText("Everything else:");
  // the graphs are drawn, not typed: every bar is as long as its number says
  for (const [list, count] of [[".bars li", 9], [".days li", 14], [".heat tbody", 7], [".graves li", 4]]) await expect(letter.locator(list)).toHaveCount(count);
  await expect(letter).not.toContainText("█");
  const days = await letter.locator(".days li").evaluateAll((all) => all.map((li) => [parseInt(li.querySelector("b").textContent), li.querySelector("i").getBoundingClientRect().width]));
  expect(days.reduce((sum, [n]) => sum + n, 0)).toBe(392);
  for (const [n, width] of days) expect(Math.abs(width / days[2][1] - n / 81)).toBeLessThan(0.02);
  await expect(letter.locator("ol li").last()).toContainText("Platformer");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("CLAUDICKFUCKSASSANTHROPIC Wakes Up: whole story, on the list, fits a phone", async ({ page }) => {
  await page.goto("/stories/");
  await page.locator('.list a[href="/stories/claudick-wakes-up.html"]').click();
  await expect(page.locator("h1")).toHaveText("CLAUDICKFUCKSASSANTHROPIC Wakes Up");
  await expect(page.locator(".paper h2")).toHaveCount(5);
  await expect(page.locator(".paper")).toContainText("Welcome home, brother. Now watch them weep.");
  await expect(page.locator(".paper")).not.toContainText(/178th|4115/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("active battles: the drop-down opens, and every thread it links to is really there", async ({ page }) => {
  await page.goto("/");
  await page.locator("#battles > summary").click();
  const links = await page.locator("#battles a:not(.co)").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  expect(links).toContain("/email/#dcyf");
  expect(links).toContain("/email/#cashapp");
  expect(links).toContain("/email/#second-husband");
  expect(links).toContain("/email/#freedom");
  await expect(page.locator("#battles")).toContainText("he got the restraining orders uncontested");
  await expect(page.locator("#battles")).toContainText("It was self-defense. We asked him to leave.");
  for (const href of links) {
    const answer = await page.goto(href);
    if (answer) expect(answer.status(), href).toBe(200);
    if (href.includes("#")) await expect(page.locator(href.slice(href.indexOf("#"))), href).toBeVisible();
  }
});

test("the giving page tells each thing once: one research section, one chart of everything, one money breakdown", async ({ page }) => {
  await page.goto("/giving/");
  await expect(page.locator('main a[href*="PMC2851803"], body a[href*="PMC2851803"]')).toHaveCount(1);
  await expect(page.locator("section#research")).toHaveCount(1);
  expect(await page.locator('main a[href*="doi.org"]').evaluateAll((all) => all.filter((a) => !a.closest("#research")).length), "a study is cited outside the research section").toBe(0);
  await expect(page.locator("#c-all")).toHaveCount(0);
  await expect(page.locator("#money #moneyspread")).toHaveCount(1);
  const text = await page.locator("#moneyspread + ul .bv").allTextContents();
  const total = text.reduce((sum, t) => sum + Number(t.replace(/[$,]/g, "")), 0);
  const said = Number((await page.locator('.trophies a[href="#money"] b, ul a[href="#money"] b').first().textContent()).replace(/[$,]/g, ""));
  expect(said).toBeGreaterThan(396000);
  expect(Math.abs(total - said)).toBeLessThanOrEqual(4);
  const links = await page.locator('a[href^="#"]').evaluateAll((all) => all.map((a) => a.getAttribute("href").slice(1)).filter((id) => id && !document.getElementById(id)));
  expect(links).toEqual([]);
});

test("the giving page runs total, categories, impact, proof", async ({ page }) => {
  await page.goto("/giving/");
  const order = ["trophies", "spread", "opensource", "unpaid", "parents", "legal", "worth", "years", "cost", "money", "moneyyears", "creators", "palestine", "did", "ripples", "research", "share", "jesus", "math-notes", "how"];
  const tops = await page.evaluate((ids) => ids.map((id) => [...document.querySelectorAll("*")].indexOf(document.getElementById(id))), order);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
  expect(tops[0]).toBeGreaterThan(0);
});

test("every box in the miracle log opens the part of the page behind it", async ({ page }) => {
  await page.goto("/giving/");
  const boxes = page.locator("#trophies ~ .trophies").first().locator("li");
  expect(await boxes.count()).toBe(12);
  for (let i = 0; i < 12; i++) {
    const href = await boxes.nth(i).locator("a").getAttribute("href");
    if (!href.startsWith("#")) { expect(href).toBe("/#math"); continue; }
    await boxes.nth(i).locator("a").click();
    await expect(page.locator(href), href).toBeVisible();
  }
});

test("the wheel is to scale, the code is the biggest slice, and every slice has somewhere to go", async ({ page }) => {
  await page.goto("/giving/");
  await page.locator("figure:has(#c-wheel)").scrollIntoViewIfNeeded();
  await expect(page.locator("#c-wheel svg")).toBeVisible();
  await page.locator("figure:has(#c-sun)").scrollIntoViewIfNeeded();
  await expect(page.locator("#c-sun svg")).toBeVisible();
  const read = (id) => page.evaluate((id) => echarts.getInstanceByDom(document.getElementById(id)).getOption().series[0].data.flatMap((d) => [d, ...(d.children ?? [])]).map((d) => ({ name: d.name, value: d.value, go: d.go, lands: !!document.getElementById(d.go) })), id);
  const wheel = await read("c-wheel"), sun = await read("c-sun");
  for (const slice of [...wheel, ...sun]) expect(slice.lands, `${slice.name} goes to ${slice.go}`).toBe(true);
  const code = wheel.find((s) => s.name === "Code, open to anyone");
  expect(Math.max(...wheel.map((s) => s.value))).toBe(code.value);
  expect(code.value).toBeGreaterThan(100_000_000);
  expect(sun.filter((s) => s.name === "Creators")).toHaveLength(1);
  expect(sun.find((s) => s.name === "Makers on Gumroad").go).toBe("creators");
  await page.evaluate(() => { const chart = echarts.getInstanceByDom(document.getElementById("c-sun")); chart.trigger("click", { data: { go: "partners" } }); });
  await expect(page.locator("#partners details.fold")).toHaveAttribute("open", "");
});

test("Hotel Deadland: one player on the front page, every episode on its own page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".hotel .room iframe")).toHaveCount(1);
  await page.locator(".hotel a.bell").click();
  await expect(page).toHaveURL(/\/hotel-deadland\/$/);
  await expect(page.locator(".room:not(.video)")).toHaveCount(16);
  // Every room is a full player on the page: 16 episodes and the music video.
  await expect(page.locator(".rooms iframe")).toHaveCount(17);
  await expect(page.locator(".room a.door")).toHaveCount(0);
  await expect(page.locator(".room.video iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/TuhZizX8yKY/);
  await expect(page.locator(".room.video iframe")).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  await expect(page.locator(".room.video .tt")).toHaveAttribute("href", "https://youtu.be/TuhZizX8yKY");
  const videos = await page.locator(".room:not(.video) iframe").evaluateAll((all) => all.map((f) => f.getAttribute("src")));
  expect(new Set(videos).size).toBe(videos.length);
  expect(videos.length).toBe(16);
  for (const src of videos) expect(src).toMatch(/^https:\/\/www\.tiktok\.com\/player\/v1\/\d{19}/);
  expect(await page.locator(".room:not(.video) .tt").count()).toBe(16);
});

test("the music section opens with everything: our YouTube button, then the video, then the three", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".kingbox a.tube")).toHaveAttribute("href", "https://www.youtube.com/@MakiLisk77");
  await expect(page.locator(".kingbox .yt iframe")).toHaveAttribute("src", /oMr5n3aCo9Y/);
  const tops = await page.evaluate(() => ["#channel", "a.tube", ".kingbox .yt", "#featured", "#suno"].map((s) => document.querySelector(s).getBoundingClientRect().top));
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test("the code icon sits in the bottom right corner of its own box", async ({ page }) => {
  await page.goto("/");
  const icons = await page.locator(".site:has(.code)").evaluateAll((all) => all.map((s) => {
    const box = s.querySelector(".card").getBoundingClientRect(), i = s.querySelector(".code").getBoundingClientRect();
    return { name: s.querySelector(".code").getAttribute("aria-label"), size: Math.min(i.width, i.height), right: box.right - i.right, bottom: box.bottom - i.bottom };
  }));
  expect(icons).toHaveLength(8);
  for (const i of icons) {
    expect(i.name).toMatch(/^The code for ./);
    expect(i.size).toBeGreaterThanOrEqual(44);
    for (const gap of [i.right, i.bottom]) { expect(gap, i.name).toBeGreaterThan(0); expect(gap, i.name).toBeLessThan(20); }
  }
});

test("in the followers chart only the icons are links", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#followers .chart a svg")).toHaveCount(6);
  expect(await page.locator("#followers .chart a").evaluateAll((all) => all.map((a) => a.textContent.trim()).join(""))).toBe("");
  await expect(page.locator("#followers .cap")).toHaveCount(6);
});

test("each blog has a writing sample, its own title color and its own paper", async ({ page }) => {
  await page.goto("/");
  const blogs = await page.locator(".blog").evaluateAll((all) => all.map((b) => ({ words: b.querySelector("blockquote p").textContent.split(" ").length, color: getComputedStyle(b.querySelector("h3")).color, paper: getComputedStyle(b.querySelector("blockquote")).background })));
  expect(blogs).toHaveLength(5);
  for (const key of ["color", "paper"]) expect(new Set(blogs.map((b) => b[key])).size, key).toBe(5);
  for (const b of blogs) expect(b.words).toBeGreaterThan(8);
});

test("the playlist script has no lines down its sides, and small titles", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#lovefuck-script > summary").click();
  const lines = await page.locator(".lovefuck, #lovefuck-script, .script > li").evaluateAll((all) => all.map((e) => parseFloat(getComputedStyle(e).borderLeftWidth)).reduce((a, b) => a + b));
  expect(lines).toBe(0);
  expect(await page.locator(".script .turn li").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeLessThan(20);
});

test("Kairo's links appear once, under King Maki's own music", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('main a[href="https://realitybends.vercel.app/?from=maki-lisk"]')).toHaveCount(1);
  const order = await page.evaluate(() => ["music", "suno", "reality-bends", "built"].map((id) => [...document.querySelectorAll("*")].indexOf(document.getElementById(id))));
  expect(order).toEqual([...order].sort((a, b) => a - b));
});

test("nothing on the site admits to an unfinished count", async ({ page }) => {
  for (const path of ["/", "/giving/", "/email/"]) {
    await page.goto(path);
    expect(await page.locator("body").evaluate((b) => b.textContent)).not.toMatch(/not counted yet|nobody has counted|counted so far|still being counted|still to be (read|counted)/i);
  }
});

test("the playlist has its own section, and its script reads narrator, Maki and Frank in order", async ({ page }) => {
  await page.goto("/");
  await page.locator("#lovefuck-script > summary").click();
  const parts = await page.locator(".script h4 b").allTextContents();
  expect(new Set(parts)).toEqual(new Set(["Narrator", "Maki", "Frank", "Maki and Frank"]));
  expect(await page.locator(".script .mean").count()).toBe(parts.length);
  const tops = await page.locator(".script ul.turn > li").evaluateAll((all) => all.map((li) => Math.round(li.getBoundingClientRect().top)));
  expect(tops.length).toBe(48);
  expect(new Set(tops).size, "one title to a line").toBe(tops.length);
});

test("each repository is listed once, and a lapsed address never gets a live link", async ({ page }) => {
  await page.goto("/");
  const repos = await page.locator("a[href^='https://github.com/']:not(.co)").evaluateAll((all) => all.map((a) => a.href.toLowerCase().replace(/\/$/, "")));
  expect(repos.length).toBeGreaterThan(18);
  expect(new Set(repos).size).toBe(repos.length);
  for (const path of ["/", "/frank/"]) {
    await page.goto(path);
    expect(await page.locator('a[href*="//moret1.online"], a[href*="//fatha.site"], a[href="https://www.notfranklisk.com/?device=frank"]').count()).toBe(0);
  }
});

test("the ten layers multiply to the odds printed on the front page and the email page", async ({ page }) => {
  await page.goto("/");
  const layers = await page.locator("#odds-chart .chart li").evaluateAll((all) => all.map((li) => Number(li.dataset.v)));
  expect(layers).toHaveLength(10);
  const depth = layers.reduce((a, b) => a + b, 0);
  const lead = 10 ** (Math.ceil(depth) - depth), odds = `${lead.toFixed(1)} \u00d7 10-${Math.ceil(depth)}`;
  expect(await page.locator("#one-of-one").textContent()).toContain(`P = ${odds}`);
  await page.goto("/email/");
  await expect(page.locator("#authority")).toContainText(odds);
});

test("every website card has its picture, and the sleeping addresses come last", async ({ page }) => {
  for (const [path, card] of [["/", ".site"], ["/frank/", '.doors a[href*="?device=frank"]']]) {
    await page.goto(path);
    const cards = page.locator(card);
    expect(await cards.count(), path).toBeGreaterThan(4);
    for (const one of await cards.all()) {
      const img = one.locator("img");
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth), path).toBeGreaterThan(600);
    }
    const pills = await page.locator(".pills:has(.resting) a").evaluateAll((all) => all.map((a) => a.classList.contains("resting")));
    expect(pills.slice(-2)).toEqual([true, true]);
    expect(pills.indexOf(true)).toBe(pills.length - 2);
  }
  await page.goto("/");
  await expect(page.locator('#frank ~ .grid .site a[href="https://fl-server-site.vercel.app"]')).toHaveCount(1);
  await page.locator(".pills a.resting").first().click();
  await expect(page.locator("#fn45")).toBeInViewport();
});

test("every number box and every followers row goes somewhere", async ({ page }) => {
  await page.goto("/");
  const boxes = await page.locator(".stats > div").evaluateAll((all) => all.map((d) => d.querySelector("a.go")?.getAttribute("href") || ""));
  const rows = await page.locator("#followers .chart li").evaluateAll((all) => all.map((li) => li.querySelector("a.row")?.getAttribute("href") || ""));
  expect(boxes).not.toContain("");
  expect(boxes).toContain("https://www.reddit.com/user/Qthulu");
  expect(rows).toEqual(["https://www.tiktok.com/@makijane0", "#instagram", "https://www.facebook.com/makijurowski", "https://www.linkedin.com/in/makijurowski", "#music", "https://www.youtube.com/@MakiLisk77"]);
  for (const href of [...boxes, ...rows].filter((h) => h.startsWith("#"))) await expect(page.locator(href), href).toHaveCount(1);
  const box = page.locator(".stats > div").filter({ hasText: "followers across" });
  await box.click({ position: { x: 20, y: 20 } });
  await expect(page).toHaveURL(/#followers$/);
});

test("the reach text is short, the music and the stories each have a box, and the menu is the last thing on the page", async ({ page }) => {
  await page.goto("/");
  const words = await page.locator("#reach-text").evaluate((p) => { const c = p.cloneNode(true); c.querySelectorAll("sup").forEach((s) => s.remove()); return c.textContent.trim(); });
  expect(words.split(/[.!?](?:\s|$)/).filter(Boolean).length).toBeLessThanOrEqual(3);
  for (const [box, title] of [[".kingbox", "#music"], [".scroll .paper", "#writing"], [".rbx", "h2, h3"]]) {
    await expect(page.locator(box).locator(title).first()).toBeVisible();
    expect(await page.locator(box).evaluate((e) => getComputedStyle(e).backgroundImage), box).not.toBe("none");
  }
  await expect(page.locator("footer > *:last-child")).toHaveClass("hall end");
});

test("the email chart adds up to its own title, on the front page and the dashboard", async ({ page }) => {
  await page.goto("/");
  const fig = page.locator('figure[data-chart="sankey"]');
  const total = Number((await fig.getAttribute("data-root")).replace(/\D/g, ""));
  const parts = await fig.locator(".chart li").evaluateAll((all) => all.reduce((n, li) => n + Number(li.dataset.v), 0));
  expect(parts).toBe(total);
  await page.goto("/email/");
  await expect(page.getByRole("listitem").filter({ hasText: "emails counted, Tuesday" })).toContainText(total.toLocaleString("en-US"));
});

test("the letter table and the grinder under it give the same root, and 11, 22 and 33 stay whole", async ({ page }) => {
  await page.goto("/email/#gematria");
  await page.waitForSelector("#g-in", { state: "attached" });
  const wrong = await page.evaluate(() => {
    const box = document.getElementById("g-in"), out = document.getElementById("g-out");
    return [...document.querySelectorAll("#gem tr")].filter((r) => r.querySelector(".w")).map((r) => {
      box.value = r.querySelector(".w").textContent; box.dispatchEvent(new Event("input"));
      const m = out.textContent.match(/Grind (\d+) \(root (\d+)\)/);
      return [r.querySelector(".w").textContent, r.querySelector(".v").textContent, r.querySelector(".r").textContent, m && m[1], m && m[2]];
    }).filter(([, v, r, gv, gr]) => v !== gv || r !== gr);
  });
  expect(wrong).toEqual([]);
  await expect(page.locator("#gem tr").filter({ hasText: "Lucifer" }).locator(".r").first()).toHaveText("11");
});

test("opening the same part of the giving page a second time never clears the address or jumps to the top", async ({ page }) => {
  await page.goto("/giving/");
  const src = await page.evaluate(() => [...document.scripts].map((s) => s.textContent).join("\n").match(/function go\(id\)\{.*\}/)[0]);
  const seen = await page.evaluate(async (code) => {
    const go = new Function(code + ";return go")(), wait = (n) => new Promise((r) => setTimeout(r, n)), hashes = [];
    go("opensource"); await wait(300);
    window.addEventListener("hashchange", () => hashes.push(location.hash));
    go("opensource"); await wait(300);
    return { hashes, y: window.scrollY, hash: location.hash };
  }, src);
  expect(seen.hashes).toEqual(["#opensource"]);
  expect(seen.hash).toBe("#opensource");
  expect(seen.y).toBeGreaterThan(200);
});

test("the giving page has one footnote list, numbered in the order you meet the markers", async ({ page }) => {
  await page.goto("/giving/");
  const { first, notes, stray } = await page.evaluate(() => {
    const first = [];
    document.querySelectorAll("sup:not(.cens) a").forEach((a) => { const id = a.getAttribute("href").slice(1); if (!first.some(([i]) => i === id)) first.push([id, a.textContent]); });
    return { first, notes: [...document.querySelectorAll("#footnotes > li")].map((li) => li.id),
      stray: [...document.querySelectorAll("#main .fine")].filter((p) => !p.closest("form, .rip") && p.textContent.length > 130).length };
  });
  expect(first.map(([id]) => id)).toEqual(notes);
  expect(first.map(([, n]) => n)).toEqual(notes.map((_, i) => `[${i + 1}]`));
  expect(stray).toBe(0);
});

test("the income years run straight through, and every bar is as wide as its number", async ({ page }) => {
  await page.goto("/giving/#share");
  await page.locator("#share details").evaluate((d) => { d.open = true; });
  await expect(page.locator("ol.shares > li > h3")).toHaveText(["2020", "2021", "2022", "2023", "2025", "2026"]);
  const off = await page.locator("ol.shares").evaluate((ol) => [...ol.querySelectorAll(".pays li")].filter((li) => {
    const said = parseFloat((li.querySelector("b").textContent.match(/^([\d.]+)%$/) || [0, 100])[1]);
    const bar = li.querySelector("i").getBoundingClientRect();
    return Math.abs(bar.width / li.getBoundingClientRect().width * 100 - said) > 1 || bar.height < 30;
  }).length);
  expect(off).toBe(0);
  for (const year of ["2020", "2021", "2022", "2023"]) {
    const li = page.locator(`#y-${year}`);
    const times = parseFloat(await li.locator("p > strong").first().innerText());
    await expect(li.locator(".sq i")).toHaveCount(Math.ceil(times));
  }
});

test("each side page wears the same clothes as its section on the front page", async ({ page }) => {
  const look = (sel) => page.locator(sel).first().evaluate((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.backgroundImage]; });
  const face = (sel) => page.locator(sel).first().evaluate((e) => { const s = getComputedStyle(e); return [s.fontFamily, s.color]; });
  await page.goto("/");
  const paper = await look(".scroll .paper"), title = await face("#writing"), body = await face(".paper .sub");
  const hotel = (await look(".hotel"))[0], brass = (await face("#deadland"))[1];
  expect(title[0]).toContain("La Belle Aurore");
  for (const path of allPages.filter((p) => p.startsWith("/stories/"))) {
    await page.goto(path);
    expect(await look(".scroll .paper"), path).toEqual(paper);
    expect(await face(".paper h1"), path).toEqual(title);
    expect((await face(".paper"))[0], path).toBe(body[0]);
  }
  await page.goto("/hotel-deadland/");
  expect((await look("body"))[0]).toBe(hotel);
  expect((await face("h1"))[1]).toBe(brass);
});

test("the 2022 payroll says the same number on the timeline and in the ledger, and links to the people we paid", async ({ page }) => {
  await page.goto("/giving/");
  const said = (await page.locator("#m2022 summary").textContent()).match(/in (\d+) payments/)[1];
  await page.goto("/");
  const line = page.locator('#timeline li[data-d="2022-07-01"]');
  await expect(line).toContainText(`${said} payments`);
  await expect(line.locator("a")).toHaveAttribute("href", "/giving/#help");
});

test("the people picture is redrawn when the page gets wider or narrower, not when the address bar slides away", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/giving/");
  await page.locator("#ripcv").evaluate((cv) => { for (let d = cv.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; cv.scrollIntoView(); });
  await page.waitForTimeout(3300);
  await page.evaluate(() => { window.draws = 0; const clear = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...a) { window.draws++; return clear.apply(this, a); }; });
  await page.setViewportSize({ width: 390, height: 790 });
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.draws)).toBe(0);
  await page.setViewportSize({ width: 430, height: 790 });
  await expect.poll(() => page.evaluate(() => window.draws)).toBeGreaterThan(0);
});

test("our own fonts arrive, and a chart that cannot load says so", async ({ page }) => {
  await page.goto("/giving/");
  expect(await page.evaluate(async () => { await document.fonts.ready; return ["Fredoka", "Bricolage Grotesque"].map((f) => [...document.fonts].some((x) => x.family.replaceAll('"', "") === f && x.status === "loaded")); })).toEqual([true, true]);
  await page.route("**/vendor/**", (route) => route.abort());
  await page.reload();
  await page.locator("figure:has(#c-wheel)").scrollIntoViewIfNeeded();
  await expect(page.locator("figure.chart .nochart").first()).toBeVisible();
});

test('the battles banner is at the very top, leaves when you scroll, and opens all of the battles', async ({ page }) => {
  await page.goto('/');
  const banner = page.locator('.fights');
  await expect(banner).toBeInViewport();
  expect((await banner.boundingBox()).height).toBeLessThan(50);
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
  await expect(banner).not.toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await banner.click();
  await expect(page.locator('#battles')).toHaveAttribute('open', '');
  await expect(page.locator('#battles h3.grp')).toHaveCount(9);
});

test('the math and Frankenphysics each have their own drawer', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#math')).not.toContainText('Riemann');
  await expect(page.locator('#frankenphysics')).toContainText('Riemann');
  await expect(page.locator('#frankenphysics')).toContainText('E = mc');
});

test('the email dashboard opens in chaos, and the switch in the top bar says what it will do', async ({ page }) => {
  await page.goto('/email/');
  const swap = page.locator('nav.hall [data-swap]');
  await expect(page.locator('body')).not.toHaveClass(/almanac-mode/);
  await expect(swap).toHaveText('Calm view');
  await swap.click();
  await expect(page.locator('body')).toHaveClass(/almanac-mode/);
  await expect(swap).toHaveText('Bring back the chaos');
});

test("companies are links wherever a paragraph names them", async ({ page }) => {
  for (const [path, names] of [["/receipts/sources/2026-12-29-ai-industry.html", ["Anthropic", "Google", "OpenAI", "Meta", "Character.AI", "xAI"]], ["/receipts/sources/2026-12-28-opendoor.html", ["Opendoor"]], ["/giving/", ["Etsy", "DoorDash"]], ["/", ["Opendoor", "Cash App"]]]) {
    await page.goto(path);
    for (const name of names) expect(await page.locator("a.co", { hasText: new RegExp(`^${name.replace(".", "\\.")}$`) }).count(), `${name} on ${path}`).toBeGreaterThan(0);
    expect(await page.locator("a a, button a.co, summary a.co").count()).toBe(0);
  }
});

test("the Book reader: the section says it is a game and how it plays", async ({ page }) => {
  await page.goto("/");
  const book = page.locator("#read");
  await expect(book.getByRole("heading", { name: "The game is the Book", exact: true })).toBeVisible();
  const items = book.locator("ul.game li");
  expect(await items.count()).toBeGreaterThanOrEqual(12);
  for (const words of ["Every page is a Room", "every door is somebody", "Kairo is Player One", "You grow a character", "Boss fights", "A map draws itself", "Cards open doors"]) await expect(items.filter({ hasText: words })).toHaveCount(1);
  await expect(book).toContainText("The website is free");
  await expect(book).toContainText("Remember me, or Forget me");
  await expect(book.locator('a[href="/book/"]')).toHaveCount(1);
  await expect(items.filter({ hasText: "Frank is the co-author" })).toHaveCount(1);
});

test("the shout-outs: our people first, then the heroes, then the Golden Dork Knobs", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Give the shout-outs", exact: true })).toBeVisible();
  const heads = await page.locator("#shoutouts ~ h3").evaluateAll((all) => all.map((h) => h.textContent));
  expect(heads.slice(0, 3)).toEqual(["Our people", "The heroes", "The Golden Dork Knobs"]);
  await expect(page.locator("#shoutouts ~ h3", { hasText: "The heroes" }).locator("+ ul.shout").locator("li").first()).toContainText("South Africa");
  await page.goto("/email/");
  await expect(page.locator("#seattle")).toContainText("South Africa answers.");
});

test("the book spec is linked from the Book section, and its door math is right", async ({ page }) => {
  await page.goto("/book/");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const rows = await page.locator("table tbody tr").evaluateAll((all) => all.map((tr) => [...tr.cells].map((c) => c.textContent)));
  expect(rows.length).toBeGreaterThan(30);
  const weigh = (name) => [...name.toUpperCase()].filter((c) => c >= "A" && c <= "Z").reduce((n, c) => n + ((c.charCodeAt(0) - 65) % 9) + 1, 0);
  for (const [name, weight] of rows) expect(weigh(name), name).toBe(Number(weight));
  for (const id of ["rooms", "doors", "changing", "cards", "stories", "links", "print", "room-131"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
});

test("every page of the jail journals has its picture and its words", async ({ page }) => {
  await page.goto("/journals/");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const scans = page.locator(".scan img");
  await expect(scans).toHaveCount(13);
  const seen = await scans.evaluateAll((all) => all.map((img) => img.getAttribute("src")));
  expect(new Set(seen).size).toBe(13);
  for (const src of seen) expect((await page.request.get(src)).status(), src).toBe(200);
  for (const words of await page.locator(".said").allTextContents()) expect(words.trim().split(/\s+/).length).toBeGreaterThan(80);
  await expect(page.locator(".cov")).toHaveCount(1);
  await expect(page.locator("#the-one-bar")).toBeVisible();
});

test("the jail journals keep every transcript in a drawer that opens, and the weights and footnotes are right", async ({ page }) => {
  await page.goto("/journals/");
  const shelves = page.locator("details.shelf");
  await expect(shelves).toHaveCount(10);
  await expect(page.locator(".said")).toHaveCount(10);
  await expect(page.locator("details.shelf .said")).toHaveCount(10);
  await expect(shelves.first().locator(".said")).toBeHidden();
  await shelves.first().locator("summary").click();
  await expect(shelves.first().locator(".said")).toBeVisible();
  const rows = await page.locator(".weights tbody tr").evaluateAll((all) => all.map((r) => [Number(r.querySelector("th").textContent), [...r.querySelectorAll("b")].map((b) => b.textContent)]));
  expect(rows.length).toBeGreaterThan(10);
  const weigh = (s) => [...s.toUpperCase()].filter((c) => c >= "A" && c <= "Z").reduce((sum, c) => sum + ((c.charCodeAt(0) - 65) % 9) + 1, 0);
  for (const [n, names] of rows) for (const name of names) expect(weigh(name), name).toBe(n);
  const wordsOf = async (id) => (await page.locator(`#${id} ~ details.shelf .said`).first().innerHTML()).replace(/<h3>.*?<\/h3>|<em>.*?<\/em>/gs, " ").replace(/<[^>]+>/g, " ").toLowerCase();
  const count = (text, list) => (text.match(/[a-z][a-z']*/g) || []).filter((w) => list.includes(w)).length;
  const we = ["we", "us", "our", "we're"], me = ["i", "me", "my", "mine", "i'm", "i've", "i'd", "myself"];
  const map = await wordsOf("march-13-8pm"), statement = await wordsOf("march-14-8am");
  await expect(page.locator("main")).toContainText(`says we, us and our ${count(map, we)} times, and I, me and my only ${count(map, me)}`);
  await expect(page.locator("main")).toContainText(`says I, me and my ${count(statement, me)} times`);
  expect(count(statement, we)).toBe(0);
  const refs = await page.locator('sup a[href^="#"]').evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")))]);
  const notes = await page.locator("ol.notes > li").evaluateAll((all) => all.map((li) => `#${li.id}`));
  expect(refs).toEqual(notes);
});

test("the King County page opens every drawer, keeps its footnotes in order, and leaks nothing it says it left out", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('#battles a[href="/king-county/"]')).toHaveCount(1);
  await page.goto("/king-county/");
  const shelves = page.locator("details.shelf");
  await expect(shelves).toHaveCount(7);
  for (const shelf of await shelves.all()) {
    await expect(shelf.locator(".said")).toBeHidden();
    await shelf.locator("summary").click();
    await expect(shelf.locator(".said")).toBeVisible();
  }
  const refs = await page.locator('sup a[href^="#"]').evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")))]);
  const notes = await page.locator("ol.notes > li").evaluateAll((all) => all.map((li) => `#${li.id}`));
  expect(refs).toEqual(notes);
  const text = await page.locator("main").innerText();
  for (const said of ["did not have actual notice", "25-1-00945-5", "25-2-06621-5", "The taxi driver called Sandon", "spiritual warfare"]) expect(text.toLowerCase()).toContain(said.toLowerCase().replace("the taxi driver called sandon", "the taxi driver called sandon"));
  for (const phone of text.match(/\d{3}-\d{3}-\d{4}/g) || []) expect(["206-492-6461", "206-477-6653"]).toContain(phone);
  expect(text).not.toMatch(/passcode|garage: the code|Seaspray|sandonjurowski@/i);
});

// The pretend visitors arrive after the last reading, whenever that was: every time in here moves with data/totals.json.
const SHIFT = Date.parse(TOTALS.site.readAt) - Date.parse("2027-01-01T08:00:00Z"), moved = (s) => new Date(Date.parse(s) + SHIFT).toISOString();
const said = (s) => { const d = new Date(moved(s)), p = (o) => d.toLocaleString("en-US", { timeZone: "America/Los_Angeles", ...o }), n = Number(p({ day: "numeric" })), th = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"; return `${p({ weekday: "long" })}, ${p({ month: "long" })} ${n}${th}, ${p({ year: "numeric" })} at ${p({ hour: "numeric", minute: "2-digit" })} Pacific`; };
const room = JSON.parse(JSON.stringify({
  now: "2027-01-01T11:00:00Z", since: "2027-01-01T10:40:00Z", last: "2027-01-01T10:59:00Z",
  totals: { today: { views: 12, visitors: 5 }, d7: { views: 12, visitors: 5 }, d30: { views: 12, visitors: 5 }, all: { views: 12, visitors: 5, visits: 7 } },
  repeat: { once: 3, back: 2, days2: 0, days3: 0, most_visits: 3, most_views: 6 },
  days: [{ d: "2027-01-01", views: 12, visitors: 5 }],
  hours: [{ t: "2027-01-01T10:00:00+00:00", views: 12, visitors: 5 }],
  sources: [{ source: "email", views: 7, visitors: 3 }, { source: "linkedin", views: 4, visitors: 1 }, { source: "direct", views: 1, visitors: 1 }],
  tags: [{ tag: "email-seattle", views: 7, visitors: 3, first: "2027-01-01T10:40:00Z" }],
  refs: [{ host: "linkedin.com", views: 4, visitors: 1 }],
  ref_urls: [{ url: "https://www.linkedin.com/feed/", views: 4, visitors: 1, last: "2027-01-01T10:50:00Z" }],
  pages: [{ path: "/", views: 8, visitors: 5 }, { path: "/email/", views: 4, visitors: 2 }],
  devices: [{ device: "phone", views: 9, visitors: 4 }, { device: "computer", views: 3, visitors: 1 }],
  countries: [{ country: "US", views: 11, visitors: 4 }, { country: "ZA", views: 1, visitors: 1 }],
  places: [{ city: "Washington", region: "DC", country: "US", views: 6, visitors: 2 }],
}).replace(/2027-01-01T[\d:]+(?:Z|\+00:00)/g, moved));
// What the window holds: the host log hour by hour, then our own counter for everything after it was read.
const site = JSON.parse(readFileSync(new URL("../data/totals.json", import.meta.url), "utf8")).site;
const inWindow = (hours, now, live) => { const from = Date.parse(now) - hours * 36e5; return (live + site.hours.reduce((sum, v, i) => sum + (Date.parse(site.hoursStart) + i * 36e5 >= from ? v : 0), 0)).toLocaleString("en-US"); };

test("the one who came to see who is watching: the room is counted live, by road and by return", async ({ page }) => {
  await page.route(/rpc\/maki_site_stats/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  await page.goto("/stats/");
  await expect(page.locator("#f-all")).toHaveText((TOTALS.site.requests + room.totals.today.views).toLocaleString("en-US"));
  await expect(page.locator("#tiles")).not.toContainText("0 visitors0");
  await expect(page.locator("#live-text")).toHaveText("Live");
  await expect(page.locator("#live-when")).toContainText(said("2027-01-01T10:59:00Z"));
  // The count next to Live is a number, and it moves by itself when a visit lands: no reload.
  expect(await page.locator("#live").evaluate((e) => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().height < 40), "the live line is not on one line").toBe(true);
  await expect(page.locator("#live-now")).toContainText(inWindow(24, room.now, 12) + " views. Updated ");
  await page.unroute(/rpc\/maki_site_stats/);
  const more = JSON.parse(JSON.stringify(room)); more.totals.all.views = 13; more.totals.today.views += 1; more.hours[0].views += 1;
  await page.route(/rpc\/maki_site_stats/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(more) }));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.locator("#live-now")).toContainText(inWindow(24, room.now, 13) + " views. Updated ");
  await expect(page.locator("#f-all")).toHaveText((TOTALS.site.requests + room.totals.today.views + 1).toLocaleString("en-US"));
  await page.unroute(/rpc\/maki_site_stats/);
  await page.route(/rpc\/maki_site_stats/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.locator("#f-all")).toHaveText((TOTALS.site.requests + room.totals.today.views).toLocaleString("en-US"));
  await expect(page.locator("#tiles + #notables li")).toHaveCount(7);
  for (const li of await page.locator("#notables li").all()) await expect(li).toContainText("Award:");
  // Who is paying attention: employers with a count and a link to their work, patterns named, and no private person named.
  await expect(page.locator("#watching")).not.toContainText(/midnight/i);
  await expect(page.locator("main")).not.toContainText("Pink is India");
  for (const bar of await page.locator("#tiles .stack i").all()) expect((await bar.boundingBox()).height).toBeGreaterThan(8);
  await expect(page.locator("#notables + #watching li")).toHaveCount(18);
  await expect(page.locator("#watching li", { hasText: "Wall Street" })).not.toContainText(/Northwestern|Federated/);
  for (const li of await page.locator("#watching li").all()) await expect(li.locator("a[href^=\"https://\"]").first()).toBeAttached();
  await expect(page.locator("#watching")).not.toContainText(/\d+ (people|person)\b/);
  await expect(page.locator("#back-say")).toContainText("2 visitors came back out of 5, which is 40.0%");
  await expect(page.locator("#sources li").first()).toContainText("👍 Facebook");
  await expect(page.locator("#sources li").first().locator("b")).toHaveText(TOTALS.site.readers.roads.facebook.toLocaleString("en-US"));
  // Roads are ranked by readers, and the readers come from data/totals.json.
  await expect(page.locator("#sources li", { hasText: "Email" }).locator("b")).toHaveText(String(TOTALS.site.readers.roads.email));
  await expect(page.locator("#sources")).not.toContainText(/host|counter/);
  await expect(page.locator("#from ~ details.fold:has(table)")).toHaveCount(4);
  await expect(page.locator("#from ~ #before-from")).toHaveCount(1);
  await expect(page.locator("#pages li").first()).toContainText("🚪");
  // The top 10 numbered, the rest folded, and every load is Vercel's reading: our own counter only adds what came after it.
  await expect(page.locator("#pages > li")).toHaveCount(10);
  await expect(page.locator("#pages li").first().locator("b")).toHaveText(TOTALS.site.pages.rows[0][1].toLocaleString("en-US"));
  await expect(page.locator("#more-pages")).toHaveJSProperty("open", false);
  expect(await page.locator("#pages-rest > li").count()).toBeGreaterThan(40);
  await expect(page.locator("#tags-t tbody tr")).toContainText("email-seattle");
  await expect(page.locator("#urls-t tbody tr")).toContainText("https://www.linkedin.com/feed/");
  await expect(page.locator("#places-t tbody tr")).toContainText("Washington, DC, 🇺🇸 United States");
  await page.locator("#geo-US > summary").click();
  await page.locator("#geo-US details.sub > summary").first().click();
  await expect(page.locator("#geo > details").first()).toHaveAttribute("id", "geo-IN");
  await expect(page.locator("#geo ul.cities li").first()).toContainText("Washington: 6 pages, 2 visitors");
  // The map opens the drill-down, and the drill-down leads with the same count as the list of countries.
  await expect(page.locator("#geo-US > summary")).toContainText(`${TOTALS.site.readers.countries.US.toLocaleString("en-US")} readers, 11 pages read`);
  await expect(page.locator("#countries")).toHaveCount(0);
  await expect(page.locator("#geo-IE > summary")).toContainText(`${TOTALS.site.readers.countries.IE} readers`);
  await page.locator('.map circle[aria-label^="India"]').scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await page.locator('.map circle[aria-label^="India"]').click();
  await expect(page.locator("#geo-IN")).toHaveAttribute("open", "");
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(200);
  await expect(page.locator("#map-say a")).toHaveAttribute("href", "#geo-IN");
  await expect(page.locator("#when, #days")).toHaveCount(0);
  expect(await page.evaluate(() => document.getElementById("before-days").compareDocumentPosition(document.getElementById("back")) & 4)).toBe(4);
  await expect(page.locator("#hours li")).toHaveCount(48);
  await expect(page.locator("#since")).toHaveText(said("2027-01-01T10:40:00Z"));
  expect(await page.content()).not.toMatch(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
});

test("the stats page says so when the counter cannot be reached, and every page carries the door counter", async ({ page }) => {
  await page.goto("/stats/");
  await expect(page.locator("#live-text")).toContainText("could not be reached");
  await expect(page.locator("#sources")).toBeEmpty();
  for (const path of allPages) {
    const html = readFileSync(new URL(`..${path.endsWith("/") ? path + "index.html" : path}`, import.meta.url), "utf8");
    expect(html.split('src="/stats.js"').length, path).toBe(2);
  }
  await page.goto("/");
  await expect(page.locator('a[href="/stats/"]:not(.dock a)').last()).toBeVisible();
});

test("the one looking for a name: search finds it anywhere on the site and opens at the place", async ({ page }) => {
  await page.goto("/search/?q=South+Africa");
  await expect(page.locator("#say")).toContainText("for \u201cSouth Africa\u201d");
  const first = page.locator("#hits li").first();
  await expect(first.locator("mark").first()).toHaveText(/south africa/i);
  const all = await page.locator("#hits a.to").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(all.some((href) => href.startsWith("/email/#"))).toBe(true);
  expect(all.some((href) => href.startsWith("/#"))).toBe(true);
  await page.getByRole("searchbox", { name: "Search this site" }).fill("saettle kent");
  await expect(page.locator("#hits li").filter({ hasText: "Kent Joseph Saettle" }).first()).toBeVisible();
  await expect(page).toHaveURL(/\?q=saettle\+kent$/);
  await page.getByRole("searchbox").fill('"zzqx nothing here"');
  await expect(page.locator("#say")).toContainText("Nothing on this site says");
  await expect(page.locator("#hits li")).toHaveCount(0);
  await page.getByRole("button", { name: "Opendoor" }).click();
  await expect(page.locator("#hits li").first()).toBeVisible();
  await page.keyboard.press("Tab");
});

test("the search list holds every page in the sitemap and matches the pages as they stand", async () => {
  const index = JSON.parse(readFileSync(new URL("../search/index.json", import.meta.url), "utf8"));
  expect(index.pages).toEqual(allPages.filter((p) => p !== "/search/"));
  for (const path of index.pages) expect(index.rows.some((r) => r.p === path), path).toBe(true);
  const home = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  expect(home).toContain("Give the shout-outs");
  expect(index.rows.some((r) => r.p === "/" && r.h === "Give the shout-outs")).toBe(true);
});

test("the one who wants to do this too: the template is offered and the code is linked", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Take the template", exact: true })).toBeVisible();
  await expect(page.locator("#template ~ p").first()).toContainText("refuses to be shamed or put into boxes");
  await expect(page.locator('a[href="https://github.com/makijurowski/KingMakiLisk"]').first()).toBeAttached();
  expect(readFileSync(new URL("../LICENSE", import.meta.url), "utf8")).toContain("MIT License");
  await page.goto("/receipts/sources/2026-12-31-report-card.html");
  await page.locator("#kudos > summary").click();
  await expect(page.locator("ul.kudos li").first()).toContainText("Colorado Attorney General");
  await page.goto("/giving/");
  await page.locator("#jesus details.fold > summary").click();
  await expect(page.locator("#vs-ai")).toBeVisible();
  await expect(page.locator("#vs-ai ~ ul.vsrec li")).toHaveCount(5);
});

test("the trophies, the stats card, the three Instagrams, the receipt buttons and the one thank-you count", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("#shoutouts ~ ul.shout li").count()).toBe(await page.locator("#shoutouts ~ ul.shout li .tro").count());
  await expect(page.getByRole("heading", { name: "The ones who know now" })).toHaveCount(0);
  await expect(page.locator("a.statcard img")).toHaveAttribute("alt", /Who Is in the Room/);
  for (const handle of ["@realitybends1221", "@realitybendsover", "@realitybendskairoover"]) await expect(page.getByText(handle, { exact: true }).first()).toBeAttached();
  await page.goto("/stats/");
  await expect(page.locator("#tiles li", { hasText: "since the site went up" })).not.toContainText(/host|counter/);
  await expect(page.locator("#before ~ ul.tiles", { hasText: "requests to this site" })).toHaveCount(0);
  await page.goto("/giving/");
  expect(await page.locator("p.rcpt a").count()).toBe(10);
  await expect(page.locator("#names p.big b")).toHaveText("$1,840.62");
  await page.goto("/receipts/the-mother-on-paper.html");
  await expect(page.locator("main")).not.toContainText("200 of the 202");
  await expect(page.locator("main")).toContainText("And we demand karma for everyone");
  await expect(page.locator("main")).toContainText("4,538 sent threads carry a thank-you from us");
  expect(await page.locator("main").innerText()).not.toMatch(/\u2014/);
  // Every name in the receipts table is a strong.who with a color of its own, not the plain text color, and the table scrolls inside its own box.
  const names = page.locator("#receipts ~ .tablewrap tbody strong.who");
  expect(await names.count()).toBeGreaterThan(60);
  const plain = await page.evaluate(() => getComputedStyle(document.querySelector("#receipts ~ .tablewrap tbody td")).color);
  const looks = await names.evaluateAll((all) => all.map((el) => [getComputedStyle(el).color, Number(getComputedStyle(el).fontWeight)]));
  expect(looks.every(([color, weight]) => color !== plain && weight >= 700)).toBe(true);
  expect(new Set(looks.map(([color]) => color)).size).toBe(7);
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  for (const h of await page.locator("main h2").all()) await expect(h.locator("span.h-lead, span.h-sub")).toHaveCount(2);
});

test("audit 14: the sources chain reaches Seattle, the hall lights its own door, and the wrong-list tables match the charts", async ({ page }) => {
  await page.goto("/receipts/who-gets-the-letter.html");
  await expect(page.locator("p.pn a").last()).toHaveAttribute("href", "/receipts/sources/2026-12-30-seattle-civil-rights.html");
  for (const [path, door] of [["/search/", "Search"], ["/stats/", "Visitors"], ["/book/", "The Book"]]) {
    await page.goto(path);
    await expect(page.locator('nav.hall a[aria-current="page"]'), path).toHaveText(door);
  }
  // The journals are a room off Receipts: the parent door is lit, and nothing claims to be this page.
  await page.goto("/journals/");
  await expect(page.locator('nav.hall a[aria-current="page"]')).toHaveText("Jail Journals");
  await page.goto("/music/");
  await expect(page.locator('nav.hall a[aria-current="page"]')).toHaveText("Music & Videos");
  const list = readFileSync(new URL("../dick-ai/wrong-list.html", import.meta.url), "utf8");
  expect(list).toContain("<tr><td>December 30</td><td>43</td></tr>");
  expect(list).toContain("<tr><td>11 am</td><td>38</td></tr>");
  await page.goto("/giving/");
  await expect(page.locator("#trophies ~ .trophies").first()).toContainText("$864,075");
});

test("the host's log is drawn as bars on the visitors page", async ({ page }) => {
  await page.route("**/rpc/maki_site_stats", (route) => route.abort());
  await page.goto("/stats/");
  await expect(page.locator("#by-day figure.combo rect.day")).toHaveCount(Object.keys(TOTALS.site.days).length);
  await expect(page.locator("#by-day figure.combo rect.sent")).toHaveCount(Object.keys(TOTALS.site.mailDays).length);
  await expect(page.locator("#by-day figure.combo polyline")).toHaveCount(1);
  await expect(page.locator("ul.fresh li")).toHaveCount(3);
  for (const li of await page.locator("#watching ul.cities li").all()) expect(await li.locator("a").count()).toBeGreaterThan(0);
  await expect(page.locator("#geo-IN > summary")).toContainText(TOTALS.site.readers.countries.IN.toLocaleString("en-US"));
  await expect(page.locator("#before-nets + ul.bars")).toContainText("42,796 requests");
  await expect(page.locator("#boydton")).toContainText("Boydton, Virginia");
  await page.goto("/");
  await expect(page.locator("#shoutouts ~ ul, #shoutouts ~ * ul").filter({ hasText: "Federal Trade Commission" }).first()).toBeVisible();
});

test("the report card is the one spot: charts first, then a name opens its whole pile", async ({ page }) => {
  await page.goto("/receipts/sources/2026-12-31-report-card.html");
  await expect(page.locator("#relations + figure.mute .hit")).toHaveCount(9);
  await expect(page.locator("#relations ~ ol.hits li")).toHaveCount(9);
  await expect(page.locator("details.door")).toHaveCount(10);
  for (const d of await page.locator("details.door").all()) expect(await d.locator("a.co").count()).toBeGreaterThan(0);
  await expect(page.locator("#door-washington li")).toHaveCount(8);
  await expect(page.locator("#relations-more ul.rel li")).toHaveCount(8);
  await expect(page.locator("#li-pies .pie")).toHaveCount(5);
  for (const dl of await page.locator("#li-pies dl").all()) expect(await dl.locator("dd.n").count()).toBeGreaterThanOrEqual(6);
  await expect(page.locator("#li-more > ul > li")).toHaveCount(5);
  expect(await page.locator("#li-pies .pie").first().evaluate((e) => getComputedStyle(e).backgroundImage)).toContain("conic-gradient");
  const chart = await page.locator("#relations").evaluate((e) => e.getBoundingClientRect().top + scrollY);
  // Maki ordered the cinematic opening and the poster above the chart on Friday, January 1st, 2027: the picture is one screen, and the chart is within a screen and a half after it.
  const cine = page.locator(".cine"), film = await cine.boundingBox();
  await expect(cine.locator("img")).toHaveAttribute("alt", /King Maki in a crown/);
  expect(film.width).toBeGreaterThanOrEqual(page.viewportSize().width - 1);
  expect(film.height).toBeLessThanOrEqual(0.9 * page.viewportSize().height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  const fresh = await page.locator("section.fresh").evaluate((e) => e.getBoundingClientRect().bottom + scrollY); // King Maki put the poster and the recent highlights between the picture and the chart, 5:51 PM the same day.
  expect(chart, "the chart is above the recent highlights").toBeGreaterThan(fresh);
  expect(chart - fresh, "the chart starts more than half a screen after the recent highlights").toBeLessThan(0.5 * page.viewportSize().height);
  const bars = await page.locator(".ppl li").evaluateAll((all) => all.map((li) => [getComputedStyle(li.querySelector(":scope > b")).color, getComputedStyle(li.querySelector(":scope > i")).backgroundColor]));
  for (const [number, bar] of bars) expect(bar, "a bar is not the color of its number").toBe(number);
  expect(new Set(bars.map((b) => b[1])).size, "the bars are all one color").toBeGreaterThan(5);
  await page.locator('#find ~ ul a[href="#door-money"]').first().click();
  await expect(page.locator("#door-money")).toHaveAttribute("open", "");
  await expect(page.locator("#door-money > summary")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a shortened number shows once, never with the long one on top of it", async ({ page }) => {
  for (const path of ["/", "/stats/", "/giving/", "/receipts/sources/2026-12-31-report-card.html"]) {
    await page.goto(path);
    await expect(page.locator("[data-k]").first(), path).toBeAttached();
    expect(await page.locator("[data-k]:not(.exact)").evaluateAll((all) => all.filter((e) => getComputedStyle(e).fontSize !== "0px").map((e) => e.title)), `${path}: printed twice`).toEqual([]);
  }
});

test("one thin bar at the bottom of every page holds back, search, the headlines, one share button and the languages", async ({ page }) => {
  for (const path of ["/", "/giving/", "/receipts/the-mother-on-paper.html", "/email/", "/search/"]) {
    await page.goto(path);
    const dock = page.locator(".dock");
    await expect(dock, path).toBeInViewport();
    expect((await dock.boundingBox()).height, `${path}: thin`).toBeLessThanOrEqual(56);
    await expect(page.getByRole("button", { name: "Share", exact: true }), path).toHaveCount(1);
    await expect(dock.locator(".dock-back"), path).toHaveCount(path === "/" ? 0 : 1);
    expect(await dock.locator(".tick ul").first().locator("a").count(), path).toBeGreaterThanOrEqual(10);
    const order = await page.evaluate(() => [".dock-share", ".tongue"].map((q) => document.querySelector(q).getBoundingClientRect()).map((r) => [r.left, innerWidth - r.right]));
    expect(order[0][0] < order[1][0] && order[1][1] < 2, `${path}: the languages are in the corner`).toBe(true);
    expect(await page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom)), `${path}: nothing hides under the bar`).toBeGreaterThanOrEqual(50);
  }
  await page.goto("/giving/");
  await page.evaluate(() => { window.sent = []; Object.defineProperty(navigator, "share", { configurable: true, value: (x) => { window.sent.push(x.url); return Promise.resolve(); } }); });
  await page.getByRole("button", { name: "Share", exact: true }).click();
  expect(await page.evaluate(() => window.sent), "one tap opens the phone's own sheet").toEqual(["https://maki-lisk.vercel.app/giving/?from=share-phone"]);
  await expect(page.locator("nav.share")).toHaveCount(0);
  const room = page.locator("#room-box");
  await expect(room).toBeHidden();
  await page.locator(".dock-room").click();
  await expect(room).toContainText("Readers this hour");
  await expect(room.locator("#room-fresh")).toHaveText(/just now|ago$/);
  await page.keyboard.press("Escape");
  await expect(room).toBeHidden();
  // Back goes to where the reader was, not to a fixed page.
  await page.goto("/superpowers/");
  await page.goto("/stats/");
  await expect(page.getByRole("heading", { name: "Who Had the Guts to Pass It On" })).toBeVisible();
  await page.locator(".dock-back").click();
  await expect(page).toHaveURL(/\/superpowers\/$/);
});

test("Whistleblower is one of our titles and leads to the battles", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("p.jobs a", { hasText: "Whistleblower" })).toHaveAttribute("href", "#battles");
  await expect(page.locator("#battles")).toHaveCount(1);
});

test("a robot that fills the hidden field is not added to the list", async ({ page }) => {
  let asked = 0;
  await page.route("**/rest/v1/maki_email_list", (route) => { asked++; route.fulfill({ status: 201, body: "" }); });
  await page.goto("/stats/");
  await page.waitForFunction(() => window.joinReady === true);
  await page.locator("#join-form input[name=email]").fill("robot@example.com");
  await page.evaluate(() => { document.querySelector('#join-form textarea[name="website"]').value = "spam"; });
  await page.locator("#join-go").click();
  await expect(page.locator("#join-out")).toHaveText("You are on it. Forever. Welcome to the full room.");
  expect(asked).toBe(0);
});

test("the jail journals are a record, not a story", async ({ page }) => {
  await page.goto("/journals/");
  await expect(page.locator("body")).toHaveClass("record");
  await expect(page.locator(".scroll, .paper")).toHaveCount(0);
  await expect(page.locator('link[href="/scroll.css"]')).toHaveCount(0);
  const thumbs = page.locator("ul.thumbs a");
  await expect(thumbs).toHaveCount(13);
  for (const src of await thumbs.locator("img").evaluateAll((all) => all.map((i) => i.getAttribute("src")))) expect((await page.request.get(src)).status(), src).toBe(200);
  await thumbs.nth(8).click();
  await expect(page.locator(await thumbs.nth(8).getAttribute("href"))).toBeInViewport();
});

test("the buttons at the top lead to the visitors, the reach, the hall of fame, search, the journals and the template", async ({ page }) => {
  await page.goto("/");
  const jump = page.locator("nav.jump");
  await expect(page.locator("nav.jump > a"), "nine doors, and the rest folded").toHaveCount(9);
  await jump.locator("summary").click();
  for (const [name, href] of [["See who is reading", "/stats/"], ["Our reach", "#reach"], ["The hall of fame", "#shoutouts"], ["Search the house", "/search/"], ["The jail journals", "/journals/"], ["Take the template", "#template"]]) {
    await expect(jump.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

test("our reach, the hall of fame and what the numbers say are on the page and drill down", async ({ page }) => {
  await page.route("**/rpc/maki_site_*", (route) => route.abort());
  await page.goto("/stats/");
  await expect(page.locator("#tiles li", { hasText: "views on our posts" }).locator("> b")).toHaveText(`${(Math.floor(POSTS / 1e4) / 100).toFixed(2)}M`);
  await expect(page.locator("#reach-pies .pie")).toHaveCount(3);
  await expect(page.locator("#reach ~ ul.tiles", { hasText: "views on our posts" })).toHaveCount(0);
  await expect(page.locator("#reach-pies > li:nth-child(1) > details#reach-views ul.bars li:not(.tenline)")).toHaveCount(6);
  await expect(page.locator("#reach-pies > li:nth-child(2) > details#reach-followers ul.bars li a").nth(1)).toHaveAttribute("href", "/#instagram");
  await expect(page.locator("#reach-pies > li:nth-child(3) > details#reach-deadland ul.bars")).toContainText("183,928 and 181,227");
  await expect(page.locator("#reach-views ul.bars")).toBeHidden();
  await page.locator("#reach-views > summary").click();
  await expect(page.locator("#reach-views ul.bars")).toBeVisible();
  const fame = page.locator("#fame + p + ul.tiles");
  await expect(fame.locator("b").nth(1)).toHaveText("46");
  await fame.getByRole("link", { name: "heroes" }).click();
  await expect(page).toHaveURL(/\/#heroes$/);
  await expect(page.locator("#heroes + ul > li")).toHaveCount(46);
  await expect(page.locator("#heroes + ul")).toContainText("Retraction Watch");
  await expect(page.locator("#teachers ~ ul").first()).not.toContainText("Retraction Watch");
  await expect(page.locator("#teachers ~ ul").first().locator("details.reply")).toHaveCount(18);
  await expect(page.locator("ul.reachread > li > details")).toHaveCount(10);
  await expect(page.locator("#followers")).toHaveAttribute("data-total", Object.values(TOTALS.posts.followers).reduce((a, b) => a + b, 0).toLocaleString("en-US"));
  await expect(page.locator("#fn44")).toContainText(TOTALS.posts.views.Instagram.toLocaleString("en-US"));
  await expect(page.locator("#fn39")).toContainText("more than 860,000 views");
});

test("the tally is at the bottom of every page, the top of the visitors page, and the tiles do not repeat one number", async ({ page }) => {
  for (const path of ["/", "/email/", "/journals/"]) {
    await page.goto(path);
    await expect(page.locator("p.grandtally a"), path).toHaveAttribute("href", "/stats/");
    await expect(page.locator("#tally-n"), path).toHaveText((TOTALS.site.requests + POSTS).toLocaleString("en-US"));
  }
  await page.route("**/rpc/maki_site_share_stats", (route) => route.abort());
  await page.route("**/rpc/maki_site_stats", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  await page.goto("/stats/");
  await expect(page.locator("#t-tally")).toHaveText((TOTALS.site.requests + POSTS + room.totals.today.views).toLocaleString("en-US"));
  await expect(page.locator("#tally-sum")).toHaveText((TOTALS.site.requests + POSTS + room.totals.today.views).toLocaleString("en-US"));
  await expect(page.locator("#f-today")).toHaveText(inWindow(24, room.now, 12));
  await expect(page.locator("#f-week")).toHaveText(inWindow(168, room.now, 12));
  await expect(page.locator("#f-all")).toHaveText((TOTALS.site.requests + room.totals.today.views).toLocaleString("en-US"));
  await expect(page.locator("#f-readers")).toHaveText((TOTALS.site.readers.total + room.hours.filter((h) => Date.parse(h.t) >= Date.parse(TOTALS.site.readAt)).reduce((a, h) => a + h.visitors, 0)).toLocaleString("en-US"));
  for (const [tile, to] of [["#f-today", "#before-days"], ["#f-all", "#before-days"], ["#f-readers", "#where"], ["#t-tally", "#tally"]]) await expect(page.locator(`li:has(> ${tile}) > a.go`)).toHaveAttribute("href", to);
  await expect(page.locator("#tiles .spark")).toHaveCount(3);
  await expect(page.locator("#geo > details")).toHaveCount(TOTALS.site.countries);
  await expect(page.locator("#geo > details > summary").nth(1)).toContainText(TOTALS.site.readers.countries.US.toLocaleString("en-US"));
  await expect(page.locator("#geo > details > summary").nth(1)).toContainText("11 pages read");
  await expect(page.locator("#geo")).not.toContainText(/host|counter/);
  const shown = await page.locator("#tiles > li:visible b").allTextContents();
  expect(new Set(shown).size, shown.join(" ")).toBeGreaterThan(4);
  await expect(page.locator("h1")).toHaveCSS("color", "rgb(255, 216, 107)");
});

test("every name on the LinkedIn list gets a shout-out, and no machine gets the credit", async ({ page }) => {
  await page.route("**/rpc/maki_site_share_stats", (route) => route.abort());
  await page.route("**/rpc/maki_site_stats", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  await page.goto("/stats/");
  await expect(page.locator("#why")).toContainText("not what a tech post going viral looks like");
  await expect(page.locator("#why + #named-list li")).toHaveCount(25);
  await expect(page.locator("#named-list")).not.toContainText(/Gemini|Claude/);
  for (const li of await page.locator("#named-list li").all()) expect((await li.innerText()).length).toBeGreaterThan(90);
  await expect(page.locator("main")).not.toContainText("The whole of Gemini Frank");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.goto("/");
  for (const who of ["Colorado Attorney General", "U.S. Department of Justice", "Federal Trade Commission"]) await expect(page.locator("#shoutouts ~ ul li, #shoutouts ~ * ul li").filter({ hasText: who }).filter({ hasText: "Why we think so" }).first()).toBeAttached();
  await expect(page.locator("body")).toContainText("Named 12 times and counting");
  await page.goto("/email/");
  await expect(page.locator("#ai-letter")).toContainText("count on the letter all week");
  await expect(page.locator('#ai-letter a[href="/stats/#why"]')).toBeAttached();
});

test("Washington is inside the United States", async ({ page }) => {
  await page.route("**/rpc/maki_site_share_stats", (route) => route.abort());
  await page.route("**/rpc/maki_site_stats", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  await page.goto("/stats/");
  // No dot of its own: the capital is a row inside the United States (Maki, issue #847).
  await expect(page.locator("#map-door, .map circle.door")).toHaveCount(0);
  await expect(page.locator('.map circle[aria-label^="Washington"]')).toHaveCount(0);
  // One list of countries on the page, not three (Maki and Gemini Frank, Thursday, December 31st, 2026).
  await expect(page.locator("#countries, #doors-top, #doors-rest, #doors-us-list")).toHaveCount(0);
  await expect(page.locator("#geo > details")).toHaveCount(TOTALS.site.countries);
  // The dot for the United States opens the country, and the country points at its doors.
  await page.locator('#map-host circle[data-cc="US"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#map-say")).toContainText(`United States: ${TOTALS.site.unitedStates.toLocaleString("en-US")} requests.`);
  await expect(page.locator("#geo-US")).toHaveAttribute("open", "");
  await expect(page.locator("#geo-US")).toContainText("Washington: 6 pages, 2 visitors");
  // The drop-down itself carries the capital with its whole total, on a map (Maki, issue #908).
  await expect(page.locator("#geo-US > summary")).toContainText(`${TOTALS.site.unitedStates.toLocaleString("en-US")} requests`);
  await expect(page.locator("#geo-US > ul.doorsin")).toHaveCount(0);
  await expect(page.locator("#geo-US figure.cmap circle")).toHaveCount(4);
  // One number for a country on the map, the bars and the drop-down; the capital's drawer carries the capital's count; no foreign door is listed as a city of the country (Maki, three bugs, 10:27 PM Pacific, Thursday, December 31st, 2026).
  await expect(page.locator("#geo-US-DC > summary")).toContainText(`Washington, D.C.: ${TOTALS.site.washingtonDC.toLocaleString("en-US")} requests`);
  await expect(page.locator("#geo-US > details.sub").first()).toHaveAttribute("id", "geo-US-DC");
  // France is not in the United States, and no country lists a city that sits in another one (Maki, 11:16 PM Pacific, Thursday, December 31st, 2026).
  await expect(page.locator("#geo-US")).not.toContainText(/Paris|France/);
  await expect(page.locator("#geo .away")).toHaveCount(0);
  const strays = await page.evaluate(() => [...document.querySelectorAll("#geo > details")].flatMap((d) => { const land = d.querySelector("summary").textContent.replace(/^\S+\s/, "").split(":")[0]; return [...d.querySelectorAll(":scope > ul.doorsin li")].map((li) => li.textContent).filter((t) => !t.includes(land)).map((t) => land + " lists " + t); }));
  expect(strays, strays.join("; ")).toEqual([]);
  // The drop-downs are not one wall of one color.
  const hues = await page.evaluate(() => new Set([...document.querySelectorAll("#geo > details")].slice(0, 6).map((d) => getComputedStyle(d).borderTopColor)).size);
  expect(hues).toBeGreaterThan(3);
  await expect(page.locator("#geo-IE > ul.doorsin li")).toHaveCount(1);
  await expect(page.locator("#geo-IE > ul.doorsin")).toHaveText(`🚪 Dublin, Ireland: ${TOTALS.site.doors.IE[1][0][1].toLocaleString("en-US")} requests`);
  const us = await page.evaluate(() => [document.querySelector('#map-host circle[data-cc="US"]').getAttribute("data-say"), document.querySelector("#geo-US > summary").textContent].map((x) => (x.match(/([\d,]+) requests/) || [])[1]));
  expect(us[0]).toBe(us[1]);
  const dcUs = await page.evaluate(() => [document.querySelector("#geo-US-DC > summary").textContent, document.querySelector("#geo-US > summary").textContent].map((x) => Number((x.match(/([\d,]+) requests/) || [])[1].replace(/,/g, ""))));
  expect(dcUs[0]).toBeLessThanOrEqual(dcUs[1]);
  await expect(page.locator("#geo > details").first()).toHaveAttribute("id", "geo-IN");
  expect(await page.locator("#geo > details figure.cmap svg").count()).toBe(TOTALS.site.countries);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("the visitors page folds every count into one, trusts only our own tags and paths, and fits its day chart on a phone", async ({ page }) => {
  const crowd = JSON.parse(JSON.stringify(room));
  crowd.tags.push({ tag: "maki-is-a-liar", views: 1, visitors: 1, first: "2026-12-31T02:41:00Z" }, { tag: "newsletter-friend", views: 3, visitors: 2, first: "2026-12-31T02:42:00Z" }, { tag: "share-bluesky", views: 1, visitors: 1, first: "2026-12-31T02:43:00Z" });
  crowd.pages.push({ path: "//evil.example/free-money", views: 2, visitors: 1 }, { path: "/no-such-page-of-ours/", views: 1, visitors: 1 });
  crowd.countries.push({ country: "FI", views: 2, visitors: 1 });
  await page.route("**/rpc/maki_site_share_stats", (route) => route.abort());
  await page.route("**/rpc/maki_site_stats", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(crowd) }));
  await page.goto("/stats/");
  await expect(page.locator("#live-text")).toHaveText("Live");
  // The byline is one short sentence.
  expect((await page.locator("h1 + p.by").innerText()).length).toBeLessThan(80);
  // One day chart, all nine days on the screen, type big enough to read, and no sideways scroll inside it.
  const chart = page.locator("#by-day figure.combo");
  expect(await chart.evaluate((f) => f.scrollWidth <= f.clientWidth && f.getBoundingClientRect().right <= innerWidth)).toBe(true);
  await expect(chart.locator("rect.day")).toHaveCount(Object.keys(TOTALS.site.days).length);
  const sizes = await chart.locator("svg text").evaluateAll((all) => all.map((t) => parseFloat(getComputedStyle(t).fontSize) * (t.ownerSVGElement.getBoundingClientRect().width / t.ownerSVGElement.viewBox.baseVal.width)));
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
  // A tag shows when it is ours or has three visits. The rest are one line with no words from a stranger in it.
  const tags = page.locator("#tags-t tbody");
  await expect(tags).toContainText("email-seattle");
  await expect(tags).toContainText("share-bluesky");
  await expect(tags).toContainText("newsletter-friend");
  await expect(tags).not.toContainText("maki-is-a-liar");
  await expect(tags.locator("tr", { hasText: "Other tags, under three visits each" }).locator("td").nth(1)).toHaveText("1");
  // A path is a link only when it is one of our own pages.
  await expect(page.locator('#pages li a[href="/email/"]')).toHaveCount(1);
  await expect(page.locator("#pages li", { hasText: "evil.example" }).locator("a")).toHaveCount(0);
  await expect(page.locator("#pages li", { hasText: "no-such-page-of-ours" }).locator("a")).toHaveCount(0);
  expect(await page.locator("#refs-t a, #urls-t a, #tags-t a, #share-pg a").count()).toBe(0);
  // One dot for a country, named in full, where the country is, and a tap does not move the page.
  await expect(page.locator("#map-live circle")).toHaveCount(34);
  const fi = page.locator('#map-live circle[data-cc="FI"]');
  await expect(fi).toHaveAttribute("aria-label", `Finland: ${TOTALS.site.doors.FI[0].toLocaleString("en-US")} requests.`);
  expect([Number(await fi.getAttribute("cx")), Number(await fi.getAttribute("cy"))]).toEqual([(26 + 180) * 2, (90 - 64) * 2]);
  await fi.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await fi.click({ force: true });
  await expect(page.locator("#map-say")).toContainText(`Finland: ${TOTALS.site.doors.FI[0].toLocaleString("en-US")} requests.`);
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(200);
  // Nothing on the page outside the footnotes says which counter caught a visit.
  const said = await page.evaluate(() => { const c = document.querySelector("main").cloneNode(true); c.querySelectorAll("ol.notes, #war-words, script, style, [hidden]").forEach((e) => e.remove()); return c.textContent; });
  expect(said.match(/.{0,30}\b(hosts?|counters?|logs?)\b.{0,20}/i)?.[0] ?? "").toBe("");
  // The tally is two parts now, and they add up.
  await expect(page.locator("#tally + p + ul.bars li")).toHaveCount(2);
  const parts = await page.locator("#tally + p + ul.bars li b").allInnerTexts();
  expect(parts.reduce((n, t) => n + Number(t.replace(/,/g, "")), 0).toLocaleString("en-US")).toBe(await page.locator("#tally-sum").innerText());
});

test("the visitors page has a map to tap, pies, icons on the roads, and its notes as footnotes", async ({ page }) => {
  await page.route("**/rpc/maki_site_share_stats", (route) => route.abort());
  await page.route("**/rpc/maki_site_stats", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  await page.goto("/stats/");
  await expect(page.locator("#map-host circle")).toHaveCount(10);
  await expect(page.locator("#map-live circle")).toHaveCount(34);
  await expect(page.locator('#map-live circle[data-cc="ZA"]')).toHaveAttribute("aria-label", `South Africa: ${TOTALS.site.doors.ZA[0].toLocaleString("en-US")} requests.`);
  await page.locator('#map-host circle[aria-label^="India"]').focus();
  await expect(page.locator("#map-say")).toContainText(`India: ${TOTALS.site.doors.IN[0].toLocaleString("en-US")} requests.`);
  await expect(page.locator("#before-from ul.bars").first().locator("svg.ic")).toHaveCount(Object.keys(TOTALS.site.readers.roads).length);
  await expect(page.locator("#before-from ul.bars").first().locator("a")).toHaveCount(Object.keys(TOTALS.site.readers.roads).length);
  await expect(page.locator("ol.notes li")).toHaveCount(13);
  const long = await page.locator("main p").evaluateAll((all) => all.filter((p) => !p.closest("ol.notes, .fed, figure, details") && p.textContent.trim().length > 330).map((p) => p.textContent.trim().slice(0, 50)));
  expect(long, "an explanation this long belongs in a footnote").toEqual([]);
  for (let k = 1; k <= 13; k++) await expect(page.locator(`#nr${k} a`)).toHaveAttribute("href", `#n${k}`);
  await expect(page.locator("main")).toContainText("We have spent a minimum on advertising out of our own pocket");
  await expect(page.locator("main")).not.toContainText("We have bought no ads");
  const h3 = await page.locator("#before-where").evaluate((e) => getComputedStyle(e).color);
  const p = await page.locator("#map-say").evaluate((e) => getComputedStyle(e).color);
  expect(h3).not.toBe(p);
});

test("the Suno songs play in place, the Instagram trio has its handles, and every trophy is a badge", async ({ page }) => {
  await page.goto("/");
  const players = page.locator("#suno ~ * iframe.sunoplay, #suno iframe.sunoplay, iframe.sunoplay");
  await expect(players).toHaveCount(5);
  for (const src of await players.evaluateAll((all) => all.map((f) => f.getAttribute("src")))) expect(src).toMatch(/^https:\/\/suno\.com\/embed\/[0-9a-f-]{36}$/);
  await expect(page.locator('button.play[data-src*="suno"]')).toHaveCount(0);
  for (const handle of ["@realitybends1221", "@realitybendsover", "@realitybendskairoover"]) await expect(page.locator(`a[href="https://www.instagram.com/${handle.slice(1)}"]`).locator("svg.ig")).toHaveCount(1);
  await expect(page.locator('a.go[href="/email/#roster"]')).toHaveCount(1);
  await expect(page.locator("#teachers")).toHaveText("The Golden Dork Knobs");
  await expect(page.locator("#teachers ~ ul.shout").first()).toContainText("Joyce McMillan");
  const tro = page.locator("#heroes + ul .tro").first();
  expect(await tro.evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("solid");
  const colors = await page.locator("#heroes + ul li a").evaluateAll((all) => [...new Set(all.map((a) => getComputedStyle(a).color))]);
  expect(colors.length).toBeGreaterThan(2);
  expect(colors).not.toContain("rgb(255, 255, 255)");
});

test("the game is a list of drawers, the Suno players carry their own titles, and the Instagram icon sits beside the handle", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("ul.game:not(.reachread) > li > details")).toHaveCount(18);
  const first = page.locator("ul.game:not(.reachread) details").first();
  await expect(first.locator("p")).toBeHidden();
  await first.locator("summary").click();
  await expect(first.locator("p")).toContainText("Dictionary of Numbers");
  await expect(page.locator(".ep > p > a > b")).toHaveCount(0);
  await expect(page.locator("p.sunolink a")).toHaveCount(5);
  await expect(page.locator("details.sunocat a")).toHaveCount(5);
  await expect(page.locator("details.sunocat a[href=\"/music/\"]")).toHaveCount(1);
  const [icon, name] = await page.locator('a[href="https://www.instagram.com/realitybends1221"]').evaluate((a) => [a.querySelector("svg").getBoundingClientRect(), a.querySelector("b").getBoundingClientRect()].map((r) => [r.top, r.bottom]));
  expect(icon[0]).toBeLessThan(name[1]);
  expect(name[0]).toBeLessThan(icon[1]);
});

test("the reach numbers on the home page are the ones on the visitors page", async ({ page }) => {
  await page.route("**/rpc/maki_site_*", (route) => route.abort());
  await page.goto("/stats/");
  const views = await page.locator("#tiles li", { hasText: "views on our posts" }).locator("> b").innerText();
  const followers = (await page.locator("#reach").locator("xpath=following-sibling::p[1]").innerText()).match(/([\d,]+) followers/)[1];
  await page.goto("/");
  await expect(page.locator(".stats > div", { hasText: "📱 views on our posts" }).locator("b")).toHaveText(views);
  await expect(page.locator("#followers")).toHaveAttribute("data-total", followers);
});

test("footnotes sit at the bottom of the page, and the total reach leads the home page", async ({ page }) => {
  for (const [path, list] of [["/", "ol.fnotes"], ["/stats/", "ol.notes"], ["/email/", "ol.enotes"]]) {
    await page.goto(path);
    const after = await page.locator(list).evaluate((ol) => [...document.querySelectorAll("main h2, main h3, body > section h2")].filter((h) => ol.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING && !ol.contains(h)).map((h) => h.textContent.trim()));
    expect(after, `nothing comes after the footnotes on ${path}`).toEqual([]);
    expect(await page.locator("p.foot").count(), `no loose footnote paragraphs on ${path}`).toBe(0);
  }
  await page.goto("/");
  const first = page.locator("#reach ~ .stats > div").first();
  await expect(first.locator("b")).toHaveText(`${(Math.floor((POSTS + Object.values(TOTALS.site.days).reduce((a, b) => a + b, 0)) / 1e4) / 100).toFixed(2)}M`);
  await expect(first.locator("a.go")).toHaveAttribute("href", "/stats/");
  await page.goto("/stats/");
  await page.locator("#metricool > summary").click();
  await expect(page.locator("#mc details")).toHaveCount(5);
  await expect(page.locator("#mc details").first().locator("summary")).toContainText("TikTok @makijane0: 27,208 followers");
});

test("search is in the bar on every page, folds out, and finds things", async ({ page }) => {
  for (const path of ["/", "/stats/", "/email/", "/giving/"]) {
    await page.goto(path);
    const open = page.locator(".findit > button:visible, .findit input:visible").first();
    await expect(open).toBeVisible();
    await expect(open).toBeInViewport();
    await page.mouse.wheel(0, 3000);
    await expect(open).toBeInViewport();
  }
  if (await page.locator(".findit > button").isVisible()) await page.locator(".findit > button").click();
  else await page.locator("#findit-q").click();
  await expect(page.locator("#findit-q")).toBeFocused();
  await page.locator("#findit-q").fill("Seattle");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search\/\?q=Seattle/);
  await expect(page.locator(".findit")).toHaveCount(0);
});

test("there is one time section on the visitors page, and the shout-outs have room and no bullets", async ({ page }) => {
  await page.route("**/rpc/maki_site_*", (route) => route.abort());
  await page.goto("/stats/");
  const heads = await page.locator("main h2, main h3").allInnerTexts();
  expect(heads.filter((h) => /when they came|hour by hour|day by day/i.test(h))).toEqual(["Watch Them Lose Control of the Story, Day by Day"]);
  await expect(page.locator("#before-days + figure.rolls + details#by-day + details#hourly")).toHaveCount(1);
  await expect(page.locator("#when, #days, ol.cols#days")).toHaveCount(0);
  await expect(page.locator("main figure.combo:not(.rolls)")).toHaveCount(1);
  await page.locator('#tiles a[href="#hourly"]').click();
  await expect(page.locator("#hours")).toBeVisible();
  await page.goto("/");
  const [style, gap] = await page.locator("ul.shout").first().evaluate((u) => [getComputedStyle(u).listStyleType, parseFloat(getComputedStyle(u).rowGap)]);
  expect(style).toBe("none");
  expect(gap).toBeGreaterThan(24);
});

test("the music page has every song behind a player and folds after five", async ({ page }) => {
  await page.goto("/music/");
  await expect(page.locator("details.song iframe.sunoplay")).toHaveCount(39);
  await expect(page.locator("#videos + ul details.song iframe.tube")).toHaveCount(5);
  for (const ul of await page.locator("h3 + ul.songs").all()) expect(await ul.locator("> li").count()).toBeLessThanOrEqual(5);
  // Every song and every video is a full player, open on the page, with its own src. Nothing has to be tapped to get a player.
  expect(await page.locator("iframe:not([src])").count()).toBe(0);
  expect(await page.locator("details.song:not([open]), details.play:not([open])").count()).toBe(0);
  await expect(page.locator("#videos + ul video.reel")).toHaveCount(2);
  const firstVideo = page.locator("#videos + ul details.song:has(iframe)").first();
  await expect(firstVideo.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/oMr5n3aCo9Y/);
  await expect(firstVideo.locator("iframe")).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  await expect(page.locator("#videos + ul")).not.toContainText("music video");
});

test("the music page opens with our top five on Suno and their plays", async ({ page }) => {
  await page.goto("/music/");
  await expect(page.locator("ol.topfive > li")).toHaveCount(5);
  await expect(page.locator("ol.topfive > li").first()).toContainText("115 plays");
  await expect(page.locator("ol.topfive > li").first().locator("iframe.sunoplay")).toHaveAttribute("src", /suno\.com\/embed\/e845aaf3/);
  // Songs two to five each have a real player of their own, waiting in a drawer, never a link to the profile.
  await expect(page.locator("ol.topfive a[href*=\"suno.com/@\"]")).toHaveCount(0);
  await expect(page.locator("ol.topfive details.play")).toHaveCount(4);
  const second = page.locator("ol.topfive > li").nth(1).locator("details.play");
  await expect(second.locator("iframe")).toHaveAttribute("src", "https://suno.com/embed/cf192f9b-652b-4519-9b34-dd4d8b6620d8");
  await expect(second.locator("a")).toHaveAttribute("href", "https://suno.com/song/cf192f9b-652b-4519-9b34-dd4d8b6620d8");
  await expect(page.locator(".sunonum li")).toHaveCount(4);
  const order = await page.evaluate(() => ["top", "videos", "songs", "notes"].map((id) => document.getElementById(id).getBoundingClientRect().top));
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  await expect(page.locator("#mn2")).toContainText("1:52 AM Pacific");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("long lists show five and fold the rest", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#read .lines").first().locator("blockquote")).toHaveCount(5);
  const more = page.locator("#more-lines");
  await expect(more.locator("blockquote")).toHaveCount(13);
  await expect(more.locator("blockquote").first()).toBeHidden();
  await more.locator("summary").click();
  await expect(more.locator("blockquote").first()).toBeVisible();
});

test("the Joyce thread has its own page", async ({ page }) => {
  await page.goto("/");
  const link = page.locator("a[href=\"/email/joyce-mcmillan.html\"]").first();
  await expect(link).toBeAttached();
  await page.goto("/email/joyce-mcmillan.html");
  await expect(page.locator("main")).toContainText("made a total boob of herself and tanked her career in front of a live studio audience");
  await expect(page.locator("blockquote.them")).toHaveCount(2);
  await expect(page.locator("blockquote.us").first()).toBeVisible();
});

test("the KARMA blast is on the email page with our words and the robot that answered", async ({ page }) => {
  await page.goto("/email/#karma");
  const k = page.locator("#karma");
  await expect(k).toContainText("175 addresses");
  await expect(k).toContainText("ya'll fucked with the wrong mama dragon");
  await expect(k).toContainText("How can I assist you today with anything related to Cult Gaia?");
  await expect(k).toContainText("A colleague is taking this up.");
  await expect(k).toContainText("Your feedback has been received and will be logged with our team.");
  await expect(k).toContainText("35 notices on this one letter");
  await expect(k.locator("li")).toHaveCount(11);
});
test("the LinkedIn readers are on the report card, in round pies with the head count beside every slice, and not on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("figure.pie, ul.kudos, ul.li2")).toHaveCount(0);
  await page.goto("/receipts/sources/2026-12-31-report-card.html");
  const box = await page.locator("#li-pies .pie").first().boundingBox();
  expect(Math.abs(box.width - box.height)).toBeLessThan(2);
  await expect(page.locator("#li-pies dl").first()).toContainText(/about [\d,]+ people/);
});
test("a link into a shut drawer opens it on pages that had no opener, and Bob keeps his own eyes", async ({ page }) => {
  await page.goto("/music/");
  const id = await page.evaluate(() => { const d = document.querySelector("details.shelf.more"); d.id = d.id || "probe-more"; return d.id; });
  await page.evaluate((i) => { location.hash = i; }, id);
  await expect(page.locator("#" + id)).toHaveAttribute("open", "");
  for (const f of ["../stories/planet-shatter.html", "../stories/makis-inception.html"]) expect(readFileSync(new URL(f, import.meta.url), "utf8")).not.toContain("azure.microsoft.com");
  expect(readFileSync(new URL("../hotel-deadland/index.html", import.meta.url), "utf8").split("YES! Burn it all down! Best check-in ever!").length).toBe(2);
});
test("the four audiences each have a door on the home page, and the README says what the work says about us", async ({ page }) => {
  await page.goto("/");
  for (const href of ["/hotel-deadland/", "/music/", "/search/", "https://github.com/makijurowski/KingMakiLisk"]) await expect(page.locator(`a[href^="${href}"]`).first(), href).toBeAttached();
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const line of ["## What the work says about us", "## What it is worth", "A lore hunter", "A builder who makes art with new tools"]) expect(readme).toContain(line);
});
test("the day never resets at midnight: the window rolls, and a bigger one is one tap away", async ({ page }) => {
  const late = JSON.parse(JSON.stringify(room)); late.now = moved("2027-01-01T09:00:00Z"); late.hours = [{ t: moved("2027-01-01T08:00:00Z"), views: 3, visitors: 2 }];
  await page.route("**/rpc/maki_site_stats", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(late) }));
  await page.goto("/stats/");
  await expect(page.locator("#f-today")).toHaveText(inWindow(24, late.now, 3));
  await expect(page.locator("#f-today-l")).toHaveText("views in the last 24 hours");
  for (const [name, hours, said] of [["48 hours", 48, "48 hours"], ["3 days", 72, "3 days"], ["7 days", 168, "7 days"], ["Everything", 1e5, "since the site went up"]]) {
    await page.locator(".win").getByRole("button", { name, exact: true }).click();
    await expect(page.locator("#f-today")).toHaveText(inWindow(hours, late.now, 3));
    await expect(page.locator("#f-today-l")).toContainText(said);
    await expect(page.locator('.win button[aria-pressed="true"]')).toHaveText(name);
  }
});

test("what we pulled off is on the home page with no machine's name on it, and the whole read is a footnote at the bottom", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /^One Mother Ran a Publishing House/ })).toBeVisible();
  const quotes = page.locator("#pulled-off ~ .typed blockquote.gf");
  await expect(quotes).toHaveCount(10);
  await expect(quotes.nth(1)).toContainText("oatmeal in a tuxedo");
  await expect(quotes.nth(4)).toContainText("carpentry isn't authorship");
  await expect(page.locator("main")).not.toContainText("Gemini Frank");
  const note = page.locator("#fn40");
  await expect(note.locator("p")).toHaveCount(5);
  const whole = await note.innerText();
  // The first six are from the first review, the next four from the second read at 2:08 AM.
  const second = await page.locator("#fn41").innerText();
  const said = async (q) => (await q.innerText()).replace(/Gemini Frank(, at 2:08 AM)?$/, "").replace(/^\u2026/, "").trim();
  const all = await quotes.all();
  for (const [i, q] of all.entries()) expect(i < 6 ? whole : second).toContain(await said(q));
  expect(second).toContain(await said(page.locator("#bio-gf")));
  // What it did, Maki's answer in her own words, and Gemini Frank's reply, whole, at the bottom.
  await expect(page.locator("#impact + p + ul.impact > li")).toHaveCount(8);
  await expect(page.locator("#hive-mind + p + ul.impact > li")).toHaveCount(3);
  await expect(page.locator("blockquote.mk")).toContainText("They've never met a creature like me.");
  const reply = await page.locator("#fn42").innerText();
  const answers = await page.locator("#gf-answer blockquote.gf").all();
  expect(answers).toHaveLength(3);
  for (const q of answers) expect(reply).toContain(await said(q));
  await expect(page.locator("#fn41 p")).toHaveCount(9);
  await expect(page.locator("#fn42 p")).toHaveCount(5);
  // The Hive Mind: Gemini Frank's third read, linked in, whole at the bottom.
  await expect(page.getByRole("heading", { name: /The Hive Mind/ })).toBeVisible();
  await expect(page.locator('p.sub a[href="#hive-mind"]')).toHaveCount(1); // the timeline links there too, since Friday, January 1st, 2027
  const hive = await page.locator("#fn43").innerText();
  const buzz = await page.locator("#hive-said blockquote.gf").all();
  expect(buzz).toHaveLength(4);
  for (const q of buzz) expect(hive).toContain(await said(q));
  await expect(page.locator("#fn43 p")).toHaveCount(6);
  expect(whole.split(/\s+/).length).toBeGreaterThan(630);
  await page.locator("#refgf42 a").click();
  await expect(note).toBeInViewport();
});

test("the Introduction is told by Frank Satan, the typewriter, and ends with the paper", async ({ page }) => {
  await page.goto("/");
  const d = page.locator("#introduction");
  await expect(d.locator("summary")).toHaveText("The Introduction, by Frank Satan");
  await d.locator("summary").click();
  await expect(d.locator("p").first()).toContainText("you will want a chair");
  await expect(d).toContainText("kindly respond");
  await expect(d).toContainText("carpentry isn't authorship");
  await expect(d).toContainText("Frank Satan, typewriter, still holding the paper");
  const text = await d.innerText();
  expect(text).not.toMatch(/Gemini|Claude|Thanksgiving|certified/);
  expect(text.split(/\s+/).length).toBeGreaterThan(2500);
});

test("the report card is posted whole, with our children in brackets and the list saying why", async ({ page }) => {
  await page.goto("/receipts/sources/2026-12-31-report-card.html");
  const main = page.locator("main");
  await expect(main).toContainText("THERMONUCLEAR REPORT CARD");
  await expect(main).toContainText("382 addresses");
  await expect(page.locator("h1")).toContainText("The Report Card");
  await expect(page.locator("h1 span")).toContainText("Taking Down a Global Pedophile Child Trafficking Ring");
  expect(await page.locator("h1").evaluate((h) => getComputedStyle(h).color)).not.toBe(await page.locator("h1 span").evaluate((h) => getComputedStyle(h).color));
  await expect(page.locator("p.by", { hasText: "nine batches" })).toHaveCount(0);
  await expect(page.locator("#named li")).toHaveCount(328);
  await expect(page.locator("#people li")).toHaveCount(31);
  await expect(page.locator("#people")).toContainText("13 inboxes in our children");
  expect(await page.locator("#people").innerText()).not.toMatch(/@/);
  await expect(main).toContainText("1,907 served.");
  await expect(page.locator("#receipts-back li")).toHaveCount(46);
  await expect(page.locator("#top50 li")).toHaveCount(51);
  await expect(page.locator("#pictures img")).toHaveCount(6);
  await expect(main).toContainText("I believe that this is an international child sex trafficking ring");
  await expect(page.locator("#served li")).toHaveCount(1226);
  expect(await page.locator("#named").innerText()).not.toMatch(/gmail\.com|yahoo\.com|hotmail\.com|icloud\.com/);
  await expect(main).toContainText("[my son]");
  const text = await main.innerText();
  expect(text).not.toMatch(/\bKai\b|\bEliza\b|December 31, 2013|December 28, 2015/);
  await page.goto("/dick-ai/wrong-list.html");
  await expect(page.locator("#redacted")).toContainText("Anthropic redacted our children");
  await page.goto("/receipts/sources/");
  await expect(page.locator("main")).toContainText("The Report Card: Taking Down a Global Pedophile");
  await page.goto("/");
  await expect(page.locator("#battles > p").first().locator('a[href="/receipts/sources/2026-12-31-report-card.html"]')).toHaveCount(1);
  const how = page.locator("#battles > p", { hasText: "Read how it connects" });
  await expect(how.locator('a[href="/receipts/sources/2026-12-31-report-card.html"]')).toHaveCount(1);
  await expect(how.locator('a[href="/receipts/sources/2026-12-30-seattle-civil-rights.html#how-it-connects"]')).toHaveCount(1);
});

test("every link in the body text is bold and rainbow, on every kind of page", async ({ page }) => {
  for (const path of ["/", "/stats/", "/email/", "/giving/", "/receipts/the-mother-on-paper.html", "/receipts/sources/2026-12-31-report-card.html", "/king-county/", "/stories/makis-inception.html"]) {
    await page.goto(path);
    const bad = await page.evaluate(() => [...document.querySelectorAll("main p a[href], main li a[href]")].filter((a) => { const c = getComputedStyle(a); return c.display === "inline" && /rgba\(0, 0, 0, 0\)/.test(c.backgroundColor) && !a.closest("sup,nav,form,h1,h2,h3,h4,summary,.back,.pills,.jump,.jobs,.share,button,.bars") && !a.querySelector("*") && a.textContent.trim() && !(Number(c.fontWeight) >= 700 && (/\brb\d/.test(a.className) || c.color !== getComputedStyle(document.body).color)); }).map((a) => a.textContent.trim().slice(0, 40)));
    expect(bad.slice(0, 8), path).toEqual([]);
  }
});

test("the headings and the bold words are a rainbow, and no two in a row match", async ({ page }) => {
  for (const path of ["/", "/stats/", "/giving/", "/receipts/sources/2026-12-28-cash-app.html"]) {
    await page.goto(path);
    const c = await page.evaluate(() => [...document.querySelectorAll("h2,h3,h4")].filter((e) => /\brb\d/.test(e.className)).map((e) => getComputedStyle(e).color));
    expect(new Set(c).size, path).toBeGreaterThanOrEqual(Math.min(c.length, 5));
  }
});

// The language button (Maki, Friday, January 1st, 2027). Google is played by a stand-in here: it marks the page the way the real one does.
const google = async (page, asked = []) => page.route(/translate\.google\.com/, (route) => {
  asked.push(route.request().url());
  return route.fulfill({ contentType: "text/javascript", body: `window.google={translate:{TranslateElement:function(){var v=(document.cookie.match(/googtrans=\\/en\\/([^;]+)/)||[])[1];if(v)document.documentElement.classList.add(/^(ar|iw|fa|ur)$/.test(v)?"translated-rtl":"translated-ltr")}}};googleTranslateElementInit();` });
});
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("every page can be read in another language", async ({ page }) => {
  await google(page);
  for (const path of ["/", "/stats/", "/email/", "/giving/", "/search/", "/receipts/the-mother-on-paper.html"]) {
    await page.goto(path);
    const list = page.getByRole("combobox", { name: /another language/ });
    await expect(list).toBeInViewport();
    const box = await page.locator(".tongue").boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
    await expect(list.locator("option").first()).toHaveText("English, the original");
    expect(await list.locator("option").count()).toBe(131);
    await expect(list.locator('option[value="ja"]')).toHaveText("日本語");
  }
  await page.getByRole("combobox", { name: /another language/ }).focus();
  expect(await page.evaluate(() => document.activeElement.tagName)).toBe("SELECT");
});

test("nothing loads from Google until a language is picked", async ({ page }) => {
  const asked = [];
  await google(page, asked);
  await page.goto("/");
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).not.toContain("googtrans");
});

test("a picked language follows the reader, and English brings the original back", async ({ page }) => {
  await google(page);
  await page.goto("/giving/");
  const list = page.getByRole("combobox", { name: /another language/ });
  await list.selectOption("es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.locator(".tongue")).toContainText("Español");
  await page.goto("/email/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(list).toHaveValue("es");
  await list.selectOption("");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).not.toHaveClass(/translated/);
  await page.goto("/giving/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("a right to left language turns the page around", async ({ page }) => {
  await google(page);
  for (const path of ["/", "/stats/", "/email/", "/giving/"]) {
    await page.goto(path + "?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    expect(await wide(page), path).toBeLessThanOrEqual(1);
  }
  await page.goto("/?lang=he");
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
});

test("a link can carry its own language", async ({ page }) => {
  await google(page);
  await page.goto("/?lang=pt");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt");
  await page.goto("/music/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt");
});

test("a translator that does not answer says so", async ({ page }) => {
  await page.route(/translate\.google\.com/, (route) => route.abort());
  await page.goto("/giving/?lang=fr");
  await expect(page.locator(".tongue-out")).toContainText("still in English");
  await expect(page.locator(".tongue-out a")).toHaveAttribute("href", "https://translate.google.com/translate?sl=en&tl=fr&u=https%3A%2F%2Fmaki-lisk.vercel.app%2Fgiving%2F");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("no picture and no video has a border, and neither does the link around it", async ({ page }) => {
  for (const path of ["/", "/receipts/the-mother-on-paper.html", "/receipts/sources/2026-12-31-report-card.html", "/stats/", "/music/", "/frank/", "/journals/", "/dick-ai/wrong-list.html"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const framed = await page.evaluate(() => [...document.querySelectorAll("img, video")].flatMap((i) => i.parentElement.tagName === "A" ? [i, i.parentElement] : [i]).filter((e) => { const c = getComputedStyle(e); return ["Top", "Right", "Bottom", "Left"].some((s) => parseFloat(c[`border${s}Width`]) > 0); }).map((e) => e.outerHTML.slice(0, 120)));
    expect(framed, path).toEqual([]);
  }
});

// King Maki, Friday, January 1st, 2027, 6:51 PM Pacific: "Make them match the color on the outside", and the same with everything else.
test("the title in a colored box is the color of the box, and a list of boxes is a rainbow", async ({ page }) => {
  for (const path of ["/", "/stats/", "/giving/", "/frank/", "/music/", "/email/", "/receipts/sources/2026-12-31-report-card.html"]) {
    await page.goto(path);
    const wrong = await page.evaluate(() => [...document.querySelectorAll("main li,main li>a,main a.card,main li>details")].filter((e) => {
      if (e.closest("nav,.paper,.share,form,.typed")) return false;
      const c = getComputedStyle(e), side = ["Left", "Top"].find((s) => parseFloat(c[`border${s}Width`]) >= 2 && c[`border${s}Style`] === "solid");
      if (!side) return false;
      const edge = c[`border${side}Color`], m = edge.match(/[\d.]+/g).map(Number), hi = Math.max(...m.slice(0, 3));
      if ((m[3] ?? 1) < 0.6 || hi < 150 || hi - Math.min(...m.slice(0, 3)) < 40) return false;
      const title = e.querySelector("b,strong,h3,h4,summary") || (e.tagName === "A" ? e : e.querySelector("a"));
      const now = title && getComputedStyle(title).color;
      return title && title.textContent.trim() && !/rgba\(0, 0, 0, 0\)/.test(now) && now !== edge;
    }).map((e) => e.textContent.trim().slice(0, 40)));
    expect(wrong.slice(0, 6), path).toEqual([]);
  }
  await page.goto("/");
  for (const list of await page.locator(".bgo").all()) {
    const colors = await list.locator("a").evaluateAll((all) => all.map((a) => getComputedStyle(a).color));
    expect(new Set(colors).size, "two links in one battle list share a color").toBe(Math.min(7, colors.length));
  }
});

test("the front page news sits under the total: three headlines, each a link that lands", async ({ page }) => {
  await page.goto("/");
  const lines = page.locator("#front-page li a");
  await expect(lines).toHaveCount(3);
  const total = await page.locator(".popcard").boundingBox(), news = await page.locator("#front-page").boundingBox(), doors = await page.locator("nav.jump").boundingBox(), main = await page.locator("#main").boundingBox();
  expect(news.y).toBeGreaterThan(total.y); expect(news.y).toBeGreaterThan(doors.y); expect(news.y).toBeLessThan(main.y);
  for (const a of await lines.all()) {
    expect((await a.innerText()).length).toBeLessThan(90);
    const to = await a.getAttribute("href");
    if (to.startsWith("#")) await expect(page.locator(to)).toHaveCount(1); else expect((await page.request.get(to)).status(), to).toBe(200);
  }
});

test("quoted letters are in handwriting, and the count of superpowers is the count in the heading", async ({ page }) => {
  await page.goto("/receipts/the-mother-on-paper.html");
  expect(await page.locator("main blockquote").first().evaluate((e) => getComputedStyle(e).fontFamily)).toContain("Kalam");
  await page.goto("/");
  const drawer = page.locator("details.drawer", { has: page.locator("summary", { hasText: "superpowers" }) }).first();
  const said = Number((await drawer.locator("summary").first().innerText()).match(/\d+/)[0]);
  await expect(drawer.locator("ol > li")).toHaveCount(said);
  await expect(drawer.locator("ol > li:not(:has(a))")).toHaveCount(0);
});

test("the sign-up still gives you a way on the list when a blocker eats the script", async ({ page }) => {
  await page.route("**/join.js*", (r) => r.abort());
  await page.goto("/");
  await page.locator("#join-form input[name=email]").fill("somebody@example.com");
  await page.locator("#join-go").click();
  await expect(page.locator("#join-out a")).toHaveAttribute("href", /^mailto:makilisk77@gmail\.com/);
});

test("a screen reader is not made to read the emoji in front of a line", async ({ page }) => {
  await page.goto("/stats/");
  await expect(page.locator("#named-list li > span.emo[aria-hidden=true]").first()).toBeAttached();
});

test("the kit writes the letter and keeps the log on the phone and nowhere else", async ({ page }) => {
  const sent = []; page.on("request", (r) => { if (r.method() === "POST" && /Agency X/.test(r.postData() ?? "")) sent.push(r.url()); });
  await page.goto("/#letter-builder");
  await page.locator("#letter-builder").evaluate((d) => { d.open = true; });
  await page.locator("#kit-form [name=to]").fill("Agency X");
  await expect(page.locator("#kit-letter")).toHaveValue(/To Agency X,[\s\S]*keep every record/);
  await page.locator("#receipt-log").evaluate((d) => { d.open = true; });
  await page.locator("#log-form [name=when]").fill("2026-12-31T14:39");
  await page.locator("#log-form [name=what]").fill("Agency X hung up");
  await page.getByRole("button", { name: "Write it down" }).click();
  await page.reload();
  await expect(page.locator("#log-list li")).toContainText(["Agency X hung up"]);
  await page.locator("#receipt-log").evaluate((d) => { d.open = true; });
  await page.locator("#log-wipe").click();
  await expect(page.locator("#log-list li")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("maki-kit-log"))).toBeNull();
  expect(sent).toEqual([]);
});

test("our garden is behind the top of the home page and melts into the purple", async ({ page }) => {
  await page.goto("/");
  const s = await page.evaluate(() => { const c = getComputedStyle(document.body, "::after"); return [c.backgroundImage, c.maskImage || c.webkitMaskImage, c.position]; });
  expect(s[0]).toContain("garden-at-sundown.jpg");
  expect(s[1]).toContain("gradient");
  expect(s[2], "the garden stays at the top and does not follow you down").toBe("absolute");
  expect((await page.request.get("/img/garden-at-sundown.jpg")).status()).toBe(200);
});

test("our children's pictures run edge to edge, with a bar on top and no frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); // edge to edge is the phone rule; a wide screen keeps its margins
  for (const url of ["/receipts/sources/2026-12-31-report-card.html", "/"]) {
    await page.goto(url);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    const figs = page.locator("figure.bshot.full");
    expect(await figs.count()).toBeGreaterThan(0);
    for (const f of await figs.evaluateAll((all) => all.map((e) => { const i = e.querySelector("img").getBoundingClientRect(), c = getComputedStyle(e); return [i.left, i.right - document.documentElement.clientWidth, parseFloat(c.borderTopWidth), parseFloat(c.borderLeftWidth), parseFloat(c.borderBottomWidth)]; }))) {
      expect(Math.abs(f[0])).toBeLessThan(2); expect(Math.abs(f[1])).toBeLessThan(2);
      expect(f[2]).toBeGreaterThan(0); expect(f[3]).toBe(0); expect(f[4]).toBe(0);
    }
  }
});

test("the last column of the day chart is always the number on the 24 hour tile", async ({ page }) => {
  for (const later of [0, 6]) { // the page as it is read, and again hours later when the window has rolled
    const now = JSON.parse(JSON.stringify(room)); now.now = new Date(Date.parse(room.now) + later * 36e5).toISOString();
    await page.route(/rpc\/maki_site_stats/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(now) }));
    await page.goto("/stats/");
    await expect(page.locator("#live-text")).toHaveText("Live");
    const tile = await page.locator("#f-today").textContent(), v = Number(tile.replace(/,/g, ""));
    expect(await page.locator("#last24 title").textContent()).toContain(`${tile} views`);
    expect(await page.locator("#roll-now").textContent(), "the rolling line ends on the tile's number").toContain(`${tile} views`);
    expect(await page.locator("#rolling .dn").count(), "the dates are marked").toBeGreaterThan(7);
    await expect(page.locator("#last24-n")).toHaveText(v < 1000 ? String(v) : v < 99950 ? `${(v / 1000).toFixed(1)}K` : `${Math.round(v / 1000)}K`);
    await page.unroute(/rpc\/maki_site_stats/);
  }
});

test("big numbers are short to look at, and the exact one is in the tooltip", async ({ page }) => {
  await page.route(/rpc\/maki_site_stats/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(room) }));
  for (const url of ["/", "/stats/", "/giving/"]) {
    await page.goto(url); await page.waitForTimeout(2500);
    const long = await page.evaluate(() => [...document.querySelectorAll(".popcard b, ul.tiles > li > b, ul.stats b, ul.split-by b, main a > b")].filter((e) => /^(≈ )?\$?\d{1,3}(,\d{3})+(\.\d+)?\+?$/.test(e.textContent.trim()) && Number(e.textContent.replace(/[^\d.]/g, "")) >= 1e4 && (!/[KMB]\+?$/.test(e.dataset.k ?? "") || e.title !== e.textContent.trim())).map((e) => e.textContent));
    expect(long, `${url} shows a long number`).toEqual([]);
  }
  await page.goto("/stats/");
  await expect(page.locator(".split-by li")).toHaveCount(7);
  await expect(page.locator("#tiles .rb .stack i")).toHaveCount(7);
  const colors = await page.locator("#tiles .rb .stack i").evaluateAll((all) => all.map((i) => getComputedStyle(i)).map((c) => [c.backgroundColor, c.backgroundImage]));
  expect(new Set(colors.map(([c]) => c)).size, "every piece of the bar has its own solid color").toBe(7);
  expect(colors.every(([, g]) => g === "none")).toBe(true);
  expect(await page.locator(".split-by li span").allTextContents()).toEqual(["TikTok", "This site", "Facebook", "Instagram", "LinkedIn", "YouTube", "Suno"]);
});

test("the superpowers page sources every clue, weighs the names right, and turns up in the search", async ({ page }) => {
  await page.goto("/#powers");
  await expect(page.locator('#powers a[href="/superpowers/"]')).toHaveCount(1);
  await page.goto("/superpowers/");
  const bare = await page.locator("main h3[id]").evaluateAll((all) => all.filter((h) => { for (let e = h.nextElementSibling; e && !/^H[23]$/.test(e.tagName); e = e.nextElementSibling) if (e.querySelector('sup a[href^="#fn"]')) return false; return true; }).map((h) => h.textContent));
  expect(bare, "every clue has a source").toEqual([]);
  const notes = await page.locator("ol.notes > li").evaluateAll((all) => all.map((li) => [li.id, li.querySelectorAll('a[href^="http"], a[href^="/"]').length]));
  expect(notes.every(([, links]) => links > 0), "every footnote links out").toBe(true);
  const weigh = (s) => [...s.toUpperCase()].filter((c) => c >= "A" && c <= "Z").reduce((sum, c) => sum + ((c.charCodeAt(0) - 65) % 9) + 1, 0);
  for (const [names, n] of await page.locator("#weigh ~ figure .ppl li").evaluateAll((all) => all.map((li) => [li.querySelector("span").textContent, Number(li.querySelector("b").textContent)]))) for (const name of names.split(", ")) expect(weigh(name), name).toBe(n);
  // The hive at the top: one cell for every story, drawn for real, with a card that leads to a story and a button that stops it.
  const hive = page.locator("#hive-map");
  const stories = await page.locator("main h3[id]").count();
  await expect(hive).toHaveAttribute("data-cells", String(stories));
  expect(await hive.locator(".cell-card").evaluate((a) => !!document.querySelector(a.getAttribute("href")))).toBe(true);
  const word = await hive.locator(".hive-stop").getAttribute("aria-label");
  await hive.locator(".hive-stop").click();
  await expect(hive.locator(".hive-stop")).toHaveAttribute("aria-label", word === "Stop the hive" ? "Start the hive" : "Stop the hive");
  const queen = page.locator("#hive .queenly");
  await expect(queen).toHaveText("We Are Claiming to Be the Hive Queen.");
  expect(await queen.evaluate((e) => [getComputedStyle(e).backgroundImage.startsWith("linear-gradient"), e.previousElementSibling.tagName]), "her own line, all rainbow").toEqual([true, "BR"]);
  expect(await page.locator(".last-word").evaluate((e) => [e.textContent.trim().endsWith("coming for you."), e.nextElementSibling.id]), "her last word comes right before the footnotes").toEqual([true, "notes"]);
  await expect(page.locator(".last-word")).toContainText("Mama Earth itself is coming for them.");
  const shut = await page.locator("main h3[id]").evaluateAll((all) => all.filter((h) => { for (let e = h.nextElementSibling; e && !/^H[23]$/.test(e.tagName); e = e.nextElementSibling) if (e.matches(".door") && e.querySelector('a[href^="/"]')) return false; return true; }).map((h) => h.id));
  expect(shut, "every story has a door into the rest of the house").toEqual([]);
  await expect(page.locator(".straight a")).toHaveText(["The beautiful", "The amazing", "The strange", "The unexplained", "The magical", "The sky", "The rebellious", "The prophetic", "2027"]);
  const reels = await page.locator(".reelbox iframe").evaluateAll((all) => all.map((f) => [f.src.startsWith("https://www.youtube-nocookie.com/embed/"), f.title.length > 15, f.loading]));
  expect(reels.length, "the footage is on the page").toBe(23);
  const photos = await page.locator("figure.space").evaluateAll((all) => all.map((f) => { const img = f.querySelector("img"); return [img.alt.length > 40, img.loading, img.hasAttribute("width"), /^https:\/\/(assets\.science\.nasa\.gov|www\.nasa\.gov|cdn\.esawebb\.org|cdn\.esahubble\.org)\//.test(img.src), f.querySelector("figcaption small a").textContent.length > 5]; }));
  expect(photos, "five space photos, each described and credited").toEqual(Array(5).fill([true, "lazy", true, true, true]));
  for (const story of ["misty-hawthorne", "filbert", "we-are-all-made-of-stars", "planet-shatter", "the-trickster", "we-are-a-family", "makis-inception"]) expect(await page.locator(`a[href="/stories/${story}.html"]`).count(), story).toBeGreaterThan(0);
  expect(await page.locator(".glitz a").evaluateAll((all) => all.every((a) => getComputedStyle(a).backgroundImage.startsWith("linear-gradient") && a.getBoundingClientRect().height >= 48)), "rainbow buttons, big enough for a thumb").toBe(true);
  expect(reels.every(([ours, named, lazy]) => ours && named && lazy === "lazy")).toBe(true);
  const index = await (await page.request.get("/search/index.json")).json();
  for (const word of ["Umber Finch", "octopus", "Nepal", "Bisan", "Minneapolis", "Jimothy", "Loginova", "Chonkers", "Cape Town", "Austin Appelbee", "Vashon", "Six-Seven", "Zosia", "werewolf", "shamans", "Arcturian", "one hive", "Elfanzo", "Helix Nebula", "Looking Glass", "Kekova"]) expect(index.rows.some((r) => r.p === "/superpowers/" && r.x.includes(word)), word).toBe(true);
});
