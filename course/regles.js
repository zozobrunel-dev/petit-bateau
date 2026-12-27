/* LES RÈGLES : les réglages, les circuits, la conduite et les voitures de l'ordi. Tout est commun à l'ordinateur et aux portables.
   Une unité = la longueur d'une voiture. x = vers la droite du plan, y = vers le bas du plan. Angle 0 = vers la droite, puis dans le sens des aiguilles d'une montre. */
const REGLES={
  PLACES:6,                      /* voitures au départ */
  TOURS:4,                       /* tours par course */
  POINTS:[10,7,5,3,2,1],         /* points du 1er au 6e */
  DECOMPTE:4,                    /* secondes avant le départ : 3, 2, 1, partez */
  APRES:30,                      /* quand le premier humain est arrivé, les autres ont encore ce temps-là */
  MAX:300                        /* une course dure 5 minutes au plus */
};
const CONDUITE={VMAX:17, ACCEL:11, FREIN:26, ARRIERE:4.5, GRAVITE:28, TOURNE:3.1};
const LARGE=76, HAUTE=46;        /* la pièce */
const PISTE=2.25, BORD=2.75;     /* demi-largeur de la piste, puis du vibreur jusqu'au rail */
const limite=(v,a,b)=>Math.min(b,Math.max(a,v)), toile=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}, mod=(a,n)=>((a%n)+n)%n;
const ecart=a=>{a=mod(a,Math.PI*2);return a>Math.PI?a-Math.PI*2:a}, doux=t=>{t=limite(t,0,1);return t*t*(3-2*t)};
/* un hasard qui redonne toujours la même suite pour la même graine */
const graine=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- les voitures ---------- */
const COULEURS=[['#e5231f','Rouge'],['#1668e3','Bleu'],['#ffc800','Jaune'],['#1fa64a','Vert'],['#ff7a12','Orange'],['#7d3fe0','Violet'],['#ff64a8','Rose'],['#12b8c4','Turquoise'],['#f4f4ef','Blanc'],['#2b2e36','Noir']];
const FORMES=['Buggy','Monster','Rallye','Formule','Pick-up','GT'];
/* ce qui vient du réseau est vérifié avant d'être utilisé */
const propreLook=l=>l&&typeof l==='object'?{f:limite(l.f|0,0,FORMES.length-1),t:limite(l.t|0,0,COULEURS.length-1)}:null;

/* ---------- les circuits ----------
   pts : le tracé, dans le sens de la course ; le départ est au premier point. bosses : [où (0 à 1), sorte]. */
