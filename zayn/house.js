// The house, fixed once: 360 view outside, roof off, hall, the baby's path, the 10 inch railing gap, heights, and the colour of every person.
// Units are metres. The front looks to +z. Front wall x -4..4 at z=0, house goes back to z=-8, first floor at y=F.
import * as THREE from 'three';
export const DURATION = 66, LANE = 26;   // the lane clip follows the house clip
const W = 1280, H = 720, F = 3.3, TOP = 6.1, GAP = .254, BAR = .03;
const R = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true}); R.setSize(W,H,false);
export const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d'), M = c => new THREE.MeshLambertMaterial({color:c});
const wall = M(0xbd6b4e), cream = M(0xe8d3ab), tile = M(0xa5523a), rail = M(0xb4b8c0), wood = M(0x8a5a34), dark = M(0x3c2a1e), glass = M(0x5b7186), inner = M(0xe6b58c), floorM = M(0xd9c7a8),
  sofa = M(0x6fa3a0), mat = M(0x8fb8b0), black = M(0x151515), skin = M(0xd9a066), hair = M(0x1c1c1c), green = M(0x4c8a4a), pot = M(0xa8583f), road = M(0x55585c), pave = M(0xb4afa4), red = M(0xc02a22), yellow = M(0xffd21f), white = M(0xf2f2f2);
const S = new THREE.Scene(); S.background = new THREE.Color(0xbfd3e6); S.add(new THREE.HemisphereLight(0xffffff,0x9a9080,2.3)); const sun = new THREE.DirectionalLight(0xfff0d8,1.5); sun.position.set(-14,30,24); S.add(sun);
const c = new THREE.PerspectiveCamera(45,W/H,.05,300);
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x)), lin = (t,a,b) => clamp((t-a)/(b-a)), ramp = (t,a,b) => { const x = lin(t,a,b); return x*x*(3-2*x); }, lerp = (a,b,k) => a+(b-a)*k;
const grp = (p,x=0,y=0,z=0) => { const g = new THREE.Group(); g.position.set(x,y,z); p.add(g); return g; };
const add = (p,geo,m,x=0,y=0,z=0) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); p.add(o); return o; };
const box = (p,m,w,h,d,x,y,z) => add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z), orb = (p,m,r,x,y,z) => add(p,new THREE.SphereGeometry(r,20,14),m,x,y,z), cyl = (p,m,r,h,x,y,z) => add(p,new THREE.CylinderGeometry(r,r,h,12),m,x,y,z);

// ---------- ground
const world = grp(S); box(world,M(0x8f9a78),70,.1,70,0,-.12,0); box(world,pave,13,.12,13.4,0,-.05,-2.2); box(world,road,70,.1,6,0,-.06,8); box(world,road,6,.1,70,10.4,-.06,0);
// ---------- house. A wall with one opening: [centre, width, bottom, top]
const home = grp(S);
function wallX(p,m,x0,x1,y0,y1,z,t,open){ const cuts = [...open].sort((a,b)=>a[0]-b[0]); let x = x0; for(const [cx,w,b,tp] of cuts){ const a = cx-w/2; if(a>x) box(p,m,a-x,y1-y0,t,(a+x)/2,(y0+y1)/2,z); if(b>y0) box(p,m,w,b-y0,t,cx,(b+y0)/2,z); if(tp<y1) box(p,m,w,y1-tp,t,cx,(tp+y1)/2,z); x = cx+w/2; } if(x1>x) box(p,m,x1-x,y1-y0,t,(x+x1)/2,(y0+y1)/2,z); }
const D = [0,.95], WIN = [[-2.6,1.3],[2.6,1.3]];
wallX(home,wall,-4,4,0,F,0,.2,[[0,.95,0,2.1],...WIN.map(([x,w])=>[x,w,.9,2.1])]);
wallX(home,wall,-4,4,F,TOP,0,.2,[[0,.95,F,F+2.1],...WIN.map(([x,w])=>[x,w,F+.9,F+2.1])]);
box(home,wall,.2,TOP,8,-4,TOP/2,-4); box(home,wall,.2,TOP,8,4,TOP/2,-4); wallX(home,wall,-4,4,0,TOP,-8,.2,[[2.6,1.2,F+.9,F+2]]);
box(home,glass,1.2,1.1,.05,2.6,F+1.45,-8);
for(const y of [0,F]){ for(const [x,w] of WIN){ box(home,glass,w,1.2,.05,x,y+1.5,-.02); box(home,cream,w+.3,.14,.3,x,y+2.17,.05); box(home,cream,w+.3,.14,.3,x,y+.84,.05); for(const s of [-1,1]) box(home,cream,.13,1.4,.26,x+s*(w/2+.06),y+1.5,.05); box(home,wood,.07,1.2,.09,x,y+1.5,.02); }
  for(const s of [-1,1]) box(home,cream,.13,2.15,.26,s*.54,y+1.07,.05); box(home,cream,1.22,.14,.3,0,y+2.17,.05); }
