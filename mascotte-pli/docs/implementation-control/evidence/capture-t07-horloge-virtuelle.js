// Capture déterministe : horloge virtuelle (performance.now et requestAnimationFrame pilotés par le script).
const puppeteer = require('C:/Users/mts/University/NuitInfo-2026/NuitInfo-Starter/mascotte-pli/node_modules/puppeteer');
const path = require('path');
(async () => {
  const root = 'C:/Users/mts/University/NuitInfo-2026/NuitInfo-Starter/mascotte-pli';
  const [, , out, vw = '1920', vh = '1080', mode = 'in', list = '500,1500,2500,3500,4200,4600,5000'] = process.argv;
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => {
    window.__vt = 100000;
    performance.now = () => window.__vt;
    let q = [], timers = [], tid = 1;
    window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
    window.cancelAnimationFrame = () => {};
    window.setTimeout = (fn, ms, ...args) => { const id = tid++; timers.push({ id, due: window.__vt + (ms || 0), fn, args }); return id; };
    window.clearTimeout = (id) => { timers = timers.filter((t) => t.id !== id); };
    // avance le temps virtuel : minuteries échues d'abord (dans l'ordre), puis une image
    window.__step = (ms) => {
      const target = window.__vt + ms;
      for (;;) {
        timers.sort((a, b) => a.due - b.due);
        const t = timers[0];
        if (!t || t.due > target) break;
        timers.shift(); window.__vt = Math.max(window.__vt, t.due);
        try { t.fn(...t.args); } catch (e) { console.error(e); }
      }
      window.__vt = target;
      const run = q; q = [];
      run.forEach((cb) => { try { cb(window.__vt); } catch (e) { console.error(e); } });
    };
  });
  await p.setViewport({ width: +vw, height: +vh, deviceScaleFactor: 1 });
  const url = 'file://' + path.resolve(root, 'demo/index.html') + '?morph=20000';
  await p.goto(url);
  await p.evaluate(() => localStorage.setItem('pli-mascotte', JSON.stringify({ introduced: true })));
  await p.goto(url);
  await new Promise(r => setTimeout(r, 1000));
  const targets = list.split(',').map(Number);
  if (mode === 'in') {
    await p.evaluate(() => { window.__t0 = window.__vt; pli.showVideo('media/linux-3-etapes.webm', { title: 'Tester Linux en 3 étapes', autoplay: false }); });
    let now = 0;
    for (const t of targets) {
      const tm = Math.round(t * 20000 / 5200);
      while (now < tm) { const d = Math.min(20, tm - now); now += d; await p.evaluate((d) => window.__step(d), d); }
      await p.screenshot({ path: `${out}/in-${String(t).padStart(4, '0')}.png`, captureBeyondViewport: false });
    }
  }
  console.log('erreurs JS :', JSON.stringify(errs));
  await b.close();
})();
