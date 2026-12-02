const { chromium } = require('/tmp/gc/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto('file:///vercel/sandbox/index.html');
  await page.waitForTimeout(500);
  const setPad = held => page.evaluate(held => {
    const buttons = Array.from({ length: 17 }, (_, i) => ({ pressed: held.includes(i), value: 0 }));
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ id: 'CI standard controller', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons }] });
  }, held);
  // mirror the exact test steps 326-344
  await page.evaluate(() => menu());
  const focused = () => page.evaluate(() => document.activeElement && document.activeElement.textContent);
  console.log('focus title:', JSON.stringify(await focused()));
  await page.keyboard.press('ArrowDown');
  console.log('after ArrowDown:', JSON.stringify(await focused()));
  await page.keyboard.press('Enter');
  console.log('h2:', await page.locator('#panel h2').textContent().catch(e => 'ERR ' + e.message));
  await page.keyboard.press('Escape');
  console.log('h1 visible:', await page.locator('#panel h1').isVisible());
  await page.evaluate(() => shop('menu'));
  await setPad([5]);
  await page.evaluate(() => pollInput());
  console.log('tab:', await page.locator('#panel .tabs .on').textContent());
  await setPad([13]);
  const before = await focused();
  const dbg = await page.evaluate(() => { const r = { pad: { ...pad }, padNav: { ...padNav }, state: game.state }; pollInput(); r.after = { pad: { ...pad }, padNav: { ...padNav }, state: game.state }; r.focusBefore = document.activeElement && document.activeElement.textContent; return r; });
  console.log('dbg:', JSON.stringify(dbg, null, 1));
  console.log('before/after:', JSON.stringify(before), JSON.stringify(await focused()));
  await browser.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