const gdoor = box(home,wood,.92,2.08,.06,0,1.04,-.02); orb(home,cream,.04,.33,1.05,.05);           // ground door, closed
const bdoor = grp(home,-.47,F,-.05); box(bdoor,wood,.92,2.08,.05,.46,1.04,0); bdoor.rotation.y = 1.75;  // balcony door, left open into the hall
for(const x of [-3.9,3.9]) box(home,cream,.42,TOP,.4,x,TOP/2,-.02);
// balcony
box(home,cream,8.6,.28,1.4,0,F-.14,.72); box(home,wall,8.5,.3,1.3,0,F-.42,.68); box(home,cream,8.6,.1,1.42,0,F-.6,.72);
const RZ = 1.32, RX = 4.2, bars = []; const pitch = GAP+BAR;
for(let x=pitch/2; x<RX; x+=pitch) for(const s of [-1,1]) bars.push(cyl(home,rail,BAR/2,.95,s*x,F+.475,RZ));
for(let z=RZ-pitch; z>.15; z-=pitch) for(const s of [-1,1]) cyl(home,rail,BAR/2,.95,s*RX,F+.475,z);
for(const s of [-1,1]) cyl(home,rail,.025,.98,s*RX,F+.49,RZ);
box(home,rail,2*RX+.05,.05,.06,0,F+.97,RZ); for(const s of [-1,1]) box(home,rail,.06,.05,RZ-.1,s*RX,F+.97,(RZ+.1)/2);
box(home,wood,.9,.06,.4,-2.7,F+.42,.42); box(home,wood,.9,.5,.05,-2.7,F+.7,.2); for(const x of [-3.1,-2.3]) box(home,wood,.05,.42,.38,x,F+.21,.42);   // bench
cyl(home,pot,.14,.22,3.4,F+.11,.5); orb(home,green,.24,3.4,F+.4,.5);
for(const [x,col] of [[2.1,0x7a56b8],[2.6,0xf0c4a0],[3.1,0x7fc0c8]]) box(home,M(col),.38,.45,.02,x,F+1.75,.75); box(home,black,1.7,.012,.012,2.6,F+1.98,.75);
// roof (its own group so that it can be lifted off)
const roof = grp(S); { const RH = 1.75, a = Math.atan2(RH,4.7), L = Math.hypot(RH,4.7); for(const s of [-1,1]){ const p = box(roof,tile,L,.16,10.2,s*4.7/2,TOP+RH/2+.05,-3.6); p.rotation.z = -s*a; }
  const g = new THREE.Shape([new THREE.Vector2(-4,0),new THREE.Vector2(4,0),new THREE.Vector2(0,1.5)]); for(const z of [0,-8]) add(roof,new THREE.ExtrudeGeometry(g,{depth:.12,bevelEnabled:false}),wall,0,TOP,z-.06); box(roof,cream,.4,.7,.1,0,TOP+.72,.1); box(roof,cream,8,.1,7.8,0,TOP,-4); box(roof,cream,8.6,.14,1.5,0,TOP-.05,.7); }
// the lane: every other house is a copy of this one (same lines, roof, balcony, railing), only the wall colour differs. Copied before the hall is added.
const lane = grp(S); lane.visible = false;
{ const spots = [[-36,0,0xe9c46a],[-24,0,0x7fa8c9],[-12,0,0x8fbf9a],[23,0,0xb9a3cf],[-36,1,0xd9d2c5],[-24,1,0xe39aa0],[-12,1,0xc9b458],[0,1,0x6fa8a0],[23,1,0xd8c3a0]];
  for(const [x,far,col] of spots){ const g = grp(lane,x,0,far?16:0); if(far) g.rotation.y = Math.PI; const m = M(col);
    for(const part of [home,roof]){ const k = part.clone(true); k.traverse(o=>{ if(o.material===wall) o.material = m; }); g.add(k); if(part===home) k.children[home.children.indexOf(bdoor)].visible = false; }
    box(g,wood,.93,2.08,.06,0,F+1.04,.03);   // balcony door shut
    box(g,pave,x===23?9:12,.12,7,0,-.045,-1); box(g,M(0x8f9a78),9,.1,6,0,-.05,-9); for(const px of [3.1,3.6]){ cyl(g,pot,.2,.32,px+.4,.16,.9); orb(g,green,.45,px+.4,.8,.9); } } }
// upstairs hall: z 0..-5.5, landing and stairs behind it
box(home,floorM,7.8,.12,7.8,0,F-.06,-4);
const HZ = -5.5; wallX(home,inner,-3.9,3.9,F,TOP,HZ,.12,[[-1.9,1,F,F+2.1]]);
for(const x of [-3.88,3.88]) box(home,inner,.04,TOP-F,5.4,x,(F+TOP)/2,-2.75);
wallX(home,inner,-3.9,3.9,F,TOP,-.12,.04,[[0,.95,F,F+2.1],...WIN.map(([x,w])=>[x,w,F+.9,F+2.1])]);
const gate = grp(home,-2.4,F,HZ); box(gate,dark,.98,2.08,.06,.49,1.04,0);
for(let i=0;i<11;i++) box(home,pave,.4,.14,1.1,-.3+i*.38,F+.02-(i*.02),-6.9);           // stair head
box(home,black,.08,.95,1.65,3.82,F+1.35,-2.75); box(home,wood,.42,.45,2,3.6,F+.22,-2.75);  // TV and its unit
box(home,sofa,.85,.42,2.3,-3.35,F+.21,-2.75); box(home,sofa,.22,.85,2.3,-3.7,F+.42,-2.75); for(const z of [-3.95,-1.55]) box(home,sofa,.85,.62,.2,-3.35,F+.31,z);
box(home,mat,2.5,.03,2,.5,F+.02,-2.9); const toy = grp(home,1.3,F,-3.5); box(toy,red,.5,.28,.36,0,.17,0); for(const [x,z,m] of [[.2,-2.5,white],[.95,-2.3,green],[-.2,-3.4,red],[1.4,-2.7,white]]) box(home,m,.11,.11,.11,x,F+.09,z);
for(const [y,z] of [[1.6,-1.5],[1.6,-4.1]]) box(home,white,.03,.4,.32,3.85,F+y,z);
// garden
for(const [x,z] of [[3.1,.9],[3.6,1.3]]){ cyl(world,pot,.2,.32,x+.5,.16,z); orb(world,green,.5,x+.5,.85,z); }

