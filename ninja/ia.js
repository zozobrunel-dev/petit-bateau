/* L'ORDINATEUR : il voit l'autre avec un petit retard, comme un joueur, et appuie sur les mêmes touches. */
const NIVEAUX_IA=[{nom:'Facile',vue:26,attaque:.35,garde:.18,parade:0,combo:.35,buche:.12,tech:.25,pause:[26,60]},{nom:'Moyen',vue:17,attaque:.62,garde:.45,parade:.12,combo:.72,buche:.4,tech:.5,pause:[10,34]},{nom:'Difficile',vue:11,attaque:.85,garde:.72,parade:.3,combo:.95,buche:.75,tech:.8,pause:[3,16]}];
function creeIA(m,i,niveau,hasard=Math.random){const N=NIVEAUX_IA[niveau],vu=[];let plan=null,t=0,attente=30,garde=0,tient=0,x=0,reagi='';const de=(a,b)=>a+hasard()*(b-a),chance=p=>hasard()<p;
  return()=>{const f=m.n[i],a=m.n[1-i],o={x:0,y:0,b:0};vu.push({x:a.x,y:a.y,etat:a.etat,coup:a.coup,t:a.t});if(vu.length>N.vue)vu.shift();const v=vu[0],d=a.x-f.x,D=Math.abs(d),s=Math.sign(d)||1;
    if(m.phase!=='combat')return o;t++;
    /* se défendre */
    if(/touche|projete/.test(f.etat)){plan=null;if(f.combo>=3&&f.souffle>=100&&f.t===6&&chance(N.buche*.4))o.b|=B.ESQUIVE;return o}
    const cle=v.etat==='coup'?v.coup+(a.touches?1:0):'';
    if(cle&&cle!==reagi&&D<3.4&&f.etat==='libre'&&f.y<=0){reagi=cle;const r=hasard();if(r<N.garde){garde=/fort/.test(v.coup)&&chance(.5)?0:de(12,26)|0;if(!garde){plan=[['esq',-s]];}}else if(r<N.garde+.12)plan=[['esq',s]]}
    if(!cle)reagi='';
    if(m.tirs.some(q=>q.o!==i&&Math.abs(q.x-f.x)<2.6&&Math.abs(q.x-f.x)>.8)&&garde<=0&&f.y<=0&&f.etat==='libre'&&chance(N.garde*.12)){if(m.tirs[0].genre==='onde'||chance(.4))o.b|=B.SAUT;else garde=16}
    if(garde>0){garde--;o.b|=B.GARDE;if(garde<=0&&chance(N.attaque))plan=[['l1'],['l1'],['l1']];return o}
    /* suivre un plan de coups */
    if(plan&&plan.length){const[k,q]=plan[0],pret=f.etat==='libre'||f.etat==='coup'&&f.aTouche&&f.t>=(f.def.coups[f.coup].annule||99)-1||f.etat==='esquive'&&f.t>9;
      if(tient>0){tient--;o.b|=B.FORT;if(!tient)plan.shift();return o}
      if(f.etat==='coup'&&!f.aTouche&&f.t>16)plan=[];
      else if(pret){plan.shift();const y=/haut|th/.test(k)?1:/bas|tb/.test(k)?-1:0;o.y=y;o.x=k==='tv'?s:0;
        if(k==='esq'){o.b|=B.ESQUIVE;o.x=q}else if(k==='saut'){o.b|=B.SAUT;o.x=s*.6}else if(k==='ult')o.b|=B.ULTIME;else if(k[0]==='t')o.b|=B.TECH;else if(k==='charge'){tient=de(18,44)|0;o.b|=B.FORT;plan.unshift(['charge'])}else o.b|=/fort|haut|bas/.test(k)?B.FORT:B.RAPIDE}
      return o}
    if(--attente>0){o.x=x;return o}
    attente=de(...N.pause)|0;const peut=/etourdi/.test(a.etat),P=f.p;
    if(f.souffle>=300&&D<(P?4:5)&&f.y<=0&&(peut||chance(.35))&&!/sol|leve/.test(a.etat)){plan=[['ult']];return o}
    if(D<1.75||peut){if(D>1.5){o.x=x=s;attente=3;return o}
      if(!chance(N.attaque)&&!peut){x=chance(.6)?-s:0;if(chance(.3))garde=de(10,30)|0;return o}
      const c=chance(N.combo),te=f.souffle>=100&&chance(N.tech);const r=hasard();
      if(a.etat==='garde'&&chance(.6))plan=[['charge']];
      else if(r<.5)plan=c?[['l1'],['l1'],te?['l1']:['haut'],...(te?[['tv']]:[['saut'],['a1'],['a1'],['a1']])]:[['l1'],['l1']];
      else if(r<.68)plan=c?[['haut'],['saut'],['a1'],['a1'],[P?'afort':'a1']]:[['haut']];
      else if(r<.82)plan=[['bas'],...(te?[[P?'th':'tv']]:[])];else if(r<.92)plan=[['fort']];else plan=te?[['th']]:[['esq',s],['l1'],['l1'],['l1']];return o}
    const r=hasard();
    if(D>2.6&&f.souffle>=60&&chance(N.tech*.4)){plan=[[P&&D>4.6?(f.souffle>=80?'tb':'t'):!P&&f.souffle>=100&&chance(.35)?'tv':'t']];return o}
    if(r<.16)plan=[['saut'],['afort']];else if(r<.36)plan=[['esq',s]];else{x=chance(N.attaque+.25)?s:chance(.5)?-s:0;attente=Math.min(attente,14)}o.x=x;return o}}
if(typeof module!=='undefined')module.exports={creeIA,NIVEAUX_IA};
