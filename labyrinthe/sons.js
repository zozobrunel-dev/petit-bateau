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
    /* le bip du plan */
    bip(){note(988,988,.13,{o:'triangle',v:.4});note(1319,1319,.22,{o:'triangle',v:.4,t:.14})},
    compte(n){note(n>1?440:660,n>1?440:660,.16,{o:'triangle',v:.4})},
    /* une corne de brume : c'est parti */
    depart(){note(196,196,.9,{o:'sawtooth',v:.22,a:.04});note(294,294,.9,{o:'sawtooth',v:.16,a:.04});note(784,1175,.35,{o:'triangle',v:.3})},
    feuilles(){souffle(1500,4200,.45,{o:'bandpass',v:.35,Q:.6,a:.12});souffle(5000,1800,.4,{o:'bandpass',v:.25,Q:.6,t:.2,a:.1})},
    pas(g){souffle(g?900:760,300,.09,{v:.16});souffle(3800,2200,.05,{o:'bandpass',v:.05,t:.02})},
    arrive(){[523,659,784,1047].forEach((f,i)=>note(f,f,.22,{o:'triangle',v:.28,t:i*.09}))},
    victoire(){[523,523,523,659,784,659,784,1047].forEach((f,i)=>{const t=[0,.13,.26,.4,.6,.8,.95,1.1][i];note(f,f,i===7?.9:.18,{o:'square',v:.1,t});note(f/2,f/2,i===7?.9:.18,{o:'triangle',v:.2,t})})}};
  const J={};for(const k in L)J[k]=(...a)=>{if(actif())try{L[k](...a)}catch(e){console.warn('son',k,e.message)}};
  return{...J,pret:()=>!!C&&C.state==='running',get muet(){return muet},set muet(v){muet=v;change.forEach(f=>f())},quandChange:f=>change.push(f)}})();
