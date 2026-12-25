// Previs draft, part 1, scenes 3-11 of the Zayn story. Units are metres. One flat colour per character.
// The lane runs along x. Sana's house is at x=0, Zayn comes from x=-78 (main road). Houses are 10 m apart.
import * as THREE from 'three';
// Edit list: [from, to, speed] in story seconds. Trims the holds and sets the pace; the catch plays at real speed.
const EDIT = [[0,10,1.4],[16,24,1.4],[30,42,1.5],[45,58.5,1.9],[61.5,70,1.5],[73.5,83,1.6],[84.3,93.5,1.7],[94.3,104.5,1.6],[105,121,1.7],[125.5,136.3,1.7],
  [138.5,151.5,1.4],[163,173,1.6],[176,186,1.6],[191,200.5,1.6],[203.3,218,2],[220,227,1.4],[229,237,1.4],[241,251,1.5],[253,260.5,1.4],[263,273,1.6],
  [275,283,1.3],[283,287,1.3],[289,294,1.3],[295.5,299,1.2],[300,307,1],[307.5,317,1.4],[319,334,1.5],[341,351,1.6]];
export const DURATION = EDIT.reduce((a,[p,q,v])=>a+(q-p)/v,0);
const story = t => { for(const [p,q,v] of EDIT){ const d = (q-p)/v; if(t<d) return p+t*v; t -= d; } return EDIT[EDIT.length-1][1]-.01; };
const W = 1280, H = 720;
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(W, H, false);
export const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const M = c => new THREE.MeshLambertMaterial({color:c});
const C = {zayn:M(0x2a6fd6), sana:M(0xe05a94), pari:M(0xe8761e), boy:M(0xc02a22), extra:M(0x6b6b6b), skin:M(0xd9a066), hair:M(0x1c1c1c),
  ball:M(0xffd21f), phone:M(0x111111), home:M(0xe9c9a4), wallIn:M(0xd8cfc0), floor:M(0xa58d72), h1:M(0x9a9a9a), h2:M(0x838a92), h3:M(0xb0aaa0),
  road:M(0x55585c), ground:M(0x7c776d), bar:M(0x2e4a3f), wood:M(0x7a5230), white:M(0xeeeeee), cloth:M(0x6fa3a0), box:M(0xb98a52), glass:M(0x5b7186)};
const clamp = (x,a=0,b=1) => Math.max(a, Math.min(b, x));
const ramp = (t,a,b) => { const x = clamp((t-a)/(b-a)); return x*x*(3-2*x); };
const lin = (t,a,b) => clamp((t-a)/(b-a));
const lerp = (a,b,k) => a+(b-a)*k;
let seed = 11; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;

const S = new THREE.Scene(); S.background = new THREE.Color(0xbfd3e6);
S.add(new THREE.HemisphereLight(0xffffff, 0x807868, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d8, 1.5); sun.position.set(-20,40,30); S.add(sun);

function add(p, geo, mat, x=0,y=0,z=0){ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); p.add(m); return m; }
const box = (p,mat,w,h,d,x,y,z) => add(p, new THREE.BoxGeometry(w,h,d), mat, x,y,z);
const orb = (p,mat,r,x,y,z) => add(p, new THREE.SphereGeometry(r,20,14), mat, x,y,z);
const grp = (p,x=0,y=0,z=0) => { const g = new THREE.Group(); g.position.set(x,y,z); p.add(g); return g; };
const limb = (p,mat,r,len) => add(p, new THREE.CapsuleGeometry(r,len,4,10), mat, 0,-len/2,0);

// ---------- people: face +z, feet at y=0
function person(mat, h=1.72){
  const root = grp(S), b = grp(root); b.scale.setScalar(h/1.72);
  const torso = grp(b,0,.85,0); add(torso,new THREE.CapsuleGeometry(.19,.34,6,14),mat,0,.3,0);
  const head = grp(torso,0,.72,0); orb(head,C.skin,.125,0,0,0).scale.y = 1.15; const hr = orb(head,C.hair,.135,0,.04,-.03); hr.scale.y = 1.05; orb(head,C.skin,.025,0,-.01,.13);
  const arm = s => { const sh = grp(torso,s*.25,.5,0); limb(sh,mat,.055,.27); const el = grp(sh,0,-.29,0); limb(el,C.skin,.045,.24); const hand = grp(el,0,-.28,0); return {sh,el,hand}; };
  const leg = s => { const hp = grp(b,s*.1,.86,0); limb(hp,mat,.08,.38); const kn = grp(hp,0,-.42,0); limb(kn,C.hair,.065,.36); return {hp,kn}; };
  return {root,b,torso,head,R:arm(-1),L:arm(1),lr:leg(-1),ll:leg(1)};
}
function stand(p){ for(const o of [p.torso,p.head,p.R.sh,p.R.el,p.L.sh,p.L.el,p.lr.hp,p.lr.kn,p.ll.hp,p.ll.kn]) o.rotation.set(0,0,0); p.b.position.y = 0; }
function at(p,x,y,z,face){ p.root.visible = true; p.root.position.set(x,y,z); p.root.rotation.y = face; }
const E = Math.PI/2, Wt = -Math.PI/2, N = Math.PI, So = 0;   // facing +x, -x, -z, +z
function walk(p,ph,amp=.45){ const s = Math.sin(ph);
  p.lr.hp.rotation.x = -s*amp; p.ll.hp.rotation.x = s*amp; p.lr.kn.rotation.x = Math.max(0,-Math.cos(ph))*amp*1.3; p.ll.kn.rotation.x = Math.max(0,Math.cos(ph))*amp*1.3;
  p.L.sh.rotation.x = -s*amp*.8; p.R.sh.rotation.x = s*amp*.8; p.b.position.y = Math.abs(Math.cos(ph))*.03; }