const CIRCUITS=[
  {nom:'Le salon',pts:[[36,40],[50,40],[62,38.5],[70,31],[71,19],[66,9.5],[56,9],[50.5,16],[45,22],[36,22.5],[28,20.5],[21,14.5],[11,14],[5.5,20.5],[8,28.5],[7,36],[14,41],[25,40]],
   bosses:[[.075,'saut'],[.33,'double'],[.86,'vagues']]},
  {nom:'La cuisine',pts:[[30,40.5],[46,40.5],[60,41],[69,36.5],[70.5,27],[68,17],[60,13],[52.5,17.5],[51.5,26],[45,31.5],[37.5,28],[35.5,19],[29,13.5],[19,13],[17,20.5],[23,26],[20.5,33],[14.5,31],[11.5,24.5],[6.5,23.5],[4.8,30],[6.5,38],[15,41]],
   bosses:[[.09,'double'],[.52,'saut'],[.24,'vagues']]},
  {nom:'La chambre',pts:[[30,41],[18,41.3],[7.5,38.5],[5.5,30],[12,24.5],[20,28],[27.5,31.5],[34,26],[31.5,18],[22,16.5],[13.5,14],[14.5,6],[25,4.6],[38,6],[50,9.5],[62,9.5],[70.5,14],[71,24],[66,30],[56,30],[50,35],[42,40]],
   bosses:[[.055,'saut'],[.46,'vagues'],[.555,'double']]},
  {nom:'Le garage',pts:[[17,40],[9,38],[5,30],[7,21],[13.5,14.5],[23,13.5],[31,18],[39,24],[47,30.5],[55,37.5],[64,40],[71,34],[69.5,25.5],[60,23.5],[58,17.5],[66,13],[63,6],[53,5.5],[46,13.5],[39,24],[32,34],[26,39]],
   bosses:[[.135,'saut'],[.66,'double']],pont:[7,3.7,6,13]}
];
/* les formes de bosses : [longueur, hauteur(u de 0 à longueur)] */
const BOSSES={
  saut:[5.4,u=>u<4.8?1.15*Math.pow(u/4.8,1.35):1.15*(1-(u-4.8)/.6)],
  double:[9,u=>{const b=v=>v<0||v>3.4?0:v<2.9?.75*v/2.9:.75*(1-(v-2.9)/.5);return b(u)+b(u-5.4)}],
  vagues:[10.5,u=>.34*(.5-.5*Math.cos(u/3.5*Math.PI*2))]
};
const PAS=.5;
/* fabrique le circuit : une liste de points tous les PAS, avec la direction (a), la courbure (k), la hauteur (h) et la trajectoire idéale (o) */
function creeCircuit(num){
  const C=CIRCUITS[num],P=C.pts,m=P.length,brut=[];
  for(let i=0;i<m;i++){const[a,b,c,d]=[-1,0,1,2].map(q=>P[mod(i+q,m)]);for(let j=0;j<60;j++){const t=j/60,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);brut.push([f(0),f(1),i])}}
  let tot=0;const D=brut.map((p,i)=>{const q=brut[(i+1)%brut.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),o=tot;tot+=l;return o});
  const n=Math.round(tot/PAS),pas=tot/n,X=[],Y=[],coin=new Array(m);let k=0;for(let i=0;i<n;i++){const s=i*pas;while(k<brut.length-1&&D[k+1]<=s)k++;const p=brut[k],q=brut[(k+1)%brut.length],e=(k+1<brut.length?D[k+1]:tot)-D[k],t=(s-D[k])/e;X.push(p[0]+(q[0]-p[0])*t);Y.push(p[1]+(q[1]-p[1])*t);coin[p[2]]??=i}
  const A=X.map((_,i)=>Math.atan2(Y[(i+1)%n]-Y[mod(i-1,n)],X[(i+1)%n]-X[mod(i-1,n)])),lisse=(L,r)=>L.map((_,i)=>{let s=0;for(let j=-r;j<=r;j++)s+=L[mod(i+j,n)];return s/(2*r+1)});
  const K=lisse(A.map((a,i)=>ecart(A[(i+1)%n]-A[mod(i-1,n)])/(2*pas)),3),H=new Array(n).fill(0),zones=[];
  for(const[ou,sorte]of C.bosses){const[L,f]=BOSSES[sorte],d=Math.round(ou*n);zones.push([d,Math.round(L/pas),sorte]);for(let i=0;i*pas<=L;i++)H[(d+i)%n]=Math.max(H[(d+i)%n],f(i*pas))}
  let pont=null;if(C.pont){const[coinA,h,plat,rampe]=C.pont,c=coin[coinA],R=Math.ceil((plat+rampe)/pas);for(let j=-R;j<=R;j++){const u=Math.abs(j)*pas;H[mod(c+j,n)]=u<plat?h:h*doux(1-(u-plat)/rampe)}pont=[c,Math.ceil((plat+rampe*.45)/pas)]}
  /* la trajectoire idéale : large, corde, large. Un élastique tendu entre les deux bords */
  const O=new Array(n).fill(0),nx=i=>-Math.sin(A[i]),ny=i=>Math.cos(A[i]),W=PISTE-.75;for(let r=0;r<700;r++)for(let i=r%2;i<n;i+=2){const g=mod(i-6,n),d=(i+6)%n,mx=(X[g]+nx(g)*O[g]+X[d]+nx(d)*O[d])/2,my=(Y[g]+ny(g)*O[g]+Y[d]+ny(d)*O[d])/2;O[i]=limite((mx-X[i])*nx(i)+(my-Y[i])*ny(i),-W,W)}
  const IX=X.map((x,i)=>x+nx(i)*O[i]),IY=Y.map((y,i)=>y+ny(i)*O[i]),IK=X.map((_,i)=>{const g=mod(i-5,n),d=(i+5)%n,a=Math.atan2(IY[i]-IY[g],IX[i]-IX[g]),b=Math.atan2(IY[d]-IY[i],IX[d]-IX[i]);return Math.abs(ecart(b-a))/Math.max(.1,Math.hypot(IX[d]-IX[g],IY[d]-IY[g])/2)});
  /* la vitesse possible à chaque endroit, en freinant à temps */
  const V=lisse(IK,2).map(k=>Math.min(CONDUITE.VMAX,Math.sqrt(30/Math.max(k,.02))));for(let r=0;r<2;r++)for(let i=n-1;i>=0;i--){const v=V[(i+1)%n];V[i]=Math.min(V[i],Math.sqrt(v*v+2*13*pas))}
  return{num,nom:C.nom,n,pas,L:tot,X,Y,A,K,H,O,IX,IY,V,zones,pont}}

