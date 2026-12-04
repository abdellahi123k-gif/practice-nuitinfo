# Pli — mascotte d'interface (Nuit de l'Info 2026)

Pli est un **petit feuillet au coin corné**, debout sur deux jambes et coiffé d'un **chapeau en papier plié**. Il se tient en bas de l'écran ; quand il a quelque chose d'utile à dire sur un champ, il **marche jusque sous ce champ** et lève la main vers sa bulle ; quand on lui demande le silence, il va s'adosser au bord de l'écran, chapeau sur les yeux. On peut le glisser à gauche ou à droite s'il gêne. Ses bras et ses jambes sont des bandes de papier ; ses mains, rondes et sans doigts, jouent avec le chapeau (le soulever, le retenir, le coup de chapeau) sans jamais faire de geste de la main. Personnage original, sans genre, sans animal, pensé pour le défi « Faire revenir une mascotte d'antan ».

- `pli.js` : le composant, un seul fichier, sans dépendance (il injecte son CSS).
- `demo/index.html` : une application fictive (formulaire en 3 étapes) en français, anglais et arabe, avec un panneau « Coulisses » qui montre ce que Pli perçoit et décide.
- `demo/etats.html` et `pli-etats.png` : les six états du personnage.

## Un langage du papier (v0.3)

Pli ne parle pas seulement avec des mots : tout passe par le papier.

**La forme**

- **Son regard désigne** : quand Pli parle d'un champ, ses yeux se tournent vers ce champ ; sinon, vers sa bulle.
- **Il corne le champ concerné** : un petit coin replié, aux couleurs de Pli, apparaît sur le champ en cause et disparaît dès qu'il est corrigé.
- **Il baisse les yeux pendant que vous écrivez** : la discrétion se voit.
- **Papier vivant** : fibres légères sur le rabat ; thème sombre « papier à la lampe » (`theme: 'dark'` ou `'auto'`).

**Le comportement**

- **Un regard avant un mot** (escalade douce, Horvitz 1999) : pour une simple astuce, Pli regarde d'abord le champ en silence pendant `glance` ms. Si vous agissez, il ne dit rien (`selfSolved` dans les mesures). Les erreurs bloquantes, elles, sont dites tout de suite.
- **Les gestes** : glisser Pli à gauche ou à droite le déplace (sa nouvelle place est gardée) ; le soulever l'ouvre ; l'appuyer vers le bas le fait taire 15 minutes. Les équivalents clavier restent (Alt+Maj+B, « Chut »).
- **Il marche** : jusque sous le champ concerné, puis il rentre. Marches de moins d'une seconde, jamais en boucle ; avec `prefers-reduced-motion` ou « Animations : désactivées », il se place sans marcher.
- **Il garde votre place** : comme une page cornée. Si vous revenez sur une autre page ou une autre section du site, Pli propose « Y retourner » (`bookmark`).
- **Il se règle lui-même** : après trois refus dans la session, il propose, en simple signal, de passer en mode discret. Il propose, il n'impose pas.

## Intégration en 3 lignes

```html
<script src="pli.js"></script>
<script>
  const pli = Pli.create({ lang: 'fr', rules: mesRegles });
  pli.setContext('etape-1');            // à chaque changement d'écran
</script>
```

Fonctionne avec n'importe quelle pile (HTML statique, React, Vue, Svelte…) : il suffit d'appeler `Pli.create` une fois après le chargement de la page.

## Écrire une règle

```js
{
  id: 'email-format',            // identifiant unique (sert à la mémoire)
  on: 'field:error',             // événement déclencheur
  level: 'blocker',              // 'blocker' (erreur), 'hint' (astuce), 'praise' (bravo)
  mood: 'concern',               // 'concern', 'happy' ou rien (parole neutre)
  context: 'etape-1',            // facultatif : seulement sur cet écran
  when: (ctx, d) => d.field === 'email',
  text: (ctx, d) => 'Il manque le « @ ». Exemple : nom@exemple.fr',
  why:  'Le champ e-mail a été refusé à la validation.',   // « Pourquoi je dis ça ? »
  actions: [{ label: 'Corriger', run: (ctx, d) => d.el.focus() }],
  maxShows: 3, cooldown: 60000, maxDismiss: 2
}
```

