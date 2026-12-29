/* LA MER ET LE CIEL. Une ambiance par étape : matin au port, plein soleil, fin d'après-midi, coucher de soleil, nuit de lune. */
const AMBIANCES=[
  {s:[.55,.62,.45],haut:'#1f78c8',bas:'#bfe4ee',sol:'#fff0d0',f:2.7,h:'#a9d8f0',t:'#c7a878',hf:1.25,deep:'#0a5878',clair:'#2fc4b8',ecl:'#3fd0c0',dens:.00105,nu:.50,nuit:0},
  {s:[-.5,.75,.4],haut:'#1467bd',bas:'#c8e8ee',sol:'#fff4dc',f:2.9,h:'#a4d4f2',t:'#bfa577',hf:1.25,deep:'#075270',clair:'#25c2ba',ecl:'#3ad6c4',dens:.0009,nu:.54,nuit:0},
  {s:[-.62,.36,.6],haut:'#2c6db0',bas:'#ffdca0',sol:'#ffd08a',f:3,h:'#a8bfe0',t:'#c99a68',hf:1.1,deep:'#0e4a66',clair:'#38b09e',ecl:'#53c6a4',dens:.0012,nu:.48,nuit:0},
  {s:[.5,.17,.8],haut:'#3a3d86',bas:'#ff9a5a',sol:'#ff9a55',f:2.8,h:'#8d86c8',t:'#a8645a',hf:1.05,deep:'#172e58',clair:'#4a8a94',ecl:'#d07a6a',dens:.0013,nu:.42,nuit:.12},
  {s:[-.35,.5,.75],haut:'#071434',bas:'#2f6d80',sol:'#a8d4ff',f:1.55,h:'#5a86b8',t:'#2c4048',hf:1.05,deep:'#04182c',clair:'#1f7f80',ecl:'#28a08e',dens:.0014,nu:.45,nuit:1}];
