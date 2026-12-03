# ACCEPTANCE-CHECKLIST : critères vérifiables

Légende : `PASS` (vérifié, avec la preuve dans TEST-REPORT.md) · `FAIL` · `NOT VERIFIED` (non testé, raison indiquée).

Une tâche n'est `VERIFIED` que si tous ses critères obligatoires sont `PASS`, si la revue QA indépendante est faite, et si aucun défaut critique n'est ouvert.

---

## T-01 : mode papier par défaut

| # | Critère | Preuve | Résultat |
| --- | --- | --- | --- |
| 1.1 | Clic sur Pli ouvre le menu sur papier | e2e « ouvrir Pli : le menu s'ouvre sur papier » | PASS |
| 1.2 | Aucune particule ni `.pli-morph` à l'ouverture du menu | même test (`layers === 0`) | PASS |
| 1.3 | Contenu papier (étapes) : pas de transformation | e2e « un contenu sur papier ne transforme pas Pli » | PASS |
| 1.4 | Vidéo : transformation déclenchée | e2e « une vidéo fait défaire Pli en cailloux » | PASS |
| 1.5 | Contenu handwritten (écriture manuscrite) | — | NOT VERIFIED (T-04 non validée) |
| 1.6 | Revue visuelle du menu papier par capture d'écran | Aucune capture de référence | NOT VERIFIED |

## T-02 : cailloux de lumière

| # | Critère | Preuve | Résultat |
| --- | --- | --- | --- |
| 2.1 | Un seul canevas, plusieurs centaines de cailloux | e2e : `layers === 1`, `n ≥ 250`, `dust ≥ 150` | PASS |
| 2.2 | Cailloux visibles et de formes irrégulières | Captures `in-1800.png` (lecture visuelle, pas de comparaison à une référence) | PASS (visuel, à confirmer par un tiers) |
| 2.3 | Trajet : flux courbe de l'ambre au cyan | Captures in-0900 à in-2300 | PASS (visuel) |
| 2.4 | Le petit écran se construit à la taille de Pli | Captures in-3800 à in-4800 | PASS (visuel) |
| 2.5 | Aller et retour symétriques | e2e : fermeture, `rebuilt.body === '1'` | PASS (automatique) ; symétrie visuelle vue sur out-0900 à out-5500 |
| 2.6 | Fermer en route : demi-tour depuis le point atteint | e2e « fermer en route » (back entre 1,2 et 3,6 s) | PASS |
| 2.7 | Un seul clic en transformation ignoré | e2e « un clic de plus est ignoré » | PASS |
| 2.8 | Mouvement réduit : pas de particules | e2e « mouvement réduit » | PASS |
| 2.9 | Mobile 360 px : particules dans l'écran, pas de défilement horizontal | e2e « mobile » | PASS |
| 2.10 | Aucune boucle d'animation | e2e « aucune animation infinie » | PASS |
| 2.11 | Pas de dépendance ajoutée | `package.json` inchangé en dépendances | PASS |
| 2.12 | Revue QA indépendante | — | NOT VERIFIED |

## T-03 : membres inclus

| # | Critère | Preuve | Résultat |
| --- | --- | --- | --- |
| 3.1 | Jambes et pieds disparaissent de leur place pendant le vol | e2e « en vol » (`flight.legs < 0.05`) | PASS |
| 3.2 | Bras et mains participent | Échantillons `LIMB` ; code vérifié | PASS (automatique) ; visuel non isolé |
| 3.3 | Ombre disparaît | `setBody` inclut `.pli-shadow` | PASS (code) ; visuel non isolé |
| 3.4 | Au retour, jambes et pieds reviennent à leur place | e2e « rebuilt.legs === '1' » | PASS |
| 3.5 | Aucun membre en place en cours de transformation (capture à plusieurs instants) | Captures in-0150 à in-1300 : jambes visibles puis absentes | PASS (visuel partiel, pas de capture isolée des pieds) |
| 3.6 | Pli à l'écran ouvert : jambes restent à voir (comportement voulu) | e2e « legs === '1' » à l'ouverture | PASS |

---

## Critères généraux (toutes tâches)

