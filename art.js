// All artwork is drawn here: pack prints, card art, slabs. Swap drawArt() for inventory photos in production.
const cv = (w,h) => { const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
const seeded = s => { let h=2166136261; for (const ch of s) h=Math.imul(h^ch.charCodeAt(0),16777619); return () => { h=Math.imul(h^h>>>15,h|1); h^=h+Math.imul(h^h>>>7,h|61); return ((h^h>>>14)>>>0)/2**32; }; };
const FONT = (w,s,st=125) => `${w} ${s}px Archivo, "Arial Black", sans-serif`;
function rr(g,x,y,w,h,r){ g.beginPath(); g.roundRect(x,y,w,h,r); }

const pal = h => [`hsl(${h} 70% 9%)`,`hsl(${h} 78% 30%)`,`hsl(${h+8} 84% 47%)`,`hsl(${h+22} 92% 63%)`,`hsl(${h+36} 100% 88%)`];

function rays(g,w,h,x,y,n,c,rot=0){ g.fillStyle=c; const L=w+h; for(let i=0;i<n;i++){ const a=rot+i*6.2832/n; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L); g.lineTo(x+Math.cos(a+3.1416/n)*L,y+Math.sin(a+3.1416/n)*L); g.fill(); } }

function fit(g,t,x,y,max,w,s){ g.font=FONT(w,s); while(g.measureText(t).width>max && s>6) g.font=FONT(w,s-=1); g.fillText(t,x,y); }

const PW=800, PH=1260; // pack print, same proportions as the supplied packs
const OBJ=['basketball','basketballd','soccer','soccerd','baseball','baseballd','football','footballd','flame','bolt','moon','star','sun','orb','wave','leaf','blade','crystal','prism'];
const BALL={hoop:'basketball',laces:'football',stitch:'baseball',pitch:'soccer'};
function put3d(g,o,x,y,s,{hue,a=0,sh=.45}={}){ // a rendered object, optionally recoloured, with a soft shadow
  let im=IMG[o]; if(!im) return; if(hue!==undefined){ const c=cv(im.width,im.height), t=c.getContext('2d'); t.drawImage(im,0,0); t.globalCompositeOperation='hue'; t.fillStyle=`hsl(${hue} 85% 50%)`; t.fillRect(0,0,c.width,c.height); t.globalCompositeOperation='destination-in'; t.drawImage(im,0,0); im=c; }
  g.save(); g.translate(x,y); g.rotate(a); g.imageSmoothingQuality='high'; g.shadowColor=`rgba(0,0,0,${sh})`; g.shadowBlur=s*.09; g.shadowOffsetY=s*.05; g.drawImage(im,-s/2,-s/2,s,s); g.restore(); }
const IMG={}; const loadImg=(k,u)=>new Promise(r=>{ const i=new Image(); i.onload=()=>{ IMG[k]=i; r(); }; i.onerror=()=>r(); i.src=u; });
const loadAssets=()=>Promise.all([loadImg('logo','img/logo.png'),loadImg('foil','img/foil.webp'),...OBJ.map(o=>loadImg(o,`img/o-${o}.webp`)),...['pokemon','onepiece','yugioh','mlb','topps','nba','nfl','ucl'].map(o=>loadImg('l-'+o,`img/l-${o}.webp`))]);
function brand(g,x,y,w,fill,edge,glow){ // the two words of the supplied logo, stacked
  const L=IMG.logo; if(!L) return; const s=w/760;
  const V=cv(PW,360), v=V.getContext('2d'); v.drawImage(L,0,0,562,376,99*s,0,562*s,376*s); v.drawImage(L,562,0,711,376,25*s,262*s,711*s,376*s);
  v.globalCompositeOperation='source-in'; v.fillStyle=fill(v,s); v.fillRect(0,0,PW,360);
  if(edge){ const E=cv(PW,360), e=E.getContext('2d'); for(let a=0;a<6.28;a+=.4) e.drawImage(V,Math.cos(a)*11+14,Math.sin(a)*11+14); e.globalCompositeOperation='source-in'; e.fillStyle=edge; e.fillRect(0,0,PW,360); g.drawImage(E,x-w/2-14,y-14); }
  g.save(); if(glow){ g.shadowColor=glow; g.shadowBlur=26; } g.drawImage(V,x-w/2,y); g.restore(); }
