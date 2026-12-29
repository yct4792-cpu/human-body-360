/* Realistic, clothed, jointed human built from window.MESH (surface) with our own skeleton and weights */
(function () {
  var T = window.THREE, K = window.K, M = window.MESH;
  function bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  var pos = Float32Array.from(new Int16Array(bytes(M.p)), function (v) { return v / M.scale; });
  var idx = new Uint16Array(bytes(M.i));
  var J = M.joints, N = pos.length / 3;
  for (var m0 = 0; m0 < N; m0++) { /* a gentle smile: lift the mouth corners */
    var mx = Math.abs(pos[3 * m0]), my = pos[3 * m0 + 1];
    if (pos[3 * m0 + 2] > 0.36 && Math.abs(my - 2.0) < 0.07 && mx > 0.02 && mx < 0.14) pos[3 * m0 + 1] += 0.022 * Math.sin((mx - 0.02) / 0.12 * Math.PI) * (1 - Math.abs(my - 2.0) / 0.07);
  }
  for (var c0 = 0; c0 < N; c0++) { /* a neutral chest */
    var cx = Math.abs(pos[3 * c0]), cy = pos[3 * c0 + 1], cz = pos[3 * c0 + 2];
    if (cz > 0.22 && cy > 0.98 && cy < 1.5 && cx < 0.45) pos[3 * c0 + 2] = 0.22 + (cz - 0.22) * (1 - 0.6 * Math.sin((cy - 0.98) / 0.52 * Math.PI));
  }
  function v(a) { return new T.Vector3(a[0], a[1], a[2]); }
  K.J = J;

  /* bones: name, parent, position; "L" is the side with x<0 (on the viewer's left) */
  var SIDE = { L: 'r', R: 'l' };
  var joint = {
    hips: [0, 0.2, 0.02], spine: [0, 0.45, 0.0], chest: [0, 0.95, 0.02], neck: J.neck, head: [0, 1.93, 0.05]
  };
  var SEG = [ /* name, a, b, radius, side */
    ['hips', [0, 0.3, 0], [0, 0.0, 0], 0.46, 0], ['spine', [0, 0.45, 0], [0, 0.85, 0.02], 0.4, 0],
    ['chest', [0, 0.95, 0.02], [0, 1.45, 0.02], 0.5, 0], ['neck', [0, 1.7, 0.02], [0, 1.9, 0.05], 0.15, 0],
    ['head', [0, 2.05, 0.1], [0, 2.4, 0.08], 0.3, 0]];
  ['L', 'R'].forEach(function (S) {
    var s = SIDE[S], k = S === 'L' ? -1 : 1;
    var sh = J[s + '-shoulder'], el = J[s + '-elbow'], hd = J[s + '-hand'], hip = J[s + '-upper-leg'], kn = J[s + '-knee'], an = J[s + '-ankle'], ft = J[s + '-foot-2'];
    var tip = [hd[0] + (hd[0] - el[0]) * 0.35, hd[1] + (hd[1] - el[1]) * 0.35, hd[2] + (hd[2] - el[2]) * 0.35];
    joint['ua' + S] = sh; joint['fa' + S] = el; joint['hand' + S] = hd; joint['th' + S] = hip; joint['sn' + S] = kn; joint['ft' + S] = an;
    SEG.push(['ua' + S, [sh[0] + 0.08 * k, sh[1] - 0.1, sh[2]], el, 0.17, k], ['fa' + S, el, hd, 0.13, k], ['hand' + S, hd, tip, 0.14, k],
      ['th' + S, [hip[0], hip[1] - 0.2, hip[2]], kn, 0.27, k], ['sn' + S, kn, an, 0.17, k], ['ft' + S, an, ft, 0.15, k],
      ['chest', [0.1 * k, 1.55, 0.05], [sh[0] - 0.05 * k, sh[1], sh[2]], 0.27, k]);
  });
  var NAMES = ['hips', 'spine', 'chest', 'neck', 'head', 'uaL', 'faL', 'handL', 'thL', 'snL', 'ftL', 'uaR', 'faR', 'handR', 'thR', 'snR', 'ftR'];

  var W = null; /* skin weights, built once */
  function segDist(p, a, b) {
    var abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], apx = p[0] - a[0], apy = p[1] - a[1], apz = p[2] - a[2];
    var t = Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / (abx * abx + aby * aby + abz * abz || 1)));
    var dx = apx - abx * t, dy = apy - aby * t, dz = apz - abz * t;
    return [Math.sqrt(dx * dx + dy * dy + dz * dz), t];
  }
  function build() {
    if (W) return W;
    var n = NAMES.length, w = new Float32Array(N * n), tmp = new Float32Array(n);
    for (var i = 0; i < N; i++) {
      var p = [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], best = 1e9;
      tmp.fill(1e9);
      SEG.forEach(function (s) {
        if (s[4] && p[0] * s[4] < -0.02) return;
        var d = segDist(p, s[1], s[2])[0] / s[3], b = NAMES.indexOf(s[0]);
        if (d < tmp[b]) tmp[b] = d;
        if (d < best) best = d;
      });
      var sum = 0, j;
      for (j = 0; j < n; j++) { tmp[j] = Math.exp(-(tmp[j] - best) * 6); sum += tmp[j]; }
      for (j = 0; j < n; j++) w[i * n + j] = tmp[j] / sum;
    }
    var near = []; for (i = 0; i < N; i++) near.push([]);
    for (i = 0; i < idx.length; i += 3) for (var e = 0; e < 3; e++) { var a = idx[i + e], b = idx[i + (e + 1) % 3]; near[a].push(b); near[b].push(a); }
    for (var it = 0; it < 4; it++) {
      var nw = new Float32Array(w.length);
      for (i = 0; i < N; i++) for (j = 0; j < n; j++) {
        var s = 0, l = near[i]; for (var q = 0; q < l.length; q++) s += w[l[q] * n + j];
        nw[i * n + j] = 0.5 * w[i * n + j] + 0.5 * (l.length ? s / l.length : w[i * n + j]);
      }
      w = nw;
    }
    var si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), main = new Uint8Array(N);
    for (i = 0; i < N; i++) {
      var list = []; for (j = 0; j < n; j++) list.push([w[i * n + j], j]);
      list.sort(function (x, y) { return y[0] - x[0]; });
      var tot = list[0][0] + list[1][0] + list[2][0] + list[3][0];
      for (j = 0; j < 4; j++) { si[4 * i + j] = list[j][1]; sw[4 * i + j] = list[j][0] / tot; }
      main[i] = list[0][1];
    }
    W = { si: si, sw: sw, main: main };
    return W;
  }

  var base = null;
  function baseGeo() {
    if (base) return base;
    base = new T.BufferGeometry();
    base.setAttribute('position', new T.BufferAttribute(pos, 3));
    base.setIndex(new T.BufferAttribute(idx, 1));
    base.computeVertexNormals();
    return base;
  }
  var dressed = {};
  function clothes(shorts) {
    var key = shorts ? 's' : 'l'; if (dressed[key]) return dressed[key];
    var w = build(), nr = baseGeo().attributes.normal.array, verts = [], tris = [];
    for (var i = 0; i < N; i++) {
      var x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2], b = NAMES[w.main[i]], S = b.slice(-1);
      var torso = b === 'hips' || b === 'spine' || b === 'chest' || b === 'neck', leg = b === 'thL' || b === 'thR' || b === 'snL' || b === 'snR';
      var shirt = -0.3, pants = -0.3;
      if (torso) { shirt = Math.min(1.7 + Math.max(0, Math.abs(x) - 0.13) * 0.7 - (z > 0 ? Math.max(0, 0.16 - Math.abs(x)) * 0.45 : 0) - y, y - 0.34); pants = 0.34 - y; }
      if (b === 'uaL' || b === 'uaR') shirt = (0.55 - segDist([x, y, z], joint['ua' + S], joint['fa' + S])[1]) * 0.8;
      if (leg) { shirt = y - 0.34; pants = 0.34 - y; if (shorts) pants = Math.min(pants, b.charAt(0) === 's' ? -0.3 : (0.74 - segDist([x, y, z], joint['th' + S], joint['sn' + S])[1]) * 1.2); }
      var lips = z > 0.42 ? Math.min(0.03 - Math.abs(y - 2.01), 0.078 - Math.abs(x) - Math.abs(y - 2.01) * 1.1) : -0.1;
      var sk = []; for (var q = 0; q < 4; q++) sk.push([w.si[4 * i + q], w.sw[4 * i + q]]);
      verts.push({ p: [x, y, z], n: [nr[3 * i], nr[3 * i + 1], nr[3 * i + 2]], f: [shirt, pants, -2.36 - y, lips], sk: sk });
    }
    for (i = 0; i < idx.length; i += 3) tris.push([idx[i], idx[i + 1], idx[i + 2]]);
    function between(a, b, t, cache) {
      var k = Math.min(a, b) + '_' + Math.max(a, b); if (cache[k] != null) return cache[k];
      var A = verts[a], B = verts[b], mix = function (u, v) { return u.map(function (e, j) { return e + (v[j] - e) * t; }); }, m = {};
      A.sk.forEach(function (s) { m[s[0]] = (m[s[0]] || 0) + s[1] * (1 - t); }); B.sk.forEach(function (s) { m[s[0]] = (m[s[0]] || 0) + s[1] * t; });
      var sk = Object.keys(m).map(function (j) { return [+j, m[j]]; }).sort(function (u, v) { return v[1] - u[1]; }).slice(0, 4);
      var tot = sk.reduce(function (s, e) { return s + e[1]; }, 0); sk.forEach(function (e) { e[1] /= tot; }); while (sk.length < 4) sk.push([0, 0]);
      verts.push({ p: mix(A.p, B.p), n: mix(A.n, B.n), f: mix(A.f, B.f), sk: sk });
      return (cache[k] = verts.length - 1);
    }
    for (var fi = 0; fi < 4; fi++) {
      var out = [], cache = {};
      tris.forEach(function (tr) {
        var s = tr.map(function (k) { return verts[k].f[fi] > 0; });
        if (s[0] === s[1] && s[1] === s[2]) { out.push(tr); return; }
        var o = s[0] !== s[1] && s[0] !== s[2] ? 0 : s[1] !== s[0] && s[1] !== s[2] ? 1 : 2; /* the lone corner */
        var a = tr[o], b = tr[(o + 1) % 3], c = tr[(o + 2) % 3];
        var fa = verts[a].f[fi], ab = between(a, b, fa / (fa - verts[b].f[fi]), cache), ac = between(a, c, fa / (fa - verts[c].f[fi]), cache);
        out.push([a, ab, ac], [ab, b, c], [ab, c, ac]);
      });
      tris = out;
    }
    return (dressed[key] = { verts: verts, tris: tris });
  }
  function dress(o) {
    var d = clothes(o.shorts), P = [], Nn = [], C = [], SI = [], SW = [], c = new T.Color();
    var hex = [o.shirt || '#2f86c9', o.pants || '#34405c', o.shoe || '#eef0f3', '#c4796a'], skin = o.skin || '#dfa37d';
    d.tris.forEach(function (tr) {
      var v = tr.map(function (k) { return d.verts[k]; }), col = skin;
      for (var fi = 0; fi < 4; fi++) if (v[0].f[fi] + v[1].f[fi] + v[2].f[fi] > 0) col = hex[fi];
      c.set(col).convertSRGBToLinear();
      v.forEach(function (q) { P.push(q.p[0], q.p[1], q.p[2]); Nn.push(q.n[0], q.n[1], q.n[2]); C.push(c.r, c.g, c.b); q.sk.forEach(function (s) { SI.push(s[0]); SW.push(s[1]); }); });
    });
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(SW, 4));
    return g;
  }
  /* triangles picked by a test on their three corners, pushed out a little along the normals */
  function patch(test, push) {
    var g = baseGeo(), nr = g.attributes.normal.array, out = [], nn = [], map = {}, tri = [];
    for (var i = 0; i < idx.length; i += 3) {
      if (!(test(idx[i]) && test(idx[i + 1]) && test(idx[i + 2]))) continue;
      for (var e = 0; e < 3; e++) {
        var k = idx[i + e];
        if (map[k] == null) { map[k] = out.length / 3; out.push(pos[3 * k] + nr[3 * k] * push, pos[3 * k + 1] + nr[3 * k + 1] * push, pos[3 * k + 2] + nr[3 * k + 2] * push); }
        tri.push(map[k]);
      }
    }
    var p = new T.BufferGeometry();
    p.setAttribute('position', new T.Float32BufferAttribute(out, 3)); p.setIndex(tri); p.computeVertexNormals();
    return p;
  }
  K.headGeo = function () { return patch(function (i) { return pos[3 * i + 1] > 1.62 && Math.abs(pos[3 * i]) < 0.42; }, 0); };
  function hairGeo() {
    return patch(function (i) {
      var x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2];
      if (Math.abs(x) > 0.34 || y < 2.12) return false;
      var line = z > 0.3 ? 2.42 - Math.abs(x) * 0.25 : z > 0.12 ? 2.33 : z > -0.02 ? 2.24 : 2.14;
      return y > line;
    }, 0.04);
  }
  function face(head, at) {
    ['l', 'r'].forEach(function (s) {
      var e = J[s + '-eye'], c = [e[0] - at[0], e[1] - at[1], e[2] - at[2]];
      K.ball(head, 0.046, '#f4efe9', [c[0], c[1], c[2] + 0.004]);
      K.ball(head, 0.026, '#4a2f1d', [c[0], c[1] - 0.003, c[2] + 0.033]);
      K.ball(head, 0.012, '#120c08', [c[0], c[1] - 0.003, c[2] + 0.052]);
      K.ball(head, 0.005, '#ffffff', [c[0] + 0.009, c[1] + 0.006, c[2] + 0.063], { e: 0.8 });
      var lid = new T.Mesh(new T.SphereGeometry(0.053, 20, 8, 0, Math.PI * 2, 0, 1.05), K.m('#d39670', { side: 1 }));
      lid.position.set(c[0], c[1], c[2] + 0.006); lid.rotation.x = 0.42; head.add(lid);
      var k = s === 'l' ? 1 : -1;
      K.tube(head, [[c[0] - 0.055 * k, c[1] + 0.078, c[2] + 0.085], [c[0] + 0.005 * k, c[1] + 0.095, c[2] + 0.092], [c[0] + 0.06 * k, c[1] + 0.08, c[2] + 0.062]], 0.01, '#3b2618');
    });
  }

  /* K.person(group, {shirt, pants, skin, shorts, ghost, pose:'a'}) */
  K.person = function (g, o) {
    o = o || {};
    var w = build(), geo;
    var mat = new T.MeshStandardMaterial({ roughness: 0.62, metalness: 0.02 });
    if (o.ghost) {
      geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', baseGeo().attributes.normal.clone()); geo.setIndex(new T.BufferAttribute(idx, 1));
      geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(w.si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(w.sw, 4));
      mat.color.set(o.ghostColor || '#e8b295'); mat.transparent = true; mat.opacity = o.ghost; mat.depthWrite = false;
    } else { geo = dress(o); mat.vertexColors = true; }
    var root = K.group(g), mesh = new T.SkinnedMesh(geo, mat);
    mesh.frustumCulled = false;
    var bone = {}, world = {};
    function add(name, parent, p) { var b = new T.Bone(); b.name = name; if (parent) { b.position.copy(p.clone().sub(world[parent])); bone[parent].add(b); } else b.position.copy(p); bone[name] = b; world[name] = p; return b; }
    add('hips', null, v(joint.hips));
    add('body', 'hips', v(joint.spine)); add('spine', 'body', v(joint.spine)); add('chest', 'spine', v(joint.chest));
    add('neck', 'chest', v(joint.neck)); add('head', 'neck', v(joint.head));
    var fix = [];
    ['L', 'R'].forEach(function (S) {
      var k = S === 'L' ? -1 : 1;
      function limb(ctl, seg, parent, at, childAt, dir) {
        add('c' + ctl + S, parent, v(at)); add(seg + S, 'c' + ctl + S, v(at));
        fix.push([seg + S, new T.Quaternion().setFromUnitVectors(v(childAt).sub(v(at)).normalize(), v(dir).normalize())]);
      }
      var J1 = joint['ua' + S], J2 = joint['fa' + S], J3 = joint['hand' + S], H = joint['th' + S], Kn = joint['sn' + S], A = joint['ft' + S];
      limb('Sh', 'ua', 'chest', J1, J2, [0.17 * k, -1, 0]);
      add('oEl' + S, 'ua' + S, v(J2)); limb('El', 'fa', 'oEl' + S, J2, J3, [0.09 * k, -1, 0.1]);
      add('hand' + S, 'fa' + S, v(J3));
      limb('Hip', 'th', 'hips', H, Kn, [0.035 * k, -1, 0]);
      add('oKn' + S, 'th' + S, v(Kn)); limb('Kn', 'sn', 'oKn' + S, Kn, A, [0.01 * k, -1, -0.02]);
      add('oAn' + S, 'sn' + S, v(A)); add('cAn' + S, 'oAn' + S, v(A)); add('ft' + S, 'cAn' + S, v(A));
    });
    mesh.add(bone.hips);
    mesh.updateMatrixWorld(true);
    var skin = NAMES.map(function (n) { return bone[n]; });
    mesh.bind(new T.Skeleton(skin));
    var head = K.group(bone.head, [0, 2.2 - joint.head[1], 0.08 - joint.head[2]]);
    var headAt = [0, 2.2, 0.08];
    if (!o.ghost) {
      var hair = new T.Mesh(hairGeo(), K.m(o.hair || '#2a1c14', { r: 0.85, side: 1 }));
      hair.position.set(-headAt[0], -headAt[1], -headAt[2]); head.add(hair);
      face(head, headAt);
      ['L', 'R'].forEach(function (S) {
        var A = joint['ft' + S], F = J[SIDE[S] + '-foot-2'];
        var sh = new T.Group(); sh.position.set((F[0] - A[0]) * 0.5, -0.19, 0.22); bone['ft' + S].add(sh);
        K.ball(sh, 1, o.shoe || '#eef0f3', [0, 0.005, 0], undefined, [0.15, 0.13, 0.44]);
        K.ball(sh, 1, '#c8452f', [0, -0.085, 0], undefined, [0.158, 0.05, 0.455]);
      });
    }
    if (o.pose !== 'a') {
      var q = {}; fix.forEach(function (f) { q[f[0]] = f[1]; });
      ['L', 'R'].forEach(function (S) {
        bone['ua' + S].quaternion.copy(q['ua' + S]); bone['oEl' + S].quaternion.copy(q['ua' + S]).invert(); bone['fa' + S].quaternion.copy(q['fa' + S]);
        bone['hand' + S].quaternion.identity();
        bone['th' + S].quaternion.copy(q['th' + S]); bone['oKn' + S].quaternion.copy(q['th' + S]).invert(); bone['sn' + S].quaternion.copy(q['sn' + S]);
        bone['oAn' + S].quaternion.copy(q['sn' + S]).invert();
      });
    }
    root.add(mesh);
    var P = { root: root, body: bone.body, head: head, mesh: mesh, mat: mat };
    ['L', 'R'].forEach(function (S) {
      P['sh' + S] = bone['cSh' + S]; P['el' + S] = bone['cEl' + S]; P['hip' + S] = bone['cHip' + S]; P['knee' + S] = bone['cKn' + S]; P['ankle' + S] = bone['cAn' + S];
    });
    P.tint = function (hex) { if (!o.ghost) mat.color.set(hex || '#ffffff'); else mat.color.set(hex || o.ghostColor || '#e8b295'); };
    return P;
  };

  /* natural walking and running: hips swing, knees fold on the way forward, feet stay level */
  K.gait = function (P, t, w, amp, knee, arm) {
    [['L', 0], ['R', Math.PI]].forEach(function (q) {
      var S = q[0], a = t * w + q[1], hip = -Math.sin(a) * amp, bend = 0.06 + Math.pow(Math.max(0, Math.cos(a)), 1.5) * knee + Math.max(0, Math.sin(a)) * knee * 0.12;
      P['hip' + S].rotation.x = hip - (knee > 1 ? 0.1 : 0); P['knee' + S].rotation.x = bend;
      P['ankle' + S].rotation.x = Math.max(-0.5, Math.min(0.5, -(hip + bend) * 0.55));
      P['sh' + S].rotation.x = Math.sin(a) * arm; P['el' + S].rotation.x = -(arm > 0.5 ? 1.45 : arm * 0.6) - Math.max(0, -Math.sin(a)) * arm * 0.4;
    });
  };

  /* translucent head in profile, facing +x, for the mouth and nose scenes */
  K.realHead = function (g, opacity) {
    var h = K.group(g, [-1.15, -10.7, 0]);
    var m = new T.Mesh(K.headGeo(), K.m('#e8b295', { o: opacity || 0.3 }));
    m.scale.setScalar(5.2); m.rotation.y = Math.PI / 2; h.add(m);
    return h;
  };
})();
