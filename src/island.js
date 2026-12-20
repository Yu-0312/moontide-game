import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {makeStall} from './stall.js';
import {makeActor} from './actors.js';

const {PI,cos,sin}=Math;
export function island(scene){
 let seed=37;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const sea=new T.ShaderMaterial({uniforms:{t:{value:0},night:{value:0}},
 vertexShader:'varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v; uniform float t,night;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.27,71.33)))*4375.44);}
 void main(){
 vec2 p=v;
 float d=length(p/vec2(10.,7.45))+.01*sin(3.*p.y+p.x)+.009*sin(4.*p.x-p.y);
 float a=sin(p.y*3.4+sin(p.x*1.4+t)+1.3*t)+.33*sin(p.x*6.+p.y*7.-t);
 float r=d+.017*a;
 vec3 c=mix(vec3(.009,.34,.58),vec3(.015,.65,.68),clamp((1.66-r)*1.8,0.,1.));
 c=mix(c,vec3(.29,.88,.72),1.-smoothstep(1.03,1.21,r));
 float fr=fract((r-1.)*6.6+.35*t);
 float foam=(1.-smoothstep(.0,.09,fr))*smoothstep(1.012,1.06,r)*(1.-smoothstep(1.06,1.23,r))*.65;
 float wave=sin(2.8*p.x+.86*t)+sin(3.7*p.y+1.23*t+sin(2.*p.x+t));
 c+=(.012*wave+.022*a);
 vec2 cell=p*vec2(1.05,3.1)+vec2(.09*sin(t+p.y),sin(.43*p.x+t)*.13);
 vec2 u=fract(cell)-.5;float h=hash(floor(cell));
 float light=(1.-smoothstep(.043,.084,abs(u.y)))*(1.-smoothstep(.025,.18,abs(u.x)))*smoothstep(.61,.98,h)*(.58+.4*sin(1.8*t+17.*h));
 c=mix(c,vec3(.8,1.,1.),max(foam,light));
 c=mix(c,vec3(.84,1.,.95),1.-smoothstep(1.004,1.05,r));
 c=mix(c,c*vec3(.1,.13,.305)+vec3(.004,.008,.046)+light*.16,night);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
 const ocean=new T.Mesh(new T.PlaneGeometry(150,150),sea);
 ocean.rotation.x=-PI/2;ocean.position.y=-.59;scene.add(ocean);
 const batch=new Map(), util=new T.Object3D(), tint=new T.Color();
 const shapes={
  ball:new T.SphereGeometry(1,12,8),peb:new T.DodecahedronGeometry(1,0),box:new RoundedBoxGeometry(1,1,1,1,.085),
  post:new T.CylinderGeometry(1,1,1,12),pot:new T.CylinderGeometry(1,.75,1,12),
  leaf:new T.SphereGeometry(1,8,5),ring:new T.TorusGeometry(1,.13,7,20),cone:new T.ConeGeometry(1,1,12),plank:new T.BoxGeometry()
 };
 function add(type,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,cast=true){
   let k=type+(cast?'':'_');if(!batch.has(k))batch.set(k,{g:shapes[type],items:[],cast});
   util.position.set(x,y,z);util.scale.set(w,h,d);util.rotation.set(rx,ry,rz,'YXZ');util.updateMatrix();
   batch.get(k).items.push([util.matrix.clone(),tint.set(c).clone()]);
 }
 function mound(rx,rz,tier,color,noise){
   let N=132,verts=[],idx=[],cols=[],mat=new T.MeshLambertMaterial({vertexColors:true});
   for(let k=0;k<tier.length;k++)for(let i=0;i<N;i++){
     let a=i/N*2*PI,w=1+noise*(.4*sin(8*a)+.4*cos(11*a)+.25*sin(17*a));
     let [r,y,b]=tier[k];verts.push(rx*cos(a)*r*w,y,rz*sin(a)*r*w);
     let cl=new T.Color(color).multiplyScalar(b*(1+.013*cos(a*11)));cols.push(cl.r,cl.g,cl.b);
     if(k){let j=i+k*N,l=(i+1)%N+k*N;idx.push(j-N,l-N,j,l-N,l,j)}
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
   let m=new T.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m
 }
 mound(10.2,7.65,[[0,-.016,1],[.9,-.016,1],[.953,-.05,.98],[.988,-.18,.87],[1,-.47,.75],[1,-.86,.66]],0xffd98b,.024);
 mound(9.0,6.1,[[0,0,1],[.68,0,1],[.95,-.005,1],[1,-.042,.81]],0xb8d959,.055).position.z=-.34;
 // Stepping stones lead to the stove, the bell, and the pantry.
 const wood=0x995333,cedar=0xce7941,cream=0xfff5cf,teal=0x177a79,orange=0xff603c;
 for(let [x,z,s,a] of [[0,-.8,1.24,0],[.15,.27,1,.25],[-.36,1.3,.83,-.5],[.09,2.35,.74,.12],[-.3,3.14,.61,.3],[-.08,4.14,.8,.17],[0,5,.57,-.04],[-1.6,-.58,.62,.22],[-2.7,-.34,.72,-.13],[-3.8,-.63,.66,.32],[1.72,-.64,.56,-.36],[2.78,-.46,.62,.31],[3.88,-.7,.55,-.1]]){
   add('ball',0xdda969,x,.013,z,s,.042,s*.59,0,a,0,false);add('ball',0xffde97,x,.037,z,s*.96,.04,s*.56,0,a,0,false)
 }
 for(let i=0;i<475;i++){
  let a=rand()*2*PI,r=Math.sqrt(rand()),x=r*9.95*cos(a),z=r*7.47*sin(a);
  let green=Math.hypot(x/8.94,(z+.34)/6.03)<.99;
  if(green&&Math.abs(x)<1&&z<5)continue;
  let q=rand()*.08+.032;
  if(r<.966)add('leaf',green?(rand()<.56?0x92bf43:0xd4e971):(rand()<.6?0xefba73:0xffecb9),x,green?.008:-.011,z,q,.014,q*.62,0,rand(),0,false);
  if(green&&rand()<.25)for(let h=-1;h<=1;h++)add('leaf',rand()>.5?0x71ae3e:0xa0c636,x+h*.055,.046,z+.025*h,.027,.072+rand()*.04,.021,0,0,-h*.52,false)
 }
 function shrub(x,z,size,c=0x279b65){
  for(let i=0;i<7;i++){
   let a=2*PI*i/7,r=size*(.28+rand()*.17);
   add('ball',i%2===0?c:0x56b94e,x+sin(a)*size*.49,r*.67-.08,z+cos(a)*size*.49,r,r*1.15,r)
  }
  add('ball',0x84c940,x,size*.38,z,size*.58,size*.54,size*.58)
 }
 function flower(x,z,c,r=.115){
  add('post',0x498942,x,.105,z,.018,.24,.018);
  for(let i=0;i<5;i++)add('leaf',c,x+sin(PI*.4*i)*r,.24,z+cos(PI*.4*i)*r,r*.76,.058,r*.76);
  add('ball',0xffbb21,x,.282,z,r*.76,.06,r*.76)
 }
 function tree(x,z,r,kind=0){
  add('pot',wood,x,.9*r,z,.19*r,2*r,.2*r,0,0,.08);
  for(let m of [-1,1])add('post',wood,x+m*.24*r,1.55*r,z,.105*r,.89*r,.115*r,0,0,-m*.61);
  let colors=kind?[0xe67e50,0xffb13f,0xffcb45]:[0x168c67,0x41b751,0x8bd243];
  for(let j=0;j<3;j++)for(let i=0;i<6-j;i++){
   let a=i*2*PI/(6-j)+j*1.46,q=(.74-.14*j)*r;
   add('ball',colors[j],x+sin(a)*q,(1.83+j*.46+rand()*.13)*r,z+cos(a)*q,.77*r,(.79-j*.04)*r,.77*r)
  }
  for(let i=0;i<7;i++){
   let a=rand()*2*PI;
   add('ball',kind?0xff6040:0xff9135,x+sin(a)*r*1.19,r*(2.1+.54*rand()),z+cos(a)*r*1.19,.134*r)
  }
  shrub(x,z,r*.97)
 }
 for(let [x,z,r,k] of [[-8,-2.58,1.08],[-6.45,-4.4,1.22],[-4.68,-5.42,.86,1],[8.14,-2.4,.97],[6.67,-4.53,1.24],[4.65,-5.6,.85]])tree(x,z,r,k);
 for(let [x,z,r] of [[-7.68,-.9,1.05],[-6,-2.62,.79],[7.45,-.94,1],[6.23,-2.68,.8],[-3.46,-3.8,.83],[3.38,-3.72,.84],[-7.83,2.16,.68],[7.6,2.38,.75],[-6.79,3.56,.71],[6.33,4.25,.63],[5.55,4.8,.64],[-1.35,5.5,.56],[1.67,5.51,.45]])shrub(x,z,r);
 for(let [x,z] of [[-5.84,-1.69],[-7.52,-.21],[7.17,-.45],[5.84,-1.87],[4.43,3.22],[-6.25,2.95],[-4.13,3.87],[-2.2,5.01],[2.05,4.88],[-2.8,1.34],[2.8,1.56]]){
   for(let i=0;i<4;i++)flower(x+rand()*.81-.4,z+.59*rand(),i%2===0?cream:rand()>.5?0xff785b:0xffcd39,.077+.047*rand())
 }
 for(let i=0;i<28;i++){
   let a=rand()*6.28,r=1.07+rand()*.26,x=10.28*r*cos(a),z=7.58*r*sin(a);
   if(Math.abs(x+4.38)<2&&z>0)continue;
   for(let j=0;j<3;j++){
     let q=.2+rand()*.72;
     add('peb',[0x6d9a9a,0x8db0a8,0x719497][j],x+rand(),-.76,z+rand(),q,q*.87,q*.81,0,rand(),.1);
   }
 }
 // Pier planks, brass bolts and mooring bollards.
 for(let i=0;i<11;i++){
   let z=5.18+i*.47;
   add('box',i%2?0xc67b42:0xe39a54,-4.36,.043,z,2.54+rand()*.14,.18,.44,0,(rand()-.5)*.028);
   for(let x of [-5.42,-3.3])add('post',wood,x,.144,z,.043,.02,.043);
 }
 for(let i=0;i<3;i++)for(let x of [-5.64,-3.1]){
   let z=5.42+2*i;add('post',wood,x,-.1,z,.17,1.18,.17);add('post',0xffc681,x,.51,z,.175,.06,.175);
   for(let j=0;j<3;j++)add('post',0xeec082,x,.26+j*.063,z,.19,.051,.19);
 }
 for(let i=0;i<12;i++){
   let a=rand()*PI,x=9.35*cos(a),z=6.89*sin(a);
   if(Math.abs(x+4.2)<1.7||i%3===0)continue;
   for(let j=0;j<5;j++){let b=j*PI*.4;
    add('leaf',i%2?0xff7455:0xffa551,x+.115*sin(b),.018,z+.115*cos(b),.075,.047,.16,0,b)
   }
 }
 // Wooden deck, stool, bistro table.
 for(let x=-3.12;x<3.22;x+=.49)add('box',x<0?0xbc6937:cedar,x,.016,-3.87,.465,.14,4.62);
 for(let [x,z] of [[2.21,-1.89],[3.25,-2.35]]){
   for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)add('post',wood,x+.21*i,.25,z+.22*j,.065,.49,.065);
   add('post',0xa64929,x,.46,z,.415,.15,.415);add('post',0xf0894a,x,.55,z,.405,.065,.405)
 }
 const stall=makeStall();stall.position.set(0,.08,-4.05);scene.add(stall);
 const bunny=makeActor('guest');bunny.position.set(2.22,.054,-1.87);bunny.rotation.y=-1.08;scene.add(bunny);
 // Bell gate on the right, maritime pantry on the left.
 for(let x of [3.62,5.28]){
   add('box',wood,x,1.07,-2.34,.19,2.16,.19);
   add('box',teal,x,.24,-2.34,.27,.42,.26);
   add('ball',0xffc746,x,2.29,-2.34,.14);
 }
 add('box',0xdf4930,4.45,2.11,-2.34,2.22,.26,.5);
 add('box',0x294953,4.45,2.25,-2.34,2.32,.1,.59);
 add('post',wood,4.45,1.79,-2.33,.053,.64,.053);
 add('ball',0xffb621,4.45,1.48,-2.34,.393,.425,.393);
 add('pot',0xffb320,4.45,1.34,-2.34,.32,.43,.32,PI);
 add('post',0xffce46,4.45,1.12,-2.34,.495,.13,.495);
 add('ball',0x914523,4.45,.982,-2.34,.144);
 add('post',0xff6534,4.45,.737,-2.34,.035,.41,.035);
 add('cone',orange,4.45,.54,-2.34,.121,.26,.121);
 for(let i=0;i<4;i++)add('box',i%2?cedar:0xe19148,-4.45,.155+.256*i,-2.32,1.69,.244,1.17);
 add('box',teal,-4.45,1.098,-2.32,1.8,.18,1.28);
 for(let x of [-5.08,-3.82])add('box',0x234f56,x,.625,-2.32,.15,1.19,1.31);
 add('box',0xffb932,-4.45,.94,-1.654,.34,.36,.09);add('ball',wood,-4.45,.968,-1.598,.058);
 // Hand-painted pennants.
 for(let side of [-1,1]){
   for(let i=0;i<=12;i++){
     let f=i/12,x=side*(2.74+4.42*f),y=3.05-.8*sin(PI*f)-.31*f,z=-3.38+.1*f;
     let a=-side*(.18*PI*cos(PI*f)+.071);
     add('post',0x76473b,x,y,z,.016,.396,.016,0,0,a-PI/2);
     if(i%2===1)add('cone',[cream,orange,0xffc03e,0x109995][(i-1)/2%4],x,y-.23,z,.19,.44,.073,PI,.2*i,a)
   }
 }
 const mat=new T.MeshLambertMaterial();
 for(let {g,items,cast} of batch.values()){
   let inst=new T.InstancedMesh(g,mat,items.length);items.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)});
   inst.receiveShadow=true;inst.castShadow=cast;scene.add(inst)
 }
 return function(t,night){
   sea.uniforms.t.value=t;sea.uniforms.night.value=night;stall.userData.tick(t,night);bunny.userData.pose(t,0,0,0,0);bunny.visible=night<.58
 }
}
