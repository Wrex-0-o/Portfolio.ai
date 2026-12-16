import puppeteer from 'puppeteer';
const b = await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for (const [url,out] of [['https://blog-poster-rros.onrender.com/','assets/project-blog-poster.jpg']]) {
  const p = await b.newPage(); await p.setViewport({width:1600,height:900});
  try {
    const r = await p.goto(url,{waitUntil:'networkidle2',timeout:150000});
    await new Promise(r=>setTimeout(r,3000));
    console.log(url, r.status(), await p.title());
    await p.screenshot({path:out,type:'jpeg',quality:82});
  } catch(e){ console.log(url,'FAILED',e.message); }
}
await b.close();