/* où est un point sur le circuit : cherche autour de l'indice i. Rend [indice exact, écart au milieu (+ = à droite)] */
function repere(c,x,y,i,r=8){let b=i,m=1e9;const i0=Math.round(i);for(let j=i0-r;j<=i0+r;j++){const q=mod(j,c.n),d=(c.X[q]-x)**2+(c.Y[q]-y)**2;if(d<m){m=d;b=j}}
  const q=mod(b,c.n),ca=Math.cos(c.A[q]),sa=Math.sin(c.A[q]),dx=x-c.X[q],dy=y-c.Y[q];return[b+limite((dx*ca+dy*sa)/c.pas,-.6,.6),-dx*sa+dy*ca]}
const auSol=(c,i)=>{const a=mod(Math.floor(i),c.n),t=i-Math.floor(i);return c.H[a]+(c.H[(a+1)%c.n]-c.H[a])*t};
/* les places sur la grille : derrière la ligne, en quinconce */
function place(c,rang){const i=-(3+rang*2)/c.pas,q=mod(Math.round(i),c.n),d=rang%2?1.15:-1.15;return{x:c.X[q]-Math.sin(c.A[q])*d,y:c.Y[q]+Math.cos(c.A[q])*d,a:c.A[q],vx:0,vy:0,z:c.H[q],vz:0,i,d,w:0,air:false,choc:0,glisse:0}}

/* ---------- la conduite ----------
   o : la voiture ; cmd : {t: volant de -1 à 1, g: gaz 0..1, f: frein 0 ou 1}. Avance de dt secondes. */
function roule(o,cmd,dt,c,force=1){
  const C=CONDUITE,ca=Math.cos(o.a),sa=Math.sin(o.a);let vf=o.vx*ca+o.vy*sa,vl=-o.vx*sa+o.vy*ca;const V=C.VMAX*force,surVibreur=Math.abs(o.d)>PISTE;o.choc=0;
  if(!o.air){
    if(cmd.f){vf>0?vf=Math.max(0,vf-C.FREIN*dt):vf=Math.max(-C.ARRIERE,vf-9*dt)}
    else if(cmd.g>0){if(vf<V)vf=Math.min(V,vf+C.ACCEL*force*cmd.g*(1.25-vf/V*1.02)*dt+(vf<0?14*dt:0))}
    else vf-=Math.sign(vf)*Math.min(Math.abs(vf),(3+Math.abs(vf)*.35)*dt);
    if(surVibreur&&vf>V*.72)vf-=9*dt;
    /* les pneus : ils tiennent, sauf si on braque trop fort en allant vite ou en freinant. Glisser coûte de la vitesse */
    const dur=Math.abs(cmd.t)*limite(vf/V,0,1),tient=cmd.f&&vf>5?2.6:9-5.2*dur*dur,av=Math.abs(vl);vl*=Math.exp(-tient*dt);vf-=Math.sign(vf)*Math.min(Math.abs(vf),av*dt*.55);
  }
  const but=cmd.t*C.TOURNE*limite(vf/4.5,-1,1)*(1-.3*limite(vf/V,0,1))*(cmd.f&&vf>5?1.2:1);o.w+=(but-o.w)*Math.min(1,dt*(o.air?1.5:11));o.a+=o.w*dt;
  if(o.air){/* en l'air, on continue tout droit */}else{const x=Math.cos(o.a),y=Math.sin(o.a);
    /* la voiture a tourné, mais son élan garde un peu l'ancienne direction */
    const vx=ca*vf-sa*vl,vy=sa*vf+ca*vl;o.vx=vx;o.vy=vy;o.glisse=Math.abs(-vx*y+vy*x)}
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  let[i,d]=repere(c,o.x,o.y,o.i);
  /* le rail : on rebondit un peu et on frotte */
  const R=BORD-.42;if(Math.abs(d)>R){const q=mod(Math.round(i),c.n),s=Math.sign(d),nx=-Math.sin(c.A[q])*s,ny=Math.cos(c.A[q])*s,e=Math.abs(d)-R;o.x-=nx*e;o.y-=ny*e;const vn=o.vx*nx+o.vy*ny;if(vn>0){o.choc=vn;o.vx-=nx*vn*1.35;o.vy-=ny*vn*1.35;const f=1-Math.min(.5,vn*.045);o.vx*=f;o.vy*=f;
      /* le nez se remet dans le sens du rail */
      const sens=Math.cos(o.a-c.A[q])>=0?c.A[q]:c.A[q]+Math.PI;o.a+=ecart(sens-o.a)*Math.min(.5,vn*.06)}
    o.vx*=1-.8*dt;o.vy*=1-.8*dt;[i,d]=repere(c,o.x,o.y,i,3)}
  o.i=i;o.d=d;
  /* la hauteur : on suit la piste, et on décolle quand elle descend trop vite */
  const h=auSol(c,i),avant=o.z;if(o.air){o.vz-=C.GRAVITE*dt;o.z+=o.vz*dt;if(o.z<=h){o.tombe=-o.vz;o.z=h;o.air=false;o.vz=0}}
  else{const chute=o.vz-C.GRAVITE*dt;if(h<avant+chute*dt-.004&&o.vz>.5){o.air=true;o.vz=Math.min(chute,6.5);o.z=avant+o.vz*dt}else{o.vz=limite((h-avant)/dt,-12,9);o.z=h}}
  return o}
