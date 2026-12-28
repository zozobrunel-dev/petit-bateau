/* LES NINJAS : ce que fait chaque coup. Tout se règle ici.
   Un coup : duree (en images, 60 par seconde), frappes (quand et où ça touche), va (déplacements [de, à, vitesse]),
   annule (à partir de quand on peut enchaîner si ça touche), suite (le coup d'après avec la même touche).
   Une frappe : a à b (images), x0 y0 x1 y1 (zone devant le ninja, en mètres), deg (dégâts), kx ky (recul),
   stun (images où l'autre ne peut rien faire), garde (usure de la garde), lance (envoie en l'air), f (force ressentie, 0 à 3). */
const PERSOS=[
{nom:'Hayate',titre:'Le vent',resume:'Rapide et insaisissable. Il enchaîne vite, de tout près.',vie:970,marche:4.3,recule:3.5,saut:10.2,masse:1,couleur:'#ffc414',sombre:'#1f2f7a',forces:[5,2,4],
 techs:[['','Shuriken'],['→','Coupe éclair'],['↑','Tornade'],['↓','Bombe de fumée']],ultime:'Cent lames',
 coups:{
  l1:{duree:19,va:[[2,6,3.5]],annule:8,suite:'l2',frappes:[{a:4,b:6,x0:.1,y0:.9,x1:1.45,y1:1.6,deg:30,kx:2.2,ky:0,stun:17,garde:9,f:0}]},
  l2:{duree:21,va:[[2,7,4]],annule:9,suite:'l3',frappes:[{a:5,b:7,x0:.1,y0:.7,x1:1.5,y1:1.7,deg:32,kx:2.4,ky:0,stun:18,garde:9,f:0}]},
  l3:{duree:31,va:[[4,9,5]],annule:14,frappes:[{a:8,b:11,x0:.1,y0:.6,x1:1.75,y1:1.9,deg:52,kx:6.5,ky:5,stun:26,garde:16,lance:1,f:1}]},
  fort:{duree:37,charge:10,va:[[11,16,7]],annule:21,frappes:[{a:14,b:18,x0:.1,y0:.4,x1:1.9,y1:1.8,deg:92,kx:9,ky:4.5,stun:30,garde:46,lance:1,f:2}]},
  haut:{duree:33,va:[[4,8,3]],annule:10,sautOk:1,frappes:[{a:7,b:11,x0:0,y0:.4,x1:1.35,y1:2.5,deg:58,kx:1.6,ky:10.4,stun:40,garde:20,lance:1,f:1}]},
  bas:{duree:29,va:[[3,9,4]],annule:13,frappes:[{a:7,b:10,x0:.1,y0:0,x1:1.7,y1:.5,deg:48,kx:2.5,ky:4.4,stun:26,garde:18,lance:1,f:1}]},
  a1:{duree:17,air:1,annule:7,suite:'a2',frappes:[{a:4,b:7,x0:-.1,y0:.2,x1:1.4,y1:1.7,deg:32,kx:1.6,ky:4.3,stun:22,garde:9,f:0}],porte:3.4},
  a2:{duree:19,air:1,annule:9,suite:'a3',frappes:[{a:5,b:8,x0:-.1,y0:.1,x1:1.5,y1:1.8,deg:34,kx:1.8,ky:4.6,stun:24,garde:9,f:0}],porte:3.6},
  a3:{duree:26,air:1,annule:99,frappes:[{a:7,b:11,x0:-.2,y0:-.3,x1:1.5,y1:1.8,deg:56,kx:7.5,ky:-5,stun:30,garde:16,lance:1,rebond:1,f:2}],porte:2},
  afort:{duree:60,air:1,pique:[8,5,-20],annule:99,recup:15,frappes:[{a:8,b:60,x0:-.3,y0:-.5,x1:1,y1:1.1,deg:78,kx:5,ky:-9,stun:30,garde:34,lance:1,rebond:1,f:2}]},
  t:{duree:27,airOk:1,cout:35,annule:99,tir:{t:9,genre:'shuriken',x:.7,y:1.25,vx:15.5,vy:0,vie:60,deg:38,kx:3,ky:0,stun:20,garde:12,f:0,r:.22}},
  tv:{duree:42,airOk:1,cout:100,annule:99,va:[[12,18,46]],traverse:[11,20],frappes:[{a:12,b:19,x0:-1.4,y0:0,x1:1.2,y1:1.9,deg:118,kx:2.5,ky:7.5,stun:44,garde:40,lance:1,f:2,retard:9}]},
  th:{duree:50,airOk:1,cout:100,annule:99,vy:[[6,9.6]],armure:[1,7],frappes:[{a:6,b:9,x0:-.9,y0:0,x1:1.1,y1:2.1,deg:28,kx:.6,ky:9,stun:30,garde:12,lance:1,f:1},{a:12,b:15,x0:-1,y0:-.4,x1:1.1,y1:2.3,deg:28,kx:.5,ky:7,stun:30,garde:10,lance:1,f:0},{a:18,b:21,x0:-1,y0:-.6,x1:1.1,y1:2.4,deg:28,kx:.5,ky:6,stun:30,garde:10,lance:1,f:0},{a:25,b:28,x0:-1.1,y0:-.8,x1:1.2,y1:2.4,deg:50,kx:7,ky:7,stun:34,garde:14,lance:1,f:2}]},
  tb:{duree:30,airOk:1,cout:60,annule:99,derriere:14,inv:[5,22]},
  ult:{duree:62,annule:99,inv:[1,8],va:[[9,20,30]],frappes:[{a:9,b:21,x0:-.4,y0:0,x1:1.4,y1:2,deg:10,kx:1,ky:0,stun:30,garde:70,f:2,ult:1}]}
 },
 cine:{duree:150,coups:[[12,16],[19,16],[26,16],[33,16],[40,16],[46,16],[52,16],[58,16],[64,16],[70,16],[112,170]]}},
{nom:'Tetsu',titre:'Le fer',resume:'Lourd et effrayant. Sa chaîne te rattrape de loin.',vie:1000,marche:3.3,recule:2.7,saut:9.4,masse:1.25,couleur:'#ff4a2e',sombre:'#5a1420',forces:[2,5,3],
 techs:[['','Chaîne harpon'],['→','Charge du taureau'],['↑','Moulin de fer'],['↓','Brise-terre']],ultime:'Marteau de l’orage',
 coups:{
  l1:{duree:23,va:[[3,8,3]],annule:10,suite:'l2',frappes:[{a:6,b:9,x0:.1,y0:.8,x1:1.65,y1:1.7,deg:36,kx:2.6,ky:0,stun:19,garde:12,f:0}]},
  l2:{duree:25,va:[[3,9,3.6]],annule:11,suite:'l3',frappes:[{a:7,b:10,x0:.1,y0:.6,x1:1.75,y1:1.8,deg:38,kx:2.8,ky:0,stun:20,garde:12,f:1}]},
  l3:{duree:37,va:[[6,12,4.4]],annule:17,frappes:[{a:11,b:14,x0:0,y0:.2,x1:1.9,y1:2.1,deg:62,kx:7.5,ky:5,stun:28,garde:22,lance:1,f:2}]},
  fort:{duree:45,charge:13,va:[[14,20,6]],annule:26,armure:[12,20],frappes:[{a:18,b:22,x0:.1,y0:0,x1:2.15,y1:2.1,deg:122,kx:11,ky:4.5,stun:32,garde:60,lance:1,f:3}]},
  haut:{duree:38,va:[[4,10,2.5]],annule:14,sautOk:1,frappes:[{a:9,b:13,x0:-.1,y0:.4,x1:1.5,y1:2.7,deg:72,kx:1.6,ky:10.2,stun:40,garde:24,lance:1,f:2}]},
  bas:{duree:35,va:[[4,10,3]],annule:16,frappes:[{a:9,b:13,x0:.1,y0:0,x1:2.35,y1:.5,deg:58,kx:2.5,ky:4.4,stun:26,garde:22,lance:1,f:1}]},
  a1:{duree:22,air:1,annule:9,suite:'a2',frappes:[{a:6,b:10,x0:-.1,y0:0,x1:1.6,y1:1.7,deg:44,kx:1.8,ky:4.4,stun:24,garde:12,f:1}],porte:3.4},
  a2:{duree:29,air:1,annule:99,frappes:[{a:8,b:12,x0:-.2,y0:-.4,x1:1.7,y1:1.8,deg:66,kx:7,ky:-6,stun:30,garde:20,lance:1,rebond:1,f:2}],porte:2.6},
  afort:{duree:70,air:1,pique:[11,3,-24],annule:99,recup:20,frappes:[{a:11,b:70,x0:-.6,y0:-.5,x1:1.2,y1:1.1,deg:88,kx:5,ky:-10,stun:30,garde:46,lance:1,rebond:1,f:3}]},
  t:{duree:44,airOk:1,cout:45,annule:99,frappes:[{a:12,b:22,x0:.3,y0:.9,x1:1,y1:1.6,etire:.44,deg:44,kx:0,ky:3.2,stun:34,garde:14,tire:1.15,f:1}]},
  tv:{duree:48,cout:100,annule:99,armure:[4,26],va:[[10,28,12.5]],frappes:[{a:10,b:28,x0:0,y0:.2,x1:1.15,y1:1.9,deg:128,kx:12.5,ky:5.5,stun:36,garde:55,lance:1,f:3}]},
  th:{duree:52,airOk:1,cout:100,annule:99,armure:[2,10],frappes:[{a:8,b:12,x0:-1.9,y0:.4,x1:1.9,y1:3,deg:34,kx:-1.4,ky:7,stun:30,garde:14,lance:1,f:1},{a:16,b:20,x0:-2,y0:.4,x1:2,y1:3.2,deg:34,kx:-1.2,ky:6.4,stun:30,garde:14,lance:1,f:1},{a:26,b:30,x0:-2.1,y0:.2,x1:2.1,y1:3.3,deg:62,kx:8.5,ky:7,stun:34,garde:20,lance:1,f:2}],porte:4.5},
  tb:{duree:48,cout:80,annule:99,frappes:[{a:18,b:21,x0:-.6,y0:0,x1:1.6,y1:1,deg:70,kx:3,ky:8.6,stun:36,garde:36,lance:1,f:3}],tir:{t:19,genre:'onde',x:1.2,y:.3,vx:9.5,vy:0,vie:38,deg:62,kx:2,ky:8.4,stun:34,garde:26,f:1,r:.45,lance:1}},
  ult:{duree:66,annule:99,inv:[1,10],armure:[10,26],va:[[12,24,17]],frappes:[{a:11,b:24,x0:0,y0:0,x1:2.3,y1:2.2,deg:10,kx:1,ky:0,stun:30,garde:80,f:2,ult:1}]}
 },
 cine:{duree:150,coups:[[14,30],[28,30],[42,30],[104,250]]}}];
if(typeof module!=='undefined')module.exports={PERSOS};
