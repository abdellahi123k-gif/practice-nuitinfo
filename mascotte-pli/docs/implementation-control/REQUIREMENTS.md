# REQUIREMENTS : exigences fonctionnelles et visuelles

Source de vérité : les briefs collés le 3 décembre (« Context-aware identity and smart mode transformation », « Complete character transformation », « Pili professional bidirectional transformation ») et CLAUDE.md. Rien n'est ajouté ici sans une source. Les points ambigus sont listés en fin de section, sous « Questions ».

**Aucune référence visuelle (vidéo, capture, image-clé) n'a été fournie.** Le dossier `references/` est vide. Les exigences visuelles ci-dessous viennent donc du texte, pas d'une image : elles ne peuvent pas être comparées à un original pour l'instant.

---

## T-01 : mode papier par défaut (FAIT, v0.10.0)

**Comportement attendu**
- Un clic sur Pli, Alt+Maj+B, le geste « soulever » ou `open()` ouvre le menu sur la feuille de papier. Aucune transformation, aucune particule.
- Afficher une information, lire une aide ou parcourir le menu ne transforme jamais Pli.

**Exigences fonctionnelles**
- La transformation n'a lieu que pour un contenu classé numérique. La classification est dans un seul endroit : la table `DIGITAL` de `pli.js`.
- `Pli.registerContent(type, rendu, { digital: true })` permet d'ajouter un contenu numérique sans toucher au moteur.

**Contraintes**
- Règle 1 de CLAUDE.md (parler peu) et règle 9 (ne pas voler le focus) inchangées.

**Ne doit pas changer**
- Le contenu et les boutons du menu existant.
- Le comportement des conseils spontanés (feuille qui se déplie).

**Critères** : voir ACCEPTANCE-CHECKLIST.md, section T-01.

---

## T-02 : cailloux de lumière papier ↔ écran (FAIT, v0.9.0 → v0.10.0)

**Comportement attendu (aller)**
1. La feuille de Pli se défait en centaines de petits cailloux lumineux : formes irrégulières (jamais ronds ni carrés), cœur lumineux, bord brillant, fine poussière.
2. Les cailloux volent en un flux courbe et dirigé jusqu'à la place exacte de l'écran.
3. Ils construisent un petit écran à la taille de Pli : contour, surface sombre, circuits, lumière qui balaie l'écran.
4. Ce petit écran se déplie en tablette avec l'interface.

**Comportement attendu (retour)**
- Même ligne de temps, jouée à l'envers. La tablette se défait en cailloux qui refont Pli à sa place d'origine.

**Visuel**
- Couleurs : ambre et or au départ, cyan et turquoise à l'arrivée, bleu électrique discret.
- Durée : 5,2 s (`morphMs`). Exception à la règle 10 décidée par l'équipe, consignée dans CLAUDE.md.
- Hauteur finale : le petit écran fait environ la hauteur de Pli. Il ne remplit pas la page.

**Contraintes**
- Un seul `<canvas>` temporaire, retiré à la fin. Pas de dépendance.
- Mouvement réduit ou couleurs forcées : pas de particules, la tablette apparaît tout de suite.
- Un clic de plus pendant la transformation est ignoré. Échap et la croix ferment toujours.

**Ne doit pas changer**
- Les tests existants sur l'interface de la tablette.

**Critères** : voir ACCEPTANCE-CHECKLIST.md, section T-02.

---

## T-03 : aucun membre ne reste en place (FAIT, v0.10.0)

**Bug d'origine** : pendant la transformation, une jambe (ou un pied) restait à son emplacement d'origine.

**Comportement attendu**
- 100 % du dessin de Pli participe : tête, corps, deux jambes, deux pieds, deux bras, deux mains, ombre, coin corné.
- Au départ : Pli est complet, à sa place.
- En cours : aucune partie reconnaissable ne reste seule à l'emplacement d'origine.
- À l'arrivée : l'écran contient toutes les particules.
- Au retour : Pli est reconstruit complet, jambes et pieds compris, à sa position et à ses proportions d'origine.

**Contraintes**
- Corriger la cause, pas masquer la jambe avec du CSS ou un élément qui la recouvre (demande explicite du brief).

**Critères** : voir ACCEPTANCE-CHECKLIST.md, section T-03.

---

## T-04 : menu papier, écriture manuscrite (ATTENTE VALIDATION)

**Source** : brief « Context-aware identity », §1.

