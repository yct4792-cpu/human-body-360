/* Inside the heart: the whole loop of blood, beating */
(function () {
var T = window.THREE, K = window.K, D = K.dive;
var TAU = Math.PI * 2;

/* one heartbeat: everything is derived from the time since the ventricles began to squeeze */
D.cycle = function (c, hr) {
  var Tt = 60 / hr, Ts = Math.max(0.14, Math.min(0.62 * Tt, 0.3 * Math.sqrt(Tt / 0.8))), Pa = Math.min(0.12, 0.22 * Tt);
  var cv = c < Ts ? K.ease((c - 0.02) / (Ts * 0.65)) : 1 - K.ease((c - Ts) / Math.min(0.16, Tt - Ts));
  var from = Tt - Pa - 0.015, ca = c > from ? Math.sin(Math.PI * Math.min(1, (c - from) / (Pa + 0.015))) : 0;
  return { T: Tt, Ts: Ts, Pa: Pa, cv: cv, ca: ca, av: c > Ts + Math.min(0.07, (Tt - Ts) * 0.2) && c < Tt - 0.012, sl: c > 0.045 && c < Ts };
};
/* drawn shape of an ECG trace, not a recording */
D.ecg = function (c, hr) {
  var q = D.cycle(0, hr), Tt = q.T;
  function g(at, sd, amp) { var d = c - at; d -= Math.round(d / Tt) * Tt; return amp * Math.exp(-d * d / (2 * sd * sd)); }
  return g(Tt - q.Pa - 0.04, 0.022, 0.16) + g(Tt - 0.035, 0.008, -0.1) + g(Tt - 0.012, 0.011, 1) + g(0.012, 0.01, -0.24) + g(q.Ts * 0.82, 0.042, 0.32);
};
D.stroke = function (hr) { return hr <= 75 ? 70 : hr <= 150 ? 70 + (hr - 75) / 75 * 40 : 110 - (hr - 150) / 30 * 8; };

D.world({ id: 'heart', ic: '❤️', t: ['走进心脏', 'Inside the heart'],
blurb: ['跟着血液走一圈：四个房间、四道门、一直在跳', 'Ride the blood through four chambers and four valves'],
simple: [
  ['心脏的四个房间排成一条路让你走；真的心脏里，左右两边是贴在一起的，中间隔着一堵墙。', 'The four chambers are laid out in one line so you can walk through them. In your body the two sides sit together, sharing a wall.'],
  ['血液其实是不透明的，这里把它变稀了，才看得见。', 'Real blood is not see-through. It is thinned out here so you can see.'],
  ['红血球画得比实际大几千倍，数量也少得多。', 'Red cells are drawn thousands of times too big, and far fewer than real.'],
  ['真的血不会是蓝色的。打开“地图颜色”时，蓝色只表示缺氧。', 'Real blood is never blue. With map colours on, blue only means low in oxygen.'],
  ['肺和身体的微血管缩成很短的一段。', 'The lungs and the body capillaries are shrunk into two short stretches.'],
  ['电线（传导系统）是画在墙上的，真的藏在墙里面。心电图是示意形状。', 'The wiring is drawn on the wall; really it runs inside it. The ECG is a drawn shape, not a recording.']],
bg: '#2b070d', fog: '#3a0a12', fogD: 0.03, start: 3,
ride: ['当血球', 'Ride'],
build: function (E) {
  var L = 150, R0 = L / TAU, pts = [];
  for (var i = 0; i < 16; i++) { var a = i / 16 * TAU; pts.push([Math.cos(a) * R0, Math.sin(a * 3) * 1.3, Math.sin(a) * R0]); }
  var tr = E.path(pts, true), S = function (s) { return s * tr.L / L; };
  E.profile([[2, 2.6], [12, 2.6], [16, 4.6], [21, 6], [26, 5], [30, 3.1], [33, 5], [39, 6.2], [44, 4.6], [48, 2.4], [53, 2.7], [60, 2.5], [64, 1.9], [74, 1.9], [78, 2.3], [83, 2.4], [87, 4.8], [91, 5], [96, 3], [100, 5.2], [106, 6], [111, 4.8], [116, 2.5], [120, 3.3], [124, 2.8], [133, 2.7], [137, 1.9], [141, 1.9], [146, 2.6]].map(function (k) { return [S(k[0]), k[1]]; }));

  var lining = E.tissue('lining', '#8c2230', '#d2606a', '#7a1424');
  var muscle = E.tissue('muscle', '#6e1420', '#c94a52', '#8d2a38');
  var vessel = E.tissue('vessel', '#b4545a', '#f0a39c', '#c03a48');
  var walls = [];
  function seg(a, b, tex, o, moveKey) {
    o = o || {};
    var mat = E.mat({ map: tex.map, normal: tex.normal, bump: o.nb || 1.1, vc: true, rough: o.rough == null ? 0.36 : o.rough, glow: 0.14, glowColor: '#ffffff', opacity: o.opacity });
    var m = E.wall({ s0: S(a), s1: S(b), rows: o.fine ? Math.round((b - a) * 5) : 0, cols: o.fine ? 110 : 72, mat: mat, bump: o.bump, tint: o.tint, around: o.around || 4, moves: moveKey ? [function (s, ang, env) { return -E.radius(s) * o.sq * env * (o.twist ? 1 + 0.18 * Math.sin(ang * 2 + s) : 1); }] : null });
    if (moveKey) walls.push({ m: m, k: moveKey });
    return m;
  }
  /* ridged inner muscle of the lower chambers */
  function trabeculae(depth) { return function (s, a) { var w = D.noise2(s * 0.5 + 40, a / TAU * 7, 7) * 2.2, n = D.noise2(s * 0.28 + w, a / TAU * 20 + w, 20), n2 = D.noise2(s * 0.85 + 20, a / TAU * 9 + w, 9); return -depth * 0.8 * (Math.pow(1 - Math.abs(n - 0.5) * 2, 2) + 0.6 * Math.pow(1 - Math.abs(n2 - 0.5) * 2, 3)); }; }
  /* combs of muscle in the upper chambers */
  function pectinate(depth) { return function (s, a) { return (Math.sin(a) > 0.1 ? -depth * Math.pow(Math.abs(Math.sin(s * 2.4 + Math.sin(a * 3))), 6) * Math.sin(a) : 0) + (D.noise2(s * 0.3, a / TAU * 8, 8) - 0.5) * 0.35; }; }
  function soft(s, a) { return (D.noise2(s * 0.25, a / TAU * 10, 10) - 0.5) * 0.18; }
  function shade(c1, c2) { return function (s, a) { var k = D.noise2(s * 0.2, a / TAU * 6, 6); return k > 0.5 ? c1 : c2; }; }

  seg(142, 164, vessel, { bump: soft, sq: -0.05, tint: function () { return '#e6c8d6'; } }, 'vein');
  seg(14, 30, lining, { bump: pectinate(0.5), sq: 0.2 }, 'atria');
  seg(30, 48, muscle, { bump: trabeculae(0.75), sq: 0.24, twist: true, nb: 1.2, fine: true, around: 3 }, 'vent');
  seg(48, 62, vessel, { bump: soft, sq: -0.09 }, 'art');
  seg(62, 76, vessel, { bump: soft, opacity: 0.42, tint: function () { return '#ffd9dc'; } });
  seg(76, 84, vessel, { bump: soft, sq: -0.04 }, 'vein');
  seg(84, 96, lining, { bump: pectinate(0.3), sq: 0.2 }, 'atria');
  seg(96, 116, muscle, { bump: trabeculae(1.0), sq: 0.32, twist: true, nb: 1.3, fine: true, around: 3 }, 'vent');
  seg(116, 134, vessel, { bump: soft, sq: -0.1, tint: shade('#ffffff', '#f4e4e0') }, 'art');
  seg(134, 142, vessel, { bump: soft, opacity: 0.42, tint: function () { return '#ffd9dc'; } });

  /* ---- the four valves ---- */
  var valveMat = E.mat({ color: '#f3cdbd', map: vessel.map, normal: vessel.normal, double: true, rough: 0.3, glow: 0.1 });
  function valve(s, n, av, turn) {
    var R = E.radius(S(s)) * 1.03, pos = [], open = [], uv = [], idx = [], tips = [], NQ = 10, NA = 16;
    for (var c = 0; c < n; c++) {
      var a0 = turn + c / n * TAU + 0.012, a1 = turn + (c + 1) / n * TAU - 0.012, base = pos.length / 3;
      for (var i = 0; i <= NQ; i++) for (var j = 0; j <= NA; j++) {
        var q = i / NQ, u = j / NA, a = a0 + (a1 - a0) * u, belly = Math.sin(Math.PI * u);
        var rc = R * (1 - q * 0.975), zc = -R * (av ? 0.16 : 0.42) * Math.sin(q * Math.PI * 0.75) * (av ? 1 : 0.35 + 0.65 * belly);
        var ro = R * (1 - q * (av ? 0.26 : 0.16) * (0.6 + 0.4 * belly)), zo = R * q * (av ? 0.95 : 0.8) * (av ? 0.75 + 0.25 * belly : 1);
        pos.push(Math.cos(a) * rc, Math.sin(a) * rc, zc); open.push(Math.cos(a) * ro - Math.cos(a) * rc, Math.sin(a) * ro - Math.sin(a) * rc, zo - zc); uv.push(u, q);
        if (i === NQ - 1 && (j === 3 || j === 8 || j === 13)) tips.push({ c: c, a: a, closed: new T.Vector3(Math.cos(a) * rc, Math.sin(a) * rc, zc), open: new T.Vector3(Math.cos(a) * ro, Math.sin(a) * ro, zo) });
      }
      for (var y = 0; y < NQ; y++) for (var x = 0; x < NA; x++) { var p = base + y * (NA + 1) + x, w = p + NA + 1; idx.push(p, p + 1, w, w, p + 1, w + 1); }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    var moved = pos.map(function (v, i) { return v + open[i]; });
    var g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(moved, 3)); g2.setIndex(idx); g2.computeVertexNormals();
    var dn = g2.attributes.normal.array.slice(); for (var k = 0; k < dn.length; k++) dn[k] -= g.attributes.normal.array[k];
    g.morphAttributes.position = [new T.Float32BufferAttribute(open, 3)]; g.morphAttributes.normal = [new T.Float32BufferAttribute(dn, 3)]; g.morphTargetsRelative = true;
    var m = new T.Mesh(g, valveMat); m.frustumCulled = false;
    E.seat(m, S(s)); m.updateMatrix();
    /* the ring it hangs from */
    var ring = new T.Mesh(new T.TorusGeometry(R * 0.99, av ? 0.3 : 0.2, 10, 48), E.mat({ color: '#e8a99c', rough: 0.35, glow: 0.12 })); E.seat(ring, S(s));
    return { s: S(s), mesh: m, tips: tips, open: 0, R: R, av: av };
  }
  var tri = valve(30, 3, true, 0.5), pul = valve(48, 3, false, 1.57), mit = valve(96, 2, true, 0), aor = valve(116, 3, false, -0.52);
  var valves = [tri, pul, mit, aor];

  /* ---- papillary muscles and heart strings ---- */
  var papMat = E.mat({ map: muscle.map, normal: muscle.normal, rough: 0.35, glow: 0.14 });
  var chordMat = E.mat({ color: '#eccab8', rough: 0.3, glow: 0.12 });
  function papillary(v, s, angles) {
    var tipsW = angles.map(function (a) {
      var h = E.radius(S(s)) * 0.62, g = new T.LatheGeometry([[0.001, 0], [1.2, 0], [0.85, h * 0.25], [0.55, h * 0.65], [0.42, h * 0.92], [0.2, h], [0.001, h * 1.02]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 18);
      var m = new T.Mesh(g, papMat); E.onWall(m, S(s), a, E.radius(S(s)) + 0.3);
      m.rotateX(0); m.updateMatrixWorld();
      /* lean towards the valve */
      var back = E.track.frame(S(s)).t.clone().negate(), up = new T.Vector3(0, 1, 0).applyQuaternion(m.quaternion);
      var lean = up.clone().addScaledVector(back, 0.75).normalize();
      m.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(up, lean)); m.updateMatrixWorld();
      return { m: m, tip: new T.Vector3(0, h, 0).applyMatrix4(m.matrixWorld), h: h };
    });
    var strings = E.swarm(v.tips.length, new T.CylinderGeometry(1, 1, 1, 5, 1, true), chordMat);
    return { v: v, pap: tipsW, strings: strings };
  }
  var pap = [papillary(tri, 36.5, [4.1, 5.5, 2.4]), papillary(mit, 102.5, [3.6, 5.8])];
  var va = new T.Vector3(), vb = new T.Vector3(), dir = new T.Vector3(), mid = new T.Vector3();
  function strings(k) {
    pap.forEach(function (p) {
      p.v.tips.forEach(function (tp, i) {
        va.copy(tp.closed).lerp(tp.open, p.v.open).applyMatrix4(p.v.mesh.matrix);
        var best = p.pap[0], bd = 1e9; p.pap.forEach(function (q) { var d = q.tip.distanceToSquared(va); if (d < bd) { bd = d; best = q; } });
        dir.copy(best.tip).sub(va); var len = dir.length(); dir.normalize(); mid.copy(va).addScaledVector(dir, len / 2);
        p.strings.aim(i, mid, dir, 0.02, len, 0.02);
      });
      p.strings.done();
      p.pap.forEach(function (q) { q.m.scale.set(1 + 0.18 * k, 1 - 0.12 * k, 1 + 0.18 * k); });
    });
  }

  /* ---- holes: coronary arteries and the arch branches ---- */
  var dark = new T.MeshBasicMaterial({ color: E.col('#2a0208') }), lip = E.mat({ color: '#e58a86', rough: 0.3, glow: 0.14 });
  function hole(s, a, r) {
    var g = new T.Group(); var d = new T.Mesh(new T.CircleGeometry(r, 24), dark); d.rotation.x = -Math.PI / 2; g.add(d);
    var t = new T.Mesh(new T.TorusGeometry(r, r * 0.22, 8, 28), lip); t.rotation.x = Math.PI / 2; g.add(t);
    E.onWall(g, S(s), a, E.radius(S(s)) - 0.22); return g;
  }
  var cor1 = hole(119, 0.4, 0.55), cor2 = hole(119, 2.7, 0.55);
  hole(125, 1.2, 0.8); hole(127.5, 1.55, 0.7); hole(130, 1.85, 0.7);
  hole(5, 1.55, 1.1);

  /* ---- wiring: pacemaker to muscle ---- */
  var wireMat = new T.MeshBasicMaterial({ color: E.col('#ffd84a'), transparent: true, opacity: 0.7 });
  var wireMats = [];
  function wire(fromS, toS, angFn, r, key) {
    var p = []; for (var i = 0; i <= 14; i++) { var s = fromS + (toS - fromS) * i / 14; p.push(tr.at(S(s), angFn(i / 14), E.radius(S(s)) * (key === 'p' ? 0.9 : 0.8))); }
    var m = wireMat.clone(); wireMats.push({ m: m, k: key });
    return E.curveTube(p, r, m, 60, 6);
  }
  var saPos = tr.at(S(18), 1.9, E.radius(S(18)) * 0.9), avPos = tr.at(S(28), 3.5, E.radius(S(28)) * 0.9);
  var node = new T.MeshBasicMaterial({ color: E.col('#ffe066') });
  var sa = new T.Mesh(new T.SphereGeometry(0.55, 18, 12), node); sa.position.copy(saPos); sa.scale.set(1.4, 0.8, 1); E.scene.add(sa);
  var avn = new T.Mesh(new T.SphereGeometry(0.42, 18, 12), node); avn.position.copy(avPos); E.scene.add(avn);
  wire(18, 28, function (u) { return 1.9 + u * 1.6; }, 0.08, 'p');
  wire(33, 46, function (u) { return 3.6 + Math.sin(u * 7) * 0.25; }, 0.08, 'q'); wire(34, 46, function (u) { return 5.6 - u + Math.sin(u * 9) * 0.3; }, 0.06, 'q');
  wire(98, 114, function (u) { return 3.3 + Math.sin(u * 8) * 0.3; }, 0.1, 'q'); wire(99, 113, function (u) { return 6 - u * 0.8 + Math.sin(u * 10) * 0.3; }, 0.08, 'q'); wire(100, 112, function (u) { return 1 + u + Math.sin(u * 9) * 0.25; }, 0.07, 'q');
  var wires = E.scene.children.filter(function (o) { return o.material && wireMats.some(function (w) { return w.m === o.material; }); });

  /* ---- blood ---- */
  var prof = [[0.001, -0.09], [0.35, -0.13], [0.66, -0.27], [0.9, -0.22], [1, 0], [0.9, 0.22], [0.66, 0.27], [0.35, 0.13], [0.001, 0.09]].map(function (p) { return new T.Vector2(p[0] * 0.26, p[1] * 0.26); });
  var N = 380, reds = E.swarm(N, new T.LatheGeometry(prof, 14), E.mat({ color: '#ffffff', rough: 0.34, emit: '#2a0003' }));
  function rnd(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
  var cells = []; for (var i = 0; i < N; i++) cells.push({ s: rnd(i, 1) * tr.L, a: rnd(i, 2) * TAU, r: Math.sqrt(rnd(i, 3)) * 0.82, v: 0.7 + rnd(i, 4) * 0.6, w: rnd(i, 5) * TAU, z: 0.8 + rnd(i, 6) * 0.4 });
  var bright = E.col('#ea2430'), deep = E.col('#6e0814'), blue = E.col('#2c4fb8'), cc = new T.Color();
  function oxygen(s) { var u = s * L / tr.L; return K.ease((u - 64) / 10) * (1 - K.ease((u - 134) / 8)); }
  var white = []; var wMat = E.mat({ color: '#f4eef2', rough: 0.55, glow: 0.2 });
  for (var w = 0; w < 7; w++) {
    var geo = new T.SphereGeometry(0.62, 26, 18), pa = geo.attributes.position, tv = new T.Vector3();
    for (var k = 0; k < pa.count; k++) { tv.fromBufferAttribute(pa, k); tv.multiplyScalar(1 + 0.09 * Math.sin(tv.x * 13) * Math.sin(tv.y * 14) * Math.sin(tv.z * 12 + 1)); pa.setXYZ(k, tv.x, tv.y, tv.z); }
    geo.computeVertexNormals();
    var wm = new T.Mesh(geo, wMat); E.scene.add(wm); white.push({ m: wm, s: (w / 7 + 0.04) * tr.L, a: rnd(w, 9) * TAU, r: 0.35 + rnd(w, 8) * 0.4 });
  }
  var plates = E.swarm(70, new T.SphereGeometry(0.14, 8, 6), E.mat({ color: '#f2c879', rough: 0.4, glow: 0.2 }));
  var pl = []; for (var p = 0; p < 70; p++) pl.push({ s: rnd(p, 11) * tr.L, a: rnd(p, 12) * TAU, r: rnd(p, 13) * 0.85 });
  var tmp = new T.Vector3();

  /* ---- air sacs around the lung stretch, body cells around the far stretch ---- */
  function around(a, b, n, geoR, color, opacity) {
    var m = E.swarm(n, new T.SphereGeometry(geoR, 14, 10), E.mat({ color: color, rough: 0.35, glow: 0.18, opacity: opacity })), list = [];
    for (var i = 0; i < n; i++) { var s = S(a) + rnd(i, a) * (S(b) - S(a)), an = rnd(i, a + 1) * TAU, d = E.radius(s) + geoR * 0.9 + rnd(i, a + 2) * 0.7; list.push({ p: tr.at(s, an, d), k: 0.7 + rnd(i, a + 3) * 0.6, r: rnd(i, 3) * 3 }); }
    return { m: m, list: list, set: function (scale) { list.forEach(function (q, i) { m.put(i, q.p, q.r, q.r, 0, q.k * scale); }); m.done(); } };
  }
  var sacs = around(62, 76, 110, 0.95, '#ffc9cf', 0.75), bodyCells = around(134, 142, 80, 0.85, '#e7a2c4', 0.85);
  sacs.set(1); bodyCells.set(1);
  var o2 = E.swarm(90, new T.SphereGeometry(0.13, 8, 6), new T.MeshBasicMaterial({ color: E.col('#c8ecff') }));
  var co2 = E.swarm(60, new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: E.col('#b7a7bd') }));
  function gas(mesh, n, t, a, b, inward, a2, b2) {
    for (var i = 0; i < n; i++) {
      var lung = i % 2 === 0, lo = lung ? a : a2, hi = lung ? b : b2, inw = lung ? inward : !inward;
      var u = (t * 0.45 + rnd(i, 21)) % 1, s = S(lo) + rnd(i, 22) * (S(hi) - S(lo)), R = E.radius(s), d = inw ? K.lerp(R + 1.4, R * 0.35, u) : K.lerp(R * 0.35, R + 1.4, u);
      tr.at(s, rnd(i, 23) * TAU, d, tmp); mesh.put(i, tmp, 0, 0, 0, 0.6 + 0.4 * Math.sin(u * Math.PI));
    }
    mesh.done();
  }

  /* ---- markers ---- */
  function H(s, ang, rf, zh, en, zt, et, sim, pos) { return E.hot({ s: S(s), ang: ang, rf: rf, zh: zh, en: en, zt: zt, et: et, sim: sim, pos: pos }); }
  H(8, 2.6, 0.8, '腔静脉', 'Venae cavae', '身体用过的血（氧气少了）从上下两条大静脉流回心脏的右边。', 'Used blood, low in oxygen, returns from your body to the right side of the heart through two big veins, one from above and one from below.', ['两条静脉合画成一条路。', 'The two veins are drawn as one passage.']);
  H(0, 0, 0, '窦房结：天然起搏器', 'SA node: the pacemaker', '右心房墙上的一小团特别细胞，自己会发出电信号，决定心跳的快慢。跑步时神经和肾上腺素叫它快一点。', 'A small patch of special cells in the right atrium makes its own electrical beat and sets the pace. Nerves and adrenaline speed it up when you run.', null, saPos);
  H(0, 0, 0, '房室结', 'AV node', '信号在这里停一小下，让心房先把血挤完，心室才开始收缩。', 'The signal pauses here for a moment, so the atria finish emptying before the ventricles squeeze.', null, avPos);
  H(22, 0.1, 0.75, '右心房', 'Right atrium', '接住回来的血，再轻轻一挤，送进右心室。墙上像梳子的肌肉叫梳状肌。', 'It collects the returning blood and gives a gentle squeeze to top up the right ventricle. The comb-like ridges are pectinate muscles.');
  H(29, 0.8, 0.7, '三尖瓣', 'Tricuspid valve', '右边的门，有三片瓣。心室一挤，它就关上，血不会倒流。“扑”声的一部分就是它。', 'The right-hand door with three leaflets. It snaps shut when the ventricle squeezes, so blood cannot run back. That is part of the "lub" sound.');
  H(37, 4.6, 0.6, '腱索和乳头肌', 'Heart strings', '细细的白绳拉住瓣膜，像降落伞的绳子，防止瓣膜被血冲翻过去。', 'Thin white cords hold the valve leaflets, like parachute strings, so they do not flip backwards.');
  H(40, 0.3, 0.85, '右心室', 'Right ventricle', '把血送去肺。肺很近，所以这边的墙比左边薄。', 'It pumps blood to the lungs. They are close by, so this wall is thinner than the left side.');
  H(47, 4.2, 0.6, '肺动脉瓣', 'Pulmonary valve', '三个小口袋一样的瓣。血冲出去时打开，血想倒流时口袋装满就合上。', 'Three little pocket-shaped flaps. They open as blood rushes out, and fill and close if it tries to fall back.');
  H(55, 2.5, 0.8, '肺动脉', 'Pulmonary artery', '动脉是离开心脏的血管。这一条很特别：它里面是缺氧的血，要送去肺。', 'Arteries carry blood away from the heart. This one is special: it carries oxygen-poor blood, to the lungs.');
  H(69, 0.9, 0.75, '肺里的气体交换', 'Gas swap in the lungs', '血管细得只让血球排队过。氧气从肺泡跑进红血球，二氧化碳跑出去让你呼掉。血变得鲜红。', 'In tiny vessels, oxygen moves from the air sacs into red cells and carbon dioxide moves out to be breathed away. The blood turns bright red.', ['真的微血管比这细得多。', 'Real capillaries are far narrower than this.']);
  H(80, 2.6, 0.8, '肺静脉', 'Pulmonary veins', '把充满氧气的血送回左心房。通常有四条。', 'They bring oxygen-rich blood back to the left atrium. There are usually four.', ['四条画成一条。', 'Four veins are drawn as one passage.']);
  H(90, 0.2, 0.8, '左心房', 'Left atrium', '装好从肺回来的鲜红血液，送进左心室。', 'It takes in the bright blood from the lungs and passes it to the left ventricle.');
  H(95.5, 1.6, 0.65, '二尖瓣', 'Mitral valve', '左边的门，只有两片瓣，也叫僧帽瓣。', 'The left-hand door has just two leaflets. It is named after a bishop\'s hat, the mitre.');
  H(108, 0.4, 0.82, '左心室', 'Left ventricle', '最强壮的房间，墙大约是右心室的三倍厚，一下子把血打到全身。', 'The strongest chamber, with a wall about three times as thick as the right one. One squeeze sends blood all round the body.', ['墙的厚度在里面看不出来。', 'Wall thickness cannot be seen from inside.']);
  H(115, 1.8, 0.65, '主动脉瓣', 'Aortic valve', '通向全身的最后一道门。它关上时就是“嗒”的一声。', 'The last door before the body. Its closing is part of the "dub" sound.');
  var hc = H(0, 0, 0, '冠状动脉', 'Coronary arteries', '心脏自己也要血！这两个小洞通向包着心脏的血管。它们堵住了，心肌缺氧，就是心肌梗死。', 'The heart needs its own blood. These openings lead to arteries that wrap the heart. If one is blocked, the muscle starves: that is a heart attack.', null, tr.at(S(119), 0.4, E.radius(S(119)) - 0.5));
  H(127, 1.55, 0.7, '主动脉', 'Aorta', '身体最粗的动脉。上面三个开口通向头和手臂。它有弹性，每跳一下就胀一下，这就是脉搏。', 'The body\'s biggest artery. The three openings lead to head and arms. It stretches with every beat: that wave is your pulse.');
  H(138, 3.6, 0.8, '身体的微血管', 'Body capillaries', '氧气和营养从这里给细胞，细胞把二氧化碳还给血。血变回暗红色。', 'Oxygen and food leave the blood for your cells, and carbon dioxide comes back. The blood turns dark again.');
  var hr1 = H(0, 0, 0, '红血球', 'Red blood cell', '像两面凹的小圆饼，里面的血红蛋白抓住氧气。身体每秒钟造两百多万个。', 'A dented disc packed with haemoglobin that grabs oxygen. Your body makes about two million new ones every second.', ['画得比实际大几千倍。', 'Drawn thousands of times too big.'], new T.Vector3());
  var hw = H(0, 0, 0, '白血球', 'White blood cell', '身体的巡逻队，专门找细菌和病毒。', 'The patrol team that hunts germs.', null, new T.Vector3());
  var hp = H(0, 0, 0, '血小板', 'Platelet', '很小的碎片。伤口流血时，它们黏在一起堵住缺口。', 'Tiny fragments that clump together to plug a cut.', null, new T.Vector3());
  hr1.near = hw.near = hp.near = 9;

  /* ---- the beat ---- */
  var clock = 0, last = null, now = D.cycle(0, 85), flowK = 1;
  function speedAt(s, q) {
    var u = s * L / tr.L, v;
    if (u >= 30 && u < 48) v = q.sl ? 1.2 : q.av ? 0.9 : 0.25;
    else if (u >= 48 && u < 64) v = q.sl ? 2.4 : 0.35;
    else if (u >= 96 && u < 116) v = q.sl ? 1.3 : q.av ? 0.9 : 0.25;
    else if (u >= 116 && u < 134) v = q.sl ? 2.8 : 0.4;
    else if ((u >= 62 && u < 76) || (u >= 134 && u < 144)) v = 0.55;
    else v = q.av ? 1.25 : 0.55;
    /* closed doors stop the blood */
    for (var i = 0; i < 4; i++) { var va = valves[i], d = va.s - s; if (d > 0 && d < S(1.6) && !(va.av ? q.av : q.sl)) return 0; }
    return v;
  }
  var colorsDone = false, mapMode = null;
  return {
    stations: [['腔静脉', 'Veins', 4], ['右心房', 'Right atrium', 18], ['右心室', 'Right ventricle', 34], ['肺', 'Lungs', 63], ['左心房', 'Left atrium', 85], ['左心室', 'Left ventricle', 99], ['主动脉', 'Aorta', 119], ['全身', 'Body', 135]].map(function (a) { return { zh: a[0], en: a[1], s: S(a[2]) }; }),
    controls: [
      { id: 'hr', zh: '心跳快慢', en: 'Heart rate', min: 50, max: 180, val: 85, show: function (v, lang) { return v + (lang === 'en' ? ' beats/min' : ' 次/分'); }, presets: [['睡觉', 'Asleep', 65], ['坐着', 'Sitting', 85], ['走路', 'Walking', 115], ['快跑', 'Running', 165]] },
      { id: 'map', type: 'toggle', zh: '地图颜色（蓝＝缺氧）', en: 'Map colours (blue = low oxygen)', val: false },
      { id: 'wire', type: 'toggle', zh: '显示电线', en: 'Show wiring', val: true }],
    flowSpeed: function (s, val) {
      var base = 4.2 * Math.pow(val.hr / 85, 0.6);
      for (var i = 0; i < 4; i++) { var va = valves[i], d = va.s - s; if (d > -S(2) && d < S(2.6)) { var open = va.av ? now.av : now.sl; return open ? base * 3.2 : d > S(1.2) ? base * 0.5 : d > 0 ? 0 : base * 2.5; } }
      return base;
    },
    room: function (s) {
      var u = s * L / tr.L, k = (u >= 30 && u < 48) || (u >= 96 && u < 116) ? 1 - now.cv * 0.26 : (u >= 14 && u < 30) || (u >= 84 && u < 96) ? 1 - now.ca * 0.16 : 1;
      var near = 1; valves.forEach(function (va) { if (Math.abs(va.s - s) < 3) near = 0.45; });
      return E.radius(s) * k * near;
    },
    update: function (t, dt, val) {
      var Tt = 60 / val.hr, prev = clock; clock += dt; var wrapped = clock >= Tt; clock %= Tt;
      var q = (now = D.cycle(clock, val.hr));
      if (wrapped) { E.audio.thump(52, 0.14, 0.55); }
      if (prev < q.Ts && clock >= q.Ts) E.audio.thump(78, 0.09, 0.36);
      walls.forEach(function (w) {
        var k = w.k === 'vent' ? q.cv : w.k === 'atria' ? q.ca : w.k === 'art' ? Math.sin(Math.PI * Math.max(0, Math.min(1, (clock - 0.07) / (q.Ts * 1.3)))) : q.ca;
        w.m.morphTargetInfluences[0] = k;
      });
      valves.forEach(function (va) { var want = (va.av ? q.av : q.sl) ? 1 : 0; va.open += (want - va.open) * Math.min(1, dt * 34); va.mesh.morphTargetInfluences[0] = va.open; });
      strings(q.cv);
      /* electricity: pacemaker, pause, then the ventricles */
      var flashP = clock > Tt - q.Pa - 0.07 ? 1 : 0, flashQ = clock < 0.09 || clock > Tt - 0.035 ? 1 : 0;
      sa.scale.setScalar(1 + flashP * 0.6); avn.scale.setScalar(1 + (flashQ ? 0.5 : 0));
      sa.visible = avn.visible = val.wire;
      wires.forEach(function (o) { o.visible = val.wire; });
      wireMats.forEach(function (wm) { wm.m.opacity = (wm.k === 'p' ? flashP : flashQ) ? 1 : 0.22; });
      var CO = val.hr * D.stroke(val.hr) / 1000; flowK = Math.pow(CO / 5.9, 0.75);
      var recolor = !colorsDone || mapMode !== val.map;
      cells.forEach(function (c, i) {
        var before = oxygen(c.s);
        c.s = tr.wrap(c.s + speedAt(c.s, q) * c.v * 6.5 * flowK * dt);
        tr.at(c.s, c.a + Math.sin(t * 0.7 + c.w) * 0.25, E.radius(c.s) * c.r * (1 - (q.cv * 0.22 * ((c.s > S(30) && c.s < S(48)) || (c.s > S(96) && c.s < S(116)) ? 1 : 0))), tmp);
        E.clear(tmp, 2.1);
        reds.put(i, tmp, c.w + t * c.v * 1.4, c.w * 2 + t * 0.6, 0, c.z);
        var after = oxygen(c.s);
        if (recolor || Math.abs(after - before) > 0.0005) { cc.copy(val.map ? blue : deep).lerp(bright, after); reds.setColorAt(i, cc); }
      });
      reds.done(); colorsDone = true; mapMode = val.map;
      white.forEach(function (w, i) { w.s = tr.wrap(w.s + speedAt(w.s, q) * 3.6 * flowK * dt); tr.at(w.s, w.a + t * 0.1, E.radius(w.s) * w.r, w.m.position); E.clear(w.m.position, 3.2); w.m.rotation.set(t * 0.3 + i, t * 0.2, 0); });
      pl.forEach(function (p, i) { p.s = tr.wrap(p.s + speedAt(p.s, q) * 6 * flowK * dt); tr.at(p.s, p.a, E.radius(p.s) * p.r, tmp); E.clear(tmp, 1.5); plates.put(i, tmp, p.a, t + i, 0, 1, 0.5, 1); });
      plates.done();
      /* the three little ones can be touched */
      var at = E.at || 0;
      function nearest(list, hot) { var best = null, bd = 1e9; list.forEach(function (o) { var d = tr.wrap(o.s - at); if (d > 2.5 && d < bd) { bd = d; best = o; } }); if (best) tr.at(best.s, best.a, E.radius(best.s) * Math.min(best.r, 0.6), hot.pos); }
      nearest(cells.slice(0, 40), hr1); nearest(white, hw); nearest(pl.slice(0, 30), hp);
      sacs.set(1 + Math.sin(t * 1.6) * 0.09);
      gas(o2, 90, t, 62, 76, true, 134, 142); gas(co2, 60, t + 0.5, 62, 76, false, 134, 142);
    },
    hud: function (c, w, h, st, val, lang) {
      var q = now, Tt = q.T;
      c.strokeStyle = 'rgba(194,58,94,.18)'; c.lineWidth = 0.5;
      for (var x = 0; x <= w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (var y = 0; y <= h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = '#c2183e'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath();
      for (var px = 0; px <= w; px++) { var back = (w - px) / w * 2.4, tm = (((clock - back) % Tt) + Tt) % Tt, v = D.ecg(tm, val.hr); var py = h * 0.72 - v * h * 0.58; if (px) c.lineTo(px, py); else c.moveTo(px, py); }
      c.stroke();
      var CO = (val.hr * D.stroke(val.hr) / 1000).toFixed(1);
      return ['<b>❤️ ' + val.hr + '</b> ' + D.say(lang, '次/分', 'per min'),
        D.say(lang, '每分钟约 ' + CO + ' 升（大人粗略值）', 'about ' + CO + ' L a minute (rough, adult)'),
        q.sl || q.cv > 0.5 ? D.say(lang, '心室收缩：血冲出去', 'Ventricles squeeze') : q.ca > 0.2 ? D.say(lang, '心房收缩：再补一点', 'Atria squeeze') : D.say(lang, '放松：血流进来', 'Relax and fill')];
    },
    _test: { valves: valves, walls: walls }
  };
} });
})();
