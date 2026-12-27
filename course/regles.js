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
const PISTE=2.75, BORD=3.25;     /* demi-largeur de la piste, puis du vibreur jusqu'au rail */
const limite=(v,a,b)=>Math.min(b,Math.max(a,v)), toile=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}, mod=(a,n)=>((a%n)+n)%n;
const ecart=a=>{a=mod(a,Math.PI*2);return a>Math.PI?a-Math.PI*2:a}, doux=t=>{t=limite(t,0,1);return t*t*(3-2*t)};
/* un hasard qui redonne toujours la même suite pour la même graine */
const graine=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- les kartings : une seule forme, tout le reste se personnalise ----------
   Un look : t carrosserie, j jantes, v vitre, m motif, d dessin au doigt (un texte : des traits séparés par « . », chacun = feutre, taille, puis deux lettres par point). */
const COULEURS=[['#e5231f','Rouge'],['#1668e3','Bleu'],['#ffc800','Jaune'],['#1fa64a','Vert'],['#ff7a12','Orange'],['#7d3fe0','Violet'],['#ff64a8','Rose'],['#12b8c4','Turquoise'],['#f4f4ef','Blanc'],['#2b2e36','Noir']];
const JANTES=[['#e9ebee','Argent'],['#e8b52a','Or'],['#1d1f25','Noir'],['#e5231f','Rouge'],['#1668e3','Bleu'],['#3ddb55','Vert fluo'],['#ff64a8','Rose'],['#ff7a12','Orange']];
const VITRES=[['#27303c','Fumée'],['#2f7fe0','Bleue'],['#ff8a1f','Orange'],['#c22be0','Violette'],['#1fae7a','Verte'],['#e3b21a','Dorée'],['#e0342f','Rouge'],['#bcd9e8','Claire']];
const MOTIFS=['Uni','Bandes','Flammes','Éclair','Damier','Étoiles','Pois','Camouflage'];
const FEUTRES=['#1d2430','#ffffff','#e5231f','#ff7a12','#ffc800','#1fa64a','#1668e3','#ff64a8'], NOMS_FEUTRES=['Noir','Blanc','Rouge','Orange','Jaune','Vert','Bleu','Rose'], TRAITS=[2.4,5,10], DESSIN_MAX=900, LETTRES='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/* ce qui vient du réseau est vérifié avant d'être utilisé */
const propreLook=l=>l&&typeof l==='object'?{t:limite(l.t|0,0,9),j:limite(l.j|0,0,7),v:limite(l.v|0,0,7),m:limite(l.m|0,0,7),d:(typeof l.d==='string'?l.d:'').slice(0,DESSIN_MAX).split('.').filter(s=>/^[0-7][0-2]([A-Za-z0-9_-]{2})+$/.test(s)).join('.')}:null;
const cleLook=l=>{let h=7;for(const c of l.d)h=(h*31+c.charCodeAt(0))|0;return[l.t,l.j,l.v,l.m,l.d.length,h].join('.')};
/* la peinture des flancs et du capot, deux fois plus large que haute : couleur, motif, puis le dessin */
function peins(g,l,w,h=w/2){const c=COULEURS[l.t][0],clair=l.t===8||l.t===2,b=clair?'#1d2430':'#ffffff',R=graine(l.m*9+2),e=h/64;g.save();g.fillStyle=c;g.fillRect(0,0,w,h);g.scale(e,e);const W=128,H=64,tr=p=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};g.fillStyle=b;
  if(l.m===1){g.fillRect(0,22,W,8);g.fillRect(0,35,W,4)}
  if(l.m===2)for(const[q,k]of[['#ffc800',1],['#ff7a12',.68],['#fff3b0',.36]]){g.fillStyle=l.t===2&&q==='#ffc800'?'#e5231f':q;g.beginPath();g.moveTo(0,0);for(let i=0;i<4;i++){const y=i*16;g.quadraticCurveTo(52*k,y,(98-i%2*22)*k,y+9);g.quadraticCurveTo(46*k,y+10,26*k,y+16)}g.lineTo(0,64);g.fill()}
  if(l.m===3){g.fillStyle=clair?'#1d2430':'#ffe14a';tr([[8,40],[62,8],[56,27],[118,18],[60,56],[68,36]])}
  if(l.m===4)for(let i=0;i<16;i++)for(let j=0;j<3;j++)if((i+j)%2)g.fillRect(i*8,40+j*8,8,8);
  if(l.m===5)for(const[x,y,q]of[[24,24,15],[64,40,18],[103,22,14],[44,53,7],[88,54,7]])tr(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-1.57,z=i%2?q*.45:q;return[x+Math.cos(a)*z,y+Math.sin(a)*z]}));
  if(l.m===6)for(let i=0;i<9;i++)for(let j=0;j<5;j++){g.beginPath();g.arc(i*16+(j%2)*8,j*14+4,4.4,0,7);g.fill()}
  if(l.m===7)for(let i=0;i<26;i++){g.fillStyle=i%2?'#0004':'#fff5';g.beginPath();g.ellipse(R()*W,R()*H,9+R()*13,5+R()*7,R()*3,0,7);g.fill()}
  g.restore();traceDessin(g,l.d,w,h)}
