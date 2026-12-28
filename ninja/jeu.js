/* Le départ : avec un code dans l'adresse on est un portable qui sert de manette, sinon on est l'ordinateur. Chacun ne charge que ce qui lui sert. */
{const code=String(location.search.match(/[?&]c=([^&#]*)/)?.[1]||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8),portable=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<700;
const charge=(l,f)=>l.length?(()=>{const s=document.createElement('script');s.src=l[0]+'?v='+VERSION;s.onload=()=>charge(l.slice(1),f);document.body.append(s)})():f();
code||portable?charge(['manette.js'],()=>manette(code)):charge(['qrcode.js','three.js','formes.js','corps.js','postures.js','scene.js','effets.js','ia.js','entrees.js','sons.js','hote.js'],()=>hote())}
