/* LE KARTING TÉLÉCOMMANDÉ en 3D. Une seule forme, partagée par tous : chaque voiture ne change que ses couleurs et sa peinture. Le nez regarde vers +x, il fait environ 1 de long.
   Tout le karting se dessine d'un seul coup : les roues, le volant et l'antenne bougent dans la carte graphique, donc 6 kartings ne coûtent presque rien. */
const rvb=h=>{h=h.slice(1);if(h.length<6)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
/* un paquet de formes fondues en un seul objet. max : les grands triangles sont recoupés, pour que la lumière calculée à l'avance soit fine.
   Options d'une forme : rx ry rz (rotation), sx sy sz s (taille), m (matière), e (taille de la matière en unités), b (brillant 0..1), img [planche, numéro], uv (garde ses coordonnées), r (rôle, pour le karting), p (pièce mobile). */
function creeLot(max=0){let P=new Float32Array(9e4),N=new Int8Array(12e4),C=new Uint8Array(12e4),U=new Float32Array(9e4),Q=null,n=0;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3(),nm=new THREE.Vector3();
  const gros=(A,k)=>{const B=new A.constructor(k);B.set(A);return B}, place3=()=>{if((n+3)*3>P.length){P=gros(P,P.length*2);U=gros(U,U.length*2)}if((n+3)*4>N.length){N=gros(N,N.length*2);C=gros(C,C.length*2);if(Q)Q=gros(Q,Q.length*2)}};
  const met=(a,p)=>{P.set(a[0],n*3);const k=n*4;N[k]=a[1][0]*127;N[k+1]=a[1][1]*127;N[k+2]=a[1][2]*127;C[k]=a[3][0];C[k+1]=a[3][1];C[k+2]=a[3][2];C[k+3]=a[3][3];U.set(a[2],n*3);if(p){Q??=new Float32Array(N.length);Q.set(p,k)}n++};
  const mi=(a,b)=>[a[0].map((x,i)=>(x+b[0][i])/2),a[1].map((x,i)=>(x+b[1][i])/2),a[2].map((x,i)=>(x+b[2][i])/2),a[3]];
  function tri(a,b,c,M,p,z=0){if(M&&z<9){/* arrondi : tous les navigateurs doivent recouper pareil, sinon la lumière calculée à l'avance ne tombe plus sur les bons points */const d=(x,y)=>Math.round(Math.hypot(x[0][0]-y[0][0],x[0][1]-y[0][1],x[0][2]-y[0][2])*2e3)/2e3,x=d(a,b),y=d(b,c),w=d(c,a),g=Math.max(x,y,w);if(g>M){if(g===x){const k=mi(a,b);tri(a,k,c,M,p,z+1);tri(k,b,c,M,p,z+1)}else if(g===y){const k=mi(b,c);tri(a,b,k,M,p,z+1);tri(a,k,c,M,p,z+1)}else{const k=mi(c,a);tri(a,b,k,M,p,z+1);tri(k,b,c,M,p,z+1)}return}}place3();met(a,p);met(b,p);met(c,p)}
  const o={ajoute(geo,coul,x=0,y=0,z=0,{rx=0,ry=0,rz=0,s:t=1,sx=1,sy=1,sz=1,m:mat=0,e=4,b=.12,img=null,uv=0,r=0,p=null,max:mx=max}={}){
      const G=geo.index?geo.toNonIndexed():geo,gp=G.attributes.position.array,gn=G.attributes.normal.array,gc=G.attributes.color?.array,gu=G.attributes.uvl?.array,g2=G.attributes.uv?.array,X=t*sx,Y=t*sy,Z=t*sz;m.compose(v.set(x,y,z),q.setFromEuler(eu.set(rx,ry,rz,'YXZ')),s.set(X,Y,Z));
      let D=[0,0,0];if(!gu&&!uv&&!img){const a=[1e9,1e9,1e9],c=[-1e9,-1e9,-1e9];for(let i=0;i<gp.length;i++){const k=i%3;if(gp[i]<a[k])a[k]=gp[i];if(gp[i]>c[k])c[k]=gp[i]}D=[(c[0]-a[0])*X,(c[1]-a[1])*Y,(c[2]-a[2])*Z]}
      const k0=rvb(coul),cl=[...k0,b*255|0],L=img?PLANCHE[img[0]]:null,dec=(Math.abs(x*7.3+z*3.1)%1)*3;
      for(let i=0;i<gp.length;i+=9){const T=[];/* la face regarde surtout vers quel axe ? */const e1=[0,1,2].map(j=>(gp[i+3+j]-gp[i+j])*[X,Y,Z][j]),e2=[0,1,2].map(j=>(gp[i+6+j]-gp[i+j])*[X,Y,Z][j]),fn=[Math.abs(e1[1]*e2[2]-e1[2]*e2[1]),Math.abs(e1[2]*e2[0]-e1[0]*e2[2]),Math.abs(e1[0]*e2[1]-e1[1]*e2[0])],ax=fn[0]>fn[1]?(fn[0]>fn[2]?0:2):(fn[1]>fn[2]?1:2);let[a1,a2]=[[2,1],[0,2],[0,1]][ax];if(D[a2]>D[a1])[a1,a2]=[a2,a1];
        for(let j=0;j<9;j+=3){const l=i+j;v.set(gp[l],gp[l+1],gp[l+2]).applyMatrix4(m);nm.set(gn[l]/X,gn[l+1]/Y,gn[l+2]/Z).applyQuaternion(q).normalize();let w,c=cl;if(gu){w=[gu[l],gu[l+1],gu[l+2]];const h=l/3*4;c=[gc[h]*255,gc[h+1]*255,gc[h+2]*255,gc[h+3]*255];if(gc instanceof Uint8Array)c=[gc[h],gc[h+1],gc[h+2],gc[h+3]]}else{const h=l/3*2;if(img){const u=img[2]?1-g2[h]:g2[h];w=[(img[1]%L[0]+.01+u*.98)/L[0],1-((img[1]/L[0]|0)+.01+(1-g2[h+1])*.98)/L[1],img[0]]}else if(uv)w=[g2[h]*(uv===true?1:uv),g2[h+1]*(uv===true?1:uv),mat];else{const S=[X,Y,Z];w=[gp[l+a1]*S[a1]/e+dec,gp[l+a2]*S[a2]/e+dec*.7,mat]}if(r)w=[g2?g2[h]:0,g2?g2[h+1]:0,r]}
          T.push([[v.x,v.y,v.z],[nm.x,nm.y,nm.z],w,c])}
        const inv=X*Y*Z<0;tri(T[0],T[inv?2:1],T[inv?1:2],mx,p)}
      if(G!==geo)G.dispose();geo.dispose();return o},
    get vide(){return!n},get nb(){return n/3},
    geo(){const g=new THREE.BufferGeometry(),B=(A,k,z)=>new THREE.BufferAttribute(A.slice(0,n*k),k,z);g.setAttribute('position',B(P,3));g.setAttribute('normal',B(N,4,true));g.setAttribute('color',B(C,4,true));g.setAttribute('uvl',B(U,3));if(Q)g.setAttribute('piv',B(Q,4));return g}};
  /* une normale a 4 nombres ici : on la relit par 3 quand un paquet est remis dans un autre */
  const aj=o.ajoute;o.ajoute=(geo,...r)=>{const N4=geo.attributes.normal;if(N4.itemSize===4){const k=N4.count,A=new Float32Array(k*3);for(let i=0;i<k;i++)for(let j=0;j<3;j++)A[i*3+j]=N4.array[i*4+j]/127;geo.setAttribute('normal',new THREE.BufferAttribute(A,3))}return aj(geo,...r)};
  return o}
const boite=(x,y,z,r=.02,n=1)=>new THREE.RoundedBoxGeometry(x,y,z,n,Math.min(r,x/2.01,y/2.01,z/2.01)), cyl=(a,b,h,n=16,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o), boule=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b), carre=(l,h)=>new THREE.PlaneGeometry(l,h), tore=(r,e,a=8,b=20,arc=Math.PI*2)=>new THREE.TorusGeometry(r,e,a,b,arc);
/* une forme découpée de profil (x, y), épaisse de l, avec les bords adoucis */
const profil=(pts,l,b=.025)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:Math.max(.001,l-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});g.translate(0,0,-(l-2*b)/2);return g};
/* un volume tourné : pts = [rayon, hauteur] */
const tourne=(pts,n=24)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
/* un panneau courbé (u de gauche à droite, v de bas en haut) : f(u,v) = [x,y,z] */
function nappe(f,nu=8,nv=4){const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(u.getX(i),u.getY(i)));g.computeVertexNormals();return g}

