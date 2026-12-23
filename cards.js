// Graded cards: clear case, red-edged label, and three printed card layouts. Subjects are original art.
const GRADES={'10':'GEM MT','9':'MINT','8':'NM-MT','7':'NM','6':'EX-MT','5':'EX','4':'VG-EX'};
const LOGO={pokemon:'pokemon',onepiece:'onepiece',yugioh:'yugioh',baseball:'mlb',soccer:'ucl',basketball:'nba',football:'nfl'};
// The mark that tells you what is in the pack, in the middle of the medallion. Every mark covers the same area, so none looks bigger.
const HERO={pokemon:1,onepiece:2,yugioh:1,soccer:1};
function heroLogo(g,cat,x,y){ const id=LOGO[cat], im=IMG['l-'+id], o=HERO[cat]; if(!im) return; const r=im.width/im.height, w=Math.min(600,390*r,Math.sqrt(88000*r)), h=w/r;
  if(o===2) logo(g,id,x,y,w,h,{edge:'#120c04',blur:20,n:5}); else if(o) logo(g,id,x,y,w,h,{edge:'#fff',blur:22,n:5}); logo(g,id,x,y,w,h,{edge:'rgba(0,0,0,.55)',blur:o?1:22}); }
function logo(g,id,x,y,w,h,o={}){ // brand mark fitted in a box around x,y
  const im=IMG['l-'+id]; if(!im) return 0; const s=Math.min(w/im.width,h/im.height), a=im.width*s, b=im.height*s; g.save(); if(o.sh!==0){ g.shadowColor=o.edge||'rgba(0,0,0,.55)'; g.shadowBlur=o.blur||b*.14; } g.imageSmoothingQuality='high'; for(let i=0;i<(o.n||1);i++) g.drawImage(im,x-a/2,y-b/2,a,b); g.restore(); return a; }

function drawCard(g,k,w,h){ return k.num!==undefined?sportCard(g,k,w,h):k.cat==='yugioh'?spellCard(g,k,w,h):k.cat==='onepiece'?seaCard(g,k,w,h):monsterCard(g,k,w,h); }
const lin=(g,x0,y0,x1,y1,...c)=>{ const q=g.createLinearGradient(x0,y0,x1,y1); c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v)); return q; };
const rad=(g,x,y,r,...c)=>{ const q=g.createRadialGradient(x,y,0,x,y,r); c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v)); return q; };
const steel=(g,w,h)=>lin(g,0,0,w,h,'#fbfcfd','#a9b0ba','#f3f5f7','#8b929d','#eef0f3','#b4bac3');
function foilSheen(g,w,h,a=.5){ g.save(); g.globalCompositeOperation='overlay'; g.globalAlpha=a; g.fillStyle=lin(g,0,0,w,h,'#ff6aa8','#ffd36a','#7dffb0','#5cc8ff','#b58cff','#ff8fc0','#ffe48a'); g.fillRect(0,0,w,h); g.restore();
  g.save(); g.globalCompositeOperation='screen'; g.fillStyle=lin(g,0,h*.1,w,h*.9,'rgba(255,255,255,0)','rgba(255,255,255,0)','rgba(255,255,255,.34)','rgba(255,255,255,0)','rgba(255,255,255,.12)','rgba(255,255,255,0)'); g.fillRect(0,0,w,h); g.restore(); }

