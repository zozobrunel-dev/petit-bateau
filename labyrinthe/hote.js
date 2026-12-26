/* L'ORDINATEUR : il montre le plan et mène la partie. Phases : salon, memo (15 s pour mémoriser), jeu, fin. */
function hote(){
  const $=i=>document.getElementById(i),T=()=>performance.now();$('ordi').hidden=false;
  let ph='salon',k=0,lab=null,P=[],t0=0,fin=0,vu=false,dernier=-1,taille=1,reseau=null;try{taille=limite(localStorage.getItem('laby-taille')??1,0,2)|0}catch{}
  const plan=$('plan'),points=$('points'),px=Math.min(1400,Math.round(Math.min(innerHeight,innerWidth*.6)*Math.min(devicePixelRatio||1,1.5)));plan.width=plan.height=points.width=points.height=px;
  for(const[i,c]of[['rideauG',-1],['rideauD',1]]){const r=$(i);r.width=px*.58|0;r.height=px;dessineFeuillage(r,c)}
  titreFeuillu($('titre'),'Labyrinthe');
  const rideau=ouvert=>{if(ouvert!==vu)Son.feuilles();vu=ouvert;$('terrain').classList.toggle('ouvert',ouvert)};
  const nouveau=()=>{lab=creeLabyrinthe(taille);dessinePlan(plan,lab)};
  /* le QR code : seulement tant que la partie n'est pas lancée */
  const dessineQR=c=>{const l=$('lien');if(l.dataset.code!==c){const q=qrcode(0,'M');q.addData(location.href.split(/[?#]/)[0]+'#'+c);q.make();const n=q.getModuleCount(),cv=$('qr');cv.width=cv.height=n*8;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n*8,n*8);g.fillStyle='#143d20';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect(j*8,i*8,8,8);l.dataset.code=c}l.hidden=ph!=='salon'};
  const cle=()=>ph+k, pris=j=>reseau.joueurs.filter(b=>b!==j&&b.vt>=0).map(b=>b.vt), valide=j=>!j.at&&j.look&&j.vt===j.look.t, reserve=j=>{if(j.at)j.vt=-1;else if(j.look&&!pris(j).includes(j.look.t))j.vt=j.look.t};
  const la=p=>reseau.joueurs.some(j=>j.id===p.id), arr=n=>Math.round(n*100)/100, lieu=p=>[arr(p.x),arr(p.y),arr(p.a)], depuis=()=>(T()-t0)/1000;
  const jeu={
    patience:()=>ph==='salon'||ph==='fin'?8000:30000,
    change(){liste();verifie()},
    recoit(j,d){
      const l=d.l&&propreLook(d.l);if(l&&(ph==='salon'||!j.look))j.look=l;const at=d.at?1:0,av=j.vt;if(ph==='salon'||j.vt===undefined){j.at=at;reserve(j)}j.v=d.v;if(l||av!==j.vt)liste();
      if(d.go&&d.go===cle()){if(ph==='salon')commence();else if(ph==='fin')salon();return}
      const p=P.find(b=>b.id===j.id);if(!p||ph!=='jeu'||d.k!==cle()||p.rang||!Array.isArray(d.p))return;
      const[x,y,a]=d.p.map(Number);if(![x,y,a].every(Number.isFinite))return;p.x=limite(x,0,lab.n);p.y=limite(y,0,lab.n);p.a=a%6.2832;const u=p.trace[p.trace.length-1];if(Math.hypot(u[0]-p.x,u[1]-p.y)>.2&&p.trace.length<6000)p.trace.push([p.x,p.y]);
      if(Math.hypot(p.x-lab.n/2,p.y-lab.n/2)<.55)arrive(p)},
    /* ce que reçoit chaque portable. pk : le labyrinthe et les autres joueurs, envoyés jusqu'à ce qu'il les ait bien reçus */
    etat(j){const o={c:j.c,ph,k:cle(),lk:j.look?cleLook(j.look):'',n:reseau.joueurs.length,w:reseau.joueurs.filter(b=>!valide(b)).length},p=P.find(b=>b.id===j.id);
      if(ph==='salon'){o.pris=pris(j);if(!j.at&&!valide(j)&&j.look)o.conflit=1;return o}
      o.dans=p?1:0;if(!p)return o;if(j.v!==k&&ph!=='fin')o.pk={v:k,lab:ecritLab(lab),J:P.map(q=>({c:q.c,look:q.look})),p:lieu(p)};
      if(ph==='jeu'){o.J=P.filter(q=>q!==p&&(la(q)||q.rang)).map(q=>[q.c,...lieu(q)]);o.vu=vu?1:0;o.rang=p.rang;o.t=p.t;o.reste=fin?Math.max(0,Math.ceil((fin-T())/1000)):-1}
      if(ph==='fin'){o.rang=p.rang;o.t=p.t;o.nb=P.length}return o}};
  function va(n){ph=n;k++;$('ordi').dataset.ph=n;$('lien').hidden=n!=='salon'||!$('lien').dataset.code;$('reglages').classList.toggle('discret',n!=='salon');$('attente').hidden=n!=='jeu';dernier=-1;liste();reseau?.pousse()}
  function salon(){P=[];fin=0;nouveau();rideau(true);va('salon')}
  function commence(){const J=reseau.joueurs;if(!J.length||J.some(j=>!valide(j)))return;nouveau();const n=lab.n;P=[...J].sort((a,b)=>a.c-b.c).map((j,i)=>{const[x,y]=COINS(n)[i];return{id:j.id,c:j.c,look:j.look,x:x+.5,y:y+.5,a:angleDepart(lab,x,y),rang:0,t:0,trace:[[x+.5,y+.5]]}});rideau(true);t0=T();va('memo')}
  function pars(){t0=T();fin=0;rideau(false);va('jeu');Son.depart()}
  function arrive(p){p.rang=P.filter(q=>q.rang).length+1;p.t=depuis();if(p.rang===1){fin=Math.min(T()+REGLES.APRES*1000,t0+REGLES.MAX*1000);Son.victoire()}else Son.arrive();liste();reseau.pousse();verifie()}
  function verifie(){if(ph==='memo'&&!P.some(la))salon();if(ph==='jeu'&&!P.some(p=>!p.rang&&la(p)))setTimeout(()=>{if(ph==='jeu'&&!P.some(p=>!p.rang&&la(p)))termine()},1800)}
  function termine(){t0=T();rideau(true);va('fin')}
  const dit=(a,b='')=>{if($('gros').textContent!==a)$('gros').textContent=a;if($('petit').textContent!==b)$('petit').textContent=b};
  const nom=p=>COULEURS[p.look.t][1], medaille=r=>r===1?'1er':r+'e';
  /* les cartes des joueurs, à droite */
  let vueListe='';function liste(){if(!reseau)return;const L=ph==='salon'?reseau.joueurs.map(j=>({look:j.look,etat:!j.look||!valide(j)?'Se prépare':'Prêt\u00a0!',ok:valide(j)})):P.slice().sort((a,b)=>(a.rang||9)-(b.rang||9)||a.c-b.c).map(p=>({look:p.look,ok:!!p.rang,etat:p.rang?`${medaille(p.rang)}, en ${minutes(p.t)}`:!la(p)?'Déconnecté':ph==='memo'?'Mémorise':ph==='jeu'?'Cherche la couronne':'Encore perdu'}));
    const c=JSON.stringify(L.map(o=>[o.look&&cleLook(o.look),o.etat]));if(c===vueListe)return;vueListe=c;
    $('joueurs').replaceChildren(...L.map(o=>{const li=document.createElement('li'),cv=toile(200),d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');if(o.look){dessineBonhomme(cv,o.look,o.ok);li.style.setProperty('--c',COULEURS[o.look.t][0]);b.textContent=COULEURS[o.look.t][1]}else b.textContent='Nouveau';s.textContent=o.etat;d.append(b,s);li.append(cv,d);return li}))}
  /* ---- chaque image : les textes, le rideau et les points ---- */
  const g=points.getContext('2d');let vide=true;
  function image(){requestAnimationFrame(image);const t=depuis();let A=null;
    if(ph==='salon'){const n=reseau?.joueurs.length||0;dit(n?(reseau.joueurs.every(valide)?'Tout le monde est prêt':'Préparez vos bonshommes'):'',n?(reseau.joueurs.every(valide)?'Appuie sur « Lancer » sur ton portable':''):$('lien').hidden?'Je prépare le QR code':'')}
    if(ph==='memo'){const r=Math.ceil(REGLES.MEMO-t);if(r!==dernier){dernier=r;if(r>0&&r<=3)Son.compte(r)}dit(String(Math.max(0,r)),'Mémorise ton chemin jusqu’à la couronne');A=P;if(t>=REGLES.MEMO)pars()}
    else if(ph==='jeu'){const tour=t/REGLES.PLAN|0,dans=t%REGLES.PLAN,o=tour>0&&dans<REGLES.VU;if(o!==vu){rideau(o);if(o)Son.bip();liste();reseau.pousse()}
      const r=Math.ceil(REGLES.PLAN-dans),s=fin?Math.ceil((fin-T())/1000):0;$('attente').hidden=o;if(r!==dernier){dernier=r;$('attente').lastChild.textContent=r}
      const g1=P.find(p=>p.rang===1);g1?dit(nom(g1)+' a trouvé la couronne\u00a0!',P.some(p=>!p.rang&&la(p))?`Il reste ${Math.max(0,s)} secondes pour les autres`:''):dit(minutes(t),o?'Regarde vite où tu es\u00a0!':'Retrouve ton chemin sur ton portable');
      if(o||dans<REGLES.VU+.6&&tour)A=P.filter(p=>la(p)||p.rang);if(t>REGLES.MAX||fin&&T()>fin)termine()}
    else if(ph==='fin'){const g1=P.find(p=>p.rang===1);dit(g1?nom(g1)+' a gagné\u00a0!':'Tout le monde est perdu\u00a0!','Voici vos chemins. Pour rejouer, touche ton portable');A=P}
    if(!A){if(!vide){g.clearRect(0,0,px,px);vide=true}return}
    vide=false;g.clearRect(0,0,px,px);const{e,X}=surPlan(lab,px),r=limite(e*.3,px*.0095,px*.017);
    if(ph==='fin'){const q=Math.min(1,t/4);g.lineCap=g.lineJoin='round';P.forEach((p,i)=>{const n=Math.max(1,Math.ceil(p.trace.length*q)),de=(i-(P.length-1)/2)*e*.1,l=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(let i=0;i<n;i++){const[x,y]=p.trace[i];i?g.lineTo(X(x)+de,X(y)+de):g.moveTo(X(x)+de,X(y)+de)}g.stroke()};l(e*.16,'#fff');l(e*.1,COULEURS[p.look.t][0]);const[x,y]=p.trace[n-1];dessinePoint(g,X(x)+de,X(y)+de,r,p.look.t,null)});return}
    const onde=t*.9%1;P.forEach((p,i)=>{if(!A.includes(p))return;const o=p.rang?(i-1.5)*r*2.4:0;dessinePoint(g,X(p.x)+o,X(p.y)+(p.rang?e*.9:0),r,p.look.t,p.rang?null:p.a,onde)})}
  /* ---- les réglages ---- */
  const bt=TAILLES.map(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.addEventListener('click',()=>{taille=i;try{localStorage.setItem('laby-taille',i)}catch{}marque();if(ph==='salon')nouveau()});$('tailles').append(b);return b}),marque=()=>bt.forEach((b,i)=>b.setAttribute('aria-pressed',i===taille));marque();
  const son=$('son'),majSon=()=>{son.textContent=!Son.pret()?'Activer le son':Son.muet?'Remettre le son':'Couper le son'};son.addEventListener('click',()=>{if(Son.pret()&&son.textContent!=='Activer le son')Son.muet=!Son.muet;else setTimeout(()=>Son.bip(),80);majSon()});Son.quandChange(majSon);
  nouveau();rideau(true);
  if(typeof Peer==='undefined')signale('La connexion aux portables ne charge pas');else reseau=ouvreEcran(dessineQR,jeu);
  liste();image();
  /* pour les essais automatiques */
  window.HOTE={get ph(){return ph},get lab(){return lab},get P(){return P},get vu(){return vu},get reseau(){return reseau},avance:s=>{t0-=s*1000;if(fin)fin-=s*1000}}}
