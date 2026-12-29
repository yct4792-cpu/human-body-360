/* Human Body 360 – 3D helpers shared by every scene */
(function () {
  var T = window.THREE;
  var K = (window.K = {});
  window.SCENES = {};
  window.TOPICS = [];
  var V = (K.V = function (a, b, c) {
    return Array.isArray(a) ? new T.Vector3(a[0], a[1], a[2]) : new T.Vector3(a, b, c);
  });
  var cache = {};
  K.m = function (color, o) {
    o = o || {};
    var key = color + JSON.stringify(o);
    if (!o.own && cache[key]) return cache[key];
    var p = { color: color, roughness: o.r == null ? 0.6 : o.r, metalness: 0.02 };
    if (o.o != null) { p.transparent = true; p.opacity = o.o; p.depthWrite = false; }
    if (o.e) { p.emissive = new T.Color(color); p.emissiveIntensity = o.e; }
    if (o.side) p.side = T.DoubleSide;
    var m = new T.MeshStandardMaterial(p);
    if (!o.own) cache[key] = m;
    return m;
  };
  function add(g, mesh, pos) {
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (g) g.add(mesh);
    return mesh;
  }
  K.group = function (g, pos) { return add(g, new T.Group(), pos); };
  K.ball = function (g, r, c, pos, o, s) {
    var m = add(g, new T.Mesh(new T.SphereGeometry(r, r > 0.5 ? 32 : 14, r > 0.5 ? 22 : 10), K.m(c, o)), pos);
    if (s) m.scale.set(s[0], s[1], s[2]);
    return m;
  };
  K.box = function (g, w, h, d, c, pos, o) { return add(g, new T.Mesh(new T.BoxGeometry(w, h, d), K.m(c, o)), pos); };
  K.cyl = function (g, r1, r2, h, c, pos, o, open) {
    return add(g, new T.Mesh(new T.CylinderGeometry(r1, r2, h, 24, 1, !!open), K.m(c, o)), pos);
  };
  K.torus = function (g, R, r, c, pos, o, arc) {
    return add(g, new T.Mesh(new T.TorusGeometry(R, r, 12, 40, arc || Math.PI * 2), K.m(c, o)), pos);
  };
  /* a rounded stick between two points; .set(a,b) moves it */
  K.rod = function (g, a, b, r, c, o) {
    var grp = K.group(g);
    var cy = add(grp, new T.Mesh(new T.CylinderGeometry(r, r, 1, 12, 1, true), K.m(c, o)));
    var e1 = K.ball(grp, r, c, null, o), e2 = K.ball(grp, r, c, null, o);
    var up = new T.Vector3(0, 1, 0);
    grp.set = function (p, q) {
      var A = V(p), B = V(q), d = B.clone().sub(A), L = d.length() || 0.001;
      cy.position.copy(A).addScaledVector(d, 0.5);
      cy.scale.set(1, L, 1);
      cy.quaternion.setFromUnitVectors(up, d.normalize());
      e1.position.copy(A);
      e2.position.copy(B);
    };
    grp.set(a, b);
    return grp;
  };
  K.curve = function (pts, closed) { return new T.CatmullRomCurve3(pts.map(function (p) { return V(p); }), !!closed); };
  K.tube = function (g, pts, r, c, o, closed) {
    var cv = K.curve(pts, closed);
    var m = add(g, new T.Mesh(new T.TubeGeometry(cv, Math.max(24, pts.length * 12), r, 12, !!closed), K.m(c, o)));
    m.curve = cv;
    return m;
  };
  /* beads travelling along a curve */
  K.flow = function (g, pts, n, c, size, o) {
    var cv = pts.getPoint ? pts : K.curve(pts);
    var grp = K.group(g), list = [];
    for (var i = 0; i < n; i++) list.push(K.ball(grp, size, c, null, o || { e: 0.5 }));
    grp.run = function (t, speed, spread, jitter) {
      list.forEach(function (b, i) {
        var u = (((t * (speed == null ? 0.2 : speed) + (i / n) * (spread || 1)) % 1) + 1) % 1;
        cv.getPoint(u, b.position);
        if (jitter) {
          b.position.x += Math.sin(i * 7.3) * jitter;
          b.position.y += Math.cos(i * 3.1) * jitter;
          b.position.z += Math.sin(i * 5.7) * jitter;
        }
      });
    };
    grp.run(0);
    return grp;
  };
  /* surface of revolution: profile = [[radius,y],...] */
  K.lathe = function (g, prof, c, pos, o) {
    var pts = prof.map(function (p) { return new T.Vector2(p[0], p[1]); });
    var oo = Object.assign({ side: 1 }, o || {});
    return add(g, new T.Mesh(new T.LatheGeometry(pts, 36), K.m(c, oo)), pos);
  };
  /* lumpy ball for organs and cells */
  K.blob = function (g, r, c, k, pos, o, s) {
    var geo = new T.SphereGeometry(r, 30, 22), p = geo.attributes.position, v = new T.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var f = 1 + k * (Math.sin((v.x / r) * 5 + 1) * Math.sin((v.y / r) * 6) * Math.sin((v.z / r) * 5 + 2));
      v.multiplyScalar(f);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    var m = add(g, new T.Mesh(geo, K.m(c, o)), pos);
    if (s) m.scale.set(s[0], s[1], s[2]);
    return m;
  };
  K.arrow = function (g, a, b, c, r) {
    r = r || 0.06;
    var grp = K.group(g), A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
    d.normalize();
    var mid = A.clone().addScaledVector(d, L - r * 4);
    K.rod(grp, [A.x, A.y, A.z], [mid.x, mid.y, mid.z], r, c);
    var cone = new T.Mesh(new T.ConeGeometry(r * 3, r * 6, 14), K.m(c));
    cone.position.copy(B).addScaledVector(d, -r * 3);
    cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
    grp.add(cone);
    return grp;
  };
  K.virus = function (g, r, c, pos) {
    var grp = K.group(g, pos);
    K.ball(grp, r, c);
    var n = 18;
    for (var i = 0; i < n; i++) {
      var y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996;
      var d = [Math.cos(a) * q, y, Math.sin(a) * q];
      K.rod(grp, [d[0] * r, d[1] * r, d[2] * r], [d[0] * r * 1.45, d[1] * r * 1.45, d[2] * r * 1.45], r * 0.07, '#8d2f55');
      K.ball(grp, r * 0.16, '#d9467a', [d[0] * r * 1.5, d[1] * r * 1.5, d[2] * r * 1.5]);
    }
    return grp;
  };
  K.germ = function (g, c, pos, s) {
    var grp = K.group(g, pos);
    var b = K.rod(grp, [-0.18, 0, 0], [0.18, 0, 0], 0.14, c);
    K.tube(grp, [[0.3, 0, 0], [0.5, 0.1, 0], [0.65, -0.08, 0], [0.82, 0.05, 0]], 0.02, c);
    if (s) grp.scale.setScalar(s);
    return grp;
  };
  /* a jointed cartoon person, feet at y=-2.6, about 5 units tall. Faces +x when turned sideways */
  K.person = function (g, o) {
    o = o || {};
    var skin = o.skin || '#e8b08a', shirt = o.shirt || '#3b82c4', pants = o.pants || '#39465a';
    var mo = o.ghost ? { o: o.ghost } : undefined;
    var root = K.group(g);
    var body = K.group(root);
    var P = { root: root, body: body };
    K.rod(body, [0, -0.1, 0], [0, 1.15, 0], 0.46, shirt, mo).scale.z = 0.7;
    K.rod(body, [0, 1.4, 0], [0, 1.7, 0], 0.16, skin, mo);
    P.head = K.group(body, [0, 2.1, 0]);
    K.ball(P.head, 0.46, skin, null, mo);
    if (!o.ghost) {
      K.ball(P.head, 0.47, '#3a2a20', [0, 0.1, -0.06], undefined, [1.02, 0.92, 1]);
      K.ball(P.head, 0.055, '#222222', [-0.16, 0.02, 0.45]);
      K.ball(P.head, 0.055, '#222222', [0.16, 0.02, 0.45]);
      K.torus(P.head, 0.13, 0.025, '#a34a4a', [0, -0.14, 0.43], undefined, Math.PI).rotation.z = Math.PI;
    }
    ['L', 'R'].forEach(function (s) {
      var k = s === 'L' ? -1 : 1;
      var sh = (P['sh' + s] = K.group(body, [0.62 * k, 1.12, 0]));
      K.rod(sh, [0, 0, 0], [0, -0.7, 0], 0.15, shirt, mo);
      var el = (P['el' + s] = K.group(sh, [0, -0.75, 0]));
      K.rod(el, [0, 0, 0], [0, -0.65, 0], 0.12, skin, mo);
      K.ball(el, 0.15, skin, [0, -0.78, 0], mo);
      var hip = (P['hip' + s] = K.group(body, [0.26 * k, -0.25, 0]));
      K.rod(hip, [0, 0, 0], [0, -1.05, 0], 0.2, pants, mo);
      var kn = (P['knee' + s] = K.group(hip, [0, -1.1, 0]));
      K.rod(kn, [0, 0, 0], [0, -1.0, 0], 0.16, o.shorts ? skin : pants, mo);
      var ft = (P['ankle' + s] = K.group(kn, [0, -1.1, 0]));
      K.rod(ft, [0, 0, 0], [0, 0, 0.3], 0.13, '#e5e7eb', mo);
    });
    return P;
  };
  /* text on the little 2D panel */
  K.text = function (c, s, x, y, size, color, align) {
    c.fillStyle = color || '#1a2129';
    c.font = '600 ' + (size || 12) + 'px system-ui, sans-serif';
    c.textAlign = align || 'center';
    c.fillText(s, x, y);
  };
  K.ease = function (p) { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
  K.lerp = function (a, b, p) { return a + (b - a) * p; };
  K.show = function (s, list) {
    for (var i = 1; i < arguments.length; i++) {
      var a = arguments[i];
      a[0].visible = a[1].indexOf(s) >= 0;
    }
  };
})();
(function () {
  var K = window.K;
  K.topic = function (o) { window.TOPICS.push(o); };
  K.labels = [];
  K.label = function (target, zh, en, stages) { K.labels.push({ target: target, zh: zh, en: en, stages: stages || null }); };
})();