const hold = (a,up=-.75,el=-1.35,inn=0) => { a.sh.rotation.set(up,0,inn); a.el.rotation.set(el,0,0); };

const zayn = person(C.zayn), sana = person(C.sana,1.62), boy = person(C.boy);
const screen = new THREE.MeshBasicMaterial({color:0xffffff});
function phoneOn(p){ const g = grp(p.R.hand,0,-.05,.02); g.rotation.x = .35; box(g,C.phone,.085,.17,.012,0,0,0); add(g,new THREE.PlaneGeometry(.075,.15),screen,0,0,.0075); return g; }
const zp = phoneOn(zayn), sp = phoneOn(sana);
const parcel = box(S,C.box,.36,.26,.28,0,0,0);
const basket = grp(S); box(basket,C.cloth,.5,.25,.35,0,0,0); box(basket,C.white,.42,.1,.3,0,.15,0);
const extras = Array.from({length:16},(_,i)=>{ const p = person([C.extra,C.h3,C.h2][i%3],1.55+rnd()*.25); return {p,x:-82.5+rnd()*8,z:rnd()*60,v:(i%2?1:-1)*(.9+rnd()*.5)}; });
// lane: walkers, people standing outside, a tea stall, scooters, and those who run up after the catch
const lane = Array.from({length:16},(_,i)=>({p:person([C.extra,C.h3,C.cloth,C.h2,C.bar][i%5],1.55+rnd()*.25), x:-68+i*6.1, z:(i%2?1:-1)*(1.75+rnd()*.7), v:(i%4<2?1:-1)*(.8+rnd()*.35), i}));
const idle = [[-35.6,2.5,-2.6],[-34.2,1.5,2.9],[-25.2,-2.7,1.2],[-24.2,-2.7,-1.2],[-17,-2.8,.3],[-46,-2.6,.4],[13,-2.6,.2],[-54,2.6,3.1]].map(([x,z,f],i)=>({p:person([C.h3,C.cloth,C.extra,C.bar][i%4],1.6+rnd()*.2),x,z,f}));
const crowd = [[-.5,-1.1],[-.7,-2.7],[.3,-3.9],[2.3,-3.8],[-.1,.3],[3.2,-2.9],[1.4,1.2]].map(([x,z],i)=>({p:person([C.extra,C.cloth,C.h3,C.bar][i%4],1.6+rnd()*.2),x,z,from:i%2?12+i:-13-i,d:i*.55}));
const cart = grp(S,-34.4,0,2.55); box(cart,C.wood,1.8,.9,.8,0,.45,0); box(cart,C.boy,2.2,.07,1.3,0,2.15,0); for(const x of [-.95,.95]) box(cart,C.wood,.05,2.15,.05,x,1.07,.35);
for(const [x,z] of [[-29.5,-2.75],[-13.6,-2.75],[-58,2.6]]){ const g = grp(S,x,0,z); box(g,C.sana,.9,.35,.3,0,.6,0); box(g,C.phone,.5,.12,.28,-.2,.85,0); box(g,C.sana,.08,.6,.35,.55,.75,0); for(const w of [-.5,.55]) add(g,new THREE.CylinderGeometry(.25,.25,.1,16),C.phone,w,.25,0).rotation.x = Math.PI/2; }
function people(time){
  const on = (time>=105&&time<125)||time>=220;
  lane.forEach(e=>{ stand(e.p); let x, v = e.v;
    if(time<240) x = ((e.x+v*(time-105)+68)%98+98)%98-68;
    else { v = e.i%2?1:-1; x = v>0 ? 11+e.i*2.2+(time-240)*.55 : -18-e.i*2.4-(time-240)*.55; }   // nobody is near enough to help
    at(e.p,x,0,e.z,v>0?E:Wt); walk(e.p,time*5.2+e.i,.4); e.p.root.visible = on; });
  idle.forEach(e=>{ stand(e.p); at(e.p,e.x,0,e.z,e.f); e.p.R.sh.rotation.x = -.5-Math.max(0,Math.sin(time*1.3+e.x))*.6; e.p.R.el.rotation.x = -1; e.p.head.rotation.y = Math.sin(time*.7+e.x)*.3; e.p.root.visible = on; });
  crowd.forEach(e=>{ const k = lin(time,318+e.d,322.5+e.d), x = lerp(e.from,e.x,k); stand(e.p); at(e.p,x,0,lerp(-.4,e.z,k),k<1?(e.from>0?Wt:E):Math.atan2(1.2-e.x,-2-e.z)); if(k<1) walk(e.p,time*10+e.d,.8); else e.p.head.rotation.x = .4; e.p.root.visible = time>=318; });
}
function clearLens(){ for(const e of [...lane,...idle,...crowd]) if(Math.hypot(e.p.root.position.x-c.position.x,e.p.root.position.z-c.position.z)<(c.position.y>4?0:1.7)) e.p.root.visible = false; }
const passer = person(C.h3,1.75);

// Baby, about 70 cm tall. pose 0 = sitting, 1 = crawling
const pari = (()=>{ const root = grp(S), b = grp(root), body = grp(b);
  add(body,new THREE.CapsuleGeometry(.11,.12,6,14),C.pari,0,.17,0);
  const head = grp(body,0,.42,0); orb(head,C.skin,.125,0,0,0); orb(head,C.hair,.13,0,.035,-.025); add(head,new THREE.ConeGeometry(.04,.1,8),C.hair,0,.19,0); orb(head,C.skin,.02,0,-.01,.125);
  const mk = (s,y,r,l,m) => { const g = grp(body,s*.1,y,0); limb(g,m,r,l); return g; };
  return {root,b,body,head,ar:mk(-1.2,.28,.036,.2,C.skin),al:mk(1.2,.28,.036,.2,C.skin),lr:mk(-.7,.08,.045,.2,C.skin),ll:mk(.7,.08,.045,.2,C.skin)}; })();
