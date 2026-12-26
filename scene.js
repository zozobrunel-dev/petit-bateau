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
    b={e,c,habille(l){const k=cleLook(l);if(k===cl)return b;cl=k;e.classList.toggle('spectre',l.f===FANTOME);const q=p=peinture(l);b._i=-1;q.quand.then(()=>{if(q===p){b._i=-1;b.dessine();setTimeout(()=>q===p&&q.chauffe(),700)}});return b},x:0,z:0,a:0,roul:0,_i:-1,grand(v){b.g=v;b.taille();return b},taille(){const t=Math.round(3.8*s*TB*ECHELLE*(b.g||1));e.style.width=e.style.height=t+'px';b.t=t},
      dessine(){/* entre deux images, on tourne un peu la plus proche : le virage est lisse */const t0=b.a/(2*Math.PI)*ANGLES,r0=Math.round(t0),i=((r0%ANGLES)+ANGLES)%ANGLES,reste=-(t0-r0)*360/ANGLES*.85,[X,Y]=px(b.x,b.z,.6*TB*ECHELLE);if(i!==b._i&&p?.montre(g,i))b._i=i;
        e.style.transform=`translate(${(X-b.t/2).toFixed(1)}px,${(Y-b.t/2).toFixed(1)}px) rotate(${(b.roul*30+reste).toFixed(1)}deg)`;const zi=100+Math.round(b.z*10);if(zi!==b._z){b._z=zi;e.style.zIndex=zi}},
      pose(x,z,a){b.x=x;b.z=z;b.a=a;b.dessine();return b},arrive(){anime(im,[{transform:'scale(0)'},{transform:'scale(1.12)',offset:.7},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});rond(b.x,b.z);return b},part(){e.remove();flotte.delete(c)}};
    flotte.set(c,b);b.taille();if(look)b.habille(look);return b}
  const place=(x,z,y=0)=>{const[X,Y]=px(x,z,y);return`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) `};
  /* si l'ordinateur a du mal à suivre, on enlève des petits détails pour garder un jeu fluide */
  let leger=false,lent=0;const cadence=dt=>{lent=lent*.97+Math.min(dt,.1)*.03;if(!leger&&lent>.0245){leger=true;boite.classList.add('leger')}};
  /* l'écume : des ronds blancs qui grandissent puis fondent */
  function mousse(x,z,vx=0,vz=0,r=.17,d=900){if(leger&&Math.random()<.5)return;const F=TB*Math.min(1.7,ECHELLE);r*=F;vx*=F;vz*=F;const t=2*r*s/20,p=place(x,z),q=place(x+vx,z+vz);jetable('mousse',[{transform:p+'scale(0)'},{transform:place(x+vx*.4,z+vz*.4)+`scale(${t})`,offset:.35},{transform:q+'scale(0)'}],{duration:d,z:90})}
  const rond=(x,z,n=10,f=1.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283;mousse(x+Math.sin(a)*.8*TB*ECHELLE,z+Math.cos(a)*.8*TB*ECHELLE,Math.sin(a)*f*.6,Math.cos(a)*f*.6,.2,700)}};
  const sillage=b=>{const sx=Math.sin(b.a),sz=Math.cos(b.a);for(const q of[-1,1])mousse(b.x-sx*.75*ECHELLE+sz*q*.2,b.z-sz*.75*ECHELLE-sx*q*.2,sz*q*.5,-sx*q*.5,.19,900)};
  /* LES TIRS, à la couleur du bateau (k) et à la grosseur du boulet (G, en cases) */
  const peins=(e,k)=>{e.style.setProperty('--k',k);return e}, onde=(x,z,k,t,d=520)=>peins(jetable('onde',[{transform:place(x,z)+'scale(.1)',opacity:1},{transform:place(x,z)+`scale(${t*s/30})`,opacity:0}],{duration:d,easing:'ease-out',z:91}),k);
  /* la flamme et la fumée au bout du canon */
  function flamme(x,z,a,k,G){const f=.8+G,q=Math.atan2(Math.cos(a)*PENTE,Math.sin(a)),p=place(x,z,.35)+`rotate(${q}rad) `;peins(jetable('flamme',[{transform:p+'scale(.2)'},{transform:p+`scale(${f*s/36})`,offset:.3},{transform:p+`scale(${f*s/30},.05)`,opacity:.2}],{duration:260,z:939}),k);
    for(let i=0;i<6;i++){const b=i*1.05,l=.5+i*.16;peins(jetable('fumee',[{transform:place(x,z,.4)+'scale(.2)',opacity:.95},{transform:place(x+Math.sin(a)*l+Math.sin(b)*.4,z+Math.cos(a)*l+Math.cos(b)*.35,.7+i*.1)+`scale(${(.6+G)*s/30})`,opacity:0}],{duration:520+i*70}),k)}}
  function gerbe(x,z,k,G){const f=.75+G*1.4;for(let i=0;i<10;i++){const a=i/10*6.283,r=(.4+.3*(i%3)/2)*f,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,h=(.8+(i%3)*.4)*f;peins(jetable(i%3?'goutte':'goutte teinte',[{transform:place(x,z)+'scale(.4)',easing:'ease-out'},{transform:place((x+X)/2,(z+Z)/2,h)+`scale(${f*s/44})`,easing:'ease-in'},{transform:place(X,Z)+'scale(.3)'}],{duration:620+i*20}),k)}onde(x,z,k,1.1*f,650);rond(x,z,8,1.2)}
  /* touché : une étoile, une onde et des éclats de couleur */
  function boum(x,z,k,G){const f=.85+G*.5,p=place(x,z,.45);peins(jetable('paf',[{transform:p+'scale(0) rotate(-25deg)'},{transform:p+`scale(${f*s/38}) rotate(8deg)`,offset:.22},{transform:p+`scale(${f*s/44}) rotate(0deg)`,offset:.7,opacity:1},{transform:p+`scale(${f*s/34}) rotate(4deg)`,opacity:0}],{duration:800,z:950}),k);onde(x,z,k,2*f);
    for(let i=0;i<12;i++){const a=i/12*6.283+.2,r=(1.1+.5*(i%3))*f,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,t=(i%2?540:-420);peins(jetable('eclat'+(i%3?'':' clair'),[{transform:p+'scale(.5)',easing:'ease-out'},{transform:place((x+X)/2,(z+Z)/2,1.3+(i%4)*.25)+`rotate(${t/2}deg) scale(${s/40})`,easing:'ease-in'},{transform:place(X,Z)+`rotate(${t}deg) scale(${s/60})`}],{duration:760+i*25,z:952}),k)}}
  /* le boulet brille, saute sur l'eau comme un galet et laisse une traînée de bulles colorées. t = un tir de calculeTirs : il suit t.pts, rebonds compris */
  function boulet(b,t,k){const G=t.G,d0=.7*ECHELLE,d=Math.max(.05,t.L-d0),n=Math.max(1,Math.round(d/2.4)),D=Math.max(90,d/REGLES.VITESSE*1000),K=[],[A,B]=t.pts,l0=Math.hypot(B[0]-A[0],B[1]-A[1])||1,sx=(B[0]-A[0])/l0,sz=(B[1]-A[1])/l0;
    const sol=q=>{for(let i=1;i<t.pts.length;i++){const[a,b]=[t.pts[i-1],t.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(q<=L||i===t.pts.length-1){const u=q/L;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}q-=L}}, ou=u=>[...sol(d0+d*u),Math.abs(Math.sin(u*n*Math.PI))*.55*(1-u*.4)+.35*(1-u)+.1+G*.4];
    for(let i=0,m=Math.max(n*8,24);i<=m;i++)K.push({transform:place(...ou(i/m))+`scale(${2*G*s/20})`});flamme(b.x+sx*d0,b.z+sz*d0,Math.atan2(sx,sz),k,G+.1);
    const T=Math.min(26,Math.max(3,Math.round(d*2)));for(let i=0;i<T;i++){const u=(i+.3)/T,p=place(...ou(u));peins(jetable('trainee',[{transform:p+'scale(0)',opacity:0,offset:0},{transform:p+`scale(${2.2*G*s/20})`,opacity:.85,offset:.08},{transform:p+'scale(0)',opacity:.5}],{duration:480,delay:D*u,easing:'ease-out',z:938}),k)}
    const g=jeton;for(let i=1;i<n;i++)setTimeout(()=>{if(g!==jeton)return;const p=ou(i/n);onde(p[0],p[1],k,.6+G);rond(p[0],p[1],5,.7)},D*i/n);
    if(t.pts.length>2)setTimeout(()=>{if(g!==jeton)return;const p=t.pts[1];onde(p[0],p[1],'#fff',1.6);onde(p[0],p[1],k,1.1);Son.rebond()},Math.max(0,l0-d0)/REGLES.VITESSE*1000);
    peins(jetable('boulet',K,{duration:D,z:940}),k);return D}
  /* la bombe d'un fantôme : elle tombe du ciel, son ombre grandit, et elle explose sur un tout petit endroit */
  function bombe(b,k){const D=REGLES.CHUTE,f=b.R*s/22;peins(jetable('ombre',[{transform:place(b.x,b.z)+'scale(.2)',opacity:.2},{transform:place(b.x,b.z)+`scale(${f})`,opacity:.75}],{duration:D,z:92}),k);
    jetable('bombe',[{transform:place(b.x,b.z,7)+`rotate(-30deg) scale(${s/42})`,easing:'ease-in'},{transform:place(b.x,b.z,.3)+`rotate(20deg) scale(${s/42*(b.R/REGLES.BOMBE)})`}],{duration:D,z:945});Son.chute();
    const g=jeton;setTimeout(()=>{if(g!==jeton)return;boum(b.x,b.z,k,b.R-.4);onde(b.x,b.z,'#fff',b.R*1.2,700);b.touches.length||gerbe(b.x,b.z,k,.3)},D);return D}
  /* la torpille : elle plonge sous l'eau, passe sous les bateaux, et une gerbe géante jaillit là où elle remonte. t = une zone de calculeTorpilles */
  function torpille(b,t,k){const dx=t.x-b.x,dz=t.z-b.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,D=t.D,q=Math.atan2(uz*PENTE,ux),x0=b.x+ux*.8,z0=b.z+uz*.8,g=jeton,p=(u,y,f)=>place(x0+(t.x-x0)*u,z0+(t.z-z0)*u,y)+`rotate(${q}rad) scale(${f*s/40})`;
    if(!t.suite){gerbe(x0,z0,k,.05);peins(jetable('torpille',[{transform:p(0,.35,1.05),opacity:1,easing:'ease-out'},{transform:p(.12,-.1,1),opacity:.95,offset:.14},{transform:p(.45,-1.1,.6),opacity:.3,offset:.5},{transform:p(.8,-.7,.75),opacity:.45,offset:.82},{transform:p(1,0,1.1),opacity:1}],{duration:D,z:94}),k);
      const n=Math.min(20,Math.round(L*1.7));for(let i=0;i<n;i++){const u=(i+.5)/n;jetable('bulle',[{transform:p(u,-.5,.2),opacity:0},{transform:p(u,-.2,.55),opacity:.85,offset:.3},{transform:p(u,.1,.75),opacity:0}],{duration:800,delay:D*u,z:93})}}
    peins(jetable('ombre',[{transform:place(t.x,t.z)+'scale(.1)',opacity:0},{transform:place(t.x,t.z)+`scale(${t.R*s/22})`,opacity:.6}],{duration:D*.4,delay:D*.6,z:92}),k);
    setTimeout(()=>{if(g!==jeton)return;Son.geyser();const G=place(t.x,t.z);peins(jetable('geyser',[{transform:G+'scale(.3,0)',opacity:1},{transform:G+`scale(${t.R*s/34},${s/34*1.25})`,opacity:1,offset:.3,easing:'ease-in'},{transform:G+`scale(${t.R*s/26},${s/34*.1})`,opacity:.3}],{duration:850,z:947}),k);boum(t.x,t.z,k,t.R*.55);onde(t.x,t.z,'#fff',t.R*1.7,800);onde(t.x,t.z,k,t.R*1.2,600);gerbe(t.x,t.z,k,.55)},D);return D}
  /* ce qui flotte : la caisse au trésor et le tonneau. l = [[type, x, z]] avec type 0 = caisse, 1 = tonneau */
  let choses=[];function objets(l){const k=JSON.stringify(l);if(k===objets.k&&choses.length===l.length)return;objets.k=k;for(const e of choses)e.remove();choses=l.map(([t,x,z])=>{const e=el('objet'),i=el('image',e);i.style.backgroundPositionX=t?'100%':'0';e.pose=()=>{const n=s*(t?2.1*ECHELLE:1.55),[X,Y]=px(x,z,.25);e.style.width=e.style.height=n+'px';e.style.transform=`translate(${X-n/2}px,${Y-n/2}px)`;e.style.zIndex=100+Math.round(z*10)};e.pose();e.x=x;e.z=z;e.t=t;return e})}
  suivis.push(()=>choses.forEach(e=>e.pose()));
  const enleve=(t,x)=>choses=choses.filter(e=>{const oui=e.t===t&&Math.abs(e.x-x)<.01;if(oui)e.remove();return!oui});
  function tresor(x,z,k){enleve(0,x);objets.k='';Son.tresor();onde(x,z,'#ffc629',1.8,700);for(let i=0;i<14;i++){const a=i/14*6.283,r=.8+(i%3)*.4,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;peins(jetable('piece',[{transform:place(x,z,.4)+'scale(.4)',easing:'ease-out'},{transform:place((x+X)/2,(z+Z)/2,2+(i%4)*.3)+`scale(${s/40})`,easing:'ease-in'},{transform:place(X,Z)+'scale(.4)'}],{duration:800+i*20,z:952}),k)}}
  function grandBoum(t){enleve(1,t.x);objets.k='';Son.explosion();jetable('eclair',[{transform:place(t.x,t.z,.4)+'scale(.2)',opacity:1},{transform:place(t.x,t.z,.4)+`scale(${t.R*s/12})`,opacity:.9,offset:.35},{transform:place(t.x,t.z,.4)+`scale(${t.R*s/9})`,opacity:0}],{duration:420,z:953});boum(t.x,t.z,'#ff5a2a',t.R);onde(t.x,t.z,'#fff',t.R*1.6,800);onde(t.x,t.z,'#ff8a1f',t.R*1.1,600);for(let i=0;i<5;i++)setTimeout(()=>boum(t.x+Math.sin(i*1.257)*t.R*.65,t.z+Math.cos(i*1.257)*t.R*.65,i%2?'#ffb020':'#ff5a2a',.2),90+i*70)}
  /* le brouillard cache toute la mer sur l'ordinateur ; c'est une image fixe, donc légère */
  let brume=null;function brouillard(oui){if(oui&&!brume){brume=el('brume');anime(brume,[{opacity:0},{opacity:1}],{duration:700});calque.classList.add('voile');document.body.classList.add('dansBrume')}else if(!oui&&brume){const e=brume;brume=null;calque.classList.remove('voile');document.body.classList.remove('dansBrume');anime(e,[{opacity:1},{opacity:0}],{duration:900}).then(()=>e.remove())}}
  /* la vague géante traverse la mer et pousse chaque bateau quand elle l'atteint. sens : 1 vers la droite, -1 vers la gauche */
  function vague(l,sens,ms){const g=jeton,t0=performance.now();Son.vague();jetable('vague',[{transform:`translateX(${sens>0?-320:W+40}px) scaleX(${sens})`},{transform:`translateX(${sens>0?W+40:-320}px) scaleX(${sens})`}],{duration:ms,easing:'linear',z:930});const D=REGLES.L+4;
    (function image(){if(g!==jeton)return;const u=Math.min(1,(performance.now()-t0)/ms),front=(u*1.25*D-D/2)*sens;for(const j of l){if(j.fan)continue;const k=limite((front-j.x0)*sens/5,0,1),e=k*k*(3-2*k),b=bateau(j.c);b.roul=Math.sin(k*Math.PI*2)*.5;b.pose(j.x0+(j.x-j.x0)*e,j.z0+(j.z-j.z0)*e,j.a);suitVies(j.c)}if(u<1)requestAnimationFrame(image)})()}
  /* un bateau coule : trois explosions, un éclair, des planches qui volent, le bateau saute, bascule, s'enfonce dans les bulles, puis son fantôme apparaît */
  function coule(j,k){const b=flotte.get(j.c),g=jeton,x=j.x,z=j.z,im=b.e.firstChild,c=coeurs.get(j.c);if(c)c.hidden=true;const plus=(f,t)=>setTimeout(()=>g===jeton&&f(),t);Son.explosion();
    jetable('eclair',[{transform:place(x,z,.4)+'scale(.2)',opacity:1},{transform:place(x,z,.4)+`scale(${s/9})`,opacity:.9,offset:.4},{transform:place(x,z,.4)+`scale(${s/7})`,opacity:0}],{duration:380,z:953});
    boum(x,z,'#ff6a1f',1);plus(()=>boum(x-.6,z+.2,k,.5),160);plus(()=>boum(x+.5,z-.3,'#ffb020',.7),360);for(const[t,r]of[[0,2.6],[160,1.9],[360,3.2]])plus(()=>onde(x,z,'#fff',r,800),t);
    anime(calque,[0,7,-6,5,-4,2,0].map((v,i)=>({transform:`translate(${v}px,${(i%2?-1:1)*v*.6}px)`})),{duration:420,fill:'none'});
    for(let i=0;i<14;i++){const a=i/14*6.283,r=1.2+(i*7%5)*.32,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,h=2+(i%4)*.55,q=(i%2?1:-1)*(360+i*30);peins(jetable('planche',[{transform:place(x,z,.4)+`scale(${s/60})`,easing:'ease-out'},{transform:place((x+X)/2,(z+Z)/2,h)+`rotate(${q/2}deg) scale(${s/42})`,offset:.3,easing:'ease-in'},{transform:place(X,Z)+`rotate(${q}deg) scale(${s/48})`,offset:.55,opacity:1},{transform:place(X*1.02,Z)+`rotate(${q+25}deg) scale(${s/50})`,opacity:0}],{duration:1900+i*30,z:949}),i%3?'#a5652f':k)}
    for(let i=0;i<7;i++)plus(()=>jetable('fumee noire',[{transform:place(x,z,.6)+'scale(.4)',opacity:.85},{transform:place(x+Math.sin(i*2)*.7,z,2.6+i*.12)+`scale(${s/17})`,opacity:0}],{duration:1100,z:948}),200+i*90);
    anime(im,[{transform:'none'},{transform:`translateY(${-1.5*s}px) rotate(200deg) scale(1.15)`,offset:.17,easing:'ease-in'},{transform:'translateY(0) rotate(360deg)',offset:.32},{transform:`translateY(${-.12*s}px) rotate(395deg)`,offset:.5},{transform:`translateY(${.25*s}px) rotate(430deg) scale(.85)`,opacity:1,offset:.78},{transform:`translateY(${.8*s}px) rotate(445deg) scale(.5)`,opacity:0}],{duration:2100});
    plus(()=>{Son.plouf();rond(x,z,12,1.8)},680);plus(()=>Son.coule(),1050);plus(()=>Son.defaite(),1300);for(let i=0;i<16;i++)plus(()=>{const X=x+Math.sin(i*2.4)*.55,Z=z+Math.cos(i*2.4)*.35;jetable('bulle',[{transform:place(X,Z)+'scale(.2)',opacity:1},{transform:place(X,Z,.55)+`scale(${s/42})`,opacity:.9,offset:.8},{transform:place(X,Z,.6)+`scale(${s/30})`,opacity:0}],{duration:520,z:930})},900+i*75);
    plus(()=>{im.getAnimations().forEach(a=>a.cancel());b.habille({...j.look,f:FANTOME});b.roul=0;b.dessine();Son.fantome();onde(x,z,'#d8fbff',1.6,900);anime(im,[{transform:`translateY(${.9*s}px) scale(.2,.6)`,opacity:0},{transform:`translateY(${-.5*s}px) scale(1.1)`,opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:900,easing:'ease-out'})},2250)}
  /* place les bateaux là où ils étaient, avec leurs cœurs : l = [{c,x,z,a,v,look}] */
  function installe(l){vide();for(const j of l){bateau(j.c,j.look).pose(j.x,j.z,j.a);vies(j.c,j.v).hidden=!!j.fan}}
  /* le chemin d'un bateau, de d à f : il part droit devant, prend un virage, puis dérape pour finir dans la direction de son tir. u va de 0 à 1 */
  function trajet(d,f){const dx=f.x-d.x,dz=f.z-d.z,L=Math.hypot(dx,dz),tour=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),doux=u=>u<.5?2*u*u:1-(2-2*u)**2/2;
    if(L<1.6){/* presque sur place : un tour complet en dérapage */const e=tour(d.a,f.a),s=e<0?-1:1;return u=>{const w=doux(u),a=d.a+(e+s*6.283)*w,r=.9*Math.sin(Math.PI*w);return[...dansEau(d.x+dx*w+Math.sin(a+s*1.57)*r,d.z+dz*w+Math.cos(a+s*1.57)*r),a]}}
    const cap=Math.atan2(dx,dz),s=tour(cap,f.a)<0?-1:1,m0=[Math.sin(d.a)*L*.9,Math.cos(d.a)*L*.9],m1=[Math.sin(cap-s*.75)*L,Math.cos(cap-s*.75)*L];let av=d.a;
    const pt=w=>{const a=w*w,b=a*w;return[(2*b-3*a+1)*d.x+(b-2*a+w)*m0[0]+(3*a-2*b)*f.x+(b-a)*m1[0],(2*b-3*a+1)*d.z+(b-2*a+w)*m0[1]+(3*a-2*b)*f.z+(b-a)*m1[1]]};
    return u=>{const w=doux(u),p=pt(w),q=pt(Math.min(1,w+.01)),r=pt(Math.max(0,w-.01)),h=Math.atan2(q[0]-r[0],q[1]-r[1]),k=limite((u-.52)/.48,0,1),z=k-1,o=k?1+2.2*z*z*z+1.2*z*z:0;av+=tour(av,h);return[...dansEau(...p),av+tour(av,f.a)*o]}}
  function navigue(l,ms){const g=jeton,t0=performance.now(),R=l.map(j=>({c:j.c,b:bateau(j.c),f:trajet(j.dep,{x:j.x0??j.x,z:j.z0??j.z,a:j.a}),q:0,x:j.dep.x,z:j.dep.z,a:j.dep.a}));for(const j of l)if(j.p==='mini')bateau(j.c).grand(.68);let av=t0;
    (function image(){if(g!==jeton)return;const n=performance.now(),u=Math.min(1,(n-t0)/ms),dt=Math.max(.008,(n-av)/1000);av=n;cadence(dt);
      for(const r of R){const[x,z,a]=r.f(u),d=Math.hypot(x-r.x,z-r.z),w=(a-r.a)/dt;r.b.roul+=(limite(-w*.045,-.35,.35)-r.b.roul)*Math.min(1,dt*9);if(u===1)r.b.roul=0;r.b.pose(x,z,a);suitVies(r.c);r.q+=d*1.7+Math.abs(a-r.a)*.9;
        if(r.q>1){r.q=0;sillage(r.b);if(u>.5)mousse(x-(x-r.x)*3,z-(z-r.z)*3,0,0,.3,800)}r.x=x;r.z=z;r.a=a}
      if(u<1)requestAnimationFrame(image);else for(const r of R)rond(r.x,r.z,8,1.3)})()}
  /* la révélation : 3, 2, 1, tout le monde navigue vers sa cachette en même temps, puis les canons tirent.
     l = bateaux {c,x,z,a,v,p (pouvoir),fan (fantôme),look,dep (d'où il part)}, tirs = calculeTirs, bombes = calculeBombes, torps = calculeTorpilles.
     On perd au plus une vie par tour. touche(c) est appelé au premier impact sur un bateau. Rend la durée totale en ms */
  function revele(l,tirs,bombes,torps,touche=()=>{},{sens=0,ton=null,tresors=[]}={}){brouillard(false);const TIR=REGLES.TIR+(sens?1500:0),fini=3*REGLES.COMPTE+REGLES.TRAJET;installe(l.map(j=>({...j,...j.dep})));const coups=new Set(),C=REGLES.COMPTE,g=jeton,plus=(f,t)=>setTimeout(()=>g===jeton&&f(),t), teinte=c=>COULEURS[l.find(j=>j.c===c).look.t][0];
    [3,2,1].forEach((n,i)=>plus(()=>{Son.compte(n);const p=`translate(${W/2}px,${H/2}px) translate(-50%,-50%) `;jetable('compte',[{transform:p+'scale(.3)',opacity:0},{transform:p+'scale(1.12)',opacity:1,offset:.25},{transform:p+'scale(1)',opacity:1,offset:.75},{transform:p+'scale(.8)',opacity:0}],{duration:C,z:980}).textContent=n},i*C));
    plus(()=>{Son.depart();Son.navigue();navigue(l,REGLES.TRAJET)},3*C);
    /* le trésor, puis la vague : {sens}, et le tonneau s'il explose */
    plus(()=>tresors.forEach(t=>tresor(t.x,t.z,'#ffc629')),fini+60);if(sens)plus(()=>vague(l,sens,1500),fini+150);if(ton)plus(()=>{grandBoum(ton);ton.touches.forEach(impact)},TIR+ton.D+60);
    const impact=c=>{const o=l.find(j=>j.c===c),b=flotte.get(c);Son.touche();if(!coups.has(c)){coups.add(c);touche(c);vies(c,o.v-1,true)}anime(b.e.firstChild,[0,-9,8,-6,4,0].map(a=>({transform:`rotate(${a}deg)`})),{duration:520,fill:'none'})};
    plus(()=>{if(tirs.length)Son.canon();for(const t of tirs){const j=l.find(k=>k.c===t.c),b=flotte.get(t.c),k=teinte(t.c),D=boulet(j,t,k),[X,Z]=t.pts[t.pts.length-1];anime(b.e.firstChild,[{transform:'none'},{transform:`translate(${-Math.sin(j.a)*.17*s}px,${-Math.cos(j.a)*.13*s}px)`,offset:.2},{transform:'none'}],{duration:320,fill:'none'});
      plus(()=>{const o=l.find(k=>k.c===t.cible);if(t.cible===TONNEAU)return;if(!o){gerbe(X,Z,k,t.G);Son.plouf();return}boum((X+o.x)/2,(Z+o.z)/2,k,t.G);impact(o.c)},D)}
      if(torps.length)Son.torpille();for(const t of torps){const D=torpille(l.find(j=>j.c===t.c),t,teinte(t.c));plus(()=>t.touches.forEach(impact),D)}
      for(const b of bombes){const D=bombe(b,teinte(b.c));plus(()=>{b.touches.length?b.touches.forEach(impact):Son.plouf()},D)}},TIR);
    const vol=Math.max(300,...tirs.map(t=>t.L/REGLES.VITESSE*1000),...bombes.map(()=>REGLES.CHUTE),...torps.map(t=>t.D),ton?ton.D+300:0),perdu=new Set([...tirs.map(t=>t.cible),...[...bombes,...torps,...(ton?[ton]:[])].flatMap(b=>b.touches)]),morts=l.filter(j=>!j.fan&&perdu.has(j.c)&&j.v<=1);
    plus(()=>morts.forEach((j,i)=>plus(()=>coule(j,teinte(j.c)),i*350)),TIR+vol+650);return TIR+vol+(morts.length?4300+morts.length*350:1500)}
  /* la ligne du duel, au milieu ; cote : le côté interdit à griser sur le portable */
  let ligne=null,gris=null;function duel(oui,cote=0){ligne?.remove();gris?.remove();ligne=gris=null;if(!oui)return;ligne=el('ligne');if(cote){gris=el('interdit');gris.style.left=cote<0?ox+'px':0;gris.style.width=cote<0?W-ox+'px':ox+'px';gris.style.height=H+'px'}ligne.style.left=ox-8+'px';ligne.style.height=H+'px'}
  /* les cœurs sous un bateau */
  const coeurs=new Map();function vies(c,n,bouge){const b=flotte.get(c);let e=coeurs.get(c);if(!e){e=el('vies');e.hidden=true;coeurs.set(c,e)}e.replaceChildren(...Array.from({length:REGLES.VIES},(_,i)=>{const h=document.createElement('b');h.className=i<n?'':'perdu';return h}));const p=place(b.x,b.z,-.95*ECHELLE)+'translate(-50%,0) ';e.style.transform=p;if(bouge)anime(e,[1,1.5,1].map(q=>({transform:p+`scale(${q})`})),{duration:350});return e}
  function suitVies(c){const b=flotte.get(c),e=coeurs.get(c);if(b&&e)e.style.transform=place(b.x,b.z,-.95*ECHELLE)+'translate(-50%,0)'}
  let jeton=0;function vide(){jeton++;for(const b of[...flotte.values()])b.part();for(const e of coeurs.values())e.remove();coeurs.clear()}
  return{el,px,monde,mesure,bateau,flotte,mousse,rond,sillage,installe,revele,objets,brouillard,coule,duel,boum,vide,jetable,suivis,cadence,get s(){return s}}}
/* le petit décompte : un rond qui se vide, rouge à la fin */
function rebours(e,s,total){s=Math.max(0,s);if(e.dataset.s===s+'/'+total)return;e.dataset.s=s+'/'+total;e.textContent=s;e.style.setProperty('--p',s/total*100+'%');e.classList.toggle('presse',s<=5)}
