/* LE RENDU : la façon dont la carte graphique colore chaque point. La lumière du décor est calculée à l'avance (voir README), donc le portable n'a presque plus rien à calculer. */
/* l'ambiance de chaque pièce. soleil : direction de la lumière (là d'où elle vient) ; fen : les fenêtres par où elle entre [mur, début, fin, bas, haut, nombre de carreaux] ; lampes : [x, hauteur, z, couleur, force] */
const AMBIANCES=[
  {nom:'fin d’après-midi',soleil:[-.86,.4,-.32],cs:[2.9,1.78,.95],haut:[.5,.46,.52],bas:[.36,.24,.16],brume:[.5,.33,.2],eclat:[1.5,.86,.42],dens:.0085,fen:[['x0',7,20,1.5,27,3],['x0',25,38,1.5,27,3]],lampes:[[49.6,21,4.2,[1.5,.86,.4],90]]},
  {nom:'matin',soleil:[-.34,.62,-.7],cs:[4.2,3.4,2.3],haut:[.6,.62,.64],bas:[.5,.42,.3],brume:[.62,.6,.5],eclat:[1.4,1.2,.84],dens:.0032,fen:[['z0',8,30,13,29,4],['z0',34,56,13,29,4]],lampes:[]},
  {nom:'soir',soleil:[-.42,.62,-.66],cs:[.42,.62,1.3],haut:[.3,.33,.56],bas:[.22,.18,.26],brume:[.12,.12,.24],eclat:[.3,.42,.85],dens:.009,fen:[['z0',14,40,9,27,4]],lampes:[[62,18,40.6,[2.2,1.18,.5],190],[17.5,6.5,34.4,[2,1.05,.42],70],[36.5,6.5,13,[1.9,.8,.75],60],[57,3.1,11,[.5,1.2,2],16]]},
  {nom:'l’après-midi',soleil:[.84,.42,-.34],cs:[3,2.25,1.35],haut:[.6,.62,.62],bas:[.4,.35,.29],brume:[.5,.45,.36],eclat:[1.45,1.12,.72],dens:.0036,fen:[['x1',7.5,36.5,0,22.5,1]],lampes:[[24,23,9.5,[1.7,1.45,1],210]]}
];
const norme=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
/* une fenêtre : son milieu, sa direction en largeur, ses demi-tailles */
function cadre([mur,a,b,y0,y1,n]){const m=(a+b)/2,z=mur[0]==='z';return{p:[z?m:mur==='x0'?0:LARGE,(y0+y1)/2,z?(mur==='z0'?0:HAUTE):m],u:z?[1,0,0]:[0,0,1],n:z?[0,0,mur==='z0'?1:-1]:[mur==='x0'?1:-1,0,0],w:(b-a)/2,h:(y1-y0)/2,k:n}}
const GL_COMMUN=`
uniform vec3 uSol,uCs,uHaut,uBas,uBrume,uEclat;uniform float uDens,uTemps,uPlan;uniform vec2 uEcran;
vec3 film(vec3 c){/* les couleurs d'un film : hautes lumières douces, ombres un peu bleutées */c=max(vec3(0.),c*1.06);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c+=vec3(-.004,.002,.012)*(1.-l);return sqrt(clamp(c,0.,1.));}
vec3 fini(vec3 c,vec3 w){if(uPlan<.5){vec3 v=w-cameraPosition;float d=length(v);v/=d;float s=max(0.,dot(v,uSol));c=mix(c,uBrume+uEclat*(.1*s+.34*pow(s,6.)),1.-exp(-d*uDens*(1.+.8*s)));}
  c=film(c);if(uPlan<.5){vec2 q=gl_FragCoord.xy/uEcran-.5;c*=1.-dot(q,q)*.62;}return c;}
/* ce que reflète un objet brillant : le plafond, les murs et la fenêtre */
vec3 autour(vec3 r){vec3 c=mix(uBas*.7,uHaut*1.15,smoothstep(-.25,.7,r.y));float f=dot(r,uSol);c+=uEclat*(smoothstep(.55,.8,f)*.75+smoothstep(.93,.985,f)*3.);float n=smoothstep(.62,.66,r.y)*(1.-smoothstep(.78,.82,r.y))*step(.0,sin(atan(r.z,r.x)*3.));return c+uHaut*n*1.3;}
`;
const ambianceU=num=>{const A=AMBIANCES[num],v=a=>({value:new THREE.Vector3(...a)});return{uSol:v(norme(A.soleil)),uCs:v(A.cs),uHaut:v(A.haut),uBas:v(A.bas),uBrume:v(A.brume),uEclat:v(A.eclat),uDens:{value:A.dens},uTemps:{value:0},uPlan:{value:0},uEcran:{value:new THREE.Vector2(1,1)}}};
/* ---- le décor : couleur x matière x lumière calculée à l'avance ---- */
const matDecor=(U,tM,o={})=>new THREE.ShaderMaterial({uniforms:{...U,tM:{value:tM},uAlpha:{value:1},uFort:{value:o.fort||1}},side:THREE.DoubleSide,transparent:!!o.alpha,
  vertexShader:`attribute vec4 color;attribute vec3 uvl;attribute vec4 lum;varying vec3 vC,vU,vW,vN,vL;varying float vB;void main(){vC=color.rgb*color.rgb*lum.rgb*lum.rgb*4.;vL=lum.rgb*lum.rgb*4.;vB=color.a;vU=uvl;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray tM;uniform float uAlpha,uFort;varying vec3 vC,vU,vW,vN,vL;varying float vB;${GL_COMMUN}
  void main(){vec3 t=texture(tM,vec3(vU.xy,floor(vU.z+.5))).rgb;vec3 c=vC*t*t*1.12*uFort;vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;float f=pow(1.-max(0.,dot(n,v)),4.);
  if(uPlan<.5)c+=autour(reflect(-v,n))*(vB*vB*.55*(.12+f)+f*.05)*min(vec3(1.),vL+.1)*(.4+t.g*.6);gl_FragColor=vec4(fini(c,vW),uAlpha);}`});
