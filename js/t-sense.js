(function () {
var T = window.THREE, K = window.K;

/* draws a little house-and-arrow picture used by the eye panel */
function picture(c, x, y, w, h, flip, blur) {
  c.save(); c.translate(x + w / 2, y + h / 2); if (flip) c.scale(-1, -1);
  var n = blur ? 5 : 1;
  for (var i = 0; i < n; i++) {
    var dx = blur ? Math.cos(i * 1.26) * 4 : 0, dy = blur ? Math.sin(i * 1.26) * 4 : 0;
    c.globalAlpha = blur ? 0.3 : 1;
    c.fillStyle = '#bfe3ff'; if (!i) c.fillRect(-w / 2, -h / 2, w, h);
    c.fillStyle = '#6ab04c'; c.fillRect(-w / 2 + dx, h * 0.25 + dy, w, h * 0.25 - Math.abs(dy));
    c.fillStyle = '#e8a33d'; c.fillRect(-w * 0.2 + dx, -h * 0.05 + dy, w * 0.4, h * 0.32);
    c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(-w * 0.27 + dx, -h * 0.05 + dy); c.lineTo(dx, -h * 0.34 + dy); c.lineTo(w * 0.27 + dx, -h * 0.05 + dy); c.fill();
    c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(-w * 0.32 + dx, -h * 0.28 + dy, h * 0.11, 0, 7); c.fill();
  }
  c.restore();
}

K.topic({ id: 'eye', cat: 'sense', ic: '👁️', t: ['眼睛怎样看见', 'How the eye sees'],
s: [
['光进来', 'Light comes in', '太阳或灯的光照到东西上，反射进眼睛。先穿过透明的角膜。', 'Light from the sun or a lamp bounces off things into your eye, first through the clear cornea.'],
['瞳孔调节', 'The pupil adjusts', '虹膜控制瞳孔大小：亮时缩小，暗时放大。', 'The coloured iris changes the pupil: small in bright light, wide in the dark.'],
['晶状体聚焦', 'The lens focuses', '晶状体变厚或变薄，让光刚好聚在后面的视网膜上。图像是上下颠倒的！', 'The lens changes shape to focus light on the retina at the back. The picture lands upside down!'],
['感光细胞', 'Light sensors', '视网膜上的视杆细胞管暗光，视锥细胞管颜色，把光变成电信号。', 'Rod cells in the retina work in dim light and cone cells see colour, turning light into electrical signals.'],
['大脑把它转正', 'The brain sorts it out', '信号经视神经传到大脑后面的视觉区。大脑把两只眼的画面合起来，让你看到正的、立体的世界。', 'Signals run along the optic nerve to the back of the brain, which combines both eyes so you see an upright, 3D world.'],
['看不清怎么办', 'Blurry sight', '近视时光聚在视网膜前面，远处模糊。眼镜把焦点移回去。多到户外、让眼睛休息。', 'In short sight, light focuses in front of the retina so far things blur. Glasses move the focus back. Play outdoors and rest your eyes.']],
f: [['每只眼有个盲点，大脑会自动补上。', 'Each eye has a blind spot your brain quietly fills in.'], ['眨眼把泪水涂满眼睛，保持湿润干净。', 'Blinking spreads tears to keep eyes wet and clean.'], ['大部分人有三种视锥细胞；色盲是某种不一样。', 'Most people have three kinds of cone; colour blindness means one works differently.'], ['别直视太阳，会伤害视网膜。', 'Never look straight at the sun: it can damage the retina.']],
q: [['视网膜上的像是？', 'The picture on the retina is?', [['颠倒的', 'Upside down'], ['正的', 'Upright'], ['没有像', 'No picture']], 0], ['谁让瞳孔变大变小？', 'What changes the pupil size?', [['虹膜', 'Iris'], ['睫毛', 'Eyelashes'], ['鼻子', 'Nose']], 0]],
scene: function (g) {
  var eye = K.group(g, [0.2, 0, 0]);
  K.ball(eye, 1.8, '#f4f1ea', [0, 0, 0], { o: 0.2 });
  var cornea = K.ball(eye, 0.95, '#a9dcff', [-1.3, 0, 0], { o: 0.35 }, [0.75, 1, 1]);
  var iris = K.torus(eye, 0.55, 0.24, '#5b3a22', [-1.55, 0, 0]); iris.rotation.y = Math.PI / 2;
  var lens = K.ball(eye, 0.62, '#dff4ff', [-1.15, 0, 0], { o: 0.65 }, [0.5, 1, 1]);
  var retina = new T.Mesh(new T.SphereGeometry(1.74, 30, 20, Math.PI - 1.15, 2.3, 0.6, 1.95), K.m('#e8766a', { side: 1, o: 0.7 }));
  retina.rotation.y = 0; eye.add(retina); retina.rotation.y = Math.PI;
  var nerve = K.tube(eye, [[1.75, -0.2, 0], [2.6, -0.45, 0], [3.4, -0.3, -0.3]], 0.2, '#f2c200');
  var sig = K.flow(eye, nerve.curve, 6, '#fff27a', 0.13, { e: 1 });
  var obj = K.group(g, [-4, 0, 0]); K.arrow(obj, [0, -0.9, 0], [0, 0.9, 0], '#2f9e44', 0.09);
  var rays = [1, -1].map(function (k) { return K.group(g); });
  var rayPts = [[[-4, 0.9, 0], [-1.1, 0.35, 0], [1.93, -0.65, 0]], [[-4, -0.9, 0], [-1.1, -0.35, 0], [1.93, 0.65, 0]]];
  var beads = [];
  rayPts.forEach(function (a, i) { K.rod(rays[i], a[0], a[1], 0.025, '#f0a020'); K.rod(rays[i], a[1], a[2], 0.025, '#f0a020'); beads.push(K.flow(rays[i], new T.CatmullRomCurve3(a.map(function (q) { return K.V(q); }), false, 'catmullrom', 0), 6, '#ffc21f', 0.09, { e: 1 })); });
  var img = K.arrow(eye, [1.68, 0.65, 0], [1.68, -0.65, 0], '#2f9e44', 0.06);
  var rods = K.group(g);
  for (var i = 0; i < 28; i++) { var x = -2 + (i % 7) * 0.66, y = 0.9 - Math.floor(i / 7) * 0.62; if (i % 3) K.rod(rods, [x, y - 0.25, 0], [x + 0.35, y - 0.25, 0], 0.11, '#b8b3c9'); else { var cn = new T.Mesh(new T.ConeGeometry(0.2, 0.55, 14), K.m(['#e0393e', '#3fa34d', '#3b6fe0'][(i / 3) % 3], { e: 0.3 })); cn.rotation.z = -Math.PI / 2; cn.position.set(x + 0.15, y - 0.25, 0); rods.add(cn); } }
  var spark = K.flow(rods, [[-3.6, 0, 0.4], [0, 0.1, 0.4], [3.6, -0.2, 0.4]], 10, '#ffc21f', 0.09, { e: 1 });
  var brain = K.blob(g, 1.25, '#e9a0b0', 0.1, [2.6, 0.5, -1.2], null, [1.1, 0.85, 0.8]);
  var vis = K.ball(g, 0.5, '#ffd21f', [3.6, 0.4, -0.6], { e: 0.6 });
  var glasses = K.ball(g, 0.95, '#7fd0ff', [-2.45, 0, 0], { o: 0.45 }, [0.16, 1, 1]);
  K.label(cornea, '角膜', 'Cornea', [0]); K.label([-1.55, 0.8, 0], '虹膜和瞳孔', 'Iris and pupil', [1]);
  K.label(lens, '晶状体', 'Lens', [2, 5]); K.label([1.6, 1, 0.5], '视网膜', 'Retina', [2, 5]);
  K.label(obj, '看到的东西', 'The object', [0]); K.label([1.9, -0.9, 0], '倒立的像', 'Upside-down image', [2]);
  K.label([-1.2, 1.2, 0], '视锥细胞', 'Cone cell', [3]); K.label([0.9, -1.2, 0], '视杆细胞', 'Rod cell', [3]);
  K.label(nerve, '视神经', 'Optic nerve', [4]); K.label(vis, '视觉区', 'Vision area', [4]); K.label(glasses, '眼镜', 'Glasses', [5]);
  return { view: [0, 0.08, 11, -0.6, 0, 0], views: { 1: [-1.1, 0.05, 7, -1, 0, 0], 3: [0, 0.05, 9.5, 0, 0, 0], 4: [0.15, 0.2, 10, 1.2, 0, 0] },
    up: function (s, p, t) {
      eye.visible = s !== 3; rods.visible = s === 3; spark.run(t, 0.4);
      obj.visible = s === 0 || s === 2 || s === 5;
      rays.forEach(function (r, i) { r.visible = obj.visible; beads[i].run(t, 0.35); });
      var pup = s === 1 ? 0.5 + (Math.sin(t * 1.6) + 1) / 2 * 0.7 : 0.9; iris.scale.set(1, 1, 1); iris.geometry.dispose(); iris.geometry = new T.TorusGeometry(0.55, K.lerp(0.34, 0.1, (pup - 0.5) / 0.7), 12, 40);
      lens.scale.x = s === 2 ? 0.45 + Math.sin(t * 2) * 0.1 : 0.5;
      img.visible = s === 2; nerve.visible = s === 4 || s === 0; sig.visible = s === 4; sig.run(t, 0.7);
      brain.visible = vis.visible = s === 4; vis.scale.setScalar(1 + Math.sin(t * 5) * 0.12);
      glasses.visible = s === 5 && p > 0.5;
      if (s === 5) { var fx = p > 0.5 ? 1.93 : 0.9; rays.forEach(function (r, i) { var a = rayPts[i], end = p > 0.5 ? a[2] : [2.1, a[2][1] * 0.55, 0]; r.children[1].set(a[1], p > 0.5 ? end : [0.75, 0, 0]); r.children[2].visible = false; }); } else rays.forEach(function (r, i) { r.children[1].set(rayPts[i][1], rayPts[i][2]); r.children[2].visible = true; });
    },
    panel: function (c, w, h, s, p, t, lang) {
      var bw = w / 2 - 12;
      if (s === 1) { var r = 6 + (Math.sin(t * 1.6) + 1) / 2 * 13; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w / 2, h / 2, 62, 32, 0, 0, 7); c.fill(); c.fillStyle = '#6b4423'; c.beginPath(); c.arc(w / 2, h / 2, 26, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w / 2, h / 2, 25 - r, 0, 7); c.fill(); K.text(c, lang === 'en' ? (r < 12 ? 'Dark' : 'Bright') : (r < 12 ? '暗' : '亮'), w / 2, h - 6, 12); return; }
      var blur = s === 5 && p <= 0.5;
      picture(c, 6, 6, bw, h - 26, s === 2 || s === 3, blur); picture(c, w / 2 + 6, 6, bw, h - 26, false, blur);
      K.text(c, lang === 'en' ? 'On the retina' : '视网膜上', 6 + bw / 2, h - 6, 11);
      K.text(c, lang === 'en' ? 'What you see' : '你看到的', w / 2 + 6 + bw / 2, h - 6, 11);
    } };
} });

var actx;
K.topic({ id: 'ear', cat: 'sense', ic: '👂', t: ['声音怎样传到大脑', 'How sound reaches the brain'],
s: [
['声波出发', 'Sound waves', '东西振动，推动空气，形成声波。外耳像漏斗把它收进耳道。', 'Vibrating things push the air into sound waves. The outer ear funnels them into the ear canal.'],
['鼓膜振动', 'The eardrum shakes', '声波敲打鼓膜，鼓膜跟着振动。声音越大，振得越厉害。', 'The waves strike the eardrum and make it vibrate. Louder sounds shake it more.'],
['三块小骨放大', 'Three tiny bones', '锤骨、砧骨、镫骨接力把振动放大，传给内耳。', 'Hammer, anvil and stirrup pass the vibration on and boost it into the inner ear.'],
['耳蜗变电信号', 'The cochlea', '像蜗牛壳的耳蜗里充满液体，毛细胞随波摆动，把振动变成电信号。入口处听高音，深处听低音。', 'The snail-shaped cochlea is filled with fluid. Hair cells sway and turn movement into electrical signals: high notes near the start, low notes deep inside.'],
['大脑听懂', 'The brain understands', '听神经把信号送到大脑颞叶。大脑认出这是妈妈的声音、音乐还是汽车。', 'The hearing nerve carries signals to the temporal lobe, where your brain recognises mum\'s voice, music or a car.'],
['平衡和保护', 'Balance and care', '内耳的三个半规管帮你保持平衡，转圈后会晕。太大声会伤毛细胞，而且长不回来。', 'Three looped canals in the inner ear help you balance, which is why spinning makes you dizzy. Very loud sound damages hair cells for good.']],
f: [['人能听大约每秒20到20000次的振动。', 'People hear roughly 20 to 20,000 vibrations a second.'], ['两只耳朵帮你判断声音从哪边来。', 'Two ears help you tell where a sound comes from.'], ['镫骨是身体最小的骨头之一。', 'The stirrup is the smallest bone in your body.'], ['别往耳朵里塞东西。', 'Never push things into your ear.']],
q: [['什么把振动变成电信号？', 'What turns vibration into signals?', [['毛细胞', 'Hair cells'], ['指甲', 'Nails'], ['汗腺', 'Sweat glands']], 0], ['内耳还帮助？', 'The inner ear also helps with?', [['消化', 'Digestion'], ['平衡', 'Balance'], ['长高', 'Growing']], 1]],
scene: function (g) {
  var src = K.group(g, [-4.2, 0, 0]); K.cyl(src, 0.55, 0.55, 0.5, '#d8462f', [0, 0, 0]).rotation.z = Math.PI / 2;
  var waves = [0, 1, 2, 3, 4].map(function () { var r = K.torus(g, 0.7, 0.03, '#2f9df4', [0, 0, 0], { o: 0.8 }, undefined); r.rotation.y = Math.PI / 2; return r; });
  var pinna = K.torus(g, 0.95, 0.3, '#e8a67f', [-2.3, 0, -0.2]); pinna.rotation.y = 1.0; pinna.scale.y = 1.35;
  var canal = K.tube(g, [[-2.3, 0, 0], [-1.4, 0.05, 0], [-0.6, 0, 0]], 0.33, '#f0b9a0', { o: 0.4, side: 1 });
  var drum = K.cyl(g, 0.48, 0.48, 0.08, '#f3d9c0', [-0.55, 0, 0]); drum.rotation.z = Math.PI / 2;
  var bones = K.group(g);
  var b1 = K.rod(bones, [-0.5, 0, 0], [-0.15, 0.55, 0], 0.09, '#ece4cf'), b2 = K.rod(bones, [-0.15, 0.55, 0], [0.3, 0.3, 0], 0.11, '#ddd2b4'), b3 = K.rod(bones, [0.3, 0.3, 0], [0.65, 0.05, 0], 0.07, '#ece4cf');
  var sp = []; for (var i = 0; i <= 90; i++) { var a = i / 90 * Math.PI * 5.2, r = 0.85 * (1 - i / 108); sp.push([1.55 - Math.cos(a) * r, -0.15 + Math.sin(a) * r, i * 0.004]); }
  var coch = K.tube(g, sp, 0.17, '#b58ad6', { o: 0.72 });
  var fl = K.flow(g, coch.curve, 12, '#ffe04a', 0.08, { e: 1 });
  var canals = K.group(g, [1.1, 0.85, -0.1]); [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]].forEach(function (q) { var m = K.torus(canals, 0.48, 0.07, '#8fb4e8', [0, 0.1, 0]); m.rotation.set(q[0], q[1], q[2]); });
  var nerve = K.tube(g, [[1.7, -0.3, 0], [2.6, 0.1, 0], [3.1, 1, -0.2]], 0.14, '#f2c200');
  var sig = K.flow(g, nerve.curve, 6, '#fff27a', 0.12, { e: 1 });
  var brain = K.blob(g, 0.9, '#e9a0b0', 0.11, [3.4, 1.8, -0.5]);
  var hairs = K.group(g); var hs = [];
  for (var h = 0; h < 16; h++) { var hg = K.group(hairs, [-2.6 + h * 0.34, -1.2, 0]); K.ball(hg, 0.18, '#e0917f', [0, -0.2, 0]); [-0.08, 0, 0.08].forEach(function (dx) { K.rod(hg, [dx, 0, 0], [dx, 0.95 + dx * 2, 0], 0.025, '#7a4fa0'); }); hs.push(hg); }
  K.label(src, '鼓声', 'A drum', [0]); K.label([-2.3, 1.5, 0], '外耳', 'Outer ear', [0]); K.label(drum, '鼓膜', 'Eardrum', [1]);
  K.label([-0.2, 0.75, 0], '听小骨', 'Ear bones', [2]); K.label([1.5, -1.1, 0.4], '耳蜗', 'Cochlea', [3]); K.label(nerve, '听神经', 'Hearing nerve', [4]);
  K.label(brain, '大脑听觉区', 'Hearing area', [4]); K.label([1.1, 1.6, 0], '半规管', 'Balance canals', [5]); K.label([0, 0.1, 0.3], '毛细胞', 'Hair cells', [3]);
  return { view: [0.1, 0.1, 11.5, -0.2, 0.2, 0], views: { 1: [-0.3, 0.1, 7, -0.8, 0, 0], 2: [0.1, 0.1, 6, 0, 0.2, 0], 3: [0, 0.08, 9, 0, -0.2, 0], 4: [0.1, 0.1, 9, 1.8, 0.5, 0], 5: [0.3, 0.2, 7, 1.2, 0.4, 0] },
    up: function (s, p, t) {
      waves.forEach(function (w, i) { var u = (t * 0.5 + i / 5) % 1; w.visible = s <= 1; w.position.x = -3.8 + u * 3; w.scale.setScalar(1.25 - u * 0.65); });
      src.visible = s <= 1; src.scale.setScalar(1 + Math.sin(t * 16) * 0.05);
      var v = Math.sin(t * 18) * 0.05; drum.position.x = -0.55 + (s >= 1 && s <= 2 ? v : 0);
      bones.position.x = s === 2 ? v : 0; bones.rotation.z = s === 2 ? v : 0;
      coch.visible = !(s === 3 && p > 0.45);
      hairs.visible = s === 3 && p > 0.45; hs.forEach(function (h, i) { h.rotation.z = Math.sin(t * 5 - i * 0.5) * 0.3; });
      [pinna, canal, drum, bones, canals].forEach(function (m) { m.visible = !hairs.visible; });
      fl.visible = s === 3 && !hairs.visible; fl.run(t, 0.25);
      nerve.visible = !hairs.visible && s >= 3; sig.visible = s === 4; sig.run(t, 0.6); brain.visible = s === 4;
      canals.rotation.y = s === 5 ? t * 1.5 : 0;
    },
    panel: function (c, w, h, s, p, t, lang) {
      var f = s === 3 || s === 4 ? 3 : 2, amp = s >= 2 ? 26 : 16;
      c.strokeStyle = s >= 3 ? '#d69400' : '#2f9df4'; c.lineWidth = 2.5; c.beginPath();
      for (var x = 8; x < w - 8; x++) { var y = h / 2 - 6 + (s >= 3 ? (Math.sin(x * 0.09 * f - t * 6) > 0.85 ? -26 : 4) : Math.sin(x * 0.05 * f - t * 7) * amp); if (x === 8) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
      K.text(c, s >= 3 ? (lang === 'en' ? 'Nerve signals (spikes)' : '神经电信号') : (lang === 'en' ? 'Sound wave' : '声波'), w / 2, h - 6, 11);
    },
    tone: function () {
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); [262, 523, 1047].forEach(function (f, i) { var o = actx.createOscillator(), gn = actx.createGain(), at = actx.currentTime + i * 0.55; o.frequency.value = f; gn.gain.setValueAtTime(0.0001, at); gn.gain.exponentialRampToValueAtTime(0.12, at + 0.05); gn.gain.exponentialRampToValueAtTime(0.0001, at + 0.45); o.connect(gn); gn.connect(actx.destination); o.start(at); o.stop(at + 0.5); }); } catch (e) {}
    } };
} });

