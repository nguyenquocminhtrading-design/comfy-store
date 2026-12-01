const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const viewports = [
    { name: "mobile", width: 390, height: 844 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
  ];

  const url = "http://127.0.0.1:3000";
  let allPassed = true;

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);

    const metrics = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
    }));

    const overflow = metrics.scrollWidth > metrics.innerWidth;
    console.log(`[${vp.name.toUpperCase()}] ${vp.width}x${vp.height} -> scrollWidth: ${metrics.scrollWidth}, innerWidth: ${metrics.innerWidth} | Overflow: ${overflow}`);
    if (overflow) allPassed = false;
    await page.close();
  }

  await browser.close();
  if (!allPassed) process.exit(1);
})();
