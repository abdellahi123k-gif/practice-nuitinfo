# BUG-LOG : défauts détectés, causes, corrections

Statuts : `OPEN` · `INVESTIGATING` · `FIXED` · `RETESTING` · `VERIFIED`. Un défaut n'est `VERIFIED` qu'après un nouveau test du comportement concerné.

---

## BUG-001 : jambes et pieds restent à leur place pendant la transformation

- **Tâche** : T-03
- **Attendu** : tout Pli se défait et vole avec le reste.
- **Constaté** : pendant la transformation, une jambe (ou un pied) reste visible à son emplacement d'origine.
- **Reproduction** : cliquer sur Pli (ou appeler `showVideo`), observer le bas à droite pendant les 500 premières ms.
- **Cause** : `setBody()` ne masquait que `.pli-body`, `.pli-hat` et `.pli-arm`. `.pli-legs` (jambes et pieds) et `.pli-shadow` n'étaient ni masqués ni échantillonnés en particules.
- **Fichiers** : `pli.js` (`setBody`, `buildMorph`, `LIMB`).
- **Correction** : `LIMB` (84 points calculés depuis le dessin, coordonnées viewBox 80 × 132) ; `setBody` couvre `.pli-legs` et `.pli-shadow`.
- **Retest** : e2e « en vol » (`flight.legs < 0.05`), e2e « rebuilt.legs === '1' ». Captures `in-0150`…`in-1300` : jambes visibles puis absentes.
- **Statut** : `FIXED`. Non `VERIFIED` : pas de capture isolée des pieds, et pas de revue QA indépendante.

## BUG-002 : la transformation s'interrompt quand on ouvre la vidéo depuis le menu papier

- **Tâche** : T-02
- **Attendu** : la transformation se déroule, puis la vidéo apparaît avec le focus.
- **Constaté** : `TypeError: A.vb is not a function` ; la transformation ne démarre pas, le focus n'arrive pas sur la vidéo.
- **Cause** : quand la feuille est ouverte, la source est `sheetBox()`, qui n'a pas de fonction `vb`. Les membres (jambes) l'utilisaient.
- **Fichiers** : `pli.js` (`shatter`, variable `LB`).
- **Correction** : `var LB = A.vb ? A : bodyBox();`. Les membres partent toujours du dessin de Pli.
- **Retest** : e2e « la vidéo : la feuille ouverte devient l'écran » ; script de débogage `dbg3.js` : focus vrai à 1100 ms.
- **Statut** : `FIXED`.

## BUG-003 : chaque clic sur Pli déclenchait la tablette

- **Tâche** : T-01
- **Attendu** : le menu s'ouvre sur papier.
- **Constaté** : l'ouverture passait en tablette et lançait la transformation.
- **Cause** : `showHelp`, `unmute`, `showTip(focus)` passaient `tablet: true`.
- **Fichiers** : `pli.js`.
- **Correction** : `tablet` retiré de ces appels ; la transformation n'est lancée que par `present()` pour un contenu de la table `DIGITAL`.
- **Retest** : e2e « ouvrir Pli : le menu s'ouvre sur papier ».
- **Statut** : `FIXED`.

## BUG-004 : opacité en ligne sur le corps caché par la feuille ouverte

- **Tâche** : T-03
- **Constaté** (à l'analyse, pas observé à l'écran) : `setBody` écrivait `opacity: 1 !important` sur le corps et les bras, alors que la règle CSS les cache quand la feuille est ouverte. Risque : le corps réapparaît derrière la feuille au début de la transformation.
- **Correction** : `setBody` multiplie par une base (0 pour corps, chapeau et bras quand la feuille est ouverte ; 1 pour jambes et ombre).
- **Retest** : aucun test ciblé. Vérifié seulement par les captures `in-0150` (corps pas visible derrière la feuille).
- **Statut** : `RETESTING`. À ajouter aux tests.

