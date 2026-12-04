# CHANGE-LOG : fichiers modifiés et décisions

## Version 0.11.0 (3 décembre 2026) : la transformation telle que filmée (T-07, partiel)

| Fichier | Modification | Raison |
| --- | --- | --- |
| `pli.js` | `buildMorph()` : `MORPH.grains`, 4 700 cailloux (un sur cinq vers le contour de l'écran, un sur quatre avec halo, un sur huit avec traînée) | T-07 critère 7.2 (BUG-010) |
| `pli.js` | `MORPH_MAX.grain` 4 700, `MORPH_SMALL.grain` 1 500 ; `RAMP` or `#E8B54A` puis cyan `#35E3E0` ; `GREEN` `#3BE38A` | T-07 critère 7.12 (BUG-010, couleurs) |
| `pli.js` | `displayBox()` : la cible est la place libre elle-même ; `freeWidth()`, `freeRect()`, `placeFree()`, `clearFree()` ; attribut `data-free` ; `layoutBubble()` ne suit plus Pli quand l'écran est libre | T-07 critère 7.5 (BUG-009, BUG-011, BUG-015) |
| `pli.js` | Plaque révélée en anneau du bord vers le centre (évenodd) ; plaque opaque ; pistes vertes épaisses avec halo | T-07 critère 7.6 (BUG-012) |
| `pli.js` | `crtAnim()` : allumage et extinction verticaux (`clip-path`) au lieu du fondu | T-07 critère 7.7 (BUG-013) |
| `pli.js` | `FEET` : deux pieds sous le bord bas de l'écran (`.pli-feet`, visibles si `data-free`) | T-07 critère 7.8 (BUG-014, partiel) |
| `pli.js` | Fermeture d'un écran libre : refermeture en ligne (`crtAnim` en sens inverse) avant les cailloux de retour | T-07 critère 7.10 (BUG-016, partiel) |
| `pli.js` | `version: 0.11.0` | — |
| `tests/e2e.js` | Seuils : nuée de 4 700 cailloux ; mobile 1 400 à 2 000 ; nouveau test « écran libre » (position, taille, centre) | Spécification T-07 |
| `package.json` | version `0.11.0` | — |
| `README.md`, `CLAUDE.md` | Section « La signature » mise à jour ; 73 tests | Documentation |

### Corrections après retour de l'utilisateur (v0.11.0, même jour)

| Fichier | Modification | Raison |
| --- | --- | --- |
| `pli.js` | `obstacles()`, `hits()`, `coveredArea()` ; `freeRect()` réécrit : zone sans texte, casquette et pieds compris, largeur réduite jusqu'à 200 px, puis le moins de texte caché | Pli ne doit pas apparaître sur le texte (BUG-015) |
| `pli.js` | `placeFree()` adapte la taille de la page à la place trouvée | idem |
| `pli.js` | `data-screen-free` : jambes et ombre cachées pendant l'écran libre ; `setBody()` en tient compte | les jambes restaient à leur place (BUG-021) |
| `pli.js` | Titre de l'écran sur une ligne quand il est réduit | BUG-022 |
| `tests/e2e.js` | `window.textOverlap()` mesure le texte couvert ; seuils de placement et de jambes revus ; Échap attend la fin de l'entrée | nouvelle règle |

- **D-07 remplacée :** le centre visé n'est plus prioritaire. Zéro texte couvert d'abord, la taille ensuite, la proximité du centre visé en dernier.

### Décisions (v0.11.0)

- **D-06 :** taille des cailloux selon la vidéo (rayon 1,3 à 2,8 px), et non selon le storyboard (2,6 à 5 px). La vidéo est la source de vérité (consigne de l'utilisateur).
- **D-07 :** le placement de l'écran évite le contenu seulement comme second critère. Le premier critère est le centre visé (72 % × 41 %) : la vidéo elle-même recouvre une partie de la carte « Coulisses » de la démo. Un recouvrement d'un tiers de l'écran coûte environ 200 px d'écart.
- **D-08 :** la minuterie de sécurité (T + 250 ms) et les minuteries de la page sont en temps réel dans l'application. Pour les captures, on les pilote par une horloge virtuelle (`evidence/capture-t07-horloge-virtuelle.js`). Ce n'est pas un changement du produit.

## Version 0.10.0 (3 décembre 2026)

| Fichier | Modification | Raison |
| --- | --- | --- |
| `pli.js` | Table `DIGITAL` ; `present()` ne transforme que les contenus numériques ; menu ouvert sur papier (`tablet` retiré des appels d'ouverture) | T-01 : un clic ne transforme pas |
| `pli.js` | `LIMB` (84 points calculés depuis le dessin) ; `setBody()` couvre jambes et ombre et tient compte de la feuille ouverte ; `bodyBox().vb()` | T-03 : aucun membre ne reste en place |
| `pli.js` | `LB = A.vb ? A : bodyBox()` dans `shatter()` | BUG-002 |
| `pli.js` | `version: '0.10.0'` | — |
| `pli.d.ts` | Option `morphMs` documentée | Cohérence des types |
| `package.json` | version `0.10.0` | — |
| `tests/e2e.js` | Tests de la signature réécrits (menu papier, contenu papier, vidéo complète, retour en route, répétitions, mouvement réduit, mobile) ; 72 vérifications | Refléter le nouveau comportement |
| `demo/index.html` | Lecture du paramètre `?morph=` pour accélérer les tests | Tests existants plus rapides |
| `README.md` | Section « Mode papier et mode numérique » ; section signature mise à jour | Documentation |
| `CLAUDE.md` | Entrée v0.10.0 ; exception règle 10 précisée ; commande `npm test` à 72 | Documentation |
| `pli-demo-autonome.html` | Régénéré (`npm run build`) | Version standalone à jour |
| `docs/implementation-control/*` | Système de contrôle créé | Process demandé le 3 décembre |
| `docs/implementation-control/evidence/*` | Deux captures (aller, retour) | Preuves de T-02 |

## Décisions

- **D-01 : la transformation n'a lieu que pour un contenu numérique.** Le brief du 3 décembre le demande explicitement. Dans le code, la règle est une seule table (`DIGITAL`), pour qu'on ne la retrouve pas éparpillée.
- **D-02 : les membres partent du dessin de Pli, pas de la feuille.** La feuille ouverte n'a pas de jambes ; les jambes existent sur le dessin de Pli, même quand la feuille est ouverte.
- **D-03 : la durée reste à 5,2 s.** Décision d'équipe consignée dans CLAUDE.md (exception à la règle 10).
- **D-04 : pas de nouvelle dépendance.** Le moteur est un `<canvas>` temporaire, sans bibliothèque.
- **D-05 : le process de contrôle est documenté dans `docs/implementation-control/`, et pas dans CLAUDE.md**, pour garder CLAUDE.md lisible.

## Non modifié (à vérifier)

- Les tests de la répétition React (`tests/repetition.e2e.js`) : non modifiés, passent.
- L'API publique : aucun changement de signature, seul `registerContent` accepte un troisième argument optionnel.

## v0.12.0 : T-10, identité papier / numérique et option A (3 décembre)

- `pli.js` : nouveau dessin papier (papier blanc, encre, bandes pliées, mains en moufles `.pli-palm`, chapeau réduit) et matière numérique (`data-digital`, dégradé `pli-grad-d`, yeux et glyphes cyan lumineux) ; menu papier écrit à la main.
- Option A : Pli se refait sur place en appareil (`setDigital`, `bodyAt`, `SWAP = 0.2`) ; panneau séparé (`freeRect` au sol, ≤ 30 %, `placeFree`, `pinFree`) ; repli modal (`modalRect`, `data-free="modal"`) ; `approach()` choisit le côté sans texte puis le plus dégagé (`headroom`) puis le plus proche.
- Correction : `teardownScreen()` retire `pli-assembling` (fermeture pendant la marche d'approche).
- Tests : `tests/e2e.js` mis à jour pour l'option A (76 vérifications, dont 3 nouvelles sur les matières et les mains ; téléphone : fenêtre modale, croix, Échap).
- Version 0.12.0 (`pli.js`, `package.json`) ; `pli-demo-autonome.html` régénéré ; planches `docs/pli-etats.png` et `docs/pli-etats-numerique.png`.