/* deux voitures se touchent : pousse « o » loin de « p » ; chacun s'occupe de sa voiture. Rend la force du choc */
function pousse(o,p){const dx=o.x-p.x,dy=o.y-p.y,l=Math.hypot(dx,dy),R=.98;if(l>=R||l<1e-3||Math.abs((o.z||0)-(p.z||0))>.7)return 0;const nx=dx/l,ny=dy/l,e=(R-l)*.5;o.x+=nx*e;o.y+=ny*e;const v=(o.vx-p.vx)*nx+(o.vy-p.vy)*ny;if(v<0){o.vx-=nx*v*.62;o.vy-=ny*v*.62;return-v}return 0}

/* ---------- les voitures de l'ordi ---------- */
const NIVEAUX=[['Facile',.8],['Moyen',.9],['Difficile',.985]];
/* o.style (0..1) : chaque voiture a son caractère. autres : pour doubler sans rentrer dedans */
function pilote(o,c,niveau,autres,t){
  const v=Math.hypot(o.vx,o.vy),f=NIVEAUX[niveau][1]*(1-.05*o.style),loin=(2.6+v*.24)/c.pas,q=mod(Math.round(o.i+loin),c.n);let d=c.O[q]*.9+Math.sin(t*.7+o.style*40)*.25;
  for(const p of autres){if(p===o)continue;const e=(p.i-o.i)*c.pas;if(e>.2&&e<4.5&&Math.abs(p.d-o.d)<1.15&&Math.hypot(p.vx,p.vy)<v+1.5){d=p.d>0?p.d-1.7:p.d+1.7;break}}
  d=limite(d,-PISTE+.5,PISTE-.5);const x=c.X[q]-Math.sin(c.A[q])*d,y=c.Y[q]+Math.cos(c.A[q])*d,e=ecart(Math.atan2(y-o.y,x-o.x)-o.a),va=c.V[mod(Math.round(o.i+v*.1/c.pas),c.n)]*(.8+.2*f);
  /* coincée contre un rail : elle recule un peu */
  o.bloque=v<1.2?(o.bloque||0)+1:Math.max(0,(o.bloque||0)-2);if(o.bloque>90)o.recule=55,o.bloque=0;if(o.recule>0){o.recule--;return{t:-Math.sign(e),g:0,f:1}}
  return{t:limite(e*2.7,-1,1),g:v<va?1:0,f:v>va*1.13?1:0,force:f}}
const temps=s=>{s=Math.max(0,s);const m=s/60|0,r=(Math.floor(s*100)/100%60).toFixed(2).padStart(m?5:4,'0').replace('.',',');return m?`${m}:${r}`:r};
const rangTexte=r=>r===1?'1er':r+'e';
