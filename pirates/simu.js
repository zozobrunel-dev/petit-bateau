/* LA PARTIE : tout ce qui se passe en mer, calculé par l'ordinateur 60 fois par seconde. Aucune image ici.
   Chaque portable déplace son propre pirate (aucun retard) ; la partie décide du reste : bateaux, squelettes, boulets, trous, vie.
   st d'un pirate : 0 libre, 2 porté, 3 dans un canon, 5 mort, 6 accroché au hameçon, 7 tiré comme un boulet. ref : numéro du bateau où il est, -1 s'il est ailleurs. */
if(typeof require!=='undefined'&&typeof lim==='undefined')Object.assign(globalThis,require('./regles.js'));
function creePartie(graine=Math.random()*1e9|0){
  let S,M;const J=new Map(),ici={},ici2={};let vJ=1;
  const r2=(v,k=100)=>Math.round(v*k)/k, al=Math.random;
  const neuf=(id,T,x,z,a,camp)=>({id,T,x,z,a,v:0,va:0,barre:0,camp,V:TYPES[T].mats.map(()=>({l:0,a:0})),ancre:1,trous:TYPES[T].trous.map(()=>0),feux:TYPES[T].feux.map(()=>0),eau:0,coule:0,danse:0,dechire:0,C:TYPES[T].canons.map(()=>({m:-1,la:0,ta:.12,qui:-1,cd:4+al()*4})),y:0,tang:0,roul:0,nid:0});
  function remise(g){graine=g??(al()*1e9|0);M=creeMonde(graine);const A=AMARRE(TYPES[0].B);
    S={t:S?.t||0,ph:'port',depuis:S?.t||0,etape:1,nettoye:false,W:{a:.5,c:.5},N:[neuf(0,0,A.x,A.z,0,0)],K:[],B:[],E:S?.E||[],ne:S?.ne||1,ids:1,caisses:[],special:[-1,2,2,2,2],bonus:[],reste:[0,1,2,3,4].sort(()=>al()-.5),vus:false,suite:[],stats:{navires:0,squelettes:0,boulets:0,trous:0,volants:0,debut:S?.t||0},bat:S?.bat||[0,2,0,0,0,0]};
    for(const p of J.values())auPort(p)}
  const doux=()=>{const n=vivants().length;return n<2?2:n<3?1.45:1};/* seul ou à deux, tout est plus tranquille */
  const nous=()=>S.N[0], T=n=>TYPES[n.T], navire=id=>S.N.find(n=>n.id===id), dit=(k,o={})=>{S.E.push({i:S.ne++,k,t:r2(S.t,1000),...o})}, bonus=b=>S.bonus.includes(b), vieMax=()=>REGLES.PV+(bonus(3)?40:0), parSlot=s=>[...J.values()].find(p=>p.s===s), vivants=()=>[...J.values()].filter(p=>p.pret);
  const pousse_=(p,ref,x,y,z,a)=>{p.ref=ref;p.x=x;p.y=y;p.z=z;if(a!==undefined)p.a=a;p.tp++}, libre=p=>{p.poste=null;const q=J.get(p.porte);if(q){q.st=0;q.par=null}p.porte=null}, place=(n,s)=>({x:(s%2?1:-1)*(1.1+(s>>1)*.55),y:PONT,z:T(n).h1+.7+(s>>1)*.1});
  function surPont(p){libre(p);p.st=0;p.par=null;const q=place(nous(),p.s);pousse_(p,0,q.x,q.y,q.z,0)}
  function auPort(p){libre(p);Object.assign(p,{st:0,pv:REGLES.PV,inv:[0,0,1],seau:0,mus:-1,par:null,canon:-1});pousse_(p,-1,(p.s%2?1:-1)*(.6+p.s*.12),2.3,86+p.s*1.6,.35)}
  /* ---- les pirates ---- */
  function entre(id){let s=0;while(parSlot(s))s++;const p={id,s,nom:SURNOMS[s*2%12],look:hasard(LOOK),pret:false,ref:-1,x:0,y:3,z:80,a:0,p:0,an:0,obj:0,st:0,pv:REGLES.PV,inv:[0,0,1],seau:0,tp:1,poste:null,porte:null,par:null,canon:-1,mus:-1,seq:0,ev:S.ne-1,jv:0,c:[0,0],cp:0,loin:0,bruit:0};J.set(id,p);auPort(p);vJ++;if(S.ph!=='port')surPont(p);taille();return p}
  function quitte(id){const p=J.get(id);if(!p)return;libre(p);if(p.canon>=0)nous().C[p.canon].qui=-1;for(const q of J.values())if(q.porte===id)q.porte=null;J.delete(id);vJ++;taille()}
  /* le bateau grandit avec l'équipage, tant qu'on est au port avec l'ancre au fond */
  function taille(){if(S.ph!=='port'||S.N[0].ancre<1)return;const k=TAILLE(Math.max(1,vivants().length||J.size));if(k===S.N[0].T)return;const A=AMARRE(TYPES[k].B);S.N[0]=neuf(0,k,A.x,A.z,0,0);for(const p of J.values()){libre(p);if(p.ref===0)surPont(p)}}
  const ou=(p,o={})=>{const n=p.ref>=0&&navire(p.ref);if(n)return dehors(n,p.x,p.y,p.z,o);o.x=p.x;o.y=p.y;o.z=p.z;return o};
  function blesse(p,d,x){if(p.st>=5||p.pv<=0||S.ph==='gagne')return;p.pv-=d;dit('aie',{s:p.s,d,...x});if(p.pv<=0)meurt(p)}
  function meurt(p){libre(p);if(p.canon>=0&&nous().C[p.canon])nous().C[p.canon].qui=-1;p.canon=-1;for(const q of J.values())if(q.porte===p.id)q.porte=null;p.par=null;p.pv=0;p.st=5;p.mort=S.t;p.mus=-1;dit('mort',{s:p.s})}
  const proche=(p,ref,x,z,d)=>p.ref===ref&&hyp(p.x-x,p.z-z)<d;
  const prends={
    look(p,l){p.look=propre(LOOK,l);vJ++},nom(p,n){p.nom=String(n||'').replace(/[<>&"]/g,'').trim().slice(0,14)||p.nom;vJ++},
    pret(p){if(!p.pret){p.pret=true;vJ++;taille();dit('arrive',{s:p.s})}},
    bateau(p,l){if(S.ph==='port'){S.bat=propre(BATEAU,l);vJ++}},
    poste(p,k,i=0){const n=nous();if(p.st||p.ref!==0||n.coule)return;if(k==='canon'&&(!n.C[i]||n.C[i].qui>=0&&J.get(p.porte)))return;if(k!=='ancre'&&[...J.values()].some(q=>q!==p&&q.poste&&q.poste.k===k&&q.poste.i===i))return;if(k==='voile'&&!n.V[i])return;p.poste={k,i};p.c=[0,0];p.cp=0;if(k==='canon')p.c=[n.C[i].la,n.C[i].ta]},
    quitte(p){p.poste=null},
    lache(p){const n=nous();if(p.ref===0&&n.ancre<1&&!n.lache){n.lache=1;dit('ancre',{s:p.s})}},
    coup(p){if(p.st||p.poste)return;let nb=0;const D=34*(bonus(4)?1.5:1);for(const k of S.K){if(k.st!==0||k.ref!==p.ref)continue;const dx=k.x-p.x,dz=k.z-p.z,d=hyp(dx,dz);if(d>2.5||Math.abs(k.y-p.y)>1.6||d>.7&&Math.abs(ecart(p.a,Math.atan2(dx,dz)))>.95)continue;nb++;touche(k,D,dx/(d||1)*2.6,dz/(d||1)*2.6,p)}},
    prend(p,k){const n=navire(p.ref);if(!n||n.coule)return;const b=T(n).tonneaux.find(b=>b.k===k);if(!b||hyp(p.x-b.x,p.z-b.z)>2.6)return;if(k==='boulets')p.inv[0]=REGLES.BOULETS;if(k==='planches')p.inv[1]=REGLES.PLANCHES;if(k==='viande')p.inv[2]=REGLES.VIANDES;dit('prend',{s:p.s})},
    mange(p){if(p.inv[2]>0&&p.pv<vieMax()&&p.st<5){p.inv[2]--;p.pv=Math.min(vieMax(),p.pv+50);dit('miam',{s:p.s})}},
    repare(p,i){const n=nous(),q=T(n).trous[i];if(p.ref!==0||!q||n.trous[i]!==1||p.inv[1]<1||hyp(p.x-q.x,p.z-q.z)>2.8)return;p.inv[1]--;n.trous[i]=2;dit('cloue',{s:p.s,q:i})},
    seau(p,m,i){const n=nous();if(p.st)return;if(m===0&&!p.seau&&p.ref===0&&n.eau>.01){p.seau=1;n.eau=Math.max(0,n.eau-.075/(1+.22*n.T))}else if(m===2&&!p.seau)p.seau=1;else if(m===1&&p.seau){p.seau=0;if(p.ref===0&&p.y<PONT-.6)n.eau+=.075/(1+.22*n.T);dit('verse',{s:p.s});const N=navire(p.ref);if(N&&p.ref===0)T(N).feux.forEach((f,k)=>{if(N.feux[k]&&hyp(p.x-f.x,p.z-f.z)<2.7){N.feux[k]=0;dit('eteint',{s:p.s})}})}},
    charge(p,i,m){const n=nous(),c=n.C[i];m=lim(m|0,0,4);if(!c||c.m>=0||c.qui>=0||p.poste?.k!=='canon'||p.poste.i!==i)return;if(m){if(S.special[m]<1)return;S.special[m]--}else if(p.inv[0]<1)return;else p.inv[0]--;c.m=m;dit('charge',{s:p.s})},
    tir(p,i,la,ta){const n=nous(),c=n.C[i];if(!c||p.poste?.k!=='canon'||p.poste.i!==i)return;c.la=lim(nombre(la),-.62,.62);c.ta=lim(nombre(ta),-.12,.85);
      if(c.qui>=0){const q=parSlot(c.qui);c.qui=-1;if(q){q.st=7;q.canon=-1;S.stats.volants++;tire(n,i,0,{qui:q.s,par:p.s})}}else if(c.m>=0){const m=c.m;c.m=-1;S.stats.boulets++;tire(n,i,m,{par:p.s})}},
    porte(p,s){const q=parSlot(s);if(!q||q===p||q.st||q.porte||p.st||p.porte||p.poste||q.ref!==p.ref||hyp(q.x-p.x,q.z-p.z)>3)return;libre(q);q.st=2;q.par=p.id;q.lutte=0;p.porte=q.id;q.mus=-1;dit('porte',{s:p.s,q:q.s})},
    pose(p){const q=J.get(p.porte);if(!q)return;p.porte=null;q.st=0;q.par=null;pousse_(q,p.ref,p.x,p.y+.1,p.z)},
    met(p,i){const n=nous(),q=J.get(p.porte),c=n.C[i],k=T(n).canons[i];if(!q||!c||c.qui>=0||p.ref!==0||!proche(p,0,k.x,k.z,3))return;if(c.m>0)S.special[c.m]++;c.m=-1;p.porte=null;q.par=null;q.st=3;q.canon=i;q.force=1;q.lutte=0;c.qui=q.s;p.poste={k:'canon',i};p.c=[c.la,c.ta];dit('hop',{s:q.s})},
    soi(p,i){const n=nous(),c=n.C[i],k=T(n).canons[i];if(p.st||p.porte||!c||c.qui>=0||p.ref!==0||!proche(p,0,k.x,k.z,3)||[...J.values()].some(q=>q!==p&&q.poste?.k==='canon'&&q.poste.i===i))return;if(c.m>0)S.special[c.m]++;c.m=-1;libre(p);p.st=3;p.canon=i;p.force=0;c.qui=p.s;p.c=[c.la,c.ta]},
    tirsoi(p,la,ta){if(p.st!==3||p.force)return;const n=nous(),c=n.C[p.canon],k=p.canon;c.la=lim(nombre(la),-.62,.62);c.ta=lim(nombre(ta),-.12,.85);c.qui=-1;p.canon=-1;p.st=0;p.ref=-1;const o=boucheCanon(n,T(n).canons[k]);p.x=o.x;p.y=o.y;p.z=o.z;p.vol=S.t;S.stats.volants++;dit('soi',{s:p.s,n:0,c:k,x:r2(o.x),y:r2(o.y),z:r2(o.z)})},
    degage(p){if(p.st===2){if(++p.lutte>=10){const q=J.get(p.par);if(q)prends.pose(q);else{p.st=0;p.par=null}}}else if(p.st===3&&(!p.force||++p.lutte>=16)){nous().C[p.canon].qui=-1;p.canon=-1;p.st=0;surPont(p)}},
    joue(p,m){if(p.st)return;if(m<0){p.mus=-1;return}const a=ou(p),b={};p.mus=lim(m|0,0,3);p.mt=S.t;/* on se met en rythme avec celui qui joue déjà à côté */for(const q of J.values())if(q!==p&&q.mus>=0){ou(q,b);if(hyp(a.x-b.x,a.z-b.z)<30){p.mus=q.mus;p.mt=q.mt;break}}},
    coffre(p){const i=M.iles[S.etape];if(!i?.coffre||!S.nettoye||S.ouvert===S.etape||p.ref!==-1||hyp(p.x-i.coffre.x,p.z-i.coffre.z)>3.5)return;ouvre(i,p)},
    rappel(p){if(p.st===0&&S.ph!=='port'&&!nous().coule&&p.ref!==0)accroche(p)},
    monte(p){/* la passerelle du port */const n=nous();if(p.st||p.ref!==-1||n.coule)return;const l=dedans(n,p.x,p.y,p.z);if(Math.abs(l.z)<T(n).L/2+3&&Math.abs(l.x)<T(n).B/2+3.5)surPont(p)},
    encore(){if(S.ph==='gagne'&&S.t-S.depuis>4)remise()}};
  function accroche(p){libre(p);const o=ou(p);p.st=6;p.cr=S.t;p.dep={x:o.x,y:o.y,z:o.z};p.ref=-1;p.tp++;p.mus=-1;dit('crochet',{s:p.s})}
  /* ce qu'envoie un portable */
  function message(p,m){if(!m)return;if(Array.isArray(m.a))for(const a of m.a){if(!Array.isArray(a)||a[0]<=p.seq)continue;p.seq=a[0];if(Object.hasOwn(prends,a[1]))prends[a[1]](p,...a.slice(2,6))}
    p.mv=m.v|0;p.ev=Math.max(p.ev,nombre(m.ev));p.jv=nombre(m.jv);p.obj=lim(m.o|0,0,4);p.an=m.an|0;
    if(Array.isArray(m.c))p.c=[lim(nombre(m.c[0]),-1,1),lim(nombre(m.c[1]),-1,1)];
    if(m.v===p.tp&&Array.isArray(m.p)&&(p.st===0||p.st===3)){const q=m.p.map(v=>nombre(v));p.a=q[3];p.p=q[4];if(!p.st&&(m.r===-1||navire(m.r))){p.ref=m.r;p.x=q[0];p.y=q[1];p.z=q[2]}}}
  /* ---- tirs et dégâts ---- */
  function tire(n,i,m,x={}){const k=T(n).canons[i],c=n.C[i],o=boucheCanon(n,k),v=vitesseTir(n,k,c.la,c.ta),b={id:S.ids++,m,n:n.id,x:r2(o.x),y:r2(o.y),z:r2(o.z),vx:r2(v.x),vy:r2(v.y),vz:r2(v.z),t0:r2(S.t,1000),...x};S.B.push(b);dit('tir',{...b,c:i});return b}
  function perce(n,z,s,nb=1){const D=T(n).trous;for(let k=0;k<nb;k++){let b=-1,d=1e9;D.forEach((q,i)=>{if(n.trous[i]===1)return;const e=Math.abs(q.z-z)+(q.s===s?0:2.5)+al()*1.5;if(e<d){d=e;b=i}});if(b<0){n.eau+=.06;continue}n.trous[b]=1;if(!n.camp)S.stats.trous++}n.bat=S.t}
  function souffleSur(n,x,z,r,dp,dk,sauf){for(const p of J.values())if(p.ref===n.id&&p.st<4&&p.id!==sauf&&hyp(p.x-x,p.z-z)<r&&p.y>PONT-1.2)blesse(p,dp);for(const k of S.K)if(k.ref===n.id&&k.st===0&&hyp(k.x-x,k.z-z)<r)touche(k,dk,(k.x-x)*1.5,(k.z-z)*1.5)}
  function impact(b,n,l){const s=l.x>0?1:-1,x={n:n.id,x:r2(l.x),y:r2(l.y),z:r2(l.z),m:b.m,id:b.id};
    if(b.sk){const k=b.sk;k.st=0;k.ref=n.id;k.x=lim(l.x,-T(n).large(l.z)+.6,T(n).large(l.z)-.6);k.z=lim(l.z,-T(n).L/2+1,T(n).L/2-2);k.y=solNavire(T(n),k.x,k.z,5);k.cd=.9;dit('pose',x);return}
    if(b.qui!==undefined){perce(n,l.z,s,3);souffleSur(n,l.x,l.z,6,0,200);const q=parSlot(b.qui);if(q&&q.st===7)meurt(q);dit('boum',{...x,g:1,s:b.qui});return}
    const plus=n.camp&&bonus(2)&&al()<.5?1:0;
    if(b.m===0)perce(n,l.z,s,1+plus);else if(b.m===1)perce(n,l.z,s,3+plus);else if(b.m===2){n.dechire=S.t+22;perce(n,l.z,s,plus)}else if(b.m===3){perce(n,l.z,s,1);let nb=2+plus;T(n).feux.map((f,i)=>[Math.abs(f.z-l.z)+al(),i]).sort((a,c)=>a[0]-c[0]).forEach(([,i])=>{if(nb&&!n.feux[i]){n.feux[i]=1;nb--}})}else if(b.m===4){n.danse=S.t+13;perce(n,l.z,s,plus)}
    souffleSur(n,l.x,l.z,b.m===1?3.6:2,b.m===1?30:18,b.m===1?70:40);dit('boum',{...x,g:b.m===1?1:0})}
  function boulets(){for(let i=S.B.length-1;i>=0;i--){const b=S.B[i],q=S.t-b.t0,o=balle(b,S.t,ici);let fin=false;
      if(b.sk){b.sk.x=o.x;b.sk.y=o.y;b.sk.z=o.z}else if(b.qui!==undefined){const p=parSlot(b.qui);if(p){p.ref=-1;p.x=o.x;p.y=o.y-.8;p.z=o.z}}
      for(const n of S.N){if(n.coule>1||n.id===b.n&&q<1.2||hyp(o.x-n.x,o.z-n.z)>T(n).L*.62)continue;const l=dedans(n,o.x,o.y,o.z,ici2),K=T(n);
        const mat=b.m===2&&l.y>0&&l.y<12&&K.mats.some(z=>Math.abs(l.z-z)<1.2&&Math.abs(l.x)<3.2);
        if(mat||Math.abs(l.z)<K.L/2&&l.y>-2.2&&l.y<(l.z<K.zq?PONT+DUNETTE:PONT)+(Math.abs(l.x)>K.large(l.z)-.4?.9:.25)&&Math.abs(l.x)<K.large(l.z)+.15){impact(b,n,l);fin=true;break}}
      if(!fin){const h=terrain(M,o.x,o.z),sec=h>.2&&o.y<h||M.rochers.some(r=>hyp(r.x-o.x,r.z-o.z)<r.r&&o.y<r.h*.8);
        if(sec||o.y<vague(M,o.x,o.z,S.t)-.2){fin=true;dit(sec?'terre':'plouf',{x:r2(o.x),y:r2(sec?o.y:0),z:r2(o.z),id:b.id});if(b.sk){b.sk.st=1;b.sk.mort=S.t}const p=b.qui!==undefined&&parSlot(b.qui);if(p&&p.st===7){p.st=0;pousse_(p,-1,o.x,Math.max(o.y,sec?h+.2:0),o.z);if(sec)blesse(p,35)}}}
      if(fin)S.B.splice(i,1)}}
  /* ---- les squelettes ---- */
  function squelette(maison,ref,x,z,chef){const n=navire(ref),k={id:S.ids++,maison,ref,x,z,y:n?PONT:terrain(M,x,z),a:0,hp:0,chef:chef?1:0,st:0,an:0,cd:1+al(),vx:0,vz:0,ty:chef?3:al()*3|0,frappe:0};k.max=k.hp=chef?(n?.boss?420:190):65;S.K.push(k);return k}
  function touche(k,d,vx,vz,p){if(k.st!==0)return;k.hp-=d;if(!k.chef){k.vx+=vx;k.vz+=vz;k.frappe=0;k.cd=Math.max(k.cd,.55)}dit('os',{i:undefined,id:k.id,s:p?.s,d:k.hp<=0?1:0});if(k.hp<=0){k.st=1;k.mort=S.t;S.stats.squelettes++;/* le capitaine tombe : son bateau coule avec lui */const n=k.chef&&navire(k.maison);if(n&&!n.coule){n.eau=1;n.trous=n.trous.map(()=>1);dit('chef',{n:n.id,s:p?.s})}}}
  const etage=y=>y<PONT-.5?0:y<PONT+.5?1:2;
  function chemin(K,k,x,y,z){const a=etage(k.y),b=etage(y),w=K.hw+.55,c=k.x<0?-1:1;if(dansTrappe(K,k.x,k.z)&&k.y<PONT-.1)return b===0?[0,K.h1+.6]:[0,K.h0-.6];
    if(a===b){/* contourner la trappe ou les marches */if(a<2&&Math.abs(k.x)<w+.1&&Math.abs(x)<w&&(k.z>K.h1&&z<K.h0||k.z<K.h0&&z>K.h1))return[c*(w+.2),k.z];if(a<2&&Math.abs(k.x)>=w-.1&&k.z>K.h0-.5&&k.z<K.h1+.5&&(z<K.h0-.3||z>K.h1+.3))return[c*(w+.15),z<K.h0?K.h0-.8:K.h1+.8];return[x,z]}
    if(b===0){if(a===2)return chemin(K,k,c*K.sx,PONT,K.zq+2.4);if(Math.abs(k.x)<K.hw-.3&&k.z<K.h0+.2&&k.z>K.h0-1.4)return[0,K.h1+.6];return k.z>K.h0-.35&&Math.abs(k.x)<w?[c*(w+.2),k.z]:k.z>K.h0-.35?[c*(w+.15),K.h0-.7]:[0,K.h0-.6]}
    if(a===0){if(Math.abs(k.x)<K.hw-.3&&k.z>K.h1-1&&k.z<K.h1+1.4)return[0,K.h0-.6];return k.z<K.h1+.3&&Math.abs(k.x)<w?[c*(w+.2),k.z]:k.z<K.h1+.3?[c*(w+.15),K.h1+.9]:[0,K.h1+.8]}
    const s=c*K.sx;if(a===1&&b===2)return Math.abs(k.x-s)<.35&&k.z<K.zq+2.4?[s,K.zq-.8]:Math.abs(k.x)<w&&k.z>K.h0-.3?[c*(w+.2),k.z]:[s,K.zq+2.2];return Math.abs(k.x-s)<.35?[s,K.zq+2.3]:[s,K.zq-.7]}
  function squelettes(dt){for(let i=S.K.length-1;i>=0;i--){const k=S.K[i],n=k.ref>=0?navire(k.ref):null,chez=k.maison>=0?navire(k.maison):null;
      if(k.ref>=0&&!n||k.maison>=0&&!chez){S.K.splice(i,1);continue}
      if(k.st===1){if(S.t-k.mort>REGLES.SQUELETTE){if(!chez||chez.coule){if(S.t-k.mort>3)S.K.splice(i,1);continue}/* il se relève chez lui, à l'infini : il faut couler le bateau */k.st=0;k.ref=k.maison;k.hp=k.max;const K=T(chez);k.x=(al()-.5)*1.6;k.z=mix(K.h1+.4,K.c1,al());k.y=PONT;k.vx=k.vz=0;k.frappe=0;k.cd=1.2}continue}
      if(k.st===2)continue;/* en vol */
      if(n&&n.coule>2.5||n&&n.coule&&!n.camp){k.st=1;k.mort=S.t;continue}
      const danse=n&&S.t<n.danse;let c=null,cd=1e9;if(!danse)for(const p of J.values()){if(p.ref!==k.ref||p.st>2||p.pv<=0||!p.pret)continue;const d=hyp(p.x-k.x,p.z-k.z)+Math.abs(p.y-k.y)*2;if(d<cd){cd=d;c=p}}
      if(!n&&cd>22)c=null;k.an=danse?3:0;k.cd-=dt;let bx=null,bz,vit=k.chef?2.2:2.7;
      if(k.frappe>0){k.frappe-=dt;k.an=2;if(k.frappe<=0){k.cd=k.chef?1:1.15+al()*.5;if(c&&hyp(c.x-k.x,c.z-k.z)<(k.chef?2.6:1.95)&&Math.abs(c.y-k.y)<1.5)blesse(c,k.chef?(k.max>300?24:16):12,{par:k.id})}}
      else if(c){const d=hyp(c.x-k.x,c.z-k.z);if(d<(k.chef?2:1.45)&&Math.abs(c.y-k.y)<1.2){k.a=Math.atan2(c.x-k.x,c.z-k.z);if(k.cd<=0){k.frappe=.5;k.an=2}}else[bx,bz]=n?chemin(T(n),k,c.x,c.y,c.z):[c.x,c.z]}
      else if(n&&n.camp&&!danse){/* à son poste */const K=T(n),L=S.K.filter(q=>q.maison===n.id),j=L.indexOf(k),q=j===0?{x:0,z:K.barre-.8,y:PONT+DUNETTE}:K.canons.filter(c=>c.s===(n.bord||1))[(j-1)%(K.canons.length/2)];const px=j===0?q.x:q.x-q.s*1.05,pz=q.z;if(hyp(px-k.x,pz-k.z)>.35)[bx,bz]=chemin(K,k,px,q.y??PONT,pz);else{k.a=j===0?0:q.s*PI/2;k.an=j===0?0:4}}
      let dx=k.vx*dt,dz=k.vz*dt;k.vx*=Math.exp(-6*dt);k.vz*=Math.exp(-6*dt);
      if(bx!==null){const ex=bx-k.x,ez=bz-k.z,d=hyp(ex,ez)||1;k.a+=ecart(k.a,Math.atan2(ex,ez))*Math.min(1,dt*9);if(d>.12){dx+=ex/d*vit*dt;dz+=ez/d*vit*dt;k.an=1}}
      for(const q of S.K)if(q!==k&&q.st===0&&q.ref===k.ref){const ex=k.x-q.x,ez=k.z-q.z,d=hyp(ex,ez);if(d<.65&&d>.01&&Math.abs(q.y-k.y)<1){dx+=ex/d*dt*1.2;dz+=ez/d*dt*1.2}}
      if(n){glisse(T(n),k,dx,dz);const s=solNavire(T(n),k.x,k.z,k.y);if(s>-50)k.y=k.y>s?Math.max(s,k.y-6*dt):s;else k.st=1,k.mort=S.t}else{const h=terrain(M,k.x+dx,k.z+dz);if(h>.1){k.x+=dx;k.z+=dz}k.y=terrain(M,k.x,k.z)}}}
  /* ---- les bateaux ---- */
  const cles=n=>[-.33,0,.33].map(f=>({x:n.x+Math.sin(n.a)*T(n).L*f,z:n.z+Math.cos(n.a)*T(n).L*f,r:T(n).B*.46}));
  function choque(n,nx,nz,p,z){n.x+=nx*p;n.z+=nz*p;const v=n.v;if(Math.abs(v)>4&&S.t-(n.choc||-9)>2.5){n.choc=S.t;perce(n,z,1,v>8?2:1);dit('choc',{n:n.id});if(!n.camp)secoue(n)}n.v*=.9}
  const secoue=n=>{};
  function navires(dt){
    for(const n of S.N){const K=T(n);
      if(n.coule){n.coule+=dt;n.v*=Math.exp(-dt);n.x+=Math.sin(n.a)*n.v*dt;n.z+=Math.cos(n.a)*n.v*dt;pose(M,n,S.t);continue}
      if(n.monte>0){n.monte-=dt;pose(M,Object.assign(n,{coule:Math.max(0,n.monte)}),S.t);n.coule=0;if(n.monte>0)continue}
      let vit;if(!n.camp){
        if(n.lache){n.ancre+=dt/1.1;if(n.ancre>=1){n.ancre=1;n.lache=0;dit('fond',{})}}
        let tirant=0;for(const p of J.values()){if(!p.poste||p.ref!==0)continue;const{k,i}=p.poste;
          if(k==='barre'){const b=p.c[0];if(Math.abs(b)>.08)n.barre=lim(n.barre-b*dt*1.5,-1,1);else if(Math.abs(n.barre)<.1)n.barre=vers(n.barre,0,dt*.4)}
          else if(k==='voile'&&n.V[i]){n.V[i].l=lim(n.V[i].l+(Math.abs(p.c[1])>.25?p.c[1]:0)*dt*.42,0,1);n.V[i].a=lim(n.V[i].a-(Math.abs(p.c[0])>.25?p.c[0]:0)*dt*.8,-1,1)}
          else if(k==='ancre'){if(p.c[1]>.3)tirant++}else if(k==='canon'){n.C[i].la=lim(p.c[0],-.62,.62);n.C[i].ta=lim(p.c[1],-.12,.85)}}
        if(tirant&&!n.lache&&n.ancre>0){n.ancre=Math.max(0,n.ancre-dt*(.1+.1*tirant));if(!n.ancre)dit('levee',{})}
        for(const p of J.values())if(p.st===3&&!p.force&&n.C[p.canon]){n.C[p.canon].la=lim(p.c[0],-.62,.62);n.C[p.canon].ta=lim(p.c[1],-.12,.85)}
        vit=n.V.reduce((s,v)=>s+pousse(n,v,S.W),0)/n.V.length*REGLES.VITESSE*(bonus(1)?1.2:1)*(1-.35*Math.min(1,n.eau))*(S.t<n.dechire?.45:1);if(n.ancre>.6)vit=0
      }else vit=(n.but??0)*(S.t<n.dechire?.12:1)*(1-.4*Math.min(1,n.eau));
      n.v+=(vit-n.v)*Math.min(1,dt*(n.ancre>.6&&!n.camp?1.1:vit>n.v?.28:.4));
      const ag=(.42-.055*n.T)*lim(n.v/4.5,0,1)*(n.ancre>.6&&!n.camp&&n.v>2?2.1:1);n.va+=(n.barre*ag-n.va)*Math.min(1,dt*1.6);n.a+=n.va*dt;if(n.a>PI)n.a-=TAU;if(n.a<-PI)n.a+=TAU;
      n.x+=Math.sin(n.a)*n.v*dt;n.z+=Math.cos(n.a)*n.v*dt;
      /* la terre, les quais, les rochers */
      if(!(S.ph==='port'&&n.ancre>=1))for(const c of cles(n)){const z=c===0?0:hyp(c.x-n.x,c.z-n.z);if(terrain(M,c.x,c.z)>-1.3){let b=null,d=1e9;for(const i of M.iles){const e=hyp(c.x-i.x,c.z-i.z)-i.R;if(e<d){d=e;b=i}}const ex=c.x-b.x,ez=c.z-b.z,q=hyp(ex,ez)||1;choque(n,ex/q,ez/q,.09+Math.abs(n.v)*dt,z)}
        for(const q of M.quais)if(c.x>q.x0-c.r&&c.x<q.x1+c.r&&c.z>q.z0&&c.z<q.z1+1.5){const s=c.x>(q.x0+q.x1)/2?1:-1;n.x+=s*.05;if(Math.abs(n.v)>5)n.v*=.98}
        for(const r of M.rochers){const ex=c.x-r.x,ez=c.z-r.z,d=hyp(ex,ez);if(d<r.r+c.r)choque(n,ex/d,ez/d,r.r+c.r-d,z)}}
      /* l'eau dans la cale */
      let ouv=0;for(const q of n.trous)if(q===1)ouv++;
      n.eau+=ouv*dt*(n.camp?.0056*Math.sqrt(doux()):.0036/Math.sqrt(doux())*(bonus(0)?.5:1))/(1+.14*n.T);
      for(let i=0;i<n.feux.length;i++)if(n.feux[i]){n.feux[i]+=dt;const f=K.feux[i];if(n.feux[i]>14){n.feux[i]=1;perce(n,f.z,f.x>0?1:-1);if(al()<.3)n.feux[i]=0}for(const p of J.values())if(p.ref===n.id&&!p.st&&p.y>PONT-.5&&hyp(p.x-f.x,p.z-f.z)<.95){p.brule=(p.brule||0)+dt;if(p.brule>.5){p.brule=0;blesse(p,5)}}}
      if(n.camp){const eq=S.K.filter(k=>k.maison===n.id&&k.st===0&&k.ref===n.id),gene=[...J.values()].some(p=>p.ref===n.id&&p.st<5);if(eq.length&&!gene&&S.t>n.danse){/* plus le combat dure, moins ils réparent : un bateau touché finit toujours par couler */if(n.trous.includes(1))n.fat=(n.fat||0)+dt;const fo=Math.max(0,1-(n.fat||0)/110);n.eau=Math.max(0,n.eau-dt*.0045*fo);n.rep=(n.rep||0)+dt*fo;if(n.rep>24){n.rep=0;const i=n.trous.indexOf(1);if(i>=0)n.trous[i]=2}n.feux.forEach((f,i)=>{if(f>9)n.feux[i]=0})}ia(n,dt,eq,gene)}
      if(n.eau>=1){n.eau=1;n.coule=.01;dit('coule',{n:n.id});if(n.camp){S.stats.navires++;for(let i=0;i<2;i++)S.caisses.push({id:S.ids++,x:r2(n.x+(al()-.5)*16),z:r2(n.z+(al()-.5)*16),m:1+(al()*4|0),t:S.t+3})}else perdu()}
      pose(M,n,S.t)}
    /* deux coques qui se touchent */
    for(let i=0;i<S.N.length;i++)for(let j=i+1;j<S.N.length;j++){const a=S.N[i],b=S.N[j];if(a.coule||b.coule||b.monte>0||hyp(a.x-b.x,a.z-b.z)>34)continue;for(const p of cles(a))for(const q of cles(b)){const ex=p.x-q.x,ez=p.z-q.z,d=hyp(ex,ez)||.01,m=p.r+q.r;if(d<m){const k=(m-d)*.5;choque(a,ex/d,ez/d,k,0);choque(b,-ex/d,-ez/d,k,0)}}}
    for(let i=S.N.length-1;i>0;i--)if(S.N[i].coule>9){const id=S.N[i].id;for(const p of J.values())if(p.ref===id){const o=ou(p);pousse_(p,-1,o.x,0,o.z)}S.N.splice(i,1)}}
  /* le capitaine squelette : se mettre à bonne distance, présenter ses canons, tirer */
  function ia(n,dt,eq,gene){const u=nous(),dx=u.x-n.x,dz=u.z-n.z,d=hyp(dx,dz),vers_=Math.atan2(dx,dz);n.tc=(n.tc||al()*20)-dt;
    const rang=S.N.filter(k=>k.camp&&!k.coule).indexOf(n),bon=62+rang*26;let cap;if(d>bon+45)cap=vers_+(n.id%2?.3:-.3);else if(d<bon-22)cap=vers_+(ecart(vers_,n.a)>0?2.1:-2.1);else{const c=ecart(vers_,n.a)>0?1:-1;cap=vers_+c*(1.45+lim((bon-d)/60,-.5,.5))}
    for(const f of[.35,0,-.35,.8,-.8,1.4,-1.4,2.2,-2.2,3])if(sur(n,cap+f*(f?1:0))&&(f===0||!sur(n,cap))){cap+=f;break}
    n.barre=lim(ecart(n.a,cap)*1.9,-1,1);n.but=u.coule?3:lim(d>bon+50?9.2:6.2,0,9.2);if(gene)n.but=4;n.V.forEach(v=>{v.l+=((n.but>8?1:.72)-v.l)*dt*.5;v.a+=(lim(ecart(n.a,S.W.a)/ANGLE_VOILE,-1,1)-v.a)*dt*.5});
    n.bord=ecart(n.a,vers_)>0?1:-1;const danse=S.t<n.danse;
    if(d<150&&!u.coule&&!danse&&eq.length){const o={};T(n).canons.forEach((k,i)=>{const c=n.C[i];if(k.s!==n.bord)return;c.cd-=dt*(gene?.14:1)*Math.min(1,eq.length/(T(n).canons.length/2+.5));
        const q=vise(n,k,u,al);if(!q)return;c.la+=(lim(q.la,-.62,.62)-c.la)*Math.min(1,dt*3);c.ta+=(lim(q.ta,-.1,.8)-c.ta)*Math.min(1,dt*3);
        if(c.cd<=0&&Math.abs(q.la)<.6){c.cd=(7.5+al()*4.5-S.etape*.5)*doux();const er=.052-.006*S.etape,la=c.la,ta=c.ta;c.la+=(al()+al()-1)*er*1.7;c.ta+=(al()+al()-1)*er;tire(n,i,S.etape>2&&al()<.16?3:S.etape>1&&al()<.1?2:0);c.la=la;c.ta=ta}});
      /* un squelette se tire lui-même sur notre pont */
      n.nid-=dt;const chez=S.K.filter(k=>k.st!==1&&k.maison>=0&&(k.ref===0||k.st===2)).length;if(n.nid<=0&&d<105){n.nid=(17+al()*14-S.etape*1.5)*doux();const k=eq.find((k,i)=>i>0&&!k.chef);if(k&&!gene&&chez<Math.max(1,Math.ceil(J.size*.7))){const j=T(n).canons.map((c,i)=>[c,i]).filter(([c])=>c.s===n.bord)[0],q=vise(n,j[0],u,al);if(q){const c=n.C[j[1]];c.la=lim(q.la,-.62,.62);c.ta=lim(q.ta,-.1,.8);k.st=2;k.ref=-1;const b=tire(n,j[1],0,{});b.sk=k;S.E[S.E.length-1].os=k.id}}}}}
  const sur=(n,c)=>{for(const d of[25,50,80]){const x=n.x+Math.sin(c)*d,z=n.z+Math.cos(c)*d;if(terrain(M,x,z)>-5||M.rochers.some(r=>hyp(r.x-x,r.z-z)<r.r+11))return false}return true};
  function vise(n,k,u){const o=boucheCanon(n,k,{});let t=1.5,X,Z,d;for(let i=0;i<3;i++){X=u.x+Math.sin(u.a)*u.v*t-Math.sin(n.a)*n.v*t-o.x;Z=u.z+Math.cos(u.a)*u.v*t-Math.cos(n.a)*n.v*t-o.z;d=hyp(X,Z);t=d/(REGLES.V0*.95)}const g=REGLES.G,V=REGLES.V0,h=1.1-o.y,q=V**4-g*(g*d*d+2*h*V*V);if(q<0)return null;return{ta:Math.atan((V*V-Math.sqrt(q))/(g*d)),la:ecart(n.a+k.s*PI/2,Math.atan2(X,Z)),d}}
  /* ---- le voyage : étapes, coffres, trésor ---- */
  function flotte(){const nb=vivants().length,g=nb<3?0:nb<5?1:2,L=[[[0],[1],[1,0]],[[1],[1,0],[1,1,0]],[[0,0],[1,1],[2,1,0]],[nb<2?[1]:[1,0],[2,0],[3,1,0]]][S.etape-1][g];return L.map((t,i)=>({t,boss:S.etape===4&&i===0,dans:i*(nb<3?70:26)}))}
  function surgit(f){const u=nous(),i=M.iles[S.etape];let x,z,k=0;do{const a=al()*TAU,d=125+al()*40;x=u.x+Math.sin(a)*d;z=u.z+Math.cos(a)*d;k++}while(k<60&&(terrain(M,x,z)>-9||M.rochers.some(r=>hyp(r.x-x,r.z-z)<r.r+16)||S.N.some(n=>n.id&&hyp(n.x-x,n.z-z)<45)));
    const n=neuf(S.ids++,f.t,x,z,Math.atan2(u.x-x,u.z-z)+1,1);n.ancre=0;n.monte=6;n.boss=f.boss?1:0;n.nid=16+al()*8;S.N.push(n);const nb=3+f.t+(f.boss?1:0);for(let j=0;j<nb;j++)squelette(n.id,n.id,(al()-.5)*2,mix(T(n).h1+.4,T(n).c1,al()),j===0);dit('surgit',{n:n.id,b:n.boss})}
  function ouvre(i,p){S.ouvert=S.etape;if(S.etape===4){S.ph='gagne';for(const k of S.K)if(k.st!==1){k.st=1;k.mort=S.t}S.depuis=S.t;S.stats.duree=S.t-S.stats.debut;dit('tresor',{s:p.s});return}
    const b=S.reste.shift();S.bonus.push(b);for(let m=1;m<5;m++)S.special[m]+=2;if(b===3)for(const q of J.values())q.pv=vieMax();dit('coffre',{s:p.s,b,e:S.etape});S.etape++;S.nettoye=false;S.vus=false}
  function perdu(){S.ph='perdu';S.depuis=S.t;for(const p of J.values()){libre(p);if(p.canon>=0){p.canon=-1;p.st=0}}}
  function voyage(dt){const u=nous(),i=M.iles[S.etape];
    if(S.ph==='port'&&(hyp(u.x-AMARRE(T(u).B).x,u.z-130)>34)){S.ph='mer';S.depuis=S.t;S.stats.debut=S.t;dit('large',{})}
    if(S.ph==='mer'){const d=hyp(u.x-i.x,u.z-i.z);
      if(!S.vus&&d<i.R+240){S.vus=true;S.suite=flotte().map(f=>({...f,a:S.t+1.5+f.dans}))}
      for(let k=S.suite.length-1;k>=0;k--)if(S.t>S.suite[k].a||S.vus&&S.N.length<2&&S.t>S.suite[k].a-S.suite[k].dans+3){const f=S.suite.splice(k,1)[0];surgit(f);break}
      if(S.vus&&!S.nettoye&&!S.suite.length&&!S.N.some(n=>n.camp&&!n.coule)){S.nettoye=true;dit('libre',{e:S.etape});const c=i.coffre;for(let k=0;k<1+S.etape+(J.size>>1);k++){const a=al()*TAU,x=c.x+Math.sin(a)*4,z=c.z+Math.cos(a)*4;if(terrain(M,x,z)>.3)squelette(-1,-1,x,z,false)}}}
    if(S.ph==='perdu'&&S.t-S.depuis>7.5){/* on repart de l'île d'avant, l'étape recommence */const p=M.iles[S.etape-1],a=Math.atan2(i.x-p.x,i.z-p.z),d=p.R*1.35+30,n=neuf(0,u.T,p.x+Math.sin(a)*d,p.z+Math.cos(a)*d,a,0);if(S.etape===1&&n.z<178)n.z=178;S.N=[n];S.K=[];S.B=[];S.suite=[];S.vus=S.nettoye=false;pose(M,n,S.t);S.ph='mer';for(const p of J.values()){p.pv=vieMax();p.inv=[5,3,2];p.seau=0;surPont(p)}for(let m=1;m<5;m++)S.special[m]=Math.max(2,S.special[m]);dit('repart',{})}
    for(let k=S.caisses.length-1;k>=0;k--){const c=S.caisses[k];if(S.t<c.t)continue;if(hyp(u.x-c.x,u.z-c.z)<T(u).L*.5+3||[...J.values()].some(p=>p.ref===-1&&hyp(p.x-c.x,p.z-c.z)<3)){S.special[c.m]+=2;dit('caisse',{m:c.m});S.caisses.splice(k,1)}}
    /* le vent tourne doucement */
    S.W.c+=(al()-.5)*dt*.25;const but=S.ph==='port'?.4:Math.sin(S.t*.021)*1.5+Math.sin(S.t*.013+2)*1.2;S.W.a+=ecart(S.W.a,but)*dt*.04}
  function equipage(dt){const u=nous();for(const p of J.values()){
      if(p.st===5){if(S.t-p.mort>REGLES.REAPPARAIT&&S.ph!=='perdu'&&!u.coule){p.pv=vieMax();if(S.ph==='port')auPort(p);else surPont(p);dit('revient',{s:p.s})}continue}
      if(p.st===6){const n=u,a=dehors(n,place(n,p.s).x,PONT,place(n,p.s).z),o=crochet(S.t-p.cr,p.dep,a);p.x=o.x;p.y=o.y;p.z=o.z;p.ref=-1;if(S.t-p.cr>CROCHET[3]){surPont(p);dit('depose',{s:p.s})}continue}
      if(p.st===2){const q=J.get(p.par);if(!q||q.porte!==p.id){p.st=0;p.par=null}else{p.ref=q.ref;p.x=q.x;p.y=q.y+1.35;p.z=q.z;p.a=q.a}continue}
      if(p.st===3){const k=T(u).canons[p.canon];if(!k){p.st=0;p.canon=-1;continue}p.ref=0;p.x=k.x;p.y=PONT;p.z=k.z;continue}
      if(p.poste&&(p.ref!==0||u.coule))p.poste=null;
      if(p.ref>=0&&!navire(p.ref)){pousse_(p,-1,p.x,0,p.z)}
      const o=ou(p,ici),d=hyp(o.x-u.x,o.z-u.z),nage=p.ref===-1&&o.y<.9&&terrain(M,o.x,o.z)<-.9;
      if(S.ph!=='perdu'&&S.ph!=='gagne'&&!u.coule&&p.pret&&p.ref!==0&&(nage&&d>REGLES.LOIN||d>REGLES.RAPPEL&&!(S.t-p.vol<8))&&!(S.ph==='port'&&u.ancre>=1)){p.loin+=dt;if(p.loin>1.6){p.loin=0;accroche(p)}}else p.loin=0}}
  function pas(dt){S.t+=dt;navires(dt);equipage(dt);boulets();squelettes(dt);voyage(dt);while(S.E.length&&S.E[0].t<S.t-7)S.E.shift()}
  /* ---- ce qu'on montre à un portable ---- */
  const q2=v=>Math.round(v*100);
  function commun(){const n=S.N.map(n=>[n.id,n.T,n.camp?(n.boss?2:1):0,r2(n.x),r2(n.z),r2(n.a,1000),r2(n.v),r2(n.va,1000),q2(n.barre),n.V.flatMap(v=>[q2(v.l),q2(v.a)]),q2(n.ancre),q2(n.eau),r2(n.coule||Math.max(0,n.monte||0)),n.trous.join(''),n.feux.map(f=>f?1:0).join(''),(S.t<n.danse?1:0)+(S.t<n.dechire?2:0)+(n.monte>0?4:0),n.C.flatMap(c=>[q2(c.la),q2(c.ta),c.qui>=0?9:c.m])]);
    const p=[...J.values()].filter(p=>p.pret).map(p=>[p.s,p.ref,q2(p.x),q2(p.y),q2(p.z),q2(p.a),q2(p.p),p.st,p.an,p.obj,Math.ceil(p.pv),p.poste?'bvac'['barre voile ancre canon'.split(' ').indexOf(p.poste.k)]+p.poste.i:'',p.par?J.get(p.par)?.s??-1:p.canon,p.mus,p.mus>=0?r2(p.mt):0,p.st===6?r2(p.cr):p.st===5?r2(p.mort):0,p.seau]);
    const k=S.K.map(k=>[k.id,k.ref,q2(k.x),q2(k.y),q2(k.z),q2(k.a),k.st,k.an,k.ty,k.st===1?r2(k.mort):0,k.chef?Math.ceil(k.hp/k.max*100):0]);
    return{h:r2(S.t,1000),g:graine,ph:S.ph,ep:S.etape,ok:S.nettoye?1:0,ou:S.ouvert||0,w:r2(S.W.a,1000),n,p,k,sp:S.special,bo:S.bonus,cq:S.caisses.filter(c=>S.t>c.t).map(c=>[c.id,c.x,c.z]),stt:S.ph==='gagne'?S.stats:0,vj:vJ,dp:r2(S.depuis)}}
  const looks=()=>({v:vJ,b:S.bat,j:[...J.values()].map(p=>[p.s,p.nom,p.look,p.pret?1:0])});
  function vuePour(p,C=commun()){const o={...C,s:p.s,st:p.st,pv:Math.ceil(p.pv),pm:vieMax(),inv:p.inv,se:p.seau,tp:p.tp,po:p.poste?[p.poste.k,p.poste.i]:0,pt:p.porte?J.get(p.porte)?.s??-1:-1,ak:p.seq,fo:p.force?1:0,ev:S.E.filter(e=>e.i>p.ev).slice(0,30)};if(p.mv!==p.tp){o.pl=[p.ref,r2(p.x),r2(p.y),r2(p.z),r2(p.a)]}if(p.jv!==vJ&&S.t-(p.tj||-1)>.25){p.tj=S.t;o.J=looks()}return o}
  remise(graine);
  return{get S(){return S},get M(){return M},J,entre,quitte,message,pas,commun,vuePour,looks,remise,nous,vise,ou,meurt,surPont,accroche,squelette,surgit,impact,dit}}
if(typeof module!=='undefined')module.exports={creePartie};