| # | Critère | Résultat |
| --- | --- | --- |
| G.1 | `npm test` : 72 vérifications passent | PASS (exécuté le 3 décembre) |
| G.2 | `npm run test:repetition` : 16 vérifications passent | PASS (exécuté le 3 décembre) |
| G.3 | Aucune erreur JavaScript dans la console (démo) | PASS (contrôle `pageerror` dans les scripts de capture) |
| G.4 | Bureau et mobile vérifiés | PASS pour la transformation (captures 1000×700 et 360×640) |
| G.5 | Revue QA indépendante | NOT VERIFIED |
| G.6 | Application React réelle : transformation dans `/repetition.html` | NOT VERIFIED (le composant est chargé, mais aucune capture de la transformation dans l'application) |

---

## T-04, T-05, T-06 : en attente

Critères à écrire après validation de REQUIREMENTS.md. Aucun résultat n'est enregistré pour ces tâches.


---

## T-07 : la transformation telle que filmée (version 0.11.0, partiel)

Résultats après la version 0.11.0. « PASS (code) » : vérifié par lecture du code ou par un test automatique, sans comparaison visuelle. « PARTIAL » : implémenté, avec un écart listé dans BUG-LOG.md.

| # | Critère | Référence | Résultat |
| --- | --- | --- | --- |
| 7.1 | Désintégration visible entre 2,8 et 3,3 s, bords d'abord | vidéo 2,8–3,3 s | NOT VERIFIED (calage temporel non fait, BUG-019) |
| 7.2 | Nuée dense de 4 700 cailloux (ordinateur) | storyboard ; vidéo 4,0 s | PASS (compte : e2e « 4 700 cailloux »). Aspect visuel : `t07-v0.11-in-1500.png`, proche de la référence |
| 7.3 | Trajet vers la zone libre à droite | vidéo 4,0–5,0 s | PASS (visuel : `in-2500.png`, la nuée arrive sur la zone libre) |
| 7.4 | Assemblage : contour d'abord, puis remplissage | vidéo 4,9–6,0 s | PARTIAL (contour prévu, `ta` 0,46–0,56 ; pas de capture isolée) |
| 7.5 | Écran libre, sans attache à Pli, à la taille de la place vide (≤ 40 % de la largeur) | vidéo 7,0 s, puis décision du 3 décembre | PASS (e2e « écran libre » : largeur 0,15–0,45, recouvrement = 0) |
| 7.6 | Plaque `#0D1311` avec pistes `#3BE38A` depuis les bords | vidéo 6,3–6,7 s | PARTIAL (`in-4200.png`, `in-4600.png` ; pistes non partant toutes des bords) |
| 7.7 | Allumage vertical, sans fondu | vidéo 7,0 s | PARTIAL (`crtAnim` implémenté ; pas de capture isolée de l'ouverture) |
| 7.8 | Casquette au-dessus de l'écran, pieds sous le bord bas, plus de jambes à la place d'origine | vidéo 6,3–10 s | PARTIAL (jambes retirées de la page, BUG-021 ; positions de la casquette et des pieds différentes de la référence, BUG-014) |
| 7.9 | Aucun texte de la page masqué par l'écran, la casquette ou les pieds (décision de l'utilisateur) | décision du 3 décembre | PASS sur ordinateur (e2e, recouvrement = 0 ; captures 1920 et 1366) ; FAIL sur téléphone 390 px (BUG-020) |
| 7.10 | Retour : fermeture en ligne, trou du centre, cailloux rentrent vers Pli | vidéo 11,3–14,0 s | PARTIAL (fermeture en ligne ; pas de trou ; BUG-016) |
| 7.11 | Pli au repos à sa place d'origine, avec sa casquette | vidéo 14,6 s | PASS (automatique : e2e « rebuilt.legs === 1 » et retour du corps) |
| 7.12 | Couleurs or `#E8B54A`, cyan `#35E3E0`, plaque `#0D1311`, pistes `#3BE38A` | storyboard | PASS (code : `RAMP`, `GREEN`, couleur de la plaque par défaut à vérifier dans le thème) |
| 7.13 | Mouvement réduit : pas de particules | storyboard | PASS (e2e « mouvement réduit ») |
| 7.14 | Mobile : environ 1 500 cailloux, rien hors de l'écran | storyboard | PASS (automatique : e2e « mobile » avec n entre 1 400 et 2 000 ; pas de référence visuelle mobile) |
| 7.15 | Aucune dépendance ajoutée | — | PASS |

### Vérifications générales de la version 0.11.0

| # | Critère | Résultat |
| --- | --- | --- |
| G.1 | `npm test` : 73 vérifications | PASS (3 décembre, voir TEST-REPORT.md) |
| G.2 | `npm run test:repetition` : 16 vérifications | PASS (3 décembre) |
| G.3 | Aucune erreur JavaScript pendant la transformation | PASS (captures de `cap2.js` : `erreurs JS : []`) |
| G.4 | Bureau 1920 × 1080 vérifié par capture | PASS pour la transformation (`evidence/t07-v0.11-*.png`) ; mobile vérifié seulement par test automatique |
| G.5 | Revue QA indépendante | NOT VERIFIED |
| G.6 | Transformation visible dans `/repetition.html` | NOT VERIFIED (la suite React passe, mais aucune capture de la transformation dans l'application) |
