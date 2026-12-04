# L'Archipel — prototype web (SAÉ 5, BUT 3 MMI)

## Contexte
Jeu de société coopératif augmenté, 2 à 4 joueurs, environ 40 minutes. Plateau physique : 4 îles autour d'un phare imprimé en 3D avec une vraie ampoule. Chaque joueur utilise son téléphone comme « longue-vue magique » pour explorer le décor de son île. Les indices de chaque joueur sont cachés chez les autres : il faut se parler, sans jamais montrer son écran.

Règle de la consigne : le virtuel sert le physique, et pas l'inverse.

Ce dépôt contient un **prototype web** pour la présentation. La version finale de l'appli sera faite sous Unity (C#). Le site officiel sera en React + Adonis + Inertia.

## Préférences de code
- Pas de commentaires dans le code.
- Interface sobre et propre, textes en français.
- Pas de serveur : tout tourne côté client, l'état est sauvegardé dans le localStorage avec un try/catch.

## Objectif principal : une table de jeu en 3D interactive
Le prototype doit ressembler à une table de jeu virtuelle comme Screentop.gg, mais **en 3D** : on voit le plateau comme sur une vraie table, et on manipule les éléments à la souris ou au doigt.

### Stack
- Vite + React + TypeScript
- `three` + `@react-three/fiber` + `@react-three/drei` pour la 3D
- `@react-three/rapier` (optionnel) pour la physique du dé
- `zustand` pour l'état du jeu

### La scène 3D
- **Table** en bois, caméra orbitale (`OrbitControls` : rotation, zoom, limites pour ne pas passer sous la table) et bouton « vue du dessus ».
- **Plateau** : 4 îles plates de couleur (jaune Forges, rouge Failles, vert Citadelle, bleu Observatoire) autour du Quai central, chacune avec ses cases (Case 1, Case 2, Case 3, bord du pont) et un pont vers le Quai.
- **Phare** au centre : modèle 3D simple (tour, bandes rouges, lanterne) avec une vraie `PointLight` dont l'intensité baisse quand la brume monte. Il clignote en cas de fausse carte et s'éteint en cas de défaite.
- **Figurines** : 4 pions de couleur, à **glisser-déposer** sur les cases (accrochage automatique à la case la plus proche).
- **Jetons Brume** : disques gris qu'on prend dans une réserve et qu'on pose ou retire sur les cases, avec un effet de brouillard léger sur les cases couvertes.
- **Fragments de lentille** : 4 tuiles à encastrer dans les 4 encoches au pied du phare.
- **Cartes vérité** : 12 cartes 3D (dos de couleur commun, recto avec la citation). Un clic les retourne, on peut les déplacer et les distribuer devant chaque joueur.
- **Dé** : un dé 3D qu'on lance d'un clic (animation ou physique), avec le résultat affiché.

### Interface autour de la scène (HUD)
- Chronomètre, compteur de brume, étape en cours (1 à 4).
- Boutons « Tour de l'Ombre » et « Événement du dé » (voir plus bas).
- Panneau **« Longue-vue »** : on choisit un héros et un panneau façon écran de téléphone s'ouvre par-dessus la table, avec l'énigme de l'étape et les indices de son île. Pour la démo à un seul écran, on passe d'un héros à l'autre.

### Plus tard (si le temps le permet)
- Synchronisation multijoueur en temps réel (par exemple Socket.io ou Liveblocks) pour jouer chacun depuis son ordinateur.
- Ouvrir la longue-vue d'un héros sur un vrai téléphone via un lien `#ignis`, `#vespera`, etc.

## Logique de jeu à reprendre dans le HUD et la longue-vue

- **Phare** (dans le HUD de la scène 3D)
  - chronomètre (40 min par défaut), démarrer / pause / réinitialiser ;
  - compteur de jetons Brume (−/+) et dessin du phare dont la lumière baisse quand la brume monte ;
  - étape en cours (1 à 4) ;
  - bouton « Tour de l'Ombre » : on lance un dé (1-3 : 1 brume, 4-5 : 2 brumes, 6 : 3 brumes) et l'appli tire au hasard les lieux où tombe la brume ;
  - bouton « Événement du dé » : pair = bonus, impair = malus, tirés dans les listes ci-dessous ; les effets de chrono et de brume s'appliquent automatiquement ;
  - victoire (le phare passe en pleine lumière) et défaite automatique (chrono à zéro, ou brume au maximum).
