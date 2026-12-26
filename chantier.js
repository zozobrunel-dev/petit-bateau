/* LE CHANTIER : 10 formes de bateau (et le fantôme, quand on a coulé), une couleur et un emblème dessiné, assemblés dans le navigateur.
   forme<k>.webp : 64 angles (8 x 8 cases de 256), avec les parties à colorer en blanc.
   plan<k>.webp : rouge ~100 = prend la couleur ; rouge 255 = l'emblème, et vert/bleu disent quel point du dessin s'y trouve.
   Un look : {f (forme), t (couleur), d (dessin)}. Le dessin est un texte : des traits séparés par « . »,
   chacun = numéro de feutre, taille, puis deux lettres par point (grille de 64 x 64). */
const FORMES=['Le remorqueur','Le canard','Le pirate','Le sous-marin','Le requin','La baleine','Le hot-dog','Le drakkar','Le trône','La baignoire','Le fantôme'], FANTOME=10;
const COULEURS=[['#f2432f','rouge'],['#ff8a1f','orange'],['#ffc629','jaune'],['#62cc3c','vert','verte'],['#2f6bea','bleu','bleue'],['#8450e6','violet','violette'],['#ff7fb4','rose'],['#ffffff','blanc','blanche'],['#9a6238','marron'],['#414d5e','noir','noire']];
const FEUTRES=['#1b2633','#ec2f2f','#ff8a1f','#ffc400','#2fae45','#2466e0','#8a3fd6','#ff5fa2','#ffffff'], TAILLES=[2.6,5,10], DESSIN_MAX=2400, LETTRES='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', CASE=256, NB=64;
const nomDe=l=>`${FORMES[l.f]} ${COULEURS[l.t][/^La /.test(FORMES[l.f])&&COULEURS[l.t][2]?2:1]}`, hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
/* ce qui vient du réseau est vérifié avant d'être utilisé */
function propreLook(l){if(!l||typeof l!=='object')return null;const n=(v,m)=>Math.min(m,Math.max(0,v|0));return{f:n(l.f,9),t:n(l.t,COULEURS.length-1),d:(typeof l.d==='string'?l.d:'').slice(0,DESSIN_MAX).split('.').filter(s=>/^[0-8][0-2]([A-Za-z0-9_-]{2})+$/.test(s)).join('.')}}
const cleLook=l=>{let h=7;for(const c of l.d)h=(h*31+c.charCodeAt(0))|0;return`${l.f}.${l.t}.${l.d.length}.${h}`};
/* dessine l'emblème dans un carré de côté n, sur fond blanc */
function traceEmbleme(g,d,n){const e=n/64;g.fillStyle='#fff';g.fillRect(0,0,n,n);g.lineCap=g.lineJoin='round';for(const s of d.split('.')){if(s.length<4)continue;g.strokeStyle=FEUTRES[s[0]];g.lineWidth=TAILLES[s[1]]*e;const p=[];for(let i=2;i+1<s.length;i+=2)p.push([(LETTRES.indexOf(s[i])+.5)*e,(LETTRES.indexOf(s[i+1])+.5)*e]);
  g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(p[p.length-1][0]+.01,p[p.length-1][1]);g.stroke()}}
const toile=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}, lisible=c=>c.getContext('2d',{willReadFrequently:true});
const images=new Map(), image=n=>{let i=images.get(n);if(!i){const e=new Image();i={e,ok:false,q:new Promise(r=>{e.onload=()=>(e.decode?e.decode():Promise.resolve()).catch(()=>{}).then(()=>{i.ok=true;r()})})};e.src=n+'?v=13';images.set(n,i)}return i};
/* certains navigateurs très protégés faussent la lecture des images : dans ce cas on garde le bateau blanc */
const FIABLE=(()=>{try{const g=lisible(toile(2));g.fillStyle='rgb(100,50,200)';g.fillRect(0,0,2,2);const d=g.getImageData(0,0,2,2).data;return[100,50,200].every((v,i)=>Math.abs(d[i]-v)<9&&Math.abs(d[i+12]-v)<9)}catch{return false}})();
const brouillon=lisible(toile(CASE));
/* colorie une case (x,y) de l'image a avec le plan b */
function colorie(a,b,x,y,rgb,emb){const c=toile(CASE),g=c.getContext('2d'),q=brouillon;q.clearRect(0,0,CASE,CASE);q.drawImage(a,x,y,CASE,CASE,0,0,CASE,CASE);if(!FIABLE){g.drawImage(q.canvas,0,0);return c}
  const I=q.getImageData(0,0,CASE,CASE),D=I.data;q.drawImage(b,x,y,CASE,CASE,0,0,CASE,CASE);const M=q.getImageData(0,0,CASE,CASE).data;
  for(let i=0;i<D.length;i+=4){const r=M[i];if(r<50)continue;if(r<200){D[i]*=rgb[0]/255;D[i+1]*=rgb[1]/255;D[i+2]*=rgb[2]/255;continue}
    const u=M[i+1]/255*62.99,v=(1-M[i+2]/255)*62.99,X=u|0,Y=v|0,fx=u-X,fy=v-Y,o=(Y*64+X)*4;for(let k=0;k<3;k++)D[i+k]*=((emb[o+k]*(1-fx)+emb[o+4+k]*fx)*(1-fy)+(emb[o+256+k]*(1-fx)+emb[o+260+k]*fx)*fy)/255}
  g.putImageData(I,0,0);return c}
