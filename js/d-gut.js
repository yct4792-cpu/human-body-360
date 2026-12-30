/* Down the food tube: swallow, churn, absorb, leave */
(function () {
var T = window.THREE, K = window.K, D = K.dive;
var TAU = Math.PI * 2;
function rnd(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }

D.world({ id: 'gut', ic: '🍙', t: ['走进肚子', 'Inside the tummy'],
blurb: ['跟着一口饭：食道、胃、小肠、大肠', 'Follow a meal: food pipe, stomach, small and large intestine'],
simple: [
  ['消化道大约有8到9米长，这里缩短了很多；肠子其实是一圈圈盘起来的。', 'The gut is about 8 to 9 metres long and coiled; here it is shortened and straightened.'],
  ['肠胃里面平时是黑的，也常常是挤在一起的，这里撑开并打了光。', 'Inside it is dark and often collapsed; here it is held open and lit.'],
  ['食物走得快很多：真的要一两天。', 'Food moves far faster here: really it takes a day or two.'],
  ['绒毛、细菌和营养颗粒画得特别大。', 'Villi, bacteria and nutrient bits are drawn hugely enlarged.']],
bg: '#2a0e10', fog: '#3a1416', fogD: 0.032, start: 3, hemi: 0.75, head: 0.65,
ride: ['当饭粒', 'Ride'],
build: function (E) {
  var pts = [];
  for (var i = 0; i <= 15; i++) pts.push([Math.sin(i * 0.62) * (i < 3 ? 1 : 7), Math.sin(i * 0.9) * 1.1, i * 10]);
  var tr = E.path(pts, false), L = tr.L;
  function S(s) { return s * L / 150; }
  E.profile([[0, 2.3], [26, 2.2], [31, 1.05], [35, 3], [40, 6], [48, 6.6], [55, 4], [59, 1], [63, 2.6], [70, 2.7], [100, 2.5], [105, 1], [109, 3.4], [145, 3.2], [150, 1.6]].map(function (k) { return [S(k[0]), k[1]]; }));

  var lining = E.tissue('lining', '#b0525a', '#eb9a92', '#a82e42');
  var stom = E.tissue('lining', '#a33c4a', '#e47f7c', '#8d2036');
  var colon = E.tissue('lining', '#a86a68', '#dfa898', '#8e3c4a');
  function soft(s, a) { return (D.noise2(s * 0.3, a / TAU * 10, 10) - 0.5) * 0.16; }
  var walls = {};
  function wave(k, len, sharp) {
    function f(phase) { return function (s, a, env) { return -E.radius(s) * k * env * Math.pow(0.5 + 0.5 * Math.cos(s / len * TAU - phase), sharp || 1); }; }
    return [f(0), f(TAU / 3), f(TAU * 2 / 3)];
  }
  /* three shapes blended make a ring of squeeze that travels along the tube */
  function travel(mesh, phase, amp) { for (var i = 0; i < 3; i++) mesh.morphTargetInfluences[i] = amp * Math.max(0, Math.cos(phase - i * TAU / 3)) * 0.85; }
  function seg(name, a, b, tex, o) {
    var mat = E.mat({ map: tex.map, normal: tex.normal, bump: o.nb || 1, vc: true, rough: o.rough || 0.3, glow: 0.14, glowColor: '#ffffff' });
    return (walls[name] = E.wall({ s0: S(a), s1: S(b), mat: mat, bump: o.bump, tint: o.tint, around: o.around || 3, rows: o.rows, cols: o.cols, moves: o.moves }));
  }
  seg('eso', 0, 32, lining, { bump: function (s, a) { return soft(s, a) - 0.22 * Math.pow(Math.abs(Math.sin(a * 4)), 4); }, moves: wave(0.62, S(20), 6), tint: function () { return '#f7d6d6'; } });
  /* rugae: the big soft folds of the stomach */
  seg('stomach', 32, 58, stom, { rows: 110, cols: 120, around: 4, moves: wave(0.2, S(17), 2), nb: 1.2, bump: function (s, a) { var w = D.noise2(s * 0.22, a / TAU * 7, 7) * 3.4; return -1.0 * Math.pow(Math.abs(Math.sin(a * 8 + w)), 0.6) * (0.4 + D.noise2(s * 0.16, a / TAU * 11, 11)) + 0.5; } });
  seg('pylorus', 58, 62, lining, { moves: [function (s, a, env) { return -E.radius(s) * 0.82 * env; }] });
  /* circular folds, then a velvet of villi */
  seg('small', 62, 104, lining, { rows: 220, bump: function (s, a) { return -0.42 * Math.pow(Math.abs(Math.sin(s * 1.5 + Math.sin(a * 2 + s * 0.3) * 0.8)), 7); }, moves: wave(0.16, S(10), 3) });
  seg('colon', 104, 150, colon, { rows: 150, cols: 90, around: 4, moves: wave(0.2, S(22), 4), tint: function () { return '#f1d2c4'; }, bump: function (s, a) { var pouch = Math.pow(Math.abs(Math.sin(s * 0.75)), 0.5); return pouch * 0.75 - 0.45 - 0.35 * Math.pow(Math.max(0, Math.cos(a * 3)), 12) + soft(s, a); } });

  /* ---- villi ---- */
  var NV = 4200, vGeo = new T.CylinderGeometry(0.11, 0.15, 1, 6, 1, true); vGeo.translate(0, 0.5, 0);
  var vTip = new T.SphereGeometry(0.11, 6, 4);
  var villiMat = E.mat({ color: '#f4a59c', rough: 0.3, glow: 0.16 });
  var villi = E.swarm(NV, vGeo, villiMat), tips = E.swarm(NV, vTip, villiMat);
  var hairs = [], hv = new T.Vector3(), tmp = new T.Vector3();
  for (var h = 0; h < NV; h++) {
    var hs = S(62.5 + rnd(h, 1) * 40), ha = rnd(h, 2) * TAU, f = tr.frame(hs), out = new T.Vector3().addScaledVector(f.r, Math.cos(ha)).addScaledVector(f.u, Math.sin(ha));
    hairs.push({ s: hs, p: f.p.clone().addScaledVector(out, E.radius(hs) + 0.02), n: out.negate(), t: f.t.clone(), h: (0.3 + rnd(h, 3) * 0.28) * (hs > S(101) ? 0.5 : 1), off: false });
  }

  /* ---- juices ---- */
  var papS = S(66), papA = 0.5, papPos = tr.at(papS, papA, E.radius(papS) - 0.6);
  var pap = new T.Mesh(new T.SphereGeometry(0.62, 24, 16), E.mat({ color: '#e89c8a', map: lining.map, rough: 0.2, glow: 0.2 })); E.onWall(pap, papS, papA, E.radius(papS) - 0.3); pap.scale.set(1, 0.8, 1);
  var bile = E.swarm(26, new T.SphereGeometry(0.13, 8, 6), E.mat({ color: '#8fae2a', rough: 0.1, glow: 0.3, opacity: 0.9 }));
  var panc = E.swarm(26, new T.SphereGeometry(0.11, 8, 6), E.mat({ color: '#ffe89a', rough: 0.1, glow: 0.35, opacity: 0.9 }));
  var drip = E.swarm(30, new T.SphereGeometry(0.12, 8, 6), E.mat({ color: '#e8f6a8', rough: 0.08, glow: 0.3, opacity: 0.75 }));

  /* ---- the acid lake ---- */
  var poolGeo = new T.PlaneGeometry(1, 1, 26, 60);
  var pool = new T.Mesh(poolGeo, E.mat({ color: '#d8cf6a', rough: 0.06, glow: 0.22, opacity: 0.62, double: true, map: E.tissue('soft', '#c9b85a', '#f7efa0', '#e0c860').map }));
  pool.frustumCulled = false; E.scene.add(pool);
  var pp = poolGeo.attributes.position, poolBase = [];
  for (var v = 0; v < pp.count; v++) { var u = pp.getY(v) + 0.5, w = pp.getX(v) * 2; poolBase.push([S(34 + u * 22), w]); }
  var bubbles = E.swarm(40, new T.SphereGeometry(0.16, 10, 8), E.mat({ color: '#fff8c0', rough: 0.05, glow: 0.35, opacity: 0.6 }));

  /* ---- the meal ---- */
  var FOOD = [['#fff6e6', 'rice'], ['#c8562e', 'meat'], ['#4f9a3a', 'greens'], ['#f2a12c', 'carrot']];
  function lump(r, k) { var g = new T.SphereGeometry(r, 22, 16), p = g.attributes.position, v = new T.Vector3(); for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 9 / r * 0.4 + k) * Math.sin(v.y * 11 / r * 0.4) * Math.sin(v.z * 8 / r * 0.4 + 2) + 0.06 * Math.sin(v.x * 21 / r * 0.4) * Math.sin(v.z * 19 / r * 0.4 + k)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
  var meals = FOOD.map(function (fd, i) { return E.swarm(24, lump(i ? 0.27 : 0.2, i), E.mat({ color: fd[0], rough: 0.6, glow: 0.12 })); });
  var bits = []; for (var b = 0; b < 96; b++) bits.push({ s: rnd(b, 20) * L, a: rnd(b, 21) * TAU, r: rnd(b, 22), k: 0.6 + rnd(b, 23) * 0.6 });
  var NUT = ['#ffd21f', '#e0565b', '#7ec8ff', '#b08cf0'];
  var nut = NUT.map(function (c) { return E.swarm(45, new T.SphereGeometry(0.07, 8, 6), new T.MeshBasicMaterial({ color: E.col(c) })); });
  var bugsA = E.swarm(160, new T.SphereGeometry(0.13, 8, 6), E.mat({ color: '#8fd37a', rough: 0.3, glow: 0.3 })), bugsB = E.swarm(120, new T.SphereGeometry(0.15, 8, 6), E.mat({ color: '#b79cf2', rough: 0.3, glow: 0.3 }));
  var stool = E.swarm(36, lump(0.8, 5), E.mat({ color: '#7a4a24', rough: 0.55, glow: 0.08 }));
  var light = new T.Mesh(new T.CircleGeometry(1.7, 32), new T.MeshBasicMaterial({ color: new T.Color(3, 2.8, 2.4), fog: false })); E.seat(light, L - 0.1); light.rotateY(Math.PI);

  function H(s, ang, rf, zh, en, zt, et, sim, pos) { return E.hot({ s: S(s), ang: ang, rf: rf, zh: zh, en: en, zt: zt, et: et, sim: sim, pos: pos }); }
  H(8, 2.4, 0.8, '食道', 'Food pipe', '一条会挤的管子。肌肉一圈接一圈收紧，把食物推下去，所以倒立也能吞。', 'A squeezing tube. Rings of muscle tighten one after another, pushing food down, so you can even swallow upside down.');
  H(31, 0.9, 0.9, '贲门', 'Lower food-pipe valve', '胃的入口。关得紧，胃酸才不会倒流上来烧心。', 'The doorway into the stomach. It stays shut so acid does not come back up as heartburn.');
  H(44, 1.6, 0.75, '胃的皱襞', 'Stomach folds', '一道道大褶子。吃饱时胃撑开，褶子就展平。', 'Deep folds that smooth out as the stomach stretches to hold a meal.');
  H(46, 4.7, 0.55, '胃酸和胃蛋白酶', 'Acid and pepsin', '很酸的胃液能杀死很多细菌，胃蛋白酶开始剪蛋白质。', 'Very acid juice kills many germs, and pepsin starts cutting protein.');
  H(50, 0.2, 0.8, '黏液保护层', 'Mucus shield', '胃壁盖着一层厚厚的黏液，胃才不会把自己消化掉。', 'A thick coat of mucus stops the stomach from digesting itself.');
  H(59, 2.2, 0.9, '幽门', 'Pylorus', '胃的出口，一次只放一小股食糜进小肠。', 'The way out of the stomach lets only small squirts through at a time.');
  H(0, 0, 0, '胆汁和胰液', 'Bile and pancreas juice', '从这个小突起流出来。胆汁把油打散，胰液里有很多酶。', 'They pour from this little bump. Bile breaks up fat and pancreas juice brings many enzymes.', ['颜色是为了分清而画的。', 'The colours are to tell them apart.'], papPos);
  H(76, 3.8, 0.8, '环形皱襞', 'Circular folds', '小肠里一圈圈的褶子让食物慢下来、翻一翻。', 'Ring-shaped folds slow the food and stir it.');
  H(85, 0.8, 0.85, '绒毛', 'Villi', '像绒布一样的小手指，上面还有更小的微绒毛。加起来的面积大约有半个羽毛球场。', 'Velvety little fingers, covered in even smaller ones. Together they give an area of about half a badminton court.', ['大大放大了。', 'Hugely enlarged.']);
  H(92, 2.0, 0.6, '营养被吸收', 'Nutrients absorbed', '糖、氨基酸和脂肪酸穿过绒毛进入血液和淋巴。', 'Sugars, amino acids and fats pass through the villi into blood and lymph.', ['彩色小点代表不同营养。', 'Coloured dots stand for different nutrients.']);
  H(105, 1.2, 0.8, '回盲瓣', 'Ileocecal valve', '小肠通向大肠的门，挡住大肠的细菌倒回来。', 'The door from small to large intestine; it stops bacteria coming back.');
  H(116, 0.6, 0.85, '结肠袋', 'Colon pouches', '大肠一节一节鼓出来。它慢慢吸回水分和盐。', 'The large intestine bulges in pouches and slowly takes back water and salt.');
  H(125, 3.9, 0.55, '肠道好细菌', 'Gut bacteria', '几十万亿个细菌住在这里，帮忙分解纤维，还做一些维生素K。', 'Trillions of bacteria live here. They break down fibre and make some vitamin K.', ['画得很大很少。', 'Drawn huge and few.']);
  H(136, 4.8, 0.6, '便便', 'Poo', '剩下的渣、细菌和水。软软成条通常是健康的；带血或黑色要看医生。', 'Leftovers, bacteria and water. Soft and formed is usually healthy; blood or black means see a doctor.');

  var peri = 0, chew = 0, gurgle = 1, pylo = 0;
  function acid(h) { return h < 2 ? K.lerp(4.8, 2.6, h / 2) : K.lerp(2.6, 1.7, Math.min(1, (h - 2) / 2)); }
  return {
    stations: [['食道', 'Food pipe', 6], ['胃', 'Stomach', 40], ['胃出口', 'Pylorus', 54], ['胆汁胰液', 'Juices', 63], ['小肠绒毛', 'Villi', 80], ['大肠', 'Large intestine', 110], ['出口', 'The end', 136]].map(function (a) { return { zh: a[0], en: a[1], s: S(a[2]) }; }),
    controls: [
      { id: 'hours', zh: '吃饭后几小时', en: 'Hours after a meal', min: 0, max: 4, step: 0.5, val: 0.5, show: function (v, lang) { return v + (lang === 'en' ? ' h' : ' 小时'); }, presets: [['刚吃完', 'Just ate', 0], ['两小时', '2 hours', 2], ['肚子空了', 'Empty', 4]] },
      { id: 'fibre', zh: '纤维和水', en: 'Fibre and water', min: 0, max: 10, val: 6, show: function (v, lang) { return v < 4 ? (lang === 'en' ? 'little' : '太少') : v < 8 ? (lang === 'en' ? 'good' : '不错') : (lang === 'en' ? 'plenty' : '很足'); } }],
    flowSpeed: function (s) { if (s > S(144)) return 0; return s < S(32) ? 4.5 : s < S(60) ? 2.2 : s < S(104) ? 3 : 2.4; },
    update: function (t, dt, val) {
      var full = Math.max(0, 1 - val.hours / 3.5), slowC = 0.35 + val.fibre / 10;
      /* swallow wave about every 4 seconds; the stomach churns about 3 times a minute (quickened to see it) */
      peri += dt * 1.7; travel(walls.eso, peri, 1);
      chew += dt * (0.8 + full * 0.9); travel(walls.stomach, chew, 0.45 + full * 0.75);
      var open = Math.pow(Math.max(0, Math.sin(chew + 1.2)), 6) * (full > 0.05 ? 1 : 0.2);
      pylo += (open - pylo) * Math.min(1, dt * 6); walls.pylorus.morphTargetInfluences[0] = 1 - pylo;
      travel(walls.small, t * 2.2, 0.85); travel(walls.colon, t * 0.5 * slowC, 0.9);
      gurgle -= dt * (0.6 + full);
      if (gurgle < 0) { gurgle = 0.8 + Math.random() * 1.8; var deep = val.hours >= 3.5; E.audio.hiss(deep ? 0.7 : 0.35, 120 + Math.random() * 180, 300 + Math.random() * 500, deep ? 0.32 : 0.17); E.audio.blip(90 + Math.random() * 120, 60, 0.22, 0.09); }
      var at = E.at || 4;
      hairs.forEach(function (o, i) {
        if (Math.abs(o.s - at) > 20) { if (!o.off) { villi.put(i, o.p, 0, 0, 0, 0.001); tips.put(i, o.p, 0, 0, 0, 0.001); o.off = true; } return; }
        o.off = false;
        hv.copy(o.n).addScaledVector(o.t, Math.sin(t * 2.4 + o.s * 1.7 + i % 9) * 0.22).normalize();
        villi.aim(i, o.p, hv, 1, o.h, 1); tmp.copy(o.p).addScaledVector(hv, o.h); tips.put(i, tmp, 0, 0, 0, 1);
      }); villi.done(); tips.done();
      /* juices */
      function squirt(mesh, n, seed, fwd, side) {
        for (var i = 0; i < n; i++) { var u = (t * 0.45 + i / n) % 1; tr.at(papS + fwd * u * 5, papA + Math.sin(i * 3 + seed) * 0.5 * u + side * u, (E.radius(papS) - 0.95) * (1 - u * 0.55), tmp); mesh.put(i, tmp, 0, 0, 0, full > 0.05 ? 0.5 + 0.6 * (1 - u) : 0.001); }
        mesh.done();
      }
      squirt(bile, 26, 1, 1, 0.35); squirt(panc, 26, 4, 0.9, -0.35);
      for (var d = 0; d < 30; d++) { var u = (t * 0.22 + rnd(d, 40)) % 1, s = S(36 + rnd(d, 41) * 18), a = 0.3 + rnd(d, 42) * 2.5; tr.at(s, a, E.radius(s) * (0.82 - u * 0.5), tmp); tmp.y -= u * u * 2.2; drip.put(d, tmp, 0, 0, 0, full > 0.05 || d < 8 ? 0.4 + 0.5 * Math.sin(u * Math.PI) : 0.001, null, null); }
      drip.done();
      /* lake of juice and food */
      var level = 0.62 - full * 0.3;
      for (var v = 0; v < pp.count; v++) {
        var q = poolBase[v], fr = tr.frame(q[0]), R = E.radius(q[0]) * 0.92, depth = -R * level, half = Math.sqrt(Math.max(0, R * R - depth * depth));
        var y = depth + Math.sin(t * 2 + q[0] * 0.8 + q[1] * 3) * 0.12 + Math.sin(chew * 2 - q[0]) * 0.18 * full;
        tmp.copy(fr.p).addScaledVector(fr.r, q[1] * half).addScaledVector(fr.u, y); pp.setXYZ(v, tmp.x, tmp.y, tmp.z);
      }
      pp.needsUpdate = true; poolGeo.computeVertexNormals();
      for (var i = 0; i < 40; i++) { var u2 = (t * 0.35 + rnd(i, 50)) % 1, bs = S(36 + rnd(i, 51) * 18), bR = E.radius(bs) * 0.92; tr.at(bs, -Math.PI / 2 + (rnd(i, 52) - 0.5) * 1.3, bR * (level + 0.1 - u2 * 0.16), tmp); bubbles.put(i, tmp, 0, 0, 0, i < 8 + full * 32 ? Math.sin(u2 * Math.PI) : 0.001); }
      bubbles.done();
      /* food: chunks, then soup, then dots that soak in, then poo */
      var counts = [0, 0, 0, 0];
      bits.forEach(function (o, i) {
        o.s += dt * (o.s < S(32) ? 3.2 : o.s < S(58) ? 0.8 : 1.8) * o.k; if (o.s > S(100)) o.s = i % 2 ? S(1) + rnd(i, 60) * 8 : S(34) + rnd(i, 61) * 14;
        var kind = i % 4, n = counts[kind]++, s = o.s, R = E.radius(s), size;
        if (s < S(32)) { size = full > 0.55 && i < 36 ? 1 : 0.001; tr.at(s, o.a, R * o.r * 0.25, tmp); }
        else if (s < S(58)) { size = full > 0.02 ? (i < 20 + full * 76 ? 0.25 + full * 0.9 : 0.001) : 0.001; tr.at(s, -Math.PI / 2 + Math.sin(o.a + t * 0.5 + chew) * 0.9, R * (level + 0.05 + o.r * 0.18), tmp); }
        else { size = Math.max(0.001, 0.45 * (1 - (s - S(58)) / S(40))); tr.at(s, o.a + t * 0.2, R * o.r * 0.4, tmp); }
        E.clear(tmp, 2.8);
        meals[kind].put(n, tmp, o.a + t * o.k * 0.6, o.a * 2 + t * 0.4, 0, size);
      });
      meals.forEach(function (m) { m.done(); });
      nut.forEach(function (m, k) {
        for (var i = 0; i < 45; i++) { var u = (t * 0.16 + rnd(i, 70 + k)) % 1, s = S(66 + rnd(i, 80 + k) * 34), R = E.radius(s), a = rnd(i, 90 + k) * TAU + u; tr.at(s + u * 2, a, K.lerp(R * 0.15, R - 0.35, u * u), tmp); E.clear(tmp, 2.4); m.put(i, tmp, 0, 0, 0, 1 - u * 0.5); }
        m.done();
      });
      [bugsA, bugsB].forEach(function (m, k) {
        var n = k ? 120 : 160, many = 0.35 + val.fibre / 14;
        for (var i = 0; i < n; i++) { var s = S(108 + rnd(i, 100 + k) * 40), a = rnd(i, 110 + k) * TAU + Math.sin(t * 0.3 + i) * 0.15, R = E.radius(s); tr.at(s + Math.sin(t + i) * 0.2, a, R * (0.35 + rnd(i, 120 + k) * 0.55), tmp); E.clear(tmp, 1.1); m.put(i, tmp, i, t + i, 0, i < n * many ? 0.8 : 0.001, i < n * many ? (k ? 0.8 : 1.9) : 0.001, i < n * many ? 0.8 : 0.001); }
        m.done();
      });
      var dry = 1 - val.fibre / 10;
      for (var st2 = 0; st2 < 36; st2++) {
        var sx = S(120) + ((rnd(st2, 130) * S(26) + t * 0.45 * slowC) % S(26)), ang = -Math.PI / 2 + (rnd(st2, 131) - 0.5) * 1.5;
        tr.at(sx, ang, E.radius(sx) * 0.68, tmp); E.clear(tmp, 2.4);
        stool.put(st2, tmp, st2, st2 * 2, 0, (0.45 + rnd(st2, 132) * 0.5) * (1 - dry * 0.35), (0.45 + rnd(st2, 132) * 0.4) * (1 - dry * 0.3), (0.6 + rnd(st2, 133)) * (1 - dry * 0.2));
      }
      stool.done();
    },
    hud: function (c, w, h, st, val, lang) {
      var ph = acid(val.hours);
      var grad = c.createLinearGradient ? c.createLinearGradient(6, 0, w - 6, 0) : null;
      if (grad) { grad.addColorStop(0, '#e5484d'); grad.addColorStop(0.35, '#f2b134'); grad.addColorStop(0.55, '#8fce5a'); grad.addColorStop(1, '#4a7be0'); c.fillStyle = grad; } else c.fillStyle = '#e5484d';
      c.fillRect(6, 24, w - 12, 12);
      var x = 6 + (w - 12) * ph / 10; c.fillStyle = '#221a20'; c.beginPath(); c.moveTo(x, 23); c.lineTo(x - 6, 12); c.lineTo(x + 6, 12); c.fill();
      K.text(c, 'pH ' + ph.toFixed(1), Math.max(26, x), 9, 11);
      K.text(c, lang === 'en' ? 'acid' : '酸', 16, 50, 10); K.text(c, lang === 'en' ? 'neutral 7' : '中性 7', 6 + (w - 12) * 0.7, 50, 10);
      return ['<b>' + D.say(lang, '胃里约 pH ' + ph.toFixed(1), 'Stomach about pH ' + ph.toFixed(1)) + '</b>',
        val.hours >= 3.5 ? D.say(lang, '胃空了，蠕动会咕噜响', 'Empty: it may growl') : val.hours >= 2 ? D.say(lang, '食糜一点点进小肠', 'Soup trickles onward') : D.say(lang, '胃在用力搅拌', 'Churning hard'),
        val.fibre < 4 ? D.say(lang, '太少：便便干硬走得慢', 'Too little: hard and slow') : D.say(lang, '便便软，走得顺', 'Soft and moving well')];
    }
  };
} });
})();