**Exigences proposées**
- Fond parchemin ou ivoire ; texte d'encre ; actions présentées comme des choix écrits à la main, pas comme des boutons modernes.
- Exemples de choix : « Aide-moi à écrire un e-mail », « Regarder un tutoriel », « En savoir plus sur le projet », « Explorer l'aide disponible ».

**Question bloquante** : quelle police manuscrite ? Une police téléchargée est une dépendance ; une police système (par exemple Segoe Print sur Windows) n'existe pas partout. Voir Questions Q1.

---

## T-05 : tâche papier « Écrire un e-mail » (ATTENTE VALIDATION)

**Source** : brief « Context-aware identity », §3, scénario A.

**Comportement attendu**
- Le choix « Aide-moi à écrire un e-mail » ouvre un formulaire sur la feuille de papier : destinataire, objet, message.
- Pli reste papier pendant toute la tâche. Aucune transformation.
- L'écriture ressemble à une écriture sur papier.

**Question bloquante** : le formulaire doit-il écrire réellement l'e-mail (copier-coller, « Envoyer » vers `mailto:`) ou seulement montrer un brouillon ? Voir Q2.

---

## T-06 : lecteur vidéo (ATTENTE VALIDATION)

**Source** : brief « Context-aware identity », §3, scénario C, étapes 7 et 8 : « play, pause, seek, contrôles efficaces ».

**État actuel** : la vidéo utilise `<video controls>` natif du navigateur avec sous-titres WebVTT (v0.7). Lecture, pause et déplacement existent déjà.

**Question bloquante** : les contrôles natifs suffisent-ils, ou faut-il une barre personnalisée ? Voir Q3.

---

## Questions à trancher avant implémentation

- **Q1 (T-04)** : police de l'écriture manuscrite. Option A : police système (Segoe Print, Bradley Hand, cursive générique). Option B : une police embarquée (fichier `.woff2` dans le projet, aucune dépendance npm). Option C : texte en police normale sur fond de papier.
- **Q2 (T-05)** : l'e-mail final est-il envoyé (`mailto:`), copié, ou seulement affiché ?
- **Q3 (T-06)** : contrôles natifs ou barre personnalisée ?
- **Q4 (général)** : pouvez-vous fournir des captures ou des images-clés des états attendus (initial, intermédiaire, final) ? Sans elles, aucune comparaison visuelle n'est possible ; je le signalerai alors comme NOT VERIFIED.


---

## T-07 : la transformation telle que filmée (ATTENTE VALIDATION)

**Source de vérité** : `references/T07-STORYBOARD-PARTICULES.md`, `references/T07-storyboard.png` et la vidéo `pli-particules (1).mp4` (1920 × 1080, 30 fps, 15,6 s, dans le dossier de sauvegarde `neauvell caracteristice pili/v0`). Les valeurs ci-dessous sont **mesurées sur les images-clés de la vidéo** (précision ±3 %), sauf mention contraire.

**Périmètre** : cette spécification remplace la forme de la transformation décrite en T-02 (petit écran à la taille de Pli, puis tablette dans la bulle). Elle ne touche pas à T-01 (menu papier) ni à T-03 (membres), qui restent valides, mais ses critères doivent être revérifiés dans le nouveau rendu.

### Séquence (temps de la vidéo)

| Temps | Ce qu'on voit (vérifié sur les images-clés) |
| --- | --- |
| 0–1 s | Carte de titre « Pli : de la feuille à l'écran ». **Hors périmètre** : c'est une introduction de la vidéo, pas une fonction du produit. |
| 1–2,3 s | La page est visible. Pli est en bas à droite, sa carte papier au-dessus, avec « Voir la vidéo ». |
| 2,3–2,8 s | Clic sur le bouton (halo vert). |
| 2,8–3,3 s | **Désintégration** : la carte et Pli se défont en cailloux blancs et or, les bords d'abord. |
| 4,0 s | **Vol** : une nuée dense or/jaune, dirigée vers la zone libre à droite de la page. Les cailloux laissent des traînées. |
| 4,9–6,0 s | **Assemblage** : la nuée devient cyan. Elle forme d'abord le **contour** d'un grand rectangle, puis le remplit. |
| 6,3–6,7 s | **Matérialisation** : le rectangle devient une plaque sombre (`#0D1311`) avec des pistes vertes qui partent des bords. |
| 7,0–7,2 s | **Allumage** : la vidéo apparaît (« Tester Linux en 3 étapes », étape 1). |
| 7,2–11,2 s | Lecture de la vidéo, avec barre de progression, pause et temps (`0:01 / 0:09`) visibles. Les étapes 1, 2, 3 défilent. |
| 11,3–11,9 s | **Retour** : l'écran se referme en une ligne horizontale au centre. |
| 11,9–12,6 s | Un trou s'ouvre du centre vers les bords ; une nuée or sort vers le bas à droite. |
| 13,4–14,0 s | Les cailloux rentrent vers Pli, en bas à droite. |
| 14,6–15 s | Pli debout, à sa place d'origine, avec sa casquette. Fin. |

