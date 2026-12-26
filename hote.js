/* L'ORDINATEUR : il montre l'eau, mène la partie et révèle les tirs. Phases : balade, des, quiz, place, tir, fin. */
function hote(){
  const $=i=>document.getElementById(i),lien=$('lien'),boite=$('mare');boite.hidden=false;const sc=creeScene(boite,{haut:0,bas:0});
  let ph='balade',k=0,P=[],tirs=[],fin=0,gagnant=-1,question=null,bilan=false,elu=null,etape='',debut=0,reseau=null,souris=0;const T=()=>performance.now();
  const montre=()=>{lien.classList.remove('discret');clearTimeout(souris);if(ph!=='balade')souris=setTimeout(()=>lien.classList.add('discret'),4000)};
  const dessine=c=>{if(lien.dataset.code===c)return;const q=qrcode(0,'M');q.addData(location.href.split(/[?#]/)[0]+'#'+c);q.make();const n=q.getModuleCount(),cv=$('qr');cv.width=cv.height=n*8;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n*8,n*8);g.fillStyle='#17324d';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect(j*8,i*8,8,8);lien.dataset.code=c;lien.hidden=false;montre()};
  addEventListener('pointermove',montre);
  const vivants=()=>P.filter(j=>j.v>0), arr=n=>+n.toFixed(2), lieu=b=>[arr(b.x),arr(b.z),arr(b.a)], prets=()=>reseau.joueurs.filter(j=>j.look);
  /* les couleurs : la première personne qui valide une couleur la garde (vt). Une autre qui la voulait doit en choisir une libre */
  const pris=j=>reseau.joueurs.filter(b=>b!==j&&b.vt>=0).map(b=>b.vt), reserve=j=>{if(!j.at&&j.look&&!pris(j).includes(j.look.t))j.vt=j.look.t}, valide=j=>!j.at&&j.look&&j.vt===j.look.t;
  /* les fantômes : ceux qui ont coulé. Ils continuent à jouer avec leur bombe */
  const la=p=>!p.ordi&&reseau.joueurs.some(j=>j.id===p.id), lookDe=p=>p.v>0?p.look:{...p.look,f:FANTOME}, choisis=l=>[...l].sort(()=>Math.random()-.5);
  const jeu={
    patience:()=>ph==='balade'||ph==='fin'?8000:25000,
    change(){if(ph==='balade'||ph==='fin')montre();tableau();verifie()},
    recoit(j,d){
      const l=d.l&&propreLook(d.l);if(l&&(ph==='balade'||!j.look))j.look=l;j.at=d.at?1:0;reserve(j);
      if(d.go&&d.go===cle()){if(ph==='balade')commence();else if(ph==='fin')balade();return}
      const p=P.find(b=>b.id===j.id);if(!p||d.k!==cle())return;
      if(ph==='des'){if(d.j&&!p.de&&etape==='lance')lance(p);return}
      if(ph==='quiz'){if(p===elu&&!bilan&&p.r<0&&Number.isInteger(d.r)&&d.r>=0&&d.r<4){p.r=d.r;Son.tape();tableau();verifie()}return}
      if(ph!=='place')return;
      if(d.px!==undefined){const[x,z]=dansZone(p.cote)(d.px,d.pz);p.x=x;p.z=z;p.a=+d.pa||0}
      p.m=d.m&&p.v>0?1:0;p.tx=limite(+d.tx||0,-11,11);p.tz=limite(+d.tz||0,-7,7);const et=limite(+d.et||0,0,2)|0;if(et!==p.et){if(et===2)Son.tape();p.et=et;tableau();verifie()}},
    /* chaque portable ne reçoit que son propre bateau (m), jamais celui des autres. lk : le look bien reçu ; w : combien sont encore au chantier ;
       f : je suis un fantôme ; cote : mon côté pendant le duel ; p : mon pouvoir ; q : la question */
    etat(j){const o={c:j.c,ph,k:cle(),n:prets().length,w:reseau.joueurs.filter(b=>!valide(b)).length,lk:j.look?cleLook(j.look):''},p=P.find(b=>b.id===j.id);if(ph==='balade'){const b=bal.F.get(j.id);if(b)o.m=lieu(b);o.pris=pris(j);if(!j.at&&j.look&&pris(j).includes(j.look.t))o.conflit=1;return o}
      o.dans=p?1:0;if(p){o.v=p.v-(ph==='tir'&&p.coup?1:0);o.f=p.v>0?0:1;o.cote=p.cote;o.p=p.p;o.duel=vivants().length===2?1:0}
      if(ph==='des'){o.et=etape;o.s=reste();if(p){o.de=p.de;o.nde=p.nde;o.hors=p.hors}}
      if((ph==='des'||ph==='quiz')&&elu){o.moi=p===elu?1:0;o.qui=nomDe(elu.look)}
      if(ph==='quiz'){o.q={t:question.t,a:question.a};o.s=reste();if(bilan)o.b=question.b;if(p)o.r=p.r;if(bilan)o.juste=elu.r===question.b?1:0}
      if(ph==='place'){o.vise=pilotage()?0:1;o.s=reste();if(p)o.m=lieu(p.dep)}
      if(ph==='tir'){const b=tirs.l.find(b=>p&&b.c===p.c);if(b)o.m=lieu(b)}if(ph==='fin'){o.g=p&&p.c===gagnant?1:0;o.nom=gagnant<0?'':nomDe(P.find(q=>q.c===gagnant).look)}return o}};
  const cle=()=>ph+k, reste=()=>Math.max(0,Math.ceil((fin-T())/1000));
  function passe(n){ph=n;if(n!=='balade')lien.classList.add('discret');k++;tableau();reseau.pousse()}
  function balade(){P=[];sc.vide();sc.duel(false);passe('balade');bal.marche()}
  function commence(){const J=prets();if(!J.length||reseau.joueurs.some(j=>!valide(j)))return;P=J.map(j=>{const b=bal.F.get(j.id);return{id:j.id,c:j.c,look:j.look,dep:b&&{x:b.x,z:b.z,a:b.a}}});
    /* tout seul : les autres bateaux sont joués par l'ordinateur */
    if(J.length===1)for(let c=0;c<4;c++)if(c!==J[0].c)P.push({id:'ordi'+c,ordi:1,c,look:lookHasard(P.map(p=>p.look))});
    for(const p of P){Object.assign(p,{v:REGLES.VIES,cote:0,p:'',dernier:''});p.dep=p.dep||{x:DEPART[p.c][0],z:DEPART[p.c][1],a:DEPART[p.c][0]<0?1.57:-1.57}}ecarte(P.map(p=>p.dep));bal.arrete();des()}
  /* l'ordinateur montre les bateaux là où ils étaient, avec leurs cœurs. dep : d'où chacun part ; avant : sa place au tour d'avant */
  const pose=()=>sc.installe(P.map(p=>({c:p.c,v:p.v,fan:p.v<=0,look:lookDe(p),...p.dep})));
  /* ---- 1. les dés : tout le monde lance le sien, et le plus grand chiffre répond à la question ---- */
  function des(){const V=vivants();/* plus que deux bateaux : c'est le duel, chacun garde le côté où il est */if(V.length===2&&!V[0].cote){V.sort((a,b)=>a.dep.x-b.dep.x);V[0].cote=-1;V[1].cote=1;sc.duel(true)}
    elu=null;etape='lance';pose();$('des').replaceChildren(...P.slice().sort((a,b)=>a.c-b.c).map(p=>{Object.assign(p,{p:'',coup:0,m:0,de:0,nde:0,hors:0,r:-1});const e=document.createElement('div');e.className='joueur';p.cube=creeDe(e,p.look.t);const n=document.createElement('span');n.textContent=nomDe(p.look);n.prepend(vignette(lookDe(p)));e.append(n);p.cubeE=e;return e}));
    fin=T()+REGLES.DES*1000;passe('des');const v=k;P.filter(p=>p.ordi).forEach((p,i)=>setTimeout(()=>{if(k===v&&etape==='lance'&&!p.de)lance(p)},900+i*450))}
  function lance(p){p.de=1+Math.floor(Math.random()*6);p.nde++;p.cube.lance(p.de);Son.de();tableau();reseau.pousse();if(P.every(p=>p.de||p.hors)){etape='roule';fin=T()+1500}}
  function compare(){const l=P.filter(p=>!p.hors),max=Math.max(...l.map(p=>p.de)),G=l.filter(p=>p.de===max);for(const p of l)p.hors=G.includes(p)?0:1;for(const p of P)p.cubeE.classList.toggle('hors',!!p.hors);
    if(G.length>1){etape='egal';fin=T()+1500;Son.question()}else{elu=G[0];etape='elu';elu.cubeE.classList.add('elu');fin=T()+2400;Son.juste()}tableau();reseau.pousse()}
  function relance(){etape='lance';for(const p of P)if(!p.hors)p.de=0;for(const p of P)if(!p.hors)lance(p)}
  /* ---- 2. la question : une bonne réponse donne un petit pouvoir à l'élu ; sinon, ce sont tous les autres qui en ont un ---- */
  function quiz(){question=piocheQuestion();bilan=false;debut=T();fin=T()+REGLES.QUIZ*1000;Son.question();passe('quiz')}
  function corrige(){bilan=true;const bon=elu.r===question.b;for(const p of P)if((p===elu)===bon)p.p=p.dernier=tireAuSort(p.v<=0,p.dernier);bon?Son.juste():Son.faux();fin=T()+REGLES.BRAVO+800;tableau();reseau.pousse()}
  /* ---- 3. chacun se cache, puis vise. Un fantôme place seulement sa bombe ---- */
  function placement(){for(const p of P){p.et=la(p)?0:2;Object.assign(p,p.dep);if(p.ordi){const j=joueOrdi(choisis(vivants().filter(o=>o!==p&&o.avant).map(o=>o.avant)),p.cote);p.x=p.v>0?j.x:j.bx;p.z=p.v>0?j.z:j.bz;p.a=j.a;if(p.v>0)Object.assign(p,{m:j.m,tx:j.tx,tz:j.tz})}else[p.x,p.z]=dansZone(p.cote)(p.x,p.z)}fin=T()+(REGLES.PILOTE+REGLES.VISE)*1000;passe('place')}
  /* ---- 4. la révélation ---- */
  function tire(){if(ph!=='place')return;const l=P.map(p=>({c:p.c,x:p.x,z:p.z,a:p.a,v:p.v,p:p.p,m:p.m,tx:p.tx,tz:p.tz,fan:p.v<=0,look:lookDe(p),dep:p.dep})),V=l.filter(b=>!b.fan);ecarte(V);for(const b of l){b.x=arr(b.x);b.z=arr(b.z);b.a=arr(b.a);const p=P.find(q=>q.c===b.c);p.avant=p.dep={x:b.x,z:b.z,a:b.a}}
    tirs={l,t:calculeTirs(V),b:calculeBombes(l.filter(b=>b.fan),V),o:calculeTorpilles(V)};passe('tir');fin=T()+sc.revele(l,tirs.t,tirs.b,tirs.o,c=>{const p=P.find(q=>q.c===c);if(p&&ph==='tir'){p.coup=1;reseau.pousse()}})}
  function apres(){const touches=new Set([...tirs.t.map(t=>t.cible),...[...tirs.b,...tirs.o].flatMap(b=>b.touches)]);for(const p of P){if(p.v>0&&touches.has(p.c))p.v--;p.coup=0}
    /* un fantôme n'a plus de côté */for(const p of P)if(p.v<=0)p.cote=0;
    const V=vivants();if(V.length>1&&P.some(la))return des();if(V.length>1)V.sort((a,b)=>b.v-a.v);
    gagnant=V.length?V[0].c:-1;sc.vide();sc.duel(false);if(V.length){Son.victoire();sc.bateau(gagnant,V[0].look).pose(0,.5,.5).grand(1.9).arrive();for(let i=1;i<7;i++)setTimeout(()=>{if(ph!=='fin')return;sc.rond(0,.5,14,3);sc.boum((i%2?-1:1)*(3+i*.6),-2+i*.8%4,COULEURS[(V[0].look.t+i*(i%2))%10][0],.6)},i*450)}else{pose();Son.faux()}passe('fin')}
  /* tout le monde a fini : on passe à la suite sans attendre la fin du décompte */
  function verifie(){if(ph==='quiz'&&!bilan&&elu.r>=0)corrige();else if(ph==='place'){const A=P.filter(la);if(A.every(p=>p.et))fin=Math.min(fin,T()+REGLES.VISE*1000);if(A.every(p=>p.et===2))tire()}}
  /* reste-t-il quelqu'un en train de se placer ? */
  let avantQ=null,avantS=0;const pilotage=()=>(fin-T())/1000>REGLES.VISE&&P.some(p=>!p.et);
  /* en haut : qui est prêt, qui réfléchit, et les vies de chacun. Au milieu : la question */
  function tableau(){const t=$('tableau'),Q=$('question');t.hidden=!['des','quiz','place','fin'].includes(ph);Q.hidden=ph!=='quiz';$('des').hidden=ph!=='des';if(t.hidden)return;const g=P.find(p=>p.c===gagnant),duel=vivants().length===2;
    $('titre').textContent=ph==='fin'?(g?nomDe(g.look)+' a gagné !':'Égalité, tout le monde a coulé !'):ph==='des'?({lance:'Lancez vos dés !',roule:'Ça roule…',egal:'Égalité ! On relance',elu:elu?nomDe(elu.look)+' répond !':''})[etape]:ph==='quiz'?(bilan?(elu.r===question.b?'Bravo ! '+nomDe(elu.look)+' gagne un pouvoir':'Raté ! Les autres gagnent un pouvoir'):nomDe(elu.look)+' répond !'):pilotage()?(duel?'Duel ! Chacun son côté':'Cachez-vous !'):'Visez !';
    if(ph==='quiz'){$('enonce').textContent=question.t;$('reponses').replaceChildren(...question.a.map((r,i)=>{const e=document.createElement('li');e.textContent=r;if(bilan)e.className=i===question.b?'bonne':'fausse';return e}))}
    $('pastilles').replaceChildren(...(ph==='fin'?[]:P.slice().sort((a,b)=>a.c-b.c).map(p=>{const e=document.createElement('span'),q=ph==='quiz',bon=q&&bilan&&!!p.p;e.className='pastille'+(ph==='des'?'':(q?(bilan?bon:p===elu):p.et===2)?' ok':'')+(p.v<=0?' fan':'');e.textContent=ph==='des'?(p.de?'Lancé':'À toi !'):q?(bilan?(bon?'Pouvoir !':'Rien'):p===elu?'Répond':'Attend'):p.et===2?'Prêt':p.v<=0?'Hante':p.et?'Vise':'Se cache';
      const f=p.v>0?0:1;if(!p.mini||p.miniF!==f){p.mini=vignette(lookDe(p));p.miniF=f}e.prepend(p.mini);if(!f){const v=document.createElement('i');v.className='vies';for(let i=0;i<REGLES.VIES;i++){const h=document.createElement('b');if(i>=p.v)h.className='perdu';v.append(h)}e.append(v)}return e})));$('temps').hidden=ph!=='place'&&(ph!=='quiz'||bilan)&&(ph!=='des'||etape!=='lance')}
  setInterval(()=>{const s=reste();if(ph==='des'){if(etape==='lance')rebours($('temps'),s,REGLES.DES);if(T()>fin){if(etape==='lance'){for(const p of P)if(!p.de&&!p.hors)lance(p)}else if(etape==='roule')compare();else if(etape==='egal')relance();else quiz()}}
    else if(ph==='quiz'){if(!bilan){rebours($('temps'),s,REGLES.QUIZ);/* l'ordinateur, ou quelqu'un qui est parti, répond tout seul */if(!la(elu)&&T()>debut+4500){elu.r=Math.random()<.5?question.b:(question.b+1)%4;corrige();return}}if(T()>fin)bilan?placement():corrige()}
    else if(ph==='place'){const q=pilotage();rebours($('temps'),q?s-REGLES.VISE:s,q?REGLES.PILOTE:REGLES.VISE);if(q!==avantQ){avantQ=q;tableau()}if(T()>fin)tire()}else if(ph==='tir'&&T()>fin)apres();
    if(ph==='place'||(ph==='quiz'&&!bilan)){const v=ph==='place'&&pilotage()?s-REGLES.VISE:s;if(v!==avantS&&v<=5&&v>0)Son.tic();avantS=v}},200);
  /* le bouton du son : un navigateur ne fait du bruit qu'après un clic */
  const son=$('son'),majSon=()=>{const p=Son.pret();son.hidden=false;son.textContent=!p?'Activer le son':Son.muet?'Remettre le son':'Couper le son';son.classList.toggle('discret2',p&&!Son.muet)};son.addEventListener('click',()=>{if(son.dataset.p==='1')Son.muet=!Son.muet;son.dataset.p='1';majSon()});Son.quandChange(()=>{if(Son.pret())son.dataset.p='1';majSon()});majSon();
  const touches={},sens={ArrowUp:'h',ArrowDown:'b',ArrowLeft:'g',ArrowRight:'d'},seul={id:'clavier',c:0,x:0,y:0,look:{f:0,t:0,d:DESSINS[0]}};
  /* dans l'aperçu Claude les portables sont bloqués : un bateau au clavier, juste pour voir */
  if(window.claude){addEventListener('keydown',e=>{if(sens[e.key]){touches[sens[e.key]]=1;e.preventDefault()}});addEventListener('keyup',e=>{delete touches[sens[e.key]]});reseau={joueurs:[],pousse(){}}}
  const bal=creeBalade(sc,()=>{if(!window.claude)return prets();const x=(touches.d||0)-(touches.g||0),y=(touches.b||0)-(touches.h||0),l=Math.hypot(x,y)||1;seul.x=x/l;seul.y=y/l;return[seul]});
  reseau=reseau||ouvreEcran(dessine,jeu);bal.marche();window.HOTE={get ph(){return ph},get P(){return P},get tirs(){return tirs},get question(){return question},get bilan(){return bilan},get elu(){return elu},get etape(){return etape},sc,bal,commence,tire}}
