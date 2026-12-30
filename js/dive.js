/* "Go inside": first-person worlds you can walk, float and ride through */
(function () {
var T = window.THREE, K = window.K;
var D = (K.dive = { worlds: [], byId: {} });
D.world = function (w) { D.worlds.push(w); D.byId[w.id] = w; };
D.say = function (lang, zh, en) { return lang === 'en' ? en : lang === 'zh' ? zh : zh + ' <small>' + en + '</small>'; };

/* colours are given as screen colours and converted for correct lighting */
var col = (D.col = function (h) { return new T.Color(h).convertSRGBToLinear(); });
D.mat = function (o) {
  var p = { color: col(o.color || '#ffffff'), roughness: o.rough == null ? 0.42 : o.rough, metalness: 0 };
  if (o.map) p.map = o.map;
  if (o.normal) { p.normalMap = o.normal; p.normalScale = new T.Vector2(o.bump || 1, o.bump || 1); }
  if (o.vc) p.vertexColors = true;
  if (o.glow) { p.emissive = col(o.glowColor || o.color || '#ffffff'); p.emissiveIntensity = o.glow; }
  if (o.glow && o.map) p.emissiveMap = o.map;
  if (o.emit) { p.emissive = col(o.emit); p.emissiveIntensity = 1; }
  if (o.opacity != null) { p.transparent = true; p.opacity = o.opacity; p.depthWrite = false; }
  if (o.double) p.side = T.DoubleSide;
  return new T.MeshStandardMaterial(p);
};

/* ---------- procedural tissue textures (tileable) ---------- */
function lattice(seed) {
  var a = new Float32Array(65536), s = seed * 2654435761 % 4294967296 || 1;
  for (var i = 0; i < 65536; i++) { s = (s * 1664525 + 1013904223) % 4294967296; a[i] = s / 4294967296; }
  return a;
}
function noise(L, x, y, p) {
  var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  var x0 = ((xi % p) + p) % p, y0 = ((yi % p) + p) % p, x1 = (x0 + 1) % p, y1 = (y0 + 1) % p;
  var u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  var a = L[y0 * 256 + x0], b = L[y0 * 256 + x1], c = L[y1 * 256 + x0], d = L[y1 * 256 + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
var cacheTex = {};
function dtex(data, n, srgb) {
  var t = new T.DataTexture(data, n, n, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  if (srgb) t.encoding = T.sRGBEncoding;
  t.needsUpdate = true;
  return t;
}
/* kind: 'muscle' (fibres), 'lining' (soft cells and fine vessels), 'vessel' (smooth), 'soft' */
D.tissue = function (kind, c1, c2, c3) {
  var key = kind + c1 + c2 + c3; if (cacheTex[key]) return cacheTex[key];
  var n = 512, L = lattice(7), M = lattice(91), h = new Float32Array(n * n), map = new Uint8Array(n * n * 4), nm = new Uint8Array(n * n * 4);
  var A = new T.Color(c1), B = new T.Color(c2), C = new T.Color(c3);
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
    var u = x / n, v = y / n, i = y * n + x;
    var f = noise(L, u * 6, v * 6, 6) * 0.55 + noise(L, u * 14, v * 14, 14) * 0.29 + noise(L, u * 40, v * 40, 40) * 0.16;
    var w = noise(M, u * 5, v * 5, 5) * 2 - 1, w2 = noise(M, u * 11 + 3, v * 11, 11) * 2 - 1;
    var vein = Math.pow(1 - Math.min(1, Math.abs(noise(M, u * 8 + w * 0.6, v * 8 + w2 * 0.6, 8) - 0.5) * 9), 3);
    var vein2 = Math.pow(1 - Math.min(1, Math.abs(noise(L, u * 19 + w2, v * 19 + w, 19) - 0.5) * 11), 3) * 0.6;
    var grain = noise(M, u * 90, v * 90, 90), H = f;
    if (kind === 'muscle') H = f * 0.72 + 0.28 * (0.5 + 0.5 * Math.sin((v * 11 + w * 2.2 + w2 * 0.9) * 6.2832)) * (0.3 + 0.7 * noise(L, u * 9, v * 40, 40));
    else if (kind === 'lining') H = f * 0.55 + noise(M, u * 34, v * 34, 34) * 0.45;
    else if (kind === 'vessel') H = f * 0.6 + 0.4 * noise(L, u * 4, v * 30, 30);
    h[i] = H * 0.92 + grain * 0.08;
    var mix = Math.max(0, Math.min(1, (H - 0.25) * 1.7));
    var r = A.r + (B.r - A.r) * mix, g = A.g + (B.g - A.g) * mix, b = A.b + (B.b - A.b) * mix;
    var k = kind === 'soft' ? vein * 0.3 : Math.min(1, vein * 0.75 + vein2 * 0.5);
    r += (C.r - r) * k; g += (C.g - g) * k; b += (C.b - b) * k;
    var s = 0.94 + grain * 0.12;
    map[i * 4] = Math.min(255, r * 255 * s); map[i * 4 + 1] = Math.min(255, g * 255 * s); map[i * 4 + 2] = Math.min(255, b * 255 * s); map[i * 4 + 3] = 255;
  }
  var str = kind === 'muscle' ? 5 : kind === 'vessel' ? 3 : 5;
  for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) {
    var j = yy * n + xx, dx = (h[yy * n + (xx + 1) % n] - h[yy * n + (xx + n - 1) % n]) * str, dy = (h[((yy + 1) % n) * n + xx] - h[((yy + n - 1) % n) * n + xx]) * str;
    var len = Math.sqrt(dx * dx + dy * dy + 1);
    nm[j * 4] = (-dx / len * 0.5 + 0.5) * 255; nm[j * 4 + 1] = (-dy / len * 0.5 + 0.5) * 255; nm[j * 4 + 2] = (1 / len * 0.5 + 0.5) * 255; nm[j * 4 + 3] = 255;
  }
  return (cacheTex[key] = { map: dtex(map, n, true), normal: dtex(nm, n, false) });
};
var N3 = lattice(33);
D.noise2 = function (x, y, p) { return noise(N3, x, y, p || 256); };

/* ---------- the path through a world ---------- */
function track(points, closed) {
  var curve = new T.CatmullRomCurve3(points.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), closed, 'centripetal');
  curve.arcLengthDivisions = 600;
  var L = curve.getLength(), up = new T.Vector3(0, 1, 0);
  var tr = { curve: curve, L: L, closed: closed };
  tr.wrap = function (s) { return closed ? ((s % L) + L) % L : Math.max(0, Math.min(L, s)); };
  tr.frame = function (s, f) {
    f = f || { p: new T.Vector3(), t: new T.Vector3(), r: new T.Vector3(), u: new T.Vector3() };
    var u = tr.wrap(s) / L;
    curve.getPointAt(u, f.p); curve.getTangentAt(u, f.t);
    f.r.crossVectors(f.t, up).normalize(); f.u.crossVectors(f.r, f.t).normalize();
    return f;
  };
  tr.at = function (s, ang, dist, out) {
    var f = tr.frame(s);
    return (out || new T.Vector3()).copy(f.p).addScaledVector(f.r, Math.cos(ang) * dist).addScaledVector(f.u, Math.sin(ang) * dist);
  };
  return tr;
}

/* ---------- the engine handed to each world ---------- */
function engine(scene) {
  var E = { T: T, scene: scene, col: col, mat: D.mat, tissue: D.tissue, hots: [], audio: audio, eye: new T.Vector3(1e6, 0, 0) };
  /* keep floating things from filling the whole screen */
  E.clear = function (p, min) { var dx = p.x - E.eye.x, dy = p.y - E.eye.y, dz = p.z - E.eye.z, l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l < min && l > 0.001) { var k = min / l; p.x = E.eye.x + dx * k; p.y = E.eye.y + dy * k; p.z = E.eye.z + dz * k; } return p; };
  E.path = function (points, closed) { E.track = track(points, closed); return E.track; };
  /* radius keyframes: [[s, r], ...] joined smoothly */
  E.profile = function (keys) {
    E.radius = function (s) {
      s = E.track.wrap(s);
      var n = keys.length, L = E.track.L;
      if (s <= keys[0][0] || s >= keys[n - 1][0]) {
        if (!E.track.closed) return s <= keys[0][0] ? keys[0][1] : keys[n - 1][1];
        var a = keys[n - 1], b = keys[0], span = b[0] + L - a[0], p = ((s - a[0] + L) % L) / (span || 1);
        return a[1] + (b[1] - a[1]) * K.ease(p);
      }
      for (var i = 1; i < n; i++) if (s <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * K.ease((s - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
      return keys[n - 1][1];
    };
  };
  /* a stretch of wall seen from inside. o: s0,s1, mat, bump(s,a), tint(s,a)->hex, moves:[fn(s,a,env)->radial change], rows, cols */
  E.wall = function (o) {
    var rows = o.rows || Math.max(8, Math.round((o.s1 - o.s0) * 3)), cols = o.cols || 72;
    var pos = [], uv = [], colr = [], idx = [], dirs = [], info = [], c = new T.Color();
    var tileS = o.tile || 7, repA = o.around || 3, f;
    for (var i = 0; i <= rows; i++) {
      var s = o.s0 + (o.s1 - o.s0) * i / rows; f = E.track.frame(s);
      var R = E.radius(s), env = Math.min(1, Math.sin(Math.PI * i / rows) * 1.8);
      for (var j = 0; j <= cols; j++) {
        var a = j / cols * Math.PI * 2;
        var dir = new T.Vector3().addScaledVector(f.r, Math.cos(a)).addScaledVector(f.u, Math.sin(a));
        var edge = Math.min(1, i / 3, (rows - i) / 3);
        var rr = R + (o.bump ? o.bump(s, j === cols ? 0 : a, R) * edge : 0);
        var p = f.p.clone().addScaledVector(dir, rr);
        pos.push(p.x, p.y, p.z); uv.push(s / tileS, j / cols * repA);
        dirs.push(dir); info.push([s, j === cols ? 0 : a, rr, env]);
        c.set(o.tint ? o.tint(s, a, rr - R) : '#ffffff').convertSRGBToLinear(); colr.push(c.r, c.g, c.b);
      }
    }
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var q = y * (cols + 1) + x, w = q + cols + 1;
      idx.push(q, w, q + 1, w, w + 1, q + 1);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
    g.setIndex(idx); g.computeVertexNormals();
    /* make sure normals look inwards */
    var nr = g.attributes.normal, mid = Math.floor(rows / 2) * (cols + 1) + 3;
    if (new T.Vector3().fromBufferAttribute(nr, mid).dot(dirs[mid]) > 0) {
      for (var k = 0; k < idx.length; k += 3) { var tmp = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = tmp; }
      g.setIndex(idx); g.computeVertexNormals();
    }
    function seam(n) { for (var i = 0; i <= rows; i++) { var a = i * (cols + 1), b = a + cols; var v = new T.Vector3().fromBufferAttribute(n, a).add(new T.Vector3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
    seam(g.attributes.normal);
    if (o.moves) {
      var mp = [], mn = [];
      o.moves.forEach(function (fn) {
        var d = new Float32Array(pos.length), moved = new Float32Array(pos.length);
        for (var i = 0; i < info.length; i++) {
          var h = info[i], k = fn(h[0], h[1], h[3], h[2]);
          d[i * 3] = dirs[i].x * k; d[i * 3 + 1] = dirs[i].y * k; d[i * 3 + 2] = dirs[i].z * k;
          for (var q = 0; q < 3; q++) moved[i * 3 + q] = pos[i * 3 + q] + d[i * 3 + q];
        }
        var tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(moved, 3)); tg.setIndex(idx); tg.computeVertexNormals(); seam(tg.attributes.normal);
        var dn = tg.attributes.normal.array.slice(), base = g.attributes.normal.array;
        for (var z = 0; z < dn.length; z++) dn[z] -= base[z];
        mp.push(new T.BufferAttribute(d, 3)); mn.push(new T.BufferAttribute(dn, 3));
      });
      g.morphAttributes.position = mp; g.morphAttributes.normal = mn; g.morphTargetsRelative = true;
    }
    var m = new T.Mesh(g, o.mat);
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  /* orient an object so +z looks downstream */
  E.seat = function (obj, s, ang, dist) {
    var f = E.track.frame(s);
    obj.position.copy(f.p);
    if (dist != null) obj.position.addScaledVector(f.r, Math.cos(ang) * dist).addScaledVector(f.u, Math.sin(ang) * dist);
    obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f.r.clone().negate(), f.u, f.t));
    scene.add(obj);
    return obj;
  };
  /* stand an object on the wall, +y pointing into the room */
  E.onWall = function (obj, s, ang, dist) {
    var f = E.track.frame(s);
    var out = new T.Vector3().addScaledVector(f.r, Math.cos(ang)).addScaledVector(f.u, Math.sin(ang));
    obj.position.copy(f.p).addScaledVector(out, dist == null ? E.radius(s) : dist);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), out.negate());
    scene.add(obj);
    return obj;
  };
  /* many copies of one shape, moved each frame */
  E.swarm = function (n, geo, mat) {
    var m = new T.InstancedMesh(geo, mat, n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false;
    var o = new T.Object3D();
    m.put = function (i, p, rx, ry, rz, sx, sy, sz) {
      o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    };
    m.aim = function (i, p, dir, sx, sy, sz) {
      o.position.copy(p); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    };
    m.done = function () { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };
    scene.add(m);
    return m;
  };
  E.curveTube = function (pts, r, mat, seg, rad) {
    var c = new T.CatmullRomCurve3(pts);
    var m = new T.Mesh(new T.TubeGeometry(c, seg || pts.length * 8, r, rad || 8, false), mat);
    m.curve = c; scene.add(m); return m;
  };
  /* a touchable marker. o: zh,en,zt,et, s,ang,rf or pos, near */
  E.hot = function (o) {
    if (!o.pos) o.pos = E.track.at(o.s, o.ang == null ? 0 : o.ang, E.radius(o.s) * (o.rf == null ? 0.82 : o.rf));
    E.hots.push(o); return o;
  };
  return E;
}

/* ---------- sound, made on the spot ---------- */
var audio = {
  ctx: null, on: true, bus: null, nbuf: null,
  wake: function () {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!audio.ctx) {
      var c = (audio.ctx = new AC());
      audio.bus = c.createGain(); audio.bus.gain.value = 0.8; audio.bus.connect(c.destination);
      audio.nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      var d = audio.nbuf.getChannelData(0), last = 0;
      for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = w * 0.5 + last * 2.5; }
    }
    if (audio.ctx.state === 'suspended' && audio.on) audio.ctx.resume();
  },
  ready: function () { return audio.ctx && audio.on && audio.ctx.state === 'running'; },
  thump: function (f, dur, g) {
    if (!audio.ready()) return;
    var c = audio.ctx, t = c.currentTime, o = c.createOscillator(), v = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(audio.bus); o.start(t); o.stop(t + dur + 0.02);
    audio.hiss(dur * 0.6, f * 3, f * 2, g * 0.6, 'lowpass');
  },
  hiss: function (dur, f0, f1, g, type) {
    if (!audio.ready()) return;
    var c = audio.ctx, t = c.currentTime, src = c.createBufferSource(), fl = c.createBiquadFilter(), v = c.createGain();
    src.buffer = audio.nbuf; src.loop = true; fl.type = type || 'bandpass'; fl.Q.value = 0.9;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.linearRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + dur * 0.35); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(v); v.connect(audio.bus); src.start(t, Math.random()); src.stop(t + dur + 0.02);
  },
  blip: function (f0, f1, dur, g) {
    if (!audio.ready()) return;
    var c = audio.ctx, t = c.currentTime, o = c.createOscillator(), v = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(audio.bus); o.start(t); o.stop(t + dur + 0.02);
  },
  mute: function (m) { audio.on = !m; if (audio.ctx) { if (m) audio.ctx.suspend(); else audio.ctx.resume(); } }
};
D.audio = audio;

/* ---------- the running viewer ---------- */
var box, R = null, live = null;
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

D.lights = function (scene, W) {
  var hemi = new T.HemisphereLight(col(W.sky || '#ffd8cc'), col(W.ground || '#5a1a26'), W.hemi == null ? 0.75 : W.hemi); scene.add(hemi);
  var head = new T.PointLight(col('#fff0e4'), W.head == null ? 0.7 : W.head, 34, 1.4); scene.add(head);
  var a = new T.PointLight(col(W.warm || '#ff9a70'), 1.1, 30, 1.6), b = new T.PointLight(col(W.cool || '#c9a0ff'), 0.7, 30, 1.6);
  scene.add(a); scene.add(b);
  return { head: head, a: a, b: b };
};
/* build a world's scene without any page around it (also used by the tests) */
D.make = function (W) {
  var scene = new T.Scene();
  scene.background = col(W.bg || '#2a0a10');
  scene.fog = new T.FogExp2(col(W.fog || W.bg || '#2a0a10'), W.fogD == null ? 0.034 : W.fogD);
  var E = engine(scene), lights = D.lights(scene, W);
  var w = W.build(E);
  var val = {};
  (w.controls || []).forEach(function (c) { val[c.id] = c.val; });
  return { W: W, E: E, w: w, scene: scene, lights: lights, val: val };
};
/* camera placement shared with the tests */
D.place = function (G, cam, st) {
  var E = G.E, tr = E.track, f = tr.frame(st.s);
  var rad = Math.max(0.5, (G.w.room ? G.w.room(st.s) : E.radius(st.s)) * 0.62);
  var m = Math.hypot(st.x, st.y); if (m > rad) { st.x *= rad / m; st.y *= rad / m; }
  var y = st.y, bob = 0;
  if (st.mode === 'walk') { y = -rad * 0.72; bob = Math.abs(Math.sin(st.step * 2.4)) * 0.22; }
  else if (st.mode === 'float' || st.mode === 'ride') bob = Math.sin(st.clock * 0.9) * 0.12;
  cam.position.copy(f.p).addScaledVector(f.r, st.x + Math.sin(st.clock * 0.53) * 0.05).addScaledVector(f.u, y + bob);
  var look = f.t.clone().multiplyScalar(Math.cos(st.yaw) * Math.cos(st.pitch)).addScaledVector(f.r, Math.sin(st.yaw) * Math.cos(st.pitch)).addScaledVector(f.u, Math.sin(st.pitch));
  cam.up.set(0, 1, 0); cam.lookAt(look.add(cam.position));
  /* a tall phone screen needs a wider lens, or it feels like looking down a straw */
  var fov = st.fov || 70;
  cam.fov = cam.aspect < 1 ? Math.min(104, 2 * Math.atan(Math.tan(fov * Math.PI / 360) / Math.sqrt(cam.aspect)) * 180 / Math.PI) : fov;
  cam.updateProjectionMatrix();
  E.eye.copy(cam.position); E.at = st.s;
  var L = G.lights; L.head.position.copy(cam.position).addScaledVector(f.u, 0.8);
  L.a.position.copy(tr.at(st.s + 9, 1.9, E.radius(st.s + 9) * 0.45)); L.b.position.copy(tr.at(st.s + 3, -0.5, E.radius(st.s + 3) * 0.55));
};

function build(id) {
  var W = D.byId[id], lang = D.lang(), tx = D.tx, plain = D.plain;
  box.innerHTML = '';
  var stage = el('div', 'dv-stage'); box.appendChild(stage);
  if (!R) {
    R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  }
  R.domElement.className = 'gl';
  stage.appendChild(R.domElement);
  stage.appendChild(el('div', 'dv-vignette'));
  var labs = el('div', 'dv-labs'); stage.appendChild(labs);
  var top = el('div', 'dv-top'); box.appendChild(top);
  top.innerHTML = '<button type="button" class="dv-b" id="dvBack" aria-label="返回 Back">‹</button><h2>' + W.ic + ' ' + tx(W.t[0], W.t[1]) + '</h2>' +
    '<button type="button" class="dv-b" id="dvSlow" aria-label="慢动作 Slow motion" aria-pressed="false">🐢</button>' +
    '<button type="button" class="dv-b" id="dvSound" aria-label="声音 Sound" aria-pressed="' + audio.on + '">' + (audio.on ? '🔊' : '🔇') + '</button>' +
    '<button type="button" class="dv-b" id="dvInfo" aria-label="说明 About this view">ⓘ</button>';
  var chips = el('div', 'dv-chips'); box.appendChild(chips);
  var hudBox = el('div', 'dv-hud'); box.appendChild(hudBox);
  var hud = el('canvas'); hud.width = 340; hud.height = 120; hudBox.appendChild(hud);
  var nums = el('div', 'dv-nums'); hudBox.appendChild(nums);
  var hc = hud.getContext('2d');
  var zoom = el('div', 'dv-zoom', '<button type="button" class="dv-b" id="dvIn" aria-label="放大 Zoom in">＋</button><button type="button" class="dv-b" id="dvOut" aria-label="缩小 Zoom out">－</button>'); box.appendChild(zoom);
  var bottom = el('div', 'dv-bottom'); box.appendChild(bottom);
  var moveRow = el('div', 'dv-move'); bottom.appendChild(moveRow);
  var stick = el('div', 'dv-stick', '<i></i>'); stick.setAttribute('role', 'slider'); stick.setAttribute('aria-label', '移动 Move'); moveRow.appendChild(stick);
  var modes = el('div', 'dv-modes'); moveRow.appendChild(modes);
  var MODES = [['ride', '🌊', W.ride ? W.ride[0] : '自动游', W.ride ? W.ride[1] : 'Ride'], ['float', '🫧', '漂浮', 'Float'], ['walk', '🚶', '走路', 'Walk']];
  modes.innerHTML = MODES.map(function (m) { return '<button type="button" data-m="' + m[0] + '">' + m[1] + ' ' + plain(m[2], m[3]) + '</button>'; }).join('') + '<button type="button" id="dvClean" aria-pressed="false">👁 ' + plain('收起面板', 'Hide panels') + '</button>';
  var panel = el('div', 'dv-panel'); bottom.appendChild(panel);
  var card = el('div', 'dv-card'); card.hidden = true; box.appendChild(card);
  var wait = el('div', 'dv-wait', '<div>' + W.ic + '</div><p>' + tx('正在进入身体…', 'Going inside…') + '</p>'); box.appendChild(wait);

  var st = { s: W.start || 0, x: 0, y: 0, yaw: 0, pitch: 0, mode: 'ride', step: 0, clock: 0, fov: 70, jx: 0, jy: 0, slow: 1, t: 0 };
  var me = { stop: false, raf: 0, G: null, st: st };
  live = me;

  setTimeout(function () { if (!me.stop) start(); }, 40);

  function start() {
    var G = (me.G = D.make(W)), E = G.E, w = G.w, val = G.val;
    var cam = new T.PerspectiveCamera(st.fov, 1, 0.08, 220);
    var found = {}, hots = E.hots, keys = {}, turnTo = null, open = null;
    var pr = Math.min(window.devicePixelRatio || 1, 1.5), Wd = 1, Hd = 1, slow = 0, frames = 0;
    function size() { Wd = stage.clientWidth || 1; Hd = stage.clientHeight || 1; R.setPixelRatio(pr); R.setSize(Wd, Hd, false); cam.aspect = Wd / Hd; cam.updateProjectionMatrix(); }
    me.size = size; window.addEventListener('resize', size); size();

    chips.innerHTML = w.stations.map(function (s, i) { return '<button type="button" data-i="' + i + '">' + plain(s.zh, s.en) + '</button>'; }).join('');
    chips.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var to = w.stations[+b.dataset.i]; jump(to.s, to.yaw); K.beep('yes'); }; });
    function jump(s, yaw) { closeCard(); stage.classList.add('fade'); setTimeout(function () { st.s = s; st.yaw = yaw || 0; st.pitch = st.x = st.y = 0; turnTo = null; if (yaw && st.mode === 'ride') setMode('float'); stage.classList.remove('fade'); }, 220); }

    panel.innerHTML = (w.controls || []).map(function (c) {
      if (c.type === 'toggle') return '<label class="dv-toggle"><input type="checkbox" data-c="' + c.id + '"' + (c.val ? ' checked' : '') + '> ' + plain(c.zh, c.en) + '</label>';
      return '<div class="dv-ctl"><div class="dv-ctlhead"><b>' + plain(c.zh, c.en) + '</b><output data-o="' + c.id + '"></output></div>' +
        '<input type="range" min="' + c.min + '" max="' + c.max + '" step="' + (c.step || 1) + '" value="' + c.val + '" data-c="' + c.id + '" aria-label="' + c.zh + ' ' + c.en + '">' +
        (c.presets ? '<div class="dv-presets">' + c.presets.map(function (p) { return '<button type="button" data-p="' + c.id + '" data-v="' + p[2] + '">' + plain(p[0], p[1]) + '</button>'; }).join('') + '</div>' : '') + '</div>';
    }).join('');
    function outputs() { (w.controls || []).forEach(function (c) { var o = panel.querySelector('[data-o="' + c.id + '"]'); if (o) o.textContent = c.show ? c.show(val[c.id], lang) : val[c.id]; }); }
    panel.querySelectorAll('input[data-c]').forEach(function (i) { i.oninput = i.onchange = function () { val[i.dataset.c] = i.type === 'checkbox' ? i.checked : +i.value; outputs(); }; });
    panel.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { val[b.dataset.p] = +b.dataset.v; panel.querySelector('input[data-c="' + b.dataset.p + '"]').value = b.dataset.v; outputs(); K.beep('yes'); }; });
    outputs();

    function setMode(m) { st.mode = m; modes.querySelectorAll('button[data-m]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === m); }); }
    modes.querySelectorAll('button[data-m]').forEach(function (b) { b.onclick = function () { setMode(b.dataset.m); }; });
    box.classList.remove('dv-clean');
    modes.querySelector('#dvClean').onclick = function () { var on = box.classList.toggle('dv-clean'); this.setAttribute('aria-pressed', on); };
    setMode('ride');

    /* markers */
    hots.forEach(function (h) {
      var b = el('button', 'dv-hot', '<i></i><span>' + plain(h.zh, h.en) + '</span>'); b.type = 'button';
      b.onclick = function () { show(h); };
      h.el = b; labs.appendChild(b);
    });
    var count = el('div', 'dv-count'); box.appendChild(count);
    function counter() { var n = Object.keys(found).length; count.innerHTML = '🔎 ' + n + ' / ' + hots.length; if (n === hots.length && !me.won) { me.won = 1; K.party(); K.beep('win'); } }
    counter();
    function speak(text, l) {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text); u.lang = l; u.rate = 0.92; window.speechSynthesis.speak(u);
    }
    function closeCard() { card.hidden = true; open = null; if (window.speechSynthesis) window.speechSynthesis.cancel(); }
    function sheet(title, body, read) {
      card.innerHTML = '<div class="dv-cardhead"><h3>' + title + '</h3>' + (read && window.speechSynthesis ? '<button type="button" class="dv-b" id="dvRead" aria-label="朗读 Read aloud">🔈</button>' : '') + '<button type="button" class="dv-b" id="dvX" aria-label="关闭 Close">✕</button></div>' + body;
      card.hidden = false; card.scrollTop = 0;
      card.querySelector('#dvX').onclick = closeCard;
      var r = card.querySelector('#dvRead'); if (r) r.onclick = read;
    }
    function show(h) {
      open = h; found[h.en] = 1; counter(); K.beep('yes');
      sheet(plain(h.zh, h.en), '<p>' + tx(h.zt, h.et) + '</p>' + (h.sim ? '<p class="dv-sim">' + plain('简化了：' + h.sim[0], 'Simplified: ' + h.sim[1]) + '</p>' : ''), function () {
        speak(lang === 'en' ? h.en + '. ' + h.et : h.zh + '。' + h.zt, lang === 'en' ? 'en-US' : 'zh-CN');
      });
      /* turn to face it */
      var d = h.pos.clone().sub(cam.position), f = E.track.frame(st.s), a = d.dot(f.t), b = d.dot(f.r), c = d.dot(f.u);
      turnTo = { yaw: Math.atan2(b, a), pitch: Math.atan2(c, Math.hypot(a, b)) };
    }
    function about(first) {
      sheet(plain(first ? '怎样玩' : '关于这个画面', first ? 'How to explore' : 'About this view'),
        '<ul class="dv-help"><li>' + tx('用手指拖画面，可以四处看。', 'Drag the picture to look around.') + '</li><li>' + tx('左下的圆盘：往上推前进，往下退后。', 'Round pad: push up to go forward, down to go back.') + '</li><li>' + tx('两指捏合可以放大缩小。', 'Pinch with two fingers to zoom.') + '</li><li>' + tx('点发光的圆点，认识每个部位。', 'Tap the glowing dots to learn each part.') + '</li></ul>' +
        '<h4>' + plain('哪些地方简化了', 'What is simplified') + '</h4><ul class="dv-help">' + W.simple.map(function (s) { return '<li>' + tx(s[0], s[1]) + '</li>'; }).join('') + '</ul>' +
        '<p class="dv-sim">' + plain('这是学习用的示意画面，不能代替医生。', 'A learning picture, not medical advice.') + '</p>' +
        '<button type="button" class="chip act" id="dvGo">' + plain('开始探索', 'Start exploring') + '</button>');
      card.querySelector('#dvGo').onclick = function () { closeCard(); audio.wake(); };
    }

    box.querySelector('#dvBack').onclick = function () { D.exit(); };
    box.querySelector('#dvInfo').onclick = function () { if (card.hidden) about(false); else closeCard(); };
    box.querySelector('#dvSound').onclick = function () { audio.mute(audio.on); if (audio.on) audio.wake(); this.textContent = audio.on ? '🔊' : '🔇'; this.setAttribute('aria-pressed', audio.on); };
    box.querySelector('#dvSlow').onclick = function () { st.slow = st.slow === 1 ? 0.25 : 1; this.setAttribute('aria-pressed', st.slow !== 1); };
    function zoomBy(k) { st.fov = Math.max(28, Math.min(92, st.fov * k)); }
    box.querySelector('#dvIn').onclick = function () { zoomBy(0.82); };
    box.querySelector('#dvOut').onclick = function () { zoomBy(1.22); };
    box.onpointerdown = function () { audio.wake(); };

    /* look and pinch */
    var pts = {}, pinch = 0;
    stage.onpointerdown = function (e) { if (e.target.closest('button')) return; pts[e.pointerId] = [e.clientX, e.clientY]; turnTo = null; try { stage.setPointerCapture(e.pointerId); } catch (x) {} };
    stage.onpointerup = stage.onpointercancel = function (e) { delete pts[e.pointerId]; pinch = 0; };
    stage.onpointermove = function (e) {
      var o = pts[e.pointerId]; if (!o) return;
      var ids = Object.keys(pts);
      if (ids.length === 1) { var k = st.fov / 70 * 0.0055; st.yaw -= (e.clientX - o[0]) * k; st.pitch = Math.max(-1.35, Math.min(1.35, st.pitch + (e.clientY - o[1]) * k)); }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && d) zoomBy(pinch / d); pinch = d; }
    };
    stage.onwheel = function (e) { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.07 : 0.93); };
    /* joystick */
    var knob = stick.firstChild, sid = null;
    function push(e) {
      var r = stick.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), m = Math.hypot(x, y);
      if (m > 1) { x /= m; y /= m; }
      st.jx = x; st.jy = -y; knob.style.transform = 'translate(' + x * 26 + 'px,' + y * 26 + 'px)';
      if (st.mode === 'ride' && Math.abs(y) + Math.abs(x) > 0.2) setMode('float');
    }
    stick.onpointerdown = function (e) { sid = e.pointerId; try { stick.setPointerCapture(sid); } catch (x) {} push(e); };
    stick.onpointermove = function (e) { if (e.pointerId === sid) push(e); };
    stick.onpointerup = stick.onpointercancel = function () { sid = null; st.jx = st.jy = 0; knob.style.transform = ''; };
    me.key = function (e) {
      var on = e.type === 'keydown', k = e.key;
      if (/^(Arrow(Up|Down|Left|Right)|w|a|s|d)$/.test(k)) { keys[k] = on; if (on && st.mode === 'ride') setMode('float'); e.preventDefault(); }
      else if (on && k === 'Escape') { if (!card.hidden) closeCard(); else D.exit(); }
    };
    window.addEventListener('keydown', me.key); window.addEventListener('keyup', me.key);

    var last = 0, v = new T.Vector3(), hudAt = 0;
    function frame(now) {
      if (me.stop) return;
      me.raf = requestAnimationFrame(frame);
      var real = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
      var dt = Math.min(0.05, real), sdt = dt * st.slow;
      st.t += sdt; st.clock += dt;
      /* keep it smooth on slower phones by drawing fewer pixels */
      frames++; if (frames > 30) { slow = slow * 0.95 + (real > 0.034 ? 0.05 : 0); if (slow > 0.6 && pr > 0.75) { pr = Math.max(0.75, pr - 0.25); slow = 0; frames = 0; size(); } }
      var jy = st.jy + (keys.ArrowUp || keys.w ? 1 : 0) - (keys.ArrowDown || keys.s ? 1 : 0);
      var jx = st.jx + (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
      var f = E.track.frame(st.s);
      if (st.mode === 'ride') { if (card.hidden) st.s += (w.flowSpeed ? w.flowSpeed(st.s, val) : 4) * sdt; st.x *= 0.98; st.y *= 0.98; }
      else if (jx || jy) {
        /* move the way you are facing */
        var cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), sp = (st.mode === 'walk' ? 4.5 : 7) * dt;
        st.s += (jy * cy - jx * sy) * sp;
        st.x += (jy * sy + jx * cy) * sp * 0.7;
        if (st.mode === 'float') st.y += jy * Math.sin(st.pitch) * sp * 0.8;
        st.step += dt * 3;
        if (st.mode === 'walk' && Math.floor(st.step * 2.4 / Math.PI) !== me.foot) { me.foot = Math.floor(st.step * 2.4 / Math.PI); audio.thump(90, 0.09, 0.05); }
      }
      st.s = E.track.wrap(st.s);
      if (turnTo) { var d = turnTo.yaw - st.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); st.yaw += d * Math.min(1, dt * 4); st.pitch += (turnTo.pitch - st.pitch) * Math.min(1, dt * 4); if (Math.abs(d) < 0.02) turnTo = null; }
      w.update(st.t, sdt, val, E, st);
      D.place(G, cam, st);
      R.render(G.scene, cam);
      /* marker positions */
      var shown = [];
      hots.forEach(function (h) {
        var dist = h.pos.distanceTo(cam.position), on = dist < (h.near || 17) && card.hidden;
        if (on) { v.copy(h.pos).project(cam); on = v.z < 1 && Math.abs(v.x) < 0.94 && v.y < 0.92 && v.y > -0.9; }
        if (on) shown.push([dist, h, (v.x + 1) / 2 * Wd, (1 - v.y) / 2 * Hd]); else h.el.style.display = 'none';
      });
      shown.sort(function (a, b) { return a[0] - b[0]; });
      var placed = [];
      shown.forEach(function (q, i) {
        var h = q[1];
        if (i > 4) { h.el.style.display = 'none'; return; }
        var x = q[2], y = q[3];
        var tight = placed.some(function (p) { return Math.abs(p[0] - x) < 90 && Math.abs(p[1] - y) < 34; });
        placed.push([x, y]);
        h.el.style.display = ''; h.el.classList.toggle('mini', tight); h.el.classList.toggle('seen', !!found[h.en]);
        h.el.style.transform = 'translate(' + Math.round(x - 17) + 'px,' + Math.round(y - 17) + 'px)';
      });
      hudAt += dt;
      if (hudAt > 0.05) {
        hudAt = 0;
        hc.clearRect(0, 0, 340, 120); hc.save(); hc.scale(2, 2);
        var lines = w.hud(hc, 170, 60, st, val, lang);
        hc.restore();
        var txt = lines.map(function (l) { return '<div>' + l + '</div>'; }).join('');
        if (txt !== me.txt) nums.innerHTML = me.txt = txt;
        /* which part are we in */
        var here = 0; w.stations.forEach(function (s, i) { if (st.s >= s.s - 3) here = i; });
        if (here !== me.here) { me.here = here; chips.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', i === here); if (i === here && b.scrollIntoView) chips.scrollLeft = b.offsetLeft - chips.clientWidth / 2 + b.offsetWidth / 2; }); }
      }
    }
    wait.remove();
    about(true);
    me.raf = requestAnimationFrame(frame);
    me.cleanup = function () {
      window.removeEventListener('resize', size); window.removeEventListener('keydown', me.key); window.removeEventListener('keyup', me.key);
      G.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { m.dispose(); }); });
    };
  }
}

D.open = function (id, opt) {
  D.close();
  D.lang = opt.lang; D.tx = opt.tx; D.plain = opt.plain; D.exit = opt.exit;
  box = document.getElementById('dive');
  box.hidden = false;
  build(id);
};
D.close = function () {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (audio.ctx && audio.ctx.state === 'running') audio.ctx.suspend();
  if (live) { live.stop = true; cancelAnimationFrame(live.raf); if (live.cleanup) live.cleanup(); live = null; }
  var b = document.getElementById('dive'); if (b) { b.hidden = true; b.innerHTML = ''; }
};
D.current = function () { return live; };
})();