### Mesures (vidéo 1920 × 1080)

- **Écran final** : environ **762 × 489 px**, soit ~40 % de la largeur de la vidéo et ~45 % de sa hauteur. Centre environ **(1390, 440)**. Il est **libre**, c'est-à-dire **pas attaché à la bulle de Pli**, et placé dans l'espace vide à droite du contenu de la page.
- **Pli au repos** : environ 110 px de haut, en bas à droite (centre environ **(1790, 990)**).
- **Pli n'est pas agrandi** : c'est l'écran qui devient grand.
- **Couleurs (storyboard)** : papier → or `#E8B54A` ; vol → cyan `#35E3E0` ; plaque `#0D1311` ; pistes `#3BE38A`.
- **Cailloux (storyboard)** : polygone de 5 à 7 sommets, rayon 2,6 à 5 px, rotation propre, grossit jusqu'à ×1,35 à mi-vol, traînée courte, 1 caillou sur 4 avec halo.
- **Densité (storyboard)** : environ 4 700 particules sur ordinateur, environ 1 500 sur mobile. Non mesurée dans la vidéo.
- **Courbes (storyboard)** : un seul arc commun avec une petite variation, arc d'environ 170 px ± 35 %.
- **Timing (storyboard)** : départ à `2,9 + 0,8·(distance au bord)`, arrivée à `4,7 + 1,4·(distance au bord de la cible)`, vol d'au moins 0,9 s.

### Exigences visuelles

1. L'écran final est **libre**, de taille moyenne-grande (~40 % de la largeur), **sans** la contrainte « même hauteur que Pli » du brief du 3 décembre. Voir Q-A.
2. La **casquette** reste au-dessus de l'écran et les **pieds** sous son bord bas (visible à 6,3 s, 7,0 s et 10 s). Ce sont des éléments de Pli, pas de l'écran.
3. Le rectangle d'assemblage se **dessine d'abord par son contour**, puis se remplit (4,9 s → 6,0 s).
4. La **matérialisation** révèle la plaque de l'extérieur vers le centre, avec des pistes vertes qui partent des bords (6,3 s → 6,7 s).
5. L'allumage est une **ouverture verticale** de type tube cathodique, sans fondu (7,0 s).
6. Le retour est l'exact inverse : fermeture en ligne, trou du centre vers les bords, cailloux qui rentrent vers Pli.
7. Pendant tout l'écran, **le contenu de la page reste visible et non masqué** (cartes « Combien coûte… », « Hypothèses », « Résultats »). Pas de voile sombre (contrairement au titre).

### Exigences fonctionnelles

- La transformation n'a lieu que pour un contenu numérique (`DIGITAL`), comme en T-01.
- La vidéo n'est lisible qu'une fois l'écran allumé (critère T-02 n° 5 conservé).
- Échap et la croix déclenchent le retour à tout moment. Un clic de plus pendant la transformation est ignoré.
- Mouvement réduit : pas de particules, apparition directe (`prefers-reduced-motion`).

### Ce qui ne doit pas changer

- Le menu papier (T-01), les membres (T-03), le texte et les boutons du menu existant, les sous-titres WebVTT, la règle 8 (ne pas cacher la tâche), la règle 9 (ne pas voler le focus).
- L'exception de durée décidée (5,2 s) est **à revalider** : la vidéo dure 7,2 s avant la lecture et 3,5 s pour le retour. Voir Q-E.

### Ambiguïtés et conflits

