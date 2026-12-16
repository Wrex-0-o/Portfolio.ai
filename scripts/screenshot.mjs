// Usage: node scripts/screenshot.mjs index.html 1920,390
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const file = process.argv[2] || 'index.html';
const widths = (process.argv[3] || '1920,390').split(',').map(Number);
const out = resolve('.tmp/screens');
mkdirSync(out, { recursive: true });

// Fall back to an installed browser when puppeteer's own Chrome isn't downloaded.
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const executablePath = candidates.find(p => existsSync(p));
const browser = await puppeteer.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage();
for (const w of widths) {
  await page.setViewport({ width: w, height: w >= 1000 ? 1080 : 844 });
  await page.goto(pathToFileURL(resolve(file)).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  // Reveal animations replay on scroll (and hide again off-screen), so for static captures
  // drop the `js` class that their hidden state depends on: everything shows in its final state.
  await page.evaluate(() => document.documentElement.classList.remove('js'));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${out}/full_${w}.png`, fullPage: true });
  const sections = await page.$$('[data-section]');
  for (const el of sections) {
    const name = await el.evaluate(e => e.dataset.section);
    await el.screenshot({ path: `${out}/${name}_${w}.png` });
  }
  console.log(`w=${w}: full + ${sections.length} sections`);
}
await browser.close();