// ---- sports: an athlete seen from behind under stadium light; no likeness, no team marks ----
function athlete(g,k,w,h){ const u=k.hue, c1=`hsl(${u} 74% 42%)`, c2=`hsl(${u} 78% 20%)`, cx=w*.5, m=k.motif;
  const P=(f,s)=>{ g.fillStyle=f; const p=new Path2D(s); g.fill(p); return p; }; g.save(); g.scale(w/100,h/140);
  g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=w*.07;
  const skin=lin(g,34,0,68,0,`hsl(${u} 45% 30%)`,`hsl(${u} 40% 9%)`,`hsl(${u} 40% 7%)`,`hsl(${u} 45% 26%)`), pads=m==='laces'?5:0;
  P(skin,'M41 40L41 58L59 58L59 40Z');
  if(m==='laces'){ P(lin(g,33,14,67,46,`hsl(${u} 80% 62%)`,c1,c2),'M50 13C36 13 31 23 31 33C31 44 36 51 50 51C64 51 69 44 69 33C69 23 64 13 50 13Z'); g.shadowBlur=0; P('rgba(255,255,255,.92)','M47.500 13.200L52.500 13.200L52.500 50.500L47.500 50.500Z'); P(c2,'M36 45Q50 54 64 45L62 50Q50 57 38 50Z'); }
  else { P(skin,'M50 15C39 15 36 24 36.500 33C37 42 42 49 50 49C58 49 63 42 63.500 33C64 24 61 15 50 15Z'); g.shadowBlur=0; P(`hsl(${u} 40% 6%)`,'M50 14C38 14 35 23 36 34C39 41 44 43 50 43C56 43 61 41 64 34C65 23 62 14 50 14Z'); P(skin,'M36.500 30C33.500 29 33.500 37 37 38Z'); P(skin,'M63.500 30C66.500 29 66.500 37 63 38Z');
    if(m==='stitch'){ P(lin(g,34,12,66,36,`hsl(${u} 78% 56%)`,c1,c2),'M50 11C37 11 33 21 33.500 33Q50 39 66.500 33C67 21 63 11 50 11Z'); P(`hsl(${u} 40% 7%)`,'M43 35Q50 28 57 35Q50 38 43 35Z'); g.strokeStyle='rgba(0,0,0,.3)'; g.lineWidth=.5; g.stroke(new Path2D('M50 11L50 31M50 11Q39 18 38 34M50 11Q61 18 62 34')); }
    if(m==='hoop'){ P('#fff','M36 26.500Q50 31 64 26.500L64.200 30Q50 34.500 35.800 30Z'); } }
  g.shadowBlur=w*.06;
  const sleeve=m==='hoop'; // vest or shirt
  if(sleeve){ P(skin,'M38 54C24 57 12 60 9 74C5 92 5 116 6 145L26 145L27 88L73 88L74 145L94 145C95 116 95 92 91 74C88 60 76 57 62 54Z'); }
  else P(lin(g,4,60,96,100,c2,c1,c1,c2),`M38 53C24 ${57-pads} ${10-pads} ${60-pads} ${6-pads} 74C2 90 1 106 1 122L20 124L26 88L74 88L80 124L99 122C99 106 98 90 ${94+pads} 74C${90+pads} ${60-pads} 76 ${57-pads} 62 53Z`);
  g.shadowBlur=0;
  const J=sleeve?'M37 54Q50 61 63 54L72 57Q70 72 80 84L80 145L20 145L20 84Q30 72 28 57Z':'M38 53Q50 60 62 53L78 60Q80 100 80 145L20 145Q20 100 22 60Z';
  const jp=P(lin(g,18,60,82,120,c2,c1,`hsl(${u} 78% 50%)`,c1,c2),J); g.save(); g.clip(jp); g.fillStyle='rgba(0,0,0,.16)'; for(let y=54;y<145;y+=1.7) for(let x=20;x<82;x+=1.7) g.fillRect(x+(Math.round(y/1.7)%2)*.85,y,.5,.5);
  g.fillStyle=lin(g,18,0,82,0,'rgba(0,0,0,.5)','rgba(0,0,0,0)','rgba(255,255,255,.17)','rgba(0,0,0,.05)','rgba(0,0,0,.12)','rgba(0,0,0,.55)'); g.fillRect(0,50,100,100); g.fillStyle='rgba(0,0,0,.13)'; g.fill(new Path2D('M28 60Q42 82 36 145L31 145Q34 90 26 64ZM72 62Q62 92 68 145L73 145Q68 96 76 66Z')); g.restore();
  g.strokeStyle='#fff'; g.lineWidth=1.3; g.stroke(new Path2D(sleeve?'M37 54Q50 61 63 54M28 57Q30 72 20 84M72 57Q70 72 80 84':'M38 53Q50 60 62 53'));
  if(!sleeve){ g.stroke(new Path2D('M1.500 115L20.800 117M79.200 117L98.500 115')); }
  g.strokeStyle='rgba(255,255,255,.5)'; g.lineWidth=.8; g.stroke(new Path2D(sleeve?'M9 74C12 61 24 57 37 54.500M91 74C88 61 76 57 63 54.500':'M7 73C11 60 24 57 37 53.500M93 73C89 60 76 57 63 53.500'));
  g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='alphabetic'; const L=k.name.replace(/( Jr\.| \/\d+| 1\/2| Autograph| Refractor| Pink| Neon Green| White| Gold)+/g,'').split(' '), N=(k.set.includes('Topps')&&L[0]==='Ohtani'?'Ohtani':L[L.length-1]).toUpperCase();
  let s=9; const F=()=>`700 ${s}px Oswald, sans-serif`; g.font=F(); while(g.measureText(N).width>44) { s-=.3; g.font=F(); } g.fillText(N,50,76); g.font='700 38px Oswald, sans-serif'; g.fillStyle='rgba(0,0,0,.35)'; g.fillText(k.num,50.900,112.900); g.fillStyle='#fff'; g.fillText(k.num,50,112); g.restore(); }
