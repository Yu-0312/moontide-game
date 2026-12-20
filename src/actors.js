import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Dimensions are in world units, with the soles on y=0. Each independently
// moving piece shares its geometry across all instances of this species.
const PI = Math.PI, { sin, cos, abs } = Math;
const ink = 0x34223a, milk = 0xfff3dc, peach = 0xff9382, cream = 0xfffbef;
const jade = 0x167880, red = 0xee403b, gold = 0xffbd39, copper = 0xb85c27;
const shapes = new Map();
const glow = new THREE.MeshStandardMaterial({color: 0xffdb77, emissive: 0xff950d, emissiveIntensity: 1.6});

function sculpt(key, build) {
  if (shapes.has(key)) return shapes.get(key);
  const components = [];
  function stamp(g, c, x, y, z, roll, pitch, yaw) {
    const color = new THREE.Color(c);
    const rgb = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
    for (let i=0; i<rgb.count; ++i) rgb.setXYZ(i, color.r, color.g, color.b);
    g.deleteAttribute('uv');
    g.setAttribute('color', rgb);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch,yaw,roll,'YXZ')));
    g.translate(x,y,z);
    components.push(g);
  }
  function ball(c,x,y,z,a,b=a,d=a,roll=0,pitch=0,yaw=0) {
    const n = Math.max(a,b,d) > .23 ? 16 : 10;
    stamp(new THREE.SphereGeometry(1,n,n===16?12:7).scale(a,b,d),c,x,y,z,roll,pitch,yaw);
  }
  function drum(c,x,y,z,top,base,h,roll=0,pitch=0,yaw=0) {
    stamp(new THREE.CylinderGeometry(top,base,h,18),c,x,y,z,roll,pitch,yaw);
  }
  function ring(c,x,y,z,r,t,pitch=PI/2,yaw=0,roll=0) {
    stamp(new THREE.TorusGeometry(r,t,6,18),c,x,y,z,roll,pitch,yaw);
  }
  function cord(c,r,...points) {
    const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    stamp(new THREE.TubeGeometry(curve, points.length*3, r, 6),c,0,0,0,0,0,0);
  }
  build({ball,drum,ring,cord});
  const mesh = mergeGeometries(components);
  shapes.set(key,mesh);
  return mesh;
}

function face({ball,cord}, bunny=false) {
  for (const s of [-1,1]) {
    ball(ink,s*.189,.04,.412,.052,.082,.037,0,0,s*.31);
    ball(cream,s*.189+.012,.071,.445,.015);
    ball(peach,s*.318,-.041,.345,.072,.034,.022,0,0,s*.57);
    cord(ink,.012,[0,-.045,.464],[s*.049,-.078,.454],[s*.092,-.053,.443]);
    if (!bunny) for (const k of [-1,1]) {
      cord(ink,.009,[s*.406,-.051+.038*k,.293],[s*.564,-.059+.054*k,.27]);
    }
  }
  ball(bunny?0xbd575b:ink,0,-.018,.455,.039,.028,.021);
}

