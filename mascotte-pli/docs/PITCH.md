# Pitch « Pli » : 30 secondes pour le jury

## Le texte (≈ 75 mots, 30 s à voix posée)

> En 1997, Clippy était un trombone qui tenait les pages : il parlait quand on ne lui demandait rien, et on a tous cherché comment le faire taire.
>
> Voici **Pli**. Pli n'est pas le trombone : c'est **la page elle-même**, le coin qu'on cornait dans les livres d'antan pour retrouver sa place.
>
> Il **attend que vous ayez fini de taper**, ne parle que si vous bloquez, dit **pourquoi** il intervient, et se tait **en un geste** : « Chut », ou Échap.
>
> Il aide, puis il se replie.

## Démonstration (60 s, si on a le temps)

Ordre conseillé, dans l'application du sujet national (ou `demo/index.html`) :

1. **Taper une erreur** (ex. e-mail sans « @ ») : Pli attend la fin de la frappe, marche jusqu'au champ, corne le champ et explique. Le curseur reste dans le champ.
2. **Cliquer « Pourquoi je dis ça ? »** : le vrai déclencheur s'affiche. → confiance calibrée.
3. **Corriger** : la bulle se replie seule.
4. **« Chut »** : Pli va s'adosser au bord, chapeau sur les yeux. Une nouvelle erreur → il ne dit rien.
5. **Cliquer sur Pli → « Me montrer une vidéo »** : la page devient écran, puis Échap la replie en papier.
6. **Montrer les mesures** (page « Défis » de la répétition ou `pli.stats()`) : conseils dits, suivis d'une action, refusés.

## Les phrases à retenir si le jury pose des questions

| Question probable | Réponse courte |
| --- | --- |
| « En quoi est-ce différent de Clippy ? » | Clippy interrompait ; Pli attend une pause clavier de 1,5 s, a un budget de 3 messages par session, et apprend : un conseil refusé deux fois ne revient plus. |
| « C'est un chatbot ? » | Non. Aucune saisie libre, aucune IA : des règles liées au contexte réel de l'écran. Chaque conseil propose un bouton qui fait la chose. |
| « Et l'accessibilité ? » | Bouton clavier (Alt+Maj+B), annonces polies au lecteur d'écran sans voler le focus, cibles ≥ 40 px, mouvement réduit respecté, aucune animation en boucle, contraste élevé, arabe en RTL. |
| « Pourquoi un coin de page ? » | Métaphore universelle de « garder sa place ». Pas de bouche, pas d'animal, pas de genre, pas de symbole religieux : il voyage entre cultures (FR, EN, AR). |
| « C'est original ? » | Nous avons vérifié les assistants Office, la liste des mascottes informatiques et le web : aucun coin de page corné. Notre première idée, un moniteur avec un visage, a été abandonnée parce qu'elle existait déjà (« Max », Office 98). |
| « Sur quoi vous appuyez-vous ? » | Horvitz 1999 (interrompre seulement si c'est utile), Adamczyk et Bailey 2004 (+43 % d'agacement au mauvais moment), Amershi et al. 2019 (18 règles d'interaction humain-IA). Voir `docs/RECHERCHE.md`. |

## Supports

- Planche des états : `docs/pli-etats.png` (8 postures ; régénérer depuis `demo/etats.html`).
- Démo autonome en un fichier : `pli-demo-autonome.html`.
- Le panneau « Coulisses » de la démo montre en direct ce que Pli perçoit et décide : à ouvrir pendant la démonstration.
