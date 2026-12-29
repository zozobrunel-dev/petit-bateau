/* LES RÈGLES, partagées par l'ordinateur et les portables : la mer, les bateaux, les îles, les déplacements. Aucune image ici.
   Repère : x et z à plat, y en hauteur, en mètres. Un bateau regarde vers +z dans son propre repère ; son bâbord (gauche) est vers +x. */
const PI=Math.PI, TAU=PI*2, lim=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, lisse=(a,b,v)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)},
  ecart=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d}, vers=(v,c,p)=>v<c?Math.min(c,v+p):Math.max(c,v-p), hyp=Math.hypot, nombre=(v,d=0)=>Number.isFinite(+v)?+v:d;
const alea=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---- les réglages qu'on a envie de toucher ---- */
const REGLES={PLACES:6, G:14, V0:48, VITESSE:11.5, PV:100, BOULETS:10, PLANCHES:5, VIANDES:5, LOIN:75, RAPPEL:260, REAPPARAIT:6, SQUELETTE:9};
const MUNITIONS=[
  {nom:'Boulet',effet:'Fait un trou dans la coque'},
  {nom:'Explosif',effet:'Fait trois trous d’un coup'},
  {nom:'Chaîne',effet:'Déchire les voiles : il n’avance plus'},
  {nom:'Boulet de feu',effet:'Met le feu au bateau'},
  {nom:'Boulet dansant',effet:'Les squelettes dansent et ne tirent plus'}];
const BONUS=[
  {nom:'Coque cloutée',effet:'L’eau entre deux fois moins vite'},{nom:'Grandes voiles',effet:'Le bateau va plus vite'},
  {nom:'Poudre noire',effet:'Chaque boulet fait plus de dégâts'},{nom:'Cœurs de requin',effet:'Toute l’équipe a plus de vie'},{nom:'Lames affûtées',effet:'Les épées frappent plus fort'}];
const OBJETS=['Épée','Planches','Seau','Viande','Musique'];

/* ---- les vagues : la même formule ici et dans le dessin de la mer (mer.js) ---- */
const VAGUES=[[.30,.115,.065,.95,0],[.20,-.09,.17,1.2,1.7],[.12,.27,-.10,1.65,4.1],[.07,.21,.38,2.1,2.6]];/* hauteur, kx, kz, vitesse, départ */
function calme(M,x,z){let k=1;for(const i of M.iles){const d=hyp(x-i.x,z-i.z);if(d<i.R*1.7)k=Math.min(k,mix(.22,1,lisse(i.R*.9,i.R*1.7,d)))}return k}
function vague(M,x,z,t){let h=0;for(const v of VAGUES)h+=v[0]*Math.sin(v[1]*x+v[2]*z+v[3]*t+v[4]);return h*calme(M,x,z)}

/* ---- les bateaux : un seul plan, quatre tailles ---- */
const PONT=2.1, CALE=-.55, DUNETTE=1.1, LISSE=.8;/* hauteurs : pont, fond de la cale, dunette au-dessus du pont, rambarde */
const TYPES=[['Cotre',15,5.6,[2.6],[1.0]],['Brick',20,6.6,[1.1,6],[-1.5,3.2]],['Frégate',25,7.6,[-.4,6.6],[-3,1.4,4.6]],['Galion',30,8.6,[-1.9,4.5,10.2],[-4.4,0,3,6.8]]].map(([nom,L,B,mats,sabords],n)=>{
  const T={n,nom,L,B,mats,zq:-L/2+L*.2+1};T.h0=T.zq+1.9;T.h1=T.h0+3.2;T.c0=T.zq-1.2;T.c1=L*.3;T.barre=T.zq-1;T.cabestan=L/2-2.9;T.sx=B/2-1.65;
  T.large=z=>{const u=lim((z+L/2)/L,0,1);return B/2*(u<.45?mix(.78,1,Math.sin(u/.45*PI/2)):Math.pow(1-Math.pow((u-.45)/.55,2.4),.8))};
  T.cale=z=>Math.max(.3,T.large(z)*.82-.15);
  T.canons=sabords.flatMap(z=>[1,-1].map(s=>({s,z,x:s*(T.large(z)-.75)})));/* s : 1 bâbord, -1 tribord */
  T.trous=[];const nb=3+n;for(let i=0;i<nb;i++)for(const s of[1,-1]){const z=mix(T.c0+.9,T.c1-.7,i/(nb-1));T.trous.push({s,z,x:s*T.cale(z),y:CALE+.75+(i%2)*.35})}
  T.feux=[];for(let i=0;i<4+n;i++)T.feux.push({x:(i%2?-1:1)*(1.2+.1*n),z:mix(T.zq+1,T.c1+1,i/(3+n))});
  T.tonneaux=[{k:'boulets',x:1.55,z:mats[0]+1.05,y:PONT},{k:'viande',x:1.3,z:T.h1+1.3,y:CALE},{k:'planches',x:-1.3,z:T.h1+1.3,y:CALE},{k:'special',x:-1.55,z:mats[0]+1.05,y:PONT}];
  T.echelle=T.zq+1;
  T.obst=[...mats.map(z=>[0,z,.28,-9,9]),...T.canons.map(c=>[c.x,c.z,.42,PONT-.5,PONT+.7]),...T.tonneaux.map(b=>[b.x,b.z,.42,b.y-.5,b.y+1]),[0,T.cabestan,.5,PONT-.5,PONT+1],[0,T.barre,.3,PONT+DUNETTE-.5,PONT+DUNETTE+1]];
  return T});