// ---------- people: every person owns one colour, never used twice
function person(col,h){ const root = grp(S), m = M(col), b = grp(root); b.scale.setScalar(h/1.72); add(b,new THREE.CapsuleGeometry(.19,.34,6,14),m,0,1.15,0); const hd = grp(b,0,1.57,0); orb(hd,skin,.125,0,0,0).scale.y = 1.15; orb(hd,hair,.135,0,.04,-.03); orb(hd,skin,.025,0,-.01,.13);
  const arm = s => { const g = grp(b,s*.25,1.35,0); add(g,new THREE.CapsuleGeometry(.055,.24,4,10),m,0,-.15,0); add(g,new THREE.CapsuleGeometry(.045,.24,4,10),skin,0,-.43,0); return g; };
  const A = [arm(-1),arm(1)]; const G = [-1,1].map(s=>{ const g = grp(b,s*.1,.86,0); add(g,new THREE.CapsuleGeometry(.08,.62,4,10),m,0,-.4,0); add(g,new THREE.CapsuleGeometry(.07,.1,4,10),hair,0,-.77,.03); return g; }); return {root,A,G,h}; }
function baby(col){ const root = grp(S), m = M(col), b = grp(root,0,.2,0); const t = add(b,new THREE.CapsuleGeometry(.088,.2,6,14),m); t.rotation.x = Math.PI/2; const hd = grp(b,0,.11,.24); orb(hd,skin,.085,0,0,0); orb(hd,hair,.09,0,.022,-.018); orb(hd,skin,.018,0,-.01,.088); cyl(hd,hair,.012,.09,0,.13,0);
  const L = [[-.075,.13],[.075,.13],[-.07,-.13],[.07,-.13]].map(([x,z],i)=>{ const g = grp(b,x,-.02,z); add(g,new THREE.CapsuleGeometry(.03,.1,4,8),skin,0,-.08,0); return g; }); return {root,L,hd}; }
const CAST = [['ज़ायन',0x2a6fd6,1.72],['माँ',0xe05a94,1.62],['बच्ची',0xe8761e,0],['पिता',0x1f9e8f,1.74],['Delivery boy',0xc02a22,1.72],['डॉक्टर',0xffffff,1.73],['जज',0x15151c,1.72]];
const ROAD = [['1 चायवाला',0x8b5a2b,1.68],['2 सब्ज़ीवाली',0x5d8a2f,1.56],['3 बुज़ुर्ग',0x9a9aa2,1.62],['4 पड़ोसन',0x7a3fb0,1.58],['5 छात्र',0x35c2e8,1.7],['6 छात्रा',0xb9c2ff,1.6],['7 मज़दूर',0xd6c21a,1.7],['8 दुकानदार',0x7b1733,1.74],['9 Scooter वाला',0x1c4b2c,1.72],['10 चाची',0xf3e6bd,1.55]];
const main = CAST.map(([n,col,h])=>h?person(col,h):baby(col)), roadP = ROAD.map(([n,col,h])=>person(col,h)), zayn = main[0], pari = main[2];
const phone = box(zayn.A[0],black,.08,.16,.015,0,-.62,.05), ball = orb(S,yellow,.1,0,0,0);
const dots = Array.from({length:26},()=>orb(S,red,.035,0,0,0));
const PATH = [[.5,-2.7],[.25,-1.9],[.05,-1],[0,-.3],[0,.55],[0,1.05]];
const along = k => { const u = clamp(k,0,.9999)*(PATH.length-1), i = Math.floor(u), f = u-i; return [lerp(PATH[i][0],PATH[i+1][0],f),lerp(PATH[i][1],PATH[i+1][1],f),Math.atan2(PATH[i+1][0]-PATH[i][0],PATH[i+1][1]-PATH[i][1])]; };