Règles « à la demande » : `on: 'ask'` avec un `label` ; elles s'affichent quand l'utilisateur clique sur Pli.

## Événements

| Événement | Émis par | Détail |
| --- | --- | --- |
| `field:error` | automatique (événement `invalid` des formulaires) | `field`, `el`, `reason` |
| `field:focus` | automatique | `field`, `el` |
| `user:idle` | automatique : champ vide resté actif `idleDelay` ms | `field`, `el` |
| `user:rageclick` | automatique : 3 clics rapides sur le même élément | `el`, `disabled` |
| `route:change` | automatique si `trackRoutes: true` (SPA : `pushState`, `popstate`, `hashchange`) | `from`, `to`, `path`, `hash` |
| tout autre nom | votre code : `pli.emit('panier:vide', {...})` | libre |

## Applications à une seule page (React, Vue…)

```js
const pli = Pli.create({
  rules: mesRegles,
  trackRoutes: true,                                     // émet 'route:change'
  routeContext: (loc) => loc.hash.replace('#/', '') || 'accueil',  // contexte = écran courant
});
```

Créez Pli **une seule fois**, hors du cycle de vie des composants (par exemple dans `main.tsx`). Types TypeScript : `pli.d.ts` (à côté de `pli.js`, donc `import '../mascotte-pli/pli.js'` est typé). Exemple complet : `NuitInfo-Starter/src/repetition/pli.ts`.

## Mode papier et mode numérique

Pli reste **papier par défaut**. Cliquer sur Pli, Alt+Maj+B, soulever ou `open()` ouvre le menu sur la feuille, sans aucune transformation. La transformation ne se déclenche que pour une **tâche numérique**, décidée une seule fois dans `DIGITAL` (`pli.js`) : aujourd'hui, la vidéo. Un contenu papier (étapes, texte, image) s'écrit sur la feuille sans transformation. Pour déclarer un contenu numérique : `Pli.registerContent(type, rendu, { digital: true })`.

## La signature : Pli se défait en cailloux de lumière

**Depuis la version 0.12.0 (option A) :** Pli reste à sa taille et se refait sur place en petit appareil noir aux circuits cyan ; la nuée construit un **panneau vidéo séparé** (au plus 30 % de la largeur), posé dans une zone vide à côté de lui, sans cacher ni texte ni contrôle ; Pli marche jusqu'au panneau, du côté libre, et le présente de la main. À la fin ou à la fermeture, le panneau se défait et Pli redevient papier. Sur téléphone, s'il n'y a pas de place libre : fenêtre modale dans l'écran, croix bien visible, Échap. Le paragraphe suivant décrit la version 0.11.0 (historique).

Quand un contenu numérique s'ouvre (version 0.11.0, d'après la vidéo de référence) : Pli se défait. Sa feuille, ses **jambes, pieds, bras, mains** et son ombre deviennent une **nuée d'environ 4 700 petits cailloux** (environ 1 500 sur mobile), or d'abord (`#E8B54A`), cyan ensuite (`#35E3E0`). Ils volent en un **arc commun** vers un **écran libre**, qui ne suit pas Pli et **ne couvre jamais le texte de la page** : il se pose dans la plus grande place vide (casquette et pieds compris), s'y adapte en taille (au plus 40 % de la largeur, au moins 200 px), au plus près de 72 % × 41 %. Pendant l'écran, Pli n'a plus de jambes à sa place : ses pieds sont sous l'écran. Là, les cailloux dessinent d'abord le **contour** de l'écran, puis remplissent la surface : une **plaque sombre** (`#0D1311`) se révèle en anneau du bord vers le centre, avec des **pistes vertes** (`#3BE38A`) qui partent des bords. L'écran **s'allume comme un tube cathodique** (ouverture verticale, sans fondu). Les **pieds** de Pli restent sous le bord bas de l'écran, sa casquette au-dessus.