function traceDessin(g,d,w,h){g.lineCap=g.lineJoin='round';for(const s of d.split('.')){if(s.length<4)continue;g.strokeStyle=FEUTRES[s[0]];g.lineWidth=TRAITS[s[1]]*w/128;const p=[];for(let i=2;i+1<s.length;i+=2)p.push([(LETTRES.indexOf(s[i])+.5)*w/64,(LETTRES.indexOf(s[i+1])+.5)*h/64]);g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(p[p.length-1][0]+.01,p[p.length-1][1]);g.stroke()}}

/* ---------- les circuits ----------
   pts : le tracé, dans le sens de la course ; le départ est au premier point.
   relief : [x, y (où ça commence), sorte, ...réglages]. 'monte' : longueur de la rampe, hauteur, longueur en haut, puis 0 = on saute dans le vide ou n = descente de n.
   boosts : [x, y, écart au milieu]. */
const CIRCUITS=[
  {nom:'Le salon',pts:[[33,40],[48,40],[62,38.7],[70,31],[71.3,19.5],[67,10.2],[57.5,8.6],[51,14.5],[44.5,20.4],[36,21.6],[28,21],[18,19.9],[10,19.6],[5.2,24.5],[6,32],[9.5,38.5],[17,41],[25,40.2]],
   relief:[[39,40,'saut',6,1.5],[70.2,14.6,'monte',26,6.15,19.4,0]],boosts:[[36.4,40,0],[71.2,23,-.9],[37,21.6,0],[7.4,35.5,.6]]},
  {nom:'La cuisine',pts:[[28,40.5],[46,40.7],[60,41],[69,36.5],[70.5,27],[68,17],[60,13],[52.5,17.5],[51.5,26],[45,31.5],[37.5,28],[35.5,19],[29,13.5],[21.5,12.3],[15.7,14.6],[13.6,19.6],[16.3,24.2],[16.3,28.6],[12.4,31],[7.6,32.4],[5.2,36],[7.6,39.6],[13,41]],
   relief:[[37,40.6,'saut',7,2],[70.4,29.5,'vagues'],[58.4,13.3,'saut',4,.8]],boosts:[[34,40.6,0],[70.4,31.8,.7],[31.5,14.8,-.5],[10,31.7,0]]},
  {nom:'La chambre',pts:[[32,41],[18,41.3],[7.5,38.5],[5.5,30],[12,24.5],[20,28],[27.5,31.5],[34,26],[31.5,18],[22,16.9],[12.8,14.6],[12.8,7],[24,4.7],[38,6],[50,9.5],[62,9.5],[70.3,14],[71.3,23],[67.5,30.3],[58,32.6],[48,36],[41,39.8]],
   relief:[[26,41.2,'saut',5,1.2],[18.4,5,'double'],[70.9,16.5,'monte',15,3.3,6.6,0]],boosts:[[28.6,41.1,0],[33,5.2,.6],[64.4,31.4,0],[31.6,28.8,.9]]},
  {nom:'Le garage',pts:[[17,40],[9,38],[5,30],[7,21],[13.5,14.5],[22,13],[30.5,17.6],[39,24],[47,30.2],[55,36.4],[63.5,39.6],[70.8,35],[69.6,28.2],[63.8,25.4],[59.2,22.4],[58.3,17.8],[62.2,14.6],[65.8,11.3],[64.8,6.8],[60.2,4.8],[53,5.6],[46,13.5],[39,24],[32,34],[26,39]],
   relief:[[6.2,24.5,'saut',4.5,.9],[17,13.2,'monte',17,3.9,16.4,0],[55.8,5,'vagues']],boosts:[[26,14.8,0],[42.5,18.6,.6],[12,39.2,-.6]]}
];
const PAS=.5;
/* fabrique le circuit : une liste de points tous les PAS, avec la direction (A), la courbure (K), la hauteur (H), les trous (G : on vole), et la trajectoire idéale (O) */
function creeCircuit(num){
  const C=CIRCUITS[num],P=C.pts,m=P.length,brut=[];
  for(let i=0;i<m;i++){const[a,b,c,d]=[-1,0,1,2].map(q=>P[mod(i+q,m)]);for(let j=0;j<60;j++){const t=j/60,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);brut.push([f(0),f(1)])}}
  let tot=0;const D=brut.map((p,i)=>{const q=brut[(i+1)%brut.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),o=tot;tot+=l;return o});
  const n=Math.round(tot/PAS),pas=tot/n,X=[],Y=[];let k=0;for(let i=0;i<n;i++){const s=i*pas;while(k<brut.length-1&&D[k+1]<=s)k++;const p=brut[k],q=brut[(k+1)%brut.length],e=(k+1<brut.length?D[k+1]:tot)-D[k],t=(s-D[k])/e;X.push(p[0]+(q[0]-p[0])*t);Y.push(p[1]+(q[1]-p[1])*t)}
  const A=X.map((_,i)=>Math.atan2(Y[(i+1)%n]-Y[mod(i-1,n)],X[(i+1)%n]-X[mod(i-1,n)])),lisse=(L,r)=>L.map((_,i)=>{let s=0;for(let j=-r;j<=r;j++)s+=L[mod(i+j,n)];return s/(2*r+1)}),proche=(x,y)=>{let b=0,m=1e9;for(let i=0;i<n;i++){const d=(X[i]-x)**2+(Y[i]-y)**2;if(d<m){m=d;b=i}}return b};
  const K=lisse(A.map((a,i)=>ecart(A[(i+1)%n]-A[mod(i-1,n)])/(2*pas)),3),H=new Array(n).fill(0),G=new Array(n).fill(0),zones=[];
  for(const[x,y,sorte,...r]of C.relief){const d=proche(x,y);let L,f,vide=0;
    if(sorte==='saut'){const[l,h]=r;L=l;vide=1;f=u=>h*Math.pow(u/l,1.3)}
    else if(sorte==='double'){L=8.6;f=u=>{const b=v=>v<0||v>3.2?0:v<2.7?.7*v/2.7:.7*(1-(v-2.7)/.5);return b(u)+b(u-5.2)}}
    else if(sorte==='vagues'){L=10.5;f=u=>.34*(.5-.5*Math.cos(u/3.5*Math.PI*2))}
    else{const[l,h,plat,bas]=r;L=l+plat+bas;vide=!bas;f=u=>u<l?h*doux(u/l):u<l+plat?h:h*doux(1-(u-l-plat)/bas)}
    const N=Math.floor(L/pas);for(let i=0;i<=N;i++)H[(d+i)%n]=Math.max(H[(d+i)%n],f(i*pas));if(vide)G[(d+N)%n]=1;zones.push({i:d,n:N,sorte,h:H[(d+N)%n],r,vide})}
  const boosts=C.boosts.map(([x,y,d])=>({i:proche(x,y),d}));
  /* la trajectoire idéale : large, corde, large. Un élastique tendu entre les deux bords */
  const O=new Array(n).fill(0),nx=i=>-Math.sin(A[i]),ny=i=>Math.cos(A[i]),W=PISTE-.75;for(let r=0;r<700;r++)for(let i=r%2;i<n;i+=2){const g=mod(i-6,n),d=(i+6)%n,mx=(X[g]+nx(g)*O[g]+X[d]+nx(d)*O[d])/2,my=(Y[g]+ny(g)*O[g]+Y[d]+ny(d)*O[d])/2;O[i]=limite((mx-X[i])*nx(i)+(my-Y[i])*ny(i),-W,W)}
  const IX=X.map((x,i)=>x+nx(i)*O[i]),IY=Y.map((y,i)=>y+ny(i)*O[i]),IK=X.map((_,i)=>{const g=mod(i-5,n),d=(i+5)%n,a=Math.atan2(IY[i]-IY[g],IX[i]-IX[g]),b=Math.atan2(IY[d]-IY[i],IX[d]-IX[i]);return Math.abs(ecart(b-a))/Math.max(.1,Math.hypot(IX[d]-IX[g],IY[d]-IY[g])/2)});
  /* la vitesse possible à chaque endroit, en freinant à temps */
  const V=lisse(IK,2).map(k=>Math.min(CONDUITE.VMAX*1.35,Math.sqrt(30/Math.max(k,.02))));for(let r=0;r<2;r++)for(let i=n-1;i>=0;i--){const v=V[(i+1)%n];V[i]=Math.min(V[i],Math.sqrt(v*v+2*13*pas))}
  return{num,nom:C.nom,n,pas,L:tot,X,Y,A,K,H,G,O,IX,IY,V,zones,boosts}}