- `#ignis`, `#vespera`, `#aria`, `#sombrelune` : **longue-vue d'un héros**, sur le téléphone de chaque joueur
  - sélecteur d'étape (1 à 4) ; l'équipe avance ensemble ;
  - « Ton énigme » : l'interaction de l'étape ;
  - « Ce que tu vois sur ton île » : les indices destinés aux autres joueurs ;
  - à l'étape 2 : les cartes vérité que le joueur a en main, à lire à voix haute.

Dans un navigateur, l'accéléromètre, le gyroscope et le scan de QR code sont **simulés** (curseur, glisser du doigt, boutons, saisie de la lettre de la carte). Ils seront réels dans la version Unity.

## Les héros
| Héros | Île | Couleur | Pouvoir |
| --- | --- | --- | --- |
| Ignis, le Sapeur Bricoleur | Les Forges | Jaune | Système D : force les accès bloqués |
| Vespera, la Diablesse Alchimiste | Les Failles | Rouge | Infusion corrosive : dissout les verrous |
| Aria, la Sentinelle d'Opale | La Citadelle | Vert | Rigueur tactique : repère les failles des énigmes |
| Sombrelune, le Mage Masqué | L'Observatoire | Bleu | Vision astrale : lit les traces invisibles |

## Les 16 énigmes
Source : document « Énigmes » de l'équipe. Les valeurs marquées *(proposition)* sont des solutions inventées pour le prototype, à valider par l'équipe.

