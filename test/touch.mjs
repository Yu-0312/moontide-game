import assert from 'node:assert/strict'
import {browser,url} from './browser.mjs'
import fs from 'node:fs'
const dir=process.env.QA_DIR||'./evidence';fs.mkdirSync(dir,{recursive:true});
const b=await browser(),errors=[];
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
p.setDefaultTimeout(45000);
p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
const tap=async name=>p.locator('[data-do="'+name+'"]').last().tap();
const wait=async(selector,words)=>p.waitForFunction(([q,w])=>document.querySelector(q)?.textContent.includes(w),[selector,words]);
const shot=async name=>{await p.waitForTimeout(480);await p.screenshot({path:dir+'/'+name+'.png',timeout:60000})};
const check=async()=>assert.ok(await p.evaluate(()=>{
 const boxes=[...document.querySelectorAll('.sign')].map(e=>e.getBoundingClientRect());
 return boxes.every(({left,right},i)=>left>=0&&right<=innerWidth&&boxes.every((b,j)=>i===j||b.right<=left||b.left>=right))
}));
try{
 await p.goto(url,{timeout:100000});await wait('.daytext','第 1 天');await shot('mobile');await check();
 await tap('use');await tap('pick-0');await tap('pick-1');await tap('cook');await wait('#panel','神祕料理');
 await tap('eat');await wait('#panel','移動加快');await tap('close');
 await tap('go-bank');await wait('#panel','港邊倉庫');await tap('equip-2');await tap('equip-0');await tap('equip-1');await tap('close');await check();
 await tap('go-bell');await wait('#panel','夜巡準備');await shot('mobile-gear');await tap('night');await wait('.daytext','第 1 夜');
 await tap('hit');await tap('dodge');await p.waitForTimeout(900);await shot('mobile-night');
 await tap('pause');await wait('#panel','繼續遊戲');await tap('close');
 await p.reload({timeout:100000});await wait('.daytext','第 1 天');await wait('.buff','移動加快');
 await tap('pause');await tap('confirm');await tap('reset');await wait('.slot','1');
 assert.deepEqual(errors,[]);console.log('PASS 390×844 Chromium touch — cooking, eating, equipment swaps, no overlapping signs, night attack, dash, pause, restore, reset')
}catch(e){console.error(e);await shot('touch-failure');process.exitCode=1}
finally{await b.close()}