## BUG-005 : capture Puppeteer avec `clip` redimensionne la page

- **Tâche** : outillage, pas le produit
- **Constaté** : pendant les captures, la page passe brièvement à 1 × 1 px, ce qui déclenchait des événements `resize` parasites.
- **Correction** : `captureBeyondViewport: false` dans les scripts de capture.
- **Statut** : `FIXED` (outillage uniquement).

## BUG-006 : nom de classe déjà utilisé (`.pli-grain`)

- **Tâche** : T-02
- **Constaté** : la classe `.pli-grain` existait déjà pour la texture du papier (filtre SVG) ; la version intermédiaire l'a réutilisée et les tests comptaient la mauvaise chose.
- **Correction** : la classe intermédiaire a été renommée `.pli-dust`, puis supprimée avec le moteur en canevas.
- **Statut** : `FIXED` (le moteur actuel n'utilise plus de classe par particule).

## BUG-007 : les yeux de l'écran sont de gros ovales pendant la construction

- **Tâche** : T-02
- **Constaté** : autour de p ≈ 0,8 (capture `in-4300`), les yeux sont de grands ovales pleins, plus proportionnés que la version finale.
- **Cause probable** : le rayon des yeux est calculé à partir de la taille du petit écran, sans réduction en fin de construction.
- **Impact** : cosmétique, sans conséquence fonctionnelle.
- **Statut** : `OPEN`, priorité basse.

## BUG-008 : les tâches papier gardent la mise en page écran

- **Tâche** : T-01 / T-05
- **Constaté** : un contenu papier (étapes, texte) reçoit `data-mode="screen"` sur la feuille. Il reste sur papier (pas de transformation, comportement voulu) mais sa mise en page est celle de l'écran.
- **Impact** : le texte n'a pas l'aspect manuscrit demandé par T-04.
- **Statut** : `OPEN`, lié à T-04 et T-05.

---

## Journal de l'exécution de ce contrôle

- Le 3 décembre, les suites de tests ont été relancées : `npm test` 72/72 ; `npm run test:repetition` 16/16. Voir TEST-REPORT.md.


---

## Écarts constatés entre la version 0.10.0 et la vidéo de référence (T-07)

État après la version 0.11.0 (3 décembre). Les captures sont dans `evidence/t07-v0.11-*.png` (instants de la morph, horloge virtuelle). Aucun défaut n'est `VERIFIED` : pas de revue QA indépendante.

## BUG-009 : l'écran est attaché à la bulle, pas libre dans la page
- **Tâche** : T-07 (critère 7.5)
- **Attendu (vidéo, 7,0 s)** : écran libre à droite, ~40 % de la largeur, centre environ (1390, 440).
- **Constaté (0.10.0)** : écran dans la bulle, à côté de Pli, taille liée à la bulle.
- **Correction (0.11.0)** : `placeFree()` pose la bulle sur un rectangle libre ; centre visé 72 % × 41 %. Mesuré : centre (1369, 445), 758 × 474 px, pour une référence de 762 × 489 à (1390, 440).
- **Retest** : e2e « écran libre : posé à droite… » (PASS). Capture `t07-v0.11-in-5000.png`.
- **Statut** : `FIXED`.

## BUG-010 : nuée trop clairsemée
- **Tâche** : T-07 (critère 7.2)
- **Constaté (0.10.0)** : ~300 cailloux plus 220 grains.
- **Correction (0.11.0)** : `MORPH.grains`, 4 700 cailloux sur ordinateur, 1 500 sur mobile (e2e `data-grain === 4700`). Taille selon la vidéo (D-06).
- **Retest** : e2e « 4 700 cailloux de nuée » (PASS) ; visuel : `t07-v0.11-in-1500.png` et `in-2500.png`, comparés à `references/T07-images-cles-1-a-6.png`. Aspect proche (nuée dense), à confirmer par un tiers.
- **Statut** : `RETESTING`.

## BUG-011 : trajet vers la bulle, pas vers la zone libre
- **Correction (0.11.0)** : la cible de la nuée est le rectangle libre (`displayBox` = place libre).
- **Retest** : `in-2500.png` : la nuée remplit le rectangle à droite ; `in-3500.png` : la nuée reste sur la zone libre.
- **Statut** : `RETESTING`.

## BUG-012 : pas de matérialisation (anneau et pistes vertes)
- **Correction (0.11.0)** : la plaque se révèle en anneau (évenodd) du bord vers le centre ; pistes vertes `#3BE38A` épaisses (2,2 px) avec halo.
- **Retest** : `in-4200.png` et `in-4600.png` : plaque sombre avec pistes vertes ; comparable à `references/T07-images-cles-6-a-12.png` (images 6,3–7 s).
- **Écart restant** : les pistes ne sont pas toutes reliées aux bords (tracé fixe de `MORPH.circ`, 9 pistes). Priorité basse.
- **Statut** : `RETESTING`.

## BUG-013 : allumage en fondu, pas en tube cathodique
- **Correction (0.11.0)** : `crtAnim()` ouvre la bulle verticalement (`clip-path` de 50 % à 0 %, 350 ms), sans fondu.
- **Retest** : `in-5000.png` montre l'écran en cours d'ouverture. Pas de capture isolée de l'ouverture seule.
- **Statut** : `RETESTING`.

## BUG-014 : pieds et casquette absents de l'écran
- **Correction (0.11.0)** : `FEET` (deux pieds sous le bord bas) ; la casquette reste au-dessus, dans la bulle.
- **Écart restant** : dans la vidéo, la casquette est au-dessus du bord haut, un peu à gauche, et les pieds sont à droite sous le bord bas. Chez nous : casquette en haut à gauche, pieds centrés.
- **Statut** : `PARTIAL`.

## BUG-015 : la tablette recouvre le contenu voisin
- **Constaté** : l'écran libre couvre une partie de la carte « Coulisses » et du champ « Adresse e-mail » de la démo (`in-3500.png`).
- **Analyse** : la vidéo de référence fait de même (`references/T07-images-cles-6-a-12.png`, image 7,0 s, l'écran couvre le bord droit de la carte). Le critère 7.9 demande que le contenu ne soit pas masqué pendant l'écran. Ce point n'est pas tranché : c'est un choix entre la fidélité à la vidéo et la règle 8.
- **Décision de l'utilisateur (3 décembre)** : Pli ne doit jamais apparaître sur les parties de la page où il y a du texte ; il va dans les places vides et s'y adapte. La fidélité au placement de la vidéo est abandonnée sur ce point.
- **Correction** : `obstacles()` (tout élément qui porte du texte ou un contrôle) ; `freeRect()` cherche la plus grande largeur sans aucun obstacle, casquette (58 px) et pieds (22 px) compris, puis la plus proche du centre visé ; la page de l'écran prend la taille trouvée (minimum 200 px).
- **Retest** : e2e « écran libre : posé dans une zone sans texte » et « l'écran montre la vidéo… dans une zone sans texte » (recouvrement mesuré = 0, PASS). Captures `evidence/t07-v0.11-place-1920.png` et `t07-v0.11-place-1366.png` : aucun texte couvert.
- **Statut** : `FIXED` sur ordinateur. Sur téléphone, voir BUG-020.

## BUG-016 : le retour ne suit pas la séquence filmée
- **Correction partielle (0.11.0)** : la fermeture d'un écran libre se referme d'abord en ligne (`crtAnim`, 300 ms), puis les cailloux rentrent vers Pli (retour de la morph, inverse de l'aller).
- **Écart restant** : pas de « trou » qui s'ouvre du centre vers les bords (11,9 à 12,6 s), et les cailloux ne partent pas tous vers le bas à droite. Le retour reste l'inverse de l'aller pour la nuée.
- **Statut** : `PARTIAL`.

## BUG-017 : plaque semi-transparente pendant la matérialisation
- **Constaté (capture 2,5 s, première version de 0.11.0)** : la plaque laisse voir la page sous elle.
- **Correction** : plaque dessinée avec `globalAlpha = hand` (opaque).
- **Retest** : `in-2500.png` (version corrigée) ; e2e (PASS).
- **Statut** : `FIXED`.

## BUG-018 : les captures Puppeteer en temps réel donnaient des instants faux (outillage)
- **Constaté** : les captures d'écran prennent entre 0,3 et 3 s. Les minuteries de la page (fermeture de la bulle à 2,2 s, minuterie de sécurité T + 250 ms) se déclenchaient avant la fin : la morph semblait finir trop tôt. Le menu se refermait tout seul pendant la capture.
- **Correction** : horloge virtuelle (`performance.now`, `requestAnimationFrame`, `setTimeout` pilotés par le script) et durée de test allongée ; voir `evidence/capture-t07-horloge-virtuelle.js`.
- **Statut** : `FIXED` (outillage uniquement).

## BUG-019 : la plaque de la matérialisation ne s'allume pas exactement à 6,3 s
- **Constaté** : à la version 0.11.0, la révélation démarre à p = 0,60 du trajet (≈ 3,1 s après le début de la morph) ; la vidéo la place à 6,3 s (≈ 4 s après le clic). Les deux repères ne sont pas à l'échelle, la morph dure 5,2 s pour un cycle de 7,2 s.
- **Statut** : `OPEN`, priorité basse. Le calage précis de la ligne de temps sur la vidéo n'est pas fait.

## BUG-020 : sur téléphone, aucune place vide n'existe
- **Constaté** : à 390 × 844 (démo), le texte occupe toute la largeur. Aucune place de 200 px sans texte. Le repli choisit la place qui cache le moins de surface de texte ; il couvre encore une partie du champ « Adresse e-mail » (`evidence/t07-v0.11-place-390.png`).
- **Statut** : `OPEN`. Demande une décision : réduire encore l'écran, faire défiler la page vers une zone vide, ou accepter un recouvrement minimal sur mobile.

## BUG-021 : les jambes de Pli restaient à leur place pendant l'écran
- **Constaté (signalé par l'utilisateur)** : pendant la transformation complète, les jambes et les pieds restaient en bas à droite, à leur place de départ.
- **Cause** : choix de la v0.6 (« Pli debout ne garde que ses jambes » quand sa page est ouverte), et `setBody()` laissait les jambes à 1 quand la bulle était ouverte.
- **Correction** : attribut `data-screen-free` sur `.pli-root` pendant l'écran libre ; CSS : jambes et ombre à 0 ; `setBody()` les met à 0 aussi pendant la morph. Seuls les pieds sous l'écran (`.pli-feet`) restent visibles. Ils reviennent à leur place au retour.
- **Retest** : e2e « … jambes retirées de la page » (`legs < 0.05` au départ) et « fermer : … jambes comprises » (`rebuilt.legs === 1`) : PASS. Capture `t07-v0.11-place-1920.png` : rien en bas à droite.
- **Statut** : `FIXED`.

## BUG-022 : titre de l'écran sur trois lignes quand l'écran est réduit
- **Constaté** : à 1366 × 768, l'écran fait 223 px ; « Tester Linux en 3 étapes » passait sur trois lignes.
- **Correction** : `.pli-bubble[data-free] .pli-name` sur une ligne, avec points de suspension.
- **Statut** : `FIXED` (non recapturé après la correction).

## Mise à jour v0.12.0 (T-10, option A)

- **BUG-014** (pieds et casquette sous l'écran) : `OBSOLETE`. Dans l'option A, Pli garde tout son corps à sa place ; il n'y a plus de pieds sous l'écran.
- **BUG-020** (téléphone sans place vide) : `FIXED` (à confirmer par QA). Repli en fenêtre modale dans l'écran, croix de 44 px, Échap ; vérifié à 390 × 844 et 360 × 740.
- **BUG-016** (pas de « trou » au retour) : inchangé, `OPEN` (séquence de retour à revoir si l'équipe le demande).

## BUG-021 : fermer pendant la marche d'approche laisse la bulle invisible

- **Constat** : `showVideo()` puis `closeVideo()` avant la fin de la marche : la classe `pli-assembling` restait (opacité 0) ; l'écran suivant, même en mouvement réduit, était invisible.
- **Cause** : la classe n'était retirée qu'à la fin de la transformation, jamais si l'écran disparaissait avant.
- **Correction** : `teardownScreen()` la retire.
- **Statut** : `FIXED` ; tests « demandes répétées » et « mouvement réduit » verts.

## BUG-022 : à 1366 px, Pli s'arrête sur le texte du journal « Coulisses »

- **Constat** : Pli se plaçait à droite du panneau, le plus près de chez lui ; le journal s'allonge pendant la transformation et passait sous lui (4 218 px² de texte cachés).
- **Correction** : `approach()` choisit d'abord le côté sans texte, puis le côté le plus dégagé au-dessus de Pli (`headroom`), puis le plus proche.
- **Statut** : `FIXED` ; 0 px² de texte caché à 1200, 1366 et 1920 (mesuré après construction).

## Mise à jour v0.13.0 : transformation alignée sur le storyboard (3 décembre au soir)

Source : `references/T07-STORYBOARD-PARTICULES.md` (collé de nouveau par l'utilisateur). Seul le moteur de `shatter()` / `buildMorph()` change ; l'option A (Pli à sa taille, panneau séparé) est gardée.

- **Couleurs** : papier → or en 18 % du vol, puis or → cyan jusqu'à 85 % (`RAMP`, `PAPER_TO`) ; avant le départ, les cailloux ont la couleur du papier. Au retour, l'inverse.
- **Couplage** : départs et arrivées triés selon `0,55·x + 0,45·y` dans leur boîte, le i-ème départ va à la i-ème arrivée (flux ordonné).
- **Temps** : départ `0,063 + 0,167·(distance au bord)` (bords d'abord) ; arrivée `0,439 + 0,293·(distance au bord de la cible)` (contour d'abord, puis vers le centre) ; vol ≥ 0,188 (≈ 0,9 s). Taille 2,6 à 5 px.
- **BUG-019** : la plaque se révèle en anneau de p = 0,73 à 0,84, après les arrivées du contour ; les cailloux posés et recouverts par l'anneau disparaissent. Statut : `FIXED` (calage par la formule du storyboard, pas image par image).
- **BUG-012** : 12 racines vertes qui partent des bords (gauche, droite, bas, haut hors du coin corné) ; elles poussent de p = 0,75 à 0,88, puis restent à 30 % pendant une vidéo (même dessin en CSS, `MORPH.veins`, `.pli-screen[data-media]`), 14 % pour un autre contenu. Statut : `FIXED`.
- **BUG-016** : au retour, seule l'image se replie en ligne (`crtAnim` sur le contenu, plus sur toute la bulle) ; la plaque reste, puis un trou s'ouvre du centre vers les bords et libère les cailloux, le centre d'abord. Statut : `FIXED` (vérifié par captures en temps réel avec `?morph=20000`). Écart gardé : les cailloux rentrent vers Pli, à sa place (option A), pas vers un coin fixe.
- **Performance** (Chrome sans tête, rendu logiciel, 1366 × 800) : 43 à 44 ms par image contre 60 ms avant (moins de cailloux visibles grâce à l'anneau).
- **Outillage** : l'horloge virtuelle (`evidence/capture-t07-horloge-virtuelle.js`) place maintenant le panneau hors de l'écran (marche d'approche) ; pour le panneau final et le retour, capturer en temps réel avec `?morph=20000`.
