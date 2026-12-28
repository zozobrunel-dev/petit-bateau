/* LE PORTABLE : une manette. Pouce gauche pour bouger, pouce droit pour les coups. On peut glisser d'un bouton à l'autre. */
function manette(code){
  const $=i=>document.getElementById(i),met=(e,t)=>{if(e.textContent!==t)e.textContent=t};$('tel').hidden=false;
  const demande=t=>{met($('tapeTexte'),t);$('tape').hidden=false};$('ok').addEventListener('click',()=>{const c=$('saisie').value.toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length<4)return met($('tapeTexte'),'Le code est écrit sous le QR code de l’ordinateur');location.href=location.pathname+'?c='+c});
  if(!code){demande('Tape le code écrit sous le QR code de l’ordinateur');return}
  const plein=()=>{const e=document.documentElement;if(e.requestFullscreen&&!document.fullscreenElement)e.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}};
  let x=0,y=0,b=0,k=[0,0,0,0,0,0,0,0],d={},vb=null,dit;const envoie=v=>dit?.({x:Math.round(x*100)/100,y:Math.round(y*100)/100,b,k},v);
  /* portable tenu droit : tout l'écran est tourné, donc les doigts aussi */
  const droit=()=>innerHeight>innerWidth,doigt=e=>droit()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
  const cles=[...document.querySelectorAll('#pad [data-b]')],doigts=new Map();
  const sous=(px,py)=>{let m=null,md=1e9;for(const e of cles){if(e.hidden||!e.offsetParent)continue;const w=e.offsetWidth/2,cx=e.offsetLeft+w,cy=e.offsetTop+e.offsetHeight/2,q=Math.hypot(px-cx,py-cy)/w;if(q<md){md=q;m=e}}return md<1.45?m:null};
  function boutons(){let n=0;for(const e of doigts.values())if(e)n|=B[e.dataset.b];cles.forEach(e=>e.classList.toggle('bas',!!(n&B[e.dataset.b])));const neuf=n&~b;for(let i=0;i<8;i++)if(neuf&(1<<i))k[i]=(k[i]+1)%1000;if(neuf)navigator.vibrate?.(9);const ch=n!==b;b=n;if(ch)envoie(true)}
  const zd=$('zoneD'),zg=$('zoneG'),st=$('stick');let id=null,x0=0,y0=0;
  zd.addEventListener('pointerdown',e=>{e.preventDefault();plein();try{zd.setPointerCapture(e.pointerId)}catch{}doigts.set(e.pointerId,sous(...pad(e)));boutons()});
  const pad=e=>{const[a,c]=doigt(e);return[a-$('pad').offsetLeft,c-$('pad').offsetTop]};
  zd.addEventListener('pointermove',e=>{if(!doigts.has(e.pointerId))return;const q=sous(...pad(e));if(q!==doigts.get(e.pointerId)){doigts.set(e.pointerId,q);boutons()}});for(const n of['pointerup','pointercancel','lostpointercapture'])zd.addEventListener(n,e=>{if(doigts.delete(e.pointerId))boutons()});
  zg.addEventListener('pointerdown',e=>{e.preventDefault();plein();if(id!==null)return;id=e.pointerId;try{zg.setPointerCapture(id)}catch{}[x0,y0]=doigt(e);st.style.left=x0+'px';st.style.top=y0+'px';st.classList.add('on')});
  zg.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const[a,c]=doigt(e),R=46;let dx=a-x0,dy=c-y0,n=Math.hypot(dx,dy);if(n>R*1.35){const t=(n-R*1.35)/n;x0+=dx*t;y0+=dy*t;st.style.left=x0+'px';st.style.top=y0+'px';dx=a-x0;dy=c-y0;n=Math.hypot(dx,dy)}const u=Math.min(1,R/(n||1));st.firstElementChild.style.transform=`translate(${dx*u}px,${dy*u}px)`;const nx=borne(dx/R,-1,1),ny=borne(-dy/R,-1,1),saut=Math.abs(nx-x)>.12||Math.abs(ny-y)>.12;x=nx;y=ny;envoie(saut)});
  const lache=e=>{if(e&&e.pointerId!==id)return;id=null;x=y=0;st.classList.remove('on');st.firstElementChild.style.transform='';envoie(true)};for(const n of['pointerup','pointercancel','lostpointercapture'])zg.addEventListener(n,lache);
  addEventListener('blur',()=>{doigts.clear();boutons();lache()});document.addEventListener('visibilitychange',()=>{if(document.hidden){doigts.clear();boutons();lache()}});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
  const C=[['#ffc414','#3350c8'],['#ff7ab0','#1f9c86'],['#ff4a2e','#5a1420'],['#7dff9a','#4a2c78']];
  const essai=performance.now();dit=ouvreManette(code,(e,m)=>{if(m&&m.ph){d=m;const menu=m.ph!=='combat';$('tel').classList.toggle('menu',menu);$('tel').classList.toggle('max',!menu&&m.s>=300);if(m.p!==undefined){const c=C[m.p*2+(m.te||0)];$('tel').style.setProperty('--c',c[0]);$('tel').style.setProperty('--f',c[1]);met($('nom'),PERSOS[m.p].nom)}else met($('nom'),'Kawarimi');
      met($('msg'),m.m||'');$('jauges').hidden=menu||m.v===undefined;if(m.v!==undefined){$('jv').style.transform=`scaleX(${m.v/100})`;[...$('js').children].forEach((q,i)=>q.style.setProperty('--u',borne(m.s/100-i,0,1)))}if(vb!==null&&m.vb!==vb)navigator.vibrate?.(m.vf||30);vb=m.vb}
    if(e==='ok')$('tape').hidden=true;met($('etat'),{ok:'',plein:'Deux portables jouent déjà',cherche:'Je cherche l’ordinateur…',absent:'L’ordinateur ne répond pas',bloque:'Ce réseau bloque le jeu'}[e]);if(e==='absent'&&performance.now()-essai>20000&&$('tape').hidden)demande('Je ne trouve pas l’ordinateur. Ouvre le jeu dessus, ou tape son code')});
  window.TEL={get d(){return d}}}
