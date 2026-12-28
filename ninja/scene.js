/* LE DÉCOR : un ponton devant une cascade, gardée par un crapaud de pierre géant. Matin, soir, nuit : une heure par manche. */
const HEURES=[
 {haut:'#1fa9c9',bas:'#d9f5e4',brume:'#b9eadf',soleil:'#fff0cf',force:2.7,ciel:'#ffffff',sol:'#9aa8d8',amb:1.65,eau:'#3fb9bd',eau2:'#dffcf0',chute:'#ffffff',chute2:'#9fe0e4',astre:'#fffbe2',lampe:0,bord:'#fff6e0',pos:[-5,9,7],ax:-.55,ay:.62},
 {haut:'#e2486a',bas:'#ffd98a',brume:'#ffb27a',soleil:'#ffc46b',force:2.9,ciel:'#ffd9c2',sol:'#8c5a9c',amb:1.35,eau:'#c8586e',eau2:'#ffe3a0',chute:'#fff0c8',chute2:'#f0967c',astre:'#fff1b0',lampe:.35,bord:'#ffe08a',pos:[7,5.5,5.5],ax:.5,ay:.36},
 {haut:'#1b1a4b',bas:'#3f8f9e',brume:'#2f6f86',soleil:'#a9c8ff',force:1.9,ciel:'#a3c2f0',sol:'#56469a',amb:1.5,eau:'#1d4a72',eau2:'#a6f0e4',chute:'#c8f4f0',chute2:'#3b7f9c',astre:'#f4ffe8',lampe:1,bord:'#b8fff0',pos:[-4,10,6],ax:.42,ay:.66}];