/* où est un point sur le circuit : cherche autour de l'indice i. Rend [indice exact, écart au milieu (+ = à droite)] */
function repere(c,x,y,i,r=8){let b=i,m=1e9;const i0=Math.round(i);for(let j=i0-r;j<=i0+r;j++){const q=mod(j,c.n),d=(c.X[q]-x)**2+(c.Y[q]-y)**2;if(d<m){m=d;b=j}}
  const q=mod(b,c.n),ca=Math.cos(c.A[q]),sa=Math.sin(c.A[q]),dx=x-c.X[q],dy=y-c.Y[q];return[b+limite((dx*ca+dy*sa)/c.pas,-.6,.6),-dx*sa+dy*ca]}
const auSol=(c,i)=>{const a=mod(Math.floor(i),c.n),t=i-Math.floor(i);if(c.G[a])return t<.02?c.H[a]:c.H[(a+1)%c.n];return c.H[a]+(c.H[(a+1)%c.n]-c.H[a])*t};
/* les places sur la grille : derrière la ligne, en quinconce */
function place(c,rang){const i=-(3+rang*2)/c.pas,q=mod(Math.round(i),c.n),d=rang%2?1.15:-1.15;return{x:c.X[q]-Math.sin(c.A[q])*d,y:c.Y[q]+Math.cos(c.A[q])*d,a:c.A[q],vx:0,vy:0,z:c.H[q],vz:0,i,d,w:0,air:false,choc:0,glisse:0,turbo:0,derive:0,tombe:0}}