/* ---- le sol et la piste : une image, et une carte de lumière. Le sol reflète les fenêtres ---- */
const matSol=(U,map,lum,o={})=>{const F=(o.fen||[]).slice(0,2),D=F.map(cadre);while(D.length<2)D.push({p:[0,-999,0],u:[1,0,0],n:[0,0,1],w:1,h:1});const v=k=>({value:D.map(d=>new THREE.Vector3(...d[k]))});return new THREE.ShaderMaterial({uniforms:{...U,map:{value:map},tL:{value:lum},uBri:{value:o.brille??.3},uFp:v('p'),uFu:v('u'),uFn:v('n'),uFt:{value:D.map(d=>new THREE.Vector2(d.w,d.h))}},side:THREE.DoubleSide,
  vertexShader:`attribute vec2 uvb;varying vec2 vU,vB;varying vec3 vW,vN;void main(){vU=uv;vB=uvb;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D map,tL;uniform float uBri;uniform vec3 uFp[2],uFu[2],uFn[2];uniform vec2 uFt[2];varying vec2 vU,vB;varying vec3 vW,vN;${GL_COMMUN}
  void main(){vec3 t=texture(map,vU).rgb,l=texture(tL,vB).rgb;l=l*l*4.;vec3 a=t*t,c=a*l*1.12;
  if(uPlan<.5){vec3 v=normalize(vW-cameraPosition),n=normalize(vN);float g=dot(t,vec3(.33));n.xz+=(g-.5)*.05;n=normalize(n);vec3 r=reflect(v,n);float f=.045+.75*pow(1.-max(0.,-dot(v,n)),4.);vec3 e=uHaut*.5;for(int i=0;i<2;i++){float k=dot(uFp[i]-vW,uFn[i])/dot(r,uFn[i]);if(k>0.){vec3 h=vW+r*k-uFp[i];float d=k*.055+.3,x=abs(dot(h,uFu[i])),y=abs(h.y);e+=uEclat*3.4*smoothstep(uFt[i].x+d,uFt[i].x-d,x)*smoothstep(uFt[i].y+d,uFt[i].y-d,y);}}c+=e*f*uBri*(.35+g)*min(vec3(1.),l*.8+.25);}
  gl_FragColor=vec4(fini(c,vW),1.);}`})};