// ---------- drawing
const v = new THREE.Vector3();
function text(s,x,y,size,align='center',col='#fff'){ ctx.font = `700 ${size}px Arial, Dev`; ctx.textAlign = align; const w = ctx.measureText(s).width, x0 = align==='center'?x-w/2:x; ctx.fillStyle = 'rgba(0,0,0,.66)'; ctx.fillRect(x0-10,y-size,w+20,size*1.42); ctx.fillStyle = col; ctx.fillText(s,x,y); }
const pin = (s,x,y,z,size=22,col) => { v.set(x,y,z).project(c); if(v.z<1&&Math.abs(v.x)<.93&&Math.abs(v.y)<.93) text(s,(v.x+1)*W/2,(1-v.y)*H/2,size,'center',col); };
const pt = (x,y,z) => { v.set(x,y,z).project(c); return [(v.x+1)*W/2,(1-v.y)*H/2]; };
function measure(a,b,s,dx,dy,tick=10){ const p = pt(...a), q = pt(...b), an = Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2; ctx.strokeStyle = '#ffe23b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); for(const e of [p,q]){ ctx.moveTo(e[0]-Math.cos(an)*tick,e[1]-Math.sin(an)*tick); ctx.lineTo(e[0]+Math.cos(an)*tick,e[1]+Math.sin(an)*tick); } ctx.stroke(); text(s,(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy,24,'center','#ffe23b'); }
const look = (fov,x,y,z,a,b,d) => { c.fov = fov; c.position.set(x,y,z); c.lookAt(a,b,d); c.updateProjectionMatrix(); c.updateMatrixWorld(); };
const put = (p,x,y,z,f=0) => { p.root.visible = true; p.root.position.set(x,y,z); p.root.rotation.set(0,f,0); };
const step = (p,ph,a=.45) => { const s = Math.sin(ph); p.G[0].rotation.x = -s*a; p.G[1].rotation.x = s*a; p.A[0].rotation.x = s*a*.7; p.A[1].rotation.x = -s*a*.7; };
const crawl = t => pari.L.forEach((g,i)=>g.rotation.x = Math.sin(t*8+(i===0||i===3?0:Math.PI))*.5);
export function renderAt(t){
  [...main,...roadP].forEach(p=>p.root.visible = false); dots.forEach(d=>d.visible = false); ball.visible = false; home.visible = world.visible = roof.visible = true; S.background.set(0xbfd3e6); lane.visible = t>=66; for(const p of [...main,...roadP]) if(p.A) [...p.A,...p.G].forEach(a=>a.rotation.set(0,0,0)); bars.forEach(b=>b.material = rail);
  let title = '', draw = () => {};
  if(t<20){ const a = -.6+Math.PI*2*ramp(t,.5,19.5); look(42,Math.sin(a)*19,lerp(5,7,ramp(t,2,8)),-3+Math.cos(a)*19,0,3.5,-3);
    const dg = (x,z) => Math.sin(a)*x+Math.cos(a)*z; title = 'घर बाहर से, चारों तरफ़';
    draw = () => { if(dg(0,1)>.5){ pin('सामने: बालकनी सिर्फ़ यहाँ',0,TOP+2.5,0); } if(dg(1,0)>.6) pin('दाईं दीवार: सादी',4.1,4.6,-4); if(dg(-1,0)>.6) pin('बाईं दीवार: सादी',-4.1,4.6,-4); if(dg(0,-1)>.6) pin('पीछे: एक छोटी खिड़की',0,4,-8.1); }; }
  else if(t<31){ roof.visible = false; const a = -.75+(t-20)*.075; look(40,Math.sin(a)*11,F+10.5,-2.6+Math.cos(a)*11,0,F,-2.6); title = 'पहली मंज़िल, छत हटाकर';
    draw = () => { pin('TV',3.7,F+2,-2.75); pin('सोफ़ा',-3.4,F+1.1,-2.75); pin('खिलौने',.6,F+.5,-2.9); pin('मेन गेट (माँ यहाँ जाती है)',-1.9,F+2.5,HZ); pin('सीढ़ी',1.5,F+.5,-6.9); pin('बालकनी का खुला गेट',0,F+2.4,0); pin('बालकनी',2.3,F+.3,.9); }; }
  else if(t<41){ roof.visible = true; const a = -Math.PI/2+Math.PI*2*ramp(t,31.3,40.7); const x = -.6, z = -2.7; look(70,x,F+1.5,z,x+Math.cos(a)*3,F+1.15,z+Math.sin(a)*3); title = 'Hall के अंदर, एक पूरा चक्कर';
    draw = () => { pin('TV',3.8,F+2.1,-2.75); pin('मेन गेट',-1.9,F+1.9,HZ); pin('सोफ़ा',-3.5,F+1.1,-2.75); pin('बालकनी का गेट',0,F+1.9,0); }; }
  else if(t<49){ roof.visible = false; const k = lin(t,42,48); const [x,z,f] = along(k); look(42,-1.6,F+7.6,-.5,.1,F,-1); put(pari,x,F+.02,z,f); if(k<1&&k>0) crawl(t); dots.forEach((d,i)=>{ const [a,b] = along(i/25); d.visible = i/25>k+.03; d.position.set(a,F+.07,b); });
    title = 'बच्ची का रास्ता: hall → खुला गेट → ग्रिल'; draw = () => { pin('खिलौने',1.6,F+.3,-3.3); pin('खुला गेट',-1,F+.1,-.6); pin('बालकनी',1.6,F+.1,.7); pin('मेन गेट',-1.9,F+.3,-5.2); }; }
  else if(t<56){ look(30,lerp(1.5,.9,ramp(t,49,55)),F+.75,RZ+lerp(4.4,3,ramp(t,49,55)),0,F+.4,RZ); const [x,z] = [0,lerp(.9,1.08,ramp(t,50,54))]; put(pari,x,F+.02,z,0); if(t<54) crawl(t*.6);
    title = 'ग्रिल का गैप: 10 इंच, हर जगह बराबर'; draw = () => { measure([-GAP/2,F+.68,RZ],[GAP/2,F+.68,RZ],'10 इंच',0,-26); }; }
  else if(t<60){ look(34,-2.5,2.3,15.5,-.2,3.1,0); put(zayn,-.9,.02,2.3,.0); zayn.A[1].rotation.x = -2.9; zayn.A[0].rotation.x = -2.9; put(pari,0,F+.02,1.05,0); title = 'ऊँचाई: हाथ उठाकर भी बालकनी तक नहीं पहुँचता';
    draw = () => { measure([1.3,.02,1.5],[1.3,F,1.5],'करीब 11 फ़ीट',95,0); measure([-1.7,.02,2.3],[-1.7,1.72,2.3],'5 फ़ीट 8 इंच',-100,0); }; }
  else if(t>=66){ const u = t-66, zx = u<9 ? -44 : lerp(-31,-8,lin(u,9,20));
    roadP.forEach((p,i)=>{ const still = [0,1,3,7].includes(i), dir = i%2?1:-1, x = still ? [-30,-19,0,-17.8,0,0,0,-6.5][i] : ((-33+i*7+dir*u*1.1+40)%50+50)%50-40, z = still ? [10.4,5.2,0,5.2,0,0,0,10.6][i] : (dir>0?9.7:6.3);
      put(p,x,0,z,still?(z>8?Math.PI:0):dir*Math.PI/2); if(!still) step(p,u*5+i); });
    put(zayn,zx,0,8,Math.PI/2); step(zayn,u*5.4); zayn.A[0].rotation.x = -1.1;
    if(u<9){ const k = ramp(u,0,9); look(46,lerp(-54,-34,k),lerp(20,15,k),lerp(24,21,k),lerp(-18,-8,k),1,4); title = 'पूरी गली: घर एक जैसे, सिर्फ़ रंग अलग'; }
    else if(u<20){ look(48,zx-5.5,3.1,8.9,zx+9,2.5,6.2); title = u<14.7 ? 'ज़ायन की तरफ़ से: दो घर पीछे' : 'ज़ायन की तरफ़ से: एक घर पीछे'; }
    else { zayn.root.visible = false; roadP.forEach(p=>p.root.visible = false); lane.children.forEach(g=>g.visible = g.rotation.y===0); look(40,lerp(-15,-9,ramp(u,20,26)),4.6,27,lerp(-15,-9,ramp(u,20,26)),3.5,0); title = 'सामने से: वही लाइनिंग, वही छत, सबमें बालकनी'; }
    if(u<20) lane.children.forEach(g=>g.visible = true);
    draw = () => { if(u<9||u>=20) pin('बच्ची का घर',0,TOP+2.6,0,24,'#ffe23b'); else if(u<18) pin('बच्ची का घर',0,F-.4,1.4,20,'#ffe23b'); }; }
  else { home.visible = roof.visible = world.visible = false; S.background.set(0xcfd4d8); look(30,0,1.6,13.4,0,1.55,0); main.forEach((p,i)=>put(p,(i-3)*1.5,2.05,0,i===2?.7:0)); roadP.forEach((p,i)=>put(p,(i-4.5)*1.12,-.45,0,0));
    title = 'हर इंसान का अपना रंग, कोई रंग दोबारा नहीं'; draw = () => { CAST.forEach(([n],i)=>pin(n,(i-3)*1.5,1.78,0,20)); ROAD.forEach(([n],i)=>pin(n,(i-4.5)*1.12,-.72,0,15)); }; }
  R.render(S,c); ctx.drawImage(R.domElement,0,0); draw(); text(title,28,52,28,'left');
}

// ---------- opening: drone down to Zayn on the main road, delivery scooter passes him, parks in the side gap by the baby's house
export const OPEN = 60;
const openG = grp(S); openG.visible = false;
box(openG,M(0x8f9a78),260,.1,200,-20,-.16,8);
box(openG,road,32,.1,6,-42,-.055,8); box(openG,road,9,.1,110,-55,-.05,8);                         // lane to the main road, main road
for(const z of [-25,41]) box(openG,road,49.4,.1,6,-17.3,-.057,z);                                  // back roads behind each row of new houses
box(openG,road,6,.1,14,10.4,-.058,41.5);
for(const [z,turn,cols] of [[-21,Math.PI,[0xd98c5f,0x9db4d6,0xbfd39a,0xd7a9c7]],[37,0,[0x8fc7c2,0xe6d08a,0xc3b1dd,0xc9c2b4]]]) [-36,-24,-12,0].forEach((x,i)=>{
  const g = grp(openG,x,0,z); g.rotation.y = turn; const m = M(cols[i]);
  for(const part of [home,roof]){ const k = part.clone(true); k.traverse(o=>{ if(o.material===wall) o.material = m; }); g.add(k); if(part===home) k.children[home.children.indexOf(bdoor)].visible = false; }
  box(g,wood,.93,2.08,.06,0,F+1.04,.03); box(g,pave,11,.12,7,0,-.045,-1); });
const SHOPS = ['चाय की दुकान','कपड़े की दुकान','सब्ज़ी की दुकान','किराना स्टोर','दवाई की दुकान','मिठाई की दुकान','Mobile Repair','जूते की दुकान','नाई की दुकान','फल की दुकान','किताब की दुकान','दर्ज़ी की दुकान','बर्तन भंडार','खिलौने की दुकान'];
const signs = []; let n = 0;
for(let i=0;i<16;i++){ const s = i%2?1:-1, z = -34+Math.floor(i/2)*11; if(Math.abs(z-8)<6) continue; const g = grp(openG,-55+s*8.5,0,z);
  box(g,M([0xd9d2c5,0xc9b458,0x7fa8c9,0xe39aa0,0x8fbf9a][i%5]),4.5,3.4,7,0,1.7,0); box(g,M([0xb0468e,0x2f7f9f,0xd07a2a,0x3c7a4a][i%4]),1.6,.12,6.4,-s*2.9,2.4,0); box(g,wood,1.2,.8,4,-s*3,.4,0); for(let k=0;k<5;k++) orb(g,M([0xd62c2c,0x7bb32e,0xf0a020][k%3]),.2,-s*3,.95,-1.4+k*.7);
  signs.push({g,s,name:SHOPS[n++]}); }
const paint = () => { for(const q of signs.splice(0)){ const cv = document.createElement('canvas'); cv.width = 768; cv.height = 140; const x = cv.getContext('2d');   // drawn on first use, after the font has loaded
  x.fillStyle = '#fff6da'; x.fillRect(0,0,768,140); x.strokeStyle = '#8a2b1d'; x.lineWidth = 12; x.strokeRect(6,6,756,128); x.fillStyle = '#8a2b1d'; x.font = '700 76px Dev'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.name,384,74,720);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshBasicMaterial({map:tx})); p.position.set(-q.s*2.3,3.05,0); p.rotation.y = -q.s*Math.PI/2; q.g.add(p); } };
