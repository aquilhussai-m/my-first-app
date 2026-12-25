// Previs draft of the 8-shot dinosaur film. Units are metres. One flat colour per thing.
import * as THREE from 'three';
export const DURATION = 30;
const W = 1280, H = 720;
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(W, H, false);
export const canvas = renderer.domElement;

const M = c => new THREE.MeshLambertMaterial({color:c});
const C = {giant:M(0xe8761e), tower:M(0xc02a22), cub:M(0x2a6fd6), city:M(0x9a9a9a), city2:M(0x7d7d7d),
  ground:M(0x555555), sea:M(0x46555f), sand:M(0xbdb6a8), boat:M(0xf0c419), person:M(0x2f2f2f), dust:M(0xcfcabf),
  eye:M(0x241505), bird:M(0x111111), white:M(0xe6e6e6)};
const clamp = x => Math.max(0, Math.min(1, x));
const ramp = (t,a,b) => { const x = clamp((t-a)/(b-a)); return x*x*(3-2*x); };
const lerp = (a,b,k) => a+(b-a)*k;
let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;

function add(p, geo, mat, x=0,y=0,z=0){ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); p.add(m); return m; }
const box = (p,mat,w,h,d,x,y,z) => add(p, new THREE.BoxGeometry(w,h,d), mat, x,y,z);
const ball = (p,mat,r,x,y,z) => add(p, new THREE.SphereGeometry(r,20,14), mat, x,y,z);
const limb = (p,mat,r,len) => add(p, new THREE.CapsuleGeometry(r,len,6,14), mat, 0,-len/2,0);
const grp = (p,x=0,y=0,z=0) => { const g = new THREE.Group(); g.position.set(x,y,z); p.add(g); return g; };

function world(sky=0xb9c2cc){
  const s = new THREE.Scene(); s.background = new THREE.Color(sky);
  s.add(new THREE.HemisphereLight(0xffffff, 0x404048, 1.7));
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.6); sun.position.set(-60,50,30); s.add(sun);
  return s;
}

