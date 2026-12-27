/* LE PORTABLE : choisir sa voiture, puis conduire. Ma voiture roule sur mon portable (aucun retard), et l'ordinateur reçoit sa position 20 fois par seconde. */
function manette(code,appli){
  const $=i=>document.getElementById(i),M=(t,f,o,q)=>$(t).addEventListener(f,o,q),T=()=>performance.now(),lit=k=>{try{return localStorage.getItem(k)}catch{return null}},ecrit=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};$('tel').hidden=false;
  const met=(i,t)=>{const e=typeof i==='string'?$(i):i;if(e.textContent!==t)e.textContent=t}, iphone=/iPhone|iPod/.test(navigator.userAgent), plein=()=>{const e=document.documentElement;if(!appli&&e.requestFullscreen&&!document.fullscreenElement)e.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})};
  /* ---- le code de l'ordinateur, tapé à la main ---- */
  const demande=t=>{met('tapeTexte',t);$('tape').hidden=false};M('ok','click',()=>{const c=$('saisie').value.toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length<4)return met('tapeTexte','Le code est écrit sous le QR code de l’ordinateur');ecrit('course-dernier',c);location.href=location.pathname+'?c='+c});
  if(!code){demande('Tape le code écrit sous le QR code de l’ordinateur');return}
  let vue=null;try{vue=creeVue($('vue'))}catch(e){met('etat','Ce navigateur bloque la 3D. Essaie avec Safari ou Chrome.');return}
  const look=propreLook((()=>{try{return JSON.parse(lit('course-look'))}catch{return null}})())||{t:Math.random()*8|0,j:Math.random()*8|0,v:Math.random()*8|0,m:Math.random()*7|0,d:''};
  let d={},ph='',k='',pret=false,tPret=0,ver='',essai=0,action=null,na=Math.random()*1e6|0,pris=[];
  /* la course en cours */
  let c=null,o=null,depart=0,mode=0,tour=0,tTour=0,fini=0,dernierTour=null,meilleur=0,acc=0,moi=0,niveau=1,num=-1,looks=[],trace=null;const cmd={t:0,g:0,f:0};
  const H=creeHorloge(),S=[],F={x:0,y:0,z:0,a:0,i:0,d:0,w:0,v:0,air:false},dit=ouvreManette(code,(e,m,al)=>{if(m){if(m.h&&al!==null&&al<3000)H.note(m.h,Math.max(0,al),T());recoit(m)}if(e==='ok')$('tape').hidden=true;met('etat',{ok:'',plein:'Il y a déjà 6 joueurs',cherche:'Je cherche l’ordinateur…',absent:'L’ordinateur ne répond pas',bloque:'Ce réseau bloque le jeu'}[e]);if(e==='absent'&&$('tape').hidden&&T()-essai>20000){essai=T();demande('Je ne trouve pas l’ordinateur. Ouvre le jeu dessus, ou tape son code')}});
  const agis=(n,v=0)=>{action=[++na,n,v,T()];Son.tape();envoie(true)}, arr=n=>Math.round(n*100)/100;
  function envoie(vite){const m={at:pret&&!cours?0:1,v:ver};/* le look ne part que si l'ordinateur ne l'a pas encore */if(d.lk!==cleLook(look))m.l=look;if(action){if(T()-action[3]<2500)m.ac=action.slice(0,3);else action=null}
    if(o&&ph==='course'){m.p=releve(o,c,H.heure(T()));m.ct=tour>0||mode===0?arr(chrono()):-1;if(fini)m.fi=fini;if(dernierTour)m.dt=dernierTour}dit(m,vite)}
  const chrono=()=>mode?(tour>0?(T()-tTour)/1000:0):Math.max(0,(T()-depart)/1000);
  function recoit(m){if(!m.ph)return;d=m;
    if(m.pk&&m.pk.v!==ver){const p=m.pk;mode=p.mode;niveau=p.niveau;if(num!==p.num){num=p.num;c=creeCircuit(num);dessineCarte()}vue.charge(num);moi=p.moi;looks=p.J.map(l=>propreLook(l));vue.voitures(looks,moi);trace=p.F?(p.F.tr?ouvreTrace(p.F.tr):trace):null;vue.fantome(p.F?propreLook(p.F):null);S.length=0;p.J.forEach((_,i)=>{if(i!==moi)S.push([i,creeSuiveur()])});
      const r=p.o,q=mod(Math.round(r[1]),c.n),i=r[1],k=(X,o2)=>X[q]+o2*r[2];o={x:c.X[q]-Math.sin(c.A[q])*r[2]+Math.cos(c.A[q])*(i-Math.round(i))*c.pas,y:c.Y[q]+Math.cos(c.A[q])*r[2]+Math.sin(c.A[q])*(i-Math.round(i))*c.pas,a:c.A[q]+r[3],vx:Math.cos(c.A[q])*r[4],vy:Math.sin(c.A[q])*r[4],z:auSol(c,i),vz:0,i,d:r[2],w:0,air:false,choc:0,glisse:0,tombe:0,turbo:0,derive:0,style:.3};
      tour=Math.max(0,Math.floor(i/c.n)+1);fini=0;dernierTour=null;meilleur=0;depart=T()+p.reste;tTour=T();ver=p.v;compteVu=9;leve();met('dernier','');envoie(true)}
    if(m.J&&!cours&&m.v2===ver)for(const[k,...q]of m.J){const e=S.find(x=>x[0]===k);if(e&&bonReleve(q)){e[1].recoit(q);e[2]=T()}}
    if(m.reste>0)depart=Math.min(depart,T()+m.reste);if(m.sv>=0)vue.prepare(m.sv);
    if(m.k!==k){k=m.k;const av=ph;ph=m.ph;$('sur').hidden=true;if(ph==='salon'){ver='';if(!pret)$('atelier').hidden=false}else if(m.dans){$('atelier').hidden=true}if(ph!=='course'){if(!cours){Son.silence();leve()}}else try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}
      if(ph==='resultat'&&av==='course'&&m.moi)Son[m.moi[0]===1?'victoire':'arrive']()}
    if(ph==='salon'&&(m.pris||[]).join()!==pris.join()){pris=m.pris||[];majAtelier()}/* couleur déjà prise. Un message parti juste avant que j'appuie sur « prêt » ne compte pas */if(m.conflit&&pret&&T()-tPret>700){pret=false;cours=null;$('atelier').hidden=false;majAtelier()}
    affiche()}
  /* ---- l'atelier : quatre onglets, et le karting qui tourne à côté ---- */
  const bouton=(par,nom,f,cl='')=>{const b=document.createElement('button');b.className=cl;b.addEventListener('click',f);$(par).append(b);if(cl.startsWith('rond'))b.setAttribute('aria-label',nom);else b.textContent=nom;return b}, choisi=(L,n)=>L.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  const PAGES=['couleurs','jantes','vitres','tags'];let page=0,feutre=1,taille=1,trait='',doigtD=null,dernierP=null;
  const bO=['Carrosserie','Jantes','Vitres','Tags'].map((n,i)=>bouton('onglets',n,()=>{page=i;Son.tape();majAtelier()}));
  const ronds=(par,L,f)=>L.map(([q,n],i)=>{const b=bouton(par,n,()=>f(i,n),'rond');b.style.background=q;return b});
  const bC=ronds('couleurs',COULEURS,(i,n)=>{if(pris.includes(i))return met('avis',n+' est déjà pris');look.t=i;met('avis','');Son.tape();majAtelier()}),bJ=ronds('jantes',JANTES,i=>{look.j=i;Son.tape();majAtelier()}),bV=ronds('vitres',VITRES,i=>{look.v=i;Son.tape();majAtelier()});
  const bM=MOTIFS.map((n,i)=>{const b=bouton('motifs',n,()=>{look.m=i;Son.tape();majAtelier()});b.textContent='';b.setAttribute('aria-label',n);b.append(toile(96,48));return b});
  const bF=FEUTRES.map((q,i)=>{const b=bouton('feutres',NOMS_FEUTRES[i],()=>{feutre=i;outils()},'rond');b.style.background=q;return b}),bT=TRAITS.map((q,i)=>{const b=bouton('traits',['Trait fin','Trait moyen','Gros trait'][i],()=>{taille=i;outils()});b.setAttribute('aria-label',b.textContent);b.textContent='';const r=document.createElement('i');r.style.width=r.style.height=q*1.8+3+'px';b.append(r);return b});
  bouton('traits','Annuler',()=>{look.d=look.d.split('.').slice(0,-1).join('.');majAtelier()});bouton('traits','Effacer',()=>{look.d='';majAtelier()});
  const outils=()=>{choisi(bF,feutre);choisi(bT,taille)},papier=$('papier'),pg=papier.getContext('2d'),feuille=()=>peins(pg,{...look,d:[look.d,trait].filter(Boolean).join('.')},512);
  function majAtelier(){if(!pret&&pris.includes(look.t)){const n=COULEURS[look.t][1];for(let i=1;i<10;i++){const t=(look.t+i)%10;if(!pris.includes(t)){look.t=t;break}}met('avis',n+' est déjà pris')}choisi(bO,page);PAGES.forEach((p,i)=>{$(p).hidden=i!==page});choisi(bC,look.t);choisi(bJ,look.j);choisi(bV,look.v);choisi(bM,look.m);bC.forEach((b,i)=>b.classList.toggle('pris',pris.includes(i)));bM.forEach((b,i)=>peins(b.firstChild.getContext('2d'),{t:look.t,m:i,d:''},96));feuille();ecrit('course-look',JSON.stringify(look))}
  /* le dessin au doigt : 64 cases sur 64, deux lettres par point */
  const surPapier=e=>{const[x,y]=doigt(e);let a=0,b=0;for(let q=papier;q&&q!==$('tel');q=q.offsetParent){a+=q.offsetLeft-q.scrollLeft;b+=q.offsetTop-q.scrollTop}return[(x-a)/papier.offsetWidth,(y-b)/papier.offsetHeight].map(v=>limite(Math.floor(v*64),0,63))},point=p=>{trait+=LETTRES[p[0]]+LETTRES[p[1]];dernierP=p;feuille()};
  papier.addEventListener('pointerdown',e=>{if(doigtD!==null)return;if(look.d.length>DESSIN_MAX-60)return met('avis','La feuille est pleine : efface un trait');doigtD=e.pointerId;try{papier.setPointerCapture(doigtD)}catch{}trait=`${feutre}${taille}`;point(surPapier(e))});
  papier.addEventListener('pointermove',e=>{if(e.pointerId!==doigtD)return;const p=surPapier(e);if(Math.hypot(p[0]-dernierP[0],p[1]-dernierP[1])>=2&&look.d.length+trait.length<DESSIN_MAX-4)point(p)});
  for(const n of['pointerup','pointercancel'])papier.addEventListener(n,e=>{if(e.pointerId!==doigtD)return;doigtD=null;look.d=[look.d,trait].filter(Boolean).join('.');trait='';majAtelier()});outils();
  /* tourner le karting au doigt */
  let angle=0,tire=null;M('vue','pointerdown',e=>{tire=[e.pointerId,doigt(e)[0]]});M('vue','pointermove',e=>{if(tire?.[0]!==e.pointerId)return;const x=doigt(e)[0];angle+=(x-tire[1])*.012;tire[1]=x});for(const n of['pointerup','pointercancel'])M('vue',n,()=>{tire=null});
  M('pret','click',()=>{if(pris.includes(look.t))return majAtelier();plein();pret=true;tPret=T();$('atelier').hidden=true;Son.tape();if(!lit('course-tuto'))apprends();envoie(true);affiche();if(iphone&&!appli&&!lit('course-astuce'))astuce()});
  function astuce(){met('astuceTexte','Dans Safari, touche Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite le jeu avec son icône : il n’y a plus de barres, et il retrouve ton ordinateur tout seul.');$('astuce').hidden=false}
  M('compris','click',()=>{ecrit('course-astuce','1');$('astuce').hidden=true});
  /* ---- le salon ---- */
  const tm=['Tournoi','Chrono solo'].map((n,i)=>bouton('tModes',n,()=>agis('mode',i))),tc=CIRCUITS.map((q,i)=>bouton('tCircuits',q.nom.replace(/^L[ea] /,'').replace(/^./,l=>l.toUpperCase()),()=>agis('circuit',i))),tn=NIVEAUX.map(([n],i)=>bouton('tNiveaux',n,()=>agis('niveau',i)));
  M('lancer','click',()=>{plein();agis('lancer')});M('suite','click',()=>agis('suite'));M('revoir','click',()=>{Son.tape();apprends();envoie(true);affiche()});M('passer','click',()=>finCours());M('changer','click',()=>{pret=false;$('atelier').hidden=false;envoie(true);affiche()});
  M('quitter','click',()=>{$('sur').hidden=false;leve()});M('non','click',()=>{$('sur').hidden=true});M('oui','click',()=>{$('sur').hidden=true;agis('quitter')});
  function affiche(){const atel=!$('atelier').hidden,s=ph==='salon'&&!atel&&!cours;$('barre').hidden=!s;$('jeu').hidden=!(cours||ph==='course'&&d.dans);$('jeu').classList.toggle('lecon',!!cours);$('tuto').hidden=!cours;
    if(s){const w=d.w||0;met('consigne',w?(w>1?w+' joueurs se préparent encore':'Un joueur se prépare encore'):d.n>1?`Vous êtes ${d.n}, tout le monde est prêt`:'Lance quand tu veux, ou attends les autres');$('lancer').disabled=w>0;choisi(tm,d.r[0]);choisi(tc,d.r[1]);choisi(tn,d.r[2]);$('tCircuits').hidden=!d.r[0];$('tNiveaux').hidden=!!d.r[0]}
    const r=!atel&&!cours&&(ph==='resultat'||ph==='podium'||ph==='course'&&!d.dans);$('resultat').hidden=!r;if(r){$('suite').hidden=ph==='course';if(ph==='course'){met('rGros','La course a commencé');met('rPetit','Tu joueras la prochaine')}else if(d.moi){const[a,g,p]=d.moi,f=ph==='podium';met('rGros',rangTexte(a)+(f?' du tournoi':''));met('rPetit',f?`${p} points en 4 courses`:`+${g} points, ${p} en tout`);met('suite',f?'Rejouer':d.der?'Voir le podium':'Course suivante')}else{met('rGros','Course finie');met('rPetit','');met('suite',ph==='podium'?'Rejouer':'Course suivante')}}}
  /* ---- les doigts. Portable tenu droit : tout l'écran est tourné, donc les doigts aussi ---- */
  const droit=()=>innerHeight>innerWidth, doigt=e=>droit()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
  let volant=null,jx=0;const pied=new Map(),manche=$('manche'),touches={};
  function leve(){volant=null;jx=0;pied.clear();manche.hidden=true;pedales()}
  const pedales=()=>{let g=0,f=0;for(const p of pied.values())p?g=1:f=1;cmd.g=g||touches.ArrowUp?1:0;cmd.f=f||touches.ArrowDown?1:0;$('gaz').classList.toggle('bas',!!cmd.g);$('frein').classList.toggle('bas',!!cmd.f)};
  const quelle=e=>{const[x]=doigt(e),r=$('jeu').clientWidth;return x>r-Math.max(150,r*.2)};
  for(const z of['zoneG','zoneD']){const pris=e=>{try{$(z).setPointerCapture(e.pointerId)}catch{}};
    M(z,'pointerdown',e=>{pris(e);if(z==='zoneG'){if(volant)return;const[x,y]=doigt(e);volant={id:e.pointerId,x};manche.style.left=x+'px';manche.style.top=y+'px';manche.firstChild.style.transform='';manche.hidden=false}else{pied.set(e.pointerId,quelle(e));pedales()}});
    M(z,'pointermove',e=>{if(volant?.id===e.pointerId){const[x]=doigt(e);let q=(x-volant.x)/58;/* le centre suit le pouce s'il va trop loin */if(Math.abs(q)>1.25){volant.x=x-Math.sign(q)*58*1.25;manche.style.left=volant.x+'px'}q=limite(q,-1,1);jx=q;manche.firstChild.style.transform=`translate(${q*44}px,0)`}else if(pied.has(e.pointerId)){pied.set(e.pointerId,quelle(e));pedales()}});
    const lache=e=>{if(volant?.id===e.pointerId){volant=null;jx=0;manche.hidden=true}else if(pied.delete(e.pointerId))pedales()};for(const n of['pointerup','pointercancel','lostpointercapture'])M(z,n,lache)}
  addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT'){touches[e.key]=1;pedales()}});addEventListener('keyup',e=>{delete touches[e.key];pedales()});addEventListener('blur',()=>{for(const i in touches)delete touches[i];leve()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){leve();Son.silence()}});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.panneau'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
  /* ---- la petite carte : le circuit et tout le monde dessus ---- */
  const carte=$('carte'),[ch1,ch2,pions]=carte.children;let cercles=[];
  function dessineCarte(){let q='';for(let i=0;i<c.n;i+=3)q+=(i?'L':'M')+c.X[i].toFixed(1)+' '+c.Y[i].toFixed(1);ch1.setAttribute('d',q+'Z');ch2.setAttribute('d',q+'Z')}
  function pion(k,l,moi2){const e=cercles[k]??=(()=>{const e=document.createElementNS('http://www.w3.org/2000/svg','circle');pions.append(e);return e})();e.setAttribute('r',moi2?2.9:2.1);e.setAttribute('fill',l);e.setAttribute('stroke',moi2?'#fff':'#17181c');e.setAttribute('stroke-width',moi2?1.1:.5);return e}
  /* ---- conduire ---- */
  const chocs=creeChocs();
  /* un choc entre deux kartings : tout le monde le voit, je ne sens que les miens (ma place = -1) */
  function cogne(L,t){for(const b of chocs(L,t)){const mien=b.a===-1||b.b===-1,l=mien?0:Math.hypot(b.x-o.x,b.y-o.y);if(l>26)continue;vue.boum(b,mien);Son.boum(b.f,mien?1:.5*(1-l/26));if(mien){navigator.vibrate?.(b.f>4?[45,30,25]:30);if(cours)cours.cogne=1}}}
  /* ---- le tuto : 20 secondes seul dans le salon, chaque geste se valide en le faisant ---- */
  let cours=null;const LECONS=[
    {t:'Appuie sur Gaz',v:'gaz',ok:()=>Math.hypot(o.vx,o.vy)>5},
    {t:'Glisse ton pouce gauche pour tourner',v:'pouce',ok:dt=>(cours.n+=Math.abs(cmd.t)>.4?dt:0)>.45},
    {t:'Dans un virage, garde Frein appuyé : tu driftes',v:'frein',ok:()=>o.derive>.3},
    {t:'Roule sur les flèches bleues pour accélérer',v:'',ok:()=>cours.fleche},
    {t:'Rentre dans ce karting !',v:'',ok:()=>cours.cogne},
    {t:'Bravo, tu sais tout !',v:'',ok:()=>cours.age>1.8}];
  function apprends(){c=creeCircuit(0);num=0;dessineCarte();vue.charge(0);const q=mod(Math.round(-13/c.pas),c.n);o={...place(c,0),x:c.X[q],y:c.Y[q],a:c.A[q],i:q-c.n,d:0,z:c.H[q],style:.3};S.length=0;vue.voitures([look,{t:(look.t+2)%10,j:1,v:1,m:4,d:''}],0);vue.fantome(null);cours={i:0,n:0,age:0,cogne:0,fleche:0,cible:null};ver='';leve();met('compte','');met('alerte','');met('dernier','');lecon()}
  function lecon(){const l=LECONS[cours.i];met('leconTexte',l.t);met('leconPas',cours.i<5?`${cours.i+1}/5`:'');$('jeu').dataset.vise=l.v;cours.n=cours.age=0;cours.fleche=0;
    /* le karting à cogner arrive juste devant */
    if(cours.i===4){const i=o.i+7/c.pas,q=mod(Math.round(i),c.n);cours.cogne=0;cours.cible={...place(c,0),x:c.X[q],y:c.Y[q],a:c.A[q],i,d:0,z:c.H[q],b:0,vu:true,style:.5}}}
  function finCours(){cours=null;ecrit('course-tuto','1');ver='';o=null;S.length=0;Son.silence();leve();$('jeu').dataset.vise='';pions6='';compteVu=9;vue.voitures([look],0);envoie(true);affiche()}
  function roulonsCours(dt){const t=T(),k=cours.cible;volantDoux(dt);const N=Math.max(1,Math.ceil(dt*60-.05)),p=dt/N,air=o.air;let mur=0;o.pousse=0;for(let i=0;i<N;i++){roule(o,cmd,p,c,.66);mur=Math.max(mur,o.choc);if(k)roule(k,pilote(k,c,0,[],t/1000),p,c,.3)}
    if(o.pousse){Son[o.pousse>1?'plaque':'turbo']();if(o.pousse>1)cours.fleche=1}if(o.air&&!air&&o.vz>2)Son.saute();if(o.tombe>3)Son.tombe();if(mur>1.5){vue.choc(mur,o.x,o.y,o.z);Son.choc(mur)}if(o.derive>.55&&charge<=.55)Son.charge();charge=o.derive;
    if(k){cogne([[-1,o],[1,k]],t);pousse(o,k);pousse(k,o);S[0]=[1,k,t];/* dépassé : il revient devant */if((o.i-k.i)*c.pas>6){const i=o.i+8/c.pas,q=mod(Math.round(i),c.n);Object.assign(k,{x:c.X[q],y:c.Y[q],a:c.A[q],i,d:0,z:c.H[q],vx:0,vy:0,air:false})}}
    moteurs(dt,t,cmd.g);vue.jeu(o,cmd,dt,limite(acc,-25,15),S,null);cours.age+=dt;if(!vue.prete){cours.age=0;return}/* un geste qui ne vient pas : on passe au suivant au bout de 14 secondes */if(cours.age>.9&&LECONS[cours.i].ok(dt)||cours.age>14){if(++cours.i>=LECONS.length)return finCours();Son.tour();if(cours.i===5)Son.record();lecon()}}
  const volantDoux=dt=>{const kx=(touches.ArrowRight?1:0)-(touches.ArrowLeft?1:0),brut=kx||jx,but=Math.sign(brut)*Math.pow(Math.abs(brut),1.35);cmd.t+=(but-cmd.t)*Math.min(1,dt*18)};
  const moteurs=(dt,t,g)=>{const v=Math.hypot(o.vx,o.vy);acc+=((v-vAv)/Math.max(dt,.004)-acc)*Math.min(1,dt*10);vAv=v;if(t-tSon>75){tSon=t;Son.moteur(v,g,o.air?0:Math.max(o.glisse,o.derive>.05?4.5:0))}};
  let compteVu=9,vAv=0,sensMal=0,tHud=0,tSon=0,charge=0,pions6='';
  function roulons(dt){const t=T(),r=(depart-t)/1000,h=H.heure(t);
    /* 3, 2, 1, partez */
    const n=Math.ceil(r);if(n!==compteVu){compteVu=n;if(n>0&&n<4)Son.compte();if(n===0)Son.depart();met('compte',r>3?'':n>0?String(n):r>-1?'Partez !':'');$('compte').classList.toggle('go',n<=0)}
    volantDoux(dt);
    for(const e of S)if(T()-e[2]<2500)e[1].avance(dt,c,h);else e[1].oublie();
    let u=cmd,pousse2=0;if(fini)u=pilote(o,c,0,[],0);if(r>0)u={t:cmd.t,g:0,f:0};else{const N=Math.max(1,Math.ceil(dt*60-.05)),p=dt/N,i0=o.i,air=o.air;let choc=0,tombe=0;o.pousse=0;for(let i=0;i<N;i++){roule(o,u,p,c,fini?.6:1);choc=Math.max(choc,o.choc);tombe=Math.max(tombe,o.tombe)}pousse2=o.pousse;
      if(!mode){const L=[[-1,o]];for(const[k,e]of S)if(e.vu)L.push([k,e]);cogne(L,t);for(let k=1;k<L.length;k++)pousse(o,L[k][1])}if(choc>1.5){vue.choc(choc,o.x,o.y,o.z);Son.choc(choc);if(choc>4)navigator.vibrate?.(35)}if(o.tombe>3){Son.tombe();if(o.tombe>8)navigator.vibrate?.(25)}
      if(pousse2){Son[pousse2>1?'plaque':'turbo']();navigator.vibrate?.(pousse2>1?40:20)}if(o.air&&!air&&o.vz>2)Son.saute();/* le drift est chargé : un petit son */if(o.derive>.55&&charge<=.55)Son.charge();charge=o.derive;
      /* la ligne d'arrivée : l'instant exact, entre deux images */
      const q=Math.floor(o.i/c.n)+1;if(q>tour&&!fini){const f=(o.i-(q-1)*c.n)/Math.max(.01,o.i-i0),quand=t-limite(f,0,1)*dt*1000;if(tour>0){const s=arr3((quand-tTour)/1000);dernierTour=[tour,s];if(!meilleur||s<meilleur)meilleur=s;met('dernier',mode?`Dernier tour ${temps(s)}`:temps(s));q>REGLES.TOURS&&!mode?0:Son.tour()}tour=q;tTour=quand;if(!mode&&q>REGLES.TOURS){fini=arr3((quand-depart)/1000);Son.arrive();Son.confettis();vue.fete(o);navigator.vibrate?.([60,60,120]);envoie(true)}else envoie(true)}
      const a=Math.cos(o.a-c.A[mod(Math.round(o.i),c.n)]);sensMal=a<-.3&&o.vx*Math.cos(o.a)+o.vy*Math.sin(o.a)>1?sensMal+dt:0}
    moteurs(dt,t,r>0?cmd.g*.8:u.g);
    vue.jeu(o,u,dt,limite(acc,-25,15),S,mode?fantome():null);
    /* les textes : dix fois par seconde suffisent, et le portable respire */
    if(t-tHud<95)return;tHud=t;met($('rang').children[0],mode?'':rangTexte(d.rg||1));met($('rang').children[1],mode?'':'sur '+(d.nb||6));met('tour',mode?(tour?`Tour ${tour}`:'Lance-toi !'):`Tour ${limite(tour,1,REGLES.TOURS)}/${REGLES.TOURS}`);met('chrono',temps(fini||chrono()));
    met('alerte',!vue.prete?'La pièce arrive…':sensMal>.7?'Demi-tour !':fini?(d.fin?`Arrivé ${rangTexte(d.fin)}`:'Arrivé !'):d.fr>=0?`Plus que ${d.fr} s`:mode&&d.rec?`Record à battre : ${temps(d.rec)}`:'');met('mesure',vue.ips+' i/s · '+Math.round(H.retard)+' ms');
    const L=S.filter(e=>e[1].vu),q=L.map(e=>e[0]).join()+moi+ver;if(q!==pions6){pions6=q;pions.replaceChildren();cercles=[];for(const[k]of L)pion(k,COULEURS[looks[k].t][0]);pion(moi,COULEURS[looks[moi].t][0],1)}for(const[k,e]of L){cercles[k].setAttribute('cx',e.x.toFixed(1));cercles[k].setAttribute('cy',e.y.toFixed(1))}cercles[moi].setAttribute('cx',o.x.toFixed(1));cercles[moi].setAttribute('cy',o.y.toFixed(1))}
  /* le fantôme du record : son tour entier est arrivé avec la course, on le rejoue sur mon chrono */
  function fantome(){const L=trace;if(!L||tour<1)return null;const t=(T()-tTour)/1000;let a=0,b=L.length-1;if(b<1||t>=L[b][0])return null;while(b-a>1){const m=a+b>>1;L[m][0]<=t?a=m:b=m}const A=L[a],B=L[b],q=limite((t-A[0])/(B[0]-A[0]),0,1),i=repere(c,A[1],A[2],F.i,c.n>>1);F.x=A[1]+(B[1]-A[1])*q;F.y=A[2]+(B[2]-A[2])*q;F.a=A[3]+ecart(B[3]-A[3])*q;F.z=A[4]+(B[4]-A[4])*q;[F.i,F.d]=i;F.v=Math.hypot(B[1]-A[1],B[2]-A[2])/(B[0]-A[0]);return F}
  const arr3=n=>Math.round(n*1000)/1000;
  let avant=T(),dernier=0;(function image(){requestAnimationFrame(image);const t=T(),dt=Math.min(.05,(t-avant)/1000);avant=t;if(window.FIGE)return;anime(dt)})();
  function anime(dt){const t=T();if(cours){roulonsCours(dt);if(t-dernier>200){dernier=t;envoie()}return}if(ph==='course'&&d.dans&&o){roulons(dt);if(t-dernier>48){dernier=t;envoie(true)}return}
    const W=$('tel').clientWidth,H=$('tel').clientHeight,p=[...document.querySelectorAll('.panneau')].find(e=>!e.hidden);vue.vitrine(look,{x:0,y:H*.04,w:W-(p?p.offsetWidth:0),h:H*.92},dt,angle)}
  majAtelier();$('atelier').hidden=false;affiche();
  /* pour les essais automatiques */
  window.TEL={look,cmd,vue,anime,S,H,get o(){return o},get c(){return c},get d(){return d},get ph(){return ph},get tour(){return tour},get fini(){return fini},get cours(){return cours},touches}}
