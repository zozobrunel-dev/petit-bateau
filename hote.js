/* L'ORDINATEUR : il montre l'eau, mène la partie et révèle les tirs. Phases : balade, quiz, place, tir, fin. */
function hote(){
  const $=i=>document.getElementById(i),lien=$('lien'),boite=$('mare');boite.hidden=false;const sc=creeScene(boite,{haut:0,bas:0});
  let ph='balade',k=0,P=[],tirs=[],fin=0,gagnant=-1,question=null,bilan=false,reseau=null,souris=0;const T=()=>performance.now();
  const montre=()=>{lien.classList.remove('discret');clearTimeout(souris);if(reseau?.joueurs.length)souris=setTimeout(()=>lien.classList.add('discret'),4000)};
  const dessine=c=>{if(lien.dataset.code===c)return;const q=qrcode(0,'M');q.addData(location.href.split(/[?#]/)[0]+'#'+c);q.make();const n=q.getModuleCount(),cv=$('qr');cv.width=cv.height=n*8;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n*8,n*8);g.fillStyle='#17324d';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect(j*8,i*8,8,8);lien.dataset.code=c;lien.hidden=false;montre()};
  addEventListener('pointermove',montre);
  const vivants=()=>P.filter(j=>j.v>0), arr=n=>+n.toFixed(2), lieu=b=>[arr(b.x),arr(b.z),arr(b.a)], prets=()=>reseau.joueurs.filter(j=>j.look);
  /* les fantômes : ceux qui ont coulé. Ils continuent à jouer avec leur bombe */
  const la=p=>!p.ordi&&reseau.joueurs.some(j=>j.id===p.id), lookDe=p=>p.v>0?p.look:{...p.look,f:FANTOME}, choisis=l=>[...l].sort(()=>Math.random()-.5);
  const jeu={
    patience:()=>ph==='balade'||ph==='fin'?8000:25000,
    change(){if(ph==='balade'||ph==='fin')montre();tableau();verifie()},
    recoit(j,d){
      const l=d.l&&propreLook(d.l);if(l)j.look=l;j.at=d.at?1:0;
      if(d.go&&d.go===cle()){if(ph==='balade')commence();else if(ph==='fin')balade();return}
      const p=P.find(b=>b.id===j.id);if(!p||d.k!==cle())return;
      if(ph==='quiz'){if(!bilan&&p.r<0&&Number.isInteger(d.r)&&d.r>=0&&d.r<4){p.r=d.r;Son.tape();tableau();verifie()}return}
      if(ph!=='place')return;
      if(d.px!==undefined){const[x,z]=dansZone(p.cote)(d.px,d.pz);p.x=x;p.z=z;p.a=+d.pa||0}
      const et=limite(+d.et||0,0,2)|0;if(et!==p.et){if(et===2)Son.tape();p.et=et;tableau();verifie()}},
    /* chaque portable ne reçoit que son propre bateau (m), jamais celui des autres. lk : le look bien reçu ; w : combien sont encore au chantier ;
       f : je suis un fantôme ; cote : mon côté pendant le duel ; p : mon pouvoir ; q : la question */
    etat(j){const o={c:j.c,ph,k:cle(),n:prets().length,w:reseau.joueurs.filter(b=>b.at||!b.look).length,lk:j.look?cleLook(j.look):''},p=P.find(b=>b.id===j.id);if(ph==='balade'){const b=bal.F.get(j.id);if(b)o.m=lieu(b);return o}
      o.dans=p?1:0;if(p){o.v=p.v-(ph==='tir'&&p.coup?1:0);o.f=p.v>0?0:1;o.cote=p.cote;o.p=p.p;o.duel=vivants().length===2?1:0}
      if(ph==='quiz'){o.q={t:question.t,a:question.a};o.s=reste();if(bilan)o.b=question.b;if(p)o.r=p.r}
      if(ph==='place'){o.vise=pilotage()?0:1;o.s=reste();if(p)o.m=lieu(p.dep)}
      if(ph==='tir'){const b=tirs.l.find(b=>p&&b.c===p.c);if(b)o.m=lieu(b)}if(ph==='fin'){o.g=p&&p.c===gagnant?1:0;o.nom=gagnant<0?'':nomDe(P.find(q=>q.c===gagnant).look)}return o}};
  const cle=()=>ph+k, reste=()=>Math.max(0,Math.ceil((fin-T())/1000));
  function passe(n){ph=n;if(n!=='balade')lien.classList.add('discret');k++;tableau();reseau.pousse()}
  function balade(){P=[];sc.vide();sc.duel(false);passe('balade');bal.marche()}
  function commence(){const J=prets();if(!J.length||reseau.joueurs.some(j=>j.at))return;P=J.map(j=>{const b=bal.F.get(j.id);return{id:j.id,c:j.c,look:j.look,dep:b&&{x:b.x,z:b.z,a:b.a}}});
    /* tout seul : les autres bateaux sont joués par l'ordinateur */
    if(J.length===1)for(let c=0;c<4;c++)if(c!==J[0].c)P.push({id:'ordi'+c,ordi:1,c,look:lookHasard(P.map(p=>p.look))});
    for(const p of P){Object.assign(p,{v:REGLES.VIES,cote:0,p:'',dernier:''});p.dep=p.dep||{x:DEPART[p.c][0],z:DEPART[p.c][1],a:DEPART[p.c][0]<0?1.57:-1.57}}ecarte(P.map(p=>p.dep));bal.arrete();quiz()}
  /* l'ordinateur montre les bateaux là où ils étaient, avec leurs cœurs. dep : d'où chacun part ; avant : sa place au tour d'avant */
  const pose=()=>sc.installe(P.map(p=>({c:p.c,v:p.v,fan:p.v<=0,look:lookDe(p),...p.dep})));
  /* ---- 1. la question : une bonne réponse donne un petit pouvoir pour ce tour ---- */
  function quiz(){const V=vivants();/* plus que deux bateaux : c'est le duel, chacun garde le côté où il est */if(V.length===2&&!V[0].cote){V.sort((a,b)=>a.dep.x-b.dep.x);V[0].cote=-1;V[1].cote=1;sc.duel(true)}
    question=piocheQuestion();bilan=false;for(const p of P){p.p='';p.coup=0;p.r=p.ordi?(Math.random()<.6?question.b:(question.b+1)%4):-1}pose();fin=T()+REGLES.QUIZ*1000;Son.question();passe('quiz')}
  function corrige(){bilan=true;let bien=false;for(const p of P)if(p.r===question.b){p.p=p.dernier=tireAuSort(p.v<=0,p.dernier);bien=bien||la(p)}bien?Son.juste():Son.faux();fin=T()+REGLES.BRAVO;tableau();reseau.pousse()}
  /* ---- 2. chacun se cache, puis vise. Un fantôme place seulement sa bombe ---- */
  function placement(){for(const p of P){p.et=la(p)?0:2;Object.assign(p,p.dep);if(p.ordi){const j=joueOrdi(choisis(vivants().filter(o=>o!==p&&o.avant).map(o=>o.avant)),p.cote);p.x=p.v>0?j.x:j.bx;p.z=p.v>0?j.z:j.bz;p.a=j.a}else[p.x,p.z]=dansZone(p.cote)(p.x,p.z)}fin=T()+(REGLES.PILOTE+REGLES.VISE)*1000;passe('place')}
  /* ---- 3. la révélation ---- */
  function tire(){if(ph!=='place')return;const l=P.map(p=>({c:p.c,x:p.x,z:p.z,a:p.a,v:p.v,p:p.p,fan:p.v<=0,look:lookDe(p),dep:p.dep})),V=l.filter(b=>!b.fan);ecarte(V);for(const b of l){b.x=arr(b.x);b.z=arr(b.z);b.a=arr(b.a);const p=P.find(q=>q.c===b.c);p.avant=p.dep={x:b.x,z:b.z,a:b.a}}
    tirs={l,t:calculeTirs(V),b:calculeBombes(l.filter(b=>b.fan),V)};passe('tir');fin=T()+sc.revele(l,tirs.t,tirs.b,c=>{const p=P.find(q=>q.c===c);if(p&&ph==='tir'){p.coup=1;reseau.pousse()}})}
  function apres(){const touches=new Set([...tirs.t.map(t=>t.cible),...tirs.b.flatMap(b=>b.touches)]);for(const p of P){if(p.v>0&&touches.has(p.c))p.v--;p.coup=0}
    /* un fantôme n'a plus de côté */for(const p of P)if(p.v<=0)p.cote=0;
    const V=vivants();if(V.length>1&&P.some(la))return quiz();if(V.length>1)V.sort((a,b)=>b.v-a.v);
    gagnant=V.length?V[0].c:-1;sc.vide();sc.duel(false);if(V.length){Son.victoire();sc.bateau(gagnant,V[0].look).pose(0,.5,.5).grand(1.9).arrive();for(let i=1;i<7;i++)setTimeout(()=>{if(ph!=='fin')return;sc.rond(0,.5,14,3);sc.boum((i%2?-1:1)*(3+i*.6),-2+i*.8%4,COULEURS[(V[0].look.t+i*(i%2))%10][0],.6)},i*450)}else{pose();Son.faux()}passe('fin')}
  /* tout le monde a fini : on passe à la suite sans attendre la fin du décompte */
  function verifie(){if(ph==='quiz'&&!bilan&&P.filter(la).every(p=>p.r>=0))corrige();else if(ph==='place'){const A=P.filter(la);if(A.every(p=>p.et))fin=Math.min(fin,T()+REGLES.VISE*1000);if(A.every(p=>p.et===2))tire()}}
  /* reste-t-il quelqu'un en train de se placer ? */
  let avantQ=null,avantS=0;const pilotage=()=>(fin-T())/1000>REGLES.VISE&&P.some(p=>!p.et);
  /* en haut : qui est prêt, qui réfléchit, et les vies de chacun. Au milieu : la question */
  function tableau(){const t=$('tableau'),Q=$('question');t.hidden=!['quiz','place','fin'].includes(ph);Q.hidden=ph!=='quiz';if(t.hidden)return;const g=P.find(p=>p.c===gagnant),duel=vivants().length===2;
    $('titre').textContent=ph==='fin'?(g?nomDe(g.look)+' a gagné !':'Égalité, tout le monde a coulé !'):ph==='quiz'?(bilan?'La réponse':'Question !'):pilotage()?(duel?'Duel ! Chacun son côté':'Cachez-vous !'):'Visez !';
    if(ph==='quiz'){$('enonce').textContent=question.t;$('reponses').replaceChildren(...question.a.map((r,i)=>{const e=document.createElement('li');e.textContent=r;if(bilan)e.className=i===question.b?'bonne':'fausse';return e}))}
    $('pastilles').replaceChildren(...(ph==='fin'?[]:P.slice().sort((a,b)=>a.c-b.c).map(p=>{const e=document.createElement('span'),q=ph==='quiz',bon=q&&bilan&&p.r===question.b;e.className='pastille'+((q?(bilan?bon:p.r>=0):p.et===2)?' ok':'')+(p.v<=0?' fan':'');e.textContent=q?(bilan?(bon?'Pouvoir !':'Raté'):p.r>=0?'Répondu':'Réfléchit'):p.et===2?'Prêt':p.v<=0?'Hante':p.et?'Vise':'Se cache';
      const f=p.v>0?0:1;if(!p.mini||p.miniF!==f){p.mini=vignette(lookDe(p));p.miniF=f}e.prepend(p.mini);if(!f){const v=document.createElement('i');v.className='vies';for(let i=0;i<REGLES.VIES;i++){const h=document.createElement('b');if(i>=p.v)h.className='perdu';v.append(h)}e.append(v)}return e})));$('temps').hidden=ph!=='place'&&(ph!=='quiz'||bilan)}
  setInterval(()=>{const s=reste();if(ph==='quiz'){if(!bilan)rebours($('temps'),s,REGLES.QUIZ);if(T()>fin)bilan?placement():corrige()}
    else if(ph==='place'){const q=pilotage();rebours($('temps'),q?s-REGLES.VISE:s,q?REGLES.PILOTE:REGLES.VISE);if(q!==avantQ){avantQ=q;tableau()}if(T()>fin)tire()}else if(ph==='tir'&&T()>fin)apres();
    if(ph==='place'||(ph==='quiz'&&!bilan)){const v=ph==='place'&&pilotage()?s-REGLES.VISE:s;if(v!==avantS&&v<=5&&v>0)Son.tic();avantS=v}},200);
  /* le bouton du son : un navigateur ne fait du bruit qu'après un clic */
  const son=$('son'),majSon=()=>{const p=Son.pret();son.hidden=false;son.textContent=!p?'Activer le son':Son.muet?'Remettre le son':'Couper le son';son.classList.toggle('discret2',p&&!Son.muet)};son.addEventListener('click',()=>{if(son.dataset.p==='1')Son.muet=!Son.muet;son.dataset.p='1';majSon()});Son.quandChange(()=>{if(Son.pret())son.dataset.p='1';majSon()});majSon();
  const touches={},sens={ArrowUp:'h',ArrowDown:'b',ArrowLeft:'g',ArrowRight:'d'},seul={id:'clavier',c:0,x:0,y:0,look:{f:0,t:0,d:DESSINS[0]}};
  /* dans l'aperçu Claude les portables sont bloqués : un bateau au clavier, juste pour voir */
  if(window.claude){addEventListener('keydown',e=>{if(sens[e.key]){touches[sens[e.key]]=1;e.preventDefault()}});addEventListener('keyup',e=>{delete touches[sens[e.key]]});reseau={joueurs:[],pousse(){}}}
  const bal=creeBalade(sc,()=>{if(!window.claude)return prets();const x=(touches.d||0)-(touches.g||0),y=(touches.b||0)-(touches.h||0),l=Math.hypot(x,y)||1;seul.x=x/l;seul.y=y/l;return[seul]});
  reseau=reseau||ouvreEcran(dessine,jeu);bal.marche();window.HOTE={get ph(){return ph},get P(){return P},get tirs(){return tirs},get question(){return question},get bilan(){return bilan},sc,bal,commence,tire}}
