/* LE PLAN vu du ciel, dessiné à plat (pas de 3D sur l'ordinateur : elle peut être bloquée). */
const VERTS=['#1f5a2c','#2a7036','#38873f','#4d9f48','#6db653'];
function feuille(g,x,y,r,a,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*.55,a,0,7);g.fill()}
/* où tombe un point du labyrinthe (en cases) sur un plan de px de côté */
const surPlan=(l,px)=>{const e=px/(l.n+1.2);return{e,X:x=>(x+.6)*e}};
function dessinePlan(cv,l){const px=cv.width,g=cv.getContext('2d'),{e,X}=surPlan(l,px),R=graine(l.g+5),M=murs(l),c=l.n/2;
  g.fillStyle='#2a7036';g.fillRect(0,0,px,px);g.fillStyle='#f3e3b3';g.fillRect(X(0),X(0),e*l.n,e*l.n);
  /* petits cailloux sur l'allée */
  for(let i=0;i<l.n*l.n*5;i++){g.fillStyle=R()<.5?'#e2cd94':'#fbf0cb';g.beginPath();g.arc(X(R()*l.n),X(R()*l.n),e*(.02+R()*.04),0,7);g.fill()}
  /* la clairière */
  g.fillStyle='#a9d46a';g.beginPath();g.arc(X(c),X(c),e*1.35,0,7);g.fill();
  const trace=(col,w,dx=0,dy=0)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const[a,b,x,y]of M){g.moveTo(X(a)+dx,X(b)+dy);g.lineTo(X(x)+dx,X(y)+dy)}g.stroke()};
  trace('#7a5a2b55',e*.32,e*.02,e*.13);trace('#1f5a2c',e*.33);
  for(const[a,b,x,y]of M)for(let i=0;i<13;i++){const t=R(),k=(R()-.5)*.24,h=a===x;feuille(g,X(h?a+k:a+t),X(h?b+t:b+k),e*(.055+R()*.05),R()*6.3,VERTS[1+R()*4|0])}
  for(const[x,y,f]of fleurs(l)){for(let i=0;i<9;i++){const d=[0,1,2,3].filter(d=>!passe(l,x,y,d)),q=DIRS[d[R()*d.length|0]||0],s=(R()-.5)*.8;const u=X(x+.5+q[0]*.44+(q[0]?0:s)),v=X(y+.5+q[1]*.44+(q[1]?0:s));g.fillStyle='#0003';g.beginPath();g.arc(u,v+e*.03,e*.1,0,7);g.fill();g.fillStyle=FLEURS[f];g.beginPath();g.arc(u,v,e*.09,0,7);g.fill()}}
  couronne(g,X(c),X(c),e*.95)}
function couronne(g,x,y,r){g.save();g.translate(x,y);g.scale(r,r);g.lineJoin='round';g.beginPath();g.moveTo(-.8,.5);g.lineTo(-.95,-.45);g.lineTo(-.45,.02);g.lineTo(0,-.75);g.lineTo(.45,.02);g.lineTo(.95,-.45);g.lineTo(.8,.5);g.closePath();g.fillStyle='#ffc21a';g.strokeStyle='#8a4b00';g.lineWidth=.14;g.stroke();g.fill();g.fillStyle='#ee3b2f';for(const a of[-.42,0,.42]){g.beginPath();g.arc(a,.27,.1,0,7);g.fill()}g.restore()}
/* un joueur : un point de sa couleur, avec un petit nez qui montre où il regarde */
function dessinePoint(g,x,y,r,t,a,onde=0){const c=COULEURS[t][0];if(onde){g.strokeStyle=c;g.globalAlpha=1-onde;g.lineWidth=r*.35;g.beginPath();g.arc(x,y,r*(1+onde*2.2),0,7);g.stroke();g.globalAlpha=1}
  const corps=(q,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,q,0,7);g.fill();if(a!==null){const s=Math.sin(a),k=-Math.cos(a),n=r*1.75+(q-r);g.beginPath();g.moveTo(x+s*n,y+k*n);g.lineTo(x+k*q*.8,y-s*q*.8);g.lineTo(x-k*q*.8,y+s*q*.8);g.fill()}};
  corps(r*1.5,'#13241a');corps(r*1.28,'#fff');corps(r*.98,c)}
/* un tapis de feuilles : il cache le plan. cote : -1 = la moitié gauche, 1 = la droite */
function dessineFeuillage(cv,cote){const w=cv.width,h=cv.height,g=cv.getContext('2d'),R=graine(cote+9),b=w*.13;g.clearRect(0,0,w,h);g.fillStyle='#143d20';g.fillRect(cote<0?0:b,0,w-b,h);
  const T=['#113319','#184824','#1f5a2c','#2a7036','#37833c','#4b9a46'];for(let i=0;i<2600;i++){const q=i/2600,x=R()*w,y=R()*h,bord=cote<0?w-x:x;if(bord<b*(.3+R()*.9))continue;const r=w*(.022+R()*.024),a=R()*6.3;feuille(g,x,y+r*.25,r,a,'#0a231166');feuille(g,x,y,r,a,T[limite((q*4+R()*2)|0,0,5)]);g.strokeStyle='#ffffff14';g.lineWidth=w*.0018;g.beginPath();g.moveTo(x-Math.cos(a)*r*.8,y-Math.sin(a)*r*.8);g.lineTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);g.stroke()}}
/* le titre taillé dans une haie */
function titreFeuillu(cv,texte){const w=cv.width,h=cv.height,g=cv.getContext('2d'),m=toile(w,h),q=m.getContext('2d',{willReadFrequently:true}),R=graine(3);let t=h*.8;try{q.letterSpacing='14px'}catch{}const f=()=>`900 ${t}px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Arial Black",system-ui,sans-serif`;q.font=f();t*=Math.min(1,w*.95/q.measureText(texte).width);q.font=f();q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.strokeStyle='#1f5a2c';q.lineWidth=h*.012;q.strokeText(texte,w/2,h*.52);q.fillStyle='#1f5a2c';q.fillText(texte,w/2,h*.52);
  g.clearRect(0,0,w,h);g.globalAlpha=.35;g.drawImage(m,0,h*.045);g.globalAlpha=1;g.drawImage(m,0,0);let D;try{D=q.getImageData(0,0,w,h).data}catch{return}
  for(let i=0;i<9000;i++){const x=R()*w|0,y=R()*h|0;if(D[(y*w+x)*4+3]<200)continue;feuille(g,x,y,h*(.014+R()*.016),R()*6.3,VERTS[limite((1+(1-y/h)*2.4+R()*1.6)|0,0,4)])}
  for(let i=0;i<260;i++){const x=R()*w|0,y=R()*h|0;if(D[(y*w+x)*4+3]<200||R()<.8)continue;g.fillStyle=FLEURS[i%6];g.beginPath();g.arc(x,y,h*.022,0,7);g.fill()}}
