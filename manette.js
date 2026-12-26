/* LE PORTABLE, toujours à l'horizontale : toute la carte en grand et un joystick sous le pouce, qui sert à piloter puis à viser. */
function manette(code){
  const $=i=>document.getElementById(i),tel=$('tel'),action=$('action'),socle=$('socle'),manche=$('manche');tel.hidden=false;
  const sc=creeScene($('carte'),{petit:true}),joy={x:0,y:0},T=()=>performance.now();
  let ph='',k='',d={},moi=null,et=0,visee=null,portee=null,anneau=null,autres=new Map(),av=T(),vu=false;
  const envoie=vite=>dit(ph==='place'?(moi?{x:0,y:0,k,px:+moi.x.toFixed(2),pz:+moi.z.toFixed(2),pa:+moi.a.toFixed(3),et}:{x:0,y:0}):ph==='balade'?{x:joy.x,y:joy.y}:{x:0,y:0},vite);
  const dit=ouvreManette(code,(e,m,ms)=>{const bon=e==='ok';$('led').classList.toggle('ok',bon);tel.classList.toggle('perdu',!bon);
    $('etat').textContent={plein:'Il y a déjà 4 bateaux',cherche:'Je cherche le bateau',absent:'Rescanne le QR code',bloque:'Ce réseau bloque le jeu'}[e]||(ms!==null&&ms<3000?`${Math.max(1,Math.round(ms))} ms`:'Connecté');
    if(bon)recu(m);else if(ph==='balade'||!ph)action.hidden=true});
  const consigne=t=>$('consigne').textContent=t, bouton=(t,cl='')=>{action.hidden=!t;action.textContent=t;action.className=cl};
  function recu(m){d=m;if(m.c===undefined)return;tel.style.setProperty('--c',TEINTES[m.c]);if(m.k!==k)phase();
    if(ph==='balade'){bouton(m.n>1?`Lancer la partie à ${m.n}`:'Jouer contre l’ordi');for(const[c,x,z,a]of m.b||[]){const o=autres.get(c);if(o)Object.assign(o,{tx:x,tz:z,ta:a});else{autres.set(c,{c,...neuf(x,z,a),tx:x,tz:z,ta:a});sc.bateau(c).pose(x,z,a).arrive()}}
      for(const c of[...autres.keys()])if(!(m.b||[]).some(b=>b[0]===c)){sc.bateau(c).part();autres.delete(c)}}
    if(ph==='place'){if(moi&&!et&&!m.q)etape(1);rebours($('chrono'),m.q?m.s-REGLES.VISE:m.s,m.q?REGLES.PILOTE:REGLES.VISE)}}
  /* ---- changement de phase ---- */
  function phase(){ph=d.ph;k=d.k;moi=null;et=0;autres.clear();sc.vide();for(const e of[visee,portee,anneau])e?.remove();visee=portee=anneau=null;$('chrono').hidden=ph!=='place';tel.dataset.ph=ph;envoie(true);
    if(ph==='balade'){consigne(NOMS[d.c]+', c’est toi !');anneau=sc.el('anneau')}
    else if(ph==='place')placer();
    else if(ph==='tir'){consigne(d.dans?'Feu !':'Regarde la partie');bouton('');sc.revele(d.j,d.tirs,c=>{if(c===d.c&&d.dans)navigator.vibrate?.(200)})}
    else{if(d.g>=0)sc.bateau(d.g).pose(0,.5,.5).arrive();consigne(d.g<0?'Égalité, tout le monde a coulé !':d.dans&&d.g===d.c?'Tu as gagné !':NOMS[d.g]+' a gagné !');bouton('Rejouer')}}
  function placer(){const mien=d.dans&&d.j.find(j=>j.c===d.c);
    /* en transparent : l'endroit où étaient les autres au tour d'avant */
    for(const j of d.j)if(j.x!==undefined&&j!==mien)sc.bateau(j.c,'f'+j.c).pose(j.x,j.z,j.a).voile(.4);
    bouton('');if(!mien){consigne(d.dans?'Tu as coulé. Regarde la suite !':'Tu joues la prochaine partie');return}
    const avant=mien.x!==undefined?{x:mien.x,z:mien.z}:null,p=DEPART[d.c];moi={...neuf(avant?mien.x:p[0],avant?mien.z:p[1],avant?mien.a:p[0]<0?1.57:-1.57),avant};
    anneau=sc.el('anneau');if(avant)portee=sc.el('portee');sc.bateau(d.c).pose(moi.x,moi.z,moi.a).arrive();etape(0)}
  /* étape 0 : on pilote ; 1 : on tourne le canon ; 2 : prêt */
  function etape(n){et=n;tel.dataset.et=n;moi.vx=moi.vz=moi.w=0;if(n===1&&!visee)visee=sc.el('visee');
    consigne(['Pilote jusqu’à ta cachette','Tourne le joystick pour viser','C’est noté ! On attend les autres'][n]);bouton(['Je me cache ici','Prêt !','Changer'][n],n===2?'doux':'');envoie(true)}
  action.addEventListener('click',()=>{if(ph==='balade'||ph==='fin')dit({x:0,y:0,go:k},true);else if(ph==='place'&&moi)etape(et===2?1:et+1)});
  /* ---- à chaque image ---- */
  function dessineMoi(b){const v=sc.bateau(d.c);v.roul=b.roul;v.pose(b.x,b.z,b.a);rondMoi(b)}
  function rondMoi(b){if(!anneau)return;const[X,Y]=sc.px(b.x,b.z),r=1.15*sc.s;anneau.style.width=2*r+'px';anneau.style.height=2*r*PENTE+'px';anneau.style.transform=`translate(${X-r}px,${Y-r*PENTE}px)`}
  function image(){requestAnimationFrame(image);const n=T(),dt=Math.min(.1,(n-av)/1000);av=n;
    if(ph==='balade'){const f=1-Math.exp(-9*dt);for(const o of autres.values()){const x=o.x,z=o.z;o.x+=(o.tx-o.x)*f;o.z+=(o.tz-o.z)*f;o.a+=Math.atan2(Math.sin(o.ta-o.a),Math.cos(o.ta-o.a))*f;sc.bateau(o.c).pose(o.x,o.z,o.a);if(o.c===d.c)rondMoi(o);o.q+=Math.hypot(o.x-x,o.z-z)*1.5;if(o.q>1){o.q=0;sc.sillage(o)}}}
    else if(ph==='place'&&moi){
      if(et===0){const m=Math.ceil(dt/.02);for(let i=0;i<m;i++)avance(moi,joy,dt/m,(x,z)=>placePermise(x,z,moi.avant,d.r));moi.q+=Math.hypot(moi.vx,moi.vz)*dt*1.5;if(moi.q>1){moi.q=0;sc.sillage(moi)}if(joy.x||joy.y)envoie()}
      else if(et===1){const l=Math.hypot(joy.x,joy.y);moi.roul=0;if(l>.12){const e=Math.atan2(joy.x,joy.y)-moi.a,q=Math.atan2(Math.sin(e),Math.cos(e));moi.a+=limite(q*7,-3.2,3.2)*Math.min(1,l*l+.15)*dt;envoie()}}
      dessineMoi(moi);
      if(visee){const sx=Math.sin(moi.a),sz=Math.cos(moi.a),L=Math.max(1.2,calculeTirs([{c:0,...moi}])[0].L-.6),[X,Y]=sc.px(moi.x+sx*.95,moi.z+sz*.95,.25),[U,V]=sc.px(moi.x+sx*L,moi.z+sz*L,.25);visee.style.width=Math.hypot(U-X,V-Y)+'px';visee.style.transform=`translate(${X}px,${Y}px) rotate(${Math.atan2(V-Y,U-X)}rad)`}
      if(portee){const[a,b]=sc.px(moi.avant.x,moi.avant.z),r=(d.r+.8)*sc.s;Object.assign(portee.style,{width:2*r+'px',height:2*r*PENTE+'px',transform:`translate(${a-r}px,${b-r*PENTE}px)`,opacity:et?0:1})}}}
  image();
  /* ---- le joystick : il vient sous le pouce, n'importe où sur l'écran ---- */
  /* si le portable est tenu droit, la page est tournée d'un quart : on tourne aussi le doigt */
  const debout=()=>innerHeight>innerWidth, doigtEn=e=>debout()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];let doigt=null,bx=0,by=0;
  const pose=(x,y)=>{joy.x=+x.toFixed(2);joy.y=+y.toFixed(2);const r=socle.clientWidth*.3;manche.style.transform=`translate(${x*r}px,${y*r}px)`;if(ph==='balade')envoie(!x&&!y);else if(!x&&!y)envoie(true)};
  tel.addEventListener('pointerdown',e=>{if(e.target.closest('button')||doigt!==null)return;doigt=e.pointerId;try{tel.setPointerCapture(doigt)}catch{}const[x,y]=doigtEn(e),r=socle.clientWidth/2;bx=limite(x,r,tel.clientWidth-r);by=limite(y,r,tel.clientHeight-r);socle.style.left=bx-r+'px';socle.style.top=by-r+'px';socle.style.bottom='auto';socle.classList.add('tenu');suit(e)});
  function suit(e){const[X,Y]=doigtEn(e),r=socle.clientWidth*.36;let x=(X-bx)/r,y=(Y-by)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}pose(x,y)}
  tel.addEventListener('pointermove',e=>{if(e.pointerId===doigt)suit(e)});
  const lache=e=>{if(doigt===null||(e&&e.pointerId!==doigt))return;doigt=null;socle.classList.remove('tenu');socle.style.left=socle.style.top=socle.style.bottom='';pose(0,0)};
  for(const n of['pointerup','pointercancel','lostpointercapture'])tel.addEventListener(n,lache);
  document.addEventListener('visibilitychange',()=>document.hidden&&lache());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  window.TEL={get ph(){return ph},get moi(){return moi},get et(){return et},joy,get d(){return d}}}
