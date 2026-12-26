/* LES RÈGLES : les réglages, le labyrinthe et le look des bonshommes. Tout est commun à l'ordinateur et aux portables. */
const REGLES={
  MEMO:15,      /* secondes pour mémoriser le plan */
  PLAN:15,      /* le plan revient toutes les 15 secondes... */
  VU:3,         /* ...pendant 3 secondes */
  APRES:45,     /* quand quelqu'un est arrivé, les autres ont encore ce temps-là */
  MAX:300,      /* une partie dure 5 minutes au plus */
  VITESSE:1.3   /* cases par seconde */
};
/* nombre de cases par côté, et longueur visée pour le chemin de chacun jusqu'au milieu */
const TAILLES=[['Petit',13,19],['Moyen',17,32],['Grand',21,41]];
const limite=(v,a,b)=>Math.min(b,Math.max(a,v)), toile=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* un hasard qui redonne toujours la même suite pour la même graine */
const graine=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- le labyrinthe ----------
   {n, m} : n cases par côté ; m : un chiffre par case, 1 = passage vers la droite, 2 = passage vers le bas. Le milieu est une clairière de 3 x 3 cases. */
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
function passe(l,x,y,d){const[a,b]=DIRS[d],X=x+a,Y=y+b;if(X<0||Y<0||X>=l.n||Y>=l.n)return false;return d===1?!!(l.m[y*l.n+x]&1):d===2?!!(l.m[y*l.n+x]&2):d===3?!!(l.m[Y*l.n+X]&1):!!(l.m[Y*l.n+X]&2)}
function ouvre(l,x,y,d){const[a,b]=DIRS[d],X=x+a,Y=y+b;if(d===1)l.m[y*l.n+x]|=1;else if(d===2)l.m[y*l.n+x]|=2;else if(d===3)l.m[Y*l.n+X]|=1;else l.m[Y*l.n+X]|=2}
const COINS=n=>[[0,0],[n-1,n-1],[n-1,0],[0,n-1]];
/* combien de pas de chaque case jusqu'au milieu */
function distances(l){const n=l.n,c=n>>1,D=new Int16Array(n*n).fill(-1),f=[[c,c]];D[c*n+c]=0;for(let i=0;i<f.length;i++){const[x,y]=f[i];for(let d=0;d<4;d++)if(passe(l,x,y,d)){const X=x+DIRS[d][0],Y=y+DIRS[d][1];if(D[Y*n+X]<0){D[Y*n+X]=D[y*n+x]+1;f.push([X,Y])}}}return D}
function pousseLabyrinthe(n,R){
  const l={n,m:new Uint8Array(n*n)},c=n>>1,vu=new Uint8Array(n*n),clair=(x,y)=>Math.abs(x-c)<2&&Math.abs(y-c)<2,file=[];
  for(let y=c-1;y<=c+1;y++)for(let x=c-1;x<=c+1;x++){vu[y*n+x]=1;if(x<c+1)ouvre(l,x,y,1);if(y<c+1)ouvre(l,x,y,2)}
  /* quatre portes, une par côté de la clairière */
  for(let d=0;d<4;d++){const[a,b]=DIRS[d],k=(R()*3|0)-1,x=c+a+(a?0:k),y=c+b+(b?0:k);ouvre(l,x,y,d);vu[(y+b)*n+x+a]=1;file.push([x+a,y+b])}
  while(file.length){const i=R()<.72?file.length-1:R()*file.length|0,[x,y]=file[i],o=[];for(let d=0;d<4;d++){const X=x+DIRS[d][0],Y=y+DIRS[d][1];if(X>=0&&Y>=0&&X<n&&Y<n&&!vu[Y*n+X])o.push(d)}
    if(!o.length){file.splice(i,1);continue}const d=o[R()*o.length|0],X=x+DIRS[d][0],Y=y+DIRS[d][1];ouvre(l,x,y,d);vu[Y*n+X]=1;file.push([X,Y])}
  /* quelques culs-de-sac percés, pour qu'il y ait plusieurs chemins */
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!clair(x,y)&&R()<.12){const o=[0,1,2,3].filter(d=>passe(l,x,y,d));if(o.length!==1)continue;const f=[0,1,2,3].filter(d=>{const X=x+DIRS[d][0],Y=y+DIRS[d][1];return d!==o[0]&&X>=0&&Y>=0&&X<n&&Y<n&&!clair(X,Y)});if(f.length)ouvre(l,x,y,f[R()*f.length|0])}
  return l}
/* on en fabrique beaucoup et on garde le plus juste : les quatre coins à la même distance du milieu */
function creeLabyrinthe(taille=1,g=Math.random()*1e9|0){const[,n,vise]=TAILLES[taille],R=graine(g);let mieux=null,note=1e9;
  for(let i=0;i<900&&note>1;i++){const l=pousseLabyrinthe(n,R),D=distances(l),L=COINS(n).map(([x,y])=>D[y*n+x]),max=Math.max(...L),min=Math.min(...L),q=(max-min)*2.5+Math.max(0,Math.abs((max+min)/2-vise)-2);if(q<note){note=q;mieux=l;l.L=L}}
  mieux.g=g;return mieux}
