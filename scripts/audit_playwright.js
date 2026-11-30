const { chromium } = require('playwright');
const path = require('path');

async function audit() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();
  
  console.log("Navigating to http://localhost:3000...");
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  
  // Chụp ảnh Hero & Màn đầu tiên 1920x1080
  await page.screenshot({ path: path.join(__dirname, "audit_1920_hero.png"), fullPage: false });
  
  // Chụp ảnh toàn trang fullPage 1920x1080
  await page.screenshot({ path: path.join(__dirname, "audit_1920_fullpage.png"), fullPage: true });

  // Thu thập các thông số typography và layout ở 1920x1080
  const metrics = await page.evaluate(() => {
    const getComputed = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const s = window.getComputedStyle(el);
      return {
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        maxWidth: s.maxWidth,
        width: s.width,
        height: s.height,
        padding: s.padding,
        margin: s.margin
      };
    };

    return {
      body: getComputed('body'),
      hero: getComputed('.hero'),
      heroH1: getComputed('.hero h1'),
      heroDesc: getComputed('.hero-description'),
      heroPrice: getComputed('.hero-price'),
      heroActions: getComputed('.hero-actions'),
      heroNote: getComputed('.hero-note'),
      eyebrow: getComputed('.eyebrow'),
      headerInner: getComputed('.header-inner'),
      navLink: getComputed('.desktop-nav a'),
      productCard: getComputed('.product-card'),
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
    };
  });

  console.log("METRICS_JSON:", JSON.stringify(metrics, null, 2));
  await browser.close();
}

audit().catch(console.error);
