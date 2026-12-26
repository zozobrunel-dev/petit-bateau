/* LA 3D, sur le portable : le labyrinthe de haies, les bonshommes bâtons et la vue à travers leurs yeux.
   Une case fait T mètres. x = vers la droite du plan, z = vers le bas du plan. Angle 0 = vers le haut du plan, là où est le soleil. */
const T=2.4, EP=.3, HAUT=2.35, OEIL=1.42;
function creeVue(cv){
  const rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});let ratio=Math.min(devicePixelRatio||1,2);rd.setPixelRatio(ratio);rd.autoClear=false;rd.info.autoReset=false;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.05,130),BRUME='#d5e6b4';sc.fog=new THREE.Fog(BRUME,5,27);
  const soleil=s=>{const h=new THREE.HemisphereLight('#fff7dc','#8fb070',2.7),d=new THREE.DirectionalLight('#ffe9b0',2.2);d.position.set(-.5,1.2,-1);s.add(h,d);return d}, lampe=soleil(sc);
  /* ---- les images, dessinées ici : feuilles, haie, sable, fleur, ciel ---- */
  const tex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  const F=(g,x,y,r,a,c,n)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(-r*.2,-r*.75,r,0);g.quadraticCurveTo(-r*.2,r*.75,-r,0);g.fill();if(n){g.strokeStyle=n;g.lineWidth=r*.07;g.beginPath();g.moveTo(-r*.8,0);g.lineTo(r*.8,0);g.stroke()}g.restore()};
  const haie=(()=>{const c=toile(512),g=c.getContext('2d'),R=graine(4);g.fillStyle='#1c4a22';g.fillRect(0,0,512,512);const C=['#1f5426','#2b6b2d','#3a8236','#4b9740','#5fab4a','#78bd55'];for(let i=0;i<2300;i++){const x=R()*512,y=R()*512,r=11+R()*11,a=R()*6.3,k=C[limite(i/2300*4+R()*2|0,0,5)];for(const X of[x,x-512,x+512])for(const Y of[y,y-512,y+512])if(X>-25&&X<537&&Y>-25&&Y<537){F(g,X,Y+4,r,a,'#0a24114d');F(g,X,Y,r,a,k,'#ffffff1c')}}return tex(c,true)})();
  const touffe=(()=>{const c=toile(256),g=c.getContext('2d'),R=graine(8),C=['#2f7430','#3f8a39','#54a045','#6cb651','#8aca62'];for(let i=0;i<46;i++){const a=R()*6.3,d=R()*78*(1-i/90),k=C[limite(i/46*3.4+R()*1.6|0,0,4)];F(g,128+Math.cos(a)*d,128+Math.sin(a)*d,23+R()*13,R()*6.3,k,'#1d50207a')}return tex(c)})();
  const fleur=(()=>{const c=toile(128),g=c.getContext('2d');for(const[r,k]of[[30,'#c9c9c9'],[27,'#fff']])for(let i=0;i<5;i++){g.fillStyle=k;g.beginPath();g.arc(64+Math.cos(i*1.257)*26,64+Math.sin(i*1.257)*26,r,0,7);g.fill()}g.fillStyle='#f5cf62';g.beginPath();g.arc(64,64,15,0,7);g.fill();return tex(c)})();
  const sable=(()=>{const c=toile(512),g=c.getContext('2d'),R=graine(6);g.fillStyle='#e0c890';g.fillRect(0,0,512,512);for(let i=0;i<2600;i++){g.fillStyle=['#d2b87c','#ecd9a8','#c7ab70','#f4e6bd'][R()*4|0];g.globalAlpha=.55;g.beginPath();g.ellipse(R()*512,R()*512,1.5+R()*5,1+R()*3.5,R()*3,0,7);g.fill()}g.globalAlpha=1;for(let i=0;i<42;i++)F(g,20+R()*472,20+R()*472,6+R()*7,R()*6.3,['#7ea645','#b98a35','#94b455','#c9a040'][R()*4|0]);return tex(c,true)})();
  const ciel=(()=>{const c=toile(1024,512),g=c.getContext('2d'),R=graine(12),q=g.createLinearGradient(0,0,0,300);q.addColorStop(0,'#5fb4e8');q.addColorStop(.62,'#b7e0ee');q.addColorStop(.86,'#f6efcb');q.addColorStop(1,BRUME);g.fillStyle=q;g.fillRect(0,0,1024,512);for(let i=0;i<9;i++){const x=60+i*108+R()*40,y=95+R()*80;for(let k=0;k<9;k++){g.fillStyle='#ffffff59';g.beginPath();g.ellipse(x+(R()-.5)*70,y+(R()-.5)*12,22+R()*24,8+R()*8,0,0,7);g.fill()}}return tex(c)})();
  const lueur=(()=>{const c=toile(128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.22,'#fff6cfd9');q.addColorStop(.5,'#ffe08a4d');q.addColorStop(1,'#ffe08a00');g.fillStyle=q;g.fillRect(0,0,128,128);return tex(c)})();
  const rayon=(()=>{const c=toile(4,128),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#000');q.addColorStop(1,'#6b5a2a');g.fillStyle=q;g.fillRect(0,0,4,128);return tex(c)})();
  const dome=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),new THREE.MeshBasicMaterial({map:ciel,side:THREE.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-2;sc.add(dome);
  const astre=new THREE.Sprite(new THREE.SpriteMaterial({map:lueur,fog:false,depthWrite:false,transparent:true}));astre.scale.setScalar(34);astre.renderOrder=-1;dome.add(astre);astre.position.set(0,42,-78);
  /* le vent dans les feuilles */
  const vent={value:0}, remue=m=>{m.onBeforeCompile=s=>{s.uniforms.vent=vent;s.vertexShader='uniform float vent;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;transformed.x+=sin(vent*1.6+ph)*.05*(position.y+.5);transformed.z+=cos(vent*1.3+ph)*.05;\n#endif')};return m};
  const mHaie=new THREE.MeshBasicMaterial({map:haie,vertexColors:true}),mSol=new THREE.MeshBasicMaterial({map:sable,vertexColors:true}),mTouffe=remue(new THREE.MeshBasicMaterial({map:touffe,alphaTest:.5,side:THREE.DoubleSide})),mFleur=remue(new THREE.MeshBasicMaterial({map:fleur,alphaTest:.5,side:THREE.DoubleSide}));
  const carre=new THREE.PlaneGeometry(1,1);
  /* un paquet de carrés qu'on remplit puis qu'on envoie d'un coup à la carte graphique */
  const paquet=()=>{const p=[],u=[],c=[],ix=[];return{p,n:()=>p.length/3,pt(x,y,z,U,V,r,g,b){p.push(x,y,z);u.push(U,V);c.push(r,g,b)},quad(a,b,d,e){ix.push(a,b,d,a,d,e)},mesh(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u),2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(c),3));g.setIndex(ix);return new THREE.Mesh(g,m)}}};
  const bosse=(x,y,z)=>.055*Math.sin(x*4.1+z*2.7+y*3)+.04*Math.sin(z*7.3-x*5.9+y*5.1);
  /* la lumière d'une face selon où elle regarde : le soleil est en haut du plan (-z) */
  const jour=(nx,nz,h)=>{const s=nz<0?1.2:nz>0?.6:.86,k=s*(.42+.72*h);return[k*(nz<0?1.06:.94),k,k*(nz<0?.8:1)]};
  let decor=null,cases=null,lab=null,cour=null;
  function detruit(){if(!decor)return;sc.remove(decor);decor.traverse(o=>{if(o.geometry&&o.geometry!==carre)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});decor=null}
  function charge(l,avecCouronne=true){
    detruit();lab=l;decor=new THREE.Group();sc.add(decor);const n=l.n,R=graine(l.g+1),M=murs(l),C=Math.ceil(n/5),lots=new Map(),lot=(x,z)=>{const k=limite(x/T/5|0,0,C-1)+limite(z/T/5|0,0,C-1)*C;let o=lots.get(k);if(!o)lots.set(k,o={h:paquet(),s:paquet(),f:[],b:[]});return o};
    cases=Array.from({length:n*n},()=>[]);const boite=(x0,z0,x1,z1)=>{for(let j=Math.floor((z0-.6)/T);j<=Math.floor((z1+.6)/T);j++)for(let i=Math.floor((x0-.6)/T);i<=Math.floor((x1+.6)/T);i++)if(i>=0&&j>=0&&i<n&&j<n)cases[j*n+i].push([x0,z0,x1,z1])};
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();
    /* une face de haie de (x,z) vers (x,z)+dir*len, qui regarde vers (nx,nz) */
    function face(x,z,dx,dz,len,nx,nz,o,feuilles){const h=o.h,A=Math.max(1,Math.round(len/.6)),B=4,b0=h.n();for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const X=x+dx*len*i/A,Z=z+dz*len*i/A,Y=HAUT*j/B,e=i%A?bosse(X,Y,Z):0;h.pt(X+nx*e,Y,Z+nz*e,(X*dx+Z*dz)/1.7,Y/1.7,...jour(nx,nz,j/B))}
      const sens=dx*nz-dz*nx>0;for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=b0+j*(A+1)+i,b=a+1,c=b+A+1,d=a+A+1;sens?h.quad(a,b,c,d):h.quad(b,a,d,c)}
      const ang=Math.atan2(nx,nz);for(let i=0;i<feuilles;i++){const u=R()*len,Y=.12+R()*(HAUT-.1),t=.34+R()*.3,L=jour(nx,nz,Y/HAUT),w=.9+R()*.35;eu.set((R()-.5)*.9,ang+(R()-.5)*1.1,R()*6.3,'YXZ');v.set(x+dx*u+nx*(.05+R()*.08),Y,z+dz*u+nz*(.05+R()*.08));s.setScalar(t);o.f.push([m4.clone().compose(v,q.setFromEuler(eu),s),L.map(k=>k*w)])}}
    const dessus=(x0,z0,x1,z1,o)=>{const h=o.h,b=h.n(),e=.02;for(const[X,Z]of[[x0,z0],[x1,z0],[x1,z1],[x0,z1]])h.pt(X,HAUT-e,Z,X/1.7,Z/1.7,1.1,1.1,.85);h.quad(b,b+3,b+2,b+1);const S=(x1-x0)*(z1-z0),N=S>.6?15:4;for(let i=0;i<N;i++){const t=.38+R()*.3,w=.92+R()*.25;eu.set((R()-.5)*.8,R()*6.3,(R()-.5)*1.4,'YXZ');v.set(x0+R()*(x1-x0),HAUT+.03+R()*.12,z0+R()*(z1-z0));s.setScalar(t);o.f.push([m4.clone().compose(v,q.setFromEuler(eu),s),[1.15*w,1.12*w,.85*w]])}};
    const poteaux=new Map(),pot=(x,y,d)=>{const k=y*(n+1)+x;poteaux.set(k,(poteaux.get(k)||0)|1<<d)};
    for(const[a,b,x,y]of M){const X=a*T,Z=b*T,L=T-2*EP;if(a===x){const o=lot(X,Z+T/2);face(X-EP,Z+EP,0,1,L,-1,0,o,12);face(X+EP,Z+EP,0,1,L,1,0,o,12);dessus(X-EP,Z+EP,X+EP,Z+T-EP,o);boite(X-EP,Z-EP,X+EP,Z+T+EP);pot(a,b,2);pot(x,y,0)}
      else{const o=lot(X+T/2,Z);face(X+EP,Z-EP,1,0,L,0,-1,o,12);face(X+EP,Z+EP,1,0,L,0,1,o,12);dessus(X+EP,Z-EP,X+T-EP,Z+EP,o);boite(X-EP,Z-EP,X+T+EP,Z+EP);pot(a,b,1);pot(x,y,3)}}
    for(const[k,d]of poteaux){const x=k%(n+1)*T,z=(k/(n+1)|0)*T,o=lot(x,z);if(!(d&1))face(x-EP,z-EP,1,0,2*EP,0,-1,o,3);if(!(d&4))face(x-EP,z+EP,1,0,2*EP,0,1,o,3);if(!(d&8))face(x-EP,z-EP,0,1,2*EP,-1,0,o,3);if(!(d&2))face(x+EP,z-EP,0,1,2*EP,1,0,o,3);dessus(x-EP,z-EP,x+EP,z+EP,o)}
    /* le sol, avec l'ombre des haies */
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=lot((i+.5)*T,(j+.5)*T).s,b=o.n(),K=8,w=[0,1,2,3].map(d=>!passe(l,i,j,d));for(let y=0;y<=K;y++)for(let x=0;x<=K;x++){const X=x/K*T,Z=y/K*T,d=Math.min(w[0]?Z:9,w[1]?T-X:9,w[2]?T-Z:9,w[3]?X:9)-EP,ao=.5+.5*limite(d/.55,0,1),om=w[0]?limite((Z-EP-1)/.18,0,1):1,r=ao*(.62+.5*om);o.pt(i*T+X,0,j*T+Z,(i*T+X)/2.6,(j*T+Z)/2.6,r,ao*(.68+.38*om),ao*(.74+.18*om))}
      for(let y=0;y<K;y++)for(let x=0;x<K;x++){const a=b+y*(K+1)+x;o.quad(a,a+K+1,a+K+2,a+1)}}
    /* les buissons fleuris */
    const col=new THREE.Color();for(const[x,y,f]of fleurs(l))for(let d=0;d<4;d++){if(passe(l,x,y,d))continue;const[a,b]=DIRS[d];col.set(FLEURS[f]);for(let i=0;i<20;i++){const u=(R()-.5)*(T-.7),X=(x+.5)*T+a*(T/2-EP-.16)+(a?0:u),Z=(y+.5)*T+b*(T/2-EP-.16)+(b?0:u);eu.set((R()-.5)*.5,Math.atan2(-a,-b)+(R()-.5)*.6,R()*6,'YXZ');v.set(X,.35+R()*1.75,Z);s.setScalar(.15+R()*.12);const L=.78+R()*.3;lot(X,Z).b.push([m4.clone().compose(v,q.setFromEuler(eu),s),[col.r*L,col.g*L,col.b*L]])}}
    const pose=(L,m)=>{if(!L.length)return;const I=new THREE.InstancedMesh(carre,m,L.length);L.forEach(([M,c],i)=>{I.setMatrixAt(i,M);I.setColorAt(i,col.setRGB(...c))});I.computeBoundingSphere();decor.add(I)};
    for(const o of lots.values()){decor.add(o.h.mesh(mHaie),o.s.mesh(mSol));pose(o.f,mTouffe);pose(o.b,mFleur)}
    cour=null;const c=n*T/2;const herbe=new THREE.Mesh(new THREE.CircleGeometry(T*1.12,40),new THREE.MeshBasicMaterial({map:haie,color:'#d8ef9a'}));herbe.rotation.x=-Math.PI/2;herbe.position.set(c,.015,c);decor.add(herbe);
    if(avecCouronne){cour=creeCouronne();cour.position.set(c,0,c);decor.add(cour)}}
  /* la récompense : une couronne d'or qui flotte sur sa colonne */
  function creeCouronne(){const g=new THREE.Group(),or=new THREE.MeshLambertMaterial({color:'#ffbe0a',emissive:'#8a5200',side:THREE.DoubleSide}),pierre=new THREE.MeshLambertMaterial({color:'#efe9da'}),cy=(a,b,h,y,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,20),m);o.position.y=y;g.add(o)};cy(.34,.4,.16,.08,pierre);cy(.22,.26,.7,.5,pierre);cy(.34,.28,.12,.9,pierre);
    const k=new THREE.Group();k.position.y=1.32;const an=new THREE.Mesh(new THREE.CylinderGeometry(.27,.23,.17,24,1,true),or);k.add(an);for(const y of[-.09,.08]){const t=new THREE.Mesh(new THREE.TorusGeometry(y<0?.23:.27,.025,8,28),or);t.rotation.x=Math.PI/2;t.position.y=y;k.add(t)}
    for(let i=0;i<7;i++){const a=i/7*6.2832,p=new THREE.Mesh(new THREE.ConeGeometry(.085,.24,4),or),b=new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),or),r=new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),new THREE.MeshLambertMaterial({color:i%2?'#2478f0':'#ee3b2f',emissive:i%2?'#0a2a66':'#5e0a05'}));p.position.set(Math.sin(a)*.27,.19,Math.cos(a)*.27);p.rotation.y=a+.785;b.position.set(Math.sin(a)*.27,.32,Math.cos(a)*.27);r.position.set(Math.sin(a)*.26,0,Math.cos(a)*.26);k.add(p,b,r)}
    const h=new THREE.Sprite(new THREE.SpriteMaterial({map:lueur,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.75}));h.scale.setScalar(1.9);h.position.y=1.32;g.add(h,k);g.tourne=k;
    const rais=new THREE.Mesh(new THREE.CylinderGeometry(.62,.42,2.3,32,1,true),new THREE.MeshBasicMaterial({map:rayon,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));rais.position.y=1.15;g.add(rais);return g}
  /* ---- le bonhomme bâton. Il regarde vers -z ---- */
  const ombre=new THREE.MeshBasicMaterial({color:'#2a3318',transparent:true,opacity:.3,depthWrite:false});
  function tissu(look){const c=toile(384,256);traceBrassard(c.getContext('2d'),look.d,384);const t=tex(c);t.anisotropy=8;return t}
  function brassard(t,r,h){const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide});for(const a of[0,Math.PI])g.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,20,1,true,a-Math.PI/2,Math.PI),m));return g}
  const baton=(l,r,m)=>{const g=new THREE.Group(),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,14),m);o.position.y=-l/2;g.add(o);return g};
  function creeBonhomme(look){const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:COULEURS[look.t][0]}),t=tissu(look),noir=new THREE.MeshBasicMaterial({color:look.t===7?'#fff':'#141a22'}),c=new THREE.Group();g.add(c);
    const tete=new THREE.Group();tete.position.y=1.56;tete.add(new THREE.Mesh(new THREE.SphereGeometry(.21,24,18),m));for(const x of[-.075,.075]){const o=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),noir);o.scale.y=1.5;o.position.set(x,.03,-.195);tete.add(o)}
    const dos=baton(.52,.055,m);dos.position.y=1.34;const J=[-1,1].map(s=>{const j=baton(.74,.052,m);j.position.set(s*.06,.82,0);c.add(j);return j}),B=[-1,1].map(s=>{const b=baton(.56,.048,m);b.position.set(s*.05,1.26,0);c.add(b);return b});
    const bd=brassard(t,.1,.21);bd.position.y=-.27;bd.rotation.y=Math.PI;B[0].add(bd);c.add(tete,dos);const o=new THREE.Mesh(new THREE.CircleGeometry(.32,24),ombre);o.rotation.x=-Math.PI/2;o.position.y=.03;g.add(o);
    return{g,bd,cle:cleLook(look),marche(p,v){const s=Math.sin(p)*.75*v;J[0].rotation.x=s;J[1].rotation.x=-s;B[0].rotation.set(-s*.8,0,-.42);B[1].rotation.set(s*.8,0,.42);c.position.y=Math.abs(Math.cos(p))*.05*v;tete.rotation.z=Math.sin(p)*.06*v},
      salue(t){J[0].rotation.set(0,0,-.13);J[1].rotation.set(0,0,.13);B[0].rotation.set(0,0,-1.02+Math.sin(t*2)*.05);B[1].rotation.set(0,0,2.55+Math.sin(t*7)*.22);c.position.y=0;tete.rotation.z=Math.sin(t*2)*.07},
      saute(t){this.salue(t);B[0].rotation.z=-2.4-Math.sin(t*9)*.2;B[1].rotation.z=2.4+Math.sin(t*9)*.2;c.position.y=Math.abs(Math.sin(t*6))*.28},
      libere(){g.traverse(o=>o.geometry?.dispose());t.dispose()}}}
  /* ---- mes bras, dessinés par-dessus tout le reste ---- */
  const devant=new THREE.Scene(),cam2=new THREE.PerspectiveCamera(50,1,.05,5);soleil(devant).position.set(-.3,1,.8);let bras=null;
  function mesBras(look){if(bras){devant.remove(bras.g);bras.g.traverse(o=>o.geometry?.dispose());bras.t.dispose()}const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:COULEURS[look.t][0]}),t=tissu(look),B=[-1,1].map(s=>{const b=baton(.62,.036,m);g.add(b);if(s<0){const k=brassard(t,.08,.165);k.position.y=-.4;b.add(k);b.k=k}return b});devant.add(g);bras={g,t,B}}
  /* ---- l'image ---- */
  const autres=new Map();let W=0,H=0,pas=0,lent=0,compte=0;
  function taille(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(w===W&&h===H)return;W=w;H=h;rd.setSize(w,h,false);cam2.aspect=w/h;cam2.updateProjectionMatrix()}
  function mesure(dt){if(dt>.2)return;lent+=dt;if(++compte<50)return;const m=lent/compte;lent=compte=0;if(m>.0235&&ratio>1){ratio=Math.max(1,ratio-.25);rd.setPixelRatio(ratio);W=0}}
  function rend(t,mains){dome.position.copy(cam.position);vent.value=t;if(cour){cour.tourne.rotation.y=t*.9;cour.tourne.position.y=1.32+Math.sin(t*2)*.05}rd.info.reset();rd.clear();rd.render(sc,cam);if(mains){rd.clearDepth();rd.render(devant,cam2)}}
  let modele=null;const demo={n:7,g:21,m:null};
  return{charge,infos:()=>({ratio,appels:rd.info.render.calls,triangles:rd.info.render.triangles}),
    /* pousse un point hors des haies */
    libre(x,z,r=.3){if(!lab)return[x,z];for(let k=0;k<3;k++){const i=limite(x/T|0,0,lab.n-1),j=limite(z/T|0,0,lab.n-1);for(const[a,b,c,d]of cases[j*lab.n+i]){const X=limite(x,a,c),Z=limite(z,b,d),u=x-X,v=z-Z,q=Math.hypot(u,v);if(q>=r)continue;if(q>1e-4){x=X+u/q*r;z=Z+v/q*r}else{const e=[x-a,c-x,z-b,d-z],m=e.indexOf(Math.min(...e));if(m===0)x=a-r;else if(m===1)x=c+r;else if(m===2)z=b-r;else z=d+r}}}return[x,z]},
    joueurs(L,moi){for(const o of autres.values()){sc.remove(o.b.g);o.b.libere()}autres.clear();for(const{c,look}of L){if(c===moi){mesBras(look);continue}const b=creeBonhomme(look);b.g.visible=false;sc.add(b.g);autres.set(c,{b,x:0,z:0,a:0,X:0,Z:0,A:0,p:0,vu:false})}if(modele)modele.g.visible=false},
    place(L){const ici=new Set();for(const[c,x,y,a]of L||[]){const o=autres.get(c);if(!o)continue;ici.add(c);o.X=x*T;o.Z=y*T;o.A=a;if(!o.vu){o.vu=true;o.x=o.X;o.z=o.Z;o.a=a}}for(const[c,o]of autres){if(!ici.has(c))o.vu=false;o.b.g.visible=o.vu}},
    /* prépare tout avant la fin de l'écran noir, pour que la première image ne saccade pas */
    chauffe(){taille();rd.compile(sc,cam);this.jeu({x:T/2,z:T/2,a:0,v:0,p:0},0,0)},
    /* à travers mes yeux. o : {x,z,a,v (vitesse 0..1),p (pas)} */
    jeu(o,t,dt,fete){taille();lampe.position.set(-.5,1.2,-1);mesure(dt);cam.clearViewOffset();const as=W/H;cam.fov=as<1?limite(2*Math.atan(Math.tan(.47)/as)*57.3,60,86):60;cam.aspect=as;cam.updateProjectionMatrix();cam.position.set(o.x,OEIL+Math.abs(Math.sin(o.p))*.045*o.v,o.z);cam.rotation.set(-.04,-o.a,Math.sin(o.p)*.006*o.v,'YXZ');
      for(const e of autres.values()){if(!e.vu)continue;const k=1-Math.exp(-dt*9),x=e.x,z=e.z;if(Math.hypot(e.X-e.x,e.Z-e.z)>4){e.x=e.X;e.z=e.Z}e.x+=(e.X-e.x)*k;e.z+=(e.Z-e.z)*k;let d=(e.A-e.a)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;e.a+=d*k;const v=dt?Math.hypot(e.x-x,e.z-z)/dt/3:0;e.p+=dt*9*Math.min(1,v*1.5);e.b.g.position.set(e.x,0,e.z);e.b.g.rotation.y=-e.a;e.b.marche(e.p,Math.min(1,v))}
      if(bras){const l=.289*as;bras.B.forEach((b,i)=>{const s=i?1:-1,w=Math.sin(o.p+(i?3.14:0))*o.v;b.position.set(s*l*.93,-.47,-.6);const h=fete?-.5:0;b.rotation.set(2.05+w*.16-h*.6,0,s*Math.min(.3,.12+l*.25),'YXZ');b.position.y+=w*.025+(fete?.1+Math.sin(t*9)*.03:0);if(b.k)b.k.rotation.set(0,0,Math.PI)})}
      rend(t,true)},
    /* le bonhomme en vitrine, dans la partie libre de l'écran (z : rectangle). pres : gros plan sur le brassard */
    vitrine(look,z,t,dt,{pres=0,gai=0}={}){taille();lampe.position.set(-.5,.9,1.3);if(lab?.g!==demo.g||lab.n!==7){charge(creeDemo(),false);this.place([])}const c=lab.n*T/2;
      if(!modele||modele.cle!==cleLook(look)){const v=modele;if(v){sc.remove(v.g);v.libere()}modele=creeBonhomme(look);sc.add(modele.g)}
      modele.g.visible=true;modele.g.position.set(c,0,c-.6);modele.g.rotation.y=Math.PI-.25+(pres?.0:Math.sin(t*.7)*.45);gai?modele.saute(t):modele.salue(t);
      cam.aspect=W/H;cam.fov=48;const f=2*Math.tan(cam.fov*Math.PI/360);if(pres){modele.g.rotation.y=Math.PI-.15;modele.salue(0);modele.g.updateMatrixWorld(true);const p=new THREE.Vector3();modele.bd.getWorldPosition(p);const d=Math.max(.5/f*H/z.h,.62/f*H/z.w);cam.position.set(p.x,p.y+.12*d,p.z+d);cam.lookAt(p)}
      else{const d=Math.max(2.15/f*H/z.h,1.75/f*H/z.w);cam.position.set(c,1.1+d*.07,c-.6+d);cam.lookAt(c,gai?1.05:.95,c-.6)}
      cam.setViewOffset(W,H,W/2-(z.x+z.w/2),H/2-(z.y+z.h/2),W,H);cam.updateProjectionMatrix();rend(t,false)}};
  /* une petite clairière avec des haies au fond, pour la vitrine : ouverte devant */
  function creeDemo(){const n=7,m=new Uint8Array(n*n).fill(3);for(let x=0;x<n;x++)m[n*(n-1)+x]&=1;for(let y=0;y<n;y++)m[y*n+n-1]&=2;for(let x=0;x<n;x++)m[n+x]&=1;for(let y=0;y<3;y++)for(const x of[1,4])m[y*n+x]&=2;return{n,g:demo.g,m}}}
