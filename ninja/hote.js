/* L'ORDINATEUR : l'accueil, les manches, l'affichage. Le combat lui-même est dans regles.js. */
function hote(){
  const $=i=>document.getElementById(i),met=(e,t)=>{if(e.textContent!==t)e.textContent=t},T0=performance.now(),mtn=()=>performance.now();$('ordi').hidden=false;
  /* si la carte graphique refuse, on redemande plus simplement avant d'expliquer quoi régler */
  let R=null;for(const o of[{antialias:true,powerPreference:'high-performance'},{antialias:true},{antialias:false,powerPreference:'low-power'}]){try{R=new THREE.WebGLRenderer({canvas:$('vue'),...o});break}catch{}}
  if(!R){const chrome=/Chrome\//.test(navigator.userAgent);$('charge').innerHTML=`<div class="panne"><b>La 3D est éteinte dans ce navigateur</b><ol>${chrome?'<li>Copie <code>chrome://settings/system</code> dans la barre d’adresse de Chrome.</li><li>Allume « Utiliser l’accélération graphique si disponible ».</li><li>Clique sur « Relancer », puis rouvre le jeu.</li>':'<li>Ouvre le jeu dans Chrome.</li><li>Si ce message revient, il te dira quoi allumer.</li>'}</ol></div>`;return}
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;const S=new THREE.Scene(),D=creeDecor(S),K=creeCamera(),FX=creeEffets(S,K.c,D);
  /* chaque ninja n'est construit qu'une fois par tenue */
  const garage=new Map(),COULF=['#ffd94a','#ff6a4a'],prends=(p,t,i)=>{const k=p+'-'+t+'-'+i;if(!garage.has(k)){const c=creeCorps(p,t);S.add(c.g,c.monde);const fan=[0,1].map(()=>{const f=creeCorps(p,t,{M:c.M,fantome:TENUES[p][t].d});S.add(f.g);f.g.visible=false;return{f,t:0}});garage.set(k,{c,fan,p,t,cur:new Float32Array(NP),but:new Float32Array(NP),neuf:true,px:0,py:0,boule:new V3(),tr:0})}return garage.get(k)};
  let corps=[null,null],ech=1,manuel=false;
  function taille(){const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)))*ech;R.setPixelRatio(r);R.setSize(w,h,false);K.c.aspect=w/h;K.c.updateProjectionMatrix()}addEventListener('resize',taille);taille();
  /* ---------- l'état du jeu ---------- */
  let ph='accueil',m=null,manche=0,score=[0,0],heure=0,ralenti=1,acc=0,joueurs=[null,null],ordi=null,niveau=1,cam='menu',camO=0,finT=0,pauseQui=null,choixMenu=0,opts=[],reseau=null,encre=0,suite=null,tombe=0,secondes=-1;
  /* joueurs[i] : {id de l'appareil, p : ninja, pret} */
  const APP=id=>APPAREILS.get(id),nomDe=i=>joueurs[i]?`Joueur ${i+1}`:'Ordi';
  const faux={n:[0,1].map(i=>creeNinja(i,i)),phase:'combat',t:999,cine:null,dureeIntro:0};faux.n.forEach((f,i)=>{f.def=PERSOS[i];f.x=i?1.95:-1.95});
  const persoDe=i=>joueurs[i]?joueurs[i].p:ordi?ordi.p:(faux.n[i].p),tenueDe=i=>i===1&&persoDe(0)===persoDe(1)?1:0;
  function habille(){const w=ph==='accueil'?faux:m;for(const g of garage.values()){g.c.voit(false);g.fan.forEach(q=>q.f.g.visible=false)}[0,1].forEach(i=>{const p=ph==='accueil'?persoDe(i):m.n[i].p;if(ph==='accueil'){w.n[i].p=p;w.n[i].def=PERSOS[p]}const n=prends(p,ph==='accueil'?tenueDe(i):m.tenues[i],i);if(corps[i]!==n){n.neuf=true;n.c.remet()}corps[i]=n;n.c.voit(true)})}
  /* ---------- l'accueil ---------- */
  const barre=n=>'<i></i>'.repeat(n)+'<u></u>'.repeat(5-n);
  function carte(i){const e=$('j'+i),j=joueurs[i],seul=joueurs.filter(Boolean).length===1,moi=joueurs.find(Boolean),pilote=!j&&seul&&moi.pret&&ordi;let h='';
    if(j){const P=PERSOS[j.p],a=APP(j.id);h=`<header><b>Joueur ${i+1}</b><span>${a?.nom||''}</span></header><h2><button data-a="g" aria-label="Ninja précédent">◀</button>${P.nom}<button data-a="d" aria-label="Ninja suivant">▶</button></h2><p>${P.resume}</p><dl><dt>Vitesse</dt><dd>${barre(P.forces[0])}</dd><dt>Force</dt><dd>${barre(P.forces[1])}</dd><dt>Portée</dt><dd>${barre(P.forces[2])}</dd></dl><footer class="${j.pret?'pret':''}">${j.pret?'Prêt !':`<kbd>${nomTouche(a,'OUI')}</kbd> Je suis prêt`}</footer>`}
    else if(pilote){const P=PERSOS[ordi.p];h=`<header><b>Ordi</b><span>ou un ami : appuie sur sa manette</span></header><h2><button data-a="g" aria-label="Ninja précédent">◀</button>${P.nom}<button data-a="d" aria-label="Ninja suivant">▶</button></h2><ul>${[...NIVEAUX_IA.map(n=>n.nom),'Entraînement'].map((n,k)=>`<li class="${k===niveau?'ici':''}" data-n="${k}">${n}</li>`).join('')}</ul><p>Choisis le niveau avec haut et bas.</p><footer class="go"><kbd>${nomTouche(APP(moi.id),'OUI')}</kbd> Combattre !</footer>`}
    else h=`<header><b>Joueur ${i+1}</b></header><h2 class="vide">${i&&joueurs[0]?'À qui le tour ?':'Rejoins le combat'}</h2><p>Appuie sur un bouton de ta manette Xbox ou Switch.<br>Pas de manette ? Scanne le QR code avec ton portable.</p>`+(joueurs.some(Boolean)?'':`<p class="fin">Ou <kbd>Espace</kbd> pour jouer au clavier.</p>`);
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.className='carte '+(i?'d':'g')+(j||pilote?' plein':'')+(j?.pret?' pret':'')+(pilote?' ordi':'')}}
  function accueil(){[0,1].forEach(carte);const L=['RAPIDE','FORT','TECH','SAUT','GARDE','ESQUIVE','ULTIME'];/* une ligne par sorte de manette */const A=joueurs.map(j=>j&&APP(j.id)).filter(a=>a&&a.genre!=='portable').filter((a,i,t)=>t.findIndex(q=>q.famille===a.famille&&q.genre===a.genre)===i);const h=A.map(a=>`<div>${A.length>1?`<b>${a.nom.replace('Manette ','')}</b>`:''}${L.map(k=>`<span><kbd>${nomTouche(a,k)}</kbd>${ACTIONS.find(q=>q[0]===k)[1]}</span>`).join('')}</div>`).join('');const e=$('touches');if(A.length){e.hidden=false;if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}else e.hidden=true;
    const bizarre=[...APPAREILS.values()].some(q=>q.genre==='manette'&&!q.norme);$('avis').hidden=!bizarre;if(bizarre)met($('avis'),'Ce navigateur reconnaît mal ta manette : ouvre le jeu dans Chrome.')}
  function retourAccueil(){ph='accueil';m=null;cam='menu';ordi=null;joueurs.forEach(j=>{if(j)j.pret=false});heure=0;D.met(0);U.encre.value=0;FX.fond(null,null,0);D.dec.visible=true;$('accueil').hidden=false;$('hud').hidden=true;$('fin').hidden=true;$('pause').hidden=true;annonce('');ralenti=1;habille();accueil();Son.musique('menu');Son.etouffe(false);document.body.dataset.ph=ph}
  function menuAccueil(){let bouge=false;for(const a of APPAREILS.values()){let i=joueurs.findIndex(j=>j&&j.id===a.id);const appui=a.neuf||a.ouiN;
      if(i<0){if(appui&&a.genre!=='clavier'||a.neuf&B.SAUT||a.genre==='clavier'&&a.neuf&B.RAPIDE){const l=joueurs[0]?joueurs[1]?-1:1:0;if(l>=0){joueurs[l]={id:a.id,p:l&&joueurs[0]?1-joueurs[0].p:l,pret:false};ordi=null;Son.pret();bouge=true;poseFaux(l)}}continue}
      const j=joueurs[i],seul=!joueurs[1-i];
      if(!j.pret){if(a.dx){j.p=(j.p+1)%PERSOS.length;Son.choix();bouge=true;poseFaux(i)}else if(a.ouiN||a.start){j.pret=true;Son.pret();bouge=true;faux.n[i].etat='victoire';if(seul){ordi={p:1-j.p};faux.n[1-i].etat='libre'}}else if(a.nonN){joueurs[i]=null;if(i===0&&joueurs[1]){joueurs=[joueurs[1],null]}Son.touche();bouge=true}}
      else if(a.nonN){j.pret=false;ordi=null;faux.n[i].etat='libre';Son.touche();bouge=true}
      else if(seul&&ordi){if(a.dx){ordi.p=(ordi.p+1)%PERSOS.length;Son.choix();bouge=true;poseFaux(1-i)}else if(a.dy){niveau=borne(niveau-a.dy,0,3);Son.touche();bouge=true}else if(a.ouiN)return lance()}}
    /* un appareil parti laisse sa place */
    joueurs.forEach((j,i)=>{if(j&&!APP(j.id)){joueurs[i]=null;bouge=true}});if(!joueurs[0]&&joueurs[1]){joueurs=[joueurs[1],null];bouge=true}if(ordi&&(joueurs[1]||!joueurs[0]?.pret))ordi=null;
    if(bouge){habille();accueil()}if(joueurs[0]?.pret&&joueurs[1]?.pret)return lance()}
  function poseFaux(i){const f=faux.n[i];f.etat='coup';f.coup=['haut','fort','l3'][Math.random()*3|0];f.t=0;f.charge=0;f.y=0}
  $('accueil').addEventListener('click',e=>{Son.ouvre();const c=e.target.closest('.carte');if(!c)return;const i=+c.id[1],b=e.target.closest('[data-a]'),n=e.target.closest('[data-n]'),j=joueurs[i];if(b){if(j&&!j.pret){j.p=(j.p+1)%PERSOS.length;poseFaux(i)}else if(!j&&ordi)ordi.p=(ordi.p+1)%PERSOS.length;Son.choix()}else if(n){niveau=+n.dataset.n;Son.touche()}else if(e.target.closest('footer')){if(j&&!j.pret){j.pret=true;if(!joueurs[1-i])ordi={p:1-j.p}}else if(!j&&ordi)return lance()}else if(!j&&!joueurs[0]){joueurs[0]={id:'clavier',p:0,pret:false};Son.pret()}habille();accueil()});
  /* ---------- le match ---------- */
  let pilotes=[null,null];
  function lance(){score=[0,0];manche=0;$('accueil').hidden=true;$('fin').hidden=true;ph='combat';document.body.dataset.ph=ph;rideau(()=>nouvelleManche(0));Son.musique('combat')}
  function nouvelleManche(n){manche=n;const p=[persoDe(0),persoDe(1)];m=creeCombat(p,PERSOS);m.tenues=[0,p[0]===p[1]?1:0];m.infini=!joueurs.every(Boolean)&&niveau===3;pilotes=[0,1].map(i=>joueurs[i]?null:niveau===3?()=>({x:0,y:0,b:0}):creeIA(m,i,niveau));ralenti=1;acc=0;suite=null;encre=0;U.encre.value=0;heure=Math.min(2,n);D.met(heure);corps=[null,null];habille();cam='intro';K.coupe();FX.fond(null,null,0);secondes=-1;
    $('hud').hidden=false;$('fin').hidden=true;[0,1].forEach(i=>{const e=$('v'+i);met(e.querySelector('b'),PERSOS[p[i]].nom);met(e.querySelector('.qui'),joueurs[i]?`Joueur ${i+1}`:niveau===3?'Mannequin':`Ordi ${NIVEAUX_IA[niveau].nom.toLowerCase()}`);e.style.setProperty('--c',TENUES[p[i]][m.tenues[i]].d)});points();$('temps').textContent=m.infini?'∞':'75';
    annonce(m.infini?'Entraînement':score[0]===1&&score[1]===1?'Dernière manche':`Manche ${n+1}`,'manche',1.15);Son.manche();Son.fievre(0);ordre=''}
  const points=()=>[0,1].forEach(i=>{$('v'+i).querySelector('.pts').innerHTML=m?.infini?'':[0,1].map(k=>`<i class="${score[i]>k?'on':''}"></i>`).join('')});
  function rideau(f){const r=$('rideau');r.className='ferme';setTimeout(()=>{f();r.className='ouvre'},360)}
  let anT=0,ordre='';function annonce(t,c='',d=0){const e=$('annonce');e.className='';void e.offsetWidth;met(e,t);e.className=t?'la '+c:'';clearTimeout(anT);if(d)anT=setTimeout(()=>{e.className='part '+c},d*1000)}
  function finManche(e){const g=e.g,ko=e.comment!=='temps';if(g>=0)score[g]++;cam='ko';camO=g;if(ko){ralenti=.16;setTimeout(()=>{ralenti=.4},900);setTimeout(()=>{ralenti=1},1500);Son.ko();Son.etouffe(true)}else Son.gong();
    const parfait=g>=0&&m.n[g].vie>=m.n[g].def.vie;setTimeout(()=>annonce(g<0?'Égalité !':ko?'K.O. !':'Temps écoulé !','ko',1.5),ko?520:0);setTimeout(()=>{if(ph!=='combat'&&ph!=='pause')return;points();Son.etouffe(false);FX.fond(null,null,0);if(g>=0){cam='victoire';camO=g;if(parfait&&ko)annonce('Parfait !','ko',1.2)}},2500);
    for(let i=0;i<7;i++)setTimeout(()=>Son.croa(),1200+i*170);
    suite={t:4.3,f:()=>{if(Math.max(...score)>=2)return victoire(g);rideau(()=>nouvelleManche(manche+1))}}}
  function victoire(g){ph='fin';document.body.dataset.ph=ph;cam='victoire';camO=g;$('hud').hidden=true;$('fin').hidden=false;$('fin').style.setProperty('--c',TENUES[m.n[g].p][m.tenues[g]].d);met($('finNom'),PERSOS[m.n[g].p].nom+' gagne !');met($('finQui'),`${nomDe(g)}, ${score[g]} manches à ${score[1-g]}`);opts=[['Revanche',()=>lance()],['Changer de ninja',()=>rideau(retourAccueil)]];choixMenu=0;menu('finMenu');Son.victoire()}
  function menu(id){$(id).innerHTML=opts.map((o,i)=>`<button data-i="${i}" class="${i===choixMenu?'ici':''}">${o[0]}</button>`).join('')}
  for(const id of['finMenu','pauseMenu'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)opts[b.dataset.i][1]()});
  function pause(qui,texte){if(ph!=='combat'||!m)return;ph='pause';pauseQui=qui;$('pause').hidden=false;met($('pauseTitre'),texte||'Pause');opts=[['Reprendre',reprend],['Quitter le combat',()=>{$('pause').hidden=true;rideau(retourAccueil)}]];choixMenu=0;menu('pauseMenu');coupsListe();Son.etouffe(true)}
  function reprend(){ph='combat';m.n.forEach(f=>{f.tenu=255});$('pause').hidden=true;Son.etouffe(false)}
  function coupsListe(){const h=[0,1].filter(i=>joueurs[i]&&APP(joueurs[i].id)).map(i=>{const a=APP(joueurs[i].id),k=q=>`<kbd>${nomTouche(a,q)}</kbd>`,P=PERSOS[m.n[i].p];return`<div style="--c:${TENUES[m.n[i].p][m.tenues[i]].d}"><h3>${P.nom}</h3><ul><li>${k('RAPIDE')}${k('RAPIDE')}${k('RAPIDE')}<span>Enchaînement</span></li><li>${k('FORT')}<span>Coup fort. Garde appuyé pour casser la garde</span></li><li>↑ ${k('FORT')}<span>Envoie en l’air, puis saute pour continuer</span></li><li>↓ ${k('FORT')}<span>Balayage</span></li>${P.techs.map(([d,n])=>`<li>${d} ${k('TECH')}<span>${n}</span></li>`).join('')}<li>${k('GARDE')}<span>Garde. Juste avant le coup : parade</span></li><li>${k('ESQUIVE')}<span>Esquive. Quand on te frappe : bûche (1 barre)</span></li><li>${k('ULTIME')}<span>${P.ultime} (3 barres)</span></li></ul></div>`}).join('');$('coups').innerHTML=h}
  function menuListe(id){
    /* une place libérée par une manette débranchée : le premier appareil libre qui appuie la reprend */
    if(ph==='pause')for(const[i,j]of joueurs.entries())if(j&&!APP(j.id))for(const a of APPAREILS.values())if(a.neuf&&!joueurs.some(q=>q?.id===a.id)){j.id=a.id;met($('pauseTitre'),'Pause');coupsListe();Son.pret();return}
    for(const a of APPAREILS.values()){if(!joueurs.some(j=>j?.id===a.id)&&a.genre!=='clavier')continue;if(a.dy||a.dx){choixMenu=(choixMenu+(a.dy?-a.dy:a.dx)+opts.length)%opts.length;menu(id);Son.touche();return}if(a.ouiN){Son.pret();opts[choixMenu][1]();return}if(ph==='pause'&&(a.nonN||a.neuf&B.MENU)){reprend();return}}}
  /* ---------- ce qui se passe dans le combat : images, sons, vibrations ---------- */
  const MOTS=[['TAC !','TCHAK !'],['PAF !','CLAC !'],['VLAN !','CRAC !'],['BOUM !','SHLAK !']];
  const couleur=i=>TENUES[m.n[i].p][m.tenues[i]],vib=(i,f,ms)=>joueurs[i]&&vibre(APP(joueurs[i].id),f,ms);
  function evenement(e){const f=e.f===undefined?null:m.n[e.f],x=e.x??f?.x??0,px=(x-(m.n[0].x+m.n[1].x)/2)/4;
    switch(e.t){
      case'coup':{const a=1-e.f,c=couleur(a);FX.cx=e.x;FX.cy=e.y;FX.impact(e,c.d,c.b);Son.coup(e,px);K.secoue([.28,.5,.8,1.25][e.force]);if(e.force>1)K.pousse(e.force>2?1:.5);D.secoue(e.x,e.force);vib(e.f,[.35,.55,.85,1][e.force],[70,110,170,280][e.force]);vib(a,.2+e.force*.15,50+e.force*30);
        if(e.force>0||e.combo%4===0){const M=MOTS[e.force];if(e.coup!=='cine'||e.der)FX.crie(M[Math.random()*2|0],e.x+e.d*.55,Math.min(3.1,e.y+.75),c.d,'#ffffff',[.8,1,1.25,1.8][e.force],.45+e.force*.08)}
        if(e.force>2||e.ko)encre=e.ko?.13:.06;if(e.force>1&&Math.random()<.6)Son.croa();break}
      case'bloque':FX.etoile(e.x,e.y,.75,'#dff3ff','#2b3a6e',.16,8);FX.etincelles(e.x,e.y,10,['#ffffff','#9fd8ff'],{a:f.dir>0?0:PI,ouv:1.4,v:8,l:.018});FX.anneau(e.x,e.y,.8,'#bfe6ff','#2b3a6e',.22);Son.bloque(e.force,px);K.secoue(.2+e.force*.12);vib(e.f,.25,60);break;
      case'parade':FX.cx=e.x;FX.cy=e.y;FX.etoile(e.x,e.y,1.6,'#fff2a0','#e8402c',.3,16);FX.anneau(e.x,e.y,2.1,'#ffe25a','#e8402c',.42);FX.etincelles(e.x,e.y,30,['#ffffff','#ffe25a','#ff9a3a'],{v:15,l:.028});FX.crie('PARADE !',e.x,e.y+.95,'#ffe25a','#ffffff',1.15,.8);FX.vitesse(.7,'#fff6c8');Son.parade(px);K.pousse(.9);K.secoue(.5);vib(e.f,.7,90);vib(1-e.f,1,200);break;
      case'brise':FX.etoile(e.x,e.y,1.8,'#9fd8ff','#2b3a6e',.34,12);FX.eclats(e.x,e.y,14,['#dff3ff','#9fd8ff','#ffffff'],{ouv:3,v:7,l:.14});FX.crie('GARDE BRISÉE !',e.x,e.y+1.1,'#7fd0ff','#ffffff',1.4,1);Son.brise(px);K.secoue(.9);K.pousse(.6);vib(e.f,1,300);break;
      case'buche':FX.buche(e.x,e.y,e.dir);FX.fumee(e.x,e.y+.9,12,['#ffffff','#e9f3ff'],{v:3.4,l:.36,et:.3,d:.55});FX.crie('BÛCHE !',e.x,e.y+2.0,'#ffd08a','#ffffff',1.05,.8);Son.buche(px);vib(e.f,.5,80);corps[e.f].neuf=true;break;
      case'retour':FX.fumee(e.x,e.y+.9,8,['#ffffff','#e9f3ff'],{v:2.6,l:.3,et:.25,d:.4});Son.retour(px);corps[e.f].neuf=true;corps[e.f].c.remet();break;
      case'fumee':FX.fumee(e.x,e.y+.8,18,['#ffffff','#cfd8f4','#8f9bd0'],{v:3,l:.46,et:.4,d:.8});Son.fumee(px);break;
      case'elan':{Son.elan(e,f.p,px);const c=couleur(e.f);if(e.coup==='th'&&!f.p){FX.tornade(f,c.d,c.b);FX.anneau(f.x,.05,1.6,c.d,c.b,.4,true)}if(e.coup==='tv')FX.fumee(f.x-f.dir*.3,.15,4,'#fff',{a:f.dir>0?PI:0,ouv:.6,l:.2});break}
      case'siffle':Son.siffle(e.force,f.p,px);if(f.p===0&&e.coup==='tv'){FX.vitesse(.55);FX.cx=f.x;FX.cy=1}break;
      case'charge':FX.etoile(e.x,e.y,1.1,'#ffffff',couleur(e.f).d,.24,8);FX.anneau(e.x,e.y,1.3,couleur(e.f).d,'#15101f',.3);Son.charge(px);vib(e.f,.4,60);break;
      case'tir':Son.tir(e.genre,px);break;case'tinte':FX.etoile(e.x,e.y,.8,'#ffffff','#2b3a6e',.18,8);FX.etincelles(e.x,e.y,14,['#fff','#ffe25a'],{v:9});Son.tinte(px);break;
      case'tirFin':if(e.genre==='shuriken')FX.etincelles(e.x,e.y,5,'#fff',{v:4});break;
      case'saut':e.n>1?FX.anneau(e.x,e.y+.1,.7,'#ffffff','#7fb6d8',.28,true):FX.fumee(e.x,.08,4,'#fff',{v:2,l:.16,a:1.57,ouv:1.6});Son.saut(e.n,px);break;
      case'pose':FX.fumee(e.x,.06,e.v>12?5:3,'#fff',{v:1.8,l:.15,a:1.57,ouv:1.5});Son.pose(e.v,f.p,px);break;
      case'esquive':FX.fumee(e.x-e.d*.2,e.y+.1,4,'#fff',{a:e.d>0?PI:0,ouv:.5,v:3,l:.19});Son.esquive(px);break;
      case'frole':FX.crie('RATÉ !',e.x,e.y+2,'#c8f0ff','#ffffff',.8,.6);Son.frole(px);break;
      case'mur':D.cogne(e.d);FX.etoile(e.x+e.d*.4,e.y,1.5,'#ffd08a','#8c3f2c',.26,12);FX.eclats(e.x+e.d*.4,e.y,12,['#e0402c','#8c3f2c','#ffd08a'],{a:e.d>0?PI:0,ouv:1.3,v:8,l:.13,long:1.4});K.secoue(1);Son.mur(px);vib(e.f,.9,200);break;
      case'rebond':case'chute':FX.fumee(e.x,.08,7,['#fff','#ffe9c4'],{v:3,l:.24,a:1.57,ouv:1.5});if(e.v>8){FX.anneau(e.x,.05,1.4,'#ffffff','#a5522f',.32,true);FX.eclats(e.x,.05,6,['#e0a25c','#c98242'],{v:5,l:.1})}K.secoue(Math.min(.7,e.v*.05));Son.chute(e.v,px);break;
      case'impact':FX.anneau(e.x,.05,1+e.force*.8,'#fff',couleur(e.f).b,.4,true);FX.fumee(e.x,.1,6+e.force*3,['#fff','#ffe9c4'],{v:3.6,l:.28,a:1.57,ouv:1.6});FX.eclats(e.x,.05,5*e.force,['#e0a25c','#c98242'],{v:6,l:.13});K.secoue(.35+e.force*.25);Son.impact(e.force,px);D.secoue(e.x,e.force);break;
      case'ultime':{const P=f.def,c=couleur(e.f);cam='visage';camO=e.f;Son.ultime(f.p);const b=$('bandeau');b.style.setProperty('--c',c.d);b.style.setProperty('--b',c.b);b.classList.toggle('d',!!e.f);met(b.querySelector('b'),P.ultime);met(b.querySelector('i'),f.p?'鉄':'風');b.className=(e.f?'d ':'')+'la';setTimeout(()=>b.className=e.f?'d':'',720);FX.fond(c.d,c.b,1);vib(e.f,.8,300);vib(1-e.f,.4,200);break}
      case'vide':Son.vide();{const q=$('v'+e.f);q.classList.remove('manque');void q.offsetWidth;q.classList.add('manque')}break;
      case'debut':cam='normal';annonce(m.infini?'':'Combattez !','go',.7);Son.gong();break;
      case'fin':finManche(e);break}}
  /* ---------- l'affichage ---------- */
  const vies=[0,1].map(i=>{const e=$('v'+i);return{e,vie:e.querySelector('.vie'),reste:e.querySelector('.reste'),so:[...e.querySelectorAll('.souffle i')],ult:e.querySelector('.ult'),combo:$('c'+i),cT:0}});
  function hud(dt){m.n.forEach((f,i)=>{const v=vies[i];v.vie.style.transform=`scaleX(${Math.max(0,f.vie/f.def.vie)})`;v.reste.style.transform=`scaleX(${Math.max(0,f.vieR/f.def.vie)})`;v.e.classList.toggle('bas',f.vie/f.def.vie<.28);v.so.forEach((s,k)=>{const u=borne(f.souffle/100-k,0,1);s.style.setProperty('--u',u);s.classList.toggle('on',u>=1)});const pl=f.souffle>=SOUFFLE;if(v.pl!==pl){v.pl=pl;v.e.classList.toggle('max',pl);met(v.ult,pl?(joueurs[i]?`${f.def.ultime} : ${nomTouche(APP(joueurs[i].id),'ULTIME')}`:f.def.ultime):'')}
      const g=m.n[1-i];if(g.combo>1){v.combo.hidden=false;const t=g.combo+' coups';if(v.combo.firstChild.textContent!==t){v.combo.firstChild.textContent=t;v.combo.lastChild.textContent=g.comboDeg;v.combo.style.animation='none';void v.combo.offsetWidth;v.combo.style.animation=''}v.cT=1}else if(v.cT>0){v.cT-=dt;if(v.cT<=0)v.combo.hidden=true}});
    const s=Math.ceil(m.temps/60);if(s!==secondes&&!m.infini){secondes=s;met($('temps'),String(s));$('temps').classList.toggle('presse',s<=10);if(s<=10&&s>0&&m.phase==='combat')Son.touche()}
    const bas=Math.min(...m.n.map(f=>f.vie/f.def.vie));Son.fievre(m.infini?.2:bas<.3?1:bas<.6||manche===2?.5:.1)}
  /* ---------- dessiner un ninja ---------- */
  const _v=new V3();
  function dessine(i,w,dt,al,T){const n=corps[i],f=w.n[i],c=n.c;const pas=dt*60;if(n.neuf){n.px=f.x;n.py=f.y}
    let x=lerp(n.x0??f.x,f.x,al),y=lerp(n.y0??f.y,f.y,al);if(Math.abs((n.x0??f.x)-f.x)>1.4||n.neuf){x=f.x;y=f.y}
    const t0=f.t;if(w.gel===0&&!w.flash)f.t+=al;const v=posture(f,w,T,n.but);f.t=t0;const u=n.neuf?1:1-Math.pow(1-v,pas*Math.max(ralenti,.35));
    for(let k=0;k<NP;k++){if(k>=22){const q=Math.round((n.cur[k]-n.but[k])/T2);if(q)n.cur[k]-=q*T2}n.cur[k]+=(n.but[k]-n.cur[k])*u}
    if(w.gel>0&&/touche|projete|ko|pris|etourdi/.test(f.etat))x+=(Math.floor(T*60)%2?1:-1)*.045;
    const vit=Math.hypot(f.vx,f.vy*.6),et=/esquive|coup/.test(f.etat)?sature((vit-8)/20):0;c.plie(n.cur,x,Math.max(y,0),f.dir,et);
    c.g.position.z=c.monde.position.z=0;c.mat.eclair.value=f.flash>3?1:f.buche>14?.6:0;const inv=f.inv>4&&f.etat!=='coup'&&Math.floor(T*30)%2;c.g.visible=!(f.etat==='coup'&&f.coup==='tb'&&!f.p&&f.t>12&&f.t<16);if(inv)c.mat.eclair.value=.35;
    let r=0;if(n.p){r=ciblesBoule(f,w,T,n.boule);n.boule.x=x+n.boule.x*f.dir;n.boule.y=Math.max(.13,y+n.boule.y);c.grosse=1;if(f.etat==='cine'&&w.cine)c.grosse=1+sature((w.cine.t-50)/30)*2.4;else if(f.etat==='coup'&&f.coup==='ult'&&f.t>40)c.grosse=1+2.4*sature((f.def.coups.ult.duree-f.t)/22)}
    c.souffle(dt*Math.max(.3,ralenti),D.vent-f.vx*.35,n.boule,r,f.dir);
    /* images rémanentes */
    n.tr-=dt;const file=f.etat==='esquive'&&f.t<12||f.etat==='coup'&&/^(tv|ult)$/.test(f.coup)&&vit>12||f.etat==='cine'&&!f.p;for(const q of n.fan){q.t-=dt*ralenti;q.f.g.visible=q.t>0;q.f.mat.opacity=Math.max(0,q.t*3.4)}if(file&&n.tr<=0){n.tr=.05;const q=n.fan.sort((a,b)=>a.t-b.t)[0];q.t=.2;q.f.plie(n.cur,x,Math.max(y,0),f.dir,et);q.f.g.position.z=-.12}
    if(f.etat==='libre'&&f.y<=0&&Math.abs(f.vx)>1){const k=Math.floor((f.pasX||0)*2.1/Math.PI);if(k!==n.pas){n.pas=k;Son.pas(f.p,f.x/6)}}n.neuf=false}
  /* ---------- la boucle ---------- */
  let av=mtn(),T=0,lents=0,mes=0;
  function pas(){for(let i=0;i<2;i++){const n=corps[i],f=m.n[i];n.x0=f.x;n.y0=f.y}const E=[0,1].map(i=>{if(joueurs[i]){const a=APP(joueurs[i].id);if(!a)return{x:0,y:0,b:0};const b=a.b|(a.retenu||0);a.retenu=0;return{x:a.x,y:a.y,b}}return pilotes[i]()});m.pas(E);m.n.forEach((f,i)=>FX.coup(f,m.tenues[i]));if(m.ev.length){const L=m.ev;m.ev=[];L.forEach(evenement)}}
  function image(dt){T+=dt;U.temps.value=T;litAppareils(reseau?.joueurs);
    if([...APPAREILS.values()].some(a=>a.neuf))Son.ouvre();
    if(ph==='accueil')menuAccueil();else if(ph==='pause')menuListe('pauseMenu');else if(ph==='fin')menuListe('finMenu');
    else for(const[i,j]of joueurs.entries())if(j){const a=APP(j.id);if(!a){pause(i,`Joueur ${i+1}, appuie pour revenir`);break}if(a.neuf&B.MENU&&m&&m.phase!=='fini'){pause(i);break}/* un appui très court n'est jamais perdu */a.retenu=(a.retenu||0)|a.neuf}
    const w=ph==='accueil'?faux:m;if(!w)return rend(dt);const gele=ph==='pause';let al=0;
    if(ph==='accueil'){for(const f of faux.n){f.t+=dt*60;if(f.etat==='coup'&&f.t>f.def.coups[f.coup].duree){f.etat='libre';f.t=0}}corps.forEach((n,i)=>{n.x0=faux.n[i].x;n.y0=0})}
    else if(!gele){acc+=dt*60*ralenti;let k=0;while(acc>=1&&k++<5){acc--;pas()}if(acc>1)acc=0;al=acc;
      if(suite&&(suite.t-=dt)<=0){const f=suite.f;suite=null;f()}
      if(cam==='visage'&&!m.flash){cam='normal';if(!m.cine)FX.fond(null,null,0)}if(m.cine){cam='cine';const f=m.n[m.cine.a],c=couleur(m.cine.a);FX.fond(c.d,c.b,1)}else if(cam==='cine'){cam='normal';FX.fond(null,null,0)}}
    const dts=gele?0:dt;D.dec.visible=!FX.fondU.visible;D.ciel.visible=D.dec.visible;if(FX.fondU.visible)FX.ou(m?.n[camO]?.x||0,1.3,FX.fondU.material.uniforms.o.value);
    encre=Math.max(0,encre-dt);U.encre.value=encre>0&&!FX.fondU.visible?1:0;
    if(!gele||T<.5)[0,1].forEach(i=>dessine(i,w,dts||.001,al,T));if(m&&ph!=='accueil'){FX.tirs(m.tirs,dts);hud(dt)}
    const lent=dts*Math.max(.25,ralenti)*(w.gel>0?.35:1);FX.anime(lent,K.c.aspect);D.anime(dts*Math.max(.3,ralenti),T,K.c.position.x,(w.n[0].x+w.n[1].x)/2);K.suit(w,cam,camO,Math.max(dts,.0001),T);rend(dt)}
  function rend(dt){R.render(S,K.c);
    /* si l'ordinateur peine, l'image devient un peu moins fine */
    if(manuel)return;if(dt>.0215)lents+=dt;else lents=Math.max(0,lents-dt*.7);if(T-mes>2.5){if(lents>1.1&&ech>.45){ech*=.8;taille();if(ech<.6)R.shadowMap.enabled&&(D.D.castShadow=false)}lents=0;mes=T}}
  function tourne(){requestAnimationFrame(tourne);if(manuel)return;const n=mtn(),dt=Math.min(.05,(n-av)/1000);av=n;image(dt)}
  /* ---------- les portables ---------- */
  const jeu={patience:()=>ph==='accueil'?7000:20000,change(){},recoit(j,d){const b=d.b|0,k=Array.isArray(d.k)?d.k:[];if(j.k)k.forEach((v,i)=>{if(v!==j.k[i])j.tape=(j.tape|0)|(1<<i)});j.k=k.slice(0,8);j.b=b},
    etat(j){const i=joueurs.findIndex(q=>q?.id==='p'+j.id),q=joueurs[i],o={ph,i,vb:j.vib||0,vf:j.vibF||0};if(i<0){o.m=joueurs.every(Boolean)?'Deux joueurs sont déjà là':'Appuie pour rejoindre';return o}const p=persoDe(i);o.p=p;o.te=m&&ph!=='accueil'?m.tenues[i]:tenueDe(i);if(ph==='accueil')o.m=q.pret?ordi?'Choisis l’ordi, puis Valider':'On attend l’autre joueur':'Choisis ton ninja';else if(ph==='fin')o.m='Choisis la suite';else if(ph==='pause')o.m='Pause';else if(m){const f=m.n[i];o.v=Math.round(100*f.vie/f.def.vie);o.s=Math.round(f.souffle)}return o}};
  const dessineQR=n=>{const q=qrcode(0,'M');q.addData(location.origin+location.pathname+'?c='+n);q.make();const k=q.getModuleCount(),x=$('qr');x.width=x.height=k*8;const h=x.getContext('2d');h.fillStyle='#fff';h.fillRect(0,0,k*8,k*8);h.fillStyle='#15101f';for(let i=0;i<k;i++)for(let j=0;j<k;j++)if(q.isDark(i,j))h.fillRect(j*8,i*8,8,8);$('lien').dataset.code=n;met($('code'),n.toUpperCase());$('lien').hidden=false};
  try{reseau=ouvreEcran(dessineQR,jeu)}catch{signale('La connexion aux portables ne charge pas')}
  $('son').addEventListener('click',()=>{Son.ouvre();Son.coupe(!Son.muet);met($('son'),Son.muet?'Remettre le son':'Couper le son')});$('plein').addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{}));
  addEventListener('pointerdown',()=>Son.ouvre());addEventListener('keydown',()=>Son.ouvre());document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(0);Son.ac?.suspend()}else Son.ac?.resume()});
  let souris=0;addEventListener('mousemove',()=>{document.body.classList.add('souris');clearTimeout(souris);souris=setTimeout(()=>document.body.classList.remove('souris'),1800)});
  /* tout préparer avant de montrer : les deux ninjas, leurs tenues et les effets */
  (async()=>{try{await Promise.race([Promise.all([document.fonts.load('40px "Dela Gothic One"'),document.fonts.load('40px "Kanji"','風')]),new Promise(r=>setTimeout(r,2500))])}catch{}for(const p of[0,1])for(const t of[0,1])for(const i of[0,1])if(!(t&&!i))prends(p,t,i);retourAccueil();try{R.compile(S,K.c)}catch{}$('charge').hidden=true;av=mtn();tourne()})();
  /* pour les essais automatiques */
  window.JEU={get m(){return m},get ph(){return ph},get cam(){return cam},get joueurs(){return joueurs},get score(){return score},R,S,K,D,FX,corps:()=>corps,reseau,image,lance,set manuel(v){manuel=v},set niveau(v){niveau=v},demo(p,q,n,n2=n){joueurs=[null,null];ordi=null;ph='combat';document.body.dataset.ph=ph;$('accueil').hidden=true;faux.n[0].p=p;faux.n[1].p=q;niveau=n;score=[0,0];nouvelleManche(0);pilotes=[creeIA(m,0,n),creeIA(m,1,n2)]},manche:n=>nouvelleManche(n),pilote(i,f){pilotes[i]=f}}}