### Étape 1 — Réveiller son poste
- **Ignis :** 3 vannes (rouge, bleue, verte) à régler de 1 à 6. Indices : le thermomètre de Vespera donne le rouge, le cadran d'Aria le bleu, le bassin de Sombrelune le vert. *(proposition : rouge 3, bleu 5, vert 4)*
- **Vespera :** ajouter 3 ingrédients dans le bon ordre, téléphone à plat. Indices : minerai ① chez Ignis, fleur ② chez Aria, poussière d'étoile ③ chez Sombrelune.
- **Aria :** code à 3 symboles sur la balance. Indices : enclume chez Ignis, fiole chez Vespera, croissant de lune chez Sombrelune. *(proposition : ordre Forges, Failles, Observatoire)*
- **Sombrelune :** diriger un faisceau dans le noir pour capter 3 astres. Indices : les fenêtres des alliés montrent direction et forme. *(proposition : triangle au Nord-Ouest chez Ignis, croix à l'Est chez Vespera, arc au Sud chez Aria)*

### Étape 2 — La cicatrice du passé (cartes vérité)
Chaque héros voit une phrase corrompue. Ses 3 coéquipiers ont chacun une carte de sa couleur (1 vraie, 2 fausses) et la lui lisent à voix haute. Une erreur ajoute 1 jeton Brume sur le Quai du Phare.

| Héros | Phrase corrompue | Vraie carte | Mot de lumière |
| --- | --- | --- | --- |
| Ignis (jaune) | « Celui qui ne peut lever l'épée est condamné à la faiblesse et à la honte. » | B : « Le vrai courage n'est pas dans la force du bras, mais dans l'ingéniosité de celui qui bâtit pour les autres. » | COURAGE |
| Vespera (rouge) | « Des mains des bannis ne coule qu'un poison qui ronge ceux qui l'approchent. » | A : « Toute substance dangereuse devient un remède dès lors qu'elle est dosée avec soin et partagée. » | REMÈDE |
| Aria (vert) | « La grandeur des tours d'opale se bâtit sur l'égoïsme et le silence des puissants. » | C : « La vraie justice ne protège pas les privilèges : elle ouvre les coffres et choisit le partage. » | PARTAGE (voir incohérences) |
| Sombrelune (bleu) | « Ce que les yeux ne peuvent supporter doit être enfermé à jamais dans l'oubli. » | B : « Nulle lumière ne peut renaître sans affronter la mémoire de ce que nous avons été ensemble. » | MÉMOIRE |

Fausses cartes :
- **Jaune A :** « Seul le fer forgé dans le feu et la colère rend un guerrier invulnérable. »
- **Jaune C :** « Quand la lame se brise, il ne reste plus qu'à fuir dans l'ombre. »
- **Rouge B :** « La connaissance des abysses n'appartient qu'à ceux qui osent sacrifier le reste du monde. »
- **Rouge C :** « Mieux vaut enfermer ses secrets sous terre que de risquer une nouvelle erreur. »
- **Vert A :** « L'ordre de la Citadelle exige que chacun reste à sa place et protège les siens avant tout. »
- **Vert B :** « Une loi gravée dans le marbre ne doit jamais plier, même face à la détresse. »
- **Bleu A :** « Derrière le masque, le silence protège l'esprit de la folie du monde. »
- **Bleu C :** « Les astres tracent un destin figé que nul mortel ne devrait chercher à voir. »

### Étape 3 — Le pont asymétrique
- **Ignis :** placer 3 engrenages sur 3 axes parmi 6, puis actionner le levier. *(proposition : haut = carré en cuivre (indice chez Vespera), milieu = étoile en acier (Aria), bas = rond en laiton (Sombrelune))*
- **Vespera :** toucher 4 cristaux dans un ordre de couleurs. *(proposition : vert (Ignis), bleu puis rouge (Aria), jaune en dernier (Sombrelune))*
- **Aria :** traverser une grille de 3 colonnes × 4 lignes sans marcher sur une dalle fragile. *(proposition : début = 2 dalles à droite (Ignis), milieu = 2 dalles au centre (Vespera), fin = à gauche jusqu'au bout (Sombrelune))*
- **Sombrelune :** relier 6 étoiles dans l'ordre chronologique. *(proposition : Premier feu, Ère des Forges, Ère des Failles, Ère de la Citadelle, Ère de l'Observatoire, Allumage du Phare)*

### Étape 4 — L'offrande à la lanterne
- **Ignis :** verrouiller 3 anneaux concentriques. *(proposition : extérieur = flamme (Vespera), milieu = opale (Aria), intérieur = lune (Sombrelune))*
- **Vespera :** tenir le téléphone incliné dans la bonne zone pendant 10 secondes. *(proposition : entre 30° et 45°)*
- **Aria :** orienter 3 miroirs. *(proposition : miroir 1 Nord-Est (Ignis), miroir 2 Sud (Vespera), miroir 3 Ouest (Sombrelune))*
- **Sombrelune (verrou final) :** saisir les 3 mots de lumière dictés par les alliés, puis la séquence de 4 symboles des fragments autour du phare. *(proposition : Nord engrenage, Est goutte, Sud opale, Ouest lune)*
- Validation finale : le Grand Phare s'allume.

## Bonus (dé pair)
1. **Sablier béni :** ajouter 2 minutes au chronomètre.
2. **Cristal de lumière :** retirer immédiatement 2 jetons brume d'un lieu au choix.
3. **Boussole enchantée :** révéler un indice supplémentaire sur l'emplacement d'un fragment.
4. **Bouclier protecteur :** aucun jeton brume ne peut tomber sur une île choisie pendant un tour de l'Ombre.
5. **Savoir oublié :** consulter une carte vérité supplémentaire ou écarter une fausse réponse.
6. **Le pont des anciens :** un pont effondré est réparé pour toute la partie.

## Malus (dé impair)
1. **Temps corrompu :** retirer 2 minutes au chronomètre.
2. **Brume envahissante :** ajouter immédiatement 2 jetons brume sur le plateau.
3. **Pont effondré :** un pont est bloqué pendant un tour (Ignis peut le réparer).
4. **Faux présage :** le prochain joueur qui choisit une carte vérité reçoit un indice trompeur.
5. **La tempête des âmes :** chaque joueur recule d'un lieu sur son île.
6. **L'illusion de l'Ombre :** la prochaine exploration du joueur ne révèle aucun indice.

## Incohérences repérées dans les documents de l'équipe
- **Mot de lumière d'Aria :** le document « Histoire » dit « Égoïsme → Partage », mais l'étape 4 du document « Énigmes » demande « COURAGE, REMÈDE, JUSTICE ». Il faut en choisir un seul.
- **Le phare au départ :** l'histoire dit que le phare est éteint au début, alors que l'équipe avait décidé qu'il était allumé et s'éteignait en cas de défaite. Choisir une version.
- **Le Quai :** l'étape 3 dit qu'on « prend sa tuile fragment » sur le Quai, mais rien n'explique d'où viennent les fragments. À préciser.

## Ordre de développement conseillé
1. Projet Vite + React + R3F : table, caméra orbitale, plateau avec les 4 îles, le Quai et le phare éclairé.
2. Figurines déplaçables avec accrochage aux cases, jetons brume à poser et retirer.
3. HUD : chrono, compteur de brume relié à la lumière du phare, étapes, dé 3D, Tour de l'Ombre, bonus et malus.
4. Cartes vérité 3D (retournables, déplaçables) et fragments à encastrer.
5. Panneau Longue-vue avec les énigmes des étapes 1 et 2, puis 3 et 4.
6. Finitions : textures et visuels de l'équipe, sons, écran de victoire et de défaite.
