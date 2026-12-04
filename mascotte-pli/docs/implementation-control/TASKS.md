# TASKS : suivi des tâches

Statuts : `À FAIRE` · `EN COURS` · `ATTENTE VALIDATION` (spécification soumise, pas encore approuvée) · `FAIT` (implémenté et testé) · `VERIFIED` (revue QA indépendante passée) · `NOT VERIFIED` (non testable ici).

| ID | Tâche | Statut | Version | Référence |
| --- | --- | --- | --- | --- |
| T-00 | Système de contrôle (ce dossier) | FAIT | — | docs/implementation-control/ |
| T-01 | Mode papier par défaut : cliquer sur Pli ouvre le menu sans transformation | FAIT | 0.10.0 | REQUIREMENTS.md §T-01 |
| T-02 | Transformation en cailloux de lumière (papier ↔ écran), réservée aux contenus numériques | FAIT | 0.9.0 → 0.10.0 | REQUIREMENTS.md §T-02 |
| T-03 | Les membres (jambes, pieds, bras, mains, ombre) se transforment avec le reste | FAIT | 0.10.0 | REQUIREMENTS.md §T-03 |
| T-04 | Menu papier : écriture manuscrite et actions en texte à la main | ATTENTE VALIDATION | — | REQUIREMENTS.md §T-04 |
| T-05 | Tâche papier « Écrire un e-mail » (destinataire, objet, message) sans transformation | ATTENTE VALIDATION | — | REQUIREMENTS.md §T-05 |
| T-06 | Lecteur vidéo : lecture, pause, déplacement, contrôles | ATTENTE VALIDATION | — | REQUIREMENTS.md §T-06 |
| T-07 | Vérification NVDA (lecteur d'écran) | NOT VERIFIED | — | docs/TESTS-HUMAINS.md partie A |
| T-08 | Tests utilisateurs avec 2 ou 3 personnes non-développeuses | NOT VERIFIED | — | docs/TESTS-HUMAINS.md partie B |
| T-09 | Répétition orale du pitch (30 s) | NOT VERIFIED | — | docs/PITCH.md |

## Notes

- T-01 à T-03 sont implémentées et couvertes par les tests automatiques (72 + 16). Elles ne sont **pas encore VERIFIED** : il manque la revue QA indépendante (voir ACCEPTANCE-CHECKLIST.md) et la vérification des images de référence fournies par l'équipe, qui n'existent pas encore dans `references/`.
- T-04 à T-06 sont décrites dans le brief collé le 3 décembre ; aucune n'est implémentée. Elles attendent votre validation de REQUIREMENTS.md.


## Ajout : T-07 (la transformation telle que filmée)

| T-07 | Transformation conforme à la vidéo de référence (écran libre, nuée dense, matérialisation, tube cathodique, retour en ligne) | FAIT (partiel) | 0.11.0 | REQUIREMENTS.md §T-07 ; references/ ; BUG-LOG.md BUG-009 à BUG-019 |

## Ajout : T-10 (identité visuelle papier / numérique)

| T-10 | Refonte visuelle de Pli : mode papier monochrome, mode numérique « petit appareil noir », menu écrit à la main (absorbe T-04) | IMPLÉMENTÉ (tests automatiques verts) — QA indépendante à faire | v0.12.0 | REQUIREMENTS.md §T-10 ; proposals/T-10-identite-visuelle.html ; TEST-REPORT.md (v0.12.0) |

Remarque : l'identifiant T-07 est utilisé deux fois (NVDA dans le tableau principal, transformation filmée dans l'ajout). À renommer lors de la prochaine mise à jour : NVDA → T-07a ou un nouvel identifiant.
