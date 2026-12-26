// node render.js                -> draft.mp4
// node render.js stills 1,5,8   -> frames/t<sec>.jpg
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await page.route('http://film/**', r => {
    const f = path.join(__dirname, new URL(r.request().url()).pathname);
    r.fulfill({body:fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'text/html'});
  });
  await page.goto('http://film/index.html?render');
  await page.waitForFunction('window.ready');
  const frame = async t => Buffer.from((await page.evaluate(t => { renderAt(t); return canvas.toDataURL('image/jpeg', .92); }, t)).split(',')[1], 'base64');
  if (process.argv[2] === 'stills') {
    fs.mkdirSync(path.join(__dirname,'frames'), {recursive:true});
    for (const t of process.argv[3].split(',')) fs.writeFileSync(path.join(__dirname,'frames',`t${t}.jpg`), await frame(+t));
  } else {
    const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-movflags','+faststart',path.join(__dirname,'draft.mp4')], {stdio:['pipe','inherit','inherit']});
    for (let i = 0; i < 720; i++) if (!ff.stdin.write(await frame(i/24))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end();
    await new Promise((r,j) => ff.on('close', c => c ? j(new Error('ffmpeg '+c)) : r()));
  }
  await browser.close();
})();
