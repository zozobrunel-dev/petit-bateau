/* L'ATELIER, sur le portable après le scan : choisir sa couleur, puis dessiner son brassard au doigt. fini() quand le bonhomme est prêt.
   Le dernier bonhomme est gardé sur le portable. */
function creeAtelier(fini){
  const $=i=>document.getElementById(i),boite=$('atelier'),papier=$('papier'),g=papier.getContext('2d');let lu=null;try{lu=JSON.parse(localStorage.getItem('laby-look'))}catch{}
  const look=propreLook(lu)||{t:Math.random()*COULEURS.length|0,d:''};let pris=[],feutre=1,taille=1,trait='',doigt=null,dernier=null,avis=0;
  const bouton=(par,cl,nom,f)=>{const b=document.createElement('button');b.className=cl;b.setAttribute('aria-label',nom);b.addEventListener('click',f);par.append(b);return b}, choisi=(l,n)=>l.forEach((b,i)=>b.setAttribute('aria-pressed',i===n)), garde2=()=>{try{localStorage.setItem('laby-look',JSON.stringify(look))}catch{}};
  const C=COULEURS.map(([c,n],t)=>{const b=bouton($('couleurs'),'rond',n,()=>{if(pris.includes(t))return dit(`${n} est déjà pris`);look.t=t;Son.tape();maj()});b.style.background=c;return b});
  const P=FEUTRES.map((c,i)=>{const b=bouton($('feutres'),'rond'+(i===8?' gomme':''),NOMS_FEUTRES[i],()=>{feutre=i;outils()});b.style.background=c;return b});
  const S=TRAITS.map((t,i)=>{const b=bouton($('traits'),'',['Trait fin','Trait moyen','Gros trait'][i],()=>{taille=i;outils()}),r=document.createElement('i');r.style.width=r.style.height=t*1.8+3+'px';b.append(r);return b});
  bouton($('traits'),'','Annuler le dernier trait',()=>{look.d=look.d.split('.').slice(0,-1).join('.');maj()}).textContent='Annuler';bouton($('traits'),'','Tout effacer',()=>{look.d='';maj()}).textContent='Effacer';
  const outils=()=>{choisi(P,feutre);choisi(S,taille)}, dit=m=>{$('avis').textContent=m;clearTimeout(avis);avis=setTimeout(()=>{$('avis').textContent='Choisis ta couleur'},3000)};
  const feuille=()=>traceBrassard(g,[look.d,trait].filter(Boolean).join('.'),papier.width);
  function maj(){choisi(C,look.t);feuille();garde2()}
  /* les couleurs déjà prises par les autres sont barrées ; si la mienne vient d'être prise, je passe à la première libre */
  function libre(){if(!pris.includes(look.t))return false;const n=COULEURS[look.t][1];for(let i=1;i<COULEURS.length;i++){const t=(look.t+i)%COULEURS.length;if(!pris.includes(t)){look.t=t;break}}maj();dit(`${n} est déjà pris`);return true}
  function occupe(l){if(l.join()!==pris.join()){pris=l;C.forEach((b,t)=>b.classList.toggle('pris',pris.includes(t)))}if(!boite.hidden)libre()}
  function etape(n){$('choix').hidden=n!==0;$('dessin').hidden=n!==1;if(n)feuille()}
  const point=e=>{const r=papier.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>limite(Math.floor(v*64),0,63))}, ajoute=p=>{trait+=LETTRES[p[0]]+LETTRES[p[1]];dernier=p;feuille()};
  papier.addEventListener('pointerdown',e=>{if(doigt!==null)return;if(look.d.length>DESSIN_MAX-60)return;doigt=e.pointerId;try{papier.setPointerCapture(doigt)}catch{}trait=`${feutre}${taille}`;ajoute(point(e))});
  papier.addEventListener('pointermove',e=>{if(e.pointerId!==doigt)return;const p=point(e);if(Math.hypot(p[0]-dernier[0],p[1]-dernier[1])>=2&&look.d.length+trait.length<DESSIN_MAX-4)ajoute(p)});
  const leve=e=>{if(e.pointerId!==doigt)return;doigt=null;look.d=[look.d,trait].filter(Boolean).join('.');trait='';maj()};papier.addEventListener('pointerup',leve);papier.addEventListener('pointercancel',leve);
  $('versDessin').addEventListener('click',()=>etape(1));$('retour').addEventListener('click',()=>etape(0));$('fini').addEventListener('click',()=>{if(libre())return etape(0);boite.hidden=true;fini()});
  outils();maj();return{look,occupe,ouvre(){boite.hidden=false;etape(0);libre()},ferme(){boite.hidden=true;doigt=null;trait=''},get ouvert(){return!boite.hidden},get dessine(){return!$('dessin').hidden}}}
