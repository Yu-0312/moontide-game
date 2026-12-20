import assert from 'node:assert/strict'
import {browser,url} from './browser.mjs'
import fs from 'node:fs'
const dir=process.env.QA_DIR||'./evidence';fs.mkdirSync(dir,{recursive:true});
const b=await browser(),errors=[];
const p=await b.newPage({viewport:{width:1100,height:720}});
p.setDefaultTimeout(45000)
p.on('pageerror',err=>{console.error(err);errors.push(err.message)});
p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}});
const desc=async()=>p.evaluate(()=>document.body.innerText.replaceAll('\n',' ').slice(0,330));
const log=async name=>console.log(new Date().toTimeString().slice(0,8),name,await desc());
const shot=async name=>{await log(name);await p.waitForTimeout(290);await p.screenshot({path:dir+'/'+name+'.png',timeout:60000})};
const click=async name=>p.locator('[data-do="'+name+'"]').last().click();
const wait=async(selector,words)=>p.waitForFunction(([q,w])=>document.querySelector(q)?.textContent.includes(w),[selector,words]);
const press=k=>p.keyboard.press(k);
const collect=async(x,z,n)=>{
 const k=1100/23.25;
 await p.mouse.click(550+k*x,360+k*((z+.25)*.757-.34));
 await wait('.status',n+' /');
};
try{
 await p.goto(url,{timeout:100000});await wait('.daytext','第 1 天');
 await p.waitForTimeout(650);
 await shot('start');await press('KeyE');await wait('#panel','今天煮什麼');
 await shot('kitchen');
 await click('pick-0');await click('pick-1');await click('cook');await wait('#panel','神祕料理');await click('sell');await wait('#panel','海苔烤扇貝');await log('sold');
 assert.equal(await p.locator('.wallet').textContent(),'9');
 await click('close');await press('Tab');await wait('#panel','1 / 10');await press('Escape');
 await p.reload({timeout:90000});await wait('.wallet','9');await log('reloaded');
 for(let day=1;day<=3;day++){
   if(day>1){
     await press('e');await wait('#panel','今天煮什麼');
     await p.locator('button[data-do^="pick-"]:enabled').first().click();
     await p.locator('button[data-do^="pick-"]:enabled').first().click();
     await click('cook');await click(day===2?'sell':'eat');await wait('#panel','回到島上');await log('meal');
   }
   await click('go-bell');await wait('#panel','夜巡準備');
   if(day===1){
     await click('up-0');await wait('.wallet','1');
     await p.waitForTimeout(950);await shot('loadout');
   }
   await click('night');await wait('.daytext','第 '+day+' 夜');
   await p.keyboard.down('j');
   if(day===1){await press('Space');await p.waitForTimeout(800);await press('Escape');await wait('#panel','繼續遊戲');await press('Escape');await p.keyboard.up('j');await p.keyboard.down('j')}
   await collect(6.8,1.5,1);
   if(day===1||day===3){await p.waitForTimeout(850);await shot('night'+day)}
   await collect(1,4.3,2);await collect(-6.6,.6,3);
   await click('go-bank');await wait('.status','0 /');await log('deposited');
   await wait('.task','已達標');await click('go-bell');await p.keyboard.up('j');
   if(day<3){await wait('.daytext','第 '+(day+1)+' 天');await log('next day')}
 }
 await wait('#panel','守港成功');await shot('cleared');assert.deepEqual(errors,[]);
 console.log('PASS — three daily cycles, all visible interactions, zero browser errors')
}catch(e){
 console.error('FAIL',e);await shot('failure');process.exitCode=1
}finally{await b.close()}
