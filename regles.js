/* LES RÈGLES, sans aucun affichage : la taille de l'eau, les déplacements, les tirs, les ordis.
   Un bateau : {c (sa place, 0 à 3), x, z (place), a (direction du canon, 0 = vers le bas de l'écran)} */
/* TB : la taille des bateaux. QUIZ, PILOTE puis VISE : les secondes pour lancer son dé (DES), répondre, se placer, puis viser.
   COQUE et BOULET : les rayons d'un bateau et d'un boulet (MINI et GROS avec un pouvoir). BOMBE, TORPILLE : le rayon touché par la bombe d'un fantôme, par une torpille (qui part entre TMIN et TMAX cases).
   À la révélation (en ms) : trois COMPTE pour le 3, 2, 1, puis TRAJET pour naviguer, et les canons tirent à TIR */
const REGLES={L:22,H:13,BORD:.9,TB:.55,VIES:2,DES:8,QUIZ:10,BRAVO:2800,PILOTE:15,VISE:8,COQUE:.6,MINI:.38,BOULET:.12,GROS:.32,BOMBE:.7,TORPILLE:1.5,TMIN:2.4,TMAX:13,VITESSE:15,CHUTE:900,TONNEAU:2.2,VAGUE:2.6,COMPTE:650,TRAJET:2500,TIR:4850};
/* tout (bateaux, boulets, explosions) est multiplié par ECHELLE : 20 % de plus à chaque tour où personne n'est touché */
let ECHELLE=1;const grossit=rate=>ECHELLE=rate?Math.min(2.5,ECHELLE*1.2):1, bord=()=>Math.min(2,REGLES.BORD*ECHELLE);
/* les petits pouvoirs d'une bonne réponse. Le dernier est pour les fantômes */
const POUVOIRS={double:'Deuxième tir en plus',gros:'Tir plus gros',rebond:'Ton tir rebondit une fois',mini:'Ton bateau rétrécit',bombe:'Bombe plus grosse'};
const tireAuSort=(fan,avant)=>{const l=fan?['bombe']:Object.keys(POUVOIRS).filter(p=>p!=='bombe'&&p!==avant);return l[Math.random()*l.length|0]};
const DEPART=[[-7,-3.2],[7,-3.2],[-7,3.4],[7,3.4]];
const limite=(v,a,b)=>Math.min(b,Math.max(a,v)), dansEau=(x,z)=>[limite(+x||0,-REGLES.L/2+bord(),REGLES.L/2-bord()),limite(+z||0,-REGLES.H/2+bord(),REGLES.H/2-bord())];
/* le duel : à deux, chacun a son côté (-1 à gauche, 1 à droite) et ne dépasse pas la ligne du milieu. 0 : partout */
const dansZone=cote=>(x,z)=>{[x,z]=dansEau(x,z);return[cote<0?Math.min(x,-bord()):cote>0?Math.max(x,bord()):x,z]};
const rayonBombe=p=>ECHELLE*(p==='bombe'?REGLES.BOMBE*1.5:REGLES.BOMBE);
/* deux bateaux au même endroit se poussent */
function ecarte(l){const E=1.6*Math.min(ECHELLE,2);for(let n=0;n<30;n++){let ok=true;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=E-.01)continue;ok=false;if(d<.01){dx=1;dz=.3;d=1.044}const p=(E-Math.min(d,E))/2+.01;[a.x,a.z]=dansEau(a.x-dx/d*p,a.z-dz/d*p);[b.x,b.z]=dansEau(b.x+dx/d*p,b.z+dz/d*p)}if(ok)break}return l}
/* le chemin d'un boulet : pts = d'où il part, ses rebonds, où il finit ; cible = la place du bateau touché, ou -1 */
function vol(l,b,a,G,rebonds){let x=b.x,z=b.z,sx=Math.sin(a),sz=Math.cos(a),D=0;const pts=[[x,z]];for(;;){const bord=rebonds?0:.8;let L=Infinity,cible=-1,mur='';
  if(sx){const q=(Math.sign(sx)*(REGLES.L/2+bord)-x)/sx;if(q<L){L=q;mur='x'}}if(sz){const q=(Math.sign(sz)*(REGLES.H/2+bord)-z)/sz;if(q<L){L=q;mur='z'}}
  for(const o of l){if(o===b)continue;const R=ECHELLE*(o.c===TONNEAU?.7:o.p==='mini'?REGLES.MINI:REGLES.COQUE)+G,dx=o.x-x,dz=o.z-z,av=dx*sx+dz*sz,cote=Math.abs(dx*sz-dz*sx);if(av>0&&cote<R){const d=av-Math.sqrt(R**2-cote**2)*.55;if(d<L){L=d;cible=o.c}}}
  L=Math.max(.3,L);D+=L;x+=sx*L;z+=sz*L;pts.push([x,z]);if(cible>=0||!rebonds--)return{c:b.c,G,pts,L:D,cible};if(mur==='x')sx=-sx;else sz=-sz}}