- **Conflit avec le brief du 3 décembre (« Pili must remain compact ») et avec T-02** : l'écran de la vidéo fait ~40 % de la largeur, pas la hauteur de Pli. La vidéo prime selon votre consigne, mais je demande confirmation (Q-A).
- **Source du rectangle libre** : le storyboard cite `PliEcran.findFreeRect()` dans `pli-ecran.js` et `pli-particules.html`. **Ces fichiers ne sont présents ni dans ce projet ni dans la sauvegarde.** Je ne peux pas les réutiliser ; il faudra les écrire, ou les retrouver (Q-F).
- **Texte de la carte** : la vidéo affiche « Je deviens un écran le temps de vous montrer les trois étapes. Rien n'est effacé sur l'ordinateur. » Notre texte actuel est différent (Q-G).

### Questions à trancher (Q-A à Q-G)

- **Q-A (bloquante)** : l'écran suit-il la **vidéo** (grand, libre, à droite, ~40 % de la largeur) ou le **brief du 3 décembre** (petit, à la hauteur de Pli, dans la bulle) ? Recommandation : la vidéo, puisque vous l'avez désignée comme source de vérité.
- **Q-B (bloquante)** : dans la vidéo, la carte de Pli disparaît en même temps que Pli se défait, et l'écran n'a pas de carte. Confirmez-vous ce comportement ?
- **Q-C** : la densité de 4 700 cailloux sur ordinateur et ~1 500 sur mobile (storyboard) est-elle la cible ? Elle est nettement plus dense que notre version actuelle (300 cailloux).
- **Q-D** : la carte de titre (0–1 s) est-elle hors périmètre ? Je la considère comme telle.
- **Q-E** : la durée. La vidéo donne ~4,7 s d'aller (2,8 → 7,0 s) et ~3,5 s de retour (11,3 → 14,6 s). Notre 5,2 s est-il acceptable, ou faut-il la durée de la vidéo ?
- **Q-F** : retrouvez-vous `pli-ecran.js` et `pli-particules.html` quelque part ? Sinon, je calcule le rectangle libre à partir des positions réelles des éléments de la page (sans fichier externe).
- **Q-G** : le texte de la carte. Gardons-nous notre texte, ou celui de la vidéo ? Le texte est en français ; il faudra les équivalents en anglais et en arabe.

### Réponses retenues (appliquées en v0.11.0)

L'utilisateur a demandé de répondre aux questions soi-même et d'implémenter la vidéo. Réponses retenues, à valider si besoin :

| Question | Réponse retenue | Conséquence dans le code |
| --- | --- | --- |
| Q-A | La vidéo prime : écran libre, grand, à droite de la page | `freeWidth()`, `freeRect()`, `placeFree()` ; la bulle ne suit plus Pli pendant l'écran |
| Q-B | La carte de Pli disparaît avec Pli ; l'écran n'a pas de carte | la feuille est remplacée par l'écran, les cailloux partent de la feuille |
| Q-C | 4 700 cailloux sur ordinateur, 1 500 sur mobile | `MORPH_MAX.grain`, `MORPH_SMALL.grain`, `MORPH.grains` |
| Q-D | La carte de titre (0–1 s) est hors périmètre | aucune |
| Q-E | Durée conservée à 5,2 s (exception de la règle 10) ; la vidéo sert de repère, pas de durée imposée | `morphMs` inchangé |
| Q-F | Pas de fichier externe : rectangle calculé à partir des boîtes des éléments de la page | `FREE_SEL`, `freeRect()` |
| Q-G | Notre texte de carte est conservé (i18n) | aucune |

Écart retenu, **à signaler** : la taille des cailloux suit la vidéo et non le storyboard. Le storyboard donne un rayon de 2,6 à 5 px ; la vidéo montre des points d'environ 2 à 3 px de diamètre à 1920 px. On a retenu un rayon de 1,3 à 2,8 px (décision D-06 dans CHANGE-LOG.md).

### Plan d'implémentation proposé (après approbation)

1. Moteur : ajouter `freeRect()` (rectangle libre le plus grand, hors éléments de la page, à droite de Pli) ; remplacer `displayBox` par un écran libre.
2. Cailloux : passer à la densité, aux couleurs et aux tailles du storyboard ; traînées ; un caillou sur quatre avec halo.
3. Assemblage : contour d'abord, puis remplissage ; plaque et pistes vertes qui partent des bords.
4. Allumage vertical, sans fondu.
5. Retour : fermeture en ligne, trou du centre, cailloux qui rentrent vers Pli.
6. Placer la casquette et les pieds sur l'écran.
7. Tests : captures à chaque instant clé, comparées aux images de `references/`. Chaque écart va dans BUG-LOG.md.

