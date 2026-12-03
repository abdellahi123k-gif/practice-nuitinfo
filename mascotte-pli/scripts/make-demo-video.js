/* Fabrique la vidéo de démonstration (originale, sous licence libre comme le projet) :
 * « Tester Linux en 3 étapes », 9 secondes, 640×360, WebM, avec ses sous-titres WebVTT.
 * Dessinée sur un canvas puis enregistrée par MediaRecorder dans Chrome sans tête (aucun ffmpeg requis).
 * Lancer : node scripts/make-demo-video.js   (CHROME_PATH facultatif) */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const OUT = path.resolve(__dirname, '../demo/media');
const STEPS = [
  ['1', 'Créer une clé USB', 'Téléchargez une distribution (ex. Linux Mint)', 'et copiez-la sur une clé USB démarrable.'],
  ['2', 'Démarrer sur la clé', 'Le PC lance Linux depuis la clé, en mode « live » :', 'rien n’est effacé sur l’ordinateur.'],
  ['3', 'Tout tester', 'Wi-Fi, son, imprimante… Si tout marche,', 'vous pouvez installer Linux pour de bon.'],
];
const VTT = `WEBVTT

00:00:00.000 --> 00:00:03.000
Étape 1 : créer une clé USB démarrable avec une distribution Linux, par exemple Linux Mint.

00:00:03.000 --> 00:00:06.000
Étape 2 : démarrer le PC sur la clé, en mode « live ». Rien n’est effacé.

00:00:06.000 --> 00:00:09.000
Étape 3 : tester le Wi-Fi, le son et l’imprimante. Si tout marche, installer.
`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setContent('<canvas id="c" width="640" height="360"></canvas>');
  const b64 = await page.evaluate(async (steps) => {
    const c = document.getElementById('c'), g = c.getContext('2d');
    const draw = (t) => {
      const i = Math.min(2, Math.floor(t / 3000)), k = (t % 3000) / 3000, s = steps[i];
      g.fillStyle = '#F4EFE4'; g.fillRect(0, 0, 640, 360);
      // une feuille au coin corné
      g.fillStyle = '#FFFDF7'; g.strokeStyle = '#3B3A36'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(60, 40); g.lineTo(540, 40); g.lineTo(580, 80); g.lineTo(580, 320); g.lineTo(60, 320); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#D9CBAE'; g.beginPath(); g.moveTo(540, 40); g.lineTo(540, 80); g.lineTo(580, 80); g.closePath(); g.fill(); g.stroke();
      // numéro d'étape
      g.fillStyle = '#1F5F5B'; g.beginPath(); g.arc(130, 120, 40, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s[0], 130, 122);
      g.textAlign = 'left'; g.fillStyle = '#1D1D1B'; g.font = 'bold 34px sans-serif'; g.fillText(s[1], 195, 120);
      g.font = '22px sans-serif'; g.fillStyle = '#3B3A36'; g.fillText(s[2], 100, 210); g.fillText(s[3], 100, 245);
      // barre de progression de l'étape
      g.fillStyle = '#E6DFCC'; g.fillRect(100, 285, 440, 8); g.fillStyle = '#1F5F5B'; g.fillRect(100, 285, 440 * k, 8);
      g.font = '16px sans-serif'; g.fillStyle = '#5B5A55'; g.fillText('Tester Linux en 3 étapes', 100, 70);
    };
    const stream = c.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 600000 });
    const chunks = []; rec.ondataavailable = (e) => chunks.push(e.data);
    const done = new Promise((r) => { rec.onstop = r; });
    const t0 = performance.now(); rec.start();
    await new Promise((resolve) => { (function loop() { const t = performance.now() - t0; draw(Math.min(t, 8999)); if (t < 9000) requestAnimationFrame(loop); else resolve(); })(); });
    rec.stop(); await done;
    const blob = new Blob(chunks, { type: 'video/webm' });
    return await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
  }, STEPS);
  fs.writeFileSync(path.join(OUT, 'linux-3-etapes.webm'), Buffer.from(b64, 'base64'));
  fs.writeFileSync(path.join(OUT, 'linux-3-etapes.fr.vtt'), VTT);
  await browser.close();
  console.log('demo/media/linux-3-etapes.webm et .fr.vtt générés');
})();