/* ---------- la conduite ----------
   o : la voiture ; cmd : {t: volant de -1 à 1, g: gaz 0..1, f: frein 0 ou 1}. Avance de dt secondes. */
function roule(o,cmd,dt,c,force=1){
  const C=CONDUITE,ca=Math.cos(o.a),sa=Math.sin(o.a);let vf=o.vx*ca+o.vy*sa,vl=-o.vx*sa+o.vy*ca;const x0=o.x,y0=o.y;o.turbo=Math.max(0,(o.turbo||0)-dt);const T=o.turbo>0,V=C.VMAX*force*(T?1.34:1),surVibreur=Math.abs(o.d)>PISTE;o.choc=0;
  /* le drift : frein + volant en allant vite. Si on le tient assez longtemps, petit turbo à la sortie */
  const drift=!cmd.ia&&cmd.f&&Math.abs(cmd.t)>.35&&vf>6.5&&!o.air;if(drift)o.derive+=dt;else if(!o.air&&o.derive){if(o.derive>.55&&vf>5){o.turbo=Math.max(o.turbo,.45+Math.min(.65,o.derive*.4));o.pousse=1}o.derive=0}
  if(!o.air){
    if(drift)vf-=4.5*dt;
    else if(cmd.f){vf>0?vf=Math.max(0,vf-C.FREIN*dt):vf=Math.max(-C.ARRIERE,vf-9*dt)}
    else if(cmd.g>0||T){if(vf<V)vf=Math.min(V,vf+(C.ACCEL*force*(1.25-vf/V*1.02)+(T?15:0))*dt+(vf<0?14*dt:0));else vf-=7*dt}
    else vf-=Math.sign(vf)*Math.min(Math.abs(vf),(3+Math.abs(vf)*.35)*dt);
    if(surVibreur&&vf>V*.72)vf-=9*dt;
    /* les pneus : ils tiennent, sauf si on braque trop fort en allant vite ou en freinant. Glisser coûte de la vitesse */
    const dur=Math.abs(cmd.t)*limite(vf/V,0,1),tient=drift?2.4:cmd.f&&vf>5?2.6:9-5.2*dur*dur,av=Math.abs(vl);vl*=Math.exp(-tient*dt);vf-=Math.sign(vf)*Math.min(Math.abs(vf),av*dt*(drift?.12:.5));
    /* les plaques de boost */
    for(const b of c.boosts)if(Math.abs(ecart((o.i-b.i)/c.n*Math.PI*2))*c.n/(Math.PI*2)*c.pas<1.2&&Math.abs(o.d-b.d)<1.4){if(o.turbo<.8)o.pousse=2;o.turbo=1.05}
  }
  const but=cmd.t*C.TOURNE*limite(vf/4.5,-1,1)*(1-.3*limite(vf/C.VMAX,0,1))*(drift?1.25:cmd.f&&vf>5?1.2:1);o.w+=(but-o.w)*Math.min(1,dt*(o.air?1.5:11));o.a+=o.w*dt*(o.air?.45:1);
  if(!o.air){const x=Math.cos(o.a),y=Math.sin(o.a);/* la voiture a tourné, mais son élan garde un peu l'ancienne direction */o.vx=ca*vf-sa*vl;o.vy=sa*vf+ca*vl;o.glisse=Math.abs(-o.vx*y+o.vy*x)}
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  let[i,d]=repere(c,o.x,o.y,o.i);
  /* le bord : on rebondit un peu et on frotte. En l'air, on est juste gardé au-dessus de la piste */
  const R=BORD-.42;if(Math.abs(d)>R){const q=mod(Math.round(i),c.n),s=Math.sign(d),nx=-Math.sin(c.A[q])*s,ny=Math.cos(c.A[q])*s,e=Math.abs(d)-R;o.x-=nx*e;o.y-=ny*e;const vn=o.vx*nx+o.vy*ny;if(o.air){if(vn>0){o.vx-=nx*vn;o.vy-=ny*vn}}else{if(vn>0){o.choc=vn;o.vx-=nx*vn*1.35;o.vy-=ny*vn*1.35;const f=1-Math.min(.45,vn*.04);o.vx*=f;o.vy*=f;
      /* le nez se remet dans le sens du bord */
      const sens=Math.cos(o.a-c.A[q])>=0?c.A[q]:c.A[q]+Math.PI;o.a+=ecart(sens-o.a)*Math.min(.5,vn*.06)}
    o.vx*=1-.8*dt;o.vy*=1-.8*dt}[i,d]=repere(c,o.x,o.y,i,3)}
  /* la hauteur : on suit la piste, et on décolle quand elle descend trop vite */
  const h=auSol(c,i),avant=o.z;
  /* une marche trop haute (on recule contre un tremplin) : c'est un mur */
  if(h-avant>.55&&!(o.air&&o.vz>0)){o.x=x0;o.y=y0;o.choc=Math.hypot(o.vx,o.vy);o.vx*=-.3;o.vy*=-.3;return o}
  o.i=i;o.d=d;
  if(o.air){o.vz-=C.GRAVITE*dt;o.z+=o.vz*dt;if(o.z<=h){o.tombe=-o.vz;o.z=h;o.air=false;o.vz=0}}
  else{const chute=o.vz-C.GRAVITE*dt;if(h<avant+chute*dt-.004&&(o.vz>.5||avant-h>.25)){o.air=true;o.vz=Math.min(Math.max(0,chute),7.5);o.z=avant+o.vz*dt}else{o.vz=limite((h-avant)/dt,-12,9);o.z=h}}
  return o}