const ecritLab=l=>({n:l.n,g:l.g,m:Array.from(l.m).join('')});
const litLab=o=>o&&o.n>4&&o.n<40&&typeof o.m==='string'&&o.m.length===o.n*o.n&&/^[0-3]+$/.test(o.m)?{n:o.n,g:o.g|0,m:Uint8Array.from(o.m,Number)}:null;
/* les murs : [x1,y1,x2,y2] en cases, un par bord fermé */
function murs(l){const M=[],n=l.n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!y)M.push([x,0,x+1,0]);if(!x)M.push([0,y,0,y+1]);if(!(l.m[y*n+x]&1))M.push([x+1,y,x+1,y+1]);if(!(l.m[y*n+x]&2))M.push([x,y+1,x+1,y+1])}return M}
/* les buissons fleuris : des repères, au même endroit sur le plan et dans le labyrinthe */
const FLEURS=['#ff4f7b','#fff3f0','#ffc531','#b678ff','#ff8a3c','#6fb7ff'];
function fleurs(l){const R=graine(l.g+77),n=l.n,c=n>>1,F=[];for(let i=0;i<400&&F.length<FLEURS.length*2;i++){const x=R()*n|0,y=R()*n|0;if(Math.abs(x-c)<3&&Math.abs(y-c)<3||COINS(n).some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<3)||F.some(f=>Math.hypot(f[0]-x,f[1]-y)<n/5))continue;F.push([x,y,F.length%FLEURS.length])}return F}
/* l'angle de départ : 0 = vers le haut du plan, puis dans le sens des aiguilles d'une montre */
const angleDepart=(l,x,y)=>[0,1,2,3].filter(d=>passe(l,x,y,d))[0]*Math.PI/2;

/* ---------- le bonhomme ----------
   Un look : {t (couleur), d (dessin du brassard)}. Le dessin est un texte : des traits séparés par « . », chacun = numéro de feutre, taille, puis deux lettres par point. */
const COULEURS=[['#ee3b2f','Rouge'],['#2478f0','Bleu'],['#ffc414','Jaune'],['#8a47e8','Violet'],['#ff6fae','Rose'],['#ff861c','Orange'],['#12b5b0','Turquoise'],['#2a2f3a','Noir']];
const FEUTRES=['#1d2430','#ee3b2f','#ff861c','#ffc414','#28a745','#2478f0','#8a47e8','#ff6fae','#ffffff'], NOMS_FEUTRES=['Noir','Rouge','Orange','Jaune','Vert','Bleu','Violet','Rose','Gomme'], TRAITS=[2.4,5,10], DESSIN_MAX=2200, LETTRES='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/* ce qui vient du réseau est vérifié avant d'être utilisé */
function propreLook(l){if(!l||typeof l!=='object')return null;return{t:limite(l.t|0,0,COULEURS.length-1),d:(typeof l.d==='string'?l.d:'').slice(0,DESSIN_MAX).split('.').filter(s=>/^[0-8][0-2]([A-Za-z0-9_-]{2})+$/.test(s)).join('.')}}
const cleLook=l=>{let h=7;for(const c of l.d)h=(h*31+c.charCodeAt(0))|0;return`${l.t}.${l.d.length}.${h}`};
/* le brassard, 3 de large pour 2 de haut, dans un rectangle de largeur w */
function traceBrassard(g,d,w,h=w*2/3){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.lineCap=g.lineJoin='round';for(const s of d.split('.')){if(s.length<4)continue;g.strokeStyle=FEUTRES[s[0]];g.lineWidth=TRAITS[s[1]]*w/64;const p=[];for(let i=2;i+1<s.length;i+=2)p.push([(LETTRES.indexOf(s[i])+.5)*w/64,(LETTRES.indexOf(s[i+1])+.5)*h/64]);
  g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(p[p.length-1][0]+.01,p[p.length-1][1]);g.stroke()}}
/* le bonhomme dessiné à plat, pour l'ordinateur : il montre son brassard, le bras plié */
function dessineBonhomme(cv,look,gai=0){const g=cv.getContext('2d'),e=cv.width/100,c=COULEURS[look.t][0];g.setTransform(e,0,0,e,0,0);g.clearRect(0,0,100,cv.height/e);g.lineCap=g.lineJoin='round';
  const membre=l=>{g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  const tout=(col,w)=>{g.strokeStyle=col;g.lineWidth=w;membre([[44,96],[48,72],[48,42]]);membre([[56,96],[48,72]]);membre(gai?[[48,46],[30,34],[20,14]]:[[48,46],[34,58],[31,74]]);membre(gai?[[48,46],[80,44],[86,18]]:[[48,46],[82,46],[84,68]]);g.beginPath();g.arc(48,24,w>8?17:14.5,0,7);g.fillStyle=col;g.fill()};
  tout('#fff',11);tout(c,6.5);g.fillStyle=look.t===7?'#fff':'#1d2430';for(const x of[43.5,53.5]){g.beginPath();g.arc(x,23,2,0,7);g.fill()}
  const b=toile(180,120);traceBrassard(b.getContext('2d'),look.d,180);g.fillStyle=c;g.fillRect(57,35,25,18);g.drawImage(b,58.5,36.5,22,15)}
const minutes=s=>{s=Math.round(s);return s<60?s+'\u00a0s':`${s/60|0}\u00a0min\u00a0${String(s%60).padStart(2,'0')}`};