function baby(x,y,z,face,k,ph=0,reach=0){ const p = pari; p.root.visible = true; p.root.position.set(x,y,z); p.root.rotation.set(0,face,0);
  p.b.rotation.set(0,0,0); p.body.rotation.x = k*1.3; p.body.position.set(0,k*.2,-k*.2); p.head.rotation.set(-k*1.1,0,0); const s = Math.sin(ph);
  p.ar.rotation.x = lerp(-.7,-1.3+s*.45,k)-reach; p.al.rotation.x = lerp(-.7,-1.3-s*.45,k)-reach; p.lr.rotation.x = lerp(-1.4,-1.5-s*.35,k); p.ll.rotation.x = lerp(-1.4,-1.5+s*.35,k); }
const ball = orb(S,C.ball,.11,0,0,0); box(ball,C.white,.03,.225,.03,0,0,0); box(ball,C.white,.225,.03,.03,0,0,0);

// ---------- lane, main road, houses
box(S,C.ground,260,.2,200,0,-.13,0); box(S,C.road,79,.06,6,-34,0,0); box(S,C.road,9,.06,160,-78,.005,0);
function house(x,z,w,h,d,m,dir){ const g = grp(S,x,0,z); box(g,m,w,h,d,0,h/2,0);
  for(let f=0; f*3.3+2<h; f++) for(const s of [-1,1]) box(g,C.glass,1.2,1.2,.08,s*w*.26,f*3.3+1.9,dir*d/2); box(g,C.wood,1,2.1,.1,0,1.05,dir*d/2);
  for(let f=1; f*3.3+1<h; f++) box(g,C.white,w,.15,.7,0,f*3.3,dir*(d/2+.3)); return g; }
const mats = [C.h1,C.h2,C.h3];
for(let i=1;i<=6;i++) house(-10*i,-8.2,8.6,[6.6,9.6,6.6,3.6,9.6,6.6][i-1],7.4,mats[i%3],1);
for(let i=1;i<=3;i++) house(10*i,-8.2,8.6,6.6,7.4,mats[(i+1)%3],1);
const south = []; for(let i=-6;i<=3;i++) south.push(house(10*i,9,8.6,[6.6,3.6,6.6][(i+9)%3],8,mats[(i+7)%3],-1));
for(let i=0;i<12;i++){ house(-88,-60+i*10,8.6,6.6,8,mats[i%3],1).rotation.y = E; if(i<5||i>7) house(-68.5,-60+i*10,8.6,6.6,8,mats[(i+1)%3],1).rotation.y = Wt; }
for(let i=0;i<7;i++){ const z = -20+i*9; box(S,C.cloth,1.6,.9,2.4,-84.2,.45,z); box(S,[C.boy,C.ball,C.cloth][i%3],2.2,.08,2.8,-84.2,2.3,z); for(const s of [-1,1]) box(S,C.wood,.06,2.3,.06,-83.3,1.15,z+s*1.2); }

// Sana's house: solid ground floor, hollow first floor
const F = 3.3, home = grp(S);
box(home,C.home,9,F-.1,7.4,0,(F-.1)/2,-8.2); box(home,C.wood,1.1,2.2,.1,-2.6,1.1,-4.45); box(home,C.glass,1.6,1.3,.08,2.2,1.8,-4.47);
box(home,C.floor,9,.1,7.4,0,F-.05,-8.2); const roof = box(home,C.home,9.2,.2,7.6,0,F+3,-8.2);
const wall = (m,w,h,d,x,y,z) => box(home,m,w,h,d,x,F+y,z);
wall(C.home,.15,3,7.4,-4.45,1.5,-8.2); wall(C.home,.15,3,7.4,4.45,1.5,-8.2);
const D0 = .5, D1 = 1.9;                       // balcony gate opening
wall(C.home,D0+4.5,3,.15,(D0-4.5)/2,1.5,-4.55); wall(C.home,4.5-D1,3,.15,(4.5+D1)/2,1.5,-4.55); wall(C.home,D1-D0,.8,.15,(D0+D1)/2,2.6,-4.55);
wall(C.home,1.2,3,.15,-3.9,1.5,-11.85); wall(C.home,6.6,3,.15,1.2,1.5,-11.85); wall(C.home,1.2,.8,.15,-2.7,2.6,-11.85);   // front door opening x -3.3..-2.1
const gate = grp(home,D1,F,-4.6); box(gate,C.wood,.06,2.2,1.35,0,1.1,-.68);                    // open gate, swung into the hall
const fdoor = grp(home,-3.3,F,-11.8); box(fdoor,C.wood,1.18,2.2,.06,.59,1.1,0);
box(home,C.h3,6,.1,4,-2.7,F-.05,-13.9); box(home,C.h3,6,3,.1,-2.7,F+1.5,-15.9);                    // landing
// balcony, wide gaps between bars
box(home,C.h3,5,.14,1.6,1.2,F-.07,-3.7);
const Z = -2.95; for(let x=-1.3;x<=3.71;x+=.5) box(home,C.bar,.05,1,.05,x,F+.5,Z);
box(home,C.bar,5,.06,.06,1.2,F+1,Z); for(const x of [-1.3,3.7]) for(const z of [-3.4,-3.9,-4.4]) box(home,C.bar,.05,1,.05,x,F+.5,z);
for(const x of [-1.3,3.7]) box(home,C.bar,.05,.06,1.6,x,F+1,-3.7);
box(home,C.bar,4.6,.02,.02,1.2,F+2.1,-3.9); [-.4,.2,2.4,3].forEach((x,i)=>box(home,[C.cloth,C.white,C.sana,C.zayn][i],.45,.7,.02,x,F+1.75,-3.9));
// hall furniture
const hall = grp(S,0,F,0);
box(hall,C.cloth,.9,.42,2.6,-3.9,.21,-7.6); box(hall,C.cloth,.25,.9,2.6,-4.28,.45,-7.6); box(hall,C.cloth,3.4,.02,2.8,-.6,.012,-8);
box(hall,C.wood,1.8,.5,.5,3.2,.25,-11.4); box(hall,C.phone,1.4,.8,.06,3.2,1.1,-11.6);
const curtain = grp(hall,3.2,0,-4.75); for(let i=0;i<7;i++) add(curtain,new THREE.CylinderGeometry(.09,.09,2.4,8),C.sana,-.54+i*.18,1.2,0);
const toyBox = grp(hall,-.2,0,-8.6); box(toyBox,C.boy,.6,.03,.45,0,.02,0); for(const s of [-1,1]){ box(toyBox,C.boy,.03,.3,.45,s*.3,.15,0); box(toyBox,C.boy,.6,.3,.03,0,.15,s*.22); }
const toys = Array.from({length:9},(_,i)=>({m:i%3?box(hall,[C.zayn,C.bar,C.white][i%3],.13,.13,.13,0,0,0):orb(hall,C.sana,.08,0,0,0), x:-2.2+rnd()*3.4, z:-9.6+rnd()*2.6, d:1.5+i*1.25}));
const slipper = grp(S); box(slipper,C.wood,.11,.03,.28,0,0,0); box(slipper,C.phone,.12,.05,.08,0,.03,.05);
const slipper2 = slipper.clone(); S.add(slipper2);

