/* Among the neurons: signals racing, synapses firing */
(function () {
var T = window.THREE, K = window.K, D = K.dive;
var TAU = Math.PI * 2;
function rnd(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }

D.world({ id: 'brain', ic: '🧠', t: ['走进大脑', 'Inside the brain'],
blurb: ['在神经元森林里飞，看信号闪过突触', 'Fly through a forest of neurons and watch signals jump'],
simple: [
  ['大脑里约有860亿个神经元，挤得几乎没有空隙；这里只画几十个，拉得很开。', 'The brain has about 86 billion neurons packed tight; only a few dozen are drawn, spread far apart.'],
  ['信号的速度放得很慢。真的最快每秒超过100米。', 'Signals are slowed right down; the fastest really travel over 100 metres a second.'],
  ['颜色和发光是为了让你看见，脑组织本身不发光。', 'The colours and glow are there so you can see; brain tissue does not glow.'],
  ['脑电波是示意形状。', 'The brain-wave trace is a drawn shape, not a recording.']],
bg: '#4a3a92', fog: '#4a3a92', fogD: 0.03, start: 2, sky: '#cbbcff', ground: '#3a1c55', warm: '#ff9ac4', cool: '#7aa8ff', head: 0.75, hemi: 0.7,
ride: ['跟信号', 'Ride'],
build: function (E) {
  var pts = [];
  for (var i = 0; i <= 14; i++) pts.push([Math.sin(i * 0.7) * 6, Math.sin(i * 0.5) * 2, i * 10]);
  var tr = E.path(pts, false), L = tr.L;
  function S(s) { return s * L / 140; }
  E.profile([[0, 8], [140, 8]].map(function (k) { return [S(k[0]), k[1]]; }));

  var tex = E.tissue('soft', '#b98fd6', '#f1d8f6', '#8f63b8');
  /* many small shapes joined into one, to draw fast */
  function merge(list) {
    var n = 0, m = 0; list.forEach(function (g) { n += g.attributes.position.count; m += g.index.count; });
    var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(m), o = 0, p = 0;
    list.forEach(function (g) {
      pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
      var a = g.index.array; for (var i = 0; i < a.length; i++) idx[p + i] = a[i] + o;
      o += g.attributes.position.count; p += a.length; g.dispose();
    });
    var out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    out.setIndex(new T.BufferAttribute(n > 65535 ? idx : new Uint16Array(idx), 1));
    return out;
  }
  /* a branch that gets thinner towards its end */
  function limb(a, b, c, r0, r1, seg, rad) {
    var cv = new T.QuadraticBezierCurve3(a, b, c), g = new T.TubeGeometry(cv, seg, 1, rad, false), p = g.attributes.position, at = new T.Vector3(), v = new T.Vector3();
    for (var i = 0; i <= seg; i++) {
      cv.getPointAt(i / seg, at); var r = r0 + (r1 - r0) * i / seg;
      for (var j = 0; j <= rad; j++) { var k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(at).multiplyScalar(r).add(at); p.setXYZ(k, v.x, v.y, v.z); }
    }
    return g;
  }
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function randDir(i, k) { var z = rnd(i, k) * 2 - 1, a = rnd(i, k + 1) * TAU, q = Math.sqrt(1 - z * z); return V(Math.cos(a) * q, z, Math.sin(a) * q); }

  var N = 46, cells = [], parts = [];
  for (var c = 0; c < N; c++) {
    var s = S(6 + c * 2.95 + rnd(c, 1) * 2), ang = c * 2.4 + rnd(c, 2), dist = 4.2 + rnd(c, 3) * 4, pos = tr.at(s, ang, dist), r = 0.75 + rnd(c, 4) * 0.35;
    cells.push({ s: s, p: pos, r: r, flash: 0, c: c });
    var body = new T.SphereGeometry(r, 24, 18), bp = body.attributes.position, bv = V(0, 0, 0);
    var arms = []; for (var a = 0; a < 6; a++) arms.push(randDir(c * 7 + a, 5));
    for (var k = 0; k < bp.count; k++) { bv.fromBufferAttribute(bp, k).normalize(); var f = 0.82; arms.forEach(function (d) { f += 0.55 * Math.pow(Math.max(0, bv.dot(d)), 7); }); bv.multiplyScalar(r * f); bp.setXYZ(k, pos.x + bv.x, pos.y + bv.y, pos.z + bv.z); }
    body.computeVertexNormals(); parts.push(body);
    arms.forEach(function (d, ai) {
      var start = pos.clone().addScaledVector(d, r * 1.2), bend = start.clone().addScaledVector(d, 1.3).add(randDir(c * 11 + ai, 9).multiplyScalar(0.9)), end = bend.clone().addScaledVector(d, 1.1).add(randDir(c * 13 + ai, 11).multiplyScalar(0.9));
      parts.push(limb(start, bend, end, r * 0.22, 0.07, 10, 7));
      for (var t2 = 0; t2 < 2; t2++) { var from = start.clone().lerp(end, 0.45 + t2 * 0.25).lerp(bend, 0.4), e2 = from.clone().add(randDir(c * 17 + ai * 3 + t2, 13).multiplyScalar(1.4)); parts.push(limb(from, from.clone().lerp(e2, 0.5).add(randDir(c + ai + t2, 15).multiplyScalar(0.4)), e2, 0.08, 0.025, 6, 5)); }
    });
  }
  var cellMat = E.mat({ color: '#d9b8ee', map: tex.map, normal: tex.normal, rough: 0.38, glow: 0.2 });
  var forest = new T.Mesh(merge(parts), cellMat); forest.frustumCulled = false; E.scene.add(forest);
  /* nuclei that light up when a cell fires */
  var nuc = E.swarm(N, new T.SphereGeometry(1, 20, 16), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.2, 0.4), transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }));
  
  /* axons to the next cells, wrapped in myelin with bare gaps */
  var axons = [], thin = [], myel = [], beads = [];
  for (var i = 0; i < N - 1; i++) {
    var to = i + 1 + (i % 3 === 0 && i + 3 < N ? 2 : 0), A = cells[i], B = cells[to];
    var end = B.p.clone().add(A.p.clone().sub(B.p).normalize().multiplyScalar(B.r * 1.5));
    var mid = A.p.clone().lerp(end, 0.5).add(randDir(i, 21).multiplyScalar(2.4));
    var cv = new T.QuadraticBezierCurve3(A.p, mid, end);
    axons.push({ from: A, to: B, cv: cv, len: cv.getLength() });
    thin.push(new T.TubeGeometry(cv, 24, 0.09, 6, false));
    var n = Math.floor(cv.getLength() / 1.35);
    for (var m = 1; m < n; m++) beads.push({ cv: cv, u: m / n, len: 1.1 / cv.getLength() });
    var boutons = new T.SphereGeometry(0.24, 12, 10); boutons.translate(end.x, end.y, end.z); thin.push(boutons);
  }
  var axMesh = new T.Mesh(merge(thin), cellMat); axMesh.frustumCulled = false; E.scene.add(axMesh);
  var sheath = E.swarm(beads.length, new T.SphereGeometry(1, 12, 10), E.mat({ color: '#f6ecd0', map: tex.map, rough: 0.3, glow: 0.18 }));
  var yv = V(0, 1, 0);
  beads.forEach(function (b, i) { var p = b.cv.getPointAt(b.u), d = b.cv.getTangentAt(b.u); sheath.aim(i, p, d, 0.23, 0.55, 0.23); });
  sheath.done();

  /* ---- the signals ---- */
  var NP = 90, sig = E.swarm(NP, new T.SphereGeometry(0.24, 12, 10), new T.MeshBasicMaterial({ color: new T.Color(3, 2.6, 0.8), fog: false }));
  var halo = E.swarm(NP, new T.SphereGeometry(0.75, 14, 12), new T.MeshBasicMaterial({ color: new T.Color(1, 0.8, 0.2), transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false }));
  var pulses = [], tmp = V(0, 0, 0), zero = V(0, 0, 0);
  function fire(i) { if (pulses.length < NP && axons[i]) pulses.push({ a: axons[i], u: 0 }); cells[axons[i].from.c].flash = 1; }

  /* ---- a synapse you can fly into ---- */
  var sy = tr.at(S(98), 0.2, 3.4);
  var termMat = E.mat({ color: '#c79be6', map: tex.map, normal: tex.normal, rough: 0.35, glow: 0.22, opacity: 0.55, double: true });
  var term = new T.Mesh(new T.SphereGeometry(2.1, 40, 28), termMat); term.position.copy(sy).add(V(0, 2.0, 0)); term.scale.set(1.1, 0.8, 1.1); E.scene.add(term);
  var stalk = E.curveTube([sy.clone().add(V(0, 3.4, 0)), sy.clone().add(V(-1.6, 5.4, -1)), sy.clone().add(V(-2, 7.6, -3.5))], 0.5, cellMat, 24, 10);
  var recv = new T.Mesh(new T.SphereGeometry(2.6, 48, 24, 0, TAU, 0, Math.PI * 0.36), E.mat({ color: '#8fb4f0', map: tex.map, normal: tex.normal, rough: 0.4, glow: 0.22, double: true })); recv.position.copy(sy).add(V(0, -2.9, 0)); recv.scale.set(1.15, 0.85, 1.15); E.scene.add(recv);
  var recMat = E.mat({ color: '#ffb86b', rough: 0.3, glow: 0.35 });
  var rec = []; for (var q = 0; q < 22; q++) { var rr = Math.sqrt(q / 22) * 1.9, qa = q * 2.4, rm = new T.Mesh(new T.CylinderGeometry(0.11, 0.09, 0.35, 10), recMat); rm.position.copy(sy).add(V(Math.cos(qa) * rr, -0.72 - rr * rr * 0.12, Math.sin(qa) * rr)); E.scene.add(rm); rec.push(rm); }
  var ves = E.swarm(16, new T.SphereGeometry(0.33, 16, 12), E.mat({ color: '#fff0b0', rough: 0.2, glow: 0.3, opacity: 0.82 }));
  var trans = E.swarm(90, new T.SphereGeometry(0.075, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.7, 0.6) }));
  var burst = 9;

  /* ---- helpers: astrocytes, a capillary, a cleaner ---- */
  var astroParts = [], stars = [S(34), S(72), S(116)];
  stars.forEach(function (s, k) {
    var p = tr.at(s, 3.6 + k * 2, 5.5);
    var core = new T.SphereGeometry(0.8, 20, 14); core.translate(p.x, p.y, p.z); astroParts.push(core);
    for (var a = 0; a < 16; a++) { var d = randDir(k * 31 + a, 33), e = p.clone().addScaledVector(d, 2.6 + rnd(a, 34) * 1.4); astroParts.push(limb(p.clone().addScaledVector(d, 0.5), p.clone().lerp(e, 0.5).add(randDir(a, 35)), e, 0.2, 0.03, 8, 5)); }
  });
  var astro = new T.Mesh(merge(astroParts), E.mat({ color: '#7fd6b0', map: tex.map, rough: 0.4, glow: 0.2 })); astro.frustumCulled = false; E.scene.add(astro);
  var capPts = []; for (var cp = 0; cp <= 8; cp++) capPts.push(tr.at(S(30 + cp * 8), 4.2 + Math.sin(cp) * 0.4, 5.2));
  var cap = E.curveTube(capPts, 0.75, E.mat({ color: '#e0525e', rough: 0.25, glow: 0.2, opacity: 0.45, double: true }), 90, 16);
  var prof = [[0.001, -0.09], [0.5, -0.19], [0.88, -0.24], [1, 0], [0.88, 0.24], [0.5, 0.19], [0.001, 0.09]].map(function (z) { return new T.Vector2(z[0] * 0.38, z[1] * 0.38); });
  var reds = E.swarm(30, new T.LatheGeometry(prof, 12), E.mat({ color: '#e8222c', rough: 0.3, emit: '#3a0004' }));
  var mg = tr.at(S(52), 5.6, 4.6), micro = new T.Mesh(new T.SphereGeometry(0.85, 30, 22), E.mat({ color: '#ffb38a', rough: 0.45, glow: 0.2 })), mBase = micro.geometry.attributes.position.array.slice(); micro.position.copy(mg); E.scene.add(micro);
  /* faraway sparks */
  var dust = E.swarm(260, new T.SphereGeometry(0.05, 6, 4), new T.MeshBasicMaterial({ color: new T.Color(0.7, 0.65, 1.2) }));
  for (var d0 = 0; d0 < 260; d0++) { tr.at(rnd(d0, 40) * L, rnd(d0, 41) * TAU, 2 + rnd(d0, 42) * 11, tmp); dust.put(d0, tmp, 0, 0, 0, 0.5 + rnd(d0, 43)); }
  dust.done();

  function H(zh, en, zt, et, sim, pos) { return E.hot({ zh: zh, en: en, zt: zt, et: et, sim: sim, pos: pos, near: 16 }); }
  var c2 = cells[2], c3 = cells[5];
  H('神经元', 'Neuron', '大脑和神经里专门传消息的细胞。中间圆圆的是细胞体，里面有细胞核。', 'A cell built to carry messages. The round middle is the cell body, holding the nucleus.', null, c2.p.clone().add(V(0, c2.r, 0)));
  H('树突', 'Dendrites', '像树枝一样的分叉，接收别的神经元传来的信号。学习时会长出新的连接。', 'Branches that receive signals from other neurons. Learning grows and strengthens connections.', null, c3.p.clone().add(V(c3.r * 1.8, c3.r, 0)));
  H('轴突', 'Axon', '一条长长的电线，把信号送出去。从脊髓到脚趾的轴突可以长达一米。', 'The long cable that sends the signal on. Some, from spine to toe, are about a metre long.', null, axons[4].cv.getPointAt(0.25));
  H('髓鞘', 'Myelin', '一节节包住轴突的“绝缘胶布”。信号在缺口之间跳着走，快很多。关掉髓鞘看看会怎样。', 'Fatty wrapping in segments. The signal leaps from gap to gap, far faster. Switch myelin off to see the difference.', null, axons[9].cv.getPointAt(0.5));
  H('郎飞结', 'Node of Ranvier', '髓鞘之间的小缺口，信号在这里重新加力。', 'The little bare gap between wraps where the signal is boosted again.', null, axons[11].cv.getPointAt(0.34));
  H('突触小泡', 'Synaptic vesicles', '装着化学信使（神经递质）的小袋子。信号一到，它们就把货倒出来。', 'Tiny bags of chemical messengers. When a signal arrives, they release their load.', ['突触放大了很多很多倍。', 'The synapse is enormously enlarged.'], sy.clone().add(V(0.6, 1.3, 0.8)));
  H('突触间隙', 'Synaptic gap', '两个细胞并没有碰在一起，中间有极窄的缝。化学信使游过去传话。', 'The two cells do not touch. Messengers drift across a very narrow gap.', null, sy.clone().add(V(-0.9, 0, 1.2)));
  H('受体', 'Receptors', '接收端的小“门锁”，配上对的信使就打开，让信号继续。很多药就是作用在这里。', 'Tiny locks on the receiving side. The right messenger opens them and passes the signal on. Many medicines act here.', null, sy.clone().add(V(0.9, -0.8, 0.9)));
  H('星形胶质细胞', 'Astrocyte', '像星星的帮手，给神经元送养分、收拾用过的化学物质。', 'A star-shaped helper that feeds neurons and mops up used messengers.', null, tr.at(stars[0], 3.6, 4.8));
  H('脑部微血管', 'Brain capillary', '大脑只占体重约2%，却用掉大约20%的氧气和能量。血管有一道严格的“血脑屏障”。', 'The brain is about 2% of body weight but uses about 20% of its oxygen and energy. Its vessels form a strict blood-brain barrier.', null, tr.at(S(46), 4.2 + Math.sin(2) * 0.4, 4.4));
  H('小胶质细胞', 'Microglia', '大脑的清洁和防卫细胞，清理坏掉的东西。睡觉时大脑也在大扫除。', 'The brain\'s cleaner and guard cell. Sleep is also a time for tidying up.', null, mg.clone().add(V(0, 0.9, 0)));

  var clock = 0, next = 0, wave = 0, eegT = 0;
  function eeg(t, state) {
    if (state === 0) return Math.sin(t * TAU * 1.1) * 0.85 + Math.sin(t * TAU * 2.3 + 1) * 0.18;
    if (state === 1) return (Math.sin(t * TAU * 10) * 0.45) * (0.7 + 0.3 * Math.sin(t * TAU * 0.9)) + Math.sin(t * TAU * 21) * 0.07;
    return Math.sin(t * TAU * 19) * 0.2 + Math.sin(t * TAU * 27 + 2) * 0.16 + Math.sin(t * TAU * 41 + 1) * 0.11 + Math.sin(t * TAU * 6.3) * 0.06;
  }
  return {
    stations: [['神经元', 'Neurons', 4], ['轴突和髓鞘', 'Axons', 42], ['突触', 'Synapse', 91, 0.42], ['更远处', 'Deeper', 112]].map(function (a) { return { zh: a[0], en: a[1], s: S(a[2]), yaw: a[3] || 0 }; }),
    controls: [
      { id: 'state', zh: '大脑在做什么', en: 'What the brain is doing', min: 0, max: 2, val: 1, show: function (v, lang) { return [['深度睡眠', 'deep sleep'], ['放松', 'relaxing'], ['用力思考', 'thinking hard']][v][lang === 'en' ? 1 : 0]; }, presets: [['睡觉', 'Asleep', 0], ['放松', 'Relaxed', 1], ['做数学', 'Doing sums', 2]] },
      { id: 'myelin', type: 'toggle', zh: '有髓鞘', en: 'Myelin on', val: true }],
    flowSpeed: function (s) { return s > S(132) ? 0 : Math.abs(s - S(92)) < 4 ? 1.6 : 4; },
    room: function () { return 3.6; },
    update: function (t, dt, val) {
      clock += dt; eegT += dt;
      var speed = val.myelin ? 13 : 3.2;
      next -= dt;
      if (next <= 0) {
        if (val.state === 0) { next = 1.8; wave++; for (var i = 0; i < axons.length; i += 2) fire((i + wave) % axons.length); E.audio.blip(110, 70, 0.9, 0.14); }
        else {
          next = val.state === 1 ? 0.34 : 0.07;
          var at = E.at || 0, near = []; axons.forEach(function (a, i) { if (Math.abs(a.from.s - at - 8) < 22) near.push(i); });
          var pick = near.length ? near[Math.floor(Math.random() * near.length)] : Math.floor(Math.random() * axons.length);
          fire(pick); E.audio.blip(val.state === 1 ? 620 + Math.random() * 240 : 900 + Math.random() * 700, 300, 0.08, val.state === 1 ? 0.05 : 0.035);
        }
      }
      if (val.myelin !== sheath.on) { sheath.on = val.myelin; sheath.visible = val.myelin; }
      for (var p = pulses.length - 1; p >= 0; p--) {
        var q = pulses[p]; q.u += dt * speed / q.a.len;
        if (q.u >= 1) { q.a.to.flash = 1; pulses.splice(p, 1); }
      }
      for (var k = 0; k < NP; k++) {
        var z = pulses[k];
        if (z) { var u = z.u; if (val.myelin) { var seg = u * z.a.len / 1.35; u = (Math.floor(seg) + K.ease(Math.min(1, (seg % 1) * 2.4))) * 1.35 / z.a.len; } z.a.cv.getPointAt(Math.min(1, u), tmp); sig.put(k, tmp, 0, 0, 0, 1); halo.put(k, tmp, 0, 0, 0, 1 + Math.sin(t * 20 + k) * 0.15); }
        else { sig.put(k, zero, 0, 0, 0, 0.0001); halo.put(k, zero, 0, 0, 0, 0.0001); }
      }
      sig.done(); halo.done();
      cells.forEach(function (c, i) { c.flash = Math.max(0, c.flash - dt * 2.4); nuc.put(i, c.p, 0, 0, 0, c.flash > 0.02 ? c.r * (0.6 + c.flash * 0.95) : 0.0001); });
      nuc.done();
      /* synapse: a signal arrives, bags merge, messengers cross */
      burst += dt; var every = val.state === 0 ? 3.2 : val.state === 1 ? 2.2 : 1.2;
      if (burst > every) { burst = 0; E.audio.blip(360, 760, 0.18, 0.06); }
      for (var v = 0; v < 16; v++) {
        var va = v * 2.4, vr = Math.sqrt(v / 16) * 1.5, release = v < 6 ? Math.max(0, 1 - Math.abs(burst - 0.35) * 2.6) : 0;
        tmp.copy(sy).add(V(Math.cos(va) * vr, 1.5 + (v % 3) * 0.45 + Math.sin(t * 1.4 + v) * 0.08 - release * 0.85, Math.sin(va) * vr));
        ves.put(v, tmp, 0, 0, 0, 1 - release * 0.45);
      }
      ves.done();
      for (var n = 0; n < 90; n++) {
        var g = Math.max(0, Math.min(1, (burst - 0.3 - rnd(n, 50) * 0.35) * 1.5)), na = n * 2.4, nr = Math.sqrt(rnd(n, 51)) * (0.7 + g * 1.1);
        tmp.copy(sy).add(V(Math.cos(na) * nr, 0.45 - g * 1.0 + Math.sin(t * 6 + n) * 0.05, Math.sin(na) * nr));
        trans.put(n, tmp, 0, 0, 0, burst > 0.3 && burst < 1.7 ? 1 : 0.0001);
      }
      trans.done();
      var lit = burst > 0.9 && burst < 1.6;
      recMat.emissiveIntensity = lit ? 1.1 : 0.3;
      rec.forEach(function (m, i) { m.scale.y = lit ? 1.3 : 1; });
      for (var r2 = 0; r2 < 30; r2++) { cap.curve.getPointAt((t * 0.035 + r2 / 30) % 1, tmp); tmp.x += Math.sin(r2 * 9) * 0.22; tmp.y += Math.cos(r2 * 7) * 0.22; reds.put(r2, tmp, r2, t + r2, 0, 1); }
      reds.done();
      var pa = micro.geometry.attributes.position, arr = pa.array;
      for (var w = 0; w < pa.count; w++) { var x = mBase[w * 3], y = mBase[w * 3 + 1], zz = mBase[w * 3 + 2], f = 0.9 + 0.55 * Math.pow(Math.max(0, Math.sin(x * 5 + t * 0.8) * Math.sin(y * 5 - t * 0.6) * Math.sin(zz * 5 + 1)), 2); arr[w * 3] = x * f; arr[w * 3 + 1] = y * f; arr[w * 3 + 2] = zz * f; }
      pa.needsUpdate = true; micro.geometry.computeVertexNormals();
    },
    hud: function (c, w, h, st, val, lang) {
      c.strokeStyle = 'rgba(124,92,214,.2)'; c.lineWidth = 0.5;
      for (var y = 10; y < h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = '#6a3fc4'; c.lineWidth = 1.4; c.beginPath();
      for (var px = 0; px <= w; px++) { var v = eeg(eegT - (w - px) / w * 2, val.state), py = h / 2 - v * h * 0.42; if (px) c.lineTo(px, py); else c.moveTo(px, py); }
      c.stroke();
      return ['<b>🧠 ' + [D.say(lang, '深度睡眠', 'Deep sleep'), D.say(lang, '放松', 'Relaxed'), D.say(lang, '思考中', 'Thinking')][val.state] + '</b>',
        [D.say(lang, '大波慢慢的，一起放电', 'Big slow waves, firing together'), D.say(lang, '有节奏的中等波', 'Gentle regular rhythm'), D.say(lang, '又快又小，各忙各的', 'Fast, small, busy')][val.state],
        val.myelin ? D.say(lang, '有髓鞘：信号跳着走，很快', 'Myelin: signal leaps, fast') : D.say(lang, '没髓鞘：信号慢吞吞', 'No myelin: signal crawls')];
    }
  };
} });
})();
