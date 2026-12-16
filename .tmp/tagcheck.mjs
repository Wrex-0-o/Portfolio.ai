import puppeteer from 'puppeteer';
import path from 'path';
const b = await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p = await b.newPage(); await p.setViewport({width:1920,height:1080});
await p.goto('file:///' + path.resolve('index.html').replace(/\\/g,'/'));
await p.evaluate(()=>document.getElementById('diagram').scrollIntoView({block:'center'}));
await new Promise(r=>setTimeout(r,2500));
console.log(await p.evaluate(()=>({rays:document.querySelectorAll('#skill-rays line').length,
 tags:document.querySelectorAll('#diagram .tag').length,
 revealed:document.querySelectorAll('#diagram .tag.reveal.in').length})));
await b.close();
