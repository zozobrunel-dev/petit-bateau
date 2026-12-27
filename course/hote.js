/* L'ORDINATEUR : il montre le circuit entier, fait rouler les voitures de l'ordi et mène la partie. Phases : salon, course, resultat, podium. */
function hote(){
  const $=i=>document.getElementById(i),T=()=>performance.now(),lit=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ecrit=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},arr=n=>Math.round(n*100)/100;$('ordi').hidden=false;
  const R0=lit('course-reglages',[0,0,1]),R=[limite(R0[0]|0,0,1),limite(R0[1]|0,0,3),limite(R0[2]|0,0,2)];/* [mode, circuit, niveau] */
  let records=lit('course-records2',[]);if(!Array.isArray(records))records=[];
  let ph='salon',k=0,P=[],c=null,manche=0,t0=0,fin=0,cloture=0,tableau=[],mode=0,reseau=null,compteVu=9;
  const cle=()=>ph+k, look=j=>j.look&&j.vt===j.look.t, prets=()=>reseau.joueurs.filter(j=>!j.at&&look(j)), pris=j=>reseau.joueurs.filter(b=>b!==j&&b.vt>=0).map(b=>b.vt), de=p=>reseau.joueurs.find(j=>j.id===p.id), vivant=p=>{const j=p.id&&de(p);return j&&T()-j.vu<1600};
  const attend=()=>(t0-T())/1000, ecoule=()=>Math.max(0,-attend());
  /* ---- ce que disent et reçoivent les portables ---- */
  const jeu={patience:()=>ph==='salon'?8000:25000,change(){liste();if(ph!=='salon'&&!reseau.joueurs.length)salon()},
    recoit(j,m){const etat=()=>[j.at,j.vt,j.look?cleLook(j.look):''].join(),av=etat(),l=propreLook(m.l);if(l)j.look=l;j.at=m.at?1:0;const dehors=ph==='salon'||!P.some(p=>p.id===j.id);if(j.at){if(dehors)j.vt=-1}else if(j.look&&j.vt!==j.look.t&&dehors)j.vt=pris(j).includes(j.look.t)?-1:j.look.t;j.v=m.v;if(av!==etat())liste();
      if(Array.isArray(m.ac)&&m.ac[0]!==j.na){j.na=m.ac[0];agit(m.ac[1],m.ac[2]|0)}
      const p=P.find(b=>b.id===j.id);if(!p||ph!=='course'||m.v!==p.ver||!bonReleve(m.p))return;
      const q=m.p;q[0]=limite(q[0],T()-600,T()+30);q[2]=limite(q[2],-BORD,BORD);if(p.ia)p.s.oublie();p.ia=false;p.recu=T();p.rel=q;p.s.recoit(q);p.i=q[1];p.ct=+m.ct;
      if(mode){if(Array.isArray(m.dt)&&m.dt[0]!==p.dt?.[0]&&+m.dt[1]>4){p.dt=[m.dt[0]|0,+m.dt[1]];tourFini(p)}if(p.ct>=0){const u=p.trace[p.trace.length-1];if(!u||p.ct>=u[0]+.045){const i=mod(Math.round(q[1]),c.n),e=(q[1]-Math.round(q[1]))*c.pas,C=Math.cos(c.A[i]),S=Math.sin(c.A[i]);p.trace.push([p.ct,c.X[i]-S*q[2]+C*e,c.Y[i]+C*q[2]+S*e,c.A[i]+q[3],q[6]])}}}
      else if(m.fi>0&&!p.t){p.t=+m.fi;arrive(p)}},
    etat(j){const o={ph,k:cle(),n:reseau.joueurs.length,w:reseau.joueurs.filter(b=>b.at||!look(b)).length,r:R,h:Math.round(T()),lk:j.look?cleLook(j.look):'',sv:ph==='course'?-1:ph==='resultat'&&manche<3?manche+1:ph==='salon'&&R[0]?R[1]:0},p=P.find(b=>b.id===j.id);if(ph==='salon'){o.pris=pris(j);if(!j.at&&!look(j))o.conflit=1;return o}
      o.dans=p?1:0;if(!p)return o;
      if(ph==='course'){const rec=mode?records[c.num]:null;/* tout ce qu'il faut pour commencer : les 6 kartings, ma place, le fantôme. Redit seulement tant que le portable n'a pas répondu */
        if(j.v!==p.ver&&!(T()-j.tpk<350&&j.vpk===p.ver)){j.tpk=T();j.vpk=p.ver;o.pk={v:p.ver,num:c.num,mode,niveau:R[2],moi:P.indexOf(p),J:P.map(q=>q.look),F:rec?{...rec.l,...(p.sansTrace?{}:{tr:rec.tr})}:0,o:releve(p,c,0),reste:Math.round(attend()*1000)}}
        o.reste=Math.round(attend()*1000);o.v2=p.ver;o.J=P.map((q,i)=>[q,i]).filter(([q])=>q!==p&&(!mode||vivant(q))).map(([q,i])=>[i,...(q.ia||!q.rel?releve(q,c,T()):q.rel)]);const L=ordre();o.rg=L.indexOf(p)+1;o.nb=P.length;if(p.t)o.fin=o.rg;o.fr=fin&&!p.t?Math.max(0,Math.ceil((fin-T())/1000)):-1;if(rec)o.rec=rec.s}
      else{const L=ph==='podium'?tableau:P.slice().sort((a,b)=>a.rang-b.rang);o.moi=[L.indexOf(p)+1,p.gain,p.pts];o.der=manche===3?1:0}return o}};
  function agit(n,v){if(n==='mode'&&ph==='salon'){R[0]=v?1:0;regle()}else if(n==='circuit'&&ph==='salon'){R[1]=limite(v,0,3);regle()}else if(n==='niveau'&&ph==='salon'){R[2]=limite(v,0,2);regle()}else if(n==='lancer'&&ph==='salon'){if(reseau.joueurs.length&&reseau.joueurs.every(j=>!j.at&&look(j)))lance()}else if(n==='suite'){if(ph==='resultat')manche<3?course(manche+1):podium();else if(ph==='podium')salon()}else if(n==='quitter'&&ph!=='salon')salon()}
  function va(n){ph=n;k++;$('ordi').dataset.ph=n;$('lien').hidden=n!=='salon'||!$('lien').dataset.code;$('reglages').hidden=n!=='salon';$('stop').hidden=n==='salon';$('tableau').hidden=n==='salon'||n==='course';$('feux').hidden=true;liste();reseau?.pousse()}
  /* ---- le déroulement ---- */
  function regle(){ecrit('course-reglages',R);boutons();if(ph==='salon')demo();liste();reseau?.pousse()}
  const libres=L=>{const u=L.map(p=>p.look.t);return COULEURS.map((_,i)=>i).filter(i=>!u.includes(i)).sort(()=>Math.random()-.5)};
  function complete(L){const C=libres(L),F=[1,2,3,4,5,6,7].sort(()=>Math.random()-.5);while(L.length<REGLES.PLACES)L.push({id:null,look:{t:C.pop(),j:Math.random()*8|0,v:Math.random()*8|0,m:F.pop(),d:''},pts:0,gain:0});return L}
  function demo(){mode=0;P=complete([]);circuit(R[0]?R[1]:0);grille(P)}
  function grille(L){L.forEach((p,r)=>{Object.assign(p,place(c,r),{ia:!p.id,ver:k+1+'.0',reprise:0,style:Math.random(),t:0,rang:0,gain:0,recu:T(),trace:[],dt:null,best:0,laps:0,m:null,bloque:0,recule:0,tombe:0,s:creeSuiveur(),rel:null})})}
  function salon(){va('salon');demo();liste()}
  function lance(){mode=R[0];const H=prets().map(j=>({id:j.id,look:{...j.look},pts:0,gain:0}));if(mode){P=H;circuit(R[1]);grille(P);part()}else{P=complete(H);course(0)}}
  function course(n){manche=n;
    /* ceux qui sont arrivés en cours de tournoi prennent la place d'une voiture de l'ordi, avec ses points */
    if(n)for(const j of prets())if(!P.some(p=>p.id===j.id)){const b=P.filter(p=>!p.id||!de(p)).sort((a,b)=>a.pts-b.pts)[0];if(b){b.id=j.id;b.look={...j.look};const x=P.find(p=>p!==b&&p.look.t===b.look.t);if(x)x.look.t=libres(P)[0]}}
    /* le dernier du tournoi part devant ; à la première course, les joueurs partent derrière */
    P.sort((a,b)=>n?a.pts-b.pts:(a.id?1:0)-(b.id?1:0)||Math.random()-.5);circuit(n);grille(P);part()}
  function part(){fin=cloture=0;compteVu=9;t0=T()+REGLES.DECOMPTE*1000+400;va('course')}
  const ordre=()=>P.slice().sort((a,b)=>a.t&&b.t?a.t-b.t:a.t?-1:b.t?1:b.i-a.i);
  function arrive(p){if(p.id&&!fin)fin=T()+REGLES.APRES*1000;if(ordre()[0]===p&&P.filter(q=>q.t).length===1)Son.victoire();else if(p.id)Son.arrive()}
  function termine(){const L=ordre();L.forEach((p,i)=>{p.rang=i+1;p.gain=REGLES.POINTS[i];p.pts+=p.gain});tableau=P.slice().sort((a,b)=>b.pts-a.pts||a.rang-b.rang);va('resultat');montre(false)}
  function podium(){va('podium');montre(true);Son.victoire()}
  /* ---- le mode chrono : les tours, le record et son fantôme ---- */
  function tourFini(p){const s=p.dt[1],tr=p.trace;p.trace=[];p.laps=p.dt[0];if(!p.best||s<p.best)p.best=s;const r=records[c.num];if((!r||s<r.s)&&tr.length>20){records[c.num]={s,l:{...p.look},tr:serreTrace(tr)};ecrit('course-records2',records.map(q=>q&&{s:q.s,l:q.l,tr:q.tr}));p.neuf=T();p.ver=k+'.'+(++p.reprise);/* on renvoie le fantôme tout neuf */p.garde=true;Son.record()}liste()}
  function fantome(r,p){if(!(p.ct>0)||!r.tr?.length)return null;const t=p.ct+(T()-p.recu)/1000,L=r.L??=ouvreTrace(r.tr);let a=0,b=L.length-1;if(t>=L[b][0])return null;while(b-a>1){const m=a+b>>1;L[m][0]<=t?a=m:b=m}const A=L[a],B=L[b],q=limite((t-A[0])/(B[0]-A[0]),0,1),d=B[0]-A[0];return[A[1]+(B[1]-A[1])*q,A[2]+(B[2]-A[2])*q,A[3]+ecart(B[3]-A[3])*q,(B[1]-A[1])/d,(B[2]-A[2])/d,A[4]]}
  /* ---- les images ---- */
  const plan=$('plan'),pont=$('pont'),I={},charge=n=>I[n]??=(()=>{const i=new Image();i.onload=()=>{if(n===`plan${c?.num}.webp`)fond();if(n==='karting.png'){planche=null;liste();habille()}};i.src=n+'?v='+VERSION;return i})(),images=charge('karting.png');let e=1;
  /* le plan est une image fixe ; les voitures sont de petites images posées dessus, que l'on déplace. L'ordinateur n'a donc presque rien à redessiner */
  function circuit(n){c=creeCircuit(n);const t=c.croise=croisement();pont.hidden=!t;fond();for(let i=0;i<4;i++)setTimeout(()=>charge(`plan${i}.webp`),i*300)}
  /* là où la piste passe au-dessus d'elle-même : [indice du haut, longueur] */
  function croisement(){for(let i=0;i<c.n;i+=2)for(let j=i+30;j<c.n;j+=2)if(Math.hypot(c.X[i]-c.X[j],c.Y[i]-c.Y[j])<1&&Math.abs(c.H[i]-c.H[j])>1.5&&c.n-j+i>30)return[c.H[i]>c.H[j]?i:j,Math.round(7/c.pas)];return null}
  function mesure(){const b=$('terrain').parentElement.getBoundingClientRect(),h=b.height-$('terrain').previousElementSibling.offsetHeight-parseFloat(getComputedStyle($('scene')).paddingBottom),w=Math.min(b.width-parseFloat(getComputedStyle($('scene')).paddingRight),h*LARGE/HAUTE);$('terrain').style.width=w+'px';$('terrain').style.height=w*HAUTE/LARGE+'px';e=w/LARGE;fond();habille()}
  function fond(){const i=charge(`plan${c.num}.webp`);if(!i.complete||!i.naturalWidth)return;if(plan.dataset.n!==String(c.num)){plan.src=i.src;plan.dataset.n=c.num}
    if(c.croise){const[o,r]=c.croise,k=Math.min(2,devicePixelRatio||1),g=pont.getContext('2d');pont.width=LARGE*e*k;pont.height=HAUTE*e*k;g.scale(e*k,e*k);const b=(j,s)=>{const q=mod(o+j,c.n);return[c.X[q]-Math.sin(c.A[q])*s,c.Y[q]+Math.cos(c.A[q])*s]};g.beginPath();for(let j=-r;j<=r;j++)g.lineTo(...b(j,-BORD-.55));for(let j=r;j>=-r;j--)g.lineTo(...b(j,BORD+.55));g.closePath();g.clip();g.drawImage(i,0,0,LARGE,HAUTE)}}
  /* un karting à ses couleurs, fabriqué à partir de karting.png : l'image de base, puis où sont la carrosserie, les jantes et la vitre, puis où coller la peinture. l : 0 = du dessus, 1 = de côté */
  let planche=null;const tampons=new Map(),KW=480,KH=360;function teinte(L,l){const n=cleLook(L)+l;let o=tampons.get(n);if(o||!images.complete||!images.naturalWidth)return o;if(tampons.size>40)tampons.clear();
    if(!planche){const t=toile(KW*2,KH*3),q=t.getContext('2d',{willReadFrequently:true});q.drawImage(images,0,0);planche=[0,1].map(x=>[0,1,2].map(y=>q.getImageData(x*KW,y*KH,KW,KH).data))}
    const[A,B,C]=planche[l],pe=toile(256,128),pg=pe.getContext('2d',{willReadFrequently:true});peins(pg,L,256);const D=pg.getImageData(0,0,256,128).data,rv=h=>{const q=parseInt(h.slice(1),16);return[q>>16,q>>8&255,q&255]},Q=[rv(COULEURS[L.t][0]),rv(JANTES[L.j][0]),rv(VITRES[L.v][0])];o=toile(KW,KH);const g=o.getContext('2d'),im=g.createImageData(KW,KH),d=im.data;
    for(let i=0;i<d.length;i+=4){const a=A[i+3];if(!a)continue;let r=A[i],v=A[i+1],b=A[i+2],m=0,k=-1;for(let j=0;j<3;j++)if(B[i+j]>m){m=B[i+j];k=j}if(m>90){let q=Q[k];if(C[i+2]>200){const p=((255-C[i+1])>>1)*256+C[i];q=[D[p*4],D[p*4+1],D[p*4+2]]}const w=m/255,f=(x,y)=>x*(1-w+w*Math.min(1,y/255*1.02+.02));r=f(r,q[0]);v=f(v,q[1]);b=f(b,q[2])}d[i]=r;d[i+1]=v;d[i+2]=b;d[i+3]=a}
    g.putImageData(im,0,0);tampons.set(n,o);return o}
  const GROS=1.75, pieces=[];/* sur le plan, les voitures sont dessinées un peu plus grandes pour bien les voir */
  function sprite(i){return pieces[i]??=(()=>{const f=(n,cl)=>{const x=document.createElement(n);x.className=cl;return x},o={ombre:f('i','ombre'),rond:f('i','rondJ'),img:toile(1,1),cle:'',haut:null};o.img.className='kart';return o})()}
  function habille(){for(const o of pieces)if(o)o.cle=''}
  function met2(i,look,x,y,a,h,haut,joueur,alpha){const o=sprite(i),k=cleLook(look)+e.toFixed(2)+joueur+alpha;if(o.haut!==haut){o.haut=haut;$(haut?'dessus':'voitures').append(o.ombre,o.rond,o.img)}
    if(o.cle!==k){const im=teinte(look,0);if(im){o.cle=k;const w=1.2*GROS*e,z=Math.min(2,devicePixelRatio||1);o.img.width=w*z;o.img.height=w*z*.75;o.img.style.width=w+'px';o.img.style.height=w*.75+'px';o.img.style.margin=`${-w*.375}px 0 0 ${-w/2}px`;const g=o.img.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,o.img.width,o.img.height);o.img.style.opacity=alpha;const ow=1.35*GROS*e,oh=.95*GROS*e;o.ombre.style.cssText=`width:${ow}px;height:${oh}px;margin:${-oh/2}px 0 0 ${-ow/2}px`;o.ombre.hidden=alpha<1;const r=2.5*e;o.rond.style.cssText=`width:${r}px;height:${r}px;margin:${-r/2}px 0 0 ${-r/2}px;border-color:${COULEURS[look.t][0]}`;o.rond.hidden=!joueur}}
    const X=x*e,Y=y*e,t=(a,b,q,s=1)=>`translate3d(${a.toFixed(1)}px,${b.toFixed(1)}px,0) rotate(${q.toFixed(3)}rad) scale(${s.toFixed(3)})`;o.img.style.transform=t(X,Y,a,1+h*.13);o.ombre.style.transform=t(X+(.1+h*.6)*e,Y+(.14+h*.8)*e,a);if(joueur)o.rond.style.transform=t(X,Y,0);o.vu=1}
  function dessine(){for(const o of pieces)if(o)o.vu=0;const pr=i=>{if(!c.croise)return false;const[o,r]=c.croise,k=mod(Math.round(i)-o+r,c.n);return k<=2*r};
    P.forEach((p,i)=>{if(mode&&p.id&&!vivant(p))return;met2(i,p.look,p.x,p.y,p.a,Math.max(0,p.z-auSol(c,p.i)),pr(p.i),p.id&&ph==='course'?1:0,1)});
    if(mode&&ph==='course'){const r=records[c.num],p=P[0],f=r&&p&&vivant(p)&&fantome(r,p);if(f)met2(6,r.l,f[0],f[1],f[2],0,false,0,.5)}
    pieces.forEach(o=>{if(o&&!o.vu&&o.haut!==null){o.img.remove();o.ombre.remove();o.rond.remove();o.haut=null}})}
  /* ---- chaque image : les voitures de l'ordi roulent ici ---- */
  let avant=T(),tTx=0;function image(){requestAnimationFrame(image);const t=T(),dt=Math.min(.25,(t-avant)/1000);avant=t;avance(dt);for(const p of P)if(!p.ia&&p.rel){p.s.avance(dt,c,t);for(const k of['x','y','z','a','d','vx','vy','air'])p[k]=p.s[k]}dessine();if(t-tTx>90){tTx=t;textes()}}
  function avance(dt){const s=ecoule();if(ph==='course'){const n=Math.ceil(attend());if(n!==compteVu){compteVu=n;if(n>0&&n<4)Son.compte();if(n===0)Son.depart();$('feux').hidden=n<-1||n>3;[...$('feux').children].forEach((f,i)=>f.className=n<=0?'vert':3-n>=i?'rouge':'')}if(attend()>0)return}
    else if(ph!=='salon')return;
    /* un portable muet : l'ordi conduit à sa place, et le portable reprend le volant là où est la voiture */
    if(ph==='course'&&!mode)for(const p of P)if(p.id&&!p.ia&&T()-p.recu>1800){p.ia=true;p.i=p.s.vu?p.s.i:p.i;Object.assign(p,{w:0,turbo:0,derive:0,z:auSol(c,p.i),air:false,vz:0});p.ver=k+'.'+(++p.reprise)}
    const N=Math.max(1,Math.round(dt*60)),h=dt/N,B=P.filter(p=>p.ia);if(!mode||ph==='salon')for(let i=0;i<N;i++){for(const p of B){const u=pilote(p,c,ph==='salon'?1:R[2],P,s);roule(p,u,h,c,p.t?.6:u.force);if(ph==='course'&&!p.t&&p.i>=REGLES.TOURS*c.n){p.t=arr(ecoule());arrive(p)}}for(const p of B)for(const q of P)if(p!==q)pousse(p,q)}
    if(ph==='course'&&!mode){const reste=P.some(p=>p.id&&!p.t&&de(p));if(!cloture&&(!reste||fin&&T()>fin||s>REGLES.MAX))cloture=T()+(reste?0:2600);if(cloture&&T()>=cloture)termine()}}
  /* ---- les textes ---- */
  const met=(i,t)=>{const x=typeof i==='string'?$(i):i;if(x.textContent!==t)x.textContent=t};let vueL='',tL=0;
  function textes(){let a='',b='',h='';if(ph==='salon'){const J=reseau?.joueurs||[],w=J.filter(j=>j.at||!look(j)).length;a=!J.length?'Prenez vos portables !':w?'Préparez vos kartings':'Tout le monde est prêt';b=!J.length?'De 1 à 6 joueurs':w?'':'Appuie sur « Lancer » sur ton portable'}
    if(ph==='course'){a=c.nom;const L=P.reduce((m,p)=>Math.max(m,Math.floor(p.i/c.n)+1),1);b=mode?(records[c.num]?`Record : ${temps(records[c.num].s)}`:'Pas encore de record'):`Course ${manche+1} sur 4, tour ${limite(L,1,REGLES.TOURS)}/${REGLES.TOURS}`;h=mode?(P[0]?.ct>=0?temps(P[0].ct+Math.min(.2,(T()-P[0].recu)/1000)):temps(0)):temps(ecoule());if(!mode&&fin&&P.some(p=>p.id&&!p.t&&de(p)))b=`Plus que ${Math.max(0,Math.ceil((fin-T())/1000))} secondes`}
    if(ph==='resultat'){a='Résultat : '+c.nom.toLowerCase();b=manche<3?`Prochaine course : ${CIRCUITS[manche+1].nom.toLowerCase()}. Appuie sur ton portable`:'Appuie sur ton portable pour voir le podium'}if(ph==='podium'){a=COULEURS[tableau[0].look.t][1]+' gagne le tournoi !';b='Appuie sur ton portable pour rejouer'}
    met('gros',a);met('petit',b);met('horloge',h);if(ph==='course'&&T()-tL>250){tL=T();liste()}}
  const nom=l=>COULEURS[l.t][1], vignette=(l,w=120)=>{const x=toile(w*2,w*1.5),i=teinte(l,1),g=x.getContext('2d');g.imageSmoothingQuality='high';if(i)g.drawImage(i,0,0,x.width,x.height);return x};
  function liste(){if(!reseau)return;let L;if(ph==='salon')L=reseau.joueurs.map(j=>({l:j.look,b:j.at||!look(j)?'Se prépare':'Prêt',j:1}));else if(ph==='course'&&mode)L=P.map(p=>({l:p.look,b:p.best?temps(p.best):'Premier tour',s:p.laps?`Dernier : ${temps(p.dt[1])}`:'',j:1}));else L=(ph==='course'?ordre():tableau).map((p,i)=>({l:p.look,n:i+1,b:ph==='course'?(p.t?temps(p.t):p.id?(p.ia?'Déconnecté':'Joueur'):'Ordi'):p.pts+' points',j:!!p.id}));
    const q=JSON.stringify([ph,L,!!images.naturalWidth]);if(q===vueL)return;vueL=q;$('liste').replaceChildren(...L.map(o=>{const li=document.createElement('li');if(o.j)li.className='joueur';if(o.l){li.style.setProperty('--c',COULEURS[o.l.t][0]);li.append(...(o.n?[Object.assign(document.createElement('i'),{textContent:o.n})]:[]),vignette(o.l))}const d=document.createElement('div');d.append(Object.assign(document.createElement('b'),{textContent:o.l?nom(o.l):'Nouveau'}),Object.assign(document.createElement('span'),{textContent:o.s?`${o.b}. ${o.s}`:o.b}));li.append(d);return li}))}
  /* le grand tableau, sur le plan : le résultat d'une course, ou le podium */
  function montre(podium){const L=podium?tableau:P.slice().sort((a,b)=>a.rang-b.rang),t=document.createElement('table'),box=$('tableau');box.className=podium?'podium':'';const el=(n,x,cl)=>Object.assign(document.createElement(n),{textContent:x,className:cl||''});
    if(podium){const d=document.createElement('div');d.className='marches';for(const i of[1,0,2]){const p=L[i],m=document.createElement('div');m.style.setProperty('--c',COULEURS[p.look.t][0]);m.className='m'+(i+1);m.append(vignette(p.look,260),el('b',nom(p.look)),el('span',p.pts+' points'),el('i',rangTexte(i+1)));d.append(m)}box.replaceChildren(d);return}
    for(const p of L){const r=t.insertRow();r.style.setProperty('--c',COULEURS[p.look.t][0]);if(p.id)r.className='joueur';r.insertCell().textContent=rangTexte(p.rang);r.insertCell().append(vignette(p.look,96));const n=r.insertCell();n.append(el('b',nom(p.look)),el('span',p.id?'Joueur':'Ordi'));r.insertCell().textContent=p.t?temps(p.t):'Pas arrivé';r.insertCell().textContent='+'+p.gain;r.insertCell().textContent=p.pts+(p.pts>1?' pts':' pt')}box.replaceChildren(t)}
  /* ---- les boutons ---- */
  const groupe=(id,noms,n)=>{const B=noms.map((x,i)=>{const b=document.createElement('button');b.textContent=x;b.addEventListener('click',()=>agit(n,i));$(id).append(b);return b});return B},bm=groupe('modes',['Tournoi','Chrono solo'],'mode'),bc=groupe('circuits',CIRCUITS.map(q=>q.nom.replace(/^L[ea] /,'').replace(/^./,l=>l.toUpperCase())),'circuit'),bn=groupe('niveaux',NIVEAUX.map(q=>q[0]),'niveau');
  function boutons(){[[bm,0],[bc,1],[bn,2]].forEach(([B,i])=>B.forEach((b,j)=>b.setAttribute('aria-pressed',j===R[i])));$('circuits').hidden=!R[0];$('niveaux').hidden=!!R[0]}
  $('stop').addEventListener('click',()=>agit('quitter'));$('plein').addEventListener('click',()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})});document.addEventListener('fullscreenchange',()=>met('plein',document.fullscreenElement?'Quitter le plein écran':'Plein écran'));
  const son=$('son'),majSon=()=>{son.textContent=!Son.pret()?'Activer le son':Son.muet?'Remettre le son':'Couper le son'};son.addEventListener('click',()=>{if(son.textContent!=='Activer le son')Son.muet=!Son.muet;majSon()});Son.quandChange(majSon);
  const dessineQR=n=>{const l=$('lien');if(l.dataset.code!==n){const q=qrcode(0,'M');q.addData(location.origin+location.pathname+'?c='+n);q.make();const m=q.getModuleCount(),x=$('qr');x.width=x.height=m*8;const h=x.getContext('2d');h.fillStyle='#fff';h.fillRect(0,0,m*8,m*8);h.fillStyle='#1c1d21';for(let i=0;i<m;i++)for(let j=0;j<m;j++)if(q.isDark(i,j))h.fillRect(j*8,i*8,8,8);l.dataset.code=n;met('code',n.toUpperCase())}l.hidden=ph!=='salon'};
  boutons();demo();va('salon');mesure();addEventListener('resize',mesure);
  if(typeof Peer==='undefined')signale('La connexion aux portables ne charge pas');else reseau=ouvreEcran(dessineQR,jeu);
  liste();image();
  /* pour les essais automatiques */
  window.HOTE={get ph(){return ph},get P(){return P},get c(){return c},get reseau(){return reseau},get records(){return records},get manche(){return manche},R,agit,avance,termine,ordre,teinte}}
