/* LES COMMANDES : manettes Xbox et Switch, portables et clavier. Chaque appareil donne {x, y, b} ; b : les boutons tenus (voir B dans regles.js). */
const FAMILLES={xbox:{nom:'Manette Xbox',b:['A','B','X','Y','LB','RB','LT','RT','Select','Start']},ps:{nom:'Manette PlayStation',b:['Croix','Rond','Carré','Triangle','L1','R1','L2','R2','Share','Options']},switch:{nom:'Manette Switch',b:['B','A','Y','X','L','R','ZL','ZR','−','+']},jcg:{nom:'Joy-Con gauche',b:['◀','▼','▲','▶','SL','SR','ZL','','L','−']},jcd:{nom:'Joy-Con droit',b:['A','X','B','Y','SL','SR','','ZR','R','+']}};
const familleDe=id=>/054c|sony|dualsense|dualshock|playstation/i.test(id)?'ps':/product:\s*2006|057e-2006|joy-?con \(l\)/i.test(id)?'jcg':/product:\s*2007|057e-2007|joy-?con \(r\)/i.test(id)?'jcd':/057e|nintendo|switch|joy-?con|^pro controller/i.test(id)?'switch':'xbox';
/* un Joy-Con tenu seul a moins de boutons : SL garde, SR esquive, et les deux boutons du haut ensemble pour l'ultime */
const BOUTONS_M={0:B.SAUT,1:B.TECH,2:B.RAPIDE,3:B.FORT,4:B.ULTIME,5:B.GARDE,6:B.GARDE,7:B.ESQUIVE,8:B.MENU,9:B.MENU},BOUTONS_J={0:B.SAUT,1:B.TECH,2:B.RAPIDE,3:B.FORT,4:B.GARDE,5:B.ESQUIVE,8:B.ULTIME,9:B.MENU};
const TOUCHES={KeyJ:B.RAPIDE,KeyK:B.FORT,KeyL:B.TECH,Space:B.SAUT,KeyI:B.GARDE,KeyU:B.ESQUIVE,KeyO:B.ULTIME,Escape:B.MENU,Enter:B.SAUT,Backspace:B.TECH,ShiftLeft:B.GARDE};
const clavier=new Set(),clavierTape={b:0};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey)return;if(!e.repeat){clavier.add(e.code);if(TOUCHES[e.code])clavierTape.b|=TOUCHES[e.code]}if(/^(Arrow|Space|Tab|Backspace|Enter)/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>clavier.delete(e.code));addEventListener('blur',()=>clavier.clear());
const APPAREILS=new Map();
function chapeau(v){if(v===undefined||v<-1.05||v>1.05)return null;const a=Math.round((v+1)*3.5)*Math.PI/4;return[Math.sin(a),-Math.cos(a)]}
function croise(x,y){const n=Math.hypot(x,y);return n<.3?[0,0]:[Math.abs(x)<.32?0:x/Math.max(n,.8),Math.abs(y)<.32?0:y/Math.max(n,.8)]}
/* lit tout le monde ; un appareil existe dès qu'on le voit, il rejoint le jeu quand on appuie */
function litAppareils(portables){const vus=new Set();const met=(id,o)=>{vus.add(id);let a=APPAREILS.get(id);if(!a)APPAREILS.set(id,a={id,x:0,y:0,b:0,avB:o.b,avX:0,avY:0,neuf:0});a.avB=a.b;a.avX=a.x;a.avY=a.y;Object.assign(a,o);a.neuf=a.b&~a.avB;return a};
  let P=[];try{P=[...navigator.getGamepads()]}catch{}
  for(const p of P){if(!p||!p.connected||p.buttons.length<4)continue;const f=familleDe(p.id),seul=f==='jcg'||f==='jcd',norme=p.mapping==='standard'||p.mapping===undefined,b=p.buttons.map(q=>q.pressed||q.value>.4);let x=p.axes[0]||0,y=p.axes[1]||0,B0=0;const T=seul?BOUTONS_J:BOUTONS_M;for(const i in T)if(b[i])B0|=T[i];
    if(!norme&&p.axes.length>9){const h=chapeau(p.axes[9]);if(h)[x,y]=h}else if(!seul){if(b[14])x=-1;if(b[15])x=1;if(b[12])y=-1;if(b[13])y=1}
    const[cx,cy]=croise(x,y),oui=f==='switch'?1:0;met('m'+p.index,{genre:'manette',famille:f,nom:FAMILLES[f].nom,x:cx,y:-cy,b:B0,oui:b[oui],non:b[f==='switch'?0:1],start:b[9],brut:p,norme})}
  {let b=clavierTape.b;clavierTape.b=0;for(const c of clavier)b|=TOUCHES[c]||0;const t=(...l)=>l.some(c=>clavier.has(c))?1:0;const x=t('KeyD','ArrowRight')-t('KeyA','ArrowLeft'),y=t('KeyW','ArrowUp')-t('KeyS','ArrowDown');met('clavier',{genre:'clavier',nom:'Clavier',x,y,b,oui:!!(b&(B.SAUT|B.RAPIDE)),non:!!(b&(B.TECH)),start:clavier.has('Enter')})}
  for(const j of portables||[]){const vif=performance.now()-j.vu<1500;const b=(vif?j.b|0:0)|(j.tape|0);j.tape=0;const[x,y]=croise(vif?j.x:0,vif?j.y:0);met('p'+j.id,{genre:'portable',nom:'Portable',x,y,b,oui:!!(b&B.SAUT),non:!!(b&B.TECH),start:false,joueur:j})}
  for(const[id,a]of APPAREILS){if(!vus.has(id)){APPAREILS.delete(id);continue}a.ouiN=a.oui&&!a.avOui;a.nonN=a.non&&!a.avNon;a.avOui=a.oui;a.avNon=a.non;a.dx=Math.abs(a.x)>.5&&Math.abs(a.avX)<=.5?Math.sign(a.x):0;a.dy=Math.abs(a.y)>.5&&Math.abs(a.avY)<=.5?Math.sign(a.y):0}
  return APPAREILS}
/* le nom d'une action sur l'appareil qu'on tient */
const ACTIONS=[['RAPIDE','Rapide'],['FORT','Fort'],['TECH','Technique'],['SAUT','Saut'],['GARDE','Garde'],['ESQUIVE','Esquive'],['ULTIME','Ultime']];
function nomTouche(a,k){if(!a||a.genre==='clavier')return{RAPIDE:'J',FORT:'K',TECH:'L',SAUT:'Espace',GARDE:'I',ESQUIVE:'U',ULTIME:'O',OUI:'Espace',NON:'L',MENU:'Échap'}[k];if(a.genre==='portable')return k==='OUI'?'Valider':k==='NON'?'Retour':ACTIONS.find(q=>q[0]===k)?.[1]||'Pause';
  const F=FAMILLES[a.famille].b,j=a.famille==='jcg'||a.famille==='jcd',i=k==='OUI'?(a.famille==='switch'?1:0):k==='NON'?(a.famille==='switch'?0:1):{SAUT:0,TECH:1,RAPIDE:2,FORT:3,ULTIME:j?8:4,GARDE:j?4:5,ESQUIVE:j?5:7,MENU:9}[k];return F[i]}
function vibre(a,f,ms){if(!a)return;if(a.genre==='portable'){a.joueur.vib=(a.joueur.vib||0)+1;a.joueur.vibF=f>.7?60:28;return}if(a.genre==='manette')try{a.brut.vibrationActuator?.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,f),weakMagnitude:Math.min(1,f*.7)})?.catch?.(()=>{})}catch{}}
