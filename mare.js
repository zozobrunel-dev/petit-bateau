/* L'EAU, les petits bateaux et comment ils flottent. Rien d'autre à l'écran. */
{const T=THREE,Boite=T.RoundedBoxGeometry;
const {sin,cos,PI,hypot,atan2,min,max,abs,exp,random}=Math, borne=(v,a,b)=>min(b,max(a,v));
const vague=(x,z,t)=>.045*sin(x*.9+t*1.3)+.035*sin(z*1.3-t*1.1+x*.4)+.015*sin(x*2.6+z*2.1+t*2.2);
const h=(a=0,b=1)=>a+(b-a)*random();

/* matières cartoon : trois tons nets et un contour foncé */
const tons=new T.DataTexture(new Uint8Array([150,150,150,255,215,215,215,255,255,255,255,255]),3,1);tons.minFilter=tons.magFilter=T.NearestFilter;tons.needsUpdate=true;
const peint=(c,o={})=>new T.MeshToonMaterial({color:c,gradientMap:tons,...o});
const trait=(e,c='#1c3448')=>{const m=new T.MeshBasicMaterial({color:c,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${e.toFixed(3)};`)};m.customProgramCacheKey=()=>'t'+e;return m};
const TR=trait(.035);
function piece(par,geo,c,x=0,y=0,z=0,{rx=0,ry=0,rz=0,contour=TR,mat}={}){const m=new T.Mesh(geo,mat||peint(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;if(contour)m.add(new T.Mesh(geo,contour));par.add(m);return m}

/* la coque : des tranches en U de l'arrière (z<0) à l'avant (z>0) */
function coque(y0,y1,gonfle=1){const N=22,M=14,p=[],id=[];
  for(let i=0;i<=N;i++){const s=i/N,z=-1.15+2.5*s,l=.68*gonfle*Math.pow(max(0,1-Math.pow(max(0,(s-.35)/.65),2.3)),.62)*(.86+.14*min(1,s*4)),lev=.3*Math.pow(max(0,s-.45)/.55,2);
    for(let j=0;j<=M;j++){const a=PI*j/M,u=cos(a),v=sin(a);p.push(Math.sign(u)*Math.pow(abs(u),.6)*l*(.8+.2*(1-v)),y1+lev-(y1-y0+lev*.55)*Math.pow(v,.75),z)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;id.push(a,a+1,b,b,a+1,b+1)}
  const c=p.length/3;p.push(0,(y0+y1)/2,-1.15);for(let j=0;j<M;j++)id.push(c,j+1,j);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g}
function pont(y){const N=22,p=[],id=[];for(let i=0;i<=N;i++){const s=i/N,z=-1.1+2.38*s,l=.62*Math.pow(max(0,1-Math.pow(max(0,(s-.35)/.65),2.3)),.62)*(.86+.14*min(1,s*4)),v=y+.3*Math.pow(max(0,s-.45)/.55,2);p.push(-l,v,z,l,v,z)}
  for(let i=0;i<N;i++){const a=i*2;id.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g}
function bateau(coul,toit){const b=new T.Group(),dbl={side:T.DoubleSide};
  piece(b,coque(-.32,.3),0,0,0,0,{mat:peint(coul,dbl)});
  piece(b,coque(.13,.36,1.07),0,0,0,0,{mat:peint('#fff6e2',dbl)});
  piece(b,pont(.3),0,0,0,0,{mat:peint('#e2a55c',dbl),contour:null});
  /* la cabine, ses hublots et son toit */
  piece(b,new Boite(.78,.62,.78,5,.16),'#fff6e2',0,.6,-.22);
  piece(b,new Boite(.96,.17,1,4,.08),toit,0,.98,-.2);
  const vitre=peint('#8fe3f5',{emissive:'#2b7f98',emissiveIntensity:.35}),disque=new T.CylinderGeometry(.13,.13,.04,24),cercle=new T.TorusGeometry(.14,.035,10,28);
  for(const x of[-.19,.19]){piece(b,disque,0,x,.67,.18,{rx:PI/2,mat:vitre,contour:null});piece(b,cercle,'#1c3448',x,.67,.19,{contour:null})}
  for(const s of[-1,1]){piece(b,disque,0,s*.39,.67,-.24,{rz:PI/2,mat:vitre,contour:null});piece(b,cercle,'#1c3448',s*.4,.67,-.24,{ry:PI/2,contour:null})}
  /* la cheminée */
  piece(b,new T.CylinderGeometry(.13,.15,.42,20),'#ffc629',.0,1.2,-.42);piece(b,new T.CylinderGeometry(.155,.155,.11,20),'#1c3448',0,1.43,-.42,{contour:null});
  /* la bouée, le pare-choc et la bitte d'amarrage */
  for(const s of[-1,1]){const r=piece(b,new T.TorusGeometry(.17,.07,12,28),'#fff6e2',s*.7,.2,.12,{ry:PI/2});for(let k=0;k<4;k++)piece(r,new T.TorusGeometry(.17,.076,12,8,PI/4.5),'#ff8a1f',0,0,0,{rz:k*PI/2,contour:null})}
  piece(b,new T.CylinderGeometry(.07,.09,.18,14),'#ffc629',0,.46,.78);
  /* l'antenne de télécommande, souple */
  const ant=new T.Group();ant.position.set(.26,1.05,-.52);b.add(ant);piece(ant,new T.CylinderGeometry(.014,.02,1.05,8),'#1c3448',0,.52,0,{contour:null});piece(ant,new T.SphereGeometry(.085,18,14),'#ff8a1f',0,1.08,0);
  const helice=new T.Group();helice.position.set(0,-.12,-1.24);b.add(helice);for(let k=0;k<3;k++)piece(helice,new Boite(.09,.3,.03,2,.012),'#ffc629',sin(k*2.094)*.14,cos(k*2.094)*.14,0,{rz:-k*2.094,contour:null});
  b.userData={ant,helice};return b}

/* une couleur par joueur : la coque et le toit, reprises sur la télécommande */
const COULEURS=[['#f2432f','#f2432f'],['#ffc629','#ffc629'],['#ff7fb4','#ff7fb4'],['#7d4fe0','#7d4fe0'],['#6fd13f','#6fd13f'],['#ff8a1f','#ff8a1f'],['#f4f1e6','#f4f1e6'],['#26405e','#26405e']];

function eau(){const g=new T.PlaneGeometry(80,70,200,170);g.rotateX(-PI/2);
  return new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`uniform float t;varying vec3 p;varying float v;void main(){vec3 q=position;v=.045*sin(q.x*.9+t*1.3)+.035*sin(q.z*1.3-t*1.1+q.x*.4)+.015*sin(q.x*2.6+q.z*2.1+t*2.2);q.y+=v;p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform float t;varying vec3 p;varying float v;
  vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
  float cel(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=.5+.42*sin(t*.55+6.283*h2(n+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
  void main(){
    /* de grandes nappes plus claires ou plus profondes, qui bougent lentement */
    float n=sin(p.x*.23+t*.07+1.6*sin(p.z*.19+t*.05))+sin(p.z*.31-t*.06+1.3*sin(p.x*.17));
    vec3 c=vec3(.12,.63,.75);c=mix(c,vec3(.17,.70,.79),smoothstep(-.32,-.27,n));c=mix(c,vec3(.24,.77,.82),smoothstep(.72,.77,n));
    vec2 w=p.xz*.62+vec2(sin(p.z*.7+t*.25),cos(p.x*.6-t*.2))*.22;float k=cel(w),m=smoothstep(-.35,.75,sin(p.x*.8+t*.21+sin(p.z*.9))*sin(p.z*1.05-t*.17+sin(p.x*.5)*1.4));
    c=mix(c,c+vec3(.14,.15,.12),m*(1.-smoothstep(.01+.035*m,.03+.035*m,k)));
    /* un petit trait blanc sur la crête des mini-vagues */
    float r=sin(p.x*1.1+sin(p.z*.6)*1.5+t*.4)*sin(p.z*.8+t*.15);c=mix(c,vec3(.93,1.,.98),.75*smoothstep(.062,.066,v)*(1.-smoothstep(.071,.074,v))*smoothstep(.45,.6,r));
    gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
    #include <colorspace_fragment>
  }`}))}

/* equipage() rend la liste des bateaux à montrer : [{id, c (couleur), x, y (joystick)}] */
window.demarre=function(cv,equipage){
  let R=null,x2=null,panne='',W=0,H=0;const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.5,120);sc.background=new T.Color('#2bb0c4');
  /* si la 3D ne démarre pas ou tombe en panne sur cet ordinateur, on dessine le même jeu en 2D (dessin2d.js) */
  const secours=quoi=>{if(x2)return;R=null;const n=cv.cloneNode();cv.replaceWith(n);cv=n;W=H=0;x2=cv.getContext('2d');console.info('Affichage sans 3D : '+quoi);prepare2d(cv)};
  try{if(/[?&]2d/.test(location.search))throw Error('demandé');try{R=new T.WebGLRenderer({canvas:cv,antialias:true})}catch{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power'})}R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
    R.debug.onShaderError=(gl,p,v,f)=>{const e=(gl.getShaderInfoLog(f)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(p)||'inconnu').slice(0,90);setTimeout(()=>secours('effet refusé, '+e))};
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();secours('carte graphique arrêtée')})}catch(e){R=null;setTimeout(()=>0);x2=0;panne=String(e&&e.message||e).slice(0,90)}
  sc.add(new T.HemisphereLight('#f3fbff','#8cc9cf',1.8));const so=new T.DirectionalLight('#fff1cf',2.5);so.position.set(-9,17,7);so.castShadow=true;so.shadow.mapSize.set(2048,2048);Object.assign(so.shadow.camera,{left:-20,right:20,top:18,bottom:-18,near:1,far:50});so.shadow.bias=-.0006;so.shadow.normalBias=.03;sc.add(so);
  const E=eau();sc.add(E);
  const om=new T.Mesh(new T.PlaneGeometry(60,50).rotateX(-PI/2),new T.ShadowMaterial({color:'#063a56',opacity:.26}));om.position.y=.045;om.receiveShadow=true;sc.add(om);
  /* l'écume : des ronds blancs qui grandissent puis fondent */
  const NE=700,ec=new T.InstancedMesh(new T.CircleGeometry(1,16).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#f4fffb'}),NE),bul=Array.from({length:NE},()=>({v:0,d:1,x:0,z:0,vx:0,vz:0,r:0})),O=new T.Object3D();ec.frustumCulled=false;sc.add(ec);let ie=0;
  const mousse=(x,z,vx,vz,r,d)=>{Object.assign(bul[ie=(ie+1)%NE],{x,z,vx,vz,r,d,v:d})};
  const fum=Array.from({length:48},()=>{const m=new T.Mesh(new T.SphereGeometry(.16,14,10),peint('#fff',{transparent:true}));m.visible=false;sc.add(m);return{m,v:0}});let ifu=0,t=0;
  const flotte=new Map(),bords={h:-6,b:6,gh:-9,gb:-6};
  const largeur=z=>bords.gh+(bords.gb-bords.gh)*(z-bords.h)/(bords.b-bords.h);
  function arrive(e){let x=0,z=0;for(let i=0;i<30;i++){z=h(bords.h*.6,bords.b*.6);const l=abs(largeur(z))*.65;x=h(-l,l);if(![...flotte.values()].some(o=>hypot(o.x-x,o.z-z)<3))break}
    if(!flotte.size)x=z=0;
    const g=bateau(...COULEURS[e.c%COULEURS.length]);sc.add(g);for(let i=0;i<14;i++)mousse(x,z,sin(i*.45)*1.6,cos(i*.45)*1.6,h(.12,.22),.8);
    return{g,c:e.c,coul:COULEURS[e.c%COULEURS.length][0],x,z,a:h(.4,1.2),vx:0,vz:0,w:0,roul:0,tang:0,ax:0,az:0,avx:0,avz:0,reste:0,tf:0,taille:0}}
  function part(b){sc.remove(b.g);b.g.traverse(m=>{m.geometry?.dispose();if(m.material&&m.material!==TR)m.material.dispose()});for(let i=0;i<14;i++)mousse(b.x,b.z,sin(i*.45)*1.3,cos(i*.45)*1.3,h(.12,.22),.8)}
  function bouge(b,c,dt){const l=hypot(c.x,c.y),sx=sin(b.a),sz=cos(b.a);let gaz=0,tourne=0;
    if(l>.12){const e=atan2(sin(atan2(c.x,c.y)-b.a),cos(atan2(c.x,c.y)-b.a));tourne=borne(e*2.6,-2.7,2.7)*min(1,.35+l);gaz=l*max(.25,cos(e))}
    b.w+=(tourne-b.w)*min(1,dt*6);b.a+=b.w*dt;
    const av=b.vx*sx+b.vz*sz,la=b.vx*cos(b.a)-b.vz*sx,na=av+(gaz*7.6-av*1.45)*dt,nl=la*exp(-2.6*dt);b.vx=sx*na+cos(b.a)*nl;b.vz=sz*na-sx*nl;
    b.x+=b.vx*dt;b.z+=b.vz*dt;
    /* le bord de l'écran : le bateau ralentit tout doucement, sans mur visible */
    const g=abs(largeur(b.z)),mou=(d,n)=>{if(d>0){b[n]*=exp(-9*dt)}};
    if(b.x>g){b.x=g;b.vx=min(0,b.vx)}if(b.x<-g){b.x=-g;b.vx=max(0,b.vx)}if(b.z<bords.h){b.z=bords.h;b.vz=max(0,b.vz)}if(b.z>bords.b){b.z=bords.b;b.vz=min(0,b.vz)}
    if(b.vx>0)mou(b.x-g+.8,'vx');else mou(-b.x-g+.8,'vx');if(b.vz>0)mou(b.z-bords.b+.8,'vz');else mou(bords.h-b.z+.8,'vz');
    b.gaz=gaz;b.na=na;b.acc=(na-av)/max(dt,.001)}
  function habille(b,dt){const{gaz,na}=b,sx=sin(b.a),sz=cos(b.a);
    b.roul+=(-b.w*.09*min(1,abs(na)/2)-b.roul)*min(1,dt*5);b.tang+=(-borne(b.acc*.022+na*.018,-.2,.2)-b.tang)*min(1,dt*5);
    const yf=vague(b.x+sx,b.z+sz,t),yr=vague(b.x-sx,b.z-sz,t);b.taille+=(1-b.taille)*min(1,dt*7);b.g.scale.setScalar(max(.01,b.taille));
    b.g.position.set(b.x,vague(b.x,b.z,t)*1.3+.06+abs(na)*.012,b.z);b.g.rotation.set(b.tang-(yf-yr)*.6,b.a,b.roul+sin(t*1.7+b.x)*.025,'YXZ');
    const u=b.g.userData;b.avx+=(b.tang*2.2-b.ax)*70*dt-b.avx*4*dt;b.ax+=b.avx*dt;b.avz+=(-b.roul*3+b.w*.06-b.az)*70*dt-b.avz*4*dt;b.az+=b.avz*dt;u.ant.rotation.set(borne(b.ax,-.6,.6),0,borne(b.az,-.6,.6));u.helice.rotation.z+=(gaz*26+na*3)*dt;
    const vit=hypot(b.vx,b.vz);b.reste+=dt*vit*5;while(b.reste>1){b.reste--;for(const s of[-1,1]){mousse(b.x-sx*1.15+cos(b.a)*s*.32,b.z-sz*1.15-sx*s*.32,cos(b.a)*s*.55,-sx*s*.55,h(.1,.19),h(.8,1.3));if(vit>2&&random()<.6)mousse(b.x+sx*.85+cos(b.a)*s*.4,b.z+sz*.85-sx*s*.4,cos(b.a)*s*1.1,-sx*s*1.1,h(.07,.12),.55)}}
    b.tf+=dt*(.8+gaz*4.5);if(b.tf>1){b.tf=0;const f=fum[ifu=(ifu+1)%fum.length];f.v=1;f.m.position.set(b.x-sx*.42,1.6,b.z-sz*.42)}}
  function pas(dt){t+=dt;const eq=equipage();
    for(const[id,b]of flotte)if(!eq.some(e=>e.id===id)){part(b);flotte.delete(id)}
    for(const e of eq){if(!flotte.has(e.id))flotte.set(e.id,arrive(e));bouge(flotte.get(e.id),e,dt)}
    /* deux bateaux qui se touchent rebondissent un peu */
    const F=[...flotte.values()];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j],dx=b.x-a.x||.01,dz=b.z-a.z,d=hypot(dx,dz),m=1.75-d;if(m>0){const nx=dx/d,nz=dz/d,v=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;a.x-=nx*m/2;a.z-=nz*m/2;b.x+=nx*m/2;b.z+=nz*m/2;if(v<0){const k=v*.8;a.vx+=nx*k;a.vz+=nz*k;b.vx-=nx*k;b.vz-=nz*k;if(v<-1)for(let q=0;q<9;q++)mousse(a.x+nx*.87,a.z+nz*.87,h(-1.6,1.6),h(-1.6,1.6),h(.1,.2),.6)}}}
    for(const b of F)habille(b,dt);
    bul.forEach((p,i)=>{p.v-=dt;const k=max(0,p.v/p.d);p.x+=p.vx*dt;p.z+=p.vz*dt;O.position.set(p.x,vague(p.x,p.z,t)+.05,p.z);O.scale.setScalar(k>0?p.r*sin(PI*Math.pow(k,.65))*1.25+.0001:.0001);O.updateMatrix();ec.setMatrixAt(i,O.matrix)});ec.instanceMatrix.needsUpdate=true;
    for(const f of fum){f.v-=dt*.75;f.m.visible=f.v>0;if(f.v>0){f.m.position.y+=dt*.8;f.m.position.x+=dt*.25;f.m.scale.setScalar(.5+(1-f.v)*1.5);f.m.material.opacity=min(1,f.v*1.6)}}
    E.material.uniforms.t.value=t}
  if(panne)secours(panne);
  const ray=new T.Raycaster(),sol=new T.Plane(new T.Vector3(0,1,0),0),coin=(x,y)=>{ray.setFromCamera(new T.Vector2(x,y),cam);return ray.ray.intersectPlane(sol,new T.Vector3())};
  function vue(){const w=cv.clientWidth||innerWidth,g=cv.clientHeight||innerHeight;if(w!==W||g!==H){W=w;H=g;const pr=min(devicePixelRatio||1,R?2:1.5);if(R){R.setPixelRatio(pr);R.setSize(w,g,false)}else{cv.width=w*pr;cv.height=g*pr;x2.setTransform(pr,0,0,pr,0,0)}cam.aspect=w/g;const d=16*max(1,1.2/cam.aspect);cam.position.set(0,d*.84,d*.76);cam.lookAt(0,0,-.2);cam.updateProjectionMatrix();cam.updateMatrixWorld();
      const a=coin(-1,1),b=coin(-1,-1);bords.h=a.z+2.6;bords.b=b.z-1.5;const l=z=>a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z);bords.gh=l(bords.h)+1.5;bords.gb=l(bords.b)+1.5}
    if(R)R.render(sc,cam);else dessine2d(x2,W,H,t,cam,[...flotte.values()],bul,fum)}
  vue();
  if(window.ROBOT){window.essai={pas,vue,flotte,bords,bateau,eau,cam,sc};return}
  let av=0;(function tourne(n){requestAnimationFrame(tourne);const dt=min(.05,max(0,(n-av)/1000)||.016);av=n;try{pas(dt/2);pas(dt/2);vue()}catch(e){signale('Erreur : '+e.message);if(R)secours(e.message)}})(performance.now())};
window.COULEURS=COULEURS}
