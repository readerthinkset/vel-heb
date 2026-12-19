/* Grove Quest cast: 12 round little adventurers sharing one body plan (so they walk, talk, think and cheer the same way),
 * each with its own colours, ears, face, tail and wings. T.cast.hero picks one; grove_cast.py rotates them. */
window.GROVE_CAST = {
  sprout: { name: 'Sprout', body: ['#D4FF8A', '#7ED957', '#3E9E3A'], belly: '#F8FFE6', arm: '#4FAE3E', feet: '#2E7A32', ears: 'sprout' },
  fox: { name: 'Fennel', body: ['#FFC98A', '#FF8A3D', '#D9621E'], belly: '#FFF6EA', arm: '#E8732A', feet: '#5A2E14', ears: 'fox', inner: '#FFE6D2', muzzle: '#FFF6EA', nose: '#2A1A12', tail: 'fox' },
  bunny: { name: 'Mochi', body: ['#FFFFFF', '#F6F0F6', '#DCD0E0'], belly: '#FFFFFF', arm: '#EAE0EE', feet: '#E2D6E6', ears: 'bunny', inner: '#FFB6CC', nose: '#FF8FB4', tail: 'puff' },
  panda: { name: 'Bao', body: ['#FFFFFF', '#F4F4F4', '#D8D8D8'], belly: '#FFFFFF', arm: '#2A2A2E', feet: '#2A2A2E', ears: 'round', earCol: '#2A2A2E', inner: '#2A2A2E', patches: '#2A2A2E', nose: '#2A2A2E' },
  cat: { name: 'Miso', body: ['#FFDDA8', '#F2A54A', '#C97A2A'], belly: '#FFF4E0', arm: '#E09440', feet: '#B86E24', ears: 'cat', inner: '#FFB6A6', muzzle: '#FFF4E0', nose: '#FF8FA0', whiskers: true, tail: 'cat', stripes: '#D9852E' },
  penguin: { name: 'Pip', body: ['#6A80B4', '#34467A', '#1C2848'], belly: '#FFFFFF', arm: '#2C3C6C', feet: '#FF9A1E', beak: '#FF9A1E', flippers: true },
  frog: { name: 'Ribbit', body: ['#D2F58A', '#7CCB45', '#4E9A2E'], belly: '#F4FFD6', arm: '#6CB83E', feet: '#4E9A2E', eyesTop: true, hatLift: -46 },
  bear: { name: 'Bruno', body: ['#DDAE80', '#A8703E', '#7A4A22'], belly: '#F2D8B0', arm: '#955F30', feet: '#5E3A1C', ears: 'round', earCol: '#8A5A2E', inner: '#F2C8A0', muzzle: '#F2D8B0', nose: '#3A2414' },
  chick: { name: 'Sunny', body: ['#FFF7A8', '#FFE14D', '#F2B81E'], belly: '#FFFBD8', arm: '#F5C430', feet: '#FF9A1E', beak: '#FF9A1E', tuft: true },
  koala: { name: 'Kiki', body: ['#DCE2EA', '#A9B4C2', '#7E8A9A'], belly: '#F0F3F7', arm: '#98A4B4', feet: '#6E7A8A', ears: 'koala', inner: '#F6F7FA', nose: '#3A3A44', bigNose: true },
  owl: { name: 'Hoot', body: ['#E0BC92', '#A87A4E', '#7A5230'], belly: '#F6E6CC', arm: '#8E6440', feet: '#FF9A1E', ears: 'tufts', beak: '#FFB02E', eyeRings: '#FFF1C8' },
  dragon: { name: 'Ember', body: ['#BDF3E4', '#5CCFB0', '#2E9A84'], belly: '#FFF0C8', arm: '#4FBFA0', feet: '#2E8A76', ears: 'horns', wings: '#B48CF0', tail: 'dragon' },
};