K.topic({ id: 'smell', cat: 'sense', ic: '👃', t: ['鼻子怎样闻到', 'How you smell'],
s: [
['气味分子飘来', 'Smell drifts in', '花和食物放出看不见的小分子，吸气时进入鼻子。', 'Flowers and food release tiny invisible molecules that you breathe in.'],
['落在嗅觉区', 'Reaching the roof', '鼻腔顶上有一小块嗅觉黏膜，分子溶在黏液里。', 'At the roof of the nose is a small smell patch where molecules dissolve in mucus.'],
['钥匙和锁', 'Lock and key', '大约400种嗅觉受体，不同气味打开不同组合，所以能分辨很多味道。', 'About 400 kinds of receptor respond in different combinations, letting you tell many smells apart.'],
['送到大脑', 'To the brain', '信号经嗅球直接连到管记忆和情绪的区域，所以一种味道能让你想起往事。', 'Signals pass through the olfactory bulb to areas for memory and feelings, so a smell can bring back a memory.']],
f: [['感冒鼻塞时，食物吃起来没什么味道。', 'With a blocked nose, food tastes bland.'], ['闻久了会习惯，叫嗅觉适应。', 'You stop noticing a smell after a while: your nose adapts.'], ['闻到烟味或煤气味要马上告诉大人。', 'Smoke or gas smell? Tell a grown-up at once.']],
q: [['气味是什么？', 'A smell is made of?', [['飘在空中的小分子', 'Tiny molecules in the air'], ['光', 'Light'], ['声音', 'Sound']], 0], ['嗅觉和哪个关系很近？', 'Smell links closely to?', [['记忆', 'Memory'], ['脚趾', 'Toes'], ['指甲', 'Nails']], 0]],
scene: function (g) {
  K.headSide(g);
  var flower = K.group(g, [3.6, 0, 0]); K.rod(flower, [0, -1.4, 0], [0, 0, 0], 0.07, '#3c8c3c'); K.ball(flower, 0.22, '#ffd21f'); for (var i = 0; i < 6; i++) K.ball(flower, 0.28, '#f06ca8', [Math.cos(i) * 0.4, Math.sin(i * 1.047) * 0.4, 0], null, [1, 1, 0.35]);
  var mol = K.flow(g, [[3.4, 0.1, 0], [2.4, 0.2, 0.2], [1.6, 0.3, 0.2], [0.9, 0.8, 0.2], [0.3, 1.0, 0.2]], 16, '#f06ca8', 0.09);
  var patch = K.box(g, 0.9, 0.14, 0.5, '#e9b94a', [0.25, 1.15, 0]);
  var bulb = K.ball(g, 0.3, '#f2c200', [0.35, 1.55, 0], null, [1.7, 0.7, 1]);
  var brain = K.blob(g, 1.05, '#e9a0b0', 0.11, [-0.7, 1.9, -0.3], { o: 0.75 }, [1.2, 0.8, 0.8]);
  var mem = K.ball(g, 0.28, '#7b5cd6', [-0.6, 1.5, 0.5], { e: 0.6 });
  var sig = K.flow(g, [[0.25, 1.2, 0.4], [0.35, 1.55, 0.45], [-0.6, 1.5, 0.6]], 6, '#fff27a', 0.1, { e: 1 });
  var locks = K.group(g);
  ['#e0565b', '#3fa34d', '#3b6fe0', '#e9a020'].forEach(function (c, i) { var x = -2.1 + i * 1.4; K.cyl(locks, 0.45, 0.45, 0.8, '#b9a7d6', [x, -0.8, 0]); K.cyl(locks, 0.22, 0.22, 0.12, c, [x, -0.34, 0]); K.rod(locks, [x, -1.2, 0], [x, -2.2, 0], 0.08, '#f2c200'); });
  var keys = ['#e0565b', '#3fa34d', '#3b6fe0', '#e9a020'].map(function (c, i) { return K.ball(locks, 0.21, c, [0, 0, 0], { e: 0.4 }); });
  K.label(flower, '花香', 'Flower smell', [0]); K.label(patch, '嗅觉黏膜', 'Smell patch', [1]); K.label(keys[0], '气味分子', 'Smell molecule', [2]);
  K.label([0, -1.4, 0.5], '受体细胞', 'Receptor cells', [2]); K.label(bulb, '嗅球', 'Olfactory bulb', [3]); K.label(mem, '记忆区', 'Memory area', [3]);
  var head = g.children.slice(0);
  return { view: [0, 0.05, 11, 0.6, 0.4, 0], views: { 1: [0, 0.05, 7, 0.4, 0.9, 0], 2: [0, 0.1, 9, 0, -0.6, 0], 3: [0.1, 0.1, 7.5, -0.2, 1.4, 0] },
    up: function (s, p, t) {
      g.children.forEach(function (m) { m.visible = s !== 2; }); locks.visible = s === 2;
      flower.visible = s === 0 || s === 1; mol.visible = s <= 1; mol.run(t, 0.25, 1, 0.12);
      bulb.visible = brain.visible = s === 3; mem.visible = sig.visible = s === 3; sig.run(t, 0.6);
      patch.scale.y = s === 1 ? 1 + Math.sin(t * 6) * 0.4 : 1;
      keys.forEach(function (k, i) { var x = -2.1 + i * 1.4, u = K.ease(p * 2.2 - i * 0.25); k.position.set(x + (1 - u) * Math.sin(t * 2 + i) * 0.5, K.lerp(1.8, -0.2, u), 0); });
    } };
} });

