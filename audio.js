// Everything is synthesised live, so the tear follows the finger and nothing has to download.
const Snd = (() => {
  let C, out, wet, noiseBuf, tearN, on = true; const VOL_ = 1.3;
  const now = () => C.currentTime;
  function init() {
    if (C) { if (C.state !== 'running') C.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    C = new AC(); out = C.createGain(); out.gain.value = on ? VOL_ : 0;
    const cmp = C.createDynamicsCompressor(); cmp.threshold.value=-14; cmp.ratio.value=5; cmp.attack.value=.003; cmp.release.value=.25; const warm=C.createBiquadFilter(); warm.type='lowpass'; warm.frequency.value=3000; warm.Q.value=.4; out.connect(warm).connect(cmp).connect(C.destination); // keeps every sound round, nothing sharp
    noiseBuf = C.createBuffer(1, C.sampleRate*2, C.sampleRate); const d=noiseBuf.getChannelData(0); for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const ir=C.createBuffer(2,C.sampleRate*2.6,C.sampleRate); for(let ch=0;ch<2;ch++){ const a=ir.getChannelData(ch); let lp=0; for(let i=0;i<a.length;i++){ const t=i/a.length; lp+=((Math.random()*2-1)-lp)*(.75-.6*t); a[i]=lp*(1-t)**3.2; } }
    const rv=C.createConvolver(); rv.buffer=ir; wet=C.createGain(); wet.gain.value=.55; wet.connect(rv).connect(out);
    // continuous tear voice: two bands of torn noise, silent until the finger moves
    const s=C.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const hp=C.createBiquadFilter(); hp.type='bandpass'; hp.frequency.value=3200; hp.Q.value=.6; const sh=C.createWaveShaper(); const cu=new Float32Array(512); for(let i=0;i<512;i++){ const x=i/256-1; cu[i]=Math.abs(x)<.42?0:x; } sh.curve=cu; const g=C.createGain(); g.gain.value=0; s.connect(sh).connect(hp).connect(g); g.connect(out); g.connect(wet); s.start(); tearN={g,hp};
  }
  const ok = () => C && on;
  function env(v,t,a,d,g0){ v.gain.setValueAtTime(0.0001,t); v.gain.linearRampToValueAtTime(g0,t+a); v.gain.exponentialRampToValueAtTime(.0001,t+a+d); }
  function tone(f,{t=0,d=.4,g=.2,type='sine',a=.004,to,rev=.4,pan=0,det=0}={}){ if(!ok())return; const T=now()+t,o=C.createOscillator(),v=C.createGain(),p=C.createStereoPanner(); o.type=type; o.detune.value=det; o.frequency.setValueAtTime(f,T); if(to) o.frequency.exponentialRampToValueAtTime(to,T+d); env(v,T,a,d,g); p.pan.value=pan; o.connect(v).connect(p); p.connect(out); if(rev){ const r=C.createGain(); r.gain.value=rev; p.connect(r).connect(wet);} o.start(T); o.stop(T+a+d+.05); }
  function noise({t=0,d=.2,g=.2,f=3000,to,q=.8,type='bandpass',a=.002,rev=.2,pan=0}={}){ if(!ok())return; const T=now()+t,s=C.createBufferSource(),b=C.createBiquadFilter(),v=C.createGain(),p=C.createStereoPanner(); s.buffer=noiseBuf; b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,T); if(to) b.frequency.exponentialRampToValueAtTime(to,T+a+d); env(v,T,a,d,g); p.pan.value=pan; s.connect(b).connect(v).connect(p); p.connect(out); if(rev){ const r=C.createGain(); r.gain.value=rev; p.connect(r).connect(wet);} s.start(T,Math.random()*1.5); s.stop(T+a+d+.05); }
  // soft mallet: a sine with a gentle start and a faint octave
  const pluck=(f,o={})=>{ const g=o.g||.07; tone(f,{a:.018,d:1.1,rev:.7,...o,g}); tone(f*2,{a:.018,rev:.6,...o,g:g*.14,d:.35}); };
  const air=(o)=>noise({q:.4,a:.06,rev:.5,type:'lowpass',...o});
  const pad=(f,o={})=>[-5,5].forEach((c,i)=>tone(f,{a:.35,d:1.8,rev:1,...o,det:c,pan:i-.5,g:o.g||.025}));
  return {
    init, get on(){return on}, set(v){ on=v; if(C) out.gain.setTargetAtTime(v?VOL_:0,now(),.04); },
    tap(){ tone(330,{a:.006,d:.07,g:.045,to:262,rev:.1}); },
    swipe(){ air({d:.14,g:.035,f:500,to:1100}); },
    lift(){ air({a:.16,d:.4,g:.06,f:240,to:900}); [220,329.6].forEach((f,i)=>pad(f,{t:i*.06,g:.014})); },
    tear(v){ if(!C)return; const a=Math.min(1,v); tearN.g.gain.setTargetAtTime(on?a*.14:0,now(),.05); tearN.hp.frequency.setTargetAtTime(900+a*900,now(),.06); },
    pop(){ this.tear(0); tone(150,{a:.01,d:.24,g:.2,to:72,rev:.3}); air({d:.4,g:.07,f:900,to:350}); },
    riser(d,tier){ air({a:d*.9,d:.2,g:.04+tier*.008,f:220,to:1300}); [146.8,220].forEach(f=>tone(f,{a:d*.9,d:.25,g:.022+tier*.005,to:f*1.5,rev:.8})); },
    flip(){ air({d:.16,g:.05,f:450,to:1200}); },
    reveal(t){ const ch=[[392,523.25],[392,493.88,587.33],[349.23,440,523.25,659.25],[261.63,329.63,392,493.88,587.33]][t];
      tone(110,{a:.012,d:.4+t*.2,g:.14+t*.03,to:65,rev:.3}); ch.forEach((f,i)=>pluck(f,{t:.04+i*.085,g:.07,d:1.1+t*.3,pan:(i/ch.length-.5)*.7}));
      if(t>1) ch.slice(0,4).forEach(f=>pad(f/2,{t:.1,d:1.6+t*.5,g:.022}));
      if(t>2) [523.25,587.33,659.25,783.99,987.77,1046.5].forEach((f,i)=>pluck(f,{t:.75+i*.14,g:.045,d:1.6,pan:Math.sin(i*1.7)*.5})); },
    coins(){ [587.33,739.99,880].forEach((f,i)=>pluck(f,{t:i*.07,g:.05,d:.5})); },
    keep(){ [440,587.33].forEach((f,i)=>pluck(f,{t:i*.09,g:.055,d:.7})); },
    level(){ [392,493.88,587.33,783.99].forEach((f,i)=>pluck(f,{t:i*.11,g:.055,d:1})); },
  };
})();
