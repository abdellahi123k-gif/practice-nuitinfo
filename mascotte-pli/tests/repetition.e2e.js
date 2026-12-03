/* Tests de bout en bout de Pli dans l'application de répétition (sujet national 2025, React).
 * Lancer depuis NuitInfo-Starter : npm run build && npx vite preview --port 4173
 * puis, dans mascotte-pli : node tests/repetition.e2e.js   (URL modifiable : REPETITION_URL)
 * Variable facultative : CHROME_PATH=/chemin/vers/chrome */
const puppeteer = require('puppeteer');
const URL = process.env.REPETITION_URL || 'http://localhost:4173/repetition.html';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
function check(name, ok, info) { console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '  → ' + info)); if (!ok) failed++; }

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const p = await browser.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.setViewport({ width: 1280, height: 900 });
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await p.goto(URL); await wait(1800);
  const bubble = () => p.$eval('.pli-bubble', (e) => (e.hidden ? '' : e.innerText));
  const state = () => p.$eval('.pli-root', (e) => e.dataset.state);
  const active = () => p.evaluate(() => document.activeElement && document.activeElement.id);
  const nav = async (hash) => { await p.evaluate((h) => { location.hash = h; }, hash); await wait(300); };

  check('React : Pli se présente à la première visite', (await bubble()).includes('je suis Pli'), await bubble());
  await p.click('.pli-btn-primary'); await wait(200);

  // Diagnostic : « Suivant » inactif cliqué 3 fois
  await nav('#/diagnostic');
  for (let i = 0; i < 3; i++) await p.click('#quiz-next');
  await wait(1900);
  check('diagnostic : explique le bouton « Suivant » inactif', (await bubble()).includes('Je ne sais pas'), await bubble());
  await p.evaluate(() => [...document.querySelectorAll('.pli-btn')].find((b) => b.textContent.includes('Aller aux réponses')).click());
  check('l’action amène aux réponses', await p.evaluate(() => document.activeElement.name === 'reponse'), await active());

  // Simulateur : champ obligatoire vide
  await nav('#/simulateur');
  check('changement de route : la bulle du diagnostic n’est plus affichée', (await bubble()) === '', await bubble());
  await p.click('form button[type=submit]'); await wait(1900);
  check('simulateur : Pli inquiet explique le champ vide', (await state()) === 'concern' && (await bubble()).includes('Windows 10'), await bubble());
  check('le focus reste sur le champ (pas volé)', (await active()) === 'pcs', await active());
  await p.type('#pcs', '120'); await wait(200);
  check('champ corrigé : la bulle se replie seule', (await bubble()) === '', await bubble());
  await p.click('form button[type=submit]'); await wait(1900);
  check('résultat calculé', await p.evaluate(() => document.body.innerText.includes('Ordinateurs gardés en service')), '');
  check('bravo après une difficulté (Pli content)', (await state()) === 'happy' && (await bubble()).includes('Calcul fait'), await bubble());

  // Contribuer : bouton grisé cliqué 3 fois
  await nav('#/contribuer');
  for (let i = 0; i < 3; i++) await p.click('#contrib-submit');
  await wait(1900);
  check('mur : explique ce qui manque, en bon français', (await bubble()).includes('le titre, le message et l’accord'), await bubble());
  await p.keyboard.press('Escape'); await wait(100);

  // Budget épuisé (3 messages spontanés) : l'erreur suivante devient un simple signal
  await p.type('#titre', 'Notre salle sous Linux');
  await p.type('#lien', 'nird.fr');
  await p.type('#message', 'Nous avons passé une salle entière sous Linux.');
  await p.click('#licence');
  await p.click('#contrib-submit'); await wait(1900);
  check('budget épuisé : pas de bulle, un signal sur le pli', (await bubble()) === '' && (await state()) === 'notice', (await state()) + ' / ' + (await bubble()));
  await p.click('.pli-launcher'); await wait(200);
  check('clic sur Pli : le conseil gardé s’affiche', (await bubble()).includes('https://'), await bubble());
  await p.click('#lien', { clickCount: 3 }); await p.keyboard.type('https://nird.forge.apps.education.fr'); await wait(200);
  await p.click('#contrib-submit'); await wait(300);
  check('contribution publiée sur le mur', await p.evaluate(() => document.body.innerText.includes('Notre salle sous Linux')), '');

  // Page Défis : mesures
  await nav('#/defis');
  const txt = await p.evaluate(() => document.querySelector('main').innerText);
  // 4 conseils spontanés : « Suivant », champ vide, bravo, bouton grisé (le bravo ne compte pas dans le budget).
  const spontaneous = Number((txt.match(/Conseils spontanés\s*(\d+)/) || [])[1]);
  check('page Défis : compteurs et journal remplis', spontaneous === 4 && txt.includes('route:change'), txt.slice(0, 500));

  // Mobile portrait : la bulle ne déborde pas de l'écran
  await p.setViewport({ width: 360, height: 740 });
  await p.click('.pli-launcher'); await wait(200);
  const r = await p.$eval('.pli-bubble', (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, w: innerWidth }; });
  check('mobile 360 px : la bulle reste dans l’écran', r.l >= 0 && r.r <= r.w, JSON.stringify(r));

  check('aucune erreur JavaScript ni console', errors.length === 0, errors.join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} test(s) en échec` : '\nTous les tests passent');
  process.exit(failed ? 1 : 0);
})();
