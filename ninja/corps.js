/* LES CORPS : le modèle de chaque ninja, et le squelette qui le plie. Le modèle regarde vers +x, la caméra est du côté +z. */
const PEAU=['#f2b98c','#c98457'];
const TENUES=[[{a:'#3350c8',b:'#1d2a72',c:'#f3ead6',d:'#ffc414',m:'#aebcd8',peau:'#f2b98c',poil:'#1b1530'},{a:'#1f9c86',b:'#0f4a4c',c:'#f3ead6',d:'#ff7ab0',m:'#aebcd8',peau:'#f2b98c',poil:'#3a1c2c'}],
 [{a:'#b3242f',b:'#33202e',c:'#eadfc8',d:'#ff4a2e',m:'#8f94a8',peau:'#c98457',poil:'#1a1018',masque:'#f7efe0',or:'#ffb52e'},{a:'#6b3fa0',b:'#241c3a',c:'#eadfc8',d:'#7dff9a',m:'#8f94a8',peau:'#c98457',poil:'#e9e4f2',masque:'#2b2438',or:'#e8e4f0'}]];
const GABARIT=[{t:1.02,cuisse:.44,tibia:.42,dos:.43,epaule:.19,hanche:.095,bras:.29,avant:.28,cou:.15,larg:1},{t:1.13,cuisse:.40,tibia:.40,dos:.47,epaule:.275,hanche:.125,bras:.30,avant:.30,cou:.13,larg:1.35}];
/* un bandage : des anneaux qui se chevauchent */
const bandage=(y0,y1,r0,r1,n)=>{const S=[];for(let i=0;i<n;i++){const u=i/(n-1),r=lerp(r0,r1,u);S.push([lerp(y0,y1,u),r*(i%2?1.09:.96),r*(i%2?1.09:.96)])}return tranches(S,18,1)};
function modele(p,t){const c=TENUES[p][t],L=GABARIT[p],w=L.larg,o={};
  /* tête */
  {const l=[],crane=tranches([[-.15,.03,.03,.02],[-.13,.085,.09,.03],[-.05,.128,.135,.012],[.05,.142,.15,0],[.13,.115,.125,-.01],[.172,.05,.055,-.015],[.178,.004,.004,-.015]],20,3);
   const visage=new THREE.SphereGeometry(.15,20,8,PI-.98,1.96,1.28,.55);pose3(visage,.012,.0,0,0,0,0,1.02,1.03,.965);l.push(peint(visage,c.peau));
   for(const s of[-1,1]){/* des yeux fâchés */
     const oe=plaque([[-.036,-.004],[.036,-.02],[.034,.006],[-.02,.026],[-.036,.016]],.012,.003);pose3(oe,0,0,0,0,PI/2,0,s>0?1:-1,1,1);if(s<0){const x=oe.index;const P=oe.attributes.position;for(let i=0;i<P.count;i+=3){const a=[P.getX(i),P.getY(i),P.getZ(i)];P.setXYZ(i,P.getX(i+1),P.getY(i+1),P.getZ(i+1));P.setXYZ(i+1,...a)}oe.computeVertexNormals()}
     pose3(oe,.153,.012,s*.056,0,-s*.36,0);l.push(peint(oe,p?'#ffe14a':'#ffffff'));
     l.push(peint(pose3(bille(.0135,8,6),.163,.011,s*.05,0,0,0,.5,1.15,.8),'#120c1c'));
     l.push(peint(pose3(boite(.02,.022,.082,.007,1),.156,.047,s*.058,s*-.42,-s*.36,0),c.poil))}
   if(p===0){l.push(peint(crane,(x,y)=>c.b));l.push(peint(bande(crane,[[-PI+.02,.085],[-PI/2,.085],[0,.088],[PI/2,.085],[PI-.02,.085]],.05,.012,28),c.d));
     /* la queue de cheval */
     l.push(peint(pose3(tore(.036,.016,12,6),-.055,.178,0,PI/2,0,.3),c.d));
     for(const[a,b,h,r]of[[-.17,0,.34,.05],[-.02,.03,.27,.042],[-.32,-.035,.3,.042],[.12,-.02,.17,.034],[-.45,.03,.2,.034]])l.push(peint(corne([[-.055,.17,b*.5],[-.075+a*.12,.17+h*.45,b],[-.1-h*.5+a*.55,.17+h*.8-Math.abs(a)*.2,b*2.6]],u=>r*(1-u)**.65*(.75+u),8,6),c.poil));
     /* le bas du visage est caché par l'écharpe */
     l.push(peint(tranches([[-.2,.115,.115,.01],[-.17,.14,.145,.018],[-.1,.146,.156,.018],[-.045,.14,.153,.01],[-.03,.128,.14,.006]],18,2),c.d))}
   else{l.push(peint(crane,(x,y)=>y>.03?c.poil:c.b));
     /* demi-masque de démon : mâchoire, crocs, cornes */
     const mq=tranches([[-.17,.05,.06,.06],[-.14,.105,.1,.055],[-.07,.137,.135,.035],[-.022,.13,.135,.03]],18,2,2.4);l.push(peint(mq,(x,y)=>x>.13&&y>-.115&&y<-.075?'#1a1018':c.masque));
     l.push(peint(pose3(cone(.028,.07,6),.18,-.035,0,0,0,-.9),c.masque));
     for(const s of[-1,1]){l.push(peint(pose3(cone(.016,.06,6),.153,-.082,s*.062,0,0,s*0),'#fffdf4'));l.push(peint(pose3(cone(.012,.045,6),.17,-.1,s*.026,PI,0,0),'#fffdf4'));
       l.push(peint(corne([[.07,.1,s*.085],[.13,.17,s*.14],[.13,.27,s*.155],[.075,.35,s*.12]],u=>.036*(1-u)**.8+.002,9,8),(x,y)=>y>.24?'#fff1c4':c.or))}
     l.push(peint(bande(crane,[[-PI+.02,.07],[-PI/2,.07],[0,.078],[PI/2,.07],[PI-.02,.07]],.046,.014,28),c.a));
     /* crinière */
     for(let i=0;i<9;i++){const a=i/8-.5;l.push(peint(corne([[-.06,.13-Math.abs(a)*.1,a*.2],[-.17,.15-Math.abs(a)*.2,a*.32],[-.29,-.04-Math.abs(a)*.12+(i%2)*.06,a*.42]],u=>.052*(1-u)**.7+.002,7,6),c.poil))}}
   l.push(peint(pose3(tube(.055*w,.065*w,.16),-.005,-.19,0),p?c.peau:c.b));o.tete=fond(l)}
  /* buste : origine à la base du cou, vers le bas */
  {const l=[],b=p?tranches([[-.36,.15,.12],[-.27,.185,.14,.005],[-.13,.25,.165,.015],[-.02,.255,.14,.0],[.05,.17,.1,-.01],[.09,.07,.065,-.005]],22,3,2.3):tranches([[-.33,.108,.085],[-.25,.125,.095,.004],[-.12,.178,.122,.012],[-.02,.185,.105,0],[.04,.12,.078,-.008],[.075,.055,.055,-.005]],22,3,2.2);
   l.push(peint(b,p?(x,y)=>y>-.02&&x>0?c.peau:c.a:c.a));
   if(p===0){/* veste croisée */
     l.push(peint(bande(b,[[1.05,.03],[.45,-.1],[-.35,-.24],[-.7,-.32]],.058,.014),c.c),peint(bande(b,[[-1.05,.03],[-.5,-.08],[.0,-.165]],.058,.011),c.c));
     l.push(peint(bande(b,[[2.2,.03],[2.7,-.12],[3.5,-.3]],.04,.02),c.b));
     /* le grand kunai dans le dos */
     l.push(peint(pose3(tube(.018,.018,.2,8),-.15,.08,-.1,.75,0,-.12),c.b),peint(pose3(tore(.032,.011,12,6),-.165,.17,-.19,.2,1.2,0),c.m))}
   else{l.push(peint(bande(b,[[1.0,.04],[.42,-.1],[.1,-.36]],.1,.016),c.b),peint(bande(b,[[-1.0,.04],[-.42,-.1],[-.1,-.36]],.1,.016),c.b));
     /* gros collier de perles */
     for(let i=0;i<13;i++){const a=(i/12-.5)*4.4;l.push(peint(pose3(bille(.036,10,8),.045+Math.cos(a)*.155,.018-Math.cos(a)*.085,Math.sin(a)*.175),i===6?c.d:c.or))}
     /* épaulières de fer */
     for(const s of[-1,1])for(let k=0;k<3;k++){const g=new THREE.SphereGeometry(.135-k*.006,16,6,0,2*PI,0,1.05);l.push(peint(pose3(g,-.005,-.015-k*.052,s*(.285+k*.022),s*.85,0,0,1.05,.95,1),k%2?c.d:c.b))}}
   o.buste=fond(l)}
  /* bassin */
  {const l=[],b=p?tranches([[-.13,.13,.1],[-.06,.18,.145],[.03,.17,.14],[.13,.155,.125]],20,2,2.3):tranches([[-.12,.095,.075],[-.05,.132,.108],[.04,.118,.098],[.13,.108,.088]],20,2,2.2);l.push(peint(b,c.b));
   const e=p?tranches([[-.005,.18,.148],[.02,.196,.164],[.07,.196,.164],[.1,.172,.14]],20,2,2.3):tranches([[.0,.127,.104],[.015,.136,.114],[.075,.133,.11],[.09,.118,.098]],20,2,2.2);l.push(peint(e,p?c.or:c.c));
   if(p){for(let i=0;i<16;i++){const a=i/16*2*PI;l.push(peint(pose3(tore(.045,.014,8,5),Math.cos(a)*.162,.045,Math.sin(a)*.194,0,-a+PI/2,.6),'#d98e12'))}l.push(peint(pose3(bille(.06,12,8),.175,.045,.03),c.d))}
   else l.push(peint(pose3(boite(.05,.075,.09,.02),.115,.045,.03),c.d),peint(pose3(boite(.09,.1,.05,.015),-.02,.0,.15),c.b));
   o.bassin=fond(l)}
  /* bras : vers -y */
  const br=(k)=>{const l=[];l.push(peint(bille(p?.098:.072,14,10),p?c.peau:c.a));
    l.push(peint(p?tranches([[.02,.085,.09],[-.08,.095,.1,.008],[-.18,.09,.09,.01],[-.27,.066,.068],[-.31,.06,.06]],18,3):tranches([[.02,.07,.07],[-.1,.075,.074],[-.19,.079,.078],[-.2,.056,.056],[-.3,.05,.05]],18,3),p?c.peau:(x,y)=>y<-.195?c.b:c.a));
    if(p)l.push(peint(bandage(-.15,-.2,.096,.092,4),c.a));return fond(l)};o.bras=br();
  {const l=[];l.push(peint(bille(p?.064:.052,12,8),p?c.peau:c.b));l.push(peint(p?bandage(-.03,-.27,.078,.066,10):bandage(-.05,-.255,.06,.049,9),c.c));
   if(!p)l.push(peint(tranches([[.0,.05,.05],[-.05,.058,.058],[-.06,.05,.05]],12,1),c.b));l.push(peint(pose3(boite(.03,.17,p?.115:.082,.014),p?-.07:-.052,-.15,0),c.m),peint(pose3(boite(.016,.1,p?.05:.04,.006,1),p?-.088:-.068,-.15,0),c.d));o.avant=fond(l)}
  /* main fermée : 4 doigts et un pouce, tournée vers -y ; l'arme passe le long de z local */
  {const k=p?1.42:1.1,l=[peint(pose3(boite(.066,.076,.072,.022),0,-.036,0),p?c.peau:c.b)];for(let i=0;i<4;i++)l.push(peint(pose3(boite(.05,.034,.021,.01,1),.022,-.058,-.03+i*.02),c.peau));l.push(peint(pose3(boite(.024,.05,.026,.01,1),.04,-.026,.034,0,0,.4),c.peau));o.main=pose3(fond(l),0,0,0,0,0,0,k)}
  /* jambes */
  {const l=[];l.push(peint(p?tranches([[.05,.1,.11],[-.06,.142,.142],[-.2,.158,.155,.01],[-.33,.142,.14,.012],[-.4,.085,.09,.008],[-.45,.06,.07]],20,3):tranches([[.05,.075,.085],[-.08,.105,.108],[-.24,.115,.118,.008],[-.36,.104,.11,.012],[-.42,.068,.075,.008],[-.47,.05,.06]],20,3),c.b));o.cuisse=fond(l)}
  {const l=[];l.push(peint(p?bandage(-.0,-.36,.088,.064,11):bandage(-.01,-.38,.066,.047,12),c.c));l.push(peint(pose3(boite(.05,p?.27:.2,p?.13:.085,.022),p?.065:.045,p?-.17:-.16,0,0,0,.05),p?c.m:c.b));if(p)l.push(peint(pose3(boite(.03,.06,.09,.012),.092,-.07,0),c.d));o.tibia=fond(l)}
  {const k=p?1.3:1.05,l=[peint(tranches([[-.075,.036,.04,-.03],[-.05,.05,.075,-.005],[-.02,.046,.06,-.01],[.05,.042,.044,-.012]],18,3),c.b),peint(pose3(boite(.17,.062,.092,.03,3),.07,-.045,0,0,0,-.07),c.b),peint(pose3(boite(.052,.05,.03,.014,1),.15,-.048,.034),c.b),peint(pose3(boite(.23,.02,.1,.009,1),.04,-.078,0),c.c),peint(pose3(tore(.05,.012,12,6),-.01,.0,0,PI/2,0,0,1.15,1,1),c.d)];o.pied=pose3(fond(l),0,0,0,0,0,0,k)}
  /* les armes : le long de +y */
  if(p===0){const l=[peint(plaque([[0,.075],[.042,.13],[.0,.47],[-.042,.13]],.012,.008),(x)=>x>0?'#f4f8ff':c.m),peint(pose3(tube(.017,.017,.15,8),0,0,0),c.d),peint(pose3(tore(.031,.011,14,6),0,-.1,0),c.m)];o.armeD=o.armeG=fond(l)}
  else{const l=[peint(pose3(tube(.022,.025,.52,10),0,.08,0),'#6a3b22'),peint(pose3(tube(.034,.034,.05,10),0,.31,0),c.m)];const lame=[];for(let i=0;i<=12;i++){const a=i/12*1.75;lame.push([Math.sin(a)*.36+.0,.31+(1-Math.cos(a))*.0+Math.cos(a)*.1-.08+Math.sin(a*1.6)*.06])}const dos=lame.map(([x,y],i)=>[x*.97,y-.095*Math.sin(Math.min(1,(12-i)/9)*PI/2)]).reverse();l.push(peint(plaque([...lame,...dos],.016,.007),(x,y)=>y<.24?'#f4f8ff':c.m));for(let i=0;i<4;i++)l.push(peint(pose3(tore(.026,.008,10,5),0,-.12+i*.04,0,PI/2),c.d));o.armeD=fond(l);
    const b=[peint(bille(.115,14,10),c.b)];for(const[x,y,z]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.7,.7,0],[-.7,.7,0],[.7,-.7,0],[-.7,-.7,0]]){const q=new Q4().setFromUnitVectors(new V3(0,1,0),new V3(x,y,z).normalize()),g=cone(.032,.085,6);g.translate(0,.14,0);g.applyQuaternion(q);b.push(peint(g,c.m))}b.push(peint(pose3(tore(.112,.014,16,6),0,0,0,PI/2),c.d));o.boule=fond(b);o.maillon=peint(pose3(tore(.026,.009,8,5),0,0,0,0,0,0,1,1.5,1),c.m)}
  return o}
