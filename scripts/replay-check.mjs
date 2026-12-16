// Verifies reveal animations replay on every pass, and that hovers still work afterwards.
// Usage: node scripts/replay-check.mjs index.html
import puppeteer from 'puppeteer';
import { mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const out = resolve('.tmp/motion');
mkdirSync(out, { recursive: true });
const executablePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(p => existsSync(p));
const browser = await puppeteer.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href, { waitUntil: 'networkidle0' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const state = () => page.evaluate(() => ({
  y: scrollY,
  problemH2: document.querySelector('[data-section=problem] h2').classList.contains('in'),
  benefit1: document.querySelector('.benefit').classList.contains('in'),
  socials: document.querySelector('.social').classList.contains('in'),
}));
const go = async sel => { await page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await sleep(1800); };

await page.screenshot({ path: `${out}/nav_clean.png`, clip: { x: 1150, y: 0, width: 770, height: 80 } });
const log = [];
await go('[data-section=problem] h2'); log.push(['pass 1: at problem', await state()]);
await go('.benefit');                  log.push(['pass 1: at benefits', await state()]);
await go('.social');                   log.push(['pass 1: at footer', await state()]);
await page.evaluate(() => scrollTo(0, 0)); await sleep(1500); log.push(['back at top', await state()]);
// pass 2: catch a mid-animation frame to prove it replays
await page.evaluate(() => document.querySelector('[data-section=problem] h2').scrollIntoView({ block: 'center' }));
await sleep(300);
await page.screenshot({ path: `${out}/problem_replay_mid.png` });
await sleep(1600);                     log.push(['pass 2: at problem', await state()]);
await go('.benefit');                  log.push(['pass 2: at benefits', await state()]);
await page.hover('.benefit'); await sleep(500);
const lift = await page.evaluate(() => getComputedStyle(document.querySelector('.benefit')).transform);
log.push(['pass 2: benefit hover transform', lift]);
for (const [k, v] of log) console.log(k.padEnd(32), JSON.stringify(v));
await browser.close();