/* les rôles : 1 carrosserie, 2 jantes, 3 vitre, 4 panneau peint. Les pièces mobiles : 1 la caisse qui penche, 2 roue arrière, 3 roue avant, 4 antenne */
const RAY=[.142,.118], ROUES=[[-.31,.285,2],[-.31,-.285,2],[.315,.29,3],[.315,-.29,3]], ANT=[-.33,.27,.1];
const geoKart=[];
/* simple : le même karting avec 4 fois moins de triangles, pour les autres joueurs, qu'on voit de plus loin */
function formeKart(simple=0){if(geoKart[simple])return geoKart[simple];const k=simple?.5:1,de=n=>Math.max(5,Math.round(n*k)),cyl=(a,b,h,n=16,o=false)=>new THREE.CylinderGeometry(a,b,h,de(n),1,o),boule=(r,a=16,b=12)=>new THREE.SphereGeometry(r,de(a),de(b)),tore=(r,e,a=8,b=20,arc=Math.PI*2)=>new THREE.TorusGeometry(r,e,simple?4:a,de(b),arc),tourne=(p,n)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),simple?14:n),boite=(x,y,z,r,n)=>simple?new THREE.BoxGeometry(x,y,z):new THREE.RoundedBoxGeometry(x,y,z,1,Math.min(r,x/2.01,y/2.01,z/2.01));
  const bloc=(x,y,z)=>new THREE.BoxGeometry(x,y,z);/* sans arrondi : pour les tout petits détails */
  const L=creeLot(),fixe=[0,0,0,0],c=[0,0,0,1],an=[...ANT,4],PI=Math.PI,NOIR='#17181c',GRIS='#3a3d45',METAL='#c3c8d0',B='#ffffff',x=(g,k,X,Y,Z,o={})=>L.ajoute(g,k,X,Y,Z,{p:c,b:.35,...o}),f=(g,k,X,Y,Z,o={})=>L.ajoute(g,k,X,Y,Z,{p:fixe,b:.35,...o});
  /* le châssis : plancher en carbone, tubes, essieux et amortisseurs */
  f(boite(.84,.022,.36,.01),NOIR,.01,.062,0,{b:.5});for(const s of[-1,1]){f(cyl(.014,.014,.8,8),METAL,.02,.085,s*.17,{rz:PI/2,b:.9});for(let i=0;i<3;i++)f(cyl(.011,.011,.022,6),METAL,-.3+i*.3,.078,s*.13,{b:.9})}
  f(cyl(.016,.016,.5,10),METAL,-.31,.142,0,{rx:PI/2,b:.9});f(cyl(.013,.013,.46,8),METAL,.315,.118,0,{rx:PI/2,b:.9});for(const s of[-1,1])for(const[X,Y]of[[.27,.15],[-.25,.17]]){f(cyl(.016,.016,.12,8),METAL,X,Y,s*.17,{rx:-s*.5,b:.9});for(let i=0;i<(simple?2:5);i++)f(tore(.024,.006,4,10),'#e8412c',X,Y-.04+i*.02,s*(.15+i*.011),{rx:PI/2-s*.5})}
  /* le nez : carénage avant, panneau peint, pare-chocs */
  x(profil([[.36,.05],[.5,.05],[.535,.085],[.525,.135],[.46,.165],[.37,.15]],.6,.02),B,0,0,0,{r:1,b:.8});for(const s of[-1,1])x(profil([[.33,.045],[.5,.045],[.52,.09],[.46,.15],[.35,.13]],.07,.02),B,0,0,s*.325,{r:1,b:.8});
  x(boite(.035,.03,.5,.012),NOIR,.545,.075,0);for(const s of[-1,1]){x(boite(.03,.034,.085,.012),'#fff3c4',.533,.125,s*.19,{b:1});x(cyl(.016,.016,.24,8),METAL,.45,.105,s*.12,{rz:PI/2,b:.9})}
  x(profil([[.2,.1],[.44,.1],[.46,.15],[.23,.262],[.18,.262]],.25,.025),B,0,0,0,{r:1,b:.8});
  /* le panneau du nez : une feuille peinte posée sur la pente, le haut de l'image vers le pilote */
  x(nappe((u,v)=>[.462-.226*v,.182+.114*v+Math.sin(v*PI)*.004,(.5-u)*-.25*-1+0]),B,0,0,0,{r:4,b:.8});
  /* les pontons, peints sur le côté */
  for(const s of[-1,1]){x(profil([[-.19,.06],[.2,.06],[.225,.1],[.17,.17],[-.15,.185],[-.2,.15]],.13,.03),B,0,0,s*.265,{r:1,b:.8});x(nappe((u,v)=>{const X=-.185+.375*u,y=.078+.098*v;return[s>0?X:-X+.005,y,s*(.334+Math.sin(v*PI)*.004)]},6,3),B,0,0,0,{r:4,b:.8});x(boite(.3,.012,.05,.005),NOIR,0,.187,s*.262,{b:.2})}
  /* le siège baquet */
  x(nappe((u,v)=>{const a=(u-.5)*2.9,h=v;return[-.115-Math.cos(a)*(.085+h*.02)-h*.075,.09+h*.26,Math.sin(a)*(.125+h*.012)]},12,4),NOIR,0,0,0,{b:.5});x(boite(.2,.03,.2,.014),GRIS,-.1,.095,0);
  /* le moteur, la batterie, le récepteur et leurs fils : c'est bien une télécommandée */
  x(boite(.12,.1,.1,.012),METAL,-.3,.2,-.13,{b:.8});for(let i=0;i<5;i++)x(boite(.13,.007,.115,.002),GRIS,-.3,.168+i*.02,-.13,{b:.6});x(cyl(.032,.032,.1,14),'#c22a22',-.3,.195,-.03,{rx:PI/2,b:.8});x(cyl(.02,.028,.12,10),METAL,-.42,.19,-.15,{rz:1.1,b:1});
  x(boite(.17,.075,.08,.012),'#1f59c9',-.31,.175,.1,{b:.5});x(boite(.1,.035,.082,.006),'#ffd23a',-.31,.18,.1,{b:.4});x(boite(.07,.035,.07,.006),NOIR,-.33,.235,.1);for(const[q,y,z]of[['#e5231f',.24,.045],['#ffc800',.25,.03],['#111318',.235,.06]])x(tore(.05,.006,5,12,PI),q,-.3,y-.03,z,{ry:.3});
  /* l'arrière : pare-chocs, feux, petite plaque */
  x(boite(.045,.05,.5,.018),B,-.475,.12,0,{r:1,b:.8});x(boite(.03,.025,.56,.01),NOIR,-.49,.075,0);for(const s of[-1,1])x(boite(.02,.034,.09,.01),'#ff2a1c',-.5,.125,s*.18,{b:1});x(boite(.012,.045,.12,.004),'#f7f4ec',-.502,.122,0);
  /* la petite vitre et le volant */
  x(nappe((u,v)=>{const a=(u-.5)*2.2;return[.155+Math.cos(a)*.07-v*.055,.25+v*.105*Math.cos(a*.55),Math.sin(a)*(.135-v*.016)]},12,4),B,0,0,0,{r:3,b:1});x(tore(.058,.011,8,20),NOIR,.07,.285,0,{ry:PI/2,rx:0,rz:0,b:.3});x(boite(.012,.02,.1,.004),GRIS,.07,.285,0);x(cyl(.01,.01,.14,8),METAL,.13,.24,0,{rz:.9});
  /* le petit pilote : combinaison, gants, casque et visière */
  x(profil([[-.17,.11],[-.02,.11],[-.02,.17],[-.06,.29],[-.12,.31],[-.18,.27]],.18,.035),'#f4f2ea',0,0,0,{b:.15});x(boite(.02,.17,.06,.008),B,-.05,.21,0,{rz:.2,r:1});for(const s of[-1,1]){x(boule(.042,10,8),'#f4f2ea',-.1,.28,s*.1,{b:.15});x(cyl(.026,.022,.1,8),'#f4f2ea',-.055,.265,s*.105,{rz:1.1,b:.15});x(cyl(.022,.019,.1,8),'#f4f2ea',.02,.27,s*.08,{rz:1.7,ry:s*.4,b:.15});x(boule(.025,8,6),NOIR,.066,.285,s*.055);x(cyl(.032,.026,.2,8),'#f4f2ea',.07,.13,s*.06,{rz:1.5,b:.15});x(boite(.05,.055,.045,.014),NOIR,.18,.13,s*.06)}
  x(boule(.092,20,14),B,-.1,.4,0,{sy:1.02,r:1,b:1});x(nappe((u,v)=>{const a=(u-.5)*2.5,b=(v-.5)*.62;return[-.1+Math.cos(a)*Math.cos(b)*.0965,.408+Math.sin(b)*.0965,Math.sin(a)*Math.cos(b)*.0965]},12,4),B,0,0,0,{r:3,b:1});x(tore(.094,.008,6,24),'#f7f4ec',-.1,.4,0,{b:.7});x(boite(.09,.03,.13,.012),NOIR,-.05,.342,0,{b:.4});
  /* le tour en caoutchouc, comme une auto-tamponneuse */
  for(const s of[-1,1]){f(cyl(.02,.02,.31,8),'#23252b',.0,.075,s*.352,{rz:PI/2,b:.25});for(const X of[-.15,.15])f(cyl(.011,.011,.07,6),METAL,X,.075,s*.33,{rx:PI/2,b:.9})}
  x(cyl(.024,.024,.56,8),'#23252b',-.505,.082,0,{rx:PI/2,b:.25});x(cyl(.02,.02,.56,8),'#23252b',.55,.062,0,{rx:PI/2,b:.25});
  /* l'arceau derrière le pilote, la prise d'air du nez, l'échappement */
  x(tore(.105,.012,6,18,PI),METAL,-.225,.33,0,{ry:PI/2,b:1});for(const s of[-1,1])x(cyl(.012,.012,.17,8),METAL,-.225,.25,s*.105,{b:1});x(boite(.03,.036,.2,.01),'#0d0e11',.523,.105,0,{b:.3});x(cyl(.03,.03,.05,12),'#8d939c',-.462,.172,-.15,{rz:1.35,b:1});x(cyl(.022,.022,.052,10),'#0d0e11',-.464,.172,-.15,{rz:1.35,b:0});
  if(!simple){/* tout ce qu'on ne voit que de près : la grille, les vis, le harnais, les coutures du siège, le radiateur, les rétroviseurs, les freins */
    for(let i=0;i<5;i++)x(bloc(.006,.034,.006),METAL,.54,.105,-.08+i*.04,{b:.9});for(const s of[-1,1]){for(const X of[-.13,-.03,.07,.16])x(cyl(.0075,.0075,.006,6),METAL,X,.194,s*.262,{b:1});
      x(bloc(.012,.15,.022),'#d8362c',-.045,.235,s*.045,{rz:.22,b:.2});x(bloc(.03,.02,.03),METAL,-.038,.2,s*.03,{b:1});x(cyl(.006,.006,.07,6),METAL,.17,.27,s*.155,{rx:s*.6,b:.9});x(bloc(.022,.034,.058),NOIR,.17,.3,s*.187,{b:.7});x(carre(.044,.024),'#a9c4d6',.158,.3,s*.187,{ry:-PI/2,b:1});
      f(cyl(.075,.075,.008,18),'#9aa0a8',-.31,.142,s*.165,{rx:PI/2,b:1});f(bloc(.045,.05,.022),'#e8b422',-.26,.165,s*.165,{b:.5});f(cyl(.06,.06,.008,16),'#9aa0a8',.315,.118,s*.205,{rx:PI/2,b:1});f(cyl(.007,.007,.17,6),METAL,.25,.1,s*.14,{rx:PI/2-.12*s,ry:.25*s,b:.9})}
    for(let i=0;i<4;i++)x(bloc(.004,.17,.005),'#c8322b',-.232+Math.abs(i-1.5)*.012,.24,-.06+i*.04,{rz:.26,b:.2});x(bloc(.028,.055,.09),GRIS,-.222,.375,0,{b:.2});
    x(bloc(.1,.085,.018),'#2a2d34',-.3,.2,-.2,{b:.7});for(let i=0;i<7;i++)x(bloc(.092,.004,.022),METAL,-.3,.168+i*.0105,-.2,{b:.8});x(tore(.045,.0085,6,14,PI*.9),'#1b1c20',-.3,.235,-.165,{ry:PI/2,b:.4});
    x(cyl(.0055,.0055,.05,5),'#d8dce2',-.3,.195,-.03,{rx:PI/2,s:1.35,b:.9});x(tore(.034,.005,5,14),'#ffc800',-.3,.195,.022,{b:.6});for(const s of[-1,1])for(const Y of[.1,.14])x(cyl(.006,.006,.006,6),METAL,-.5,Y,s*.24,{rz:PI/2,b:1});
    for(let i=0;i<4;i++)x(bloc(.07,.05,.007),NOIR,-.45,.068,-.12+i*.08,{b:.3})}
  /* les goupilles */
  for(const s of[-1,1])x(cyl(.007,.007,.06,6),METAL,.31,.23,s*.1,{b:.9}).ajoute(tore(.015,.004,4,10),METAL,.31,.25,s*.1,{p:c,b:.9});
  /* les roues : pneus lisses et ronds, jantes à 5 branches */
  for(const[X,Z,t]of ROUES){const r=RAY[t-2],l=t===2?.2:.14,p=[X,r,Z,t],s=Math.sign(Z),o={p,rx:PI/2,b:.16},w=(g,k,a={})=>L.ajoute(g,k,X,r,Z,{...o,...a}),e=l/2;
    w(tourne([[r*.62,-e*.9],[r*.86,-e],[r*.97,-e*.82],[r,-e*.5],[r,e*.5],[r*.97,e*.82],[r*.86,e],[r*.62,e*.9]],24),'#1c1d21');for(const k of simple?[0]:[-.32,0,.32])w(tourne([[r*1.002,k*l-.004],[r*1.002,k*l+.004]],24),'#0b0c0e',{b:0});
    if(!simple){/* le dessin du pneu et son liseré de couleur */for(let i=0;i<22;i++){const a=i/22*PI*2;for(const k of[-1,1])L.ajoute(bloc(.004,.022,l*.17),'#101114',X+Math.cos(a+k*.07)*r*.997,r+Math.sin(a+k*.07)*r*.997,Z+k*l*.4,{p,rz:a,b:0})}L.ajoute(tore(r*.72,.0045,5,30),B,X,r,Z+s*e*.99,{p,r:2,b:.4})}
    /* la marque du pneu, qui montre que ça tourne */for(let i=0;i<3;i++){const a=i*2.094;L.ajoute(boite(.045,.012,.004,.002),'#e9e6da',X+Math.cos(a)*r*.77,r+Math.sin(a)*r*.77,Z+s*e*1.0,{p,rz:a+PI/2,b:.1})}
    w(cyl(r*.63,r*.63,l*.8,20,true),B,{r:2,b:.9});w(tore(r*.62,.009,6,24),B,{rx:0,r:2,b:1});L.ajoute(tore(r*.62,.009,6,24),B,X,r,Z+s*e*.86,{p,r:2,b:1});L.ajoute(cyl(r*.6,r*.6,.01,18),'#24262c',X,r,Z+s*e*.3,{p,rx:PI/2,b:.4});for(let i=0;i<5;i++){const a=i*PI*.4;L.ajoute(boite(r*.52,.026,.022,.006),B,X+Math.cos(a)*r*.33,r+Math.sin(a)*r*.33,Z+s*e*.68,{p,rz:a,r:2,b:1})}L.ajoute(cyl(.022,.022,.03,8),METAL,X,r,Z+s*e*.8,{p,rx:PI/2,b:1})}
  /* l'antenne souple */
  const[ax,ay,az]=ANT;for(let i=0;i<8;i++)L.ajoute(cyl(.0055,.0065,.085,6,true),'#ecebe4',ax,ay+.04+i*.082,az,{p:an,b:.3});L.ajoute(boule(.02,10,8),'#ff4a1c',ax,ay+.69,az,{p:an,b:.8});L.ajoute(nappe((u,v)=>[ax-u*.13,ay+.56+v*.075-u*.012*(v-.5),az+Math.sin(u*5)*.01],6,2),B,0,0,0,{p:an,r:1,b:.2});
  return geoKart[simple]=L.geo()}