function sportCard(g,k,w,h){ const u=k.hue, r=seeded(k.id+'s'), b=w*.035, year=(k.set.match(/^\d{4}/)||[''])[0], line=k.set.replace(/^\d{4} /,'');
  g.fillStyle=steel(g,w,h); g.fillRect(0,0,w,h); g.save(); rr(g,b,b,w-2*b,h-2*b,w*.03); g.clip();
  g.fillStyle=lin(g,0,0,0,h,`hsl(${u} 60% 12%)`,`hsl(${u} 72% 34%)`,`hsl(${u+15} 60% 12%)`); g.fillRect(0,0,w,h);
  g.save(); g.globalCompositeOperation='screen'; rays(g,w,h,w*.5,h*.4,30,`hsla(${u+20} 95% 66% / .2)`,.05); rays(g,w,h,w*.5,h*.4,17,'rgba(255,255,255,.12)',.3);
  for(let i=0;i<2;i++) for(let j=0;j<5;j++){ const x=w*(i?.93-j*.055:.07+j*.055), y=h*(.1+j*.012); g.fillStyle=rad(g,x,y,w*.1,'rgba(255,255,255,.95)','rgba(255,255,255,.2)','rgba(255,255,255,0)'); g.fillRect(x-w*.1,y-w*.1,w*.2,w*.2); }
  for(let i=0;i<46;i++){ const x=r()*w, y=h*(.16+r()*.5), q=w*(.004+r()*.014); g.fillStyle=`hsla(${u+r()*60-20} 90% 82% / ${.12+r()*.4})`; g.beginPath(); g.arc(x,y,q,0,7); g.fill(); } g.restore();
  g.fillStyle=rad(g,w*.5,h*.36,w*.55,`hsla(${u+20} 95% 78% / .75)`,`hsla(${u} 90% 55% / 0)`); g.fillRect(0,0,w,h);
  foilSheen(g,w,h,.42);
  g.save(); g.translate(w*.02,h*.05); athlete(g,k,w*.96,h*.93); g.restore();
  // name plate
  g.fillStyle=lin(g,0,h*.7,0,h,'rgba(0,0,0,0)','rgba(0,0,0,.72)'); g.fillRect(0,h*.7,w,h*.3);
  g.beginPath(); g.moveTo(0,h*.862); g.lineTo(w*.8,h*.842); g.lineTo(w*.74,h*.94); g.lineTo(0,h*.955); g.closePath(); g.fillStyle=lin(g,0,0,w*.8,0,`hsl(${u} 80% 26%)`,`hsl(${u} 85% 45%)`); g.fill(); g.strokeStyle=steel(g,w,h); g.lineWidth=w*.009; g.stroke();
  g.save(); g.translate(w*.075,h*.916); g.rotate(-.018); g.fillStyle='#fff'; g.textAlign='left'; g.textBaseline='alphabetic'; fit(g,k.name.toUpperCase(),0,0,w*.61,900,w*.073); g.restore();
  put3d(g,BALL[k.motif],w*.84,h*.875,w*.3);
  g.textAlign='right'; g.fillStyle='#fff'; g.shadowColor='rgba(0,0,0,.7)'; g.shadowBlur=w*.02;
  if(k.cat==='baseball'||k.cat==='soccer'){ logo(g,'topps',w*.17,h*.095,w*.2,h*.085); if(k.cat==='baseball') logo(g,'mlb',w*.855,h*.09,w*.15,h*.06); } else { if(!k.set.includes("WNBA")) logo(g,LOGO[k.cat],w*.86,h*.105,w*.13,h*.1); g.textAlign='left'; g.font=`900 ${w*.062}px Archivo, sans-serif`; g.fillText((line.match(/Prizm|Select|Mosaic|Hoops|Optic/)||['Prizm'])[0].toUpperCase(),w*.08,h*.105); }
  if(k.cat==='soccer'){ g.textAlign='right'; g.font=`700 ${w*.055}px Oswald, sans-serif`; g.fillText(year,w*.92,h*.1); }
  g.shadowColor='transparent';
  g.restore(); }

