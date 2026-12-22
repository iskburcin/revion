import { chromium } from '@playwright/test';
const out=process.argv[2]; const B='http://localhost:4204/zarf-akustik/';
const b=await chromium.launch();
const pages={mech:'tr/mekanik-endustriyel/',build:'tr/yapi-akustigi/',comm:'tr/ticari-ozel-mekan/',sys:'tr/teknik-sistemler/',proc:'tr/nasil-calisiyoruz/'};
const jobs=[];
for(const [n,p] of Object.entries(pages)) for(const w of [320,375,768,1024,1440]) for(const c of ['light','dark']) jobs.push([n,p,w,c]);
const run=async()=>{for(let j;(j=jobs.shift());){const [n,p,w,c]=j;const x=await b.newContext({viewport:{width:w,height:900},colorScheme:c,serviceWorkers:'block'});const g=await x.newPage();await g.goto(B+p);await g.screenshot({path:`${out}/${n}-${w}-${c}.png`,fullPage:true});
 if(w===1024&&c==='light'&&['sys','build','comm'].includes(n)){const s=g.locator('main svg[role=img]');for(let i=0;i<await s.count();i++) await s.nth(i).screenshot({path:`${out}/svg-${n}-${i}.png`});}
 // small targets
 if(w===320&&c==='light'){const bad=await g.$$eval('main a, main button, main summary',(e)=>e.filter(n=>n.getClientRects().length&&n.getBoundingClientRect().height<43.5).map(n=>n.textContent.trim().slice(0,40)+' '+n.getBoundingClientRect().height));console.log(n,'small targets:',bad.slice(0,8));}
 await x.close();}};
await Promise.all([1,2,3,4].map(run)); await b.close();
