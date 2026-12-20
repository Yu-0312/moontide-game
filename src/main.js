import {Game,validSave,fresh,foods,recipes,gear,buffs,maxLife,capacity,target,ready,dist,spots,cost,sum} from './game.js';
import {createView} from './view.js';
import {Sound} from './sound.js';
import {icon as I,gearArt,foodArt} from './icons.js';
const $=id=>document.getElementById(id),hud=$('hud'),labels=$('labels'),panel=$('panel'),controls=$('controls'),canvas=$('sea');
let view;
try{view=createView(canvas)}catch(e){$('loading').textContent='請開啟支援 WebGL 2 的瀏覽器，並啟用圖形加速。';throw e}
const storageKey='moon-tide:slot-v1';
let start,muted=false;
try{
 let v=JSON.parse(localStorage.getItem(storageKey));if(validSave(v))start=v;
 muted=localStorage.getItem('moon-tide:mute')==='1'
}catch{}
const g=new Game(start),sound=new Sound();
let active='',selected=[],destination=null,toastTimer,lastHud='',lastControls='',lastLabels='',failure='',unlocked=false,t=0,previous=performance.now(),hold=false,hitTimer=0;
const keys=new Set(),joy={x:0,z:0,id:null};
function clearInput(){
 keys.clear();destination=null;hold=false;joy.x=joy.z=0;joy.id=null;
 const knob=$('knob');if(knob)knob.style.transform=''
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(g.s))}catch{tip('無法寫入存檔，這次進度只會留在分頁中')}
}
function tip(msg,ms=2250){
 let o=$('toast');clearTimeout(toastTimer);o.textContent=msg;o.className='show';toastTimer=setTimeout(()=>o.className='',ms)
}
function unlock(){if(!unlocked){unlocked=true;sound.set(!muted)}}
document.addEventListener('pointerdown',unlock,true);
function button(cmd,title,body,cls='round',disabled=false){
 return `<button class="${cls}" data-do="${cmd}" title="${title}" aria-label="${title}" ${disabled?'disabled':''}>${body}</button>`
}
function act(cmd,text,cls='',disabled=false,art=''){
 return button(cmd,text,(art?I(art):'')+text,'action '+cls,disabled)
}
function foodList(stock,night=false){
 return `<div class="inventory" aria-label="${night?'隨身提袋':'倉庫食材'}">${I(night?'basket':'chest')}${stock.map((n,i)=>`<div class="slot" title="${foods[i]} × ${n}" aria-label="${foods[i]} × ${n}">${I(foodArt[i],n?'':'empty')}<i>${n}</i></div>`).join('')}</div>`
}
const atNight=()=>['night','lost'].includes(g.s.phase);
function task(){
 const s=g.s;
 if(atNight()){
  if(ready(s))return '已達標，敲右邊的鈴回家';
  if(s.banked>=target(s))return '擊敗寄居蟹王';
  const count=`${s.banked}/${target(s)}`;
  return sum(g.pack)?`送到左側木箱入庫　${count}`:`採集食材並入庫　${count}`
 }
 if(s.food>=0)return '回餐攤決定這道菜的去向';
 if(!s.served&&s.buff===-1&&sum(s.store)>=2)return '在餐攤做一道料理';
 return '敲右邊的鈴，準備夜巡'
}
function verb(q){
 if(!q)return '';
 let night=g.s.phase==='night';
 return {cook:g.s.food>=0?'揭曉料理':'開始料理',bank:night?'食材入庫':'整理裝備',bell:night?'敲鈴收工':'準備夜巡',gather:'採集'+(foods[q.obj.type]||'')}[q.kind]
}
function updateHud(force=false){
 const s=g.s,p=g.p,q=g.near(),night=atNight(),left=Math.ceil(g.clock),stock=night?g.pack:s.store,quest=task(),use=verb(q);
 let clock=document.querySelector('.daytext small');
 if(night&&clock){
  let next=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(clock.textContent!==next)clock.textContent=next
 }
 let stamp=[s.day,night,p.hp,maxLife(s),quest,use,s.coins,s.buff,muted,...stock,capacity(s),s.bossDown].join('|');
 if(stamp!==lastHud||force){
  lastHud=stamp;
  let actionIcon=q?({cook:'bowl',bank:'chest',bell:'bell',gather:foodArt[q.obj.type]})[q.kind]:'';
  const hearts=Array.from({length:maxLife(s)},(_,i)=>I('heart',p.hp>i?'':'empty')).join('');
  hud.innerHTML=`<div class="tl"><div class="date">${I(night?'moon':'sun')}<div><div class="daytext">第 ${s.day} ${night?'夜':'天'}<small>${night?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'白晝'}</small></div><div class="hearts" aria-label="體力 ${p.hp} / ${maxLife(s)}">${hearts}</div></div></div>
   ${button('guide','任務說明',I('star')+quest,'task')}
   ${s.buff>=0?`<div class="buff">${I('bowl')}${buffs[s.buff]}</div>`:''}
   ${night&&s.day===3?`<div class="buff">${s.bossDown?'已擊敗寄居蟹王':'寄居蟹王出沒'}</div>`:''}
   </div>
   <div class="tr"><div class="wallet" aria-label="金幣 ${s.coins}">${I('coin')}${s.coins}</div>
   ${button('book','食譜圖鑑 (Tab)',I('book'))}${button('mute',muted?'開啟音效':'關閉音效',I(muted?'muted':'sound'))}${button('pause','暫停 (Esc)',I('pause'))}</div>
   <div class="bl">${night?`<div class="status">提袋 ${sum(g.pack)} / ${capacity(s)}</div>`:''}${foodList(stock,night)}</div>
   <div class="bc ${night?'night':''}">${q?button('use',use,`<kbd>E</kbd>${I(actionIcon)}${use}`,'keyAction'):''}</div>
   <div class="br">${night?`<kbd>J</kbd>攻擊 <kbd>空白鍵</kbd><span id="cool">閃避</span>`:'<kbd>WASD</kbd> 移動 <kbd>E</kbd> 互動'}</div>`;
 }
 if(lastControls!==String(night)){
  lastControls=String(night);
  controls.innerHTML=`<div id="stick" aria-label="移動搖桿"><b id="knob"></b></div>${night?button('hit','攻擊',I(s.tools.includes(0)?'pan':'lamp'),'touch')+button('dodge','閃避',I('dash'),'touch dodge'):''}`
 }
 if(night&&$('cool')){let msg=p.cool?'冷卻中':'閃避';if($('cool').textContent!==msg)$('cool').textContent=msg}
 let dodge=controls.querySelector('.dodge');if(dodge)dodge.style.opacity=p.cool?'.48':'1';
}
function floated(el,o,h,clamp=false){
 let a=view.project(o,h);el.style.left=(clamp?Math.max(38,Math.min(innerWidth-38,a.x)):a.x)+'px';el.style.top=a.y+'px'
}
function updateLabels(){
 const s=g.s,night=atNight(),r=ready(s),loot=sum(g.pack);
 let stamp=JSON.stringify([night,r,!!loot,s.served,s.buff,s.food]);
 if(lastLabels!==stamp){
  lastLabels=stamp;
  const sign=(k,name,gold)=>button('go-'+k,name,`<span>${name}</span>`,'sign'+(gold?' gold':''));
  labels.innerHTML=sign('bank',night?'入庫':'倉庫',night&&!!loot)+sign('bell',night?'收工':'夜鈴',night?r:s.served>0||s.buff>=0)+
   (night?'':sign('cook',s.food>=0?'上菜':'料理',!s.served&&s.buff<0))
 }
 for(let bar of labels.querySelectorAll('.hp'))if(!g.mobs.some(m=>'mob'+m.id===bar.id))bar.remove();
 for(let m of g.mobs)if(!$('mob'+m.id)){
   let bar=document.createElement('div');bar.className='hp'+(m.kind==='boss'?' big':'');bar.id='mob'+m.id;bar.innerHTML='<b></b>';labels.append(bar)
 }
 floated(labels.children[0],spots.bank,1.48,true);floated(labels.children[1],spots.bell,2.41,true);
 if(!night){
  const mid=labels.children[2];floated(mid,spots.cook,2.85,true);
  const a=parseFloat(labels.children[0].style.left),b=parseFloat(labels.children[1].style.left);
  mid.style.left=Math.max(a+66,Math.min(b-66,parseFloat(mid.style.left)))+'px';
 }
 for(let m of g.mobs){let el=$('mob'+m.id);el.firstChild.style.width=(100*m.hp/m.max)+'%';floated(el,m,(m.kind==='boss'?2.48:1.52)+m.born*1.45)}
}
function gearText(i){
 let l=g.s.levels[i];
 return [`每擊 ${1+l} 點傷害，第三擊追加 1 點`,`隨身容量從 2 份增至 ${5+l*2} 份`,`附近敵人減速 ${35+l*10}%，無鍋時可照射攻擊`][i]
}
function upgrades(){
 const s=g.s;
 return gear.map((txt,i)=>{
  let lv=s.levels[i],c=cost(lv);
  return `<div class="line">${I(gearArt[i])}<div>${txt} <span class="sub">Lv.${lv+1}</span><small>${gearText(i)}</small></div>${button('up-'+i,'升級'+txt,lv<2?I('coin')+c:'已滿級','num',c>s.coins)}</div>`
 }).join('')
}
function kitchen(){
 const s=g.s;
 if(s.food>=0){
   let r=recipes[s.food],known=s.known.includes(s.food);
   return `<div class="info"><div class="unknown">${I('bowl')}<i>${known?'':'?'}</i></div><b>${known?r.name:'神祕料理'}</b><span class="sub">${foods[r.a]} ＋ ${foods[r.b]}</span></div>
    <p>${known?`賣出可得 ${r.price} 枚金幣，自己吃則能在今晚獲得「${buffs[r.buff]}」。`:'上菜賺金幣，或自己吃獲得今晚的能力。選好後就會揭曉菜名，記進食譜。'}${s.buff>=0?'新效果會取代目前的效果。':''}</p>
    <div class="row">${act('eat','自己吃','plain',false,'heart')}${act('sell','上菜','',false,'coin')}</div>`
 }
 let count=i=>s.store[i]-selected.filter(x=>x===i).length;
 let slot=i=>selected[i]==null?'<b>？</b>':button('remove-'+i,'移除'+foods[selected[i]],I(foodArt[selected[i]]),'');
 let known=s.known.map(n=>recipes[n]).find(r=>r.a===Math.min(...selected)&&r.b===Math.max(...selected)&&selected.length===2);
 return `<p>${sum(s.store)<2?'食材不足兩份。到島上找閃光的食材，點一下就會走近採集。':'從倉庫選兩份食材。點選鍋裡的食材可以取回。'}</p>
 <div class="grid">${foods.map((f,i)=>button('pick-'+i,f,I(foodArt[i])+f+`<i>${count(i)}</i>`,'choose',!count(i)||selected.length===2)).join('')}</div>
 <div class="plate">${slot(0)}＋${slot(1)}</div>
 ${sum(s.store)<2?act('close','去採集','full green'):act('cook',known?'煮出'+known.name:'開火料理','full',selected.length!==2,'bowl')}`
}
function show(which){
 const samePanel=active===which;
 const previousFocus=panel.contains(document.activeElement)?document.activeElement.dataset.do:'';
 const scroll=active===which?panel.firstElementChild?.scrollTop||0:0;
 const s=g.s;
 if(which!==active){$('toast').className='';clearInput();if(which==='cook')selected=[]}
 active=which;
 let title='',art='',body='',closable=true;
 switch(which){
 case 'cook':title=s.food>=0?'料理上桌':'今天煮什麼？';art='bowl';body=kitchen();break;
 case 'result':{
  let {r,newDish,eat}=outcome;
  title=newDish?'發現新食譜！':'料理完成';art=newDish?'book':'bowl';
  body=`<div class="info"><div>${I(foodArt[r.a])} ＋ ${I(foodArt[r.b])}</div><div class="bigline">${r.name}</div><strong>${eat?'今晚獲得 '+buffs[r.buff]:'客人很滿意！金幣 ＋'+r.price}</strong></div>
   <p>${eat?'準備好就到右邊敲鈴。':'到左邊的倉庫升級裝備，或敲右邊的鈴準備夜巡。'}</p>
   <div class="row">${act('close','回到島上','plain')}${act('go-bell','前往夜鈴','',false,'bell')}</div>`;break}
 case 'bank':case 'bell':{
   const outing=which==='bell';
   title=outing?'夜巡準備':'港邊倉庫';art=outing?'moon':'chest';
   let goal=`75 秒內入庫 ${target(s)} 份食材${s.day===3?'，再擊敗寄居蟹王':''}。達標後敲右側的鈴即可收工。`;
   body=(outing?`<p><strong>第 ${s.day} 夜</strong>　${goal}</p>`:foodList(s.store))+
    `<div class="row"><h2>雙手裝備</h2><span class="sub">點空閒道具，替換最先裝備的那件</span></div><div class="tools">${gear.map((txt,i)=>button('equip-'+i,'裝備'+txt,I(gearArt[i])+txt+`<small>${s.tools.includes(i)?s.tools[0]===i?'已攜帶 ①':'已攜帶 ②':'換上'}</small>`,'choose'+(s.tools.includes(i)?' on':''),s.tools.includes(i))).join('')}</div>
     <div class="row"><b>升級裝備</b><span>${I('coin')} ${s.coins}</span></div>${upgrades()}`+
    (outing?(s.food>=0?act('go-cook','先回餐攤處理料理','full'):act('night','開始夜巡','full green',false,'moon')):act('close','整理好了','full'));
   break}
 case 'book':
  title=`食譜圖鑑　${s.known.length} / 10`;art='book';
  body=`<p>兩份食材就能做一道菜，順序不拘。上菜或自己吃過，才會記下這道菜。</p>`+
   recipes.map((r,n)=>`<div class="line recipe"><span>${I(foodArt[r.a])}+${I(foodArt[r.b])}</span><div>${s.known.includes(n)?r.name+`<small>${buffs[r.buff]}</small>`:'？？？'}</div>${s.known.includes(n)?`<span class="cost">${I('coin')} ${r.price}</span>`:''}</div>`).join('');break;
 case 'pause':case 'guide':
  title=which==='guide'?'三夜守港':'月汐食堂';art=which==='guide'?'star':'pause';
  body=`<p><strong>白晝</strong>　點島上的食材採集。到餐攤選兩份食材，賣給兔子賺錢，或自己吃強化今晚的能力。</p><p><strong>夜巡</strong>　敲右邊的鈴出發。採集食材、打倒怪物，把收穫送進左邊木箱。達標後敲鈴或撐到天亮，只有入庫的食材會保留。第三夜還得擊敗寄居蟹王。</p>
  <p><strong>操作</strong>　點地面移動，點物件走近互動。鍵盤用 WASD 或方向鍵移動，E 互動，Tab 看食譜。夜裡按住 J 連擊，空白鍵閃避紅圈。觸控可用左側搖桿與右側按鈕。</p>
  <p class="sub">白天自動存檔。夜巡途中重開，會回到出發前。</p>
  <div class="row">${which==='pause'?act('confirm','重新開始','plain'):''}${act('close','繼續遊戲','green')}</div>`;break;
 case 'confirm':
  title='重新開始？';art='sun';body=`<p>這會清除這座島的金幣、食譜和進度，從第一天重新開張。</p><div class="row">${act('pause','取消','plain')}${act('reset','確定重來')}</div>`;break;
 case 'lost':
  title='夜巡失敗';art='moon';closable=false;
  body=`<p>${failure}。再試一次會回到今晚出發時，白天的準備都會保留。</p><div class="row">${act('backday','重新整備','plain')}${act('retry','再試一晚','green')}</div>`;break;
 case 'won':
  title='守港成功！';art='star';closable=false;
  body=`<div class="info"><div class="bigline">${I('star')}${I('star')}${I('star')}</div><strong>三晚平安，月汐食堂開張啦！</strong></div><p class="bigline">解鎖 ${s.known.length} 道菜，賣出 ${s.sold} 份</p><p>你擊退了寄居蟹王，讓港邊的客人又能安心享用晚餐。</p>${act('reset','再開一間食堂','full')}`;break;
 }
 panel.className='open';panel.innerHTML=`<section class="box" role="dialog" aria-modal="true" aria-label="${title}"><h1>${I(art)}${title}</h1>${closable?button('close','關閉',I('close'),'exit'):''}${body}</section>`;
 if(samePanel)panel.firstElementChild.style.animation='none';
 for(let el of [hud,labels,controls])el.inert=true;
 const focusTarget=[...panel.querySelectorAll('button:enabled')].find(b=>b.dataset.do===previousFocus)
    ||panel.querySelector('.action:enabled:not([data-do="confirm"]):not([data-do="reset"])')||panel.querySelector('.choose:enabled')||panel.querySelector('button:enabled');
 focusTarget?.focus({preventScroll:true});panel.firstElementChild.scrollTop=scroll;
}
function close(){
 if(active==='won'||active==='lost')return;
 for(let el of [hud,labels,controls])el.inert=false;
 active='';panel.innerHTML='';panel.className='';clearInput()
}
let outcome={};
function use(q=g.near()){
 if(active||!q)return;
 destination=null;
 const n=g.s.phase==='night';
 if(q.kind==='gather')g.collect(q.obj);
 else if(n&&q.kind==='bank'){if(!g.bank())tip('提袋是空的，先採集閃光的食材')}
 else if(n&&q.kind==='bell'){
   if(!g.ring())tip(g.s.banked<target(g.s)?`還要入庫 ${target(g.s)-g.s.banked} 份，木箱在左邊`:'先擊敗寄居蟹王')
 }else if(!n)show(q.kind)
}
function go(kind,obj=spots[kind]){
 if(active)close();destination={kind,obj,x:obj.x,z:obj.z,life:5};
 if(inReach(destination))use(destination)
}
function inReach(d){return dist(g.p,d.obj)<({bank:2.24,bell:2.24,cook:2.44,gather:1.68})[d.kind]}

