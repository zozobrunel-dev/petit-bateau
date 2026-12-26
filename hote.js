/* L'ORDINATEUR : il montre l'eau, mène la partie et révèle les tirs. Phases : balade, place, tir, fin. */
function hote(){
  const $=i=>document.getElementById(i),lien=$('lien'),boite=$('mare');boite.hidden=false;const sc=creeScene(boite,{haut:0,bas:0});
  let ph='balade',k=0,P=[],tirs=[],fin=0,gagnant=-1,tour=0,reseau=null,souris=0;const T=()=>performance.now();
  const montre=()=>{lien.classList.remove('discret');clearTimeout(souris);if(reseau?.joueurs.length)souris=setTimeout(()=>lien.classList.add('discret'),4000)};
  const dessine=c=>{if(lien.dataset.code===c)return;const q=qrcode(0,'M');q.addData(location.href.split(/[?#]/)[0]+'#'+c);q.make();const n=q.getModuleCount(),cv=$('qr');cv.width=cv.height=n*8;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n*8,n*8);g.fillStyle='#17324d';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect(j*8,i*8,8,8);lien.dataset.code=c;lien.hidden=false;montre()};
  addEventListener('pointermove',montre);
  const vivants=()=>P.filter(j=>j.v>0), arr=n=>+n.toFixed(2);
  const jeu={
    patience:()=>ph==='balade'||ph==='fin'?8000:25000,
    change(){montre();tableau()},
    recoit(j,d){
      if(d.go&&d.go===cle()){if(ph==='balade')commence();else if(ph==='fin')balade();return}
      const p=P.find(b=>b.id===j.id);if(ph!=='place'||!p||p.v<=0||d.k!==cle())return;
      if(d.px!==undefined){const[x,z]=placePermise(d.px,d.pz,p.avant,porteeAu(tour));p.x=x;p.z=z;p.a=+d.pa||0}
      const et=limite(+d.et||0,0,2)|0,ok=et===2;if(et!==p.et){p.et=et;p.ok=ok;/* tout le monde est placé : on passe aux 15 secondes pour viser */if(vivants().every(b=>b.et))fin=Math.min(fin,T()+REGLES.VISE*1000);tableau();if(vivants().every(b=>b.ok))tire()}},
    etat(j){const o={c:j.c,ph,k:cle(),n:reseau.joueurs.length},p=P.find(b=>b.id===j.id);if(ph==='balade'){o.b=[...bal.F.values()].map(b=>[b.c,arr(b.x),arr(b.z),arr(b.a)]);return o}o.dans=p?1:0;o.c=p?p.c:j.c;
      if(ph==='place'){o.r=porteeAu(tour);o.q=pilotage()?1:0;o.s=Math.max(0,Math.ceil((fin-T())/1000));o.j=P.filter(b=>b.v>0).map(b=>({c:b.c,v:b.v,...(b.avant&&{x:arr(b.avant.x),z:arr(b.avant.z),a:arr(b.avant.a)})}))}
      if(ph==='tir'){o.j=tirs.l;o.tirs=tirs.t}if(ph==='fin')o.g=gagnant;return o}};
  const cle=()=>ph+k;
  function passe(n){ph=n;if(n!=='balade')lien.classList.add('discret');k++;tableau();reseau.pousse()}
  function balade(){P=[];sc.vide();passe('balade');bal.marche()}
  function commence(){const J=reseau.joueurs;if(!J.length)return;P=J.map(j=>({id:j.id,c:j.c,v:REGLES.VIES}));
    /* tout seul : les autres bateaux sont joués par l'ordinateur */
    if(J.length===1)for(let c=0;c<4;c++)if(c!==J[0].c)P.push({id:'ordi'+c,ordi:1,c,v:REGLES.VIES});tour=0;bal.arrete();placement()}
  function placement(){tour++;sc.vide();for(const p of vivants()){p.ok=false;p.et=0;const d=joueOrdi(p,vivants().filter(o=>o!==p).map(o=>o.avant).filter(Boolean),p.avant,porteeAu(tour));if(p.ordi)Object.assign(p,d,{ok:true,et:2});else if(p.avant)Object.assign(p,p.avant);else Object.assign(p,{x:DEPART[p.c][0],z:DEPART[p.c][1],a:DEPART[p.c][0]<0?1.57:-1.57})}
    fin=T()+(REGLES.PILOTE+REGLES.VISE)*1000;passe('place')}
  function tire(){if(ph!=='place')return;const l=ecarte(vivants().map(p=>({c:p.c,x:p.x,z:p.z,a:p.a,v:p.v}))).map(b=>({...b,x:arr(b.x),z:arr(b.z),a:arr(b.a)}));const t=calculeTirs(l).map(q=>({...q,L:arr(q.L)}));tirs={l,t};
    for(const b of l){const p=P.find(q=>q.c===b.c);p.avant={x:b.x,z:b.z,a:b.a}}fin=T()+REGLES.FIN_TIR;passe('tir');sc.revele(l,t)}
  function apres(){for(const t of tirs.t)if(t.cible>=0){const p=P.find(q=>q.c===t.cible);p.v=Math.max(0,p.v-1)}
    const V=vivants();if(V.length>1&&V.some(p=>!p.ordi))return placement();
    if(V.length>1){/* plus que des ordis : le plus en forme gagne */V.sort((a,b)=>b.v-a.v)}
    gagnant=V.length?V[0].c:-1;sc.vide();if(V.length){sc.bateau(gagnant).pose(0,.5,.5).arrive();for(let i=1;i<6;i++)setTimeout(()=>ph==='fin'&&sc.rond(0,.5,14,3),i*500)}passe('fin')}
  /* reste-t-il quelqu'un en train de se placer ? */
  let avantQ=null;const pilotage=()=>(fin-T())/1000>REGLES.VISE&&vivants().some(p=>!p.et);
  /* les pastilles du haut : qui est prêt, qui réfléchit */
  function tableau(){const t=$('tableau');t.hidden=ph!=='place'&&ph!=='fin';if(t.hidden)return;
    $('titre').textContent=ph==='fin'?(gagnant<0?'Égalité, tout le monde a coulé !':NOMS[gagnant]+' a gagné !'):pilotage()?'Pilotez votre bateau':'Visez !';
    $('pastilles').replaceChildren(...(ph==='fin'?[]:P.slice().sort((a,b)=>a.c-b.c).map(p=>{const e=document.createElement('span');e.className='pastille'+(p.v<=0?' coule':p.ok?' ok':'');e.style.setProperty('--i',`url(petit${p.c}.webp?v=7)`);e.textContent=p.v<=0?'Coulé':p.ok?'Prêt':p.et?'Vise':'Pilote';return e})));$('temps').hidden=ph!=='place'}
  setInterval(()=>{if(ph==='place'){const s=Math.max(0,Math.ceil((fin-T())/1000));const q=pilotage();rebours($('temps'),q?s-REGLES.VISE:s,q?REGLES.PILOTE:REGLES.VISE);if(q!==avantQ){avantQ=q;tableau()}if(T()>fin)tire()}else if(ph==='tir'&&T()>fin)apres()},200);
  const touches={},sens={ArrowUp:'h',ArrowDown:'b',ArrowLeft:'g',ArrowRight:'d'},seul={id:'clavier',c:0,x:0,y:0};
  /* dans l'aperçu Claude les portables sont bloqués : un bateau au clavier, juste pour voir */
  if(window.claude){addEventListener('keydown',e=>{if(sens[e.key]){touches[sens[e.key]]=1;e.preventDefault()}});addEventListener('keyup',e=>{delete touches[sens[e.key]]});reseau={joueurs:[],pousse(){}}}
  const bal=creeBalade(sc,()=>{if(!window.claude)return reseau.joueurs;const x=(touches.d||0)-(touches.g||0),y=(touches.b||0)-(touches.h||0),l=Math.hypot(x,y)||1;seul.x=x/l;seul.y=y/l;return[seul]});
  reseau=reseau||ouvreEcran(dessine,jeu);bal.marche();window.HOTE={get ph(){return ph},get P(){return P},get tirs(){return tirs},sc,bal,commence,tire}}