/* deux voitures se touchent : pousse « o » loin de « p » ; chacun s'occupe de sa voiture. Rend la force du choc */
function pousse(o,p){const dx=o.x-p.x,dy=o.y-p.y,l=Math.hypot(dx,dy),R=1;if(l>=R||l<1e-3||Math.abs((o.z||0)-(p.z||0))>.7)return 0;const nx=dx/l,ny=dy/l,e=(R-l)*.5;o.x+=nx*e;o.y+=ny*e;const v=(o.vx-p.vx)*nx+(o.vy-p.vy)*ny;if(v<0){/* façon auto-tamponneuse : ça cogne fort à l'œil et à l'oreille, mais on n'est presque pas dévié */const f=Math.min(2.4,-v*.36);o.vx+=nx*f;o.vy+=ny*f;return-v}return 0}
/* qui vient de se cogner ? L : [place, voiture]. Le même duo n'explose pas deux fois de suite. Chaque écran le calcule pour lui, rien ne passe par le réseau */
function creeChocs(){const vus=new Map();return(L,t)=>{const R=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const[ka,a]=L[i],[kb,b]=L[j],dx=a.x-b.x,dy=a.y-b.y,l=Math.hypot(dx,dy);if(l>1.06||l<1e-3||Math.abs((a.z||0)-(b.z||0))>.7)continue;const f=-((a.vx-b.vx)*dx+(a.vy-b.vy)*dy)/l,k=ka<kb?ka+'-'+kb:kb+'-'+ka;if(f<1.3||t-(vus.get(k)??-1e9)<480)continue;vus.set(k,t);R.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:((a.z||0)+(b.z||0))/2,f,a:ka,b:kb,t})}return R}}
/* le morceau du plan filmé de près pour le ralenti de l'arrivée : [x, y, largeur, hauteur] */
const zoneArrivee=c=>{const l=26,h=l*HAUTE/LARGE;return[limite(c.X[0]-3*Math.cos(c.A[0])-l/2,0,LARGE-l),limite(c.Y[0]-3*Math.sin(c.A[0])-h/2,0,HAUTE-h),l,h]};

