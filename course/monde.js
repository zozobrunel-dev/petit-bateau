/* LES PIÈCES DE LA MAISON en 3D : la piste, les rails, les meubles géants. x = droite du plan, z = bas du plan, y = hauteur. Une voiture = 1, une table = 9 de haut.
   creePiece(num) rend {g, hauts, sol, piste} ; « hauts » : tout ce qui passe au-dessus de la piste (transparent sur le plan de l'ordinateur). */
const PIECES=[
  {mur:'#e9d9b8',plinthe:'#fffaf0',rail:['#e5231f','#fbf7ee'],ciel:'#efe3c8',sol:'parquet'},
  {mur:'#bfe0d6',plinthe:'#ffffff',rail:['#1668e3','#fbf7ee'],ciel:'#d3e8e0',sol:'carreaux'},
  {mur:'#a9c4ea',plinthe:'#ffffff',rail:['#ff7a12','#fbf7ee'],ciel:'#c3d5ef',sol:'moquette'},
  {mur:'#c9c6bd',plinthe:'#8d8a82',rail:['#ffc800','#23252b'],ciel:'#cfccc4',sol:'beton'}
];
const MUR=31;
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* les sols, dessinés ici. Rend [image, taille d'un carreau en unités] */
function dessineSol(sorte){const R=graine(5);
  if(sorte==='parquet'){const c=toile(1024),g=c.getContext('2d'),C=['#c98f55','#c18549','#d29b62','#bb7d43','#cb945c'];for(let j=0;j<8;j++){let x=-R()*300;while(x<1024){const l=380+R()*330;for(const X of[x,x+1024]){g.fillStyle=C[R()*5|0];g.fillRect(X,j*128,l,128);g.save();g.beginPath();g.rect(X,j*128,l,128);g.clip();for(let i=0;i<16;i++){g.strokeStyle=R()<.5?'#8f582a26':'#f0c48a2e';g.lineWidth=1+R()*4;const y=j*128+R()*128;g.beginPath();g.moveTo(X,y);g.bezierCurveTo(X+l*.3,y+R()*16-8,X+l*.6,y+R()*16-8,X+l,y);g.stroke()}g.restore();g.fillStyle='#6b3f1c99';g.fillRect(X-1.5,j*128,3,128);if(x>=0)break}x+=l}g.fillStyle='#6b3f1c99';g.fillRect(0,j*128-1.5,1024,3)}return[c,13]}
  if(sorte==='carreaux'){const c=toile(512),g=c.getContext('2d');for(let j=0;j<2;j++)for(let i=0;i<2;i++){g.fillStyle='#b9b2a2';g.fillRect(i*256,j*256,256,256);const q=g.createLinearGradient(i*256,j*256,i*256+256,j*256+256);const d=(i+j)%2;q.addColorStop(0,d?'#f7f3e8':'#e59a4c');q.addColorStop(1,d?'#ece6d6':'#d98838');g.fillStyle=q;g.beginPath();g.roundRect(i*256+4,j*256+4,248,248,8);g.fill();for(let k=0;k<60;k++){g.fillStyle=d?'#cfc7b440':'#b4661f33';g.beginPath();g.arc(i*256+10+R()*236,j*256+10+R()*236,1+R()*3,0,7);g.fill()}}return[c,8]}
  if(sorte==='moquette'){const c=toile(512),g=c.getContext('2d');g.fillStyle='#e8dcc6';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const x=R()*512,y=R()*512,a=R()*6.3;g.strokeStyle=['#d3c4a8','#f6eedd','#c8b898','#efe4d0'][R()*4|0]+'99';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*9,y+Math.sin(a)*9);g.stroke()}return[c,6]}
  const c=toile(1024),g=c.getContext('2d');g.fillStyle='#a9a9a6';g.fillRect(0,0,1024,1024);for(let i=0;i<260;i++){const x=R()*1024,y=R()*1024,r=30+R()*110,k=R()<.5?'255,255,255':'70,70,75';for(const X of[x,x-1024,x+1024])for(const Y of[y,y-1024,y+1024]){const q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(${k},.07)`);q.addColorStop(1,`rgba(${k},0)`);g.fillStyle=q;g.fillRect(X-r,Y-r,2*r,2*r)}}for(let i=0;i<5000;i++){g.fillStyle=R()<.5?'#8b8b8a66':'#c6c6c266';g.fillRect(R()*1024,R()*1024,2,2)}g.strokeStyle='#75757580';g.lineWidth=5;g.strokeRect(0,0,1024,1024);return[c,19]}
/* l'asphalte de la piste, avec ses deux lignes blanches. La largeur de l'image = la largeur de la piste */
function dessineAsphalte(){const c=toile(512),g=c.getContext('2d'),R=graine(9);g.fillStyle='#4b4d54';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){g.fillStyle=['#3f4147','#5a5c64','#44464d','#686a72'][R()*4|0]+'aa';g.fillRect(R()*512,R()*512,2+R()*2,2+R()*2)}for(const x of[170,330]){const q=g.createLinearGradient(x-60,0,x+60,0);q.addColorStop(0,'#26272c00');q.addColorStop(.5,'#26272c59');q.addColorStop(1,'#26272c00');g.fillStyle=q;g.fillRect(x-60,0,120,512)}g.fillStyle='#f3f1ea';g.fillRect(10,0,14,512);g.fillRect(488,0,14,512);return c}
function creePiece(num,lum=null){
  const S=PIECES[num],c=creeCircuit(num),R=graine(num*7+3),L=creeLot(),T=creeLot(),g=new THREE.Group(),hauts=new THREE.Group();g.add(hauts);
  const W=LARGE,H=HAUTE,uv1=(geo,xz)=>{geo.setAttribute('uv1',new THREE.BufferAttribute(new Float32Array(xz),2));return geo};
  const eclaire=m=>{if(lum){m.lightMap=lum;lum.channel=1;m.lightMapIntensity=Math.PI*1.12}return m};
  /* ---- le sol ---- */
  const[img,car]=dessineSol(S.sol),tSol=texture(img,true),pl=new THREE.PlaneGeometry(W,H);pl.rotateX(-Math.PI/2);pl.translate(W/2,0,H/2);{const p=pl.attributes.position,u=pl.attributes.uv,l=[];for(let i=0;i<4;i++){u.setXY(i,p.getX(i)/car,-p.getZ(i)/car);l.push(p.getX(i)/W,1-p.getZ(i)/H)}uv1(pl,l)}
  const sol=new THREE.Mesh(pl,eclaire(new THREE.MeshBasicMaterial({map:tSol})));g.add(sol);
  /* ---- les rubans qui suivent la piste ---- */
  const n=c.n,px=(i,d)=>c.X[i]-Math.sin(c.A[i])*d,pz=(i,d)=>c.Y[i]+Math.cos(c.A[i])*d,Y0=.05;
  function ruban(d0,d1,h0,h1,mat,{coul=null,cu=null,pasC=1,bas=null}={}){/* une bande entre les écarts d0 et d1 */
    const P=[],U=[],U1=[],C=[],I=[],k=new THREE.Color();for(let i=0;i<n;i++){const a=i,b=(i+1)%n,z=coul?coul[Math.floor(i*c.pas/pasC)%2]:'#fff';k.set(z);const v=P.length/3;for(const[q,d,h,uu,vv]of[[a,d0,h0,0,i],[a,d1,h1,1,i],[b,d0,h0,0,i+1],[b,d1,h1,1,i+1]]){const X=px(q,d),Z=pz(q,d),y=h===null?Math.max(0,c.H[q]-.6):c.H[q]+h;P.push(X,y,Z);U.push(uu,vv*c.pas/(2*PISTE));U1.push(X/W,1-Z/H);const o=h===null?.62:1;C.push(k.r*o,k.g*o,k.b*o)}I.push(v,v+2,v+1,v+1,v+2,v+3)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));uv1(geo,U1);geo.setIndex(I);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);g.add(m);return m}
  const mP=eclaire(new THREE.MeshBasicMaterial({map:texture(dessineAsphalte(),true),side:THREE.DoubleSide})),mB=eclaire(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})),mR=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const piste=[ruban(-PISTE,PISTE,Y0,Y0,mP)];const vib=['#e5231f','#f7f4ec'];piste.push(ruban(-BORD,-PISTE,Y0+.05,Y0,mB,{coul:vib,pasC:1}),ruban(PISTE,BORD,Y0,Y0+.05,mB,{coul:vib,pasC:1}));
  const rails=[];for(const s of[-1,1]){const r=(a,b,h,j)=>s>0?ruban(a,b,h,j,mR,{coul:S.rail,pasC:3}):ruban(-b,-a,j,h,mR,{coul:S.rail,pasC:3});rails.push(r(BORD,BORD+.05,Y0,.5),r(BORD+.05,BORD+.27,.5,.5),r(BORD+.27,BORD+.32,.5,null))}
  if(c.pont)piste.push(ruban(-BORD-.3,BORD+.3,null,null,new THREE.MeshLambertMaterial({color:'#5b5d66',side:THREE.DoubleSide})));
  /* la ligne de départ à damier et les cases de la grille */
  const pose=(i,d,l,e,mat,y=Y0+.012)=>{const p=new THREE.PlaneGeometry(l,e);p.rotateX(-Math.PI/2);const m=new THREE.Mesh(p,mat);m.position.set(px(i,d),c.H[i]+y,pz(i,d));m.rotation.y=-c.A[i];g.add(m);return m};
  {const k=toile(256,64),q=k.getContext('2d');for(let j=0;j<3;j++)for(let i=0;i<12;i++){q.fillStyle=(i+j)%2?'#f7f4ec':'#1c1d21';q.fillRect(i*21.34,j*21.34,21.4,21.4)}const t=texture(k);t.rotation=0;const m=pose(0,0,2*PISTE,1.1,new THREE.MeshBasicMaterial({map:t}));m.rotation.y=-c.A[0]+Math.PI/2;
    const bl=new THREE.MeshBasicMaterial({color:'#f3f1ea'});for(let r=0;r<REGLES.PLACES;r++){const p=place(c,r),i=mod(Math.round(p.i+.62/c.pas),n);pose(i,p.d,.09,.95,bl)}}
  /* ---- les panneaux des virages ---- */
  const fleche=(()=>{const k=toile(256,128),q=k.getContext('2d');q.fillStyle=S.rail[0];q.fillRect(0,0,256,128);q.strokeStyle=S.rail[1];q.lineWidth=22;q.lineJoin='miter';for(const x of[52,128,204]){q.beginPath();q.moveTo(x-22,22);q.lineTo(x+22,64);q.lineTo(x-22,106);q.stroke()}return texture(k)})(),mF=new THREE.MeshBasicMaterial({map:fleche,side:THREE.DoubleSide});
  for(let i=0,der=-99;i<n;i++){if(Math.abs(c.K[i])<.13||i-der<7||c.H[i]>.3)continue;const s=-Math.sign(c.K[i]),X=px(i,s*(BORD+.75)),Z=pz(i,s*(BORD+.75));let libre=true;for(let j=0;j<n;j+=2){const e=Math.min(mod(i-j,n),mod(j-i,n));if(e>10&&Math.hypot(c.X[j]-X,c.Y[j]-Z)<BORD+.7)libre=false}if(!libre||X<.5||Z<.5||X>W-.5||Z>H-.5)continue;der=i;const p=new THREE.PlaneGeometry(1.7,.85);if(s>0){const u=p.attributes.uv;for(let k=0;k<4;k++)u.setX(k,1-u.getX(k))}const m=new THREE.Mesh(p,mF);m.position.set(X,.95,Z);
    /* le panneau regarde le milieu du virage */
    m.rotation.y=Math.atan2(-s*-Math.sin(c.A[i]),-s*Math.cos(c.A[i]));g.add(m);L.ajoute(cyl(.05,.05,.6,6),'#3a3c44',X,.3,Z)}
  /* ---- le portique de départ ---- */
  {const k=toile(1024,128),q=k.getContext('2d');q.fillStyle='#f7f4ec';q.fillRect(0,0,1024,128);for(const x0 of[0,832])for(let j=0;j<4;j++)for(let i=0;i<6;i++){q.fillStyle=(i+j)%2?'#f7f4ec':'#1c1d21';q.fillRect(x0+i*32,j*32,32,32)}q.fillStyle='#e5231f';q.font='italic 800 104px Titre,"Arial Narrow",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('DÉPART',512,70);const t=texture(k),a=c.A[0];for(const s of[-1,1]){const X=px(0,s*(BORD+.6)),Z=pz(0,s*(BORD+.6));L.ajoute(cyl(.12,.12,3.4,10),'#f7f4ec',X,1.7,Z).ajoute(cyl(.3,.34,.2,12),'#e5231f',X,.1,Z)}
    for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2*BORD+1.4,.85),new THREE.MeshBasicMaterial({map:t}));m.position.set(c.X[0]+s*Math.cos(a)*.06,3.2,c.Y[0]+s*Math.sin(a)*.06);m.rotation.y=-a+s*Math.PI/2;hauts.add(m)}}
  /* ---- le pont ---- */
  if(c.pont){const i=c.pont[0];for(const e of[-9,9])for(const s of[-1,1]){const j=mod(i+Math.round(e/c.pas),n);L.ajoute(boite(.8,c.H[j],.8,.08),'#e2574c',px(j,s*(BORD-.3)),c.H[j]/2-.4,pz(j,s*(BORD-.3)),{ry:-c.A[j]})}}
  /* ---- les murs, avec une fenêtre et une porte ---- */
  const V=creeLot(),mur=(x,z,l,ry)=>{V.ajoute(new THREE.PlaneGeometry(l,MUR),S.mur,x,MUR/2,z,{ry});L.ajoute(boite(l,1.5,.35,.1),S.plinthe,x,.75,z,{ry})};mur(W/2,0,W,0);mur(W/2,H,W,Math.PI);mur(0,H/2,H,Math.PI/2);mur(W,H/2,H,-Math.PI/2);V.ajoute(new THREE.PlaneGeometry(W,H),'#fbf8f0',W/2,MUR,H/2,{rx:Math.PI/2});
  const fenetre=(x,z,l,h,y,ry)=>{const G=new THREE.Group();G.position.set(x,y,z);G.rotation.y=ry;const k=toile(256,256),q=k.getContext('2d'),d=q.createLinearGradient(0,0,0,256);d.addColorStop(0,'#8fcaf2');d.addColorStop(1,'#eaf7ff');q.fillStyle=d;q.fillRect(0,0,256,256);q.fillStyle='#ffffffcc';for(const[a,b,r]of[[70,80,26],[100,72,34],[134,84,24],[190,150,20],[212,144,26]]){q.beginPath();q.arc(a,b,r,0,7);q.fill()}q.fillStyle='#7fb561';q.beginPath();q.moveTo(0,256);q.lineTo(0,214);q.quadraticCurveTo(70,180,140,214);q.quadraticCurveTo(200,190,256,218);q.lineTo(256,256);q.fill();const v=new THREE.Mesh(new THREE.PlaneGeometry(l,h),new THREE.MeshBasicMaterial({map:texture(k),fog:false}));v.position.z=.15;G.add(v);const m=creeLot(),b='#fffdf6';for(const s of[-1,1]){m.ajoute(boite(.9,h+1.6,.7,.1),b,s*(l/2+.3),0,.3).ajoute(boite(l+1.6,.9,.7,.1),b,0,s*(h/2+.3),.3)}m.ajoute(boite(.5,h,.5,.1),b,0,0,.3).ajoute(boite(l+3,.5,1.6,.1),b,0,-h/2-.8,.8);G.add(new THREE.Mesh(m.geo(),mObj));g.add(G)};
  const porte=(x,z,ry,col='#fffaf0')=>{const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;const m=creeLot();m.ajoute(boite(11.6,26,.5,.1),'#d8d0bd',0,13,.1).ajoute(boite(10.4,25,.6,.1),col,0,12.5,.25);for(const[a,b]of[[7,8],[18,9]])m.ajoute(boite(7,b,.3,.12),col,0,a,.55);m.ajoute(boule(.45),'#d8a93a',4.2,12,1).ajoute(cyl(.15,.15,.8,8),'#d8a93a',4.2,12,.7,{rx:Math.PI/2});G.add(new THREE.Mesh(m.geo(),mObj));g.add(G)};
  const mObj=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  /* ---- les meubles : B = une boîte aux bords ronds, C = un cylindre, en couleurs ---- */
  const O={ombre:.3},B=(x,y,z,l,h,p,col,r=.4,o={})=>(o.haut?T:L).ajoute(boite(l,h,p,r,3),col,x,y,z,{...O,...o}),C=(x,y,z,r0,r1,h,col,o={},k=20)=>(o.haut?T:L).ajoute(cyl(r0,r1,h,k),col,x,y,z,{...O,...o});
  const pieds=(x0,z0,x1,z1,h,col,r=.42)=>{for(const x of[x0,x1])for(const z of[z0,z1])C(x,h/2,z,r,r*.7,h,col,{},12)};
  const chaise=(x,z,ry,col)=>{const k=creeLot(),b='#a96f3a';for(const a of[-2.5,2.5])for(const d of[-2.5,2.5])k.ajoute(cyl(.32,.25,d<0?12.5:5.6,10),b,a,d<0?6.2:2.8,d,O);k.ajoute(boite(6,.7,6,.3,3),col,0,5.8,0,O).ajoute(boite(5.2,3.2,.5,.25,3),col,0,10.6,-2.5,O).ajoute(boite(5,.4,.35,.1),b,0,2.6,2.5,O).ajoute(boite(5,.4,.35,.1),b,0,2.6,-2.5,O);L.ajoute(k.geo(),'#fff',x,0,z,{ry})};
  const plante=(x,z,s=1)=>{C(x,2*s,z,2.1*s,1.5*s,4*s,'#d9663c');C(x,4*s,z,2.3*s,2.3*s,.6*s,'#e2774c');for(let i=0;i<15;i++){const a=i*2.4,h=(6+R()*8)*s,r=(.8+R()*2.6)*s;L.ajoute(boule(1.25*s,10,8),['#3f8f3d','#56a94a','#2f7a38'][i%3],x+Math.cos(a)*r,h,z+Math.sin(a)*r,{sx:.42,sy:1.7,sz:1,ry:-a,rz:-.5})}C(x,6*s,z,.2*s,.25*s,6*s,'#5d8a3a')};
  const livre=(x,y,z,l,p,h,col,ry=0)=>{const k=creeLot();k.ajoute(boite(l,h,p,.06),col).ajoute(boite(l-.12,h-.25,p-.12,.02),'#fbf6e6',.12,0,0);L.ajoute(k.geo(),'#fff',x,y+h/2,z,{ry})};
  const cube=(x,z,s,col,ry=0,y=0)=>B(x,y+s/2,z,s,s,s,col,.18,{ry});
  if(num===0){
    fenetre(9,0,11,14,17,0);porte(68,0,0);fenetre(0,33,12,14,17,Math.PI/2);
    /* le canapé */
    B(34.5,2.9,5.2,24,3.4,9.6,'#2f7f86',.7);B(34.5,7.2,1.8,24,8,2.8,'#2f7f86',1);for(const s of[-1,1]){B(34.5+s*11.2,4.6,5.4,2.8,6.4,10,'#2a727a',1);B(34.5+s*4.9,5.5,5.8,9.2,2.2,8,'#3a939b',.8)}for(const x of[24,45])for(const z of[1.4,9.2])C(x,.6,z,.45,.35,1.2,'#7a4a24');B(27.5,8.2,4.6,5,4.6,1.7,'#f2b632',.8,{rx:-.35,rz:.2});B(42,8.2,4.6,4.8,4.4,1.7,'#e8603c',.8,{rx:-.35,rz:-.15});
    /* la table basse, au-dessus de la piste */
    pieds(30.2,16.4,44.8,28.7,5.4,'#8a5429',.45);B(37.5,5.7,22.5,17,.8,14.6,'#b87840',.3,{haut:1});B(33,6.7,19.5,4.6,.9,3.4,'#d8412f',.1,{haut:1,ry:.3});C(42,7,25,1.1,.9,1.9,'#f7f4ec',{haut:1});B(37,6.35,26,1.4,.5,4.4,'#26282e',.2,{haut:1,ry:-.5});
    /* le fauteuil */
    B(60.5,2.8,24.5,9,3,9,'#e0762f',.8);B(64,6.4,24.5,2.6,7.6,9,'#e0762f',1);for(const s of[-1,1])B(60.5,4.4,24.5+s*4.2,8.6,4.6,1.9,'#cf6a27',.8);B(59.8,4.8,24.5,6.6,1.6,6.4,'#f0914c',.7);for(const x of[57,64])for(const z of[21,28])C(x,.6,z,.4,.3,1.2,'#7a4a24');
    /* la télé, au mur, et son meuble bas */
    B(75.6,15,24,.6,11,19,'#1d1f25',.2);B(75.2,15,24,.1,10,18,'#3d6f9e',.05);
    plante(60.5,31.8,.75);plante(4,5,.95);
    /* un tapis, un pouf, une manette, des petits soldats de plomb... */
    L.ajoute(cyl(6.6,6.6,.12,40),'#f4ead6',17.5,.06,28.5).ajoute(cyl(5.2,5.2,.14,40),'#d8553c',17.5,.08,28.5).ajoute(cyl(3.6,3.6,.16,40),'#f4ead6',17.5,.1,28.5);C(18,1.9,29,3,3.2,3.4,'#f2b632',{},28);L.ajoute(boule(3,24,12),'#f6c24a',18,3.6,29,{sy:.25});
    C(49.6,.4,3.4,2,2.2,.8,'#3a3c44');C(49.6,11,3.4,.18,.18,21,'#3a3c44');C(49.6,22,3.4,2,3.8,5,'#fff0c4',{ombre:0});
    livre(52,0,27.5,5,3.6,.8,'#3a6fc4',.4);livre(51.8,.8,27.8,4.4,3.2,.7,'#e5b52f',.1);livre(52.2,1.5,27.4,4,3,.6,'#c7402f',.7);
    {const k=creeLot();k.ajoute(boite(4,1,2.4,.45,4),'#f4f4ef').ajoute(boite(1.5,1.1,2,.5,4),'#f4f4ef',-1.7,-.1,.9,{ry:.4}).ajoute(boite(1.5,1.1,2,.5,4),'#f4f4ef',1.7,-.1,.9,{ry:-.4});for(const[x,z,q]of[[1.2,-.5,'#e5231f'],[1.7,0,'#1668e3'],[.7,0,'#ffc800'],[1.2,.5,'#1fa64a']])k.ajoute(cyl(.2,.2,.2,10),q,x,.55,z);for(const x of[-1.2,.1])k.ajoute(cyl(.32,.26,.5,12),'#33353c',x,.65,x<0?-.2:.7);L.ajoute(k.geo(),'#fff',30,.6,33.3,{ry:.5})}
  }
  if(num===1){
    fenetre(38,0,16,11,18.5,0);porte(0,14,Math.PI/2);
    /* le plan de travail, le four et l'évier */
    B(30,5.4,3.7,44,10.8,7,'#f3efe4',.15);B(30,11.1,3.9,45,.7,7.8,'#8c5a33',.12);for(let i=0;i<7;i++){const x=11.2+i*6.27;if(i===4)continue;B(x,5.6,7.3,5.8,8.6,.25,'#2f8f83',.12);B(x,9,7.6,2.4,.3,.35,'#e6d9b8',.1)}
    B(36.3,5.6,7.35,6,9,.3,'#2b2d33',.12);B(36.3,5,7.5,4.6,4.6,.2,'#5f6a78',.1);B(36.3,8.9,7.65,4.4,.3,.4,'#cfd3d8',.1);C(18,12.4,4,1.7,1.5,1.9,'#d8412f');C(18,13.5,4,1.8,1.8,.3,'#2b2d33');C(47,13,3.6,.9,.9,3,'#f7f4ec');for(const x of[23,24.6,26])L.ajoute(boule(.95),x===24.6?'#e5b52f':'#d8412f',x,12.3,4+(x===26?.8:0));
    /* le frigo */
    B(65.5,11,4.7,10,22,8.6,'#e8edf0',.6);B(65.5,16,9.15,9.4,11,.3,'#f6f9fa',.3);B(65.5,5.4,9.15,9.4,9,.3,'#f6f9fa',.3);for(const y of[13,8])B(61.6,y,9.6,.4,3.6,.4,'#9aa3ab',.15);for(const[x,y,q]of[[64,18,'#e5231f'],[67,16.5,'#ffc800'],[68.4,19,'#1668e3']])B(x,y,9.4,1.1,1.1,.2,q,.1);
    /* la grande table */
    pieds(29.6,20.6,58.6,33.6,9,'#a96f3a',.62);B(44.1,9.5,27.1,33,1,17,'#c98a4d',.4,{haut:1});C(44,11,27,2.8,1.6,2.2,'#4b8fd0',{haut:1});for(const[x,z,q]of[[43,26.4,'#ff8a1f'],[45,26.6,'#ff9a33'],[44,28,'#ff8a1f']])T.ajoute(boule(1.1),q,x,12,z);C(53,10.1,31,1.7,1.7,.25,'#f7f4ec',{haut:1});C(35,10.1,23,1.7,1.7,.25,'#f7f4ec',{haut:1});C(37.6,11,22,.6,.5,2,'#9fd3ea',{haut:1});
    chaise(43.8,17.2,0,'#e4b23a');chaise(61.8,27,-Math.PI/2,'#e4b23a');chaise(29.2,27.4,Math.PI/2,'#e4b23a');
    /* la gamelle du chien, une orange tombée, une boîte de céréales */
    C(63.5,.7,34.6,1.9,2.4,1.4,'#e5432f',{},28);C(63.5,1.42,34.6,1.6,1.6,.1,'#8a5a33',{},24);for(let i=0;i<14;i++)L.ajoute(boule(.26,8,6),'#a06a3c',63.5+Math.cos(i*2.4)*(.3+R()*1),1.55,34.6+Math.sin(i*2.4)*(.3+R()));for(const[x,z]of[[60.6,35.5],[61,34],[66,33]])L.ajoute(boule(.26,8,6),'#a06a3c',x,.25,z);
    L.ajoute(boule(1.05,20,14),'#ff8a1f',28,1.05,20,O).ajoute(cyl(.12,.12,.2,6),'#4c8a3a',28,2.1,20);
    B(11.5,3.2,14.5,3.4,6.4,1.5,'#ffc800',.08,{ry:.5});B(11.86,3.8,15.15,2.6,2.6,.1,'#e5231f',.05,{ry:.5});B(11.8,1.3,15.15,2.6,1,.1,'#f7f4ec',.05,{ry:.5});
    C(72.8,3,4.2,2,1.7,6,'#7d8790');C(72.8,6.2,4.2,2.1,2.1,.5,'#5d666e');plante(4.4,5,.85);
    C(27.4,.12,33.5,1.5,1.5,.12,'#cfd3d8',{},24);B(9.8,.3,36.6,3.4,.2,.5,'#cfd3d8',.08,{ry:.2});B(12.6,.35,36,2.8,.45,.7,'#e5231f',.2,{ry:.2});
  }
  if(num===2){
    fenetre(28,0,14,14,17,0);porte(76,38,-Math.PI/2);
    /* le lit : la piste passe dessous ! */
    pieds(46,1.6,66,21.4,3.4,'#8a5429',.6);B(56,4.4,11.6,22,1.6,21.6,'#a96f3a',.3,{haut:1});B(56,6.6,11.8,21,3.2,20.6,'#f7f4ec',1,{haut:1});B(56,7.2,15,21.8,2.8,15,'#3f6fc9',1,{haut:1});B(56,8.7,8.2,21.9,.7,2.6,'#f7f4ec',.3,{haut:1});for(const s of[-1,1])B(56+s*5,8.8,3.9,8.6,2.2,4.6,'#fff',1,{haut:1});B(56,8,.7,23,12,1.1,'#a96f3a',.5,{haut:1});for(const[x,z]of[[50,14],[54,18],[60,13],[63,19],[57,15],[50,20]])T.ajoute(cyl(.9,.9,.1,5),'#ffd23a',x,8.62,z,{ry:x});
    /* l'armoire */
    B(4.4,12,11,8,24,17,'#e6c48c',.2);for(const s of[-1,1]){B(8.5,12.4,11+s*4.1,.3,21,7.6,'#f1d6a4',.15);C(8.9,12,11+s*.9,.25,.25,1.6,'#8a5429')}
    /* le coffre à jouets et la commode */
    B(66,5.5,41.8,15,11,7,'#f7f4ec',.3);for(let i=0;i<3;i++){B(66,2.4+i*3.3,38.2,13.6,2.8,.3,['#e8603c','#f2b632','#3a939b'][i],.12);for(const s of[-1,1])L.ajoute(boule(.35),'#fff',66+s*3.6,2.4+i*3.3,37.9)}C(62,12.6,41.6,1.4,1.6,3,'#7d3fe0');C(62,15.6,41.6,1.6,2.8,3.4,'#ffe9b0',{ombre:0});for(let i=0;i<5;i++)B(68.5+i*1,13,41.5,.8,4-(i%2)*.7,3,['#1668e3','#e5231f','#1fa64a','#ffc800','#7d3fe0'][i],.06);
    /* le nounours */
    {const b='#b9773f',k='#e3b27a';for(const[x,y,z,r,q,s=1]of[[42.5,2.9,21.5,2.7,b,1.1],[42.5,6.6,21.5,2.1,b],[40.9,8.3,21.5,.8,b],[44.1,8.3,21.5,.8,b],[42.5,6.1,23.2,.95,k],[42.5,2.7,23.4,1.6,k],[40.4,1.1,24.2,1.15,b],[44.6,1.1,24.2,1.15,b],[39.9,3.7,22.4,.95,b,1.3],[45.1,3.7,22.4,.95,b,1.3]])L.ajoute(boule(r,20,14),q,x,y,z,{...O,sy:s});for(const x of[41.7,43.3])L.ajoute(boule(.26),'#1c1d21',x,7.2,23.25);L.ajoute(boule(.36),'#1c1d21',42.5,6.4,24.1);B(42.5,4.9,23,1.8,.7,.5,'#e5231f',.2)}
    /* les cubes, les crayons, la balle, le petit train */
    cube(48.6,27.6,2.4,'#e5231f',.3);cube(51.2,26.2,2.4,'#ffc800',-.2);cube(49.9,27,2.4,'#1668e3',.5,2.4);cube(39,30.6,2.2,'#1fa64a',.6);L.ajoute(boule(2,24,16),'#ff64a8',60,2,35.5,O).ajoute(new THREE.TorusGeometry(2,.2,8,30),'#fff',60,2,35.5,{rx:1.2});
    for(const[x,z,q,a]of[[21,10.6,'#e5231f',.1],[24.5,11.6,'#1fa64a',-.2],[28.5,11,'#ffc800',.35]]){C(x,.35,z,.35,.35,4.6,q,{rz:Math.PI/2,ry:a},6);L.ajoute(new THREE.ConeGeometry(.35,.8,6),'#f0d2a0',x+2.7*Math.cos(a),.35,z-2.7*Math.sin(a),{rz:-Math.PI/2,ry:a})}
    for(let i=0;i<3;i++){const x=13.5+i*3.5,z=34.4,q=['#e5231f','#1668e3','#1fa64a'][i];B(x,1.1,z,3,1.2,1.7,q,.15);if(i)B(x,2.1,z,2.4,1,1.2,i>1?'#ffc800':'#f7f4ec',.2);else{C(x-.4,2.2,z,.7,.7,1.8,'#2b2d33',{rz:Math.PI/2});C(x-.9,3.1,z,.3,.2,.9,'#ffc800');B(x+1,2.6,z,1,1.9,1.5,q,.15)}for(const a of[-.9,.9])for(const b of[-.85,.85])C(x+a,.5,z+b,.5,.5,.25,'#2b2d33',{rx:Math.PI/2},14)}
    L.ajoute(cyl(7,7,.12,40),'#8cc1e8',53.4,.06,42,{sz:.36,sx:.68}).ajoute(cyl(5.4,5.4,.14,40),'#f7f4ec',53.4,.08,42,{sz:.32,sx:.68});livre(39.6,0,14,4.6,3.4,.8,'#7d3fe0',.5);livre(39.4,.8,14.2,4.2,3,.7,'#ff7a12',.2);
  }
  if(num===3){
    fenetre(56,0,12,7,24,0);
    /* la grande porte du garage */
    for(let i=0;i<6;i++)B(75.7,2.3+i*4.2,22,.5,4,28,'#eceae2',.15);for(const s of[-1,1])B(75.5,12.8,22+s*14.6,.9,26,1.2,'#8d8a82',.1);
    /* l'établi et le panneau à outils */
    B(26,9.6,4,34,1,8,'#b87840',.12);for(const x of[10,26,42])for(const z of[1.2,7])B(x,4.6,z,1.1,9.2,1.1,'#8a5429',.1);B(26,2.6,4,33,.5,7,'#9c6a3a',.1);B(26,17,.4,30,9,.4,'#d9b787',.1);
    B(15,4.4,4,6,3.2,5,'#c98a4d',.12);B(23.5,4,4,5,2.4,4.6,'#d9a766',.12);C(33,4.8,4,1.8,1.8,4,'#d8412f');C(37,4.4,4,1.6,1.6,3.2,'#1668e3');
    B(16,12,4,3.4,3.8,4,'#d8412f',.3);C(16,14.6,4,.3,.3,2,'#b9bec6');B(36,11.2,4,5,2,3,'#4a4d55',.3);for(const[x,q]of[[16,'#e5231f'],[19,'#1668e3'],[22,'#ffc800']]){C(x,16.5,.9,.25,.25,4,'#b9bec6');C(x,19.6,.9,.45,.45,2.6,q)}B(27,18.4,.9,3.6,1.3,.6,'#b9bec6',.1);C(27,15.6,.9,.3,.3,5,'#8a5429');C(33,17,.9,1.9,1.9,.25,'#cfd3d8',{rx:Math.PI/2},24);
    /* les pneus */
    const pneu=(x,y,z,r=4,o={})=>{L.ajoute(new THREE.TorusGeometry(r*.72,r*.29,14,36),'#26272c',x,y,z,{rx:Math.PI/2,sz:1.15,...o}).ajoute(cyl(r*.46,r*.46,r*.42,24),'#b9bec6',x,y,z,o.rx===0?{rx:Math.PI/2}:{})};pneu(17.5,1.35,26.8);pneu(17.8,3.95,26.6);pneu(17.3,6.5,26.9);pneu(72.6,4.2,5.4,4.2,{rx:0,ry:.6});
    /* la boîte à outils */
    B(43.5,2,40.2,11,4,5.2,'#e5231f',.3);B(43.5,4.5,40.2,11.3,1,5.5,'#c21d1a',.3);B(43.5,5.8,40.2,5,.5,.7,'#2b2d33',.2);for(const s of[-1,1]){B(43.5+s*2.3,5.3,40.2,.5,1.2,.7,'#2b2d33',.1);B(43.5+s*3.6,3.9,42.95,1.1,1.4,.3,'#b9bec6',.1)}
    /* une clé, un tournevis, des boulons */
    {const k=creeLot();k.ajoute(boite(6,.35,.8,.12),'#b9bec6');for(const s of[-1,1])k.ajoute(new THREE.TorusGeometry(.75,.28,8,18,s>0?6.3:4.4),'#b9bec6',s*3.3,0,0,{rx:Math.PI/2,rz:0,ry:0});L.ajoute(k.geo(),'#fff',23.5,.3,33.4,{ry:.12})}
    C(24.4,.55,22.6,.55,.55,2.6,'#ffc800',{rz:Math.PI/2,ry:-.7},10);C(26.8,.5,24.6,.16,.16,3.6,'#cfd3d8',{rz:Math.PI/2,ry:-.7},8);for(const[x,z]of[[22.6,30.4],[24,31.6],[12.4,22],[50.2,35.6],[61.6,9.6]])L.ajoute(new THREE.TorusGeometry(.42,.2,6,6),'#c9ced4',x,.22,z,{rx:Math.PI/2});
    /* les pots de peinture et les plots */
    for(const[x,z,y,q]of[[62.8,31.6,0,'#1668e3'],[65.8,30.4,0,'#1fa64a'],[64.2,31,3.4,'#ffc800']]){C(x,y+1.6,z,1.45,1.45,3.2,'#d5d8dc',{},24);C(x,y+1.6,z,1.48,1.48,1.7,q,{},24);C(x,y+3.25,z,1.5,1.5,.2,'#b9bec6',{},24)}
    const plot=(x,z)=>{L.ajoute(new THREE.ConeGeometry(.95,3,18),'#ff7a12',x,1.65,z).ajoute(cyl(.5,.68,.7,18),'#fff',x,1.7,z).ajoute(boite(2.3,.25,2.3,.1),'#e5660a',x,.13,z)};plot(57,11);plot(34.2,8.9+3);plot(4,43.5);plot(75-1.5,44);
    /* une flaque d'huile, une boîte en carton, un balai */
    L.ajoute(cyl(2.2,2.2,.03,30),'#4d4e52',15.8,.03,33.6,{sz:.6}).ajoute(cyl(1,1,.03,20),'#4d4e52',18.6,.03,34.6);B(4.6,3.6,6,7,7.2,7,'#c99a62',.1,{ry:.12});B(4.6,7.25,6,1.2,.06,7.05,'#ead3a4',.02,{ry:.12});
  }
  const mT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),objets=new THREE.Mesh(L.geo(),mObj),murs=new THREE.Mesh(V.geo(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));g.add(objets,murs);if(!T.vide)hauts.add(new THREE.Mesh(T.geo(),mT));
  return{g,hauts,mT,sol,piste,rails,objets,murs,c,ciel:S.ciel,libere(){g.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.map?.dispose();m.dispose()}});lum?.dispose()}}}
/* la lumière d'une pièce */
function lumieres(sc){sc.add(new THREE.HemisphereLight('#fffaf0','#a08f78',2.35));const d=new THREE.DirectionalLight('#ffe6bd',1.9);d.position.set(-.55,1,-.75);sc.add(d);return d}
/* LA VUE DU PORTABLE : ma voiture vue de derrière, et les autres */
function creeVue(cv){
  const rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});let ratio=Math.min(devicePixelRatio||1,2);rd.setPixelRatio(ratio);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(64,1,.08,140);lumieres(sc);let piece=null,num=-1,W=0,H=0,lent=0,compte=0,t=0;
  const ombreT=(()=>{const c=toile(128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,10,64,64,62);q.addColorStop(0,'#000c');q.addColorStop(.55,'#0007');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,128,128);return texture(c)})(),mO=new THREE.MeshBasicMaterial({map:ombreT,transparent:true,depthWrite:false}),gO=new THREE.PlaneGeometry(1.35,.95);gO.rotateX(-Math.PI/2);
  /* la poussière */
  const pT=(()=>{const c=toile(64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return texture(c)})(),pouf=Array.from({length:26},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pT,transparent:true,depthWrite:false,opacity:0,color:'#e9e4d8'}));s.v=0;s.visible=false;sc.add(s);return s});let np=0;
  const fume=(x,y,z,f=1)=>{const s=pouf[np++%pouf.length];s.position.set(x+(Math.random()-.5)*.25,y+.08,z+(Math.random()-.5)*.25);s.v=1;s.f=f;s.visible=true};
  const objet=(look,fant)=>{const v=creeVoiture(look.f,COULEURS[look.t][0]),o={v,x:0,y:0,z:0,a:0,vx:0,vy:0,X:0,Y:0,A:0,Z:0,vu:false,p:0,fant,ombre:new THREE.Mesh(gO,mO)};if(fant)v.g.traverse(q=>{if(q.material){q.material.transparent=true;q.material.opacity=.38;q.material.depthWrite=false}});sc.add(v.g);if(!fant)sc.add(o.ombre);v.g.visible=o.ombre.visible=false;return o}, jette=o=>{sc.remove(o.v.g,o.ombre);o.v.libere()};
  const autres=new Map();let moi=null,fant=null,mCle='',cA=null,cy=0,secousse=0,fov=64;
  function charge(n){if(n===num)return;if(piece){sc.remove(piece.g);piece.libere()}num=n;const l=new THREE.TextureLoader().load('lumiere'+n+'.jpg?v='+VERSION);piece=creePiece(n,l);sc.add(piece.g);sc.background=new THREE.Color(piece.ciel);sc.fog=new THREE.Fog(piece.ciel,45,130);cA=null}
  function taille(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(w===W&&h===H)return;W=w;H=h;rd.setSize(w,h,false)}
  function mesure(dt){if(dt>.2)return;lent+=dt;if(++compte<50)return;const m=lent/compte;lent=compte=0;if(m>.0225&&ratio>1){ratio=Math.max(1,ratio-.25);rd.setPixelRatio(ratio);W=0}}
  const pose=(o,x,y,z,a,sol,pente)=>{const g=o.v.g;g.position.set(x,z+.055,y);g.rotation.set(0,-a,pente,'YXZ');g.visible=true;if(!o.fant){o.ombre.visible=true;o.ombre.position.set(x,sol+.085,y);o.ombre.rotation.set(0,-a,pente,'YXZ');const k=Math.max(.4,1-(z-sol)*.35);o.ombre.scale.setScalar(k)}};
  const pose1=(look)=>{const k=look.f+'.'+look.t;if(mCle===k&&moi)return;if(moi)jette(moi);moi=objet(look);mCle=k};
  return{charge,get piece(){return piece},infos:()=>({ratio,appels:rd.info.render.calls,triangles:rd.info.render.triangles}),
    voitures(L,ma){for(const o of autres.values())jette(o);autres.clear();L.forEach((l,c)=>{if(c===ma)pose1(l);else autres.set(c,objet(l))});cA=null},
    fantome(look){if(fant){jette(fant);fant=null}if(look)fant=objet(look,true)},
    /* J : [numéro, x, y, angle, vx, vy, hauteur] ; F : pareil pour le fantôme du record */
    place(J,F){const ici=new Set(),met=(o,x,y,a,vx,vy,z)=>{o.X=x;o.Y=y;o.A=a;o.vx=vx;o.vy=vy;o.Z=z;o.age=0;if(!o.vu||Math.hypot(o.x-x,o.y-y)>6){o.vu=true;o.x=x;o.y=y;o.a=a;o.z=z}};for(const[c,...r]of J||[]){const o=autres.get(c);if(o){ici.add(c);met(o,...r)}}for(const[c,o]of autres)if(!ici.has(c))o.vu=false;if(fant){if(F)met(fant,...F);else fant.vu=false}},
    listeAutres:()=>[...autres.values()].filter(o=>o.vu),
    choc(f){secousse=Math.min(1,f*.09)},
    /* o : ma voiture ; cmd : volant et gaz */
    jeu(o,cmd,dt,acc){taille();mesure(dt);t+=dt;const c=piece.c,sol=auSol(c,o.i),q=mod(Math.round(o.i),c.n),sens=Math.cos(o.a-c.A[q]),v=Math.hypot(o.vx,o.vy);
      const p=o.air?limite(o.vz*.045,-.25,.3):Math.atan((auSol(c,o.i+.35/c.pas)-auSol(c,o.i-.35/c.pas))/.7)*sens;moi.p+=(p-moi.p)*Math.min(1,dt*(o.air?5:16));const av=o.vx*Math.cos(o.a)+o.vy*Math.sin(o.a),lat=o.w*v*.55;pose(moi,o.x,o.y,o.z,o.a,sol,moi.p);moi.v.anime(dt,av,cmd.t,acc,lat);
      if(o.glisse>2.4&&!o.air&&Math.random()<dt*45)fume(o.x-Math.cos(o.a)*.35,o.z,o.y-Math.sin(o.a)*.35);if(o.tombe>3){for(let i=0;i<6;i++)fume(o.x,o.z,o.y,1.3);secousse=Math.max(secousse,limite(o.tombe*.05,0,.5));o.tombe=0}
      for(const e of autres.values()){e.v.g.visible=e.ombre.visible=e.vu;if(e.vu)avance(e,dt,c)}if(fant){fant.v.g.visible=fant.vu;if(fant.vu)avance(fant,dt,c)}
      for(const s of pouf){if(!s.visible)continue;s.v-=dt*2.2;if(s.v<=0){s.visible=false;continue}s.material.opacity=s.v*.22;s.scale.setScalar((1.1-s.v)*.6*s.f+.12);s.position.y+=dt*.5}
      /* la caméra : derrière, un peu en retard dans les virages */
      if(cA===null){cA=o.a;cy=o.z}cA+=ecart(o.a-cA)*(1-Math.exp(-dt*6.5));cy+=(o.z-cy)*(1-Math.exp(-dt*9));secousse*=Math.exp(-dt*7);fov+=(62+v*.75-fov)*Math.min(1,dt*4);const d=2.75,s=secousse*.16,X=o.x-Math.cos(cA)*d,Z=o.y-Math.sin(cA)*d;cam.clearViewOffset();cam.aspect=W/H;cam.fov=fov;cam.near=.08;cam.updateProjectionMatrix();cam.position.set(X+(Math.random()-.5)*s,cy+1.42+(Math.random()-.5)*s,Z);cam.lookAt(o.x+Math.cos(cA)*2.2,cy+.5,o.y+Math.sin(cA)*2.2);rd.render(sc,cam)},
    /* ma voiture qui tourne sur la grille du salon, dans la partie libre de l'écran (z : rectangle) */
    vitrine(look,z,dt){taille();t+=dt;charge(0);if(fant){jette(fant);fant=null}for(const o of autres.values())jette(o);autres.clear();pose1(look);const c=piece.c,i=mod(-10,c.n),x=c.X[i],y=c.Y[i];pose(moi,x,y,0,t*.7,0,0);moi.v.anime(dt,0,Math.sin(t*1.3)*.8,Math.sin(t*2.1)*2,0);cA=null;cam.aspect=W/H;cam.fov=30;const f=2*Math.tan(15*Math.PI/180),d=Math.max(1.75/f*H/z.h,1.7/f*H/z.w);cam.position.set(x-.4*d,.42+d*.24,y+d*.9);cam.lookAt(x,.42,y);cam.setViewOffset(W,H,W/2-(z.x+z.w/2),H/2-(z.y+z.h/2),W,H);cam.updateProjectionMatrix();rd.render(sc,cam)},
    chauffe(){rd.compile(sc,cam)}};
  function avance(e,dt,c){e.age+=dt;const k=1-Math.exp(-dt*12),g=Math.min(e.age,.35),x=e.X+e.vx*g,y=e.Y+e.vy*g,z0=e.z;e.x+=e.vx*dt;e.y+=e.vy*dt;e.x+=(x-e.x)*k;e.y+=(y-e.y)*k;e.z+=(e.Z-e.z)*(1-Math.exp(-dt*18));const da=ecart(e.A-e.a);e.a+=da*k;const v=Math.hypot(e.vx,e.vy);e.p+=(limite((e.z-z0)/Math.max(.02,v*dt),-.4,.4)-e.p)*Math.min(1,dt*8);pose(e,e.x,e.y,e.z,e.a,Math.min(e.z,e.z),v>1?e.p:0);e.v.anime(dt,v*Math.sign(Math.cos(e.a-Math.atan2(e.vy,e.vx))||1),limite(da*6,-1,1),0,0)}}
