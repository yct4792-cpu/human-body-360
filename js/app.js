/* Human Body 360 – pages, 3D viewer and player */
(function () {
  var T = window.THREE, K = window.K, TOPICS = window.TOPICS;
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var store = { get: function (k, d) { try { var v = localStorage.getItem('hb360.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem('hb360.' + k, JSON.stringify(v)); } catch (e) {} } };
  var lang = store.get('lang', 'bi'), done = store.get('done', {});
  var CATS = [['journey', '🚀', '完整旅程', 'Full journeys'], ['nutri', '🥦', '营养、阳光和药', 'Food, sun and medicine'], ['grow', '🌱', '生长', 'Growing'], ['food', '🍽️', '吃喝消化', 'Eat and drink'], ['move', '🏃', '骨头和运动', 'Bones and moving'], ['blood', '❤️', '呼吸和血液', 'Breath and blood'], ['sense', '👁️', '五种感官', 'Senses'], ['brain', '🧠', '大脑', 'Brain'], ['sick', '🛡️', '生病和防御', 'Sickness and defence']];
  var ORDER = ['j_food', 'j_water', 'j_air', 'j_kick', 'n_sun', 'n_protein', 'n_vitamin', 'n_mineral', 'n_antibiotic', 'n_enzyme', 'n_map', 'hair', 'nail', 'skin', 'teeth', 'chew', 'digest', 'water', 'bones', 'muscle', 'run', 'kick', 'heal', 'breathe', 'heart', 'cut', 'eye', 'ear', 'smell', 'taste', 'touch', 'neuron', 'brain', 'reflex', 'sleep', 'germs', 'virus', 'flu', 'fever', 'immune', 'sneeze', 'tummy'];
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
      var el = document.createElement(opt.tap ? 'button' : 'span');
      if (opt.tap) el.type = 'button'; el.className = 'lab'; el.hidden = true;
      el.innerHTML = lang === 'bi' ? l.zh + '<small>' + l.en + '</small>' : plain(l.zh, l.en);
      if (opt.tap) el.onclick = function () { opt.tap(l); };
      layer.appendChild(el); l.el = el;
    });
    var panel = null, pc = null;
    if (S.panel) { panel = document.createElement('canvas'); panel.className = 'mini'; panel.width = 400; panel.height = 232; box.appendChild(panel); pc = panel.getContext('2d'); }
    var V = { box: box, scene: scene, S: S, stage: 0, p: 0, t: 0, dth: 0, dph: 0, zoom: 1, pan: 0, focus: null, raf: 0, spin: !!opt.spin };
    var MIN = opt.min || 0.3;
    var W = 1, H = 1;
    V.size = function () { W = box.clientWidth || 1; H = box.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
    window.addEventListener('resize', V.size); V.size();
    var pts = {}, pinch = 0, midY = null;
    box.onpointerdown = function (e) { if (e.target.closest('button')) return; pts[e.pointerId] = [e.clientX, e.clientY]; try { box.setPointerCapture(e.pointerId); } catch (x) {} };
    box.onpointerup = box.onpointercancel = function (e) { delete pts[e.pointerId]; pinch = 0; midY = null; };
    box.onpointermove = function (e) {
      var o = pts[e.pointerId]; if (!o) return;
      var ids = Object.keys(pts);
      if (ids.length === 1) { V.dth -= (e.clientX - o[0]) * 0.008; V.dph = Math.max(-1.2, Math.min(1.2, V.dph + (e.clientY - o[1]) * 0.006)); V.spin = false; }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) V.zoom = Math.max(MIN, Math.min(2.2, V.zoom * pinch / d)); pinch = d; var my = (a[1] + b[1]) / 2; if (midY != null) V.pan += (my - midY) * 0.004 * cur[2] * V.zoom / 4; midY = my; }
    };
    box.onwheel = function (e) { e.preventDefault(); V.zoom = Math.max(MIN, Math.min(2.2, V.zoom * (e.deltaY > 0 ? 1.08 : 0.92))); };
    var cur = (S.views && S.views[0] || S.view).slice(), last = 0, v3 = new T.Vector3();
    function frame(now) {
      V.raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      if (opt.tick) opt.tick(dt, V);
      V.t += dt * (opt.speed ? opt.speed() : 1);
      if (V.spin) V.dth += dt * 0.25;
      S.up(V.stage, V.p, V.t);
      var goal = S.cam ? S.cam(V.stage, V.p, V.t) : S.views && S.views[V.stage] || S.view, k = Math.min(1, dt * (S.cam ? 5 : 4));
      if (V.focus) goal = [goal[0], goal[1], goal[2] * V.focus[3], V.focus[0], V.focus[1], V.focus[2]];
      for (var i = 0; i < 6; i++) cur[i] += (goal[i] - cur[i]) * k;
      var th = cur[0] + V.dth, ph = Math.max(-1.4, Math.min(1.4, cur[1] + V.dph)), rr = cur[2] * V.zoom * Math.max(1, 1.05 / cam.aspect);
      cam.position.set(cur[3] + rr * Math.cos(ph) * Math.sin(th), cur[4] + V.pan + rr * Math.sin(ph), cur[5] + rr * Math.cos(ph) * Math.cos(th));
      cam.lookAt(cur[3], cur[4] + V.pan, cur[5]);
      scene.updateMatrixWorld();
      r.render(scene, cam);
      var placed = [], cols = [[], []], top = panel && !panel.hidden ? panel.offsetHeight + 14 : 4;
      if (top > 4) placed.push([8, 8, panel.offsetWidth, panel.offsetHeight]);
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
        if (opt.raw) { l.el.style.transform = 'translate(' + Math.round((v3.x + 1) / 2 * W - w / 2) + 'px,' + Math.round((1 - v3.y) / 2 * H - h / 2) + 'px)'; return; }
        var x = Math.max(2, Math.min(W - w - 2, (v3.x + 1) / 2 * W - w / 2)), y = Math.max(2, Math.min(H - h - 2, (1 - v3.y) / 2 * H - h - 6));
        for (var n = 0; n < 6; n++) { var hit = placed.find(function (q) { return x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]; }); if (!hit) break; y = hit[1] + hit[3] + 2; }
        placed.push([x, y, w, h]);
        l.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      });
      if (wires) cols.forEach(function (col, side) {
        col.sort(function (a, b) { return a.y - b.y; });
        var ys = [], step = 38, i;
        for (i = 0; i < col.length; i++) ys.push(Math.max(col[i].y - 17, i ? ys[i - 1] + step : side ? 4 : top));
        for (i = col.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], i === col.length - 1 ? H - step - 14 : ys[i + 1] - step);
        col.forEach(function (c, i) {
          var el = c.l.el, w = el.offsetWidth, x = side ? W - w - 6 : 6, y = Math.max(2, ys[i]);
          el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
          if (!c.l.line) { c.l.line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); wires.appendChild(c.l.line); }
          var ln = c.l.line; ln.style.display = ''; ln.setAttribute('x1', side ? x : x + w); ln.setAttribute('y1', y + 17); ln.setAttribute('x2', c.x); ln.setAttribute('y2', c.y);
        });
      });
      if (pc) { pc.clearRect(0, 0, 200, 116); panel.style.height = S.panelH ? 'auto' : ''; panel.height = (S.panelH || 116) * 2; pc.setTransform(2, 0, 0, 2, 0, 0); panel.hidden = S.panel(pc, 200, S.panelH || 116, V.stage, V.p, V.t, lang) === false; }
    }
    V.raf = requestAnimationFrame(frame);
    live = V;
    return V;
  }

  /* ---------- inside-the-body explorer ---------- */
  var PARTS = [ /* layer, anchor, zh, en, fact zh, fact en, topic */
    ['skin', [0, 2.6, 0.1], '头发', 'Hair', '每根头发从皮肤里的毛囊长出来。', 'Each hair grows from a follicle in the skin.', 'hair'],
    ['skin', [0.09, 2.23, 0.45], '眼睛', 'Eye', '眼睛把光变成电信号。', 'Eyes turn light into signals.', 'eye'],
    ['skin', [-0.28, 2.18, 0.05], '耳朵', 'Ear', '耳朵收集声音，也帮你平衡。', 'Ears collect sound and help you balance.', 'ear'],
    ['skin', [0, 2.11, 0.53], '鼻子', 'Nose', '鼻子能分辨很多种气味。', 'Your nose tells many smells apart.', 'smell'],
    ['skin', [0, 2.0, 0.48], '嘴巴', 'Mouth', '消化从嘴里开始。', 'Digestion begins in the mouth.', 'chew'],
    ['skin', [0.75, 1.28, 0.05], '皮肤', 'Skin', '皮肤是身体最大的器官。', 'Skin is your biggest organ.', 'skin'],
    ['skin', [1.36, 0.6, 0.6], '指甲', 'Nails', '指甲从根部的甲母质长出来。', 'Nails grow from the matrix at their root.', 'nail'],
    ['organs', [0, 2.48, 0.2], '大脑', 'Brain', '指挥全身，大约有860亿个神经元。', 'The control centre, with about 86 billion neurons.', 'brain'],
    ['organs', [-0.25, 1.38, 0.15], '肺', 'Lungs', '把氧气送进血液，把二氧化碳送出去。', 'They swap oxygen in and carbon dioxide out.', 'breathe'],
    ['organs', [0.08, 1.12, 0.25], '心脏', 'Heart', '一天大约跳十万下。', 'It beats about 100,000 times a day.', 'heart'],
    ['organs', [-0.24, 0.82, 0.24], '肝', 'Liver', '做胆汁、储存营养、清除有害物质。', 'Makes bile, stores food energy and clears harmful things.', 'digest'],
    ['organs', [0.22, 0.76, 0.24], '胃', 'Stomach', '用胃酸和搅拌把食物变成糊。', 'Acid and churning turn food into soup.', 'digest'],
    ['organs', [0.19, 0.64, -0.1], '肾', 'Kidneys', '过滤血液，做成尿。', 'They filter blood and make urine.', 'water'],
    ['organs', [0.12, 0.35, 0.24], '小肠', 'Small intestine', '好几米长，吸收营养。', 'Several metres long, it absorbs food.', 'j_food'],
    ['organs', [-0.29, 0.4, 0.14], '大肠', 'Large intestine', '收回水分，做成大便。', 'Takes back water and forms poo.', 'j_food'],
    ['organs', [0, 0.03, 0.18], '膀胱', 'Bladder', '像气球一样装尿。', 'A balloon that stores urine.', 'j_water'],
    ['bones', [0, 2.52, 0.2], '头骨', 'Skull', '保护大脑的硬头盔。', 'A hard helmet for the brain.', 'bones'],
    ['bones', [0.3, 1.3, 0.1], '肋骨', 'Ribs', '像笼子护住心和肺。', 'A cage around heart and lungs.', 'bones'],
    ['bones', [0, 0.65, -0.15], '脊柱', 'Spine', '一节节脊椎骨护住脊髓。', 'Stacked bones that guard the spinal cord.', 'bones'],
    ['bones', [0.25, 0.3, 0.0], '骨盆', 'Pelvis', '托住肚子里的器官。', 'A bowl that holds up your tummy.', 'bones'],
    ['bones', [0.42, -0.55, 0.08], '大腿骨', 'Thigh bone', '全身最长最结实的骨头。', 'The longest, strongest bone.', 'heal'],
    ['muscles', [0.2, 1.4, 0.3], '胸肌', 'Chest muscle', '帮你推东西、抱东西。', 'Helps you push and hug.', 'muscle'],
    ['muscles', [0.73, 1.35, 0.14], '二头肌', 'Biceps', '收缩时手臂弯起来。', 'Shortens to bend your arm.', 'muscle'],
    ['muscles', [0.07, 0.7, 0.28], '腹肌', 'Tummy muscles', '帮你坐起来、站稳。', 'Help you sit up and stay steady.', 'muscle'],
    ['muscles', [0.42, -0.45, 0.2], '股四头肌', 'Quadriceps', '伸直膝盖，踢球靠它。', 'Straightens the knee for kicking.', 'kick'],
    ['muscles', [0.57, -1.6, -0.16], '小腿肌', 'Calf', '踮脚和跑步用它。', 'Lifts your heel when you run.', 'run'],
    ['vessels', [0.09, 1.75, 0.12], '动脉', 'Artery', '把带氧的血送出去（红色）。', 'Carries fresh blood away from the heart (red).', 'heart'],
    ['vessels', [-0.1, 1.75, 0.12], '静脉', 'Vein', '把血送回心脏（蓝色只是示意）。', 'Brings blood back (blue only on the drawing).', 'j_air'],
    ['nerves', [0, 1.3, -0.14], '脊髓', 'Spinal cord', '大脑和身体之间的高速公路。', 'The highway between brain and body.', 'reflex'],
    ['nerves', [0.42, -0.6, -0.04], '神经', 'Nerves', '用电信号传消息。', 'They carry messages as electric signals.', 'j_kick']];
  var LAYERS = [['organs', '🫀', '器官', 'Organs'], ['bones', '🦴', '骨骼', 'Bones'], ['muscles', '💪', '肌肉', 'Muscles'], ['vessels', '🩸', '血管', 'Blood'], ['nerves', '⚡', '神经', 'Nerves']];
  var layers = { organs: false, bones: false, muscles: false, vessels: false, nerves: false }, skin = 100;
  function explorer(g, labelled) {
    var solid = K.person(g, { pose: 'a' }), ghost = K.person(g, { ghost: 0.3, pose: 'a' });
    var groups = {}, built = K.labels;
    function make(n) {
      if (!groups[n]) { var h = K.group(g); if (n === 'organs') K.anat.organs(h); else K.anat[n === 'bones' ? 'skeleton' : n](h); groups[n] = h; }
      return groups[n];
    }
    if (labelled) PARTS.forEach(function (q) { K.label(q[1], q[2], q[3]); var l = built[built.length - 1]; l.part = q; });
    return {
      view: [0, 0.03, 8.4, 0, 0, 0],
      up: function () {
        var live_ = live, z = live_ ? live_.zoom : 1, any = false;
        for (var n in layers) { if (layers[n]) { make(n).visible = true; any = true; } else if (groups[n]) groups[n].visible = false; }
        /* the closer you look, the more the skin clears */
        var eff = skin * Math.max(0, Math.min(1, (z - 0.25) / 0.5));
        if (eff < 90 && !any && z < 0.75) { make('organs').visible = true; any = 'auto'; }
        solid.root.visible = eff >= 90; ghost.root.visible = eff < 90 && eff > 2; ghost.mat.opacity = 0.05 + eff / 100 * 0.45;
        built.forEach(function (l) { if (l.part) l.stages = (l.part[0] === 'skin' ? eff >= 90 : layers[l.part[0]] || (any === 'auto' && l.part[0] === 'organs')) ? null : []; });
      }
    };
  }
  function bodyPage() {
    view.innerHTML = '<div class="bodymap"><div class="layers" role="group" aria-label="图层 Layers">' + LAYERS.map(function (l) { return '<button type="button" data-l="' + l[0] + '" aria-pressed="' + layers[l[0]] + '">' + l[1] + '<span>' + plain(l[2], l[3]) + '</span></button>'; }).join('') +
      '</div><label class="skinbar">' + plain('皮肤', 'Skin') + ' <input type="range" id="skin" min="0" max="100" value="' + skin + '"></label><div class="stage" id="map"></div>' +
      '<div class="zoom low"><button type="button" id="mIn" aria-label="放大 Zoom in">＋</button><button type="button" id="mOut" aria-label="缩小 Zoom out">－</button><button type="button" id="mUp" aria-label="向上 Up">↑</button><button type="button" id="mDn" aria-label="向下 Down">↓</button><button type="button" id="mHome" aria-label="全身 Whole body">⟲</button></div>' +
      '<div class="info" id="info" hidden></div><p class="hint" id="hint">' + plain('点名字放大看 · 拖动旋转 · 双指缩放', 'Tap a name to zoom in · drag to turn · pinch to zoom') + '</p></div>';
    var V = viewer($('#map'), function (g) { return explorer(g, true); }, { columns: true, min: 0.12, tap: function (l) {
      var q = l.part; V.focus = [q[1][0], q[1][1], q[1][2], q[0] === 'skin' ? 0.3 : 0.27]; V.zoom = 1; V.pan = 0; K.beep('yes');
      var box = $('#info'); box.hidden = false; $('#hint').hidden = true;
      box.innerHTML = '<button type="button" class="x" aria-label="关闭 Close">✕</button><b>' + tx(q[2], q[3]) + '</b><p>' + tx(q[4], q[5]) + '</p><a class="chip act" href="#t-' + q[6] + '">' + plain('看它怎样工作', 'See how it works') + ' ›</a>' + inside(q[6]);
      box.querySelector('.x').onclick = home;
    } });
    function home() { if (V) { V.focus = null; V.zoom = 1; V.pan = 0; V.dth = 0; V.dph = 0; } $('#info').hidden = true; }
    view.querySelectorAll('.layers button').forEach(function (b) {
      b.onclick = function () {
        var n = b.dataset.l; layers[n] = !layers[n]; b.setAttribute('aria-pressed', layers[n]);
        if (layers[n] && skin > 60) { skin = 18; $('#skin').value = skin; }
        if (!Object.keys(layers).some(function (k) { return layers[k]; })) { skin = 100; $('#skin').value = 100; }
      };
    });
    $('#skin').oninput = function () { skin = +this.value; };
    $('#mIn').onclick = function () { if (V) V.zoom = Math.max(0.12, V.zoom * 0.75); };
    $('#mOut').onclick = function () { if (V) V.zoom = Math.min(2.2, V.zoom * 1.3); };
    $('#mUp').onclick = function () { if (V) V.pan += 0.3 * Math.max(0.3, V.zoom); };
    $('#mDn').onclick = function () { if (V) V.pan -= 0.3 * Math.max(0.3, V.zoom); };
    $('#mHome').onclick = home;
  }

  /* ---------- pages ---------- */
  var view = $('#view');
  var INSIDE = { heart: 'heart', breathe: 'lungs', j_air: 'lungs', digest: 'gut', j_food: 'gut', n_protein: 'gut', neuron: 'brain', brain: 'brain' };
  function inside(id) { var w = K.dive.byId[INSIDE[id]]; return w ? ' <a class="chip" href="#in-' + w.id + '">🚀 ' + plain('走进去看看', 'Go inside') + '</a>' : ''; }
  function card(t) {
    return '<a class="card" href="#t-' + t.id + '"><span class="thumb c-' + t.cat + '" data-thumb="' + t.id + '"><i>' + t.ic + '</i></span><b>' + plain(t.t[0], t.t[1]) + '</b>' + (lang === 'bi' ? '<small>' + t.t[1] + '</small>' : '') + (done[t.id] ? '<em>⭐</em>' : '') + '</a>';
  }
  function grid(cat) { return '<div class="grid">' + TOPICS.filter(function (t) { return t.cat === cat; }).map(card).join('') + '</div>'; }

  function dives() {
    return '<h2 class="sec">🚀 ' + tx('走进身体里面', 'Go inside the body') + '</h2><p class="muted small">' + plain('可以走、可以飘、可以摸，戴上耳机更好听。', 'Walk, float and touch. Turn the sound on.') + '</p><div class="dives">' + K.dive.worlds.map(function (w) {
      return '<a class="dive-card dc-' + w.id + '" href="#in-' + w.id + '"><i>' + w.ic + '</i><b>' + plain(w.t[0], w.t[1]) + '</b><small>' + plain(w.blurb[0], w.blurb[1]) + '</small></a>';
    }).join('') + '</div>';
  }
  var pages = {
    home: function () {
      var n = Object.keys(done).filter(function (k) { return byId[k]; }).length;
      view.innerHTML = '<div class="page"><div class="hero"><div class="stage" id="hero"></div><div class="herotxt"><h1>' + tx('人体 360', 'Human Body 360') + '</h1><p>' + tx('走进身体，看看里面怎样运作！', 'Step inside and see how your body works!') + '</p><p class="big"><a class="chip act" href="#in-heart">❤️ ' + plain('走进心脏', 'Enter the heart') + '</a> <a class="chip" href="#body">🔍 ' + plain('透视身体', 'Look inside') + '</a> <a class="chip" href="#t-n_map">🥦 ' + plain('营养帮哪里', 'Food helpers') + '</a> <a class="chip" href="#t-j_food">🍙 ' + plain('饭团旅行', 'Food journey') + '</a> <a class="chip" href="#games">🎮 ' + plain('玩游戏', 'Play') + '</a></p></div></div>' +
        '<p class="muted">⭐ ' + n + ' / ' + TOPICS.length + ' ' + plain('个主题看完了', 'topics finished') + '</p>' + dives() +
        CATS.map(function (c) { return '<h2 class="sec">' + c[1] + ' ' + tx(c[2], c[3]) + '</h2>' + grid(c[0]); }).join('') + '</div>';
      viewer($('#hero'), function (g) { var p = K.person(g, {}); K.gait(p, 0, 1, 0, 0, 0); return { view: [0.25, 0.04, 8, 0, 0, 0], up: function (s, q, t) { p.shR.rotation.z = Math.max(0, Math.sin(t * 0.7)) * 2.3; p.elR.rotation.z = p.shR.rotation.z > 1.5 ? Math.sin(t * 7) * 0.4 : 0; p.body.rotation.y = Math.sin(t * 0.5) * 0.08; } }; }, {});
      thumbs();
    },
    body: bodyPage,
    games: function () { window.GAMES(view, { lang: function () { return lang; }, tx: tx, plain: plain, viewer: viewer, stop: stopViewer }); },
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
        question($('#qz'), it.q, function (ok) { if (ok) score++; K.beep(ok ? 'yes' : 'no'); $('#nx').hidden = false; });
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
        if (ok) K.party();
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
    S.up(0, 0.6, 1.3);
    var v = S.cam ? S.cam(0, 0.6, 1.3) : S.views && S.views[0] || S.view, cam = new T.PerspectiveCamera(40, 320 / 220, 0.1, 100), rr = v[2] * 0.82;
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
    if (live) { live.stage = P.stage; live.p = 0; live.dth = 0; live.dph = 0; live.zoom = 1; live.pan = 0; live.focus = null; }
    if (P.stage === t.s.length - 1) { if (!done[t.id]) { K.party(); K.beep('win'); } done[t.id] = 1; store.set('done', done); }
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
      '<p>' + inside(t.id) + '</p><p><a class="chip act" href="#t-' + nx.id + '">' + plain('下一个主题：', 'Next topic: ') + nx.ic + ' ' + plain(nx.t[0], nx.t[1]) + ' ›</a></p>' +
      '<p class="muted small">' + plain('这是给小朋友的简化示意图，不按真实比例，不能代替医生。身体不舒服要告诉大人。', 'A simplified picture for children, not to scale and not medical advice. Tell a grown-up if you feel unwell.') + '</p>';
    t.q.forEach(function (q, i) { question($('#tq' + i), q); });
    $('.dinfo').scrollTop = 0;
    var SV = viewer($('#sStage'), t.scene, {
      min: 0.15,
      tap: function (l) {
        if (SV.focus && SV.focusOn === l) { SV.focus = null; SV.focusOn = null; return; }
        var p = l.target.isObject3D ? l.target.getWorldPosition(new T.Vector3()) : K.V(l.target);
        SV.focus = [p.x, p.y, p.z, 0.55]; SV.focusOn = l; SV.zoom = 1; K.beep('yes');
      },
      speed: function () { return P.playing ? P.speed : 0; },
      tick: function (dt, V) {
        if (!P) return;
        if (P.playing) P.el += dt * P.speed;
        V.p = Math.min(1, P.el / (P.topic.cat === 'journey' ? 8.5 : 6)); V.stage = P.stage;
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
  $('#zIn').onclick = function () { if (live) live.zoom = Math.max(0.15, live.zoom * 0.75); };
  $('#zOut').onclick = function () { if (live) live.zoom = Math.min(2.2, live.zoom * 1.18); };
  if (!window.speechSynthesis) $('#sSound').hidden = true;

  /* ---------- routing, language, theme ---------- */
  var back = 'home', shown = null;
  function route() {
    var h = location.hash.slice(1) || 'home';
    if (h.indexOf('in-') === 0 && K.dive.byId[h.slice(3)]) {
      if (!shown) { shown = 'home'; }
      closeTopic(); stopViewer(); hush(); view.innerHTML = '';
      K.dive.open(h.slice(3), { lang: function () { return lang; }, tx: tx, plain: plain, exit: function () { location.hash = shown || 'home'; } });
      return;
    }
    K.dive.close();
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
