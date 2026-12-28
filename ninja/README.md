# Kawarimi

Combat de ninjas en 1 contre 1, au meilleur des 3 manches. Manettes Xbox et Switch, clavier, ou portable avec le QR code. À deux, ou seul contre l'ordi (3 niveaux) et en entraînement.

- **Hayate** : rapide, deux kunais. **Tetsu** : lourd, une faucille et une boule à chaîne.
- Parade : lever la garde juste avant le coup. Bûche : appuyer sur Esquive pendant qu'on se fait frapper (1 barre). Ultime : 3 barres.

| | Rapide | Fort | Technique | Saut | Garde | Esquive | Ultime | Pause |
|---|---|---|---|---|---|---|---|---|
| Xbox | X | Y | B | A | RB, LT | RT | LB | Start |
| Switch | Y | X | A | B | R, ZL | ZR | L | + |
| Clavier | J | K | L | Espace | I, Maj | U | O | Échap |

Haut, bas ou avant avec Fort et Technique donne d'autres coups ; la pause les montre tous.

## Les fichiers

- `persos.js` : ce que fait chaque coup (vitesse, portée, dégâts). C'est ici qu'on règle. `regles.js` : le combat, sans image. `ia.js` : l'ordi.
- `formes.js` : le style manga (couleurs à plat, trait d'encre). `corps.js` : les ninjas. `postures.js` : leurs poses. `scene.js` : décor, heures, caméra. `effets.js` : étoiles, fumée, bûche, mots.
- `entrees.js` : manettes, clavier, portables. `sons.js`. `hote.js` : l'accueil, les manches, l'affichage.
- `manette.js` : le portable. `reseau.js`, `secours.js` : la connexion. `index.html` : augmenter `VERSION` et les `?v=` à chaque mise à jour.

## Licences

three.js, PeerJS, qrcode-generator (MIT). Polices Dela Gothic One et Zen Kaku Gothic New (OFL). Sons CC0.
