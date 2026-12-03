# Pli : de la feuille à l'écran, par particules

**Vidéo :** `pli-particules.mp4` (1920×1080, 30 fps, 15,6 s). Elle est rendue image par image depuis
`pli-particules.html` (canvas 2D), avec le script `render.js`, puis encodée avec ffmpeg.
**Planche des images clés :** `storyboard.png`.

## Concept
Pli est un personnage de papier, le passé. Quand on lui demande une vidéo, sa feuille se défait en petits cailloux
irréguliers. Ces cailloux sont dorés au départ, puis deviennent cyan en vol. Ils volent vers l'espace vide de la page
et s'y rassemblent : d'abord le contour, puis l'intérieur. Ils forment alors une plaque électronique, le futur, qui
s'allume et lit la vidéo. Le mouvement est réversible : à la fin de la vidéo, la plaque se défait et les cailloux
reforment Pli debout dans son coin.

## Storyboard
| # | Temps | Ce qu'on voit | Effets et couleurs | Image finale |
|---|---|---|---|---|
| 1 | 0–1,4 s | Titre, puis la page apparaît. Pli (carte) en bas à droite propose « Voir la vidéo ». | Fondu du titre | Carte papier complète : casquette, mains, pieds |
| 2 | 1,5–2,3 s | Le curseur va sur le bouton et clique. | Halo vert au clic | Bouton enfoncé |
| 3 | 2,6–3,7 s | **Désintégration.** La carte, casquette, mains et pieds compris, devient une mosaïque de cailloux qui se détachent, **les bords d'abord**. | Couleur du papier → or `#E8B54A` | Plus aucune partie du personnage ne reste en place |
| 4 | 2,9–6,1 s | **Vol.** Les cailloux suivent des courbes douces et parallèles (un seul arc commun, avec une petite variation) vers l'espace vide. Ils tournent sur eux-mêmes et laissent une courte traînée. | Or → cyan `#35E3E0`, halo léger | Nuée cyan au-dessus du contenu, jamais dessus |
| 5 | 4,7–6,1 s | **Assemblage.** Les cailloux se posent sur la forme de l'écran (casquette et pieds compris) : **le contour d'abord**, puis le remplissage. | Petit éclat à l'arrivée | Rectangle de cailloux à la forme exacte de l'écran |
| 6 | 6,1–7,0 s | **Matérialisation.** La plaque noire `#0D1311` se révèle en anneau, du bord vers le centre. Les cailloux recouverts disparaissent. Les racines électroniques vertes `#3BE38A` poussent depuis les bords. | Racines lumineuses | Écran noir complet, racines vives |
| 7 | 7,0–11,2 s | **Allumage.** L'image s'ouvre façon tube cathodique, verticalement, en 0,35 s. La vidéo « Tester Linux en 3 étapes » est lue, et les racines restent à 30 %. | | Écran qui lit la vidéo |
| 8 | 11,3–14,1 s | **Retour.** L'image se referme en une ligne. Un trou s'ouvre du centre vers les bords et libère les cailloux, **le centre d'abord**. Ils rentrent en arc vers le coin et reforment Pli debout. | Cyan → or → couleur du papier | Pli debout dans son coin (forme d'origine) |
| 9 | 14,1–15,6 s | Pause sur la page normale. | | Fin |

Caméra fixe et frontale : c'est une interface, l'œil doit rester sur la page.

## Référence pour le développeur (à donner à Claude Code)
- Implémenter avec un `<canvas>` en surimpression `position:fixed; inset:0; pointer-events:none`, placé au-dessus de la page.
- Points de départ : dessiner la carte de Pli dans un canvas hors écran, ou rasteriser son SVG. Prendre un point tous les 7 px là où l'opacité est supérieure à 120, en gardant la couleur du pixel.
- Points d'arrivée : faire de même avec la forme de l'écran (cadre, casquette, pieds), un point tous les 12 px.
  La position de l'écran vient de `PliEcran.findFreeRect()` (module `pli-ecran.js`).
- Couplage : mettre les deux listes à la même longueur, puis trier chacune selon `0,55·x + 0,45·y`, normalisé dans sa boîte. Le i-ème point de départ va au i-ème point d'arrivée, ce qui donne un flux ordonné et non une explosion.
- Départ : `t = 2,9 + 0,8·(distance au bord normalisée)` (bords d'abord). Arrivée : `t = 4,7 + 1,4·(distance au bord de la cible)` (contour d'abord). Vol d'au moins 0,9 s.
- Trajectoire : courbe de Bézier cubique. Les points de contrôle sont décalés perpendiculairement au trajet (arc commun ≈ 170 px ± 35 %) et un peu vers le haut. Courbe d'accélération ease-in-out cubique.
- Caillou : polygone de 5 à 7 sommets, rayon de 2,6 à 5 px, rotation propre, grossit jusqu'à ×1,35 à mi-vol. Une courte traînée suit chaque caillou, et un caillou sur quatre porte un halo.
- Couleur : papier → or en 18 % du vol, puis or → cyan jusqu'à 85 % du vol. Au retour, l'inverse.
- Matérialisation : révéler la vraie fenêtre de `pli-ecran.js` avec un masque en anneau (`clip-path: inset(...)` animé de l'extérieur vers le centre), puis passer aux phases `veins` et `on` existantes.
- Retour : déclenché par la fin de la vidéo, × ou Échap. L'image se replie en ligne, la fenêtre est masquée du centre vers l'extérieur, les cailloux reforment Pli au repos, puis on appelle `onClose`.
- `prefers-reduced-motion` : pas de particules. On garde l'apparition directe actuelle.
- Performance : environ 4 700 particules sur ordinateur, à limiter à environ 1 500 sur mobile (pas d'échantillonnage plus large). Une seule boucle `requestAnimationFrame`, et le canvas est détruit à la fin.