// ---------- camera
const c = new THREE.PerspectiveCamera(50, W/H, .05, 600); c.filmGauge = 36;
let T = 0;
function look(mm,px,py,pz,tx,ty,tz,sh=.4){ c.setFocalLength(mm); c.position.set(px,py,pz); c.lookAt(tx,ty,tz);
  c.rotateX((Math.sin(T*2.3)*.002+Math.sin(T*5.1)*.001)*sh); c.rotateY(Math.sin(T*1.7)*.0025*sh); }
const reel = new THREE.Color();
function zaynWalk(x,z,face,t,phone=true){ stand(zayn); at(zayn,x,0,z,face); walk(zayn,t*5.6,.42); if(phone){ hold(zayn.R); zayn.head.rotation.x = .5; } }
function sanaAtDoor(t,otp){ stand(sana); at(sana,-3.0,F,-11.3,N); if(otp){ hold(sana.R); sana.head.rotation.x = .45; } fdoor.rotation.y = -1.6;
  stand(boy); at(boy,-2.5,F,-13,So); hold(boy.L,-.6,-1.2,-.25); hold(boy.R,-.6,-1.2,.25); parcel.visible = true; parcel.position.set(-2.5,F+1.1,-12.58); }
const toysOut = () => toys.forEach(q=>q.m.position.set(q.x,.08,q.z));
const ballAt = (x,y,z,roll=0) => { ball.visible = true; ball.position.set(x,y,z); ball.rotation.set(roll,0,-roll); };
const babyDone = t => baby(-.5,F,-8,.4,0,0,Math.max(0,Math.sin(t*3))*.5);

const GX = 1.45;                 // the gap the ball and Pari go through
// falling ball: leaves the gap at t=0, bounces, then rolls down the lane towards Zayn
function ballDown(t,endX){ const g = 9.8, fall = Math.sqrt(2*(F-.05)/g); let y;
  if(t<fall) y = F+.11-.5*g*t*t; else { let u = t-fall, v = 5; y = .14; while(v>.6){ const d = 2*v/g; if(u<d){ y = .14+v*u-.5*g*u*u; break; } u -= d; v *= .6; } }
  const k = 1-Math.pow(1-clamp(t/6),2.2); ballAt(lerp(GX,endX,k), Math.max(.14,y), lerp(-2.85,-.4,clamp(t/1.8)), t*7*(1-clamp(t/6)*.9)); }