const dansTrappe=(T,x,z)=>Math.abs(x)<.72&&z>T.h0&&z<T.h1, dansEscalier=(T,x,z)=>Math.abs(Math.abs(x)-T.sx)<.55&&z>=T.zq&&z<T.zq+1.6;
/* le plancher sous les pieds, dans le repère du bateau ; -99 : rien, on est dehors */
function solNavire(T,x,z,y){if(Math.abs(z)>T.L/2||Math.abs(x)>T.large(z))return-99;let s=-99;const haut=y+.55,essaie=v=>{if(v<=haut&&v>s)s=v};
  if(z>T.c0&&z<T.c1&&Math.abs(x)<T.cale(z)+.05)essaie(CALE);
  if(dansTrappe(T,x,z))essaie(mix(PONT,CALE,(z-T.h0)/(T.h1-T.h0)));else if(z>=T.zq)essaie(PONT);else essaie(PONT+DUNETTE);
  if(dansEscalier(T,x,z))essaie(mix(PONT+DUNETTE,PONT,(z-T.zq)/1.6));return s}
function mur(T,x,z,y,r=.28){
  if(y<PONT-.35){/* dans la cale ou sur les marches de la trappe */
    if(dansTrappe(T,x,z))return false;if(z<T.c0+r||z>T.c1-r||Math.abs(x)>T.cale(z)-r)return true;return y+1.55>PONT}
  const bord=T.large(z),rampe=(z<T.zq?PONT+DUNETTE:PONT)+LISSE;
  if(y<rampe&&(Math.abs(x)>bord-r||z<-T.L/2+r))return true;
  return z<T.zq+r*.5&&!dansEscalier(T,x,z)&&!dansEscalier(T,x,z+.3)&&y<PONT+DUNETTE-.5}
/* avance p={x,y,z} de (dx,dz) sur un bateau en glissant le long des murs */
function glisse(T,p,dx,dz){const n=Math.max(1,Math.ceil(hyp(dx,dz)/.12));dx/=n;dz/=n;
  for(let i=0;i<n;i++){const la=mur(T,p.x,p.z,p.y);
    if(la||!mur(T,p.x+dx,p.z,p.y))p.x+=la&&mur(T,p.x+dx,p.z,p.y)&&Math.abs(p.x+dx)>Math.abs(p.x)?0:dx;
    if(la||!mur(T,p.x,p.z+dz,p.y))p.z+=dz;
    else if(dz&&!dx){/* le bord est arrondi : on glisse vers le milieu */const q=-Math.sign(p.x)*Math.abs(dz)*.8;if(!mur(T,p.x+q,p.z+dz,p.y)){p.x+=q;p.z+=dz}}
    if(Math.abs(p.x)>T.large(p.z)-.28&&p.y<PONT+LISSE&&p.y>PONT-.35&&Math.abs(p.x)<T.large(p.z)+.1)p.x=Math.sign(p.x)*Math.max(0,T.large(p.z)-.29);
    for(const[ox,oz,r,y0,y1]of T.obst){if(p.y<y0||p.y>y1)continue;const ex=p.x-ox,ez=p.z-oz,d=hyp(ex,ez),m=r+.26;if(d<m&&d>1e-4){const nx=ox+ex/d*m,nz=oz+ez/d*m;if(!mur(T,nx,nz,p.y,.2)){p.x=nx;p.z=nz}}}}}