/* ---------- les voitures de l'ordi ---------- */
const NIVEAUX=[['Facile',.8],['Moyen',.9],['Difficile',.985]];
/* o.style (0..1) : chaque voiture a son caractère. autres : pour doubler sans rentrer dedans */
function pilote(o,c,niveau,autres,t){
  const v=Math.hypot(o.vx,o.vy),f=NIVEAUX[niveau][1]*(1-.05*o.style),loin=(2.6+v*.24)/c.pas,q=mod(Math.round(o.i+loin),c.n);let d=c.O[q]*.9+Math.sin(t*.7+o.style*40)*.25;
  for(const p of autres){if(p===o)continue;const e=(p.i-o.i)*c.pas;if(e>.2&&e<5&&Math.abs(p.d-o.d)<1.15&&Math.hypot(p.vx,p.vy)<v+1.5){d=p.d>0?p.d-1.7:p.d+1.7;break}}
  d=limite(d,-PISTE+.5,PISTE-.5);const x=c.X[q]-Math.sin(c.A[q])*d,y=c.Y[q]+Math.cos(c.A[q])*d,e=ecart(Math.atan2(y-o.y,x-o.x)-o.a),va=c.V[mod(Math.round(o.i+v*.1/c.pas),c.n)]*(.8+.2*f);
  /* coincée contre un rail : elle recule un peu */
  o.bloque=v<1.2?(o.bloque||0)+1:Math.max(0,(o.bloque||0)-2);if(o.bloque>90)o.recule=55,o.bloque=0;if(o.recule>0){o.recule--;return{t:-Math.sign(e),g:0,f:1,ia:1}}
  return{t:limite(e*2.7,-1,1),g:v<va?1:0,f:v>va*1.13&&!o.air?1:0,force:f,ia:1}}
const temps=s=>{s=Math.max(0,s);const m=s/60|0,r=(Math.floor(s*100)/100%60).toFixed(2).padStart(m?5:4,'0').replace('.',',');return m?`${m}:${r}`:r};
const rangTexte=r=>r===1?'1er':r+'e';

/* ---------- suivre une voiture qui roule ailleurs ----------
   On reçoit sa position une vingtaine de fois par seconde, un peu en retard. On devine où elle est maintenant en la faisant avancer le long de la piste, puis on glisse doucement vers la bonne place : elle ne saute jamais.
   Un relevé : [heure, indice, écart, angle par rapport à la piste, vitesse le long de la piste, vitesse de côté, hauteur, vitesse verticale, en l'air, turbo] */
