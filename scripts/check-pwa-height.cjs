// Simulate stale WebKit viewport measurements using the actual PWA shell.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route('https://pwa.test/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (['/index.html', '/pwa/app.css', '/pwa/runtime.js'].includes(path))
        return route.fulfill({ path: 'public' + path });
      return route.fulfill({ status: 204 });
    });
    await page.addInitScript(() => {
      window.trailPackCheckConnection = async () => {};
      Object.defineProperty(navigator, 'standalone', { value: location.search === '?installed' });
    });
    for (const installed of [false, true]) {
      await page.goto('https://pwa.test/index.html' + (installed ? '?installed' : ''));
      await page.addStyleTag({ content: 'body, #root { height: min(784px, 100dvh) }' });
      const bottom = () => page.locator('#root').evaluate((root) => root.getBoundingClientRect().bottom);
      assert.equal(await bottom(), installed ? 844 : 784);
    }
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--standalone-height', '784px');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => document.querySelector('#root').offsetHeight === 844);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForFunction(() => document.querySelector('#root').offsetHeight === 390);
  } finally {
    await browser.close();
  }
})();