function chef(part, body) {
  part(body,'apron',0,.55,0,({ball,ring,cord})=>{
    ball(jade,0,0,0,.37,.405,.307);
    ball(0x19545e,0,-.18,0,.337,.218,.274);
    ball(0x38a2a1,0,-.1,.252,.16,.095,.048);
    for (const s of [-1,1]) {
      cord(0xf8b858,.034,[s*.245,.1,.22],[s*.203,.245,.17],[s*.193,.29,-.158],[s*.24,.08,-.206]);
      ball(gold,s*.223,.104,.23,.04);
    }
    ring(red,0,.257,0,.279,.084);
    ball(0xb82932,-.03,.246,.306,.098,.08,.082);
    ball(red,.045,.157,.32,.062,.122,.04,.5);
    ball(red,-.112,.18,.314,.063,.102,.044,-.66);
  });
  const feet = [-1,1].map(s=>part(body,'boot',s*.185,.238,0,({ball})=>{
    ball(milk,0,-.014,0,.129,.16,.135);
    ball(0x864128,0,-.114,.057,.15,.124,.19);
    ball(0x482c30,0,-.195,.058,.149,.044,.184);
  }));
  const tail = part(body,'tail',0,.4,-.21,({cord,ball})=>{
    cord(milk,.096,[0,0,0],[.16,.006,-.22],[.294,.147,-.343],[.27,.313,-.39]);
    ball(0xe59547,.26,.35,-.39,.101,.125,.102,.217);
  });
  const head = part(body,'face',0,1.149,.035,p=>{
    const {ball,drum,ring} = p;
    ball(milk,0,0,0,.548,.432,.45);
    for (const s of [-1,1]) {
      const patch = s===1 ? 0xf4a34d : milk;
      drum(patch,s*.396,.346,0,.056,.188,.345,-s*.35);
      ball(patch,s*.452,.494,0,.064,.073,.064);
      drum(peach,s*.407,.34,.074,.011,.116,.239,-s*.35,-.337);
    }
    face(p);
    // A fluted toque, tilted back to keep the eyes clear from above.
    drum(cream,0,.442,-.04,.312,.278,.234);
    ring(0xf9ca6b,0,.393,-.04,.299,.028);
    ball(cream,0,.625,-.04,.344,.159,.31);
    for(let j=0;j<6;j++) {
      const a = j*PI/3;
      ball(cream,.233*sin(a),.629+.024*cos(a),.201*cos(a)-.04,.19,.16,.175);
    }
    ball(cream,0,.711,-.047,.222,.16,.215);
  });
  const hands = [-1,1].map(s=>part(body,'paw',s*.309,.701,0,({ball})=>{
    ball(cream,0,-.043,.109,.15,.139,.208,0,.417);
    ball(milk,0,-.112,.295,.126,.126,.134);
  }));
  const pan = part(hands[0],'pan',0,-.11,.273,({ball,drum,ring})=>{
    drum(0x733425,0,0,.112,.041,.038,.431,0,PI/2);
    drum(gold,0,0,.29,.047,.047,.086,0,PI/2);
    drum(0xc77a25,0,0,.545,.299,.233,.124);
    drum(0x493c44,0,.062,.545,.28,.263,.009);
    ring(0xffd267,0,.062,.545,.295,.022);
    ball(0xefaa42,0,-.052,.545,.236,.025,.236);
  });
  const basket = part(hands[1],'basket',0,-.13,.325,({cord,drum,ring,ball})=>{
    drum(0xe4943c,0,-.224,.04,.24,.176,.293);
    for (let i=0;i<3;i++) ring(i===2?0xffcd63:0xab5c29,0,-.34+i*.13,.04,.187+i*.028,.018);
    cord(copper,.023,[-.219,-.11,.04],[-.164,.034,.04],[0,.077,.04],[.164,.034,.04],[.219,-.11,.04]);
    ball(0x854224,0,-.08,.04,.21,.017,.21);
  });
  const lamp = new THREE.Group();
  part(lamp,'lantern',0,0,0,({ring,drum})=>{
    ring(ink,0,-.043,0,.108,.021,0);
    for(const s of [-1,1]) {
      drum(0x327379,0,-.263+s*.125,0,.158,.158,.042);
      drum(ink,s*.129,-.263,0,.014,.014,.23);
    }
    drum(0x23505a,0,-.114,0,.071,.166,.078);
  });
  const flame = part(lamp,'lamp glow',0,-.26,0,({ball})=>ball(cream,0,0,0,.124,.146,.124));
  flame.material=glow;
  flame.castShadow=false;
  lamp.position.set(0,-.103,.34);

  return (t,v,a,h,d,opts)=>{
    const stride=sin(t*13), bob=abs(stride)*v;
    const swing=a<.2 ? -.35*sin(a*PI*2.5) : a<.59 ? -.35+2.13*(1-cos((a-.2)*PI/.39))/2 : .89*(1+cos((a-.59)*PI/.41));
    body.position.y=.012*(1+sin(3.4*t))+.079*bob+.05*d;
    body.rotation.set(.09*v+.32*d-.14*h, .074*stride*v+.38*swing, -.064*stride*v-.12*h);
    head.rotation.set(-.48+.027*sin(t*3.4)-d*.075,-.05*stride*v-.18*swing,.045*sin(t*2.4));
    tail.rotation.y=.51*sin(t*5.2);
    pan.visible=opts.pan!==false;
    basket.visible=!!opts.basket;
    lamp.visible=!!opts.lamp;
    const arm = hands[opts.basket?0:1];
    if(lamp.parent!==arm) arm.add(lamp);
    for(let i=0;i<2;i++) {
      const s=i*2-1;
      feet[i].rotation.x=s*.78*stride*v;
      feet[i].position.z=-s*.09*stride*v;
      feet[i].position.y=.24+.044*abs(stride)*v;
      hands[i].rotation.set(.08*s*stride*v-(i===0 ? .24*sin(PI*a):0),s*1.048+(i===0?swing:0),0,'YXZ');
    }
    pan.rotation.x=-.145-.5*sin(a*PI);
    basket.rotation.z=.106*v*stride;
    lamp.rotation.z=.112*sin(t*6.4);
  };
}