/* ---------- le squelette ---------- */
/* une posture : bassin p [x,y], b [penche,tourne,côté], buste c, tête h [penche,tourne], mains md mg (depuis la base du cou), pieds pd pg [x,y,angle], r salto, ry toupie, armes ad ag [angle,vers la caméra] */
const CLES=['p','b','c','h','md','mg','pd','pg','r','ry','ad','ag'],TAILLES=[2,3,3,2,3,3,3,3,1,1,2,2],NP=28;
function plat(o){const a=new Float32Array(NP);let i=0;CLES.forEach((k,j)=>{const v=o[k]===undefined?0:o[k];if(TAILLES[j]===1)a[i++]=v;else for(let n=0;n<TAILLES[j];n++)a[i++]=v[n]||0});return a}
const _q1=new Q4(),_q2=new Q4(),_q3=new Q4(),X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),_m=new THREE.Matrix4(),_a=new V3(),_b=new V3(),_d=new V3(),_e=new V3();
const oriente=(q,l,t,s)=>q.setFromAxisAngle(Z,-l).multiply(_q1.setFromAxisAngle(X,s)).multiply(_q2.setFromAxisAngle(Y,-t));
/* pose un os de A vers B, l'avant de l'os tourné vers « avant » */
function os(o,A,B,avant){_a.subVectors(A,B).normalize();_b.copy(avant).addScaledVector(_a,-avant.dot(_a)).normalize();_d.crossVectors(_b,_a);_m.makeBasis(_b,_a,_d);o.quaternion.setFromRotationMatrix(_m);o.position.copy(A)}
/* plie un membre en deux : rend le coude, et raccourcit la cible si elle est trop loin */
function plie(A,C,l1,l2,pole,coude){const d=_a.subVectors(C,A);let n=d.length();const mx=(l1+l2)*.995;if(n>mx){d.multiplyScalar(mx/n);C.copy(A).add(d);n=mx}if(n<Math.abs(l1-l2)+.05){d.setLength(n=Math.abs(l1-l2)+.05);C.copy(A).add(d)}const u=d.divideScalar(n),x=(l1*l1-l2*l2+n*n)/(2*n),h=Math.sqrt(Math.max(0,l1*l1-x*x));_b.copy(pole).addScaledVector(u,-pole.dot(u)).normalize();return coude.copy(A).addScaledVector(u,x).addScaledVector(_b,h)}
/* o.fantome : une silhouette d'une seule couleur, pour les images rémanentes ; o.M : reprend un modèle déjà fait */
function creeCorps(p,tenue,o={}){const fan=o.fantome,M=o.M||modele(p,tenue),L=GABARIT[p],mat=fan?new THREE.MeshBasicMaterial({color:fan,transparent:true,opacity:.7,fog:false}):matiere({bord:1,perso:1}),enc=fan?null:trait(.013,{perso:1}),g=new THREE.Group(),r=new THREE.Group(),O={};g.add(r);
  const met=(n,geo)=>{const o=fan?new THREE.Mesh(geo,mat):objet(geo,mat,enc);O[n]=o;r.add(o);return o};for(const n of['tete','buste','bassin'])met(n,M[n]);for(const c of'DG'){met('bras'+c,M.bras);met('avant'+c,M.avant);met('main'+c,M.main);met('cuisse'+c,M.cuisse);met('tibia'+c,M.tibia);met('pied'+c,M.pied)}met('armeD',M.armeD);if(M.armeG)met('armeG',M.armeG);
  /* écharpe ou pans de tissu : des points reliés par des fils */
  const c=TENUES[p][tenue],tissus=[];const tissu=(n,l,pas,coul,att)=>{const geo=new THREE.BufferGeometry(),P=new Float32Array(n*4*3),N=new Float32Array(n*4*3),K=new Float32Array(n*4*3),I=[];for(let i=0;i<n;i++){_c.set(i>=n-2?c.b:coul);for(let k=0;k<4;k++)_c.toArray(K,(i*4+k)*3)}for(let i=0;i<n-1;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;I.push(a,b,a+4,b,b+4,a+4)}
    I.push((n-1)*4,(n-1)*4+1,(n-1)*4+2,(n-1)*4,(n-1)*4+2,(n-1)*4+3);geo.setIndex(I);for(const[k,v]of[['position',P],['normal',N],['color',K]])geo.setAttribute(k,new THREE.BufferAttribute(v,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('nl',geo.attributes.normal);const m=new THREE.Mesh(geo,mat),t=new THREE.Mesh(geo,trait(.011,{perso:1}));m.frustumCulled=t.frustumCulled=false;m.castShadow=true;tissus.push({m,t,n,l,pas,att,pts:Array.from({length:n},()=>new V3()),av:Array.from({length:n},()=>new V3()),geo,neuf:true});return[m,t]};
  const monde=new THREE.Group();
  if(fan);else if(p===0){monde.add(...tissu(15,.088,.088,c.d,'cou1'));monde.add(...tissu(12,.075,.085,c.d,'cou2'))}else{monde.add(...tissu(8,.13,.085,c.a,'dos1'));monde.add(...tissu(7,.12,.085,c.a,'avant1'))}
  if(p===0&&!fan){monde.add(...tissu(5,.06,.075,c.c,'noeud'))}
  /* la chaîne et la boule de Tetsu */
  let chaine=null,boule=null;if(p&&!fan){boule=objet(M.boule,mat,enc);monde.add(boule);prepare(M.maillon);chaine=new THREE.InstancedMesh(M.maillon,mat,64);chaine.trait=new THREE.InstancedMesh(M.maillon,trait(.009,{perso:1}),64);chaine.trait.instanceMatrix=chaine.instanceMatrix;chaine.frustumCulled=chaine.trait.frustumCulled=false;chaine.castShadow=true;monde.add(chaine,chaine.trait)}
  const J={};for(const k of['P','C','T','sD','sG','eD','eG','mD','mG','hD','hG','kD','kG','aD','aG'])J[k]=new V3();const qb=new Q4(),qc=new Q4(),qh=new Q4(),pole=new V3(),av=new V3(),mond=new THREE.Matrix4();
  const corps={g,monde,mat,O,J,M,boule:new V3(),bouleV:new V3(),bouts:{D:new V3(),G:new V3(),D0:new V3(),G0:new V3()},
    /* plie tout le corps selon la posture (tableau de 28 nombres) */
    plie(a,x,y,dir,etire=0,vrot=0){const s=L.t;g.position.set(x,y,0);g.scale.set(dir*s*(1+etire*.12),s*(1-etire*.06),s);const h=.92;r.rotation.set(0,-a[23],0);r.position.set(0,0,0);r.rotation.order='ZYX';r.rotation.z=-a[22];const co=Math.cos(-a[22]),si=Math.sin(-a[22]);r.position.x=h*si;r.position.y=h-h*co;
      J.P.set(a[0],a[1],0);oriente(qb,a[2],a[3],a[4]);oriente(qc,a[5],a[6],a[7]);oriente(qh,a[8],a[9],0);
      O.bassin.position.copy(J.P);O.bassin.quaternion.copy(qb);
      /* la colonne : moitié bassin, moitié buste */
      _e.set(0,1,0).applyQuaternion(qb).multiplyScalar(.45);_d.set(0,1,0).applyQuaternion(qc).multiplyScalar(.55);J.C.copy(J.P).addScaledVector(_e.add(_d).normalize(),L.dos);O.buste.position.copy(J.C);O.buste.quaternion.copy(qc);
      J.T.set(.02,L.cou+.055,0).applyQuaternion(_q3.copy(qc).slerp(qh,.6)).add(J.C);O.tete.position.copy(J.T);O.tete.quaternion.copy(qh);
      for(const c of'DG'){const z=c==='D'?1:-1,i=c==='D'?10:13,j=c==='D'?16:19,k=c==='D'?24:26,S=J['s'+c],E=J['e'+c],H=J['m'+c];
        S.set(0,-.035,z*L.epaule).applyQuaternion(qc).add(J.C);H.set(a[i],a[i+1],a[i+2]).add(J.C);pole.set(-.45,-.75,z*.55).applyQuaternion(_q3.copy(qc));plie(S,H,L.bras,L.avant,pole,E);
        av.set(1,.2,0);os(O['bras'+c],S,E,av);av.subVectors(E,S).addScaledVector(_a.subVectors(H,E),.0);av.set(-pole.x,-pole.y,-pole.z);os(O['avant'+c],E,H,av);
        /* l'arme : une direction, et la main se tourne pour la tenir */
        const an=a[k],zz=a[k+1];_e.set(Math.cos(an)*Math.cos(zz),Math.sin(an)*Math.cos(zz),Math.sin(zz));const main=O['main'+c];main.position.copy(H);_d.subVectors(E,H).normalize();_b.copy(_e).addScaledVector(_d,-_e.dot(_d));if(_b.lengthSq()<.02)_b.set(0,0,1).addScaledVector(_d,-_d.z);_b.normalize();_a.crossVectors(_d,_b);_m.makeBasis(_a,_d,_b);main.quaternion.setFromRotationMatrix(_m);
        const arme=O['arme'+c],paume=_a.set(0,-.045,0).applyQuaternion(main.quaternion).add(H);if(arme){arme.position.copy(paume);_b.set(0,0,1).addScaledVector(_e,-_e.z);if(_b.lengthSq()<.02)_b.set(1,0,0);_b.normalize();_d.crossVectors(_e,_b);_m.makeBasis(_d,_e,_b);arme.quaternion.setFromRotationMatrix(_m)}
        corps.bouts[c].copy(paume).addScaledVector(_e,p?.42:.46);corps.bouts[c+'0'].copy(paume);
        /* la jambe */
        const Hh=J['h'+c],K=J['k'+c],A=J['a'+c];Hh.set(0,-.05,z*L.hanche).applyQuaternion(qb).add(J.P);A.set(a[j],a[j+1]+.085,z*(L.hanche+.045));pole.set(1,.12,z*.22).applyAxisAngle(Z,-a[2]*.75);plie(Hh,A,L.cuisse,L.tibia,pole,K);av.copy(pole);os(O['cuisse'+c],Hh,K,av);os(O['tibia'+c],K,A,av);
        const pied=O['pied'+c];pied.position.copy(A);pied.quaternion.setFromAxisAngle(Z,a[j+2]).multiply(_q3.setFromAxisAngle(Y,-z*.18-a[3]*.25))}
      g.updateMatrixWorld(true);mond.copy(r.matrixWorld);for(const k in corps.bouts)corps.bouts[k].applyMatrix4(mond);return corps},
    point(k,v){return v.copy(J[k]).applyMatrix4(r.matrixWorld)},
    /* les tissus et la chaîne bougent tout seuls */
    souffle(dt,vent,bouleCible,raide,dir){const D=Math.min(dt,.033);for(const t of tissus){const A=_a;let k='C',ox=0,oy=0,oz=0;if(t.att==='cou1'){ox=-.12;oy=.03;oz=-.03}else if(t.att==='cou2'){ox=-.12;oy=.05;oz=.05}else if(t.att==='dos1'){k='P';ox=-.15;oy=.05}else if(t.att==='avant1'){k='P';ox=.16;oy=.05;oz=.04}else{k='P';ox=.12;oy=.03;oz=.05}
        A.set(ox,oy,oz).applyQuaternion(k==='P'?qb:qc).add(J[k]).applyMatrix4(mond);
        if(t.neuf||t.pts[0].distanceTo(A)>1.6){t.neuf=false;t.pts.forEach((q,i)=>{q.copy(A);q.x-=dir*i*t.pas*.8;q.y-=i*t.pas*.4;t.av[i].copy(q)})}
        t.pts[0].copy(A);const ech=t.att.startsWith('cou'),T=U.temps.value;for(let i=1;i<t.n;i++){const q=t.pts[i],o=t.av[i],vx=(q.x-o.x)*.94,vy=(q.y-o.y)*.94,vz=(q.z-o.z)*.9;o.copy(q);q.x+=vx+(vent*(ech?1:.3)-dir*(ech?3.2:.4)+Math.sin(T*5+i*.6)*1.4)*D*D*3;q.y+=vy+((ech?-3.6:-13)+Math.sin(T*6.3+i*.75)*(ech?5:1))*D*D;q.z+=vz+(Math.sin(T*4+i*.5+(t.att==='cou2'?2:0))*2.2-.2*q.z)*D*D}
        for(let it=0;it<4;it++)for(let i=1;i<t.n;i++){const q=t.pts[i-1],b=t.pts[i];_d.subVectors(b,q);const n=_d.length()||1e-4,e=(n-t.pas)/n;if(i===1)b.addScaledVector(_d,-e);else{b.addScaledVector(_d,-e*.6);q.addScaledVector(_d,e*.4)}if(b.y<.03)b.y=.03}
        const P=t.geo.attributes.position,N=t.geo.attributes.normal;for(let i=0;i<t.n;i++){const q=t.pts[i];_d.subVectors(t.pts[Math.min(t.n-1,i+1)],t.pts[Math.max(0,i-1)]).normalize();const pointe=i===t.n-1?.35:1,l=t.l*(ech?Math.min(1,.62+i*.07):1)*pointe;_b.set(-_d.y,_d.x,.55*Math.sin(i*.55+T*2)).normalize();_e.crossVectors(_d,_b).normalize();
          [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],k)=>{P.setXYZ(i*4+k,q.x+_b.x*l*u+_e.x*.012*v,q.y+_b.y*l*u+_e.y*.012*v,q.z+_b.z*l*u+_e.z*.012*v);N.setXYZ(i*4+k,_e.x*v+_b.x*u*.5,_e.y*v+_b.y*u*.5,_e.z*v+_b.z*u*.5)})}P.needsUpdate=N.needsUpdate=true}
      if(boule){const B0=corps.boule;if(corps.neufB){corps.neufB=false;B0.copy(bouleCible)}if(raide)B0.lerp(bouleCible,1-Math.pow(1-raide,dt*60));else{corps.bouleV.addScaledVector(_d.subVectors(bouleCible,B0),90*D).multiplyScalar(Math.pow(.86,dt*60));B0.addScaledVector(corps.bouleV,D)}
        boule.position.copy(B0);boule.scale.setScalar(L.t*(corps.grosse||1));boule.rotation.z-=dt*(raide?14:1.5)*dir;const A=_a.copy(corps.bouts.G0),n=64,d=A.distanceTo(B0),mou=raide?.02:Math.max(0,.55-d*.35),nb=Math.min(n,Math.max(8,Math.ceil((d+mou)/.062)));for(let i=0;i<n;i++){const u=Math.min(1,i/(nb-1));_b.copy(A).lerp(B0,u);_b.y-=Math.sin(u*PI)*mou;_e.subVectors(B0,A);_e.y-=Math.cos(u*PI)*mou*3;_q1.setFromUnitVectors(Y,_e.normalize()).multiply(_q2.setFromAxisAngle(Y,i%2*PI/2+.3));_m.compose(_b,_q1,_d.setScalar(i<nb?1.05:0));chaine.setMatrixAt(i,_m)}chaine.instanceMatrix.needsUpdate=true}},
    remet(){tissus.forEach(t=>t.neuf=true);corps.neufB=true},voit(v){g.visible=monde.visible=v}};corps.neufB=true;return corps}
