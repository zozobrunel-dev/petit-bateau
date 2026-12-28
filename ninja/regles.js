/* LES RÈGLES DU COMBAT : 60 pas par seconde, sans une seule image. Le même code sert au jeu et aux combats d'essai.
   creeCombat([perso1, perso2]) rend un monde ; monde.pas([commande1, commande2]) avance d'un soixantième de seconde.
   Une commande : {x, y : la direction (-1 à 1, y vers le haut), b : les boutons tenus}. */
const B={SAUT:1,RAPIDE:2,FORT:4,TECH:8,GARDE:16,ESQUIVE:32,ULTIME:64,MENU:128};
const DT=1/60, BORD=7.4, GRAVITE=27, MANCHE=75*60, SOUFFLE=300, PARADE=8;
const borne=(v,a,b)=>v<a?a:v>b?b:v, signe=v=>v<0?-1:1;
function creeNinja(p,i){return{i,p,def:null,x:i?2.2:-2.2,y:0,vx:0,vy:0,dir:i?-1:1,etat:'libre',t:0,coup:'',vie:0,vieR:0,souffle:100,garde:100,gardeT:0,tenu:0,tampon:0,tamponT:0,stun:0,combo:0,comboDeg:0,charge:0,touches:0,aTouche:false,armure:0,inv:0,dash:0,dashX:1,sauts:0,dashAir:0,parT:999,rebond:0,mur:0,flash:0,buche:0}}
function creeCombat(P,defs){
  const m={n:[creeNinja(P[0],0),creeNinja(P[1],1)],tirs:[],ev:[],temps:MANCHE,phase:'intro',t:0,gel:0,flash:0,cine:null,gagnant:-1,infini:false,idTir:0};
  m.n.forEach((f,i)=>{f.def=defs[P[i]];f.vie=f.vieR=f.def.vie});
  const ev=(t,o)=>m.ev.push({t,...o}), autre=f=>m.n[1-f.i], sol=f=>f.y<=0;
  const va=(f,e,t=0)=>{f.etat=e;f.t=t;if(e!=='coup')f.coup=''};
  const tourne=f=>{const d=autre(f).x-f.x;if(Math.abs(d)>.05)f.dir=signe(d)};
  const libre=f=>{va(f,'libre');f.combo=0;f.comboDeg=0};
  /* ---------- lancer un coup ---------- */
  function lance(f,nom){const c=f.def.coups[nom];if(!c)return false;if(c.cout){if(f.souffle<c.cout){ev('vide',{f:f.i});return false}f.souffle-=c.cout}
    tourne(f);f.etat='coup';f.coup=nom;f.t=0;f.touches=0;f.aTouche=false;f.charge=0;f.tenuFort=true;f.tampon=0;if(sol(f))f.vx*=.35;else if(c.porte)f.vy=Math.max(f.vy,c.porte*.4);
    if(nom==='ult'){f.souffle=0;m.flash=44;ev('ultime',{f:f.i,x:f.x,y:f.y+1.2})}else ev('elan',{f:f.i,coup:nom});return true}
  /* quel coup correspond aux touches ? */
  function choisit(f,e){const b=f.tampon,h=e.y>.5,d=e.y<-.5,av=e.x*signe(autre(f).x-f.x)>.45,air=!sol(f);
    if(b&B.ULTIME||(b&B.TECH&&b&B.FORT)){if(f.souffle>=SOUFFLE&&!air)return'ult'}
    if(b&B.TECH){const k=h?'th':d?'tb':av?'tv':'t';return air&&!f.def.coups[k].airOk?null:k}
    if(b&B.FORT)return air?'afort':h?'haut':d?'bas':'fort';
    if(b&B.RAPIDE)return air?'a1':h?'haut':d?'bas':'l1';return null}
  function saute(f,e){f.sauts++;f.vy=f.def.saut*(f.sauts>1?.88:1);f.vx=e.x*4.4;f.y=Math.max(f.y,.02);va(f,'libre');f.tampon=0;ev('saut',{f:f.i,x:f.x,y:f.y,n:f.sauts})}
  function esquive(f,e){if(f.dash>0||(!sol(f)&&f.dashAir))return false;if(!sol(f))f.dashAir=1;f.dashX=Math.abs(e.x)>.3?signe(e.x):f.dir;va(f,'esquive');f.dash=32;f.tampon=0;ev('esquive',{f:f.i,x:f.x,y:f.y,d:f.dashX});return true}
  /* LA BÛCHE : touché, on disparaît, une bûche prend le coup, et on revient dans le dos de l'autre */
  function buche(f){const a=autre(f);f.souffle-=100;ev('buche',{f:f.i,x:f.x,y:f.y,dir:f.dir});const d=signe(a.x-f.x);f.x=borne(a.x+d*1.35,-BORD,BORD);if(Math.abs(f.x-a.x)<.7)f.x=a.x-d*1.35;f.y=1.1;f.vx=0;f.vy=1;f.sauts=1;f.dashAir=0;libre(f);tourne(f);f.inv=20;f.buche=20;f.tampon=0;m.gel=0;ev('retour',{f:f.i,x:f.x,y:f.y})}
  /* ---------- recevoir un coup ---------- */
  function touche(a,f,h,x,y,tir){
    if(f.inv>0||f.etat==='sol'||f.etat==='leve'||f.etat==='ko'||m.phase!=='combat')return false;
    if(f.etat==='esquive'&&f.t>=2&&f.t<=11){if(!f.frole){f.frole=1;ev('frole',{f:f.i,x:f.x,y:f.y});f.souffle=Math.min(SOUFFLE,f.souffle+12)}return false}
    const d=tir?signe(tir.vx):signe(f.x-a.x||a.dir), plein=a.etat==='coup'&&a.coup==='fort'&&a.charge>=1;let deg=h.deg*(a.coup==='fort'&&!tir?1+a.charge*.55:1);
    if((f.etat==='garde'||f.etat==='bloque')&&sol(f)){
      /* garde levée juste avant le coup : la parade */
      if(f.etat==='garde'&&f.parT<=PARADE&&!h.ult){ev('parade',{f:f.i,x:(f.x+a.x)/2+f.dir*.1,y});f.souffle=Math.min(SOUFFLE,f.souffle+45);f.garde=Math.min(100,f.garde+25);m.gel=16;f.parT=0;f.tampon=0;if(!tir){va(a,'etourdi');a.stun=38;a.vx=-a.dir*2.5;a.vy=0;if(!sol(a)){va(a,'projete');a.vy=4;a.vx=d*-3;a.stun=30}}return true}
      f.garde-=h.garde*(plein?2:1);f.gardeT=60;const usure=Math.round(deg*.08);if(f.vie>usure)f.vie-=usure;f.vx=d*(1.5+h.kx*.35);
      if(f.garde<=0||plein){f.garde=100;va(f,'etourdi');f.stun=62;m.gel=18;ev('brise',{f:f.i,x:f.x,y:f.y+1.2})}
      else{va(f,'bloque');f.stun=10+(h.f|0)*4;m.gel=4+h.f*2;ev('bloque',{f:f.i,x:f.x-d*.45,y,force:h.f})}
      f.souffle=Math.min(SOUFFLE,f.souffle+deg*.12);a.souffle=Math.min(SOUFFLE,a.souffle+deg*.1);return true}
    /* armure : le coup fait mal mais n'arrête pas l'élan */
    const c=f.etat==='coup'&&f.def.coups[f.coup],arm=c?.armure&&f.t>=c.armure[0]&&f.t<=c.armure[1]&&!h.ult&&h.f<3;
    if(f.combo===0)f.comboDeg=0;f.combo++;const k=Math.max(.35,1-(f.combo-1)*.085)*(f.etat==='etourdi'?1.15:1);deg=Math.max(4,Math.round(deg*k));f.vie-=deg;f.comboDeg+=deg;f.flash=6;
    a.souffle=Math.min(SOUFFLE,a.souffle+deg*.36);f.souffle=Math.min(SOUFFLE,f.souffle+deg*.3);
    if(m.infini&&f.vie<1)f.vie=1;const ko=f.vie<=0;
    ev('coup',{f:f.i,x,y,force:ko?3:h.f,deg,d,coup:tir?tir.genre:a.coup,ko,combo:f.combo,retard:h.retard||0});m.gel=ko?26:[5,8,12,17][h.f]+(h.retard||0);
    if(arm&&!ko){f.combo=0;return true}
    if(h.ult&&!ko){m.cine={a:a.i,t:0,i:0,x:borne(f.x,-BORD+2.6,BORD-2.6)};va(f,'pris');va(a,'cine');m.tirs=[];f.vx=f.vy=a.vx=a.vy=0;return true}
    if(ko){f.vie=0;f.vx=d*Math.max(7,h.kx);f.vy=Math.max(6.5,h.ky);f.y=Math.max(f.y,.05);va(f,'ko');f.dir=-d;fin(a.i,'ko');return true}
    f.dir=-d;f.stun=h.stun;f.touchY=y-f.y;f.touchN=(f.touchN||0)+1;f.rebond=h.rebond?1:0;f.mur=0;
    const lourd=1+Math.max(0,f.combo-6)*.12;
    if(h.tire){f.x=f.x;f.vx=-d*Math.min(16,Math.max(0,Math.abs(f.x-a.x)-h.tire)*4.6);f.vy=h.ky;f.y=Math.max(f.y,.02);va(f,'projete');f.lourd=1;return true}
    if(h.lance||!sol(f)){f.vx=d*h.kx/f.def.masse;f.vy=(h.ky||3.4)/Math.sqrt(f.def.masse)/ (lourd*.5+.5);f.y=Math.max(f.y,.02);f.lourd=lourd;va(f,'projete')}
    else{f.vx=d*h.kx*1.6/f.def.masse;f.vy=0;va(f,'touche')}
    return true}
  function fin(g,comment){if(m.phase!=='combat')return;m.phase='fini';m.t=0;m.gagnant=g;m.comment=comment;m.cine=null;ev('fin',{g,comment})}
  /* ---------- un ninja, un pas ---------- */
  function ninja(f,e){const a=autre(f),neuf=e.b&~f.tenu;f.tenu=e.b;
    if(neuf&~(B.GARDE|B.MENU)){f.tampon=(f.tamponT>5?f.tampon:0)|(neuf&~(B.GARDE|B.MENU));f.tamponT=9}
    if(neuf&B.GARDE)f.parT=f.parT>26?0:900;else f.parT++;
    f.ex=e.x;f.ey=e.y;return neuf}
  function avance(f,e){const a=autre(f),c=f.def.coups[f.coup];f.t++;if(f.tamponT>0&&--f.tamponT===0)f.tampon=0;
    for(const k of['inv','dash','flash','buche'])if(f[k]>0)f[k]--;
    if(f.gardeT>0)f.gardeT--;else if(f.garde<100&&f.etat!=='garde')f.garde=Math.min(100,f.garde+.55);
    if(m.phase==='combat')f.souffle=Math.min(SOUFFLE,f.souffle+.07);if(m.infini){f.souffle=SOUFFLE;if(f.combo===0&&f.etat==='libre'&&f.vie<f.def.vie)f.vie=Math.min(f.def.vie,f.vie+12)}
    const jeu=m.phase==='combat',sur=sol(f);let grav=1;
    switch(f.etat){
      case'libre':{if(!jeu){f.vx*=.8;break}
        if(f.tampon){if(f.tampon&B.ESQUIVE&&esquive(f,e))break;if(f.tampon&B.SAUT&&f.sauts<2){saute(f,e);break}const k=choisit(f,e);if(k&&lance(f,k))break;if(k)f.tampon=0}
        if(sur){tourne(f);if(e.b&B.GARDE&&f.garde>0){va(f,'garde');f.vx*=.4;break}
          const v=e.x*(e.x*f.dir>0?f.def.marche:f.def.recule);f.vx+=(v-f.vx)*.32}
        else{tourne(f);f.vx+=(e.x*4.6-f.vx)*.09;if(e.y<-.6&&f.vy<3)f.vy-=.55}break}
      case'garde':f.vx*=.75;tourne(f);if(f.tampon&B.ESQUIVE&&esquive(f,e))break;if(f.tampon&B.SAUT){saute(f,e);break}if(f.tampon){const k=choisit(f,e);if(k&&lance(f,k))break;f.tampon=0}if(!(e.b&B.GARDE)&&f.t>5||!jeu)libre(f);break;
      case'bloque':f.vx*=.86;if(f.t>=f.stun)va(f,e.b&B.GARDE?'garde':'libre',e.b&B.GARDE?9:0);break;
      case'esquive':{const n=f.t;f.vx=f.dashX*(n<10?12.5:Math.max(0,12.5-(n-10)*2));f.vy=sur?0:Math.max(f.vy*.3,0);grav=n<10?0:.8;if(n>=9&&f.tampon&~B.ESQUIVE){if(f.tampon&B.SAUT&&f.sauts<2){f.frole=0;saute(f,e);break}const k=choisit(f,e);if(k){f.frole=0;if(lance(f,k)){f.vx=f.dashX*5;break}}}if(n>=16){f.frole=0;f.vx*=.4;va(f,'libre')}break}
      case'coup':{
        /* la charge : le ninja retient son coup tant que la touche est tenue */
        if(c.charge&&f.t===c.charge){if(e.b&B.FORT&&f.tenuFort&&f.charge<1){f.t--;f.charge=Math.min(1,f.charge+1/36);if(f.charge>=1&&!f.plein){f.plein=1;ev('charge',{f:f.i,x:f.x,y:f.y+1.2})}f.vx*=.7;tourne(f);break}f.tenuFort=false;f.plein=0;ev('lache',{f:f.i,coup:f.coup})}
        const n=f.t;let bouge=false;
        for(const[p,q,v]of c.va||[])if(n>=p&&n<=q){const d=Math.abs(a.x-f.x);f.vx=f.dir*(d<.75&&!c.traverse&&sol(a)?v*.25:v);bouge=true;if(c.traverse){f.vy=0;grav=0}}
        for(const[p,v]of c.vy||[])if(n===p){f.vy=v;f.y=Math.max(f.y,.02);f.vx=f.dir*2}
        if(c.pique){if(n<c.pique[0]){f.vy=1.5;f.vx*=.8;grav=0}else if(!f.recup){f.vy=c.pique[2];f.vx=f.dir*c.pique[1];grav=0}}
        if(c.inv&&n>=c.inv[0]&&n<=c.inv[1])f.inv=2;
        if(c.derriere===n){ev('fumee',{f:f.i,x:f.x,y:f.y});const d=signe(a.x-f.x);f.x=borne(a.x+d*1.15,-BORD,BORD);if(Math.abs(f.x-a.x)<.6)f.x=a.x-d*1.15;f.y=a.y>.8?a.y:0;f.vy=0;tourne(f);ev('retour',{f:f.i,x:f.x,y:f.y})}
        if(c.tir&&n===c.tir.t){const q=c.tir;m.tirs.push({...q,id:++m.idTir,o:f.i,x:f.x+f.dir*q.x,y:q.genre==='onde'?q.y:f.y+q.y,vx:q.vx*f.dir,vy:sur?0:-3.2,t:0});ev('tir',{f:f.i,genre:q.genre,x:f.x+f.dir*q.x,y:f.y+q.y})}
        if(!bouge&&!c.pique)f.vx*=sur?.8:.97;
        /* la zone qui touche */
        (c.frappes||[]).forEach((h,i)=>{if(n===h.a)ev('siffle',{f:f.i,force:h.f,coup:f.coup});if(n<h.a||n>h.b||f.touches&(1<<i))return;let x1=h.x1;if(h.etire)x1+=h.etire*(n-h.a+1);const X0=f.x+f.dir*h.x0,X1=f.x+f.dir*x1,g=Math.min(X0,X1),d=Math.max(X0,X1);
          if(d>a.x-.36&&g<a.x+.36&&f.y+h.y1>a.y&&f.y+h.y0<a.y+1.75){const x=borne((Math.max(g,a.x-.36)+Math.min(d,a.x+.36))/2,a.x-.3,a.x+.3),y=borne((Math.max(f.y+h.y0,a.y+.3)+Math.min(f.y+h.y1,a.y+1.7))/2,a.y+.35,a.y+1.55);f.touches|=1<<i;const av=f.etat;if(touche(f,a,h,x,y)){if(f.etat===av){f.aTouche=true;if(h.tire)f.t=Math.max(f.t,20)}}else f.touches&=~(1<<i)}});
        if(f.etat!=='coup')break;
        if(c.frappes?.some(h=>h.etire)&&f.t>=12&&f.t<=22)f.vx*=.6;
        /* enchaîner */
        if((f.aTouche&&n>=c.annule||c.suite&&n>=c.annule+5)&&f.tampon&&n<c.duree){
          if(f.aTouche&&f.tampon&B.SAUT&&(c.sautOk||c.air&&f.sauts<2)){f.sauts=Math.min(f.sauts,1);if(c.sautOk)f.sauts=0;saute(f,{x:f.dir*.35});f.vy*=c.sautOk?1.02:1;break}
          if(f.tampon&B.ESQUIVE&&f.aTouche&&esquive(f,e))break;
          let k=choisit(f,e);if(k&&c.suite&&(k==='l1'||k==='a1'))k=c.suite;else if(k==='l1'||k==='a1'||k===f.coup)k=null;
          if(k&&(f.aTouche||k===c.suite)&&(!c.suite||k===c.suite||f.aTouche)&&lance(f,k)){if(!sol(f))f.vy=Math.max(f.vy,f.def.coups[k].porte||f.vy);break}}
        if(c.pique&&sol(f)&&n>c.pique[0]&&!f.recup){f.recup=c.recup;f.vx=0;ev('impact',{f:f.i,x:f.x,y:0,force:f.def.masse>1?2:1})}
        if(f.recup){f.vx=0;if(--f.recup<=0){f.recup=0;libre2(f)}break}
        if(n>=c.duree||c.air&&sol(f)&&n>3&&!c.pique){libre2(f)}break}
      case'touche':f.vx*=.88;if(f.tampon&B.ESQUIVE&&f.souffle>=100&&jeu&&f.t>2){buche(f);break}if(f.t>=f.stun)libre(f);break;
      case'etourdi':f.vx*=.88;if(f.t>=f.stun)libre(f);break;
      case'projete':if(f.tampon&B.ESQUIVE&&f.souffle>=100&&jeu&&f.t>2){buche(f);break}grav=(f.lourd||1)*.86;break;
      case'sol':f.vx*=.82;if(f.t>=(f.t0||24)){va(f,'leve');f.inv=16}break;
      case'leve':f.vx=0;if(f.t>=15){libre(f);f.inv=8}break;
      case'ko':f.vx*=sur?.9:.995;break;
      case'victoire':f.vx=0;break;
      case'cine':case'pris':return}
    /* bouger */
    if(!sur||f.vy>0)f.vy-=GRAVITE*DT*grav;f.x+=f.vx*DT;f.y+=f.vy*DT;
    const enVol=f.etat==='projete'||f.etat==='ko';
    if(Math.abs(f.x)>BORD){const c0=signe(f.x);f.x=c0*BORD;if(enVol&&!f.mur&&Math.abs(f.vx)>5.2){f.mur=1;const v=Math.abs(f.vx);f.vx=-c0*2.6;f.vy=Math.max(f.vy,4.6);if(f.etat==='projete'){f.vie=Math.max(1,f.vie-22);f.stun+=8}m.gel=Math.max(m.gel,9);ev('mur',{f:f.i,x:f.x,y:f.y+.9,d:c0,v})}else if(!enVol)f.vx=0}
    if(f.y<=0&&f.vy<=0){const v=-f.vy;f.y=0;
      if(!sur){f.sauts=0;f.dashAir=0;if(enVol){if((f.rebond||f.etat==='ko'&&f.rebond!==9)&&v>4){ev('rebond',{f:f.i,x:f.x,y:0,v});f.rebond=f.etat==='ko'?9:0;f.vy=f.etat==='ko'?Math.min(5,v*.45):7.4;f.vx*=.6;f.y=.02;return}ev('chute',{f:f.i,x:f.x,y:0,v});f.vy=0;if(f.etat==='projete'){va(f,'sol');f.t0=20}else f.auSol=1}
        else{f.vy=0;ev('pose',{f:f.i,x:f.x,v});f.atterri=6}}f.vy=0}
    if(f.atterri>0)f.atterri--}
  const libre2=f=>{va(f,'libre');f.recup=0};
  /* ---------- les tirs ---------- */
  function tirs(){for(const q of m.tirs){q.t++;q.x+=q.vx*DT;q.y+=q.vy*DT;if(q.genre==='shuriken'&&q.y<.08||q.t>q.vie||Math.abs(q.x)>BORD+1.5){q.mort=1;ev('tirFin',{x:q.x,y:q.y,genre:q.genre});continue}
      const f=m.n[1-q.o];if(Math.abs(q.x-f.x)<.36+q.r&&q.y+q.r>f.y&&q.y-q.r<f.y+1.75){if(touche(m.n[q.o],f,q,q.x,Math.max(q.y,f.y+.3),q))q.mort=1}
      for(const p of m.tirs)if(p!==q&&p.o!==q.o&&!p.mort&&!q.mort&&Math.abs(p.x-q.x)<.4&&Math.abs(p.y-q.y)<.5){p.mort=q.mort=1;ev('tinte',{x:q.x,y:q.y})}}
    m.tirs=m.tirs.filter(q=>!q.mort)}
  /* ---------- l'attaque ultime : une petite scène, les coups tombent à l'heure ---------- */
  function cine(){const C=m.cine,a=m.n[C.a],f=autre(a),L=a.def.cine;C.t++;a.t=f.t=C.t;f.x+=(C.x-f.x)*.2;const fin2=L.coups.length-1;
    if(a.p===0){const s=C.i%2?1:-1;if(C.t<74){f.y+=(1.15-f.y)*.08;a.y+=(1.1+Math.sin(C.i*2.4)*.7-a.y)*.5;a.x+=(C.x+s*1.5*a.dir-a.x)*.42}else if(C.t<112){f.y+=(1.6-f.y)*.05;a.x+=(C.x-a.dir*3-a.x)*.2;a.y+=(0-a.y)*.25}else if(C.t<118)a.x+=(C.x+a.dir*3-a.x)*.5}
    else{if(C.t<46){f.y+=(.7+Math.abs(Math.sin(C.t*.22))*.9-f.y)*.3;a.x+=(C.x-a.dir*1.9-a.x)*.25}else if(C.t<96){f.y+=(.4-f.y)*.15;a.y+=(4.2-a.y)*.1;a.x+=(C.x-a.dir*.9-a.x)*.15}else if(C.t<105){a.y+=(0-a.y)*.5;f.y+=(0-f.y)*.4}else a.y=0}
    const q=L.coups[C.i];if(q&&C.t>=q[0]){const der=C.i===fin2;C.i++;f.combo++;f.comboDeg+=q[1];f.vie-=q[1];f.flash=6;if(m.infini)f.vie=Math.max(1,f.vie);if(!der)f.vie=Math.max(1,f.vie);const ko=f.vie<=0;ev('coup',{f:f.i,x:f.x,y:f.y+1,force:der?3:1,deg:q[1],d:a.dir,coup:'cine',ko,combo:f.combo,retard:0,der});m.gel=der?22:2;
      if(der){m.cine=null;a.y=0;a.vy=0;va(a,'coup');a.coup='ult';a.t=a.def.coups.ult.duree-24;a.touches=255;a.aTouche=false;f.dir=-a.dir;f.vx=a.dir*9;f.vy=a.p?9:7;f.y=Math.max(f.y,.1);f.stun=40;f.mur=0;f.lourd=1;f.rebond=a.p?1:0;if(ko){f.vie=0;va(f,'ko');fin(a.i,'ultime')}else va(f,'projete')}}}
  /* ---------- le pas ---------- */
  m.pas=E=>{m.n.forEach((f,i)=>ninja(f,E[i]));
    if(m.flash>0){m.flash--;return}if(m.gel>0){m.gel--;/* la bûche marche aussi pendant l'arrêt sur image */return}
    m.t++;if(m.phase==='intro'&&m.t>=m.dureeIntro){m.phase='combat';m.t=0;ev('debut',{})}
    if(m.cine){cine();return}
    m.n.forEach((f,i)=>avance(f,E[i]));if(m.cine)return;tirs();
    /* on ne se marche pas dessus */
    const[a,b]=m.n,d=b.x-a.x,l=.72;if(Math.abs(d)<l&&Math.abs(a.y-b.y)<1.3&&![a,b].some(f=>/esquive|ko|sol|pris|cine/.test(f.etat)||f.etat==='coup'&&(f.def.coups[f.coup].traverse&&f.t<22))){const p=(l-Math.abs(d))*.3*(d<0?-1:1);a.x=borne(a.x-p,-BORD,BORD);b.x=borne(b.x+p,-BORD,BORD)}
    for(const f of m.n){if(f.vieR>f.vie&&f.combo===0)f.vieR=Math.max(f.vie,f.vieR-7);if(f.vieR<f.vie)f.vieR=f.vie}
    if(m.phase==='combat'&&!m.infini&&--m.temps<=0){m.temps=0;const r=a.vie/a.def.vie-b.vie/b.def.vie;fin(Math.abs(r)<.001?-1:r>0?0:1,'temps')}
    if(m.phase==='fini')m.n.forEach((f,i)=>{if(i===m.gagnant&&m.t>50&&f.etat==='libre'&&sol(f)){va(f,'victoire');f.vx=0}})};
  m.dureeIntro=110;return m}
if(typeof module!=='undefined')module.exports={creeCombat,B,BORD,SOUFFLE,borne,signe,MANCHE};
