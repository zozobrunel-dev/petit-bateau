/* LA CONNEXION DE SECOURS : quand le portable et l'ordinateur n'arrivent pas à se parler directement,
   les messages passent par un relais public gratuit (MQTT). Rien de personnel n'y circule : un code au hasard et la position des voitures.
   window.RELAIS : d'autres relais, pour les tests. */
const RELAIS=window.RELAIS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
/* ouvreRelais(sujet, recu, pret) : écoute « sujet » sur tous les relais ; rend {envoie(sujet, objet), ferme(), marche()} */
function ouvreRelais(ecoute,recu,pret=()=>{}){
  const enc=new TextEncoder(),dec=new TextDecoder(),lignes=[];let fini=false;
  const mot=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
  const paquet=(type,corps)=>{const t=[];let n=corps.length;do{let o=n%128;n=n/128|0;if(n)o|=128;t.push(o)}while(n);return new Uint8Array([type,...t,...corps])};
  function ligne(url){const l={ok:false};lignes.push(l);let attente=2000;
    (function appelle(){if(fini)return;let ws,ping,buf=new Uint8Array(0);
      try{ws=new WebSocket(url,'mqtt')}catch{return}
      l.ws=ws;ws.binaryType='arraybuffer';
      const garde=setTimeout(()=>{if(!l.ok)ws.close()},10000);
      ws.onopen=()=>ws.send(paquet(0x10,[...mot('MQTT'),4,2,0,60,...mot('pb'+Math.random().toString(36).slice(2,14))]));
      ws.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
        for(;;){let n=0,m=1,i=1,o;do{if(i>=buf.length)return;o=buf[i++];n+=(o&127)*m;m*=128}while(o&128);if(buf.length<i+n)return;
          const type=buf[0]>>4,c=buf.slice(i,i+n);buf=buf.slice(i+n);
          if(type===2){if(c[1]!==0){ws.close();return}ws.send(paquet(0x82,[0,1,...mot(ecoute),0]))}
          else if(type===9){l.ok=true;attente=2000;ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xC0,0])),25000);pret()}
          else if(type===3){const k=(c[0]<<8)+c[1];try{recu(JSON.parse(dec.decode(c.slice(2+k))))}catch{}}}};
      ws.onclose=()=>{clearTimeout(garde);clearInterval(ping);l.ok=false;if(!fini)setTimeout(appelle,attente=Math.min(attente*1.6,20000))}})()}
  RELAIS.forEach(ligne);
  return{envoie(sujet,o){const p=paquet(0x30,[...mot(sujet),...enc.encode(JSON.stringify(o))]);for(const l of lignes)if(l.ok&&l.ws.readyState===1)l.ws.send(p)},marche:()=>lignes.some(l=>l.ok),ferme(){fini=true;for(const l of lignes)l.ws?.close()}}}