function comic(g,R,sx=1){ const n=13; g.beginPath(); for(let i=0;i<=n;i++){ const a=-1.45+i*6.2832/n, r=R*(i%n%2?1.02:1.22)*(1+.06*Math.sin(i%n*2.7)), x=Math.cos(a)*r*sx, y=Math.sin(a)*r; if(!i) g.moveTo(x,y); else { const m=a-3.1416/n; g.quadraticCurveTo(Math.cos(m)*R*.7*sx,Math.sin(m)*R*.7,x,y); } } g.closePath(); }
function drawPack(p){ // one object, quiet foil, logo, name, price
  const c=cv(PW,PH), g=c.getContext('2d'), cat=CATS.find(x=>x.id===p.cat), light=p.c==='#d9d2c4'||p.c==='#e3e4e0', dark=p.vol==='Wild'&&!light;
  const ac=dark?[p.c,p.d].sort((a,b)=>lum(b)-lum(a))[0]:p.c, ink=light?'#17131a':'#fff';
  let q=g.createLinearGradient(0,0,PW*.4,PH); if(dark){ q.addColorStop(0,'#17161b'); q.addColorStop(1,'#0a090c'); } else { q.addColorStop(0,p.c); q.addColorStop(1,mix(p.c,p.d,light?.16:.5)); } g.fillStyle=q; g.fillRect(0,0,PW,PH);
  // quiet tone-on-tone coins behind the medallion
  g.save(); g.globalAlpha=light?.1:.13; g.strokeStyle=light?p.d:'#fff'; g.lineWidth=7; for(const [x,y,r] of [[70,300,92],[735,360,120],[60,860,120],[745,905,86]]){ g.beginPath(); g.arc(x,y,r,0,7); g.stroke(); g.beginPath(); g.arc(x,y,r*.72,0,7); g.stroke(); } g.restore();
  EMBLEM(g,p.id,400,592,214,light?p.d:ac,light); heroLogo(g,cat.id,400,592);
  brand(g,400,122,226,()=>light?p.d:'#fff',null,null);
  g.textAlign='center'; g.textBaseline='alphabetic'; g.fillStyle=ink; const T=p.name.toUpperCase(); let s=150; const F=()=>`700 ${s}px Oswald, sans-serif`; g.font=F(); while(g.measureText(T).width>600){ s-=3; g.font=F(); } g.fillText(T,400,994);
  g.font='300 58px Oswald, sans-serif'; g.letterSpacing='5px'; g.fillText(cat.name.toUpperCase(),402,1076); g.letterSpacing='0px';
  g.font='700 34px Montserrat, sans-serif'; g.fillText('$'+p.price,400,1146);
  if(IMG.foil){ const f=PACKS.indexOf(p)%4; g.save(); g.globalCompositeOperation='screen'; g.globalAlpha=.85; g.translate(f&1?PW:0,f&2?PH:0); g.scale(f&1?-1:1,f&2?-1:1); g.drawImage(IMG.foil,0,0,PW,PH); g.restore(); }
  if(!dark){ g.save(); g.globalCompositeOperation='multiply'; g.globalAlpha=.4; q=g.createLinearGradient(0,0,PW,0); q.addColorStop(0,'#555'); q.addColorStop(.1,'#fff'); q.addColorStop(.9,'#fff'); q.addColorStop(1,'#555'); g.fillStyle=q; g.fillRect(0,0,PW,PH); g.restore(); }
  return c; }
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), lum=h=>{ const [r,g,b]=rgb(h); return Math.max(r,g,b)*1+r*.3+g*.3; };
const mix=(a,b,t)=>{ const x=rgb(a), y=rgb(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join(''); };

function foilMaps(){ // crease height field -> normal map, shared by every pack
  const w=384,h=605,H=new Float32Array(w*h), r=seeded('foil3');
  const L=[]; for(let i=0;i<34;i++){ const top=i%2, x=r()*w; L.push([x, top?0:h, (r()-.5)*.9, 60+r()*190, 3+r()*8, (r()-.35)*1.5, top]); }
  for(let i=0;i<20;i++){ const l=i%2; L.push([l?0:w, h*(.1+r()*.8), (r()-.5)*1.2, 40+r()*90, 4+r()*9, (r()-.4)*1.2, l?2:3]); }
  const cr=h*.062;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let v=0;
    for(const [lx,ly,sl,len,wd,am,side] of L){ let t,d; if(side<2){ t=side?y-ly:ly-y; d=x-lx-sl*t; } else { t=side===2?x:w-x; d=y-ly-sl*t; } if(t<0||t>len) continue; const e=1-t/len, z=d/(wd*(.6+t/len)); if(z<-3||z>3) continue; v+=am*e*Math.exp(-z*z)*3.4; }
    v+=Math.sin(x*.021+y*.013)*1.1+Math.sin(x*.05-y*.031+2)*.5;
    if(y<cr||y>h-cr) v=v*.3+Math.sin(y*.9)*.5; H[y*w+x]=v; }
  const c=cv(w,h), g=c.getContext('2d'), im=g.createImageData(w,h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const a=H[y*w+Math.min(w-1,x+1)]-H[y*w+Math.max(0,x-1)], b=H[Math.min(h-1,y+1)*w+x]-H[Math.max(0,y-1)*w+x], n=1/Math.hypot(a*.5,b*.5,1), i=(y*w+x)*4; im.data[i]=(-a*.5*n*.5+.5)*255; im.data[i+1]=(b*.5*n*.5+.5)*255; im.data[i+2]=(n*.5+.5)*255; im.data[i+3]=255; }
  g.putImageData(im,0,0); return c; }

// Everything above is painted ahead of time by bake.py into pre/. It only runs in the browser for the owner's
// own card photos, or if a baked file is missing.
const slabURL={}; const slab = k => PHOTO[k.id] ? slabURL[k.id] ??= drawSlab(k,480).toDataURL('image/webp',.86) : `pre/${k.id}.webp`;
const getImg = u => new Promise((r,j)=>{ const i=new Image(); i.onload=()=>i.decode().catch(()=>{}).then(()=>r(i)); i.onerror=j; i.src=u; });
let drawKit; const loadDraw = () => drawKit ??= (async()=>{ const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;900&family=Oswald:wght@300;700&display=swap'; await new Promise(r=>{ l.onload=l.onerror=r; document.head.append(l); }); await Promise.all([loadAssets(),...['900 40px Archivo','600 40px Archivo','700 40px Montserrat','700 40px Oswald','300 40px Oswald'].map(f=>document.fonts.load(f).catch(()=>{}))]); })();
const PIC={}, wait4={}; const printOf = p => wait4[p.id] ??= getImg(`pre/p-${p.id}.webp`).catch(async()=>{ await loadDraw(); return drawPack(p); }).then(i=>PIC[p.id]=i);
const faceOf = k => getImg(slab(k)).catch(async()=>{ await loadDraw(); return drawSlab(k,480); });