// ---- trading card games: original scenes ----
function scene(g,k,w,h){ const u=k.hue, r=seeded(k.id+'a'), m=k.motif, sea=k.cat==='onepiece', hy=h*.66;
  g.fillStyle=lin(g,0,0,0,h,`hsl(${u+28} 70% 16%)`,`hsl(${u+8} 80% 44%)`,`hsl(${u-12} 92% 74%)`,`hsl(${u} 72% 26%)`); g.fillRect(0,0,w,h);
  g.save(); g.globalCompositeOperation='screen'; rays(g,w,h,w*.5,h*.43,22,`hsla(${u-10} 100% 84% / .22)`,r()); g.fillStyle=rad(g,w*.5,h*.43,w*.62,`hsla(${u-14} 100% 90% / .95)`,`hsla(${u} 100% 66% / .35)`,'rgba(0,0,0,0)'); g.fillRect(0,0,w,h); g.restore();
  for(let l=0;l<7;l++){ const y=h*(.12+r()*.44), x=r()*w, s=w*(.09+r()*.12); g.fillStyle=`hsla(${u-10} 90% 92% / ${.12+r()*.16})`; for(let i=0;i<6;i++){ g.beginPath(); g.ellipse(x+(i-2.5)*s*.55,y+Math.sin(i*1.9)*s*.12,s*(.55-Math.abs(i-2.5)*.1),s*.26,0,0,7); g.fill(); } }
  for(let l=0;l<4;l++){ const y0=hy+l*h*.075, a=r()*6; g.fillStyle=sea?`hsl(${200+l*3} 78% ${52-l*10}%)`:`hsl(${u+20} ${46+l*5}% ${34-l*7.5}%)`; g.beginPath(); g.moveTo(0,h); for(let i=0;i<=40;i++){ const x=i/40, y=sea?Math.abs(Math.sin(x*(9-l)+a))*h*.028:(Math.sin(x*5+a)*.5+Math.sin(x*11+a*2)*.25+Math.abs(Math.sin(x*3.1+a))*1.1)*h*.055*(1-l*.16); g.lineTo(x*w,y0-y); } g.lineTo(w,h); g.fill(); if(sea){ g.strokeStyle='rgba(255,255,255,.65)'; g.lineWidth=w*.007; g.stroke(); } }
  g.save(); g.globalCompositeOperation='screen'; g.fillStyle=rad(g,w*.5,h*.8,w*.46,`hsla(${u-10} 100% 78% / .6)`,'rgba(0,0,0,0)'); g.fillRect(0,h*.55,w,h*.45); g.restore();
  g.save(); g.shadowColor=`hsl(${u-10} 100% 80%)`; g.shadowBlur=w*.16; put3d(g,m,w*.5,h*.46,w*.8,{hue:['flame','bolt','sun','blade'].includes(m)?undefined:u}); g.restore();
  put3d(g,m,w*.5,h*.46,w*.8,{hue:['flame','bolt','sun','blade'].includes(m)?undefined:u,sh:.2});
  for(let i=0;i<34;i++){ const a=r()*6.283, d=w*(.3+r()*.34), x=w*.5+Math.cos(a)*d, y=h*.45+Math.sin(a)*d*1.2, s=w*(.004+r()*.016); g.fillStyle=`hsla(${u-20+r()*50} 100% 88% / ${.5+r()*.5})`; g.save(); g.translate(x,y); g.rotate(a); g.beginPath(); g.moveTo(-s*2.6,0); g.lineTo(0,-s*.6); g.lineTo(s*2.6,0); g.lineTo(0,s*.6); g.fill(); g.restore(); } }
