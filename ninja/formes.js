/* LES FORMES ET LA MATIÈRE : tout est en aplats de couleur avec un gros trait d'encre, comme une case de manga en couleur. */
const V3=THREE.Vector3, Q4=THREE.Quaternion, PI=Math.PI;
const lerp=(a,b,u)=>a+(b-a)*u, lisse=u=>u*u*(3-2*u), sature=u=>u<0?0:u>1?1:u;
/* réglages partagés par toute la scène : la nuit, l'arrêt sur image d'encre, l'heure */
const U={temps:{value:0},encre:{value:0},encreA:{value:new THREE.Color('#fff4d6')},encreB:{value:new THREE.Color('#e3241c')},bord:{value:new THREE.Color('#fff6e0')},bordF:{value:.5},lampe:{value:0}};
const degrade=(()=>{const t=new THREE.DataTexture(new Uint8Array([105,105,176,255]),4,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
/* la matière principale. o.bord : lumière sur le contour ; o.eclair : devient blanc quand on prend un coup ; o.balance : bouge avec le vent */
function matiere(o={}){const m=new THREE.MeshToonMaterial({vertexColors:!o.sansCouleur,gradientMap:degrade,side:o.side||THREE.FrontSide});m.eclair={value:0};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uEclair:m.eclair,uEncre:U.encre,uEncreA:U.encreA,uEncreB:U.encreB,uBord:U.bord,uBordF:U.bordF,uTemps:U.temps,uLampe:U.lampe});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTemps;'+(o.balance?'attribute float souple;':'')).replace('#include <begin_vertex>','#include <begin_vertex>'+(o.balance?`
      {float s=souple;vec3 w=(modelMatrix*vec4(position,1.)).xyz;transformed.x+=s*(sin(uTemps*1.3+w.x*.5+w.y*.4)*.09+sin(uTemps*3.1+w.z*2.)*.03);transformed.y+=s*sin(uTemps*1.7+w.x)*.04;}`:''));
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uEclair,uEncre,uBordF,uLampe;uniform vec3 uEncreA,uEncreB,uBord;')
      .replace('#include <opaque_fragment>',`${o.bord?`{float r=1.-max(0.,dot(normalize(normal),normalize(vViewPosition)));float haut=.5+.5*normalize(normal).y;outgoingLight+=uBord*uBordF*step(.66,r*(.55+.6*haut));}`:''}
      ${o.lampe?'outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.5,uLampe);':''}
      outgoingLight=mix(outgoingLight,vec3(1.),uEclair);
      #include <opaque_fragment>`)
      .replace('#include <fog_fragment>',`#include <fog_fragment>
      if(uEncre>.5)gl_FragColor.rgb=${o.perso?'mix(vec3(.02,.01,.04),uEncreA,step(.5,uEclair))':'uEncreB'};`)};
  m.customProgramCacheKey=()=>['bord','balance','lampe','perso'].map(k=>o[k]?1:0).join('');return m}
/* le trait d'encre : le même objet, un peu gonflé, vu de l'intérieur */
function trait(l=.012,o={}){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{l:{value:l},c:{value:new THREE.Color(o.c||'#15101f')},uTemps:U.temps,uEncre:U.encre,uEncreB:U.encreB,cb:{value:new THREE.Color('#cfe')},b:{value:o.brume||0}},
  vertexShader:`attribute vec3 nl;uniform float l,uTemps;${o.balance?'attribute float souple;':''}varying float vz;void main(){vec3 p=position;${o.balance?'float s=souple;vec3 w=(modelMatrix*vec4(position,1.)).xyz;p.x+=s*(sin(uTemps*1.3+w.x*.5+w.y*.4)*.09+sin(uTemps*3.1+w.z*2.)*.03);p.y+=s*sin(uTemps*1.7+w.x)*.04;':''}
    #ifdef USE_INSTANCING
    vec4 q=modelViewMatrix*instanceMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*nl);
    #else
    vec4 q=modelViewMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*nl);
    #endif
    q.xyz+=n*l*clamp(-q.z/9.,.55,2.2);vz=-q.z;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform vec3 c,uEncreB,cb;uniform float uEncre,b;varying float vz;void main(){gl_FragColor=vec4(${o.perso?'c':'mix(c,uEncreB,step(.5,uEncre))'},1.);
    #include <colorspace_fragment>
  }`})}
/* normales adoucies pour que le trait n'ait pas de trous aux angles */
function prepare(g){const p=g.attributes.position,n=g.attributes.normal,m=new Map(),cle=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3),out=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const k=cle(i);let v=m.get(k);if(!v)m.set(k,v=[0,0,0]);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}
  for(let i=0;i<p.count;i++){const v=m.get(cle(i)),l=Math.hypot(...v)||1;out[i*3]=v[0]/l;out[i*3+1]=v[1]/l;out[i*3+2]=v[2]/l}g.setAttribute('nl',new THREE.BufferAttribute(out,3));return g}
const _c=new THREE.Color();
/* peint une forme : une couleur, ou une fonction (x,y,z) → couleur */
function peint(g,c){if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');const p=g.attributes.position,a=new Float32Array(p.count*3);
  if(typeof c==='function'){for(let i=0;i<p.count;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=p.getX(i+k)/3;y+=p.getY(i+k)/3;z+=p.getZ(i+k)/3}_c.set(c(x,y,z));for(let k=0;k<3;k++)_c.toArray(a,(i+k)*3)}}
  else{_c.set(c);for(let i=0;i<p.count;i++)_c.toArray(a,i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const pose3=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g.applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new Q4().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz)));return g};