// ---------- shots: [start, end, update(local t)]
const shots = [
// scene 3: main road
[0,15,t=>{ const z = 44-t*1.15; zaynWalk(-79.5,z,N,t); look(28,-73.6,1.7,z-3.5+t*.05,-79.5,1.1,z-.6); }],
[15,27,t=>{ const z = 27-t*1.1; zaynWalk(-79.5,z,N,t+15); look(35,-78.98,1.86,z+.5,-79.3,1.12,z-.45,.8); }],
[27,45,t=>{ const z = 22-t*1.05, side = ramp(t,6.6,7.6)*(1-ramp(t,9.5,12))*.55; zaynWalk(-79.5-side,z,N,t+27); zayn.head.rotation.x = lerp(.5,-.05,ramp(t,6.8,7.3)-ramp(t,10,11));
  stand(passer); const pz = z-7.6+t*1.0; at(passer,-79.35,0,t<7.6?Math.min(pz,z-.75):lerp(z-.75,z+3,lin(t,8.8,13)), So); if(t<7.4||t>9) walk(passer,t*5.8,.4); else { passer.R.sh.rotation.x = -1.3; }
  look(35,-78.3,1.55,z-4.6,-79.4,1.25,z); }],
// scene 4: hall, mischief
[45,60,t=>{ let k = 0; toys.forEach(q=>{ const u = (t-q.d)/.7; if(u<=0) q.m.position.set(-.2+(q.x%.2),.1,-8.6); else if(u<1) q.m.position.set(lerp(-.2,q.x,u),.25+Math.sin(u*Math.PI)*.9,lerp(-8.6,q.z,u)); else q.m.position.set(q.x,.08,q.z); if(u>-.4&&u<.4) k = 1-Math.abs(u)/.4; });
  baby(-.2,F,-9.15,0,0,0,k*1.6); look(24,1.9,F+1.1,-5.6,-.4,F+.35,-8.7); }],
[60,72,t=>{ toysOut(); const k = ramp(t,2.5,4.5); baby(-1.2,F,-7.6,.5,0,0,lerp(.2,2.0,k)*(1-ramp(t,6,7)*.6)); const on = ramp(t,2.5,4.5);
  pari.head.rotation.z = Math.sin(t*5)*.14*ramp(t,5.5,6); pari.body.rotation.x = Math.sin(t*9)*.05*ramp(t,6,7);
  slipper.visible = slipper2.visible = true; slipper.position.set(lerp(-1,-1.2,on),F+lerp(.06,.61,on),lerp(-7.25,-7.6,on)); slipper.rotation.set(0,.5+pari.head.rotation.z,0); slipper2.position.set(-.8,F+.03,-7.3); slipper2.rotation.y = .9;
  look(40,.1,F+.5,-5.7,-1.2,F+.33,-7.6); }],
[72,84,t=>{ toysOut(); const pk = Math.max(ramp(t,2,2.6)-ramp(t,4,4.5), ramp(t,6,6.5)-ramp(t,8,8.4), ramp(t,9.5,10)); baby(lerp(3.2,2.42,pk),F,-4.68,N,0,0,.2); pari.b.rotation.z = -.0+pk*.12;
  look(35,2.2,F+.55,-7.9,2.8,F+.45,-4.8); }],
[84,94,t=>{ toysOut(); const k = ramp(t,.5,3), cr = lin(t,2.8,9.4); ballAt(lerp(1.4,-1.1,k)-ramp(t,7,9)*.3,F+.11,lerp(-6.4,-8,k),k*20); baby(lerp(2,-.55,cr),F,lerp(-6,-7.7,cr),-2.15,1,t*8);
  look(28,-2.6,F+.55,-9.4,.3,F+.3,-7); }],
[94,105,t=>{ toysOut(); const k = lin(t,.5,5); stand(sana); at(sana,1.2-k*.7,F,lerp(-3.7,-7.0,k),k<1?N+.2:-2.3); if(t>.5&&t<5) walk(sana,t*5.6,.35); hold(sana.L,-.55,-1.2,-.3); hold(sana.R,-.55,-1.2,.3); sana.head.rotation.x = ramp(t,5,5.6)*.35;
  sp.visible = false; basket.visible = true; basket.position.set(sana.root.position.x+Math.sin(sana.root.rotation.y)*.36,F+.93,sana.root.position.z+Math.cos(sana.root.rotation.y)*.36); basket.rotation.y = sana.root.rotation.y;
  ballAt(-1.2,F+.11,-8.3); baby(-.8,F,-8,.7,0,0,.3+Math.max(0,Math.sin(t*6))*.5); pari.head.rotation.x = -.35; look(22,-3.1,F+1.35,-10.3,.5,F+.8,-6.2); }],
// scene 5: turns into the lane, Sana's house far away
[105,125,t=>{ const a = lin(t,0,4), tr = ramp(t,3.4,5); if(t<4) zaynWalk(-76.4,lerp(5.2,.7,a),N,t); else zaynWalk(-76.4+(t-4)*1.1,.7,lerp(N,E,tr),t); zayn.root.rotation.y = lerp(N,E,tr);
  const x = zayn.root.position.x; look(28,Math.min(-81.2,x-4.2),2.5,lerp(5.2,2.0,ramp(t,3,9)),lerp(-68,-40,ramp(t,2,8)),1.7,lerp(.8,-.6,ramp(t,2,8))); }],
// scene 6: bell, delivery boy
[125,137,t=>{ toysOut(); ballAt(.1,F+.11,-7.7); const up = ramp(t,4,5), k = lin(t,5,11), sx = lerp(-.7,-2.7,k), sz = lerp(-7.3,-11.1,k); stand(sana); sp.visible = false; at(sana,sx,F,sz,lerp(N,N+.45,up)); sana.torso.rotation.x = .75*(1-up); sana.R.sh.rotation.x = sana.L.sh.rotation.x = -1*(1-up); if(t>5&&t<11) walk(sana,t*5.6,.35);
  baby(-.5,F,-8,.4,0,0,.2); pari.head.rotation.y = -ramp(t,5,7)*.9; look(22,-3.5,F+1.45,-5.0,-1.6,F+.75,-9.6); }],
[137,155,t=>{ sanaAtDoor(t,t>8); ballAt(.1,F+.11,-7.7); toysOut(); babyDone(t); boy.head.rotation.x = Math.sin(t*2)*.05; look(30,-4.35,F+1.6,-15.2,-2.75,F+1.15,-11.9); }],
[155,175,t=>{ sanaAtDoor(t,true); ballAt(.1,F+.11,-7.7); toysOut(); babyDone(t); sana.head.rotation.x = lerp(.45,.1,ramp(t,9,10)-ramp(t,13,14)); look(28,-4.0,F+1.75,-14.5,-2.35,F+1.0,-11.2); }],
// scene 7: ball through the open balcony gate, Pari follows
[175,190,t=>{ toysOut(); sanaAtDoor(t,true); const k = 1-Math.pow(1-lin(t,2.5,9),1.7); ballAt(lerp(-.1,1.2,k),F+.11,lerp(-7.6,-3.9,k),k*30); baby(-.45,F,-7.95,.36,0,0,(ramp(t,1.6,2.4)-ramp(t,3,4))*.9);
  look(24,-1.7,F+.75,-9.7,.8,F+.45,-5.2); }],
[190,203,t=>{ toysOut(); sanaAtDoor(t,true); ballAt(1.2,F+.11,-3.9); const b = ramp(t,1.5,2.5); baby(-.45,F,-7.6,lerp(.4,-2.55,b),0); pari.head.rotation.y = -.0; if(t>6.5){ const f = ramp(t,6.5,7.5); pari.root.rotation.y = lerp(-2.55,.4,f); }
  if(t<6.5) look(35,.25,F+.62,-5.9,-1.35,F+.62,-9.6); else look(50,.55,F+.42,-5.7,-.45,F+.36,-7.6); }],
[203,220,t=>{ toysOut(); sanaAtDoor(t,true); ballAt(1.35,F+.11,-3.55); const k = lin(t,.5,14.5); baby(lerp(-.4,1.2,Math.min(1,k*1.5)),F,lerp(-7.5,-4.2,k),lerp(.75,.05,ramp(k,.5,.75)),1,t*7); look(24,2.5,F+.85,-3.15,.3,F+.45,-6.6); }],
// scene 8: two houses back
[220,240,t=>{ const x = -28+t*.62; zaynWalk(x,.7,E,t); ballAt(1.35,F+.11,-3.5); baby(1.2,F,-4.1,0,1,0); if(t<9) look(40,x+3.4,1.5,2.6,x,1.25,.7); else look(26,-31-t*.05,3.3,4.6,-9,2.1,-2.6); }],
// scene 9: ball falls through the gap
[240,252,t=>{ const k = lin(t,2,6.2); if(t<6.2) ballAt(lerp(1.35,GX,k),F+.11,lerp(-3.55,-2.85,k*k),k*7); else ballDown(t-6.2,-4.6); baby(1.25,F,lerp(-4.2,-3.6,lin(t,0,4)),.1,1,t<4?t*7:0,ramp(t,4,5)*.5); if(t<6.7) look(35,3.6,F+1.0,-.1,1.2,F+.3,-3.3); else look(24,4.6,1.7,3.6,-1.2,1.5,-2.2); }],
[252,262,t=>{ sanaAtDoor(t,true); toysOut(); look(45,-3.7,F+1.55,-13.3,-2.6,F+1.32,-11.2); }],
[262,275,t=>{ const k = lin(t,2,11); baby(lerp(1.25,GX,k),F,lerp(-3.62,-3.22,k),.05,1,t*4*(k<1),.4+Math.sin(t*3)*.15); if(t<6.5) look(32,.2,F+.9,-4.35,1.5,F+.2,-2.9); else look(40,2.7,F+.35,-1.1,1.4,F+.25,-3.2); }],
// scene 10: one house back, ball reaches his feet
[275,295,t=>{ const x = lerp(-15.2,-10.9,lin(t,0,7)); const st = t>7; zaynWalk(x,.1,E,t); if(st){ stand(zayn); hold(zayn.R); zayn.head.rotation.x = lerp(.5,.75,ramp(t,7,7.6)); }
  const up = ramp(t,14,15.2); zayn.head.rotation.x = lerp(zayn.head.rotation.x,-.5,up); if(up) zayn.R.sh.rotation.x = lerp(-.75,-.35,up); const k = 1-Math.pow(1-lin(t,0,7.5),2); ballAt(lerp(-4.2,-10.5,k),.14+Math.abs(Math.sin(t*4))*.35*Math.exp(-t*.6),lerp(-.4,.1,k),k*50);
  baby(GX,F,-3.2,0,1,0,.4);
  if(t<8) look(28,-14.2,.7,3.2,-10.4,.95,-.4); else if(t<13.5) look(50,-10.2,1.5,2.1,-10.6,.55,.1); else look(60,-8.9,1.35,1.3,-10.9,1.45,.1); }],
// scene 11: the catch
[295,300,t=>{ baby(GX,F,lerp(-3.2,-2.98,lin(t,0,5)),0,1,t*6,.6+Math.sin(t*8)*.2); ballAt(-10.5,.14,.1); look(75,-9.6,1.55,.6,1.2,F+.35,-3,1.2); }],
[300,303.2,t=>{ const x = lerp(-10.7,.1,Math.pow(lin(t,0,3.3),1.25)); stand(zayn); at(zayn,x,0,lerp(.1,-1.5,lin(t,1,3.2)),E+.1); walk(zayn,t*13,.95); zayn.torso.rotation.x = .28; zayn.head.rotation.x = -.6; hold(zayn.R,-1.0,-1.2); ballAt(-10.5,.14,.1); baby(GX,F,-2.95,0,1,t*8,.7); look(26,x+3.6,1.2,3.6,x+.8,1.5,-.9,5); }],
[303.2,307,t=>{ const f = clamp(t-.35,0,.66), y0 = F+.02, y = Math.max(1.16,y0-.5*9.8*f*f), got = y<=1.17, sink = ramp(t,1.05,2.4); stand(zayn); at(zayn,lerp(.1,1.1,ramp(t,0,.55)),0,-2.3,lerp(E,E-.4,ramp(t,0,.6))); if(t<.55) walk(zayn,t*13,.9);
  hold(zayn.R,lerp(-1.7,-1.0,ramp(t,.9,1.3)),-.75,.1); hold(zayn.L,lerp(-1.7,-1.0,ramp(t,.9,1.3)),-.75,-.1); zayn.head.rotation.x = got?.35:-.7; zayn.b.position.y = -.35*sink; for(const l of [zayn.lr,zayn.ll]){ l.hp.rotation.x = -1.0*sink; l.kn.rotation.x = 1.6*sink; }
  const gx = zayn.root.position.x+.42, dy = -.35*sink; baby(got?gx:lerp(GX,gx,clamp(f/.66)),y+dy,-2.2,lerp(0,.6,clamp(f/.66)),lerp(1,.25,clamp(f/.66)),t*12,.8); ballAt(-10.5,.14,.1); look(24,4.4,1.35,1.5,.9,1.95,-2.6,t<1.1?1:4*Math.exp(-(t-1)*2)+1); }],
[307,355,t=>{ stand(zayn); at(zayn,1.1,0,-2.1,E-.55+.3); zayn.b.position.y = -.78; for(const l of [zayn.lr,zayn.ll]) l.hp.rotation.x = -1.5; zayn.lr.hp.rotation.z = -.25; zayn.ll.hp.rotation.z = .25; hold(zayn.R,-.75,-1.25,.35); hold(zayn.L,-.75,-1.25,-.35); zayn.head.rotation.x = .4+Math.sin(t*1.3)*.05; zayn.torso.rotation.z = Math.sin(t*22)*.008;
  const f = zayn.root.rotation.y; baby(1.1+Math.sin(f)*.33,.17,-2.1+Math.cos(f)*.33,f+N-.5,0,0,.2); pari.b.rotation.z = Math.sin(t*9)*.05; pari.head.rotation.x = -.35; pari.al.rotation.x = -1.3+Math.sin(t*14)*.12; ballAt(-10.5,.14,.1);
  if(t<12) look(40,3.6,.95,.1,1.35,.45,-2.0); else if(t<33) look(50,lerp(3.2,2.6,lin(t,12,33)),.8,lerp(-.4,-1.0,lin(t,12,33)),1.35,.52,-1.98,.6); else look(24,1.9,F+2.1+lin(t,33,48)*.8,-2.6,.4,.2,-1.3,.5); }],
];
// every character needs its own "where am I when I am not in the shot" state: hidden
function reset(){ for(const p of [zayn,sana,boy,passer]) p.root.visible = false; pari.root.visible = ball.visible = parcel.visible = basket.visible = slipper.visible = slipper2.visible = false; zp.visible = sp.visible = true; fdoor.rotation.y = 0; toys.forEach(q=>q.m.position.set(q.x,.08,q.z)); }

