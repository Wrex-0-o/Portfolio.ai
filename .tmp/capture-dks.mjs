import puppeteer from 'puppeteer';
const b = await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p = await b.newPage(); await p.setViewport({width:1600,height:900});
const r = await p.goto('https://wrex-0-o.github.io/Drum-Kit-Scratch/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,1500));
console.log(r.status(), await p.title());
console.log(await p.evaluate(()=>({text:document.body.innerText.slice(0,600),
  scripts:[...document.scripts].map(s=>s.src||'inline'), css:[...document.styleSheets].map(s=>s.href),
  audio:[...document.querySelectorAll('audio,button')].length, h:document.body.scrollHeight})));
await p.screenshot({path:'assets/project-drum-kit-scratch.jpg',type:'jpeg',quality:82,clip:{x:0,y:422,width:1600,height:900},captureBeyondViewport:true});
await b.close();
