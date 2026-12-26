/* LE PORTABLE : l'atelier, l'écran noir pendant qu'on mémorise, puis la balade à travers les yeux du bonhomme. */
function manette(code){
  const $=i=>document.getElementById(i),M=(t,f,o)=>$(t).addEventListener(f,o),T0=()=>performance.now();$('tel').hidden=false;
  let vue=null;try{vue=creeVue($('vue'))}catch(e){$('etat').textContent='Ce navigateur bloque la 3D. Essaie avec Safari ou Chrome.';return}
  let d={ph:''},ph='',k='',pret=false,go='',v=-1,paquet=null,etat='cherche',seul=null;
  const moi={x:0,z:0,a:0,v:0,p:0};
  const atelier=creeAtelier(()=>{pret=true;Son.tape();envoie(true);affiche()});
  const dit=ouvreManette(code,(e,m)=>{etat=e;if(m)recoit(m);$('etat').textContent={ok:'',plein:'Il y a déjà 4 joueurs',cherche:'Je cherche le labyrinthe…',absent:'Rescanne le QR code',bloque:'Ce réseau bloque le jeu'}[e]});
  function envoie(vite){const o={at:pret?0:1,v};if(d.lk!==cleLook(atelier.look))o.l=atelier.look;if(go){if(go===k)o.go=go;else go=''}if(ph==='jeu'&&paquet){o.k=k;o.p=[+(moi.x/T).toFixed(2),+(moi.z/T).toFixed(2),+(((moi.a%6.2832)+6.2832)%6.2832).toFixed(2)]}dit(o,vite)}
  function recoit(m){if(!m.ph)return;d=m;
    if(m.pk&&m.pk.v!==v){const l=litLab(m.pk.lab);if(l){v=m.pk.v;paquet={l,J:m.pk.J.map(j=>({c:j.c|0,look:propreLook(j.look)}))};[moi.x,moi.z]=[m.pk.p[0]*T,m.pk.p[1]*T];moi.a=m.pk.p[2];moi.v=0;neuf=true;envoie(true)}}
    if(m.k!==k)phase();if(ph==='salon'){atelier.occupe(m.pris||[]);if(m.conflit&&pret){pret=false;atelier.ouvre()}}if(ph==='jeu'){vue.place(m.J);if(m.rang&&!rang){rang=m.rang;Son[rang===1?'victoire':'arrive']();navigator.vibrate?.([80,60,80,60,200])}}affiche()}
  let neuf=false,rang=0;
  function phase(){const av=ph;ph=d.ph;k=d.k;go='';if(ph==='salon'){rang=0;paquet=null;v=-1;if(!pret&&!atelier.ouvert)atelier.ouvre()}else if(d.dans)atelier.ferme();if(ph==='memo')rang=0;
    if(ph==='memo'&&d.dans)noircit();else if(ph==='jeu'&&av==='memo'&&!$('noir').hidden)eclaire();else $('noir').hidden=true;leve()}
  /* ---- l'écran noir, puis la vibration ---- */
  const toc=Haptique.hapticDrag($('noir')),iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  function noircit(){$('noir').className='';$('noir').hidden=false;$('noir').querySelector('p').textContent='Regarde le grand écran et mémorise ton chemin.'+(iphone?' Garde un doigt posé ici : ton portable vibrera au départ.':' Ton portable vibrera au départ.');try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}}
  function eclaire(){Son.depart();navigator.vibrate?.([250,90,450]);for(let i=0;i<7;i++)setTimeout(()=>toc.trigger(),i*110);$('noir').classList.add('eclair');setTimeout(()=>$('noir').classList.add('fini'),380);setTimeout(()=>{$('noir').hidden=true},1450)}
  /* ---- les textes ---- */
  const met=(i,t)=>{const e=typeof i==='string'?$(i):i;if(e.textContent!==t)e.textContent=t};let vuAvant=0;
  function affiche(){const s=ph==='salon'&&!atelier.ouvert,fin=ph==='fin',hors=ph!=='salon'&&ph&&!d.dans;$('barre').hidden=!(s||fin&&d.dans);$('changer').hidden=fin;$('lancer').disabled=s&&d.w>0;met('lancer',fin?'Rejouer':'Lancer');
    met('consigne',fin?'On refait une partie ?':d.w>0?(d.w>1?d.w+' joueurs se préparent encore':'Un joueur se prépare encore'):d.n>1?`Vous êtes ${d.n}, tout le monde est prêt\u00a0!`:'Lance quand tu veux, ou attends les autres');
    $('jeu').hidden=!(ph==='jeu'&&d.dans);$('demi').hidden=!!rang;
    const b=$('bulle');b.hidden=!(rang&&ph==='jeu'||fin&&d.dans||hors&&!atelier.ouvert);if(!b.hidden){const r=d.rang;met(b.children[0],hors?'La partie a commencé':r===1?'Gagné\u00a0!':r?`Arrivé ${r}e`:'Encore perdu\u00a0!');met(b.children[1],hors?'Tu joueras la prochaine':r?`La couronne en ${minutes(d.t)}`:'Regarde ton chemin sur le grand écran')}
    const o=ph==='jeu'&&!rang?d.vu:0;$('rappel').classList.toggle('fort',!!o);met('rappel',ph!=='jeu'||rang?'':o?'Regarde le grand écran\u00a0!':d.reste>=0?`Plus que ${d.reste} s`:'');if(o&&!vuAvant){Son.bip();navigator.vibrate?.(60)}vuAvant=o}
  M('lancer','click',()=>{go=k;Son.tape();envoie(true)});M('changer','click',()=>{pret=false;atelier.ouvre();envoie(true);affiche()});
  /* ---- marcher : le pouce pousse vers le haut pour avancer, sur les côtés pour tourner. Un 2e doigt qui glisse tourne la tête ---- */
  let pouce=null,tete=null,jx=0,jy=0,tourne=0;const manche=$('manche'),touches={};
  function leve(){pouce=tete=null;jx=jy=0;manche.hidden=true}
  M('jeu','pointerdown',e=>{if(e.target.id==='demi'||rang)return;try{$('jeu').setPointerCapture(e.pointerId)}catch{}if(pouce===null){pouce={id:e.pointerId,x:e.clientX,y:e.clientY};manche.style.left=pouce.x+'px';manche.style.top=pouce.y+'px';manche.firstChild.style.transform='';manche.hidden=false}else if(tete===null)tete={id:e.pointerId,x:e.clientX}});
  M('jeu','pointermove',e=>{if(pouce?.id===e.pointerId){let a=(e.clientX-pouce.x)/46,b=(e.clientY-pouce.y)/46;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}jx=a;jy=b;manche.firstChild.style.transform=`translate(${a*38}px,${b*38}px)`}else if(tete?.id===e.pointerId){moi.a+=(e.clientX-tete.x)*.007;tete.x=e.clientX}});
  const lache=e=>{if(pouce?.id===e.pointerId){pouce=null;jx=jy=0;manche.hidden=true}else if(tete?.id===e.pointerId)tete=null};for(const n of['pointerup','pointercancel','lostpointercapture'])M('jeu',n,lache);
  M('demi','click',()=>{if(!tourne)tourne=Math.PI});
  addEventListener('keydown',e=>{touches[e.key]=1});addEventListener('keyup',e=>{delete touches[e.key]});addEventListener('blur',()=>{for(const i in touches)delete touches[i];leve()});
  document.addEventListener('visibilitychange',()=>document.hidden&&leve());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#noir'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
  function bouge(dt){const X=jx+(touches.ArrowRight?1:0)-(touches.ArrowLeft?1:0),Y=-jy+(touches.ArrowUp?1:0)-(touches.ArrowDown?1:0),mort=q=>Math.abs(q)<.16?0:(q-Math.sign(q)*.16)/.84;const tx=mort(limite(X,-1,1)),av=mort(limite(Y,-1,1));
    if(tourne){const q=Math.min(tourne,dt*8.5);moi.a+=q;tourne=tourne-q<1e-4?0:tourne-q}else moi.a+=tx*Math.abs(tx)*dt*2.9+tx*dt*.5;
    /* quand on avance sans tourner, la tête se remet doucement dans l'axe de l'allée */
    if(!tx&&!tourne&&Math.abs(av)>.3){const q=Math.PI/2,e=Math.round(moi.a/q)*q-moi.a;if(Math.abs(e)<.42)moi.a+=e*Math.min(1,dt*2.6)}
    const but=av*(av<0?.6:1);moi.v+=(but-moi.v)*Math.min(1,dt*9);const l=moi.v*REGLES.VITESSE*T*dt,N=Math.max(1,Math.ceil(Math.abs(l)/.12)),x0=moi.x,z0=moi.z;for(let i=0;i<N;i++)[moi.x,moi.z]=vue.libre(moi.x+Math.sin(moi.a)*l/N,moi.z-Math.cos(moi.a)*l/N);
    const r=Math.hypot(moi.x-x0,moi.z-z0),p=moi.p;moi.p+=r*2.55;if((moi.p/Math.PI|0)!==(p/Math.PI|0))Son.pas((moi.p/Math.PI|0)%2);return dt?limite(r/dt/(REGLES.VITESSE*T),0,1):0}
  /* ---- chaque image ---- */
  let avant=T0(),dernier=0;
  function dessine(t,dt){const s=t/1000;
    if(neuf&&paquet&&!$('noir').hidden){neuf=false;vue.charge(paquet.l);vue.joueurs(paquet.J,d.c);vue.chauffe();return}
    if(ph==='jeu'&&d.dans&&paquet){if(neuf){neuf=false;vue.charge(paquet.l);vue.joueurs(paquet.J,d.c)}const vit=rang?0:bouge(dt);if(rang)moi.v=0;vue.jeu({...moi,v:vit},s,dt,!!rang);if(t-dernier>90){dernier=t;envoie(true)}return}
    if(ph==='memo'&&d.dans)return;
    const W=innerWidth,H=innerHeight,b=(!$('atelier').hidden?$('atelier'):!$('barre').hidden?$('barre'):null)?.getBoundingClientRect(),z=!b?{x:0,y:H*.18,w:W,h:H*.8}:b.top<H*.12?{x:0,y:0,w:b.left,h:H}:b.left>W*.3?{x:0,y:0,w:b.left,h:H}:{x:0,y:0,w:W,h:b.top},haut=!$('bulle').hidden?Math.min(H*.28,150):0;z.y+=haut;z.h=Math.max(80,z.h-haut);
    vue.vitrine(atelier.look,z,s,dt,{pres:atelier.ouvert&&atelier.dessine,gai:ph==='fin'&&d.rang===1})}
  (function image(){requestAnimationFrame(image);const t=T0(),dt=Math.min(.05,(t-avant)/1000);avant=t;if(!window.FIGE)dessine(t,dt)})();
  atelier.ouvre();affiche();
  /* pour les essais automatiques */
  window.TEL={moi,atelier,vue,dessine,get ph(){return ph},get d(){return d},get lab(){return paquet?.l},get rang(){return rang}}}
