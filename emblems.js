// Original pack emblems: a foil medallion with a bold line-drawn crest. Box is about ±100, y down.
const EMBLEM = (() => {
  const P = s => new Path2D(s);
  const mir = (g, f) => { f(1); g.save(); g.scale(-1, 1); f(-1); g.restore(); };
  // k: { fill(path, tone), line(path, w), tube(path, w, tone) }
  const art = {
    ember(k) { // crested drake
      k.fill('M-60 118C-72 66-60 34-40 10C-64 4-84-18-90-48C-70-34-54-30-38-32C-58-54-56-82-38-104C-32-80-20-64-2-60C4-80 20-94 42-98C32-80 32-66 38-54C62-46 84-26 96-4C98 6 92 14 80 15L44 18C36 22 36 29 43 32L66 34C60 50 42 56 24 52C18 72 28 96 44 118Z');
      k.fill('M30-30C40-34 52-28 56-18C46-14 34-18 30-30Z', 'ink'); k.line('M-22 24C-18 48-20 78-10 110M-2 40C2 62 4 84 14 108', 6); k.fill('M78-6L88-1L79 3Z', 'ink');
    },
    spark(k, g) { // horned owl
      k.fill('M0-62C-22-62-34-72-62-98C-64-76-70-62-72-40C-86 10-74 74-34 100C-16 110 16 110 34 100C74 74 86 10 72-40C70-62 64-76 62-98C34-72 22-62 0-62Z');
      mir(g, () => { k.fill('M31-52a25 25 0 1 0 .1 0Z', 'light'); k.fill('M29-38a11 11 0 1 0 .1 0Z', 'ink'); k.line('M71-10C52 14 50 56 40 94', 6); k.fill('M12 100L18 118L26 98Z', 'mid'); });
      k.fill('M-10-10L10-10L0 12Z', 'light'); k.fill('M12 22L-20 58L-3 58L-12 90L22 50L4 50Z', 'light');
    },
    midnight(k) { // howling wolf and moon
      k.fill('M52-78a40 40 0 1 1-46 46a34 34 0 0 0 46-46Z', 'light');
      k.fill('M-78 118C-84 62-72 18-46-10L-72-50C-52-48-34-42-20-32C-10-58 2-84 14-108C24-110 28-102 26-92L20-70L34-68C32-46 22-20 6 0C10 20 24 34 18 50L30 62C24 84 30 100 44 118Z');
      k.line('M-46-10C-38-14-30-16-22-14M-30 30L-14 44L-30 54L-10 72L-26 84L-6 106', 6); k.fill('M-6-34L6-42L2-28Z', 'ink');
    },
    inferno(k, g) { // firebird
      mir(g, () => k.fill('M4-34C34-38 66-66 82-108C104-66 104-26 84 4L88-24L66 24L66-2L46 38L44 14L22 46L4 40Z'));
      k.fill('M-20-22C-20-58-14-74-2-86C-6-98-12-104-20-110C0-110 14-102 18-86L40-78L18-68C20-50 22-40 20-22C24 10 18 34 12 50C22 74 30 90 48 112C26 110 10 100 0 86C-10 100-26 110-48 112C-30 90-22 74-12 50C-18 34-24 10-20-22Z', 'light');
      k.fill('M4-84a5 5 0 1 0 .1 0Z', 'ink'); k.line('M-10-8Q0 2 10-8M-10 12Q0 22 10 12', 5);
    },
    tide(k) { // tall ship
      k.line('M-44-70L-44 40M4-104L4 40M50-62L50 40', 8);
      k.fill('M-40-62C-14-52-12-14-30 22C-52 26-70 24-84 18C-60-6-52-34-40-62Z'); k.fill('M8-92C42-78 46-14 28 24C4 30-14 28-26 22C0-10 6-50 8-92Z', 'light'); k.fill('M54-54C80-44 86-6 76 22C60 28 46 28 34 22C52 0 56-26 54-54Z');
      k.fill('M4-108L34-100L4-90Z', 'mid'); k.fill('M-92 40L96 36L70 82C30 92-34 92-66 82Z', 'mid'); k.line('M-80 56L82 53', 5);
      k.fill('M-108 82Q-88 66-68 82T-28 82T12 82T52 82T108 78L84 114L-84 114Z', 'light');
    },
    corsair(k, g) { // kraken
      mir(g, () => { k.tube('M16 34C22 70 6 90 14 108C26 116 36 106 30 98', 13); k.tube('M30 28C50 56 34 82 58 90C76 92 78 72 64 72', 13); k.tube('M40 14C68 28 66 54 88 50C104 44 98 24 86 30', 13); });
      k.fill('M0-108C-46-108-62-70-54-34C-50-14-58 8-46 26C-32 44-14 32 0 40C14 32 32 44 46 26C58 8 50-14 54-34C62-70 46-108 0-108Z');
      mir(g, () => { k.fill('M10-14C18-28 34-30 42-22C36-8 22-4 10-14Z', 'light'); k.fill('M27-20a5 6 0 1 0 .1 0Z', 'ink'); }); k.line('M-22-78Q0-90 22-78M-12-62Q0-68 12-62', 5);
    },
    relic(k, g) { // sun scarab
      k.fill('M0-112a25 25 0 1 0 .1 0Z', 'light'); mir(g, () => { k.tube('M34-24C58-34 62-56 46-72', 9); k.tube('M50 14C74 10 84-4 92-20', 9); k.tube('M46 54C66 60 72 78 66 98', 9); });
      k.fill('M-30-32C-28-58-16-66 0-66C16-66 28-58 30-32Z', 'mid'); k.fill('M0-34C-46-34-60 0-56 36C-52 74-26 104 0 110C26 104 52 74 56 36C60 0 46-34 0-34Z'); k.line('M-53-2Q0 18 53-2M0 8L0 106', 7); mir(g, () => k.line('M18 24Q34 50 20 82', 5));
    },
    duel(k, g) { // plumed knight's helm
      k.fill('M-6-66C-14-96 12-116 44-108C78-100 96-68 90-22C80-46 60-58 36-60Z', 'light'); k.fill('M0-78C-46-78-66-44-66-4C-66 30-58 62-44 84L0 112L44 84C58 62 66 30 66-4C66-44 46-78 0-78Z');
      k.fill('M-54-10L-8-2L-8 86L8 86L8-2L54-10L50 8L18 16L18 20L-18 20L-18 16L-50 8Z', 'ink'); k.line('M0-78L0-8', 7); mir(g, () => { k.fill('M30 40a4 4 0 1 0 .1 0Z', 'ink'); k.fill('M30 56a4 4 0 1 0 .1 0Z', 'ink'); k.line('M58-32Q34-44 8-42', 5); });
    },
    tipoff(k) { // ball over the rim
      k.fill('M0-108a50 50 0 1 0 .1 0Z', 'light'); k.line('M0-108L0-8M-50-58L50-58M-36-93Q-8-58-36-23M36-93Q8-58 36-23', 6);
      k.line('M-58 12L-32 104L32 104L58 12M-30 14L4 104M30 14L-4 104M-52 40L14 104M52 40L-14 104M-46 62L46 62', 6); k.tube('M-74 8Q0 28 74 8', 13, 'mid');
    },
    clutch(k) { // crowned ball
      k.fill('M0-28a68 68 0 1 0 .1 0Z'); k.line('M0-28L0 108M-68 40L68 40M-49-7Q-10 40-49 87M49-7Q10 40 49 87', 7); k.fill('M-58-28L-72-92L-34-64L0-110L34-64L72-92L58-28Q0-46-58-28Z', 'light'); k.line('M-54-42Q0-60 54-42', 5);
    },
    gridiron(k) { // helmet
      k.tube('M34 34L96 30Q100 58 78 82L30 76M58 34L62 80', 9, 'light'); k.fill('M-92 6C-94-54-50-94 6-92C56-90 90-54 92-8L36-4C26 0 24 10 28 22L36 70C10 88-22 84-38 62C-68 60-90 42-92 6Z'); k.fill('M-2 14a15 15 0 1 0 .1 0Z', 'ink'); k.fill('M-46-74C-18-92 26-92 52-74L44-58C20-72-14-72-36-58Z', 'light');
    },
    blitz(k, g) { // winged football
      mir(g, () => k.fill('M22-10C52-26 86-34 114-68C116-44 110-26 98-12L108-14C102 6 92 16 80 22L88 24C74 44 48 44 22 32Z', 'light'));
      k.fill('M0-104C42-70 52-26 52 6C52 40 40 78 0 110C-40 78-52 40-52 6C-52-26-42-70 0-104Z'); k.line('M-38-52Q0-38 38-52M-38 62Q0 48 38 62M0-26L0 38M-13-16L13-16M-13 0L13 0M-13 14L13 14M-13 29L13 29', 7);
    },
    diamond(k, g) { // crossed bats
      for (const s of [1, -1]) { g.save(); g.rotate(s * .68); k.fill('M-15-116C-8-124 8-124 15-116C20-70 14-30 7 20L7 96L13 100L13 110L-13 110L-13 100L-7 96L-7 20C-14-30-20-70-15-116Z', s > 0 ? 'base' : 'mid'); k.line('M-7 58L7 64M-7 74L7 80', 4); g.restore(); }
      k.fill('M0-44a44 44 0 1 0 .1 0Z', 'light'); k.line('M-30-32Q-4 0-30 32M30-32Q4 0 30 32M-23-18L-12-22M-18 0L-6 0M-23 18L-12 22M23-18L12-22M18 0L6 0M23 18L12 22', 5);
    },
    derby(k) { // fireball home run
      k.fill('M-104 100C-92 52-70 26-50 2C-60 4-70 2-78-4C-46-20-34-58 8-78L60 24L4 72C-14 64-22 70-30 84C-34 76-40 72-48 72C-66 74-86 84-104 100Z'); k.fill('M34-86a56 56 0 1 0 .1 0Z', 'light'); k.line('M-6-68Q26-30-6 8M74-68Q42-30 74 8M4-50L18-56M10-30L25-30M4-10L18-4M64-50L50-56M58-30L43-30M64-10L50-4', 6);
    },
    strike(k) { // boot and ball
      k.fill('M-88-86L-34-96C-30-62-14-40 14-26C44-12 62-4 62 22L62 32L-78 32C-92-2-92-50-88-86Z'); k.fill('M-80 32L62 32L60 46L-76 46Z', 'light'); k.line('M-66 48L-66 62M-40 48L-40 62M-14 48L-14 62M36 48L36 62M-18-52L-38-42M-6-38L-26-26M8-26L-10-12', 8); k.line('M-86-62L-34-72', 6);
      k.fill('M72 28a38 38 0 1 0 .1 0Z', 'light'); k.fill('M72 50L86 60L81 77L63 77L58 60Z', 'ink'); k.line('M72 50L72 30M86 60L107 52M81 77L94 95M63 77L50 95M58 60L37 52', 5);
    },
    ultra(k, g) { // cup
      mir(g, () => k.tube('M46-62C92-76 98-8 36 8', 11, 'mid')); k.fill('M-54-88L54-88C56-28 40 14 14 28L14 58L-14 58L-14 28C-40 14-56-28-54-88Z'); k.fill('M-62-100L62-100L62-82L-62-82Z', 'light'); k.fill('M-32 56L32 56L44 82L-44 82Z', 'mid'); k.fill('M-56 82L56 82L56 104L-56 104Z', 'light');
      k.fill('M0-66L9-45L32-43L15-28L20-6L0-18L-20-6L-15-28L-32-43L-9-45Z', 'light');
    },
  };
  const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3, q = i % 2 ? r * .2 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  function draw(g, id, x, y, R, hue, light) { // hue: pack accent colour
    const INK = '#0b0a0d', hi = mix(hue, '#ffffff', .72), md = mix(hue, '#ffffff', .22), lo = mix(hue, '#000000', .3), s = R / 134;
    const foil = (a, b, c, r) => { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, a); q.addColorStop(.3, b); q.addColorStop(.48, c); q.addColorStop(.62, b); q.addColorStop(1, a); return q; };
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 34 * s; g.shadowOffsetY = 12 * s; g.fillStyle = INK; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(-34, -138); g.quadraticCurveTo(-12, -144, 0, -172); g.quadraticCurveTo(12, -144, 34, -138); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 146, 0, 7); g.fill(); g.restore();
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.fillStyle = hi; g.beginPath(); g.moveTo(0, -161); g.lineTo(5, -152); g.lineTo(0, -145); g.lineTo(-5, -152); g.fill(); g.restore(); }
    g.lineWidth = 4; g.strokeStyle = hi; g.beginPath(); g.arc(0, 0, 139, 0, 7); g.stroke();
    g.save(); g.beginPath(); g.arc(0, 0, 131, 0, 7); g.clip(); g.fillStyle = foil(lo, md, hi, 131); g.fillRect(-140, -140, 280, 280); g.rotate(-.7); g.fillStyle = 'rgba(255,255,255,.62)'; g.fillRect(-150, -96, 300, 30); g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(-150, -56, 300, 10); g.fillRect(-150, 74, 300, 20); g.restore();
    const tone = { base: foil(mix(hue, '#000000', .12), mix(hue, '#ffffff', .12), hi, 100), mid: foil(lo, hue, md, 100), light: foil(hi, '#ffffff', '#ffffff', 100), ink: INK };
    const k = { fill(d, t = 'base') { const p = P(d); if (t !== 'ink') { g.lineWidth = 11; g.strokeStyle = INK; g.stroke(p); } g.fillStyle = tone[t]; g.fill(p); }, line(d, w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(P(d)); }, tube(d, w, t = 'base') { const p = P(d); g.lineWidth = w + 11; g.strokeStyle = INK; g.stroke(p); g.lineWidth = w; g.strokeStyle = tone[t]; g.stroke(p); } };
    if (!LOGO[PACK[id].cat]) { g.save(); g.scale(.98, .98); art[id](k, g); g.restore(); } // the brand mark sits here instead when there is one
    star(g, -112, -112, 34, '#fff'); star(g, 118, 104, 40, '#fff'); star(g, 132, -84, 17, '#fff'); star(g, -130, 78, 15, '#fff');
    g.restore();
  }
  return draw;
})();