for(let i=0;i<70;i++){ const x = -100+(i*37)%160, z = i%2 ? -18-(i*13)%40 : 34+(i*17)%35; if((x>-68&&x<-42)||(x>-46&&x<16&&z>-33&&z<49)) continue; cyl(openG,wood,.18,1.6,x,.8,z); orb(openG,green,1.2+(i%3)*.3,x,2.4,z); }
const scoot = grp(openG), rider = person(0xc02a22,1.72); scoot.add(rider.root); rider.root.position.set(0,-.08,-.18);
rider.G.forEach(g=>g.rotation.x = -1.35); rider.A.forEach(a=>a.rotation.x = -1.15);
const sm = M(0x2b2f36); for(const z of [-.62,.68]){ const w = cyl(scoot,black,.26,.13,0,.26,z); w.rotation.z = Math.PI/2; }
box(scoot,sm,.36,.34,.8,0,.52,-.28); box(scoot,black,.3,.08,.62,0,.73,-.2); box(scoot,sm,.3,.07,.55,0,.3,.28); const front = box(scoot,sm,.3,.85,.14,0,.7,.6); front.rotation.x = -.22; box(scoot,black,.62,.05,.06,0,1.13,.52);
const parcel = box(scoot,M(0xb98a52),.5,.46,.46,0,1.02,-.78);
const track = pts => s => { let i = 0, d = s; for(;i<pts.length-2;i++){ const l = Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]); if(d<=l) break; d -= l; }
  const [ax,az] = pts[i], [bx,bz] = pts[i+1], l = Math.hypot(bx-ax,bz-az); return [ax+(bx-ax)*d/l, az+(bz-az)*d/l, Math.atan2(bx-ax,bz-az)]; };