/* le tonneau explosif : un obstacle au milieu. Touché, il explose et abîme tous les bateaux proches */
const TONNEAU=9;function explosionTonneau(ton,l,tirs,zones){const D=Math.min(...tirs.filter(t=>t.cible===TONNEAU).map(t=>t.L/REGLES.VITESSE*1000),...zones.filter(z=>Math.hypot(z.x-ton.x,z.z-ton.z)<z.R+.5*ECHELLE).map(z=>z.D||REGLES.CHUTE));return D<1e9?{...ton,D,R:REGLES.TONNEAU*ECHELLE,touches:l.filter(o=>Math.hypot(o.x-ton.x,o.z-ton.z)<(REGLES.TONNEAU+.3)*ECHELLE).map(o=>o.c)}:null}
/* un bateau ne peut pas être sur le tonneau : il est poussé à côté */
const evite=(l,ton)=>{for(const b of l){const dx=b.x-ton.x||.01,dz=b.z-ton.z,d=Math.hypot(dx,dz),m=1.4*ECHELLE;if(d<m){b.x=ton.x+dx/d*m;b.z=ton.z+dz/d*m;[b.x,b.z]=dansZone(b.cote||0)(b.x,b.z)}}};
/* tous les tirs partent en même temps, tout droit, et s'arrêtent au premier bateau. p : le pouvoir du bateau */
function calculeTirs(l,ton){const B=ton?[...l,{c:TONNEAU,x:ton.x,z:ton.z}]:l;return l.filter(b=>!b.m).flatMap(b=>{const t=[vol(B,b,b.a,ECHELLE*(b.p==='gros'?REGLES.GROS:REGLES.BOULET),b.p==='rebond'?1:0)];if(b.p==='double')t.push(vol(B,b,b.a+.14,ECHELLE*REGLES.BOULET,0));return t})}
/* les bombes des fantômes : f = [{c,x,z,p}], l = les bateaux. touches = les places touchées */
const calculeBombes=(f,l)=>f.map(b=>{const R=rayonBombe(b.p);return{c:b.c,x:b.x,z:b.z,R,touches:l.filter(o=>Math.hypot(o.x-b.x,o.z-b.z)<R+.3*ECHELLE).map(o=>o.c)}});
/* la torpille (b.m = 1) : elle plonge, passe sous les bateaux, remonte en (tx,tz) et explose. zones = les endroits touchés, avec le pouvoir */
function zonesTorpille(b){const l=(x,z)=>[limite(x,-REGLES.L/2+.4,REGLES.L/2-.4),limite(z,-REGLES.H/2+.4,REGLES.H/2-.4)];let dx=(+b.tx||0)-b.x,dz=(+b.tz||0)-b.z,d=Math.hypot(dx,dz);if(d<.01){dx=Math.sin(b.a);dz=Math.cos(b.a);d=1}const L=limite(d,REGLES.TMIN,REGLES.TMAX),ux=dx/d,uz=dz/d,X=b.x+ux*L,Z=b.z+uz*L,R=ECHELLE*REGLES.TORPILLE*(b.p==='gros'?1.4:1),P=[l(X,Z)];
  if(b.p==='double')P.push(l(X-uz*2,Z+ux*2));if(b.p==='rebond')P.push(l(X+ux*2.2,Z+uz*2.2));return P.map(([x,z])=>({c:b.c,x,z,R}))}
const calculeTorpilles=l=>l.filter(b=>b.m).flatMap(b=>zonesTorpille(b).map((t,i)=>({...t,suite:b.p==='rebond'&&i>0,D:dureeTorpille(Math.hypot(t.x-b.x,t.z-b.z))+(b.p==='rebond'&&i?350:0),touches:l.filter(o=>o!==b&&Math.hypot(o.x-t.x,o.z-t.z)<t.R+ECHELLE*(o.p==='mini'?.1:.35)).map(o=>o.c)})));
const dureeTorpille=d=>Math.round(700+d*95);
/* conduire : le bateau tourne vers le joystick, accélère, glisse un peu. borne(x,z) dit où il a le droit d'aller */
function avance(b,joy,dt,borne=dansEau){const l=Math.hypot(joy.x,joy.y),sx=Math.sin(b.a),sz=Math.cos(b.a);let gaz=0,tourne=0;if(l>.12){const e0=Math.atan2(joy.x,joy.y)-b.a,e=Math.atan2(Math.sin(e0),Math.cos(e0));tourne=limite(e*4,-4,4)*Math.min(1,.35+l);gaz=l*Math.max(.3,Math.cos(e))}
  b.w+=(tourne-b.w)*Math.min(1,dt*11);b.a+=b.w*dt;const v=b.vx*sx+b.vz*sz,la=b.vx*Math.cos(b.a)-b.vz*sx,na=v+(gaz*10-v*2)*dt,nl=la*Math.exp(-4*dt);b.vx=sx*na+Math.cos(b.a)*nl;b.vz=sz*na-sx*nl;b.x+=b.vx*dt;b.z+=b.vz*dt;const[x,z]=borne(b.x,b.z);if(Math.abs(x-b.x)>1e-6){b.x=x;b.vx*=.5}if(Math.abs(z-b.z)>1e-6){b.z=z;b.vz*=.5}
  b.roul+=(-b.w*.04*Math.min(1,Math.abs(na)/2)-b.roul)*Math.min(1,dt*6)}
const neuf=(x,z,a)=>({x,z,a,vx:0,vz:0,w:0,roul:0,q:0});
/* un ordi : il se place au hasard dans sa zone et vise près de l'endroit où il a vu quelqu'un. Un fantôme lâche sa bombe par là aussi */
function joueOrdi(autres,cote=0){const h=()=>Math.random()-.5,[x,z]=dansZone(cote)(h()*REGLES.L,h()*REGLES.H),o=autres[Math.random()*autres.length|0]||{x:0,z:0},cx=limite(o.x+h()*7,-10,10),cz=limite(o.z+h()*7,-6,6);return{x,z,a:Math.atan2(cx-x,cz-z),bx:cx,bz:cz,m:Math.random()<.35?1:0,tx:cx,tz:cz}}
if(typeof module!=='undefined')module.exports={REGLES,grossit,explosionTonneau,evite,ecarte,calculeTirs,calculeBombes,calculeTorpilles,joueOrdi,dansEau,tireAuSort};
