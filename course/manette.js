/* LE PORTABLE : choisir sa voiture, puis conduire. Ma voiture roule sur mon portable (aucun retard), et l'ordinateur reçoit sa position 20 fois par seconde. */
function manette(code,appli){
  const $=i=>document.getElementById(i),M=(t,f,o,q)=>$(t).addEventListener(f,o,q),T=()=>performance.now(),lit=k=>{try{return localStorage.getItem(k)}catch{return null}},ecrit=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};$('tel').hidden=false;
  const met=(i,t)=>{const e=typeof i==='string'?$(i):i;if(e.textContent!==t)e.textContent=t}, iphone=/iPhone|iPod/.test(navigator.userAgent), plein=()=>{const e=document.documentElement;if(!appli&&e.requestFullscreen&&!document.fullscreenElement)e.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})};
  /* ---- le code de l'ordinateur, tapé à la main ---- */
  const demande=t=>{met('tapeTexte',t);$('tape').hidden=false};M('ok','click',()=>{const c=$('saisie').value.toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length<4)return met('tapeTexte','Le code est écrit sous le QR code de l’ordinateur');ecrit('course-dernier',c);location.href=location.pathname+'?c='+c});
  if(!code){demande('Tape le code écrit sous le QR code de l’ordinateur');return}
  let vue=null;try{vue=creeVue($('vue'))}catch(e){met('etat','Ce navigateur bloque la 3D. Essaie avec Safari ou Chrome.');return}
  const look=propreLook((()=>{try{return JSON.parse(lit('course-look'))}catch{return null}})())||{f:Math.random()*6|0,t:Math.random()*8|0};let conduite=lit('course-conduite')==='pencher'?1:0;
  let d={},ph='',k='',pret=false,ver='',essai=0,action=null,na=Math.random()*1e6|0,pris=[];
  /* la course en cours */
  let c=null,o=null,depart=0,mode=0,tour=0,tTour=0,fini=0,dernierTour=null,meilleur=0,acc=0,moi=0,niveau=1;const cmd={t:0,g:0,f:0};
  const dit=ouvreManette(code,(e,m)=>{if(m)recoit(m);if(e==='ok')$('tape').hidden=true;met('etat',{ok:'',plein:'Il y a déjà 6 joueurs',cherche:'Je cherche l’ordinateur…',absent:'L’ordinateur ne répond pas',bloque:'Ce réseau bloque le jeu'}[e]);if(e==='absent'&&$('tape').hidden&&T()-essai>20000){essai=T();demande('Je ne trouve pas l’ordinateur. Ouvre le jeu dessus, ou tape son code')}});
  const agis=(n,v=0)=>{action=[++na,n,v,T()];Son.tape();envoie(true)}, arr=n=>Math.round(n*100)/100;
  function envoie(vite){const m={at:pret?0:1,l:[look.f,look.t],v:ver};if(action){if(T()-action[3]<2500)m.ac=action.slice(0,3);else action=null}
    if(o&&ph==='course'){m.p=[arr(o.x),arr(o.y),arr(o.a%6.2832),arr(o.vx),arr(o.vy),arr(o.z),arr(o.i)];m.ct=tour>0||mode===0?arr(chrono()):-1;if(fini)m.fi=fini;if(dernierTour)m.dt=dernierTour}dit(m,vite)}
  const chrono=()=>mode?(tour>0?(T()-tTour)/1000:0):Math.max(0,(T()-depart)/1000);
  function recoit(m){if(!m.ph)return;d=m;
    if(m.pk&&m.pk.v!==ver){const p=m.pk;mode=p.mode;niveau=p.niveau;vue.charge(p.num);c=vue.piece.c;moi=p.moi;vue.voitures(p.J.map(l=>propreLook({f:l[0],t:l[1]})),moi);vue.fantome(p.F?propreLook({f:p.F[0],t:p.F[1]}):null);const[x,y,a,i,vx,vy]=p.o;o={x,y,a,vx,vy,z:auSol(c,i),vz:0,i,d:0,w:0,air:false,choc:0,glisse:0,tombe:0,style:.3};[o.i,o.d]=repere(c,x,y,i);tour=Math.max(0,Math.floor(i/c.n)+1);fini=0;dernierTour=null;meilleur=0;depart=T()+p.reste;tTour=T();ver=p.v;compteVu=9;leve();vue.place(m.J,m.F);vue.chauffe();met('dernier','');envoie(true)}
    else if(m.reste>0)depart=Math.min(depart,T()+m.reste);
    if(m.k!==k){k=m.k;const av=ph;ph=m.ph;$('sur').hidden=true;if(ph==='salon'){ver='';if(!pret)$('atelier').hidden=false}else if(m.dans){$('atelier').hidden=true}if(ph!=='course'){Son.silence();leve()}else try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}
      if(ph==='resultat'&&av==='course'&&m.moi)Son[m.moi[0]===1?'victoire':'arrive']()}
    if(ph==='salon'&&(m.pris||[]).join()!==pris.join()){pris=m.pris||[];majAtelier()}if(m.conflit&&pret){pret=false;$('atelier').hidden=false;majAtelier()}
    if(ph==='course')vue.place(m.J,m.F);affiche()}
  /* ---- l'atelier ---- */
  const bouton=(par,nom,f,cl='')=>{const b=document.createElement('button');b.className=cl;b.addEventListener('click',f);$(par).append(b);if(cl==='rond')b.setAttribute('aria-label',nom);else b.textContent=nom;return b}, choisi=(L,n)=>L.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  const bF=FORMES.map((n,i)=>bouton('formes',n,()=>{look.f=i;Son.tape();majAtelier()})),bC=COULEURS.map(([q,n],i)=>{const b=bouton('couleurs',n,()=>{if(pris.includes(i))return met('avis',n+' est déjà pris');look.t=i;met('avis','');Son.tape();majAtelier()},'rond');b.style.background=q;return b});
  const bM=['Joystick','Pencher le portable'].map((n,i)=>bouton('commandes',n,()=>{conduite=i;if(i)permission();ecrit('course-conduite',i?'pencher':'joystick');majAtelier()}));
  function majAtelier(){if(!pret&&pris.includes(look.t)){const n=COULEURS[look.t][1];for(let i=1;i<10;i++){const t=(look.t+i)%10;if(!pris.includes(t)){look.t=t;break}}met('avis',n+' est déjà pris')}choisi(bF,look.f);choisi(bC,look.t);choisi(bM,conduite);bC.forEach((b,i)=>b.classList.toggle('pris',pris.includes(i)));ecrit('course-look',JSON.stringify(look));$('jeu').classList.toggle('penche',!!conduite)}
  M('pret','click',()=>{if(pris.includes(look.t))return majAtelier();plein();if(conduite)permission();pret=true;$('atelier').hidden=true;Son.tape();envoie(true);affiche();if(iphone&&!appli&&!lit('course-astuce'))astuce()});
  function astuce(){met('astuceTexte','Dans Safari, touche Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite le jeu avec son icône : il n’y a plus de barres, et il retrouve ton ordinateur tout seul.');$('astuce').hidden=false}
  M('compris','click',()=>{ecrit('course-astuce','1');$('astuce').hidden=true});
  /* ---- le salon ---- */
  const tm=['Tournoi','Chrono solo'].map((n,i)=>bouton('tModes',n,()=>agis('mode',i))),tc=CIRCUITS.map((q,i)=>bouton('tCircuits',q.nom.replace(/^L[ea] /,'').replace(/^./,l=>l.toUpperCase()),()=>agis('circuit',i))),tn=NIVEAUX.map(([n],i)=>bouton('tNiveaux',n,()=>agis('niveau',i)));
  M('lancer','click',()=>{plein();agis('lancer')});M('suite','click',()=>agis('suite'));M('changer','click',()=>{pret=false;$('atelier').hidden=false;envoie(true);affiche()});
  M('quitter','click',()=>{$('sur').hidden=false;leve()});M('non','click',()=>{$('sur').hidden=true});M('oui','click',()=>{$('sur').hidden=true;agis('quitter')});
  function affiche(){const atel=!$('atelier').hidden,s=ph==='salon'&&!atel;$('barre').hidden=!s;$('jeu').hidden=!(ph==='course'&&d.dans);
    if(s){const w=d.w||0;met('consigne',w?(w>1?w+' joueurs se préparent encore':'Un joueur se prépare encore'):d.n>1?`Vous êtes ${d.n}, tout le monde est prêt`:'Lance quand tu veux, ou attends les autres');$('lancer').disabled=w>0;choisi(tm,d.r[0]);choisi(tc,d.r[1]);choisi(tn,d.r[2]);$('tCircuits').hidden=!d.r[0];$('tNiveaux').hidden=!!d.r[0]}
    const r=!atel&&(ph==='resultat'||ph==='podium'||ph==='course'&&!d.dans);$('resultat').hidden=!r;if(r){$('suite').hidden=ph==='course';if(ph==='course'){met('rGros','La course a commencé');met('rPetit','Tu joueras la prochaine')}else if(d.moi){const[a,g,p]=d.moi,f=ph==='podium';met('rGros',rangTexte(a)+(f?' du tournoi':''));met('rPetit',f?`${p} points en 4 courses`:`+${g} points, ${p} en tout`);met('suite',f?'Rejouer':d.der?'Voir le podium':'Course suivante')}else{met('rGros','Course finie');met('rPetit','');met('suite',ph==='podium'?'Rejouer':'Course suivante')}}}
  /* ---- les doigts. Portable tenu droit : tout l'écran est tourné, donc les doigts aussi ---- */
  const droit=()=>innerHeight>innerWidth, doigt=e=>droit()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
  let volant=null,jx=0;const pied=new Map(),manche=$('manche'),touches={};
  function leve(){volant=null;jx=0;pied.clear();manche.hidden=true;pedales()}
  const pedales=()=>{let g=0,f=0;for(const p of pied.values())p?g=1:f=1;cmd.g=g||touches.ArrowUp?1:0;cmd.f=f||touches.ArrowDown?1:0;$('gaz').classList.toggle('bas',!!cmd.g);$('frein').classList.toggle('bas',!!cmd.f)};
  const quelle=e=>{const[x]=doigt(e),r=$('jeu').clientWidth;return conduite?x>r/2:x>r-Math.max(150,r*.2)};
  for(const z of['zoneG','zoneD']){const pris=e=>{try{$(z).setPointerCapture(e.pointerId)}catch{}};
    M(z,'pointerdown',e=>{pris(e);if(z==='zoneG'&&!conduite){if(volant)return;const[x,y]=doigt(e);volant={id:e.pointerId,x};manche.style.left=x+'px';manche.style.top=y+'px';manche.firstChild.style.transform='';manche.hidden=false}else{pied.set(e.pointerId,quelle(e));pedales()}});
    M(z,'pointermove',e=>{if(volant?.id===e.pointerId){const[x]=doigt(e);let q=(x-volant.x)/58;/* le centre suit le pouce s'il va trop loin */if(Math.abs(q)>1.25){volant.x=x-Math.sign(q)*58*1.25;manche.style.left=volant.x+'px'}q=limite(q,-1,1);jx=q;manche.firstChild.style.transform=`translate(${q*44}px,0)`}else if(pied.has(e.pointerId)&&!conduite){pied.set(e.pointerId,quelle(e));pedales()}});
    const lache=e=>{if(volant?.id===e.pointerId){volant=null;jx=0;manche.hidden=true}else if(pied.delete(e.pointerId))pedales()};for(const n of['pointerup','pointercancel','lostpointercapture'])M(z,n,lache)}
  addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT'){touches[e.key]=1;pedales()}});addEventListener('keyup',e=>{delete touches[e.key];pedales()});addEventListener('blur',()=>{for(const i in touches)delete touches[i];leve()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){leve();Son.silence()}});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.panneau'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
  /* ---- pencher : on lit où est le haut, et on compare avec le portable tenu à l'horizontale ---- */
  let penche=0,capte=0,ecoute=false;
  function incline(e){if(e.beta===null||e.gamma===null)return;capte=T();const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,x=-Math.cos(b)*Math.sin(g),y=Math.sin(b),l=Math.hypot(x,y);if(l<.18)return;/* posé à plat : on garde la dernière valeur */
    const a=Math.atan2(x,y)*180/Math.PI;let q=(a>=0?90:-90)-a;q=limite(q/30,-1,1)*Math.min(1,l/.35);penche=Math.abs(q)<.04?0:q}
  function permission(){const ok=()=>{if(!ecoute){ecoute=true;addEventListener('deviceorientation',incline)}};const D=window.DeviceOrientationEvent;if(!D)return met('avis','Ce portable ne sait pas dire s’il penche');if(typeof D.requestPermission==='function')D.requestPermission().then(r=>{if(r==='granted')ok();else{conduite=0;majAtelier();met('avis','Le portable refuse : on garde le joystick')}}).catch(()=>{conduite=0;majAtelier()});else ok()}
  /* ---- conduire ---- */
  let compteVu=9,vAv=0,secoursJ=0,sensMal=0;
  function roulons(dt){const t=T(),r=(depart-t)/1000;
    /* 3, 2, 1, partez */
    const n=Math.ceil(r);if(n!==compteVu){compteVu=n;if(n>0&&n<4)Son.compte();if(n===0)Son.depart()}met('compte',r>3?'':n>0?String(n):r>-1?'Partez !':'');$('compte').classList.toggle('go',n<=0);
    /* pas d'inclinaison reçue : on passe au joystick, pour pouvoir jouer quand même */
    if(conduite&&r<1.5&&t-capte>3000){conduite=0;secoursJ=t+4000;leve();$('jeu').classList.remove('penche');choisi(bM,0)}
    const kx=(touches.ArrowRight?1:0)-(touches.ArrowLeft?1:0),brut=kx||(conduite?penche:jx),but=Math.sign(brut)*Math.pow(Math.abs(brut),conduite?1.15:1.35);cmd.t+=(but-cmd.t)*Math.min(1,dt*18);
    let u=cmd;if(fini)u=pilote(o,c,0,[],0);if(r>0)u={t:cmd.t,g:0,f:0};else{const N=Math.max(1,Math.ceil(dt*60-.05)),h=dt/N,i0=o.i;let choc=0;for(let i=0;i<N;i++){roule(o,u,h,c,fini?.6:1);choc=Math.max(choc,o.choc)}
      if(!mode)for(const e of vue.listeAutres())choc=Math.max(choc,pousse(o,e));if(choc>1.5){vue.choc(choc);Son.choc(choc);if(choc>4)navigator.vibrate?.(35)}if(o.tombe>3)Son.tombe();
      /* la ligne d'arrivée : l'instant exact, entre deux images */
      const q=Math.floor(o.i/c.n)+1;if(q>tour&&!fini){const f=(o.i-(q-1)*c.n)/Math.max(.01,o.i-i0),quand=t-limite(f,0,1)*dt*1000;if(tour>0){const s=arr3((quand-tTour)/1000);dernierTour=[tour,s];if(!meilleur||s<meilleur)meilleur=s;met('dernier',mode?`Dernier tour ${temps(s)}`:temps(s));q>REGLES.TOURS&&!mode?0:Son.tour()}tour=q;tTour=quand;if(!mode&&q>REGLES.TOURS){fini=arr3((quand-depart)/1000);Son.arrive();navigator.vibrate?.([60,60,120]);envoie(true)}else envoie(true)}
      const a=Math.cos(o.a-c.A[mod(Math.round(o.i),c.n)]);sensMal=a<-.3&&o.vx*Math.cos(o.a)+o.vy*Math.sin(o.a)>1?sensMal+dt:0}
    const v=Math.hypot(o.vx,o.vy);acc+=((v-vAv)/Math.max(dt,.004)-acc)*Math.min(1,dt*10);vAv=v;Son.moteur(v,r>0?cmd.g*.8:u.g,o.air?0:o.glisse);vue.jeu(o,u,dt,limite(acc,-25,15));
    met($('rang').children[0],mode?'':rangTexte(d.rg||1));met($('rang').children[1],mode?'':'sur '+(d.nb||6));met('tour',mode?(tour?`Tour ${tour}`:'Lance-toi !'):`Tour ${limite(tour,1,REGLES.TOURS)}/${REGLES.TOURS}`);met('chrono',temps(fini||chrono()));
    met('alerte',sensMal>.7?'Demi-tour !':fini?(d.fin?`Arrivé ${rangTexte(d.fin)}`:'Arrivé !'):t<secoursJ?'Le portable ne penche pas : joystick !':d.fr>=0?`Plus que ${d.fr} s`:mode&&d.rec?`Record à battre : ${temps(d.rec)}`:'')}
  const arr3=n=>Math.round(n*1000)/1000;
  let avant=T(),dernier=0;(function image(){requestAnimationFrame(image);const t=T(),dt=Math.min(.05,(t-avant)/1000);avant=t;if(window.FIGE)return;anime(dt)})();
  function anime(dt){const t=T();if(ph==='course'&&d.dans&&o){roulons(dt);if(t-dernier>48){dernier=t;envoie(true)}return}
    const W=$('tel').clientWidth,H=$('tel').clientHeight,p=[...document.querySelectorAll('.panneau')].find(e=>!e.hidden);vue.vitrine(look,{x:0,y:H*.04,w:W-(p?p.offsetWidth:0),h:H*.92},dt)}
  majAtelier();$('atelier').hidden=false;affiche();
  /* pour les essais automatiques */
  window.TEL={look,cmd,vue,anime,incline,get o(){return o},get c(){return c},get d(){return d},get ph(){return ph},get tour(){return tour},get fini(){return fini},get penche(){return penche},touches}}