const scenes = [[0,45,'3','बड़ी सड़क'],[45,105,'4','घर का hall, शरारत'],[105,125,'5','ज़ायन गली में मुड़ता है'],[125,175,'6','घंटी और delivery boy'],[175,220,'7','खुले गेट से बालकनी'],[220,240,'8','दो घर पीछे'],[240,275,'9','ग्रिल का गैप'],[275,295,'10','एक घर पीछे'],[295,355,'11','बचाव']];
const lines = [[34.5,39,'राहगीर: भाई, सामने देखकर चलो!'],[99.5,104.5,'सना: परी! फिर सब फैला दिया? शैतान कहीं की!'],[125.5,128.5,'🔔 घंटी बजती है'],[129,135.5,'सना: परी, यहीं बैठना। मम्मा अभी आई।'],[139,144.5,'Delivery boy: Madam, parcel है। OTP बता दीजिए।'],[146,151,'सना: एक मिनट, phone में देखती हूँ...'],[164,169,'सना: message आया नहीं अभी।'],
  [254,260.5,'सना: चार... सात... दो...'],[307.5,313,'(परी ज़ोर से रोती है)'],[320,326,'ज़ायन: कुछ नहीं हुआ... कुछ नहीं हुआ...'],[329,334,'ज़ायन: मैंने पकड़ लिया।']];
