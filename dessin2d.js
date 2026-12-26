/* LE DESSIN SANS 3D, pour les ordinateurs où elle ne démarre pas : une vidéo de l'eau en boucle et des images des bateaux
   sous 64 angles, fabriquées à partir du vrai jeu (outils/images2d.mjs). En attendant qu'elles chargent, un dessin plus simple. */
{const T=window.THREE;const v=T&&new T.Vector3();
const COQUE=[],PONT=[];for(let i=0;i<=16;i++){const s=i/16,z=-1.15+2.5*s,l=.7*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(s-.35)/.65),2.3)),.62)*(.86+.14*Math.min(1,s*4)),y=.33+.3*Math.pow(Math.max(0,s-.45)/.55,2);COQUE.push([l,y,z]);PONT.push([l*.84,y,z*.95])}
const tour=l=>[...l,...l.slice().reverse().map(([x,y,z])=>[-x,y,z])], CONTOUR=tour(COQUE), PLANCHER=tour(PONT), carre=(a,y,z0,z1)=>[[a,y,z0],[a,y,z1],[-a,y,z1],[-a,y,z0]];
const NA=64,images=[];let film=null,filmOk=false;
const image=k=>images[k]||(images[k]=Object.assign(new Image(),{src:`bateau${k}.webp?v=5`}));
window.prepare2d=function(cv){film=document.createElement('video');Object.assign(film,{muted:true,loop:true,playsInline:true,autoplay:true,poster:'eau.jpg?v=5',src:'eau.mp4?v=5'});film.id='film';film.setAttribute('muted','');film.setAttribute('playsinline','');film.setAttribute('aria-hidden','true');
  cv.before(film);const p=new Image();p.onload=()=>filmOk=true;p.src=film.poster;const joue=()=>film.play().catch(()=>{});joue();addEventListener('pointerdown',joue);document.addEventListener('visibilitychange',joue);for(let k=0;k<4;k++)image(k)};
window.dessine2d=function(c,W,H,t,cam,flotte,bul,fum){
  const ecran=(x,y,z)=>{v.set(x,y,z).project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]}, taille=(x,z)=>Math.abs(ecran(x+1,0,z)[0]-ecran(x,0,z)[0]);
  const trace=(l,coul,trait=2)=>{c.beginPath();l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=coul;c.fill();if(trait){c.lineWidth=trait;c.strokeStyle='#1c3448';c.lineJoin='round';c.stroke()}}, rond=(p,r,coul,trait)=>{c.beginPath();c.arc(p[0],p[1],Math.max(0,r),0,7);c.fillStyle=coul;c.fill();if(trait){c.lineWidth=trait;c.strokeStyle='#1c3448';c.stroke()}};
  if(filmOk)c.clearRect(0,0,W,H);else{
  c.fillStyle='#1fa6c0';c.fillRect(0,0,W,H);
  /* les nappes claires, puis les mini-vagues */
  for(const[d,coul]of[[0,'#2bb3c9'],[.42,'#3dc5d2']]){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,H*(.45+d-.35*x/W+.05*Math.sin(x*.006+t*.25+d*9)));c.lineTo(W,H);c.fillStyle=coul;c.fill()}
  c.lineCap='round';c.strokeStyle='#dffaf6';for(let i=0;i<46;i++){const k=(i*.618034)%1,q=(i*.754877)%1,f=Math.sin(t*.8+i*2.1);if(f<0)continue;const x=k*W+Math.sin(t*.3+i)*12,y=q*H,l=(10+16*q)*f+4;c.globalAlpha=f*.65;c.lineWidth=2+q*1.6;c.beginPath();c.moveTo(x-l,y+3);c.quadraticCurveTo(x,y-6,x+l,y+3);c.stroke()}c.globalAlpha=1;}
  for(const p of bul)if(p.v>0){const k=p.v/p.d,r=p.r*Math.sin(Math.PI*Math.pow(k,.65))*1.25*taille(p.x,p.z);const e=ecran(p.x,0,p.z);c.beginPath();c.ellipse(e[0],e[1],Math.max(0,r),Math.max(0,r*.75),0,0,7);c.fillStyle='#f4fffb';c.fill()}
  for(const b of flotte.slice().sort((a,z)=>a.z-z.z)){b.g.updateMatrixWorld();const m=b.g.matrixWorld,p=([x,y,z])=>{v.set(x,y,z).applyMatrix4(m);return ecran(v.x,v.y,v.z)},u=taille(b.x,b.z),n=l=>l.map(p);
    const im=images[b.c];if(im&&im.complete&&im.naturalWidth){const i=((Math.round(b.a/(2*Math.PI)*NA)%NA)+NA)%NA,o=ecran(b.x,.6+(b.g.position.y-.08),b.z),l=3.8*u*b.taille;
      c.save();c.translate(o[0],o[1]);c.rotate((b.roul||0)*.5*Math.cos(b.a)+Math.sin(t*1.7+b.x)*.02);c.drawImage(im,(i%8)*320,(i>>3)*320,320,320,-l/2,-l/2,l,l);c.restore();continue}
    c.globalAlpha=.22;const o=ecran(b.x+.35,0,b.z-.2);c.beginPath();c.ellipse(o[0],o[1],u*1.1,u*.75,0,0,7);c.fillStyle='#063a56';c.fill();c.globalAlpha=1;
    for(let k=0;k<5;k++)trace(n(CONTOUR.map(([x,y,z])=>[x*(.8+.05*k),-.12+(y+.12)*k/4,z*(.93+.0175*k)])),b.coul,k?0:3);
    trace(n(CONTOUR),'#fff6e2',2.5);trace(n(PLANCHER),'#f0b068',0);
    const bas=n(carre(.38,.32,-.6,.17)),haut=n(carre(.38,.9,-.6,.17));for(let k=0;k<4;k++){const j=(k+1)%4;trace([bas[k],bas[j],haut[j],haut[k]],'#fff6e2',2)}
    for(const x of[-.19,.19])if(Math.cos(b.a)>-.2)rond(p([x,.67,.19]),u*.12,'#8fe3f5',2);
    trace(n(carre(.48,.98,-.7,.3)),b.coul,2.5);const a=p([0,1.05,-.42]),h=p([0,1.45,-.42]);c.lineWidth=u*.3;c.strokeStyle='#ffc629';c.beginPath();c.moveTo(...a);c.lineTo(...h);c.stroke();rond(h,u*.16,'#1c3448');
    const q=p([.26,1.05,-.52]),s=p([.26+Math.sin(-(b.az||0)),2.1,-.52+Math.sin(b.ax||0)]);c.lineWidth=2.5;c.strokeStyle='#1c3448';c.beginPath();c.moveTo(...q);c.lineTo(...s);c.stroke();rond(s,u*.09,'#ff8a1f',2)}
  for(const f of fum)if(f.v>0){const q=f.m.position;c.globalAlpha=Math.min(1,f.v*1.6)*.9;rond(ecran(q.x,q.y,q.z),.16*f.m.scale.x*taille(q.x,q.z),'#fff')}c.globalAlpha=1}}
