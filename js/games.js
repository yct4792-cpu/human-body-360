/* Play pages: organ puzzle, germ zapper, food path order. Also sound and confetti. */
(function () {
  var K = window.K, T = window.THREE;
  var actx;
  K.beep = function (kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = kind === 'win' ? [523, 659, 784, 1047] : kind === 'no' ? [220, 180] : kind === 'zap' ? [880] : [660, 990];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime + i * 0.09;
        o.type = kind === 'no' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.09, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
        o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + 0.17);
      });
    } catch (e) {}
  };
  K.party = function () {
    var box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 36; i++) { var s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = ['#e8476b', '#ffc21f', '#2f9e44', '#3b82f6', '#a855f7'][i % 5]; s.style.animationDelay = Math.random() * 0.35 + 's'; box.appendChild(s); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 1900);
  };

  var ORGANS = [['brain', '大脑', 'brain', [0, 2.41, 0.3]], ['lungs', '肺', 'lungs', [-0.28, 1.36, 0.2]], ['heart', '心脏', 'heart', [0.09, 1.08, 0.3]], ['liver', '肝', 'liver', [-0.25, 0.79, 0.28]], ['stomach', '胃', 'stomach', [0.24, 0.75, 0.28]], ['kidneys', '肾', 'kidneys', [-0.2, 0.5, 0.1]], ['small', '小肠', 'small intestine', [0.06, 0.34, 0.3]], ['bladder', '膀胱', 'bladder', [0, 0.02, 0.25]]];

  window.GAMES = function (view, api) {
    var lang = api.lang(), tx = api.tx, plain = api.plain;
    function menu() {
      api.stop();
      view.innerHTML = '<div class="page"><h1>' + tx('游戏乐园', 'Play') + '</h1><div class="games">' +
        [['puzzle', '🧩', '器官拼图', 'Organ puzzle', '把器官放回正确的位置', 'Put each organ where it belongs'], ['zap', '🦠', '白细胞大战', 'Germ zapper', '点病菌，别点红细胞', 'Tap germs, not red cells'], ['order', '🍙', '消化闯关', 'Food path', '按顺序送饭团回家', 'Send the food through in order']]
          .map(function (g) { return '<button type="button" class="game" data-g="' + g[0] + '"><i>' + g[1] + '</i><b>' + plain(g[2], g[3]) + '</b><small>' + plain(g[4], g[5]) + '</small></button>'; }).join('') + '</div></div>';
      view.querySelectorAll('.game').forEach(function (b) { b.onclick = function () { games[b.dataset.g](); }; });
    }
    function shell(title, inner) {
      view.innerHTML = '<div class="gamewrap"><div class="gbar"><button type="button" class="chip" id="gBack">‹ ' + plain('返回', 'Back') + '</button><b>' + title + '</b><span id="gScore"></span></div>' + inner + '</div>';
      view.querySelector('#gBack').onclick = menu;
    }
    var games = {
      puzzle: function () {
        shell(plain('器官拼图', 'Organ puzzle'), '<p class="ask" id="ask"></p><div class="stage grow" id="pz"></div>');
        var queue = ORGANS.slice().sort(function () { return Math.random() - 0.5; }), at = 0, miss = 0, parts;
        function ask() {
          var el = view.querySelector('#ask'); if (!el) return;
          if (at >= queue.length) { el.innerHTML = '🏆 ' + plain('全部放对了！错了 ' + miss + ' 次', 'All placed! Misses: ' + miss) + ' <button type="button" class="chip act" id="again">' + plain('再玩', 'Again') + '</button>'; el.querySelector('#again').onclick = games.puzzle; K.party(); K.beep('win'); return; }
          el.innerHTML = plain('点一点：<b>' + queue[at][1] + '</b> 在哪里？', 'Where is the <b>' + queue[at][2] + '</b>?') + (lang === 'bi' ? ' <small>' + queue[at][2] + '</small>' : '');
          view.querySelector('#gScore').textContent = at + ' / ' + queue.length;
        }
        api.viewer(view.querySelector('#pz'), function (g) {
          K.person(g, { ghost: 0.16, pose: 'a' });
          var all = K.group(g); parts = K.anat.organs(all);
          ORGANS.forEach(function (o) { parts[o[0]].visible = false; });
          ['eyes', 'eso', 'gall', 'pancreas', 'large'].forEach(function (n) { parts[n].visible = false; });
          ORGANS.forEach(function (o) { K.label(o[3], '？', '?'); K.labels[K.labels.length - 1].id = o[0]; });
          return { view: [0, 0.02, 3.6, 0, 1.22, 0], up: function () {} };
        }, {
          raw: true,
          tap: function (l) {
            if (at >= queue.length || l.done) return;
            if (l.id === queue[at][0]) { l.done = true; parts[l.id].visible = true; if (l.id === 'small') parts.large.visible = true; l.el.textContent = plain(queue[at][1], queue[at][2]); l.el.classList.add('ok'); K.beep('yes'); at++; ask(); }
            else { miss++; K.beep('no'); l.el.classList.add('no'); setTimeout(function () { l.el.classList.remove('no'); }, 500); }
          }
        });
        ask();
      },
      zap: function () {
        shell(plain('白细胞大战', 'Germ zapper'), '<p class="ask">' + plain('点病菌 +1，点到红细胞 −1', 'Germ +1, red cell −1') + '</p><canvas class="grow zapc" id="zc"></canvas>');
        var cv = view.querySelector('#zc'), c = cv.getContext('2d'), W = 0, H = 0, things = [], score = 0, left = 30, last = 0, hero = { x: 60, y: 60, tx: 60, ty: 60 }, over = false;
        function size() { W = cv.clientWidth || 360; H = cv.clientHeight || 420; var d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
        function spawn() { var germ = Math.random() < 0.68; things.push({ germ: germ, x: -30, y: 40 + Math.random() * (H - 80), v: 40 + Math.random() * 60 + (30 - left) * 2, r: germ ? 24 : 22, k: Math.random() * 6 }); }
        function face(x, y, r, mad) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.15, r * 0.2, 0, 7); c.arc(x + r * 0.3, y - r * 0.15, r * 0.2, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.12, r * 0.09, 0, 7); c.arc(x + r * 0.3, y - r * 0.12, r * 0.09, 0, 7); c.fill(); c.strokeStyle = '#3a1520'; c.lineWidth = 2; c.beginPath(); if (mad) c.arc(x, y + r * 0.5, r * 0.25, 3.5, 5.9); else c.arc(x, y + r * 0.15, r * 0.3, 0.4, 2.7); c.stroke(); }
        var spawnT = 0;
        function loop(now) {
          if (!cv.isConnected) return;
          var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
          if (cv.clientWidth !== W || cv.clientHeight !== H) size();
          if (!over) { left -= dt; spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = 0.55; } if (left <= 0) { over = true; left = 0; done(); } }
          c.fillStyle = '#ffd9d9'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2a9a9'; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16);
          things.forEach(function (o) {
            o.x += o.v * dt; var y = o.y + Math.sin(now / 400 + o.k) * 10; o.cy = y;
            if (o.germ) { c.strokeStyle = '#3f7d2c'; c.lineWidth = 5; for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283 + now / 900; c.beginPath(); c.moveTo(o.x, y); c.lineTo(o.x + Math.cos(a) * o.r * 1.35, y + Math.sin(a) * o.r * 1.35); c.stroke(); } c.fillStyle = '#6ab04c'; } else c.fillStyle = '#d92f3a';
            c.beginPath(); c.arc(o.x, y, o.r, 0, 7); c.fill(); face(o.x, y, o.r, o.germ);
          });
          things = things.filter(function (o) { return o.x < W + 40; });
          hero.x += (hero.tx - hero.x) * Math.min(1, dt * 9); hero.y += (hero.ty - hero.y) * Math.min(1, dt * 9);
          c.fillStyle = '#ffffff'; c.strokeStyle = '#9db7d9'; c.lineWidth = 2; c.beginPath(); for (var i = 0; i <= 24; i++) { var a = i / 24 * 6.283, r = 30 + Math.sin(a * 6 + now / 200) * 3; if (i) c.lineTo(hero.x + Math.cos(a) * r, hero.y + Math.sin(a) * r); else c.moveTo(hero.x + r, hero.y); } c.fill(); c.stroke(); face(hero.x, hero.y, 26, false);
          var s = view.querySelector('#gScore'); if (s) s.textContent = '⭐' + score + ' ⏱' + Math.ceil(left);
          requestAnimationFrame(loop);
        }
        cv.onpointerdown = function (e) {
          if (over) return;
          var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
          for (var i = things.length - 1; i >= 0; i--) { var o = things[i]; if (Math.hypot(o.x - x, o.cy - y) < o.r * 1.6) { hero.tx = o.x; hero.ty = o.cy; if (o.germ) { score++; K.beep('zap'); } else { score = Math.max(0, score - 1); K.beep('no'); } things.splice(i, 1); return; } }
        };
        function done() {
          K.beep('win'); K.party();
          var p = view.querySelector('.ask'); if (!p) return;
          p.innerHTML = (score >= 20 ? '🏆 ' : score >= 10 ? '🎉 ' : '💪 ') + plain('打败了 ' + score + ' 分！', 'Score ' + score + '!') + ' <button type="button" class="chip act" id="again">' + plain('再玩', 'Again') + '</button>';
          p.querySelector('#again').onclick = games.zap;
        }
        size(); requestAnimationFrame(loop);
      },
      order: function () {
        var path = [['👄', '嘴巴', 'Mouth'], ['📏', '食道', 'Food pipe'], ['🫙', '胃', 'Stomach'], ['🌀', '小肠', 'Small intestine'], ['🛤️', '大肠', 'Large intestine'], ['📦', '直肠', 'Rectum'], ['🚽', '厕所', 'Toilet']];
        shell(plain('消化闯关', 'Food path'), '<div class="page"><p class="ask">' + plain('饭团要按顺序走，先去哪里？', 'Where does the food go first, then next?') + '</p><div class="trail" id="trail">🍙</div><div class="opts" id="opts"></div></div>');
        var at = 0, miss = 0;
        view.querySelector('#opts').innerHTML = path.map(function (p, i) { return { p: p, i: i, r: Math.random() }; }).sort(function (a, b) { return a.r - b.r; }).map(function (o) { return '<button type="button" data-i="' + o.i + '">' + o.p[0] + ' ' + tx(o.p[1], o.p[2]) + '</button>'; }).join('');
        view.querySelectorAll('#opts button').forEach(function (b) {
          b.onclick = function () {
            if (+b.dataset.i !== at) { miss++; K.beep('no'); b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 500); return; }
            b.classList.add('ok'); b.disabled = true; at++; K.beep('yes');
            view.querySelector('#trail').textContent += ' → ' + path[at - 1][0];
            if (at === path.length) { view.querySelector('.ask').textContent = '🏆 ' + plain('送到啦！错了 ' + miss + ' 次', 'Delivered! Misses: ' + miss); K.party(); K.beep('win'); }
          };
        });
      }
    };
    menu();
  };
})();
