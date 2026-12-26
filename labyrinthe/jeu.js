/* Le départ : avec un code dans l'adresse on est un portable, sinon on est l'ordinateur. Chacun ne charge que ce qui lui sert. */
{const code=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,''),V='?v=1';
const charge=(l,f)=>l.length?(()=>{const s=document.createElement('script');s.src=l[0]+V;s.onload=()=>charge(l.slice(1),f);document.body.append(s)})():f();
code?charge(['three.js','monde.js','haptique.js','atelier.js','manette.js'],()=>manette(code)):charge(['qrcode.js','plan.js','hote.js'],()=>hote())}
