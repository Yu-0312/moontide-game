// All gameplay is independent of rendering. Positions use the island's X/Z plane.
export const foods=['扇貝','海苔','松菇','甜蝦'];
export const dishes=['月白貝柱湯','海苔烤扇貝','松菇貝釜飯','雙鮮海潮粥','海苔脆餅','山海茶泡飯','海苔蝦捲','雙菇濃湯','蒜香菇菇蝦','金黃炸蝦丼'];
export const recipes=[];
for(let i=0;i<4;i++)for(let j=i;j<4;j++)recipes.push({a:i,b:j,name:dishes[recipes.length],price:6+i+j+(i!==j?2:0),buff:(i+j)%3});
export const buffs=['多兩顆愛心','移動加快 25%','攻擊傷害 +1'];
export const gear=['煎鍋','提籃','提燈'];
export const spots={cook:{x:0,z:-1.75},bank:{x:-4.45,z:-2.3},bell:{x:4.45,z:-2.3}};
export const sum=arr=>arr.reduce((n,a)=>n+a,0);
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export const cost=level=>[8,15,Infinity][level];
export const maxLife=s=>5+(s.buff===0?2:0);
export const capacity=s=>s.tools.includes(1)?5+s.levels[1]*2:2;
export const target=s=>[1,3,3][s.day-1];
export const ready=s=>s.banked>=target(s)&&(s.day!==3||s.bossDown);
export const fresh=()=>({version:1,day:1,coins:0,store:[1,1,0,0],known:[],levels:[0,0,0],tools:[0,1],buff:-1,served:0,meals:0,sold:0,phase:'day',food:-1,forage:[0,1,2,3].map((type,i)=>({x:[-6.75,5.8,-2.8,3.6][i],z:[.5,1.4,3.6,4.1][i],type})),win:false});
function actor(x=0,z=.25){return{x,z,dir:0,hp:5,inv:0,speed:0,dash:0,cool:0,attack:0,reload:0,chain:0,combo:0}}
function contain(o,r=.5){
  o.z=clamp(o.z,-3.34,6.2-r);
  let edge=(9.7-r)*Math.sqrt(1-(o.z/6.65)**2);
  o.x=clamp(o.x,-edge,edge);
  // The counters, guest and lantern posts line the back of the beach.
  if(Math.abs(o.x)<3.28 && o.z< -1.24)o.z=-1.24;
  for(let p of [spots.bell,spots.bank,{x:2.2,z:-1.95}]){
   let d=dist(p,o); if(d<r+.64){let k=r+.64-d;o.x+=k*(o.x-p.x)/(d||1);o.z+=k*(d?(o.z-p.z)/d:1)}
  }
}
export class Game{
 constructor(saved,random=Math.random){
   this.random=random;this.events=[];this.restore(saved||fresh());
 }
 restore(saved){
   this.s=structuredClone(saved);this.p=actor();this.p.hp=maxLife(this.s);
   this.mobs=[];this.drops=[];this.pack=[0,0,0,0];this.clock=0;this.spawnIn=0;this.serial=0;
   this.s.banked=0;this.s.bossDown=false;this.s.phase=this.s.win?'won':'day';this.nightStart=null;
 }
 emit(type,data={}){this.events.push({type,...data})}
 save(){this.emit('save')}
 near(){
   let s=this.s,p=this.p,isDay=s.phase==='day';
   let choices=Object.entries(spots).filter(([k])=>isDay||k!=='cook').map(([kind,obj])=>({kind,obj,range:kind==='cook'?2.55:2.32}));
   (isDay?s.forage:this.drops).forEach(obj=>choices.push({kind:'gather',obj,range:1.9}));
   const near=choices.filter(q=>dist(q.obj,p)<=q.range).sort((a,b)=>dist(a.obj,p)-dist(b.obj,p));
   if(!isDay&&sum(this.pack)>=capacity(s))return near.find(q=>q.kind!=='gather')||near[0];
   return near[0];
 }
 collect(obj){
   const s=this.s,day=s.phase==='day',list=day?s.forage:this.drops,i=list.indexOf(obj);
   if(i<0||(!day&&s.phase!=='night')||dist(obj,this.p)>1.9)return false;
   if(!day&&sum(this.pack)>=capacity(s)){this.emit('tip',{message:'提袋滿了，回左邊的木箱入庫'});return false}
   list.splice(i,1);(day?s.store:this.pack)[obj.type]++;this.emit('gather',{obj});
   if(day)this.save();return true
 }
 cook(a,b){
   if(!Number.isInteger(a)||!Number.isInteger(b))return false;
   let s=this.s;if(s.phase!=='day'||s.food>=0||!s.store[a]||!s.store[b]||(a===b&&s.store[a]<2)||dist(this.p,spots.cook)>2.55)return false;
   let n=recipes.findIndex(r=>r.a===Math.min(a,b)&&r.b===Math.max(a,b));if(n<0)return false;
   s.food=n;s.store[a]--;s.store[b]--;this.emit('cook');this.save();return true
 }
 serve(eat=false){
   let s=this.s;if(s.phase!=='day'||s.food<0||dist(this.p,spots.cook)>2.55)return false;
   let r=recipes[s.food],newDish=!s.known.includes(s.food);if(newDish)s.known.push(s.food);
   if(eat){s.buff=r.buff;this.p.hp=maxLife(s)}else{s.coins+=r.price;s.sold++;s.served++}
   s.food=-1;s.meals++;this.emit(eat?'eat':'sell',{r,newDish});this.save();return true
 }
 upgrade(i){
   let s=this.s,price=cost(s.levels[i]);
   if(s.phase!=='day'||!(s.coins>=price))return false;
   s.levels[i]++;s.coins-=price;this.emit('upgrade');this.save();return true
 }
 equip(i){
   let s=this.s;if(s.phase!=='day'||!Number.isInteger(i)||i<0||i>2)return false;
   if(s.tools.includes(i))return false;
   s.tools=[s.tools[1],i];this.save();return true
 }
 night(){
   let s=this.s;if(s.phase!=='day'||s.food!==-1||dist(this.p,spots.bell)>2.32)return false;
   this.nightStart=structuredClone(s);this.beginNight();return true
 }
 beginNight(){
   let s=this.s;s.phase='night';s.banked=0;s.bossDown=false;this.clock=75;this.spawnIn=2.5;
   this.p=actor(3.65,-.52);this.p.hp=maxLife(s);this.mobs=[];this.pack=[0,0,0,0];this.drops=[];
   this.spawn('crab');if(s.day>=2)this.spawn('squid');if(s.day===3)this.spawn('boss');
   for(let [x,z,type] of [[-6.6,.6,2],[1,4.3,0],[6.8,1.5,1]])this.drops.push({x,z,type});
   this.emit('bell')
 }
 retry(){
   if(this.s.phase!=='lost'||!this.nightStart)return false;
   this.s=structuredClone(this.nightStart);this.beginNight();return true
 }
 bank(){
   let s=this.s,n=sum(this.pack);if(s.phase!=='night'||!n||dist(this.p,spots.bank)>2.32)return false;
   s.store=s.store.map((v,i)=>v+this.pack[i]);s.banked+=n;this.pack.fill(0);this.emit('bank',{n});return true
 }
 ring(){
   if(this.s.phase!=='night'||dist(this.p,spots.bell)>2.32||!ready(this.s))return false;
   this.finish();return true
 }
 finish(){
   let s=this.s;s.buff=-1;this.pack.fill(0);this.mobs=[];this.drops=[];this.p=actor();this.nightStart=null;
   if(s.day===3){s.phase='won';s.win=true;this.emit('win')}
   else{s.phase='day';s.day++;s.served=0;s.forage=fresh().forage.map(f=>({...f,type:(f.type+s.day-1)%4}));this.emit('dawn')}
   this.save()
 }
 lose(why){this.s.phase='lost';this.emit('lose',{why})}
 spawn(kind){
   let pos;
   for(let i=0;i<16;i++){
     let a=this.random()*Math.PI;pos={x:Math.cos(a)*8.45,z:Math.sin(a)*5.63-.28};contain(pos);
     if(dist(pos,this.p)>5.2&&this.mobs.every(e=>dist(e,pos)>1.25))break;
   }
   if(dist(pos,this.p)<5.2)pos={x:this.p.x>=0?-8:8,z:1};
   let boss=kind==='boss',hp=boss?16:kind==='crab'?2:4;
   this.mobs.push({...pos,id:++this.serial,kind,hp,max:hp,r:boss?1.12:.58,v:boss?1.03:kind==='crab'?1.35:.93,dir:0,warn:0,rest:0,hit:0,born:.62,kx:0,kz:0})
 }
 attack(){
   let p=this.p,s=this.s;if(s.phase!=='night'||p.reload>0||p.dash>0)return false;
   let pan=s.tools.includes(0);p.combo=p.chain>0?p.combo%3+1:1;p.chain=.94;p.attack=.26;
   p.reload=(p.combo===3?.51:.305)+(pan?0:.16);
   let range=pan?2.05:3.12,impact=p.combo===3;
   let m=this.mobs.filter(m=>m.born<=0&&dist(m,p)<=range+m.r-.48).sort((a,b)=>dist(a,p)-dist(b,p))[0];
   this.emit('slash',{combo:p.combo,pan});
   if(!m)return true;
   let d=dist(m,p)||1,ux=(m.x-p.x)/d,uz=(m.z-p.z)/d;p.dir=Math.atan2(ux,uz);
   let power=1+(impact?1:0)+(s.buff===2?1:0)+(pan?s.levels[0]:s.levels[2]);
   m.hp-=power;m.hit=.14;let k=(impact?7:1.4)*(m.kind==='boss'?.3:1);m.kx=ux*k;m.kz=uz*k;
   if(impact&&m.kind!=='boss'){m.warn=0;m.rest=.52}
   this.emit('hit',{x:m.x,z:m.z,power,combo:p.combo,kill:m.hp<=0});
   if(m.hp<=0){
     if(m.kind==='boss')s.bossDown=true;
     this.mobs.splice(this.mobs.indexOf(m),1);
     this.drops.push({x:m.x,z:m.z,type:m.kind==='crab'?3:m.kind==='squid'?1:0});
     if(m.kind==='boss')this.drops.push({x:m.x*.86,z:m.z*.86,type:3});
   }
   return true
 }
 dodge(dx,dz){
   let p=this.p;if(this.s.phase!=='night'||p.cool>0)return false;
   let d=Math.hypot(dx,dz);p.rx=d?dx/d:Math.sin(p.dir);p.rz=d?dz/d:Math.cos(p.dir);
   p.dash=.17;p.inv=Math.max(p.inv,.32);p.cool=1.28;this.emit('dash');return true
 }
 tick(dt,dx=0,dz=0){
   if(!['day','night'].includes(this.s.phase))return;
   let s=this.s,p=this.p;
   for(let key of ['inv','dash','cool','attack','reload','chain'])p[key]=Math.max(0,p[key]-dt);
   let n=Math.hypot(dx,dz),v=4.75*(s.buff===1?1.25:1);
   p.speed=Math.min(1,n);
   if(p.dash>0){p.x+=p.rx*15*dt;p.z+=p.rz*15*dt}
   else if(n){p.x+=dx/Math.max(1,n)*v*dt;p.z+=dz/Math.max(1,n)*v*dt;if(p.attack<.1)p.dir=Math.atan2(dx,dz)}
   contain(p);
   if(s.phase!=='night')return;
   this.clock-=dt;this.spawnIn-=dt;
   if(this.clock<=0){if(ready(s))this.finish();else this.lose('天亮了，今晚的任務還沒完成');return}
   if(this.spawnIn<=0){if(this.mobs.length<3+s.day)this.spawn(this.random()<.65?'crab':'squid');this.spawnIn=4.6-s.day*.64-(75-this.clock)*.015}
   for(let m of this.mobs){
     for(let key of ['rest','born','hit'])m[key]=Math.max(0,m[key]-dt);
     if(m.born>0)continue;
     let d=dist(p,m)||.001,ux=(p.x-m.x)/d,uz=(p.z-m.z)/d,boss=m.kind==='boss',reach=boss?2.34:1.32;
     m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=Math.exp(-dt*10);m.kz*=Math.exp(-dt*10);
     if(m.warn>0){
       m.warn=Math.max(0,m.warn-dt);
       if(m.warn===0){
         m.rest=boss?1.25:1.04;
         if(d<=reach&&p.inv<=0){p.hp=Math.max(0,p.hp-(boss?2:1));p.inv=1;this.emit('hurt');if(!p.hp){this.lose('體力耗盡，食材留在了潮間帶');return}}
       }
     }else if(!m.rest&&!m.hit){
       m.dir=Math.atan2(ux,uz);
       if(d<reach-.26)m.warn=boss?.85:.52;
       else{
         let speed=m.v*(1+.09*(s.day-1))*(s.tools.includes(2)&&d<4.25?.65-.1*s.levels[2]:1);
         m.x+=ux*dt*speed;m.z+=uz*dt*speed
       }
     }
     for(let other of this.mobs)if(other!==m){
       let q=dist(m,other)||.001,f=(m.r+other.r-q)*dt*4;
       if(f>0){m.x+=(m.x-other.x)*f/q;m.z+=(m.z-other.z)*f/q}
     }
     contain(m,m.r*.72)
   }
 }
}

// Only whole daytime checkpoints or finished games may be resumed.
export function validSave(v){
 const ints=(a,n,max)=>Array.isArray(a)&&a.length===n&&a.every(k=>Number.isInteger(k)&&k>=0&&k<=max);
 const num=(a,max=99999)=>Number.isInteger(a)&&a>=0&&a<=max;
 return !!(v?.version===1&&num(v.day,3)&&v.day>=1&&num(v.coins)&&['day','won'].includes(v.phase)
   &&v.win===(v.phase==='won')&&num(v.sold)&&num(v.served)&&num(v.meals)&&num(v.buff+1,3)&&num(v.food+1,recipes.length)
   &&ints(v.store,4,9999)&&ints(v.tools,2,2)&&v.tools[0]!==v.tools[1]&&ints(v.levels,3,2)
   &&Array.isArray(v.known)&&ints(v.known,v.known.length,recipes.length-1)
   &&Array.isArray(v.forage)&&v.forage.length<=4&&v.forage.every(f=>f&&num(f.type,3)&&Number.isFinite(f.x)&&Number.isFinite(f.z)&&Math.abs(f.x)<9&&Math.abs(f.z)<6))
}