let alea0=11;const al=(a=0,b=1)=>{alea0=(alea0*16807)%2147483647;return a+(b-a)*alea0/2147483647};
const BRUIT=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
function creeDecor(S,qualite=1){
  const dec=new THREE.Group();S.add(dec);const mat=matiere(),matL=matiere({lampe:1}),matF=matiere({balance:1}),enc=trait(.014),encF=trait(.018,{balance:1,c:'#3b1020'});
  const H=new THREE.HemisphereLight('#fff','#88a',1.6),D=new THREE.DirectionalLight('#fff',2.6);D.castShadow=true;D.shadow.mapSize.set(2048,1024);Object.assign(D.shadow.camera,{left:-11,right:11,top:6,bottom:-6,near:1,far:30});D.shadow.bias=-.0008;D.shadow.normalBias=.03;S.add(H,D,D.target);S.fog=new THREE.Fog('#fff',12,46);
  /* le ciel */
  const ciel=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{h:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Color()},a:{value:new THREE.Vector2()},r:{value:1.78},t:U.temps,uEncre:U.encre,uEncreB:U.encreB,nuit:{value:0},dx:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader:BRUIT+`uniform vec3 h,b,s,uEncreB;uniform vec2 a;uniform float r,t,uEncre,nuit,dx;varying vec2 v;void main(){float y=v.y*.5+.5;float k=floor(clamp((y-.35)*1.7,0.,1.)*7.+br(v*vec2(3.,1.)+dx)*.9)/7.;vec3 c=mix(b,h,clamp(k,0.,1.));
      vec2 p=(v-a-vec2(dx*.05,0.))*vec2(r,1.);float d=length(p),an=atan(p.y,p.x);float ray=step(.55,fract(an*2.55+t*.012));c=mix(c,mix(c,s,.32),ray*step(.2,d)*smoothstep(1.5,.2,d)*(1.-nuit*.7));c=mix(c,s,step(d,.2)*.55);c=mix(c,s,step(d,.165));
      if(nuit>.5){vec2 g=v*vec2(r,1.)*14.;vec2 i=floor(g);float e=h1(i);vec2 q=fract(g)-.5-(vec2(h1(i+3.),h1(i+7.))-.5)*.6;c=mix(c,vec3(1.),step(.86,e)*step(length(q),.05+.04*sin(t*2.+e*40.))*step(.45,y));}
      float n=br(vec2(v.x*2.2*r+t*.02+dx,v.y*7.))*.6+br(vec2(v.x*5.*r+t*.03+dx,v.y*15.))*.4;float nu=step(.60,n)*step(.38,y)*step(y,.95);c=mix(c,mix(s,vec3(1.),.5),nu*mix(.75,.16,nuit));
      if(uEncre>.5)c=uEncreB;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));ciel.frustumCulled=false;ciel.renderOrder=-10;S.add(ciel);
  /* l'eau : bandes claires qui dérivent */
  const eau=new THREE.Mesh(new THREE.PlaneGeometry(120,60),new THREE.ShaderMaterial({uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},f:{value:new THREE.Color()},t:U.temps,uEncre:U.encre,uEncreB:U.encreB},vertexShader:'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;q=viewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader:BRUIT+`uniform vec3 a,b,f,uEncreB;uniform float t,uEncre;varying vec3 w;varying float z;void main(){vec2 p=vec2(w.x*.55,w.z*1.5);float n=br(p+vec2(t*.25,t*.12)),m=br(p*1.9-vec2(t*.2,-t*.3));float l=step(abs(n-m),.045);float o=step(.62,n*.6+m*.4);vec3 c=mix(a*.86,a,o);c=mix(c,b,l);float bord=step(-15.5+br(vec2(w.x*2.,t*2.))*1.6,-w.z)*step(12.,-w.z);c=mix(c,b,bord*.85);c=mix(c,f,smoothstep(12.,46.,z)*.8);if(uEncre>.5)c=uEncreB;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));eau.rotation.x=-PI/2;eau.position.set(0,-1.15,-22);dec.add(eau);
  /* la cascade */
  const matC=new THREE.ShaderMaterial({uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},t:U.temps,uEncre:U.encre,uEncreB:U.encreB},vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:BRUIT+`uniform vec3 a,b,uEncreB;uniform float t,uEncre;varying vec2 v;varying vec3 w;void main(){float n=br(vec2(w.x*2.4,w.y*.32+t*2.6)),m=br(vec2(w.x*5.5+9.,w.y*.6+t*3.8));float k=n*.62+m*.38;vec3 c=mix(b,a,step(.4,k)*.55);c=mix(c,a,step(.58,k));c=mix(c,b*.82,step(k,.26));c=mix(c,a,step(v.y,.1+.07*br(vec2(w.x*3.,t*3.))));if(uEncre>.5)c=uEncreB;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const chute=(x,z,l,h,y=-1.2)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(l,h),matC);m.position.set(x,y+h/2,z);dec.add(m)};
  chute(1,-21,13,9.2);chute(-15.4,-18.2,2.6,5.3);chute(18.2,-17.8,2.6,5.7);
  /* rochers : des blocs taillés, clairs dessus */
  const G=[],F=[],L=[];
  const roche=(x,y,z,rx,ry,rz,c1='#6f9a9c',c2='#4d7280',c3='#8fbf6a')=>{let g=new THREE.IcosahedronGeometry(1,2);const p=g.attributes.position,s=al(0,99);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Zz=p.getZ(i),q=(v,n)=>Math.round(v*n)/n;const d=1+.16*Math.sin(X*4+s)+.14*Math.sin(Y*5+s*2)+.12*Math.cos(Zz*4.4+s);p.setXYZ(i,q(X*d,3.4),q(Y*d,2.6),q(Zz*d,3.4))}pose3(g,x,y,z,0,al(-.5,.5),0,rx,ry,rz);g.computeVertexNormals();const n=g.attributes.normal;let k=0;const gg=g.index?g.toNonIndexed():g;gg.computeVertexNormals();const nn=gg.attributes.normal;const col=[];for(let i=0;i<nn.count;i+=3)col.push(nn.getY(i)>.62?c3:nn.getX(i)<-.2?c1:c2);return peint(gg,()=>col[k++])};
  G.push(roche(-8.8,1.6,-20.5,4.2,5.4,3.5),roche(-12.6,.6,-17.5,2.7,3.6,3),roche(10.6,1.9,-20.4,4,5.9,3.4),roche(14.2,.7,-17,2.8,3.9,3),roche(-20.5,1.7,-19.5,5,5.4,4),roche(23,2.2,-19,5,6.2,4),roche(-15.4,.4,-21.5,3.4,3.6,3),roche(18,.6,-21,3,4,3),roche(-6.2,-.9,-14.5,1.7,1.7,1.5),roche(7.6,-.9,-14,1.9,1.9,1.5),roche(-3.6,-1.2,-9.5,.9,.6,.7),roche(4.9,-1.2,-8.5,1,.55,.8),roche(-10.5,-1,-8.2,2.4,2.0,1.7),roche(11,-1,-8,2.6,2.1,1.8));
  /* montagnes lointaines */
  for(const[x,h,l]of[[-34,13,12],[-22,17,12],[25,16,12],[37,12,12],[3,19,14]]){const g=cone(l,h,7);pose3(g,x,h/2-2,-44,0,al(0,2),0);G.push(peint(g,(X,Y)=>Y>h*.62?'#e8f4f0':'#5d93a8'))}
  /* le crapaud de pierre */
  {const X=1,Y=-1.3,Z0=-15.2,s=1.32,k=[],pierre='#8fb0a6',somb='#6c9190',mousse='#69a550',c=(x,y,z)=>y>3?'#86bd6c':y>1.1?pierre:somb;const b=(x,y,z,a,q,r,rz=0)=>{const g=new THREE.SphereGeometry(1,22,16);pose3(g,x,y,z,0,0,rz,a,q,r);k.push(g)};
   b(0,2.1,0,3.1,2.5,2.1);b(0,4.05,.75,2.75,1.35,1.75);for(const q of[-1,1]){b(q*1.55,5.15,.9,.82,.82,.78);b(q*2.35,.75,1.5,1.0,1.25,1.05,q*.35);b(q*2.25,.15,2.35,1.05,.34,.75);b(q*3.0,1.1,-.1,1.1,1.5,1.5,q*-.3)}
   k.forEach((g,i)=>G.push(pose3(peint(g,i&&i<3||i===5?'#86bd6c':i?'#7fa39c':pierre),X,Y,Z0,0,0,0,s)));
   const m=[];for(const q of[-1,1]){m.push(peint(pose3(new THREE.SphereGeometry(.5,16,12),q*1.62,5.2,1.42),'#ffd34a'),peint(pose3(new THREE.SphereGeometry(.2,12,8),q*1.64,5.18,1.85,0,0,0,1.7,.62,.6),'#1a1430'));m.push(peint(pose3(new THREE.SphereGeometry(.86,18,8,0,2*PI,0,1.25),q*1.57,5.28,.98,-.25,0,q*-.28),mousse));m.push(peint(pose3(bille(.09),q*.36,4.55,2.42),'#3f5f66'))}
   /* la bouche : un long trait qui fait la moue */
   m.push(peint(corne([[-2.35,3.95,1.75],[-1.4,3.62,2.32],[0,3.78,2.55],[1.4,3.62,2.32],[2.35,3.95,1.75]],u=>.075,24,6),'#2f4854'));
   m.push(peint(pose3(tore(2.62,.24,30,8),0,2.78,.35,PI/2-.28,0,0,1.04,.82,1),'#e9d28a'));for(const q of[-1.3,0,1.3])m.push(peint(plaque([[q-.2,2.42],[q+.2,2.42],[q+.2,1.98],[q+.42,1.98],[q+.42,1.5],[q+.2,1.5],[q+.2,1.06],[q-.02,1.06],[q-.02,1.72],[q-.2,1.72]],.04,0),'#ffffff'));
   for(const g of m.slice(-3))pose3(g,0,0,2.62,-.1,0,0);for(const g of m)G.push(pose3(g,X,Y,Z0,0,0,0,s))}
  /* une pagode sur la falaise de gauche */
  for(let i=0;i<3;i++){const y=6.9+i*1.05,l=1.75-i*.32;G.push(peint(pose3(boite(l*1.15,.9,l,.04),-9.4,y,-20),i%2?'#fff1d8':'#f7e2c0'),peint(pose3(new THREE.CylinderGeometry(l*.5,l*1.32,.42,4),-9.4,y+.62,-20,0,PI/4,0),'#d3452f'))}G.push(peint(pose3(cone(.08,1.1),-9.4,10.3,-20),'#ffcb3a'));
  /* les érables */
  const FE=['#ff5a3c','#ff7d3a','#e8323f','#ffa23a','#d92a4a'];
  const erable=(x,y,z,h,s=1)=>{const p=[[x,y,z],[x+al(-.3,.3)*s,y+h*.4,z],[x+al(-.7,.7)*s,y+h*.75,z+al(-.2,.2)],[x+al(-.6,.6)*s,y+h,z]];G.push(peint(corne(p,u=>.24*s*(1-u*.7),8,7),'#5a3040'));for(const q of[-1,1])G.push(peint(corne([p[1],[p[1][0]+q*.7*s,y+h*.7,z+.2],[p[1][0]+q*1.4*s,y+h*.86,z+.25]],u=>.12*s*(1-u*.7),6,6),'#5a3040'));
    for(let i=0;i<9;i++){const a=i/9*2*PI,r=i?1.35*s:0,g=new THREE.IcosahedronGeometry(1,3),P=g.attributes.position,sd=al(0,50);for(let k=0;k<P.count;k++){const X=P.getX(k),Yy=P.getY(k),Zz=P.getZ(k),d=1+.13*Math.sin(X*7+sd)*Math.sin(Yy*6+sd)+.1*Math.sin(Zz*9+sd);P.setXYZ(k,X*d,Yy*d,Zz*d)}g.computeVertexNormals();const t=al(.75,1.15)*s;pose3(g,p[3][0]+Math.cos(a)*r*1.35,y+h+Math.sin(a*2)*.35*s+(i?0:.7*s)-.1,z+Math.sin(a)*r*.7,0,al(0,3),0,t*1.25,t*.72,t);const c=FE[i%5],q=peint(g,c),n=q.attributes.position.count,so=new Float32Array(n).fill(1);q.setAttribute('souple',new THREE.BufferAttribute(so,1));F.push(q)}};
  erable(-10.6,.6,-8.4,3.6,1.15);erable(11.4,.8,-8.2,3.9,1.2);erable(-12.8,3.6,-17,2.2,1.15);erable(14.2,4.0,-16.4,2.3,1.2);erable(10.2,7.2,-20,1.6,1.05);erable(-6.6,6.2,-20.4,1.4,.85);
  /* le ponton */
  for(let i=0;i<48;i++){const x=-10.8+i*.45,l=al(-.04,.04);G.push(peint(pose3(boite(.435,.13,4.5,.014,1),x+.22,-.066+al(-.004,.004),-.25+l),['#d9964f','#cf8a45','#e0a25c','#c98242'][al(0,4)|0]))}
  for(const z of[-2.3,1.85])G.push(peint(pose3(boite(22,.3,.24,.03),0,-.27,z),'#a5522f'));for(let x=-9;x<=9;x+=3)for(const z of[-2,1.6])G.push(peint(pose3(tube(.17,.2,2.2,10),x,-1.3,z),'#8c3f2c'));
  /* la rambarde */
  for(let i=-4;i<=4;i++){const x=i*2.35;G.push(peint(pose3(tube(.1,.1,1.02,12),x,.5,-2.28),'#e0402c'),peint(pose3(tube(.125,.125,.09,12),x,1.0,-2.28),'#ffc637'),peint(pose3(bille(.115,12,8),x,1.12,-2.28,0,0,0,1,1.15,1),'#ffc637'))}
  for(const[y,e]of[[.84,.085],[.42,.065]])G.push(peint(pose3(boite(20.6,e,.085,.02),0,y,-2.28),'#c9321f'));
  /* les deux grands poteaux, au bout : c'est là qu'on s'écrase */
  const poteaux=[];for(const s of[-1,1]){const g=[peint(pose3(tube(.27,.3,6.4,18),0,3.2,0),'#e0402c'),peint(pose3(tube(.34,.36,.42,18),0,.2,0),'#2a2036'),peint(pose3(tube(.32,.32,.14,18),0,5.2,0),'#ffc637')];for(let i=0;i<5;i++)g.push(peint(pose3(tore(.3,.055,18,6),0,2.0+i*.095,0,PI/2,0,0),i%2?'#e9d28a':'#d9bd6c'));for(const a of[.3,-.35])g.push(peint(pose3(plaque([[-.1,0],[.1,0],[.13,-.26],[0,-.22],[.1,-.55],[-.09,-.55],[-.03,-.28],[-.14,-.3]],.012,0),a*.5,1.98,.34),'#ffffff'));
    const o=objet(fond(g),mat,enc);o.position.set(s*8.35,0,-.35);dec.add(o);poteaux.push({o,x:s*8.35,s:0})}
  G.push(peint(pose3(boite(18.4,.36,.36,.04),0,6.2,-.35),'#2a2036'),peint(pose3(boite(17.4,.24,.26,.03),0,5.55,-.35),'#e0402c'));
  dec.add(objet(fond(G),mat,enc));const fe=objet(fond(F),matF,encF);dec.add(fe);
  /* les lanternes : pendues, elles se balancent et s'allument */
  const lant=[];const gl=c=>{const g=[peint(tranches([[-.34,.12,.12],[-.3,.17,.17],[-.15,.255,.255],[.05,.27,.27],[.2,.22,.22],[.3,.14,.14]],16,2),c),];return fond(g)},gn=fond([peint(pose3(tube(.13,.13,.07,14),0,-.34,0),'#2a2036'),peint(pose3(tube(.14,.14,.07,14),0,.31,0),'#2a2036'),peint(pose3(tube(.008,.008,.7,5),0,.65,0),'#2a2036'),peint(pose3(tube(.03,.012,.25,6),0,-.5,0),'#ffc637')]);const gA=gl('#ff6a3c'),gB=gl('#fff0c0');
  for(let i=0;i<9;i++){const x=(i-4)*1.95,o=new THREE.Group(),c=objet(i%2?gA:gB,matL,enc),n=objet(gn,mat,enc);c.castShadow=n.castShadow=false;c.position.y=n.position.y=-.95;o.add(c,n);o.position.set(x,5.45,-.35);dec.add(o);lant.push({o,a:0,v:0,x})}
  /* le public : des grenouilles ninjas sur la rambarde */
  const gren=[];const cg=['#7ed348','#ff9f2e','#58c4e8','#7ed348','#f0d23c','#ff7a9c','#7ed348'],bd=['#e8323f','#2b3a9e','#fff','#ffc414','#7a3fc0','#1f2f7a','#ff5a3c'];
  cg.forEach((c,i)=>{const g=[peint(pose3(bille(.17,14,10),0,.15,0,0,0,0,1.12,.9,1),(x,y,z)=>z>.09&&y<.2?'#fff6d0':c),peint(pose3(bille(.15,14,10),0,.32,.03,0,0,0,1.2,.78,1),c)];for(const s of[-1,1])g.push(peint(pose3(bille(.062,10,8),s*.1,.43,.05),c),peint(pose3(bille(.045,10,8),s*.103,.44,.085),'#ffffff'),peint(pose3(bille(.024,8,6),s*.103,.44,.122),'#15101f'),peint(pose3(bille(.075,10,8),s*.17,.08,.05,0,0,s*.4,.8,1.2,1.3),c),peint(pose3(boite(.1,.035,.13,.015,1),s*.14,.015,.12),c));
    g.push(peint(pose3(new THREE.CylinderGeometry(.185,.185,.05,16),0,.375,.03,0,0,0,1,1,.86),bd[i]),peint(pose3(boite(.06,.02,.16,.008,1),.12,.36,-.2,.5,.3,0),bd[i]),peint(corne([[-.075,.265,.165],[0,.25,.185],[.075,.265,.165]],()=>.009,6,5),'#2a2036'));
    const o=objet(fond(g),mat,trait(.01));const x=[-8.2,-5.9,-3.6,-1.3,3.5,5.8,8.2][i];o.position.set(x,.89,-2.28);o.scale.setScalar(al(1.05,1.3));dec.add(o);gren.push({o,x,y:.89,h:0,v:0,ph:al(0,6)})});
  /* l'écume au pied des chutes */
  const ecume=new THREE.InstancedMesh(peint(new THREE.IcosahedronGeometry(1,2),'#ffffff'),new THREE.MeshBasicMaterial({color:'#fff',fog:true}),46),mE=new THREE.Matrix4(),qE=new Q4(),pE=new V3(),sE=new V3(),EC=Array.from({length:46},(_,i)=>[i<30?al(-4.6,7):i<38?al(-17,-13):al(16,19.4),al(-1.2,-.7),i<30?al(-18.6,-17.4):-17.2,al(.5,1.15),al(0,6)]);dec.add(ecume);
  /* les feuilles qui tombent */
  const NF=qualite?70:36,feu=new THREE.InstancedMesh((()=>{const g=plaque([[0,-.09],[.02,-.03],[.085,-.04],[.05,.012],[.07,.075],[.018,.05],[0,.11],[-.018,.05],[-.07,.075],[-.05,.012],[-.085,-.04],[-.02,-.03]],.006,0);return peint(g,'#ffffff')})(),matiere({side:THREE.DoubleSide}),NF),fl=Array.from({length:NF},()=>({x:al(-12,12),y:al(-1,7),z:al(-7,1.4),a:al(0,6),b:al(0,6),v:al(.5,1.1),vx:0,vy:0}));for(let i=0;i<NF;i++)feu.setColorAt(i,_c.set(FE[i%5]));feu.frustumCulled=false;dec.add(feu);
  /* lucioles, la nuit */
  const luc=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035,1),new THREE.MeshBasicMaterial({color:'#eaff8a',fog:false}),40);luc.visible=false;luc.frustumCulled=false;dec.add(luc);
  const d={dec,ciel,fog:S.fog,D,H,heure:0,vent:-.6,agite:0,
    /* change l'heure ; u : de 0 à 1 pour passer doucement */
    met(i,j=i,u=0){const A=HEURES[i],Bb=HEURES[j],c=(k,o)=>o.set(A[k]).lerp(_c.set(Bb[k]),u),n=k=>lerp(A[k],Bb[k],u);const cu=ciel.material.uniforms;c('haut',cu.h.value);c('bas',cu.b.value);c('astre',cu.s.value);cu.a.value.set(n('ax'),n('ay'));cu.nuit.value=lerp(i===2?1:0,j===2?1:0,u);c('brume',S.fog.color);c('soleil',D.color);D.intensity=n('force');c('ciel',H.color);c('sol',H.groundColor);H.intensity=n('amb');c('eau',eau.material.uniforms.a.value);c('eau2',eau.material.uniforms.b.value);c('brume',eau.material.uniforms.f.value);c('chute',matC.uniforms.a.value);c('chute2',matC.uniforms.b.value);c('eau2',ecume.material.color);U.lampe.value=n('lampe');c('bord',U.bord.value);D.position.set(0,1,2).add(pE.set(lerp(A.pos[0],Bb.pos[0],u),lerp(A.pos[1],Bb.pos[1],u),lerp(A.pos[2],Bb.pos[2],u)));D.target.position.set(0,.5,0);luc.visible=(u<.5?i:j)===2;d.heure=u<.5?i:j},
    /* le public saute, les lanternes bougent */
    secoue(x,f){for(const g of gren)if(g.h<=0&&(f>1||Math.random()<.5))setTimeout(()=>g.v=1.6+f*.7+Math.random(),Math.random()*160);for(const l of lant)l.v+=(l.x>x?1:-1)*f*1.3/(1+Math.abs(l.x-x)*.4);for(const q of fl){const dx=q.x-x,n=Math.hypot(dx,q.y-1,q.z);if(n<3.4){q.vx+=dx/n*f*2.4;q.vy+=f*1.6}}},
    cogne(c){const p=poteaux[c<0?0:1];p.s=1;d.secoue(p.x,3)},
    anime(dt,T,camX,sousX){ciel.material.uniforms.dx.value=camX*.05;for(const p of poteaux){p.s*=Math.pow(.02,dt);p.o.rotation.z=Math.sin(T*46)*p.s*.05;p.o.position.x=p.x+Math.sin(T*60)*p.s*.05}
      for(const l of lant){l.v+=(-l.a*16+Math.sin(T*1.4+l.x)*.35-l.v*1.1)*dt;l.a+=l.v*dt;l.o.rotation.z=l.a}
      for(const g of gren){g.v-=9*dt;g.h+=g.v*dt;if(g.h<=0){g.h=0;g.v=0}const s=Math.sin(T*2.4+g.ph);g.o.position.y=g.y+g.h;const e=g.h>0?1.12:1+s*.035;g.o.scale.y=g.o.scale.x*e;g.o.rotation.y=Math.atan2(sousX-g.x,4.5)}
      for(let i=0;i<46;i++){const e=EC[i],s=e[3]*(1+.22*Math.sin(T*2.2+e[4]));mE.compose(pE.set(e[0],e[1]+Math.sin(T*1.6+e[4])*.15,e[2]),qE,sE.set(s*1.25,s*.8,s));ecume.setMatrixAt(i,mE)}ecume.instanceMatrix.needsUpdate=true;
      fl.forEach((q,i)=>{q.vx*=Math.pow(.12,dt);q.vy*=Math.pow(.1,dt);q.x+=(d.vent+Math.sin(T*.9+q.a)*.5+q.vx)*dt;q.y+=(-q.v*.55+Math.sin(T*1.7+q.b)*.25+q.vy)*dt;if(q.y<-1.1||q.x<-13){q.y=al(5,8);q.x=al(-11,14);q.z=al(-7,1.4)}qE.setFromAxisAngle(pE.set(Math.sin(q.a),Math.cos(q.a),.3).normalize(),T*q.v*2+q.b);mE.compose(pE.set(q.x,q.y,q.z),qE,sE.setScalar(1.25));feu.setMatrixAt(i,mE)});feu.instanceMatrix.needsUpdate=true;qE.identity();
      if(luc.visible){for(let i=0;i<40;i++){const a=i*2.4;mE.compose(pE.set(Math.sin(a*3.1)*10+Math.sin(T*.4+a)*.8,.6+(i%9)*.4+Math.sin(T*.7+a)*.4,-5+(i%7)*1.1),qE,sE.setScalar(.4+.7*Math.max(0,Math.sin(T*1.5+a))));luc.setMatrixAt(i,mE)}luc.instanceMatrix.needsUpdate=true}}};
  d.met(0);return d}
/* ---------- la caméra ---------- */
function creeCamera(){const c=new THREE.PerspectiveCamera(30,16/9,.1,120),pos=new V3(0,2.4,16),but=new V3(0,1.6,0),P=new V3(),Bt=new V3();let sec=0,ang=0,coup=0;
  return{c,secoue(f){sec=Math.min(1.3,Math.max(sec,f))},pousse(f){coup=f},coupe(){pos.copy(P);but.copy(Bt)},
    /* scene : normal, visage, cine, ko, victoire, menu */
    suit(m,mode,o,dt,T){const[a,b]=m.n,r=c.aspect,mx=(a.x+b.x)/2,ec=Math.abs(a.x-b.x),my=Math.max(a.y,b.y);let v=1-Math.pow(.0012,dt);
      if(mode==='visage'){const f=m.n[o];P.set(f.x+f.dir*1.9,f.y+1.45,2.5);Bt.set(f.x+f.dir*.1,f.y+1.38,0);v=1-Math.pow(1e-6,dt)}
      else if(mode==='cine'){const x=m.cine?m.cine.x:mx,p=m.cine?m.n[m.cine.a].p:0,z=m.cine&&m.cine.t>76?8.4:6.3;P.set(x-1.4*(m.cine?m.n[m.cine.a].dir:1),1.5,z+(p?1.6:0));Bt.set(x,1.45+(p&&m.cine?.t>50?.9:0),0);v=1-Math.pow(.0004,dt)}
      else if(mode==='ko'){const f=m.n[o<0?0:1-o];P.set(f.x-f.dir*-1.6,1.1,6.6);Bt.set(f.x*.9,Math.max(.8,f.y*.7+.7),0);v=1-Math.pow(.02,dt)}
      else if(mode==='victoire'){const f=m.n[o<0?0:o];P.set(f.x+f.dir*1.5+Math.sin(T*.5)*.4,1.15,4.6);Bt.set(f.x+f.dir*.25,1.3,0);v=1-Math.pow(.03,dt)}
      else if(mode==='menu'){P.set(Math.sin(T*.16)*1.6,2.2,12.2);Bt.set(0,2.35,-3);v=1-Math.pow(.05,dt)}
      else if(mode==='intro'){const u=lisse(sature(m.t/95));P.set(lerp(3.5,0,u),lerp(3.6,2.05,u),lerp(17,10.4,u));Bt.set(0,lerp(3.4,1.5,u),lerp(-8,0,u));v=1}
      else{const l=Math.max(5.9,ec+3.6),z=Math.max(l/(2*Math.tan(c.fov*PI/360)*r),(my+3.3)/(2*Math.tan(c.fov*PI/360))*.98);const dm=Math.max(0,9.3-l/2);P.set(borne(mx,-dm,dm),1.55+z*.045+my*.32,z);Bt.set(P.x,1.32+my*.42,0)}
      pos.lerp(P,v);but.lerp(Bt,v);sec*=Math.pow(.006,dt);coup*=Math.pow(.004,dt);const s=sec*sec*.16+sec*.03;c.position.set(pos.x+Math.sin(T*71)*s,pos.y+Math.sin(T*83+1)*s,pos.z-coup*pos.z*.09);c.up.set(Math.sin(T*59)*s*.18,1,0);c.lookAt(but.x+Math.sin(T*67+2)*s*.5,but.y+Math.cos(T*77)*s*.5,but.z)}}}
