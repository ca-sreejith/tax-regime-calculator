import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const root=process.cwd();
const server=createServer(async(req,res)=>{
 try {
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!path.startsWith(root+'/')) {res.writeHead(403);res.end();return;}
  const data=await readFile(path);
  res.setHeader('content-type',extname(path)==='.js'?'text/javascript':'text/html; charset=utf-8');
  res.end(data);
 } catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await page.waitForFunction(()=>document.querySelector('#verdictTitle').textContent!=='Computing...');
 const change=async values=>page.evaluate(values=>{
   for(const [id,v] of Object.entries(values)){
     const el=document.getElementById(id);
     if(!el)throw Error('Missing input: '+id);
     if(typeof v==='boolean')el.checked=v;else el.value=String(v);
     el.dispatchEvent(new Event('input',{bubbles:true}));
   }
 },values);
 const output=async()=>page.locator('#compBody').textContent();
 const fail=async()=>assert.match(await page.locator('#verdictTitle').textContent(),/Computation unavailable/);
 await fail();
 assert.equal(await page.locator('#printReport').isDisabled(),true);
 assert.equal(await page.locator('#versionLabel').count(),0);
 await page.locator('[data-goto="2"]').first().click();
 assert.equal(await page.locator('#step1').isVisible(),true);
 assert.equal(await page.locator('#dobError').isVisible(),true);
 assert.equal(await page.locator('#residentialStatusError').isVisible(),true);
 await page.locator('[data-step="3"]').click();
 assert.equal(await page.locator('#step1').isVisible(),true);
 await page.getByRole('button',{name:'Help: Date of Birth (required)',exact:true}).click();
 assert.equal(await page.locator('#help-dob').isVisible(),true);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#help-dob').isVisible(),false);
 await change({residentialStatus:'resident',dob:'2099-01-01'});
 assert.match(await page.locator('#dobError').textContent(),/future/);
 await change({dob:'1990-01-01',salEnabled:false});
 assert.match(await page.locator('#headError').textContent(),/Select at least one/);
 await change({noIncomeConfirmed:true});
 assert.equal(await page.locator('#headError').isVisible(),false);
 await change({salEnabled:true});
 assert.equal(await page.locator('#noIncomeConfirmed').isChecked(),false);
 assert.equal(await page.locator('#authorName').textContent(),'Sreejith S');
 assert.equal(await page.locator('#authorLinkedin').getAttribute('href'),'https://www.linkedin.com/in/casreejith/');
 const initialTheme=await page.locator('html').getAttribute('data-theme');
 await page.locator('#themeToggle').click();
 assert.notEqual(await page.locator('html').getAttribute('data-theme'),initialTheme);
 await page.locator('#themeToggle').click();
 assert.equal(await page.locator('html').getAttribute('data-theme'),initialTheme);
 await change({dob:'1990-01-01',salGross:1300000});
 await page.locator('[data-goto="2"]').first().click();
 await page.locator('[data-goto="3"]').click();
 assert.equal(await page.locator('#step3').isVisible(),true);
 assert.match(await output(),/26,000/);
 await change({residentialStatus:'rnor'});
 assert.match(await page.locator('#pdfAssesseeHeader').textContent(),/RNOR/);
 await change({residentialStatus:'resident'});
 assert.equal(await page.locator('#printReport').isDisabled(),false);
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('#authorFooter').isVisible(),true);
 assert.equal(await page.locator('#reportProvenance').isVisible(),true);
 assert.equal(await page.locator('#themeToggle').isVisible(),false);
 await page.emulateMedia({media:'screen'});
 await page.setViewportSize({width:375,height:812});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
 await page.setViewportSize({width:1280,height:720});
 assert.equal(await page.locator('#computationError').textContent(),'');
 await change({salGross:1500000,hraSalary:600000,hraReceived:350000,hraRent:240000,hraCity:'pune',hraEligible:true});
 assert.match(await output(),/2,01,240/);
 await change({hraEligible:false});
 await fail();
 assert.equal(await output(),'');
 await change({hraEligible:true,filingCategory:'transferPricing'});
 assert.match(await page.locator('#dueDateText').textContent(),/30 November 2027/);
 await change({unsupportedScenario:true});await fail();assert.equal(await output(),'');
 await change({unsupportedScenario:false,salEnabled:false,pgbpEnabled:true,pgbpMode:'44ad',cashTurnover:10000000,digitalTurnover:10000000,adCashReceipts:0,presumptiveEligible:true,actualProfit:1200000});
 assert.match(await output(),/12,00,000/);
 await change({presumptiveEligible:false});await fail();
 await change({pgbpEnabled:false,osEnabled:true,otherOs:50000,bf_old_business:100000,bf_old_eligible:true});
 assert.equal(await page.locator('#computationError').textContent(),'');
 assert.match(await page.locator('#carryForwardNote').textContent(),/business ₹1,00,000/);
 assert.deepEqual(errors,[]);
 console.log('Browser computation wiring and fail-closed smoke checks passed');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
