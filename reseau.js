/* LE LIEN entre l'écran et les portables, sans compte. Deux chemins à la fois :
   1. direct (PeerJS les présente, puis ils se parlent en WebRTC) : le plus rapide ;
   2. le relais de secours (secours.js), si le réseau bloque le direct.
   window.PEER_OPTS : un autre serveur, pour les tests. */
const PREFIXE='petit-bateau-zz-', garde=(k,f)=>{try{let v=sessionStorage.getItem(k);if(!v)sessionStorage.setItem(k,v=f());return v}catch{return f()}}, hasardCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join('');
const nouveauPeer=id=>{const o={debug:0,...window.PEER_OPTS};return id?new Peer(id,o):new Peer(o)}, sujet=(code,a)=>`${PREFIXE}${code}/${a}`;

/* L'écran. pret(code) quand le QR code peut s'afficher ; rend la liste des joueurs, tenue à jour. */
function ouvreEcran(pret,change){
  const joueurs=[];let code=garde('code',hasardCode),peer,relais,refus=0;
  const enleve=j=>{const i=joueurs.indexOf(j);if(i>=0){joueurs.splice(i,1);change(joueurs.length)}};
  /* un message d'un portable, par n'importe quel chemin ; repond(o) lui répond par le même */
  function recoit(d,repond,direct){if(!d||typeof d.id!=='string')return;const id=d.id.replace(/[^a-z0-9]/g,'').slice(0,12),t=performance.now();if(!id)return;
    let j=joueurs.find(k=>k.id===id);if(d.fin){if(j)enleve(j);return}
    if(!j){let c=0;while(joueurs.some(k=>k.c===c))c++;if(c>3){repond({plein:1});return}j={id,c,x:0,y:0,n:0,vu:t,rep:0};joueurs.push(j);change(joueurs.length)}
    j.vu=t;if(+d.n>=j.n||j.n-d.n>5000){const v=n=>Math.min(1,Math.max(-1,+n||0));j.n=+d.n||0;j.x=v(d.x);j.y=v(d.y)}
    const cle=direct?'repD':'repR';if(t-(j[cle]||-9e9)>900){j[cle]=t;repond({c:j.c})}}
  function secours(){relais?.ferme();const k=code;relais=ouvreRelais(sujet(k,'ecran'),d=>recoit(d,o=>relais.envoie(sujet(k,String(d.id).replace(/[^a-z0-9]/g,'').slice(0,12)),o),false),()=>{if(k===code)pret(k)})}
  function branche(){const p=peer=nouveauPeer(PREFIXE+code);
    p.on('open',()=>{refus=0;pret(code)});
    p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p.disconnected)p.reconnect()},1500));
    p.on('error',e=>{const pris=e.type==='unavailable-id';
      /* après un rechargement, l'ancien nom met quelques secondes à se libérer : on garde le même QR code */
      if(pris&&++refus>4){refus=0;code=hasardCode();try{sessionStorage.setItem('code',code)}catch{}secours()}
      if((p.destroyed||pris)&&p===peer){p.destroy();peer=null;setTimeout(branche,2500)}});
    p.on('connection',cx=>cx.on('data',d=>recoit(d,o=>cx.open&&cx.send(o),true)))}
  branche();secours();
  /* un portable muet s'arrête, puis disparaît */
  setInterval(()=>{const n=performance.now();for(const j of[...joueurs]){if(n-j.vu>1500)j.x=j.y=0;if(n-j.vu>8000)enleve(j)}},500);
  return joueurs}

/* Le portable. etat('cherche' | 'ok' | 'plein' | 'absent' | 'bloque', couleur). Rend la fonction qui envoie le joystick. */
function ouvreManette(code,etat){
  const id=garde('moi',hasardCode);let peer=null,cx=null,vuD=-9e9,vuR=-9e9,x=0,y=0,dD=0,dR=0,essai=0;const debut=performance.now();
  const lu=d=>d?.plein?etat('plein'):etat('ok',d?.c);
  const relais=ouvreRelais(sujet(code,id),d=>{vuR=performance.now();lu(d)},()=>envoie());
  /* le relais ne sert que tant que le direct ne répond pas */
  function envoie(){const t=performance.now(),m={id,x,y,n:Date.now()},stop=!x&&!y;
    if(cx?.open&&(stop||t-dD>30)){dD=t;cx.send(m)}
    if(t-vuD>2500&&(stop||t-dR>65)){dR=t;relais.envoie(sujet(code,'ecran'),m)}}
  function appelle(){essai=performance.now();cx?.close();const c=cx=peer.connect(PREFIXE+code,{reliable:false,serialization:'json'});
    c.on('data',d=>{if(c!==cx)return;vuD=performance.now();lu(d)});c.on('open',()=>{if(c===cx)envoie()})}
  function branche(){essai=performance.now();const p=peer=nouveauPeer();p.on('open',()=>p===peer&&appelle());p.on('error',()=>{})}
  branche();
  setInterval(()=>{const n=performance.now();if(n-max2(dD,dR)>280)envoie();
    if(n-vuD>3500){if(n-vuR>3500)etat(n-max2(debut,max2(vuD,vuR))<12000?'cherche':relais.marche()||peer?.open?'absent':'bloque');if(n-essai>9000){if(!peer.open||peer.destroyed){peer.destroy();branche()}else appelle()}}},150);
  addEventListener('pagehide',()=>{const m={id,fin:1};if(cx?.open)cx.send(m);relais.envoie(sujet(code,'ecran'),m)});
  return(a,b)=>{x=+a.toFixed(2);y=+b.toFixed(2);envoie()}}
const max2=(a,b)=>a>b?a:b;