// Giant dinosaur: faces +z, feet at y=0, about 50 m to the top of the head, about 100 m long.
// A capsule from point a to point b.
function bone(p,mat,a,b,r){
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = add(p,new THREE.CapsuleGeometry(r,d.length(),6,14),mat);
  m.position.copy(A).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); return m;
}
// Three-toed foot, sole at y=-2.
function foot(p,mat){
  const g = grp(p); ball(g,mat,3.2,0,0,0);
  for(const a of [-.5,0,.5]){ bone(g,mat,[0,-.4,0],[Math.sin(a)*7,-1,Math.cos(a)*7],1.4); bone(g,C.white,[Math.sin(a)*7.6,-1.2,Math.cos(a)*7.6],[Math.sin(a)*9,-1.8,Math.cos(a)*9],.45); }
  return g;
}
function giant(p, mat=C.giant){
  const root = grp(p), hip = grp(root,0,30,0), torso = grp(hip);
  const belly = ball(torso,mat,10,0,0,7); belly.scale.set(.95,1,1.6);
  ball(torso,mat,8,0,2,19);
  const neck = grp(torso,0,3,20); bone(neck,mat,[0,0,0],[0,10,9],5.5);
  const head = grp(neck,0,12,11);
  ball(head,mat,6,0,1,0).scale.set(1,1,1.1);
  bone(head,mat,[0,1,2],[0,0,13],3.8);
  const jaw = grp(head,0,-3,1); bone(jaw,mat,[0,0,0],[0,-1,11],2.3); jaw.rotation.x = .12;
  for(let i=0;i<5;i++) for(const x of [-2.6,2.6]) add(head,new THREE.ConeGeometry(.45,1.6,6),C.white,x,-3,4+i*2.1).rotation.x = Math.PI;
  const eyes = [-4.6,4.6].map(x => { bone(head,mat,[x,4.6,1],[x*.8,4,5],1.2); return ball(head,C.eye,1.1,x,2.8,3.8); });
  const tail = []; let at = grp(torso,0,0,-3);
  for(let i=0;i<7;i++){ const rad = 7-i*.95; bone(at,mat,[0,0,0],[0,0,-9],rad); tail.push(at); at = grp(at,0,0,-9); }
  const arms = [-1,1].map(sd => {
    const sh = grp(torso,sd*7.5,-2,18); bone(sh,mat,[0,0,0],[0,-7,1],2);
    const el = grp(sh,0,-7,1); bone(el,mat,[0,0,0],[0,-1,6],1.6);
    for(const x of [-1,1]) bone(el,C.white,[x,-1.2,7],[x,-2.6,8.6],.45);
    return {sh,el,s:sd};
  });
  const legs = [-1,1].map(sd => {
    const th = grp(hip,sd*9,0,0); ball(th,mat,6.5,0,-2,0).scale.set(.7,1.2,1); bone(th,mat,[0,0,0],[0,-13,0],4.2);
    const kn = grp(th,0,-13,0); bone(kn,mat,[0,0,0],[0,-13,0],2.9);
    const an = grp(kn,0,-13,0); bone(an,mat,[0,0,0],[0,-8,0],2.2);
    const ft = grp(an,0,-8,0); foot(ft,mat);
    return {th,kn,an,ft,s:sd};
  });
  return {root,hip,torso,neck,head,arms,legs,eyes,tail,jaw};
}
const POSE = {
  stand:{hip:30.5,lean:-.3, neck:.25,thigh:-.6, knee:1.2,ankle:-.8, lift:.06,curve:0,  spread:7.5, droop:0},
  quad: {hip:29,  lean:-.04,neck:.1, thigh:-.7, knee:1.3,ankle:-.85,lift:-.03,curve:0,  spread:7.5, droop:.1},
  curl: {hip:9,   lean:.04, neck:.62,thigh:-1.5,knee:2.6,ankle:-2.6,lift:-.11,curve:.42,spread:10, droop:1.15},
};
function pose(g,a,b=a,k=0, walk=0, amp=0){
  const v = n => lerp(POSE[a][n], POSE[b][n], k);
  g.hip.position.y = v('hip') + amp*Math.abs(Math.sin(walk))*1.6;
  g.torso.rotation.set(v('lean'), 0, 0); g.neck.rotation.x = v('droop'); g.head.rotation.set(v('neck') - v('lean')*.8 - v('droop')*.8, 0, 0);
  g.tail.forEach((t,i)=>{ t.rotation.x = i ? v('lift')*(i<4?1:-.3) : v('lift')-v('lean')*.6; t.rotation.y = v('curve') + Math.sin(walk - i*.6)*amp*.07; });
  for(const m of g.arms) m.sh.rotation.x = Math.sin(walk + (m.s>0?0:Math.PI))*amp*.25;
  for(const l of g.legs){ const w = Math.sin(walk + (l.s>0?Math.PI:0))*amp, up = Math.max(0,w)*.5;
    l.th.position.x = l.s*v('spread'); l.th.rotation.x = v('thigh') - w*.35 - up*.3; l.kn.rotation.x = v('knee') + up;
    l.an.rotation.x = v('ankle') - up*.4;
    l.ft.rotation.x = -(l.th.rotation.x + l.kn.rotation.x + l.an.rotation.x); }
}
function cub(p){ const g = giant(p, C.cub); g.root.scale.setScalar(.14); g.head.scale.setScalar(1.45); pose(g,'stand'); return g; }

function person(p,x,z,h=1.75){ const g = grp(p,x,0,z); add(g,new THREE.CapsuleGeometry(.25,h-.8,4,8),C.person,0,(h-.3)/2,0); ball(g,C.person,.18,0,h-.12,0); return g; }
function building(p,x,z,w,h,d){ const g = grp(p,x,0,z);
  box(g, rnd()<.5?C.city:C.city2, w,h,d, 0,h/2,0); box(g,C.white,w*.25,1.1,d*.25, w*.2,h+.55,0); return g; }
