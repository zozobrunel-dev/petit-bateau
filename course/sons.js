/* LES SONS, tous fabriqués par le navigateur : aucun fichier à charger.
   Un navigateur n'a le droit de faire du bruit qu'après un clic ou un toucher : Son.pret() dit si c'est fait. */
const Son=(()=>{let C=null,S=null,N=null,muet=false;const change=[];
  const ouvre=()=>{try{if(!C){C=new(window.AudioContext||window.webkitAudioContext)();S=C.createDynamicsCompressor();const g=C.createGain();g.gain.value=.55;S.connect(g).connect(C.destination);N=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;C.onstatechange=()=>change.forEach(f=>f())}if(C.state!=='running')C.resume()}catch{}};
  for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,ouvre,true);
  const actif=()=>C&&C.state==='running'&&!muet, env=(v,t,d,a=.008)=>{const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(S);return g};
  /* une note qui glisse de f0 à f1 */
  const note=(f0,f1,d,{v=.3,t=0,o='sine',a,vib=0}={})=>{const q=C.currentTime+t,n=C.createOscillator();n.type=o;n.frequency.setValueAtTime(f0,q);n.frequency.exponentialRampToValueAtTime(f1,q+d);if(vib){const w=C.createOscillator(),g=C.createGain();w.frequency.value=6;g.gain.value=vib;w.connect(g).connect(n.frequency);w.start(q);w.stop(q+d)}n.connect(env(v,q,d,a));n.start(q);n.stop(q+d+.05)};
  /* un souffle filtré de f0 à f1 */
  const souffle=(f0,f1,d,{v=.4,t=0,o='lowpass',Q=1,a}={})=>{const q=C.currentTime+t,n=C.createBufferSource(),f=C.createBiquadFilter();n.buffer=N;n.loop=true;f.type=o;f.Q.value=Q;f.frequency.setValueAtTime(f0,q);f.frequency.exponentialRampToValueAtTime(f1,q+d);n.connect(f).connect(env(v,q,d,a));n.start(q,Math.random());n.stop(q+d+.05)};
  const L={
    tape(){note(620,880,.08,{v:.15})},
    compte(){note(440,440,.2,{o:'square',v:.12});note(440,440,.2,{o:'triangle',v:.3})},
    depart(){note(880,880,.7,{o:'square',v:.13});note(880,880,.7,{o:'triangle',v:.32})},
    choc(f=1){souffle(900,160,.14,{v:Math.min(.5,.12+f*.04)});note(170,70,.12,{o:'triangle',v:Math.min(.4,.1+f*.04)})},
    /* deux kartings se cognent : une petite explosion ronde, avec des étincelles qui tintent */
    boum(f=3,v=1){const k=v*Math.min(1,.45+f*.07);souffle(2600,140,.34,{v:.5*k,a:.004});note(150,42,.3,{o:'sine',v:.62*k,a:.004});note(300,90,.1,{o:'square',v:.1*k});[1900,2500,3100].forEach((h,i)=>note(h,h*.8,.12,{o:'triangle',v:.07*k,t:.05+i*.045}))},
    confettis(){souffle(1200,5200,.2,{v:.3,o:'bandpass',Q:.8});note(420,1250,.12,{o:'triangle',v:.2})},
    tombe(){souffle(500,120,.12,{v:.22})},
    turbo(){souffle(500,3200,.5,{v:.34,o:'bandpass',Q:1.2,a:.04});note(180,560,.45,{o:'sawtooth',v:.1,a:.03})},
    plaque(){souffle(700,4200,.7,{v:.38,o:'bandpass',Q:1.4,a:.03});note(330,990,.32,{o:'square',v:.07});note(495,1480,.4,{o:'triangle',v:.2,t:.05})},
    charge(){note(990,1320,.09,{o:'triangle',v:.16})},
    saute(){souffle(260,900,.28,{v:.16,a:.05})},
    tour(){note(784,784,.09,{o:'triangle',v:.3});note(1175,1175,.18,{o:'triangle',v:.3,t:.09})},
    record(){[784,988,1175,1568].forEach((f,i)=>note(f,f,.16,{o:'triangle',v:.3,t:i*.08}))},
    arrive(){[523,659,784,1047].forEach((f,i)=>note(f,f,.22,{o:'triangle',v:.28,t:i*.09}))},
    victoire(){[523,523,523,659,784,659,784,1047].forEach((f,i)=>{const t=[0,.13,.26,.4,.6,.8,.95,1.1][i];note(f,f,i===7?.9:.18,{o:'square',v:.1,t});note(f/2,f/2,i===7?.9:.18,{o:'triangle',v:.2,t})})}};
  /* le petit moteur électrique, sur le portable : il monte avec la vitesse. glisse : les pneus qui crissent */
  let M=null;function moteur(v,gaz,glisse){if(!C||C.state!=='running')return;const q=C.currentTime;if(!M){const f=C.createBiquadFilter(),g=C.createGain(),o=[['sawtooth',1,.5],['square',2.01,.16],['triangle',5.02,.3]].map(([t,m,a])=>{const n=C.createOscillator(),k=C.createGain();n.type=t;k.gain.value=a;n.connect(k).connect(f);n.start();return[n,m]}),b=C.createBufferSource(),bf=C.createBiquadFilter(),bg=C.createGain();b.buffer=N;b.loop=true;bf.type='bandpass';bf.frequency.value=2300;bf.Q.value=5;b.connect(bf).connect(bg).connect(S);bg.gain.value=0;b.start();f.type='lowpass';g.gain.value=0;f.connect(g).connect(S);M={f,g,o,bg}}
    const h=70+v*17+gaz*12;for(const[n,m]of M.o)n.frequency.setTargetAtTime(h*m,q,.05);M.f.frequency.setTargetAtTime(500+v*150+gaz*500,q,.06);M.g.gain.setTargetAtTime(muet||v<0?0:.05+gaz*.05+v*.002,q,.08);M.bg.gain.setTargetAtTime(muet?0:Math.min(.2,Math.max(0,glisse-1.8)*.05),q,.05)}
  const silence=()=>{if(M){M.g.gain.setTargetAtTime(0,C.currentTime,.1);M.bg.gain.setTargetAtTime(0,C.currentTime,.05)}};
  const J={};for(const k in L)J[k]=(...a)=>{if(actif())try{L[k](...a)}catch(e){console.warn('son',k,e.message)}};
  return{...J,moteur,silence,pret:()=>!!C&&C.state==='running',get muet(){return muet},set muet(v){muet=v;change.forEach(f=>f())},quandChange:f=>change.push(f)}})();