const ink=(g,t,x,y,max,s,al='left',wt=900)=>{ g.textAlign=al; g.textBaseline='alphabetic'; g.lineJoin='round'; g.fillStyle='#fff'; let q=s; g.font=FONT(wt,q); while(g.measureText(t).width>max&&q>5) g.font=FONT(wt,q-=.5); g.strokeStyle='rgba(10,8,14,.85)'; g.lineWidth=q*.2; g.strokeText(t,x,y); g.fillText(t,x,y); };
function monsterCard(g,k,w,h){ const b=w*.042; g.fillStyle=steel(g,w,h); g.fillRect(0,0,w,h); g.save(); rr(g,b,b,w-2*b,h-2*b,w*.03); g.clip(); scene(g,k,w,h); foilSheen(g,w,h,.36);
  g.fillStyle=lin(g,0,0,0,h*.2,'rgba(0,0,0,.55)','rgba(0,0,0,0)'); g.fillRect(0,0,w,h*.2); ink(g,k.name,w*.09,h*.108,w*.7,w*.088);
  put3d(g,k.motif,w*.87,h*.085,w*.12,{hue:['flame','bolt','sun','blade'].includes(k.motif)?undefined:k.hue});
  g.fillStyle=lin(g,0,h*.72,0,h,'rgba(0,0,0,0)','rgba(0,0,0,.78)'); g.fillRect(0,h*.72,w,h*.28); logo(g,'pokemon',w*.5,h*.845,w*.52,h*.135); g.globalAlpha=.9; ink(g,k.set,w*.5,h*.948,w*.8,w*.042,'center',700); g.restore(); }
function seaCard(g,k,w,h){ const b=w*.036, u=k.hue; g.fillStyle='#111016'; g.fillRect(0,0,w,h); g.save(); rr(g,b,b,w-2*b,h-2*b,w*.03); g.clip(); scene(g,k,w,h); foilSheen(g,w,h,.34);
  logo(g,'onepiece',w*.5,h*.085,w*.62,h*.075,{edge:'#120c04',blur:w*.03,n:3});
  g.beginPath(); g.moveTo(0,h*.8); g.lineTo(w*.12,h*.785); g.lineTo(w*.88,h*.785); g.lineTo(w,h*.8); g.lineTo(w,h); g.lineTo(0,h); g.fillStyle=lin(g,0,h*.78,0,h,`hsl(${u} 70% 24%)`,`hsl(${u} 80% 8%)`); g.fill(); g.strokeStyle='#e8c566'; g.lineWidth=w*.012; g.stroke(); ink(g,k.name,w*.5,h*.878,w*.82,w*.094,'center'); g.globalAlpha=.92; ink(g,k.set,w*.5,h*.94,w*.8,w*.046,'center',700); g.restore();
  g.strokeStyle='#e8c566'; g.lineWidth=w*.008; rr(g,b,b,w-2*b,h-2*b,w*.03); g.stroke(); }
