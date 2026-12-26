/* LE LIEN entre l'écran et les portables, sans compte. PeerJS présente les appareils l'un à l'autre,
   puis chaque portable parle directement à l'ordinateur (WebRTC). window.PEER_OPTS : un autre serveur, pour les tests. */
const PREFIXE='petit-bateau-zz-', garde=(k,f)=>{try{let v=sessionStorage.getItem(k);if(!v)sessionStorage.setItem(k,v=f());return v}catch{return f()}}, hasardCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join('');
const nouveauPeer=id=>{const o={debug:0,...window.PEER_OPTS};return id?new Peer(id,o):new Peer(o)};

/* L'écran. pret(code) quand le QR code peut s'afficher ; rend la liste des joueurs, tenue à jour. */
function ouvreEcran(pret,change){
  const joueurs=[];let code=garde('code',hasardCode),peer;
  const libre=()=>{for(let c=0;c<8;c++)if(!joueurs.some(j=>j.c===c))return c;return -1};
  const enleve=j=>{const i=joueurs.indexOf(j);if(i>=0){joueurs.splice(i,1);change(joueurs.length)}};
  function branche(){peer=nouveauPeer(PREFIXE+code);
    peer.on('open',()=>pret(code));
    peer.on('disconnected',()=>setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},1500));
    peer.on('error',e=>{if(e.type==='unavailable-id'){code=hasardCode();try{sessionStorage.setItem('code',code)}catch{}}
      if(peer.destroyed||e.type==='unavailable-id'){peer.destroy();setTimeout(branche,2000)}});
    peer.on('connection',cx=>{let j=null;cx.on('open',()=>{const id=String(cx.metadata?.id||cx.peer).slice(0,20);
        j=joueurs.find(k=>k.id===id);if(j){j.cx!==cx&&j.cx.close();j.cx=cx;j.vu=performance.now()}else{const c=libre();if(c<0){cx.send({plein:1});return}j={id,c,x:0,y:0,cx,vu:performance.now()};joueurs.push(j);change(joueurs.length)}
        cx.send({c:j.c})});
      cx.on('data',d=>{if(!j||j.cx!==cx||!d)return;j.vu=performance.now();const v=n=>Math.min(1,Math.max(-1,+n||0));j.x=v(d.x);j.y=v(d.y)});
      cx.on('close',()=>{if(j&&j.cx===cx)enleve(j)})})}
  branche();
  /* un portable muet s'arrête, puis disparaît */
  setInterval(()=>{const n=performance.now();for(const j of[...joueurs]){if(n-j.vu>1500)j.x=j.y=0;if(n-j.vu>8000){j.cx.close();enleve(j)}else if(j.cx.open)j.cx.send({c:j.c})}},1000);
  return joueurs}

/* Le portable. etat('cherche' | 'ok' | 'plein', couleur). Rend la fonction qui envoie le joystick. */
function ouvreManette(code,etat){
  const id=garde('moi',hasardCode);let peer=null,cx=null,vu=0,cmd={x:0,y:0},dernier=0,essai=0;
  const envoie=()=>{if(cx?.open){dernier=performance.now();cx.send(cmd)}};
  function appelle(){essai=performance.now();cx?.close();const c=cx=peer.connect(PREFIXE+code,{reliable:false,serialization:'json',metadata:{id}});
    c.on('data',d=>{if(c!==cx)return;vu=performance.now();d?.plein?etat('plein'):etat('ok',d.c)});c.on('open',()=>{if(c===cx)envoie()})}
  function branche(){essai=performance.now();peer=nouveauPeer();peer.on('open',appelle);peer.on('error',()=>{})}
  branche();
  setInterval(()=>{const n=performance.now();if(n-dernier>300)envoie();
    if(n-vu>3500){etat('cherche');if(n-essai>7000){if(!peer.open||peer.destroyed){peer.destroy();branche()}else appelle()}}},300);
  addEventListener('pagehide',()=>peer?.destroy());
  return(x,y)=>{cmd={x:+x.toFixed(2),y:+y.toFixed(2)};if(performance.now()-dernier>25||(!x&&!y))envoie()}}
