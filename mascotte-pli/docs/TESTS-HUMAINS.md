# Tests humains : lecteur d'écran et testeurs non-développeurs

Deux tests à faire avant la nuit (CLAUDE.md, « À faire avant la nuit », points 2 et 3). Durée : 15 min chacun.

---

## A. Lecteur d'écran (NVDA sous Windows)

L'audit automatique (arbre d'accessibilité de Chrome, 2 décembre) n'a rien relevé de bloquant : bouton « Pli, assistant » avec `aria-expanded`, bulle en `region`, annonces `polite`, focus rendu à Pli après Échap, focus sur la vidéo à l'ouverture de l'écran, cibles ≥ 40 px. **Il reste à vérifier ce qu'on entend vraiment.**

Préparation : installer NVDA (nvaccess.org), ouvrir `demo/index.html` dans Chrome ou Firefox, cliquer « Effacer la mémoire de Pli ». Couper l'écran ou fermer les yeux pendant le test.

| # | Action | Ce qu'on doit entendre ou constater | OK ? | Notes |
| --- | --- | --- | --- | --- |
| 1 | Charger la page (première visite) | La présentation de Pli est lue **une fois**, sans couper la lecture de la page | | |
| 2 | Tab jusqu'à Pli | « Pli, assistant, bouton, réduit » + raccourci Alt+Maj+B | | |
| 3 | Entrée | « développé » ; le focus est sur le premier choix de la bulle | | |
| 4 | Échap | La bulle se ferme ; le focus revient sur Pli | | |
| 5 | Taper un e-mail sans « @ », Continuer | « Pli dit : il manque le @… » est lu **sans** que le curseur quitte le champ | | |
| 6 | Alt+Maj+B depuis le champ | On arrive dans la bulle ; « Corriger l'adresse » ramène au champ | | |
| 7 | « Chut » → 15 min | Annonce de la mise en veille ; plus aucune annonce sur une nouvelle erreur | | |
| 8 | Ouvrir la vidéo (clic sur Pli → « Me montrer une vidéo ») | « Vidéo : Tester Linux. Échap pour la fermer. » ; contrôles lisibles ; sous-titres activables | | |
| 9 | Échap pendant la vidéo | Retour au papier, puis focus sur Pli | | |
| 10 | Passer la démo en arabe | Les annonces sont en arabe ; Pli est à gauche | | |

À noter pour chaque gêne : **ce qui est lu en trop, ce qui manque, ce qui est lu deux fois.** Corriger dans `pli.js` (fonctions `announce`, `updateLabel`, `renderBubble`), puis relancer `npm test`.

---

## B. Testeurs qui n'ont pas codé (2 ou 3 personnes)

**Règle d'or :** ne rien expliquer de Pli avant le test. On observe, on n'aide pas.

Support : la répétition (`NuitInfo-Starter/repetition.html`, `npm run dev`) ou `demo/index.html`. Avant chaque testeur : « Effacer la mémoire de Pli ».

### Consigne donnée au testeur (à lire telle quelle)

> « Voici un site. Inscrivez-vous à l'atelier avec une adresse e-mail inventée. Pensez à voix haute : dites ce que vous cherchez, ce qui vous surprend, ce qui vous agace. Il n'y a pas de mauvaise réponse : c'est le site qu'on teste, pas vous. »

### Ce que l'observateur note

| Mesure | Testeur 1 | Testeur 2 | Testeur 3 |
| --- | --- | --- | --- |
| Temps pour finir l'inscription | | | |
| Erreurs commises (lesquelles) | | | |
| A remarqué Pli seul ? (oui / non / quand) | | | |
| A lu une bulle de Pli ? A cliqué son bouton d'action ? | | | |
| A cherché à le faire taire ? A trouvé comment ? | | | |
| Phrase spontanée sur Pli (citer mot pour mot) | | | |
| Moment d'agacement (quand, pourquoi) | | | |

### Trois questions après le test

1. « Qu'est-ce que c'était, le petit personnage en bas ? À quoi il servait ? »
2. « Il vous a aidé, gêné, ou rien des deux ? À quel moment ? »
3. « Sur 5, à quel point vous l'auriez gardé activé ? Pourquoi ? »

### Comment décider ensuite

- **Pli agace au moins 2 testeurs au même moment** → la règle concernée passe en `hint` avec regard muet, ou est supprimée.
- **Personne ne trouve « Chut »** → rendre le lien plus visible (c'est la promesse centrale du défi).
- **Personne ne remarque Pli** lors d'un vrai blocage → vérifier que la règle se déclenche (panneau « Coulisses »).
- Garder les citations les plus parlantes : elles servent au pitch.

Reporter les résultats dans `CLAUDE.md`, section 8.
