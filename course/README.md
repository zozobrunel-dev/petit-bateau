# Petits bolides

Courses de voitures télécommandées dans les pièces de la maison, pour 1 à 6 portables. L'ordinateur montre le circuit entier vu du dessus. Chacun scanne le QR code (ou tape le code), choisit la forme et la couleur de sa voiture, puis joystick ou portable penché. Sur le portable, on est derrière sa voiture.

- **Tournoi :** 4 courses de 4 tours (salon, cuisine, chambre, garage), avec des points. Les voitures de l'ordi complètent jusqu'à 6.
- **Chrono solo :** seul sur un circuit, contre le fantôme du record.

Les réglages (tours, points, vitesse, circuits) sont dans `regles.js`. Si on change un tracé ou un meuble (`monde.js`), il faut refabriquer les images `planN.webp` et `lumiereN.jpg` avec l'outil `cuit.mjs`.

Bibliothèques : three.js, PeerJS, qrcode-generator (licence MIT). Police : Barlow Condensed (licence OFL).
