# TEST-REPORT : résultats d'exécution et preuves

## Exécutions du 3 décembre 2026 (version 0.11.0, T-07 partiel)

| Suite | Commande | Résultat | Sortie |
| --- | --- | --- | --- |
| Démo (Puppeteer) | `CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" npm test` | 73 vérifications, toutes passées | « Tous les tests passent » |
| Application React de répétition | `REPETITION_URL=http://localhost:5173/repetition.html npm run test:repetition` | 16 vérifications, toutes passées | « Tous les tests passent » |
| Build standalone | `npm run build` | `pli-demo-autonome.html généré`, version `0.11.0` | — |
| Captures de la transformation | `evidence/capture-t07-horloge-virtuelle.js` (horloge virtuelle, 1920 × 1080) | instants 0,5 ; 1,5 ; 2,5 ; 3,5 ; 4,2 ; 4,6 ; 5,0 s ; `erreurs JS : []` | `evidence/t07-v0.11-*.png` |

Comparaison visuelle avec les images-clés de `references/` : faite à l'œil, pour la nuée, la plaque, les pistes et l'écran libre. Pas de mesure automatique de la ressemblance. Les écarts sont dans BUG-LOG.md.

Mise au point des captures : la première tentative (captures en temps réel) donnait des instants faux (BUG-018). Les captures ci-dessus utilisent une horloge virtuelle.

## Exécutions du 3 décembre 2026 (version 0.10.0)

| Suite | Commande | Résultat | Sortie |
| --- | --- | --- | --- |
| Démo (Puppeteer) | `CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" npm test` | 72 vérifications, toutes passées, code de sortie 0 | « Tous les tests passent » |
| Application React de répétition | `REPETITION_URL=http://localhost:5173/repetition.html npm run test:repetition` | 16 vérifications, toutes passées, code de sortie 0 | « Tous les tests passent » |
| Build standalone | `npm run build` | `pli-demo-autonome.html généré` | — |
| Smoke test standalone | script `sa2.js` (chargement, ouverture du menu) | version `0.10.0`, aucune erreur JavaScript | — |

Le serveur de développement (`npm run dev`, port 5173) a répondu 200 au moment des tests. Il avait été arrêté par la session précédente ; il a été vérifié avant les tests.

## Ce qui est testé automatiquement

- Ouverture du menu sans transformation (T-01).
- Contenu papier sans transformation (T-01).
- Transformation complète pour la vidéo : fin du vol, construction, passage à la tablette (T-02).
- Retour complet et retour en cours de route (T-02).
- Un clic de plus pendant la transformation est ignoré (T-02).
- Mouvement réduit : pas de particules (T-02).
- Mobile 360 × 640 : particules dans l'écran, pas de défilement horizontal (T-02).
- Jambes absentes pendant le vol, présentes au retour (T-03).

## Ce qui n'est PAS testé automatiquement

- L'aspect visuel réel de chaque étape : seules les assertions de style et de position sont automatiques.
- L'application React : la transformation n'est pas vérifiée dans `/repetition.html`.
- La revue QA indépendante.
- Le menu manuscrit (T-04), l'e-mail (T-05), le lecteur vidéo amélioré (T-06) : non implémentés.

## Preuves visuelles (captures)

Dans `docs/implementation-control/evidence/` :

- `t02-aller-2026-12-03.png` : 12 captures du trajet aller (0,15 s à 5,5 s), desktop 1000 × 700, DPR 2, ralenti (`MORPH=26000`). Montre les cailloux partir, le trajet, la construction de l'écran et la tablette finale. Aucune erreur de page.
- `t02-retour-2026-12-03.png` : 8 captures du retour (0,3 s à 5,5 s). Montre les cailloux revenir, puis Pli reconstitué avec ses jambes.

Limite : ces captures ont été lues à l'œil, sans référence d'origine. Aucune n'est une image de référence fournie par l'équipe.

## Ce qui n'a pas été vérifié

- Capture mobile de la version actuelle : l'ancienne capture 360 px ne correspond plus au code, elle a été retirée. Le test automatique mobile passe.
- Pieds isolés à un instant donné : aucune capture ciblée.
- Images de référence : aucune reçue (`references/` est vide).

## v0.12.0 (T-10, option A) : 3 décembre

| Vérification | Résultat |
| --- | --- |
| `npm test` (76 vérifications, `?morph=900` + partie « Signature » à 5,2 s) | 76 / 76 |
| `npm run test:repetition` (application React, serveur Vite) | 16 / 16 |
| Horloge virtuelle, vraie durée 5,2 s, 5 tailles en parallèle (1200, 1366, 1920, 390, 360) | aller ≈ 5,2 s, retour ≈ 5,1 s ; panneau 30 % / 26,9 % / 29,2 % ; 0 px² de texte caché par le panneau et par Pli sur ordinateur ; téléphone : modale dans l'écran, croix 44 px, Échap ferme, retour au papier ; aucune erreur JS |
| Planches des états papier et numérique (8 postures chacune) | aucun membre manquant ni déformé |

Limites : vérification faite par l'implémenteur ; la QA indépendante (ACCEPTANCE-CHECKLIST) et les tests humains (NVDA, testeurs non développeurs) restent à faire. Sur téléphone, la fenêtre modale recouvre une partie du formulaire tant qu'elle est ouverte (comportement attendu d'une modale ; la page reste utilisable après fermeture).
