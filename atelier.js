/* L'ATELIER, sur le portable après le scan : choisir sa forme et sa couleur, puis dessiner son emblème.
   change(look) à chaque choix, fini() quand le bateau est prêt. Le dernier bateau est gardé sur le portable. */
function creeAtelier(doigtEn,change,fini){
  const $=i=>document.getElementById(i),boite=$('atelier'),papier=$('papier'),g=papier.getContext('2d');let lu=null;try{lu=JSON.parse(localStorage.getItem('look'))}catch{}
  const look=propreLook(lu)||{...lookHasard(),d:''};let pris=[],feutre=0,taille=1,trait='',doigt=null,dernier=null,angle=6,minuteur=0;
  const bouton=(par,cl,nom,f)=>{const b=document.createElement('button');b.className=cl;b.setAttribute('aria-label',nom);b.addEventListener('click',f);par.append(b);return b};
  const F=FORMES.slice(0,FANTOME).map((n,f)=>{const b=bouton($('formes'),'forme',n,()=>{look.f=f;maj()});b.append(toile(CASE));return b});
  const C=COULEURS.map(([c,n],t)=>{const b=bouton($('couleurs'),'rond',n,()=>{if(pris.includes(t))return;look.t=t;maj()});b.style.background=c;return b});
  const noms=['Noir','Rouge','Orange','Jaune','Vert','Bleu','Violet','Rose','Gomme'];
  const P=FEUTRES.map((c,i)=>{const b=bouton($('feutres'),'rond'+(i===8?' gomme':''),noms[i],()=>{feutre=i;outils()});b.style.background=c;return b}), S=TAILLES.map((t,i)=>{const b=bouton($('feutres'),'rond taille',['Trait fin','Trait moyen','Gros trait'][i],()=>{taille=i;outils()});b.style.setProperty('--t',t*2+4+'px');return b});
  const choisi=(l,n)=>l.forEach((b,i)=>b.setAttribute('aria-pressed',i===n)), outils=()=>{choisi(P,feutre);choisi(S,taille)};
  function maj(){choisi(F,look.f);choisi(C,look.t);$('nom').textContent=nomDe(look);F.forEach((b,f)=>vignette({...look,f},b.firstChild));for(const i of['apercu','apercu2'])vignette(look,$(i));angle=-1;garde2();change({...look})}
  /* les couleurs déjà validées par les autres sont barrées ; si la mienne vient d'être prise, je passe à la première libre */
  function occupe(l){if(l.join()===pris.join())return;pris=l;C.forEach((b,t)=>{b.disabled=pris.includes(t);b.classList.toggle('pris',b.disabled)});if(!boite.hidden)libre()}
  function libre(){if(!pris.includes(look.t))return;const nom=COULEURS[look.t][1];for(let i=1;i<10;i++){const t=(look.t+i)%10;if(!pris.includes(t)){look.t=t;break}}maj();$('avis').textContent='Le '+nom+' est déjà pris';$('avis').hidden=false;clearTimeout(occupe.m);occupe.m=setTimeout(()=>{$('avis').hidden=true},4000)}
  const garde2=()=>{try{localStorage.setItem('look',JSON.stringify(look))}catch{}}, feuille=()=>traceEmbleme(g,[look.d,trait].filter(Boolean).join('.'),papier.width);
  /* l'aperçu tourne doucement, pour voir l'emblème sous tous les angles */
  function tourne(){const c=$(boite.querySelector('#choix').hidden?'apercu2':'apercu');if(doigt!==null)return;const a=(angle+1)%NB;if(peinture(look).montre(c.getContext('2d'),a)){angle=a;c.dataset.k=''}}
  function etape(n){$('choix').hidden=n!==0;$('dessin').hidden=n!==1;if(n===1)feuille()}
  /* le dessin au doigt */
  const point=e=>{const r=papier.getBoundingClientRect(),debout=innerHeight>innerWidth,[X,Y]=doigtEn(e),x0=debout?r.top:r.left,y0=debout?innerWidth-r.right:r.top;return[(X-x0)/r.width,(Y-y0)/r.height].map(v=>limite(Math.floor(v*64),0,63))};
  const ajoute=p=>{trait+=LETTRES[p[0]]+LETTRES[p[1]];dernier=p;feuille()};
  papier.addEventListener('pointerdown',e=>{if(doigt!==null||look.d.length>DESSIN_MAX-60)return;doigt=e.pointerId;try{papier.setPointerCapture(doigt)}catch{}trait=`${feutre}${taille}`;ajoute(point(e))});
  papier.addEventListener('pointermove',e=>{if(e.pointerId!==doigt)return;const p=point(e);if(Math.hypot(p[0]-dernier[0],p[1]-dernier[1])>=2&&look.d.length+trait.length<DESSIN_MAX-4)ajoute(p)});
  const leve=e=>{if(e.pointerId!==doigt)return;doigt=null;look.d=[look.d,trait].filter(Boolean).join('.');trait='';maj()};papier.addEventListener('pointerup',leve);papier.addEventListener('pointercancel',leve);
  $('annule').addEventListener('click',()=>{look.d=look.d.split('.').slice(0,-1).join('.');feuille();maj()});$('efface').addEventListener('click',()=>{look.d='';feuille();maj()});
  $('versDessin').addEventListener('click',()=>etape(1));$('retour').addEventListener('click',()=>etape(0));$('fini').addEventListener('click',()=>{if(pris.includes(look.t)){etape(0);libre();return}ferme();fini()});
  function ferme(){boite.hidden=true;clearInterval(minuteur);doigt=null;trait=''}
  outils();return{look,pris:occupe,ouvre(){boite.hidden=false;etape(0);maj();libre();clearInterval(minuteur);minuteur=setInterval(tourne,110)},ferme,get ouvert(){return!boite.hidden}}}
