const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.QA_URL || "http://localhost:5173/jhs-website/");
  assert.equal(
    await page.getByRole("heading", { name: /NEXT IDEA\?/ }).count(),
    1,
    "animated heading must remain accessible",
  );
  assert.equal(
    await page
      .getByRole("link", { name: "打开 jexa 网站", exact: true })
      .getAttribute("href", { timeout: 2000 }),
    "https://0811-git.github.io/jexa-website/",
  );
  await page.getByRole("button", { name: "打开导航" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "作品" })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "打开导航" })
      .getAttribute("aria-expanded"),
    "false",
  );
  await page.getByRole("button", { name: "查看 DeepSeek 项目" }).click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);
  await page.getByRole("button", { name: "查看照片：砖墙与植被" }).click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("ArrowRight");
  await page
    .getByRole("dialog")
    .getByRole("img", { name: "雨夜街道的反光", exact: true })
    .waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "关闭动效" }).click();
  assert.equal(await page.locator("html").getAttribute("data-motion"), "off");
  await page.reload();
  await page.getByRole("button", { name: "开启动效" }).waitFor();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      `overflow at ${width}`,
    );
  }
  assert.deepEqual(errors, []);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, 0));
  if (process.env.QA_SCREENSHOTS)
    await page.screenshot({
      path: process.env.QA_SCREENSHOTS + "/mobile.png",
      fullPage: true,
    });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => scrollTo(0, 0));
  if (process.env.QA_SCREENSHOTS)
    await page.screenshot({
      path: process.env.QA_SCREENSHOTS + "/desktop.png",
    });
  await browser.close();
  console.log(
    "PASS: menu, project dialog, keyboard photo viewer, persistent motion toggle, 4 widths, no page errors",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