function spellCard(g,k,w,h){ const u=k.hue; g.fillStyle='#2b2320'; g.fillRect(0,0,w,h); g.save(); rr(g,w*.028,w*.028,w*.944,h-w*.056,w*.02); g.clip(); g.fillStyle=lin(g,0,0,w,h,'#c98f4d','#8f5524','#d9a662','#7a431a'); g.fillRect(0,0,w,h); const r=seeded('grain'); g.strokeStyle='rgba(60,25,5,.13)'; g.lineWidth=w*.004; for(let i=0;i<60;i++){ const y=r()*h; g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(w/2,y+(r()-.5)*h*.05,w,y+(r()-.5)*h*.03); g.stroke(); } g.restore();
  const bev=(x,y,a,b)=>{ g.fillStyle=lin(g,x,y,x+a,y+b,'#ffeec4','#9c6a2c','#ffe3a4','#6b3d12'); g.fillRect(x-w*.012,y-w*.012,a+w*.024,b+w*.024); };
  bev(w*.075,h*.05,w*.85,h*.078); g.fillStyle=lin(g,0,h*.05,0,h*.13,'#e0ad6b','#b9793a'); g.fillRect(w*.075,h*.05,w*.85,h*.078); g.fillStyle='#1c0f05'; g.textAlign='left'; g.textBaseline='alphabetic'; fit(g,k.name,w*.1,h*.105,w*.69,800,w*.072); put3d(g,k.motif,w*.865,h*.089,w*.1,{hue:['flame','bolt','sun','blade'].includes(k.motif)?undefined:u});
  bev(w*.11,h*.165,w*.78,w*.78); g.save(); g.beginPath(); g.rect(w*.11,h*.165,w*.78,w*.78); g.clip(); g.translate(w*.11,h*.165-w*.08); scene(g,k,w*.78,w*.98); g.restore(); g.save(); g.beginPath(); g.rect(w*.11,h*.165,w*.78,w*.78); g.clip(); foilSheen(g,w,h,.32); g.restore();
  bev(w*.075,h*.755,w*.85,h*.18); g.fillStyle='#f0dcb6'; g.fillRect(w*.075,h*.755,w*.85,h*.18); logo(g,'yugioh',w*.5,h*.825,w*.62,h*.105,{sh:0}); g.fillStyle='#2a1708'; g.textAlign='center'; fit(g,k.set,w*.5,h*.92,w*.78,700,w*.045); }

const PHOTO = {}; // card id -> the owner's own photo (whole graded case, or the bare card)
function caseBody(g){ // clear plastic: what is behind shows through the gutter
  const bg=lin(g,0,0,340,560,'rgba(238,244,250,.5)','rgba(150,162,178,.3)','rgba(225,233,242,.42)','rgba(120,132,150,.34)'); g.fillStyle=bg; rr(g,0,0,340,560,13); g.fill();
  g.strokeStyle=lin(g,0,0,340,560,'#fff','rgba(255,255,255,.35)','rgba(255,255,255,.9)','rgba(170,182,198,.6)'); g.lineWidth=2.4; rr(g,1.5,1.5,337,557,12); g.stroke();
  g.lineWidth=1.3; g.strokeStyle='rgba(255,255,255,.75)'; rr(g,8,8,324,544,8); g.stroke(); g.strokeStyle='rgba(18,24,34,.4)'; g.lineWidth=1; rr(g,9.5,9.5,321,541,7); g.stroke();
  g.strokeStyle='rgba(255,255,255,.4)'; g.lineWidth=1; for(let y=130;y<540;y+=5){ g.beginPath(); g.moveTo(2.5,y); g.lineTo(6.5,y); g.moveTo(333.500,y); g.lineTo(337.500,y); g.stroke(); } }
