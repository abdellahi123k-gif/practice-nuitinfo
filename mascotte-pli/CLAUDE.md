# CLAUDE.md : projet « Pli », mascotte d'interface (Nuit de l'Info 2026)

Ce fichier est le point d'entrée pour Claude Code. Lis-le en entier avant de toucher au code. Il résume tout ce qui a été décidé jusqu'ici, pourquoi, et où on s'est arrêté.

Langue de travail : **français** (code commenté en français). L'équipe parle aussi arabe : un résumé en arabe peut être demandé.

---

## 1. Contexte

- **Événement :** Nuit de l'Info 2026, du jeudi 3 décembre 16h39 au vendredi 4 décembre 08h01. L'équipe s'appelle FST.
- **Sujet national :** révélé : le musée des réussites de l'Humanité 2006 → 2046 (`fst-ndi2026/musee-2046`, cloné à côté, dans `../../musee-2046`). Pli y est intégré sans modifier le musée (v0.13.0, voir §8).
- **Défi secondaire choisi (provisoire) :** « Faire revenir une mascotte d'antan », proposé par CESI Arras, thème ergonomie du web. Brief : https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a
- **Mission officielle :** réinventer une mascotte d'interface (type Clippy ou Navi) dans l'application du sujet national. Elle doit être originale, connaître le contexte, aider pour de vrai et savoir se taire quand on le lui demande. Ce ne doit être ni un autocollant décoratif ni un chatbot générique. Inspiration seulement : interdiction de reprendre un personnage existant. L'IA est facultative : un mécanisme contextuel bien conçu suffit.
- **Non publiés avant l'ouverture :** les livrables, les critères d'évaluation et le lot. Il faudra relire le brief le 3 décembre à 16h39.

**Règle de prudence :** ne pas figer d'implémentation spécifique au sujet national avant de le connaître. D'où un **composant réutilisable et indépendant du sujet**.

## 2. Ce qui a été fait

1. **Recherche :** psychologie, HCI, accessibilité, cultures. Le résumé est dans `docs/RECHERCHE.md`, et le rapport complet avec ses sources dans le Claude Doc « Mascotte d'antan — Rapport de recherche et concept » : https://claude.ai/artifact/MV89Q2oZARCg5uGzymAUt6
2. **Personnage :** **Pli**, le coin corné de la page. La première idée, un moniteur rétro avec un visage, a été **abandonnée parce qu'elle existait déjà**. Microsoft avait « Max », un Macintosh Plus, parmi les assistants d'Office 98, et Apple a le « Happy Mac ». Une vérification des mascottes connues (assistants Office, liste Wikipédia des mascottes informatiques, recherche web) n'a trouvé aucun coin de page corné.
3. **Composant :** `pli.js`, en JavaScript pur, sans dépendance, avec son CSS injecté.
4. **Démo :** `demo/index.html`, une application fictive avec un formulaire en 3 étapes, en français, anglais et arabe, et un panneau « Coulisses » qui affiche le journal des décisions de Pli. Une version en un seul fichier, `pli-demo-autonome.html`, est publiée ici : https://claude.ai/artifact/Bd9bPtNXqkHzDe82sapvWx
5. **Tests :** `tests/e2e.js` (Puppeteer) contient 13 vérifications, qui passent toutes.
6. **Critique « jury » faite, puis corrigée :**
   - Un triangle sombre sous le pli faisait penser à une publicité « page qui se décolle » ou à un bug. On voit maintenant la page suivante, claire avec des lignes de texte.
   - Pli se présente une seule fois, à la première visite.

## 3. Le personnage : décisions à respecter