function releve(o,c,h){const q=mod(Math.round(o.i),c.n),A=c.A[q],ca=Math.cos(A),sa=Math.sin(A),r=(n,k=100)=>Math.round(n*k)/k;return[Math.round(h),r(o.i),r(o.d),r(ecart(o.a-A)),r(o.vx*ca+o.vy*sa),r(-o.vx*sa+o.vy*ca),r(o.z),r(o.vz||0,10),o.air?1:0,o.turbo>0?1:0]}
const bonReleve=r=>Array.isArray(r)&&r.length===10&&r.every(Number.isFinite)&&Math.abs(r[4])<40;
function creeSuiveur(){let s=null;const o={vu:false,x:0,y:0,z:0,a:0,i:0,d:0,b:0,vx:0,vy:0,vz:0,air:false,turbo:0,w:0};
  o.recoit=(r)=>{if(!s||r[0]>s[0]||r[0]<s[0]-3000){s=r}};
  o.oublie=()=>{s=null;o.vu=false};
  o.avance=(dt,c,h)=>{if(!s)return;const age=limite((h-s[0])/1000,0,.6),i=s[1]+s[4]*age/c.pas,d=limite(s[2]+s[5]*Math.min(age,.2),-BORD+.4,BORD-.4);
    const loin=Math.abs(i-o.i)*c.pas;if(!o.vu||loin>14){o.vu=true;o.i=i;o.d=d;o.b=s[3];o.z=s[6]}
    else{const k=1-Math.exp(-dt*7);let p=s[4]*dt/c.pas+(i-o.i)*k;/* jamais à reculons quand elle avance */if(s[4]>1)p=limite(p,s[4]*dt/c.pas*.35,s[4]*dt/c.pas*1.9);o.i+=p;o.d+=(d-o.d)*k;o.b+=ecart(s[3]-o.b)*(1-Math.exp(-dt*10))}
    const f=Math.floor(o.i),t=o.i-f,q=mod(f,c.n),e=(q+1)%c.n,A=c.A[q]+ecart(c.A[e]-c.A[q])*t,av=o.a,na=Math.sin(A),nc=Math.cos(A);o.x=c.X[q]+(c.X[e]-c.X[q])*t-na*o.d;o.y=c.Y[q]+(c.Y[e]-c.Y[q])*t+nc*o.d;o.a=A+o.b;o.w=dt?ecart(o.a-av)/dt:0;o.vx=nc*s[4]-na*s[5];o.vy=na*s[4]+nc*s[5];o.turbo=s[9];
    /* la hauteur : au sol on suit la piste, en l'air on calcule la chute */
    const sol=auSol(c,o.i),av2=o.z;if(s[8]||o.air&&o.z>sol+.05){const zz=s[8]?s[6]+s[7]*age-CONDUITE.GRAVITE/2*age*age:sol;o.vz-=CONDUITE.GRAVITE*dt;if(s[8]&&!o.air)o.vz=s[7];o.z+=o.vz*dt;o.z+=(zz-o.z)*(1-Math.exp(-dt*8));o.air=o.z>sol+.03;if(!o.air){o.z=sol;o.vz=0}}else{if(av2-sol>.5){o.air=true;o.vz=Math.max(0,Math.min(6,o.vz))}else{o.z=sol;o.air=false;o.vz=dt?limite((sol-av2)/dt,-9,9):0}}};
  return o}
/* l'heure de l'ordinateur, devinée par le portable : on garde les messages les plus rapides */
function creeHorloge(){let L=[],d=0,rtt=80;return{note(h,al,t){L.push([t,h-t,al]);while(L.length>60)L.shift();let m=L[0];for(const x of L)if(x[2]<m[2])m=x;rtt=m[2];d=m[1]+m[2]/2},heure:t=>t+d,get retard(){return rtt},get ok(){return L.length>0}}}

/* le tour record, tassé dans un texte court pour voyager jusqu'au portable : 5 nombres par point (temps, x, y, angle, hauteur), en 2 lettres chacun */
const serreTrace=L=>L.map(([t,x,y,a,z])=>[t*40,x*40,y*60,mod(a,Math.PI*2)*600,z*100].map(v=>{v=limite(Math.round(v),0,4095);return LETTRES[v>>6]+LETTRES[v&63]}).join('')).join('');
const ouvreTrace=s=>{const L=[];for(let i=0;i+10<=s.length;i+=10){const v=k=>LETTRES.indexOf(s[i+k*2])*64+LETTRES.indexOf(s[i+k*2+1]);L.push([v(0)/40,v(1)/40,v(2)/60,v(3)/600,v(4)/100])}return L};
