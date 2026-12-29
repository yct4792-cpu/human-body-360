/* Human Body 360 – pages, 3D viewer and player */
(function () {
  var T = window.THREE, K = window.K, TOPICS = window.TOPICS;
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var store = { get: function (k, d) { try { var v = localStorage.getItem('hb360.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem('hb360.' + k, JSON.stringify(v)); } catch (e) {} } };
  var lang = store.get('lang', 'bi'), done = store.get('done', {});
  var CATS = [['grow', '🌱', '生长', 'Growing'], ['food', '🍽️', '吃喝消化', 'Eat and drink'], ['move', '🏃', '骨头和运动', 'Bones and moving'], ['blood', '❤️', '呼吸和血液', 'Breath and blood'], ['sense', '👁️', '五种感官', 'Senses'], ['brain', '🧠', '大脑', 'Brain'], ['sick', '🛡️', '生病和防御', 'Sickness and defence']];
  var ORDER = ['hair', 'nail', 'skin', 'teeth', 'chew', 'digest', 'water', 'bones', 'muscle', 'run', 'kick', 'heal', 'breathe', 'heart', 'cut', 'eye', 'ear', 'smell', 'taste', 'touch', 'neuron', 'brain', 'reflex', 'sleep', 'germs', 'virus', 'flu', 'fever', 'immune', 'sneeze', 'tummy'];
  TOPICS.sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });
  var byId = {}; TOPICS.forEach(function (t) { byId[t.id] = t; });

  function tx(zh, en) { return lang === 'zh' ? zh : lang === 'en' ? en : zh + ' <span class="en">' + en + '</span>'; }
  function plain(zh, en) { return lang === 'en' ? en : zh; }
  function para(zh, en) { return (lang !== 'en' ? '<p>' + zh + '</p>' : '') + (lang !== 'zh' ? '<p class="' + (lang === 'bi' ? 'enp' : '') + '">' + en + '</p>' : ''); }

  /* ---------- 3D viewer ---------- */
  var renderer = null, noGL = false;
  function getRenderer() {
    if (!renderer && !noGL) {
      try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.domElement.className = 'gl'; }
      catch (e) { noGL = true; }
    }
    return renderer;
  }
  function lights(scene) {
    scene.add(new T.HemisphereLight('#ffffff', '#b9a99a', 0.85));
    var d = new T.DirectionalLight('#ffffff', 0.65); d.position.set(3, 5, 6); scene.add(d);
  }
  var live = null; /* the one running viewer */
  function stopViewer() {
    if (!live) return;
    cancelAnimationFrame(live.raf);
    window.removeEventListener('resize', live.size);
    live.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    live.box.innerHTML = '';
    live = null;
  }
  function viewer(box, build, opt) {
    stopViewer();
    var r = getRenderer();
    if (!r) { box.innerHTML = '<p class="loading">这台设备无法显示3D，文字仍可阅读。<br>3D is not available on this device; you can still read.</p>'; return null; }
    var scene = new T.Scene(), root = new T.Group(); scene.add(root); lights(scene);
    K.labels = [];
    var S = build(root), labels = K.labels;
    var cam = new T.PerspectiveCamera(40, 1, 0.1, 100);
    box.appendChild(r.domElement);
    var layer = document.createElement('div'); layer.className = 'labels'; box.appendChild(layer);
    var wires = null;
    if (opt.columns) { wires = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wires.setAttribute('class', 'wires'); layer.appendChild(wires); }
    labels.forEach(function (l) {
      var el = document.createElement(opt.tap ? 'button' : 'span'); el.className = 'lab'; el.hidden = true;
      el.innerHTML = lang === 'bi' ? l.zh + '<small>' + l.en + '</small>' : plain(l.zh, l.en);
      if (opt.tap) el.onclick = function () { opt.tap(l); };
      layer.appendChild(el); l.el = el;
    });
    var panel = null, pc = null;
    if (S.panel) { panel = document.createElement('canvas'); panel.className = 'mini'; panel.width = 400; panel.height = 232; box.appendChild(panel); pc = panel.getContext('2d'); pc.scale(2, 2); }
    var V = { box: box, scene: scene, S: S, stage: 0, p: 0, t: 0, dth: 0, dph: 0, zoom: 1, raf: 0, spin: !!opt.spin };
    var W = 1, H = 1;
    V.size = function () { W = box.clientWidth || 1; H = box.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
    window.addEventListener('resize', V.size); V.size();
    var pts = {}, pinch = 0;
    box.onpointerdown = function (e) { if (e.target.closest('button')) return; pts[e.pointerId] = [e.clientX, e.clientY]; try { box.setPointerCapture(e.pointerId); } catch (x) {} };
    box.onpointerup = box.onpointercancel = function (e) { delete pts[e.pointerId]; pinch = 0; };
    box.onpointermove = function (e) {
      var o = pts[e.pointerId]; if (!o) return;
      var ids = Object.keys(pts);
      if (ids.length === 1) { V.dth -= (e.clientX - o[0]) * 0.008; V.dph = Math.max(-1.2, Math.min(1.2, V.dph + (e.clientY - o[1]) * 0.006)); V.spin = false; }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) V.zoom = Math.max(0.45, Math.min(2.2, V.zoom * pinch / d)); pinch = d; }
    };
    box.onwheel = function (e) { e.preventDefault(); V.zoom = Math.max(0.45, Math.min(2.2, V.zoom * (e.deltaY > 0 ? 1.08 : 0.92))); };
    var cur = (S.views && S.views[0] || S.view).slice(), last = 0, v3 = new T.Vector3();
    function frame(now) {
      V.raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      if (opt.tick) opt.tick(dt, V);
      V.t += dt * (opt.speed ? opt.speed() : 1);
      if (V.spin) V.dth += dt * 0.25;
      S.up(V.stage, V.p, V.t);
      var goal = S.views && S.views[V.stage] || S.view, k = Math.min(1, dt * 4);
      for (var i = 0; i < 6; i++) cur[i] += (goal[i] - cur[i]) * k;
      var th = cur[0] + V.dth, ph = Math.max(-1.4, Math.min(1.4, cur[1] + V.dph)), rr = cur[2] * V.zoom * Math.max(1, 1.05 / cam.aspect);
      cam.position.set(cur[3] + rr * Math.cos(ph) * Math.sin(th), cur[4] + rr * Math.sin(ph), cur[5] + rr * Math.cos(ph) * Math.cos(th));
      cam.lookAt(cur[3], cur[4], cur[5]);
      scene.updateMatrixWorld();
      r.render(scene, cam);
      var placed = [], cols = [[], []];
      labels.forEach(function (l, n) {
        var on = !l.stages || l.stages.indexOf(V.stage) >= 0;
        if (on && l.target.isObject3D) { for (var o = l.target; o; o = o.parent) if (!o.visible) on = false; }
        if (on) {
          if (l.target.isObject3D) l.target.getWorldPosition(v3); else v3.set(l.target[0], l.target[1], l.target[2]);
          v3.project(cam);
          if (v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05) on = false;
        }
        l.el.hidden = !on;
        if (!on) { if (l.line) l.line.style.display = 'none'; return; }
        if (wires) { var ax = (v3.x + 1) / 2 * W; cols[Math.abs(ax - W / 2) < 12 ? n % 2 : ax < W / 2 ? 0 : 1].push({ l: l, x: ax, y: (1 - v3.y) / 2 * H }); return; }
        var w = l.el.offsetWidth, h = l.el.offsetHeight;
        var x = Math.max(2, Math.min(W - w - 2, (v3.x + 1) / 2 * W - w / 2)), y = Math.max(2, Math.min(H - h - 2, (1 - v3.y) / 2 * H - h - 6));
        for (var n = 0; n < 6; n++) { var hit = placed.find(function (q) { return x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]; }); if (!hit) break; y = hit[1] + hit[3] + 2; }
        placed.push([x, y, w, h]);
        l.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      });
      if (wires) cols.forEach(function (col, side) {
        col.sort(function (a, b) { return a.y - b.y; });
        var ys = [], step = 38, i;
        for (i = 0; i < col.length; i++) ys.push(Math.max(col[i].y - 17, i ? ys[i - 1] + step : 4));
        for (i = col.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], i === col.length - 1 ? H - step - 14 : ys[i + 1] - step);
        col.forEach(function (c, i) {
          var el = c.l.el, w = el.offsetWidth, x = side ? W - w - 6 : 6, y = Math.max(2, ys[i]);
          el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
          if (!c.l.line) { c.l.line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); wires.appendChild(c.l.line); }
          var ln = c.l.line; ln.style.display = ''; ln.setAttribute('x1', side ? x : x + w); ln.setAttribute('y1', y + 17); ln.setAttribute('x2', c.x); ln.setAttribute('y2', c.y);
        });
      });
      if (pc) { pc.clearRect(0, 0, 200, 116); S.panel(pc, 200, 116, V.stage, V.p, V.t, lang); }
    }
    V.raf = requestAnimationFrame(frame);
    live = V;
    return V;
  }

  /* ---------- body map ---------- */
  function bodyScene(g) {
    var P = K.person(g, { ghost: 0.22 });
    var spots = [
      ['hair', [0, 2.62, 0], '#3a2a20', '头发', 'Hair'], ['brain', [0, 2.32, 0], '#e9879c', '大脑', 'Brain'], ['eye', [0.17, 2.12, 0.42], '#2b6fb0', '眼睛', 'Eye'],
      ['ear', [-0.47, 2.08, 0], '#e8a67f', '耳朵', 'Ear'], ['smell', [0, 1.98, 0.48], '#d9966f', '鼻子', 'Nose'], ['chew', [0, 1.82, 0.42], '#e0707c', '嘴巴', 'Mouth'],
      ['immune', [0, 1.55, 0.18], '#4a9a57', '免疫', 'Immunity'], ['breathe', [0.28, 0.85, 0.2], '#f0909c', '肺', 'Lungs'], ['heart', [-0.1, 0.72, 0.35], '#d92f3a', '心脏', 'Heart'],
      ['digest', [0.18, 0.28, 0.35], '#e8a33d', '肠胃', 'Gut'], ['water', [-0.3, 0.1, -0.1], '#a3402f', '肾和膀胱', 'Kidneys'], ['muscle', [0.68, 0.85, 0.12], '#c8434d', '肌肉', 'Muscle'],
      ['bones', [-0.28, -0.85, 0.15], '#ece4cf', '骨头', 'Bones'], ['touch', [0.62, -0.38, 0.1], '#e98a2b', '皮肤触觉', 'Touch'], ['nail', [-0.64, -0.48, 0.1], '#f7a8b8', '指甲', 'Nails'],
      ['run', [0.28, -1.9, 0.18], '#3fa34d', '走和跑', 'Walk, run']];
    spots.forEach(function (s) {
      var m = s[0] === 'breathe' ? K.blob(g, 0.24, s[2], 0.04, s[1], null, [0.8, 1.3, 0.7]) : K.ball(g, s[0] === 'brain' ? 0.3 : s[0] === 'hair' ? 0.12 : 0.14, s[2], s[1], { e: 0.3 });
      if (s[0] === 'breathe') K.blob(g, 0.24, s[2], 0.04, [-0.28, 0.85, 0.2], null, [0.8, 1.3, 0.7]);
      K.label(m, s[3], s[4]); K.labels[K.labels.length - 1].id = s[0];
    });
    K.tube(g, [[0, 2.1, -0.15], [0, 1.2, -0.2], [0, -0.1, -0.2]], 0.05, '#f2c200');
    P.head.children[0].material = K.m('#e8b08a', { o: 0.22 });
    return { view: [0, 0.03, 8.4, 0, 0, 0], up: function () {} };
  }

  /* ---------- pages ---------- */
  var view = $('#view');
  function card(t) {
    return '<a class="card" href="#t-' + t.id + '"><span class="thumb c-' + t.cat + '" data-thumb="' + t.id + '"><i>' + t.ic + '</i></span><b>' + plain(t.t[0], t.t[1]) + '</b>' + (lang === 'bi' ? '<small>' + t.t[1] + '</small>' : '') + (done[t.id] ? '<em>⭐</em>' : '') + '</a>';
  }
  function grid(cat) { return '<div class="grid">' + TOPICS.filter(function (t) { return t.cat === cat; }).map(card).join('') + '</div>'; }

  var pages = {
    home: function () {
      var n = Object.keys(done).filter(function (k) { return byId[k]; }).length;
      view.innerHTML = '<div class="page"><div class="hero"><div class="stage" id="hero"></div><div class="herotxt"><h1>' + tx('人体 360', 'Human Body 360') + '</h1><p>' + tx('点身体上的名字，看里面怎样运作。', 'Tap a name on the body to see how it works inside.') + '</p></div></div>' +
        '<p class="muted">⭐ ' + n + ' / ' + TOPICS.length + ' ' + plain('个主题看完了', 'topics finished') + '</p>' +
        CATS.map(function (c) { return '<h2 class="sec">' + c[1] + ' ' + tx(c[2], c[3]) + '</h2>' + grid(c[0]); }).join('') + '</div>';
      viewer($('#hero'), bodyScene, { columns: true, tap: function (l) { location.hash = 't-' + l.id; } });
      thumbs();
    },
    body: function () {
      view.innerHTML = '<div class="bodymap"><div class="stage" id="map"></div><p class="hint">' + plain('拖动旋转 · 双指缩放 · 点名字进入', 'Drag to turn · pinch to zoom · tap a name') + '</p></div>';
      viewer($('#map'), bodyScene, { columns: true, tap: function (l) { location.hash = 't-' + l.id; } });
    },
    topics: function () {
      view.innerHTML = '<div class="page"><h1>' + tx('全部主题', 'All topics') + '</h1><input id="q" type="search" placeholder="' + plain('搜索：头发、发烧、眼睛…', 'Search: hair, fever, eye…') + '" aria-label="搜索 Search"><div id="list"></div></div>';
      var draw = function (q) {
        q = q.trim().toLowerCase();
        $('#list').innerHTML = CATS.map(function (c) {
          var l = TOPICS.filter(function (t) { return t.cat === c[0] && (!q || (t.t.join(' ') + t.s.map(function (s) { return s.join(' '); }).join(' ') + t.f.join(' ')).toLowerCase().indexOf(q) >= 0); });
          return l.length ? '<h2 class="sec">' + c[1] + ' ' + tx(c[2], c[3]) + '</h2><div class="grid">' + l.map(card).join('') + '</div>' : '';
        }).join('') || '<p class="muted">' + plain('没有找到', 'Nothing found') + '</p>';
        thumbs();
      };
      $('#q').oninput = function () { draw(this.value); }; draw('');
    },
    quiz: function () {
      var all = []; TOPICS.forEach(function (t) { t.q.forEach(function (q) { all.push({ q: q, t: t }); }); });
      for (var i = all.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = all[i]; all[i] = all[j]; all[j] = x; }
      var set = all.slice(0, 10), at = 0, score = 0;
      var next = function () {
        if (at >= set.length) { view.innerHTML = '<div class="page center"><h1>' + (score >= 8 ? '🏆' : score >= 5 ? '🎉' : '💪') + ' ' + score + ' / 10</h1><button class="chip act" id="again">' + plain('再玩一次', 'Play again') + '</button></div>'; $('#again').onclick = pages.quiz; return; }
        var it = set[at];
        view.innerHTML = '<div class="page"><p class="muted">' + plain('第', 'Question ') + (at + 1) + plain('题 / 10 · ⭐ ', ' of 10 · ⭐ ') + score + '</p><div id="qz"></div><button class="chip act" id="nx" hidden>' + plain('下一题', 'Next') + ' ›</button><p><a href="#t-' + it.t.id + '">' + it.t.ic + ' ' + plain('去看看：', 'Explore: ') + plain(it.t.t[0], it.t.t[1]) + '</a></p></div>';
        question($('#qz'), it.q, function (ok) { if (ok) score++; $('#nx').hidden = false; });
        $('#nx').onclick = function () { at++; next(); };
      };
      next();
    }
  };
  function question(box, q, then) {
    box.innerHTML = '<h3 class="qh">' + tx(q[0], q[1]) + '</h3><div class="opts">' + q[2].map(function (o, i) { return '<button type="button" data-i="' + i + '">' + tx(o[0], o[1]) + '</button>'; }).join('') + '</div><p class="res" aria-live="polite"></p>';
    var answered = false;
    box.querySelectorAll('.opts button').forEach(function (b) {
      b.onclick = function () {
        if (answered) return; answered = true;
        var ok = +b.dataset.i === q[3];
        b.classList.add(ok ? 'ok' : 'no');
        box.querySelector('[data-i="' + q[3] + '"]').classList.add('ok');
        box.querySelector('.res').textContent = ok ? plain('答对了！', 'Correct!') : plain('再记一记，绿色是正确答案。', 'The green one is right.');
        if (then) then(ok);
      };
    });
  }

  /* card pictures: one small renderer, one picture per tick */
  var shots = {}, thumbR = null, queue = [], busy = false;
  function shoot(id) {
    if (!thumbR) { thumbR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(320, 220, false); }
    var scene = new T.Scene(), root = new T.Group(); scene.add(root); lights(scene);
    var keep = K.labels; K.labels = [];
    var S = byId[id].scene(root); K.labels = keep;
    var v = S.views && S.views[0] || S.view, cam = new T.PerspectiveCamera(40, 320 / 220, 0.1, 100), rr = v[2] * 0.82;
    cam.position.set(v[3] + rr * Math.cos(v[1]) * Math.sin(v[0]), v[4] + rr * Math.sin(v[1]), v[5] + rr * Math.cos(v[1]) * Math.cos(v[0])); cam.lookAt(v[3], v[4], v[5]);
    S.up(0, 0.6, 1.3); thumbR.render(scene, cam);
    var url = thumbR.domElement.toDataURL('image/png');
    scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    return url;
  }
  function paint(el) { var id = el.dataset.thumb; if (shots[id]) el.innerHTML = '<img alt="" src="' + shots[id] + '">'; }
  function pump() {
    if (busy) return; busy = true;
    setTimeout(function step() {
      var el = queue.shift();
      if (!el) { busy = false; return; }
      var id = el.dataset.thumb;
      try { if (!shots[id]) shots[id] = shoot(id); paint(el); } catch (e) {}
      setTimeout(step, 30);
    }, 120);
  }
  function thumbs() {
    if (noGL) return;
    queue = [];
    var els = view.querySelectorAll('[data-thumb]');
    if (!window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (list) { list.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); if (shots[x.target.dataset.thumb]) paint(x.target); else { queue.push(x.target); pump(); } } }); }, { root: view, rootMargin: '200px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- topic player ---------- */
  var sim = $('#sim'), P = null, speak = false;
  function hush() { try { window.speechSynthesis.cancel(); } catch (e) {} }
  function say() {
    hush();
    if (!speak || !P || !window.speechSynthesis) return;
    var s = P.topic.s[P.stage];
    var parts = lang === 'en' ? [[s[1] + '. ' + s[3], 'en-US']] : lang === 'zh' ? [[s[0] + '。' + s[2], 'zh-CN']] : [[s[0] + '。' + s[2], 'zh-CN'], [s[1] + '. ' + s[3], 'en-US']];
    P.talking = parts.length;
    var mine = P, stage = P.stage;
    parts.forEach(function (q) {
      var u = new SpeechSynthesisUtterance(q[0]); u.lang = q[1]; u.rate = 0.95;
      u.onend = u.onerror = function () { if (mine === P && mine.stage === stage) mine.talking--; };
      window.speechSynthesis.speak(u);
    });
  }
  function setStage(i) {
    var t = P.topic;
    P.stage = Math.max(0, Math.min(t.s.length - 1, i)); P.el = 0; P.talking = 0;
    var s = t.s[P.stage];
    $('#sText').innerHTML = '<p class="step">' + plain('第 ', 'Step ') + (P.stage + 1) + ' / ' + t.s.length + plain(' 步', '') + '</p><h3>' + tx(s[0], s[1]) + '</h3>' + para(s[2], s[3]);
    $('#sDots').innerHTML = t.s.map(function (_, k) { return '<button type="button" data-k="' + k + '" aria-label="' + (k + 1) + '"' + (k === P.stage ? ' class="on"' : '') + '>' + (k + 1) + '</button>'; }).join('');
    $('#sDots').querySelectorAll('button').forEach(function (b) { b.onclick = function () { setStage(+b.dataset.k); }; });
    if (live) { live.stage = P.stage; live.p = 0; live.dth = 0; live.dph = 0; live.zoom = 1; }
    if (P.stage === t.s.length - 1) { done[t.id] = 1; store.set('done', done); }
    say();
  }
  function playBtn() { $('#sPlay').textContent = P.playing ? '⏸' : '▶'; $('#sPlay').setAttribute('aria-label', P.playing ? '暂停 Pause' : '播放 Play'); }
  function openTopic(id) {
    var t = byId[id]; if (!t) return;
    var keepPlay = P ? P.playing : true, keepSpeed = P ? P.speed : 1;
    stopViewer(); hush();
    sim.hidden = false;
    P = { topic: t, stage: 0, el: 0, playing: keepPlay, speed: keepSpeed, talking: 0 };
    $('#sName').innerHTML = t.ic + ' ' + tx(t.t[0], t.t[1]);
    var k = TOPICS.indexOf(t), nx = TOPICS[(k + 1) % TOPICS.length];
    $('#sMore').innerHTML = '<h2 class="sec">🔎 ' + tx('小知识', 'Small details') + '</h2><ul class="facts">' + t.f.map(function (f) { return '<li>' + tx(f[0], f[1]) + '</li>'; }).join('') + '</ul>' +
      '<h2 class="sec">❓ ' + tx('考考你', 'Quick quiz') + '</h2>' + t.q.map(function (_, i) { return '<div id="tq' + i + '"></div>'; }).join('') +
      '<p><a class="chip act" href="#t-' + nx.id + '">' + plain('下一个主题：', 'Next topic: ') + nx.ic + ' ' + plain(nx.t[0], nx.t[1]) + ' ›</a></p>' +
      '<p class="muted small">' + plain('这是给小朋友的简化示意图，不按真实比例，不能代替医生。身体不舒服要告诉大人。', 'A simplified picture for children, not to scale and not medical advice. Tell a grown-up if you feel unwell.') + '</p>';
    t.q.forEach(function (q, i) { question($('#tq' + i), q); });
    $('.dinfo').scrollTop = 0;
    viewer($('#sStage'), t.scene, {
      speed: function () { return P.playing ? P.speed : 0; },
      tick: function (dt, V) {
        if (!P) return;
        if (P.playing) P.el += dt * P.speed;
        V.p = Math.min(1, P.el / 6); V.stage = P.stage;
        if (P.playing && P.el > 10 && !(speak && P.talking > 0) && P.stage < P.topic.s.length - 1) setStage(P.stage + 1);
        $('#sBar').style.width = Math.min(100, P.el * 10) + '%';
      }
    });
    $('#sTone').hidden = !(live && live.S.tone);
    $('#sTone').onclick = function () { if (live && live.S.tone) live.S.tone(); };
    setStage(0); playBtn();
    $('#sSpeed').textContent = P.speed + '×';
  }
  function closeTopic() { if (sim.hidden) return; sim.hidden = true; P = null; hush(); stopViewer(); }
  $('#sClose').onclick = function () { location.hash = back; };
  $('#sPlay').onclick = function () { if (!P.playing && P.stage === P.topic.s.length - 1 && P.el > 10) setStage(0); P.playing = !P.playing; playBtn(); if (!P.playing) hush(); else say(); };
  $('#sPrev').onclick = function () { setStage(P.stage - 1); };
  $('#sNext').onclick = function () { setStage(P.stage + 1); };
  $('#sSpeed').onclick = function () { P.speed = P.speed === 1 ? 2 : P.speed === 2 ? 0.5 : 1; this.textContent = P.speed + '×'; };
  $('#sSound').onclick = function () { speak = !speak; this.textContent = speak ? '🔊' : '🔇'; this.setAttribute('aria-pressed', speak); say(); };
  $('#zIn').onclick = function () { if (live) live.zoom = Math.max(0.45, live.zoom * 0.85); };
  $('#zOut').onclick = function () { if (live) live.zoom = Math.min(2.2, live.zoom * 1.18); };
  if (!window.speechSynthesis) $('#sSound').hidden = true;

  /* ---------- routing, language, theme ---------- */
  var back = 'home', shown = null;
  function route() {
    var h = location.hash.slice(1) || 'home';
    if (h.indexOf('t-') === 0 && byId[h.slice(2)]) { if (!shown) { shown = 'home'; pages.home(); } openTopic(h.slice(2)); return; }
    if (!pages[h]) h = 'home';
    closeTopic(); back = h; shown = h;
    view.scrollTop = 0;
    pages[h]();
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.r === h); });
  }
  function labelsLang() {
    document.querySelectorAll('#nav span').forEach(function (s) { s.textContent = plain(s.dataset.zh, s.dataset.en); });
    document.querySelectorAll('#langs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  }
  document.querySelectorAll('#langs button').forEach(function (b) { b.onclick = function () { lang = b.dataset.lang; store.set('lang', lang); labelsLang(); route(); }; });
  if (store.get('dark', false)) document.documentElement.classList.add('dark');
  $('#btnTheme').onclick = function () { store.set('dark', document.documentElement.classList.toggle('dark')); };
  window.addEventListener('hashchange', route);
  labelsLang(); route();
})();
