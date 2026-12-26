/* LA SCÈNE, la même sur l'ordinateur et les portables. Aucune 3D et rien de plein écran à redessiner :
   l'eau est une image fixe, et seuls les petits morceaux qui bougent sont redessinés. Très léger, même sans carte graphique.
   creeScene(boite, {petit, marge}) : petit = pour portable, moins de vagues. */
const TB=REGLES.TB, PENTE=.742, ANGLES=64;
function creeScene(boite,{petit=false,haut=0,bas=0}={}){
  const el=(cl,par=calque)=>{const e=document.createElement('i');e.className=cl;par.append(e);return e};
  boite.classList.add('eau');const calque=document.createElement('div');calque.className='calque';boite.append(calque);
  let W=0,H=0,s=30,ox=0,oy=0;const flotte=new Map(),suivis=[];
  const px=(x,z,y=0)=>[ox+x*s,oy+z*s*PENTE-y*s*.67], monde=(X,Y)=>[(X-ox)/s,(Y-oy)/s/PENTE];
  /* les mini-vagues : quelques traits blancs qui apparaissent et s'effacent */
  for(let i=0;i<(petit?9:16);i++){const v=el('vaguelette');v.style.left=(i*61.8+7)%100+'%';v.style.top=(i*75.5+9)%96+'%';v.style.animationDelay=-i*.83+'s'}
  function mesure(){const w=boite.clientWidth,g=boite.clientHeight;if(!w||(w===W&&g===H))return;W=w;H=g;const h=H-haut-bas;s=Math.min(W/(REGLES.L+.4),h/(REGLES.H*PENTE+.9));ox=W/2;oy=haut+h/2+.25*s;for(const b of flotte.values()){b.taille();b.dessine()}for(const f of suivis)f()}
  new ResizeObserver(mesure).observe(boite);mesure();
  const anime=(e,k,o)=>{const a=e.animate(k,{fill:'both',...o});return a.finished.catch(()=>{})}, jetable=(cl,k,o)=>{const e=el(cl);e.style.zIndex=o.z||900;delete o.z;anime(e,k,o).then(()=>e.remove());return e};
  /* un bateau : une image parmi 64 angles */
  function bateau(c,look){let b=flotte.get(c);if(b){if(look)b.habille(look);return b}const e=el('bateau'),im=toile(CASE),g=im.getContext('2d');im.className='coque';e.append(im);let p=null,cl='';
    b={e,c,habille(l){const k=cleLook(l);if(k===cl)return b;cl=k;const q=p=peinture(l);b._i=-1;q.quand.then(()=>{if(q===p){b._i=-1;b.dessine()}});return b},x:0,z:0,a:0,roul:0,_i:-1,taille(){const t=Math.round(3.8*s*TB);e.style.width=e.style.height=t+'px';b.t=t},
      dessine(){const i=((Math.round(b.a/(2*Math.PI)*ANGLES)%ANGLES)+ANGLES)%ANGLES,[X,Y]=px(b.x,b.z,.6*TB);if(i!==b._i&&p?.montre(g,i))b._i=i;
        e.style.transform=`translate(${(X-b.t/2).toFixed(1)}px,${(Y-b.t/2).toFixed(1)}px) rotate(${(b.roul*30).toFixed(1)}deg)`;const zi=100+Math.round(b.z*10);if(zi!==b._z){b._z=zi;e.style.zIndex=zi}},
      pose(x,z,a){b.x=x;b.z=z;b.a=a;b.dessine();return b},arrive(){anime(im,[{transform:'scale(0)'},{transform:'scale(1.12)',offset:.7},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});rond(b.x,b.z);return b},part(){e.remove();flotte.delete(c)}};
    flotte.set(c,b);b.taille();if(look)b.habille(look);return b}
  const place=(x,z,y=0)=>{const[X,Y]=px(x,z,y);return`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) `};
  /* l'écume : des ronds blancs qui grandissent puis fondent */
  function mousse(x,z,vx=0,vz=0,r=.17,d=900){r*=TB;vx*=TB;vz*=TB;const t=2*r*s/20,p=place(x,z),q=place(x+vx,z+vz);jetable('mousse',[{transform:p+'scale(0)'},{transform:place(x+vx*.4,z+vz*.4)+`scale(${t})`,offset:.35},{transform:q+'scale(0)'}],{duration:d,z:90})}
  const rond=(x,z,n=10,f=1.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283;mousse(x+Math.sin(a)*.8*TB,z+Math.cos(a)*.8*TB,Math.sin(a)*f*.6,Math.cos(a)*f*.6,.2,700)}};
  const sillage=b=>{const sx=Math.sin(b.a),sz=Math.cos(b.a);for(const q of[-1,1])mousse(b.x-sx*.75+sz*q*.2,b.z-sz*.75-sx*q*.2,sz*q*.5,-sx*q*.5,.19,900)};
  /* LES TIRS, à la couleur du bateau (k) et à la grosseur du boulet (G, en cases) */
  const peins=(e,k)=>{e.style.setProperty('--k',k);return e}, onde=(x,z,k,t,d=520)=>peins(jetable('onde',[{transform:place(x,z)+'scale(.1)',opacity:1},{transform:place(x,z)+`scale(${t*s/30})`,opacity:0}],{duration:d,easing:'ease-out',z:91}),k);
  /* la flamme et la fumée au bout du canon */
  function flamme(x,z,a,k,G){const f=.8+G,q=Math.atan2(Math.cos(a)*PENTE,Math.sin(a)),p=place(x,z,.35)+`rotate(${q}rad) `;peins(jetable('flamme',[{transform:p+'scale(.2)'},{transform:p+`scale(${f*s/36})`,offset:.3},{transform:p+`scale(${f*s/30},.05)`,opacity:.2}],{duration:260,z:939}),k);
    for(let i=0;i<6;i++){const b=i*1.05,l=.5+i*.16;peins(jetable('fumee',[{transform:place(x,z,.4)+'scale(.2)',opacity:.95},{transform:place(x+Math.sin(a)*l+Math.sin(b)*.4,z+Math.cos(a)*l+Math.cos(b)*.35,.7+i*.1)+`scale(${(.6+G)*s/30})`,opacity:0}],{duration:520+i*70}),k)}}
  function gerbe(x,z,k,G){const f=.75+G*1.4;for(let i=0;i<10;i++){const a=i/10*6.283,r=(.4+.3*(i%3)/2)*f,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,h=(.8+(i%3)*.4)*f;peins(jetable(i%3?'goutte':'goutte teinte',[{transform:place(x,z)+'scale(.4)',easing:'ease-out'},{transform:place((x+X)/2,(z+Z)/2,h)+`scale(${f*s/44})`,easing:'ease-in'},{transform:place(X,Z)+'scale(.3)'}],{duration:620+i*20}),k)}onde(x,z,k,1.1*f,650);rond(x,z,8,1.2)}
  /* touché : une étoile, une onde et des éclats de couleur */
  function boum(x,z,k,G){const f=.85+G*.5,p=place(x,z,.45);peins(jetable('paf',[{transform:p+'scale(0) rotate(-25deg)'},{transform:p+`scale(${f*s/38}) rotate(8deg)`,offset:.22},{transform:p+`scale(${f*s/44}) rotate(0deg)`,offset:.7,opacity:1},{transform:p+`scale(${f*s/34}) rotate(4deg)`,opacity:0}],{duration:800,z:950}),k);onde(x,z,k,2*f);
    for(let i=0;i<12;i++){const a=i/12*6.283+.2,r=(1.1+.5*(i%3))*f,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,t=(i%2?540:-420);peins(jetable('eclat'+(i%3?'':' clair'),[{transform:p+'scale(.5)',easing:'ease-out'},{transform:place((x+X)/2,(z+Z)/2,1.3+(i%4)*.25)+`rotate(${t/2}deg) scale(${s/40})`,easing:'ease-in'},{transform:place(X,Z)+`rotate(${t}deg) scale(${s/60})`}],{duration:760+i*25,z:952}),k)}}
  /* le boulet brille, rebondit sur l'eau comme un galet et laisse une traînée de bulles colorées */
  function boulet(b,L,k,G){const sx=Math.sin(b.a),sz=Math.cos(b.a),d0=.8,d=Math.max(.05,L-d0),n=Math.max(1,Math.round(d/2.4)),D=Math.max(90,d/REGLES.VITESSE*1000),K=[],ou=u=>{const q=d0+d*u,h=Math.abs(Math.sin(u*n*Math.PI))*.55*(1-u*.4)+.35*(1-u);return[b.x+sx*q,b.z+sz*q,h+.1+G*.4]};
    for(let i=0;i<=n*8;i++)K.push({transform:place(...ou(i/(n*8)))+`scale(${2*G*s/20})`});flamme(b.x+sx*.85,b.z+sz*.85,b.a,k,G);
    const T=Math.min(22,Math.max(3,Math.round(d*1.6)));for(let i=0;i<T;i++){const u=(i+.3)/T,p=place(...ou(u));peins(jetable('trainee',[{transform:p+'scale(0)',opacity:0,offset:0},{transform:p+`scale(${1.9*G*s/20})`,opacity:.85,offset:.08},{transform:p+'scale(0)',opacity:.5}],{duration:480,delay:D*u,easing:'ease-out',z:938}),k)}
    for(let i=1;i<n;i++)setTimeout(()=>{const p=ou(i/n);onde(p[0],p[1],k,.6+G);rond(p[0],p[1],5,.7)},D*i/n);peins(jetable('boulet',K,{duration:D,z:940}),k);return D}
  /* place les bateaux là où ils étaient, avec leurs cœurs : l = [{c,x,z,a,v,look}] */
  function installe(l){vide();for(const j of l){bateau(j.c,j.look).pose(j.x,j.z,j.a);vies(j.c,j.v).hidden=false}}
  /* le chemin d'un bateau, de d à f : il part droit devant, prend un virage, puis dérape pour finir dans la direction de son tir. u va de 0 à 1 */
  function trajet(d,f){const dx=f.x-d.x,dz=f.z-d.z,L=Math.hypot(dx,dz),tour=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),doux=u=>u<.5?2*u*u:1-(2-2*u)**2/2;
    if(L<1.6){/* presque sur place : un tour complet en dérapage */const e=tour(d.a,f.a),s=e<0?-1:1;return u=>{const w=doux(u),a=d.a+(e+s*6.283)*w,r=.9*Math.sin(Math.PI*w);return[...dansEau(d.x+dx*w+Math.sin(a+s*1.57)*r,d.z+dz*w+Math.cos(a+s*1.57)*r),a]}}
    const cap=Math.atan2(dx,dz),s=tour(cap,f.a)<0?-1:1,m0=[Math.sin(d.a)*L*.9,Math.cos(d.a)*L*.9],m1=[Math.sin(cap-s*.75)*L,Math.cos(cap-s*.75)*L];let av=d.a;
    const pt=w=>{const a=w*w,b=a*w;return[(2*b-3*a+1)*d.x+(b-2*a+w)*m0[0]+(3*a-2*b)*f.x+(b-a)*m1[0],(2*b-3*a+1)*d.z+(b-2*a+w)*m0[1]+(3*a-2*b)*f.z+(b-a)*m1[1]]};
    return u=>{const w=doux(u),p=pt(w),q=pt(Math.min(1,w+.01)),r=pt(Math.max(0,w-.01)),h=Math.atan2(q[0]-r[0],q[1]-r[1]),k=limite((u-.52)/.48,0,1),z=k-1,o=k?1+2.2*z*z*z+1.2*z*z:0;av+=tour(av,h);return[...dansEau(...p),av+tour(av,f.a)*o]}}
  function navigue(l,ms){const g=jeton,t0=performance.now(),R=l.map(j=>({b:bateau(j.c),f:trajet(j.dep,j),q:0,x:j.dep.x,z:j.dep.z,a:j.dep.a}));for(const j of l)vies(j.c,j.v).hidden=true;let av=t0;
    (function image(){if(g!==jeton)return;const n=performance.now(),u=Math.min(1,(n-t0)/ms),dt=Math.max(.008,(n-av)/1000);av=n;
      for(const r of R){const[x,z,a]=r.f(u),d=Math.hypot(x-r.x,z-r.z),w=(a-r.a)/dt;r.b.roul+=(limite(-w*.045,-.35,.35)-r.b.roul)*Math.min(1,dt*9);if(u===1)r.b.roul=0;r.b.pose(x,z,a);r.q+=d*1.7+Math.abs(a-r.a)*.9;
        if(r.q>1){r.q=0;sillage(r.b);if(u>.5)mousse(x-(x-r.x)*3,z-(z-r.z)*3,0,0,.3,800)}r.x=x;r.z=z;r.a=a}
      if(u<1)requestAnimationFrame(image);else for(const j of l){rond(j.x,j.z,8,1.3);vies(j.c,j.v).hidden=false}})()}
  /* la révélation : 3, 2, 1, tout le monde navigue vers sa cachette en même temps, puis les canons tirent.
     l = bateaux {c,x,z,a,v,look,dep (d'où il part)}, tirs = calculeTirs(l, rayon). Dure REGLES.FIN_TIR. touche(c) est appelé à chaque impact */
  function revele(l,tirs,rayon,touche=()=>{}){installe(l.map(j=>({...j,...j.dep})));const coups={},C=REGLES.COMPTE,v0=jeton;
    [3,2,1].forEach((n,i)=>setTimeout(()=>{if(v0!==jeton)return;const p=`translate(${W/2}px,${H/2}px) translate(-50%,-50%) `;jetable('compte',[{transform:p+'scale(.3)',opacity:0},{transform:p+'scale(1.12)',opacity:1,offset:.25},{transform:p+'scale(1)',opacity:1,offset:.75},{transform:p+'scale(.8)',opacity:0}],{duration:C,z:980}).textContent=n},i*C));
    setTimeout(()=>v0===jeton&&navigue(l,REGLES.TRAJET),3*C);
    const g=jeton;setTimeout(()=>{if(g!==jeton)return;for(const t of tirs){const j=l.find(k=>k.c===t.c),b=flotte.get(t.c);if(!j||!b)continue;const k=COULEURS[j.look.t][0],G=grosseur(rayon),D=boulet(j,t.L,k,G),sx=Math.sin(j.a),sz=Math.cos(j.a);anime(b.e.firstChild,[{transform:'none'},{transform:`translate(${-sx*.17*s}px,${-sz*.13*s}px)`,offset:.2},{transform:'none'}],{duration:320});
      setTimeout(()=>{if(g!==jeton)return;const o=l.find(k=>k.c===t.cible);if(!o){gerbe(j.x+sx*t.L,j.z+sz*t.L,k,G);return}
        boum((j.x+sx*t.L+o.x)/2,(j.z+sz*t.L+o.z)/2,k,G);const n=coups[o.c]=(coups[o.c]||0)+1,cb=flotte.get(o.c);touche(o.c);vies(o.c,Math.max(0,o.v-n),true);
        if(cb)anime(cb.e.firstChild,[0,-9,8,-6,4,0].map(a=>({transform:`rotate(${a}deg)`})),{duration:520})},D)}},REGLES.TIR);
    setTimeout(()=>{if(g!==jeton)return;for(const j of l)if((coups[j.c]||0)>=j.v){const b=flotte.get(j.c);if(!b)continue;rond(j.x,j.z,12,1.5);anime(b.e.firstChild,[{transform:'none',opacity:1},{transform:`translateY(${.2*s}px) rotate(18deg)`,opacity:1,offset:.4},{transform:`translateY(${.7*s}px) rotate(34deg) scale(.7)`,opacity:0}],{duration:1300,easing:'ease-in'});const c=coeurs.get(j.c);if(c)c.hidden=true;setTimeout(()=>g===jeton&&rond(j.x,j.z,8,.8),1000)}},REGLES.TIR+1900)}
  /* les cœurs sous un bateau */
  const coeurs=new Map();function vies(c,n,bouge){const b=flotte.get(c);let e=coeurs.get(c);if(!e){e=el('vies');e.hidden=true;coeurs.set(c,e)}e.replaceChildren(...Array.from({length:REGLES.VIES},(_,i)=>{const h=document.createElement('b');h.className=i<n?'':'perdu';return h}));const p=place(b.x,b.z,-.95)+'translate(-50%,0) ';e.style.transform=p;if(bouge)anime(e,[1,1.5,1].map(q=>({transform:p+`scale(${q})`})),{duration:350});return e}
  let jeton=0;function vide(){jeton++;for(const b of[...flotte.values()])b.part();for(const e of coeurs.values())e.remove();coeurs.clear()}
  return{el,px,monde,mesure,bateau,flotte,mousse,rond,sillage,installe,revele,vide,jetable,suivis,get s(){return s}}}
/* le petit décompte : un rond qui se vide, rouge à la fin */
function rebours(e,s,total){s=Math.max(0,s);if(e.dataset.s===s+'/'+total)return;e.dataset.s=s+'/'+total;e.textContent=s;e.style.setProperty('--p',s/total*100+'%');e.classList.toggle('presse',s<=5)}
