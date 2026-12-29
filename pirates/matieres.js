/* LES MATIÈRES : bois, tissu, sable, roche… dessinées par le navigateur, et la « forge » qui assemble les formes.
   Tout le décor partage une seule matière : le téléphone dessine donc un bateau entier d'un seul coup. */
const COUL=new Map(), teinte=q=>{if(q.isColor)return q;let c=COUL.get(q);if(!c)COUL.set(q,c=new THREE.Color(q));return c};
/* la lumière tombe par paliers doux : ombre, demi-teinte, plein soleil */
const TOON=f=>f.replace('#include <lights_lambert_pars_fragment>',`varying vec3 vViewPosition;struct LambertMaterial{vec3 diffuseColor;float specularStrength;};
void RE_Direct_Lambert(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){float d=dot(geometryNormal,directLight.direction);float t=smoothstep(-.03,.09,d)*.56+smoothstep(.4,.54,d)*.34+smoothstep(.86,.92,d)*.1;reflectedLight.directDiffuse+=t*directLight.color*BRDF_Lambert(material.diffuseColor);}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert
`);
const NEUTRE=0,PLANCHE=1,TISSU=2,TERRE=3,ROCHE=4,FEUILLE=5,CORDE=6,LUMIERE=7;
const temps={value:0}, ventU={value:new THREE.Vector2(1,0)};
const Matieres=(()=>{const N=256,r=alea(7);
  /* un bruit qui se raccorde sur les bords */
  function bruit(n,g=1){const G=Array.from({length:n*n},r),o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*n,v=y/N*n,i=u|0,j=v|0,f=u-i,h=v-j,a=f*f*(3-2*f),b=h*h*(3-2*h),q=(p,s)=>G[(s%n)*n+p%n];o[y*N+x]=mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),b)*g}return o}
  const somme=(...L)=>{const o=new Float32Array(N*N);for(const l of L)for(let i=0;i<o.length;i++)o[i]+=l[i];return o};
  const doux=somme(bruit(6,.5),bruit(14,.3),bruit(40,.2)),fin=bruit(90),gros=bruit(5);
  /* des aplats et des traits francs, comme au pinceau */
  const marche=(v,n)=>{const q=v*n,i=Math.floor(q);return(i+lisse(.38,.62,q-i))/n};
  const F=[
    (x,y,i)=>.98+(marche(doux[i],4)-.5)*.05,
    (x,y,i)=>{const p=y/64|0,q=y%64,dec=(p*97)%256,bout=(x+dec)%256;let v=.98+[.07,-.05,.1,-.01][p];const o=Math.sin(q*.36+Math.sin(x*TAU/256*2+p*2.1)*1.7+Math.sin(x*TAU/256*5+p)*.5+p*4);v-=lisse(.86,.97,o)*.13;v+=lisse(.9,1,-o)*.06;const nx=(x+p*61)%256-128,ny=(q-32)*2.1,n=hyp(nx,ny);if(n<16)v-=.12*lisse(16,13,n)-.1*lisse(9,6,n);if(q<5)v*=mix(.42,1,q/5*(q>3?1:.3));else if(q<9)v*=1.13;else if(q>58)v*=.88;if(bout<4)v*=.5;else if(bout<7)v*=1.1;for(const c of[14,242])for(const d of[16,48])if(hyp(bout-c,q-d)<3.2)v*=.5;return v},
    (x,y,i)=>.97+(marche(doux[i],3)-.5)*.1+(((x+y)%32)<2?-.05:0),
    (x,y,i)=>.98+(marche(doux[i],4)-.5)*.24+(fin[i]>.86?-.1:0),
    (x,y,i)=>{const w=y+gros[i]*50,c=marche(doux[i],4);return .9+(c-.5)*.3+(((w%43)+43)%43<4?-.2:((w%43)+43)%43<8?.12:0)},
    (x,y,i)=>.95+(Math.abs((x%64)/64-.5)<.05?.14:0)+(((x%64)+(y%32)*(x%64<32?-1:1)+128)%32<4?-.12:0),
    (x,y,i)=>{const k=((x+y)%16+16)%16;return k<3?.6:k<6?1.12:.98},
    ()=>1];
  const d=new Uint8Array(N*N*4*8);F.forEach((f,k)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,v=lim(f(x,y,i)*128,0,255),o=(k*N*N+i)*4;d[o]=d[o+1]=d[o+2]=v;d[o+3]=255}});
  const T=new THREE.DataArrayTexture(d,N,N,8);T.format=THREE.RGBAFormat;T.type=THREE.UnsignedByteType;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.anisotropy=4;T.needsUpdate=true;
  /* le bruit de l'eau et des nuages : r,g = pente, b = nuages, a = écume */
  const nu=somme(bruit(4,.5),bruit(9,.27),bruit(20,.15),bruit(48,.08)),v1=somme(bruit(10,.55),bruit(23,.3),bruit(50,.15)),ec=somme(bruit(24,.6),bruit(60,.4)),e=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,h=(a,b)=>v1[((y+b+N)%N)*N+(x+a+N)%N];e[i*4]=lim(128+(h(1,0)-h(-1,0))*900,0,255);e[i*4+1]=lim(128+(h(0,1)-h(0,-1))*900,0,255);e[i*4+2]=nu[i]*255;e[i*4+3]=ec[i]*255}
  const B=new THREE.DataTexture(e,N,N,THREE.RGBAFormat);B.wrapS=B.wrapT=THREE.RepeatWrapping;B.minFilter=THREE.LinearMipmapLinearFilter;B.magFilter=THREE.LinearFilter;B.generateMipmaps=true;B.anisotropy=4;B.needsUpdate=true;
  const lueur={value:new THREE.Color(.1,.12,.15)};
  function habille(m,fixe){m.onBeforeCompile=s=>{s.uniforms.uMat={value:T};s.uniforms.uT=temps;s.uniforms.uVent=ventU;s.uniforms.uLueur=lueur;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float couche;attribute vec2 uvm;varying float vCo;varying vec2 vUm;varying vec3 vPv;uniform float uT;uniform vec2 uVent;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>\nvCo=couche;vUm=uvm;${fixe?'':'if(couche>4.5&&couche<5.5){float b=min(uvm.y,1.);transformed.xz+=uVent*(sin(uT*1.7+position.x*.3+position.z*.2)*.5+.5)*b*b*.5;transformed.y+=sin(uT*2.3+position.x+position.z*.7)*b*.12;}'}`)
        .replace('#include <project_vertex>','#include <project_vertex>\nvPv=mvPosition.xyz;');
      s.fragmentShader=TOON(s.fragmentShader).replace('#include <common>','#include <common>\nuniform mediump sampler2DArray uMat;uniform vec3 uLueur;varying float vCo;varying vec2 vUm;varying vec3 vPv;')
        .replace('#include <color_fragment>','#include <color_fragment>\nfloat co=floor(vCo+.5);diffuseColor.rgb*=texture(uMat,vec3(vUm,co)).rgb*2.;')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(co>6.5){totalEmissiveRadiance+=diffuseColor.rgb;diffuseColor.rgb*=.2;}else{float ri=smoothstep(.62,.8,1.-max(dot(normalize(-vPv),normal),0.))*step(.0,normal.y+.35);totalEmissiveRadiance+=uLueur*ri*.55*(.2+diffuseColor.rgb);}')};return m}
  const monde=habille(new THREE.MeshLambertMaterial({vertexColors:true})),deux=habille(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})),corps=habille(new THREE.MeshLambertMaterial({vertexColors:true}),1);
  const encre=new THREE.MeshBasicMaterial({color:'#1b1012',side:THREE.BackSide});encre.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0042;')};
  return{monde,deux,corps,encre,bruit:B,lueur,nuages:nu}})();

/* LA FORGE : des boîtes, des tubes, des boules et des nappes, fondus en une seule forme */
function Forge(){const P=[],Nn=[],C=[],U=[],K=[],I=[],S=[],W=[];let M=null,os=null;const v=new THREE.Vector3();
  const f={P,get nb(){return P.length/3},
    pose(m){M=m;return f},repere:()=>M,os(b){os=b;return f},
    pt(x,y,z,nx,ny,nz,q,u,w,k,o=1){v.set(x,y,z);if(M)v.applyMatrix4(M);P.push(v.x,v.y,v.z);v.set(nx,ny,nz);if(M)v.transformDirection(M);Nn.push(v.x,v.y,v.z);q=teinte(q);C.push(q.r*o,q.g*o,q.b*o);U.push(u,w);K.push(k);
      if(os!==null){let b=typeof os==='function'?os(x,y,z):os;if(typeof b==='number')b=[b,b,0];S.push(b[0],b[1],0,0);W.push(1-b[2],b[2],0,0)}return P.length/3-1},
    tri(a,b,c){I.push(a,b,c);return f},
    /* une nappe : L[i][j] = [x,y,z] ; la face visible est du côté du produit (i)x(j) */
    nappe(L,q,k=0,ech=1,{plat=false,o=()=>1,uv,ferme=false}={}){const h=L.length,w=L[0].length,b=P.length/3,g=(i,j)=>{if(ferme)j=(j+w-1)%(w-1);return L[lim(i,0,h-1)][lim(j,0,w-1)]};let su=[];for(let i=0;i<h;i++){let s=0;for(let j=0;j<w;j++){const p=L[i][j];if(j){const p0=L[i][j-1];s+=hyp(p[0]-p0[0],p[1]-p0[1],p[2]-p0[2])}const a=g(i+1,j),c=g(i-1,j),d=g(i,j+1),e=g(i,j-1),ax=a[0]-c[0],ay=a[1]-c[1],az=a[2]-c[2],bx=d[0]-e[0],by=d[1]-e[1],bz=d[2]-e[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=hyp(nx,ny,nz);if(l<1e-7){/* une pointe : on prend la pente de la ligne voisine */const i2=i<h/2?i+1:i-1,D=g(i2,j+1),E=g(i2,j-1),A=i<h/2?g(i+1,j):p,C2=i<h/2?p:g(i-1,j),X=[A[0]-C2[0],A[1]-C2[1],A[2]-C2[2]],Y=[D[0]-E[0],D[1]-E[1],D[2]-E[2]];nx=X[1]*Y[2]-X[2]*Y[1];ny=X[2]*Y[0]-X[0]*Y[2];nz=X[0]*Y[1]-X[1]*Y[0];l=hyp(nx,ny,nz);if(l<1e-7){ny=l=1}}su[j]=(su[j]||0)+(i?hyp(p[0]-L[i-1][j][0],p[1]-L[i-1][j][1],p[2]-L[i-1][j][2]):0);const t=uv?uv(i,j,p):[su[j]*ech,s*ech];f.pt(p[0],p[1],p[2],nx/l,ny/l,nz/l,typeof q==='function'?q(i,j,p):q,t[0],t[1],k,o(i,j,p))}}
      for(let i=0;i<h-1;i++)for(let j=0;j<w-1;j++){const a=b+i*w+j;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}return f},
    boite(x,y,z,w,h,d,q,k=PLANCHE,{ry=0,rx=0,rz=0,ech=.5,o=.12,ev=1}={}){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z),av=M;M=av?av.clone().multiply(m):m;w/=2;h/=2;d/=2;const c=teinte(q),e=1+(((P.length*.377)%1)-.5)*o;
      for(const[a,b]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const n=[0,0,0];n[a]=b;const p=a===0?[2,1]:a===1?[0,2]:[0,1],D=[w,h,d],long=D[p[0]]>=D[p[1]],i0=P.length/3,dec=(P.length%7)*.13;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q3=[0,0,0];q3[a]=b*D[a];q3[p[0]]=s*D[p[0]];q3[p[1]]=t*D[p[1]];const ev2=q3[1]>0?ev:1;if(a!==0)q3[0]*=ev2;if(a!==2)q3[2]*=ev2;const uu=s*D[p[0]]*ech+dec,vv=t*D[p[1]]*ech+dec;f.pt(q3[0],q3[1],q3[2],n[0],n[1],n[2],c,long?uu:vv,long?vv:uu,k,e*(q3[1]<0?.84:1))}
        const s=(a===0?-1:a===1?-1:1)*b;/* sens des faces */if(s>0)I.push(i0,i0+1,i0+2,i0,i0+2,i0+3);else I.push(i0,i0+2,i0+1,i0,i0+3,i0+2)}M=av;return f},
    /* un tube le long d'un chemin : pts=[[x,y,z,rx,rz?]...] ; bouts fermés */
    tube(pts,q,k=0,{n=8,ech=.5,bouts=true,axe=null,o=()=>1,torsion=0}={}){const L=[],V=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],U1=a=>{const l=hyp(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
      pts.forEach((p,i)=>{const d=U1(V(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)])),r=axe||(Math.abs(d[1])>.8?[1,0,0]:[0,1,0]),a=U1(X(r,d)),b=U1(X(d,a)),l=[];/* b suit « axe » */for(let j=0;j<=n;j++){const t=j/n*TAU+torsion,ra=p[3],rb=p[4]??p[3],c=Math.cos(t)*rb,s=Math.sin(t)*ra;l.push([p[0]+b[0]*c+a[0]*s,p[1]+b[1]*c+a[1]*s,p[2]+b[2]*c+a[2]*s])}L.push(l)});
      if(bouts)for(const e of[0,1]){const l=L[e?L.length-1:0],p=pts[e?pts.length-1:0],p2=pts[e?pts.length-2:1],d=U1(V(p,p2)),q0=typeof q==='function'?q(p,e?pts.length-1:0,0):q,c=f.pt(p[0],p[1],p[2],d[0],d[1],d[2],q0,0,0,k),a=l.map(v=>f.pt(v[0],v[1],v[2],d[0],d[1],d[2],q0,(v[0]-p[0])*ech*2,(v[2]-p[2]+v[1]-p[1])*ech*2,k));for(let j=0;j<n;j++)e?I.push(c,a[j],a[j+1]):I.push(c,a[j+1],a[j])}
      return f.nappe(L,typeof q==='function'?(i,j,p)=>q(p,i,j/n):q,k,ech,{o,ferme:true})},
    boule(x,y,z,rx,ry,rz,q,k=0,{n=10,m=7,ech=.5,def,o=()=>1,a0=0,a1=PI}={}){const L=[];for(let i=0;i<=m;i++){const a=mix(a0,a1,i/m),l=[];for(let j=0;j<=n;j++){const b=j/n*TAU;let p=[Math.sin(a)*Math.sin(b),Math.cos(a),Math.sin(a)*Math.cos(b)];if(def)p=def(p);l.push([x+p[0]*rx,y+p[1]*ry,z+p[2]*rz])}L.push(l)}return f.nappe(L,typeof q==='function'?(i,j,p)=>q(p):q,k,ech,{o,ferme:true})},
    geo(){const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));A('position',P,3);A('normal',Nn,3);A('color',C,3);A('uvm',U,2);A('couche',K,1);if(S.length){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(S),4));A('skinWeight',W,4)}g.setIndex(P.length/3>65535?new THREE.BufferAttribute(new Uint32Array(I),1):new THREE.BufferAttribute(new Uint16Array(I),1));g.computeBoundingSphere();return g},
    maille(mat=Matieres.monde,ombre=true){const m=new THREE.Mesh(f.geo(),mat);m.castShadow=ombre;m.receiveShadow=true;return m}};return f}
const mat4=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));
function toile(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
/* les emblèmes, dessinés sur les voiles et le pavillon */
function dessineEmbleme(g,n,x,y,r,q,ax=1){g.save();g.translate(x,y);g.scale(r/50*ax,r/50);g.fillStyle=g.strokeStyle=q;g.lineCap=g.lineJoin='round';const c=(x,y,r,e=0)=>{g.beginPath();g.ellipse(x,y,r,r+e,0,0,TAU);g.fill()},trou=f=>{g.save();g.globalCompositeOperation='destination-out';f();g.restore()},trait=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.stroke()};
  const os=()=>{for(const s of[-1,1]){trait(9,[-40*s,-8],[40*s,46]);for(const[a,b]of[[-40*s,-8],[40*s,46]]){c(a-3,b-5,6);c(a+4,b+4,6)}}};
  if(n===0){os();trou(()=>{c(0,-8,33,1);g.fillRect(-19,8,38,30)});c(0,-12,29,1);g.beginPath();g.roundRect(-16,8,32,24,6);g.fill();trou(()=>{c(-11,-8,8,1);c(11,-8,8,1);g.beginPath();g.moveTo(0,2);g.lineTo(-5,12);g.lineTo(5,12);g.fill();for(const a of[-8,0,8])g.fillRect(a-1,20,2.4,14)})}
  else if(n===1){for(const s of[-1,1]){g.save();g.scale(s,1);g.lineWidth=8;g.beginPath();g.moveTo(-28,38);g.quadraticCurveTo(24,18,34,-42);g.stroke();trait(7,[-36,24],[-18,46]);c(-34,44,6);g.restore()}}
  else if(n===2){trait(9,[0,-26],[0,42]);trait(8,[-18,-14],[18,-14]);g.lineWidth=7;g.beginPath();g.arc(0,-36,9,0,TAU);g.stroke();g.lineWidth=9;g.beginPath();g.arc(0,8,34,.25,PI-.25);g.stroke();for(const s of[-1,1]){g.beginPath();g.moveTo(s*42,2);g.lineTo(s*36,26);g.lineTo(s*20,12);g.fill()}}
  else if(n===3){c(0,-18,24,6);g.lineWidth=8;for(let i=0;i<4;i++)for(const s of[-1,1]){g.beginPath();g.moveTo(s*(4+i*5),4);g.bezierCurveTo(s*(8+i*9),40-i*7,s*(16+i*10),46-i*12,s*(20+i*9),26-i*11);g.stroke()}trou(()=>{c(-9,-14,5);c(9,-14,5)})}
  else if(n===4){g.beginPath();g.moveTo(0,42);g.bezierCurveTo(-70,-6,-34,-52,0,-20);g.bezierCurveTo(34,-52,70,-6,0,42);g.fill();trou(()=>trait(5,[2,-18],[-7,-2],[7,8],[-2,26]))}
  else if(n===5){g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?19:46;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}
  else if(n===6){g.beginPath();g.moveTo(-48,14);g.quadraticCurveTo(-10,-24,20,-14);g.lineTo(34,-40);g.lineTo(38,-6);g.quadraticCurveTo(50,8,38,16);g.lineTo(20,10);g.lineTo(12,30);g.lineTo(0,14);g.quadraticCurveTo(-20,24,-48,14);g.fill();trou(()=>{c(-24,2,3.5);for(let i=0;i<4;i++)trait(2,[-10+i*5,-6],[-12+i*5,6])})}
  g.restore()}