- **Forme (depuis la v0.5.0, choix d'équipe du 2 décembre) :** un **petit feuillet de papier debout**, dont le coin supérieur est corné (le « pli »), sur deux jambes, avec deux bras et un chapeau de papier plié. Il **marche le long du bas de l'écran** jusqu'au champ dont il parle, puis rentre à sa place (bas-droite, bas-gauche en RTL). Avant la v0.5.0, Pli était un coin de page collé dans l'angle de l'écran. Deux yeux ovales sur le dos du rabat, **pas de bouche, pas d'animal, pas de symbole religieux** (attention aux formes en croix ou en étoile à 5 branches), **pas de genre**.
- **Membres et chapeau (décision d'équipe du 2 décembre, qui remplace « pas de bras ») :** deux bras et deux jambes en bandes de papier, et un **chapeau en papier plié** (comme dans une page de journal). Garde-fous, puisque la recherche déconseillait les mains : **mains rondes sans doigts**, donc jamais de doigt pointé, de pouce levé ni de signe « OK » ; le chapeau reste un pliage de papier, sans forme de couvre-chef religieux ni d'uniforme. Les membres servent à jouer avec le chapeau, jamais à faire des gestes de la main.
- **Métaphore :** « Dans les livres d'antan, on cornait la page pour retrouver sa place. » Pli garde votre place, aide quand vous bloquez et se replie quand vous voulez la paix.
- **Récit pour le jury :** « Clippy était un trombone qui tenait les pages ; Pli est la page elle-même. »
- **Six états** (attribut `data-state` sur `.pli-root`) :

  | État | Taille du pli | Visage |
  | --- | --- | --- |
  | `idle` (repos) | 68 × 112 px | debout, bras le long du corps |
  | `notice` (signal) | idem | point vert ; il soulève un peu son chapeau |
  | `talk` (parole) | idem | yeux vers la bulle ; la main ouverte présente la bulle |
  | `concern` (inquiet) | idem | bord froissé, sourcils inquiets ; il retient son chapeau à deux mains |
  | `happy` (content) | idem | yeux en arc, étincelle ; coup de chapeau et petit saut |
  | `sleep` (veille) | idem | adossé au bord de l'écran, mains sur le ventre, chapeau sur les yeux, jambes croisées |

  En plus : `data-walk` pendant la marche (pas alternés, bras qui balancent, nombre de pas calculé, moins d'une seconde) et `data-face` (`left` ou `right`) pour le sens du regard.

- **Ton :** « le marque-page bienveillant ». Au plus 20 mots par message, une idée, une action proposée. Il propose et n'ordonne pas. Pas d'humour pendant une erreur. Vouvoiement.
- **Nom :** « Pli », configurable (`name`). En arabe « بلي » (attention : peut se lire « بَلِيَ », « usé », ce qui colle au vieux papier).
- **Couleurs (depuis la v0.12.0, T-10)** (variables CSS sur `.pli-root`) : **mode papier** monochrome, papier blanc `--pli-back:#FBFAF7`, encre `--pli-line:#262626`, yeux `--pli-eye:#1C1C1C`, accent `--pli-accent:#262626` (aucune lueur, aucune couleur moderne) ; **mode numérique** (`data-digital` sur `.pli-root`) : même dessin, appareil noir, circuits et yeux cyan `--pli-glow:#6FF3E8`. Elles doivent pouvoir s'adapter au thème de l'application nationale.

## 4. Règles de comportement (non négociables, fondées sur la recherche)

1. **Parler peu.** En mode `normal`, il parle pour une erreur (`blocker`) ou une hésitation (`hint`). En mode `discreet`, seulement pour les erreurs. En mode `silent`, jamais de lui-même. Sinon, il affiche un simple point sur le pli. (Horvitz 1999 ; Xiao et al. 2003)
2. **Attendre une pause :** jamais pendant la frappe, il faut 1,5 s de calme clavier (`typingPause`). (Adamczyk et Bailey 2004 : au mauvais moment, l'agacement augmente de 43 %.)
3. **Budget :** 3 messages spontanés par session en mode normal, 1 en mode discret. (Mark et al. 2008 : les interruptions augmentent le stress.)
4. **Se taire en un geste :** « Chut » pour 15 min, la session ou toujours, ou la touche Échap. Le choix est mémorisé dans `localStorage`. (Amershi et al. 2019, G8 et G17)
5. **Apprendre :** « Pas utile », ou deux fermetures du même conseil, et ce conseil ne revient plus. (G13, G15)
6. **Dire pourquoi :** le lien « Pourquoi je dis ça ? » montre le déclencheur réel. (G11 ; Lee et See 2004, confiance calibrée)
7. **Agir :** chaque conseil propose un bouton qui fait la chose.
8. **Ne pas cacher la tâche :** si la bulle recouvre le champ concerné, la page défile.
9. **Ne jamais voler le focus :** un message spontané passe par `aria-live="polite"`. Le focus n'entre dans la bulle que si l'utilisateur l'ouvre.
10. **Mouvement minimal :** animations de moins d'une seconde, aucune boucle infinie, `prefers-reduced-motion` respecté, réglage « Animations » disponible. (WCAG 2.2.2, 2.3.3)
    **Exception décidée par l'équipe le 3 décembre :** la transformation papier ↔ écran (cailloux de lumière, tâches numériques seulement) dure 3,6 s à l'aller et environ 2,5 s au retour (`morphMs` 3600, retour à 70 % ; accéléré à la demande de l'utilisateur le 3 décembre au soir, auparavant 5,2 s). Garde-fous : elle ne se joue qu'à la demande de l'utilisateur, Échap ou la croix la font demi-tour à tout moment, elle disparaît en mouvement réduit.
    **Exception décidée par l'utilisateur le 4 décembre :** en veille (« deux yeux »), les yeux sautent en vague toutes les 2 s, sans limite (`sleepHopEvery`, `sleepHopMax: 0`). Chaque saut est une animation unique (0,65 s) relancée par une minuterie. Garde-fous : rien pendant un défilement, une frappe ou un clic ni dans les 3 s qui suivent, rien au survol, rien en mouvement réduit ni avec « Animations : non ». Au repos, la vague des yeux (`eyeWave`) reste limitée : 3 sauts toutes les 2 s, puis elle attend une action.

Toute nouvelle fonctionnalité doit respecter ces 10 règles. En cas de doute, choisir la discrétion.

## 5. Architecture du code

```
mascotte-pli/
├── CLAUDE.md                 ← ce fichier
├── README.md                 ← guide d'intégration (API, règles, événements)
├── pli.js                    ← LE composant (un seul fichier, ~850 lignes)
├── demo/index.html           ← démo (charge ../pli.js)
├── demo/etats.html           ← planche des 8 états (sert à générer docs/pli-etats.png)
├── pli-demo-autonome.html    ← démo en un fichier (générée par npm run build)
├── scripts/build-standalone.js
├── pli.d.ts                  ← types TypeScript
├── tests/e2e.js              ← tests Puppeteer (npm test)
├── tests/repetition.e2e.js   ← tests dans l'app React de répétition (npm run test:repetition)
├── docs/RECHERCHE.md         ← synthèse de la recherche et des sources
├── docs/PITCH.md             ← pitch 30 s, ordre de démo, réponses aux questions du jury
├── docs/TESTS-HUMAINS.md     ← protocoles NVDA et testeurs non-développeurs (grilles à remplir)
└── docs/pli-etats.png
```

Structure de `pli.js`, dans une IIFE qui expose `window.Pli = { create, i18n, svg, css, version }` :

- `I18N` : les textes de l'interface en `fr`, `en` et `ar`. Les textes des conseils viennent des règles, pas d'ici.
- `FREQ` : budget et niveaux autorisés par mode.
- `SVG` et `CSS` : le dessin et les styles. Les états sont gérés **uniquement en CSS** via `data-state`. Préfixe de toutes les classes : `pli-`.
- `create(options)` :
  - le DOM : `.pli-root` > `.pli-bubble` (region) + `.pli-launcher` (button) + une live region ;
  - le stockage (`localStorage` pour les préférences et la mémoire des règles, `sessionStorage` pour le budget), protégé par try/catch car il peut lever une erreur dans une iframe isolée ;
  - le moteur : `emit(type, detail)` → `eligible()` → tri par niveau puis priorité → `route()`, qui choisit entre parler (`speakSoon`, qui attend la pause clavier) et mettre en file d'attente (signal) ;
  - les capteurs automatiques : `invalid` → `field:error`, `focusin` → `field:focus`, inactivité sur un champ vide → `user:idle`, 3 clics rapides sur le même élément → `user:rageclick` ;
  - la présentation unique (`intro`), qui cède sa place à un vrai conseil (`busy()`).
- **API publique :** `emit`, `say`, `open`, `close`, `setContext`, `setState`, `mute`, `unmute`, `isMuted`, `setFrequency`, `getFrequency`, `addRules`, `stats`, `resetStats`, `forget`, `destroy`.

Format d'une règle : voir `README.md`. Les champs sont `id`, `on`, `level` (`blocker`, `hint` ou `praise`), `mood`, `context`, `when`, `text`, `why`, `actions[{label, run, keepOpen}]`, `maxShows`, `cooldown` et `maxDismiss`. Les règles `on:'ask'` s'affichent quand on clique sur Pli.

## 6. Commandes

```bash
npm install          # installe puppeteer (télécharge un Chrome)
npm run dev          # lance le Vite du dossier parent et ouvre demo/index.html (la répétition : /repetition.html)
npm test             # 94 tests de bout en bout sur demo/index.html (chargée avec ?morph=900)
# musée 2046 : cd ../../musee-2046 && python pli/serve.py & node pli/tests/musee.e2e.js   (26 vérifications)
npm run build        # régénère pli-demo-autonome.html
```

Pour voir la démo, ouvrir `demo/index.html` dans un navigateur. Il n'y a pas de serveur nécessaire.

## 7. Pièges déjà rencontrés

- **`</script>` dans `pli.js` casse la démo en un seul fichier.** Le navigateur coupe le script. Le script de build l'échappe ; ne jamais coller `pli.js` à la main dans une balise `<script>`.
- **`all:unset` remet `pointer-events` à la valeur héritée.** Comme `.pli-root` a `pointer-events:none`, il faut `pointer-events:auto` explicite sur `.pli-launcher`.
- **Les boutons `disabled` ne reçoivent pas de clics.** Pour détecter les clics répétés, utiliser `aria-disabled="true"`, ce qui est aussi mieux pour l'accessibilité.
- **Plusieurs événements `invalid` arrivent d'un coup** à la validation d'un formulaire. Le premier parle, les suivants vont en file d'attente (`pendingTip`).

## 8. Où on s'est arrêté, et la suite

**Fait :** recherche, personnage, composant, démo FR/EN/AR, tests, correction du risque « publicité ».

**Fait le 1er décembre (v0.2.0) :**
- SPA : options `trackRoutes` et `routeContext`, événement `route:change` ; `destroy()` rend `history.pushState` d'origine.
- Mesures : `stats()` / `resetStats()` (compteurs cumulés dans `localStorage`).
- Types TypeScript : `pli.d.ts`.
- Corrections : Échap tapé dans un champ ne vole plus le focus ; `mute()` appelé par le code ne vole plus le focus ; un conseil se replie seul quand son champ redevient valide (`resolved`) ; changer d'écran ferme un conseil propre à l'écran précédent ; un bravo affiché ne bloque plus une erreur ; clics répétés comptés sur le bouton et pas sur son icône ; fin d'un « Chut 15 min » → Pli se réveille ; CSS couleurs forcées réparé (il visait l'ancien moniteur) et `prefers-contrast: more` ajouté ; annonces lecteur d'écran relues même si le texte est identique ; `aria-keyshortcuts`.
- **Répétition générale** sur le sujet national 2025 (NIRD) : `NuitInfo-Starter/repetition.html` + `src/repetition/` (React, 6 écrans, 13 règles Pli). Tests : `npm run test:repetition` (16 vérifications). Leçon tirée : le CSS de Pli est injecté après celui de l'application, il faut `html .pli-root { --pli-accent: … }` pour le thème.

**Fait le 2 décembre (v0.3.0) : « un langage du papier »**, créativité en deux volets, dans le respect des 10 règles :
- Forme : regard qui désigne le champ concerné (variables `--pli-gx` / `--pli-gy` calculées en JS) ; Pli « corne » le champ (`.pli-mark`, placé DANS `.pli-root` pour hériter des couleurs, du thème et du contraste) ; yeux baissés pendant la frappe (`data-typing`) ; fibres du papier ; thème sombre « papier à la lampe » (`theme`).
- Comportement : regard muet avant une astuce (`glance`, Horvitz 1999 : signal si doute, parole si certitude ; les erreurs `blocker` restent dites tout de suite) ; geste du coin (soulever = ouvrir, rabattre = Chut 15 min) ; marque-page générique (`bookmark`, clé `<storageKey>:page`, écrite à part pour ne pas réécrire toute la mémoire au `pagehide`) ; autorégulation après 3 refus (proposition en signal, jamais imposée).
- Tests : 34 vérifications (`npm test`), 16 dans l'application (`npm run test:repetition`).

**Fait le 2 décembre (v0.4.0) : bras, jambes et chapeau.** Dessin : `.pli-figure` > `.pli-legs`, `.pli-body`, `.pli-arm-r`, `.pli-arm-l`, `.pli-hat` ; chaque état est une posture en CSS (rotations autour de l'épaule, transitions de 0,35 s, aucune boucle). L'écart entre bulle et pli passe à 28 px pour le chapeau. Planche des états régénérée (`docs/pli-etats.png`). Tests : 37 vérifications.

**Fait le 2 décembre (v0.5.0) : Pli debout qui marche.** Mise en page : `.pli-root` couvre le bas de l'écran (hauteur 0, clics désactivés) ; `.pli-carrier` porte Pli et sa bulle et se déplace avec `--pli-x` ; la bulle reste dans l'écran (`--pli-bx`) et sa pointe vise Pli (`--pli-tx`). Comportement : un conseil spontané qui vise un champ → Pli marche jusque sous ce champ (le moins de pas possible), la bulle apparaît à l'arrivée, il rentre 0,7 s après la fermeture ; « Chut » → il marche jusqu'au bord et s'y adosse. Gestes : glisser à gauche ou à droite = le déplacer (place gardée dans `homeFrac`), soulever = ouvrir, appuyer vers le bas = Chut 15 min. Première visite : il entre en marchant. Mouvement réduit : il se place sans marcher. Tests : 40 vérifications.

**Fait le 2 décembre (v0.6.0) : la page se déplie.** Ouvrir Pli déplie sa page (yeux et chapeau passent sur la page, Pli debout ne garde que ses jambes) ; une astuce s'écrit mot à mot (moins d'une seconde, un clic achève l'écriture) ; état `welcome` (coup de chapeau d'accueil) ; souffle ponctuel au clignement (`pli-breathe`, jamais en boucle).

**Fait le 2 décembre (v0.7.0) : la page devient écran.** `present(contenu)` / `dismiss()` : la page se transforme (phases `data-phase` : `ready → ink → glow → screen`, retour `unscreen → paperback`), garde l'identité du papier (coin corné, chapeau, mains, yeux). Types intégrés : `video` (sous-titres WebVTT, `demo/media/linux-3-etapes.webm`, fabriquée par `npm run make:video`), `image` (alt obligatoire), `steps`, `text` ; `Pli.registerContent` pour en ajouter. États `ready`, `display`, `think` (média en chargement). Curiosité : les yeux suivent le pointeur proche (< 260 px), jamais au toucher.
- Reprise du 2 décembre au soir : 2 tests cassés corrigés. (1) Les étapes s'allument en ≤ 380 ms quel que soit leur nombre. (2) Bug réel : `updateGaze()` sans cible (par ex. `walkHome` quand Pli est déjà chez lui) effaçait la curiosité ; maintenant elle reprend à l'image suivante. Tests : **61 vérifications**, toutes vertes.
- Audit d'accessibilité automatique (arbre d'accessibilité de Chrome) : rien de bloquant ; seul défaut, des cibles trop petites (« Chut » 27×28, « Fermer » 32×32) → toutes ≥ 40 × 40 px maintenant.
- Planche des états : 8 postures (ajout de `welcome` et `think`), 4 colonnes.
- Piège : sur cette machine, Chrome de Puppeteer n'est pas installé → `CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" npm test`.

**Fait le 2 décembre au soir (v0.8.0) : la feuille se brise et construit la tablette** (demande d'équipe : « transformation segmentée papier → tablette »).
- Ouverture **à la demande** (clic, Alt+Maj+B, soulever, `open()`, `present()`) : la feuille de Pli (`.pli-page` du dessin) se brise en 18 morceaux (`SHARDS`, grille 3 × 4 déformée, une case sur deux coupée en triangles, plus le rabat du coin qui reste papier). Ils volent et construisent la tablette (`data-mode="tablet"` sur `.pli-bubble`, interface en version écran). Yeux et chapeau voyagent avec eux (`.pli-shard-eyes`, `.pli-shard-hat`). Fermeture : mêmes morceaux, même animation en `direction:'reverse'`, délais inversés.
- **Décision :** les conseils spontanés gardent la feuille de papier qui se déplie (discrétion, règle 1) ; la tablette est réservée à ce que l'utilisateur demande.
- Moteur : `shatter(dir, A, B, done)`, `cancelShatter()`, `foldOrShatter()`, `settleScreen()`, `bodyBox()`, `sheetBox()`, `mapper()` dans `create()` ; API Web Animations, aucune dépendance. Durées `SH_DUR` 700 ms, `SH_STAG` 120 ms, `SH_FADE` 160 ms (< 1 s).
- Garde-fous : `.pli-assembling` (tablette invisible, clics absorbés, seule la croix ferme), clic sur Pli ignoré pendant `shatterRun`, `walkHome` attend la reconstruction, mouvement réduit = pas de morceaux, couleurs forcées = pas de fond dessiné.
- Piège : pour filmer une animation au ralenti, ralentir **ensemble** les animations (CDP `Animation.setPlaybackRate`) et les minuteries (`setTimeout`), sinon le calque est retiré avant la capture.
- Tests : 68 (`npm test`, dont 7 sur les morceaux) et 16 dans l'application React (`REPETITION_URL=http://localhost:5173/repetition.html npm run test:repetition` avec `npm run dev` lancé).

**Fait le 3 décembre (v0.11.0, T-07 partiel) : la transformation telle que filmée.** Source : `docs/implementation-control/references/` (vidéo `pli-particules (1).mp4`). Écran libre posé dans la plus grande place **sans texte** (décision de l'utilisateur : Pli ne couvre jamais le texte ; `obstacles()`, `freeRect()`, casquette et pieds compris, taille adaptée, minimum 200 px), bulle détachée de Pli pendant l'écran (`data-free`) ; nuée de 4 700 cailloux (1 500 sur mobile, `MORPH.grains`) or puis cyan ; plaque révélée en anneau, pistes vertes ; allumage et extinction verticaux (`crtAnim`, `clip-path`) ; pieds sous l'écran (`.pli-feet`). Jambes cachées à leur place pendant l'écran (`data-screen-free`). Écarts ouverts : BUG-020 (téléphone : aucune place vide), BUG-016 (pas de « trou » au retour), BUG-014 (positions de la casquette et des pieds). Pièges : les captures en temps réel faussent les instants (utiliser `evidence/capture-t07-horloge-virtuelle.js`) ; la minuterie de sécurité de la morph est réelle (T + 250 ms). Version 0.11.0 ; 73 tests.

**Fait le 4 décembre : les yeux en vague** (demande de l'utilisateur).
- Au repos : chaque œil est dans son groupe (`.pli-eye-l`, `.pli-eye-r`) ; toutes les 2 s, l'œil gauche saute, puis le droit 0,12 s après (`pli-eyewave`), 3 fois au plus, puis la vague attend une action (option `eyeWave`).
- En veille : les deux yeux flottent juste au-dessus du bord bas (`--pli-nap-lift`, 6 px ; avant, ils dépassaient de 30 % sous le bord) et sautent en vague toutes les 2 s, sans limite (second œil 0,15 s après). Le budget de 4 sauts devient une option (`sleepHopMax`).
- Bugs corrigés : (1) `approach()` ne tenait pas compte de la place du dessin dans le porteur ; (2) `pinFree()` lisait la place du porteur pendant sa transition de marche, et le panneau était emporté de 148 px sur du texte (il lit maintenant la place cible `--pli-x`).
- Tests : **94** (`npm test`), tous verts. Musée : 25/28 au passage complet ; les 3 échecs (clavier, plan en mouvement réduit) passent lancés seuls (`ONLY=clavier,reduitEtPause`), donc ils viennent de la charge. Le serveur `serve.py` a ensuite cessé de répondre : vérification complète à refaire. `serve.py` injecte maintenant `visite-etapes.js` et `visite.js` (travail non validé, hors de cette tâche).

**Fait le 3 décembre au soir (v0.13.0) : sujet national = le musée 2046 ; Pli s'y adapte sans le modifier.** Demande de l'utilisateur : cloner `fst-ndi2026/musee-2046`, branche locale `feat/pli`, ne rien changer au musée, seulement développer et adapter Pli. Tout est dans `musee-2046/pli/` (lire `pli/README.md` et `pli/PILI_MUSEE_INTEGRATION_REPORT.md`) : `contexte.js` (lit `data-room`, `#live`, `#progRoom`, `data-theme`, `html.paused`), `regles.js` (3 scénarios + questions), `hote.js` (actions par les boutons `.kbd` du musée, contenu numérique `plan-musee`), `serve.py` (port 8766, injecte Pli à l'envoi, `?pli=0` = musée seul), `tests/musee.e2e.js` (24 vérifications). `musee-2046/pli/pli.js` est une **copie** de ce `pli.js` : la recopier après chaque changement.
- Nouvelles capacités de `pli.js` : fréquence `chatty` (« Dès que je peux aider ») ; `setRetro()` (« mode d'antan » : à chaque `setContext`, il propose son aide ; l'offre est liée à l'écran) ; `minimize()` / `restore()` (« Me faire tout petit » : seules les erreurs sont dites) ; `setTheme()` ; `pause()` (l'application met ses animations en pause) ; **`avoidText`** (option, défaut `false`) : au repos, place au sol sans texte (`inkRects` : lignes réellement dessinées), sinon en petit (`data-compact`), sinon reculé hors du bord avec une bande de 24 px visible (`data-peek`, coin corné vers la page ; il ressort pour parler ou au focus clavier) ; vérifications après chaque arrêt du défilement (3 au moins, puis tant que la page bouge, 8 au plus) ; `relocate()`, `stats().place`.
- Un texte visible compte comme obstacle même s'il est `aria-hidden` (dates décoratives du musée), pour le panneau et pour la place au sol.
- Tests : **77** (`npm test`) et **26** dans le musée (`python pli/serve.py` puis `node pli/tests/musee.e2e.js`), tous verts ; 0 recouvrement de texte au repos sur 23 paliers × 6 tailles d'écran.
- **Défaut signalé par l'utilisateur, corrigé :** après le plan (ou une vidéo), Pli disparaissait (il ne restait que ses jambes) et ne se rouvrait plus. L'extinction de l'écran (`crtAnim`, `fill: forwards`) restait accrochée à la bulle ; elle est maintenant retirée par `clearCrt()` dans `teardownScreen()` et à chaque nouvelle ouverture. Un saut demandé (objet du plan, bouton de salle) ne déclenche plus « objets passés » (`PliMusee.contexte.voulu()`).
- Pièges : `serve.py` ajoute `?v=<date>` aux scripts (sinon le navigateur garde un vieux `pli.js`) ; sous Windows, deux serveurs Python peuvent écouter le même port et l'ancien répond : arrêter le shell ne tue pas Python, vérifier avec `Get-CimInstance Win32_Process`.
- Pièges : `[].slice.call(unSet)` renvoie `[]` (utiliser `Array.from`) ; une glissade du musée vers une salle lointaine affiche les cartels intermédiaires une fraction de seconde (un cartel compte « vu » après 0,8 s, une salle après 0,6 s) ; dans Pli, bloquer seulement la propagation des flèches ne suffit pas, le navigateur fait défiler la page tout seul (il faut aussi `preventDefault`, sauf champs et espace sur un bouton) ; Chrome sans GPU + WebGL logiciel = images très lentes, lancer les tests sans `--enable-unsafe-swiftshader` sauf la vérification WebGL.
- À arbitrer par l'équipe : le musée se veut « sans bouton » et Pli en propose (facultatifs) ; la mise en ligne demanderait 4 lignes dans `index.html` (non faite).
- **Transformation alignée sur le storyboard** (`references/T07-STORYBOARD-PARTICULES.md`, option A gardée) : couleur papier → or (18 % du vol) → cyan (85 %) ; couplage trié `0,55·x + 0,45·y` ; départ bords d'abord, arrivée contour d'abord (formules du storyboard ramenées à p) ; cailloux de 2,6 à 5 px ; anneau de la plaque à p 0,73–0,84, cailloux recouverts masqués ; 12 racines vertes depuis les bords, gardées à 30 % pendant une vidéo (`MORPH.veins` en CSS) ; retour : seule l'image se replie (`crtAnim(sc.node)`), puis trou du centre vers les bords, le centre d'abord. BUG-012, 016 et 019 corrigés (voir BUG-LOG). Piège : l'horloge virtuelle ne convient plus pour le panneau final ; capturer en temps réel avec `?morph=20000`.
- **Fluidité (demande de l'utilisateur, mesurée dans le musée, voir `musee-2046/pli/PERF-PARTICULES.md`) :** l'aller passe de 6,4 à environ 35 images/s, avec la scène WebGL du musée qui tourne. Rendu : atlas de sprites (`spriteAtlas`, 4 formes × 8 angles × 16 couleurs, préparé avant la marche), un `drawImage` par caillou, `Float32Array`, 2 600 cailloux (900 sur téléphone) réduits en route si les images sont lentes (`adapt`), canevas plafonné à 1,5, plus de `shadowBlur`. Horloge par images, par pas bornés (`run.tick`). Mesure : `?debug=fps` (compteur, `window.__pliPerf`, `__pliPerf.scrub` pour la continuité), `tests/perf-particules.js` (démo) et `musee-2046/pli/tests/perf-particules.js` (musée). Limite : la carte graphique est partagée avec le WebGL du musée ; 58 images/s demanderaient de mettre la scène du musée en pause (modification du musée, décision d'équipe).
- **Plus rapide (demande de l'utilisateur) :** transformation 3,6 s à l'aller (au lieu de 5,2 s), retour à 70 % (≈ 2,5 s, `OUT_RATE`, `run.T`) ; allumage de l'image 220 ms, repli 180 ms.

**Fait le 3 décembre (v0.12.0, T-10) : un même personnage, deux matières ; option A.** Décision validée par l'utilisateur (`docs/implementation-control/REQUIREMENTS.md` §T-10, maquette `proposals/T-10-identite-visuelle.html`).
- **Mode papier :** papier blanc, encre noire et grise, bords légèrement irréguliers, bras et jambes en bandes de papier pliées, **mains en moufles dans le prolongement des bras** (`.pli-palm`, plus de boules), chapeau plus petit ; menu écrit à la main (boutons soulignés, cercle au crayon). **Mode numérique** (`data-digital`) : même silhouette et même taille, appareil noir aux circuits cyan.
- **Option A :** pour une vidéo, Pli **reste à sa taille** : ses cailloux se soulèvent et le refont sur place en appareil, pendant que la nuée construit un **panneau séparé** (`data-free=""`), au plus 30 % de la largeur, posé dans une zone vide près de lui (`freeRect` : au sol, Pli compté comme obstacle). Pli marche jusqu'au panneau (`approach()` : côté sans texte, puis côté le plus dégagé au-dessus de lui, puis le plus proche) et le présente de la main. Fin ou fermeture : le panneau se défait, Pli redevient papier puis rentre chez lui. **Téléphone :** sans place libre, fenêtre modale (`data-free="modal"`) dans l'écran, croix de 44 px, Échap.
- Bug corrigé : fermer pendant la marche d'approche laissait `pli-assembling` (bulle invisible).
- Planches : `docs/pli-etats.png` (papier) et `docs/pli-etats-numerique.png`. Tests : **76** (`npm test`) et 16 dans l'application React, tous verts. QA indépendante et tests humains encore à faire.
- Piège : toutes les pages `file://` partagent un seul processus de rendu Chrome. Pour paralléliser des captures, ouvrir chaque page dans son propre `browser.createBrowserContext()`. Piège : relancer Vite pendant qu'un autre Vite tourne reconstruit le cache des dépendances, et l'ancien serveur répond alors « 504 Outdated Optimize Dep » (redémarrer le serveur).

**Fait le 3 décembre (v0.10.0) : mode papier par défaut, tablette seulement pour le numérique.**
- Cliquer sur Pli ouvre le menu sur papier, sans transformation (règle : un clic ne transforme jamais). La transformation n'a lieu que si la tâche est numérique : table `DIGITAL` dans `pli.js` (aujourd'hui `video`) ; `Pli.registerContent(type, rendu, { digital: true })` pour en ajouter. Les contenus papier (étapes, texte, image) s'écrivent sur la feuille.
- **Bug corrigé :** les jambes, les pieds, les bras, les mains et l'ombre restaient à leur place pendant la transformation. Ils sont maintenant des cailloux (`LIMB` : 84 échantillons calculés depuis les coordonnées du dessin, `bodyBox().vb()`), et `setBody()` efface tout le dessin, pas seulement le corps. `setBody` ne rend jamais visible le corps caché par la feuille ouverte.
- Version 0.10.0 ; 72 tests.
- Limite : les tâches papier gardent les styles d'écran (`data-mode="screen"`) ; la rédaction d'e-mail en écriture manuscrite n'est pas encore un type de contenu.

**Fait le 3 décembre (v0.9.0) : les cailloux de lumière** (demande d'équipe, elle remplace les 18 morceaux de la v0.8).
- Ouvrir Pli à la demande : sa feuille se défait en cailloux lumineux irréguliers (300, plus 220 grains de poussière ; 186 et 120 si l'écran fait moins de 520 px). Ils volent en un flux courbe (de l'ambre au cyan) jusqu'à la place de la tablette, construisent un **petit écran à la taille de Pli** (contour en forme de page cornée, chapeau, yeux ; surface sombre, circuits, balayage de lumière), qui se déplie en tablette. Fermer : la même ligne de temps à l'envers.
- **Décisions de l'équipe :** durée de 5,2 s (exception à la règle 10, voir §4) ; deux temps (petit écran à la taille de Pli, puis la tablette avec l'interface, qui ne tient pas dans 112 px).
- Moteur dans `create()` : `shatter(dir, A, B, done)` (une seule ligne de temps p de 0 à 1, dessinée sur un `<canvas>` temporaire), `run.flip()` (demi-tour depuis le point atteint), `foldOrShatter()`, `displayBox()` (le petit écran), `edgePoint()`, `setBody()` (opacité de Pli de papier suivant p). Données : `buildMorph()` → `MORPH` (graine fixe, suite de Halton), `RAMP` (couleurs). Option `morphMs`.
- Piège : `.pli-grain` existe déjà (texture du papier dans le SVG), ne pas réutiliser ce nom. Piège de test : les captures Puppeteer avec `clip` redimensionnent la page à 1 × 1 ; passer `captureBeyondViewport: false`.
- Tests : 70 (`npm test` ; la démo accepte `?morph=900`, la partie « Signature » recrée Pli à la vraie durée) et 16 dans l'application React.

**À faire avant la nuit (par ordre de priorité) :**
1. ~~Pitch de 30 secondes et planche des états~~ : fait, `docs/PITCH.md` et `docs/pli-etats.png`. Reste à **le répéter à voix haute** et à chronométrer.
2. Tester avec un vrai lecteur d'écran (NVDA) : **à faire par un humain**, grille prête dans `docs/TESTS-HUMAINS.md` (partie A).
3. Faire tester la répétition par 2 ou 3 personnes qui n'ont pas codé : **à faire par un humain**, protocole dans `docs/TESTS-HUMAINS.md` (partie B).

**Le soir du 3 décembre :**
1. À 16h39, relire le brief du défi : livrables, critères, lot. Mettre à jour ce fichier.
2. Identifier les 3 à 5 moments où l'utilisateur de l'application nationale risque de bloquer.
3. Écrire une règle par moment, plus 2 ou 3 règles `ask`. Brancher `setContext` sur la navigation.
4. Adapter les couleurs (variables CSS) au thème de l'application.
5. Faire tester Pli par 2 ou 3 personnes et noter les erreurs, le temps, et ce qui agace.

**Ne pas faire :**
- transformer Pli en chatbot à saisie libre ;
- ajouter une voix ou un genre ;
- donner des doigts aux mains ou leur faire faire des gestes (pointer, pouce levé, « OK ») ;
- ajouter des animations en boucle ;
- faire parler Pli pendant la frappe ;
- reprendre un personnage existant ;
- utiliser une IA sans vérifier le règlement 2026.
