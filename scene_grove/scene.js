/* Grove Quest: a side-scrolling nature-game world for the vertical lesson reels.
 * Contract: window.__TIMELINE__ in, window.seek(t) renders frame t, window.sceneReady when fonts are ready.
 * Every frame is a pure function of t, so the renderer can capture frames in any order.
 * The world comes from worlds.js (T.set picks one of 20). */
(() => {
  const W = 1080, H = 1920;
  const T = window.__TIMELINE__;
  const PH = T.phrases || [];
  const DUR = T.duration;
  const OUT0 = T.outro.start;
  const INTRO_END = T.intro.end;
  const WORLDS = window.GROVE_WORLDS;
  const WD = WORLDS[T.set] || WORLDS.meadow;

  const cv = document.getElementById('world');
  const ctx = cv.getContext('2d');
  const fxc = document.getElementById('fx');
  const fx = fxc.getContext('2d');
  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------- maths
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const outBack = (t) => { t = clamp(t, 0, 1); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const outCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
  const fbm = (x) => noise(x) * .52 + noise(x * 2.07 + 5.3) * .26 + noise(x * 4.3 + 9.1) * .14 + noise(x * 8.9 + 2.2) * .08;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, al) => { const A = hex(h); return `rgba(${A[0]},${A[1]},${A[2]},${al})`; };

  // ---------------------------------------------------------------- light over the reel (day worlds drift into golden hour)
  function sky(u) {
    const k = WD.night ? sm(u) : sm((u - .3) / .7);
    const o = {}; for (const key of ['top', 'mid', 'hor', 'sun', 'haze']) o[key] = mixHex(WD.sky0[key], WD.sky1[key], k);
    o.gold = WD.night ? 0 : k; return o;
  }

  // ---------------------------------------------------------------- camera: steady walk with travel bursts between quests
  const starts = PH.map((p) => p.start);
  function speed(t) {
    let v = 70;
    for (const s of starts.slice(1)) v += 520 * Math.exp(-Math.pow((t - (s - 0.05)) / 0.42, 2));
    if (t > OUT0) v = lerp(70, 40, sm((t - OUT0) / 1.2));
    return v;
  }
  const STEP = 1 / 120;
  const camTab = [0];
  for (let i = 1; i * STEP <= DUR + 2; i++) camTab.push(camTab[i - 1] + speed(i * STEP) * STEP);
  const camX = (t) => { const f = clamp(t, 0, DUR + 1.9) / STEP, i = Math.floor(f); return lerp(camTab[i], camTab[i + 1] ?? camTab[i], f - i); };
  const crossTime = (x) => {
    let lo = 0, hi = camTab.length - 1; if (camTab[hi] < x) return Infinity;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (camTab[m] >= x) hi = m; else lo = m; } return hi * STEP;
  };
  const camY = () => 0;
  const HERO_X = 300, PATH_Y = 1500;

  // ---------------------------------------------------------------- sprites
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  const PAL = {
    green: ['#A8E86A', '#4FB548', '#2A7E3A', '#1D5E2C'], deep: ['#7FD38A', '#2F9A5A', '#1A6B3F', '#114A2C'],
    lime: ['#D7F57A', '#8CCB3E', '#4F9A2E', '#33701F'], blossom: ['#FFE3EE', '#FFB2CB', '#E57FA4', '#B95C82'],
    blossomwhite: ['#FFFFFF', '#FFEFF4', '#F2C9D8', '#C99CB0'], autumn: ['#FFE08A', '#F4B33E', '#D9822B', '#A65A1C'],
    red: ['#FFB08A', '#F2603A', '#C23A22', '#8A2414'], silhouette: ['#8A6AAA', '#5E4282', '#44306A', '#2E1E4C'],
    nightdeep: ['#4FC0A0', '#1F8A70', '#145E50', '#0C3E34'], jungle: ['#86DA6E', '#2E9A4A', '#1A7038', '#0E4E26'],
    orchard: ['#B8EC76', '#5CB84A', '#2F8A3A', '#1E6A2C'], birch: ['#E6F78A', '#A8D84E', '#6FAA34', '#4E8424'],
  };
  function roundTree(seed, pal, opt = {}) {
    const c = canvas(300, 380), g = c.getContext('2d'), P = PAL[pal];
    const tg = g.createLinearGradient(130, 0, 170, 0);
    if (opt.birch) { tg.addColorStop(0, '#FFFFFF'); tg.addColorStop(1, '#D6D6CC'); } else { tg.addColorStop(0, '#8A5A34'); tg.addColorStop(1, '#5B3820'); }
    g.fillStyle = tg; g.beginPath(); g.moveTo(134, 380); g.quadraticCurveTo(140, 280, 138, 190); g.lineTo(162, 190); g.quadraticCurveTo(160, 280, 168, 380); g.fill();
    if (opt.birch) { g.fillStyle = '#3A3A36'; for (let i = 0; i < 7; i++) g.fillRect(136 + hash(i) * 14, 210 + i * 24, 12, 4); }
    g.strokeStyle = opt.birch ? '#E8E8E0' : '#5B3820'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(150, 250); g.quadraticCurveTo(190, 220, 205, 185); g.stroke();
    g.beginPath(); g.moveTo(148, 270); g.quadraticCurveTo(110, 240, 96, 205); g.stroke();
    const blobs = [];
    for (let i = 0; i < 9; i++) { const a = hash(seed * 13 + i) * Math.PI * 2, r = 40 + hash(seed * 7 + i) * 55; blobs.push([150 + Math.cos(a) * r * 1.15, 150 + Math.sin(a) * r * .75, 52 + hash(seed + i * 3) * 30]); }
    blobs.push([150, 140, 92]);
    for (const [x, y, r] of blobs) { g.fillStyle = P[3]; g.beginPath(); g.arc(x + 4, y + 12, r, 0, 7); g.fill(); }
    for (const [x, y, r] of blobs) {
      const gr = g.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r);
      gr.addColorStop(0, P[0]); gr.addColorStop(.55, P[1]); gr.addColorStop(1, P[2]);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const bl = pal.startsWith('blossom');
    for (let i = 0; i < 26; i++) {
      const x = 60 + hash(seed * 3 + i * 1.7) * 180, y = 50 + hash(seed * 5 + i * 2.3) * 170;
      g.fillStyle = bl ? (i % 3 ? '#FFFFFF' : '#FF8FB4') : (pal === 'nightdeep' ? 'rgba(180,255,220,.5)' : 'rgba(255,255,230,.45)');
      g.beginPath(); g.arc(x, y, bl ? 5 : 4, 0, 7); g.fill();
    }
    if (opt.fruit) for (let i = 0; i < 9; i++) {
      const x = 75 + hash(seed * 9 + i) * 150, y = 100 + hash(seed * 11 + i) * 120;
      g.fillStyle = opt.fruit; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 3, y - 3, 3, 0, 7); g.fill();
    }
    if (opt.vines) { g.strokeStyle = '#2E7A32'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { const x = 70 + i * 32; g.beginPath(); g.moveTo(x, 190); g.quadraticCurveTo(x + 8, 250, x - 4, 290 + hash(i) * 40); g.stroke(); } }
    return c;
  }
  function pine(seed, snow, tall) {
    const c = canvas(180, 340), g = c.getContext('2d');
    g.fillStyle = '#5B3820'; g.fillRect(82, 280, 16, 60);
    for (let i = 0; i < 4; i++) {
      const y = 40 + i * 62, w = (tall ? 44 : 50) + i * 24;
      const gr = g.createLinearGradient(90 - w, 0, 90 + w, 0);
      gr.addColorStop(0, '#4EA068'); gr.addColorStop(.5, '#2F8050'); gr.addColorStop(1, '#1F6040');
      g.fillStyle = gr; g.beginPath(); g.moveTo(90, y - 40); g.quadraticCurveTo(90 + w * .6, y + 40, 90 + w, y + 80);
      g.quadraticCurveTo(90, y + 92, 90 - w, y + 80); g.quadraticCurveTo(90 - w * .6, y + 40, 90, y - 40); g.fill();
      if (snow) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(90, y - 40); g.quadraticCurveTo(90 + w * .45, y + 20, 90 + w * .8, y + 50); g.quadraticCurveTo(90 + w * .3, y + 40, 90, y + 46); g.quadraticCurveTo(90 - w * .3, y + 36, 90 - w * .8, y + 52); g.quadraticCurveTo(90 - w * .45, y + 20, 90, y - 40); g.fill(); }
    }
    return c;
  }
  function palm(seed) {
    const c = canvas(340, 440), g = c.getContext('2d');
    const lean = (hash(seed) - .5) * 70;
    for (let i = 0; i < 14; i++) {
      const k = i / 13, x = 170 + lean * k * k, y = 440 - k * 300;
      g.fillStyle = i % 2 ? '#B07A48' : '#94623A'; g.beginPath(); g.ellipse(x, y, 17 - k * 4, 14, 0, 0, 7); g.fill();
    }
    const tx = 170 + lean, ty = 140;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI + i * Math.PI / 7 + (hash(seed + i) - .5) * .3, len = 120 + hash(seed * 3 + i) * 40;
      const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .55 + 60;
      const gr = g.createLinearGradient(tx, ty, ex, ey); gr.addColorStop(0, '#2F8A3A'); gr.addColorStop(1, '#8CD85A');
      g.fillStyle = gr; g.beginPath(); g.moveTo(tx, ty);
      g.quadraticCurveTo((tx + ex) / 2 + Math.sin(a) * 30, (ty + ey) / 2 - 50, ex, ey);
      g.quadraticCurveTo((tx + ex) / 2 - Math.sin(a) * 10, (ty + ey) / 2 - 10, tx, ty + 10); g.fill();
    }
    g.fillStyle = '#7A4A22'; [[-14, 10], [10, 14], [-2, 24]].forEach(([dx, dy]) => { g.beginPath(); g.arc(tx + dx, ty + dy, 13, 0, 7); g.fill(); });
    return c;
  }
  function cactus(seed) {
    const c = canvas(220, 330), g = c.getContext('2d');
    const body = (x, y, w, h) => { const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#7ED36A'); gr.addColorStop(.5, '#4FAE4E'); gr.addColorStop(1, '#2F8040'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, w / 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w * .35, y + 14); g.lineTo(x + w * .35, y + h - 10); g.stroke(); };
    body(80, 40, 60, 290);
    const l = 110 + hash(seed) * 60; body(30, l, 40, 110); g.fillStyle = '#4FAE4E'; g.fillRect(50, l + 70, 40, 34);
    const r = 80 + hash(seed * 2) * 70; body(150, r, 40, 100); g.fillRect(130, r + 60, 40, 32);
    g.fillStyle = '#FF6FA3'; for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(110 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 8, 0, 7); g.fill(); }
    g.fillStyle = '#FFD84D'; g.beginPath(); g.arc(110, 40, 6, 0, 7); g.fill();
    return c;
  }
  function bamboo(seed) {
    const c = canvas(260, 460), g = c.getContext('2d');
    for (let s = 0; s < 5; s++) {
      const x = 40 + s * 44 + hash(seed + s) * 16, top = 20 + hash(seed * 2 + s) * 80, w = 16 + hash(s) * 6;
      const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#9AD86A'); gr.addColorStop(1, '#4E9A3A');
      g.fillStyle = gr; g.fillRect(x, top, w, 460 - top);
      g.fillStyle = '#3E7E2E'; for (let y = top + 50; y < 460; y += 56) g.fillRect(x - 2, y, w + 4, 6);
      for (let k = 0; k < 4; k++) {
        const ly = top + 30 + k * 70, d = k % 2 ? 1 : -1;
        g.fillStyle = k % 2 ? '#6FC24E' : '#4FAA3E'; g.beginPath(); g.ellipse(x + w / 2 + d * 30, ly, 34, 8, d * .35, 0, 7); g.fill();
      }
    }
    return c;
  }
  function acacia(seed) {
    const c = canvas(380, 320), g = c.getContext('2d');
    g.strokeStyle = '#6B4424'; g.lineCap = 'round';
    g.lineWidth = 18; g.beginPath(); g.moveTo(190, 320); g.quadraticCurveTo(186, 220, 200, 150); g.stroke();
    g.lineWidth = 10; g.beginPath(); g.moveTo(196, 190); g.quadraticCurveTo(140, 150, 100, 110); g.stroke(); g.beginPath(); g.moveTo(198, 170); g.quadraticCurveTo(260, 140, 290, 105); g.stroke();
    for (let i = 0; i < 7; i++) {
      const x = 60 + i * 44 + hash(seed + i) * 20, y = 92 + Math.sin(i) * 10, rx = 70, ry = 30;
      g.fillStyle = '#5E7E2A'; g.beginPath(); g.ellipse(x, y + 10, rx, ry, 0, 0, 7); g.fill();
      const gr = g.createLinearGradient(0, y - ry, 0, y + ry); gr.addColorStop(0, '#B8D86A'); gr.addColorStop(1, '#7EA43E');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    }
    return c;
  }
  function giantMushroom(seed, cap, dots) {
    const c = canvas(280, 380), g = c.getContext('2d');
    const sg = g.createLinearGradient(110, 0, 170, 0); sg.addColorStop(0, '#FFF8EA'); sg.addColorStop(1, '#E8D6B8');
    g.fillStyle = sg; g.beginPath(); g.moveTo(112, 380); g.quadraticCurveTo(118, 260, 124, 150); g.lineTo(156, 150); g.quadraticCurveTo(162, 260, 168, 380); g.fill();
    g.fillStyle = '#E6D2B0'; g.beginPath(); g.ellipse(140, 160, 92, 22, 0, 0, 7); g.fill();
    const cg = g.createRadialGradient(100, 60, 10, 140, 120, 140); cg.addColorStop(0, mixHex(cap, '#FFFFFF', .35)); cg.addColorStop(.6, cap); cg.addColorStop(1, mixHex(cap, '#000000', .25));
    g.fillStyle = cg; g.beginPath(); g.moveTo(14, 160); g.quadraticCurveTo(20, 30, 140, 24); g.quadraticCurveTo(260, 30, 266, 160); g.quadraticCurveTo(140, 180, 14, 160); g.fill();
    g.fillStyle = dots; [[70, 100, 16], [130, 64, 20], [196, 96, 15], [100, 140, 10], [178, 140, 11], [230, 130, 9]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    return c;
  }
  function cloudSprite() {
    const c = canvas(520, 240), g = c.getContext('2d');
    const puffs = [[130, 150, 70], [210, 115, 92], [305, 125, 80], [380, 155, 62], [250, 165, 75], [170, 170, 60]];
    for (const [x, y, r] of puffs) { g.fillStyle = 'rgba(190,215,235,.9)'; g.beginPath(); g.arc(x, y + 12, r, 0, 7); g.fill(); }
    for (const [x, y, r] of puffs) { const gr = g.createRadialGradient(x - r * .3, y - r * .5, r * .2, x, y, r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#EEF6FC'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    return c;
  }
  const MAKERS = {
    pine: (s) => pine(s, false), snowpine: (s) => pine(s, true), snowpine2: (s) => pine(s + 5, true, true),
    palm, cactus, bamboo, acacia, birch: (s) => roundTree(s, 'birch', { birch: true }),
    orchard: (s) => roundTree(s, 'orchard', { fruit: s % 2 ? '#FF9A1E' : '#E8453C' }), jungle: (s) => roundTree(s, 'jungle', { vines: true }),
    mushroomred: (s) => giantMushroom(s, '#E8453C', '#FFFFFF'), mushroompurple: (s) => giantMushroom(s, '#9B6BE0', '#FFE6FF'), mushroomteal: (s) => giantMushroom(s, '#2FC4B0', '#E6FFF8'),
    round: (s) => roundTree(s, 'green'),
  };
  const sprites = {};
  function spr(kind, v) {
    const key = kind + v;
    if (!sprites[key]) sprites[key] = MAKERS[kind] ? MAKERS[kind](v + 1) : roundTree(v + 1, PAL[kind] ? kind : 'green', { fruit: kind === 'green' && v === 1 ? '#E8453C' : null });
    return sprites[key];
  }
  const CLOUD = cloudSprite();
  const SCALE = { pine: 1.25, snowpine: 1.25, snowpine2: 1.45, palm: 1.3, cactus: .95, bamboo: 1.35, acacia: 1.1 };
  function drawSprite(kind, v, x, y, s, sway = 0) {
    const im = spr(kind, v), k = s * (SCALE[kind] || 1);
    ctx.save(); ctx.translate(x, y); if (sway) ctx.transform(1, 0, sway, 1, 0, 0);
    ctx.drawImage(im, -im.width * k / 2, -im.height * k, im.width * k, im.height * k); ctx.restore();
  }

  // ---------------------------------------------------------------- sky, sun/moon, features
  function ridge(off, base, amp, scale, step = 10) { const pts = []; for (let x = -step; x <= W + step; x += step) pts.push([x, base - fbm((x + off) / scale) * amp]); return pts; }
  function fillRidge(pts, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(pts[0][0], H); for (const [x, y] of pts) ctx.lineTo(x, y); ctx.lineTo(W + 20, H); ctx.closePath(); ctx.fill(); }
  const strokeRidge = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  const yOn = (pts, x) => { const i = clamp(Math.floor((x + 10) / 10), 0, pts.length - 2); const f = (x + 10) / 10 - i; return lerp(pts[i][1], pts[i + 1][1], clamp(f, 0, 1)); };
  const sunPos = (u) => WD.night ? [820, 1010] : [lerp(800, 600, u), lerp(800, 990, u * u)];

  function drawSky(t, S) {
    const g = ctx.createLinearGradient(0, -200, 0, 1250);
    g.addColorStop(0, S.top); g.addColorStop(.55, S.mid); g.addColorStop(1, S.hor);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (WD.night) for (let i = 0; i < 160; i++) {
      const x = hash(i * 1.3) * W, y = hash(i * 2.7) * 1180, r = .8 + hash(i * 3.1) * 2.2, a = .45 + .55 * Math.sin(t * (1 + hash(i) * 2) + i);
      ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  function drawSun(t, u, S) {
    const [sx, sy] = sunPos(u);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, WD.night ? 380 : 620);
    halo.addColorStop(0, rgba(S.sun, WD.night ? .45 : .75)); halo.addColorStop(.25, rgba(S.hor, WD.night ? .12 : .28)); halo.addColorStop(1, rgba(S.hor, 0));
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
    if (!WD.night) {
      ctx.translate(sx, sy); ctx.rotate(t * .03);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI * 2 / 12);
        const a = .05 + .03 * Math.sin(t * .7 + i * 1.7);
        const g = ctx.createLinearGradient(0, 0, 1300, 0); g.addColorStop(0, `rgba(255,248,215,${a})`); g.addColorStop(1, 'rgba(255,248,215,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1300, -70 - 30 * (i % 3)); ctx.lineTo(1300, 70 + 30 * (i % 3)); ctx.fill();
      }
    }
    ctx.restore();
    ctx.fillStyle = S.sun; ctx.beginPath(); ctx.arc(sx, sy, WD.night ? 62 : 78, 0, 7); ctx.fill();
    if (WD.night) { ctx.fillStyle = 'rgba(200,200,180,.35)'; [[-18, -12, 14], [16, 10, 10], [6, -26, 7]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, 7); ctx.fill(); }); }
    else { ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(sx, sy, 60, 0, 7); ctx.fill(); }
  }
  function drawClouds(t, cam) {
    if (!WD.clouds) return;
    for (let i = 0; i < 6; i++) {
      const sp = 12 + hash(i * 4.1) * 16, sc = .55 + hash(i * 2.3) * .6, spn = W + 700;
      const x = ((hash(i * 9.7) * spn - cam * .06 - t * sp) % spn + spn) % spn - 520 * sc;
      const y = 380 + hash(i * 3.3) * 560;
      ctx.globalAlpha = .92; ctx.drawImage(CLOUD, x, y, 520 * sc, 240 * sc);
    }
    ctx.globalAlpha = 1;
  }
  function drawBirds(t, cam) {
    if (WD.night) return;
    for (let i = 0; i < 4; i++) {
      const x = ((i * 300 - t * (60 + i * 8) - cam * .05) % 1500 + 1500) % 1500 - 200, y = 1040 + i * 40 + Math.sin(t * 1.3 + i) * 16;
      const f = Math.sin(t * 9 + i * 2) * 10; ctx.strokeStyle = 'rgba(40,60,70,.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 16, y - f); ctx.quadraticCurveTo(x - 6, y - 6, x, y); ctx.quadraticCurveTo(x + 6, y - 6, x + 16, y - f); ctx.stroke();
    }
  }
  function drawAurora(t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cols = [['#5CFFB0', '#2EE6C8'], ['#9B7BFF', '#5CC8FF'], ['#6AFF8A', '#C07BFF']];
    for (let b = 0; b < 3; b++) {
      const base = 1180 + b * 40;
      for (let x = -20; x < W + 20; x += 8) {
        const y = base + Math.sin(x / 160 + t * .5 + b * 2) * 50 + Math.sin(x / 61 + t * .9 + b) * 16;
        const h = 150 + 70 * Math.sin(x / 120 + t * .7 + b * 3);
        const a = (.2 + .12 * Math.sin(x / 40 + t * 2 + b));
        const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, rgba(cols[b][1], 0)); g.addColorStop(.7, rgba(cols[b][0], a)); g.addColorStop(1, rgba(cols[b][0], 0));
        ctx.fillStyle = g; ctx.fillRect(x, y - h, 9, h);
      }
    }
    ctx.restore();
  }
  function drawRainbow() {
    const cols = ['#FF5A5A', '#FF9A3D', '#FFE14D', '#6FD86A', '#4FB8FF', '#6A6AF0', '#B46AF0'];
    ctx.save(); ctx.globalAlpha = .62; ctx.lineWidth = 26;
    cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(560, 1980, 900 - i * 24, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); });
    ctx.restore();
  }
  function drawIslands(t, cam) {
    for (let i = 0; i < 4; i++) {
      const spn = 1500, x = ((i * 420 + 200 - cam * .12) % spn + spn) % spn - 200, y = 1075 + (i % 2) * 60 + Math.sin(t * .8 + i) * 12, s = .55 + (i % 3) * .14;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      // falling stream
      const wg = ctx.createLinearGradient(0, 30, 0, 330); wg.addColorStop(0, 'rgba(200,240,255,.9)'); wg.addColorStop(1, 'rgba(200,240,255,0)');
      ctx.fillStyle = wg; ctx.fillRect(40, 20, 26, 310);
      ctx.fillStyle = '#9C8470'; ctx.beginPath(); ctx.moveTo(-120, 10); ctx.quadraticCurveTo(-60, 150, 0, 190); ctx.quadraticCurveTo(70, 140, 120, 10); ctx.fill();
      ctx.fillStyle = '#7A6250'; ctx.beginPath(); ctx.moveTo(-20, 40); ctx.quadraticCurveTo(10, 150, 0, 190); ctx.quadraticCurveTo(70, 140, 120, 10); ctx.fill();
      ctx.fillStyle = '#6CC35A'; ctx.beginPath(); ctx.ellipse(0, 10, 126, 30, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9BE36A'; ctx.beginPath(); ctx.ellipse(-10, 2, 110, 18, 0, 0, 7); ctx.fill();
      ctx.restore();
      drawSprite(['blossom', 'green', 'round', 'lime'][i], 0, x - 30 * s, y + 8, .32 * s);
    }
  }
  function drawSea(t, S) {
    const y0 = 1170;
    const g = ctx.createLinearGradient(0, y0, 0, 1400); g.addColorStop(0, mixHex('#BFF2F5', S.hor, .3)); g.addColorStop(.35, '#4CC4D8'); g.addColorStop(1, '#1D8FB0');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, 260);
    const [sx] = sunPos(t / DUR);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const y = y0 + 6 + i * 6, w = 30 + (40 - i) * 2 + Math.sin(t * 3 + i) * 12;
      ctx.fillStyle = `rgba(255,250,220,${.25 - i * .005})`; ctx.fillRect(sx - w / 2 + Math.sin(t * 2 + i) * 8, y, w, 3);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const y = y0 + 20 + hash(i) * 200, x = ((hash(i * 3) * W + t * 20) % (W + 100)) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 5, x + 30, y); ctx.stroke(); }
    // little sailboat
    const bx = ((t * 18 + 700) % (W + 200)) - 100, by = y0 + 40 + Math.sin(t * 1.5) * 3;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(bx, by - 60); ctx.lineTo(bx + 34, by - 6); ctx.lineTo(bx, by - 6); ctx.fill();
    ctx.fillStyle = '#E8453C'; ctx.beginPath(); ctx.moveTo(bx - 26, by - 4); ctx.lineTo(bx + 40, by - 4); ctx.lineTo(bx + 30, by + 8); ctx.lineTo(bx - 18, by + 8); ctx.fill();
  }
  function drawLake(t, cam, S) {
    const y0 = 1215, y1 = 1360;
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, mixHex('#8FD0E8', S.hor, .35)); g.addColorStop(1, '#3E9EC0');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip();
    const mid = ridge(cam * .18 + 1700, 1180, 300, 380);
    ctx.globalAlpha = .28; ctx.fillStyle = '#4E7E8E'; ctx.beginPath(); ctx.moveTo(-10, y0);
    for (const [x, y] of mid) ctx.lineTo(x, y0 + (1215 - y) * .5); ctx.lineTo(W + 10, y0); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 22; i++) { const y = y0 + 8 + hash(i) * 120, x = ((hash(i * 3) * W - cam * .3 + t * 14) % (W + 100) + W + 100) % (W + 100) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 24 + hash(i) * 30, y); ctx.stroke(); }
    ctx.restore();
  }
  function drawFog(t, y, a) {
    for (let i = 0; i < 3; i++) {
      const g = ctx.createLinearGradient(0, y - 60 + i * 30, 0, y + 60 + i * 30);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(-50 + Math.sin(t * .3 + i) * 40, y - 60 + i * 30, W + 100, 120);
    }
  }
  function drawMountains(cam, S) {
    const F = WD.far;
    const far = ridge(cam * .1 + 300, 1120, F.amp, 520);
    let g = ctx.createLinearGradient(0, 1120 - F.amp, 0, 1150);
    if (F.snow) g.addColorStop(0, WD.night ? '#C8D4EE' : '#F6FBFF');
    g.addColorStop(F.snow ? .2 : 0, mixHex(F.c, S.haze, .3)); g.addColorStop(1, mixHex(F.c, S.haze, .55));
    fillRidge(far, g);
    g = ctx.createLinearGradient(0, 980, 0, 1160); g.addColorStop(0, rgba(S.haze, 0)); g.addColorStop(1, rgba(S.haze, WD.night ? .5 : .85));
    ctx.fillStyle = g; ctx.fillRect(0, 900, W, 300);
    if (WD.mid.show) {
      const mid = ridge(cam * .18 + 1700, 1180, 260, 380);
      g = ctx.createLinearGradient(0, 900, 0, 1200); g.addColorStop(0, mixHex(WD.mid.c, S.haze, .3)); g.addColorStop(1, mixHex(WD.mid.c, S.haze, .5));
      fillRidge(mid, g);
      ctx.strokeStyle = WD.night ? 'rgba(180,200,255,.25)' : 'rgba(255,255,240,.35)'; ctx.lineWidth = 3; strokeRidge(mid);
      g = ctx.createLinearGradient(0, 1100, 0, 1230); g.addColorStop(0, rgba(S.haze, 0)); g.addColorStop(1, rgba(S.haze, WD.night ? .45 : .7));
      ctx.fillStyle = g; ctx.fillRect(0, 1060, W, 200);
    }
  }

  // ---------------------------------------------------------------- props on the far hills
  function windmill(x, base, s, t) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = '#FFF3DC'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-22, -150); ctx.lineTo(22, -150); ctx.lineTo(34, 0); ctx.fill();
    ctx.fillStyle = '#E07A4F'; ctx.beginPath(); ctx.moveTo(-32, -146); ctx.quadraticCurveTo(0, -200, 32, -146); ctx.fill();
    ctx.fillStyle = '#7A4A2A'; ctx.fillRect(-9, -36, 18, 36);
    ctx.translate(0, -158); ctx.rotate(t * 1.1);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(4, -9, 92, 18); ctx.strokeStyle = '#B89A7A'; ctx.lineWidth = 3; ctx.strokeRect(4, -9, 92, 18); }
    ctx.fillStyle = '#7A4A2A'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
    ctx.restore();
  }
  function waterfall(x, top, h, t) {
    const cw = 230;
    ctx.fillStyle = '#6F8F7A'; ctx.beginPath(); ctx.moveTo(x - cw / 2, top + h); ctx.lineTo(x - cw / 2 + 20, top + 30); ctx.quadraticCurveTo(x, top - 30, x + cw / 2 - 20, top + 30); ctx.lineTo(x + cw / 2, top + h); ctx.fill();
    ctx.fillStyle = '#5A7A66'; ctx.fillRect(x + 30, top + 40, cw / 2 - 40, h - 40);
    ctx.fillStyle = '#5DB85A'; ctx.beginPath(); ctx.ellipse(x, top + 18, cw / 2 - 6, 26, 0, Math.PI, 0); ctx.fill();
    const fw = 64, g = ctx.createLinearGradient(x - fw / 2, 0, x + fw / 2, 0);
    g.addColorStop(0, '#BFEFFF'); g.addColorStop(.5, '#FFFFFF'); g.addColorStop(1, '#A8E2F8');
    ctx.fillStyle = g; ctx.fillRect(x - fw / 2, top + 10, fw, h - 10);
    ctx.strokeStyle = 'rgba(120,200,235,.8)'; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const lx = x - fw / 2 + 8 + i * 10, off = ((t * 380 + i * 53) % 90); for (let y = top + 10 + off - 90; y < top + h; y += 90) { ctx.beginPath(); ctx.moveTo(lx, Math.max(top + 10, y)); ctx.lineTo(lx, Math.min(top + h, y + 34)); ctx.stroke(); } }
    for (let i = 0; i < 7; i++) { const a = t * 3 + i; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x - 50 + i * 17, top + h - 4 + Math.sin(a) * 4, 16 + 5 * Math.sin(a * 1.3), 0, 7); ctx.fill(); }
  }
  function house(x, base, s, wall, roof, t) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = wall; ctx.fillRect(-60, -80, 120, 80);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-76, -76); ctx.lineTo(0, -140); ctx.lineTo(76, -76); ctx.fill();
    ctx.fillStyle = '#7A4A2A'; ctx.fillRect(-14, -44, 28, 44);
    const lit = WD.night || sky(t / DUR).gold > .5;
    ctx.fillStyle = lit ? '#FFD86A' : '#BFE8FF'; ctx.fillRect(22, -62, 24, 22); ctx.fillRect(-46, -62, 24, 22);
    if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -50, 4, 0, -50, 140); g.addColorStop(0, 'rgba(255,200,90,.35)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.fillRect(-140, -190, 280, 280); ctx.restore(); }
    ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 3; i++) { const k = ((t * .5 + i / 3) % 1); ctx.beginPath(); ctx.arc(40 + Math.sin(k * 6) * 8, -140 - k * 90, 8 + k * 10, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8A5A3A'; ctx.fillRect(30, -150, 16, 40);
    ctx.restore();
  }
  function torii(x, base, s) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s); ctx.fillStyle = '#E8453C';
    ctx.fillRect(-54, -150, 16, 150); ctx.fillRect(38, -150, 16, 150); ctx.fillRect(-70, -128, 140, 14);
    ctx.beginPath(); ctx.moveTo(-90, -160); ctx.quadraticCurveTo(0, -150, 90, -160); ctx.lineTo(84, -144); ctx.quadraticCurveTo(0, -136, -84, -144); ctx.fill();
    ctx.fillStyle = '#2A2A2A'; ctx.fillRect(-92, -168, 184, 8); ctx.restore();
  }
  function stoneLantern(x, base, s, t) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s); ctx.fillStyle = '#9AA4A8';
    ctx.fillRect(-30, -14, 60, 14); ctx.fillRect(-10, -70, 20, 56); ctx.fillRect(-28, -110, 56, 40);
    ctx.beginPath(); ctx.moveTo(-44, -110); ctx.lineTo(0, -140); ctx.lineTo(44, -110); ctx.fill();
    ctx.fillStyle = '#FFD86A'; ctx.fillRect(-12, -102, 24, 24);
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -90, 2, 0, -90, 80); g.addColorStop(0, `rgba(255,210,100,${.5 + .1 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(255,210,100,0)');
    ctx.fillStyle = g; ctx.fillRect(-80, -170, 160, 160); ctx.restore();
  }
  function lighthouse(x, base, s, t) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#E8453C' : '#FFFFFF'; const w0 = 34 - i * 3, w1 = 34 - (i + 1) * 3; ctx.beginPath(); ctx.moveTo(-w0, -i * 44); ctx.lineTo(w0, -i * 44); ctx.lineTo(w1, -(i + 1) * 44); ctx.lineTo(-w1, -(i + 1) * 44); ctx.fill(); }
    ctx.fillStyle = '#FFE680'; ctx.fillRect(-16, -250, 32, 30); ctx.fillStyle = '#2E3A4A'; ctx.beginPath(); ctx.moveTo(-22, -250); ctx.lineTo(0, -275); ctx.lineTo(22, -250); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.translate(0, -236); ctx.rotate(Math.sin(t * .8) * .9);
    const g = ctx.createLinearGradient(0, 0, 400, 0); g.addColorStop(0, 'rgba(255,240,170,.35)'); g.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(400, -50); ctx.lineTo(400, 50); ctx.fill();
    ctx.restore();
  }
  function tent(x, base, s) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = '#F2E6CC'; ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(0, -110); ctx.lineTo(80, 0); ctx.fill();
    ctx.fillStyle = '#C9563A'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(0, -60); ctx.lineTo(14, 0); ctx.fill();
    ctx.strokeStyle = '#C9563A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, -26); ctx.lineTo(60, -26); ctx.stroke(); ctx.restore();
  }
  function drawProp(kind, x, y, t) {
    if (kind === 'windmill') windmill(x, y + 8, .9, t);
    else if (kind === 'waterfall') waterfall(x, y - 210, 240, t);
    else if (kind === 'cabin') house(x, y + 6, .9, '#C98A54', '#8A3A2A', t);
    else if (kind === 'barn') house(x, y + 6, 1.0, '#D9483C', '#8A2A22', t);
    else if (kind === 'hut') house(x, y + 6, .8, '#E6C890', '#A87A3A', t);
    else if (kind === 'torii') torii(x, y + 6, .9);
    else if (kind === 'stonelantern') stoneLantern(x, y + 6, .9, t);
    else if (kind === 'lighthouse') lighthouse(x, y + 6, .9, t);
    else if (kind === 'tent') tent(x, y + 6, .9);
  }

  // ---------------------------------------------------------------- hill layers
  function hillsLayer(cam, t, S, p, base, amp, scale, cols, decorate) {
    const off = cam * p, pts = ridge(off + base * 3, base, amp, scale);
    const g = ctx.createLinearGradient(0, base - amp, 0, base + 260); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
    fillRidge(pts, g);
    ctx.strokeStyle = cols[2]; ctx.lineWidth = 5; strokeRidge(pts);
    if (WD.feature === 'dunes') { ctx.strokeStyle = 'rgba(190,140,80,.35)'; ctx.lineWidth = 3; for (let k = 1; k < 5; k++) { ctx.beginPath(); pts.forEach(([x, y], i) => { const yy = y + k * 26 + Math.sin((x + off) / 60 + k) * 6; i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }); ctx.stroke(); } }
    if (decorate) decorate(off, pts);
    if (S.gold > 0) { ctx.fillStyle = `rgba(255,170,90,${.10 * S.gold})`; fillRidge(pts, ctx.fillStyle); }
    if (WD.night) { ctx.fillStyle = 'rgba(10,20,60,.25)'; fillRidge(pts, ctx.fillStyle); }
    return pts;
  }

  function drawWorld(t) {
    const u = t / DUR, S = sky(u), cam = camX(t);
    drawSky(t, S);
    drawSun(t, u, S);
    drawClouds(t, cam);
    drawBirds(t, cam);
    drawMountains(cam, S);
    if (WD.feature === 'aurora') drawAurora(t);
    if (WD.feature === 'sea') drawSea(t, S);
    if (WD.feature === 'lake') drawLake(t, cam, S);
    if (WD.hillsFar) {
      hillsLayer(cam, t, S, .32, 1250, 150, 300, WD.hillsFar, (off, pts) => {
        const sp = 70, i0 = Math.floor((off - 200) / sp), i1 = Math.floor((off + W + 200) / sp);
        for (let i = i0; i <= i1; i++) {
          const x = i * sp - off + hash(i) * 40;
          if (WD.farProps.length && Math.abs(i % 19) === 7) { drawProp(WD.farProps[Math.abs(Math.floor(i / 19)) % WD.farProps.length], x, yOn(pts, x), t); continue; }
          if (WD.farTrees !== 'none' && hash(i * 1.37) > .45) drawSprite(WD.farTrees, i & 1, x, yOn(pts, x) + 6, .3 + hash(i * 2.1) * .14);
        }
      });
    } else if (WD.farProps.length) {
      const pts = ridge(0, 1185, 0, 300), x = ((900 - cam * .2) % 2400 + 2400) % 2400 - 300; drawProp(WD.farProps[0], x, yOn(pts, x), t);
    }
    if (WD.feature === 'rainbow') drawRainbow();
    if (WD.feature === 'islands') drawIslands(t, cam);
    if (WD.feature === 'fog') drawFog(t, 1250, .45);
    hillsLayer(cam, t, S, .55, WD.nearBase || 1350, WD.nearAmp || 110, 260, WD.hillsNear, (off, pts) => {
      const sp = 150, i0 = Math.floor((off - 300) / sp), i1 = Math.floor((off + W + 300) / sp);
      for (let i = i0; i <= i1; i++) {
        if (hash(i * 3.7) < .35) continue;
        const x = i * sp - off + hash(i * 5.1) * 60, s = .45 + hash(i * 1.9) * .2;
        const kind = WD.nearTrees[Math.floor(hash(i * 7.3) * WD.nearTrees.length)];
        drawSprite(kind, Math.floor(hash(i * 2.2) * 3), x, yOn(pts, x) + 14, s, Math.sin(t * 1.4 + i) * .02);
      }
    });
    if (WD.feature === 'fog') drawFog(t, 1370, .3);
    drawMeadow(t, cam, S);
  }

  // ---------------------------------------------------------------- meadow (hero layer)
  const PATHS = {
    dirt: ['#E9CB8C', '#C9A15E', 'rgba(255,250,220,.8)', '#CDAE73', '#F7E2B0'],
    sand: ['#FBEBC4', '#E2C48A', 'rgba(255,255,240,.9)', '#E8CC92', '#FFFFFF'],
    snow: ['#FFFFFF', '#B9CDE2', 'rgba(255,255,255,1)', '#DCE8F4', '#EEF4FA'],
    stone: ['#3E6A52', '#2A4E3C', 'rgba(150,220,190,.35)', '#A9B4C0', '#C8D2DC'],
    planks: ['#C8925A', '#8A5A30', 'rgba(255,230,190,.6)', '#B07A44', '#D9A66A'],
  };
  function flower(x, y, s, col, sway) {
    ctx.strokeStyle = WD.night ? '#2E6A48' : '#3E8E3A'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * .5, y - 18 * s, x + sway, y - 34 * s); ctx.stroke();
    const cx = x + sway, cy = y - 34 * s;
    ctx.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * 1.2566; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 7 * s, cy + Math.sin(a) * 7 * s, 6 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#FFC21E'; ctx.beginPath(); ctx.arc(cx, cy, 4.5 * s, 0, 7); ctx.fill();
  }
  function mushroom(x, y, s, cap = '#E8453C') {
    ctx.fillStyle = '#FFF4E0'; ctx.fillRect(x - 8 * s, y - 26 * s, 16 * s, 26 * s);
    ctx.fillStyle = cap; ctx.beginPath(); ctx.ellipse(x, y - 26 * s, 26 * s, 18 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#FFF'; [[-12, -32, 4], [4, -38, 5], [14, -30, 3.5]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); });
  }
  function glowShroom(x, y, s, t, i) {
    const c = i % 2 ? '#5CFFE0' : '#C08BFF';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 22 * s, 2, x, y - 22 * s, 60 * s);
    g.addColorStop(0, rgba(c, .45 + .15 * Math.sin(t * 3 + i))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - 60 * s, y - 82 * s, 120 * s, 120 * s); ctx.restore();
    ctx.fillStyle = '#E6FFF6'; ctx.fillRect(x - 5 * s, y - 22 * s, 10 * s, 22 * s);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y - 22 * s, 20 * s, 14 * s, 0, Math.PI, 0); ctx.fill();
  }
  function sunflower(x, y, h, s, t, i) {
    const sw = Math.sin(t * 1.6 + i) * 4;
    ctx.strokeStyle = '#3E8E2E'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw, y - h / 2, x + sw, y - h); ctx.stroke();
    ctx.fillStyle = '#4FAA3E'; ctx.beginPath(); ctx.ellipse(x + 14 * s, y - h * .45, 18 * s, 8 * s, -.5, 0, 7); ctx.fill();
    const cx = x + sw, cy = y - h;
    ctx.fillStyle = '#FFC21E'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 22 * s, cy + Math.sin(a) * 22 * s, 13 * s, 6 * s, a, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6B3D18'; ctx.beginPath(); ctx.arc(cx, cy, 15 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#8A5A2A'; ctx.beginPath(); ctx.arc(cx - 4 * s, cy - 4 * s, 6 * s, 0, 7); ctx.fill();
  }
  function lavenderBush(x, y, s, t, i) {
    for (let k = -3; k <= 3; k++) {
      const sw = Math.sin(t * 1.8 + i + k) * 4, h = (50 + hash(i * 3 + k) * 26) * s, bx = x + k * 7 * s;
      ctx.strokeStyle = '#5E8E4A'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + k * 2, y - h / 2, bx + k * 4 + sw, y - h); ctx.stroke();
      ctx.fillStyle = k % 2 ? '#9B6BE0' : '#B48CF0'; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.ellipse(bx + k * 4 + sw - j * k * .3, y - h + j * 7 * s, 5 * s, 6 * s, 0, 0, 7); ctx.fill(); }
    }
  }
  function tulip(x, y, s, col, t, i) {
    const sw = Math.sin(t * 2 + i) * 3;
    ctx.strokeStyle = '#3E8E3A'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sw, y - 46 * s); ctx.stroke();
    ctx.fillStyle = '#5DB84A'; ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 16 * s, 5 * s, 16 * s, .4, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + sw - 12 * s, y - 62 * s); ctx.lineTo(x + sw - 6 * s, y - 50 * s); ctx.lineTo(x + sw, y - 64 * s); ctx.lineTo(x + sw + 6 * s, y - 50 * s); ctx.lineTo(x + sw + 12 * s, y - 62 * s);
    ctx.quadraticCurveTo(x + sw + 14 * s, y - 40 * s, x + sw, y - 38 * s); ctx.quadraticCurveTo(x + sw - 14 * s, y - 40 * s, x + sw - 12 * s, y - 62 * s); ctx.fill();
  }
  function shell(x, y, s, i) {
    if (i % 3 === 0) { ctx.fillStyle = '#FF8A5C'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = (k % 2 ? 6 : 15) * s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.fill(); return; }
    ctx.fillStyle = i % 3 === 1 ? '#FFE0E8' : '#FFF4DC'; ctx.beginPath(); ctx.moveTo(x - 12 * s, y); ctx.quadraticCurveTo(x, y - 22 * s, x + 12 * s, y); ctx.fill();
    ctx.strokeStyle = 'rgba(200,140,140,.6)'; ctx.lineWidth = 2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 8 * s, y - 14 * s); ctx.stroke(); }
  }
  function snowman(x, y, s) {
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y - 22 * s, 24 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 58 * s, 17 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#1B2A3A'; ctx.beginPath(); ctx.arc(x - 6 * s, y - 62 * s, 2.5 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + 6 * s, y - 62 * s, 2.5 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#FF8A1E'; ctx.beginPath(); ctx.moveTo(x, y - 57 * s); ctx.lineTo(x + 14 * s, y - 55 * s); ctx.lineTo(x, y - 53 * s); ctx.fill();
    ctx.fillStyle = '#E8453C'; ctx.fillRect(x - 15 * s, y - 46 * s, 30 * s, 6 * s);
  }
  function tuft(x, y, s, col, t, i) { ctx.strokeStyle = col; ctx.lineWidth = 4 * s; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * 6 * s, y); ctx.quadraticCurveTo(x + k * 10 * s, y - 18 * s, x + k * 16 * s + Math.sin(t * 2 + i) * 4, y - 34 * s); ctx.stroke(); } }
  const TULIP_ROWS = ['#E8453C', '#FFD84D', '#FF6FA3', '#FFFFFF', '#9B6BE0', '#FF8A1E'];

  function backItem(kind, x, y, t, i, h) {
    const F = WD.flowers;
    switch (kind) {
      case 'sunflowers': if (h > .3) sunflower(x, y, 80 + hash(i * 1.1) * 90, .9, t, i); break;
      case 'lavender': if (h > .15) lavenderBush(x, y, 1, t, i); break;
      case 'tulips': if (h > .1) tulip(x, y, 1, TULIP_ROWS[Math.abs(Math.floor(x / 160 + camX(t) / 160)) % TULIP_ROWS.length], t, i); break;
      case 'shells': if (h > .82) shell(x, y, 1, i); else if (h > .6) tuft(x, y, .8, '#9DB04A', t, i); break;
      case 'snow': if (h > .95) snowman(x, y, 1); else if (h > .6) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, y, 30, 12, 0, Math.PI, 0); ctx.fill(); } break;
      case 'glow': if (h > .8) glowShroom(x, y, 1, t, i); else if (h > .5) tuft(x, y, .8, '#2E7A52', t, i); break;
      case 'desert': if (h > .9) { ctx.save(); ctx.translate(x, y); ctx.scale(.22, .22); ctx.drawImage(spr('cactus', 0), -110, -330); ctx.restore(); } else if (h > .7) { ctx.fillStyle = '#B89A7A'; ctx.beginPath(); ctx.ellipse(x, y, 18, 10, 0, Math.PI, 0); ctx.fill(); } else if (h > .5) tuft(x, y, .7, '#A8903E', t, i); break;
      case 'tallgrass': if (h > .2) tuft(x, y, 1.2, i % 2 ? '#C9A43A' : '#E0C060', t, i); break;
      case 'fairy': if (h > .85) mushroom(x, y, 1, ['#E8453C', '#9B6BE0', '#2FC4B0'][i % 3]); else if (h > .4) flower(x, y, .9, F[Math.abs(i) % F.length], Math.sin(t * 2.1 + i) * 5); break;
      case 'autumn': if (h > .9) { ctx.fillStyle = '#FF8A1E'; ctx.beginPath(); ctx.ellipse(x, y - 14, 20, 15, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3E7A2E'; ctx.fillRect(x - 2, y - 34, 4, 8); } else if (h > .45) flower(x, y, .8, F[Math.abs(i) % F.length], Math.sin(t * 2.1 + i) * 5); break;
      case 'clover': if (h > .9) { ctx.fillStyle = '#E8453C'; ctx.beginPath(); ctx.arc(x, y - 8, 9, 0, 7); ctx.fill(); } else if (h > .4) flower(x, y, .85, F[Math.abs(i) % F.length], Math.sin(t * 2.1 + i) * 5); break;
      default: if (h > .93) mushroom(x, y, .9); else if (h > .35) flower(x, y, .8 + hash(i * 3.1) * .4, F[Math.abs(i) % F.length], Math.sin(t * 2.1 + i) * 5);
    }
  }
  function frontItem(kind, x, y, t, i, h) {
    const F = WD.flowers;
    if (kind === 'snow') { if (h > .7) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, y, 40, 14, 0, Math.PI, 0); ctx.fill(); } return; }
    if (kind === 'shells') { if (h > .75) shell(x, y, 1.3, i); return; }
    if (kind === 'desert') { if (h > .8) tuft(x, y, 1, '#A8903E', t, i); return; }
    if (kind === 'tallgrass') { if (h > .2) tuft(x, y, 1.5, i % 2 ? '#C9A43A' : '#E0C060', t, i); return; }
    if (kind === 'glow') { if (h > .82) glowShroom(x, y, 1.3, t, i); else if (h > .4) tuft(x, y, 1, '#2E7A52', t, i); return; }
    if (kind === 'lavender') { if (h > .3) lavenderBush(x, y, 1.3, t, i); return; }
    if (kind === 'tulips') { if (h > .25) tulip(x, y, 1.3, TULIP_ROWS[Math.abs(i >> 2) % TULIP_ROWS.length], t, i); return; }
    if (kind === 'sunflowers') { if (h > .75) sunflower(x, y, 60 + hash(i) * 40, 1.1, t, i); else if (h > .4) tuft(x, y, 1, '#3E9A3C', t, i); return; }
    if (h > .5) flower(x, y, 1.1 + hash(i) * .5, F[Math.abs(i * 7) % F.length], Math.sin(t * 2.3 + i * .7) * 7);
    else if (h > .2) tuft(x, y, 1, '#3E9A3C', t, i);
  }
  function signpost(x, y, n, done, t, tDone) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20,60,20,.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 46, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8A5A34'; ctx.fillRect(-8, -150, 16, 152);
    ctx.fillStyle = '#B5793F'; ctx.strokeStyle = '#6B3D18'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-62, -150, 124, 70, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF2CF'; ctx.font = '1000 46px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, -114);
    const k = done ? outBack(span(t, tDone, tDone + .6)) : 0;
    ctx.fillStyle = '#6B3D18'; ctx.fillRect(48, -230, 6, 84);
    ctx.fillStyle = '#FFD84D'; const fy = -160 - 64 * k, wv = Math.sin(t * 6) * 6;
    ctx.beginPath(); ctx.moveTo(54, fy - 26); ctx.quadraticCurveTo(80, fy - 26 + wv, 104, fy - 14); ctx.quadraticCurveTo(80, fy - 2 + wv, 54, fy); ctx.fill();
    ctx.restore();
  }
  const signX = PH.map((p) => camX(p.vi_repeat_end) + HERO_X + 190);
  const coins = [];
  for (let x = 560; x < camX(DUR) + 1400; x += 190) if (!signX.some((s) => Math.abs(s - x) < 120)) coins.push({ x, tc: crossTime(x - HERO_X - 10) });
  function coinSprite(g, x, y, r, spin) {
    const sx = Math.max(.15, Math.abs(Math.cos(spin)));
    g.save(); g.translate(x, y); g.scale(sx, 1);
    g.fillStyle = '#C98A0A'; g.beginPath(); g.arc(0, 3, r, 0, 7); g.fill();
    const gr = g.createRadialGradient(-r * .3, -r * .4, 2, 0, 0, r); gr.addColorStop(0, '#FFF3A6'); gr.addColorStop(.6, '#FFC62E'); gr.addColorStop(1, '#E59A12');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.strokeStyle = '#FFE58A'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * .6, 0, 7); g.stroke();
    g.restore();
  }
  function drawMeadow(t, cam, S) {
    const top = (x) => 1405 + Math.sin((x + cam) / 210) * 14 + Math.sin((x + cam) / 77) * 5;
    let g = ctx.createLinearGradient(0, 1390, 0, H);
    g.addColorStop(0, WD.ground[0]); g.addColorStop(.35, WD.ground[1]); g.addColorStop(1, WD.ground[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 10) ctx.lineTo(x, top(x)); ctx.lineTo(W + 10, H); ctx.fill();
    // path
    const P = PATHS[WD.path] || PATHS.dirt;
    const pTop = (x) => PATH_Y - 40 + Math.sin((x + cam) / 260) * 8;
    const pBot = (x) => PATH_Y + 46 + Math.sin((x + cam) / 190 + 1) * 9;
    ctx.fillStyle = P[0]; ctx.beginPath(); ctx.moveTo(-10, pTop(-10));
    for (let x = -10; x <= W + 10; x += 10) ctx.lineTo(x, pTop(x)); for (let x = W + 10; x >= -10; x -= 10) ctx.lineTo(x, pBot(x)); ctx.fill();
    ctx.strokeStyle = P[1]; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -10; x <= W + 10; x += 10) x < 0 ? ctx.moveTo(x, pBot(x)) : ctx.lineTo(x, pBot(x)); ctx.stroke();
    ctx.strokeStyle = P[2]; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -10; x <= W + 10; x += 10) x < 0 ? ctx.moveTo(x, pTop(x)) : ctx.lineTo(x, pTop(x)); ctx.stroke();
    if (WD.path === 'planks') {
      ctx.strokeStyle = P[1]; ctx.lineWidth = 3;
      for (let i = Math.floor(cam / 36); i < (cam + W) / 36 + 1; i++) { const x = i * 36 - cam; ctx.beginPath(); ctx.moveTo(x, pTop(x) + 2); ctx.lineTo(x - 4, pBot(x) - 2); ctx.stroke(); }
    } else if (WD.path === 'stone') {
      for (let i = Math.floor((cam - 80) / 92); i < (cam + W + 80) / 92; i++) {
        const x = i * 92 - cam + hash(i) * 16, y = PATH_Y + 4;
        ctx.fillStyle = '#7E8A96'; ctx.beginPath(); ctx.ellipse(x, y + 5, 38, 22, 0, 0, 7); ctx.fill();
        ctx.fillStyle = P[3]; ctx.beginPath(); ctx.ellipse(x, y, 38, 22, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x - 10, y - 7, 14, 6, 0, 0, 7); ctx.fill();
      }
    } else {
      for (let i = Math.floor((cam - 50) / 46); i < (cam + W + 50) / 46; i++) {
        if (hash(i * 2.9) < .45) continue;
        const x = i * 46 - cam + hash(i) * 30, y = PATH_Y - 20 + hash(i * 4.4) * 56;
        ctx.fillStyle = hash(i * 6.1) > .5 ? P[3] : P[4]; ctx.beginPath(); ctx.ellipse(x, y, 7 + hash(i) * 6, 4 + hash(i * 3) * 3, 0, 0, 7); ctx.fill();
      }
    }
    // between the hills and the path
    const dense = WD.items === 'lavender' || WD.items === 'tulips' ? 22 : (WD.items === 'sunflowers' ? 40 : 34);
    for (let i = Math.floor((cam - 60) / dense); i < (cam + W + 60) / dense; i++) {
      const x = i * dense - cam + hash(i * 1.3) * 16, h = hash(i * 8.8);
      const y = lerp(top(x) + 14, pTop(x) - 4, WD.items === 'sunflowers' ? .35 + hash(i * 2.2) * .6 : hash(i * 2.2));
      backItem(WD.items, x, y, t, i, h);
    }
    PH.forEach((p, i) => { const x = signX[i] - cam; if (x > -200 && x < W + 200) signpost(x, PATH_Y - 30, i + 1, t > p.vi_repeat_end, t, p.vi_repeat_end); });
    for (const c of coins) {
      const x = c.x - cam; if (t >= c.tc || x < -60 || x > W + 60) continue;
      const y = PATH_Y - 120 + Math.sin(t * 3 + c.x) * 10;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(x, y, 4, x, y, 50);
      gl.addColorStop(0, 'rgba(255,230,120,.6)'); gl.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 50, y - 50, 100, 100); ctx.restore();
      coinSprite(ctx, x, y, 24, t * 4 + c.x);
    }
    drawHero(t);
    for (let i = Math.floor((cam - 60) / 30); i < (cam + W + 60) / 30; i++) {
      const x = i * 30 - cam + hash(i * 7.7) * 20, y = pBot(x) + 30 + hash(i * 5.5) * 260;
      frontItem(WD.items, x, y, t, i, hash(i * 4.2));
    }
    if (WD.butterflies) drawButterflies(t);
    const fo = cam * 1.6;
    for (let i = Math.floor((fo - 80) / 26); i < (fo + W + 80) / 26; i++) {
      const x = i * 26 - fo + hash(i) * 14, hgt = 120 + hash(i * 3.3) * 200, sw = Math.sin(t * 1.8 + i * .4) * 14;
      ctx.fillStyle = hash(i * 9.1) > .5 ? WD.fg[0] : WD.fg[1];
      if (WD.items === 'snow') { ctx.beginPath(); ctx.ellipse(x, H, 50, hgt * .35, 0, Math.PI, 0); ctx.fill(); continue; }
      ctx.beginPath(); ctx.moveTo(x - 12, H); ctx.quadraticCurveTo(x + sw * .3, H - hgt * .5, x + sw, H - hgt); ctx.quadraticCurveTo(x + 4 + sw * .3, H - hgt * .5, x + 12, H); ctx.fill();
    }
  }
  function drawButterflies(t) {
    const cols = [['#FFB13D', '#FF7A1A'], ['#7FD6FF', '#3B9BE8'], ['#FF9AD0', '#E55AA8']];
    for (let i = 0; i < 3; i++) {
      const x = 540 + Math.sin(t * (.35 + i * .07) + i * 2) * 420 + Math.sin(t * 1.3 + i) * 40;
      const y = 1220 + i * 70 + Math.sin(t * .8 + i * 3) * 90;
      const f = Math.abs(Math.sin(t * 14 + i * 2));
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.7 + i) * .3);
      for (const s of [-1, 1]) {
        ctx.save(); ctx.scale(s * (.25 + .75 * f), 1);
        ctx.fillStyle = cols[i][0]; ctx.beginPath(); ctx.ellipse(13, -10, 15, 12, -.5, 0, 7); ctx.fill();
        ctx.fillStyle = cols[i][1]; ctx.beginPath(); ctx.ellipse(10, 9, 10, 8, .5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(15, -12, 4, 0, 7); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#3A2A1A'; ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 13, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------- hero: Sprout
  function talkAmount(t) {
    for (const p of PH) for (const list of [p.vi_words, p.vi_words_repeat]) for (const w of list || []) {
      if (t >= w.t0 && t <= w.t1) { const k = (t - w.t0) / Math.max(.05, w.t1 - w.t0); return .35 + .65 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round((w.t1 - w.t0) / .16)))); }
    }
    return 0;
  }
  const CAST = window.GROVE_CAST;
  const HERO_ID = (T.cast && T.cast.hero && CAST[T.cast.hero]) ? T.cast.hero : 'sprout';
  const HERO = CAST[HERO_ID];
  function drawHero(t) {
    const cam = camX(t), spd = speed(t), phase = cam / 34, walking = clamp((spd - 20) / 60, 0, 1);
    const bob = Math.abs(Math.sin(phase)) * 12 * walking + Math.sin(t * 2.2) * 3;
    let jump = 0;
    PH.forEach((p) => { const k = span(t, p.vi_repeat_end + .05, p.vi_repeat_end + .65); if (k > 0 && k < 1) jump = Math.max(jump, Math.sin(k * Math.PI) * 70); });
    if (t > OUT0) { const k = ((t - OUT0) % 1.1) / 1.1; jump = Math.max(jump, Math.sin(k * Math.PI) * 90 * (t < DUR - .4 ? 1 : 0)); }
    const x = HERO_X, gy = PATH_Y + 6, y = gy - bob - jump;
    const state = {
      t, phase, walking, jump, talk: talkAmount(t),
      turn: PH.some((p) => t > p.vi_repeat_start - .2 && t < p.vi_repeat_end + .2),
      think: PH.some((p) => t > p.guess_start && t < p.nat_reveal),
      happy: PH.some((p) => t > p.vi_repeat_end && t < p.vi_repeat_end + 1.2) || t > OUT0,
      wave: t < INTRO_END + .3, hat: WD.hat, scarf: WD.scarf, scarfLight: mixHex(WD.scarf, '#FFFFFF', .15),
    };
    ctx.fillStyle = `rgba(30,70,20,${.28 - jump / 600})`; ctx.beginPath(); ctx.ellipse(x, gy + 6, 90 - jump / 6, 18, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.scale(1.22, 1.22);
    const sq = 1 + Math.sin(phase * 2) * .025 * walking; ctx.scale(1 / sq, sq);
    window.drawGroveHero(ctx, HERO, state);
    if (state.think) {
      const p = PH.find((q) => t > q.guess_start && t < q.nat_reveal), k = outBack(span(t, p.guess_start, p.guess_start + .3));
      ctx.save(); ctx.translate(96, -280); ctx.scale(k, k);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(-34, 44, 10, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-46, 62, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#2E7D32'; ctx.font = '1000 52px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 2);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- atmosphere
  function drawAtmos(t) {
    const u = t / DUR, S = sky(u), parts = WD.particles;
    const has = (k) => parts.includes(k), n = (k) => parts.filter((x) => x === k).length;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (has('pollen') || has('dust')) for (let i = 0; i < 46; i++) {
      const x = ((hash(i * 3.1) * W + t * (12 + hash(i) * 22) + Math.sin(t * .6 + i) * 30) % W + W) % W;
      const y = ((hash(i * 7.9) * 1500 + 300 - t * (8 + hash(i * 2) * 14)) % 1500 + 1500) % 1500 + 260;
      const r = 2 + hash(i * 5.3) * 3.5, a = .35 + .35 * Math.sin(t * 2 + i), c = has('dust') ? '255,220,160' : '255,250,200';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    }
    const ff = has('fireflies') ? 1 : (S.gold > .2 ? (S.gold - .2) : 0);
    if (ff > 0) for (let i = 0; i < 30; i++) {
      const x = 60 + hash(i * 4.4) * 960 + Math.sin(t * .9 + i) * 40, y = 1180 + hash(i * 6.6) * 600 + Math.cos(t * .7 + i * 2) * 36;
      const a = ff * (.5 + .5 * Math.sin(t * 3 + i * 1.7));
      const g = ctx.createRadialGradient(x, y, 0, x, y, 24); g.addColorStop(0, `rgba(255,240,140,${a})`); g.addColorStop(1, 'rgba(255,240,140,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 24, y - 24, 48, 48);
    }
    if (has('sparkles')) for (let i = 0; i < 26; i++) {
      const x = hash(i * 8.1) * W, y = 1000 + hash(i * 2.9) * 880, a = Math.max(0, Math.sin(t * 2.5 + i * 2.1)), r = 6 + hash(i) * 8;
      ctx.fillStyle = `rgba(255,255,230,${a * .9})`; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * .25, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * .25, y); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x, y + r * .25); ctx.lineTo(x + r, y); ctx.lineTo(x, y - r * .25); ctx.fill();
    }
    ctx.restore();
    if (has('snow')) for (let i = 0; i < 70 * n('snow'); i++) {
      const sp = 60 + hash(i * 3) * 90, r = 2 + hash(i * 5) * 5;
      const x = ((hash(i * 1.7) * W + Math.sin(t * .8 + i) * 40 - t * 12) % W + W) % W, y = ((hash(i * 2.3) * H + t * sp) % H);
      ctx.fillStyle = `rgba(255,255,255,${.6 + hash(i) * .4})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    if (has('rain')) { ctx.strokeStyle = 'rgba(220,240,255,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = ((hash(i * 1.9) * W - t * 160) % W + W) % W, y = ((hash(i * 3.7) * H + t * 1300) % H); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 34); ctx.stroke(); } }
    const leafN = n('leaves') * 9 + n('petals') * 14;
    for (let i = 0; i < leafN; i++) {
      const per = 7 + hash(i) * 5, k = ((t + hash(i * 3) * per) % per) / per;
      const x = W + 80 - k * (W + 300) + Math.sin(t * 2 + i) * 40, y = 300 + hash(i * 9) * 1100 + k * 260 + Math.sin(t * 1.5 + i) * 50;
      const petal = has('petals') && (!has('leaves') || i % 2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.scale(1, Math.sin(t * 3 + i));
      ctx.fillStyle = petal ? (i % 3 ? '#FFC6D9' : '#FFFFFF') : ['#F4B33E', '#E8603A', '#FFD84D'][i % 3];
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -10, 12, 0); ctx.quadraticCurveTo(0, 10, -12, 0); ctx.fill(); ctx.restore();
    }
    const [sx, sy] = sunPos(u);
    let g = ctx.createRadialGradient(sx, sy, 50, sx, sy, 1500);
    g.addColorStop(0, WD.night ? 'rgba(160,190,255,.08)' : `rgba(255,214,140,${.10 + .14 * S.gold})`); g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(540, 900, 600, 540, 960, 1300);
    g.addColorStop(0, 'rgba(0,30,10,0)'); g.addColorStop(1, WD.night ? 'rgba(0,5,30,.55)' : 'rgba(0,30,10,.42)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // ---------------------------------------------------------------- FX canvas
  function star(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  let coinTgt = null;
  const coinTarget = () => { if (!coinTgt) { const r = $('coinPill').getBoundingClientRect(); coinTgt = [r.left + 36, r.top + r.height / 2]; } return coinTgt; };
  function drawFx(t) {
    fx.clearRect(0, 0, W, H);
    for (const e of T.fx || []) {
      const k = (t - e.t) / 1.1; if (k < 0 || k > 1) continue;
      for (let i = 0; i < e.count; i++) {
        const a = hash(e.t * 10 + i) * Math.PI * 2, v = (180 + hash(i * 3 + e.t) * 520) * e.power;
        const x = e.x + Math.cos(a) * v * outCubic(k), y = e.y + Math.sin(a) * v * outCubic(k) + 260 * k * k;
        fx.globalAlpha = 1 - k; fx.fillStyle = i % 3 ? '#FFE45C' : '#FFFFFF';
        star(fx, x, y, (8 + hash(i) * 10) * (1 - k * .5), k * 6 + i);
      }
    }
    fx.globalAlpha = 1;
    const tgt = coinTarget();
    for (const c of coins) {
      const k = (t - c.tc) / .7; if (k < 0 || k > 1) continue;
      const x0 = HERO_X + 10, y0 = PATH_Y - 120;
      const e = outCubic(k), x = lerp(x0, tgt[0], e), y = lerp(y0, tgt[1], e) - Math.sin(k * Math.PI) * 220;
      coinSprite(fx, x, y, 24 * (1 - k * .4), t * 12);
      fx.fillStyle = `rgba(255,255,255,${1 - k})`; fx.font = '1000 34px Nunito'; fx.textAlign = 'center'; fx.fillText('+1', x0, y0 - 40 - k * 60);
    }
    if (t > OUT0) {
      const k0 = t - OUT0;
      for (let i = 0; i < 90; i++) {
        const d = hash(i * 1.7) * .5, k = k0 - d; if (k < 0) continue;
        const a = -Math.PI / 2 + (hash(i * 2.9) - .5) * 2.2, v = 700 + hash(i * 4.1) * 900;
        const x = 540 + Math.cos(a) * v * k * .9 + Math.sin(k * 4 + i) * 30, y = 1300 + Math.sin(a) * v * k + 900 * k * k;
        if (y > H + 40) continue;
        fx.save(); fx.translate(x, y); fx.rotate(k * 8 + i); fx.scale(1, Math.sin(k * 10 + i));
        fx.fillStyle = ['#FFD84D', '#FF6FA3', '#7ED957', '#6FD3FF', '#FF8A4C', '#FFFFFF'][i % 6];
        if (i % 2) fx.fillRect(-9, -5, 18, 10); else { fx.beginPath(); fx.moveTo(-12, 0); fx.quadraticCurveTo(0, -10, 12, 0); fx.quadraticCurveTo(0, 10, -12, 0); fx.fill(); }
        fx.restore();
      }
    }
  }

  // ---------------------------------------------------------------- DOM
  const L = T.language || {};
  const st = $('stage').style;
  st.setProperty('--a1', WD.card[0]); st.setProperty('--a2', WD.card[1]); st.setProperty('--a3', WD.card[2]); st.setProperty('--gold', WD.border);
  $('flagImg').src = `flags/${L.flag || 'xx'}.png`;
  $('flagImg').onerror = () => { $('flagImg').parentNode.style.display = 'none'; };
  $('brandTop').textContent = T.brand_top || 'VELOCITY';
  $('brandBottom').textContent = T.brand_bottom || (L.name || '').toUpperCase();
  $('hookLang').textContent = L.name || '';
  $('hookN').textContent = PH.length;
  document.querySelectorAll('.heroName').forEach((e) => { e.textContent = HERO.name; });
  $('gLang').textContent = L.name || '';
  $('natLabel').textContent = L.native_label || (L.native || '').toUpperCase();
  $('sayTag').textContent = L.translit_label || 'SAY IT LIKE';
  $('outroHandle').textContent = T.handle || '';
  $('outroXp').textContent = `+${PH.length * 10} XP`;
  $('askNums').textContent = PH.map((_, i) => i + 1).join(', ').replace(/, (\d+)$/, ' or $1');
  const STAR_SVG = '<svg viewBox="0 0 40 40"><path d="M20 2.5 L25.3 14.2 L38 15.6 L28.4 24.3 L31.1 37 L20 30.5 L8.9 37 L11.6 24.3 L2 15.6 L14.7 14.2Z" fill="#FFD84D" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  for (let i = 0; i < 3; i++) $('star' + i).innerHTML = STAR_SVG;
  for (let i = PH.length; i < 3; i++) $('node' + i).style.display = 'none';
  if (L.rtl) $('tiles').style.direction = 'rtl';
  const PRAISE = ['PERFECT!', 'AWESOME!', 'NAILED IT!', 'GREAT JOB!', 'SUPER!'];

  function fitText(el, maxH, start, min) {
    let s = start; el.style.fontSize = s + 'px';
    while (s > min && (el.scrollHeight > maxH || el.scrollWidth > el.clientWidth + 1)) { s -= 2; el.style.fontSize = s + 'px'; }
    return s;
  }
  // one tile per spoken word (TTS word timings), so scripts without spaces (Japanese, Chinese, Thai) still split sensibly
  function tileWords(p) {
    const wl = p.vi_words;
    if (Array.isArray(wl) && wl.length && wl.every((w) => w && String(w.text || '').trim())) return wl.map((w) => String(w.text).trim());
    const s = String(p.native || '');
    if (L.char_tiles || !/\s/.test(s.trim())) {
      return Array.from(s.replace(/\s+/g, '')).reduce((acc, ch) => {
        if (/[\p{P}\p{S}]/u.test(ch) && acc.length) acc[acc.length - 1] += ch; else acc.push(ch);
        return acc;
      }, []);
    }
    return s.split(/\s+/).filter(Boolean);
  }
  const built = PH.map(() => null);
  let current = -1;
  function build(i) {
    const p = PH[i];
    $('questNo').textContent = `QUEST ${i + 1}/${PH.length}`;
    $('questCat').textContent = `${T.category.english} · ${T.category.native}`;
    const en = $('enText'); en.innerHTML = '';
    const ew = p.english.split(/\s+/).filter(Boolean);
    ew.forEach((w, k) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; en.appendChild(s); if (k < ew.length - 1) en.appendChild(document.createTextNode(' ')); });
    fitText(en, 170, 68, 44);
    const tl = $('tiles'); tl.innerHTML = '';
    tileWords(p).forEach((w) => { const s = document.createElement('span'); s.className = 'tile'; s.textContent = w; tl.appendChild(s); });
    let fs = 62; tl.querySelectorAll('.tile').forEach((x) => x.style.fontSize = fs + 'px');
    const tooBig = () => tl.scrollHeight > 190 || [...tl.children].some((x) => x.offsetWidth > tl.clientWidth);
    while (fs > 30 && tooBig()) { fs -= 3; tl.querySelectorAll('.tile').forEach((x) => { x.style.fontSize = fs + 'px'; x.style.padding = `${fs * .11}px ${fs * .3}px ${fs * .14}px`; }); }
    const tr = (p.transliteration || '').trim();
    $('sayText').textContent = tr.replace(/-/g, '\u2011');  // break between words, never inside one
    $('sayLike').style.display = tr ? 'flex' : 'none';
    fitText($('sayText'), 108, 44, 28);
    built[i] = { en: [...en.querySelectorAll('.w')], tiles: [...tl.querySelectorAll('.tile')] };
    const aTop = 262 + $('quest').offsetHeight + 20;
    $('answer').style.top = aTop + 'px';
    $('guess').style.top = aTop + 'px';
    const aBottom = aTop + $('answer').offsetHeight;
    $('turn').style.top = (aBottom + 30) + 'px';
    $('praise').style.top = (aBottom + 6) + 'px';
  }
  function activeIndex(words, n, t) {
    if (!words || !words.length) return -1;
    let k = -1; for (let i = 0; i < words.length; i++) if (t >= words[i].t0 && t <= words[i].t1 + .04) k = i;
    if (k < 0) return -1;
    return words.length === n ? k : Math.min(n - 1, Math.floor(k * n / words.length));
  }
  function spokenUpTo(words, n, t) {
    if (!words || !words.length || t < words[0].t0) return -1;
    let k = 0; for (let i = 0; i < words.length; i++) if (t >= words[i].t0) k = i;
    return words.length === n ? k : Math.min(n - 1, Math.floor(k * n / words.length));
  }
  function setCard(el, k, dy) { el.style.opacity = k <= 0 ? 0 : Math.min(1, k * 1.6); el.style.transform = `translateY(${(1 - k) * dy}px) scale(${.85 + .15 * k})`; }

  function updateDom(t) {
    // hook: on screen from frame 0, no logo splash
    const hk = t < INTRO_END + .25 ? Math.min(outBack(span(t, 0, .3)), 1 - sm(span(t, INTRO_END - .15, INTRO_END + .2))) : 0;
    $('hook').style.opacity = clamp(hk * 1.4, 0, 1);
    $('hook').style.transform = `translateY(${(1 - hk) * 40}px) scale(${.8 + .2 * hk}) rotate(${Math.sin(t * 6) * 1.2 * hk}deg)`;

    let i = -1; PH.forEach((p, k) => { if (t >= p.start - .02 && t < (k === PH.length - 1 ? OUT0 : p.end)) i = k; });
    if (i !== current && i >= 0) { build(i); current = i; }
    const p = PH[i];
    if (p) {
      const cIn = outBack(span(t, p.start - .05, p.start + .4));
      const cOut = 1 - sm(span(t, p.end - .32, p.end - .02));
      const lastOut = i === PH.length - 1 ? 1 - sm(span(t, OUT0 - .1, OUT0 + .2)) : cOut;
      setCard($('quest'), Math.min(cIn, lastOut), -120);
      // guess window: countdown card where the answer will land
      const gs = p.guess_start ?? p.nat_reveal, gLen = Math.max(.01, p.nat_reveal - gs);
      const gk = gLen > .3 ? Math.min(outBack(span(t, gs - .05, gs + .3)), 1 - sm(span(t, p.nat_reveal - .12, p.nat_reveal + .05))) : 0;
      setCard($('guess'), gk, 60);
      const left = Math.max(0, p.nat_reveal - t);
      $('gNum').textContent = Math.max(1, Math.ceil(left / gLen * 3));
      $('gArc').style.strokeDashoffset = 327 * (1 - clamp(left / gLen, 0, 1));
      $('gNum').style.transform = `scale(${1 + .25 * Math.max(0, 1 - ((left / gLen * 3) % 1) * 4)})`;
      const ak = Math.min(outBack(span(t, p.nat_reveal - .05, p.nat_reveal + .38)), lastOut);
      setCard($('answer'), ak, 140);
      const B = built[i];
      const ea = activeIndex(p.en_words, B.en.length, t);
      B.en.forEach((s, k) => s.classList.toggle('on', k === ea));
      const rep = t >= p.vi_repeat_start - .05, words = rep ? p.vi_words_repeat : p.vi_words;
      const act = activeIndex(words, B.tiles.length, t), done = spokenUpTo(words, B.tiles.length, t);
      B.tiles.forEach((s, k) => {
        s.classList.toggle('on', k === act);
        s.classList.toggle('spoken', k !== act && k <= done);
        const pop = k === act ? 1 : 0, appear = outBack(span(t, p.nat_reveal + k * .06, p.nat_reveal + k * .06 + .35));
        s.style.transform = `translateY(${(1 - appear) * 40 - pop * 10}px) scale(${(.6 + .4 * appear) * (1 + pop * .07)})`;
        s.style.opacity = clamp(appear * 2, 0, 1);
      });
      const sk = outBack(span(t, p.nat_reveal + .25, p.nat_reveal + .6));
      $('sayLike').style.transform = `scale(${.7 + .3 * sk})`; $('sayLike').style.opacity = clamp(sk * 2, 0, 1);
      $('sayLike').classList.toggle('on', t >= p.vi_start && t <= p.vi_end + .1 || t >= p.vi_repeat_start && t <= p.vi_repeat_end + .1);
      const tk = Math.min(outBack(span(t, p.vi_repeat_start - .35, p.vi_repeat_start + .05)), 1 - sm(span(t, p.vi_repeat_end + .05, p.vi_repeat_end + .3)));
      $('turn').style.opacity = clamp(tk * 1.5, 0, 1);
      $('turn').style.transform = `translateX(-50%) scale(${.6 + .4 * tk})`;
      document.querySelectorAll('#turn .ring').forEach((r, k) => { const q = ((t * 1.3 + k * .5) % 1); r.style.opacity = tk > .5 ? (1 - q) * .9 : 0; r.style.transform = `scale(${1 + q * .9})`; });
      const pk = span(t, p.vi_repeat_end + .02, p.vi_repeat_end + 1.1);
      $('praise').style.opacity = pk > 0 && pk < 1 ? clamp((1 - pk) * 3, 0, 1) : 0;
      $('praiseText').textContent = PRAISE[i % PRAISE.length];
      $('praise').style.transform = `translateY(${-pk * 60}px) scale(${outBack(clamp(pk * 4, 0, 1)) * (1 - pk * .1)}) rotate(-4deg)`;
    } else {
      for (const id of ['quest', 'answer', 'guess', 'turn', 'praise']) $(id).style.opacity = 0;
    }
    const got = coins.filter((c) => t >= c.tc + .7).length, doneN = PH.filter((q) => t >= q.vi_repeat_end + .3).length;
    $('coins').textContent = got; $('xp').textContent = doneN * 10;
    $('coinPill').style.transform = `scale(${coins.some((c) => t >= c.tc + .7 && t < c.tc + .95) ? 1.12 : 1})`;
    let prog = 0; const NP = [34, 56, 78];
    PH.forEach((q, k) => {
      const nd = $('node' + k); if (!nd) return;
      const d = t >= q.vi_repeat_end + .3;
      nd.classList.toggle('done', d); nd.classList.toggle('active', !d && t >= q.start);
      nd.style.transform = `scale(${1 + .3 * Math.sin(Math.PI * span(t, q.vi_repeat_end + .3, q.vi_repeat_end + .7))})`;
      if (d) prog = NP[k]; else if (t >= q.start) prog = Math.max(prog, lerp(k ? NP[k - 1] : 0, NP[k], span(t, q.start, q.vi_repeat_end + .3)));
    });
    if (t > OUT0) prog = lerp(78, 100, span(t, OUT0, OUT0 + .6));
    $('vineFill').style.width = prog + '%';
    $('chest').style.transform = t > OUT0 ? `scale(${1 + .25 * Math.sin(Math.PI * span(t, OUT0 + .4, OUT0 + .9))}) rotate(${Math.sin(t * 20) * 6 * (1 - span(t, OUT0 + .4, OUT0 + 1))}deg)` : '';
    const ok = outBack(span(t, OUT0 + .1, OUT0 + .6));
    $('outro').style.opacity = t > OUT0 ? clamp(ok * 1.5, 0, 1) : 0;
    $('outro').style.transform = `translateY(${(1 - ok) * 120}px) scale(${.75 + .25 * ok})`;
    for (let k = 0; k < 3; k++) { const s2 = outBack(span(t, OUT0 + .45 + k * .22, OUT0 + .8 + k * .22)); $('star' + k).style.transform = `scale(${s2}) rotate(${(1 - s2) * -90}deg)`; }
    const ak2 = outBack(span(t, OUT0 + 1.1, OUT0 + 1.5));
    $('ask').style.transform = `scale(${ak2}) rotate(${Math.sin(t * 5) * 2}deg)`;
  }

  window.seek = (t) => { t = clamp(t, 0, DUR); drawWorld(t); drawAtmos(t); updateDom(t); drawFx(t); };
  window.groveWorld = WD.id;

  async function ready() {
    const text = [T.brand, T.hook, T.handle, T.category.english, T.category.native, ...PH.flatMap((p) => [p.english, p.native, p.transliteration || '']),
      'QUEST COMPLETE PERFECT AWESOME NAILED GREAT SUPER YOUR TURN SAY IT XP FOLLOW GUESS Can you say these in How many did get Comment or before Sprout 0123456789'].join(' ');
    for (const w of [800, 900, 1000]) { await document.fonts.load(`${w} 40px Nunito`, text); await document.fonts.load(`${w} 40px NotoSans`, text); await document.fonts.load(`${w} 40px NotoScript`, text); }
    await document.fonts.load('italic 800 40px Nunito', text);
    await document.fonts.ready;
    try { await $('flagImg').decode(); } catch (e) { /* no flag image for this language */ }
    window.seek(0);
    window.sceneReady = true;
  }
  ready();

  if (window.__AUDIO_SRC__) {
    const a = new Audio(window.__AUDIO_SRC__);
    document.addEventListener('click', () => { a.currentTime = 0; a.play(); const loop = () => { window.seek(a.currentTime); if (!a.paused) requestAnimationFrame(loop); }; loop(); });
  }
})();