function drawSlab(k,W=340){ // graded case 340:560, card window 5:7
  const H=Math.round(W*560/340), c=cv(W,H), g=c.getContext('2d'), u=W/340, ph=PHOTO[k.id], pw=ph&&(ph.width/ph.height);
  const cover=(im,x,y,w,h)=>{ const s=Math.max(w/im.width,h/im.height), a=w/s, b=h/s; g.drawImage(im,(im.width-a)/2,(im.height-b)/2,a,b,x,y,w,h); };
  g.scale(u,u); g.imageSmoothingQuality='high';
  if(ph&&pw<.66){ rr(g,0,0,340,560,16); g.clip(); cover(ph,0,0,340,560); return c; }
  caseBody(g);
  // label: white, red edge, caps. No certificate number or barcode, because these are not real submissions.
  g.save(); g.shadowColor='rgba(0,0,0,.45)'; g.shadowBlur=5*u; g.shadowOffsetY=1.5*u; g.fillStyle='#c8102e'; rr(g,18,17,304,82,3); g.fill(); g.restore(); g.fillStyle='#fbfbf8'; g.fillRect(23,22,294,72);
  g.fillStyle='#17161a'; g.textBaseline='alphabetic'; g.textAlign='left'; const T=(t,x,y,m,w,s,a='left')=>{ g.textAlign=a; let q=s; const F=()=>`${w} ${q}px "Archivo", Arial, sans-serif`; g.font=F(); while(g.measureText(t).width>m&&q>6){ q-=.5; g.font=F(); } g.fillText(t,x,y); };
  T(k.set.toUpperCase(),30,41,192,600,13.5); T(k.name.toUpperCase(),30,61,192,800,17); T(CATS.find(x=>x.id===k.cat).name.toUpperCase(),30,80,120,600,12);
  T(GRADES[k.grade]||'',309,41,74,700,14,'right'); T(k.grade,309,72,60,900,33,'right'); g.fillStyle='#c8102e'; T('PSA',309,88,60,900,14,'right');
  // card in its well
  const X=30,Y=116,CW=280,ch=392; g.save(); g.fillStyle='rgba(14,18,26,.3)'; rr(g,X-6,Y-6,CW+12,ch+12,9); g.fill(); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=1; g.stroke();
  g.translate(X,Y); g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=9*u; g.shadowOffsetY=3*u; g.fillStyle='#fff'; rr(g,0,0,CW,ch,10); g.fill(); g.shadowColor='transparent'; rr(g,0,0,CW,ch,10); g.clip(); if(ph) cover(ph,0,0,CW,ch); else drawCard(g,k,CW,ch); g.restore();
  // light on the plastic
  g.save(); rr(g,1,1,338,558,12); g.clip(); g.fillStyle=lin(g,0,0,340,470,'rgba(255,255,255,.2)','rgba(255,255,255,.03)','rgba(255,255,255,0)','rgba(255,255,255,0)','rgba(255,255,255,.13)','rgba(255,255,255,0)','rgba(255,255,255,0)'); g.fillRect(0,0,340,560); g.restore();
  return c; }
function drawBack(W=512){ const H=W*560/340, c=cv(W,Math.round(H)), g=c.getContext('2d'); g.scale(W/340,W/340); caseBody(g);
  g.fillStyle='#c8102e'; rr(g,18,17,304,82,3); g.fill(); g.fillStyle='#fbfbf8'; g.fillRect(23,22,294,72); if(IMG.logo){ g.save(); const t=cv(400,118), q=t.getContext('2d'); q.drawImage(IMG.logo,0,0,400,118); q.globalCompositeOperation='source-in'; q.fillStyle='#17161a'; q.fillRect(0,0,400,118); g.drawImage(t,92,35,156,46); g.restore(); }
  g.save(); rr(g,30,116,280,392,10); g.clip(); g.fillStyle='#8e1d20'; g.fillRect(0,0,340,560); rays(g,340,560,170,312,22,'rgba(0,0,0,.16)'); g.fillStyle='#15141a'; g.beginPath(); for(let i=0;i<24;i++){ const a=i*.2618, s=i%2?82:112; g.lineTo(170+Math.cos(a)*s,312+Math.sin(a)*s); } g.fill(); if(IMG.logo) g.drawImage(IMG.logo,82,286,176,52); g.restore(); return c; }