function command(cmd){
 const [name,arg]=cmd.split('-'),i=Number(arg);
 switch(name){
 case 'close':close();break;
 case 'go':go(arg);break;
 case 'use':use();break;
 case 'pick':if(selected.length<2)selected.push(i);show('cook');break;
 case 'remove':selected.splice(i,1);show('cook');break;
 case 'cook':if(g.cook(...selected))show('cook');break;
 case 'sell':case 'eat':if(g.serve(name==='eat')){processEvents();show('result')}break;
 case 'up':if(g.upgrade(i))show(active);break;
 case 'equip':if(g.equip(i))show(active);break;
 case 'night':if(g.night())close();break;
 case 'mute':muted=!muted;sound.set(!muted);try{localStorage.setItem('moon-tide:mute',Number(muted))}catch{}break;
 case 'reset':g.restore(fresh());active='';close();save();break;
 case 'retry':if(g.retry()){active='';close()}break;
 case 'backday':g.restore(g.nightStart);active='';close();break;
 case 'dodge':case 'hit':break;
 default:show(name)
 }
 processEvents();updateHud()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');
 if(e.target===panel)close();
 if(!b||b.disabled||(active&&!panel.contains(b)))return;
 const cmd=b.dataset.do;
 if(!['hit','dodge','night','cook','eat','sell'].includes(cmd))sound.sfx('tap');
 command(cmd)
});
const axes=()=>[
 Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+joy.x,
 Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+joy.z
];
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 unlock();let k=e.code;
 if(active&&k==='Tab'){
  e.preventDefault();
  let buttons=[...panel.querySelectorAll('button:enabled')],pos=buttons.indexOf(document.activeElement);
  buttons[(pos+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();return
 }
 if(active&&k==='Space')return;
 if(['Tab','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(k==='Escape'||k==='KeyP'){active?close():show('pause');return}
 if(k==='Tab'){if(active==='book')close();else if(!active)show('book');return}
 if(active){
   if(active==='cook'&&k==='KeyF'&&g.s.food>=0)command('eat');
   if(active==='cook'&&k==='KeyE'){if(g.s.food>=0)command('sell');else if(selected.length===2)command('cook')}
   if(active==='cook'&&g.s.food<0&&/^Digit[1-4]$/.test(k)){
     let choice=document.querySelector('[data-do="pick-'+(Number(k.at(-1))-1)+'"]');if(choice&&!choice.disabled)choice.click()
   }
   return
 }
 keys.add(k);
 if(k==='KeyE')use();
 if(k==='KeyJ')g.attack();
 if(k==='Space'||k==='ShiftLeft')g.dodge(...axes());
 if(k==='KeyF'&&g.s.food>=0&&g.near()?.kind==='cook')command('eat');
 if(axes().some(Boolean))destination=null;
 processEvents()
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function blur(){clearInput();if(!active&&g.s.phase==='night')show('pause')}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
canvas.addEventListener('pointerdown',e=>{
 if(active||e.button!==0)return;
 let {clientX:x,clientY:y}=e;
 const night=g.s.phase==='night';
 function hit(o,h,r){let a=view.project(o,h);return Math.hypot(x-a.x,y-a.y)<Math.max(24,r*Math.abs(view.project({x:1,z:0}).x-view.project({x:0,z:0}).x))}
 for(let q of night?g.drops:g.s.forage)if(hit(q,.5,.85)){go('gather',q);return}
 for(let k of ['bank','bell',...(night?[]:['cook'])])if(hit(spots[k],k==='bank'?.75:1.2,k==='cook'?1.72:1.15)){go(k);return}
 if(night){
   let m=g.mobs.find(m=>hit(m,m.kind==='boss'?1.12:.55,m.r+.41));
   if(m){destination={kind:'fight',obj:m,x:m.x,z:m.z,life:7};return}
 }
 const dest=view.pick(x,y);destination={...dest,kind:'walk',obj:dest,life:4}
});
function moveStick(e){
 const el=$('stick');if(!el||e.pointerId!==joy.id)return;
 let r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
 let length=Math.max(Math.hypot(x,z),r.width*.26);
 joy.x=x/length;joy.z=z/length;
 $('knob').style.transform=`translate(${joy.x*r.width*.25}px,${joy.z*r.width*.25}px)`;
 destination=null
}
controls.addEventListener('pointerdown',e=>{
 if(active)return;
 let a=e.target.closest('[data-do]')?.dataset.do;
 if(e.target.closest('#stick')){
   joy.id=e.pointerId;controls.setPointerCapture(e.pointerId);moveStick(e)
 }else if(a==='hit'){hitTimer=e.pointerId;hold=true;g.attack();controls.setPointerCapture(e.pointerId)}
 else if(a==='dodge')g.dodge(...axes())
});
controls.addEventListener('pointermove',moveStick);
for(let name of ['pointerup','pointercancel','lostpointercapture'])controls.addEventListener(name,e=>{
 if(joy.id===e.pointerId){joy.id=null;joy.x=joy.z=0;$('knob').style.transform=''}
 if(hitTimer===e.pointerId)hold=false
});
function processEvents(){
 for(let ev of g.events.splice(0)){
   if(ev.type==='save'){save();continue}
   sound.sfx(ev.type==='dawn'?'wave':ev.type);
   switch(ev.type){
    case 'gather':view.burst(ev.obj);tip(foods[ev.obj.type]+' ＋1',880);break;
    case 'bank':view.burst(spots.bank,1,21);tip(`已入庫 ${ev.n} 份食材`+(ready(g.s)?'，可以敲鈴了':''),1500);break;
    case 'bell':clearInput();tip(`第 ${g.s.day} 夜　採集後送到左側木箱\n${matchMedia('(pointer:coarse)').matches?'按住右下角連擊，閃電鍵閃避':'按住 J 連擊，空白鍵閃避'}`,2650);break;
    case 'dawn':clearInput();tip(`第 ${g.s.day} 天　新鮮食材已送進倉庫`);break;
    case 'lose':failure=ev.why;show('lost');break;
    case 'win':show('won');break;
    case 'tip':tip(ev.message);break;
    case 'hurt':{
     const f=$('flash');f.className='';void f.offsetWidth;f.className='hurt';break
    }
    case 'hit':{
     let o=document.createElement('span');o.className='damage';o.textContent='−'+ev.power;document.body.append(o);floated(o,ev,1.7);setTimeout(()=>o.remove(),650);
     view.burst(ev,ev.kill?1:3,ev.kill?16:6);break
    }
    case 'up':case 'upgrade':tip('裝備升級！',900);break;
    case 'eat':case 'sell':outcome={...ev,eat:ev.type==='eat'};view.burst(g.p,1,24);break;
   }
 }
}
function step(dt){
 let [x,z]=axes();
 if(destination){
  let d=destination,goal=d.obj;
  if(d.life<=0){destination=null}
  else if(d.kind==='fight'&&!g.mobs.includes(goal)){destination=null}
  else if(inReach(d)){use(d);return}
  else{
   d.life-=dt;
   const fight=d.kind==='fight';
   let dx=goal.x-g.p.x,dz=goal.z-g.p.z;
   if(['bank','bell','cook'].includes(d.kind))dz=Math.max(goal.z,-.73)-g.p.z;
   const n=Math.hypot(dx,dz);
   if(fight&&n<1.93){g.attack();x=z=0}
   else if(n<.1)destination=null;
   else{x=dx/n;z=dz/n}
  }
 }
 if(keys.has('KeyJ')||hold)g.attack();
 g.tick(dt,x,z)
}
let carry=0,frozen=false;
window.addEventListener('resize',()=>frozen=false);
function frame(now){
 let dt=Math.min(.1,Math.max(0,(now-previous)/1000));previous=now;
 if(!active){
  carry+=dt;
  while(carry>=1/60&&!active){step(1/60);processEvents();carry-=1/60}
  t+=dt
 }else carry=0;
 sound.music(atNight());
 if(!active||!frozen){
   view.frame(g,t,dt,destination?.kind==='walk'?destination:null);updateHud();updateLabels()
 }
 frozen=!!active;
 requestAnimationFrame(frame)
}
if(g.s.win)show('won');
frame(performance.now());$('loading').remove()

