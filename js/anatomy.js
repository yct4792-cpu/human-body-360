/* Shaped organs, skeleton, muscles and vessels, in the same coordinates as the body (feet -2.6, head 2.6) */
(function () {
  var T = window.THREE, K = window.K, J = window.MESH.joints;
  var A = (K.anat = {});
  var BONE = '#efe6cf';

  function geomAdd(g, geo, color, o, pos) { var m = new T.Mesh(geo, K.m(color, o)); if (pos) m.position.set(pos[0], pos[1], pos[2]); g.add(m); return m; }
  /* tube whose radius changes along its length: rf(u) */
  K.vtube = function (g, pts, rf, color, o, seg, rad) {
    var cv = K.curve(pts); seg = seg || 40; rad = rad || 12;
    var fr = cv.computeFrenetFrames(seg, false), P = [], I = [], q = new T.Vector3(), i, j;
    for (i = 0; i <= seg; i++) {
      cv.getPointAt(i / seg, q); var r = typeof rf === 'function' ? rf(i / seg) : rf;
      for (j = 0; j <= rad; j++) {
        var a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        P.push(q.x + r * (c * fr.normals[i].x + s * fr.binormals[i].x), q.y + r * (c * fr.normals[i].y + s * fr.binormals[i].y), q.z + r * (c * fr.normals[i].z + s * fr.binormals[i].z));
      }
    }
    for (i = 0; i < seg; i++) for (j = 0; j < rad; j++) { var k = i * (rad + 1) + j; I.push(k, k + 1, k + rad + 1, k + 1, k + rad + 2, k + rad + 1); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    geo.parameters = { path: cv };
    var m = geomAdd(g, geo, color, o); m.curve = cv; return m;
  };
  /* sphere bent into an organ shape: f(x,y,z) on the unit sphere returns [x,y,z] */
  K.shape = function (g, f, color, o, pos, scale, detail) {
    var geo = new T.SphereGeometry(1, detail || 40, detail ? Math.round(detail * 0.75) : 30), p = geo.attributes.position, v = new T.Vector3();
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var r = f(v.x, v.y, v.z); p.setXYZ(i, r[0], r[1], r[2]); }
    geo.computeVertexNormals();
    var m = geomAdd(g, geo, color, o, pos); if (scale) m.scale.set(scale[0], scale[1], scale[2]); return m;
  };

  A.brainShape = function (g, color, pos, scale, o) {
    return K.shape(g, function (x, y, z) {
      var fold = 1 - Math.abs(Math.sin(x * 9 + Math.sin(z * 7) * 2.2) * Math.sin(y * 8 + Math.sin(x * 6) * 2) + Math.sin(z * 10 + y * 5) * 0.35);
      var r = 0.93 + 0.1 * Math.max(0, fold);
      if (Math.abs(x) < 0.09 && y > -0.2) r *= 0.9 + Math.abs(x);
      if (y < -0.45) y = -0.45 + (y + 0.45) * 0.4;
      return [x * r, y * r, z * r];
    }, color, o, pos, scale, 64);
  };
  A.brain = function (g) {
    var b = K.group(g);
    A.brainShape(b, '#e8a0a8', [0, 2.41, 0.07], [0.19, 0.16, 0.24]);
    A.brainShape(b, '#c9808f', [0, 2.28, -0.08], [0.13, 0.08, 0.1]);
    K.vtube(b, [[0, 2.32, 0.02], [0, 2.18, -0.02], [0, 2.0, -0.05]], function (u) { return 0.05 - u * 0.02; }, '#d9c08a');
    return b;
  };
  A.lungShape = function (g, side, color, o) {
    return K.shape(g, function (x, y, z) {
      var up = (y + 1) / 2, w = 1.05 - 0.42 * Math.pow(up, 2.6);
      var nx = x * w; if (x * side < 0) nx *= 0.55;
      var ny = y; if (ny < -0.55) ny = -0.55 - (ny + 0.55) * 0.15 + 0.3 * (1 - Math.min(1, x * x + z * z));
      if (side > 0 && x < 0 && y < 0 && z > 0) nx += 0.3 * Math.max(0, -y) * z;
      return [nx, ny, z * w];
    }, color || '#e9929c', o);
  };
  A.lungs = function (g) {
    var l = K.group(g);
    [-1, 1].forEach(function (k) { var m = A.lungShape(l, k); m.position.set(0.215 * k, 1.22, 0.01); m.scale.set(0.2, 0.37, 0.2); });
    K.vtube(l, [[0, 1.9, 0.07], [0, 1.65, 0.08], [0, 1.4, 0.05]], function (u) { return 0.045 + 0.008 * Math.abs(Math.sin(u * 40)); }, '#cfe0ee');
    [-1, 1].forEach(function (k) { K.vtube(l, [[0, 1.42, 0.05], [0.09 * k, 1.34, 0.04], [0.19 * k, 1.24, 0.03]], function (u) { return 0.03 - u * 0.015; }, '#cfe0ee'); });
    return l;
  };
  A.heartShape = function (g, color, o) {
    return K.shape(g, function (x, y, z) {
      var t = y < 0 ? 1 + y * 0.55 : 1;
      var ny = y * 1.2; if (y > 0.55) ny -= (1 - Math.min(1, Math.abs(x) * 2.5)) * 0.18;
      return [x * t + (y < 0 ? -y * 0.38 : 0), ny, z * t * 0.85];
    }, color || '#c6333c', o);
  };
  A.heart = function (g) {
    var h = K.group(g);
    var m = A.heartShape(h); m.position.set(0.05, 1.12, 0.14); m.scale.set(0.12, 0.13, 0.12);
    K.vtube(h, [[0.04, 1.2, 0.12], [0.02, 1.36, 0.1], [0.08, 1.42, 0.02], [0.08, 1.3, -0.08], [0.05, 0.9, -0.09]], 0.033, '#d9474d');
    K.vtube(h, [[-0.04, 1.15, 0.15], [-0.07, 1.32, 0.14], [-0.04, 1.4, 0.07]], 0.03, '#4a6fc4');
    K.vtube(h, [[-0.06, 1.12, 0.1], [-0.08, 0.95, 0.02], [-0.08, 0.7, -0.05]], 0.028, '#4a6fc4');
    return h;
  };
  A.liverShape = function (g, color, o) {
    return K.shape(g, function (x, y, z) {
      var thin = 0.35 + 0.65 * (1 - (x + 1) / 2);
      var ny = y * thin; if (ny < 0) ny *= 0.55; ny += x * 0.16;
      return [x, ny, z * (0.5 + 0.5 * thin)];
    }, color || '#8e3b2f', o);
  };
  A.liver = function (g) { var m = A.liverShape(g); m.position.set(-0.11, 0.8, 0.09); m.scale.set(0.3, 0.19, 0.17); return m; };
  A.stomachShape = function (g, pts, r, color, o) {
    return K.vtube(g, pts, function (u) { return r * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)) - 0.25 * u * u); }, color || '#e07a80', o, 48, 20);
  };
  A.stomach = function (g) { return A.stomachShape(g, [[0.04, 0.92, 0.06], [0.2, 0.89, 0.1], [0.22, 0.73, 0.14], [0.08, 0.63, 0.16], [-0.06, 0.65, 0.14]], 0.095); };
  A.gall = function (g) { var m = K.shape(g, function (x, y, z) { var t = 1 + y * 0.3; return [x * t + y * 0.3, -y, z * t]; }, '#4f8f45', null, [-0.14, 0.68, 0.2], [0.04, 0.07, 0.04]); return m; };
  A.pancreas = function (g) { return K.vtube(g, [[-0.1, 0.62, 0.05], [0.02, 0.66, 0.04], [0.14, 0.7, 0.01], [0.24, 0.74, -0.02]], function (u) { return (0.055 - 0.032 * u) * (1 + 0.12 * Math.sin(u * 37)); }, '#eec36a'); };
  A.smallPts = function () {
    var p = [[-0.06, 0.65, 0.14], [-0.14, 0.62, 0.1], [-0.14, 0.52, 0.1]], n = 7;
    for (var r = 0; r < n; r++) {
      var y = 0.5 - r * 0.058, d = r % 2 ? -1 : 1, z = 0.12 + (r % 3) * 0.035;
      p.push([-0.17 * d, y, z], [-0.06 * d, y - 0.04, z + 0.07], [0.05 * d, y + 0.005, z - 0.03], [0.17 * d, y - 0.035, z + 0.03]);
    }
    p.push([-0.08, 0.1, 0.13], [-0.2, 0.15, 0.11], [-0.25, 0.22, 0.1]);
    return p;
  };
  A.small = function (g) { return K.vtube(g, A.smallPts(), 0.033, '#ef9d98', null, 320, 9); };
  A.largePts = function () { return [[-0.27, 0.2, 0.1], [-0.3, 0.36, 0.1], [-0.28, 0.52, 0.12], [-0.14, 0.575, 0.2], [0, 0.54, 0.22], [0.15, 0.585, 0.2], [0.28, 0.6, 0.08], [0.3, 0.42, 0.08], [0.29, 0.2, 0.08], [0.18, 0.07, 0.07], [0.04, 0.1, 0.02], [0, 0.0, -0.06], [0, -0.13, -0.08]]; };
  A.large = function (g) { return K.vtube(g, A.largePts(), function (u) { return (u > 0.86 ? 0.04 : 0.058) * (1 + 0.16 * Math.abs(Math.sin(u * 62))); }, '#d39a8a', null, 200, 12); };
  A.kidneyShape = function (g, side, color, o) {
    return K.shape(g, function (x, y, z) { var dent = (x * side < 0) ? 0.45 * Math.max(0, 1 - y * y * 3) : 0; return [x * (1 - dent) + side * (0.3 * y * y - 0.12), y, z]; }, color || '#a4442f', o);
  };
  A.kidneys = function (g) {
    var k = K.group(g);
    [-1, 1].forEach(function (s) {
      var m = A.kidneyShape(k, s); m.position.set(0.19 * s, s < 0 ? 0.64 : 0.69, -0.11); m.scale.set(0.075, 0.125, 0.055);
      K.vtube(k, [[0.15 * s, 0.64, -0.1], [0.11 * s, 0.4, -0.08], [0.09 * s, 0.14, 0.0], [0.03 * s, 0.06, 0.07]], 0.012, '#e8cf7a');
    });
    return k;
  };
  A.bladder = function (g) { return K.shape(g, function (x, y, z) { var t = 1 + y * 0.12; return [x * t, y, z * t]; }, '#f0d25a', { o: 0.85 }, [0, 0.03, 0.09], [0.1, 0.085, 0.085]); };
  A.esoPts = function () { return [[0, 2.0, 0.3], [0, 1.95, 0.12], [0, 1.82, 0.02], [0, 1.55, -0.01], [0.01, 1.2, -0.03], [0.02, 1.0, 0.01], [0.04, 0.92, 0.06]]; };
  A.eso = function (g) { return K.vtube(g, A.esoPts().slice(2), 0.028, '#dd8f8a'); };

  /* all the organs, each in its own group so it can be picked out */
  A.organs = function (g) {
    var o = {};
    o.brain = A.brain(g); o.lungs = A.lungs(g); o.heart = A.heart(g); o.liver = A.liver(g); o.stomach = A.stomach(g);
    o.gall = A.gall(g); o.pancreas = A.pancreas(g); o.eso = A.eso(g); o.small = A.small(g); o.large = A.large(g); o.kidneys = A.kidneys(g); o.bladder = A.bladder(g);
    o.eyes = K.group(g);
    ['l', 'r'].forEach(function (s) { var e = J[s + '-eye']; K.ball(o.eyes, 0.055, '#f7f4ef', e); K.ball(o.eyes, 0.026, '#2f6fa8', [e[0], e[1], e[2] + 0.042]); K.vtube(o.eyes, [e, [e[0] * 0.5, e[1] - 0.01, e[2] - 0.15], [0, 2.3, 0.05]], 0.012, '#f2c94c', null, 12, 6); });
    return o;
  };

  function mid(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function off(a, x, y, z) { return [a[0] + x, a[1] + y, a[2] + z]; }
  function longBone(g, a, b, r, knob) {
    return K.vtube(g, [a, mid(a, b, 0.5), b], function (u) { var e = Math.abs(u - 0.5) * 2; return r * (1 + (knob || 0.9) * Math.pow(e, 5)) * (u < 0.02 || u > 0.98 ? 0.55 : 1); }, BONE, null, 28, 10);
  }
  A.skeleton = function (g) {
    var s = K.group(g), skull = K.group(s);
    K.shape(skull, function (x, y, z) { var t = y < -0.2 && z < 0 ? 0.9 : 1; return [x * t, y, z * (z > 0 ? 0.92 : 1.05) * t]; }, BONE, null, [0, 2.4, 0.07], [0.225, 0.19, 0.27]);
    K.shape(skull, function (x, y, z) { return [x * (1 + y * 0.25), y, z]; }, BONE, null, [0, 2.15, 0.27], [0.15, 0.13, 0.1]);
    K.vtube(skull, [[-0.17, 2.14, 0.1], [-0.13, 1.98, 0.27], [-0.06, 1.93, 0.4], [0, 1.92, 0.42], [0.06, 1.93, 0.4], [0.13, 1.98, 0.27], [0.17, 2.14, 0.1]], 0.028, BONE);
    [-1, 1].forEach(function (k) { K.ball(skull, 0.058, '#4a3f33', [0.093 * k, 2.23, 0.33]); });
    K.ball(skull, 0.03, '#4a3f33', [0, 2.13, 0.37], null, [0.8, 1.2, 0.8]);
    for (var t = 0; t < 8; t++) { var x = (t - 3.5) * 0.026; K.box(skull, 0.021, 0.035, 0.02, '#ffffff', [x, 2.045, 0.37 - x * x * 2]); K.box(skull, 0.021, 0.032, 0.02, '#ffffff', [x, 2.0, 0.37 - x * x * 2]); }
    s.skull = skull;
    var spineZ = function (y) { return y > 1.5 ? -0.07 : y > 0.75 ? -0.17 + Math.pow((y - 1.15) / 0.4, 2) * 0.06 : -0.11 + (y > 0.3 ? 0 : -0.06); };
    for (var i = 0; i < 24; i++) {
      var y = 2.02 - i * 0.076, w = 0.045 + i * 0.0022, z = spineZ(y);
      K.cyl(s, w, w, 0.052, BONE, [0, y, z]);
      K.rod(s, [0, y, z - w], [0, y - 0.025, z - w - 0.06], 0.014, BONE);
    }
    for (var r = 0; r < 10; r++) {
      var ry = 1.55 - r * 0.078, wx = 0.22 + Math.sin(Math.min(1, (r + 1) / 8) * Math.PI / 2) * 0.17, fy = ry - 0.1 - r * 0.006;
      [-1, 1].forEach(function (k) {
        var pts = [[0.04 * k, ry, spineZ(ry)], [wx * 0.75 * k, ry - 0.02, -0.14], [wx * k, ry - 0.06, 0.02], [wx * 0.72 * k, fy, 0.17]];
        if (r < 8) pts.push([0.045 * k, fy - 0.02 + (r > 5 ? 0.05 : 0), 0.215]);
        K.vtube(s, pts, 0.015, BONE, null, 24, 7);
      });
    }
    K.vtube(s, [[0, 1.55, 0.2], [0, 1.2, 0.24], [0, 0.92, 0.23]], function (u) { return 0.035 - 0.015 * u; }, BONE);
    var pelvis = K.group(s);
    [-1, 1].forEach(function (k) {
      K.shape(pelvis, function (x, y, z) { var hole = 1 - 0.3 * Math.max(0, 1 - x * x - y * y); return [x * (0.8 + 0.2 * y), y, z * 0.25 * hole]; }, BONE, null, [0.24 * k, 0.33, -0.06], [0.16, 0.17, 0.2]).rotation.set(-0.15, 0.55 * k, -0.35 * k);
      K.vtube(pelvis, [[0.3 * k, 0.24, -0.02], [0.24 * k, 0.04, 0.05], [0.04 * k, -0.04, 0.14]], 0.035, BONE);
      K.vtube(pelvis, [[0.3 * k, 0.22, -0.04], [0.18 * k, -0.07, -0.02], [0.05 * k, -0.06, 0.12]], 0.032, BONE);
    });
    K.shape(pelvis, function (x, y, z) { return [x * (0.5 + (y + 1) * 0.35), y, z * 0.45]; }, BONE, null, [0, 0.27, -0.13], [0.14, 0.17, 0.12]);
    ['l', 'r'].forEach(function (S) {
      var k = S === 'l' ? 1 : -1, sh = J[S + '-shoulder'], el = J[S + '-elbow'], hd = J[S + '-hand'], hip = J[S + '-upper-leg'], kn = J[S + '-knee'], an = J[S + '-ankle'], f1 = J[S + '-foot-1'], f2 = J[S + '-foot-2'];
      K.vtube(s, [[0.03 * k, 1.56, 0.2], [0.22 * k, 1.6, 0.17], [sh[0] - 0.03 * k, sh[1] + 0.06, 0.04]], 0.026, BONE);
      var blade = new T.BufferGeometry();
      blade.setAttribute('position', new T.Float32BufferAttribute([0.14 * k, 1.55, -0.2, 0.46 * k, 1.57, -0.1, 0.2 * k, 1.18, -0.21], 3)); blade.computeVertexNormals();
      geomAdd(s, blade, BONE, { side: 1 });
      longBone(s, sh, el, 0.042);
      longBone(s, off(el, 0.035 * k, -0.02, 0), off(hd, 0.04 * k, 0.02, 0), 0.022, 0.8);
      longBone(s, off(el, -0.03 * k, -0.02, -0.01), off(hd, -0.035 * k, 0.02, -0.01), 0.024, 0.8);
      var dir = [hd[0] - el[0], hd[1] - el[1], hd[2] - el[2]];
      for (var f = 0; f < 5; f++) {
        var base = off(hd, (f - 2) * 0.026 * k, -0.02, 0.005 * f), a = off(base, dir[0] * 0.16 + (f - 2) * 0.014 * k, dir[1] * 0.16, dir[2] * 0.16), b = off(a, dir[0] * 0.14, dir[1] * 0.14 - 0.02, dir[2] * 0.14);
        K.rod(s, base, a, 0.012, BONE); K.rod(s, mid(a, b, 0.12), b, 0.01, BONE);
      }
      longBone(s, hip, off(kn, 0, 0.05, 0), 0.055, 1);
      K.ball(s, 0.075, BONE, hip);
      K.ball(s, 0.05, BONE, off(kn, 0, 0.02, 0.09), null, [1, 1.15, 0.6]);
      longBone(s, off(kn, -0.02 * k, -0.05, 0), off(an, -0.015 * k, 0.03, 0), 0.044, 0.9);
      longBone(s, off(kn, 0.07 * k, -0.09, -0.04), off(an, 0.06 * k, 0.01, -0.02), 0.02, 0.8);
      for (var tt = 0; tt < 5; tt++) { var dx = (tt - 2) * 0.035 * k; K.rod(s, off(an, dx * 0.5, -0.07, 0.03), off(f1, dx, 0.02, 0), 0.02, BONE); K.rod(s, off(f1, dx, 0, 0.04), off(f2, dx, 0, 0), 0.014, BONE); }
      K.ball(s, 0.07, BONE, off(an, 0, -0.14, -0.07), null, [0.9, 0.8, 1.3]);
    });
    return s;
  };

  function belly(g, a, b, r, color, bulge) {
    var m = mid(a, b, 0.5); if (bulge) m = off(m, bulge[0], bulge[1], bulge[2]);
    return K.vtube(g, [a, m, b], function (u) { return 0.008 + r * Math.pow(Math.sin(Math.PI * u), 0.7); }, color || '#b8474a', { r: 0.5 }, 20, 12);
  }
  A.muscles = function (g) {
    var m = K.group(g), c1 = '#b8474a', c2 = '#a63d45';
    belly(m, [0.11, 1.92, 0.1], [0.04, 1.57, 0.2], 0.04); belly(m, [-0.11, 1.92, 0.1], [-0.04, 1.57, 0.2], 0.04);
    for (var r = 0; r < 4; r++) [-1, 1].forEach(function (k) { K.shape(m, function (x, y, z) { return [x, y, z]; }, r % 2 ? c1 : c2, null, [0.07 * k, 0.86 - r * 0.15, 0.235 - r * 0.005], [0.062, 0.066, 0.035], 16); });
    K.vtube(m, [[0, 0.98, 0.25], [0, 0.5, 0.25], [0, 0.18, 0.2]], 0.008, '#f1e7d6');
    ['l', 'r'].forEach(function (S) {
      var k = S === 'l' ? 1 : -1, sh = J[S + '-shoulder'], el = J[S + '-elbow'], hd = J[S + '-hand'], hip = J[S + '-upper-leg'], kn = J[S + '-knee'], an = J[S + '-ankle'];
      [[1.55, 0.21], [1.42, 0.24], [1.29, 0.24]].forEach(function (q, i) { belly(m, [0.03 * k, q[0], q[1] - 0.02], [sh[0] - 0.02 * k, sh[1] - 0.14 - i * 0.02, 0.1], 0.075, i % 2 ? c2 : c1, [0, 0, 0.07]); });
      belly(m, off(sh, -0.08 * k, 0.09, 0), mid(sh, el, 0.45), 0.11, c1, [0.07 * k, 0.04, 0]);
      belly(m, off(sh, 0, -0.08, 0.05), off(el, 0, 0.02, 0.04), 0.075, c2, [0, 0, 0.06]);
      belly(m, off(sh, 0, -0.08, -0.06), off(el, 0, 0.02, -0.05), 0.07, c1, [0, 0, -0.04]);
      belly(m, off(el, 0.02 * k, 0.02, 0.02), mid(el, hd, 0.85), 0.065, c2, [0.03 * k, 0, 0.03]);
      belly(m, off(el, -0.02 * k, 0, -0.02), mid(el, hd, 0.85), 0.05, c1, [-0.02 * k, 0, -0.03]);
      belly(m, [0.05 * k, 1.85, -0.08], [sh[0] - 0.06 * k, sh[1] + 0.04, -0.06], 0.08, c2, [0, 0.04, -0.04]);
      belly(m, [0.04 * k, 1.35, -0.2], [0.42 * k, 1.45, -0.08], 0.09, c1, [0, -0.1, -0.05]);
      belly(m, [0.38 * k, 1.35, -0.06], [0.08 * k, 0.45, -0.17], 0.11, c2, [0.02 * k, 0, -0.08]);
      belly(m, [0.36 * k, 1.2, 0.08], [0.2 * k, 0.3, 0.18], 0.06, c1, [0.03 * k, 0, 0.03]);
      belly(m, [0.08 * k, 0.3, -0.18], off(hip, 0.07 * k, -0.25, -0.02), 0.15, c1, [0.05 * k, 0, -0.14]);
      belly(m, off(hip, 0.04 * k, 0, 0.11), off(kn, 0, 0.08, 0.1), 0.12, c2, [0.02 * k, 0, 0.11]);
      belly(m, off(hip, -0.13 * k, -0.05, 0.04), off(kn, -0.08 * k, 0.05, 0.03), 0.085, c1, [-0.05 * k, -0.1, 0.02]);
      belly(m, off(hip, 0.01 * k, -0.1, -0.1), off(kn, 0, 0.03, -0.09), 0.105, c2, [0, 0, -0.08]);
      belly(m, off(kn, 0, -0.03, -0.07), off(an, 0, 0.35, -0.04), 0.11, c1, [0, 0.12, -0.11]);
      belly(m, off(kn, 0.06 * k, -0.08, 0.04), off(an, 0.02 * k, 0.15, 0.04), 0.055, c2, [0.03 * k, 0.05, 0.04]);
      K.vtube(m, [off(an, 0, 0.4, -0.08), off(an, 0, -0.1, -0.11)], 0.018, '#f1e7d6', null, 8, 7);
    });
    return m;
  };
  A.vessels = function (g) {
    var v = K.group(g), art = '#d5363f', vein = '#3f63bd', paths = [];
    function line(pts, r, c) { var t = K.vtube(v, pts, function (u) { return r * (1 - 0.45 * u); }, c, null, 30, 6); paths.push({ curve: t.curve, c: c }); return t; }
    line([[0.02, 1.36, 0.1], [0.05, 1.65, 0.1], [0.08, 1.9, 0.08], [0.11, 2.2, 0.05], [0.06, 2.48, 0.03]], 0.026, art);
    line([[-0.02, 1.36, 0.08], [-0.06, 1.65, 0.1], [-0.09, 1.9, 0.08], [-0.12, 2.2, 0.05], [-0.07, 2.48, 0.03]], 0.026, vein);
    line([[0.05, 0.9, -0.07], [0.04, 0.5, -0.04], [0.02, 0.32, 0]], 0.038, art);
    line([[-0.08, 0.95, -0.04], [-0.05, 0.5, -0.02], [-0.03, 0.3, 0.02]], 0.036, vein);
    ['l', 'r'].forEach(function (S) {
      var k = S === 'l' ? 1 : -1, sh = J[S + '-shoulder'], el = J[S + '-elbow'], hd = J[S + '-hand'], hip = J[S + '-upper-leg'], kn = J[S + '-knee'], an = J[S + '-ankle'], f = J[S + '-foot-2'];
      line([[0.03 * k, 1.4, 0.07], [0.25 * k, 1.56, 0.12], off(sh, 0, -0.12, 0.03), off(el, -0.04 * k, 0, 0.05), off(hd, 0, -0.03, 0.03)], 0.024, art);
      line([[0.02 * k, 1.34, 0.04], [0.24 * k, 1.5, 0.09], off(sh, -0.03 * k, -0.17, 0), off(el, -0.08 * k, -0.02, 0.01), off(hd, -0.04 * k, -0.04, 0)], 0.022, vein);
      line([[0.02 * k, 0.33, 0], [0.19 * k, 0.16, 0.12], off(hip, -0.06 * k, -0.3, 0.09), off(kn, -0.04 * k, 0, -0.04), off(an, -0.02 * k, 0, 0.02), off(f, 0, 0, -0.15)], 0.03, art);
      line([[0.01 * k, 0.3, 0.02], [0.14 * k, 0.14, 0.1], off(hip, -0.12 * k, -0.3, 0.06), off(kn, -0.1 * k, 0, -0.02), off(an, -0.07 * k, 0, 0), off(f, -0.04 * k, 0, -0.18)], 0.028, vein);
    });
    v.paths = paths;
    return v;
  };
  A.nervePaths = function () {
    var list = [[[0, 2.28, -0.05], [0, 2.0, -0.08], [0, 1.55, -0.14], [0, 1.0, -0.14], [0, 0.55, -0.1], [0, 0.3, -0.1]]];
    ['l', 'r'].forEach(function (S) {
      var k = S === 'l' ? 1 : -1, sh = J[S + '-shoulder'], el = J[S + '-elbow'], hd = J[S + '-hand'], hip = J[S + '-upper-leg'], kn = J[S + '-knee'], an = J[S + '-ankle'], f = J[S + '-foot-2'];
      list.push([[0, 1.7, -0.11], [0.2 * k, 1.58, 0.02], off(sh, 0, -0.15, -0.02), off(el, 0.03 * k, 0, -0.04), off(hd, 0.03 * k, -0.06, 0.02)]);
      list.push([[0, 0.38, -0.1], [0.17 * k, 0.2, -0.12], off(hip, 0.02 * k, -0.35, -0.08), off(kn, 0.02 * k, 0, -0.08), off(an, 0, 0, -0.06), off(f, 0, -0.01, -0.2)]);
      for (var i = 0; i < 4; i++) list.push([[0, 1.3 - i * 0.2, -0.15], [0.2 * k, 1.24 - i * 0.2, -0.1], [0.33 * k, 1.16 - i * 0.2, 0.08]]);
    });
    return list;
  };
  A.nerves = function (g) {
    var n = K.group(g); n.paths = [];
    A.nervePaths().forEach(function (p, i) { var t = K.vtube(n, p, function (u) { return (i ? 0.014 : 0.03) * (1 - 0.4 * u); }, '#f4c62f', { e: 0.25 }, 30, 6); n.paths.push({ curve: t.curve }); });
    return n;
  };
})();
