/* LE LIEN entre l'écran et les portables, sans compte. Deux chemins à la fois :
   1. direct (PeerJS les présente, puis ils se parlent en WebRTC) : le plus rapide ;
   2. le relais de secours (secours.js), si le réseau bloque le direct.
   window.PEER_OPTS : un autre serveur, pour les tests. */
const PREFIXE='course-rc-zz-', garde=(k,f,s='sessionStorage')=>{try{let v=window[s].getItem(k);if(!v)window[s].setItem(k,v=f());return v}catch{return f()}}, hasardCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join('');
const nouveauPeer=id=>{const o={debug:0,...window.PEER_OPTS};return id?new Peer(id,o):new Peer(o)}, sujet=(code,a)=>`${PREFIXE}${code}/${a}`;

/* L'écran. pret(code) quand le QR code peut s'afficher.
   Attention : la réponse contient déjà e (l'heure du message, pour mesurer le retard) ; jeu.etat ne doit pas utiliser ce nom.
   jeu.recoit(j,d) : un message d'un joueur ; jeu.etat(j) : ce qu'il faut lui montrer ; jeu.change() ; jeu.patience() : ms avant d'oublier un portable muet.
   Rend {joueurs, pousse()} : pousse() envoie l'état à tous sans attendre. */
function ouvreEcran(pret,jeu){
  const joueurs=[];let code=garde('course-code',hasardCode,'localStorage')/* toujours le même code sur cet ordinateur : l'icône d'un portable le retrouve */,peer,relais,refus=0;
  const enleve=j=>{const i=joueurs.indexOf(j);if(i>=0){joueurs.splice(i,1);jeu.change()}}, propre=id=>String(id).replace(/[^a-z0-9]/g,'').slice(0,12);
  function recoit(d,repond,direct){if(!d||typeof d.id!=='string')return;const id=propre(d.id),t=performance.now();if(!id)return;
    let j=joueurs.find(k=>k.id===id);if(d.fin){if(j&&jeu.patience()<10000)enleve(j);return}
    if(!j){let c=0;while(joueurs.some(k=>k.c===c))c++;if(c>=REGLES.PLACES){repond({plein:1});return}j={id,c,x:0,y:0,n:0,vu:t};joueurs.push(j);jeu.change()}
    j.vu=t;if(+d.n>=j.n||j.n-d.n>5000){const v=n=>limite(+n||0,-1,1);j.n=+d.n||0;j.x=v(d.x);j.y=v(d.y);jeu.recoit(j,d)}
    if(direct){j.direct=t;j.envoi=repond}else if(!(t-j.direct<2500))j.envoi=repond;
    const cle=direct?'repD':'repR';if(t-(j[cle]||-9e9)>(direct?45:130)){j[cle]=t;repond({...jeu.etat(j),e:d.n})}}
  function secours(){relais?.ferme();const k=code;relais=ouvreRelais(sujet(k,'ecran'),d=>recoit(d,o=>relais.envoie(sujet(k,propre(d.id)),o),false),()=>{if(k===code)pret(k)})}
  function branche(){const p=peer=nouveauPeer(PREFIXE+code);
    p.on('open',()=>{refus=0;pret(code)});
    p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p.disconnected)p.reconnect()},1500));
    p.on('error',e=>{const pris=e.type==='unavailable-id';
      /* après un rechargement, l'ancien nom met quelques secondes à se libérer : on garde le même QR code */
      if(pris&&++refus>4){refus=0;code=hasardCode();try{localStorage.setItem('course-code',code)}catch{}secours()}
      if((p.destroyed||pris)&&p===peer){p.destroy();peer=null;setTimeout(branche,2500)}});
    p.on('connection',cx=>cx.on('data',d=>recoit(d,o=>cx.open&&cx.send(o),true)))}
  branche();secours();
  setInterval(()=>{const n=performance.now();for(const j of[...joueurs]){if(n-j.vu>1500)j.x=j.y=0;if(n-j.vu>jeu.patience())enleve(j)}},500);
  return{joueurs,pousse(){for(const j of joueurs)j.envoi?.(jeu.etat(j))}}}

/* Le portable. etat('cherche' | 'ok' | 'plein' | 'absent' | 'bloque', message de l'écran, retard en ms).
   Rend dit(o, vite) : o est envoyé tout de suite puis répété, donc rien ne se perd. */
function ouvreManette(code,etat){
  const id=garde('course-moi',()=>hasardCode()+hasardCode());let peer=null,cx=null,vuD=-9e9,vuR=-9e9,o={x:0,y:0},dD=0,dR=0,essai=0;const debut=performance.now();
  const lu=d=>d?.plein?etat('plein'):etat('ok',d||{},d?.e?Date.now()-d.e:null);
  const relais=ouvreRelais(sujet(code,id),d=>{vuR=performance.now();lu(d)},()=>envoie());
  /* le relais ne sert que tant que le direct ne répond pas */
  function envoie(stop){const t=performance.now(),m={id,...o,n:Date.now()};
    if(cx?.open&&(stop||t-dD>16)){dD=t;cx.send(m)}
    if(t-vuD>2500&&(stop||t-dR>110)){dR=t;relais.envoie(sujet(code,'ecran'),m)}}
  function appelle(){essai=performance.now();cx?.close();const c=cx=peer.connect(PREFIXE+code,{reliable:false,serialization:'json'});
    c.on('data',d=>{if(c!==cx)return;vuD=performance.now();lu(d)});c.on('open',()=>{if(c===cx)envoie()})}
  function branche(){essai=performance.now();const p=peer=nouveauPeer();p.on('open',()=>p===peer&&appelle());p.on('error',()=>{})}
  branche();
  setInterval(()=>{const n=performance.now();if(n-max2(dD,dR)>280)envoie();
    if(n-vuD>3500){if(n-vuR>3500)etat(n-max2(debut,max2(vuD,vuR))<12000?'cherche':relais.marche()||peer?.open?'absent':'bloque');if(n-essai>9000){if(!peer.open||peer.destroyed){peer.destroy();branche()}else appelle()}}},150);
  addEventListener('pagehide',()=>{const m={id,fin:1};if(cx?.open)cx.send(m);relais.envoie(sujet(code,'ecran'),m)});
  return(n,vite)=>{o=n;envoie(vite)}}
const max2=(a,b)=>a>b?a:b;
