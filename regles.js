/* LES RÈGLES, sans aucun affichage : la taille de l'eau, les déplacements, les tirs, les ordis.
   Un bateau : {c (sa place, 0 à 3), x, z (place), a (direction du canon, 0 = vers le bas de l'écran)} */
/* TB : la taille des bateaux. PILOTE puis VISE : les secondes pour se placer, puis pour viser.
   À la révélation (en ms) : trois COMPTE pour le 3, 2, 1, puis TRAJET pour naviguer, et les canons tirent à TIR */
const REGLES={L:22,H:13,BORD:.9,TB:.62,VIES:3,PILOTE:30,VISE:15,PORTEE:6.5,RAYON:.85,VITESSE:15,COMPTE:650,TRAJET:2500,TIR:4850,FIN_TIR:9500};
const DEPART=[[-7,-3.2],[7,-3.2],[-7,3.4],[7,3.4]];
const limite=(v,a,b)=>Math.min(b,Math.max(a,v)), dansEau=(x,z)=>[limite(+x||0,-REGLES.L/2+REGLES.BORD,REGLES.L/2-REGLES.BORD),limite(+z||0,-REGLES.H/2+REGLES.BORD,REGLES.H/2-REGLES.BORD)];
/* après le premier tour, on ne va pas plus loin que « portee » de son ancienne place. Elle rétrécit à chaque tour, pour que la partie se termine */
const porteeAu=tour=>Math.max(2,REGLES.PORTEE-.65*Math.max(0,tour-2));
function placePermise(x,z,avant,portee=REGLES.PORTEE){[x,z]=dansEau(x,z);if(avant){const dx=x-avant.x,dz=z-avant.z,d=Math.hypot(dx,dz);if(d>portee){x=avant.x+dx/d*portee;z=avant.z+dz/d*portee}}return[x,z]}
/* deux bateaux au même endroit se poussent */
function ecarte(l){for(let n=0;n<30;n++){let ok=true;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=1.59)continue;ok=false;if(d<.01){dx=1;dz=.3;d=1.04}const p=(1.6-Math.min(d,1.6))/2+.01;[a.x,a.z]=dansEau(a.x-dx/d*p,a.z-dz/d*p);[b.x,b.z]=dansEau(b.x+dx/d*p,b.z+dz/d*p)}if(ok)break}return l}
/* tous les tirs partent en même temps, tout droit, et s'arrêtent au premier bateau. cible : sa place, ou -1 dans l'eau */
function calculeTirs(l){return l.map(b=>{const sx=Math.sin(b.a),sz=Math.cos(b.a);let L=Infinity,cible=-1;
  if(sx)L=Math.min(L,(Math.sign(sx)*(REGLES.L/2+.8)-b.x)/sx);if(sz)L=Math.min(L,(Math.sign(sz)*(REGLES.H/2+.8)-b.z)/sz);
  for(const o of l){if(o===b)continue;const dx=o.x-b.x,dz=o.z-b.z,av=dx*sx+dz*sz,cote=Math.abs(dx*sz-dz*sx);if(av>0&&cote<REGLES.RAYON){const d=av-Math.sqrt(REGLES.RAYON**2-cote**2)*.55;if(d<L){L=d;cible=o.c}}}
  return{c:b.c,L:Math.max(.3,L),cible}})}
/* conduire : le bateau tourne vers le joystick, accélère, glisse un peu. borne(x,z) dit où il a le droit d'aller */
function avance(b,joy,dt,borne=dansEau){const l=Math.hypot(joy.x,joy.y),sx=Math.sin(b.a),sz=Math.cos(b.a);let gaz=0,tourne=0;if(l>.12){const e0=Math.atan2(joy.x,joy.y)-b.a,e=Math.atan2(Math.sin(e0),Math.cos(e0));tourne=limite(e*4,-4,4)*Math.min(1,.35+l);gaz=l*Math.max(.3,Math.cos(e))}
  b.w+=(tourne-b.w)*Math.min(1,dt*11);b.a+=b.w*dt;const v=b.vx*sx+b.vz*sz,la=b.vx*Math.cos(b.a)-b.vz*sx,na=v+(gaz*10-v*2)*dt,nl=la*Math.exp(-4*dt);b.vx=sx*na+Math.cos(b.a)*nl;b.vz=sz*na-sx*nl;b.x+=b.vx*dt;b.z+=b.vz*dt;const[x,z]=borne(b.x,b.z);if(Math.abs(x-b.x)>1e-6){b.x=x;b.vx*=.5}if(Math.abs(z-b.z)>1e-6){b.z=z;b.vz*=.5}
  b.roul+=(-b.w*.04*Math.min(1,Math.abs(na)/2)-b.roul)*Math.min(1,dt*6)}
const neuf=(x,z,a)=>({x,z,a,vx:0,vz:0,w:0,roul:0,q:0});
/* un ordi : il se place au hasard et vise près de l'endroit où il a vu quelqu'un */
function joueOrdi(moi,autres,avant,portee=REGLES.PORTEE){let[x,z]=placePermise((Math.random()-.5)*REGLES.L,(Math.random()-.5)*REGLES.H,avant,portee);const o=autres[Math.random()*autres.length|0],f=portee*1.1,cx=o&&avant?o.x+(Math.random()-.5)*f:(Math.random()-.5)*14,cz=o&&avant?o.z+(Math.random()-.5)*f:(Math.random()-.5)*8;return{x,z,a:Math.atan2(cx-x,cz-z)}}
if(typeof module!=='undefined')module.exports={porteeAu,REGLES,placePermise,ecarte,calculeTirs,joueOrdi,dansEau};
