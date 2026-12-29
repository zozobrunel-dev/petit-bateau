/* LE RENDU : la scène est dessinée à part, puis reprise pour y ajouter l'ombre des recoins (ambient occlusion), un trait d'encre autour des formes et des couleurs plus vives.
   Si un téléphone ne sait pas le faire, le jeu se dessine directement, sans cette étape. */
function creeRendu(rd){let A=null,B=null,ok=true,W=0,H=0,ms=4,vu1=0;const cam=new THREE.Camera(),sc=new THREE.Scene(),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const U={uC:{value:null},uD:{value:null},uA:{value:null},uPx:{value:new THREE.Vector2()},uPa:{value:new THREE.Vector2()},uT:{value:new THREE.Vector2()},uN:{value:.07},uF:{value:3200},uNuit:{value:0},uAO:{value:1},uEpais:{value:1},uPort:{value:150}},vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    LIT='uniform highp sampler2D uD;uniform float uN,uF;float lin(float d){return uN*uF/(uF-d*(uF-uN));}';
  const mA=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:`varying vec2 v;uniform vec2 uT,uPx;${LIT}
    vec3 P(vec2 u){float z=lin(texture2D(uD,u).x);return vec3((u*2.-1.)*uT*z,-z);}
    void main(){vec3 p=P(v);float z=-p.z;if(z>130.){gl_FragColor=vec4(1.);return;}
      vec3 a=P(v+vec2(uPx.x,0.))-p,b=p-P(v-vec2(uPx.x,0.)),c=P(v+vec2(0.,uPx.y))-p,d=p-P(v-vec2(0.,uPx.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      vec2 q=floor(mod(gl_FragCoord.xy,4.));float ph=(mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)+.5)/16.;float R=1.05,r=min(R/(z*uT.y)*.5,.16),s=0.;
      for(int i=0;i<10;i++){float k=(float(i)+ph)/10.,t=float(i)*2.4+ph*6.283;vec2 o=vec2(cos(t)*uT.y/uT.x,sin(t))*r*sqrt(k);vec3 w=P(v+o)-p;float l2=dot(w,w);s+=max(dot(w,n)-.012*z-.015,0.)/(l2+.06)*smoothstep(R*R*1.7,R*R*.35,l2);}
      float ao=clamp(1.-s*.24,0.,1.);gl_FragColor=vec4(vec3(mix(ao,1.,smoothstep(70.,130.,z))),1.);}`});
  const mC=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,depthTest:false,depthWrite:false,fragmentShader:`varying vec2 v;uniform sampler2D uC,uA;uniform vec2 uPx,uPa;uniform float uNuit,uAO,uEpais,uPort;${LIT}
    float iz(vec2 u){return 1./lin(texture2D(uD,u).x);}
    void main(){vec4 c0=texture2D(uC,v);vec3 c=c0.rgb;float i0=iz(v),z=1./i0;
      if(uAO>.5){vec2 o=uPa,w=(floor(v/o-.5)+1.)*o;float a=(texture2D(uA,w-o).r+texture2D(uA,w+vec2(o.x,-o.y)).r+texture2D(uA,w+vec2(-o.x,o.y)).r+texture2D(uA,w+o).r)*.25;c*=mix(vec3(.2,.13,.22),vec3(1.),mix(1.,a,clamp(c0.a,0.,1.)));}
      vec2 e=uPx*uEpais;float l=iz(v-vec2(e.x,0.)),r=iz(v+vec2(e.x,0.)),b=iz(v-vec2(0.,e.y)),h=iz(v+vec2(0.,e.y));
      float k=(max(0.,2.*i0-l-r)+max(0.,2.*i0-b-h))*z,k2=(max(0.,l+r-2.*i0)+max(0.,b+h-2.*i0))*z;
      float tr=smoothstep(.035,.13,k2)+smoothstep(.03,.12,k)*.55;tr=clamp(tr,0.,1.)*smoothstep(uPort,uPort*.23,z);c=mix(c,c*vec3(.16,.1,.12),tr*.86*clamp(c0.a,0.,1.));
      float g=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(g),c,1.1-uNuit*.05));c*=1.04;vec2 q=v-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  /* un téléphone qui refuse ces effets garde le jeu, simplement sans eux */rd.debug.onShaderError=(gl,p,vs_,fs_)=>{ok=false;console.error('effets refusés',gl.getShaderInfoLog(fs_))};
  const m=new THREE.Mesh(g,mC);m.frustumCulled=false;sc.add(m);
  function taille(w,h,niv){const s=niv>=4?0:4;if(A&&w===W&&h===H&&s===ms)return;W=w;H=h;ms=s;A?.dispose();A?.depthTexture?.dispose();B?.dispose();const d=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;
    A=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s,depthTexture:d,depthBuffer:true});B=new THREE.WebGLRenderTarget(Math.max(2,w>>1),Math.max(2,h>>1),{depthBuffer:false});U.uC.value=A.texture;U.uD.value=d;U.uA.value=B.texture;U.uPx.value.set(1/w,1/h);U.uPa.value.set(1/B.width,1/B.height)}
  return{get ok(){return ok},U,
    prepare(sc_,cam_,w,h,niv){if(!ok)return;taille(w,h,niv);rd.setRenderTarget(A);rd.compile(sc_,cam_)},
    image(sc_,cam_,w,h,niv,dpr){
      if(!ok){rd.clear();rd.render(sc_,cam_);return}
      taille(w,h,niv);const t=Math.tan(cam_.fov*PI/360);U.uT.value.set(t*cam_.aspect,t);U.uN.value=cam_.near;U.uF.value=cam_.far;U.uAO.value=niv<5?1:0;U.uEpais.value=Math.max(1,dpr*.62);
      rd.setRenderTarget(A);rd.clear();rd.render(sc_,cam_);
      if(!vu1){vu1=1;/* première image : ce téléphone sait-il faire ? */const gl=rd.getContext();if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||gl.getError()){ok=false;rd.setRenderTarget(null);rd.clear();rd.render(sc_,cam_);return}}
      if(U.uAO.value){m.material=mA;rd.setRenderTarget(B);rd.render(sc,cam)}
      m.material=mC;rd.setRenderTarget(null);rd.clear();rd.render(sc,cam)}};
  }
