async (page) => {
  const results = [];
  const baseURL = new URL(page.url()).origin;
  const context = await page.context().browser().newContext({ serviceWorkers: 'block' });
  const tab = await context.newPage();
  const failures = [];
  tab.on('pageerror', error => failures.push(error.message));
  tab.on('response', response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await tab.setViewportSize(viewport);
    await tab.goto(`${baseURL}/`);
    const cards = tab.locator('main picture img');
    for (const image of await cards.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(img => img.decode());
    }
    results.push({ path: '/', viewport, loadedCards: await cards.count() });
    if (await cards.count() !== 7) throw new Error('Expected seven project covers');
    for (let id = 1; id <= 7; id++) {
      await tab.goto(`${baseURL}/projects/project-${id}/`);
      await tab.locator('.mockup-carousel').scrollIntoViewIfNeeded();
      await tab.waitForFunction(() => !!document.querySelector('.mockup-carousel')?.swiper);
      await tab.evaluate(() => document.querySelector('.mockup-carousel').swiper.autoplay.stop());
      const count = await tab.locator('.swiper-slide').count();
      for (let index = 0; index < count; index++) {
        // Drive Swiper directly to check every slide, including arbitrary pagination jumps.
        await tab.evaluate(index => document.querySelector('.mockup-carousel').swiper.slideTo(index, 0), index);
        const image = tab.locator('.swiper-slide').nth(index).locator('img');
        await image.waitFor();
        await image.evaluate(img => img.decode());
        const valid = await image.evaluate(img => img.naturalWidth > 0 && img.currentSrc.includes('/optimized/'));
        if (!valid) throw new Error(`Invalid slide ${index} in project ${id}`);
      }
      // Check returning to a previously loaded slide.
      await tab.evaluate(() => document.querySelector('.mockup-carousel').swiper.slideTo(0, 0));
      await tab.locator('.swiper-slide').first().locator('img').evaluate(img => img.decode());
      results.push({ path: `/projects/project-${id}/`, viewport, loadedSlides: count });
    }
  }
  // Exercise the native WebP fallback after hydration.
  await tab.goto(`${baseURL}/projects/project-2/`);
  await tab.waitForFunction(() => !!document.querySelector('.mockup-carousel')?.swiper);
  await tab.evaluate(() => document.querySelectorAll('source[type="image/avif"]').forEach(source => source.remove()));
  await tab.waitForFunction(() => document.querySelector('main picture img').currentSrc.endsWith('.webp') && document.querySelector('main picture img').complete);
  const fallbackImage = tab.locator('main picture img').first();
  await fallbackImage.evaluate(img => img.decode());
  if (!(await fallbackImage.evaluate(img => img.currentSrc.endsWith('.webp')))) throw new Error('WebP fallback failed');
  await context.close();
  if (failures.length) throw new Error(failures.join('\n'));
  return { results, failures, webpFallback: true };
}
