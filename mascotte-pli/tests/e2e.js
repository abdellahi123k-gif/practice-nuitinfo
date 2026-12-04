/* Tests de bout en bout de Pli sur la démo (Chrome sans tête).
 * Lancer : npm install && npm test
 * Variable facultative : CHROME_PATH=/chemin/vers/chrome (sinon Chrome fourni par puppeteer). */
const path = require('path');
const puppeteer = require('puppeteer');
// ?morph=900 : la transformation papier ↔ écran est accélérée pour les tests généraux ; la partie « Signature » la teste à sa vraie durée
const DEMO = 'file://' + path.resolve(__dirname, '../demo/index.html') + '?morph=900';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
function check(name, ok, info) { console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '  → ' + info)); if (!ok) failed++; }

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const p = await browser.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewport({ width: 1200, height: 800 });
  await p.goto(DEMO); await wait(1800);
  const state = () => p.evaluate(() => pli.state);
  const bubble = () => p.$eval('.pli-bubble', (e) => (e.hidden ? '' : e.innerText));

  check('présentation à la première visite', (await bubble()).includes('je suis Pli'), await bubble());
  check('accueil : Pli soulève son chapeau pour saluer', (await state()) === 'welcome', await state());

  await p.type('#name', 'Sara'); await p.type('#email', 'sara.exemple.fr');
  await p.click('#f1 button[type=submit]'); await wait(2200);
  check('erreur e-mail : Pli inquiet et explique le @', (await state()) === 'concern' && (await bubble()).includes('@'), await bubble());
  check('le focus reste dans le formulaire (pas volé)', (await p.evaluate(() => document.activeElement.id)) === 'email', '');
  await p.click('.pli-btn-primary');
  check('l’action ramène au champ', (await p.evaluate(() => document.activeElement.id)) === 'email', '');

  await p.click('#email', { clickCount: 3 }); await p.keyboard.type('sara@exemple.fr');
  await p.click('#f1 button[type=submit]'); await wait(400);
  for (let i = 0; i < 3; i++) await p.click('#submit');
  await wait(2000);
  check('clics répétés sur bouton inactif : explique ce qui manque', (await bubble()).includes('grisé'), await bubble());
  await p.keyboard.press('Escape');
  check('Échap ferme la bulle', (await bubble()) === '', await bubble());

  await p.click('#terms'); await p.type('#password', 'abc');
  await p.click('#submit'); await wait(2000);
  check('1er échec mot de passe : Pli se tait', (await bubble()) === '', await bubble());
  await p.click('#submit'); await wait(2000);
  check('2e échec : Pli détaille ce qui manque', (await bubble()).includes('Deuxième essai'), await bubble());

  await p.evaluate(() => [...document.querySelectorAll('.pli-link')].find((b) => b.textContent === 'Chut').click());
  await p.click('input[value=session]'); await wait(1300);
  check('« Chut » : Pli en veille', (await state()) === 'sleep', await state());
  await p.click('#password', { clickCount: 3 }); await p.keyboard.type('abcd'); await p.click('#submit'); await wait(2000);
  check('en veille : aucune bulle même en cas d’erreur', (await bubble()) === '', await bubble());
  await p.click('.pli-launcher'); await wait(1000);   // les yeux sautent et redescendent (0,7 s), puis le pli revient
  check('réveil : annonce le conseil gardé', (await bubble()).includes('veille'), await bubble());

  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await wait(100);
  check('mouvement réduit respecté', !(await p.evaluate(() => document.querySelector('.pli-root').classList.contains('pli-motion'))), '');

  /* --- Nouveautés 0.2 : page neuve, mémoire vide --- */
  const q = await browser.newPage(); q.on('pageerror', (e) => errors.push(e.message));
  await q.setViewport({ width: 1200, height: 800 });
  await q.goto(DEMO); await q.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await q.goto(DEMO); await wait(1800);
  const qb = () => q.$eval('.pli-bubble', (e) => (e.hidden ? '' : e.innerText));
  await q.evaluate(() => pli.close());
  await q.type('#name', 'Sara'); await q.type('#email', 'sara.exemple.fr');
  await q.click('#f1 button[type=submit]'); await wait(2200);
  await q.keyboard.press('Escape');
  check('Échap tapé dans un champ : la bulle se ferme, le curseur reste dans le champ',
    (await qb()) === '' && (await q.evaluate(() => document.activeElement.id)) === 'email', await q.evaluate(() => document.activeElement.id));
  await q.click('#f1 button[type=submit]'); await wait(2200);
  check('le conseil revient après une seule fermeture', (await qb()).includes('@'), await qb());
  await q.click('#email', { clickCount: 3 }); await q.keyboard.type('sara@exemple.fr'); await wait(200);
  check('erreur corrigée : la bulle se replie toute seule', (await qb()) === '', await qb());
  const st = await q.evaluate(() => pli.stats());
  check('mesures : conseils dits, fermés et résolus comptés', st.said >= 2 && st.dismiss >= 1 && st.resolved >= 1, JSON.stringify(st));

  const route = await q.evaluate(async () => {
    pli.destroy();
    const got = [];
    window.pli = Pli.create({ intro: false, trackRoutes: true, routeContext: (l) => l.hash.slice(1) || 'accueil',
      onEvent: (t, d) => { if (t === 'event' && d.type === 'route:change') got.push(d.type); } });
    history.pushState({}, '', '#etape-2');
    await new Promise((r) => setTimeout(r, 50));
    const ctx = pli.context.context;
    pli.destroy();
    return { got: got.length, ctx, restored: /native code/.test(history.pushState.toString()) };
  });
  check('SPA : pushState émet route:change et change le contexte', route.got === 1 && route.ctx === 'etape-2', JSON.stringify(route));
  check('destroy() rend history.pushState d’origine', route.restored, JSON.stringify(route));

  /* --- Nouveautés 0.3 : forme et comportement --- */
  const r = await browser.newPage(); r.on('pageerror', (e) => errors.push(e.message));
  // recouvrement de la bulle avec du texte ou des contrôles, mesuré dans la page (même règle que obstacles() dans pli.js)
  await r.evaluateOnNewDocument(() => {
    window.textOverlap = function (bub, m) {
      const b = bub.getBoundingClientRect(); let n = 0; m = m == null ? 6 : m;
      document.body.querySelectorAll('*').forEach((el) => {
        if (el.closest('.pli-root') || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) return;
        let t = false; for (let c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) t = true;
        if (!t && !/^(IMG|VIDEO|INPUT|SELECT|TEXTAREA|BUTTON)$/.test(el.tagName)) return;
        const q = el.getBoundingClientRect();
        if (q.width > 0 && q.height > 0 && b.left < q.right + m && b.right > q.left - m && b.top < q.bottom + m && b.bottom > q.top - m) n++;
      });
      return n;
    };
  });
  await r.setViewport({ width: 1200, height: 800 });
  await r.goto(DEMO); await r.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('pli-mascotte', JSON.stringify({ introduced: true })); });
  await r.goto(DEMO); await wait(600);
  const rb = () => r.$eval('.pli-bubble', (e) => (e.hidden ? '' : e.innerText));
  const rstate = () => r.$eval('.pli-root', (e) => e.dataset.state);
  const gaze = () => r.$eval('.pli-root', (e) => [parseFloat(e.style.getPropertyValue('--pli-gx')), parseFloat(e.style.getPropertyValue('--pli-gy'))]);

  // Forme : regard vers le champ, coin corné sur le champ, yeux baissés pendant la frappe
  await r.type('#name', 'Sara');
  check('pendant la frappe, Pli baisse les yeux', await r.$eval('.pli-root', (e) => e.dataset.typing === '1'), '');
  await r.type('#email', 'sara.exemple.fr'); await r.click('#f1 button[type=submit]'); await wait(2200);
  await wait(1000);   // le temps d'arriver
  const [, gy] = await gaze();
  const under = await r.evaluate(() => { const p = document.querySelector('.pli-launcher').getBoundingClientRect(), f = document.getElementById('email').getBoundingClientRect(); return { c: p.left + p.width / 2, l: f.left, r: f.right }; });
  check('Pli a marché jusque sous le champ e-mail', under.c >= under.l && under.c <= under.r && (await r.evaluate(() => pli.stats().walk)) >= 1, JSON.stringify(under));
  check('arrivé, il lève les yeux vers le champ', gy < -1, String(gy));
  const m = await r.evaluate(() => { const k = document.querySelector('.pli-mark').getBoundingClientRect(), f = document.getElementById('email').getBoundingClientRect(); return { hidden: document.querySelector('.pli-mark').hidden, dx: Math.abs(k.right - f.right), dy: Math.abs(k.top - f.top) }; });
  check('Pli corne le champ concerné (coin replié en haut du champ)', !m.hidden && m.dx < 3 && m.dy < 3, JSON.stringify(m));
  await r.click('#email', { clickCount: 3 }); await r.keyboard.type('sara@exemple.fr'); await wait(200);
  check('erreur corrigée : le coin corné disparaît', await r.$eval('.pli-mark', (e) => e.hidden), '');
  await r.click('#f1 button[type=submit]'); await wait(300);

  // Comportement : une astuce commence par un coup d'œil silencieux
  await r.evaluate(() => pli.addRules([{ id: 't-hint', on: 'test:hint', level: 'hint', text: 'Astuce de test', maxShows: 5, maxDismiss: 9 }]));
  await r.focus('#phone');
  await r.evaluate(() => pli.emit('test:hint', { el: document.getElementById('phone') })); await wait(1900);
  check('astuce : d’abord un regard muet (signal + coin corné, pas de bulle)', (await rb()) === '' && (await rstate()) === 'notice' && !(await r.$eval('.pli-mark', (e) => e.hidden)), (await rstate()) + ' / ' + (await rb()));
  await r.keyboard.type('06'); await wait(300);
  check('l’utilisateur agit pendant le regard : Pli ne dit rien', (await rb()) === '' && (await r.evaluate(() => pli.stats().selfSolved)) === 1, await rb());
  await r.click('#phone', { clickCount: 3 }); await r.keyboard.press('Backspace');
  await r.evaluate(() => pli.emit('test:hint', { el: document.getElementById('phone') })); await wait(1700 + 3700);
  check('toujours bloqué après le regard : Pli parle', (await rb()).includes('Astuce de test'), await rb());
  await r.click('.pli-x'); await wait(200);

  // Gestes : glisser le déplace, le soulever l'ouvre, l'appuyer vers le bas le fait taire
  await wait(1800);   // il est rentré chez lui
  const center = () => r.$eval('.pli-launcher', (e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, left: b.left, right: b.right }; });
  let c = await center();
  check('au repos, Pli se tient en bas à droite de l’écran', c.right > 1100 && c.right <= 1200, JSON.stringify(c));
  await r.mouse.move(c.x, c.y); await r.mouse.down(); await r.mouse.move(c.x - 300, c.y, { steps: 8 }); await r.mouse.up(); await wait(200);
  const moved = await center();
  check('glisser Pli à gauche le déplace (s’il gêne)', moved.x < c.x - 250, JSON.stringify(moved));
  c = moved;
  await r.mouse.move(c.x, c.y); await r.mouse.down(); await r.mouse.move(c.x, c.y - 25, { steps: 4 });
  const lift = await r.$eval('.pli-root', (e) => parseFloat(e.style.getPropertyValue('--pli-lift')));
  await r.mouse.move(c.x, c.y - 60, { steps: 4 }); await r.mouse.up(); await wait(300);
  check('le soulever : il suit le doigt puis s’ouvre', lift < -15 && (await rb()) !== '', lift + ' / ' + (await rb()));
  await r.click('.pli-x'); await wait(1800);
  const back = await center();
  check('après la bulle, il revient à la place choisie', Math.abs(back.x - moved.x) < 4, JSON.stringify(back));
  await r.mouse.move(back.x, back.y); await r.mouse.down(); await r.mouse.move(back.x, back.y + 20, { steps: 4 }); await r.mouse.up(); await wait(900 + 1100);
  const rest = await center();
  check('l’appuyer vers le bas : il va s’adosser au bord, en veille', (await rstate()) === 'sleep' && (rest.right >= 1199 || rest.left <= 1), (await rstate()) + ' ' + JSON.stringify(rest));
  await r.evaluate(() => { pli.unmute(); const st = JSON.parse(localStorage.getItem('pli-mascotte')); delete st.homeFrac; localStorage.setItem('pli-mascotte', JSON.stringify(st)); }); await wait(200);
  await r.evaluate(() => { const b = document.querySelector('.pli-bubble'); if (!b.hidden) pli.close(); });

  // Autorégulation : 3 refus dans la session → Pli propose (en silence) de parler moins
  await r.evaluate(() => { sessionStorage.clear(); pli.forget(); });
  await r.evaluate(() => pli.addRules([1, 2, 3].map((i) => ({ id: 'b' + i, on: 'test:b' + i, level: 'blocker', text: 'Erreur ' + i }))));
  for (const i of [1, 2, 3]) {
    await r.evaluate((n) => pli.emit('test:b' + n), i); await wait(1700);
    await r.click('.pli-x'); await wait(150);
  }
  check('3 fermetures : proposition gardée en signal, sans bulle', (await rb()) === '' && (await r.$eval('.pli-root', (e) => e.dataset.pending)) === '1', await rb());
  await r.click('.pli-launcher'); await wait(1100);   // la tablette se construit (< 1 s) avant qu'on clique dedans
  check('la proposition demande l’avis', (await rb()).includes('mode discret'), await rb());
  await r.click('.pli-btn-primary'); await wait(100);
  check('« Oui » : Pli passe en mode discret', (await r.evaluate(() => pli.getFrequency())) === 'discreet', '');

  // Marque-page : on quitte une section, on revient à l'accueil → Pli propose d'y retourner
  await r.evaluate(() => { pli.forget(); sessionStorage.clear(); localStorage.setItem('pli-mascotte', JSON.stringify({ introduced: true })); location.hash = '#etape-2'; });
  await r.goto('about:blank'); await r.goto(DEMO); await wait(3400);
  check('marque-page : au retour, Pli propose de revenir où l’on était', (await rb()).includes('corné la page'), await rb());
  await r.click('.pli-btn-primary'); await wait(400);
  check('« Y retourner » ramène à la section', (await r.evaluate(() => location.hash)) === '#etape-2', await r.evaluate(() => location.hash));

  // Membres et chapeau : chaque état est une posture
  const pose = await r.evaluate(async () => {
    const t = (sel) => getComputedStyle(document.querySelector(sel)).transform;
    const out = { parts: ['.pli-hat', '.pli-arm-l', '.pli-arm-r', '.pli-leg-a', '.pli-leg-b'].every((s) => document.querySelector(s)) };
    pli.setState('concern'); await new Promise((r) => setTimeout(r, 450));
    out.concern = t('.pli-arm-l') !== 'none' && t('.pli-arm-r') !== 'none';   // deux mains sur le chapeau
    pli.mute('session');
    for (let i = 0; i < 60 && !pli.sleepInfo().napping; i++) await new Promise((r) => setTimeout(r, 50));   // arrivé au bord, il se roule en deux yeux
    await new Promise((r) => setTimeout(r, 1900));
    out.sleepEyes = [...document.querySelectorAll('.pli-sleep-eye')].map((e) => Math.round(e.getBoundingClientRect().width));
    out.sleepFigure = getComputedStyle(document.querySelector('.pli-svg')).opacity;
    pli.unmute(); await new Promise((r) => setTimeout(r, 800));
    return out;
  });
  check('Pli a un chapeau, deux bras et deux jambes', pose.parts, JSON.stringify(pose));
  check('inquiet : il retient son chapeau à deux mains', pose.concern, JSON.stringify(pose));
  check('« Chut » : il se roule en deux yeux ronds de 18 px au bord bas (le pli corné caché), assez grands pour être vus', pose.sleepEyes.length === 2 && pose.sleepEyes.every((w) => w >= 18) && pose.sleepFigure === '0', JSON.stringify(pose));

  // T-10 : un même personnage, deux matières (papier : encre sur papier blanc ; numérique : appareil noir aux yeux cyan)
  const mat = await r.evaluate(async () => {
    const root = document.querySelector('.pli-root'), q = (s) => document.querySelector('.pli-launcher ' + s), cs = (s) => getComputedStyle(q(s));
    pli.setState('idle'); await new Promise((res) => setTimeout(res, 400));
    const look = () => ({ eye: cs('.pli-eyes-open ellipse').fill, glow: cs('.pli-eyes-open ellipse').filter, page: cs('.pli-page').fill, w: Math.round(q('.pli-svg').getBoundingClientRect().width) });
    const paper = Object.assign(look(), { back: getComputedStyle(root).getPropertyValue('--pli-back').trim().toUpperCase(), palms: document.querySelectorAll('.pli-launcher .pli-palm').length, roundHands: document.querySelectorAll('.pli-launcher .pli-arm circle').length });
    root.setAttribute('data-digital', '');
    const digital = look();
    root.removeAttribute('data-digital');
    return { paper, digital };
  });
  check('mode papier : papier blanc, encre noire, aucune lueur', mat.paper.back === '#FBFAF7' && mat.paper.eye === 'rgb(28, 28, 28)' && mat.paper.glow === 'none' && !/grad-d/.test(mat.paper.page), JSON.stringify(mat.paper));
  check('mains en papier dans le prolongement des bras (pas de boules)', mat.paper.palms === 2 && mat.paper.roundHands === 0, JSON.stringify(mat.paper));
  check('mode numérique : même silhouette et même taille, appareil noir, yeux cyan lumineux', /grad-d/.test(mat.digital.page) && mat.digital.eye === 'rgb(111, 243, 232)' && mat.digital.glow !== 'none' && mat.digital.w === mat.paper.w, JSON.stringify(mat.digital));

  // La page se déplie : le message s'écrit sur Pli lui-même
  await r.evaluate(() => pli.addRules([
    { id: 't-write', on: 'test:write', level: 'hint', text: 'Ce champ est facultatif : vous pouvez le laisser vide et passer au suivant.', maxShows: 9, maxDismiss: 9 },
    { id: 't-vid', on: 'ask', label: 'Vidéo de test', text: 'Je deviens un écran.', video: { src: 'media/linux-3-etapes.webm', title: 'Tester Linux', autoplay: false } }]));
  const writing = await r.evaluate(async () => {
    pli.emit('test:write');
    const bubble = document.querySelector('.pli-bubble');
    for (let i = 0; i < 40 && bubble.hidden; i++) await new Promise((r) => setTimeout(r, 20));
    const sheet = bubble.querySelector('.pli-sheet');
    const out = { sheet: !!sheet, face: !!bubble.querySelector('.pli-sheet-face'), hat: !!bubble.querySelector('.pli-sheet-hat'), writing: sheet.classList.contains('pli-writing'), hidden: sheet.querySelectorAll('.pli-w:not(.pli-on)').length };
    await new Promise((r) => setTimeout(r, 1300));
    const p = document.querySelector('.pli-launcher').getBoundingClientRect(), b = bubble.getBoundingClientRect();
    out.done = !sheet.classList.contains('pli-writing') && sheet.querySelectorAll('.pli-w:not(.pli-on)').length === 0;
    out.text = sheet.querySelector('.pli-text').innerText;
    out.body = getComputedStyle(document.querySelector('.pli-launcher .pli-body')).opacity;
    out.covers = b.left <= p.left + p.width / 2 && b.right >= p.left + p.width / 2;
    return out;
  });
  check('la page se déplie : yeux et chapeau sur la page, Pli debout ne garde que ses jambes', writing.sheet && writing.face && writing.hat && writing.body === '0' && writing.covers, JSON.stringify(writing));
  check('une astuce s’écrit mot à mot sur la page', writing.writing && writing.hidden > 3, JSON.stringify(writing));
  check('l’écriture finit en moins d’une seconde et garde le texte entier', writing.done && writing.text.startsWith('Ce champ est facultatif : vous pouvez'), JSON.stringify(writing));
  await r.click('.pli-x'); await wait(300);
  const skip = await r.evaluate(async () => {
    pli.emit('test:write');
    const bubble = document.querySelector('.pli-bubble');
    for (let i = 0; i < 40 && bubble.hidden; i++) await new Promise((r) => setTimeout(r, 20));
    bubble.querySelector('.pli-text').click();
    return bubble.querySelectorAll('.pli-w:not(.pli-on)').length;
  });
  check('un clic sur la page achève l’écriture', skip === 0, String(skip));
  await wait(450);   // la page finit de se déplier avant qu'on vise sa croix
  await r.click('.pli-x'); await wait(300);

  // La signature : la page de papier devient un écran, montre la vidéo, puis redevient papier
  await r.waitForFunction(() => document.querySelector('.pli-bubble').hidden && !document.querySelector('.pli-root').hasAttribute('data-walk'), { timeout: 4000 });
  await r.evaluate(() => pli.open());
  await r.waitForFunction(() => [...document.querySelectorAll('.pli-list .pli-btn')].some((b) => b.textContent === 'Vidéo de test'), { timeout: 3000 });
  await r.evaluate(() => [...document.querySelectorAll('.pli-list .pli-btn')].find((b) => b.textContent === 'Vidéo de test').click()); await wait(450);
  check('une règle avec vidéo propose « Voir la vidéo »', (await rb()).includes('Voir la vidéo'), await rb());
  const phases = await r.evaluate(async () => {
    const bub = document.querySelector('.pli-bubble'), seen = [];
    const mo = new MutationObserver(() => { const p = bub.dataset.phase; if (p && seen[seen.length - 1] !== p) seen.push(p); });
    mo.observe(bub, { attributes: true, attributeFilter: ['data-phase'] });
    [...document.querySelectorAll('.pli-btn')].find((b) => b.textContent === 'Voir la vidéo').click();
    // Pli s'approche du panneau (marche < 1 s), puis se transforme : on attend la fin, pas un délai fixe
    await new Promise((res) => { const t0 = performance.now(), root = document.querySelector('.pli-root'); const k = () => ((!root.hasAttribute('data-shatter') && !root.hasAttribute('data-walk') && !bub.classList.contains('pli-assembling') && performance.now() - t0 > 300) || performance.now() - t0 > 5000) ? res() : setTimeout(k, 30); k(); });
    await new Promise((r) => setTimeout(r, 100));
    mo.disconnect();
    const sheet = bub.querySelector('.pli-sheet'), v = bub.querySelector('.pli-screen video'), vis = (s) => { const e = bub.querySelector(s); return !!e && getComputedStyle(e).display !== 'none'; };
    const overlap = window.textOverlap(bub), la = document.querySelector('.pli-launcher'), lr = la.getBoundingClientRect(), br = bub.getBoundingClientRect();
    return { overlap, pliOverlap: window.textOverlap(la, 0), seen, sameElement: !!sheet && sheet.isConnected, hidden: bub.hidden, mode: bub.dataset.mode, src: v && v.getAttribute('src'), controls: v && v.controls,
      fold: vis('.pli-fold'), hat: vis('.pli-sheet-hat'), hands: [...bub.querySelectorAll('.pli-hand')].filter((e) => getComputedStyle(e).display !== 'none').length, face: vis('.pli-sheet-face'),
      digital: document.querySelector('.pli-root').hasAttribute('data-digital'), body: getComputedStyle(la.querySelector('.pli-body')).opacity, pliW: Math.round(lr.width),
      gap: Math.round(Math.max(br.left - lr.right, lr.left - br.right)), free: bub.getAttribute('data-free'),
      width: sheet.getBoundingClientRect().width, vw: innerWidth, focus: bub.contains(document.activeElement), state: pli.state, devices: document.querySelectorAll('.pli-device').length };
  });
  check('la vidéo : la feuille ouverte devient le panneau (même élément, pas d’appareil ajouté)', phases.seen.join('>') === 'screen' && phases.sameElement && !phases.hidden && phases.devices === 0, JSON.stringify(phases));
  check('option A : Pli reste à sa taille, devenu appareil, et présente un panneau séparé (coin corné ; ni chapeau, ni visage, ni mains dans le panneau)', phases.digital && phases.body === '1' && phases.pliW === 68 && phases.free === '' && phases.gap >= 0 && phases.gap <= 60 && phases.fold && !phases.hat && phases.hands === 0 && !phases.face, JSON.stringify(phases));
  check('le panneau montre la vidéo (contrôles), dans une zone sans texte, ≤ 30 % de la largeur ; Pli ne cache aucun texte', phases.mode === 'screen' && /linux-3-etapes\.webm$/.test(phases.src) && phases.controls && phases.width >= 200 && phases.width <= 0.3 * phases.vw + 1 && phases.overlap === 0 && phases.pliOverlap === 0, JSON.stringify(phases));
  check('le focus va à la vidéo, Pli est en état « affichage »', phases.focus && (phases.state === 'display' || phases.state === 'think'), JSON.stringify(phases));
  const ret = await r.evaluate(async () => {
    const bub = document.querySelector('.pli-bubble'), seen = [];
    const mo = new MutationObserver(() => { const p = bub.dataset.phase; if (p && seen[seen.length - 1] !== p) seen.push(p); });
    mo.observe(bub, { attributes: true, attributeFilter: ['data-phase'] });
    await new Promise((res) => { const t0 = performance.now(); const k = () => (!document.querySelector('.pli-root').hasAttribute('data-shatter') || performance.now() - t0 > 4000) ? res() : setTimeout(k, 30); k(); });   // l'entrée finit avant la fermeture
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((r) => setTimeout(r, 450));
    const shards = +((document.querySelector('.pli-morph') || {}).dataset || {}).n || 0;
    await new Promise((r) => setTimeout(r, 950));
    mo.disconnect();
    return { seen, shards, left: document.querySelectorAll('.pli-morph').length, hidden: bub.hidden, ghosts: document.querySelectorAll('.pli-ghost').length, body: getComputedStyle(document.querySelector('.pli-launcher .pli-body')).opacity, video: pli.stats().video || 0, videos: document.querySelectorAll('video').length, focusHome: document.activeElement === document.querySelector('.pli-launcher') };
  });
  check('Échap : l’écran s’éteint (pixels), se défait en cailloux de lumière qui refont Pli', ret.seen.join('>') === 'unscreen' && ret.shards >= 250 && ret.hidden && ret.ghosts === 0 && ret.left === 0 && parseFloat(ret.body) > 0.95, JSON.stringify(ret));
  check('après le retour : plus de vidéo en mémoire, le focus revient à Pli', ret.videos === 0 && ret.focusHome && ret.video >= 1, JSON.stringify(ret));
  const stress = await r.evaluate(async () => {
    const W = (ms) => new Promise((r) => setTimeout(r, ms));
    pli.showVideo('media/linux-3-etapes.webm', { title: 'A', autoplay: false }); await W(500);
    pli.dismiss(); await W(150);                                   // retour interrompu en pleine transformation
    pli.showVideo('media/linux-3-etapes.webm', { title: 'B', autoplay: false }); await W(60);
    pli.showVideo('media/linux-3-etapes.webm', { title: 'C', autoplay: false }); await W(1300);   // deux demandes rapprochées
    const mid = { screens: document.querySelectorAll('.pli-bubble:not(.pli-ghost) .pli-screen').length, phase: document.querySelector('.pli-bubble').dataset.phase, title: document.querySelector('.pli-bubble .pli-name').textContent };
    pli.closeVideo(); await W(1400);
    return { mid, hidden: document.querySelector('.pli-bubble').hidden, videos: document.querySelectorAll('video').length, ghosts: document.querySelectorAll('.pli-ghost').length };
  });
  check('interruptions et demandes répétées : un seul écran, le dernier demandé', stress.mid.screens === 1 && stress.mid.phase === 'screen' && stress.mid.title === 'C', JSON.stringify(stress));
  check('après les interruptions : tout est rangé', stress.hidden && stress.videos === 0 && stress.ghosts === 0, JSON.stringify(stress));
  await r.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await wait(100);
  const calm = await r.evaluate(() => { pli.showVideo('media/linux-3-etapes.webm', { title: 'T', autoplay: false }); const b = document.querySelector('.pli-bubble'); const on = !b.hidden && b.dataset.phase === 'screen'; pli.closeVideo(); return on && b.hidden; });
  check('mouvement réduit : l’écran apparaît et disparaît sans transformation', calm, '');
  await r.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);

  // Contenus modulaires : étapes, image, texte, et un type ajouté de l'extérieur
  const kinds = await r.evaluate(async () => {
    const W = (ms) => new Promise((r) => setTimeout(r, ms));
    const out = {};
    pli.present({ type: 'steps', title: 'Étapes', steps: ['Un', 'Deux', 'Trois'] }); await W(1700);
    out.steps = { n: document.querySelectorAll('.pli-bubble .pli-steps li').length, lit: document.querySelectorAll('.pli-bubble .pli-steps li.pli-on').length, focus: document.activeElement.classList.contains('pli-screen-body') };
    pli.present({ type: 'image', src: 'media/cle-usb-linux.svg', alt: 'Schéma de test', width: 640, height: 360, caption: 'Légende' }); await W(1500);
    const img = document.querySelector('.pli-bubble .pli-img img');
    out.image = { alt: img && img.alt, caption: document.querySelector('.pli-bubble .pli-img figcaption').textContent };
    Pli.registerContent('citation', (c) => { const q = document.createElement('blockquote'); q.className = 't-quote'; q.textContent = c.quote; return { el: q, maxWidth: 300 }; });
    pli.present({ type: 'citation', quote: 'Le papier se souvient.' }); await W(1500);
    out.custom = !!document.querySelector('.pli-bubble .t-quote');
    out.unknown = pli.present({ type: 'inexistant' });
    pli.dismiss(); await W(1400);
    out.closed = document.querySelector('.pli-bubble').hidden;
    return out;
  });
  check('contenu « étapes » : trois étapes qui s’allument, consultables au clavier', kinds.steps.n === 3 && kinds.steps.lit === 3 && kinds.steps.focus, JSON.stringify(kinds));
  check('contenu « image » : texte alternatif et légende', kinds.image.alt === 'Schéma de test' && kinds.image.caption === 'Légende', JSON.stringify(kinds));
  check('un nouveau type de contenu s’ajoute sans toucher à Pli ; un type inconnu est refusé', kinds.custom && kinds.unknown === false && kinds.closed, JSON.stringify(kinds));

  // Curiosité : les yeux suivent le pointeur quand il passe près de Pli
  await r.waitForFunction(() => document.querySelector('.pli-bubble').hidden && !document.querySelector('.pli-root').hasAttribute('data-walk'), { timeout: 4000 });
  const eye = await r.$eval('.pli-launcher', (e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * 0.45 }; });
  await r.mouse.move(eye.x - 150, eye.y - 60, { steps: 4 }); await wait(150);
  const near = await gaze();
  const mirrored = await r.$eval('.pli-root', (e) => e.dataset.face === 'left');
  const nearX = mirrored ? -near[0] : near[0];   // à l'écran : le dessin peut être retourné
  await r.mouse.move(40, 40, { steps: 4 }); await wait(150);
  const far = await gaze();
  check('curieux : ses yeux suivent le pointeur proche, pas le pointeur lointain', nearX < -1 && near[1] < 0 && far[0] === 0 && far[1] === 0, JSON.stringify({ near, far }));
  check('aucune animation infinie (règle 10) ; la respiration est un souffle ponctuel', await r.evaluate(() => !/infinite/.test(Pli.css) && /pli-breathe/.test(Pli.css)), '');

  // Mode papier par défaut : ouvrir Pli ouvre le menu sur papier, sans transformation ; seul un contenu numérique (vidéo) fait passer Pli en tablette
  await r.evaluate(() => { if (pli.isMuted()) pli.unmute(); pli.close(); });
  await r.waitForFunction(() => document.querySelector('.pli-bubble').hidden && !document.querySelector('.pli-morph') && !document.querySelector('.pli-root').hasAttribute('data-walk'), { timeout: 4000 });
  await r.evaluate(() => { pli.destroy(); window.pli = Pli.create({ intro: false, bookmark: false, glance: 0 }); });
  await wait(400);
  const paper = await r.evaluate(async () => {
    const W = (ms) => new Promise((res) => setTimeout(res, ms));
    const bub = document.querySelector('.pli-bubble'), legs = () => getComputedStyle(document.querySelector('.pli-legs')).opacity;
    const out = {};
    document.querySelector('.pli-launcher').click(); await W(500);
    out.open = { layers: document.querySelectorAll('.pli-morph').length, visible: !bub.hidden, mode: bub.dataset.mode || null, legs: legs() };
    pli.close(); await W(900);
    pli.present({ type: 'steps', title: 'Étapes', steps: ['Un', 'Deux'] }); await W(500);
    out.steps = { layers: document.querySelectorAll('.pli-morph').length, visible: !bub.hidden, mode: bub.dataset.mode || null };
    pli.dismiss(); await W(1200);
    out.back = { hidden: bub.hidden, layers: document.querySelectorAll('.pli-morph').length };
    return out;
  });
  check('ouvrir Pli : le menu s’ouvre sur papier, sans transformation ni particules', paper.open.layers === 0 && paper.open.visible && paper.open.mode === null && paper.open.legs === '1', JSON.stringify(paper.open));
  check('un contenu sur papier (étapes) ne transforme pas Pli ; il se referme sans particules', paper.steps.layers === 0 && paper.steps.visible && paper.steps.mode !== 'tablet' && paper.back.hidden && paper.back.layers === 0, JSON.stringify(paper));

  // La signature : une vidéo (contenu numérique) fait se défaire Pli en cailloux de lumière, membres compris, à la vraie durée (5,2 s)
  await r.evaluate(() => { pli.close(); });
  await r.waitForFunction(() => document.querySelector('.pli-bubble').hidden && !document.querySelector('.pli-morph'), { timeout: 4000 });
  const seg = await r.evaluate(async () => {
    const W = (ms) => new Promise((res) => setTimeout(res, ms));
    const root = document.querySelector('.pli-root'), bub = document.querySelector('.pli-bubble'), body = () => getComputedStyle(document.querySelector('.pli-launcher .pli-body')).opacity;
    const legs = () => getComputedStyle(document.querySelector('.pli-legs')).opacity, cv = () => document.querySelectorAll('.pli-morph');
    const out = {};
    const digital = () => root.hasAttribute('data-digital');
    const until = (f, max) => new Promise((res) => { const t0 = performance.now(); const k = () => (f() || performance.now() - t0 > max) ? res(Math.round(performance.now() - t0)) : setTimeout(k, 20); k(); });
    pli.open(); await W(500);
    pli.showVideo('media/linux-3-etapes.webm', { title: 'T', autoplay: false });
    out.approach = await until(() => root.getAttribute('data-shatter') === 'in', 2500);   // Pli marche d'abord jusqu'au panneau (< 1 s)
    await W(40);
    const c = cv()[0];
    out.start = { layers: cv().length, n: c && +c.dataset.n, dust: c && +c.dataset.dust, grain: c && +c.dataset.grain, dir: root.getAttribute('data-shatter'), legs: +legs(), body: +body(), digital: digital(), assembling: bub.classList.contains('pli-assembling') };
    { const fr = bub.getBoundingClientRect(); out.start.overlap = window.textOverlap(bub); out.start.free = bub.hasAttribute('data-free'); out.start.fr = { w: fr.width / innerWidth, cx: (fr.left + fr.width / 2) / innerWidth, cy: (fr.top + fr.height / 2) / innerHeight }; }
    await W(1500);
    out.flight = { layers: cv().length, body: +body(), legs: +legs(), digital: digital(), dir: root.getAttribute('data-shatter') };
    document.querySelector('.pli-launcher').click();   // un clic de plus pendant la transformation est ignoré
    out.clickIgnored = !bub.hidden && root.getAttribute('data-shatter') === 'in';
    await W(1500);
    out.mid = { layers: cv().length, dir: root.getAttribute('data-shatter') };
    await W(2600);
    { const lr = document.querySelector('.pli-launcher').getBoundingClientRect(), br = bub.getBoundingClientRect();
      out.built = { layers: cv().length, mode: bub.dataset.mode, visible: !bub.hidden && getComputedStyle(bub).opacity === '1', focus: bub.contains(document.activeElement), attr: root.hasAttribute('data-shatter'),
        digital: digital(), body: body(), legs: legs(), pliW: Math.round(lr.width), gap: Math.round(Math.max(br.left - lr.right, lr.left - br.right)), pliOverlap: window.textOverlap(document.querySelector('.pli-launcher'), 0) }; }
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await W(400);
    out.close = { layers: cv().length, n: cv()[0] && +cv()[0].dataset.n, dir: root.getAttribute('data-shatter'), hidden: bub.hidden, body: +body(), digital: digital() };
    await W(5600);
    out.rebuilt = { layers: cv().length, body: body(), legs: legs(), digital: digital(), attr: root.hasAttribute('data-shatter'), ghosts: document.querySelectorAll('.pli-ghost').length };
    // fermer en route : les cailloux font demi-tour depuis le point atteint
    pli.showVideo('media/linux-3-etapes.webm', { title: 'U', autoplay: false });
    await until(() => root.getAttribute('data-shatter') === 'in', 2500); await W(2000);
    const t0 = performance.now();
    pli.closeVideo();
    await new Promise((res) => { const k = () => (!document.querySelector('.pli-morph') || performance.now() - t0 > 9000) ? res() : setTimeout(k, 50); k(); });
    out.flip = { back: Math.round(performance.now() - t0), hidden: bub.hidden, body: body(), legs: legs() };
    // demandes répétées : jamais deux transformations à la fois, tout est rangé à la fin
    let maxLayers = 0;
    for (let k = 0; k < 3; k++) {
      pli.showVideo('media/linux-3-etapes.webm', { title: 'V', autoplay: false }); await W(150); maxLayers = Math.max(maxLayers, cv().length);
      pli.closeVideo(); await W(150); maxLayers = Math.max(maxLayers, cv().length);
    }
    await W(6000);
    out.repeat = { maxLayers, layers: cv().length, hidden: bub.hidden, body: body(), assembling: !!document.querySelector('.pli-assembling') };
    // rouvrir Pli après l'écran : la feuille doit être visible (l'extinction de l'écran ne doit pas rester accrochée à la bulle)
    document.querySelector('.pli-launcher').click(); await W(600);
    { const sh = bub.querySelector('.pli-sheet'), sr = sh ? sh.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, e = document.elementFromPoint(sr.left + sr.width / 2, sr.top + Math.min(sr.height / 2, 30));
      out.reopen = { hidden: bub.hidden, clip: getComputedStyle(bub).clipPath, h: Math.round(sr.height), hit: !!(e && bub.contains(e)) }; }
    document.querySelector('.pli-launcher').click(); await W(500);
    return out;
  });
  check('une vidéo fait défaire Pli en cailloux : un seul canevas, 2 600 cailloux de nuée (1 690 sur un appareil modeste) plus ceux de Pli, Pli encore entier et en papier au départ', seg.approach < 2500 && seg.start.layers === 1 && seg.start.n > seg.start.grain && seg.start.grain >= 1690 && seg.start.grain <= 2600 && seg.start.dust >= 150 && seg.start.dir === 'in' && seg.start.legs > 0.95 && seg.start.body > 0.95 && !seg.start.digital && seg.start.assembling, JSON.stringify(seg));
  check('en vol : Pli s’est refait sur place en appareil numérique ; les cailloux voyagent vers le panneau', seg.flight.layers === 1 && seg.flight.digital && seg.flight.legs === seg.flight.body && seg.flight.dir === 'in' && seg.mid.layers === 1, JSON.stringify({ f: seg.flight, m: seg.mid }));
  check('pendant la transformation, un clic de plus est ignoré', seg.clickIgnored, JSON.stringify(seg));
  check('le panneau construit : interface visible, focus dedans, canevas retiré ; Pli appareil entier, à sa taille, à côté, sans cacher de texte', seg.built.layers === 0 && seg.built.mode === 'screen' && seg.built.visible && seg.built.focus && !seg.built.attr && seg.built.digital && seg.built.body === '1' && seg.built.legs === '1' && seg.built.pliW === 68 && seg.built.gap >= 0 && seg.built.gap <= 60 && seg.built.pliOverlap === 0, JSON.stringify(seg.built));
  check('panneau libre : posé dans une zone sans texte, largeur adaptée à la place (≤ 30 %)', seg.start.free && seg.start.overlap === 0 && seg.start.fr.w >= 0.15 && seg.start.fr.w <= 0.305, JSON.stringify(seg.start.fr) + ' overlap=' + seg.start.overlap);
  check('fermer : les mêmes cailloux défont le panneau, Pli reste visible puis redevient papier à sa place, jambes comprises', seg.close.layers === 1 && seg.close.n === seg.start.n && seg.close.dir === 'out' && seg.close.hidden && seg.close.body > 0.95 && seg.close.digital && seg.rebuilt.layers === 0 && seg.rebuilt.body === '1' && seg.rebuilt.legs === '1' && !seg.rebuilt.digital && !seg.rebuilt.attr && seg.rebuilt.ghosts === 0, JSON.stringify({ close: seg.close, rebuilt: seg.rebuilt }));
  check('fermer en route : demi-tour depuis le point atteint, plus vite qu’à l’aller (≈ 1,4 s, pas 3,6 s)', seg.flip.back > 800 && seg.flip.back < 2600 && seg.flip.hidden && seg.flip.body === '1' && seg.flip.legs === '1', JSON.stringify(seg.flip));
  check('demandes répétées : une seule transformation à la fois, tout est rangé', seg.repeat.maxLayers <= 1 && seg.repeat.layers === 0 && seg.repeat.hidden && seg.repeat.body === '1' && !seg.repeat.assembling, JSON.stringify(seg.repeat));
  check('après l’écran, rouvrir Pli montre sa feuille (l’extinction de l’écran ne reste pas accrochée à la bulle)', !seg.reopen.hidden && seg.reopen.clip === 'none' && seg.reopen.h > 40 && seg.reopen.hit, JSON.stringify(seg.reopen));
  await r.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await wait(100);
  const calmShards = await r.evaluate(() => { pli.open(); pli.showVideo('media/linux-3-etapes.webm', { title: 'R', autoplay: false }); const n = document.querySelectorAll('.pli-morph').length, vis = getComputedStyle(document.querySelector('.pli-bubble')).opacity; pli.closeVideo(); return { n, vis }; });
  check('mouvement réduit : l’écran est là tout de suite, sans particules', calmShards.n === 0 && calmShards.vis === '1', JSON.stringify(calmShards));
  await r.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await wait(900);
  await r.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true }); await wait(400);
  const phone = await r.evaluate(async () => {
    const W = (ms) => new Promise((res) => setTimeout(res, ms));
    pli.open(); await W(300);
    pli.showVideo('media/linux-3-etapes.webm', { title: 'M', autoplay: false }); await W(60);
    const c = document.querySelector('.pli-morph'), b = c.getBoundingClientRect();
    const n = +c.dataset.n, inView = b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 0.5 && b.bottom <= innerHeight + 0.5;
    await W(5300);
    const t = document.querySelector('.pli-sheet').getBoundingClientRect(), bub = document.querySelector('.pli-bubble'), x = bub.querySelector('.pli-x').getBoundingClientRect();
    const modal = bub.getAttribute('data-free'), closeOk = x.width >= 40 && x.height >= 40 && x.left >= 0 && x.top >= 0 && x.right <= innerWidth && x.bottom <= innerHeight;
    const inside = t.left >= 0 && t.top >= 0 && t.right <= innerWidth && t.bottom <= innerHeight;
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await W(5800);   // Échap ferme la fenêtre
    return { n, inView, modal, closeOk, inside, w: Math.round(t.width), closed: bub.hidden, paper: !document.querySelector('.pli-root').hasAttribute('data-digital'), clean: !document.querySelector('.pli-morph'), hscroll: document.documentElement.scrollWidth > innerWidth };
  });
  check('mobile : environ 900 grains (plus ceux de Pli), tous dans l’écran ; sans place libre, fenêtre modale dans l’écran, croix ≥ 40 px, Échap la ferme et Pli redevient papier', phone.n >= 800 && phone.n < 1300 && phone.inView && phone.modal === 'modal' && phone.closeOk && phone.inside && phone.closed && phone.paper && phone.clean && !phone.hscroll, JSON.stringify(phone));
  await r.setViewport({ width: 1200, height: 800 });

  // Thème sombre « papier à la lampe »
  const dark = await r.evaluate(() => { pli.destroy(); window.pli = Pli.create({ intro: false, theme: 'dark', bookmark: false }); return getComputedStyle(document.querySelector('.pli-root')).getPropertyValue('--pli-bubble').trim(); });
  check('thème sombre : bulle sombre', dark.toLowerCase() === '#25282f', dark);

  /* --- Veille « deux yeux au bord bas » (v0.14) : présence sans parole --- */
  {
    const vctx = await browser.createBrowserContext();
    const v = await vctx.newPage(); v.on('pageerror', (e) => errors.push(e.message));
    await v.setViewport({ width: 1200, height: 800 });
    await v.goto(DEMO); await v.evaluate(() => localStorage.setItem('pli-mascotte', JSON.stringify({ introduced: true }))); await v.goto(DEMO); await wait(1200);
    // Pli recréé avec des sauts de présence accélérés (option de test) ; journal des animations de veille
    const fresh = (opts) => v.evaluate((o) => {
      pli.destroy(); sessionStorage.clear();
      const opt = Object.assign({ intro: false, bookmark: false, sleepHopEvery: [600, 1200] }, o); Object.keys(opt).forEach((k) => { if (opt[k] === null) delete opt[k]; });   // null = valeur par défaut
      window.pli = Pli.create(opt);
      window.__nap = [];
      document.querySelector('.pli-root').addEventListener('animationstart', (e) => {
        if (/^pli-(hop|nap|blink)/.test(e.animationName)) window.__nap.push({ n: e.animationName, t: performance.now(), eye: [...document.querySelectorAll('.pli-sleep-eye')].indexOf(e.target), pupil: e.target.tagName === 'I' });
      });
    }, opts || {});
    const geo = () => v.evaluate(() => {
      const eyes = [...document.querySelectorAll('.pli-sleep-eye')], box = document.querySelector('.pli-sleep-eyes'), l = document.querySelector('.pli-launcher').getBoundingClientRect();
      const r = eyes.map((e) => e.getBoundingClientRect());
      return { n: eyes.length, shown: getComputedStyle(box).display !== 'none', svg: getComputedStyle(document.querySelector('.pli-svg')).opacity, state: pli.state,
        bottom: r.map((x) => Math.round(x.bottom * 10) / 10), vis: r.map((x) => Math.round(100 * (innerHeight - x.top) / x.height) / 100), left: Math.round(Math.min(...r.map((x) => x.left))), right: Math.round(Math.max(...r.map((x) => x.right))),
        H: innerHeight, W: innerWidth, hit: [Math.round(l.width), Math.round(l.height)], label: document.querySelector('.pli-launcher').getAttribute('aria-label'), info: pli.sleepInfo() };
    });

    // repos_vague (décision du 4 décembre) : au repos, les yeux sautent en vague toutes les 2 s, 3 fois au plus, puis attendent une action
    await fresh();
    const idleWave = await v.evaluate(async () => {
      const W = (ms) => new Promise((r) => setTimeout(r, ms)), ev = [];
      document.querySelector('.pli-root').addEventListener('animationstart', (e) => { if (e.animationName === 'pli-eyewave') ev.push({ eye: e.target.classList.contains('pli-eye-l') ? 'l' : 'r', t: performance.now() }); });
      await W(8500);
      const first = ev.filter((x) => x.eye === 'l').length, lag = ev.length > 1 ? Math.round(ev.find((x) => x.eye === 'r').t - ev[0].t) : null;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));   // une action relance la vague
      await W(2400);
      return { state: pli.state, first, lag, again: ev.filter((x) => x.eye === 'l').length - first, loop: getComputedStyle(document.querySelector('.pli-eye-l')).animationIterationCount };
    });
    check('repos_vague : au repos, 3 sauts des yeux en vague (droit ~120 ms après le gauche) puis plus rien ; une action en relance un', idleWave.state === 'idle' && idleWave.first === 3 && idleWave.lag >= 80 && idleWave.lag <= 200 && idleWave.again === 1 && idleWave.loop !== 'infinite', JSON.stringify(idleWave));

    // veille_yeux (critères 1 et 2) et veille_saut_entree (critère 4)
    await fresh();
    await v.evaluate(() => pli.mute('session')); await wait(900 + 2300);
    let g = await geo();
    check('veille_yeux : « Chut » → en veille, deux yeux ronds visibles, le pli corné masqué', g.state === 'sleep' && g.n === 2 && g.shown && g.svg === '0' && g.info.napping, JSON.stringify(g));
    check('veille_yeux : juste au-dessus du bord bas (entièrement visibles, 3 à 10 px au-dessus), coin bas-droite en français', g.bottom.every((b) => b <= g.H - 3 && b >= g.H - 10) && g.vis.every((x) => x >= 1) && g.right > g.W - 30 && g.left > g.W - 80, JSON.stringify(g));
    const entry = await v.evaluate(() => {
      const hop = __nap.filter((a) => a.n === 'pli-hop'), cs = [...document.querySelectorAll('.pli-sleep-eye')].map((e) => getComputedStyle(e));
      return { hop: hop.map((a) => a.eye), gap: hop.length === 2 ? Math.round(hop[1].t - hop[0].t) : null, all: __nap.map((a) => a.n), phase: pli.sleepInfo().phase };
    });
    const durs = await v.evaluate(() => { document.querySelector('.pli-root').setAttribute('data-nap', 'in'); const cs = [...document.querySelectorAll('.pli-sleep-eye')].map((e) => getComputedStyle(e)); const out = cs.map((c) => [c.animationName, c.animationDuration, c.animationDelay, c.animationIterationCount]); document.querySelector('.pli-root').setAttribute('data-nap', 'rest'); return out; });
    check('veille_saut_entree : exactement un pli-hop par œil à l’endormissement (900 ms, 1 fois), le second œil 80 ms après le premier', entry.hop.length === 2 && entry.hop[0] !== entry.hop[1] && entry.gap >= 50 && entry.gap <= 140 && durs.every((d) => d[0] === 'pli-hop' && d[1] === '0.9s' && d[3] === '1') && durs[1][2] === '0.93s' && durs[0][2] === '0.85s', JSON.stringify({ entry, durs }));

    // veille_pas_de_boucle (critère 3) : aucune animation infinie, dans aucune phase
    const loops = await v.evaluate(async () => {
      const W = (ms) => new Promise((r) => setTimeout(r, ms)), bad = [];
      const scan = (tag) => { document.querySelectorAll('.pli-root, .pli-root *').forEach((el) => { if (getComputedStyle(el).animationIterationCount.split(',').some((x) => x.trim() === 'infinite')) bad.push(tag + ':' + el.className.baseVal + el.className); });
        document.getAnimations().forEach((a) => { const t = a.effect && a.effect.target; if (t && t.closest && t.closest('.pli-root') && a.effect.getTiming().iterations === Infinity) bad.push(tag + ':waapi'); }); };
      const root = document.querySelector('.pli-root');
      for (const ph of ['in', 'rest', 'hop', 'out']) { root.setAttribute('data-nap', ph); await W(50); scan(ph); }
      root.setAttribute('data-nap', 'rest');
      return bad;
    });
    check('veille_pas_de_boucle : aucune animation infinie (entrée, repos, saut, réveil)', loops.length === 0, JSON.stringify(loops));

    // veille_silence (critère 8) : pas de bulle, pas d’écriture aria-live, focus inchangé, même si un conseil arrive
    const silence = await v.evaluate(async () => {
      const W = (ms) => new Promise((r) => setTimeout(r, ms));
      const f = document.querySelector('#name'); f.focus({ preventScroll: true });
      const muts = []; const mo = new MutationObserver((m) => muts.push(...m.map((x) => x.target.nodeName)));
      document.querySelectorAll('[aria-live]').forEach((el) => mo.observe(el, { childList: true, characterData: true, subtree: true }));
      pli.addRules([{ id: 'veille-err', on: 'test:veille', level: 'blocker', text: 'Erreur de test' }]);
      pli.emit('test:veille', {});
      await W(2600);   // le temps de plusieurs sauts de présence accélérés
      mo.disconnect();
      return { muts: muts.length, bubble: !document.querySelector('.pli-bubble').hidden, active: document.activeElement === f, state: pli.state };
    });
    check('veille_silence : aucune bulle, aucune mutation des régions aria-live, focus inchangé (même avec une erreur)', silence.muts === 0 && !silence.bubble && silence.active && silence.state === 'sleep', JSON.stringify(silence));

    // veille_sauts_budget (critère 5) : avec un budget (option sleepHopMax), au plus 4 petits sauts par session, aucun pendant un défilement ni dans les 3 s qui suivent
    await fresh({ sleepHopMax: 4 });
    await v.evaluate(() => pli.mute('session')); await wait(900 + 400);
    const budget = await v.evaluate(async () => {
      const W = (ms) => new Promise((r) => setTimeout(r, ms));
      const t0 = performance.now();
      while (performance.now() - t0 < 4500) { window.dispatchEvent(new Event('scroll')); await W(150); }   // le visiteur défile pendant 4,5 s
      const tStop = performance.now();
      const until = (f, max) => new Promise((res) => { const s = performance.now(); const k = () => (f() || performance.now() - s > max) ? res() : setTimeout(k, 100); k(); });
      await until(() => pli.sleepInfo().hops >= 4, 15000);
      await W(2500);   // plus aucun saut une fois le budget épuisé
      const small = __nap.filter((a) => a.n === 'pli-hop-small' && a.eye === 0);
      return { hops: pli.sleepInfo().hops, small: small.length, early: small.filter((a) => a.t < tStop + 2950).length, firstAfter: small.length ? Math.round(small[0].t - tStop) : null,
        stored: (JSON.parse(sessionStorage.getItem('pli-mascotte') || '{}').napHops), timers: pli.sleepInfo().timers };
    });
    check('veille_sauts_budget (sleepHopMax: 4) : 4 petits sauts au plus par session (compteur en sessionStorage), aucun pendant le défilement ni dans les 3 s après', budget.hops === 4 && budget.small === 4 && budget.early === 0 && budget.stored === 4, JSON.stringify(budget));
    check('veille_sauts_budget : budget épuisé → plus de minuterie de saut (seul le clignement reste planifié)', budget.timers === 1, JSON.stringify(budget));

    // veille_vague (décision du 4 décembre) : par défaut, un saut en vague toutes les 2 s, sans limite (au-delà de l'ancien budget de 4)
    await fresh({ sleepHopEvery: null });
    await v.evaluate(() => pli.mute('session'));
    const wave = await v.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 900 + 1900 + 11000));
      const l = __nap.filter((a) => a.n === 'pli-hop-small' && a.eye === 0).map((a) => a.t), r = __nap.filter((a) => a.n === 'pli-hop-small' && a.eye === 1).map((a) => a.t);
      const gaps = l.slice(1).map((t, i) => Math.round(t - l[i])), lag = r.length ? Math.round(r[0] - l[0]) : null;
      return { n: l.length, gaps, lag, delay: getComputedStyle(document.querySelectorAll('.pli-sleep-eye')[1]).animationDelay, hops: pli.sleepInfo().hops };
    });
    check('veille_vague : sauts toutes les 2 s (± 250 ms), plus de 4 sans s’arrêter, l’œil droit 150 ms après le gauche (vague)', wave.n >= 5 && wave.gaps.every((d) => d >= 1750 && d <= 2250) && wave.lag >= 100 && wave.lag <= 220, JSON.stringify(wave));
    await v.evaluate(() => pli.unmute()); await wait(900);
    await fresh({ sleepHopMax: 4 });
    await v.evaluate(() => pli.mute('session')); await wait(900 + 2300);

    // veille_reveil (critères 7 et 10)
    g = await geo();
    check('veille_reveil : zone cliquable ≥ 44 × 44 px, aria-label « …, en veille »', g.hit[0] >= 44 && g.hit[1] >= 44 && /en veille/.test(g.label), JSON.stringify(g));
    await v.click('.pli-launcher'); await wait(60);
    const woke = await v.evaluate(() => ({ state: pli.state, phase: pli.sleepInfo().phase }));
    await wait(1100);
    g = await geo();
    check('veille_reveil : clic → idle, les yeux sautent puis disparaissent, le pli revient ; plus aucune minuterie de veille', woke.state !== 'sleep' && woke.phase === 'out' && !g.shown && g.svg === '1' && !g.info.napping && g.info.timers === 0, JSON.stringify({ woke, g }));
    await v.evaluate(() => { if (!document.querySelector('.pli-bubble').hidden) pli.close(); });
    await wait(300);
    const destroyed = await v.evaluate(async () => { pli.mute('session'); await new Promise((r) => setTimeout(r, 2400)); const before = pli.sleepInfo(); pli.destroy(); return { before, after: pli.sleepInfo().timers }; });
    check('veille_reveil : destroy() pendant la veille → aucune minuterie de veille restante', destroyed.before.napping && destroyed.before.timers > 0 && destroyed.after === 0, JSON.stringify(destroyed));

    // veille_rtl (critère 2) : coin bas-gauche en arabe, et avec position « start »
    await v.evaluate(() => { window.pli = Pli.create({ intro: false, bookmark: false }); });
    await fresh({ lang: 'ar' });
    await v.evaluate(() => pli.mute('session')); await wait(900 + 2300);
    g = await geo();
    check('veille_rtl : en arabe, deux yeux au coin bas-gauche, aria-label « في وضع السكون »', g.n === 2 && g.shown && g.left < 30 && g.right < 80 && g.bottom.every((b) => b <= g.H - 3) && /في وضع السكون/.test(g.label), JSON.stringify(g));
    await v.evaluate(() => pli.unmute()); await wait(900);
    await fresh({ position: 'start' });
    await v.evaluate(() => pli.mute('session')); await wait(900 + 2300);
    g = await geo();
    check('veille_rtl : position « start » en français → coin bas-gauche', g.shown && g.left < 30, JSON.stringify(g));
    await v.evaluate(() => pli.unmute()); await wait(900);

    // veille_reduit (critère 6) : prefers-reduced-motion, puis réglage « Animations : désactivées »
    for (const mode of ['reduce', 'setting']) {
      if (mode === 'reduce') await v.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      else { await v.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]); await v.evaluate(() => { const s = JSON.parse(localStorage.getItem('pli-mascotte') || '{}'); s.motion = false; localStorage.setItem('pli-mascotte', JSON.stringify(s)); }); }
      await fresh({ sleepBlinkEvery: [300, 500] });
      await v.evaluate(() => pli.mute('session')); await wait(900 + 2500);
      const before = await v.$eval('.pli-sleep-eyes', (e) => getComputedStyle(e).transform);
      await v.hover('.pli-launcher'); await wait(250);
      const red = await v.evaluate(() => ({ hops: __nap.filter((a) => /^pli-hop/.test(a.n)).length, blinks: __nap.filter((a) => a.n === 'pli-blink').length, css: document.getAnimations().filter((a) => a.animationName && /^pli-(hop|nap)/.test(a.animationName)).length,
        tf: getComputedStyle(document.querySelector('.pli-sleep-eyes')).transform, shown: getComputedStyle(document.querySelector('.pli-sleep-eyes')).display !== 'none', motion: document.querySelector('.pli-root').classList.contains('pli-motion') }));
      check('veille_reduit (' + (mode === 'reduce' ? 'prefers-reduced-motion' : 'réglage Animations désactivé') + ') : yeux affichés, 0 saut, 0 clignement, survol sans mouvement', red.shown && !red.motion && red.hops === 0 && red.blinks === 0 && red.css === 0 && red.tf === before, JSON.stringify({ before, red }));
      await v.mouse.move(10, 10);
      await v.evaluate(() => pli.unmute()); await wait(400);
    }
    await v.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    await v.evaluate(() => { const s = JSON.parse(localStorage.getItem('pli-mascotte') || '{}'); delete s.motion; localStorage.setItem('pli-mascotte', JSON.stringify(s)); });   // animations réactivées
    await fresh({ sleepBlinkEvery: [400, 600] });
    await v.evaluate(() => pli.mute('session')); await wait(900 + 3500);
    const blinks = await v.evaluate(() => __nap.filter((a) => a.n === 'pli-blink' && a.pupil).length);
    check('veille : les pupilles clignent de temps en temps (intervalle accéléré pour le test)', blinks >= 4, String(blinks));
    await v.evaluate(() => pli.unmute()); await wait(900);
    await vctx.close();
  }

  check('aucune erreur JavaScript', errors.length === 0, errors.join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} test(s) en échec` : '\nTous les tests passent');
  process.exit(failed ? 1 : 0);
})();
