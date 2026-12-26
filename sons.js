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
    /* le klaxon de chaque bateau */
    pouet(f=0){[()=>{note(150,146,.5,{o:'sawtooth',v:.16});note(190,186,.5,{o:'sawtooth',v:.12})},()=>{for(const t of[0,.16])note(520,300,.13,{o:'sawtooth',v:.2,t})},()=>{note(980,1500,.12,{o:'square',v:.08});note(1400,800,.16,{o:'square',v:.08,t:.13})},()=>{note(900,880,.7,{v:.25});note(900,880,.5,{v:.08,t:.35})},()=>{note(82,87,.25,{o:'sawtooth',v:.3});note(82,87,.25,{o:'sawtooth',v:.3,t:.32})},()=>note(260,620,.8,{v:.3,vib:14,a:.15}),()=>{note(300,600,.1,{o:'triangle'});note(600,240,.2,{o:'triangle',t:.1})},()=>note(120,95,.7,{o:'sawtooth',v:.25,vib:9,a:.05}),()=>souffle(400,1500,.9,{o:'bandpass',Q:3,v:.5,a:.2}),()=>{for(let i=0;i<4;i++)note(400+i*130,900+i*130,.08,{t:i*.09,v:.2})},()=>L.fantome()][f]?.()},
    compte(n){note(n>1?440:660,n>1?440:660,.16,{o:'triangle',v:.4})},depart(){note(880,880,.4,{o:'triangle',v:.4})},
    tic(){note(1100,1000,.04,{o:'square',v:.06})},
    navigue(){souffle(250,1100,1.1,{v:.35,a:.5});souffle(1300,2600,1,{o:'bandpass',v:.4,t:1.1,a:.25,Q:.8});note(70,120,2.2,{o:'sawtooth',v:.07,a:.4})},
    canon(){souffle(2600,120,.45,{v:.8});note(170,38,.4,{v:.8})},
    rebond(){note(320,820,.1,{v:.18});souffle(1800,900,.12,{o:'bandpass',v:.15})},
    plouf(){souffle(700,2600,.4,{o:'bandpass',v:.5,Q:.7});note(300,110,.22,{v:.3})},
    touche(){souffle(3200,200,.4,{v:.8});note(420,90,.35,{o:'square',v:.2})},
    explosion(){for(const t of[0,.16,.36])souffle(1700,60,t?.6:1.3,{v:.95,t});note(120,28,1.2,{v:.9});note(90,30,.8,{v:.5,t:.36})},
    coule(){for(let i=0;i<13;i++)note(160+Math.random()*180,420+Math.random()*380,.12,{v:.17,t:i*.1+Math.random()*.05})},
    fantome(){note(300,620,.55,{v:.22,vib:22,a:.2});note(620,340,.75,{v:.22,vib:26,t:.5,a:.05})},
    /* le trombone triste : wah, wah, wah, waaaaah */
    defaite(){[[311,.32,0],[294,.32,.38],[277,.32,.76],[262,1.3,1.14]].forEach(([f,d,t],i)=>{for(const[o,v]of[['sawtooth',.2],['square',.07]])note(f,i===3?f*.88:f*.97,d,{o,v,t,vib:i===3?13:4,a:.05})})},
    toc(){souffle(2200,700,.05,{o:'bandpass',v:.6,Q:2});note(330,160,.05,{o:'square',v:.12})},
    tresor(){[784,988,1175,1568,1976].forEach((f,i)=>note(f,f,.2,{v:.2,t:i*.07}))},
    vague(){souffle(180,1400,1,{v:.9,a:.5});souffle(1400,220,1,{v:.8,t:.8,a:.1})},
    surprise(){[392,523,659].forEach((f,i)=>note(f,f*1.03,.14,{o:'square',v:.12,t:i*.1}));note(880,1320,.4,{o:'triangle',v:.3,t:.32})},
    grossit(){note(140,560,.7,{o:'triangle',v:.4,vib:10,a:.05})},
    de(){for(let i=0;i<7;i++){const t=i*.09+i*i*.012;souffle(2600,900,.05,{o:'bandpass',v:.5,t,Q:2});note(300-i*12,170,.05,{o:'square',v:.1,t})}},
    torpille(){souffle(900,250,.5,{v:.4});note(120,62,1.5,{o:'sawtooth',v:.12,a:.1});for(let i=0;i<9;i++)note(200+Math.random()*120,480+Math.random()*200,.09,{v:.1,t:.3+i*.13})},
    geyser(){souffle(500,90,.9,{v:.9});note(95,30,.8,{v:.8});souffle(700,3000,.7,{o:'bandpass',v:.45,t:.08})},
    chute(){note(1700,380,.88,{v:.13})},
    juste(){[523,659,784,1047].forEach((f,i)=>note(f,f,.22,{o:'triangle',v:.28,t:i*.09}))},
    faux(){note(240,225,.2,{o:'sawtooth',v:.14});note(180,150,.4,{o:'sawtooth',v:.14,t:.2})},
    question(){note(660,660,.13,{o:'triangle',v:.25});note(990,990,.25,{o:'triangle',v:.25,t:.13})},
    victoire(){[523,523,523,659,784,659,784,1047].forEach((f,i)=>{const t=[0,.13,.26,.4,.6,.8,.95,1.1][i];note(f,f,i===7?.9:.18,{o:'square',v:.11,t});note(f/2,f/2,i===7?.9:.18,{o:'triangle',v:.2,t})})}};
  const J={};for(const k in L)J[k]=(...a)=>{if(actif())try{L[k](...a)}catch(e){console.warn('son',k,e.message)}};
  return{...J,pret:()=>!!C&&C.state==='running',get muet(){return muet},set muet(v){muet=v;change.forEach(f=>f())},quandChange:f=>change.push(f)}})();
