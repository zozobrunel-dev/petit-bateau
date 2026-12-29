# Les Naufrageurs

Aventure de pirates en équipe, de 1 à 6 joueurs. Chaque portable montre le jeu à travers les yeux de son pirate. L'ordinateur fait tourner la partie et montre une carte au trésor à plat (pas de 3D).

- Port, puis 4 îles : à chaque île il faut couler les bateaux squelettes, puis ouvrir le coffre (un bonus). La dernière garde le trésor.
- Bateau selon l'équipage : `TAILLE` et `TYPES` dans `regles.js`.
- Le mode 2 contre 2 n'existe pas encore.

## Les fichiers

- `regles.js` : réglages, bateaux, vagues, collisions, îles, choix des tenues. Partagé par l'ordinateur et les portables.
- `simu.js` : la partie (vent, voiles, eau dans la cale, squelettes, boulets, étapes). `hote.js` : la carte sur l'ordinateur.
- `manette.js` : le portable (commandes, déplacement). `vue.js` : la caméra et le dessin de chaque image.
- `navire.js`, `iles.js`, `persos.js`, `mer.js`, `matieres.js`, `effets.js`, `sons.js` : tout est fabriqué par le code, aucune image ni aucun son à charger.
- `reseau.js`, `secours.js` : la connexion.

## Essayer et régler

- `?solo` : jouer seul, sans ordinateur. ZQSD, E pour agir, F pour le deuxième bouton, J pour frapper, X pour lâcher.
- `node outils/partie.cjs 4 3` : des robots à 4 jouent 3 parties, pour régler la difficulté (`flotte()` et `doux()` dans `simu.js`).
- Après un changement, augmenter `VERSION` et les `?v=` dans `index.html`.

Bibliothèques : three.js, PeerJS, qrcode-generator (licence MIT). Polices : Pirata One et Alegreya Sans (licence OFL).