function text(s,x,y,size,align,pad){ ctx.font = `700 ${size}px Dev, sans-serif`; ctx.textAlign = align; const w = ctx.measureText(s).width, l = align==='center'?x-w/2:x; ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(l-pad,y-size*1.05,w+pad*2,size*1.5); ctx.fillStyle = '#fff'; ctx.fillText(s,x,y); }
const tag = new THREE.Vector3();
function marker(){ tag.set(1.2,7.4,-4).project(c); if(tag.z>1||Math.abs(tag.x)>.95) return; const x = (tag.x+1)*W/2, y = Math.max(110,(1-tag.y)*H/2);
  text('सना का घर',x,y-22,22,'center',8); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.moveTo(x-10,y-8); ctx.lineTo(x+10,y-8); ctx.lineTo(x,y+8); ctx.fill(); }
export function renderAt(out){ const time = story(out); T = time; reset(); people(time);
  const s = shots.find(q=>time<q[1]) || shots[shots.length-1];
  extras.forEach(e=>{ stand(e.p); e.p.root.visible = time<125; const z = ((e.z+e.v*time)%60+60)%60-12; at(e.p,Math.abs(e.x+79.5)<.9?e.x+1.8:e.x,0,z,e.v>0?So:N); e.p.root.visible = time<125 && !(time>=27&&time<45&&e.p.root.position.x<-77.4&&e.p.root.position.x>-81&&z<24&&z>-12&&Math.abs(z-(22-(time-27)*1.05))<9); walk(e.p,time*5.4+e.x*9,.4); });
  reel.setHSL((Math.floor(time/1.6)*.37)%1,.75,.6); screen.color.copy(reel);
  s[2](time-s[0]); clearLens(); renderer.render(S,c); ctx.drawImage(renderer.domElement,0,0);
  const sc = scenes.find(q=>time<q[1]) || scenes[scenes.length-1]; text(`Scene ${sc[2]}: ${sc[3]}`,28,48,24,'left',12);
  if((time>=109&&time<125)||(time>=229&&time<240)||(time>=275&&time<283)) marker(); const l = lines.find(q=>time>=q[0]&&time<q[1]); if(l) text(l[2],W/2,H-46,32,'center',18);
}