K.topic({ id: 'taste', cat: 'sense', ic: '👅', t: ['舌头怎样尝味', 'How you taste'],
s: [
['舌头上的小点', 'Bumps on the tongue', '舌头上的小突起里藏着味蕾。', 'The little bumps on your tongue hold your taste buds.'],
['五种基本味道', 'Five basic tastes', '甜、酸、咸、苦、鲜。整个舌头都能尝到各种味道，旧的“味道地图”是错的。', 'Sweet, sour, salty, bitter and savoury (umami). All parts of the tongue can taste them all; the old "tongue map" is wrong.'],
['味蕾工作', 'Inside a taste bud', '食物溶在口水里，进入味蕾的小孔，细胞发出信号。', 'Food dissolved in saliva enters a tiny pore, and cells in the bud send a signal.'],
['味道在大脑合成', 'Flavour in the brain', '大脑把味道、气味、温度和口感合起来，才是“好吃”。', 'Your brain blends taste with smell, temperature and texture to make flavour.']],
f: [['味蕾大约一两个星期就换新。', 'Taste bud cells are replaced every week or two.'], ['苦味能提醒我们可能有毒。', 'Bitterness can warn of something harmful.'], ['辣其实是痛觉和热觉，不是味道。', 'Spicy heat is a pain and heat feeling, not a taste.']],
q: [['有几种基本味道？', 'How many basic tastes?', [['3', '3'], ['5', '5'], ['100', '100']], 1], ['辣是味道吗？', 'Is spicy a taste?', [['是', 'Yes'], ['不是，是痛和热的感觉', 'No, it is a pain/heat feeling']], 1]],
scene: function (g) {
  var tongue = K.group(g);
  K.blob(tongue, 1.7, '#e0707c', 0.02, [0, 0, 0], null, [1.05, 0.3, 1.45]);
  var bumps = []; for (var i = 0; i < 60; i++) { var a = i * 2.39996, r = Math.sqrt((i + 0.5) / 60); bumps.push(K.ball(tongue, 0.1, '#f29ba6', [Math.cos(a) * r * 1.5, 0.52 * Math.sqrt(1 - r * r * 0.8), Math.sin(a) * r * 2.1])); }
  var tastes = [['甜', 'Sweet', '#f06ca8'], ['酸', 'Sour', '#c8d62b'], ['咸', 'Salty', '#4aa3d8'], ['苦', 'Bitter', '#6b4a2f'], ['鲜', 'Umami', '#e98a2b']].map(function (q, i) { var b = K.ball(g, 0.34, q[2], [0, 0, 0], { e: 0.3 }); K.label(b, q[0], q[1], [1]); return b; });
  var bud = K.group(g);
  K.lathe(bud, [[0.001, -1.8], [1.1, -1.4], [1.45, -0.2], [1.0, 1.1], [0.25, 1.6]], '#f3b0b8', null, { o: 0.3 });
  for (var k = 0; k < 7; k++) { var x = Math.sin(k * 0.9) * 0.7, z = Math.cos(k * 2) * 0.3; K.tube(bud, [[x, -1.3, z], [x * 1.2, -0.2, z], [x * 0.2, 1.5, 0]], 0.17, k % 2 ? '#d9606e' : '#c94f8a'); }
  var nerve = K.tube(bud, [[0, -1.5, 0], [0.3, -2.3, 0], [2, -2.6, 0]], 0.13, '#f2c200');
  var sig = K.flow(bud, nerve.curve, 6, '#fff27a', 0.12, { e: 1 });
  var food = K.flow(bud, [[-1.6, 2.8, 0], [-0.4, 2.2, 0], [0, 1.4, 0], [0, 0.6, 0.3]], 9, '#4aa3d8', 0.1);
  var brain = K.blob(g, 1.4, '#e9a0b0', 0.1, [0, 0.2, 0], null, [1.2, 0.85, 0.9]);
  var inputs = [['味道', 'Taste', '#f06ca8', [-3, -1.6, 0]], ['气味', 'Smell', '#3fa34d', [3, -1.4, 0]], ['温度和口感', 'Heat and feel', '#e98a2b', [0, -2.9, 0]]].map(function (q) { var f = K.flow(g, [q[3], [q[3][0] * 0.5, q[3][1] * 0.7, 0.8], [0, 0, 1]], 6, q[2], 0.16); K.label(q[3], q[0], q[1], [3]); return f; });
  K.label(bumps[0], '舌乳头', 'Papillae', [0]); K.label([0.9, 0.4, 0.8], '味蕾', 'Taste bud', [2]); K.label(nerve, '味觉神经', 'Taste nerve', [2]); K.label([0, 1.6, 0], '大脑', 'Brain', [3]);
  return { view: [0, 0.7, 10, 0, 0, 0], views: { 2: [0.2, 0.1, 9.5, 0, 0, 0], 3: [0, 0.05, 10, 0, -0.5, 0] },
    up: function (s, p, t) {
      tongue.visible = s <= 1; bud.visible = s === 2; brain.visible = s === 3;
      bumps.forEach(function (b, i) { b.scale.setScalar(s === 0 ? 1 + Math.max(0, Math.sin(t * 3 - i * 0.15)) * 0.35 : 1); });
      tastes.forEach(function (b, i) { b.visible = s === 1; var a = t * 0.35 + i * 1.256; b.position.set(Math.cos(a) * 2.3, 1.1, Math.sin(a) * 1.8); });
      sig.run(t, 0.7); food.run(t, 0.3);
      inputs.forEach(function (f) { f.visible = s === 3; f.run(t, 0.4); });
    } };
} });