function creeMer(scene,M){
  const c=h=>new THREE.Color(h),A=AMBIANCES.map(a=>({...a,s:new THREE.Vector3(...a.s).normalize(),haut:c(a.haut),bas:c(a.bas),sol:c(a.sol),h:c(a.h),t:c(a.t),deep:c(a.deep),clair:c(a.clair),ecl:c(a.ecl)}));
  const U={uT:temps,uB:{value:Matieres.bruit},uS:{value:A[0].s.clone()},uHaut:{value:A[0].haut.clone()},uBas:{value:A[0].bas.clone()},uSol:{value:A[0].sol.clone()},uDeep:{value:A[0].deep.clone()},uClair:{value:A[0].clair.clone()},uEcl:{value:A[0].ecl.clone()},uDens:{value:A[0].dens},uNu:{value:.5},uNuit:{value:0},uC:{value:new THREE.Vector3()},
    uI:{value:Array.from({length:5},()=>new THREE.Vector4())},uP:{value:new THREE.Vector4()},uN:{value:Array.from({length:4},()=>new THREE.Vector4(1e6,1e6,0,1))},uM:{value:Array.from({length:4},()=>new THREE.Vector4())}};
  const CIEL=`uniform vec3 uS,uHaut,uBas,uSol;uniform float uNuit;
    vec3 cielBase(vec3 d){float h=max(d.y,0.),s=max(dot(d,uS),0.);vec3 c=mix(uBas,uHaut,1.-pow(1.-h,3.2));c=mix(c,uSol,(pow(s,5.)*.34+pow(s,40.)*.35)*(1.-h*.55)*(1.-uNuit*.6));return c;}`;
  const FIN='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  const ciel=new THREE.Mesh(new THREE.SphereGeometry(2600,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 vD;uniform sampler2D uB;uniform float uT,uNu;${CIEL}
    void main(){vec3 d=normalize(vD);vec3 c=cielBase(d);float s=max(dot(d,uS),0.);
      c+=uSol*(smoothstep(.9993-uNuit*.0004,.9997,s)*(3.-uNuit*1.6)+pow(s,220.)*.55);
      if(uNuit>.05&&d.y>.02){vec2 q=d.xz/(d.y+.35)*7.;float e=texture2D(uB,q*.6).a*texture2D(uB,q*.97+.3).a;c+=vec3(.8,.9,1.)*smoothstep(.52,.62,e)*uNuit*(.6+.4*sin(uT*2.+q.x*9.))*smoothstep(.02,.3,d.y);}
      if(d.y>.0){vec2 p=d.xz/(d.y+.16)*.17;vec2 o=vec2(uT*.0011,uT*.0004);float n=texture2D(uB,p+o).b*.62+texture2D(uB,p*2.7-o*1.4+.3).b*.28+texture2D(uB,p*5.1+o*2.+.6).b*.05+.025;vec2 l=normalize(uS.xz+1e-4)*.035;float m=texture2D(uB,p+o+l).b*.62+texture2D(uB,p*2.7-o*1.4+.3+l*2.).b*.28+.05;
        float a=smoothstep(uNu+.02,uNu+.05,n)*smoothstep(0.,.07,d.y),l0=.62+(n-m)*4.5,li=smoothstep(.36,.46,l0)*.5+smoothstep(.66,.74,l0)*.5;vec3 om=mix(uHaut,uBas,.55)*mix(.92,.5,uNuit),cl=mix(uBas,vec3(1.),.55)*mix(vec3(1.),uSol,.55)*mix(1.12,.32,uNuit);c=mix(c,mix(om,cl,li)+uSol*pow(s,14.)*.35,a*.94);}
      gl_FragColor=vec4(c,1.);${FIN}}`}));ciel.frustumCulled=false;ciel.renderOrder=-10;scene.add(ciel);
  /* la nappe d'eau : serrée près de l'œil, large au loin */
  const R=[0],AN=88;for(let r=.9;r<2500;r*=r<60?1.095:1.17)R.push(r);const pos=[],id=[];R.forEach((r,i)=>{for(let j=0;j<AN;j++){const a=(j+(i%2)*.5)/AN*TAU;pos.push(Math.sin(a)*r,0,Math.cos(a)*r)}if(i)for(let j=0;j<AN;j++){const k=(j+1)%AN,a=(i-1)*AN+j,b=(i-1)*AN+k,c=i*AN+j,d=i*AN+k;if(i%2)id.push(a,c,b,b,c,d);else id.push(a,c,d,a,d,b)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(id);
  const V=VAGUES.map((v,i)=>v.map(n=>n.toFixed(4)));
  const eau=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:`uniform vec3 uC;uniform float uT;uniform vec4 uI[5];varying vec3 vW;varying float vH,vCalme;varying float vBord;
      void main(){vec3 p=position;p.xz+=uC.xz;float k=1.,b=1e3;for(int i=0;i<5;i++){float d=length(p.xz-uI[i].xy),r=uI[i].z;k=min(k,mix(.22,1.,smoothstep(r*.9,r*1.7,d)));b=min(b,d-r);}
      float h=${V.map(v=>`${v[0]}*sin(${v[1]}*p.x+${v[2]}*p.z+${v[3]}*uT+${v[4]})`).join('+')};h*=k*smoothstep(1100.,500.,length(position.xz));p.y=h;vH=h;vCalme=k;vBord=b;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 vW;varying float vH,vCalme,vBord;uniform sampler2D uB;uniform float uT,uDens;uniform vec3 uDeep,uClair,uEcl;uniform vec4 uP,uI[5],uN[4],uM[4];${CIEL}
      float larg(float u){return u<.45?mix(.78,1.,sin(u/.45*1.5708)):pow(max(1.-pow((u-.45)/.55,2.4),0.),.8);}
      void main(){vec3 E=cameraPosition-vW;float D=length(E);E/=D;vec2 p=vW.xz;
        float ec=0.,sil=0.;vec2 rn=vec2(0.);float ta=texture2D(uB,p*.11+vec2(uT*.02,-uT*.013)).a,tb=texture2D(uB,p*.047-vec2(uT*.011,uT*.017)).a,mousse=ta*.55+tb*.6;
        for(int i=0;i<4;i++){vec2 q=p-uN[i].xy;float s=uN[i].z,c=uN[i].w,x=q.x*c-q.y*s,z=q.x*s+q.y*c,L=uM[i].x,B=uM[i].y,v=uM[i].z;if(z>L*.7||z<-L*.5-95.||abs(x)>45.||L<1.)continue;
          float u=clamp(z/L+.5,0.,1.),w=B*.5*larg(u)*.93;if(abs(z)<L*.5&&abs(x)<w-.12&&uM[i].w>-5.)discard;
          float sp=clamp(v/9.,0.,1.);if(z>-L*.5){float e=abs(x)-w;ec+=smoothstep(1.3+sp*1.4,0.,e)*(.35+.75*sp)*smoothstep(L*.6,L*.4,z);}
          else{float t=-z-L*.5,xx=x+uM[i].w*t*t*.5,lw=B*.42+t*.085,k=1.-t/95.;float bord=smoothstep(1.6+t*.05,0.,abs(abs(xx)-lw-t*.1)),mil=smoothstep(lw,0.,abs(xx));ec+=(mil*.95*k*k+bord*.6*k)*sp;sil+=mil*k*sp;}}
        /* la plage : l'eau s'éclaircit et l'écume vient lécher le sable */
        float bd=vBord;vec2 q=p-uP.xy;float dq=length(q);if(dq<uP.z*2.){float t=atan(q.x,q.y),r=uP.z*(1.+fract(uP.w)*(.5*sin(2.*t+floor(uP.w)*.01)+.3*sin(3.*t+floor(uP.w)*.021)+.2*sin(5.*t+floor(uP.w)*.037)));bd=dq-r;}
        float haut=exp(-max(bd,0.)*.035);float vg=sin(bd*.42+uT*.9+tb*3.);ec+=smoothstep(9.,0.,bd)*(.25+smoothstep(.45,1.,vg)*.8)+smoothstep(26.,4.,bd)*smoothstep(.86,1.,vg)*.35;
        vec2 dr=vec2(0.);${V.map(v=>`{float a=${v[0]}*vCalme*cos(${v[1]}*p.x+${v[2]}*p.y+${v[3]}*uT+${v[4]});dr+=a*vec2(${v[1]},${v[2]});}`).join('')}
        float f1=exp(-D*.006),f2=exp(-D*.03);vec2 n1=texture2D(uB,p*.021+vec2(uT*.008,uT*.005)).rg-.502,n2=texture2D(uB,p*.063-vec2(uT*.013,-uT*.009)).rg-.502,n3=texture2D(uB,p*.21+vec2(-uT*.03,uT*.024)).rg-.502;
        dr=dr*1.5+n1*.5*mix(.45,1.,f1)+n2*.42*f1+n3*.34*f2;vec3 N=normalize(vec3(-dr.x,1.,-dr.y));
        float F=.03+.97*pow(1.-max(dot(E,N),0.),5.);F=min(F,.82);vec3 Rr=reflect(-E,N);Rr.y=abs(Rr.y)+.02;vec3 rf=cielBase(normalize(Rr));
        float dos=pow(max(dot(E,-uS),0.)*.5+.5,2.)*smoothstep(-.1,.75,vH+dr.x*.3);
        vec3 fond=mix(uDeep,uClair,clamp(haut*.95+sil*.22,0.,1.));{float g=vH*1.1+dr.y*1.3+dr.x*.6+(ta-.5)*.35;fond*=mix(.86,1.,smoothstep(-.16,-.1,g));fond=mix(fond,uClair*1.02,smoothstep(.2,.26,g)*.34);}fond=mix(fond,uEcl,clamp(smoothstep(.05,.8,vH*1.25+length(dr)*.5)*.42+dos*.25,0.,.7));fond*=.72+.4*max(dot(N,uS),0.);
        F*=.72;vec3 c=mix(fond,rf,F);vec3 H=normalize(E+uS);float sp=pow(max(dot(N,H),0.),mix(90.,420.,f2));c+=uSol*smoothstep(.22,.34,sp)*mix(.5,.95,f2)*(1.-uNuit*.35);/* des reflets en petits traits clairs */{float t1=texture2D(uB,p*vec2(.055,.13)+vec2(uT*.012,uT*.02)).a,t2=texture2D(uB,p*vec2(.09,.21)-vec2(uT*.017,uT*.011)+.4).a;c+=vec3(.75,.95,1.)*smoothstep(.035,.0,abs(t1-t2))*smoothstep(.5,.62,t1)*.42*f2*(1.-uNuit*.5);}
        float cr=smoothstep(.42,.75,vH/max(vCalme,.3)+ta*.35-.12)*vCalme*.55*f1;float e=clamp(ec+cr,0.,1.35);float m0=mousse+.12*e,s0=1.09-e*.7,m=smoothstep(s0-.018,s0+.018,m0)+.35*smoothstep(s0-.12,s0-.1,m0)*(1.-smoothstep(s0-.018,s0+.018,m0));
        c=mix(c,mix(vec3(.93,.98,1.),uSol,.18)*(.62+.42*max(dot(N,uS),0.))*(1.-uNuit*.5),m*.92);
        float br=1.-exp(-pow(D*uDens,1.35));c=mix(c,cielBase(normalize(vec3(-E.x,.015,-E.z))),br);gl_FragColor=vec4(c,1.);${FIN}}`}));
  eau.frustumCulled=false;eau.renderOrder=1;scene.add(eau);
  M.iles.forEach((i,n)=>U.uI.value[n].set(i.x,i.z,i.R,0));
  const soleil=new THREE.DirectionalLight(0xffffff,2.6),ambi=new THREE.HemisphereLight(0xffffff,0x888888,1.2);soleil.castShadow=true;const sc=soleil.shadow.camera;sc.near=1;sc.far=90;soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.035;scene.add(soleil,soleil.target,ambi);
  scene.fog=new THREE.FogExp2(0xffffff,.001);let cle=-1,fait=-1;const tmp=new THREE.Vector3();
  const o={U,ciel,eau,soleil,ambi,A,niveau:0,
    /* e : l'étape, avec des virgules pendant les transitions */
    ambiance(e){e=lim(e,0,4);if(Math.abs(e-cle)<.002)return;cle=e;const a=A[Math.floor(e)],b=A[Math.min(4,Math.floor(e)+1)],k=e%1;U.uS.value.copy(a.s).lerp(b.s,k).normalize();for(const[u,n]of[['uHaut','haut'],['uBas','bas'],['uSol','sol'],['uDeep','deep'],['uClair','clair'],['uEcl','ecl']])U[u].value.copy(a[n]).lerp(b[n],k);U.uDens.value=mix(a.dens,b.dens,k);U.uNu.value=mix(a.nu,b.nu,k);U.uNuit.value=mix(a.nuit,b.nuit,k);soleil.color.copy(U.uSol.value);soleil.intensity=mix(a.f,b.f,k);ambi.color.copy(a.h).lerp(b.h,k);ambi.groundColor.copy(a.t).lerp(b.t,k);ambi.intensity=mix(a.hf,b.hf,k);scene.fog.color.copy(U.uBas.value).lerp(U.uHaut.value,.05);scene.fog.density=U.uDens.value*.86;Matieres.lueur.value.copy(U.uBas.value).multiplyScalar(.32)},
    suit(cam,cible,bateaux){U.uC.value.copy(cam.position);let p=M.iles[0],d=1e9;for(const i of M.iles){const q=hyp(cam.position.x-i.x,cam.position.z-i.z)-i.R;if(q<d){d=q;p=i}}U.uP.value.set(p.x,p.z,p.R,Math.floor(p.s*100)+Math.min(.99,p.irr));
      for(let i=0;i<4;i++){const n=bateaux[i];if(n){const T=TYPES[n.T];U.uN.value[i].set(n.x,n.z,Math.sin(n.a),Math.cos(n.a));U.uM.value[i].set(T.L,T.B,n.v,n.coule>1.5||n.eau>=1&&n.coule>.8?-9:n.va/Math.max(3,n.v))}else U.uN.value[i].set(1e6,1e6,0,1)}
      if(soleil.castShadow){const r=o.portee||17;if(sc.right!==r){sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.updateProjectionMatrix()}const pas=2*r/soleil.shadow.mapSize.x;tmp.copy(cible);/* cale l'ombre sur ses propres points pour qu'elle ne tremble pas */soleil.target.position.copy(tmp);soleil.position.copy(tmp).addScaledVector(U.uS.value,48)}}};
  o.ambiance(0);return o}