/* ---- les kartings ---- */
const matKart=(U,o={})=>new THREE.ShaderMaterial({uniforms:{...U,uCar:{value:new THREE.Vector3(1,1,1)},uJan:{value:new THREE.Vector3(1,1,1)},uVit:{value:new THREE.Vector3(1,1,1)},tPan:{value:null},uLum:{value:new THREE.Vector3(.8,.8,.8)},uJour:{value:.5},uRoue:{value:0},uBraque:{value:0},uPenche:{value:new THREE.Vector2()},uAnt:{value:new THREE.Vector2()},uAlpha:{value:1},uMode:{value:0},uFeu:{value:0}},transparent:!!o.alpha,depthWrite:!o.alpha,side:THREE.DoubleSide,
  vertexShader:`attribute vec4 color,piv;attribute vec3 uvl;uniform float uRoue,uBraque;uniform vec2 uPenche,uAnt;varying vec3 vC,vN,vW,vU;varying float vB;
  void main(){vec3 p=position,n=normal;float t=piv.w;if(t>1.5&&t<3.5){p-=piv.xyz;float a=uRoue/piv.y,c=cos(a),s=sin(a);mat2 m=mat2(c,s,-s,c);p.xy=m*p.xy;n.xy=m*n.xy;if(t>2.5){c=cos(uBraque);s=sin(uBraque);m=mat2(c,s,-s,c);p.xz=m*p.xz;n.xz=m*n.xz;}p+=piv.xyz;}
  else if(t>.5){if(t>3.5){float h=max(0.,p.y-piv.y);p.xz+=uAnt*h*h*2.;p.y-=dot(uAnt,uAnt)*h*h;}p.y-=.1;float a=uPenche.x,c=cos(a),s=sin(a);mat2 m=mat2(c,s,-s,c);p.xy=m*p.xy;n.xy=m*n.xy;a=uPenche.y;c=cos(a);s=sin(a);m=mat2(c,s,-s,c);p.yz=m*p.yz;n.yz=m*n.yz;p.y+=.1;}
  vC=color.rgb*color.rgb;vB=color.a;vU=uvl;vN=mat3(modelMatrix)*n;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uCar,uJan,uVit,uLum;uniform sampler2D tPan;uniform float uJour,uAlpha,uMode,uFeu;varying vec3 vC,vN,vW,vU;varying float vB;${GL_COMMUN}
  void main(){float r=floor(vU.z+.5);if(uMode>1.5){gl_FragColor=r>3.5?vec4(vU.xy,1.,1.):vec4(0.,0.,0.,1.);return;}if(uMode>.5){gl_FragColor=vec4(r==1.||r>3.5?1.:0.,r==2.?1.:0.,r==3.?1.:0.,1.);return;}
  vec3 a=vC;if(r>3.5){vec3 t=texture(tPan,vU.xy).rgb;a=t*t;}else if(r>2.5)a=uVit;else if(r>1.5)a=uJan;else if(r>.5)a=uCar;
  vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 R=reflect(-v,n);float nl=max(0.,dot(n,uSol)),f=pow(1.-max(0.,dot(n,v)),5.);
  vec3 c=a*(uLum*mix(.42,1.,n.y*.5+.5)*mix(vec3(1.),uHaut/max(.01,dot(uHaut,vec3(.333))),.35)+uCs*uJour*nl*.62);
  float spec=pow(max(0.,dot(R,uSol)),60.);c+=(autour(R)*(.05+f*.7)*vB*(.35+.65*min(1.,dot(uLum,vec3(.4))+uJour))+uCs*spec*uJour*vB*1.5)*(r>2.5&&r<3.5?1.8:1.);if(r<.5&&vC.r>.9&&vC.g<.06&&vC.b<.03)c+=vec3(1.6,.12,.05)*uFeu;
  gl_FragColor=vec4(fini(c,vW),uAlpha);}`});
/* la peinture d'un karting, dans sa petite image */
function peintKart(m,look,cv){const u=m.uniforms,V=(k,h)=>u[k].value.set(...rvb(h).map(x=>(x/255)**2));V('uCar',COULEURS[look.t][0]);V('uJan',JANTES[look.j][0]);V('uVit',VITRES[look.v][0]);cv??=toile(512,256);peins(cv.getContext('2d'),look,512);if(!u.tPan.value){const t=texture(cv);u.tPan.value=t}u.tPan.value.needsUpdate=true;return cv}
/* la lumière des points du décor, rangée dans une image : 3 nombres par point. Le premier pixel dit combien il y a de points */
function litPoints(i){const c=toile(i.naturalWidth||i.width,i.naturalHeight||i.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data;return{n:(d[0]>>3)+(d[4]>>3)*32+(d[8]>>3)*1024+(d[12]>>3)*32768,d:d.subarray(16)}}
