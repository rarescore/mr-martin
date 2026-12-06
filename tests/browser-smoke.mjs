import { chromium, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.SMOKE_BASE_URL || 'http://localhost:8080';
const routes=['/','/shop','/product/salted','/about','/contact','/journal','/faqs'];
let failures=0;
for(const engine of [chromium,firefox,webkit]){
 let browser;
 try{
  browser=await engine.launch({headless:true});
  for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
   const context=await browser.newContext({viewport});
   const page=await context.newPage();
   for(const route of routes){
    const errors=[];const listen=e=>errors.push(e.message);page.on('pageerror',listen);
    try{
     const response=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:30000});assert.ok(response?.ok(),`HTTP ${response?.status()}`);
     await page.locator('main, #main').first().waitFor({state:'visible'});
     await page.waitForTimeout(500);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Horizontal overflow');
     assert.deepEqual(errors,[],'Browser errors');
     if(route==='/shop'){
      await page.getByRole('button',{name:'Shopping cart'}).first().click();await page.getByRole('dialog',{name:'Cart'}).waitFor();await page.getByRole('button',{name:'Close',exact:true}).click();
     }
     console.log('PASS',engine.name(),viewport.width,route);
    }catch(e){failures++;console.error('FAIL',engine.name(),viewport.width,route,e.message);}finally{page.off('pageerror',listen);}
   }
   await context.close();
  }
 }catch(e){failures++;console.error('FAIL',engine.name(),e.message);}finally{await browser?.close();}
}
if(failures)process.exitCode=1;