function boatSet(p,x,z){ // yellow boat + fisherman with straw hat, seen from behind
  const b = grp(p,x,0,z);
  box(b,C.boat,2.4,.8,6,0,.4,0); box(b,C.boat,1.4,.8,1.4,0,.4,-3.4).rotation.y = Math.PI/4;
  const f = person(b,-.75,-1.2); f.position.y = .7;
  add(f,new THREE.ConeGeometry(.55,.3,20),C.sand,0,1.82,0);
  return b;
}
function hills(p,z,y=0){ [[-190,70,90],[-95,45,70],[130,60,85],[230,90,110],[20,35,120]].forEach(([x,h,r],i)=>{
  const s = ball(p,C.city2,r,x,y,z-(i%2)*60-(i===4?90:0)); s.scale.y = h/r; }); }

function cam(mm){ const c = new THREE.PerspectiveCamera(50, W/H, .3, 4000); c.filmGauge = 36; c.setFocalLength(mm); return c; }
const shake = (c,t,a=1) => { c.rotateX(Math.sin(t*7.3)*.0022*a + Math.sin(t*13.1)*.0012*a); c.rotateY(Math.sin(t*5.7)*.0025*a); };
const look = (c,px,py,pz,tx,ty,tz) => { c.position.set(px,py,pz); c.lookAt(tx,ty,tz); };

