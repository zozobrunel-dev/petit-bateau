/* Le départ : avec un code dans l'adresse on est un portable, sinon on est l'ordinateur. Chacun ne charge que ce qui lui sert. */
{const q=location.search.match(/[?&]c=([^&#]*)/),propre_=c=>String(c||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);let code=propre_(q?.[1]);
const appli=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,portable=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<700,solo=/[?&]solo/.test(location.search);
/* ouvert avec l'icône : le dernier code tapé passe avant celui de l'icône */
if(appli&&portable)try{code=propre_(localStorage.getItem('pirates-dernier'))||code}catch{}
const charge=(l,f)=>l.length?(()=>{const s=document.createElement('script');s.src=l[0]+'?v='+VERSION;s.onload=()=>charge(l.slice(1),f);document.body.append(s)})():f();
code||portable||solo?charge(['carte.js','three.js','matieres.js','navire.js','mer.js','iles.js','persos.js','effets.js','rendu.js','vue.js',...(solo?['simu.js']:[]),'manette.js'],()=>manette(code,appli,solo)):charge(['qrcode.js','carte.js','simu.js','hote.js'],()=>hote())}