const pixelsEmbleme=d=>{const g=lisible(toile(64));traceEmbleme(g,d,64);return g.getImageData(0,0,64,64).data};
/* un bateau peint. montre(g,i) dessine l'angle i dans g et rend false si l'image n'est pas encore arrivée. Chaque angle n'est colorié qu'une fois. */
const peints=new Map();
function peinture(l){const k=cleLook(l);let p=peints.get(k);if(p){peints.delete(k);peints.set(k,p);return p}
  const a=image(`forme${l.f}.webp`),b=image(`plan${l.f}.webp`),rgb=hex(COULEURS[l.t][0]),cases=[];let emb=null;
  p={quand:Promise.all([a.q,b.q]),montre(g,i){if(!a.ok||!b.ok)return false;emb=emb||pixelsEmbleme(l.d);const c=cases[i]||(cases[i]=colorie(a.e,b.e,(i%8)*CASE,(i>>3)*CASE,rgb,emb));g.clearRect(0,0,CASE,CASE);g.drawImage(c,0,0);return true},
    /* prépare tous les angles à l'avance, un par un, pour que le premier virage ne saccade pas */
    chauffe(){if(p.chaud||!FIABLE)return;p.chaud=true;let i=0;const suite=()=>{if(peints.get(k)!==p||i>=64)return;emb=emb||pixelsEmbleme(l.d);while(i<64&&cases[i])i++;if(i<64)cases[i]=colorie(a.e,b.e,(i%8)*CASE,(i>>3)*CASE,rgb,emb);setTimeout(suite,25)};suite()}};
  peints.set(k,p);if(peints.size>9)peints.delete(peints.keys().next().value);return p}
/* une petite image du bateau, tout de suite, sans charger les 64 angles */
function vignette(l,c=toile(CASE)){const a=image('vues.webp'),b=image('vuesplan.webp'),k=c.dataset.k=cleLook(l);const f=()=>{if(c.dataset.k!==k)return;const g=c.getContext('2d');g.clearRect(0,0,CASE,CASE);g.drawImage(colorie(a.e,b.e,l.f%5*CASE,(l.f/5|0)*CASE,hex(COULEURS[l.t][0]),pixelsEmbleme(l.d)),0,0)};a.ok&&b.ok?f():Promise.all([a.q,b.q]).then(f);return c}
/* les dessins des bateaux de l'ordinateur : étoile, cœur, sourire, éclair */
const trait=(f,t,...p)=>f+''+t+p.map(n=>LETTRES[n]).join('');
const DESSINS=[trait(3,2,32,8,39,25,57,26,43,37,48,55,32,45,16,55,21,37,7,26,25,25,32,8),trait(1,2,32,54,12,34,10,18,22,12,32,22,42,12,54,18,52,34,32,54)+'.'+trait(1,2,20,24,44,24,32,42,24,30,40,30),[trait(0,2,20,20,20,24),trait(0,2,44,20,44,24),trait(0,1,12,38,20,50,32,54,44,50,52,38)].join('.'),trait(2,2,38,6,18,34,34,34,24,58,48,26,32,26,38,6)];
const lookHasard=(evite=[])=>{let f;do f=Math.random()*10|0;while(evite.some(l=>l.f===f));let t;do t=Math.random()*COULEURS.length|0;while(evite.some(l=>l.t===t));return{f,t,d:DESSINS[Math.random()*4|0]}};
