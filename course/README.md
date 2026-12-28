# Petits bolides

Course de kartings télécommandés dans une maison, de 1 à 6 joueurs. L'ordinateur montre le circuit entier, chaque portable montre son karting de derrière.

- Tournoi : 4 courses de 4 tours, des points, des voitures de l'ordi pour être toujours 6. Chrono solo : contre la montre et le fantôme du record.
- Conduite : pouce gauche pour tourner, gaz et frein à droite. Frein + virage = drift ; un drift assez long donne un petit turbo. Les flèches bleues donnent un boost.
- Un seul karting, tout le reste se personnalise : carrosserie, jantes, vitres, motif et tag dessiné au doigt.

## Les fichiers

- `regles.js` : réglages, circuits, conduite, voitures de l'ordi, suivi des autres voitures.
- `matieres.js` : les images des objets, des sols et des pistes, dessinées par le navigateur.
- `voitures.js` : le karting en 3D. `monde.js` : les 4 pièces. `rendu.js` : les couleurs et l'ambiance de chaque pièce. `vue.js` : la caméra et les effets.
- `manette.js` : le portable. `hote.js` : l'ordinateur (images à plat, pas de 3D). `reseau.js`, `secours.js` : la connexion.

## Les images fabriquées à l'avance

La lumière est calculée une fois pour toutes, hors du jeu : `lumiereN.jpg` (sol et piste), `pointsN.webp` (décor), `planN.webp` (vue du dessus), `karting.png` (karting pour l'ordinateur).
**Après tout changement dans `monde.js`, `voitures.js`, `rendu.js` ou les circuits, il faut les refaire**, sinon la lumière du décor ne tombe plus sur les bons points (le jeu l'écrit dans la console). Puis augmenter `VERSION` et les `?v=` dans `index.html`.

Bibliothèques : three.js, PeerJS, qrcode-generator (licence MIT). Police : Barlow Condensed (licence OFL).

## Version 3
- La piste est plus large (`PISTE`, `BORD` dans `regles.js`). Si on touche à ces nombres, aux circuits ou au décor, il faut refabriquer `lumiereN.jpg`, `pointsN.webp`, `planN.webp` et `arriveeN.webp`.
- `creeChocs` (`regles.js`) repère les chocs. Chaque écran le fait pour lui : le portable montre l'explosion, l'ordinateur aussi.
- `arriveeN.webp` : le plan vu de près autour de la ligne, pour le ralenti de l'arrivée (`zoneArrivee`).
- Le tuto est dans `manette.js` (`LECONS`). Il s'ouvre une seule fois par portable, puis avec le bouton « Tuto ».
- Le bazar du salon est à la fin de `salon()` dans `monde.js` ; `BAZAR` contient les petits jouets semés par terre, toujours hors de la route.
- Les panneaux à flèches des virages (`panneaux` dans `monde.js`) se placent tout seuls d'après la courbure du circuit. Ils ne comptent pas dans la lumière calculée à l'avance.