const fond=l=>THREE.mergeGeometries(l.filter(Boolean));
/* un volume fait de tranches ovales : [hauteur, demi-largeur z, demi-épaisseur x, décalage x, décalage z] */
function tranches(S,seg=18,sous=3,carre=2){const T=[];for(let i=0;i<S.length-1;i++){const a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(S.length-1,i+2)];for(let k=0;k<sous;k++){const u=k/sous;T.push([0,1,2,3,4].map(j=>{const A=a[j]||0,B=b[j]||0,C=c[j]||0,D=d[j]||0;const v=.5*(2*B+(C-A)*u+(2*A-5*B+4*C-D)*u*u+(3*B-A-3*C+D)*u*u*u);return j===1||j===2?Math.max(.001,v):j===0?lerp(B,C,u):v}))}}T.push([0,1,2,3,4].map(j=>S.at(-1)[j]||0));
  const P=[],I=[];T.forEach(t=>{for(let k=0;k<seg;k++){const a=k/seg*2*PI,c=Math.cos(a),s=Math.sin(a),e=2/carre;P.push(t[3]+t[2]*Math.sign(c)*Math.abs(c)**e,t[0],t[4]+t[1]*Math.sign(s)*Math.abs(s)**e)}});
  for(let i=0;i<T.length-1;i++)for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg;I.push(a,a+seg,b,b,a+seg,b+seg)}
  const n=P.length/3;P.push(T[0][3],T[0][0],T[0][4],T.at(-1)[3],T.at(-1)[0],T.at(-1)[4]);const f=(T.length-1)*seg;for(let k=0;k<seg;k++){I.push(n,k,(k+1)%seg,n+1,f+(k+1)%seg,f+k)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);if(S[0][0]>S.at(-1)[0]){const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}}g.computeVertexNormals();g.T=T;g.carre=carre;return g}
/* une bande posée sur un volume : chemin de [angle, hauteur] */
function bande(vol,chemin,larg,ep=.014,n=14){const T=vol.T,surf=(a,y)=>{let i=0;while(i<T.length-2&&(T[i+1][0]-y)*Math.sign(T.at(-1)[0]-T[0][0])<0)i++;const u=sature((y-T[i][0])/((T[i+1][0]-T[i][0])||1)),t=T[i].map((v,k)=>lerp(v,T[i+1][k],u)),e=2/vol.carre,c=Math.cos(a),s=Math.sin(a);return new V3(t[3]+t[2]*Math.sign(c)*Math.abs(c)**e,y,t[4]+t[1]*Math.sign(s)*Math.abs(s)**e)};
  const pts=[];for(let i=0;i<=n;i++){const q=i/n*(chemin.length-1),k=Math.min(chemin.length-2,Math.floor(q)),u=q-k;pts.push([lerp(chemin[k][0],chemin[k+1][0],u),lerp(chemin[k][1],chemin[k+1][1],u)])}
  const P=[],I=[];pts.forEach((q,i)=>{const p=surf(...q),a=surf(...pts[Math.max(0,i-1)]),b=surf(...pts[Math.min(n,i+1)]),t=b.sub(a).normalize(),N=new V3(Math.cos(q[0]),0,Math.sin(q[0])).normalize(),w=new V3().crossVectors(N,t).normalize().multiplyScalar(larg/2);
    const dehors=N.clone().multiplyScalar(ep),dedans=N.clone().multiplyScalar(-.03);for(const[s,o]of[[-1,dedans],[-1,dehors],[1,dehors],[1,dedans]]){const v=p.clone().addScaledVector(w,s).add(o);P.push(v.x,v.y,v.z)}});
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;I.push(a,a+4,b,b,a+4,b+4)}I.push(0,1,2,0,2,3);const f=n*4;I.push(f,f+2,f+1,f,f+3,f+2);
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();return g}
const boite=(x,y,z,r=.02,s=2)=>new THREE.RoundedBoxGeometry(x,y,z,s,r), bille=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b), tube=(r1,r2,h,n=12)=>new THREE.CylinderGeometry(r1,r2,h,n), cone=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n), tore=(r,e,n=16,m=8,a=2*PI)=>new THREE.TorusGeometry(r,e,m,n,a);
/* un tube qui suit des points, avec une épaisseur qui change */
function corne(pts,r,n=12,seg=8){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),g=new THREE.TubeGeometry(c,n,1,seg,false),p=g.attributes.position;for(let i=0;i<=n;i++){const o=c.getPointAt(i/n),e=typeof r==='function'?r(i/n):r;for(let k=0;k<=seg;k++){const j=i*(seg+1)+k;p.setXYZ(j,o.x+(p.getX(j)-o.x)*e,o.y+(p.getY(j)-o.y)*e,o.z+(p.getZ(j)-o.z)*e)}}g.computeVertexNormals();return g}
function plaque(pts,ep,biseau=.006){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:ep,bevelEnabled:!!biseau,bevelThickness:biseau,bevelSize:biseau,bevelSegments:1,curveSegments:6});g.translate(0,0,-ep/2);return g}
/* un objet peint avec son trait */
function objet(g,mat,enc){prepare(g);const o=new THREE.Mesh(g,mat);o.castShadow=true;o.receiveShadow=true;if(enc){const t=new THREE.Mesh(g,enc);o.add(t);o.trait=t}return o}
