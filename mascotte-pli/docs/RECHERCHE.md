# Synthèse de la recherche : pourquoi Pli est conçu ainsi

Rapport complet (avec résumé en arabe) : Claude Doc « Mascotte d'antan — Rapport de recherche et concept », https://claude.ai/artifact/MV89Q2oZARCg5uGzymAUt6

## Pourquoi Clippy a échoué

Clippy (Office 97 à 2003) interrompait au mauvais moment, devinait mal et ne savait pas se taire. Il a été désactivé par défaut dans Office XP, puis retiré en 2007. La leçon : **l'échec venait du comportement, pas du dessin**. Un assistant proactif mais bien chronométré est bien accueilli (Xiao et al. 2003).

## Constats et conséquences

| Domaine | Constat | Source | Conséquence pour Pli |
| --- | --- | --- | --- |
| Interruptions | Au hasard plutôt qu'entre deux sous-tâches : +43 % d'agacement, +20 % de frustration, −27 % de respect perçu | [Adamczyk & Bailey, CHI 2004](https://hci.rwth-aachen.de/materials/conferences/CHI2004/1p271.pdf) | Attendre une pause clavier |
| Interruptions | Interrompu, on va plus vite mais le stress passe de 6,9 à 9,5 sur 20 | [Mark, Gudith & Klocke, CHI 2008](https://interruptions.net/literature/Mark-CHI08.pdf) | Budget de messages par session |
| Proactivité | Proactif, pertinent et bien chronométré = bien accueilli | [Xiao, Catrambone & Stasko 2003](https://faculty.cc.gatech.edu/~stasko/papers/interact03.pdf) | Proactif seulement sur un blocage réel |
| Humain-IA | 18 règles : moment selon le contexte (G3), renvoi facile (G8), expliquer pourquoi (G11), apprendre (G13), contrôles globaux (G17) | [Amershi et al., CHI 2019](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/) | « Chut », « Pourquoi », « Pas utile », réglages |
| Initiative mixte | Tenir compte de l'incertitude ; réduire l'aide quand on doute | [Horvitz, CHI 1999](https://erichorvitz.com/chi99horvitz.pdf) | Signal discret si doute, parole si certitude |
| Anthropomorphisme | On prête vite des intentions aux objets | [Epley, Waytz & Cacioppo 2007](https://www.kellogg.northwestern.edu/academics-research/research/detail/2007/on-seeing-human-a-three-factor-theory-of-anthropomorphism/) | Deux yeux suffisent |
| Acteurs sociaux | On applique la politesse aux ordinateurs | [Nass & Moon 2000](https://en.wikipedia.org/wiki/Computers_are_social_actors) | Pli est poli, ne coupe pas la parole |
| Attentes | Un look humain + peu de réactivité = plus de déception | [Go & Sundar 2019](https://www.psu.edu/news/research/story/adding-human-touch-unchatty-chatbots-may-lead-bigger-letdown) | Apparence modeste |
| Vallée de l'étrange | Viser un personnage peu humain | [Mori, trad. 2012](https://spectrum.ieee.org/the-uncanny-valley) | Objet stylisé |
| Effet persona | Un personnage améliore la perception, même muet | [Lester et al., CHI 1997](https://chi1997.acm.org/proceedings/paper/jl.html) | Présence calme |
| Effet persona | Effet faible sur l'apprentissage (g = 0,19) ; texte (0,51) > narration (0,12) | [Schroeder et al. 2013](https://scispace.com/pdf/how-effective-are-pedagogical-agents-for-learning-a-meta-2n59ehsrg9.pdf) | Messages écrits et courts |
| Charge cognitive | Attention partagée, redondance et informations éphémères alourdissent | [Sweller et al. 2019](https://link.springer.com/article/10.1007/s10648-019-09465-5) | Une idée par message, pas de disparition automatique |
| Kawaii | Le mignon rend plus attentif et soigneux | [Nittono et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3458879) | Formes douces, ton adulte |
| Relation | Un agent relationnel est plus apprécié et cru (4 semaines) | [Bickmore & Picard 2005](https://www.media.mit.edu/publications/establishing-and-maintaining-long-term-human-computer-relationships) | Mémoire des refus, reprise de l'étape |
| Confiance | La confiance doit correspondre aux capacités réelles | [Lee & See 2004](https://csel.eng.ohio-state.edu/productions/intel/research/trust/Lee%20%26%20See%20Trust%20Review.pdf) | Dire pourquoi, admettre ses limites |
| Genre | Les assistants féminins par défaut renforcent les stéréotypes | [UNESCO 2019](https://news.un.org/en/node/1038691) | Sans genre |
| Cultures | Éviter mains, gestes, symboles religieux | [Microsoft Globalization](https://learn.microsoft.com/en-us/globalization/localizability/images-and-icons) | Pas d'animal ; RTL arabe. Bras ajoutés le 2 décembre (choix d'équipe) avec mains rondes **sans doigts** : aucun geste culturellement chargé |
| Accessibilité | Un mouvement de plus de 5 s doit pouvoir être arrêté | [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) | Animations brèves |
| Accessibilité | Le mouvement doit pouvoir être désactivé | [WCAG 2.3.3](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions) | `prefers-reduced-motion` |

## Familles de personnages comparées

| Famille | Déjà vue ? | Verdict |
| --- | --- | --- |
| Coin de page corné (Pli) | Aucune mascotte connue | **Retenu** |
| Moniteur rétro avec yeux | Max (Office 98), Happy Mac | Écarté |
| Forme abstraite | The Dot (Office 97), fée lumineuse type Navi | Écarté |
| Animal | Très courant ; connotations selon les cultures | Écarté |
| Petit robot | Android, .NET, F1 (Office) | Écarté |
| Avatar humain | Promet trop, genre et origine | Écarté |

Sources de la vérification d'originalité : [assistants Office](https://en.wikipedia.org/wiki/Office_Assistant), [liste des mascottes informatiques](https://en.wikipedia.org/wiki/List_of_computing_mascots). Ce n'est pas une recherche juridique : il faut vérifier le nom auprès de l'INPI avant toute diffusion publique.

## Limites

Les études portent surtout sur l'apprentissage et le bureau, avec des échantillons de 100 à 150 personnes, surtout occidentales ou japonaises. Il faut tester Pli avec de vrais utilisateurs.