- Durée : **3,6 s** à l’aller par défaut (option `morphMs`), 70 % de ce temps au retour (≈ 2,5 s). Exception voulue à la règle 10 (voir `CLAUDE.md`).
- Limite connue : sur un téléphone où le texte occupe toute la largeur, il n'existe pas de place vide ; l'écran cache alors le moins de texte possible (BUG-020).
- Limite connue : la fermeture joue le retour en ligne de l'écran, puis rentre les cailloux ; le « trou » du centre de la vidéo n'est pas encore reproduit (voir `docs/implementation-control/BUG-LOG.md`, BUG-016).
- **Fermer en route** (Échap, croix, `closeVideo()`) : les cailloux font demi-tour depuis le point atteint.
- Pendant la transformation : un clic de plus sur Pli est ignoré ; un clic sur l'écran en construction ne traverse pas jusqu'à la page.
- Mouvement réduit (`prefers-reduced-motion` ou réglage « Animations ») et couleurs forcées : l'écran apparaît tout de suite, sans particules.
- Technique : un seul `<canvas>` temporaire, limité à la zone du voyage, dessiné avec `requestAnimationFrame` puis retiré (aucune dépendance, aucun élément DOM par particule). Particules calculées une fois avec une graine fixe : chaque transformation est identique.

## La page qui devient écran (contenus)