/* Draws the hero with its feet at (0,0) in the current transform. s = {t, phase, walking, talk, turn, happy, think, wave, jump, hat, scarf} */
window.drawGroveHero = function (ctx, C, s) {
  const { t, phase, walking, talk, turn, happy, think, wave, jump } = s;
  const fill = (c) => { ctx.fillStyle = c; };
  const ell = (x, y, rx, ry, rot = 0, a0 = 0, a1 = Math.PI * 2) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, a0, a1); ctx.fill(); };
  const circ = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const B = C.body;

  // ---- tail (behind everything)
  const tw = Math.sin(t * 4) * .15 + Math.sin(phase) * .1 * walking;
  if (C.tail === 'fox') {
    ctx.save(); ctx.translate(-70, -50); ctx.rotate(-.5 + tw);
    const g = ctx.createLinearGradient(0, 0, -110, -60); g.addColorStop(0, B[1]); g.addColorStop(.7, B[2]); g.addColorStop(.78, '#FFF6EA'); g.addColorStop(1, '#FFFFFF');
    fill(g); ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(-60, 40, -125, -40); ctx.quadraticCurveTo(-70, -60, 0, -20); ctx.fill(); ctx.restore();
  } else if (C.tail === 'cat') {
    ctx.save(); ctx.strokeStyle = B[2]; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-70, -40); ctx.quadraticCurveTo(-130, -40 + tw * 40, -120, -120 + tw * 30); ctx.stroke(); ctx.restore();
  } else if (C.tail === 'puff') { fill('#FFFFFF'); circ(-82, -48, 22); }
  else if (C.tail === 'dragon') {
    ctx.save(); ctx.translate(-70, -40); ctx.rotate(tw * .6);
    fill(B[2]); ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(-70, 10, -120, -30); ctx.lineTo(-104, -10); ctx.quadraticCurveTo(-60, 30, 0, 18); ctx.fill();
    fill(C.wings); ctx.beginPath(); ctx.moveTo(-120, -30); ctx.lineTo(-140, -50); ctx.lineTo(-128, -20); ctx.fill(); ctx.restore();
  }
  // ---- dragon wings
  if (C.wings) {
    const f = Math.sin(t * 6) * .18;
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(d * 60, -140); ctx.rotate(d * (-.3 + f)); ctx.scale(d, 1);
      fill(C.wings); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(80, -70); ctx.quadraticCurveTo(70, -30, 96, -20); ctx.quadraticCurveTo(60, -10, 70, 20); ctx.quadraticCurveTo(40, 10, 0, 30); ctx.fill(); ctx.restore();
    }
  }
  // ---- feet
  const fA = Math.sin(phase) * 16 * walking;
  fill(C.feet); ell(-30 + fA, -8, 26, 15); ell(30 - fA, -8, 26, 15);
  // ---- scarf tail
  const wv = Math.sin(t * 7) * 8;
  fill(s.scarf); ctx.beginPath(); ctx.moveTo(-40, -92); ctx.quadraticCurveTo(-90, -96 + wv, -122, -78 - wv); ctx.lineTo(-114, -58 - wv); ctx.quadraticCurveTo(-84, -70 + wv, -38, -72); ctx.fill();
  // ---- ears (behind the head)
  const ew = Math.sin(t * 3) * .06 + Math.sin(phase) * .05 * walking - jump / 900;
  if (C.ears === 'fox' || C.ears === 'cat') {
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(d * 52, -170); ctx.rotate(d * (.3 + ew));
      const h = C.ears === 'fox' ? 80 : 60;
      fill(C.ears === 'fox' ? B[1] : B[1]); ctx.beginPath(); ctx.moveTo(-32, 20); ctx.quadraticCurveTo(-6, -h * .6, 0, -h); ctx.quadraticCurveTo(10, -h * .6, 32, 20); ctx.fill();
      fill(C.inner); ctx.beginPath(); ctx.moveTo(-17, 14); ctx.quadraticCurveTo(-4, -h * .45, 0, -h * .72); ctx.quadraticCurveTo(6, -h * .45, 17, 14); ctx.fill();
      if (C.ears === 'fox') { fill('#2A1A12'); ctx.beginPath(); ctx.moveTo(-6, -h * .75); ctx.lineTo(0, -h); ctx.lineTo(7, -h * .75); ctx.fill(); }
      ctx.restore();
    }
  } else if (C.ears === 'bunny') {
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(d * 34, -176); ctx.rotate(d * (.18 + ew * 2) + (d > 0 ? Math.sin(t * 2) * .08 : 0));
      fill(B[1]); ell(0, -70, 26, 78); fill(C.inner); ell(0, -66, 13, 60); ctx.restore();
    }
  } else if (C.ears === 'round' || C.ears === 'koala') {
    const r = C.ears === 'koala' ? 44 : 32;
    for (const d of [-1, 1]) { fill(C.earCol || B[2]); circ(d * 70, -172, r); fill(C.inner); circ(d * 70, -170, r * .55); }
    if (C.ears === 'koala') { fill('#FFFFFF'); for (const d of [-1, 1]) for (let k = 0; k < 5; k++) circ(d * (70 + Math.cos(k) * 30), -172 + Math.sin(k * 1.3) * 30, 7); }
  } else if (C.ears === 'tufts') {
    for (const d of [-1, 1]) { fill(B[2]); ctx.beginPath(); ctx.moveTo(d * 40, -180); ctx.lineTo(d * 78, -236); ctx.lineTo(d * 82, -160); ctx.fill(); }
  } else if (C.ears === 'horns') {
    for (const d of [-1, 1]) { fill('#FFF0C8'); ctx.beginPath(); ctx.moveTo(d * 30, -182); ctx.quadraticCurveTo(d * 46, -236, d * 66, -244); ctx.quadraticCurveTo(d * 58, -206, d * 60, -176); ctx.fill(); }
  }
  // ---- body
  const bg = ctx.createRadialGradient(-30, -150, 20, 0, -100, 120);
  bg.addColorStop(0, B[0]); bg.addColorStop(.5, B[1]); bg.addColorStop(1, B[2]);
  fill(bg); ell(0, -100, 92, 96);
  if (C.stripes) { ctx.strokeStyle = C.stripes; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const x of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(x, -194); ctx.lineTo(x * 1.2, -170); ctx.stroke(); } }
  fill('rgba(255,255,255,.35)'); ell(-38, -152, 26, 15, -.6);
  if (C.flippers) { fill(C.belly); ell(0, -82, 66, 78); } else { fill(C.belly); ell(0, -52, 54, 38); }
  if (C.wings) { ctx.strokeStyle = 'rgba(255,220,150,.6)'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-30, -60 + k * 14); ctx.quadraticCurveTo(0, -54 + k * 14, 30, -60 + k * 14); ctx.stroke(); } }
  // ---- arms / flippers / wings
  const aw = Math.sin(t * 10) * .35, up = turn || happy || wave;
  ctx.strokeStyle = C.arm; ctx.lineCap = 'round'; ctx.lineWidth = C.flippers ? 26 : 20;
  ctx.beginPath(); ctx.moveTo(-80, -86); ctx.lineTo(-104, -50 + Math.sin(phase) * 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, -86);
  if (think) ctx.lineTo(40, -70); else if (up) ctx.lineTo(118 + aw * 20, -152 - aw * 10); else ctx.lineTo(104, -50 - Math.sin(phase) * 8);
  ctx.stroke();
  // ---- scarf
  fill(s.scarfLight); ell(0, -80, 86, 17, 0, 0, Math.PI); fill(s.scarf); ctx.fillRect(-86, -88, 172, 10);
  // ---- face
  const ey0 = C.eyesTop ? -176 : -124;
  if (C.eyesTop) { fill(B[1]); circ(-34, -176, 36); circ(48, -176, 36); }
  if (C.patches) { fill(C.patches); ell(-26, -120, 26, 32, .5); ell(42, -120, 26, 32, -.5); }
  if (C.eyeRings) { fill(C.eyeRings); circ(-26, -124, 34); circ(42, -124, 34); }
  if (C.muzzle) { fill(C.muzzle); ell(10, -92, 44, 28); }
  const blink = ((t + .3) % 3.7) < .12 ? .1 : 1;
  const look = think ? 10 : (talk > 0 || turn ? 6 : 0), lookY = think ? -8 : 0;
  for (const d of [-1, 1]) {
    const ex = d * (C.eyesTop ? 41 : 33) + 8, ey = ey0;
    if (happy && !talk) { ctx.strokeStyle = C.patches ? '#FFFFFF' : '#1B2A1A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(ex, ey + 6, 15, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue; }
    fill('#1B2A1A'); ell(ex + look, ey + lookY, 17, 22 * blink);
    if (blink > .5) { fill('#fff'); circ(ex + look + 6, ey + lookY - 9, 7); circ(ex + look - 6, ey + lookY + 7, 3.5); }
  }
  fill('rgba(255,120,140,.55)'); ell(-44, -96, 16, 10); ell(60, -96, 16, 10);
  if (C.whiskers) { ctx.strokeStyle = 'rgba(80,50,30,.6)'; ctx.lineWidth = 3; for (const d of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(10 + d * 36, -94 + k * 6); ctx.lineTo(10 + d * 78, -98 + k * 14); ctx.stroke(); } }
  const mo = talk || (happy ? .55 : 0);
  if (C.beak) {
    // beak: the lower half drops open with each syllable, showing the mouth inside (kept above the scarf)
    const open = Math.min(1, mo) * 15, by = -132;
    if (open > .6) {
      fill('#5A1622'); ell(12, by + 20 + open * .45, 15, 3 + open * .6);
      fill('#FF7F8F'); ell(12, by + 24 + open * .7, 8, 2 + open * .28);
    }
    fill(mixDark(C.beak)); ctx.beginPath(); ctx.moveTo(-1, by + 16 + open * .75); ctx.quadraticCurveTo(12, by + 13 + open * .75, 25, by + 16 + open * .75); ctx.quadraticCurveTo(17, by + 25 + open, 12, by + 30 + open); ctx.quadraticCurveTo(7, by + 25 + open, -1, by + 16 + open * .75); ctx.fill();
    fill(C.beak); ctx.beginPath(); ctx.moveTo(-8, by + 2 - open * .2); ctx.quadraticCurveTo(12, by - 6 - open * .2, 32, by + 2 - open * .2);
    ctx.quadraticCurveTo(22, by + 14, 12, by + 26 - open * .3); ctx.quadraticCurveTo(2, by + 14, -8, by + 2 - open * .2); ctx.fill();
    fill('rgba(255,255,255,.45)'); ell(4, by + 2, 6, 3, -.3);
  } else {
    if (C.nose) { fill(C.nose); if (C.bigNose) ell(10, -108, 16, 20); else ell(12, -110, 9, 6); }
    const my = C.nose ? -88 : -94;
    if (mo > .05) {
      fill('#6B1F2A'); ell(12, my, (C.eyesTop ? 30 : 15) + mo * 5, 4 + mo * 15);
      fill('#FF7F8F'); ell(12, my + 6 + mo * 4, 9, 4 + mo * 4, 0, 0, Math.PI);
    } else if (think) { fill('#1B2A1A'); circ(14, my - 4, 6); }
    else { ctx.strokeStyle = '#1B2A1A'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(12, my - 8, C.eyesTop ? 26 : 12, .25 * Math.PI, .75 * Math.PI); ctx.stroke(); }
  }
  // ---- head extras
  const hatLift = (s.hat === 'beanie' ? -40 : (s.hat === 'straw' ? -26 : 0)) + (C.hatLift && s.hat ? C.hatLift : 0);
  if (C.ears === 'sprout') {
    const sw = Math.sin(t * 3) * .18 + Math.sin(phase) * .08 * walking - jump / 400;
    ctx.save(); ctx.translate(0, -192 + hatLift); ctx.rotate(sw);
    ctx.strokeStyle = '#3E8E2E'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(4, -20, 0, -40); ctx.stroke();
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(0, -36); ctx.rotate(d * (.75 + Math.sin(t * 4 + d) * .08)); ctx.scale(d, 1);
      const lg = ctx.createLinearGradient(0, 0, 56, -10); lg.addColorStop(0, '#5CC23A'); lg.addColorStop(1, '#B8F26A');
      fill(lg); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -30, 60, -6); ctx.quadraticCurveTo(26, 14, 0, 0); ctx.fill(); ctx.restore();
    }
    fill('#FF8FB4'); circ(0, -44, 9); fill('#FFD84D'); circ(0, -44, 4);
    ctx.restore();
  }
  if (C.tuft && s.hat !== 'beanie' && s.hat !== 'straw') { fill(B[2]); for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(k * 8, -192); ctx.quadraticCurveTo(k * 22, -226, k * 14 + 4, -236); ctx.quadraticCurveTo(k * 6, -214, k * 8 - 6, -192); ctx.fill(); } }
  // ---- hat
  ctx.save(); ctx.translate(0, C.hatLift && s.hat ? C.hatLift : 0);
  if (s.hat === 'beanie') {
    fill('#E8453C'); ell(0, -168, 78, 52, 0, Math.PI, 0);
    fill('#FFFFFF'); ctx.beginPath(); ctx.roundRect(-82, -176, 164, 24, 12); ctx.fill(); circ(0, -222, 16);
  } else if (s.hat === 'straw') {
    fill('#E8C46A'); ell(0, -168, 124, 24); fill('#F2D488'); ell(0, -186, 64, 40, 0, Math.PI, 0);
    fill('#E8453C'); ctx.fillRect(-64, -190, 128, 12);
  } else if (s.hat === 'crown') {
    const cols = ['#FF6FA3', '#FFFFFF', '#FFD84D', '#B99CFF', '#FF8A4C'];
    for (let k = 0; k < 7; k++) { const a = Math.PI * 1.15 + k * Math.PI * .7 / 6; const x = Math.cos(a) * 84, y = -104 + Math.sin(a) * 92; fill(cols[k % 5]); circ(x, y, 13); fill('#FFC21E'); circ(x, y, 5); }
  }
  ctx.restore();

  function mixDark(h) { const n = parseInt(h.slice(1), 16); const f = (v) => Math.round(v * .78); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; }
};