---

## T-10 : identité visuelle papier / numérique (VALIDÉ le 3 décembre : option A, fenêtre modale sur téléphone ; implémenté en v0.12.0)

**Source** : brief « إعادة تصميم شخصية Pili وفق هويتها البصرية المعتمدة », collé le 3 décembre. Maquette : `proposals/T-10-identite-visuelle.html` (rendu : `proposals/T-10-identite-visuelle.png`). Captures de l'état actuel : `proposals/t10-actuel-menu.png`, `proposals/t10-actuel-conseil.png`, `docs/pli-etats.png`.

### Mode papier (par défaut)
- Papier blanc naturel (`#FBFAF7`), bords légèrement irréguliers, grain gris ; trait d'encre noir, plus épais du côté de l'ombre (droite et bas).
- **Monochrome** : aucune couleur d'interface moderne, aucune lueur. Le point du signal devient une tache d'encre ; l'étincelle du « content » devient trois traits de joie (aucune forme d'étoile) ; le focus devient un pointillé d'encre de 2 px.
- Yeux : mêmes ovales, même place, avec un reflet blanc. Pas de bouche.
- Bras : bandes de papier pliées au coude ; mains rondes sans doigts (règle CLAUDE.md). Épaules remontées à y = 48 pour que la main atteigne le chapeau.
- Jambes : bandes plus larges, pli au genou ; pieds en chaussons de papier.
- Chapeau : environ 35 % du corps (au lieu de 45 %), posé sur le haut de la page.
- Feuille (conseil, menu) : choix écrits à la main, action principale entourée au crayon, secondaire soulignée ; message en serif lisible. Police système manuscrite (Segoe Print, Bradley Hand, Noteworthy, cursive) ; en arabe, Sakkal Majalla puis la police système (limite connue). Répond à la question Q1 de T-04 par l'option A.

### Mode numérique (seulement pour un vrai besoin numérique : vidéo, démonstration interactive)
- Pli devient un **petit appareil noir de sa taille** (68 × 112 px), même silhouette : coin corné en biseau avec liseré cyan, chapeau plié noir, yeux cyan lumineux, circuits fins, mêmes mains rondes, jambes et pieds.
- Aucune transformation pour un e-mail, un mot de passe ou une action simple. Retour au papier à la fin.

### Conflit à trancher (bloquant)
- **Q-T10-1 : où passe la vidéo ?** Ce brief demande un petit appareil, « pas un grand écran qui remplit la page » ; T-07 (v0.11) pose un écran libre jusqu'à 40 % de la largeur.
  - Option A (recommandée) : Pli-appareil de sa taille + panneau vidéo compact (≤ 30 % de la largeur, 16:9) posé dans une zone vide, présenté main ouverte. Réutilise `freeRect()`, les cailloux et `crtAnim()`.
  - Option B : l'appareil grandit à environ 2,5 × Pli et la vidéo joue dans son écran (vidéo petite, environ 150 px de large).
  - Option C : garder l'écran libre de la v0.11 (contraire à ce brief).
- **Q-T10-2 : téléphone (BUG-020).** Proposition : sur petit écran, le panneau vidéo s'ouvre comme une feuille modale (demandée par l'utilisateur, fermée par Échap ou la croix).

### Ce qui ne doit pas changer
États, postures, classes `pli-*`, repère du SVG (`viewBox 0 -12 80 132`), marche, gestes, cailloux (5,2 s, à la demande), règles 1 à 10, variables CSS d'adaptation au thème de l'application.

### Plan d'implémentation (après approbation)
1. `SVG` de `pli.js` : nouvelles formes avec les mêmes classes (reflet des yeux, plis du coude et du genou, chaussons, chapeau réduit, épaules à y = 48).
2. `CSS` : palette papier monochrome, suppression du vert sarcelle en mode papier, focus d'encre ; matière numérique par variables (`data-digital`).
3. Feuille : boutons et liens écrits à la main (fusion avec T-04).
4. Numérique : la nuée de cailloux construit l'appareil à la taille de Pli ; panneau vidéo selon la réponse à Q-T10-1.
5. Tests : mise à jour des vérifications de taille de l'écran ; nouvelles vérifications (aucune couleur d'accent en mode papier, taille de l'appareil ≤ 1,3 × Pli, aucun recouvrement de texte). Planche des états et démo autonome régénérées.
