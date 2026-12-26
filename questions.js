/* LES QUESTIONS de culture générale : [question, la bonne réponse, trois mauvaises]. L'ordre des réponses est mélangé dans le jeu. */
const QUESTIONS=`Quelle est la capitale de l’Italie ?|Rome|Milan|Venise|Naples
Quelle est la capitale de l’Espagne ?|Madrid|Barcelone|Séville|Lisbonne
Quelle est la capitale de l’Allemagne ?|Berlin|Munich|Vienne|Hambourg
Quelle est la capitale du Japon ?|Tokyo|Kyoto|Pékin|Séoul
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Quelle est la capitale de l’Australie ?|Canberra|Sydney|Melbourne|Perth
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Madrid|Faro
Quelle est la capitale de la Grèce ?|Athènes|Rome|Sparte|Istanbul
Quel est le plus grand océan ?|Le Pacifique|L’Atlantique|L’océan Indien|L’Arctique
Quel est le plus grand pays du monde ?|La Russie|Le Canada|La Chine|Les États-Unis
Sur quel continent se trouve l’Égypte ?|L’Afrique|L’Asie|L’Europe|L’Amérique
Quel fleuve traverse Paris ?|La Seine|La Loire|Le Rhône|La Garonne
Quelle est la plus haute montagne du monde ?|L’Everest|Le mont Blanc|Le Kilimandjaro|Le K2
Quelle est la plus haute montagne de France ?|Le mont Blanc|Le Ventoux|Le Vignemale|Le puy de Dôme
Dans quel pays se trouve la tour de Pise ?|L’Italie|La France|L’Espagne|La Grèce
Dans quelle ville se trouve Big Ben ?|Londres|Paris|New York|Dublin
Dans quelle ville se trouve la statue de la Liberté ?|New York|Los Angeles|Miami|Chicago
Dans quel pays se trouve le Machu Picchu ?|Le Pérou|Le Mexique|Le Brésil|Le Chili
Dans quel pays se trouve le Taj Mahal ?|L’Inde|La Chine|La Turquie|L’Égypte
Quel pays a la forme d’une botte ?|L’Italie|La Grèce|Le Portugal|La Norvège
Quel est le plus grand désert chaud du monde ?|Le Sahara|Le Gobi|Le Kalahari|L’Atacama
Quelle langue parle-t-on au Brésil ?|Le portugais|L’espagnol|Le brésilien|Le français
Quelle est la monnaie du Japon ?|Le yen|Le yuan|Le dollar|Le won
Quelle mer borde Marseille ?|La Méditerranée|La Manche|La mer du Nord|L’Atlantique
De quelle couleur est la feuille du drapeau canadien ?|Rouge|Verte|Orange|Bleue
Quelle est la planète la plus proche du Soleil ?|Mercure|Vénus|Mars|La Terre
Quelle est la plus grande planète du système solaire ?|Jupiter|Saturne|Neptune|Mars
Quelle planète est surnommée la planète rouge ?|Mars|Vénus|Jupiter|Uranus
Combien de planètes compte le système solaire ?|8|7|9|10
Qui a marché le premier sur la Lune ?|Neil Armstrong|Youri Gagarine|Thomas Pesquet|Buzz Aldrin
En quelle année l’homme a-t-il marché sur la Lune ?|1969|1959|1979|1989
Le Soleil est…|une étoile|une planète|une comète|une lune
Combien de temps la Terre met-elle pour tourner autour du Soleil ?|1 an|1 mois|1 jour|10 ans
Quelle est la formule de l’eau ?|H2O|CO2|O2|NaCl
À quelle température l’eau bout-elle, au niveau de la mer ?|100 °C|50 °C|80 °C|150 °C
Quel gaz respirons-nous pour vivre ?|L’oxygène|L’hélium|Le méthane|L’hydrogène
Quel est l’organe qui pompe le sang ?|Le cœur|Le foie|Les poumons|L’estomac
Combien de dents a un adulte, dents de sagesse comprises ?|32|28|24|36
Quel est l’os le plus long du corps ?|Le fémur|Le tibia|L’humérus|Le radius
Combien de couleurs compte-t-on dans l’arc-en-ciel ?|7|5|6|9
Quelles couleurs mélanger pour faire du vert ?|Bleu et jaune|Rouge et bleu|Rouge et jaune|Bleu et blanc
Quelles couleurs mélanger pour faire de l’orange ?|Rouge et jaune|Rouge et bleu|Jaune et vert|Bleu et rose
Quel est le plus grand animal du monde ?|La baleine bleue|L’éléphant|La girafe|Le requin-baleine
Quel est l’animal terrestre le plus rapide ?|Le guépard|Le lion|Le cheval|L’antilope
Combien de pattes a une araignée ?|8|6|10|12
Combien de pattes a un insecte ?|6|8|4|10
Combien de bras a une pieuvre ?|8|6|10|12
Combien de cœurs a une pieuvre ?|3|1|2|8
Quel oiseau ne peut pas voler ?|L’autruche|Le canard|La mouette|Le hibou
Comment s’appelle le petit du cheval ?|Le poulain|Le veau|L’agneau|Le faon
Comment s’appelle la femelle du sanglier ?|La laie|La truie|La biche|La hase
Comment s’appelle le petit de la vache ?|Le veau|Le poulain|Le chevreau|Le marcassin
Le dauphin est…|un mammifère|un poisson|un reptile|un amphibien
Que mange le panda géant ?|Du bambou|Du poisson|Des fourmis|Du miel
Quel animal fait du miel ?|L’abeille|La guêpe|Le bourdon|L’ours
Que devient un têtard ?|Une grenouille|Un poisson|Un lézard|Une salamandre géante
Quel animal change de couleur pour se fondre dans le décor ?|Le caméléon|Le hérisson|Le koala|Le crocodile
Sur quel continent vivent les kangourous sauvages ?|L’Océanie|L’Afrique|L’Asie|L’Amérique
Où vivent les ours polaires ?|En Arctique|En Antarctique|En Australie|En Patagonie
Comment s’appelle la maison de l’escargot ?|La coquille|La carapace|Le terrier|La ruche
Avec quoi fait-on le chocolat ?|Des fèves de cacao|Des grains de café|Des noisettes|De la vanille
Avec quoi fait-on les frites ?|Des pommes de terre|Des carottes|Du maïs|Des navets
De quel pays vient la pizza ?|L’Italie|La France|Les États-Unis|L’Espagne
De quel pays viennent les sushis ?|Le Japon|La Chine|La Thaïlande|Le Vietnam
De quel fruit vient le pruneau ?|La prune|Le raisin|L’abricot|La figue
Quel est l’ingrédient principal du guacamole ?|L’avocat|Le concombre|Le petit pois|Le kiwi
Avec quoi fait-on la farine de la baguette ?|Du blé|Du riz|Du maïs|Des pommes de terre
Qui a peint la Joconde ?|Léonard de Vinci|Picasso|Van Gogh|Monet
Où peut-on voir la Joconde ?|Au Louvre|Au musée d’Orsay|À Versailles|À Rome
Qui a peint La Nuit étoilée ?|Van Gogh|Picasso|Monet|Dalí
Qui a écrit Les Misérables ?|Victor Hugo|Molière|Jules Verne|Émile Zola
Qui a écrit Le Petit Prince ?|Saint-Exupéry|Victor Hugo|La Fontaine|Jules Verne
Qui a écrit Vingt mille lieues sous les mers ?|Jules Verne|Victor Hugo|Alexandre Dumas|Molière
Qui a écrit Le Corbeau et le Renard en français ?|La Fontaine|Molière|Perrault|Racine
Quel est le meilleur ami d’Astérix ?|Obélix|Idéfix|Panoramix|Assurancetourix
Comment s’appelle le chien de Tintin ?|Milou|Idéfix|Rantanplan|Médor
Qui a créé Harry Potter ?|J. K. Rowling|Tolkien|Roald Dahl|Agatha Christie
Comment s’appelle le frère de Mario ?|Luigi|Wario|Yoshi|Toad
Quel Pokémon est jaune et lance des éclairs ?|Pikachu|Salamèche|Carapuce|Bulbizarre
Comment s’appelle le bonhomme de neige de La Reine des neiges ?|Olaf|Sven|Kristoff|Marcel
Quel poisson-clown se perd dans un film de Pixar ?|Nemo|Dory|Marin|Polochon
Qui était le premier empereur des Français ?|Napoléon Ier|Louis XIV|Charlemagne|Jules César
Quel roi était surnommé le Roi-Soleil ?|Louis XIV|Louis XVI|François Ier|Henri IV
En quelle année a commencé la Révolution française ?|1789|1515|1815|1914
Que fête-t-on en France le 14 juillet ?|La fête nationale|La victoire de 1945|Le Nouvel An|La musique
Quel président a une avenue et un aéroport à son nom à Paris ?|Charles de Gaulle|Jacques Chirac|François Mitterrand|Georges Pompidou
Qui a construit les pyramides de Gizeh ?|Les Égyptiens|Les Romains|Les Grecs|Les Vikings
Dans quel pays vivaient les samouraïs ?|Le Japon|La Chine|La Corée|L’Inde
En quelle année Christophe Colomb a-t-il atteint l’Amérique ?|1492|1392|1592|1789
Quel paquebot célèbre a heurté un iceberg en 1912 ?|Le Titanic|Le France|Le Normandie|Le Queen Mary
Combien de joueurs une équipe de foot a-t-elle sur le terrain ?|11|10|9|12
Combien d’anneaux a le drapeau olympique ?|5|4|6|7
Tous les combien ont lieu les Jeux olympiques d’été ?|4 ans|2 ans|3 ans|5 ans
Dans quel sport fait-on un smash et un revers ?|Le tennis|Le foot|Le rugby|La natation
Quel est le maillot du premier au Tour de France ?|Le jaune|Le vert|Le blanc|Le rouge
Quelle ville a accueilli les Jeux olympiques d’été de 2024 ?|Paris|Tokyo|Londres|Rio
Combien de cases a un échiquier ?|64|49|81|100
Combien de cordes a une guitare classique ?|6|4|5|8
Quel instrument a des touches noires et blanches ?|Le piano|Le violon|La flûte|La batterie
Combien de jours y a-t-il dans une année bissextile ?|366|365|364|367
Combien de minutes y a-t-il dans deux heures ?|120|100|90|200
Combien font 7 × 8 ?|56|54|48|64
Combien de côtés a un hexagone ?|6|5|7|8
Combien de zéros y a-t-il dans un million ?|6|5|7|9
Quel mois vient juste après juillet ?|Août|Juin|Septembre|Octobre
Quel mois a 28 ou 29 jours ?|Février|Janvier|Avril|Novembre
À gauche d’un bateau, quand on regarde vers l’avant, c’est…|bâbord|tribord|la poupe|la proue
Comment s’appelle l’avant d’un bateau ?|La proue|La poupe|La quille|Le mât
Quel instrument indique le nord ?|La boussole|Le baromètre|Le thermomètre|Le télescope
Quel drapeau hissaient les pirates ?|Le Jolly Roger|L’Union Jack|Le drapeau blanc|Le drapeau à damier`.split('\n').map(l=>l.split('|'));
/* une question pas encore vue sur cet ordinateur : {t, a (4 réponses mélangées), b (le numéro de la bonne)} */
function piocheQuestion(){let vues=[];try{vues=JSON.parse(localStorage.getItem('questions'))||[]}catch{}let l=QUESTIONS.map((_,i)=>i).filter(i=>!vues.includes(i));if(!l.length){l=QUESTIONS.map((_,i)=>i);vues=[]}
  const i=l[Math.random()*l.length|0],[t,...r]=QUESTIONS[i];try{localStorage.setItem('questions',JSON.stringify([...vues,i]))}catch{}const a=r.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);return{t,a,b:a.indexOf(r[0])}}
