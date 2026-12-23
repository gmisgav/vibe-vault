// 3D stage. One WebGL canvas is shared by the home hero and the full-screen opening.
const Stage = (() => {
  const T = window.THREE, W=2, H=3.15, TY=H/2-.27, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  let R, S, cam, canvas, normal, shape, mode='hero', packs={}, list=[], idx=0, pos=0, vel=0, held=null, ptr={x:0,y:0}, sm={x:0,y:0}, raf=0, last=0, clock=0, host, visible=true;
  let open=null, slabG, holo, beams, glow, confetti, conf=[], key, tint, shake=0, tweens=[];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease={ out:t=>1-(1-t)**3, io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, back:t=>1+2.2*(t-1)**3+1.2*(t-1)**2, in:t=>t*t*t, lin:t=>t };
  const tw=(d,f,e='out')=>new Promise(res=>tweens.push({t:0,d:Math.max(.001,reduce?d*.4:d),f,e:ease[e],res}));
  const jag=x=>Math.sin(x*31)*.012+Math.sin(x*73+1)*.008+Math.sin(x*13)*.014;

  function init(cvs){
    canvas=cvs; R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    R.outputColorSpace=T.SRGBColorSpace; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.12;
    S=new T.Scene(); cam=new T.PerspectiveCamera(30,1,.1,60); cam.position.z=8.6;
    // photo studio: strip softboxes on a dark ground, baked to an environment map
    const e=new T.Scene(); e.background=new T.Color(0x15151b); const box=(w,h,x,y,z,i,c=0xffffff)=>{ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); e.add(m); };
    box(3,9,-7,2,4,9); box(1.4,9,6.5,1,5,13); box(9,2.2,0,8,3,10); box(7,1,0,-7,4,2.2,0xffd9c8); box(5,5,2,2,10,1.5); box(2,7,-3,0,-8,5,0xcfe0ff); box(1,6,2.6,3,9,5);
    const pm=new T.PMREMGenerator(R); S.environment=pm.fromScene(e,.025).texture;
    key=new T.DirectionalLight(0xffffff,.85); key.position.set(-3,4,6); S.add(key);
    tint=new T.PointLight(0xffffff,0,9,1.6); tint.position.set(0,1,.8); S.add(tint);
    normal=later('pre/foil-normal.webp',()=>foilMaps(),false);
    makeCard(); makeFx();
  }
  const later=(u,draw,srgb=true)=>{ const t=new T.Texture(); if(srgb) t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; getImg(u).catch(async()=>{ await loadDraw(); return draw(); }).then(i=>{ t.image=i; t.needsUpdate=true; }); return t; };
  const tex=(c,srgb=true)=>{ const t=new T.CanvasTexture(c); if(srgb) t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; return t; };

  // Pillow profile: flat crimps at both ends, belly in the middle
  const depth=(x,y)=>{ const a=clamp(1-Math.abs(x/(W/2))**3.2), v=clamp((H/2-.17-Math.abs(y))/1.15); return .013 + .27*Math.sqrt(a)*Math.sin(v*Math.PI/2)**.8 + Math.sin(x*7+y*3)*.006*a; };
  function sheet(y0,y1,nx,ny,side,jt,jb){ const g=new T.PlaneGeometry(W,1,nx,ny), p=g.attributes.position, u=g.attributes.uv;
    for(let i=0;i<p.count;i++){ const x=p.getX(i), k=p.getY(i)+.5, a=y0+(jb?jag(x):0), b=y1+(jt?jag(x):0), y=a+(b-a)*k; const pinch=1-.028*Math.sin(clamp((H/2-Math.abs(y))/H*2)*Math.PI); p.setXYZ(i,x*pinch*side,y,side*depth(x,y)); u.setXY(i,(x/W+.5),y/H+.5); }
    g.computeVertexNormals(); g.userData.base=p.array.slice(); return g; }
  function geos(){ return shape??={ f:sheet(-H/2,TY,44,64,1,true), b:sheet(-H/2,TY,30,40,-1,true) }; }
  const zig=(()=>{ let t; return ()=>{ if(t) return t; const c=cv(512,806), g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,512,806); g.fillStyle='#fff'; g.beginPath(); const n=46; g.moveTo(0,4); for(let i=0;i<=n;i++) g.lineTo(i*512/n,i%2?1:4); for(let i=n;i>=0;i--) g.lineTo(i*512/n,i%2?805:802); g.fill(); t=tex(c,false); return t; }; })();
  function makePack(p){ const g=geos(), G=new T.Group();
    const front=new T.MeshPhysicalMaterial({normalMap:normal,normalScale:new T.Vector2(.34,.34),metalness:.12,roughness:.36,clearcoat:.32,clearcoatRoughness:.3,alphaMap:zig(),alphaTest:.5,side:T.DoubleSide,envMapIntensity:.42,emissive:0xffffff,emissiveIntensity:.56});
    const back=new T.MeshPhysicalMaterial({color:p.d,normalMap:normal,metalness:.95,roughness:.3,alphaMap:zig(),alphaTest:.5,side:T.DoubleSide});
    const sf=sheet(TY,H/2,60,8,1,false,true), sb=sheet(TY,H/2,60,8,-1,false,true);
    const bf=new T.Mesh(g.f.clone(),front), bb=new T.Mesh(g.b.clone(),back), tf=new T.Mesh(sf,front), tb=new T.Mesh(sb,back), top=new T.Group();
    [[bf,g.f],[bb,g.b],[tf,sf],[tb,sb]].forEach(([m,s])=>m.geometry.userData={base:s.userData.base}); top.add(tf,tb); G.add(bf,bb,top); G.userData={bf,bb,tf,tb,top,front,back,p,ready:false}; const show=i=>{ if(G.userData.gone) return; front.map=front.emissiveMap=tex(i); R.initTexture(front.map); G.userData.ready=true; if(open&&open.G===G) G.visible=true; }; G.visible=false; PIC[p.id]?show(PIC[p.id]):printOf(p).then(show); if(G.userData.ready) G.visible=true; return G; }
  function freePack(G){ const u=G.userData; u.gone=true; u.front.map?.dispose(); u.front.dispose(); u.back.dispose(); [u.bf,u.bb,u.tf,u.tb].forEach(m=>m.geometry.dispose()); S.remove(G); }
  // five packs or more loop endlessly
  const loops=()=>list.length>4, near=d=>{ const n=list.length; return loops()?((d%n)+n*1.5)%n-n/2:d; };
  function getPack(i){ const p=list[loops()?(i%list.length+list.length)%list.length:i]; if(!p) return; if(!packs[p.id]){ packs[p.id]=makePack(p); S.add(packs[p.id]); } return packs[p.id]; }

  function tearShape(G,t){ // strip curls up and away behind a moving front
    const {tf,tb}=G.userData, xp=-W/2-.05+t*(W+.15), r=.3;
    for(const m of [tf,tb]){ const p=m.geometry.attributes.position, b=m.geometry.userData.base; for(let i=0;i<p.count;i++){ const x=b[i*3], y=b[i*3+1], z=b[i*3+2], d=Math.max(0,xp-x); if(!d){ p.setXYZ(i,x,y,z); continue; } const a=Math.min(d/r,2.5), ex=Math.max(0,d-2.5*r); p.setXYZ(i, xp-Math.sin(a)*r-Math.cos(a)*ex-z*Math.sin(a), y+d*.16+d*d*.05, r*(1-Math.cos(a))+Math.sin(a)*ex+z*Math.cos(a)); } p.needsUpdate=true; m.geometry.computeVertexNormals(); } }
  function mouth(G,o){ for(const [m,s] of [[G.userData.bf,1],[G.userData.bb,-1]]){ const p=m.geometry.attributes.position, b=m.geometry.userData.base; for(let i=0;i<p.count;i++){ const x=b[i*3], y=b[i*3+1], k=clamp((y-TY+1.1)/1.1); p.setZ(i,b[i*3+2]+s*o*k*k*.42*(1-(x/(W/2))**2)); } p.needsUpdate=true; m.geometry.computeVertexNormals(); } }

  function makeCard(){ slabG=new T.Group(); const w=1.58,h=w*560/340, s=new T.Shape(), r=.085, a=w/2,b=h/2; s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r); s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b); s.lineTo(-a+r,b); s.quadraticCurveTo(-a,b,-a,b-r); s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b);
    const body=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:3}),new T.MeshPhysicalMaterial({color:0xdfe7f0,metalness:0,roughness:.06,clearcoat:1,envMapIntensity:1.5,transparent:true,opacity:.26,depthWrite:false})); body.position.z=-.035; slabG.add(body);
    const pl=new T.PlaneGeometry(w,h), fm=new T.MeshPhysicalMaterial({roughness:.34,metalness:0,clearcoat:1,clearcoatRoughness:.04,transparent:true,envMapIntensity:.32}), bm=fm.clone(); bm.map=later('pre/back.webp',()=>drawBack());
    const f=new T.Mesh(pl,fm), k=new T.Mesh(pl,bm); f.position.z=.052; k.position.z=-.052; k.rotation.y=Math.PI; slabG.add(f,k); slabG.userData.fm=fm;
    holo=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{amt:{value:0},gold:{value:0},tm:{value:0}},
      vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:`varying vec2 u;varying vec3 n,v;uniform float amt,gold,tm;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
        vec3 hue(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
        void main(){vec3 w=normalize(v);float a=dot(normalize(n),w);float t=w.x*2.2+w.y*1.6+n.x*2.4+n.y*1.8;float d=u.x*1.1+u.y*1.5;
        float band=pow(.5+.5*sin((d+t*1.3)*7.),4.);vec3 c=hue(d*.9+t*1.1)*band*.55;
        vec2 g=u*vec2(46.,70.);float s=h(floor(g));float tw=pow(max(0.,sin(s*40.+t*9.+tm*.8)),26.)*step(.72,s)*smoothstep(.5,.05,length(fract(g)-.5));c+=mix(hue(s+t),vec3(1.,.8,.4),gold)*tw*1.5;
        c=mix(c,c*vec3(1.5,1.05,.45),gold*.6);gl_FragColor=vec4(c*amt*(.35+.65*a),1.);}`});
    const hp=new T.Mesh(new T.PlaneGeometry(w*.83,h*.705),holo); hp.position.set(0,-.184,.058); slabG.add(hp); slabG.visible=false; S.add(slabG); }
  let cardReady; function setCard(k,tier){ const m=slabG.userData.fm; m.map?.dispose(); const t=m.map=new T.Texture(); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; m.needsUpdate=true; cardReady=faceOf(k).then(i=>{ t.image=i; t.needsUpdate=true; if(m.map===t) R.initTexture(t); }); holo.uniforms.amt.value=[.08,.24,.34,.4][tier]; holo.uniforms.gold.value=tier>2?1:0; }

  function makeFx(){ const c=cv(1024,1024), g=c.getContext('2d'), r=seeded('beam'); g.translate(512,512); for(let i=0;i<46;i++){ const a=r()*6.283, w=.015+r()*.075, q=g.createRadialGradient(0,0,30,0,0,300+r()*210); q.addColorStop(0,`rgba(255,255,255,${.25+r()*.4})`); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.beginPath(); g.moveTo(0,0); g.arc(0,0,510,a,a+w); g.fill(); }
    const add=(t)=>new T.MeshBasicMaterial({map:t,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0,toneMapped:false}); beams=new T.Mesh(new T.PlaneGeometry(26,26),add(tex(c))); beams.position.z=-1.6; S.add(beams);
    const d=cv(256,256), e=d.getContext('2d'), q=e.createRadialGradient(128,128,0,128,128,128); q.addColorStop(0,'rgba(255,255,255,1)'); q.addColorStop(.25,'rgba(255,255,255,.5)'); q.addColorStop(1,'rgba(255,255,255,0)'); e.fillStyle=q; e.fillRect(0,0,256,256); glow=new T.Mesh(new T.PlaneGeometry(1,1),add(tex(d))); S.add(glow);
    const N=260; confetti=new T.InstancedMesh(new T.PlaneGeometry(.075,.045),new T.MeshStandardMaterial({metalness:.9,roughness:.22,side:T.DoubleSide}),N); confetti.frustumCulled=false; const o=new T.Object3D(); o.scale.setScalar(0); o.updateMatrix(); for(let i=0;i<N;i++){ confetti.setMatrixAt(i,o.matrix); confetti.setColorAt(i,new T.Color(1,1,1)); conf.push({l:0}); } S.add(confetti); }
  let cn=0; function burst(n,cols,x,y,z,pw,up=0){ if(reduce) n=Math.min(n,20); const col=new T.Color(); for(let i=0;i<n;i++){ const a=Math.random()*6.283, s=pw*(.25+Math.random()*.75), k=cn++%conf.length; conf[k]={l:1.5+Math.random()*1.6,x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s+up,vz:(Math.random()-.15)*s*.7,r:Math.random()*6,s:4+Math.random()*12,k:.6+Math.random()*1.1,a:Math.random()*6}; confetti.setColorAt(k,col.set(cols[i%cols.length])); } confetti.instanceColor.needsUpdate=true; }
  // The revealed card is sized to the free space between the top bar and the result panel.
  let gap=[70,300]; const rest=()=>{ const h=host.clientHeight, u=2*(cam.position.z-.3)*Math.tan(.2618)/h, top=gap[0], bot=h-gap[1], room=Math.max(120,bot-top); return { s:Math.min(1,room*u/2.72,host.clientWidth*.8*u/1.6), y:(h/2-(top+bot)/2)*u }; };
  const dummy={}; function stepConf(dt){ if(conf.every(c=>c.l===-9)) return; const o=dummy.o??=new T.Object3D(); conf.forEach((c,i)=>{ if(c.l<=0){ if(c.l>-9){ o.scale.setScalar(0); o.updateMatrix(); confetti.setMatrixAt(i,o.matrix); c.l=-9; } return; } c.l-=dt; const f=Math.exp(-2.4*dt); c.vx*=f; c.vz*=f; c.vy=c.vy*f-2.6*dt; c.x+=(c.vx+Math.sin(clock*3+c.a)*.25)*dt; c.y+=c.vy*dt; c.z+=c.vz*dt; c.r+=c.s*dt; o.position.set(c.x,c.y,c.z); o.rotation.set(c.r,c.r*.7+c.a,c.a); o.scale.setScalar(c.k*Math.min(1,Math.max(0,c.l)*2)); o.updateMatrix(); confetti.setMatrixAt(i,o.matrix); }); confetti.instanceMatrix.needsUpdate=true; }

  let quality=1; function size(){ if(!host||!R) return; const w=host.clientWidth,h=host.clientHeight; if(!w||!h) return; R.setPixelRatio(Math.min(devicePixelRatio||1,2)*quality); R.setSize(w,h,false); cam.aspect=w/h; const need=mode==='hero'?3.62:4.5, wide=mode==='hero'?2.5:2.45; cam.position.z=Math.max(need/2/Math.tan(.2618),wide/2/Math.tan(.2618)/cam.aspect); cam.updateProjectionMatrix(); }
  const ro=new ResizeObserver(size);
  function mount(el){ if(host) ro.unobserve(host); host=el; el.prepend(canvas); ro.observe(el); size(); }

  // Phones: the resting carousel only sways, so it draws every other frame. If a device cannot keep up, resolution drops a little.
  const touch=matchMedia('(pointer: coarse)').matches; let odd=0, slow=0, seen=0, busyAt=0;
  function frame(ms){ raf=requestAnimationFrame(frame); if(mode==='hero'&&!visible) return; const rest=mode==='hero'&&held===null&&Math.abs(vel)<.01&&!tweens.length&&Math.abs(idx-pos)<.002; if(!rest) busyAt=ms;
    if(touch&&ms-busyAt>700){ if(odd^=1) return; slow=seen=0; } else if(ms-last<200){ seen++; if(ms-last>24) slow++; if(seen>=60){ if(slow>24&&quality>.75){ quality-=.12; size(); } slow=seen=0; } }
    const dt=Math.min(.05,(ms-last)/1000||.016); last=ms; step(dt); }
  function step(dt){ clock+=dt; sm.x+=(ptr.x-sm.x)*Math.min(1,dt*7); sm.y+=(ptr.y-sm.y)*Math.min(1,dt*7);
    for(const t of [...tweens]){ t.t+=dt; const k=Math.min(1,t.t/t.d); t.f(t.e(k)); if(k>=1){ tweens.splice(tweens.indexOf(t),1); t.res(); } }
    if(mode==='hero'){ 
      // Held: the row sits under the finger. Let go: a critically damped spring carries the speed on and lands on a pack.
      if(held!==null) pos=held; else { const w=9, d=pos-idx, k=vel+w*d, e=Math.exp(-w*dt); pos=idx+(d+k*dt)*e; vel=(vel-w*k*dt)*e; } const span=cam.aspect>1.15?2:1; for(const id in packs){ const i=list.findIndex(p=>p.id===id), o=near(i-pos), G=packs[id], a=Math.abs(o); G.visible=G.userData.ready&&i>=0&&a<span+.7; if(!G.visible) continue; const s=Math.sign(o)*Math.min(1,a); G.position.set(o*(cam.aspect>1.15?1.72:2.35)+s*.35,Math.sin(clock*1.3+i)*.035-(a*.05),-Math.min(a,1)*1.9-Math.max(0,a-1)*1.2); G.rotation.set(-sm.y*.22*(1-Math.min(1,a)),-s*.55+sm.x*.5*(1-Math.min(1,a*.8))+Math.sin(clock*.7)*.09,Math.sin(clock*.9)*.012-.02*s); } }
    if(open){ const G=open.G; if(open.phase==='sealed'){ G.rotation.set(-sm.y*.12+.02,sm.x*.28+Math.sin(clock*.8)*.05,Math.sin(clock*34)*.004*open.t*(1-open.t)*4); }
      if(slabG.visible&&open.live){ slabG.rotation.set(-sm.y*.38+Math.sin(clock*.9)*.04,open.ry+sm.x*.6+Math.sin(clock*.7)*.12,0); } }
    beams.rotation.z+=dt*.09; holo.uniforms.tm.value=clock; stepConf(dt); shake*=Math.exp(-7*dt); cam.position.x=(Math.random()-.5)*shake; cam.position.y=(Math.random()-.5)*shake; R.render(S,cam); }

  function setT(t){ if(!open||open.phase!=='sealed') return; t=clamp(t); if(t<=open.t) return; const d=t-open.t; open.t=t; tearShape(open.G,t); mouth(open.G,t*.35); const x=-W/2+t*W; tint.intensity=6*t; glow.material.opacity=.75*Math.min(1,t*2.5); glow.scale.set(.4+t*2.1,.5+t*.5,1); glow.position.set(-W/2+t*W/2,TY+.05,.12); if(Math.random()<d*50) burst(2,['#fff',open.p.c],x,TY,.3,1.6,.7); }

  return {
    get cardReady(){ return cardReady; },
    async heroReady(){ const n=list.length; await Promise.all([0,1,-1].map(d=>list[(idx+d+n)%n]).map(p=>printOf(p))); step(0); },
    warm(){ const v=slabG.visible; slabG.visible=true; R.compile(S,cam); slabG.visible=v; },
    refresh(){ for(const id in packs){ freePack(packs[id]); delete packs[id]; } this.go(idx); },
    ok:()=>!!R, init, mount, tw,
    async thumbs(ps,cb){ // photograph every pack once for the grids
      const w=360,h=560,bg=new T.PerspectiveCamera(30,w/h,.1,30); bg.position.z=6.35; R.setPixelRatio(1);
      for(const p of ps){ await printOf(p); const G=makePack(p); S.add(G); const vis=S.children.map(c=>[c,c.visible]); S.children.forEach(c=>{ if(!c.isLight&&c!==G) c.visible=false; }); G.rotation.set(.03,-.24,.035); R.setSize(w,h,false); R.render(S,bg); const c=cv(w,h); c.getContext('2d').drawImage(canvas,0,0); vis.forEach(([c,v])=>c.visible=v); freePack(G); size(); if(raf) R.render(S,cam); cb(p,c.toDataURL('image/webp',.9)); R.setPixelRatio(1); await new Promise(r=>setTimeout(r,0)); }
      size(); },
    setList(l,i){ list=l; idx=i; pos=i; vel=0; held=null; for(const id in packs) if(!l.some(p=>p.id===id)){ freePack(packs[id]); delete packs[id]; } this.go(i); },
    go(i){ idx=loops()?idx+Math.round(near(i-idx)):i; i=idx; for(const j of [i,i-1,i+1,i-2,i+2]) getPack(j); for(const id in packs){ const k=list.findIndex(p=>p.id===id); if(Math.abs(near(k-idx))>5){ freePack(packs[id]); delete packs[id]; } } },
    get pos(){ return pos; },
    get moving(){ return Math.abs(vel)>.6||Math.abs(idx-pos)>.12; },
    // grab() stops the row where it is, drag() moves it by packs, drop() lets it go with a speed in packs per second
    grab(){ held=pos; vel=0; return pos; },
    drag(p){ if(!loops()){ const m=list.length-1; if(p<0) p*=.3; else if(p>m) p=m+(p-m)*.3; } held=p; return Math.round(p); },
    drop(v){ if(held===null) return idx; pos=held; held=null; vel=Math.max(-14,Math.min(14,v)); const j=Math.round(pos+Math.max(-3,Math.min(3,v*.2))); return loops()?j:Math.max(0,Math.min(list.length-1,j)); },
    get packPx(){ const w=host.clientWidth, u=host.clientHeight/(2*cam.position.z*Math.tan(.2618)); return Math.min(w*.62,(cam.aspect>1.15?2.07:2.7)*u*.85); },
    point(x,y){ ptr.x=x; ptr.y=y; }, start(){ if(!raf) raf=requestAnimationFrame(frame); }, see(v){ visible=v; }, step,
    enter(el){ mode='open'; for(const id in packs) packs[id].visible=false; mount(el); },
    exit(el){ tweens=[]; mode='hero'; if(open){ freePack(open.G); open=null; } slabG.visible=false; beams.material.opacity=glow.material.opacity=0; tint.intensity=0; shake=0; conf.forEach(c=>c.l=Math.min(c.l,0)); mount(el); },
    load(p,pull){ tweens=[]; if(open) freePack(open.G); const G=makePack(p), col=TIERS[pull.tier].c; S.add(G); slabG.visible=false; beams.material.opacity=0; glow.material.opacity=0; glow.material.color.set(col); beams.material.color.set(col); tint.color.set(col); tint.intensity=0; setCard(pull.card,pull.tier); open={G,p,pull,phase:'sealed',t:0,ry:Math.PI,live:false}; G.position.y=-3.6; G.scale.setScalar(.8); const o=open; tw(.62,k=>{ if(open===o){ G.position.y=-3.6+3.55*k; G.scale.setScalar(.8+.2*k); } },'back'); },
    get t(){ return open?open.t:0; }, setT, tearX(px){ const w=host.clientWidth, vis=2*cam.position.z*Math.tan(.2618)*cam.aspect, x=(px/w-.5)*vis; return (x+W/2)/W; },
    tearLine(){ const h=host.clientHeight; return h*(.5-(TY-.05)/(2*cam.position.z*Math.tan(.2618))); },
    auto(d=.42){ const a=open.t; return tw(d,k=>setT(a+(1-a)*k),'io'); },
    async release(fast){ const o=open, G=o.G, tr=o.pull.tier, col=TIERS[tr].c; o.phase='out'; const top=G.userData.top, d=fast?.55:1; shake=.05; burst(34,['#ffffff',o.p.c,col],0,TY,.3,3.4,1.4);
      tw(.7,k=>{ top.position.set(1.4*k+.5*k*k,1.5*k-1.9*k*k,1.6*k); top.rotation.set(k*2,k*3.4,-k*2.4); top.scale.setScalar(1-k*.35); },'lin').then(()=>top.visible=false);
      slabG.visible=true; slabG.scale.setScalar(.98); slabG.rotation.set(0,Math.PI,0); slabG.position.set(0,-.25,0); beams.position.y=.4;
      tw(.25,k=>mouth(G,.35+k*.65)); tw(.5,k=>{ beams.material.opacity=k*(.2+tr*.1); glow.material.opacity=.75; glow.position.set(0,TY,-.1); glow.scale.set(3+tr*.7,1.6+tr*.6,1); });
      await tw(.62*d,k=>{ slabG.position.y=-.25+k*2.0; },'io'); if(open!==o) return;
      tw(.6*d,k=>{ G.position.y=-.05-5*k; G.rotation.z=.14*k; },'in').then(()=>G.visible=false);
      await tw(.62*d,k=>{ slabG.position.set(0,1.75-1.42*k,Math.sin(k*3.14)*.9+.25*k); slabG.rotation.set(-.16*Math.sin(k*3.14),Math.PI+.25*Math.sin(k*3.14),0); glow.position.set(0,TY-1.0*k,-.6); glow.scale.set(4+k*2,1.6+k*4.4,1); beams.position.y=.4-.1*k; },'io'); },
    async suspense(d){ const o=open, t=o.pull.tier; await tw(d,k=>{ const s=Math.sin(clock*(44+k*30)); slabG.rotation.z=s*.012*k*(1+t*.5); slabG.scale.setScalar(.98-.07*k); glow.material.opacity=.7-.35*k+.12*s*k; beams.material.opacity=(.2+t*.1)*(1-k*.6); },'lin'); slabG.rotation.z=0; },
    async flip(fast){ const o=open, t=o.pull.tier, col=TIERS[t].c; const f=tw(fast?.32:.44,k=>{ slabG.rotation.y=Math.PI*(1+k); slabG.scale.setScalar(.91+.13*k); slabG.position.z=.25+Math.sin(k*3.14)*1.1; slabG.position.y=.33+(rest().y-.33)*k; },'io'); return f.then(()=>{ if(open!==o) return; shake=[.03,.08,.16,.3][t]; tint.intensity=0; burst([14,60,130,250][t],t===3?['#ffc23d','#fff1c0','#ff8a1e','#ffffff']:[col,'#ffffff',o.p.c],0,.3,.5,[2.5,4.6,6,7.6][t],1); o.live=true; o.ry=2*Math.PI; tint.intensity=0; tw(.12,k=>{ beams.material.opacity=k*[.12,.5,.8,1][t]; glow.material.opacity=k*[.3,.7,.9,1][t]; }); tw(.8,k=>{ slabG.scale.setScalar(1.04+(rest().s-1.04)*k); glow.scale.set(5+k*(2+t),6+k*(1+t),1); beams.scale.setScalar(.7+.3*k); beams.position.y=glow.position.y=.3+(rest().y-.3)*k; }).then(()=>tw(1.2,k=>{ glow.material.opacity=[.3,.7,.9,1][t]*(1-.45*k); })); }); },
    fit(top,bottom){ gap=[top,bottom]; const o=open; if(o&&o.live){ const q=rest(); slabG.position.y=q.y; slabG.scale.setScalar(q.s); beams.position.y=glow.position.y=q.y; } },
    leave(up){ const o=open; if(!o) return Promise.resolve(); return tw(.32,k=>{ o.live=false; slabG.position.y=rest().y+(up?4.4:-4.6)*k; slabG.rotation.x=(up?-.6:.6)*k; beams.material.opacity*=1-k; glow.material.opacity*=1-k; },'in').then(()=>{ slabG.visible=false; }); },
    rain(){ for(let i=0;i<5;i++) setTimeout(()=>open&&burst(40,['#ffc23d','#fff1c0','#ff8a1e'],(Math.random()-.5)*2.4,2.4,0,2.4,0),500+i*260); },
  };
})();
