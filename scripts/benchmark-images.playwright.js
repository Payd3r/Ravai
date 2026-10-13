// Run against npm run preview using playwright-cli run-code --filename.
// Each sample uses a fresh context (no HTTP cache or service worker).
async (page) => {
  const results = [];
  const baseURL = new URL(page.url()).origin;
  for (const profile of [
    { name: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
    { name: 'mobile', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
  ]) {
    for (const path of ['/', '/projects/project-2']) {
      await Promise.all([1, 2, 3].map(async run => {
        const context = await page.context().browser().newContext({ ...profile, serviceWorkers: 'block' });
        try {
          const tab = await context.newPage();
          const cdp = await context.newCDPSession(tab);
          await cdp.send('Network.enable');
          await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
          await cdp.send('Network.emulateNetworkConditions', {
            offline: false, latency: 80, downloadThroughput: 500000, uploadThroughput: 125000,
          });
          await tab.addInitScript(() => {
            window.__imageBench = { lcp: 0, cls: 0 };
            new PerformanceObserver(list => {
              for (const entry of list.getEntries()) window.__imageBench.lcp = entry.startTime;
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            new PerformanceObserver(list => {
              for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__imageBench.cls += entry.value;
            }).observe({ type: 'layout-shift', buffered: true });
          });
          await tab.goto(`${baseURL}${path === "/" ? path : path + "/"}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
          if (path !== '/') {
            await tab.waitForFunction(() => !!document.querySelector('.mockup-carousel')?.swiper);
            await tab.evaluate(() => { const swiper = document.querySelector('.mockup-carousel').swiper; swiper.autoplay.stop(); swiper.slideTo(0, 0); });
          }
          const selector = path === '/' ? 'img[src*="cardCover"], img[src*="/optimized/"]' : '.mockup-carousel img';
          await tab.locator(selector).first().scrollIntoViewIfNeeded();
          await tab.waitForFunction(selector => [...document.querySelectorAll(selector)].filter(img => {
            const rect = img.getBoundingClientRect();
            return rect.top < innerHeight && rect.bottom > 0 && rect.left < innerWidth && rect.right > 0;
          }).every(img => img.complete && img.naturalWidth > 0), selector, { timeout: 90000 });
          const readyMs = await tab.evaluate(() => performance.now());
          const metrics = await tab.evaluate(selector => ({
            ...window.__imageBench,
            images: performance.getEntriesByType('resource').filter(e => /cardCover|carouselMockup|\/optimized\//.test(e.name)).map(e => ({
              url: new URL(e.name).pathname, bytes: e.encodedBodySize, durationMs: e.duration,
            })),
            displayed: [...document.querySelectorAll(selector)].map(img => ({
              src: new URL(img.currentSrc || img.src).pathname, naturalWidth: img.naturalWidth,
              renderedWidth: Math.round(img.getBoundingClientRect().width), complete: img.complete,
            })),
          }), selector);
          if (metrics.displayed.some(img => img.renderedWidth > profile.viewport.width)) throw new Error('Invalid layout: CSS did not load');
          results.push({ profile: profile.name, path, run, readyMs, ...metrics });
          await page.evaluate(results => { window.__imagePerfResults = results; }, results);
        } finally {
          await context.close();
        }
      }));
    }
  }
  return { baseURL, network: '4 Mbps download, 80 ms latency; cold cache; 3 concurrent samples per condition', results };
}