function guest(part,body) {
  part(body,'jacket',0,.798,0,({ball,ring})=>{
    ball(0x7980b7,0,0,0,.355,.352,.309);
    for(const s of [-1,1]) {
      ball(milk,s*.165,-.205,.244,.132,.129,.166);
      ball(peach,s*.165,-.211,.39,.066,.058,.025);
    }
    ring(gold,0,.195,0,.269,.077);
    ball(gold,-.255,.148,.218,.099,.079,.081);
    ball(gold,-.299,.056,.222,.062,.102,.047,-.42);
  });
  const head=part(body,'face',0,1.323,.056,p=>{
    p.ball(milk,0,0,0,.534,.417,.45);
    face(p,true);
  });
  const ears=[-1,1].map(s=>part(head,'ear',s*.205,.223,0,({ball})=>{
    ball(milk,0,.279,0,.134,.39,.113);
    ball(peach,0,.314,.068,.086,.273,.058);
  }));
  const cup=part(body,'tea',0,.874,.128,({ball,drum,ring})=>{
    drum(0x60b69d,0,-.059,.29,.15,.109,.235);
    ring(cream,0,.057,.29,.148,.014);
    ball(0x814425,0,.05,.29,.141,.018,.141);
    for(const s of [-1,1]) ball(milk,s*.21,-.057,.209,.129,.109,.176,0,0,-s*.68);
  });
  return t=>{
    const sip=Math.max(0,sin(t*1.57))**4;
    head.rotation.set(-.41+.137*sip,.176*sin(t*1.39),.075*sin(t*2.1));
    ears[0].rotation.z=.326+.104*cos(t*3.31);
    ears[1].rotation.z=-.247+.06*sin(t*3);
    cup.position.y=.862+.087*sip;
    cup.rotation.x=-.122*sip;
  };
}

function glower({ball,cord},z,y,open) {
  for(const s of [-1,1]) {
    ball(cream,s*.158,y,z,.105,.13,.086);
    ball(ink,s*.147,y,z+.066,.065,.086,.037);
    ball(cream,s*.147+.019,y+.029,z+.1,.016);
    ball(ink,s*.155,y+.102,z+.074,.118,.024,.024,.354*s);
  }
  if(open) {
    ball(ink,0,y-.095,z+.034,.071,.057,.035);
    ball(peach,0,y-.119,z+.059,.043,.022,.014);
  } else cord(ink,.012,[-.067,y-.114,z+.064],[0,y-.076,z+.073],[.067,y-.114,z+.064]);
}