K.topic({ id: 'touch', cat: 'sense', ic: '✋', t: ['触觉、痛和冷热', 'Touch, pain and temperature'],
s: [
['皮肤里的感应器', 'Sensors in skin', '皮肤里有不同的感受器：轻触、压力、振动、冷热和疼痛。', 'Skin holds different sensors for light touch, pressure, vibration, warmth, cold and pain.'],
['轻轻一碰', 'A gentle touch', '羽毛扫过时，靠近表面的感受器发出信号。指尖的感受器特别多。', 'A feather brushes past and sensors near the surface fire. Fingertips are packed with them.'],
['压和振动', 'Pressure and buzz', '较深处的感受器感到重压和振动。', 'Deeper sensors pick up firm pressure and vibration.'],
['好痛！', 'Ouch!', '针扎时痛觉神经报警。痛是在提醒你：快保护自己。', 'A prick sets off pain nerves. Pain is an alarm telling you to protect yourself.'],
['传到大脑', 'Up to the brain', '信号经脊髓上到大脑顶部的体感区。揉一揉能让痛轻一点。', 'Signals travel up the spinal cord to the touch area at the top of the brain. Rubbing a bump can ease the pain.']],
f: [['背上的两点比指尖难分辨。', 'Two close points are harder to tell apart on your back than on a fingertip.'], ['大脑自己没有痛觉感受器。', 'The brain itself has no pain sensors.'], ['手脚发麻常是因为压到神经。', 'Pins and needles often come from pressing on a nerve.']],
q: [['身体哪里触觉很灵敏？', 'Where is touch very sharp?', [['指尖', 'Fingertips'], ['头发尾', 'Hair ends'], ['指甲边', 'Nail edge']], 0], ['痛有什么用？', 'What is pain for?', [['警告危险', 'Warns of danger'], ['让你长高', 'Makes you grow']], 0]],
scene: function (g) {
  K.box(g, 5.4, 0.4, 2, '#e8a67f', [0, 0.6, -0.4]); K.box(g, 5.4, 2.2, 1.8, '#f2c4b0', [0, -0.7, -0.5], { o: 0.45 });
  var sens = [[-1.9, 0.15, '#3b6fe0'], [-0.4, -1.1, '#7b5cd6'], [1.0, 0.25, '#e0393e'], [2.0, -0.4, '#e98a2b']];
  var S = sens.map(function (q, i) { return i === 1 ? K.ball(g, 0.4, q[2], [q[0], q[1], 0.6], null, [1, 1.3, 1]) : K.ball(g, 0.24, q[2], [q[0], q[1], 0.6]); });
  var nerves = sens.map(function (q) { return K.tube(g, [[q[0], q[1], 0.6], [q[0] * 0.6, -1.7, 0.7], [0, -2.2, 0.7], [0, -3, 0.5]], 0.06, '#f2c200'); });
  var sigs = nerves.map(function (n) { return K.flow(g, n.curve, 5, '#fff27a', 0.11, { e: 1 }); });
  var feather = K.group(g); K.rod(feather, [0, 0, 0], [0.9, 1.4, 0], 0.03, '#888888'); K.ball(feather, 0.5, '#bfe3ff', [0.45, 0.7, 0], null, [0.35, 1.5, 0.15]).rotation.z = -0.57;
  var finger = K.rod(g, [0, 0, 0], [0, 1.6, 0], 0.4, '#e8b08a');
  var pin = K.group(g); K.rod(pin, [0, 0, 0], [0, 1.4, 0], 0.035, '#8a949e'); K.ball(pin, 0.18, '#e0393e', [0, 1.45, 0]);
  var cord = K.rod(g, [3.6, -2.6, 0], [3.6, 1.2, 0], 0.2, '#f2d36b'), brain = K.blob(g, 0.95, '#e9a0b0', 0.11, [3.6, 2.1, 0]);
  var up = K.flow(g, [[0, -2.8, 0.6], [2.2, -2.8, 0.6], [3.6, -2.2, 0.3], [3.6, 1.2, 0.3], [3.6, 2.6, 0.9]], 9, '#ffc21f', 0.12, { e: 1 });
  K.label(S[0], '轻触', 'Light touch', [0, 1]); K.label(S[1], '压力/振动', 'Pressure', [0, 2]); K.label(S[2], '疼痛', 'Pain', [0, 3]); K.label(S[3], '冷热', 'Warm / cold', [0]);
  K.label(brain, '体感区', 'Touch area', [4]); K.label(cord, '脊髓', 'Spinal cord', [4]);
  return { view: [0, 0.08, 10.5, 0, -0.3, 0], views: { 4: [0, 0.05, 11.5, 0.8, -0.1, 0] },
    up: function (s, p, t) {
      feather.visible = s === 1; feather.position.set(-1.9 + Math.sin(t * 2.5) * 0.8, 0.82, 0.6);
      finger.visible = s === 2; finger.position.set(-0.4, 1.2 - Math.abs(Math.sin(t * 3)) * 0.35, 0.3);
      pin.visible = s === 3; pin.position.set(1, K.lerp(2, 0.65, K.ease((t % 2) / 0.6)), 0.6);
      S.forEach(function (m, i) { var on = (s === 1 && i === 0) || (s === 2 && i === 1) || (s === 3 && i === 2); m.scale.setScalar(on ? 1.25 + Math.sin(t * 9) * 0.2 : 1); if (i === 1) m.scale.y *= 1.3; });
      sigs.forEach(function (f, i) { f.visible = (s === 1 && i === 0) || (s === 2 && i === 1) || (s === 3 && i === 2) || s === 4; f.run(t, 0.55); });
      cord.visible = brain.visible = up.visible = s === 4; up.run(t, 0.3);
    } };
} });
})();
