import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Units are metres. +Z is the counter, with the stove at its centre.
export function makeStall() {
  const stall = new THREE.Group();
  stall.name = 'Moon harbour • noodle shop';
  const {PI, sin, cos} = Math, V = THREE.Vector3;
  const ink=0x352637, dark=0x653831, pine=0x95502e, wood=0xb86739, cedar=0xd68445,
    warm=0xe79c5a, gold=0xffba42, blue=0x154a53, sea=0x188384, mint=0x47b9a4,
    cream=0xffefbd, white=0xfffae4, pink=0xff805f, coral=0xf84434;
  const lit = new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.84});
  const paper = new THREE.MeshStandardMaterial({vertexColors:true, emissive:0xff822d});
  const batches = new Map();
  let frame = new THREE.Matrix4();
  const local = (x,y,z,rx,ry,rz,fn)=>{
    const prev=frame;
    frame=prev.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));
    fn();
    frame=prev;
  };
  // Bake all rigid parts once, preserving smooth normals and linear-space colours.
  function part(g, color, x=0,y=0,z=0, material=lit) {
    if(!batches.has(material)) batches.set(material,{pos:[],norm:[],col:[],idx:[]});
    const {pos,norm,col,idx}=batches.get(material), offset=pos.length/3;
    g.translate(x,y,z).applyMatrix4(frame);
    const c = new THREE.Color(color);
    const p=g.attributes.position, n=g.attributes.normal;
    for (let j=0;j<p.count;j++) {
      pos.push(p.getX(j),p.getY(j),p.getZ(j));
      norm.push(n.getX(j),n.getY(j),n.getZ(j));
      col.push(c.r,c.g,c.b);
    }
    for(let i=0;i<(g.index?g.index.count:p.count);i++) idx.push(offset+(g.index?g.index.getX(i):i));
    g.dispose();
  }
  function box(c,x,y,z,w,h,d,r=0) {
    part(r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),c,x,y,z);
  }
  function bead(c,x,y,z,w,h=w,d=w,m=lit,n=12) {
    part(new THREE.SphereGeometry(1,n,8).scale(w,h,d),c,x,y,z,m);
  }
  function drum(c,x,y,z,r,h,b=r,m=lit,n=16) {
    part(new THREE.CylinderGeometry(r,b,h,n),c,x,y,z,m);
  }
  function ring(c,x,y,z,r,t) {
    part(new THREE.TorusGeometry(r,t,6,24).rotateX(-PI/2),c,x,y,z);
  }
  function rod(c,a,b,r) {
    const mid=a.clone().lerp(b,.5), v=b.clone().sub(a);
    part(new THREE.CylinderGeometry(r,r,v.length(),8).applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize())),c,mid.x,mid.y,mid.z);
  }
  function line(c,points,r) {
    const spline=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    part(new THREE.TubeGeometry(spline,16,r,6),c);
  }
  // Floorboards, rear wall and recessed shelves.
  box(dark,0,.095,0,5.65,.19,3.15,.04);
  for(let i=-4;i<=4;i++) box(i%2?wood:pine,0,.2,i*.34,5.7,.08,.33);
  for(let i=-7;i<=7;i++) box(i%2?blue:0x1a6066,i*.353,1.79,-1.35,.35,3.2,.16);
  for(const y of [.85,1.74,2.58]) box(wood,0,y,-1.04,5.1,.105,.51,.025);
  for(let i=-5;i<=5;i++) {
    const h=.22+(i%3+2)*.077;
    drum([cream,coral,mint,cedar][(i+5)%4],i*.42,1.79+h/2,-.93,.16,h,.138);
    drum(dark,i*.42,1.81+h,-.93,.17,.05);
  }
  for(const s of [-1,1]) {
    for(const z of [-1.32,1.12]) {
      const top=z>0?2.98:3.65;
      box(pine,s*2.65,top/2,z,.235,top,.24,.034);
      box(dark,s*2.65,.17,z,.29,.34,.31,.032);
      for(const y of [.36,top-.26]) box(warm,s*2.65,y,z,.27,.085,.28,.017);
    }
    box(wood,s*2.62,.58,-.1,.2,.76,2.46,.036);
    box(cedar,s*2.62,.97,-.1,.28,.14,2.51,.032);
    box(dark,s*2.63,2.86,1.12,.52,.13,.42,.024);
    local(s*2.64,3.18,-.08,.235,0,0,()=>box(wood,0,0,0,.19,.15,3.26,.024));
    local(s*2.31,2.58,1.10,0,0,-s*.82,()=>box(wood,0,0,0,.94,.17,.145,.018));
  }
  box(wood,0,2.835,1.08,5.74,.17,.23,.02);
  box(dark,0,3.535,-1.27,5.74,.22,.23,.02);

  // Bent canvas: each panel carries a shallow transverse billow between the seams.
  const count=11, pitch=6.1/count;
  for(let stripe=0;stripe<count;stripe++) {
    const c=stripe%2?cream:coral, pos=[],ids=[];
    const rows=[
      [-1.68,3.72],[-1.60,3.78],[-1.42,3.78],[-.91,3.70],[-.31,3.59],
      [.40,3.43],[1.04,3.24],[1.44,3.095],[1.61,3.00],[1.68,2.91],
      [1.695,2.795],[1.70,2.76],[1.705,2.73],[1.694,2.70]
    ];
    for(let j=0;j<rows.length;j++) for(let i=0;i<=10;i++) {
      const u=i/10, wave=sin(PI*u), scallop=Math.sqrt(1-(2*u-1)**2);
      let [z,y]=rows[j];
      const bend=Math.min(1,Math.max(0,(j-7)/3));
      pos.push((stripe+u-count/2)*pitch,
               y+.039*wave*(1-bend)-Math.max(0,j-10)*.064*scallop,
               z+.034*wave*bend);
      const k=j*11+i;
      if(i&&j) ids.push(k-12,k-1,k, k-12,k,k-11);
    }
    const sheet=new THREE.BufferGeometry();
    sheet.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    sheet.setIndex(ids);
    sheet.computeVertexNormals();
    part(sheet,c);
    const seam=[];
    for(let n=0;n<=10;n++) seam.push([pos[3*(n+143)],pos[3*(n+143)+1],pos[3*(n+143)+2]]);
    line(stripe%2?0xf2c578:0xc9312c,seam,.016);
  }
  // Slender wooden rails below the sail and round pegs on the ends.
  rod(dark,new V(-3.04,2.91,1.49),new V(3.04,2.91,1.49),.073);
  for(const s of [-1,1]) bead(gold,s*3.04,2.91,1.49,.081);

  // A hand-painted bowl crest framed in brass, tilted up to face the harbour.
  for(const x of [-.5,.5]) box(pine,x,3.62,.17,.10,.40,.14,.02);
  local(0,3.78,.26,-.91,0,0,()=>{
    function seal(c,w,h,z,d) {
      part(new THREE.CylinderGeometry(1,1,d,48).rotateX(PI/2).scale(w,h,1),c,0,0,z);
    }
    seal(dark,1.06,.705,0,.19);
    seal(gold,1.04,.69,.106,.10);
    seal(cream,1.005,.655,.158,.036);
    seal(blue,.945,.61,.182,.028);
    // Noodle bowl with twin chopsticks, steam curls and stars.
    const shape=new THREE.Shape();
    shape.moveTo(-.477,.012); shape.bezierCurveTo(-.44,-.28,-.20,-.375,0,-.375);
    shape.bezierCurveTo(.20,-.375,.44,-.28,.477,.012); shape.closePath();
    part(new THREE.ExtrudeGeometry(shape,{depth:.035,bevelThickness:.013,bevelSize:.012,bevelSegments:2,curveSegments:10}),white,0,0,.22);
    box(cream,0,-.382,.241,.41,.082,.06,.035);
    box(gold,0,.018,.263,1.055,.08,.07,.035);
    box(coral,0,-.106,.269,.878,.061,.033,.016);
    for(const x of [-.40,-.19]) rod(warm,new V(x,.024,.216),new V(x-.24,.417,.217),.026);
    for(const x of [-.068,.103,.274]) {
      const h=x>.20?.135:.196;
      line(cream,[[x,.115,.23],[x+.027,.15+h*.15,.23],[x-.018,.13+h*.76,.23],[x+.007,.138+h,.23]],.023);
    }
    for (const [x,y] of [[-.70,-.107],[.66,.109]]) {
      bead(gold,x,y,.22,.111,.035,.027);
      bead(gold,x,y,.22,.034,.123,.027);
    }
  });

  // Honey-coloured paper lanterns with painted ribs and hanging red tassels.
  for(const s of [-1,1]) {
    const x=s*2.614, z=1.69;
    drum(dark,x,2.48,z,.027,.36);
    bead(0xffaf4d,x,2.046,z,.272,.386,.272,paper,18);
    for(let i=-3;i<=3;i++) {
      const r=.27*Math.sqrt(1-(.086*i/.386)**2);
      ring(i===0?0xb93822:0xe3712a,x,2.046+i*.086,z,r,.013);
    }
    for(const y of [1.711,2.381]) drum(dark,x,y,z,.163,.083);
    drum(gold,x,1.636,z,.073,.072);
    drum(coral,x,1.515,z,.047,.19,.089);
  }

  // Stained front panels, broad worktop and brass fittings.
  box(blue,0,.53,1.22,5.54,.92,.81,.037);
  for(let i=-8;i<=8;i++) box(i%2?sea:0x227974,i*.302,.502,1.644,.286,.74,.074,.01);
  for(const y of [.121,.846]) box(wood,0,y,1.673,5.53,.128,.11,.02);
  for(const x of [-2.61,-.84,.84,2.61]) {
    box(pine,x,.477,1.69,.149,.83,.104,.016);
    for(const y of [.188,.765]) bead(gold,x,y,1.75,.037,.037,.017);
  }
  box(dark,0,.91,1.251,5.76,.141,1.095,.033);
  box(warm,0,1.003,1.259,5.816,.153,1.137,.045);
  box(cedar,0,.971,1.821,5.66,.047,.024);
  box(blue,0,1.15,1.379,1.281,.15,.92,.056);
  drum(coral,0,1.263,1.399,.436,.104,.473,paper);
  drum(blue,0,1.453,1.399,.504,.374,.361,lit,24);
  ring(mint,0,1.616,1.399,.49,.032);
  ring(ink,0,1.650,1.399,.49,.034);
  drum(0xf57927,0,1.651,1.399,.455,.025,.445,lit,24);
  for(const s of [-1,1]) box(dark,s*.55,1.539,1.399,.276,.082,.146,.04);
  for(const [x,z,c] of [[.17,.19,cream],[-.19,-.056,0x76b530],[-.15,.204,cream],[.108,-.165,coral],[.21,-.083,0x77c739]]) {
    bead(c,x,1.667,1.4+z,.099,.052,.081);
  }
  rod(cedar,new V(-.205,1.652,1.476),new V(-.662,2.069,1.354),.038);

  // Left chalkboard specials; right place settings and condiments.
  local(-1.86,1.532,1.345,-.28,.175,0,()=>{
    box(wood,0,0,0,.778,.977,.095,.043);
    box(blue,0,0,.048,.659,.849,.046,.021);
    bead(pink,-.119,.221,.082,.118,.062,.013);
    local(-.241,.221,.082,0,0,PI/4,()=>box(pink,0,0,0,.079,.079,.025));
    for(let i=0;i<3;i++) {
      box(cream,-.065,.006-.136*i,.079,.355-.064*(i%2),.036,.021,.01);
      box(gold,.197,.006-.136*i,.079,.085,.037,.021,.01);
    }
  });
  for(const x of [-1.186,-.997,1.336]) {
    const h=x< -1?.288:.377;
    drum(x<0?coral:cream,x,1.080+h/2,1.316,.079,h,.103);
    drum(x<0?gold:dark,x,1.111+h,1.316,.046,.097,.069);
  }
  for(const x of [.94,1.874,2.26]) {
    const size=x<1?.93:.81;
    const count=x<1?3:1;
    for(let i=0;i<count;i++){
      const y=1.079+i*.09;
      drum(white,x,y+.105,1.438,.224*size,.209,.115*size);
      ring(sea,x,y+.207,1.438,.222*size,.015);
      drum(x>1?0xc75827:cream,x,y+.21,1.438,.198*size,.012);
    }
  }
  for(const x of [2.552,2.618]) rod(pine,new V(x,1.10,1.294),new V(x,1.10,1.756),.018);

  for (const [m,{pos,norm,col,idx}] of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setIndex(idx);
    const mesh=new THREE.Mesh(g,m);
    mesh.castShadow=mesh.receiveShadow=true;
    stall.add(mesh);
  }
  batches.clear();
  const puffGeo=new THREE.SphereGeometry(1,10,6);
  const steam=Array.from({length:5},()=>{
    const mesh=new THREE.Mesh(puffGeo,new THREE.MeshBasicMaterial({
      color:0xfff9dd,transparent:true,depthWrite:false
    }));
    stall.add(mesh);
    return mesh;
  });
  stall.userData.tick=(t,night=0)=>{
    paper.emissiveIntensity=.52+night*.84+.052*sin(4*t);
    for(let i=0;i<steam.length;i++){
      const cloud=steam[i], progress=(t*.7+i*.20)%1;
      const r=.055+.101*progress;
      cloud.scale.set(r,r*1.16,r);
      cloud.position.set(.132*sin(i*1.83+progress*4)+.141*progress,
                         1.7+.80*progress,1.538+.085*cos(i*1.333+progress*4));
      cloud.material.opacity=.62*sin(progress*PI);
    }
  };
  stall.userData.tick(0,0);
  return stall;
}
