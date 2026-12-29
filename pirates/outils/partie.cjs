/* Des pirates-robots jouent toute la partie, sans image : node partie.cjs [joueurs] [parties]. Sert à régler la difficulté. */
Object.assign(globalThis,require('../regles.js'));const{creePartie}=require('../simu.js');
const nb=+process.argv[2]||2,fois=+process.argv[3]||3;
for(let f=0;f<fois;f++){const G=creePartie(1000+f*77),{J}=G;let seq=1,perdus=0,journal=[],vus=0;
  const P=[];for(let i=0;i<nb;i++){const p=G.entre('r'+i);G.message(p,{a:[[++seq,'pret']]});P.push(p)}
  const fait=(p,...a)=>G.message(p,{a:[[++seq,...a]],c:p.c,ev:G.S.ne,jv:0,v:p.tp});
  P.forEach(p=>G.surPont(p));let t=0;const dt=1/60;
  while(t<3000&&G.S.ph!=='gagne'){t+=dt;G.pas(dt);const S=G.S,u=S.N[0],T=TYPES[u.T];for(const e of S.E)if(e.i>vus){vus=e.i;if(['coule','libre','coffre','repart','tresor','large'].includes(e.k))journal.push((S.t|0)+e.k+(e.n??''));if(e.k==='repart')perdus++}
    if(Math.round(t*60)%6)continue;const but=S.nettoye?M_(G).iles[S.etape].coffre:M_(G).iles[S.etape];
    P.forEach((p,i)=>{if(p.st||u.coule||S.ph==='perdu')return;p.dl=(p.dl||0)-.1;
      const trou=u.trous.findIndex((q,k)=>q===1&&k%P.length===i%P.length||q===1&&P.length===1),mob=S.K.find(k=>k.ref===p.ref&&k.st===0&&hyp(k.x-p.x,k.z-p.z)<9);
      if(mob&&p.pv<45&&p.inv[2]>0&&p.dl<=0){fait(p,'mange');p.dl=1.3;return}
      if(mob){p.poste=null;const a=Math.atan2(mob.x-p.x,mob.z-p.z),d=hyp(mob.x-p.x,mob.z-p.z);p.a=a;if(d>1.4&&p.ref===0){p.x+=Math.sin(a)*.4;p.z+=Math.cos(a)*.4}else if(p.dl<=0){fait(p,'coup');p.dl=.6}return}
      if(p.ref!==0)return;
      const role=i===0?'barre':i%2?'canon':'cale';
      if((u.eau>.12||trou>=0)&&(P.length===1||role!=='barre'||u.eau>.5)){p.poste=null;if(p.dl>0)return;if(trou>=0){if(p.inv[1]<1){p.x=T.tonneaux[2].x;p.z=T.tonneaux[2].z+1;p.y=CALE;fait(p,'prend','planches');p.dl=2.5;return}p.x=T.trous[trou].x*.6;p.z=T.trous[trou].z;p.y=CALE;p.dl=3.6;fait(p,'repare',trou);return}if(u.eau>.12){fait(p,'seau',0);p.y=PONT;fait(p,'seau',1);p.dl=3.8}return}
      if(p.y<PONT){p.y=PONT;p.x=1;p.z=T.h1+1}
      const E=S.N.filter(n=>n.camp&&!n.coule&&!(n.monte>0)),e=E.sort((a,b)=>hyp(a.x-u.x,a.z-u.z)-hyp(b.x-u.x,b.z-u.z))[0];
      if(role==='barre'){/* la barre, les voiles et l'ancre, simplifiées */u.ancre=0;const c=e?Math.atan2(e.x-u.x,e.z-u.z)+(hyp(e.x-u.x,e.z-u.z)>80?.6:1.5)*(ecart(Math.atan2(e.x-u.x,e.z-u.z),u.a)>0?1:-1):Math.atan2(but.x-u.x,but.z-u.z),d=hyp(but.x-u.x,but.z-u.z);let cap=c;for(const f of[0,.4,-.4,.9,-.9,1.5,-1.5,2.3,-2.3])if(sur(G,u,c+f)){cap=c+f;break}u.barre=lim(ecart(u.a,cap)*2,-1,1);u.V.forEach(v=>{v.l=e?.6:!e&&S.nettoye&&d<60?.12:1;v.a=lim(ecart(u.a,S.W.a)/ANGLE_VOILE,-1,1)});
        if(S.nettoye&&d<95){S.K=S.K.filter(k=>k.ref!==-1);const r=p.ref;p.ref=-1;p.x=but.x;p.z=but.z;fait(p,'coffre');p.ref=0;p.x=0;p.z=T.barre-1;p.y=PONT+DUNETTE;for(const q of P)if(!q.st&&q.pv>0)q.pv=Math.max(q.pv,100)}
        if(P.length>1)return}
      if(e&&p.dl<=0){const s=ecart(u.a,Math.atan2(e.x-u.x,e.z-u.z))>0?1:-1,L=T.canons.map((k,j)=>[k,j]).filter(([k])=>k.s===s),j=L[(i>>1)%L.length][1],q=G.vise(u,T.canons[j],e);if(p.inv[0]<1){fait(p,'prend','boulets');p.inv[0]=10;p.dl=2;return}if(!q||Math.abs(q.la)>.6)return;p.x=T.canons[j].x;p.z=T.canons[j].z;fait(p,'poste','canon',j);fait(p,'charge',j,0);const er=()=>(Math.random()+Math.random()-1)*.055;fait(p,'tir',j,q.la+er(),q.ta+er());fait(p,'quitte');p.dl=P.length===1?5.5:4}})}
  console.log(nb,'joueurs',G.S.ph,'en',(t/60).toFixed(1)+' min, naufrages',perdus,JSON.stringify(G.S.stats),journal.join(' '))}
function M_(G){return G.M}function sur(G,n,c){for(const d of[25,50,80]){const x=n.x+Math.sin(c)*d,z=n.z+Math.cos(c)*d;if(terrain(G.M,x,z)>-4||G.M.rochers.some(r=>hyp(r.x-x,r.z-z)<r.r+11))return false}return true}
