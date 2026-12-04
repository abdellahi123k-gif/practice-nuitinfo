// Mesure de la fluidité de la transformation par cailloux (aller : Pli → écran, retour : écran → Pli), à sa vraie durée.
// Puppeteer (le projet n'utilise pas Playwright). Chrome : CHROME_PATH. HEADFUL=1 : vraie fenêtre (carte graphique réelle).
// Sortie : un tableau par configuration (1280 × 720, DPR 1 puis 2, puis processeur ralenti × 4), et les critères d'acceptation.
// Usage : node tests/perf-particules.js [--json fichier] [--no-check]
const path = require('path');
const url = require('url');
const fs = require('fs');
const puppeteer = require('puppeteer');

const DEMO = url.pathToFileURL(path.resolve(__dirname, '../demo/index.html')).href + '?debug=fps' + (process.env.PERF_QUERY ? '&' + process.env.PERF_QUERY : '');   // PERF_QUERY=skip=halo,fade : couper une étape pour la mesurer
const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const CONFIGS = [
  { name: 'DPR 1', dpr: 1, cpu: 1 },
  { name: 'DPR 2', dpr: 2, cpu: 1 },
  { name: 'CPU × 4', dpr: 1, cpu: 4 },
];

async function measure(browser, cfg) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: cfg.dpr });
  await page.goto(DEMO, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.setItem('pli-mascotte', JSON.stringify({ introduced: true })));
  await page.goto(DEMO, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 1500));
  const cdp = await page.createCDPSession();
  if (cfg.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cfg.cpu });
  const res = await page.evaluate(async () => {
    const W = (ms) => new Promise((r) => setTimeout(r, ms));
    const root = document.querySelector('.pli-root');
    const until = (f, max) => new Promise((res) => { const t0 = performance.now(); const k = () => (f() || performance.now() - t0 > max) ? res(Math.round(performance.now() - t0)) : setTimeout(k, 30); k(); });
    // toutes les images de la page pendant la transformation (pas seulement celles de Pli)
    const all = { in: [], out: [] }; let last = 0, on = true;
    const tick = (t) => { const d = root.getAttribute('data-shatter'); if (d && last) all[d].push(t - last); last = t; if (on) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    window.__pliPerf = { runs: [] };
    pli.showVideo('media/linux-3-etapes.webm', { title: 'Mesure', autoplay: false });
    await until(() => root.getAttribute('data-shatter') === 'in', 4000);
    const tIn = performance.now();
    await until(() => !root.hasAttribute('data-shatter'), 15000);
    const durIn = performance.now() - tIn;
    await W(800);
    pli.closeVideo();
    await until(() => root.getAttribute('data-shatter') === 'out', 3000);
    const tOut = performance.now();
    await until(() => !root.hasAttribute('data-shatter'), 15000);
    const durOut = performance.now() - tOut;
    await W(300); on = false;
    const rest = { canvas: document.querySelectorAll('.pli-morph').length, state: root.dataset.state, digital: root.hasAttribute('data-digital'), hidden: document.querySelector('.pli-bubble').hidden };
    return { runs: window.__pliPerf.runs.map((r) => ({ dir: r.dir, ...r.summary })), all: { in: all.in, out: all.out }, durIn: Math.round(durIn), durOut: Math.round(durOut), rest };
  });
  if (cfg.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await ctx.close();
  return { cfg, ...res, errors };
}

function stat(f) {
  if (!f.length) return { frames: 0, fps: 0, p50: 0, p95: 0, over33: 0, max: 0 };
  const s = f.slice().sort((a, b) => a - b), avg = f.reduce((a, b) => a + b, 0) / f.length;
  return { frames: f.length, fps: Math.round(10000 / avg) / 10, p50: +s[Math.floor(s.length * 0.5)].toFixed(1), p95: +s[Math.min(s.length - 1, Math.floor(s.length * 0.95))].toFixed(1), over33: f.filter((x) => x > 33).length, max: Math.round(s[s.length - 1]) };
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: process.env.HEADFUL ? false : 'new', args: ['--no-sandbox'] });
  const out = [];
  for (const cfg of CONFIGS.filter((c) => !process.env.PERF_ONLY || process.env.PERF_ONLY.split(',').includes(c.name))) out.push(await measure(browser, cfg));   // PERF_ONLY="DPR 1"

  await browser.close();
  let failed = 0;
  const check = (ok, label) => { if (!ok) failed++; console.log((ok ? '✓ ' : '✗ ') + label); };
  for (const r of out) {
    const both = stat(r.all.in.concat(r.all.out));
    console.log(`\n== ${r.cfg.name} (1280 × 720${process.env.HEADFUL ? ', fenêtre réelle' : ', sans tête'}) : aller ${r.durIn} ms, retour ${r.durOut} ms`);
    for (const d of ['in', 'out']) {
      const s = stat(r.all[d]), pr = r.runs.find((x) => x.dir === d) || {};
      console.log(`  ${d === 'in' ? 'aller ' : 'retour'} : ${s.fps} i/s, p50 ${s.p50} ms, p95 ${s.p95} ms, > 33 ms : ${s.over33}, max ${s.max} ms, longues tâches ${pr.longtasks}, cailloux ${pr.pebbles}, réduction ${pr.cut}, préparation ${pr.setupMs} ms`);
      if (pr.parts) console.log(`           dessin JS ${pr.drawMs} ms/image : ` + Object.entries(pr.parts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
    }
    if (!args.includes('--no-check')) {
      if (r.cfg.cpu === 1) {
        check(both.fps >= 58, `${r.cfg.name} : FPS moyen ≥ 58 (${both.fps})`);
        check(both.p95 <= 20, `${r.cfg.name} : p95 de la durée d'image ≤ 20 ms (${both.p95})`);
        check(both.over33 <= 2, `${r.cfg.name} : au plus 2 images > 33 ms sur l'aller-retour (${both.over33})`);
      } else {
        check(both.fps >= 45, `${r.cfg.name} : FPS moyen ≥ 45 (${both.fps})`);
        check(both.max <= 100, `${r.cfg.name} : aucune image > 100 ms (${both.max})`);
      }
      check(!r.rest.canvas && r.rest.hidden && !r.rest.digital && !r.errors.length, `${r.cfg.name} : repos à la fin (canevas retiré, Pli papier), aucune erreur ${JSON.stringify({ ...r.rest, errors: r.errors })}`);
    }
  }
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(out.map((r) => ({ cfg: r.cfg, durIn: r.durIn, durOut: r.durOut, in: stat(r.all.in), out: stat(r.all.out), runs: r.runs })), null, 2));
  if (!args.includes('--no-check')) console.log(failed ? `\n${failed} critère(s) non tenu(s)` : '\nTous les critères sont tenus');
  process.exit(failed ? 1 : 0);
})();
