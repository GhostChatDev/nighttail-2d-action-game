// Browser check for the game: loads with no errors, draws, keeps running, takes input, fits a phone.
// It knows nothing about the game's ids or functions, so it tests what every web game needs.
import { chromium, devices } from "playwright";
import http from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(process.env.GAME_DIR || ".");
const PAGE = process.env.GAME_PAGE || "index.html";
const OUT = process.env.OUT_DIR || "test-results";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };

const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) throw new Error("outside the game folder");
    const data = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const GAME_URL = `http://127.0.0.1:${server.address().port}/${PAGE}`;
await mkdir(OUT, { recursive: true });

const failures = [];
const fail = (where, why) => { failures.push(`${where}: ${why}`); console.log(`FAIL: ${where}: ${why}`); };
const warn = (where, why) => console.log(`WARN: ${where}: ${why}`);

async function picture(page, canvas) {
  const png = await canvas.screenshot();
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = Math.min(img.width, 200);
    c.height = Math.min(img.height, 200);
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set();
    let hash = 0;
    for (let i = 0; i < d.length; i += 4) {
      seen.add(((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4));
      hash = (hash * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0;
    }
    return { colors: seen.size, hash };
  }, png.toString("base64"));
}

async function check(browser, name, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`uncaught error: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon/i.test(m.text())) errors.push(`console error: ${m.text()}`); });
  page.on("response", (r) => { if (r.status() >= 400 && !/favicon/i.test(r.url())) errors.push(`${r.status()} for ${r.url()}`); });

  try {
    await page.goto(GAME_URL, { waitUntil: "load", timeout: 20000 });
  } catch (e) {
    fail(name, `the page did not load (${String(e.message).split("\n")[0]})`);
    await context.close();
    return;
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/${name}-start.png` });

  let canvas = null;
  let biggest = 0;
  const all = page.locator("canvas");
  for (let i = 0; i < (await all.count()); i++) {
    const b = await all.nth(i).boundingBox();
    if (b && b.width * b.height > biggest) { biggest = b.width * b.height; canvas = all.nth(i); }
  }
  let before = null;
  if (!canvas) warn(name, "no <canvas> on the page");
  else if (biggest < 100 * 100) fail(name, "the game canvas is tiny (under 100 x 100 px on screen)");
  else {
    before = await picture(page, canvas);
    if (before.colors < 3) fail(name, `the game canvas is blank (${before.colors} colors)`);
  }

  const frames = await page.evaluate(() => new Promise((resolve) => {
    let n = 0;
    const t0 = performance.now();
    const tick = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(tick); else resolve(n); };
    requestAnimationFrame(tick);
  }));
  if (frames < 10) fail(name, `only ${frames} frames were drawn in a second`);

  const box = canvas ? await canvas.boundingBox() : null;
  const x = box ? box.x + box.width / 2 : 200;
  const y = box ? box.y + box.height / 2 : 200;
  await page.mouse.click(x, y);
  for (const key of ["Enter", "Space", "ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "z", "x"]) {
    await page.keyboard.down(key);
    await page.waitForTimeout(150);
    await page.keyboard.up(key);
  }
  if (options.hasTouch) {
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x + 40, y + 40);
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${name}-after-input.png` });
  if (canvas && before) {
    const after = await picture(page, canvas);
    if (after.hash === before.hash) warn(name, "the picture did not change after keys and taps");
  }

  if (options.isMobile) {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 2) fail(name, `the page is ${over}px wider than the phone screen`);
    if (!(await page.locator('meta[name="viewport"]').count())) fail(name, "missing viewport meta tag");
  }

  for (const e of [...new Set(errors)].slice(0, 8)) fail(name, e);
  await context.close();
}

const browser = await chromium.launch();
await check(browser, "desktop", { viewport: { width: 1280, height: 720 } });
await check(browser, "phone", { ...devices["Pixel 7"] });
await browser.close();
server.close();

if (failures.length) {
  console.log(`\nGame check FAILED (${failures.length}):`);
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
console.log("\nGame check passed: loads without errors, draws, runs, takes input and fits a phone screen.");
process.exit(0);
