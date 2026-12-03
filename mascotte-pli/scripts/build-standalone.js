/* Génère pli-demo-autonome.html : la démo avec pli.js intégré (pour un hébergement en un seul fichier).
 * Attention : tout « </script » dans pli.js doit être échappé, sinon le navigateur coupe le script. */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'pli.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync(path.join(root, 'demo/index.html'), 'utf8');
const out = html.replace('<script src="../pli.js"></script>', '<script>\n' + js + '\n</script>');
if (out === html) throw new Error('Balise <script src="../pli.js"> introuvable dans demo/index.html');
fs.writeFileSync(path.join(root, 'pli-demo-autonome.html'), out);
console.log('pli-demo-autonome.html généré');
