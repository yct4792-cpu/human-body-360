/* Down the airway: from the voice box to the air sacs, breathing */
(function () {
var T = window.THREE, K = window.K, D = K.dive;
var TAU = Math.PI * 2;
function rnd(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }

D.world({ id: 'lungs', ic: '🫁', t: ['走进肺里', 'Inside the lungs'],
blurb: ['从声带一路走到肺泡，跟着呼吸一胀一缩', 'From the voice box to the air sacs, moving with each breath'],
simple: [
  ['气管分叉几十万次，这里只走一条路。真的从气管到肺泡要分大约23级。', 'The airway splits hundreds of thousands of times; you follow just one path of about 23 splits, shortened.'],
  ['纤毛、红血球和气体分子都画得比实际大很多。', 'Cilia, red cells and gas molecules are drawn far bigger than real.'],
  ['肺泡直径大约0.2毫米，这里像一个大房间。', 'An air sac is about 0.2 mm across; here it is a huge room.'],
  ['氧气和二氧化碳本来看不见，用蓝点和灰点表示。', 'Oxygen and carbon dioxide are invisible; blue and grey dots stand for them.']],
bg: '#3a1c24', fog: '#4a2430', fogD: 0.028, start: 4, hemi: 0.8, head: 0.6,
ride: ['当空气', 'Ride'],
build: function (E) {
  var pts = [];
  for (var i = 0; i <= 12; i++) pts.push([Math.sin(i * 0.55) * 5, i < 2 ? 2 - i : Math.sin(i * 0.8) * 1.2 - 0.3, i * 10]);
  var tr = E.path(pts, false), L = tr.L;
  function S(s) { return s * L / 120; }
  E.profile([[0, 2.6], [6, 2.4], [10, 1.9], [14, 3.1], [38, 3.1], [43, 3.6], [47, 2.3], [62, 2.1], [66, 1.6], [80, 1.5], [86, 2.3], [94, 3], [99, 6], [108, 6.6], [115, 5.6], [120, 3.4]].map(function (k) { return [S(k[0]), k[1]]; }));

  var lining = E.tissue('lining', '#c4636f', '#f2adae', '#c8485a');
  var sacTex = E.tissue('soft', '#d9818b', '#ffd2cf', '#cc4455');
  function soft(s, a) { return (D.noise2(s * 0.3, a / TAU * 10, 10) - 0.5) * 0.14; }
  var walls = {};
  function seg(name, a, b, tex, o) {
    var mat = E.mat({ map: tex.map, normal: tex.normal, bump: o.nb || 0.9, vc: true, rough: o.rough || 0.34, glow: 0.14, glowColor: '#ffffff' });
    return (walls[name] = E.wall({ s0: S(a), s1: S(b), mat: mat, bump: o.bump, tint: o.tint, around: o.around || 3, rows: o.rows, cols: o.cols, moves: o.moves }));
  }
  function expand(k) { return [function (s, a, env) { return E.radius(s) * k * env; }]; }
  function squeeze(k) { return function (s, a, env) { return -E.radius(s) * k * env * (1 + 0.25 * Math.sin(a * 7) * Math.sin(s * 2)); }; }
  seg('throat', 0, 14, lining, { bump: soft });
  seg('trachea', 14, 43, lining, { bump: soft });
  seg('bronchus', 43, 62, lining, { bump: soft, moves: expand(0.05) });
  seg('bronchiole', 62, 82, lining, { bump: function (s, a) { return soft(s, a) - 0.16 * Math.pow(Math.abs(Math.sin(a * 5)), 3); }, moves: expand(0.08).concat([squeeze(0.5)]), tint: function () { return '#f4c9c4'; } });
  /* the air sacs: round pockets packed all over the wall */
  var rim = new T.Color('#ffffff'), cup = new T.Color('#d9848c'), glowC = new T.Color('#f7c3c4');
  var cells = [];
  for (var c = 0; c < 400; c++) { var cs = 83 + rnd(c, 1) * 36, ca = rnd(c, 2) * TAU, ok = cells.every(function (q) { var da = Math.atan2(Math.sin(ca - q.a), Math.cos(ca - q.a)) * E.radius(S(cs)); return Math.hypot(S(cs) - S(q.s), da) > 2; }); if (ok) cells.push({ s: cs, a: ca, r: 1.15 + rnd(c, 3) * 0.55 }); }
  function pocket(s, a) {
    var best = 0;
    for (var i = 0; i < cells.length; i++) { var q = cells[i], ds = s - S(q.s); if (ds > 2 || ds < -2) continue; var da = Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)) * E.radius(s), d2 = (ds * ds + da * da) / (q.r * q.r); if (d2 < 1) best = Math.max(best, Math.sqrt(1 - d2) * q.r * 1.05); }
    return best;
  }
  seg('sacs', 82, 120, sacTex, { bump: pocket, rows: 190, cols: 128, moves: expand(0.16), nb: 0.6, around: 4, tint: function (s, a, d) { var k = Math.max(0, Math.min(1, d / 1.3)); return '#' + rim.clone().lerp(cup, Math.min(1, k * 2.6)).lerp(glowC, Math.max(0, k - 0.6) * 2.2).getHexString(); } });
  /* the closed end of the last sac */
  var endR = E.radius(L), endGeo = new T.SphereGeometry(endR * 1.02, 48, 24, 0, TAU, 0, Math.PI / 2); endGeo.rotateX(Math.PI / 2);
  var endCap = new T.Mesh(endGeo, E.mat({ map: sacTex.map, normal: sacTex.normal, color: '#f0b8ba', glow: 0.14, glowColor: '#ffffff', double: true })); E.seat(endCap, L);

  /* ---- vocal cords ---- */
  var cordMat = E.mat({ color: '#f3e3d8', map: sacTex.map, rough: 0.28, glow: 0.14 });
  var cords = [-1, 1].map(function (k) {
    var R = E.radius(S(10)) * 1.25, sh = new T.Shape(); sh.moveTo(0, -R);
    sh.quadraticCurveTo(k * 0.35, 0, 0, R); sh.absarc(0, 0, R, Math.PI / 2, -Math.PI / 2, k > 0); 
    var geo = new T.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 3, curveSegments: 24 });
    var g = new T.Group(); E.seat(g, S(10));
    var m = new T.Mesh(geo, cordMat); g.add(m);
    return { g: g, m: m, k: k };
  });

  /* ---- cartilage: C rings open at the back, then plates ---- */
  var cart = E.mat({ color: '#f4e2d4', map: sacTex.map, rough: 0.4, glow: 0.12, opacity: 0.93 });
  for (var r = 15.5; r < 42; r += 3.1) { var ring = new T.Mesh(new T.TorusGeometry(E.radius(S(r)) * 0.97, 0.34, 10, 48, TAU * 0.78), cart); E.seat(ring, S(r)); ring.rotateZ(-Math.PI / 2 + TAU * 0.11); }
  for (var p = 0; p < 22; p++) { var ps = 46 + p * 0.75, pl = new T.Mesh(new T.SphereGeometry(1, 14, 10), cart); E.onWall(pl, S(ps), p * 2.4, E.radius(S(ps)) - 0.04); pl.scale.set(0.75, 0.14, 0.5); }

  /* ---- the fork ---- */
  var dark = new T.MeshBasicMaterial({ color: E.col('#1c080d') }), lip = E.mat({ color: '#e58a90', map: lining.map, rough: 0.3, glow: 0.14 });
  [[43.5, 0.1], [53, 3.5], [68, 1.2], [75, 4.4]].forEach(function (h, i) {
    var rr = i ? 0.75 : 1.5, g = new T.Group(), d = new T.Mesh(new T.CircleGeometry(rr, 28), dark); d.rotation.x = -Math.PI / 2; g.add(d);
    var t = new T.Mesh(new T.TorusGeometry(rr, rr * 0.2, 10, 36), lip); t.rotation.x = Math.PI / 2; g.add(t);
    E.onWall(g, S(h[0]), h[1], E.radius(S(h[0])) - 0.25);
  });

  /* ---- cilia that sweep mucus back up ---- */
  var NC = 1500, ciliaGeo = new T.CylinderGeometry(0.012, 0.035, 1, 5, 1, true); ciliaGeo.translate(0, 0.5, 0);
  var cilia = E.swarm(NC, ciliaGeo, E.mat({ color: '#ffb9b4', rough: 0.3, glow: 0.14 }));
  var hairs = [];
  for (var h = 0; h < NC; h++) {
    var patch = Math.floor(h / 6), hs = S(13 + rnd(patch, 4) * 52) + (rnd(h, 5) - 0.5) * 0.45, ha = rnd(patch, 6) * TAU + (rnd(h, 7) - 0.5) * 0.14, f = tr.frame(hs);
    var out = new T.Vector3().addScaledVector(f.r, Math.cos(ha)).addScaledVector(f.u, Math.sin(ha));
    hairs.push({ s: hs, p: f.p.clone().addScaledVector(out, E.radius(hs) - 0.05), n: out.negate(), t: f.t.clone(), h: 0.4 + rnd(h, 8) * 0.25 });
  }
  var hv = new T.Vector3();
  var mucus = E.swarm(60, new T.SphereGeometry(0.16, 8, 6), E.mat({ color: '#cfd98a', rough: 0.15, glow: 0.14, opacity: 0.85 }));
  var mu = []; for (var m = 0; m < 60; m++) mu.push({ s: S(14 + rnd(m, 9) * 50), a: rnd(m, 10) * TAU, k: 0.5 + rnd(m, 11) });
  var dust = E.swarm(50, new T.TetrahedronGeometry(0.09), E.mat({ color: '#6b5a4a', rough: 0.8, glow: 0.05 }));

  /* ---- capillaries on the air sacs, red cells inside ---- */
  var capMatA = E.mat({ color: '#b02a3a', rough: 0.3, glow: 0.2, opacity: 0.75 }), capMatB = E.mat({ color: '#e8323c', rough: 0.3, glow: 0.2, opacity: 0.75 });
  var caps = [];
  for (var v = 0; v < 16; v++) {
    var cp = [], s0 = 90 + rnd(v, 12) * 14, a0 = v / 16 * TAU;
    for (var j = 0; j <= 10; j++) { var u = j / 10, s = s0 + u * 14, a = a0 + Math.sin(u * 9 + v) * 0.35; s = Math.min(117, s); cp.push(tr.at(S(s), a, E.radius(S(s)) + pocket(S(s), a) - 0.16)); }
    var m2 = E.curveTube(cp, 0.13, v % 2 ? capMatA : capMatB, 60, 7); caps.push(m2.curve);
  }
  var prof = [[0.001, -0.09], [0.45, -0.18], [0.85, -0.24], [1, 0], [0.85, 0.24], [0.45, 0.18], [0.001, 0.09]].map(function (q) { return new T.Vector2(q[0] * 0.2, q[1] * 0.2); });
  var reds = E.swarm(96, new T.LatheGeometry(prof, 10), E.mat({ color: '#ffffff', emit: '#3a0004', rough: 0.3 }));
  var deep = E.col('#6e0814'), bright = E.col('#ff2b33'), cc = new T.Color(), tmp = new T.Vector3();

  /* ---- gases and air motes ---- */
  var o2 = E.swarm(150, new T.SphereGeometry(0.085, 8, 6), new T.MeshBasicMaterial({ color: E.col('#7fd0ff') }));
  var co2 = E.swarm(110, new T.SphereGeometry(0.085, 8, 6), new T.MeshBasicMaterial({ color: E.col('#9a93a0') }));
  var airP = []; for (var q = 0; q < 110; q++) airP.push({ s: rnd(q, 13) * L, a: rnd(q, 14) * TAU, r: rnd(q, 15) * 0.8 });
  var air = E.swarm(110, new T.SphereGeometry(0.045, 6, 4), new T.MeshBasicMaterial({ color: E.col('#e8f6ff'), transparent: true, opacity: 0.8 }));

  /* ---- the cleaner cell ---- */
  var mac = new T.Mesh(new T.SphereGeometry(1, 36, 26), E.mat({ color: '#d9c6e8', rough: 0.45, glow: 0.18, opacity: 0.93 })), macGeo = mac.geometry, macBase = macGeo.attributes.position.array.slice();
  E.scene.add(mac);

  var macPos = tr.at(S(104), 4.3, E.radius(S(104)) * 0.72);
  function H(s, ang, rf, zh, en, zt, et, sim, pos) { return E.hot({ s: S(s), ang: ang, rf: rf, zh: zh, en: en, zt: zt, et: et, sim: sim, pos: pos }); }
  H(10, 1.2, 0.6, '声带', 'Vocal cords', '两片有弹性的小褶。说话时合拢震动发出声音，呼吸时打开。', 'Two stretchy folds. They close and vibrate when you speak, and open when you breathe.');
  H(20, 0.5, 0.9, '气管软骨环', 'Cartilage rings', '像字母C的硬环，让气管一直撑开；缺口朝背后，靠着食道。', 'Stiff C-shaped rings hold the windpipe open. The gap faces your back, next to the food pipe.');
  H(27, 4.4, 0.82, '纤毛', 'Cilia', '细小的毛每秒摆动很多次，把黏液和脏东西往上扫到喉咙。吸烟会伤害它们。', 'Tiny hairs beat many times a second, sweeping mucus and dirt up to your throat. Smoke damages them.', ['画得很大很稀。', 'Drawn huge and sparse.']);
  H(33, 3.6, 0.85, '黏液和灰尘', 'Mucus and dust', '黏液粘住灰尘和细菌，咳嗽或吞下去就清掉了。', 'Sticky mucus traps dust and germs, which you then cough out or swallow.');
  H(42, 1.6, 0.75, '气管分叉', 'The fork', '气管在这里分成左右两条支气管，各去一个肺。右边那条比较直，误吞的东西常掉进右边。', 'The windpipe splits into two bronchi, one for each lung. The right one is straighter, so inhaled objects often go right.');
  H(54, 0.6, 0.85, '支气管', 'Bronchus', '像树枝一样继续分叉，墙里有一块块软骨。发炎就是支气管炎。', 'It keeps branching like a tree, with plates of cartilage in its wall. Inflammation here is bronchitis.');
  H(72, 2.6, 0.82, '细支气管', 'Bronchiole', '很细，没有软骨，只有一圈圈肌肉。哮喘时肌肉收紧、里面肿、黏液多，空气难进出。打开“哮喘收紧”看看。', 'Very narrow, with rings of muscle and no cartilage. In asthma the muscle tightens, the lining swells and mucus builds up. Try the asthma switch.', ['收紧的样子画得夸张。', 'The tightening is exaggerated.']);
  H(94, 0.9, 0.8, '肺泡', 'Alveoli', '一串串小气泡，是换气的地方。两个肺里有几亿个，摊开来有大半个羽毛球场大。', 'Clusters of tiny bubbles where gases swap. Both lungs hold hundreds of millions, with a surface about half a badminton court or more.');
  H(100, 5.4, 0.85, '微血管', 'Capillaries', '细细的血管像网一样包住肺泡，墙只有一两层细胞厚。暗红的血进来，鲜红的血出去。', 'A net of fine vessels wraps each air sac, separated by walls only a couple of cells thick. Dark blood arrives, bright blood leaves.');
  H(105, 1.9, 0.6, '氧气', 'Oxygen', '吸进来的空气大约五分之一是氧气。它穿过薄墙进入红血球。', 'About a fifth of the air you breathe in is oxygen. It passes through the thin wall into red cells.', ['蓝点代表氧气。', 'Blue dots stand for oxygen.']);
  H(109, 3.4, 0.6, '二氧化碳', 'Carbon dioxide', '身体用完氧气后的废气，从血里出来，呼气时带走。', 'The waste gas your body makes. It leaves the blood and is breathed out.', ['灰点代表二氧化碳。', 'Grey dots stand for carbon dioxide.']);
  H(97, 2.6, 0.9, '表面活性物质', 'Surfactant', '肺泡里面有一层像肥皂水的东西，不让小气泡瘪掉黏在一起。早产宝宝可能不够。', 'A soapy film inside each sac stops it collapsing. Very early babies may not have enough.');
  H(0, 0, 0, '巨噬细胞', 'Cleaner cell', '肺泡里的清洁工，把漏网的灰尘和细菌吃掉。', 'The cleaner of the air sac: it swallows dust and germs that got this far.', null, macPos.clone());

  var clock = 0, vol = 0, inhaling = true, tight = 0;
  return {
    stations: [['喉咙', 'Throat', 4], ['气管', 'Windpipe', 18], ['分叉', 'Fork', 37], ['支气管', 'Bronchus', 50], ['细支气管', 'Bronchiole', 68], ['肺泡', 'Air sacs', 96]].map(function (a) { return { zh: a[0], en: a[1], s: S(a[2]) }; }),
    controls: [
      { id: 'rate', zh: '呼吸快慢', en: 'Breathing rate', min: 10, max: 50, val: 20, show: function (v, lang) { return v + (lang === 'en' ? ' breaths/min' : ' 次/分'); }, presets: [['睡觉', 'Asleep', 16], ['坐着', 'Sitting', 20], ['走路', 'Walking', 28], ['快跑', 'Running', 45]] },
      { id: 'deep', zh: '呼吸多深', en: 'Breath size', min: 4, max: 20, val: 8, show: function (v) { return (v / 10).toFixed(1) + ' L'; } },
      { id: 'asthma', type: 'toggle', zh: '哮喘收紧（细支气管）', en: 'Asthma squeeze (bronchiole)', val: false }],
    flowSpeed: function (s) { if (s > S(104)) return 0; return inhaling ? 6.5 : 0.6; },
    update: function (t, dt, val) {
      var period = 60 / val.rate, prev = clock; clock = (clock + dt) % period;
      var ti = period * 0.42, was = inhaling; inhaling = clock < ti;
      vol = inhaling ? K.ease(clock / ti) : 1 - K.ease((clock - ti) / (period - ti));
      tight += ((val.asthma ? 1 : 0) - tight) * Math.min(1, dt * 2);
      var loud = 0.07 + val.deep * 0.006;
      if (clock < prev || (prev === 0 && clock > 0)) E.audio.hiss(ti, 420, 1100, loud);
      if (was && !inhaling) { E.audio.hiss(period - ti, 800, 300, loud * 0.8); if (tight > 0.5) E.audio.blip(620, 470, period - ti, 0.05); }
      var amp = Math.min(1.6, 0.35 + val.deep / 12);
      walls.sacs.morphTargetInfluences[0] = vol * amp; walls.bronchiole.morphTargetInfluences[0] = vol * amp; walls.bronchus.morphTargetInfluences[0] = vol * amp;
      walls.bronchiole.morphTargetInfluences[1] = tight;
      /* cords open wide as air comes in */
      cords.forEach(function (c) { c.m.position.x = c.k * (0.3 + vol * 0.75); c.m.rotation.z = c.k * 0.16; });
      var at = E.at || 4;
      hairs.forEach(function (o, i) {
        if (Math.abs(o.s - at) > 24) { if (!o.off) { cilia.put(i, o.p, 0, 0, 0, 0.001); o.off = true; } return; }
        o.off = false;
        var w = Math.sin(t * 9 + o.s * 2.2 + i % 6 * 0.2);
        hv.copy(o.n).addScaledVector(o.t, -0.25 - 0.55 * w).normalize();
        cilia.aim(i, o.p, hv, 1, o.h, 1);
      });
      cilia.done();
      mu.forEach(function (o, i) { o.s -= dt * 0.9 * o.k; if (o.s < S(13)) o.s = S(64); tr.at(o.s, o.a, E.radius(o.s) - 0.45, tmp); mucus.put(i, tmp, 0, 0, 0, o.k, o.k * 0.7, o.k); if (i < 50) { tmp.y += 0.14; dust.put(i, tmp, o.s, i, t * 0.3, 1); } });
      mucus.done(); dust.done();
      var push = (inhaling ? 1 : -1) * (inhaling ? 9 : 6) * (0.4 + val.deep / 14);
      airP.forEach(function (a, i) {
        var choke = tight > 0.3 && a.s > S(62) && a.s < S(82) ? 1 - tight * 0.75 : 1;
        a.s = ((a.s + push * Math.sin(Math.PI * (inhaling ? clock / ti : (clock - ti) / (period - ti))) * choke * dt) % L + L) % L;
        tr.at(a.s, a.a, E.radius(a.s) * a.r * (choke < 1 ? 0.45 : 1), tmp); E.clear(tmp, 2.6); air.put(i, tmp, 0, 0, 0, 1);
      }); air.done();
      var fresh = (1 - tight * 0.6) * Math.min(1.4, 0.5 + val.rate * val.deep / 600);
      function gas(mesh, n, inward, speed) {
        for (var i = 0; i < n; i++) {
          var u = (t * speed + rnd(i, 30)) % 1, s = S(90 + rnd(i, 31) * 26), a = rnd(i, 32) * TAU, R = E.radius(s), wallR = R + pocket(s, a) - 0.2, d = inward ? K.lerp(R * 0.3, wallR, u) : K.lerp(wallR, R * 0.3, u);
          tr.at(s, a + u * 0.2, d, tmp); E.clear(tmp, 0.9); mesh.put(i, tmp, 0, 0, 0, i / n < fresh ? 1 : 0.001);
        }
        mesh.done();
      }
      gas(o2, 150, true, 0.3); gas(co2, 110, false, 0.24);
      for (var i = 0; i < 96; i++) {
        var cv = caps[i % caps.length], u = (t * 0.07 + rnd(i, 33)) % 1;
        cv.getPointAt(u, tmp); var up = tr.frame(S(100)).u; tmp.y += 0; reds.put(i, tmp, i, t * 2 + i, 0, 1);
        cc.copy(deep).lerp(bright, K.ease((u - 0.25) / 0.5) * (1 - tight * 0.5)); reds.setColorAt(i, cc);
      }
      reds.done();
      /* cleaner cell crawls and reaches out */
      mac.position.copy(macPos); mac.position.x += Math.sin(t * 0.4) * 0.4;
      var pa = macGeo.attributes.position, arr = pa.array;
      for (var k = 0; k < pa.count; k++) { var x = macBase[k * 3], y = macBase[k * 3 + 1], z = macBase[k * 3 + 2], f = 0.85 + 0.28 * Math.sin(x * 3 + t * 1.3) * Math.sin(y * 4 - t) * Math.sin(z * 3 + t * 0.7); arr[k * 3] = x * f; arr[k * 3 + 1] = y * f * 0.8; arr[k * 3 + 2] = z * f; }
      pa.needsUpdate = true; macGeo.computeVertexNormals();
    },
    hud: function (c, w, h, st, val, lang) {
      var period = 60 / val.rate, ti = period * 0.42, deep = val.deep / 10;
      c.strokeStyle = '#2b7fc4'; c.lineWidth = 1.8; c.fillStyle = 'rgba(43,127,196,.16)'; c.beginPath(); c.moveTo(0, h);
      for (var px = 0; px <= w; px++) { var tm = (((clock - (w - px) / w * 8) % period) + period) % period, v = tm < ti ? K.ease(tm / ti) : 1 - K.ease((tm - ti) / (period - ti)); c.lineTo(px, h - 6 - v * Math.min(1, deep / 1.6) * (h - 12)); }
      c.lineTo(w, h); c.fill(); c.stroke();
      var mv = (val.rate * deep).toFixed(1);
      return ['<b>🫁 ' + val.rate + '</b> ' + D.say(lang, '次/分', 'per min'),
        D.say(lang, '每分钟约 ' + mv + ' 升空气', 'about ' + mv + ' L of air a minute'),
        inhaling ? D.say(lang, '吸气：横膈膜往下拉', 'Breathing in: diaphragm pulls down') : D.say(lang, '呼气：放松弹回去', 'Breathing out: it relaxes')];
    }
  };
} });
})();