/* où est le bateau sur l'eau : hauteur, tangage, roulis. Les mêmes partout, car tout vient de l'heure */
function pose(M,n,t){const T=TYPES[n.T],s=Math.sin(n.a),c=Math.cos(n.a),f=T.L*.36,l=T.B*.42,h=(x,z)=>vague(M,n.x+c*x+s*z,n.z-s*x+c*z,t),av=h(0,f),ar=h(0,-f),g=h(l,0),d=h(-l,0);
  let y=(av+ar+g+d)/4-n.eau*1.05,tang=(ar-av)/(2*f)*.7,roul=(g-d)/(2*l)*.45+lim(n.va*n.v*.12,-.09,.09);
  if(n.coule>0){const q=n.coule;y-=Math.pow(q,1.7)*.5;tang-=Math.min(.55,q*.07);roul+=Math.min(.4,q*.04)*(n.id%2?1:-1)}
  n.y=y;n.tang=tang;n.roul=roul;return n}
/* passer du bateau au monde et retour (lacet, puis tangage, puis roulis, comme three.js en ordre YXZ) */
function dehors(n,x,y,z,o={}){let c=Math.cos(n.roul),s=Math.sin(n.roul),X=x*c-y*s,Y=x*s+y*c;c=Math.cos(n.tang);s=Math.sin(n.tang);const Y2=Y*c-z*s,Z=Y*s+z*c;c=Math.cos(n.a);s=Math.sin(n.a);o.x=n.x+X*c+Z*s;o.y=n.y+Y2;o.z=n.z-X*s+Z*c;return o}
function dedans(n,x,y,z,o={}){x-=n.x;y-=n.y;z-=n.z;let c=Math.cos(n.a),s=Math.sin(n.a);const X=x*c-z*s,Z=x*s+z*c;c=Math.cos(n.tang);s=Math.sin(n.tang);const Y=y*c+Z*s,Z2=-y*s+Z*c;c=Math.cos(n.roul);s=Math.sin(n.roul);o.x=X*c+Y*s;o.y=-X*s+Y*c;o.z=Z2;return o}
/* vitesse donnée par une voile : l = longueur sortie (0 à 1), a = angle (-1 à 1), vent venant pousser vers W.a */
const ANGLE_VOILE=.95, prise=(n,v,W)=>Math.max(0,Math.cos(ecart(W.a,n.a+v.a*ANGLE_VOILE))), pousse=(n,v,W)=>v.l*(.42+.58*prise(n,v,W));

/* ---- le monde : un port, trois îles, l'île au trésor, des rochers ---- */
const NOMS_ILES=['Port-Mangrove','Île du Perroquet','Île des Dents','Île du Volcan','Île du Crâne'];
function creeMonde(graine){const r=alea(graine),s=r()<.5?-1:1,j=v=>(r()-.5)*v;
  const I=[[0,0,96,.05],[s*(250+j(80)),640+j(60),78,.28],[-s*(300+j(90)),1200+j(80),86,.34],[s*(280+j(90)),1800+j(80),92,.26],[-s*(90+j(80)),2480+j(60),118,.2]];
  const C=[[[-20,-38,52,20],[34,-46,38,12],[-52,8,26,6]],[[4,-8,44,17],[-26,18,24,7]],[[0,0,20,30],[-30,-18,17,24],[26,-22,15,19],[18,28,13,14]],[[0,-10,58,38],[34,24,22,7]],[[0,-34,56,36],[-46,-4,30,16],[46,-4,30,16]]];
  const M={graine,iles:I.map(([x,z,R,irr],n)=>({n,x,z,R,irr,s:n?r()*TAU:0,cols:C[n].map(([a,b,q,h])=>({x:a,z:b,r:q,h})),nom:NOMS_ILES[n]})),rochers:[],quais:[]};
  /* le coffre est sur la plage qui regarde l'arrivée des pirates */
  for(const i of M.iles){if(!i.n)continue;const p=M.iles[i.n-1],a=Math.atan2(p.x-i.x,p.z-i.z)+j(.5),R=rayon(i,Math.sin(a),Math.cos(a));i.coffre={x:i.x+Math.sin(a)*(R-15),z:i.z+Math.cos(a)*(R-15),a};if(i.n===4)i.cols=[[0,-34,50,30],[50,-10,28,14],[-50,-10,28,14]].map(([x,z,r,h])=>({x:x*Math.cos(a)+z*Math.sin(a),z:-x*Math.sin(a)+z*Math.cos(a),r,h}))}
  for(let n=0;n<26;n++){const i=M.iles[1+n%4],a=r()*TAU,d=i.R*1.7+30+r()*150,x=i.x+Math.sin(a)*d,z=i.z+Math.cos(a)*d;if(M.iles.every(k=>hyp(x-k.x,z-k.z)>k.R*1.5+20)&&hyp(x,z)>230&&hyp(Math.sin(a-(i.coffre.a)),1-Math.cos(a-i.coffre.a))>.5)M.rochers.push({x,z,r:3+r()*6,h:4+r()*11,g:r()})}
  M.quais=[{x0:-2.2,x1:2.2,z0:78,z1:136,y:2.3},{x0:-14,x1:-2.2,z0:100,z1:104.4,y:2.3},{x0:-11,x1:11,z0:66,z1:78,y:2.3}];
  M.cabanes=[{x:-17,z:52,r:5,a:.4,k:0},{x:17,z:54,r:4.2,a:-.5,k:1},{x:-36,z:36,r:4,a:.9,k:2},{x:36,z:36,r:4,a:-.8,k:1}];
  return M}
