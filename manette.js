/* LE PORTABLE, toujours à l'horizontale : l'atelier pour décorer son bateau, puis toute la carte en grand et un joystick sous le pouce,
   qui sert à piloter puis à viser. On n'y voit jamais que son propre bateau : la bataille se regarde sur l'ordinateur. */
function manette(code){
  const $=i=>document.getElementById(i),tel=$('tel'),action=$('action'),socle=$('socle'),manche=$('manche');tel.hidden=false;
  const sc=creeScene($('carte'),{petit:true}),joy={x:0,y:0},T=()=>performance.now();
  let ph='',k='',d={},moi=null,et=0,rep=-1,mode=0,vise=null,cube=null,nde=0,visees=[],zones=[],anneau=null,lui=null,coeurs=-1,decore=false,av=T();
  /* si le portable est tenu droit, la page est tournée d'un quart : on tourne aussi le doigt */
  const debout=()=>innerHeight>innerWidth, doigtEn=e=>debout()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
  let dit=()=>{};const atelier=creeAtelier(doigtEn,l=>{tel.style.setProperty('--c',COULEURS[l.t][0]);if(lui)sc.bateau(0,l);envoie(true)},()=>{envoie(true);if(d.ph)recu(d)}),moiB=()=>sc.bateau(0,d.f&&ph!=='balade'?{...atelier.look,f:FANTOME}:atelier.look);tel.style.setProperty('--c',COULEURS[atelier.look.t][0]);
  /* le look part avec les messages tant que l'ordinateur ne l'a pas bien reçu */
  let lancer=0;const envoie=vite=>dit({...((atelier.ouvert||!decore)&&{at:1}),...(d.lk!==cleLook(atelier.look)&&{l:{...atelier.look}}),...(ph==='des'?{x:0,y:0,k,...(lancer&&{j:1,...lancer})}:ph==='quiz'?{x:0,y:0,k,...(rep>=0&&{r:rep})}:ph==='place'?(moi?{x:0,y:0,k,px:+moi.x.toFixed(2),pz:+moi.z.toFixed(2),pa:+moi.a.toFixed(3),et,...(mode&&!d.f&&vise&&{m:1,tx:+vise.x.toFixed(2),tz:+vise.z.toFixed(2)})}:{x:0,y:0}):ph==='balade'&&!atelier.ouvert?{x:joy.x,y:joy.y}:{x:0,y:0})},vite);
  dit=ouvreManette(code,(e,m,ms)=>{const bon=e==='ok';$('led').classList.toggle('ok',bon);tel.classList.toggle('perdu',!bon);
    $('etat').textContent={plein:'Il y a déjà 4 bateaux',cherche:'Je cherche le bateau',absent:'Rescanne le QR code',bloque:'Ce réseau bloque le jeu'}[e]||(ms!==null&&ms<3000?`${Math.max(1,Math.round(ms))} ms`:'Connecté');
    if(bon)recu(m);else if(ph==='balade'||!ph)action.hidden=true});
  const consigne=t=>$('consigne').textContent=t, bouton=(t,cl='')=>{action.hidden=!t;action.textContent=t;action.className=cl};
  function recu(m){d=m;if(m.c===undefined)return;ECHELLE=limite(+m.ech||1,1,2.5);if(m.k!==k)phase();if(m.lk!==cleLook(atelier.look))envoie();vie(m.v);
    if(ph==='balade'){atelier.pris(m.pris||[]);if(m.conflit&&m.lk===cleLook(atelier.look)&&!atelier.ouvert&&decore){lache();atelier.ouvre()}const w=m.w;if(w)bouton(w>1?`On attend ${w} bateaux`:'On attend 1 bateau','doux');else bouton(m.n>1?`Lancer la partie à ${m.n}`:'Jouer contre l’ordi');action.disabled=!!w;
      if(m.m){const[x,z,a]=m.m;if(lui)Object.assign(lui,{tx:x,tz:z,ta:a});else{lui={...neuf(x,z,a),tx:x,tz:z,ta:a};moiB().pose(x,z,a).arrive()}}}
    if(ph==='tir'&&m.tresor)consigne('Trésor ! Un pouvoir au prochain tour');
    if(ph==='des')de();
    if(ph==='quiz')quiz();
    if(ph==='place'){if(moi&&!et&&m.vise)etape(d.f?2:1);rebours($('chrono'),m.vise?m.s:m.s-REGLES.VISE,m.vise?REGLES.VISE:REGLES.PILOTE)}}
  /* la question : quatre gros boutons, puis la correction et le pouvoir gagné */
  let montree='';function quiz(){if(rep<0&&d.r>=0)rep=d.r;const fait=d.b!==undefined,vu=k+rep+fait;if(!fait)rebours($('chrono'),d.s,REGLES.QUIZ);$('chrono').hidden=fait;if(vu===montree)return;montree=vu;$('enonceT').textContent=d.q.t;
    if(!fait)consigne(d.moi?(rep<0?'À toi de répondre !':'C’est noté !'):d.qui+' répond…');else{consigne(d.p?(d.or?'Trésor ! ':d.moi?'Bravo ! ':'Raté ! Pour toi : ')+POUVOIRS[d.p]:d.moi?(rep<0?'Trop tard ! Les autres ont un pouvoir':'Raté ! Les autres ont un pouvoir'):d.juste?'Bien joué… Rien pour toi':'Raté !');d.p?Son.juste():Son.faux()}
    $('choixT').replaceChildren(...d.q.a.map((t,i)=>{const b=document.createElement('button');b.textContent=t;b.disabled=rep>=0||fait||!d.moi;b.className=fait?(i===d.b?'bonne':i===d.r?'fausse':'pale'):i===rep?'prise':b.disabled?'pale':'';b.addEventListener('click',()=>{if(rep>=0)return;rep=i;Son.tape();quiz();envoie(true)});return b}))}
  /* mon dé : je l'attrape et je le jette d'un vrai geste. Il part vers l'ordinateur, et revient avec son chiffre */
  const monDe=$('monDe');let prise=null,faible=false;
  function de(){if(!cube){monDe.replaceChildren();cube=creeDe(monDe,atelier.look.t);nde=0;faible=false}if(d.nde>nde){nde=d.nde;prise=null;cube.e.getAnimations().forEach(a=>a.cancel());cube.e.style.transform='';cube.lance(d.de);navigator.vibrate?.(40)}
    const pret=d.et==='lance'&&!lancer&&!d.de;monDe.classList.toggle('pret',pret);$('chrono').hidden=!pret;if(pret)rebours($('chrono'),d.s,REGLES.DES);
    consigne(d.et==='surprise'?d.msg:!d.dans?'Tu joues la prochaine partie':d.et==='elu'?(d.moi?'C’est toi qui réponds !':d.qui+' répond !'):d.et==='egal'?(d.hors?'Égalité, les autres relancent':'Égalité ! Ça relance'):d.de?'Tu as fait '+d.de+' !':pret?(faible?'Plus fort ! Jette-le':'Jette ton dé d’un grand geste !'):'Regarde l’ordi !')}
  monDe.addEventListener('pointerdown',e=>{if(!monDe.classList.contains('pret')||prise)return;try{monDe.setPointerCapture(e.pointerId)}catch{}const[x,y]=doigtEn(e);prise={id:e.pointerId,x,y,l:[[x,y,T()]]};Son.tape()});
  monDe.addEventListener('pointermove',e=>{if(prise?.id!==e.pointerId)return;const[x,y]=doigtEn(e);prise.l.push([x,y,T()]);if(prise.l.length>12)prise.l.shift();cube.e.style.transform=`translate(${x-prise.x}px,${y-prise.y}px) rotate(${(x-prise.x)*.15}deg)`});
  const jette=e=>{if(prise?.id!==e.pointerId)return;const t=T(),[x,y]=doigtEn(e),q=prise,p0=q.l.find(p=>t-p[2]<130)||q.l[q.l.length-1],dt=Math.max(16,t-p0[2]),vx=(x-p0[0])/dt,vy=(y-p0[1])/dt,v=Math.hypot(vx,vy);prise=null;if(ph!=='des'||lancer)return;
    if(v<.35){faible=true;cube.e.style.transform='';de();return}const f=limite(v/2.2,.45,1),ux=vx/v,uy=vy/v;lancer={fx:+(ux*f).toFixed(2),fy:+(uy*f).toFixed(2)};const a=`translate(${x-q.x}px,${y-q.y}px)`;cube.e.animate([{transform:a},{transform:`translate(${x-q.x+ux*1000}px,${y-q.y+uy*1000}px) rotate(${ux<0?-500:500}deg)`}],{duration:380,fill:'forwards'});Son.toc();envoie(true);de()};
  monDe.addEventListener('pointerup',jette);monDe.addEventListener('pointercancel',jette);
  /* mes cœurs, en haut ; quand j'en perds un, le portable vibre et devient rouge */
  function vie(v){const e=$('coeurs');e.hidden=v===undefined||ph==='fin'||!!d.f;if(v===undefined||v===coeurs)return;if(v<coeurs&&ph==='tir'){navigator.vibrate?.(200);Son.touche();tel.classList.remove('aie');void tel.offsetWidth;tel.classList.add('aie')}coeurs=v;e.replaceChildren(...Array.from({length:REGLES.VIES},(_,i)=>{const h=document.createElement('b');h.className=i<v?'':'perdu';return h}))}
  /* ---- changement de phase ---- */
  function phase(){ph=d.ph;k=d.k;moi=lui=null;et=0;rep=-1;lancer=0;cube=null;vise=null;$('mode').hidden=true;sc.objets(ph==='place'?d.obj||[]:[]);prise=null;$('monDe').hidden=ph!=='des'||!d.dans;$('quiz').hidden=ph!=='quiz';$('pouvoir').hidden=ph!=='place'||!d.p;$('pouvoir').textContent=d.p?POUVOIRS[d.p]:'';sc.duel(ph==='place'&&d.duel,d.cote||0);coeurs=-1;sc.vide();for(const e of[...visees,...zones,anneau])e?.remove();visees=[];zones=[];anneau=null;$('chrono').hidden=ph!=='place'&&ph!=='quiz';$('changer').hidden=ph!=='balade';action.disabled=false;tel.dataset.ph=ph;
    if(ph==='balade'){consigne('Balade-toi !');anneau=sc.el('anneau');if(!decore){decore=true;atelier.ouvre()}}
    else{atelier.ferme();if(ph==='quiz'||ph==='des')bouton('');else if(ph==='place')placer();
      else if(ph==='tir'){consigne('Regarde l’ordi !');bouton('');if(d.m)moiB().pose(...d.m)}
      else{moiB().pose(0,.5,.5).arrive();if(d.g)Son.victoire();consigne(d.g?'Tu as gagné !':d.nom?d.nom+' a gagné !':'Égalité, tout le monde a coulé !');bouton('Rejouer')}}envoie(true)}
  function placer(){bouton('');if(!d.m){consigne('Tu joues la prochaine partie');return}
    moi=neuf(...d.m);[moi.x,moi.z]=dansZone(d.cote)(moi.x,moi.z);anneau=sc.el(d.f?'anneau cible':'anneau');moiB().pose(moi.x,moi.z,moi.a);etape(0)}
  /* étape 0 : on pilote ; 1 : on tourne le canon ; 2 : prêt. Un fantôme passe directement de 0 à 2 : il lâche sa bombe là où il est */
  function etape(n){et=n;tel.dataset.et=n;moi.vx=moi.vz=moi.w=0;if(n===1&&!visees.length){visees=[sc.el('visee'),sc.el('visee')];zones=[sc.el('zone'),sc.el('zone')]}$('mode').hidden=n!==1;choisit(mode);
    consigne(d.f?['Fantôme ! Place ta bombe','','Bombe prête ! On attend les autres'][n]:[d.duel?'Duel ! Reste de ton côté':'Pilote jusqu’à ta cachette','Tourne le joystick pour viser','C’est noté ! On attend les autres'][n]);bouton(d.f?['Bombe ici !','','Changer'][n]:['Je me cache ici','Prêt !','Changer'][n],n===2?'doux':'');envoie(true)}
  /* deux façons de tirer : le boulet file tout droit ; la torpille passe sous l'eau et explose là où on a posé la cible */
  function choisit(v){mode=v;$('mode').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===v));if(et===1){if(v&&!vise)vise={x:moi.x+Math.sin(moi.a)*5,z:moi.z+Math.cos(moi.a)*5};if(v)borne();consigne(v?'Pose la cible de ta torpille':'Tourne le joystick pour viser');envoie(true)}}
  const tonneau=()=>{const o=(d.obj||[]).find(o=>o[0]===1);return o&&{x:o[1],z:o[2]}};
  const borne=()=>{const z=zonesTorpille({c:0,...moi,tx:vise.x,tz:vise.z})[0];vise.x=z.x;vise.z=z.z;moi.a=Math.atan2(vise.x-moi.x,vise.z-moi.z)};
  $('mode').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{Son.tape();choisit(i)}));
  $('changer').addEventListener('click',()=>{lache();atelier.ouvre()});
  action.addEventListener('click',()=>{if(ph==='balade'||ph==='fin')dit({x:0,y:0,go:k},true);else if(ph==='place'&&moi){Son.tape();etape(d.f?(et?0:2):et===2?1:et+1)}});
  /* ---- à chaque image ---- */
  function dessineMoi(b){const v=moiB();v.roul=b.roul;v.pose(b.x,b.z,b.a);rondMoi(b)}
  function rondMoi(b){if(!anneau)return;const[X,Y]=sc.px(b.x,b.z),r=(d.f&&ph==='place'?rayonBombe(d.p):1.05*ECHELLE)*sc.s;anneau.style.width=2*r+'px';anneau.style.height=2*r*PENTE+'px';anneau.style.transform=`translate(${X-r}px,${Y-r*PENTE}px)`}
  function image(){requestAnimationFrame(image);const n=T(),dt=Math.min(.1,(n-av)/1000);av=n;
    if(ph==='balade'){/* mon bateau répond tout de suite au doigt, à chaque image ; il se recale doucement sur celui de l'ordinateur */const o=lui;if(o&&!atelier.ouvert){const x=o.x,z=o.z,m=Math.ceil(dt/.02);for(let i=0;i<m;i++)avance(o,joy,dt/m);const e=Math.hypot(o.tx-o.x,o.tz-o.z),f=1-Math.exp(-(e>2.5?8:joy.x||joy.y?1:4)*dt);o.x+=(o.tx-o.x)*f;o.z+=(o.tz-o.z)*f;o.a+=Math.atan2(Math.sin(o.ta-o.a),Math.cos(o.ta-o.a))*f;dessineMoi(o);o.q+=Math.hypot(o.x-x,o.z-z)*1.5;if(o.q>1){o.q=0;sc.sillage(o)}}}
    else if(ph==='place'&&moi){
      if(et===0){const m=Math.ceil(dt/.02);for(let i=0;i<m;i++)avance(moi,joy,dt/m,dansZone(d.cote));moi.q+=Math.hypot(moi.vx,moi.vz)*dt*1.5;if(moi.q>1){moi.q=0;sc.sillage(moi)}if(joy.x||joy.y)envoie()}
      else if(et===1&&mode){moi.roul=0;if(joy.x||joy.y){vise.x+=joy.x*8*dt;vise.z+=joy.y*8*dt;borne();envoie()}}
      else if(et===1){const l=Math.hypot(joy.x,joy.y);moi.roul=0;if(l>.12){const e=Math.atan2(joy.x,joy.y)-moi.a,q=Math.atan2(Math.sin(e),Math.cos(e));moi.a+=limite(q*7,-3.2,3.2)*Math.min(1,l*l+.15)*dt;envoie()}}
      dessineMoi(moi);
      if(visees.length){const Z=mode&&vise?zonesTorpille({c:0,...moi,p:d.p,tx:vise.x,tz:vise.z}):[];zones.forEach((e,n)=>{const z=Z[n];e.style.display=z?'':'none';if(!z)return;const[X,Y]=sc.px(z.x,z.z),r=z.R*sc.s;e.style.width=2*r+'px';e.style.height=2*r*PENTE+'px';e.style.transform=`translate(${X-r}px,${Y-r*PENTE}px)`});
        const J=mode?[]:calculeTirs([{c:0,...moi,p:d.p}],tonneau()).flatMap(t=>t.pts.slice(1).map((b,i)=>[t.pts[i],b,t.G,i]));visees.forEach((e,n)=>{const j=J[n];e.style.display=j?'':'none';if(!j)return;const[[x,z],[u,v],G,i]=j,L=Math.hypot(u-x,v-z)||1,f=i?0:Math.min(.8*ECHELLE,L*.4),/* dans le brouillard, on ne voit que le début du tir */B=d.ev==='brouillard'?(i?0:Math.min(1,(f+2.5)/L)):1,[X,Y]=sc.px(x+(u-x)/L*f,z+(v-z)/L*f,.25),[U,V]=sc.px(x+(u-x)*B,z+(v-z)*B,.25);if(!B){e.style.display='none';return}e.style.setProperty('--h',2*G*sc.s+'px');e.style.width=Math.hypot(U-X,V-Y)+'px';e.style.transform=`translate(${X}px,${Y}px) rotate(${Math.atan2(V-Y,U-X)}rad)`})}}}
  image();
  /* ---- le joystick : il vient sous le pouce, n'importe où sur l'écran ---- */
  let doigt=null,bx=0,by=0;
  const pose=(x,y)=>{joy.x=+x.toFixed(2);joy.y=+y.toFixed(2);const r=socle.clientWidth*.3;manche.style.transform=`translate(${x*r}px,${y*r}px)`;if(ph==='balade')envoie(!x&&!y);else if(!x&&!y)envoie(true)};
  tel.addEventListener('pointerdown',e=>{if(e.target.closest('button,#atelier')||doigt!==null)return;doigt=e.pointerId;try{tel.setPointerCapture(doigt)}catch{}const[x,y]=doigtEn(e),r=socle.clientWidth/2;bx=limite(x,r,tel.clientWidth-r);by=limite(y,r,tel.clientHeight-r);socle.style.left=bx-r+'px';socle.style.top=by-r+'px';socle.style.bottom='auto';socle.classList.add('tenu');suit(e)});
  function suit(e){const[X,Y]=doigtEn(e),r=socle.clientWidth*.36;let x=(X-bx)/r,y=(Y-by)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}pose(x,y)}
  tel.addEventListener('pointermove',e=>{if(e.pointerId===doigt)suit(e)});
  const lache=e=>{if(doigt===null||(e&&e.pointerId!==doigt))return;doigt=null;socle.classList.remove('tenu');socle.style.left=socle.style.top=socle.style.bottom='';pose(0,0)};
  for(const n of['pointerup','pointercancel','lostpointercapture'])tel.addEventListener(n,lache);
  document.addEventListener('visibilitychange',()=>document.hidden&&lache());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  window.TEL={get ph(){return ph},get moi(){return moi},get et(){return et},joy,get d(){return d},get vise(){return vise},atelier}}
