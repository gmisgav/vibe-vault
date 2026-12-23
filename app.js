{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const usd = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pct = p => p >= .01 ? (p*100).toFixed(1)+'%' : p >= .0001 ? (p*100).toFixed(2)+'%' : '1 in '+Math.round(1/p).toLocaleString('en-US');
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { packs:ico('<path d="M6 3h12v18H6zM6 7h12M10 14l2-3 2 3-2 3z"/>'), market:ico('<path d="M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>'), vault:ico('<rect x="3" y="7" width="12" height="14" rx="2"/><path d="M8 3h11a2 2 0 012 2v12"/>'), rewards:ico('<path d="M4 11h16v10H4zM2.500 7h19v4h-19zM12 7v14M12 7C9 7 7 6 7 4.500S11 2 12 7c1-5 5-4 5-2.500S15 7 12 7"/>'), on:ico('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.500 6a8 8 0 010 12"/>'), off:ico('<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>'), x:ico('<path d="M6 6l12 12M18 6L6 18"/>'), l:ico('<path d="M15 5l-7 7 7 7"/>'), r:ico('<path d="M9 5l7 7-7 7"/>'), star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.400 4.700L18.300 22 12 17.900 5.700 22l1.700-7.700L2 9.600 9 9z"/></svg>' };
const gr = k => /^\d/.test(k.grade) ? 'PSA '+k.grade : k.grade;
const SELL = .9, KEY = 'vibevault-v2', today = () => new Date().toLocaleDateString('en-CA');

// ---------- state: this viewer's browser only ----------
let st = { bal:5000, xp:640, vault:[], ship:[], day:'', streak:0, limit:0, spent:0, spentDay:'', rest:0, fast:false, mute:false, uid:1 };
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
if (!st.vault.length && st.uid === 1) { for (const id of ['pokemon4','onepiece5','basketball4']) st.vault.push({ u:st.uid++, id }); st.vault[0].pin = true; }
st.vault = st.vault.filter(v => CARD[v.id]); st.ship = st.ship.filter(v => CARD[v.id]);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const lvlAt = n => 100 * n * n, level = () => Math.floor(Math.sqrt(st.xp / 100));
let cat = 'all', sel = 0, qty = 1, sort = 'pop', hitMode = 'new', vtab = 'cards', board = 'day', mk = { cat:'all', q:'', s:'hi' }, busy = false, hits = [], thumb = {}, gl = false;
const view = () => PACKS.filter(p => cat === 'all' || p.cat === cat), cur = () => view()[sel];
const packImg = p => `<img data-p="${p.id}" alt="" width="360" height="560" decoding="async" ${thumb[p.id] ? `src="${thumb[p.id]}"` : 'src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'360\' height=\'560\'/%3E"'}>`;
let tT; const toast = m => { const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(tT); tT=setTimeout(()=>t.classList.remove('on'),2200); };
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

function money(to) { const el=$('#bal'), a=st.bal; st.bal=Math.round(to*100)/100; save(); const t0=performance.now(); const f=t=>{ const k=Math.min(1,(t-t0)/500); el.textContent=usd(k<1?Math.round(a+(st.bal-a)*k):st.bal); if(k<1) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(()=>el.textContent=usd(st.bal),600); }
function drawLevel() { const l=level(), a=lvlAt(l), b=lvlAt(l+1), e=$('#lvl'); e.textContent=l; e.style.setProperty('--p',(st.xp-a)/(b-a)*100+'%'); }
function addXp(n) { const a=level(); st.xp+=n; save(); drawLevel(); if (level()>a) { const l=level(); st.bal+=l; money(st.bal); setTimeout(()=>{ toast(`Level ${l}. ${usd(l)} added`); Snd.level(); },900); } }

// ---------- cards & hits ----------
const cardHTML = (k,o={}) => `<${o.tag||'button'} class="card" style="--t:${o.t||'#8d8a96'}" ${o.attr||`data-card="${k.id}"`}>${o.pre||''}<img src="${slab(k)}" alt="" width="480" height="791" loading="lazy" decoding="async"><span class="ti">${esc(k.name)}</span><span>${esc(o.sub||gr(k)+' · '+k.set)}</span><div class="v">${usd(o.price||k.value)}</div>${o.post||''}</${o.tag||'button'}>`;
const hitCard = h => cardHTML(CARD[h.id], { t:TIERS[h.tier].c, sub:`${h.who} · ${PACK[h.pack].name} ${usd(PACK[h.pack].price)}`, attr:`data-pack="${h.pack}"` });
const hitRow = h => { const k=CARD[h.id]; return `<button class="hit" style="--t:${TIERS[h.tier].c}" data-pack="${h.pack}"><img src="${slab(k)}" alt=""><span><b style="color:#fff">${usd(k.value)}</b><span>${esc(k.name)}</span></span></button>`; };
function fakeHit() { for (let i=0;i<400;i++) { const p=PACKS[Math.floor(rnd()*PACKS.length)], o=draw(p); if (o.tier>0) return { id:o.card.id, tier:o.tier, pack:p.id, who:HANDLES[Math.floor(rnd()*HANDLES.length)] }; } }
function drawHits() { const s = hitMode==='top' ? [...hits].sort((a,b)=>CARD[b.id].value-CARD[a.id].value) : hits; $('#hitgrid').innerHTML=s.slice(0,innerWidth<760?8:12).map(hitCard).join(''); }
function pushHit(h) { hits.unshift(h); hits.length=Math.min(hits.length,40); const t=$('#ticker'); t.insertAdjacentHTML('afterbegin',hitRow(h)); t.firstElementChild.classList.add('in'); while (t.children.length>14) t.lastElementChild.remove(); if ($('#over').hidden && !$('#v-packs').hidden) drawHits(); }

// ---------- packs ----------
function drawCats() { $('#cats').innerHTML=[{id:'all',name:'All'},...CATS].map(c=>`<button data-c="${c.id}" class="${c.id===cat?'on':''}" aria-pressed="${c.id===cat}">${LOGO[c.id]?`<img class="l-${LOGO[c.id]}" src="img/l-${LOGO[c.id]}.webp" alt="${c.name}">`:c.name}</button>`).join(''); }
const tiers = p => TIERS.map(t=>({ ...t, p:p.odds.filter(o=>o.tier===t.id).reduce((s,o)=>s+o.p,0) })).filter(t=>t.p).reverse();
const oddsHTML = p => `<div class="tr">${tiers(p).map(t=>`<div style="--t:${t.c}"><b>${pct(t.p)}</b><span>${t.name}</span></div>`).join('')}</div><div class="list" tabindex="0" aria-label="Cards you can win">${p.odds.map(o=>`<button class="od" style="--t:${TIERS[o.tier].c}" data-card="${o.card.id}"><img src="${slab(o.card)}" alt="" width="480" height="791" loading="lazy" decoding="async"><b>${pct(o.p)}</b><span>${usd(o.card.value)}</span><small>${esc(o.card.name)}</small></button>`).join('')}</div>`;
function pick(i, quiet, dragging) { const l=view(); const n=l.length, loop=n>4; sel=loop?(i%n+n)%n:Math.max(0,Math.min(n-1,i)); const p=cur(); document.documentElement.style.setProperty('--c',p.c); document.documentElement.style.setProperty('--d',p.d);
  $('#pname').textContent=p.name; $('#pmeta').textContent=`${CATS.find(c=>c.id===p.cat).name} · ${p.vol} · ${usd(p.min)} to ${usd(p.max)}`;
  if (!dragging) { $('#odds').innerHTML=oddsHTML(p); $('#odds .list').scrollLeft=0; } // rebuilt once, on release
  $('#prev').disabled=!loop&&sel===0; $('#next').disabled=!loop&&sel===n-1; drawBuy(); if (gl) Stage.go(sel); if (!gl||$('.fall')) fallback(); if (!quiet) Snd.swipe(); }
function fallback() { let f=$('.fall'); if (!f) { f=document.createElement('img'); f.className='fall'; $('#stage').append(f); } f.src=thumb[cur().id]||''; }
function drawBuy() { const p=cur(); $('#qn').textContent=qty; $('#qm').disabled=qty<2; $('#qp').disabled=qty>9; $('#rip').textContent=`Rip ${usd(p.price*qty)}`; }
function drawPacks() { const l=[...PACKS]; if (sort!=='pop') l.sort((a,b)=>sort==='lo'?a.price-b.price:b.price-a.price); $('#packgrid').innerHTML=l.map(p=>`<button class="pack" style="--pc:${p.c};--pd:${p.d}" data-pack="${p.id}">${packImg(p)}<i class="peek" aria-hidden="true"></i><div><span><h3>${p.name}</h3><img class="lg l-${LOGO[p.cat]}" src="img/l-${LOGO[p.cat]}.webp" alt="${CATS.find(c=>c.id===p.cat).name}"></span><b>${usd(p.price)}</b></div></button>`).join(''); $$('#packgrid .pack').forEach(b=>FAN?b.addEventListener('pointerenter',()=>{ fanOut(b); }):seen.observe(b)); }
// The pack gives way to the cards inside it: on hover with a mouse, at mid-screen while scrolling with touch.
const FAN=matchMedia('(hover: hover)').matches, fanOut=b=>{ const f=b.querySelector('.peek'); if (!f.children.length) f.innerHTML=peek(PACK[b.dataset.pack]).map((o,i)=>`<span style="--n:${i};--t:${TIERS[o.tier].c}"><img src="${slab(o.card)}" alt=""><em>${usd(o.card.value)}</em></span>`).join(''); };
const seen=new IntersectionObserver(l=>l.forEach(e=>{ if (e.isIntersecting) fanOut(e.target); requestAnimationFrame(()=>e.target.classList.toggle('open',e.isIntersecting)); }),{ rootMargin:'-42% 0px -42% 0px' });
function goPack(id) { cat='all'; drawCats(); const i=PACKS.findIndex(p=>p.id===id); if (gl) Stage.setList(view(),i); if (location.hash!=='#packs') location.hash='packs'; pick(i); scrollTo({ top:0, behavior:'smooth' }); $('#dlg').open && $('#dlg').close(); }

// ---------- dialogs ----------
function dlg(h) { $('#dbody').innerHTML=h; const d=$('#dlg'); if (!d.open) d.showModal(); d.scrollTop=0; }
function insideDlg(p) { const ts=TIERS.map(t=>({ ...t, p:p.odds.filter(o=>o.tier===t.id).reduce((s,o)=>s+o.p,0) })).filter(t=>t.p).reverse();
  dlg(`<h2>${p.name}</h2><p>Average return ${(p.ev*100).toFixed(0)}% of the ${usd(p.price)} price</p><div class="oddbar">${ts.map(t=>`<i style="--t:${t.c};flex:${Math.max(t.p,.012)}"></i>`).join('')}</div><div class="leg">${ts.map(t=>`<span><i style="--t:${t.c}"></i>${t.name} ${pct(t.p)}</span>`).join('')}</div><div class="grid cards">${p.odds.map(o=>cardHTML(o.card,{tag:'div',attr:'',t:TIERS[o.tier].c,sub:pct(o.p)})).join('')}</div>`); }
const DLG = {
  odds:()=>dlg(`<h2>Odds</h2><p>Every pack returns 90% of its price on average. Exact odds for each card are in the pack.</p>${PACKS.map(p=>`<div class="li"><div><b>${p.name}</b><span>${usd(p.min)} to ${usd(p.max)}</span></div><b>${usd(p.price)}</b><button class="btn" data-in="${p.id}">View</button></div>`).join('')}`),
  limits:()=>dlg(`<h2>Play limits</h2><p>Set what you can spend per day, or take a break.</p><div class="row" style="margin:20px 0"><label for="lim">Daily limit $</label><input id="lim" type="number" min="0" step="10" inputmode="numeric" placeholder="No limit" value="${st.limit||''}" style="background:var(--s2);width:150px"><button class="btn w" id="limsave">Save</button></div><p>Spent today: ${usd(st.spentDay===today()?st.spent:0)}</p><div class="row" style="margin-top:20px"><button class="btn" data-rest="1">Break for 24 hours</button><button class="btn" data-rest="7">Break for 7 days</button></div>${st.rest>Date.now()?`<p style="margin-top:16px">On a break until ${new Date(st.rest).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'})}</p>`:''}`),
  help:()=>dlg(`<h2>Help</h2>${[['How do rips work?','Pick a pack, tear it, and one graded card is yours. The result is drawn from the odds shown in the pack.'],['Can I sell a card back?',`Yes, for ${SELL*100}% of its value, straight to your balance.`],['How do I get the card?','Open your vault, choose the card and tap Ship.'],['Is this real money?','No. This prototype uses demo money. Payments, sign-in and shipping still need to be connected.']].map(([q,a],i)=>`<details ${i?'':'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}`),
  photos:()=>dlg(`<h2>Card photos</h2><p>Add photos of your graded cards. Name each file after the card, for example umbreon-vmax.jpg. Photos stay in this browser.</p><label class="drop">Choose photos<input id="pics" type="file" accept="image/*" multiple></label><p id="picmsg">${Object.keys(PHOTO).length} of ${CARDS.length} cards have a photo</p>`),
  wallet:()=>dlg(`<h2>Add demo money</h2><p>No payment is taken.</p><div class="row" style="margin-top:22px">${[50,100,500,2500].map(v=>`<button class="btn w" data-add="${v}" style="flex:1;min-height:60px">${usd(v)}</button>`).join('')}</div>`),
};
function cardDlg(k) { const ps=PACKS.map(p=>({p,o:p.odds.find(o=>o.card===k)})).filter(x=>x.o); dlg(`<h2>${esc(k.name)}</h2><p>${esc(k.set)} · ${gr(k)}</p><div style="display:grid;justify-items:center;gap:16px;margin-top:16px"><img src="${slab(k)}" alt="" width="220"><div class="big">${usd(k.value)}</div><label class="btn lab">${PHOTO[k.id]?'Change photo':'Add real photo'}<input id="pic1" data-k="${k.id}" type="file" accept="image/*"></label></div>${ps.map(({p,o})=>`<div class="li"><div><b>${p.name}</b><span>${pct(o.p)}</span></div><button class="btn w" data-pack="${p.id}">Rip ${usd(p.price)}</button></div>`).join('')}`); }

// ---------- the owner's card photos, kept in this browser (IndexedDB) ----------
const db=()=>new Promise((r,j)=>{ const q=indexedDB.open('vibevault2',1); q.onupgradeneeded=()=>q.result.createObjectStore('photos'); q.onsuccess=()=>r(q.result); q.onerror=()=>j(q.error); });
async function loadPhotos() { try { const s=(await db()).transaction('photos').objectStore('photos'), ks=await new Promise(r=>{ const q=s.getAllKeys(); q.onsuccess=()=>r(q.result); }), vs=await new Promise(r=>{ const q=s.getAll(); q.onsuccess=()=>r(q.result); }); for (let i=0;i<ks.length;i++) try { PHOTO[ks[i]]=await createImageBitmap(vs[i]); } catch {} } catch {} }
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
async function addPhotos(files,only) { let n=0; const miss=[]; for (const f of files) { const b=norm(f.name.replace(/\.[^.]+$/,'')), k=only?CARD[only]:CARDS.filter(k=>b.includes(norm(k.name))).sort((x,y)=>(b.includes(norm(y.set))-b.includes(norm(x.set)))||y.name.length-x.name.length)[0]; if (!k) { miss.push(f.name); continue; }
    try { const im=await createImageBitmap(f), s=Math.min(1,1100/im.height), c=cv(Math.round(im.width*s),Math.round(im.height*s)); c.getContext('2d').drawImage(im,0,0,c.width,c.height); const bl=await new Promise(r=>c.toBlob(r,'image/webp',.9)); PHOTO[k.id]=c; delete slabURL[k.id]; n++; try { (await db()).transaction('photos','readwrite').objectStore('photos').put(bl,k.id); } catch {} } catch { miss.push(f.name); } }
  if (n) { $('#ticker').innerHTML=hits.slice(0,12).map(hitRow).join(''); pick(sel,true); route0(); } toast(n?`${n} photo${n>1?'s':''} added`:'No card matched'); return miss; }
const put=(p,u)=>{ thumb[p.id]=u; $$(`img[data-p="${p.id}"]`).forEach(i=>i.src=u); if (!gl&&cur().id===p.id) fallback(); };

// ---------- market / vault / rewards ----------
const chips = (on,key) => `<div class="chips scroll">${[{id:'all',name:'All'},...CATS].map(c=>`<button data-${key}="${c.id}" class="${on===c.id?'on':''}">${c.name}</button>`).join('')}</div>`;
function marketGrid() { let l=CARDS.filter(k=>(mk.cat==='all'||k.cat===mk.cat)&&(k.name+' '+k.set).toLowerCase().includes(mk.q.toLowerCase())); l.sort((a,b)=>mk.s==='hi'?b.value-a.value:a.value-b.value); $('#mgrid').innerHTML=l.map(k=>cardHTML(k,{tag:'div',attr:'',post:`<button class="btn w" data-buy="${k.id}" style="width:100%;margin-top:12px">Buy</button>`})).join('')||'<p>No cards match.</p>'; }
function market() { $('#v-market').innerHTML=`<div class="band"><div class="hd"><h1 class="big">Market</h1><div class="row"><input id="mq" type="search" placeholder="Search cards" aria-label="Search cards" value="${esc(mk.q)}"><select id="ms" aria-label="Sort"><option value="hi">Highest</option><option value="lo" ${mk.s==='lo'?'selected':''}>Lowest</option></select></div></div>${chips(mk.cat,'mc')}<div class="grid cards" id="mgrid"></div></div>`; marketGrid(); }
function vault() { const V=st.vault, tot=V.reduce((s,v)=>s+CARD[v.id].value,0), list=vtab==='show'?V.filter(v=>v.pin):V;
  let body; if (vtab==='ship') body=st.ship.length?st.ship.map(s=>`<div class="li"><img src="${slab(CARD[s.id])}" alt=""><div><b>${esc(CARD[s.id].name)}</b><span>${esc(s.on)}</span></div><b>Packing</b></div>`).join(''):`<div class="empty"><h3>Nothing on the way</h3><button class="btn w" data-vt="cards">Choose a card</button></div>`;
  else body=list.length?`<div class="grid cards">${[...list].reverse().map(v=>cardHTML(CARD[v.id],{tag:'div',attr:'',t:v.pin?'#ffc23d':0,pre:`<button class="pin ${v.pin?'on':''}" data-pin="${v.u}" aria-label="Pin to showcase">${I.star}</button>`,post:vtab==='show'?'':`<div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:12px"><button class="btn w" style="flex:1;padding:0 6px" data-sell="${v.u}">${usd(Math.round(CARD[v.id].value*SELL*100)/100)}</button><button class="btn" style="flex:1;padding:0 6px" data-ship="${v.u}">Ship</button></div>`})).join('')}</div>`:`<div class="empty">${packImg(PACKS[0])}<h3>${vtab==='show'?'Pin cards with the star':'Your vault is empty'}</h3><a class="btn w" style="display:grid;place-items:center" href="#packs">Rip a pack</a></div>`;
  $('#v-vault').innerHTML=`<div class="band"><div class="hd"><div><h1 class="big">${usd(tot)}</h1><p style="color:var(--mut);margin-top:6px">${V.length} cards in your vault</p></div><div class="seg">${[['cards','Cards'],['show','Showcase'],['ship','Shipping']].map(([k,n])=>`<button data-vt="${k}" class="${vtab===k?'on':''}">${n}</button>`).join('')}</div></div>${body}</div>`; }
function rewards() { const l=level(), a=lvlAt(l), b=lvlAt(l+1), done=st.day===today(), sk=st.streak%7||(done&&st.streak?7:0), r=seeded(board+today());
  const mult={day:1,week:6,all:60}[board], rows=HANDLES.slice(0,9).map(h=>({h,x:Math.round((300+r()*2600)*mult)})); rows.push({h:'You',x:board==='all'?st.xp:st.spentDay===today()?st.spent*10:0,me:1}); rows.sort((x,y)=>y.x-x.x);
  $('#v-rewards').innerHTML=`<div class="band"><div class="daily"><div><h1 class="big">Free pack</h1><p>${done?'Next one tomorrow':'One every day'}</p><div class="days" aria-label="${sk} day streak">${Array.from({length:7},(_,i)=>`<i class="${i<sk?'on':''}"></i>`).join('')}</div><button class="btn w" id="free" ${done?'disabled':''} style="min-height:54px;padding:0 28px">${done?'Opened':'Open'}</button></div>${packImg(PACK.spark)}</div></div>
  <div class="band"><div class="hd"><h2>Level ${l}</h2><b>${st.xp.toLocaleString('en-US')} / ${b.toLocaleString('en-US')} XP</b></div><div class="bar" style="margin-bottom:16px"><i style="width:${(st.xp-a)/(b-a)*100}%"></i></div><div class="path scroll" tabindex="0" aria-label="Levels">${Array.from({length:18},(_,i)=>i+1).map(n=>`<div class="${n<l?'done':n===l?'now':''}"><b>${n}</b>${n===18?'Personal host':usd(n)+' credit'}</div>`).join('')}</div></div>
  <div class="band"><div class="hd"><h2>Leaderboard</h2><div class="seg">${[['day','Today'],['week','Week'],['all','All time']].map(([k,n])=>`<button data-b="${k}" class="${board===k?'on':''}">${n}</button>`).join('')}</div></div><ol>${rows.map((x,i)=>`<li class="${x.me?'me':''}"><b>${i+1}</b><span>${esc(x.h)}</span><b>${x.x.toLocaleString('en-US')} XP</b></li>`).join('')}</ol><p class="note">Sample players.</p></div>`; }
const VIEWS = { packs:()=>{}, market, vault, rewards };
function route() { const v=VIEWS[location.hash.slice(1)]?location.hash.slice(1):'packs'; for (const k in VIEWS) $('#v-'+k).hidden=k!==v; $$('#nav a').forEach(a=>{ const on=a.hash==='#'+v; a.classList.toggle('on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); }); VIEWS[v](); if (v==='packs') drawHits(); if (gl) Stage.see(v==='packs'); scrollTo(0,0); }

// ---------- opening ----------
let rip=null; const wait=ms=>new Promise(r=>setTimeout(r,ms));
function buyRip(p,n,free) {
  Snd.init(); if (busy) return;
  if (st.rest>Date.now()) return DLG.limits();
  const cost=free?0:p.price*n; if (st.spentDay!==today()) { st.spentDay=today(); st.spent=0; }
  if (st.limit && st.spent+cost>st.limit) { toast('Daily limit reached'); return DLG.limits(); }
  if (cost>st.bal) { DLG.wallet(); return toast('Not enough balance'); }
  st.spent+=cost; const pulls=Array.from({length:n},()=>draw(p));
  pulls.forEach(o=>getImg(slab(o.card)).catch(()=>{}));
  // Cards are saved to the vault right away, so closing mid-rip never loses one.
  rip={ p, n, free, i:0, pulls:pulls.map(o=>({ ...o, u:st.uid++ })) }; rip.pulls.forEach(o=>st.vault.push({ u:o.u, id:o.card.id }));
  money(st.bal-cost); addXp(cost*10||50); busy=true;
  document.documentElement.style.setProperty('--c',p.c); document.documentElement.style.setProperty('--d',p.d);
  const o=$('#over'); o.hidden=false; document.body.style.overflow='hidden'; $('#osum').hidden=true; if (gl) Stage.enter($('#ostage')); o.tabIndex=-1; o.focus({preventScroll:true}); nextPack();
}
function nextPack() { const o=$('#over'), x=rip.pulls[rip.i]; o.classList.remove('rev'); o.style.setProperty('--t',TIERS[x.tier].c); $('#res').classList.remove('on'); $('#ocount').textContent=rip.n>1?`${rip.i+1} / ${rip.n}`:''; rip.state='sealed'; Snd.lift();
  if (!gl) { rip.state='x'; return showRes(); }
  Stage.point(0,0); Stage.load(rip.p,x); $('#hint').style.top=Stage.tearLine()+'px'; $('#hint').classList.toggle('off',st.fast); $('#otear').classList.toggle('off',st.fast); if (st.fast) { const me=rip,i=rip.i; setTimeout(()=>rip===me&&rip.i===i&&tearNow(),380); } }
async function tearNow() { if (!rip||rip.state!=='sealed') return; rip.state='auto'; const d=st.fast?.22:.42; Snd.tear(.9); await Stage.auto(d*(1-Stage.t)+.05); if (rip) opened(); }
async function opened() { const me=rip, i=me.i, x=me.pulls[i], f=st.fast, live=()=>rip===me&&me.i===i&&me.state==='open'; me.state='open'; $('#hint').classList.add('off'); $('#otear').classList.add('off'); Snd.pop(); buzz(25);
  await Stage.release(f); if (!live()) return;
  const d=f?.12:[.35,.6,1.15,1.9][x.tier]; if (!f) Snd.riser(d,x.tier); await Stage.suspense(d); await Stage.cardReady; if (!live()) return;
  buildRes(); Snd.flip(); await Stage.flip(f); if (!live()) return; $('#over').classList.add('rev'); $('#flash').classList.remove('go'); void $('#flash').offsetWidth; if (x.tier) $('#flash').classList.add('go'); Snd.reveal(x.tier); buzz([[12],[30],[40,40,60],[60,40,60,40,200]][x.tier]); if (x.tier>2) Stage.rain();
  await wait(f?120:x.tier>1?650:280); if (live()) showRes(); }
function fitCard() { if (gl) Stage.fit($('.otop').getBoundingClientRect().bottom+12,$('#res').offsetHeight-14); }
addEventListener('resize',()=>{ if (rip&&$('#res').classList.contains('on')) setTimeout(fitCard,60); });
function buildRes() { const x=rip.pulls[rip.i], k=x.card, more=rip.i<rip.n-1, v=Math.round(k.value*SELL*100)/100;
  $('#res').innerHTML=`<div class="tier">${TIERS[x.tier].name}</div><div class="big" id="rv">${usd(k.value)}</div><div><b>${esc(k.name)}</b><br><span style="color:var(--mut)">${esc(k.set)} · ${gr(k)}</span></div><div class="row"><button class="btn" id="rsell">Sell ${usd(v)}</button><button class="btn w" id="rkeep">${more?'Keep, next':'Keep'}</button></div>${more?'<button class="btn again" id="rall">Open all</button>':rip.n===1&&!rip.free?`<button class="btn again h" id="ragain">Rip again ${usd(rip.p.price)}</button>`:''}`;
  fitCard(); }
function showRes() { if (!gl) buildRes(); const x=rip.pulls[rip.i], k=x.card; rip.state='done';
  $('#res').classList.add('on'); const t0=performance.now(), d=[250,500,900,1500][x.tier], el=$('#rv'), f=t=>{ if(!el.isConnected) return; const q=Math.min(1,(t-t0)/d); el.textContent=usd(q<1?Math.round(k.value*(1-(1-q)**3)):k.value); if(q<1) requestAnimationFrame(f); }; if (x.tier) requestAnimationFrame(f);
  if (x.tier&&!rip.free) pushHit({ id:k.id, tier:x.tier, pack:rip.p.id, who:'You' }); }
function sellU(u) { const i=st.vault.findIndex(v=>v.u===u); if (i<0) return 0; const v=Math.round(CARD[st.vault[i].id].value*SELL*100)/100; st.vault.splice(i,1); money(st.bal+v); return v; }
async function after(sell) { if (!rip||rip.state!=='done') return; rip.state='leave'; const me=rip, x=me.pulls[me.i]; if (sell) { const v=sellU(x.u); x.sold=true; Snd.coins(); toast('+'+usd(v)); } else Snd.keep(); $('#res').classList.remove('on'); if (gl) await Stage.leave(sell); if (rip!==me) return; if (++me.i<me.n) nextPack(); else if (me.n>1) summary(); else closeRip(); }
function summary() { const r=rip; r.i=r.n; r.state='sum'; $('#ocount').textContent=''; const best=Math.max(...r.pulls.map(p=>p.tier)); Snd.reveal(best); const left=r.pulls.filter(p=>!p.sold), tot=left.reduce((s,p)=>s+p.card.value,0); const e=$('#osum'); e.hidden=false; e.innerHTML=`<div class="grid cards">${[...r.pulls].sort((a,b)=>b.card.value-a.card.value).map(p=>cardHTML(p.card,{tag:'div',attr:'',t:TIERS[p.tier].c,sub:p.sold?'Sold':p.card.set})).join('')}</div>`; $('#hint').classList.add('off'); $('#otear').classList.add('off');
  $('#res').innerHTML=`<div class="big">${usd(tot)}</div><div class="row">${left.length?`<button class="btn" id="sellall">Sell all ${usd(Math.round(tot*SELL*100)/100)}</button>`:''}<button class="btn w" id="done">${left.length?'Keep all':'Done'}</button></div>`; $('#res').classList.add('on'); }
function closeRip() { rip=null; busy=false; Snd.tear(0); $('#res').classList.remove('on'); $('#over').hidden=true; document.body.style.overflow=''; if (gl) Stage.exit($('#stage')); pick(sel,true); route0(); }
const route0 = () => { const y=scrollY; route(); scrollTo(0,y); };

// tear gesture: the strip follows the finger, sound follows its speed
const ov=$('#ostage'); let dn=null;
ov.addEventListener('pointerdown',e=>{ if (!rip) return; Snd.init(); ov.setPointerCapture(e.pointerId); dn={ x:e.clientX, y:e.clientY, t:performance.now(), t0:Stage.t, lx:e.clientX, lt:performance.now(), m:0 }; });
ov.addEventListener('pointermove',e=>{ if (!rip||!gl) return; Stage.point(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight*2-1)); if (!dn||rip.state!=='sealed') return; const n=performance.now(), dx=Math.abs(e.clientX-dn.x); dn.m=Math.max(dn.m,dx); $('#hint').classList.add('off'); const before=Stage.t; Stage.setT(dn.t0+dx/Math.min(innerWidth*.62,380)); const v=Math.abs(e.clientX-dn.lx)/Math.max(1,n-dn.lt); if (Stage.t>before) { Snd.tear(.25+v*.5); if (Math.floor(Stage.t*12)>Math.floor(before*12)) buzz(6); } dn.lx=e.clientX; dn.lt=n; clearTimeout(dn.q); dn.q=setTimeout(()=>Snd.tear(0),70); if (Stage.t>=.97) { rip.state='auto'; dn=null; Stage.setT(1); opened(); } });
const up=()=>{ if (!dn||!rip) return; const d=dn; dn=null; Snd.tear(0); if (rip.state==='sealed'&&(d.m<8||Stage.t>.5)) tearNow(); };
ov.addEventListener('pointerup',up); ov.addEventListener('pointercancel',up);

// hero: swipe between packs, tilt with the pointer, tap to rip
const sg=$('#stage'); let hd=null;
sg.addEventListener('pointerdown',e=>{ if (hd||e.button||e.target.closest('.ar')) return; const moving=gl&&Stage.moving; hd={ id:e.pointerId, x:e.clientX, m:0, moving, sel, p0:gl?Stage.grab():0, tr:[[e.timeStamp,e.clientX]] }; sg.setPointerCapture(e.pointerId); sg.classList.add('held'); });
sg.addEventListener('pointermove',e=>{ const r=sg.getBoundingClientRect(); if (gl) Stage.point((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)); if (!hd||e.pointerId!==hd.id) return;
  const dx=e.clientX-hd.x; hd.m=Math.max(hd.m,Math.abs(dx)); hd.tr.push([e.timeStamp,e.clientX]); while (hd.tr.length>2&&e.timeStamp-hd.tr[0][0]>90) hd.tr.shift(); if (!gl) return;
  const n=view().length, i=Stage.drag(hd.p0-dx/Stage.packPx), k=n>4?(i%n+n)%n:Math.max(0,Math.min(n-1,i)); if (k!==sel) { pick(k,true,true); buzz(4); } });
function letGo(e) { if (!hd||e.pointerId!==hd.id) return; const h=hd; hd=null; sg.classList.remove('held'); const dx=e.clientX-h.x;
  if (!gl) { if (e.type==='pointerup') { if (Math.abs(dx)>36) pick(sel-Math.sign(dx)); else if (h.m<8) buyRip(cur(),qty); } return; }
  const [t0,x0]=h.tr[0], [t1,x1]=h.tr[h.tr.length-1], v=e.type==='pointerup'&&h.m>=8&&e.timeStamp-t1<70&&t1>t0?-(x1-x0)/(t1-t0)*1000/Stage.packPx:0;
  const i=Stage.drop(v); if (h.m<8&&e.type==='pointerup'&&!h.moving) { const r=sg.getBoundingClientRect(), q=(e.clientX-r.left)/r.width; return q<.3?pick(sel-1):q>.7?pick(sel+1):buyRip(cur(),qty); }
  pick(i,true); if (sel!==h.sel) Snd.swipe(); }
sg.addEventListener('pointerup',letGo); sg.addEventListener('pointercancel',letGo); sg.addEventListener('pointerleave',()=>{ if (gl) Stage.point(0,0); });

// ---------- events ----------
document.addEventListener('pointerdown',()=>Snd.init(),{ once:true });
document.addEventListener('click',e=>{ const b=e.target.closest('button,a'); if (!b) return; const d=b.dataset; Snd.init(); if (!['rip','otear','prev','next'].includes(b.id)) Snd.tap();
  if (d.c) { cat=d.c; sel=0; drawCats(); if (gl) Stage.setList(view(),0); pick(0); $('#cats .on')?.scrollIntoView({ inline:'center', block:'nearest', behavior:'smooth' }); }
  else if (d.pack) b.classList.contains('pack')?buyRip(PACK[d.pack],1):goPack(d.pack); else if (d.in) insideDlg(PACK[d.in]); else if (d.d) DLG[d.d](); else if (d.card) cardDlg(CARD[d.card]);
  else if (d.h) { hitMode=d.h; $$('[data-h]').forEach(x=>x.classList.toggle('on',x===b)); drawHits(); }
  else if (d.s) { sort=d.s; $$('[data-s]').forEach(x=>x.classList.toggle('on',x===b)); drawPacks(); }
  else if (d.mc) { mk.cat=d.mc; market(); } else if (d.vt) { vtab=d.vt; vault(); } else if (d.b) { board=d.b; const y=scrollY; rewards(); scrollTo(0,y); }
  else if (d.buy) { const k=CARD[d.buy]; dlg(`<h2>Buy ${esc(k.name)}?</h2><p>${esc(k.set)} · ${gr(k)}</p><div style="display:grid;justify-items:center;gap:16px;margin:16px 0"><img src="${slab(k)}" alt="" width="200"><div class="big">${usd(k.value)}</div></div><button class="cta" style="width:100%" data-ok="${k.id}">Buy with demo money</button>`); }
  else if (d.ok) { const k=CARD[d.ok]; if (k.value>st.bal) { DLG.wallet(); return toast('Not enough balance'); } st.vault.push({ u:st.uid++, id:k.id }); money(st.bal-k.value); $('#dlg').close(); Snd.keep(); toast('Added to your vault'); }
  else if (d.pin) { const v=st.vault.find(v=>v.u===+d.pin); v.pin=!v.pin; save(); vault(); }
  else if (d.sell) { const v=sellU(+d.sell); Snd.coins(); toast('Sold for '+usd(v)); vault(); }
  else if (d.ship) { const i=st.vault.findIndex(v=>v.u===+d.ship), [v]=st.vault.splice(i,1); st.ship.unshift({ id:v.id, on:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}) }); save(); Snd.keep(); toast('Moved to shipping'); vault(); }
  else if (d.add) { money(st.bal+ +d.add); Snd.coins(); $('#dlg').close(); }
  else if (d.rest) { st.rest=Math.max(st.rest,Date.now()+d.rest*864e5); save(); DLG.limits(); }
  else ({ mute(){ st.mute=!st.mute; Snd.set(!st.mute); save(); mute(); }, wallet:DLG.wallet, dx(){ $('#dlg').close(); }, prev(){ pick(sel-1); }, next(){ pick(sel+1); }, qm(){ qty=Math.max(1,qty-1); drawBuy(); }, qp(){ qty=Math.min(10,qty+1); drawBuy(); }, rip(){ buyRip(cur(),qty); }, otear:tearNow, oclose:closeRip, ofast(){ st.fast=!st.fast; save(); b.classList.toggle('on',st.fast); if (st.fast&&rip?.state==='sealed') tearNow(); }, rsell(){ after(true); }, rkeep(){ after(false); }, rall(){ $('#res').classList.remove('on'); summary(); }, done:closeRip, sellall(){ let t=0; rip.pulls.forEach(p=>t+=sellU(p.u)); Snd.coins(); toast('+'+usd(t)); closeRip(); }, async ragain(){ const p=rip.p; if (st.bal<p.price) { closeRip(); return DLG.wallet(); } $('#res').classList.remove('on'); if (gl) await Stage.leave(false); busy=false; rip=null; buyRip(p,1); if (!rip) closeRip(); }, free(){ if (st.day===today()) return; const y=new Date(); y.setDate(y.getDate()-1); st.streak=st.day===y.toLocaleDateString('en-CA')?st.streak+1:1; buyRip(PACK.spark,1,true); if (rip) { st.day=today(); save(); } }, limsave(){ st.limit=Math.max(0,+$('#lim').value||0); save(); $('#dlg').close(); toast(st.limit?`Limit set to ${usd(st.limit)} a day`:'Limit removed'); } })[b.id]?.();
});
document.addEventListener('input',e=>{ if (e.target.id==='mq') { mk.q=e.target.value; marketGrid(); } if (e.target.id==='ms') { mk.s=e.target.value; marketGrid(); } });
$('#dlg').addEventListener('click',e=>{ if (e.target.id==='dlg') e.target.close(); });
document.addEventListener('keydown',e=>{ if (rip) { if (e.key==='Escape') closeRip(); if ((e.key===' '||e.key==='Enter')&&rip.state==='sealed'&&!e.target.closest('button')) { e.preventDefault(); tearNow(); } if (e.key==='Tab') { const f=[...$('#over').querySelectorAll('button')].filter(b=>b.offsetParent&&!b.classList.contains('off')); const i=f.indexOf(document.activeElement); e.preventDefault(); f[(i+(e.shiftKey?-1:1)+f.length)%f.length]?.focus(); } return; } if ($('#dlg').open||$('#v-packs').hidden||e.target.closest('input,select')) return; if (e.key==='ArrowLeft') pick(sel-1); if (e.key==='ArrowRight') pick(sel+1); });
document.addEventListener('change',async e=>{ const t=e.target; if (t.id==='pic1') { const k=CARD[t.dataset.k]; await addPhotos(t.files,k.id); cardDlg(k); } if (t.id==='pics') { const m=await addPhotos(t.files); if ($('#picmsg')) $('#picmsg').textContent=m.length?'No match for: '+m.join(', '):`${Object.keys(PHOTO).length} of ${CARDS.length} cards have a photo`; } });
addEventListener('hashchange',route);
function mute() { $('#mute').innerHTML=st.mute?I.off:I.on; $('#mute').setAttribute('aria-pressed',!st.mute); }

// ---------- boot ----------
async function boot() {
  $('#nav').innerHTML=['packs','market','vault','rewards'].map(k=>`<a href="#${k}">${I[k]}<span>${k[0].toUpperCase()+k.slice(1)}</span></a>`).join('');
  $('#prev').innerHTML=I.l; $('#next').innerHTML=I.r; $('#oclose').innerHTML=$('#dx').innerHTML=I.x; $('#ofast').classList.toggle('on',st.fast); Snd.set(!st.mute); mute(); $('#bal').textContent=usd(st.bal); drawLevel(); drawCats();
  await loadPhotos(); PACKS.forEach(p=>thumb[p.id]=`pre/t-${p.id}.webp`);
  for (let i=0;i<16;i++) hits.push(fakeHit());
  $('#ticker').innerHTML=hits.slice(0,12).map(hitRow).join(''); drawPacks(); pick(0,true); route();
  // The page is usable now with a still pack; 3D takes over once its textures are in.
  await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
  try { Stage.init($('#gl')); gl=true; Stage.mount($('#stage')); Stage.setList(view(),sel); new IntersectionObserver(([e])=>Stage.see(e.isIntersecting)).observe($('#stage')); await Stage.heroReady(); Stage.start(); $('.fall')?.remove(); } catch (err) { gl=false; console.warn('3D off:',err); }
  if (gl) (window.requestIdleCallback||(f=>setTimeout(f,600)))(async()=>{ Stage.warm(); if (navigator.connection?.saveData) return; for (const p of PACKS) { while (busy) await wait(400); await printOf(p); } });
  const live=()=>{ if (!document.hidden) pushHit(fakeHit()); setTimeout(live,3500+Math.random()*4500); }; setTimeout(live,3000);
}
boot();
}