function rayon(i,sx,cz){const t=Math.atan2(sx,cz);return i.R*(1+i.irr*(.5*Math.sin(2*t+i.s)+.3*Math.sin(3*t+2.1*i.s)+.2*Math.sin(5*t+3.7*i.s)))}
function relief(i,x,z){const dx=x-i.x,dz=z-i.z,d=hyp(dx,dz);if(d>i.R*1.9)return-14;const R=rayon(i,dx,dz),u=d/R;if(u>1)return Math.max(-14,-(d-R)*.3);
  let h=2.4*(1-u*u*u);for(const c of i.cols){const q=((dx-c.x)**2+(dz-c.z)**2)/(c.r*c.r);if(q<1)h+=c.h*(1-q)*(1-q)*(1+.12*Math.sin(dx*.35+i.s)*Math.cos(dz*.31))}
  if(i.n===3){const q=(dx*dx+(dz+10)**2)/180;if(q<1)h-=16*(1-q)}/* le cratère */return h}
function terrain(M,x,z){let h=-14;for(const i of M.iles)if(Math.abs(x-i.x)<i.R*1.9&&Math.abs(z-i.z)<i.R*1.9)h=Math.max(h,relief(i,x,z));return h}
function solMonde(M,x,z,y){let h=terrain(M,x,z);for(const q of M.quais)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&q.y<=y+.7&&q.y>h)h=q.y;return h}
const AMARRE=B=>({x:2.2+B/2+.35,z:117,a:0});/* la place du bateau au port */

/* ---- le tir ---- */
function vitesseTir(n,c,la,ta,v=REGLES.V0){/* la : visée gauche-droite par rapport au canon, ta : hauteur */const a=n.a+c.s*PI/2+la,ch=Math.cos(ta);return{x:Math.sin(a)*ch*v+Math.sin(n.a)*n.v,y:Math.sin(ta)*v,z:Math.cos(a)*ch*v+Math.cos(n.a)*n.v}}
const boucheCanon=(n,c,o)=>dehors(n,c.x+c.s*1.15,PONT+.95,c.z,o);
const balle=(b,t,o={})=>{const q=t-b.t0;o.x=b.x+b.vx*q;o.y=b.y+b.vy*q-REGLES.G*q*q/2;o.z=b.z+b.vz*q;return o};
/* le hameçon : il descend, accroche, monte et repose le pirate sur le pont. t en secondes ; d = départ, a = arrivée */
const CROCHET=[1.1,2.4,4.6,5.6];
function crochet(t,d,a){const[t0,t1,t2,t3]=CROCHET,H=26;if(t<t0)return{x:d.x,y:d.y,z:d.z,h:mix(40,0,lisse(0,t0,t))};if(t<t1)return{x:d.x,y:d.y+H*lisse(t0,t1,t),z:d.z,h:0};if(t<t2){const k=lisse(t1,t2,t);return{x:mix(d.x,a.x,k),y:mix(d.y+H,a.y+12,k),z:mix(d.z,a.z,k),h:0}}return{x:a.x,y:mix(a.y+12,a.y,lisse(t2,t3,t)),z:a.z,h:0}}

/* ---- la garde-robe et le bateau : [nom, choix...] ; un look est une liste de numéros ---- */
const PEAUX=['#f6d2b4','#eab98f','#d39a6a','#b57a4c','#8d5a36','#643d26','#7fae6e','#8fb4c9'],POILS=['#1d1512','#4a2c1a','#8a5226','#c98a3a','#e8cf8b','#a5301c','#9aa0a6','#f1efe8','#2f7f86','#7a3f8f'],
  TISSUS=['#a3271f','#d8702a','#e0b23c','#3f7a3b','#1f7f7a','#2b5c9e','#27304d','#6a3a7d','#e9e0cb','#2a2528','#7a4a2b','#c65a86'];