Quand on le demande, la feuille de Pli (ou la feuille d'un conseil) se brise et ses morceaux construisent l'écran ; une tablette déjà ouverte se transforme sur place (encre → lumière → écran). Moins d'une seconde ; sans transformation si le mouvement est réduit. Échap ou la croix : le contenu s'éteint (pixels), puis l'écran se brise et ses morceaux reconstruisent Pli. Le focus va au contenu à l'ouverture et revient à Pli à la fermeture.

```js
pli.present({ type: 'steps', title: 'Tester Linux', steps: ['Créer la clé', 'Démarrer dessus', 'Essayer'] });
pli.present({ type: 'image', src: 'schema.svg', alt: 'Description obligatoire', caption: 'Légende' });
pli.present({ type: 'text', title: 'À savoir', text: '…' });
pli.present({ type: 'video', src: 'tuto.webm', captions: 'tuto.fr.vtt', title: 'Tuto (9 s)', lang: 'fr' });
// Dans une règle : `present: {...}` ou `video: {...}` ajoute le bouton qui ouvre l'écran.
Pli.registerContent('citation', (c) => { const q = document.createElement('blockquote'); q.textContent = c.quote; return { el: q, maxWidth: 300 }; });
```

Un type renvoie `{ el, aspect?, maxWidth?, focus?, media?, onShow?, onHide?, onDestroy? }`. `present()` renvoie `false` pour un type inconnu. Les écrans ne s'ouvrent **jamais d'eux-mêmes** : seulement sur demande (règle 9).

## Mesures (pour le jury)

`pli.stats()` renvoie des compteurs cumulés dans le navigateur : conseils spontanés (`say:proactive`), demandés (`say:asked`), gardés en attente (`queued`), actions cliquées (`action`), fermetures (`dismiss`), « Pas utile » (`useless`), conseils repliés car le problème était réglé (`resolved`), « Pourquoi ? » ouverts (`why`), « Chut » (`mute`), regards muets (`glance`), résolus sans un mot (`selfSolved`), gestes (`gesture`), marque-page proposé (`bookmark`), plus `actionRate` et `rejectRate` en %. `pli.resetStats()` les remet à zéro.

## Ce que Pli garantit à l'utilisateur

- **Il attend une pause** : jamais pendant la frappe (1,5 s de calme, réglable avec `typingPause`).
- **Budget de parole** par session : 3 messages spontanés en mode normal, 1 en mode discret (erreurs seulement), 0 en mode silencieux. Au-delà, il affiche un simple point sur le rabat.
- **Chut** : 15 minutes, la session, ou jusqu'à nouvel ordre ; touche Échap ; mémorisé dans le navigateur.
- **Il apprend** : « Pas utile » ou deux fermetures d'un même conseil, et il ne revient plus.
- **Il se replie de lui-même** quand le problème est réglé (champ redevenu valide) ou quand on change d'écran.
- **Un bravo ne bloque jamais une aide** : une erreur qui arrive pendant une félicitation prend sa place.
- **Il explique** : « Pourquoi je dis ça ? » montre le déclencheur réel.
- **Accessibilité** : bouton clavier (raccourci Alt+Maj+B), annonce polie aux lecteurs d'écran sans voler le focus, cibles d'au moins 40 × 40 px (44 px de large pour les liens), `prefers-reduced-motion` et réglage « Animations », mode contraste élevé, arabe en RTL (le coin passe à gauche).

## API

`emit(type, detail)`, `say(texte, options)`, `open()`, `close()`, `setContext(nom, data)`, `mute('15'|'session'|'forever')`, `unmute()`, `isMuted()`, `setFrequency('chatty'|'normal'|'discreet'|'silent')`, `getFrequency()`, `setRetro(bool)` (mode d'antan : il propose son aide à chaque nouvel écran), `isRetro()`, `minimize()` / `restore()` / `isMinimized()` (tout petit : seules les erreurs sont dites), `setTheme(t)`, `pause(bool)` (l'application met ses animations en pause), `relocate()`, `addRules(regles)`, `present(contenu)`, `dismiss()`, `showVideo(video)`, `closeVideo()`, `stats()`, `resetStats()`, `forget()`, `destroy()`.

Global : `Pli.registerContent(type, rendu)` ajoute un type de contenu sans toucher à `pli.js`.

Options de `Pli.create` : `name`, `lang` (`fr`, `en`, `ar`), `position` (`end` ou `start`), `rules`, `typingPause`, `idleDelay`, `autoSensors`, `shortcut`, `blink`, `eyeWave` (au repos, les yeux sautent en vague toutes les 2 s, 3 fois au plus, puis attendent une action ; jamais en mouvement réduit ; défaut `true`), `sleepHopEvery` (en veille, les deux yeux flottent juste au-dessus du bord bas, `--pli-nap-lift`, 6 px, et sautent en vague à cet intervalle ; défaut `[2000, 2000]`), `sleepHopMax` (budget de sauts par session ; défaut `0` = sans limite), `intro`, `storageKey`, `trackRoutes`, `routeContext`, `theme`, `bookmark`, `glance`, `gestures`, `morphMs` (durée de la transformation, 3600 ms ; retour à 70 %), `avoidText` (au repos, il se poste là où il ne cache aucun texte : place libre au sol, sinon en petit, sinon reculé hors du bord, seule une bande de 24 px dépassant ; défaut `false`), `onEvent` (journal).

Thème : surcharger les variables CSS `--pli-back`, `--pli-hole`, `--pli-line`, `--pli-eye`, `--pli-accent`. Le CSS de Pli est injecté **après** le vôtre : augmentez la spécificité, par exemple `html .pli-root { --pli-accent: #2f6b3a; }`.

## Tests

`npm test` (démo, 73 vérifications ; la démo est chargée avec `?morph=900` pour accélérer la transformation, sauf dans la partie « Signature » qui la teste à sa vraie durée) et `npm run test:repetition` (application React de répétition, 16 vérifications ; lancer avant `npm run build && npx vite preview --port 4173` dans `NuitInfo-Starter`). Sans téléchargement de Chrome : `PUPPETEER_SKIP_DOWNLOAD=true npm install`, puis `CHROME_PATH=".../chrome.exe" npm test`.

## Le soir du 3 décembre

1. Relire le brief du défi à 16h39 (livrables et critères).
2. Lister les 3 à 5 moments où l'utilisateur de l'application nationale risque de bloquer.
3. Écrire une règle par moment, plus 2 ou 3 règles « à la demande ».
4. Brancher `setContext` sur la navigation de l'application.

Licence MIT.
