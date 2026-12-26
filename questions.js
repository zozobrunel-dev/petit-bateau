/* LES QUESTIONS de culture générale, rigolotes mais vraies : [question, la bonne réponse, trois mauvaises]. L'ordre des réponses est mélangé dans le jeu. */
const QUESTIONS=`Quel animal fait des crottes en forme de cube ?|Le wombat|Le koala|Le paresseux|Le hérisson
Où sont les oreilles du grillon ?|Sur ses pattes|Sur sa tête|Sous ses ailes|Il n’en a pas
Avec quoi un papillon goûte-t-il une fleur ?|Ses pattes|Ses ailes|Ses yeux|Son derrière
Pourquoi le flamant rose est-il rose ?|À cause de ce qu’il mange|À cause du soleil|Il est tout le temps gêné|Il se maquille
Comment le flamant rose dort-il souvent ?|Sur une patte|Sur le dos|La tête en bas|En nageant
De quelle couleur est la peau de l’ours polaire, sous ses poils ?|Noire|Blanche|Rose|Bleue
Comment l’hippopotame fait-il caca ?|En l’éparpillant avec sa queue|Dans un trou bien propre|Seulement la nuit de Noël|En nageant sur le dos
Que font parfois les loutres de mer quand elles dorment ?|Elles se tiennent la patte|Elles ronflent en chœur|Elles sucent leur pouce|Elles se mettent en pyjama
Quel cadeau le manchot offre-t-il à sa chérie ?|Un caillou|Un poisson pané|Une plume|Un glaçon
Que recrache le hibou après son repas ?|Une boule de poils et d’os|Un noyau|Une bulle|Du ketchup
Qui porte les bébés chez les hippocampes ?|Le papa|La maman|La mamie|Le facteur
Quel animal minuscule a survécu dans l’espace ?|Le tardigrade|La fourmi|Le hamster|La coccinelle
Combien de temps un cafard peut-il vivre sans sa tête ?|Plusieurs jours|Deux secondes|Dix ans|Une heure pile
Quel animal dort environ 20 heures par jour ?|Le koala|Le cheval|La girafe|La fourmi
Quel mammifère pond des œufs ?|L’ornithorynque|Le lapin de Pâques|Le dauphin|La chauve-souris
Combien de dents un escargot peut-il avoir ?|Des milliers|Zéro|Deux|Trente-deux
Quel animal a une étoile au bout du nez ?|Une taupe|Un renne|Un cochon|Un phoque
Quel animal tombe tout raide quand il a peur ?|Une race de chèvre|Le lion|Le pigeon|La baleine
Quel poisson communiquerait en pétant ?|Le hareng|Le thon|Le requin|Le poisson rouge
Quel poisson fait caca du sable blanc ?|Le poisson-perroquet|Le poisson-clown|La sardine|Le saumon
Avec le caca de quel animal fabrique-t-on du papier ?|L’éléphant|Le hamster|La mouche|Le serpent
Pourquoi le paresseux descend-il de son arbre une fois par semaine ?|Pour faire caca|Pour faire son jogging|Pour acheter du pain|Pour danser
Que mange le lapin, et c’est normal ?|Certaines de ses crottes|Ses oreilles|Des cailloux|Ses chaussettes
Que peut faire une grenouille quand elle vomit ?|Sortir son estomac|Changer de tête|Exploser|Chanter
Combien de compartiments a l’estomac d’une vache ?|4|1|2|12
La langue d’une baleine bleue est à peu près aussi lourde qu’…|un éléphant|un chat|une baguette|un vélo
Quel goût le chat ne sent-il presque pas ?|Le sucré|Le salé|L’amer|Le poisson
Quel animal a des empreintes digitales presque comme les nôtres ?|Le koala|Le poulpe|Le canard|Le lézard
Quelle odeur de ton corps plaît beaucoup aux moustiques ?|Celle des pieds|Celle des oreilles|Celle des cheveux|Celle des coudes
Qu’est-ce qui énerve vraiment le taureau ?|Le mouvement de la cape|La couleur rouge|La musique|Le chapeau
Le poisson rouge se souvient des choses pendant…|des mois|3 secondes|1 minute|toute la vie de sa mamie
L’autruche met-elle la tête dans le sable quand elle a peur ?|Non, c’est une légende|Oui, toujours|Oui, le mardi|Seulement à la plage
Comment surnomme-t-on le bébé hérisson ?|Le choupisson|Le piquounet|Le brossinet|Le cactusson
Quel est le cri du dindon ?|Il glougloute|Il miaule|Il klaxonne|Il hennit
Quel est le cri du chameau ?|Il blatère|Il bêle|Il ronronne|Il rappe
Quel est le cri du crapaud ?|Il coasse|Il croasse|Il aboie|Il pouète
Quel est le cri de la cigogne ?|Elle claquette|Elle rugit|Elle beugle|Elle tousse
Quel animal a les plus grands yeux du monde ?|Le calmar géant|L’éléphant|Le hibou|La vache
Environ combien de fois par jour un humain pète-t-il ?|14 fois|1 fois|100 fois|Jamais, c’est le chien
Quel est le mot savant pour un pet ?|Une flatulence|Une pétarade|Un proutium|Une turbulence
Quel est le mot savant pour un rot ?|Une éructation|Une rotation|Un burpisme|Une digestion
Comment s’appelle le gargouillis du ventre ?|Un borborygme|Un gloubiglou|Un ventriloque|Un tambourin
Comment s’appelle le fait de manger ses crottes de nez ?|La mucophagie|La nasologie|Le crottisme|La gourmandise
Comment s’appelle la peur des clowns ?|La coulrophobie|La clownite|La pitrophobie|La cirquose
Quelle peur s’appelle l’hippopotomonstrosesquippedaliophobie ?|La peur des mots trop longs|La peur des hippopotames|La peur des monstres|La peur des piqûres
Quel légume peut rendre ton pipi rose ?|La betterave|Le poireau|La courgette|Le radis
Quel légume donne une drôle d’odeur au pipi ?|L’asperge|La carotte|La salade|La pomme de terre
Quel fruit pue tellement qu’il est interdit dans des hôtels ?|Le durian|La mangue|Le litchi|L’ananas
Quel aliment est célèbre pour faire péter ?|Les haricots|Le riz|Les bonbons|Les glaçons
Pour un botaniste, la banane est…|une baie|un légume|une racine|un téléphone
Un café très cher est fait avec des grains ramassés dans…|des crottes de civette|des nids d’aigle|des chaussettes|des volcans
Que contient un fromage sarde, le casu marzu ?|Des asticots vivants|Du chocolat|Des paillettes|Des dents de lait
Le miel, c’est du nectar que les abeilles ont…|régurgité|congelé|acheté|tricoté
Combien de salive fabriques-tu par jour, environ ?|1 litre|1 goutte|50 litres|1 baignoire
Où se trouve le plus petit os du corps ?|Dans l’oreille|Dans le nez|Dans l’orteil|Dans la langue
Si tu avales un chewing-gum, que se passe-t-il ?|Il ressort en quelques jours|Il reste 7 ans|Tu fais des bulles|Il colle ton ventre
Avec quoi les Romains lavaient-ils leur linge ?|Du vieux pipi|Du soda|Du lait de chèvre|De la mayonnaise
Sur quoi Louis XIV recevait-il parfois ses visiteurs ?|Sa chaise percée, ses toilettes|Un poney|Un trampoline|Une balançoire
Contre qui l’armée australienne a-t-elle perdu une « guerre » en 1932 ?|Des émeus|Des kangourous|Des koalas|Des pingouins
Selon la légende, qui l’empereur Caligula voulait-il nommer consul ?|Son cheval|Son chat|Sa grand-mère|Son poisson rouge
Selon une anecdote, quels animaux ont attaqué Napoléon à la chasse ?|Des lapins|Des loups|Des canards|Des hérissons
Qui a volé en montgolfière en 1783, avant les humains ?|Un mouton, un canard et un coq|Trois petits cochons|Un chat botté|Le roi et la reine
Quelle nourriture un astronaute a-t-il cachée dans sa poche en 1965 ?|Un sandwich|Une pizza|Un camembert|Une raclette
Que devient le pipi dans la Station spatiale internationale ?|De l’eau potable|Des étoiles filantes|Du carburant|Des glaçons à vendre
Comment marchent les toilettes dans l’espace ?|Elles aspirent|Elles soufflent|Elles tournent|On se retient six mois
Quelle planète sent l’œuf pourri ?|Uranus|Mars|La Terre après la cantine|Mercure
Quelle planète flotterait dans une baignoire géante ?|Saturne|La Terre|Mars|Mercure
Sur quelle planète un jour dure-t-il plus longtemps qu’une année ?|Vénus|Jupiter|Mars|Neptune
Que fait la tour Eiffel quand il fait très chaud ?|Elle grandit un peu|Elle transpire|Elle fond|Elle penche vers la plage
Quel pays a bien plus de moutons que d’habitants ?|La Nouvelle-Zélande|La France|Le Japon|Monaco
Lequel est un vrai village français ?|Montcuq|Trouducville|Patapouf-les-Bains|Prout-sur-Mer
Quel est le nom d’un vrai village de la Somme ?|Y|Zut|Ouf|Aïe
Après quoi court-on dans une célèbre course anglaise, sur une colline ?|Un fromage|Un cochon|Une saucisse|Une perruque
Que se lance-t-on à la fête espagnole de la Tomatina ?|Des tomates|Des tartes|Des oreillers|Des chaussettes
Quel championnat du monde a lieu en Finlande ?|Le porter d’épouse|Le lancer de mamie|Le pet le plus long|La sieste sur rennes
Quel sport existe vraiment ?|Le hockey sous l’eau|Le tennis sur vache|Le foot en pantoufles de verre|Le ski sur purée
Que mélange le chessboxing ?|Les échecs et la boxe|La danse et le judo|Le poker et le ski|La cuisine et le rugby
Quelle épreuve a vraiment été olympique, jusqu’en 1920 ?|Le tir à la corde|La marelle|Le cache-cache|La bataille de polochons
Quel métier existe vraiment ?|Goûteur de croquettes|Coiffeur de poissons|Dresseur de cailloux|Chatouilleur de girafes
Que récompense le prix Ig Nobel ?|Des recherches qui font rire|Les plus gros mangeurs|Les plus belles moustaches|Les pires blagues
Quel est l’animal national de l’Écosse ?|La licorne|Le mouton|Le monstre du loch Ness|Le renard
Que porte La Vache qui rit en boucles d’oreilles ?|Des boîtes de fromage|Des cloches|Des marguerites|Des donuts
Combien de doigts Homer Simpson a-t-il à chaque main ?|4|5|3|6
Dans quoi Obélix est-il tombé quand il était petit ?|La potion magique|La soupe aux choux|Un volcan|La piscine
Qui habite dans un ananas sous la mer ?|Bob l’éponge|Nemo|La Petite Sirène|Aquaman
Pour quel fruit les Minions deviennent-ils fous ?|La banane|La pastèque|La cerise|Le citron
Que mange Popeye pour devenir super fort ?|Des épinards|Des nouilles|Des burgers|Des œufs durs`.split('\n').map(l=>l.split('|'));
/* une question pas encore vue sur cet ordinateur : {t, a (4 réponses mélangées), b (le numéro de la bonne)} */
function piocheQuestion(){let vues=[];try{vues=JSON.parse(localStorage.getItem('questions2'))||[]}catch{}let l=QUESTIONS.map((_,i)=>i).filter(i=>!vues.includes(i));if(!l.length){l=QUESTIONS.map((_,i)=>i);vues=[]}
  const i=l[Math.random()*l.length|0],[t,...r]=QUESTIONS[i];try{localStorage.setItem('questions2',JSON.stringify([...vues,i]))}catch{}const a=r.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);return{t,a,b:a.indexOf(r[0])}}