const LOOK=[
  {c:'peau',t:'Peau',o:'Peau',q:PEAUX},{c:'corps',t:'Peau',o:'Carrure',n:['Fine','Normale','Costaud']},{c:'tatoue',t:'Peau',o:'Tatouages',n:['Aucun','Bras','Visage','Torse','Partout']},
  {c:'cheveux',t:'Tête',o:'Cheveux',n:['Rasé','Courts','Longs','Queue','Crête','Tresses']},{c:'poil',t:'Tête',o:'Couleur',q:POILS},{c:'barbe',t:'Tête',o:'Barbe',n:['Aucune','Moustache','Bouc','Courte','Longue','Tressée']},
  {c:'chapeau',t:'Tête',o:'Chapeau',n:['Aucun','Bandana','Tricorne','Capitaine','Bonnet','Paille']},{c:'qchapeau',t:'Tête',o:'Couleur du chapeau',q:TISSUS},{c:'yeux',t:'Tête',o:'Lunettes',n:['Aucune','Cache-œil','Rondes','Noires','Monocle']},
  {c:'haut',t:'Habits',o:'Haut',n:['Chemise','Marinière','Gilet','Manteau','Torse nu']},{c:'qhaut',t:'Habits',o:'Couleur du haut',q:TISSUS},{c:'bas',t:'Habits',o:'Bas',n:['Pantalon','Bermuda','Jupe']},{c:'qbas',t:'Habits',o:'Couleur du bas',q:TISSUS},
  {c:'main',t:'Extras',o:'Main gauche',n:['Main','Crochet']},{c:'jambe',t:'Extras',o:'Jambes',n:['Bottes','Pieds nus','Jambe de bois']},{c:'bijou',t:'Extras',o:'Bijoux',n:['Aucun','Boucle','Collier','Tout']},{c:'instrument',t:'Extras',o:'Instrument',n:['Concertina','Violon','Flûte','Tambour']}];
const EMBLEMES=['Crâne','Sabres','Ancre','Poulpe','Cœur','Étoile','Requin','Sans'],PROUES=['Sans','Crâne','Poulpe','Dragon','Requin'];
const BATEAU=[{c:'coque',o:'Coque',q:['#8a5530','#5b3420','#b98a52','#7c2a20','#2a4a63','#2f5a48','#3a3340','#d8cdb4']},{c:'liston',o:'Bordure',q:TISSUS},{c:'voile',o:'Voiles',q:['#efe3c6','#a3271f','#2a2528','#2b5c9e','#e0b23c','#3f7a3b','#6a3a7d','#d8702a']},{c:'embleme',o:'Emblème',n:EMBLEMES},{c:'qembleme',o:'Couleur de l’emblème',q:['#1f1a1c','#f4ecd8','#a3271f','#e0b23c','#1f7f7a']},{c:'proue',o:'Figure de proue',n:PROUES}];
const propre=(D,l)=>D.map((d,i)=>lim(nombre(l?.[i])|0,0,(d.q||d.n).length-1)), hasard=(D,r=Math.random)=>D.map(d=>r()*(d.q||d.n).length|0), lire=(D,l)=>Object.fromEntries(D.map((d,i)=>[d.c,d.q?d.q[l[i]]:l[i]]));
const SURNOMS=['Barbe-Sel','Œil-de-Morue','Crochetor','Rhum-Arrangé','La Mouette','Patte-Folle','Dent-d’Or','Le Bernard','Tribord','La Sardine','Gros-Orteil','Marée-Basse'];
const TAILLE=n=>n<3?0:n<5?1:n<6?2:3;/* le bateau de l'équipage, selon le nombre de pirates */
if(typeof module!=='undefined')module.exports={PI,TAU,lim,mix,lisse,ecart,vers,hyp,nombre,alea,REGLES,MUNITIONS,BONUS,OBJETS,VAGUES,calme,vague,PONT,CALE,DUNETTE,LISSE,TYPES,dansTrappe,dansEscalier,solNavire,mur,glisse,pose,dehors,dedans,ANGLE_VOILE,prise,pousse,creeMonde,rayon,relief,terrain,solMonde,AMARRE,vitesseTir,boucheCanon,balle,crochet,CROCHET,LOOK,BATEAU,propre,hasard,lire,SURNOMS,TAILLE};