// ---------- shots: each returns [start, end, scene, camera, update(localT, globalT)]
function shot1(){
  const s = world(), c = cam(50);
  box(s,C.sea,2000,1,2000,0,-.5,-500); box(s,C.sand,600,3,26,0,0,-140); hills(s,-330);
  for(let i=0;i<40;i++) building(s, -90+i*4.6+rnd()*2, -148-rnd()*8, 3.5, 3+rnd()*4, 4);
  const g = giant(s); g.root.position.set(6,0,-190); g.root.rotation.y = Math.PI - 1.05;
  [[-4,9,-2],[4,10,4],[0,11,9],[-5,8,13],[5,8,15],[0,10,1]].forEach(([x,y,z]) => add(g.torso,new THREE.ConeGeometry(1.8,5,8),C.city2,x,y,z));
  const boat = boatSet(s,-1.9,-9);
  const birds = Array.from({length:40},()=>({m:ball(s,C.bird,.5,0,0,0), x:-14+rnd()*30, y:16+rnd()*10, vx:(rnd()-.5)*22, vy:6+rnd()*9}));
  const rocks = Array.from({length:30},()=>({m:box(s,C.ground,1.5,1.5,1.5,0,0,0), x:-16+rnd()*34, y:8+rnd()*16, d:rnd()*.8}));
  return [0,4,s,c,(t)=>{
    const k = ramp(t,1.7,4.0); pose(g,'curl','stand',k);
        birds.forEach(b=>{ const u = Math.max(0,t-1.5); b.m.visible = u>0; b.m.position.set(b.x+b.vx*u, b.y+b.vy*u, -168); });
    rocks.forEach(r=>{ const u = Math.max(0,t-1.6-r.d); r.m.visible = u>0; r.m.position.set(r.x, Math.max(.5,r.y-9*u*u), -166); });
    boat.position.y = Math.sin(t*2.1)*.08; boat.rotation.z = Math.sin(t*1.6)*.025;
    look(c, 0,3,0, 0,17,-170); shake(c,t,.5);
  }];
}
function shot2(){
  const s = world(), c = cam(21), slope = z => z*.11;
  const road = box(s,C.ground,8,.4,130,0,-.2+slope(-64),-64); road.rotation.x = -Math.atan(.11);
  box(s,C.sea,1500,1,900,0,-17,-570);
  box(s,C.city2,500,1,30,0,-14.5,-105);
  for(let z=-3; z>-80; z-=8) for(const sx of [-1,1]){
    const h = 4+rnd()*3; box(s, rnd()<.5?C.city:C.city2, 6,h,7, sx*7.2, slope(z)+h/2-.5, z);
    box(s,C.white,7,.4,7.6, sx*7.2, slope(z)+h-.3, z);
  }
  for(let z=-8; z>-70; z-=13) box(s,C.bird,13,.07,.07,0,slope(z)+6.2+rnd(),z);
  const g = giant(s);
  const yb = ball(s,C.boat,.22,1.3,0,-2.4);
  return [4,6.8,s,c,(t)=>{
    const x = lerp(-55,45,t/2.8); g.root.position.set(x,-14,-108); g.root.rotation.y = Math.PI/2;
    pose(g,'quad','quad',0, t*4.5, 1);
    const hit = Math.exp(-((t*4.5)%Math.PI)*1.8);
    const roll = Math.max(0,t-.9), bz = -2.4 - roll*roll*3.2;
    yb.position.set(1.3-roll*.15, slope(bz)+.22 + Math.abs(Math.sin(roll*7))*.12*Math.exp(-roll), bz);
    look(c, 0,.5,0, 0,slope(-20)+1.6,-20); c.position.y += hit*.12*Math.sin(t*60);
  }];
}
function shot3(){
  const s = world(), c = cam(28);
  box(s,C.ground,400,1,400,0,-.5,-150); hills(s,-320);
  for(let i=0;i<60;i++) building(s,-120+i*4+rnd()*2,-70-rnd()*30,4,4+rnd()*8,4);
  for(let x=-3.6;x<=3.61;x+=.36) box(s,C.white,.012,2.4,.012,x,1.2,-.9);
  for(let y=0;y<=2.41;y+=.3) box(s,C.white,7.2,.012,.012,0,y,-.9);
  for(const x of [-3.6,3.6]) box(s,C.white,.14,2.5,.14,x,1.25,-1.2);
  const pl = [-5,-3,-1.4,.6,2.4,4,5.6].map((x,i)=>({m:person(s,x,-12),x,z:-11-rnd()*6,i}));
  const pole = grp(s,9,0,-18); box(pole,C.person,.35,9,.35,0,4.5,0); box(pole,C.person,1.6,.5,.5,0,9,0);
  const arm = grp(s,0,0,-27), h = grp(arm,0,3,0); h.scale.setScalar(1.7); h.rotation.y = 1.45; foot(h,C.giant);
  bone(arm,C.giant,[0,4,0],[1,20,-9],3.6); bone(arm,C.giant,[1,20,-9],[2,36,2],4.6); ball(arm,C.giant,8,3,44,-2);
  const dust = Array.from({length:36},(_,i)=>({m:ball(s,C.dust,1,0,0,0), a:i/36*Math.PI*2}));
  return [6.8,9.8,s,c,(t,T)=>{
    const fall = clamp((T-7.55)/.45); arm.visible = T>7.4; arm.position.y = lerp(55,0,fall*fall);
    const u = Math.max(0,T-8);
    pl.forEach(p=>{ const z = p.z + t*(2.9+(p.i%3)*.25); p.m.position.set(p.x*(1+u*.18), Math.abs(Math.sin(t*9+p.i))*.14, z); p.m.rotation.x = .22; });
    pole.rotation.z = -ramp(T,8.2,9.6)*1.5;
    dust.forEach(d=>{ d.m.visible = u>0; const r = 8+u*13; d.m.position.set(Math.cos(d.a)*r, .2+u*.4, -27+Math.sin(d.a)*r*.5); d.m.scale.set(.4+u*.7, .2+u*.35, .4+u*.7); });
    look(c, 0,1.2,1.2, 0,4.2,-24); shake(c,t, 1 + (u>0?14*Math.exp(-u*3):0));
  }];
}
function shot4(){
  const s = world(), c = cam(24);
  box(s,C.ground,300,1,600,0,-.5,-220); hills(s,-520);
  for(let z=30; z>-320; z-=14){ building(s,-38-rnd()*5,z,12,8+rnd()*14,11); if(z>-28||z<-72) building(s,27+rnd()*5,z,11,8+rnd()*14,11); }
  const BREAK = 27, tx = 19, tz = -48;
  box(s,C.tower,17,BREAK,16,tx,BREAK/2,tz);
  const top = grp(s,tx,0,tz), chunks = [];
  for(let i=0;i<3;i++) for(let j=0;j<9;j++) for(let k=0;k<2;k++){
    const x = -5.67+i*5.67, y = BREAK+3+j*6, z = -4+k*8;
    chunks.push({m:box(top,C.tower,5.65,5.95,7.95,x,y,z), x,y,z, vx:-3-rnd()*9, vz:2+rnd()*10, r:(rnd()-.5)*4, d:rnd()*.3+j*.03});
  }
  const g = giant(s);
  const people = Array.from({length:14},(_,i)=>({m:person(s,0,0), x:(i%2?1:-1)*(1.5+rnd()*8), z:-25+rnd()*24, v:8+rnd()*4}));
  const dust = Array.from({length:90},()=>({m:ball(s,C.dust,1,0,0,0), x:(rnd()-.5)*30, y:rnd()*16, z:rnd()*20, s:5+rnd()*5}));
  return [9.8,13.3,s,c,(t,T)=>{
    const lean = ramp(T,10.3,11)-ramp(T,11.4,12.4);
    g.root.position.set(-15+lean*16,0,lerp(-98,-70,t/3.5)); pose(g,'stand','quad',.5,t*3.2,.9); g.head.rotation.y = lean*.35; g.root.rotation.z = -lean*.06;
    const u = Math.max(0,T-11);
    chunks.forEach(q=>{ const v = Math.max(0,u-q.d);
      q.m.position.set(q.x+q.vx*v, Math.max(3,q.y-36*v*v), q.z+q.vz*v); q.m.rotation.set(q.r*v*.6,0,v*.8 + (u>0?.1*ramp(u,0,.5):0)); });
    const d = clamp((T-12.3)/.95);
    dust.forEach(q=>{ q.m.visible = T>12.3; q.m.position.set(q.x*(1-d*.4), q.y*(1-d*.5), lerp(tz, c.position.z-8, d) - q.z*(1-d)); q.m.scale.setScalar(q.s*(.4+d)); });
    people.forEach(p=>{ p.m.position.set(p.x, Math.abs(Math.sin(t*10+p.z))*.12, p.z + p.v*t); p.m.rotation.x=.25; });
    look(c, 1,1.7,t*3.4, 1,20,t*3.4-58); shake(c,t,3+(u>0?4*Math.exp(-u):0));
  }];
}
function shot5(){
  const s = world(), c = cam(35);
  box(s,C.ground,900,1,900,0,-.5,-100);
  const houses = [];
  for(let x=-150;x<=150;x+=13) for(let z=130;z>-200;z-=13){
    if(z<-150) continue;
    const h = 4+rnd()*8; houses.push({g:building(s,x+rnd()*2,z+rnd()*2,9,h,9), x, z});
  }
  const rubble = [];
  for(let i=0;i<700;i++){ const x=(rnd()-.5)*34, z=140-rnd()*300; const m = box(s,rnd()<.5?C.city:C.dust,1+rnd()*4,1+rnd()*2,1+rnd()*4,x,1,z); m.rotation.set(rnd(),rnd()*3,rnd()); rubble.push({m,z}); }
  box(s,C.white,260,16,6,0,8,-190);
  const g = giant(s); g.root.rotation.y = Math.PI;
  return [13.3,17,s,c,(t)=>{
    const z = 40 - t*17; g.root.position.set(0,0,z); pose(g,'quad','quad',0,t*5,1);
    houses.forEach(h=>h.g.visible = !(Math.abs(h.x)<22 && h.z>z-22));
    rubble.forEach(r=>r.m.visible = r.z>z-8);
    const k = ramp(t,2.2,3.7);
    c.up.set(0,0,-1); look(c, 0, lerp(190,115,k), lerp(z-8,z+62,k), 0, 0, lerp(z-8.01,z-90,k)); shake(c,t,.6);
  }];
}
function shot6(){
  const s = world(), c = cam(27);
  box(s,C.ground,400,1,400,0,-.5,-150); hills(s,-330);
  const z = -52;
  for(const sx of [-1,1]) box(s,C.city,56,14,3,sx*32,7,z);
  box(s,C.city,8,4,3,0,12,z); box(s,C.city2,14,9,.4,0,4.5,z-7);
  for(let i=0;i<260;i++){ const m = box(s,rnd()<.5?C.city:C.city2,.4+rnd()*2,.2+rnd()*.7,.4+rnd()*2,(rnd()-.5)*40,.1,4-rnd()*52); m.rotation.set(rnd()*.5,rnd()*3,rnd()*.5); }
  const baby = cub(s); baby.root.position.set(0,0,z-1);
  const g = giant(s); g.root.position.set(0,0,-18); g.root.rotation.y = Math.PI;
  pose(g,'stand'); g.legs.forEach(l=>{ l.th.position.x = l.s*9.5; }); g.tail[0].rotation.x = .5;
  return [17,21,s,c,(t)=>{
    baby.head.rotation.x = -.45; baby.root.rotation.z = Math.sin(t*9)*.015;
    look(c, 0,1,-t*.9, 0,5,-52); shake(c,t,1);
  }];
}
function shot7(){
  const s = world(), c = cam(65);
  hills(s,-380); box(s,C.ground,900,1,900,0,-.5,-300);
  const g = giant(s); pose(g,'stand');
  const v = new THREE.Vector3();
  return [21,24.5,s,c,(t)=>{
    const k = ramp(t,.4,2.0);
    g.head.rotation.set(.25+.3*k, -.3*k, 0);
    g.eyes.forEach(e=>e.scale.set(1,lerp(.6,1.15,ramp(t,1.6,2.6)),1));
    g.torso.scale.setScalar(1 + .012*Math.sin(ramp(t,1.8,3.4)*Math.PI));
    g.root.updateMatrixWorld(true); g.head.getWorldPosition(v);
    const d = 72 - t*1.6;
    look(c, v.x+d*.66, v.y+2, v.z+d*.75, v.x, v.y-.5, v.z+4); shake(c,t,.4);
  }];
}
function shot8(){
  const s = world(0xd9b98a), c = cam(50);
  box(s,C.sea,3000,1,1500,0,-1,900); box(s,C.ground,900,1,900,0,-.6,-300); box(s,C.sand,600,1.2,26,0,0,150);
  hills(s,-300);
  for(let x=-130;x<=130;x+=11) for(let z=130;z>-20;z-=11){
    if(Math.abs(x)<34) continue;
    building(s,x+rnd()*2,z+rnd()*2,7,4+rnd()*10,7);
  }
  for(const sx of [-1,1]) box(s,C.city,30,9,2.5,sx*30,4.5,-16);
  for(let i=0;i<300;i++){ const m = box(s,rnd()<.5?C.city:C.city2,1+rnd()*3,.3+rnd(),1+rnd()*3,(rnd()-.5)*62,0,28+rnd()*105); m.rotation.y = rnd()*3; }
  const g = giant(s); g.root.position.set(-4,0,-6); g.root.rotation.y = .5;
  const baby = cub(s); baby.root.position.set(14,0,12); baby.root.rotation.y = -.5;
  boatSet(s,-1.9,184);
  pose(g,'quad'); g.root.updateMatrixWorld(true);
  const paw = new THREE.Vector3(); g.legs[1].ft.getWorldPosition(paw);
  const from = new THREE.Vector3(paw.x+9, 0, paw.z+8), to = new THREE.Vector3(27,0,30);
  return [24.5,30,s,c,(t)=>{
    const k = ramp(t,.4,3.4); pose(g,'quad','curl',k);
    const nap = ramp(t,2.6,4.2); pose(baby,'stand','curl',nap); baby.root.scale.setScalar(lerp(.14,.34,ramp(t,3,5))); baby.root.position.lerpVectors(from,to,ramp(t,2,4.5));
    const e = ramp(t,.3,5.2);
    look(c, lerp(from.x+7,0,e), lerp(5,3,e) + Math.sin(Math.PI*e)*55, lerp(from.z+24,194,e), lerp(from.x-1,0,e), lerp(5,14,e), lerp(from.z,0,e)); shake(c,t,.5);
  }];
}
const shots = [shot1,shot2,shot3,shot4,shot5,shot6,shot7,shot8].map(f=>f());
export function renderAt(T){
  const [a,,s,c,update] = shots.find(x => T < x[1]) || shots[shots.length-1];
  update(T-a, T); renderer.render(s,c);
}
