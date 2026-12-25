// node render.js                -> draft.mp4 (4 parts at once, then joined)
// node render.js stills 1,5,8   -> frames/t<sec>.jpg
const {chromium} = require('playwright');
const {spawn, execFileSync} = require('child_process');
const fs = require('fs'), path = require('path');
const CAMS = process.env.CAMS === '1', OPEN = process.env.OPEN === '1', LANE = process.env.LANE === '1', HOUSE = !!process.env.FILM || OPEN || LANE || process.env.HOUSE === '1', FILE = OPEN ? 'opening.mp4' : LANE ? 'lane.mp4' : HOUSE ? 'house.mp4' : CAMS ? 'cameras.mp4' : 'draft.mp4';   // HOUSE=1 shows the house and the cast   // CAMS=1 shows where the camera stands
const FILM = process.env.FILM;   // FILM=a or FILM=rest: the story drafts (film.js)
let DURATION = OPEN ? 45 : LANE ? 26 : HOUSE ? 66 : CAMS ? 29*2.1 : eval(fs.readFileSync(path.join(__dirname,'scene.js'),'utf8').match(/const EDIT = (\[[\s\S]*?\]\]);/)[1]).reduce((a,[p,q,v]) => a+(q-p)/v, 0);
const FPS = 24, D = f => path.join(__dirname, f);
const type = f => f.endsWith('.js') ? 'text/javascript' : f.endsWith('.woff2') ? 'font/woff2' : 'text/html';
async function open(browser){
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await page.route('http://film/**', r => { const f = D(new URL(r.request().url()).pathname); r.fulfill({body:fs.readFileSync(f), contentType:type(f)}); });
  await page.goto('http://film/'+(HOUSE?'house':'index')+'.html?render'+(CAMS?'&cams':'')+(LANE?'&lane':'')+(OPEN?'&open':'')+(process.env.MINIMAP==='1'?'&minimap':'')+(FILM?'&film='+FILM:''));
  await page.waitForFunction('window.ready');
  if(FILM) DURATION = await page.evaluate('FILM_DURATION');
  return async t => Buffer.from((await page.evaluate(t => { renderAt(t); return canvas.toDataURL('image/jpeg', .9); }, t)).split(',')[1], 'base64');
}
async function part(browser, i, a, b){
  const frame = await open(browser);
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','25',D(`seg${i}.mp4`)], {stdio:['pipe','inherit','inherit']});
  for (let n = a; n < b; n++) if (!ff.stdin.write(await frame(n/FPS))) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end();
  await new Promise((r,j) => ff.on('close', c => c ? j(new Error('ffmpeg '+c)) : r()));
  console.log('part', i, 'done');
}
(async () => {
  const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  if (process.argv[2] === 'stills') {
    const out = process.env.OUT || D('frames'); fs.mkdirSync(out, {recursive:true});
    const frame = await open(browser);
    for (const t of process.argv[3].split(',')) fs.writeFileSync(path.join(out,`t${t.padStart(5,'0')}.jpg`), await frame(+t));
  } else {
    if(FILM) await open(browser);
    const N = Math.round(DURATION*FPS), P = 4, cut = i => Math.round(N*i/P);
    await Promise.all([0,1,2,3].map(i => part(browser, i, cut(i), cut(i+1))));
    fs.writeFileSync(D('frames.txt'), [0,1,2,3].map(i => `file 'seg${i}.mp4'`).join('\n'));
    execFileSync('ffmpeg', ['-y','-loglevel','error','-f','concat','-i',D('frames.txt'),'-c','copy','-movflags','+faststart',D(FILM ? `film-${FILM}.mp4` : FILE)]);
    [0,1,2,3].forEach(i => fs.unlinkSync(D(`seg${i}.mp4`))); fs.unlinkSync(D('frames.txt'));
  }
  await browser.close();
})();
