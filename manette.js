/* LE PORTABLE : une télécommande pendant la balade, puis la vue de l'eau pour se placer et viser en secret. */
function manette(code){
  const $=i=>document.getElementById(i),tele=$('telecommande'),vue=$('vue'),action=$('action');tele.hidden=false;
  let ph='',k='',d={},joy={x:0,y:0},moi=null,ok=false,sc=null,fant=[],visee=null,portee=null,temps=null;
  const envoie=vite=>dit(ph==='place'&&moi?{x:0,y:0,k,px:+moi.x.toFixed(2),pz:+moi.z.toFixed(2),pa:+moi.a.toFixed(3),ok:ok?1:0}:joy,vite);
  const go=()=>{dit({x:0,y:0,go:k},true)};
  const dit=ouvreManette(code,(e,m,ms)=>{const bon=e==='ok';$('led').classList.toggle('ok',bon);
    $('etat').textContent={plein:'Il y a déjà 4 bateaux',cherche:'Je cherche le bateau',absent:'Rescanne le QR code',bloque:'Ce réseau bloque le jeu'}[e]||(ms!==null&&ms<3000?`Connecté, ${Math.max(1,Math.round(ms))} ms`:'Connecté');
    document.body.classList.toggle('perdu',!bon&&ph!==''&&ph!=='balade');if(!bon){$('lancer').hidden=true;return}recu(m)});
  function recu(m){d=m;if(TEINTES[m.c])document.body.style.setProperty('--c',TEINTES[m.c]);if(m.k!==k)phase();
    $('lancer').hidden=ph!=='balade';$('lancer').textContent=m.n>1?`Lancer la partie à ${m.n}`:'Jouer contre l’ordi';if(ph==='place')$('chrono').textContent=m.s}
  /* ---- changement de phase ---- */
  function phase(){ph=d.ph;k=d.k;ok=false;moi=null;tele.hidden=ph!=='balade';vue.hidden=ph==='balade';$('chrono').hidden=ph!=='place';
    if(ph==='balade'){joy={x:0,y:0};dit(joy,true);return}
    sc=sc||creeScene($('eauvue'),{petit:true});sc.mesure();$('lancer').hidden=true;for(const e of[visee,portee])e?.remove();visee=portee=null;
    if(ph==='place')placer();else if(ph==='tir'){dit({x:0,y:0},true);consigne(d.dans?'Feu !':'Regarde la partie');action.hidden=true;sc.revele(d.j,d.tirs,c=>{if(c===d.c&&d.dans)navigator.vibrate?.(200)})}
    else{dit({x:0,y:0},true);sc.vide();if(d.g>=0)sc.bateau(d.g).pose(0,0,.5).arrive();consigne(d.g<0?'Égalité, tout le monde a coulé !':d.dans&&d.g===d.c?'Tu as gagné !':NOMS[d.g]+' a gagné !');bouton('Rejouer','')}}
  const consigne=t=>$('consigne').textContent=t, bouton=(t,cl)=>{action.hidden=false;action.textContent=t;action.className=cl};
  /* ---- se placer et viser ---- */
  function placer(){sc.vide();const mien=d.j.find(j=>j.c===d.c);
    /* en transparent : l'endroit où étaient les autres au tour d'avant */
    for(const j of d.j)if(j.x!==undefined&&(j.c!==d.c||!d.dans||!mien))sc.bateau(j.c,'f'+j.c).pose(j.x,j.z,j.a).voile(.38);
    if(!d.dans||!mien){consigne(d.dans?'Ton bateau a coulé. Regarde la suite !':'La partie est en cours, tu joues la prochaine.');action.hidden=true;return}
    const avant=mien.x!==undefined?{x:mien.x,z:mien.z}:null;moi={x:avant?mien.x:0,z:avant?mien.z:4,a:avant?mien.a:Math.PI,avant};
    if(avant){portee=sc.el('portee')}visee=sc.el('visee');sc.bateau(d.c).pose(moi.x,moi.z,moi.a).arrive();consigne(avant?'Bouge dans le cercle, puis touche l’eau pour viser.':'Glisse ton bateau, puis touche l’eau pour viser.');bouton('Prêt !','');trace();envoie(true)}
  function trace(){if(!moi||!visee)return;sc.bateau(d.c).pose(moi.x,moi.z,moi.a);const sx=Math.sin(moi.a),sz=Math.cos(moi.a),L=calculeTirs([{c:0,...moi}])[0].L,[X,Y]=sc.px(moi.x+sx*1.4,moi.z+sz*1.4,.3),[U,V]=sc.px(moi.x+sx*Math.max(1.5,L-.9),moi.z+sz*Math.max(1.5,L-.9),.3);
    visee.style.width=Math.hypot(U-X,V-Y)+'px';visee.style.transform=`translate(${X}px,${Y}px) rotate(${Math.atan2(V-Y,U-X)}rad)`;
    if(portee){const[a,b]=sc.px(moi.avant.x,moi.avant.z),r=d.r*sc.s;Object.assign(portee.style,{width:2*r+'px',height:2*r*PENTE+'px',transform:`translate(${a-r}px,${b-r*PENTE}px)`})}}
  let geste=null,dx=0,dz=0,qui=null;const eau=$('eauvue');addEventListener('resize',()=>setTimeout(trace,60));
  const point=e=>{const r=eau.getBoundingClientRect();return sc.monde(e.clientX-r.left,e.clientY-r.top)};
  function suit(e){const[x,z]=point(e);if(geste==='bouge'){[moi.x,moi.z]=placePermise(x+dx,z+dz,moi.avant,d.r)}else if(Math.hypot(x-moi.x,z-moi.z)>.5)moi.a=Math.atan2(x-moi.x,z-moi.z);trace();envoie()}
  eau.addEventListener('pointerdown',e=>{if(!moi||ok||qui!==null)return;qui=e.pointerId;try{eau.setPointerCapture(qui)}catch{}const[x,z]=point(e);geste=Math.hypot(x-moi.x,(z-moi.z+.6)*.9)<1.7?'bouge':'vise';dx=moi.x-x;dz=moi.z-z;suit(e)});
  eau.addEventListener('pointermove',e=>{if(e.pointerId===qui&&moi&&!ok)suit(e)});for(const n of['pointerup','pointercancel'])eau.addEventListener(n,e=>{if(e.pointerId===qui){qui=null;geste=null;if(moi)envoie(true)}});
  action.addEventListener('click',()=>{if(ph==='fin')return go();if(ph!=='place'||!moi)return;ok=!ok;bouton(ok?'Changer':'Prêt !',ok?'doux':'');consigne(ok?'C’est noté ! On attend les autres.':'Glisse ton bateau, puis touche l’eau pour viser.');envoie(true)});
  $('lancer').addEventListener('click',go);
  /* ---- le joystick ---- */
  const socle=$('socle'),manche=$('manche');let doigt=null;
  const pose=(a,b)=>{const r=socle.clientWidth*.3;manche.style.transform=`translate(${a*r}px,${b*r}px)`;joy={x:+a.toFixed(2),y:+b.toFixed(2)};if(ph!=='place')dit(joy,!a&&!b)};
  const tire=e=>{const b=socle.getBoundingClientRect(),r=b.width*.36;let a=(e.clientX-b.left-b.width/2)/r,c=(e.clientY-b.top-b.height/2)/r;const l=Math.hypot(a,c);if(l>1){a/=l;c/=l}pose(a,c)};
  const lache=e=>{if(e&&e.pointerId!==doigt)return;doigt=null;pose(0,0)};
  socle.addEventListener('pointerdown',e=>{if(doigt!==null)return;doigt=e.pointerId;try{socle.setPointerCapture(doigt)}catch{}tire(e)});socle.addEventListener('pointermove',e=>{if(e.pointerId===doigt)tire(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])socle.addEventListener(n,lache);
  document.addEventListener('visibilitychange',()=>document.hidden&&doigt!==null&&lache());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})}