const round = (pts,r) => { const out = [pts[0]]; for(let i=1;i<pts.length-1;i++){ const b = pts[i], near = p => { const dx = p[0]-b[0], dz = p[1]-b[1], l = Math.hypot(dx,dz), k = Math.min(r,l/2)/l; return [b[0]+dx*k, b[1]+dz*k]; };
  const a = near(pts[i-1]), c = near(pts[i+1]); for(let j=0;j<=16;j++){ const u = j/16; out.push([0,1].map(q=>(1-u)*(1-u)*a[q]+2*u*(1-u)*b[q]+u*u*c[q])); } } out.push(pts.at(-1)); return out; };     // bends instead of sharp corners
const len = pts => pts.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);
const ridePts = round([[-53,31],[-53,9.3],[-6,9.3],[-6,1.2]],6), walkPts = round([[-55.6,45],[-55.6,7.2],[-12,7.2]],4);
const ride = track(ridePts), RIDE = len(ridePts);                              // the blue line on the user's map
const walk = track(walkPts);                                            // the black line
// scooter distance over time: pulls away, slows for both turns, eases to a stop
const CORNERS = [len([[0,0],[0,21.7]]), 0]; CORNERS[1] = RIDE-8.1;
const table = [0]; { let d = 0, v = 4; for(let i=0;d<RIDE && i<2000;i++){ const t = 3.5+i/48; let want = t<5.5 ? 4 : Math.min(8, Math.sqrt(2*1.8*(RIDE-d))+.35, ...CORNERS.map(c=>Math.sqrt(12+2*2.5*Math.max(0,Math.abs(d-c)-4)))); v += Math.max(-6/48,Math.min(3/48,want-v)); d = Math.min(RIDE,d+v/48); table.push(d); } }
const T = 3.5+(table.length-1)/48, sAt = t => { const i = Math.max(0,(t-3.5)*48), j = Math.floor(i); return j>=table.length-1 ? RIDE : lerp(table[j],table[j+1],i-j); };   // T: scooter is parked
const carried = box(grp(openG),M(0xb98a52),.5,.42,.42,0,0,0).parent;
const hole = box(openG,black,.9,2.06,.03,0,1.03,.03), leaf = grp(openG,-.46,0,.06); box(leaf,wood,.9,2.06,.05,.45,1.03,0); leaf.rotation.y = -1.9;   // the front door, open
const toDoor = round([[-6.9,1.2],[-6.9,2.4],[0,2.4],[0,.15]],1.4), MAP = location.search.includes('minimap');
const avg = s => { let x = 0, z = 0; for(let k=-3;k<=3;k++){ const p = ride(s+k*1.2); x += p[0]/7; z += p[1]/7; } return [x,z]; };
// phone screen (reels change), and the things the street people work with
const screen = add(zayn.A[0],new THREE.BoxGeometry(.074,.145,.004),new THREE.MeshBasicMaterial({color:0xffffff}),0,-.62,.063); screen.visible = false;
const stall = (x,z,top,goods) => { const g = grp(openG,x,0,z); box(g,wood,.9,.75,1.5,0,.38,0); box(g,M(top),1,.06,1.6,0,.79,0); for(let k=0;k<6;k++) orb(g,M(goods[k%goods.length]),.11,(k%2)*.3-.15,.93,-.5+k*.2); };
stall(-59.6,31,0x8a2b1d,[0xf2f2f2]); stall(-59.6,23,0x3c7a4a,[0x7bb32e,0xd62c2c,0xf0a020]);
const sack = box(openG,M(0x9a7b4f),.5,.45,.75,0,0,0), broom = box(openG,M(0xb98a52),.05,1.3,.05,0,0,0), stick = box(openG,wood,.05,.95,.05,0,0,0), can = box(openG,M(0x2f7f9f),.22,.24,.3,0,0,0);
const SHOTS = [
  [0,'Drone: ऊपर से नीचे ज़ायन के पीछे','ज़ायन बड़ी सड़क पर mobile देखता आ रहा है'],
  [6,'सामने से, camera पीछे हटता जाता है','ज़ायन का चेहरा और हाथ में mobile'],
  [11,'कंधे के पीछे से, पास','Mobile पर music reels बदल रही हैं'],
  [15,'बगल से, साथ-साथ','दुकानों पर सब अपने काम में, ज़ायन को ख़बर नहीं'],
  [20,'पीछे से','Delivery boy scooter पर parcel लेकर पार करता है'],
  [25,'Scooter के पीछे से','Scooter पतली गली में, गोल मोड़'],
  [33,'सामने से, delivery boy के साथ घूमता है','Scooter खड़ा, parcel लेकर सामने वाले दरवाज़े से अंदर'],
  [40,'गली के अंदर से, मोड़ की तरफ़','ज़ायन mobile देखते हुए गली में मुड़ता है'],
  [44,'सामने से, पास','दो घर पीछे: नज़र अब भी mobile पर'],
  [49,'सड़क के दूसरी तरफ़ से','एक घर पीछे: ऊपर बालकनी, बगल में scooter'],
  [54,'पीछे से, camera एक जगह खड़ा','बच्ची के घर की तरफ़ बढ़ता है, scene यहीं ख़त्म']];
