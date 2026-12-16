// Captures hover states and mid-reveal frames so animations can be checked by eye.
// Usage: node scripts/motion-check.mjs index.html
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const file = process.argv[2] || 'index.html';
const out = resolve('.tmp/motion');
mkdirSync(out, { recursive: true });
const executablePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(p => existsSync(p));
const browser = await puppeteer.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(pathToFileURL(resolve(file)).href, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 1800));

const sleep = ms => new Promise(r => setTimeout(r, ms));
const clipAround = async (sel, pad = 40, index = 0) => {
  const b = await page.evaluate((s, i) => { const r = document.querySelectorAll(s)[i].getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; }, sel, index);
  return { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.w + pad * 2, height: b.h + pad * 2 };
};

// nav button: rest vs hover
await page.screenshot({ path: `${out}/nav_cta_rest.png`, clip: await clipAround('nav .cta') });
await page.hover('nav .cta'); await sleep(600);
await page.screenshot({ path: `${out}/nav_cta_hover.png`, clip: await clipAround('nav .cta') });
await page.hover('nav .navlink:nth-child(1)'); await page.hover('nav li:nth-child(2) .navlink'); await sleep(500);
await page.screenshot({ path: `${out}/navlink_hover.png`, clip: await clipAround('nav ul') });

// mid-reveal frame of the problem section
await page.mouse.move(5, 5);
await page.evaluate(() => document.querySelector('[data-section=problem]').scrollIntoView());
await sleep(350);
await page.screenshot({ path: `${out}/problem_mid_reveal.png` });
await sleep(2200);
await page.screenshot({ path: `${out}/problem_revealed.png` });

// step row hover + benefit card hover
await page.evaluate(() => document.querySelector('#process').scrollIntoView());
await sleep(2200);
await page.hover('#process > li:nth-child(2)'); await sleep(600);
await page.screenshot({ path: `${out}/step_hover.png`, clip: await clipAround('#process > li:nth-child(2)', 10) });
await page.evaluate(() => document.querySelector('.benefit').scrollIntoView({ block: 'center' }));
await sleep(2200);
await page.hover('.benefit'); await sleep(600);
await page.screenshot({ path: `${out}/benefit_hover.png`, clip: await clipAround('.benefit', 30) });
await page.hover('[data-section=benefits] .brk .cta'); await sleep(600);
await page.screenshot({ path: `${out}/benefits_cta_hover.png`, clip: await clipAround('[data-section=benefits] .brk .cta') });

await browser.close();
console.log('saved to', out);
