import * as T from 'three';
import {makeActor} from './actors.js';
import {island} from './island.js';
import {dist,spots} from './game.js';
const {PI,sin,cos}=Math;
const v=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster();
function pickup(i){
 const g=new T.Group();
 const part=(c,x,y,z,a,b,h,rz=0,rx=0)=>{
   const m=new T.Mesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial({color:c,roughness:.68}));
   m.position.set(x,y,z);m.scale.set(a,b,h);m.rotation.set(rx,0,rz);m.castShadow=true;g.add(m)
 };
 if(i===0){
  for(let j=-3;j<=3;j++){
   let a=j*.32;
   part(j%2?0xffc298:0xff977f,.205*sin(a),.185*cos(a),-.079*cos(a),.1,.32,.141,-a,-.55)
  }
  part(0xffedd6,0,-.077,.118,.3,.09,.17);part(0xfffbf0,0,.078,.206,.12,.12,.12)
 }else if(i===1){
  for(let j=-2;j<=2;j++){let a=j*.28;part([0x158957,0x1b9a70,0x2dba74,0x188349,0x2ea460][j+2],.245*sin(a)*1.85,.13-.044*Math.abs(j),.06*(j%2),.145,.44,.13,-a*1.49,-.2)}
  part(0x584739,0,-.09,.14,.27,.126,.173)
 }else if(i===2){
  for(let j=0;j<2;j++){
   let k=j?.56:1,x=j?-.26:.123;
   part(0xffe8b5,x,.18*k-.12,.02,.175*k,.35*k,.162*k,.086);
   part(0xffb550,x,.44*k-.147,-.02,.38*k,.13*k,.365*k);
   part(j?0xff9039:0xca5526,x,.45*k-.08,-.02,.38*k,.269*k,.36*k)
   for(let w of [-.16,.04,.21])part(0xffedb4,x+w*k,.45*k-.08+(.24-Math.abs(w)*.35)*k,.1*k,.051*k,.044*k,.052*k)
  }
 }else{
  for(let j=0;j<7;j++){let a=j*.42;part(j%2?0xffb57c:0xff6539,.256*cos(a),.294*sin(a)+.03,0,.192-.014*j,.231-.012*j,.171-.01*j,a)}
  part(0x39242a,.372,.11,.133,.043,.057,.043);
  for(let j of [-1,1])part(0xff5132,-.306,-.015,j*.07,.079,.17,.059,.35,j*.49)
 }
 return g;
}
const circle=new T.CircleGeometry(1,40),edge=new T.RingGeometry(.955,1,48);
function floor(mat,y=.08,geometry=circle){
 let m=new T.Mesh(geometry,mat);m.rotation.x=-PI/2;m.position.y=y;return m
}
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide});
const shade=flat(0x482515,.19);
const blob=size=>{let m=floor(shade,.086);m.scale.set(size,size*.73,1);return m};
const dotGeo=new T.OctahedronGeometry(.086,0);
const palette=[0xffe38a,0xfff9d3,0xffa340,0xa4ffe6,0xff6777].map(c=>flat(c));
const icons=new Map();
export function createView(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,7,-7,.1,95);
 const hemi=new T.HemisphereLight(0xfffbef,0xffe2be,1.93),sun=new T.DirectionalLight(0xfff0d5,2.14);
 sun.position.set(-6,13,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:12,bottom:-12,near:.5,far:32});
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;sun.shadow.radius=3;
 const warm=new T.PointLight(0xffa44a,0,8,1.62),lamp=new T.PointLight(0xffd295,0,7,1.52),gate=new T.PointLight(0xff9740,0,5.7,1.55);
 warm.position.set(-.1,2.64,-1.82);gate.position.set(4.41,2.56,-1.71);
 scene.add(sun,hemi,warm,lamp,gate);
 const world=island(scene);
 const chef=makeActor('chef'),shadow=blob(.64),halo=floor(flat(0xfffbda,.97),.092,edge);
 halo.scale.set(.86,.77,1);scene.add(chef,shadow,halo);
 const aim=floor(flat(0xffffff,.86),.09,edge);scene.add(aim);
 const slash=floor(flat(0xfff7b6,.84),.66,new T.RingGeometry(1.14,1.29,24,1,-2.64,2.21));scene.add(slash);
 let width,height,zoom,cx=0,cz=0,night=0,yaw=0;
 const actors=new Map(),items=new Map(),sparks=[];
 function resize(){
   width=innerWidth;height=innerHeight;
   renderer.setPixelRatio(Math.min(devicePixelRatio, width<800?1.65:1.75));
   renderer.setSize(width,height,false);
   let a=width/height;
   zoom=a<.82?Math.min(22,Math.max(17.8,10.9/a)):Math.min(19.7,Math.max(14.85,23.25/a));
   if(height<500&&a>1)zoom=15.2;
   camera.top=zoom/2;camera.bottom=-zoom/2;camera.left=-zoom*a/2;camera.right=zoom*a/2;
   camera.updateProjectionMatrix()
 }
 resize();window.addEventListener('resize',resize);
 const project=(o,y=0)=>{v.set(o.x,y,o.z).project(camera);return{x:(v.x+1)*width*.5,y:(1-v.y)*height*.5}};
 function pick(x,y){
   ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},camera);
   ray.ray.intersectPlane(plane,v);return{x:v.x,z:v.z}
 }
 function burst(pos,kind=0,count=12){
   for(let i=0;i<count;i++){
    let m=new T.Mesh(dotGeo,palette[(kind+i%3)%5]);m.position.set(pos.x,.74,pos.z);
    let a=PI*2*i/count,w=1+Math.random()*1.37;
    sparks.push({m,vx:cos(a)*w,vz:sin(a)*w,vy:1.7+Math.random()*3.1,life:1});scene.add(m)
   }
 }
 function frame(game,t,dt,destination){
   const {p,s}=game;
   let dark=['night','lost'].includes(s.phase);
   night+=(Number(dark)-night)*(1-Math.exp(-dt*3.7));
   const reach=camera.right,limit=Math.max(0,11.17-reach);
   let centerX=Math.max(-limit,Math.min(limit,p.x)),centerZ=-.25;
   if(width/height<.82)centerZ=.56;
   cx+=(centerX-cx)*(1-Math.exp(-7*dt));cz+=(centerZ-cz)*(1-Math.exp(-6*dt));
   camera.position.set(cx,23.16,cz+20);camera.lookAt(cx,0,cz);camera.updateMatrixWorld();
   hemi.color.set(0xfffbef).lerp(tintB,night);hemi.groundColor.set(0xffe2be).lerp(tintC,night);hemi.intensity=1.93-night*.6;
   sun.color.set(0xfff0d5).lerp(tintD,night);sun.intensity=2.14-night*1.04;
   warm.intensity=night*(15+.7*sin(t*8));gate.intensity=night*6;
   let lit=s.tools.includes(2);lamp.intensity=night*(lit?13:3);lamp.distance=lit?7.8:4.7;lamp.position.set(p.x,2.12,p.z+.32);
   world(t,night);
   chef.position.set(p.x,.074,p.z);
   shadow.position.set(p.x,.087,p.z);halo.position.set(p.x,.09,p.z);
   yaw+=Math.atan2(sin(p.dir-yaw),cos(p.dir-yaw))*(1-Math.exp(-dt*(p.attack?38:20)));
   chef.rotation.y=yaw;
   chef.userData.pose(t,p.speed,p.attack?1-p.attack/.26:0,p.inv>.5?.25+.25*sin(t*35):0,p.dash/.17,{pan:s.tools.includes(0),lamp:lit,basket:s.tools.includes(1)});
   aim.visible=!!destination;if(destination){aim.position.set(destination.x,.09,destination.z);aim.scale.setScalar(.29+.053*sin(t*9))}
   slash.visible=p.attack>0;if(slash.visible){
     slash.position.set(p.x,.7,p.z);slash.rotation.set(-PI/2,p.dir-.84+p.attack*6,0,'YXZ');
     slash.scale.setScalar((1.6-p.attack*2)*(s.tools.includes(0)?1:1.6));slash.material.opacity=p.attack/.26
   }
   for(let [m,a] of actors)if(!game.mobs.includes(m)){scene.remove(a.root);a.model.children[0].children[0].material.dispose();a.warn.material.dispose();a.charge.material.dispose();actors.delete(m)}
   for(let m of game.mobs){
     if(!actors.has(m)){
       let root=new T.Group(),model=makeActor(m.kind),warn=floor(flat(0xff3925,.32),.106),charge=floor(flat(0xffedbd,.96),.11,edge);
       root.add(model,blob(m.r),warn,charge);scene.add(root);actors.set(m,{root,model,warn,charge})
     }
     let {root,model,warn,charge}=actors.get(m),boss=m.kind==='boss';root.position.set(m.x,0,m.z);
     model.position.y=.065+Math.max(0,m.born-.12)*1.8;
     model.scale.setScalar(Math.min(1,1.2-m.born));
     model.rotation.y=m.dir;model.userData.pose(t,m.warn||m.rest?0:1,m.warn?1-m.warn/(boss?.85:.52):0,m.hit/.14,0);
     warn.visible=charge.visible=m.warn>0;warn.scale.setScalar(boss?2.34:1.32);
     charge.scale.setScalar((boss?2.34:1.32)*(1-m.warn/(boss?.85:.52)))
   }
   let things=dark?game.drops:s.forage;
   for(let [q,g] of items)if(!things.includes(q)){scene.remove(g);items.delete(q)}
   for(let q of things){
     if(!items.has(q)){
       if(!icons.has(q.type))icons.set(q.type,pickup(q.type));
       let group=new T.Group(),model=icons.get(q.type).clone();group.add(model,blob(.48));
       for(let j=0;j<3;j++)group.add(new T.Mesh(dotGeo,palette[j%2]));
       scene.add(group);items.set(q,group)
     }
     let g=items.get(q),a=t*2.73+q.x;g.position.set(q.x,0,q.z);g.children[0].position.y=.52+.075*sin(a);
     g.children[0].rotation.y=.28*sin(a*.76);g.children[0].rotation.x=-.32;
     for(let j=0;j<3;j++){let m=g.children[j+2];m.position.set(.53*cos(2.1*j+a*.57),.89+.21*sin(a+j*3.3),.43*sin(2.1*j+a*.57));m.scale.setScalar(.56+.52*sin(a*1.7+j*1.84));m.scale.y*=1.77}
   }
   for(let i=sparks.length-1;i>=0;i--){let f=sparks[i];f.life-=dt*1.62;
     f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;f.m.position.y+=f.vy*dt;f.vy-=dt*12;
     f.m.scale.setScalar(1.71*Math.max(0,f.life));f.m.rotation.x+=dt*12;
     if(f.life<=0){scene.remove(f.m);sparks.splice(i,1)}
   }
   renderer.render(scene,camera)
 }
 const tintB=new T.Color(0x99baff),tintC=new T.Color(0x8261a8),tintD=new T.Color(0x7caaff);
 return {frame,burst,pick,project}
}