function crab(part,body,boss) {
  const shell = boss?0xd4323f:0xfb6340;
  const plate = boss?gold:0xff8d49;
  const carapace=part(body,'shell',0,.412,0,p=>{
    const {ball,drum,cord,ring}=p;
    ball(shell,0,0,0,.453,.312,.38);
    ball(0xffd38d,0,-.132,.013,.379,.212,.35);
    glower(p,.322,.051,boss);
    if(boss) {
      ball(0xf3a739,0,.105,-.274,.498,.413,.447);
      ball(copper,0,.146,-.537,.385,.334,.194);
      const spiral=[];
      for(let i=0;i<19;i++) {
        const r=.321*(1-i/21);
        spiral.push([r*cos(.6*i),.149+r*sin(.6*i),-.726+.603*r*r]);
      }
      cord(gold,.049,...spiral);
      drum(0xffc527,0,.5,.056,.29,.234,.184);
      ring(0xffe06a,0,.418,.056,.243,.038);
      for(let i=0;i<5;i++) {
        const x=.225*sin(i*2*PI/5), z=.225*cos(i*2*PI/5);
        drum(gold,x,.643,z+.056,.009,.099,.217);
        ball(0xffdf78,x,.739,z+.056,.039);
      }
      ball(0x21e9dd,0,.525,.336,.056,.081,.032);
    } else {
      cord(0x449534,.032,[0,.21,0],[0,.39,-.061],[.028,.474,-.071]);
      ball(0x8ace44,.11,.467,-.049,.157,.065,.088,.47);
      ball(0x59b53f,-.101,.49,-.067,.078,.166,.085,.924);
      for(const s of [-1,1]) ball(0xffb763,s*.246,.197,-.112,.059,.039,.044);
    }
  });
  const claws=[],legs=[];
  for(const s of [-1,1]) {
    claws.push(part(body,'pincer',s*.391,.36,.056,({ball})=>{
      ball(shell,0,.02,.081,.104,.129,.171,0,-.55);
      ball(shell,0,.139,.239,.167,.166,.167);
      ball(plate,0,.268,.191,.128,.171,.098,0,-.393);
      ball(plate,0,.222,.374,.108,.144,.079,0,.668);
    }));
    legs.push(part(body,'legs'+s,s*.31,.247,0,({cord})=>{
      for(let j=-1;j<=1;j++) cord(shell,.044,[0,0,j*.103],[s*.176,-.031,j*.188],[s*.201,-.185,j*.23]);
    }));
  }
  body.scale.setScalar(boss ? 1.79 : 1.115);
  return (t,v,a,h,d)=>{
    const hop=abs(sin(t*15))*v, strike=sin(PI*a);
    body.position.y=.021*hop+.105*strike+.035*h;
    body.rotation.set(-.041+.21*strike-.106*h,0,.059*v*cos(t*15)+.039*cos(t*5.31));
    carapace.rotation.x=-.436+.072*sin(5.23*t);
    carapace.position.y=(boss ? .511 : .436)+.027*sin(4.58*t);
    for(let i=0;i<2;i++) {
      const s=i*2-1;
      legs[i].rotation.x=s*.226*cos(t*15)*v;
      legs[i].position.y=.247+.056*abs(cos(t*15))*v;
      claws[i].rotation.set(-.19+.205*s*cos(t*5.33)+.57*strike,s*(.641-.536*strike),0,'YXZ');
      claws[i].position.z=.06+.235*strike;
    }
  };
}

function squid(part,body) {
  const purple=0x864ac0, plum=0x66318c, lilac=0xcd88ec;
  const bell=part(body,'mantle',0,.566,0,p=>{
    const {ball,ring}=p;
    ball(purple,0,.061,0,.408,.474,.401);
    ring(plum,0,-.165,0,.326,.061);
    for (const s of [-1,1]) {
      ball(lilac,s*.324,.224,-.047,.246,.093,.146,-s*.23);
      ball(lilac,s*.103,.422,.203,.051,.042,.035);
    }
    glower(p,.361,.024,true);
  });
  const arms=[];
  for(let i=0;i<6;i++) {
    const a=PI*i/3;
    arms.push(part(body,'tentacle',.209*sin(a),.376,.209*cos(a),({cord,ball})=>{
      cord(plum,.088,[0,0,0],[0,-.117,.018],[0,-.203,.13],[0,-.147,.205]);
      ball(lilac,0,-.146,.21,.085);
    }));
  }
  return (t,v,a,h)=>{
    const lunge=sin(a*PI);
    body.position.y=.111+.09*sin(6*t)+.024*lunge;
    body.rotation.set(.232*v+.32*lunge-.25*h,0,.121*sin(t*4.6));
    bell.rotation.x=-.439+.104*sin(t*6);
    for(let i=0;i<arms.length;i++) arms[i].rotation.set(.42*sin(t*7+i*2),PI*i/3,0,'YXZ');
  };
}

/** The caller owns root position and yaw. All pose arguments except seconds
 * are normalized. Attack is progress through a single swing (0 = idle). */
export function makeActor(kind) {
  const root = new THREE.Group();
  root.name = kind;
  const body = new THREE.Group();
  root.add(body);
  const paint = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.79, emissive:0xff3f28, emissiveIntensity:0});
  function part(parent,key,x,y,z,build) {
    const m = new THREE.Mesh(sculpt(kind+'/'+key,build),paint);
    m.position.set(x,y,z);
    m.castShadow=true;
    m.name=key;
    parent.add(m);
    return m;
  }
  const animate = kind==='chef' ? chef(part,body) : kind==='guest' ? guest(part,body) :
    kind==='squid' ? squid(part,body) : crab(part,body,kind==='boss');
  root.userData.pose = (t=0,speed=0,attack=0,hurt=0,dash=0,opts={})=>{
    animate(t,speed,attack,hurt,dash,opts);
    paint.emissiveIntensity=1.33*hurt;
  };
  root.userData.pose();
  return root;
}