const near = (s,x,y,z,size=18,max=17) => { if(c.position.distanceTo(new THREE.Vector3(x,y,z))<max) pin(s,x,y,z,size); };
export function renderOpen(t){
  renderAt(0); paint();
  [...main,...roadP].forEach(p=>p.root.visible = false); openG.visible = lane.visible = home.visible = world.visible = roof.visible = true; lane.children.forEach(g=>g.visible = true); bdoor.rotation.y = 0;
  const n = SHOTS.filter(q=>t>=q[0]).length, u = t-SHOTS[n-1][0];
  // Zayn: metres along the black line. Shots are separate clips, so he may skip ahead between them.
  const wd = n<=7 ? 22+(t-22)*1.3 : n===8 ? 33+u*1.3 : n===9 ? 62+u*1.3 : n===10 ? 71+u*1.3 : 77+u*1.2, [zx,zz,zf] = walk(wd);
  put(zayn,zx,0,zz,zf); step(zayn,t*5.4); zayn.A[0].rotation.x = -1.15; screen.visible = true; screen.material.color.set([0xff5f8f,0x39c6ff,0xffd23f,0x7dff9b,0xc58bff][Math.floor(t/1.4)%5]);
  // delivery boy: scooter time runs on its own clock in each of his shots
  const ts = n<5 ? 0 : n===5 ? t-16.5 : n===6 ? T-8+u : T+u, s = sAt(ts), [sx,sz,sf] = ride(s), parked = ts>=T+.7, IN = T+6.3;
  scoot.visible = n>=5 || n===1; scoot.position.set(sx,0,sz); scoot.rotation.y = sf; rider.root.visible = !parked; parcel.visible = !parked;
  const boy = main[4], bw = track(toDoor), bd = Math.min(len(toDoor), Math.max(0,ts-T-1.3)*len(toDoor)/(IN-T-1.3)), [bx0,bz0,bf] = bw(bd), here = n===7 && parked && ts<IN;
  carried.visible = here; if(here){ put(boy,bx0,0,bz0,bd?bf:0); if(bd) step(boy,t*7); boy.A.forEach(a=>a.rotation.x = -1); carried.position.set(bx0+Math.sin(bd?bf:0)*.4, 1.05, bz0+Math.cos(bd?bf:0)*.4); carried.rotation.y = bd?bf:0; }
  const open = n===7 && ts>IN-1.1 && ts<IN+.6; hole.visible = leaf.visible = open; gdoor.visible = !open;
  // the ten street people, each with one job
  const [p1,p2,p3,p4,p5,p6,p7,p8,p9,p10] = roadP, w = Math.sin(t*4);
  put(p1,-60.6,0,31,Math.PI/2); p1.A[0].rotation.x = -1.3+w*.35; p1.A[1].rotation.x = -.9;
  put(p2,-60.6,0,23,Math.PI/2); p2.A[0].rotation.x = -.9-w*.3; p2.A[1].rotation.x = -.9+w*.3;
  const oz = 14+t*.35; put(p3,-58.3,0,oz,0); step(p3,t*2.6,.25); p3.A[1].rotation.x = -.5; stick.position.set(-58.6,.48,oz+.45);
  put(p4,-50.6,0,20,Math.PI/2); p4.A[0].rotation.x = -1.1+Math.sin(t*2)*.4;
  const kz = 40-t*.9; put(p5,-58.4,0,kz,Math.PI); step(p5,t*5); put(p6,-59.3,0,kz+.1,Math.PI); step(p6,t*5+1); p5.A[0].rotation.x = -.7+w*.25;
  const lz = 9+t*.55; put(p7,-51.4,0,lz,0); step(p7,t*4,.35); p7.A[0].rotation.x = p7.A[1].rotation.x = -2.6; sack.position.set(-51.4,1.85,lz);
  put(p8,-50.4,0,32.5,-Math.PI/2); p8.A[0].rotation.x = p8.A[1].rotation.x = -.6+Math.sin(t*5)*.25; broom.position.set(-50.95,.66,32.5+Math.sin(t*5)*.2);
  put(p9,-21,0,3.4,Math.PI); p9.A[0].rotation.x = -1.2+w*.1; can.position.set(-20.72,1.02,2.85);
  put(p10,2.4,0,13.6,Math.PI); p10.A[0].rotation.x = -.8+w*.3; p10.A[1].rotation.x = -.4;
  // camera for this shot
  let cam, at, fov = 50;
  if(n===1){ const k = ramp(t,0,5.6); fov = 52; cam = [lerp(-98,-54.4,k), lerp(50,5,k), lerp(75,zz+9,k)]; at = [lerp(-28,-55,k), lerp(0,1.2,k), lerp(12,zz-4,k)]; }
  else if(n===2){ cam = [zx+1.5,1.85,zz-4.4]; at = [zx,1.2,zz]; fov = 42; }
  else if(n===3){ zayn.root.updateMatrixWorld(true); const p = screen.getWorldPosition(new THREE.Vector3()); cam = [zx+1.05,2.35,zz+.85]; at = [p.x,p.y,p.z-.1]; fov = 36; }
  else if(n===4){ cam = [zx+5.2,2,zz-1.5]; at = [zx-2,1.1,zz-1]; fov = 52; }
  else if(n===5){ cam = [-54.4,4.4,zz+8.5]; at = [-54.6,1.2,zz-7]; fov = 52; }
  else if(n===6){ const [bx,bz] = avg(s-10), [ax,az] = avg(s+3); cam = [bx,5.2,bz]; at = [ax,1,az]; fov = 54; }
  else if(n===7){ const g = ramp(ts,T+1,T+3); cam = [lerp(-7.2,-3.5,g), lerp(6.5,5,g), 14]; at = [lerp(-6,-2.5,g), 1, lerp(-1.5,0,g)]; fov = 44; }
  else if(n===8){ cam = [-48.5,2.2,9.8]; at = [-55,1.1,8.2]; fov = 40; }
  else if(n===9){ cam = [zx+4.6,1.85,zz+1.7]; at = [zx,1.2,zz]; fov = 46; }
  else if(n===10){ cam = [zx+.6,3,14.6]; at = [zx+2,1.9,3]; fov = 54; }
  else { cam = [-21,3.1,10.6]; at = [-4,2,0]; fov = 44; }
  look(fov,...cam,...at); R.render(S,c); ctx.drawImage(R.domElement,0,0);
  if(n===1){ if(t<3.2){ pin('बड़ी सड़क',-55,5,-8,24); pin('पतली गली',-30,1,8,24); pin('बच्ची का घर',0,TOP+2.6,0,24,'#ffe23b'); } else pin('ज़ायन',zx,2.35,zz,22); }
  if(n===2||n===5) pin('ज़ायन',zx,2.3,zz,20);
  if(n!==1&&n!==3){ near('चायवाला: चाय बना रहा',-60.6,2.1,31); near('सब्ज़ीवाली: तौल रही',-60.6,2,23); near('बुज़ुर्ग: छड़ी से टहलते',-58.3,2,oz); near('पड़ोसन: फल ख़रीद रही',-50.6,2,20); near('दो छात्र: बातें करते',-58.8,2.45,kz);
    near('मज़दूर: बोरी ढोते',-51.4,2.4,lz); near('दुकानदार: झाड़ू',-50.4,2.1,32.5); near('पड़ोसी: पौधों में पानी',-21,2.1,3.4); near('चाची: पड़ोस से बात',2.4,1.95,13.6); }
  if(n===5) pin('Delivery boy',sx,2.3,sz,22);
  if(n===6){ pin('Delivery boy',sx,2.3,sz,22); if(u>3) pin('बच्ची का घर',0,TOP+1.5,0,22,'#ffe23b'); }
  if(n===7){ if(here) pin('Delivery boy',bx0,2.3,bz0,22); else pin('Scooter',sx,1.8,sz,20); }
  if(n>=9){ pin('बच्ची का घर',0,TOP+.3,0,22,'#ffe23b'); pin('Scooter',sx,1.7,sz,18); }
  if(n===2||n===3||n===4) for(let i=0;i<4;i++){ const k = (t*.7+i*.25)%1, [px,py] = pt(zx+.3,1.45+k*.9,zz-.45); ctx.fillStyle = `rgba(255,226,59,${1-k})`; ctx.font = '700 34px Arial'; ctx.fillText(i%2?'♪':'♫',px+Math.sin(k*9+i)*34,py); }
  text(`Shot ${n}/11   Camera: ${SHOTS[n-1][1]}`,28,48,24,'left'); text(SHOTS[n-1][2],28,92,28,'left','#ffe23b');
  if(n===2||n===9) text('असली video में ज़ायन ऐसा:',1264,36,20,'right');
  if(MAP){ const W = 320, H = 250, ox = 1280-W-14, oy = 720-H-14, P = (x,z) => [ox+(Math.max(-64,Math.min(14,x))+64)*W/78, oy+(Math.max(-16,Math.min(56,z))+16)*H/72];
    const box2 = (x0,z0,x1,z1,col) => { const [a,b] = P(x0,z0), [d,e] = P(x1,z1); ctx.fillStyle = col; ctx.fillRect(a,b,d-a,e-b); };
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(ox,oy,W,H); box2(-59.5,-16,-50.5,56,'#9a9da1'); box2(-50.5,5,14,11,'#9a9da1'); box2(7.4,-16,13.4,56,'#9a9da1');
    for(const x of [-36,-24,-12,0]) for(const far of [0,1]) box2(x-4,far?16:-8,x+4,far?24:0, x===0&&!far?'#d8765a':'#cfc8ba');
    const [cx,cy] = P(cam[0],cam[2]), a = Math.atan2(at[2]-cam[2],at[0]-cam[0]), h = Math.atan(Math.tan(fov*Math.PI/360)*16/9);
    ctx.save(); ctx.beginPath(); ctx.rect(ox,oy,W,H); ctx.clip(); ctx.fillStyle = 'rgba(255,190,0,.4)'; ctx.beginPath(); ctx.moveTo(cx,cy); for(const d of [-h,h]) ctx.lineTo(cx+Math.cos(a+d)*80,cy+Math.sin(a+d)*80); ctx.fill();
    const dot = (x,z,col,r=5) => { const [p,q] = P(x,z); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p,q,r,0,7); ctx.fill(); };
    dot(zx,zz,'#1f5fd0'); if(n>=5 && !(n===7&&ts>=IN)) dot(here?bx0:sx, here?bz0:sz,'#d02a22'); dot(cam[0],cam[2],'#111',8); dot(cam[0],cam[2],'#ffbf00',4); ctx.restore();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.strokeRect(ox,oy,W,H); text('पीला: camera  नीला: ज़ायन  लाल: delivery boy',ox+W,oy-10,15,'right'); }
  openG.visible = carried.visible = screen.visible = false; bdoor.rotation.y = 1.75;
}
