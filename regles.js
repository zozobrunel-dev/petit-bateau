/* LES RÈGLES, sans aucun affichage : la taille de l'eau, les déplacements, les tirs, les ordis.
   Un bateau : {c (couleur 0 à 3), x, z (place), a (direction du canon, 0 = vers le bas de l'écran)} */
const REGLES={L:12,H:15,BORD:1,VIES:3,TEMPS:30,PORTEE:6,RAYON:1.05,VITESSE:13,TIR:1300,FIN_TIR:6000};
const NOMS=['Rouge','Jaune','Rose','Violet'], TEINTES=['#f2432f','#ffc629','#ff7fb4','#7d4fe0'];
const limite=(v,a,b)=>Math.min(b,Math.max(a,v)), dansEau=(x,z)=>[limite(+x||0,-REGLES.L/2+REGLES.BORD,REGLES.L/2-REGLES.BORD),limite(+z||0,-REGLES.H/2+REGLES.BORD,REGLES.H/2-REGLES.BORD)];
/* après le premier tour, on ne va pas plus loin que « portee » de son ancienne place. Elle rétrécit à chaque tour, pour que la partie se termine */
const porteeAu=tour=>Math.max(2.4,REGLES.PORTEE-.5*Math.max(0,tour-2));
function placePermise(x,z,avant,portee=REGLES.PORTEE){[x,z]=dansEau(x,z);if(avant){const dx=x-avant.x,dz=z-avant.z,d=Math.hypot(dx,dz);if(d>portee){x=avant.x+dx/d*portee;z=avant.z+dz/d*portee}}return[x,z]}
/* deux bateaux au même endroit se poussent */
function ecarte(l){for(let n=0;n<30;n++){let ok=true;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=2.39)continue;ok=false;if(d<.01){dx=1;dz=.3;d=1.04}const p=(2.4-Math.min(d,2.4))/2+.01;[a.x,a.z]=dansEau(a.x-dx/d*p,a.z-dz/d*p);[b.x,b.z]=dansEau(b.x+dx/d*p,b.z+dz/d*p)}if(ok)break}return l}
/* tous les tirs partent en même temps, tout droit, et s'arrêtent au premier bateau. cible : sa couleur, ou -1 dans l'eau */
function calculeTirs(l){return l.map(b=>{const sx=Math.sin(b.a),sz=Math.cos(b.a);let L=Infinity,cible=-1;
  if(sx)L=Math.min(L,(Math.sign(sx)*(REGLES.L/2+1.2)-b.x)/sx);if(sz)L=Math.min(L,(Math.sign(sz)*(REGLES.H/2+1.2)-b.z)/sz);
  for(const o of l){if(o===b)continue;const dx=o.x-b.x,dz=o.z-b.z,av=dx*sx+dz*sz,cote=Math.abs(dx*sz-dz*sx);if(av>0&&cote<REGLES.RAYON){const d=av-Math.sqrt(REGLES.RAYON**2-cote**2)*.55;if(d<L){L=d;cible=o.c}}}
  return{c:b.c,L:Math.max(.3,L),cible}})}
/* un ordi : il se place au hasard et vise près de l'endroit où il a vu quelqu'un */
function joueOrdi(moi,autres,avant,portee=REGLES.PORTEE){let[x,z]=placePermise((Math.random()-.5)*REGLES.L,(Math.random()-.5)*REGLES.H,avant,portee);const o=autres[Math.random()*autres.length|0],f=portee*1.1,cx=o&&avant?o.x+(Math.random()-.5)*f:(Math.random()-.5)*7,cz=o&&avant?o.z+(Math.random()-.5)*f:(Math.random()-.5)*8;return{x,z,a:Math.atan2(cx-x,cz-z)}}
if(typeof module!=='undefined')module.exports={porteeAu,REGLES,placePermise,ecarte,calculeTirs,joueOrdi,dansEau};