// ---------- where the camera stands: [from, to, subject distance, place]. Big view = the set, small view = what the lens sees.
const CAMS = [[3,6,5,'बगल से, साथ-साथ चलता है'],[17,20,1.2,'कंधे के पीछे से, phone पर'],[33.5,36.5,4,'सामने से, पीछे हटता हुआ'],[48,51,3.6,'Hall के कोने से, चौड़ा'],[63,66,2.4,'बच्ची की ऊँचाई, सामने से'],
  [73.6,76.6,3.2,'बच्ची की ऊँचाई, परदे के सामने'],[86,89,3.4,'फ़र्श के पास, नीचे से'],[96,99,4.5,'Hall के पीछे के कोने से'],[109.5,112.5,11,'पीछे से, सिर से ऊपर'],[128,131,4,'सोफ़े की तरफ़ से, चौड़ा'],
  [141,144,3.4,'सीढ़ी की तरफ़ से'],[164,167,3,'Delivery boy के पीछे से'],[178,181,3,'परी के पीछे से'],[197.5,200.4,2,'परी के चेहरे के सामने'],[212,215,2.6,'बालकनी से अंदर की ओर'],
  [221,224,3.6,'सामने से, साथ चलता हुआ'],[231,234,7,'पीछे ऊपर से, चौड़ा'],[244.2,246.6,3.8,'बालकनी के बाहर से'],[254,257,1.8,'सना के पास, बगल से'],[270,273,2.4,'ग्रिल के बाहर, सामने से'],
  [277,280,4,'नीचे से, सड़क के पास'],[283.5,286.5,2.4,'ऊपर से, पैरों पर'],[289.4,292.4,2.2,'चेहरे के पास'],[296,298.9,10.5,'ज़ायन की नज़र से, नीचे से ऊपर'],[300.4,303.1,5,'बगल से, साथ दौड़ता हुआ'],
  [303.3,306.3,5,'सड़क से, नीचे से ऊपर'],[309,312,2.6,'ज़मीन के पास'],[327,330,1.9,'धीरे-धीरे पास जाता है'],[343,346,5.6,'बालकनी से सीधे नीचे']];
const EACH = 2.1;
export const CAM_DURATION = CAMS.length*EACH;
const rig = grp(S); rig.visible = false;
const flat = (col,o=1) => new THREE.MeshBasicMaterial({color:col,transparent:o<1,opacity:o,side:THREE.DoubleSide,depthWrite:o===1});
const body = grp(rig); box(body,flat(0x15803d),.34,.3,.46,0,0,.23); box(body,flat(0x22c55e),.2,.12,.3,0,.22,.25);
{ const l = add(body,new THREE.CylinderGeometry(.11,.13,.2,20),flat(0x0b3b1d),0,0,-.08); l.rotation.x = Math.PI/2; }
body.children.forEach((m,i)=>{ m.material.depthTest = false; m.renderOrder = 10+i; });   // never hidden behind a roof
const coneGeo = new THREE.BufferGeometry(), cone = new THREE.Mesh(coneGeo,flat(0x22c55e,.22)), lineGeo = new THREE.BufferGeometry(), edges = new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color:0x16a34a}));
cone.frustumCulled = edges.frustumCulled = false; rig.add(cone,edges);
const eye = new THREE.PerspectiveCamera(40, W/H, .1, 600), mid = new THREE.Vector3(), fwd = new THREE.Vector3();
const small = document.createElement('canvas'); small.width = 512; small.height = 288; const sctx = small.getContext('2d');
export function renderCams(out){
  const i = Math.min(CAMS.length-1,Math.floor(out/EACH)), [a,b,dist,place] = CAMS[i], time = lerp(a,b,(out-i*EACH)/EACH);
  T = time; reset(); people(time); const sh = shots.find(q=>time<q[1]); sh[2](time-sh[0]); clearLens();
  rig.visible = false; roof.visible = true; south.forEach(h=>h.visible = true); renderer.render(S,c); sctx.drawImage(renderer.domElement,0,0,512,288);
  c.updateMatrixWorld(); rig.visible = true; rig.position.copy(c.position); rig.quaternion.copy(c.quaternion);
  const size = clamp(dist/4,.5,1.5); body.scale.setScalar(size);
  const h = Math.tan(c.fov*Math.PI/360)*dist, w = h*W/H, P = [[0,0,0],[-w,-h,-dist],[w,-h,-dist],[w,h,-dist],[-w,h,-dist]], tri = [0,1,2,0,2,3,0,3,4,0,4,1], ln = [0,1,0,2,0,3,0,4,1,2,2,3,3,4,4,1];
  coneGeo.setAttribute('position',new THREE.Float32BufferAttribute(tri.flatMap(k=>P[k]),3)); lineGeo.setAttribute('position',new THREE.Float32BufferAttribute(ln.flatMap(k=>P[k]),3));
  roof.visible = false; south.forEach(q=>q.visible = false);
  c.getWorldDirection(fwd); mid.copy(c.position).addScaledVector(fwd,dist*.5); const d = Math.max(4.2,dist*1.25+2.2), inside = c.position.y>F && c.position.z<-3;
  eye.position.set(mid.x+d*.45,mid.y+d*(inside?1.25:.95),mid.z+d*(inside?.55:.95)); eye.lookAt(mid); eye.setViewOffset(W,H,130,30,W,H); renderer.render(S,eye); rig.visible = false;
  ctx.drawImage(renderer.domElement,0,0);
  ctx.fillStyle = '#22c55e'; ctx.fillRect(W-540,H-316,520,296); ctx.drawImage(small,W-536,H-312); text('Camera को यह दिखता है',W-280,H-330,20,'center',10);
  text(`Shot ${i+1} / ${CAMS.length}   ${Math.round(c.getFocalLength())} mm`,28,52,28,'left',12); text('Camera: '+place,28,104,28,'left',12);
}
