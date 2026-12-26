/* L'ESSAI : l'ordinateur montre l'eau, chaque portable est la télécommande d'un bateau. */
{const $=i=>document.getElementById(i), code=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,'');
code?manette():ecran();

/* ---------- le portable ---------- */
function manette(){
  $('telecommande').hidden=false;
  const socle=$('socle'),manche=$('manche');let doigt=null;
  const dit=ouvreManette(code,(e,c)=>{$('led').classList.toggle('ok',e==='ok');$('etat').textContent={ok:'Connecté',plein:'Il y a déjà 4 bateaux',cherche:'Je cherche le bateau',absent:'Rescanne le QR code',bloque:'Ce réseau bloque le jeu'}[e];if(e==='ok'&&COULEURS[c])$('telecommande').style.setProperty('--c',COULEURS[c][0])});
  const pose=(a,b)=>{const r=socle.clientWidth*.3;manche.style.transform=`translate(${a*r}px,${b*r}px)`;dit(a,b)};
  const suit=e=>{const b=socle.getBoundingClientRect(),r=b.width*.36;let a=(e.clientX-b.left-b.width/2)/r,c=(e.clientY-b.top-b.height/2)/r;const l=Math.hypot(a,c);if(l>1){a/=l;c/=l}pose(a,c)};
  const lache=e=>{if(e&&e.pointerId!==doigt)return;doigt=null;pose(0,0)};
  socle.addEventListener('pointerdown',e=>{if(doigt!==null)return;doigt=e.pointerId;try{socle.setPointerCapture(doigt)}catch{}suit(e)});
  socle.addEventListener('pointermove',e=>{if(e.pointerId===doigt)suit(e)});
  for(const n of['pointerup','pointercancel','lostpointercapture'])socle.addEventListener(n,lache);
  document.addEventListener('visibilitychange',()=>document.hidden&&lache());
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})}

/* ---------- l'ordinateur ---------- */
function ecran(){
  $('mare').hidden=false;const lien=$('lien');let n=0,repos=0;
  const montre=()=>{lien.classList.remove('discret');clearTimeout(repos);if(n)repos=setTimeout(()=>lien.classList.add('discret'),4000)};
  const dessine=c=>{if(lien.dataset.code===c)return;const q=qrcode(0,'M');q.addData(location.href.split('#')[0]+'#'+c);q.make();const k=q.getModuleCount(),cv=$('qr');cv.width=cv.height=k*8;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,k*8,k*8);g.fillStyle='#17324d';for(let i=0;i<k;i++)for(let j=0;j<k;j++)if(q.isDark(i,j))g.fillRect(j*8,i*8,8,8);lien.dataset.code=c;lien.hidden=false;montre()};
  const touches={},sens={ArrowUp:'h',KeyW:'h',ArrowDown:'b',KeyS:'b',ArrowLeft:'g',KeyA:'g',ArrowRight:'d',KeyD:'d'};
  addEventListener('keydown',e=>{if(sens[e.code]){touches[sens[e.code]]=1;e.preventDefault()}});addEventListener('keyup',e=>{delete touches[sens[e.code]]});addEventListener('blur',()=>{for(const k in touches)delete touches[k]});
  /* le QR code s'efface pendant qu'on joue et revient quand on bouge la souris */
  addEventListener('pointermove',montre);
  /* dans l'aperçu Claude, les portables sont bloqués : seulement le clavier */
  const joueurs=window.claude||typeof Peer==='undefined'?[]:ouvreEcran(dessine,k=>{n=k;montre()});
  const seul={id:'clavier',c:0,x:0,y:0};
  demarre($('mare'),()=>{const x=(touches.d||0)-(touches.g||0),y=(touches.b||0)-(touches.h||0),l=Math.hypot(x,y)||1;if(joueurs.length)return joueurs;seul.x=x/l;seul.y=y/l;return window.claude||window.ESSAI_CLAVIER?[seul]:joueurs})}
}
