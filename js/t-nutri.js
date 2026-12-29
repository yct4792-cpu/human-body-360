/* Sunshine, protein, vitamins, minerals, antibiotics and enzymes: body paths plus microscope close-ups */
(function () {
var T = window.THREE, K = window.K, A = K.anat, kit = K.kit;
var J = window.MESH.joints;

/* ---------- little models ---------- */
/* an enzyme with a face and a mouth that snips, facing +x */
function enzyme(g, color, r) {
  var e = K.group(g);
  function half(up) {
    var h = K.group(e);
    var m = new T.Mesh(new T.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), K.m(color, { side: 1 }));
    if (!up) m.rotation.x = Math.PI;
    h.add(m);
    var lid = new T.Mesh(new T.CircleGeometry(r, 28), K.m('#5a2f3a', { side: 1 })); lid.rotation.x = Math.PI / 2; h.add(lid);
    return h;
  }
  var top = half(true), bot = half(false);
  [-1, 1].forEach(function (k) { K.ball(top, r * 0.17, '#ffffff', [r * 0.45, r * 0.55, r * 0.6 * k]); K.ball(top, r * 0.08, '#111111', [r * 0.6, r * 0.57, r * 0.65 * k]); });
  e.chomp = function (t) { var a = Math.abs(Math.sin(t * 5)) * 0.55; top.rotation.z = a; bot.rotation.z = -a; };
  e.chomp(0.3);
  return e;
}
/* a chain of beads that can be snipped into pieces */
function chain(g, n, colors, r) {
  var c = K.group(g); c.beads = [];
  for (var i = 0; i < n; i++) c.beads.push(K.ball(c, r, colors[i % colors.length], [0, 0, 0]));
  c.lay = function (piece, gap, amp, t, width) {
    var w = width || n * r * 1.85, groups = Math.ceil(n / piece), step = w / n;
    c.beads.forEach(function (b, i) {
      var q = Math.floor(i / piece);
      b.position.set(-w / 2 + i * step + (q - (groups - 1) / 2) * gap, Math.sin(i * 0.9 + t * 1.5) * amp + (piece < n ? Math.sin(q * 2.4 + t) * gap * 0.8 : 0), Math.cos(i * 0.7) * amp * 0.5);
    });
  };
  c.ball = function (rad, t) { c.beads.forEach(function (b, i) { var y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.4 + t * 0.4; b.position.set(Math.cos(a) * q * rad, y * rad, Math.sin(a) * q * rad); }); };
  return c;
}
function food(g, type, pos, s) {
  var f = K.group(g, pos);
  if (type === 'egg') { K.ball(f, 0.3, '#fffaf0', null, null, [1, 0.45, 1]); K.ball(f, 0.13, '#ffb000', [0, 0.1, 0]); }
  else if (type === 'fish') { K.ball(f, 0.28, '#7fa9c4', null, null, [1.5, 0.7, 0.5]); var tail = new T.Mesh(new T.ConeGeometry(0.2, 0.3, 4), K.m('#6c93ad')); tail.position.x = -0.5; tail.rotation.z = -Math.PI / 2; f.add(tail); K.ball(f, 0.04, '#111111', [0.25, 0.05, 0.14]); }
  else if (type === 'milk') { K.box(f, 0.34, 0.5, 0.3, '#ffffff'); K.box(f, 0.35, 0.18, 0.31, '#3b82c4', [0, -0.05, 0]); K.box(f, 0.24, 0.14, 0.24, '#e8eef5', [0, 0.3, 0]); }
  else if (type === 'carrot') { var c = new T.Mesh(new T.ConeGeometry(0.15, 0.62, 16), K.m('#f07f20')); c.rotation.z = Math.PI; f.add(c); K.ball(f, 0.11, '#3fa34d', [0, 0.37, 0], null, [1, 1.3, 1]); }
  else if (type === 'orange') { K.ball(f, 0.27, '#ff9d1e'); K.ball(f, 0.07, '#3fa34d', [0.05, 0.28, 0], null, [1.4, 0.5, 1]); }
  else if (type === 'greens') { for (var i = 0; i < 6; i++) K.ball(f, 0.19, i % 2 ? '#2f8f3e' : '#47a84b', [Math.cos(i) * 0.18, Math.sin(i * 2) * 0.12, Math.sin(i) * 0.12], null, [1, 0.7, 0.6]); }
  else if (type === 'beans') { for (var b = 0; b < 7; b++) K.ball(f, 0.11, '#a0522d', [Math.cos(b * 0.9) * 0.2, Math.sin(b * 1.7) * 0.14, Math.sin(b * 0.9) * 0.1], null, [1.5, 1, 1]); }
  else if (type === 'meat') { K.ball(f, 0.26, '#b5563c', null, null, [1.3, 0.75, 0.8]); K.rod(f, [0.2, 0, 0], [0.55, 0.1, 0], 0.05, '#f1ead8'); }
  else if (type === 'nuts') { for (var n = 0; n < 4; n++) K.ball(f, 0.14, '#c9945a', [(n - 1.5) * 0.18, (n % 2) * 0.14, 0], null, [0.8, 1.2, 0.7]); }
  else if (type === 'salt') { K.cyl(f, 0.16, 0.2, 0.42, '#f4f6f8'); K.cyl(f, 0.17, 0.17, 0.08, '#8a949e', [0, 0.25, 0]); }
  if (s) f.scale.setScalar(s);
  return f;
}
function sunModel(g, pos, r) {
  var s = K.group(g, pos); K.ball(s, r, '#ffc21f', null, { e: 0.9 });
  for (var i = 0; i < 10; i++) { var a = i / 10 * 6.283; K.rod(s, [Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, 0], [Math.cos(a) * r * 1.75, Math.sin(a) * r * 1.75, 0], r * 0.08, '#ffb000'); }
  return s;
}
function villi(g, y) {
  var v = K.group(g), list = [];
  K.box(v, 7, 0.5, 1.6, '#e9868c', [0, y - 0.25, -0.2]);
  for (var i = 0; i < 9; i++) { var f = K.group(v, [-3 + i * 0.75, y, (i % 2) * 0.3 - 0.2]); K.rod(f, [0, 0, 0], [0, 1.1 + (i % 3) * 0.15, 0], 0.22, '#f2a0a4', { o: 0.8 }); K.rod(f, [0, 0, 0], [0, 0.9, 0], 0.05, '#c23030'); list.push(f); }
  v.sway = function (t) { list.forEach(function (f, i) { f.rotation.z = Math.sin(t * 1.6 + i) * 0.1; }); };
  return v;
}
/* camera presets on the body */
var SHOT = {
  whole: [0.15, 0.05, 8.6, 0, 0.1, 0], head: [0.5, 0.05, 2.3, 0, 2.1, 0.2], neck: [0.2, 0.05, 2, 0, 1.8, 0.1], chest: [0, 0.05, 3, 0, 1.15, 0.05],
  tummy: [0, 0.05, 2.9, 0, 0.6, 0.05], liver: [-0.15, 0.05, 2.2, -0.08, 0.78, 0.05], kidney: [0.55, 0.05, 2.3, 0.08, 0.66, 0], legs: [0.2, 0.05, 5, 0, -0.9, 0], arm: [-0.5, 0.15, 3.4, -0.75, 1.15, 0]
};
var CLOSE = [0, 0.05, 9.8, 0, 0, 0];
/* body + organs with chosen see-through amounts; extra organs hidden */
function body(g, show, fade) {
  var I = kit.inside(g);
  Object.keys(I.O).forEach(function (n) { I.O[n].visible = show.indexOf(n) >= 0; if (I.O[n].visible) K.fade(I.O[n], fade && fade[n] != null ? fade[n] : 0.6); });
  return I;
}
/* caption naming the enzyme or helper at work */
function caption(list) {
  return function (c, w, h, s, p, t, lang) {
    var q = list[s]; if (!q) return false;
    if (lang === 'bi') { K.text(c, q[0], w / 2, 18, 14); K.text(c, q[1], w / 2, 35, 11, '#6b5d67'); }
    else K.text(c, q[lang === 'en' ? 1 : 0], w / 2, 27, lang === 'en' ? 12 : 15);
  };
}
function mover(g, color, r, paths) {
  var me = kit.buddy(g, color, r), list = paths.map(function (a) { return a ? K.curve(a) : null; }), trail = [], pos = new T.Vector3();
  for (var i = 0; i < 9; i++) trail.push(K.ball(g, r * 0.3, color, [0, 0, 0], { e: 0.7 }));
  return {
    me: me, pos: pos,
    run: function (s, p, t) {
      var c = list[s]; me.visible = !!c; trail.forEach(function (d) { d.visible = !!c; });
      if (!c) return;
      c.getPointAt(K.ease(p), pos); me.position.copy(pos); me.position.z += 0.05;
      trail.forEach(function (d, i) { c.getPointAt((t * 0.25 + i / 9) % 1, d.position); d.position.z += 0.03; });
    }
  };
}
var ARM = [J['r-elbow'][0] - 0.05, J['r-elbow'][1] + 0.02, 0.14], SH = [J['r-shoulder'][0], J['r-shoulder'][1] - 0.05, 0.08];
var HEARTP = [0.05, 1.14, 0.18], LIVERP = [-0.16, 0.8, 0.22], KIDP = [0.19, 0.69, -0.06];

/* ---------- sunshine ---------- */
K.topic({ id: 'n_sun', cat: 'nutri', ic: '☀️', t: ['阳光进身体以后', 'What sunshine does in your body'],
s: [
['阳光照到皮肤', 'Sun meets skin', '阳光里有一种看不见的紫外线B。它照到露出来的皮肤上，维生素D的制造就开始了。', 'Sunlight carries invisible UVB rays. When they reach bare skin, vitamin D production begins.'],
['皮肤里变身', 'Changed inside the skin', '皮肤里有一种胆固醇原料（7-脱氢胆固醇）。紫外线把它变成维生素D3的前身，身体的温度再把它变成维生素D3。', 'Skin holds a raw material called 7-dehydrocholesterol. UVB turns it into previtamin D3, and body warmth turns that into vitamin D3.'],
['肝脏加工第一次', 'First stop: the liver', '血液把它带到肝脏。肝里的25-羟化酶给它装上第一个“开关”，变成25-羟维生素D，这是储存的形式。', 'Blood carries it to the liver, where a 25-hydroxylase enzyme adds the first "switch", making the storage form, calcidiol.'],
['肾脏激活', 'Second stop: the kidneys', '肾里的1α-羟化酶装上第二个开关，变成活性维生素D（骨化三醇），现在它能工作了。', 'In the kidneys a 1-alpha-hydroxylase enzyme adds the second switch, making calcitriol, the active form that does the work.'],
['帮小肠吸收钙', 'Opens the calcium gates', '活性维生素D让小肠壁多开“钙的门”，把食物里的钙吸进血液。', 'Active vitamin D helps the gut lining take in much more of the calcium in your food.'],
['骨头牙齿变结实', 'Strong bones and teeth', '钙和磷沉积到骨头和牙齿上。缺维生素D太久，小朋友的骨头会变软变弯（佝偻病）。它也帮肌肉、神经和免疫力。', 'Calcium and phosphate build bones and teeth. Too little vitamin D for a long time can make children\'s bones soft and bent (rickets). It also helps muscles, nerves and defences.'],
['早晨的光调生物钟', 'Morning light sets your clock', '眼睛看到早晨的亮光，告诉大脑里的“时钟”：天亮了！褪黑素减少，你变清醒，晚上也更容易按时困。千万别直接看太阳。', 'Morning brightness tells the body clock in your brain that day has started. Melatonin drops, you wake up, and sleep comes more easily at night. Never look at the sun.'],
['晒太阳要聪明', 'Be sun smart', '阳光会晒伤皮肤。在外面久了要戴帽子、涂防晒、找阴凉。隔着玻璃晒，做不出维生素D。食物也能补：鱼、蛋黄、强化牛奶。', 'Sun can burn and damage skin. Outdoors for long, use a hat, sunscreen and shade. Sun through a window makes no vitamin D. Fish, egg yolk and fortified milk help too.']],
f: [['皮肤颜色深、阴天多，做出的维生素D会少一些。', 'Darker skin and cloudy skies mean less vitamin D is made.'], ['晒太阳不会让维生素D过量，但补充剂吃太多会。', 'Sunshine cannot give you too much vitamin D, but too many supplement pills can.'], ['要不要吃维生素D补充剂，问医生或药剂师。', 'Ask a doctor or pharmacist before taking a vitamin D supplement.']],
q: [['维生素D在哪里做第二次加工变成活性的？', 'Where is vitamin D made active?', [['肾脏', 'Kidneys'], ['胃', 'Stomach'], ['肺', 'Lungs']], 0], ['维生素D帮助吸收什么？', 'Vitamin D helps you absorb?', [['钙', 'Calcium'], ['空气', 'Air']], 0]],
scene: function (g) {
  var I = body(g, ['liver', 'kidneys', 'small', 'large', 'brain', 'eyes'], { liver: 0.7, kidneys: 0.75, small: 0.35, large: 0.2, brain: 0.5, eyes: 1 });
  var sun = sunModel(I.all, [-1.35, 1.95, 0.3], 0.2);
  var rays = [0, 1, 2].map(function (i) { return K.flow(I.all, [[-1.3, 1.9 - i * 0.05, 0.3], [ARM[0] - 0.1 + i * 0.12, ARM[1] + 0.12 - i * 0.08, 0.16]], 7, '#ffd21f', 0.035, { e: 1 }); });
  var m = mover(I.all, '#ffcf33', 0.075, [null, null, [ARM, SH, [-0.2, 1.5, 0.1], HEARTP, LIVERP], [LIVERP, HEARTP, [0.02, 0.9, 0], KIDP], null, [KIDP, [0.1, 0.4, 0.05], [0.34, 0.1, 0.05], [0.45, -0.9, 0.08]], null, null]);
  var bones = K.group(I.all); A.skeleton(bones);
  var glow = [[0.42, -0.55], [-0.42, -0.55], [0, 2.02], [0.6, 1.35], [-0.6, 1.35], [0, 0.3]].map(function (a) { return K.ball(I.all, 0.09, '#ffe680', [a[0], a[1], 0.3], { o: 0.75, e: 1, own: true }); });
  var clock = K.ball(I.all, 0.05, '#ffd21f', [0, 2.3, 0.2], { e: 1 });
  var eyeLight = K.flow(I.all, [[-0.85, 2.5, 0.6], [J['r-eye'][0], J['r-eye'][1], 0.5]], 8, '#ffd21f', 0.03, { e: 1 });
  var nerve = K.flow(I.all, [[J['r-eye'][0], J['r-eye'][1], 0.4], [-0.04, 2.27, 0.18], [0, 2.3, 0.12]], 6, '#fff27a', 0.025, { e: 1 });
  var close = K.group(g);
  K.box(close, 6.4, 0.45, 1.8, '#e8a67f', [0, 0.9, -0.5]); K.box(close, 6.4, 2.6, 1.6, '#f2c4b0', [0, -0.65, -0.6], { o: 0.5 });
  var csun = sunModel(close, [-2.4, 2.6, 0], 0.4);
  var uv = K.flow(close, [[-2.2, 2.4, 0.4], [-0.6, -0.2, 0.6]], 8, '#c77dff', 0.1, { e: 1 });
  var uv2 = K.flow(close, [[-1.4, 2.6, 0.4], [0.9, -0.5, 0.6]], 8, '#c77dff', 0.1, { e: 1 });
  var mols = []; for (var i = 0; i < 9; i++) { var q = K.group(close); q.ring = K.torus(q, 0.22, 0.07, '#b9b2a6'); q.dot = K.ball(q, 0.11, '#b9b2a6', [0.28, 0.1, 0]); mols.push(q); }
  var gut = K.group(g), wall = villi(gut, -1.6), ca = [];
  for (var c = 0; c < 14; c++) ca.push(K.ball(gut, 0.15, '#e9ecef', [0, 0, 0], { e: 0.3 }));
  var dmol = K.ball(gut, 0.3, '#ffcf33', [-2.6, 1.9, 0.6], { e: 0.6 });
  K.label(dmol, '活性维生素D', 'Active vitamin D', [4]); K.label(ca[5], '钙', 'Calcium', [4]); K.label([1.5, -0.6, 0.6], '小肠绒毛', 'Gut villi', [4]);
  var safe = K.group(g); var kid = K.person(safe, { shirt: '#3fa34d' });
  K.lathe(kid.head, [[0.001, 0.62], [0.3, 0.55], [0.34, 0.3], [0.62, 0.24], [0.64, 0.2]], '#e8b23a');
  var ssun = sunModel(safe, [-2.2, 2.6, -1], 0.4);
  K.lathe(safe, [[0.001, 0.55], [0.9, 0.25], [1.6, -0.2]], '#e8565f', [2.1, 2.1, -0.3]); K.rod(safe, [2.1, -2.6, -0.3], [2.1, 2.6, -0.3], 0.05, '#8a949e');
  food(safe, 'fish', [-2, -0.3, 0.5], 1.3); food(safe, 'egg', [-2, -1.4, 0.5], 1.2); food(safe, 'milk', [2.1, -1.6, 0.6], 1.2);
  K.label(sun, '阳光', 'Sunlight', [0, 6]); K.label(m.me, '维生素D', 'Vitamin D', [2, 3]);
  K.label([-0.25, 0.86, 0.2], '肝', 'Liver', [2]); K.label([0.27, 0.72, -0.1], '肾', 'Kidney', [3]); K.label([0.45, -0.55, 0.3], '骨头', 'Bones', [5]);
  K.label(clock, '大脑的时钟', 'Body clock', [6]); K.label([0.9, 0.9, 0.7], '表皮', 'Skin', [1]); K.label(mols[0], '原料 → 维生素D3', 'Raw material to D3', [1]); K.label(csun, '紫外线B', 'UVB rays', [1]);
  return { view: SHOT.whole,
    cam: function (s) { return [SHOT.arm, CLOSE, SHOT.chest, SHOT.kidney, CLOSE, SHOT.whole, [0.6, 0.05, 2.7, -0.15, 2.2, 0.3], [0, 0.05, 9.5, 0, 0, 0]][s]; },
    up: function (s, p, t) {
      var inClose = s === 1 || s === 4;
      I.all.visible = !inClose && s !== 7; close.visible = s === 1; safe.visible = s === 7;
      gut.visible = s === 4;
      sun.visible = s === 0 || s === 6; if (s === 6) sun.position.set(-0.95, 2.55, 0.3); else sun.position.set(-1.35, 1.95, 0.3); rays.forEach(function (r) { r.visible = s === 0; r.run(t, 0.35); });
      m.run(s, p, t);
      I.O.liver.visible = s === 2 || s === 3; I.O.kidneys.visible = s === 3 || s === 5; I.O.small.visible = I.O.large.visible = s === 2 || s === 3;
      I.O.brain.visible = I.O.eyes.visible = s === 6;
      bones.visible = s === 5; glow.forEach(function (o, i) { o.visible = s === 5; o.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.25); });
      clock.visible = eyeLight.visible = nerve.visible = s === 6; clock.scale.setScalar(1 + Math.sin(t * 5) * 0.25); eyeLight.run(t, 0.35); nerve.run(t, 0.7);
      uv.run(t, 0.4); uv2.run(t, 0.4);
      mols.forEach(function (q, i) { q.position.set(-2.4 + (i % 5) * 1.2, -0.1 - Math.floor(i / 5) * 0.9 + Math.sin(t * 2 + i) * 0.08, 0.6); q.rotation.z = t * 0.6 + i; var on = i / 9 < p * 1.3; q.ring.material = q.dot.material = K.m(on ? '#ffc21f' : '#b9b2a6', on ? { e: 0.6 } : undefined); });
      /* calcium coming through the gut wall */
      wall.sway(t);
      ca.forEach(function (c, i) { var u = (t * 0.22 + i / 14) % 1; var open = i % 2 === 0 || p > 0.4; c.position.set(-3 + i * 0.43, open ? K.lerp(2.6, -2.2, u) : 1.4 + Math.sin(t * 3 + i) * 0.3, 0.6); });
    },
    panelH: 44, panel: caption({ 1: ['紫外线B', 'UVB light'], 2: ['✂ 25-羟化酶', '25-hydroxylase'], 3: ['✂ 1α-羟化酶', '1-alpha-hydroxylase'], 4: ['钙 Ca', 'Calcium'] }) };
} });

/* ---------- protein ---------- */
var AA = ['#e0565b', '#3fa34d', '#3b6fe0', '#e9a020', '#8b5cf6', '#14b8a6'];
K.topic({ id: 'n_protein', cat: 'nutri', ic: '🥚', t: ['蛋白质：拆开再拼成你', 'Protein: taken apart, rebuilt as you'],
s: [
['吃到蛋白质', 'Eating protein', '鸡蛋、鱼、肉、豆腐、豆类和牛奶里有很多蛋白质。牙齿先把它嚼碎。口水还不会拆蛋白质。', 'Eggs, fish, meat, tofu, beans and milk are rich in protein. Teeth chop it up; saliva does not yet break protein down.'],
['胃酸把它解开', 'Stomach acid unfolds it', '蛋白质像卷成一团的珠子项链。胃酸让它松开，剪刀才剪得到。', 'A protein is like a bead necklace rolled into a ball. Stomach acid loosens it so the scissors can reach.'],
['胃蛋白酶开剪', 'Pepsin starts cutting', '胃里的胃蛋白酶原遇到胃酸变成胃蛋白酶，把长链剪成几段。', 'In the stomach, acid turns pepsinogen into pepsin, which snips the long chain into pieces.'],
['胰脏的剪刀队', 'The pancreas team', '到了小肠，肠激酶先叫醒胰蛋白酶，胰蛋白酶再叫醒糜蛋白酶和羧肽酶，把链剪得更短。', 'In the small intestine, enterokinase wakes up trypsin, and trypsin wakes chymotrypsin and carboxypeptidase. Together they cut the chains shorter.'],
['剪成氨基酸', 'Down to amino acids', '小肠壁上的肽酶做最后一步，剪成一颗颗氨基酸（或两三颗的小段）。', 'Peptidases on the gut lining finish the job, leaving single amino acids and tiny pairs or triplets.'],
['进血液到肝脏', 'Into the blood', '氨基酸穿过绒毛进入血液，先到肝脏，再送到全身。', 'Amino acids pass through the villi into the blood, visit the liver, then travel all round the body.'],
['拼成你自己的蛋白质', 'Built into you', '细胞里的核糖体照着基因的说明书，把氨基酸拼成肌肉、头发、指甲、酶和抗体。', 'Ribosomes in your cells follow your genes and string amino acids into muscle, hair, nails, enzymes and antibodies.'],
['多出来的怎么办', 'What about extras?', '用不完的氨基酸在肝脏拆开：一部分当能量，里面的氮变成尿素，经肾脏从尿排出。', 'The liver takes apart spare amino acids: some become energy, and their nitrogen leaves as urea in urine.']],
f: [['有9种氨基酸身体自己造不出来，要从食物来。', 'Nine amino acids cannot be made by your body and must come from food.'], ['饭和豆一起吃，植物蛋白搭配得更全。', 'Rice and beans together give a fuller mix of plant protein.'], ['吃了蛋、奶、花生后起红疹或呼吸困难，可能是过敏，要马上告诉大人。', 'Rash or trouble breathing after egg, milk or peanut can be an allergy: tell an adult at once.']],
q: [['胃里剪蛋白质的酶叫？', 'Which enzyme cuts protein in the stomach?', [['胃蛋白酶', 'Pepsin'], ['淀粉酶', 'Amylase'], ['乳糖酶', 'Lactase']], 0], ['蛋白质最后拆成？', 'Protein ends up as?', [['氨基酸', 'Amino acids'], ['葡萄糖', 'Glucose']], 0]],
scene: function (g) {
  var I = body(g, ['liver', 'small', 'large', 'stomach', 'kidneys', 'bladder'], { liver: 0.7, small: 0.45, large: 0.25, stomach: 0.3, kidneys: 0.75, bladder: 0.5 });
  var mus = K.group(I.all); A.muscles(mus);
  var m = mover(I.all, '#e0565b', 0.075, [null, null, null, null, null, [[0.02, 0.36, 0.2], [-0.08, 0.55, 0.16], LIVERP, HEARTP, [0.02, 1.36, 0.1], SH, ARM], null, [LIVERP, HEARTP, [0.02, 0.9, 0], KIDP, [0.11, 0.4, -0.05], [0.02, 0.05, 0.08]]]);
  var foods = K.group(g); food(foods, 'egg', [-2.2, 0.9, 0], 2); food(foods, 'fish', [1.6, 1.0, 0], 2); food(foods, 'beans', [-1.8, -1.3, 0], 2); food(foods, 'milk', [0.3, -1.1, 0], 2); food(foods, 'meat', [2.2, -1.1, 0], 1.8);
  var lab = K.group(g); var ch = chain(lab, 24, AA, 0.17);
  var ez = [enzyme(lab, '#f4a259', 0.55), enzyme(lab, '#8b9cf0', 0.5), enzyme(lab, '#6cc4a1', 0.45)];
  var acid = []; for (var i = 0; i < 14; i++) acid.push(K.ball(lab, 0.09, '#d4e157', [0, 0, 0], { e: 0.7 }));
  var wall = villi(lab, -2.6);
  var ribo = K.group(lab); K.ball(ribo, 0.9, '#b58ad6', [0, -0.35, -0.4], { o: 0.85 }, [1.2, 0.7, 0.8]); K.ball(ribo, 0.65, '#9a6fc4', [0, 0.45, -0.4], { o: 0.85 }, [1.2, 0.7, 0.8]);
  K.label([-2.2, 1.5, 0], '蛋白质食物', 'Protein foods', [0]); K.label(ch.beads[3], '蛋白质链', 'Protein chain', [1, 2]); K.label(ch.beads[5], '氨基酸', 'Amino acid', [4]);
  K.label(ez[0], '胃蛋白酶', 'Pepsin', [2]); K.label(ez[0], '胰蛋白酶', 'Trypsin', [3]); K.label(ez[1], '糜蛋白酶', 'Chymotrypsin', [3]); K.label(ez[2], '肽酶', 'Peptidase', [4]);
  K.label(ribo, '核糖体', 'Ribosome', [6]); K.label(m.me, '氨基酸', 'Amino acid', [5]); K.label([0.45, -0.6, 0.3], '肌肉', 'Muscle', [6]); K.label([0.27, 0.72, -0.1], '肾', 'Kidney', [7]);
  return { view: CLOSE,
    cam: function (s) { return s === 5 ? SHOT.chest : s === 7 ? [0.3, 0.05, 3.4, 0, 0.6, 0] : CLOSE; },
    up: function (s, p, t) {
      I.all.visible = s === 5 || s === 7; foods.visible = s === 0; lab.visible = !I.all.visible && s > 0;
      mus.visible = false; m.run(s, p, t);
      I.O.kidneys.visible = I.O.bladder.visible = s === 7; I.O.small.visible = I.O.large.visible = I.O.stomach.visible = s === 5;
      foods.children.forEach(function (f, i) { f.rotation.y = Math.sin(t + i) * 0.5; });
      ch.visible = s >= 1;
      if (s === 1) ch.ball(K.lerp(0.75, 1.9, K.ease(p)), t);
      else if (s === 2) ch.lay(8, K.ease(p) * 0.5, 0.45, t, 5.2);
      else if (s === 3) ch.lay(p > 0.5 ? 3 : 4, 0.12 + p * 0.12, 0.3, t, 4.8);
      else if (s === 4) ch.lay(1, 0.06 + p * 0.05, 0.1 + p * 0.5, t, 4.2);
      else if (s === 6) { var n = Math.floor(p * 24); ch.beads.forEach(function (b, i) { if (i < n) { var k = n - 1 - i; b.position.set(0.5 + Math.sin(k * 0.55) * 1.2 + k * 0.03, 0.2 + k * 0.1, 0.4); } else b.position.set(Math.sin(i * 2.4 + t * 0.5) * 2.8, -1.5 + Math.cos(i * 1.7 + t * 0.6) * 0.8, 0.4); }); }
      acid.forEach(function (a, i) { a.visible = s === 1 || s === 2; var u = (t * 0.2 + i / 14) % 1; a.position.set(Math.sin(i * 2.4) * 3, 2.6 - u * 4.6, Math.cos(i * 1.7)); });
      ez[0].visible = s === 2 || s === 3; ez[1].visible = s === 3; ez[2].visible = s === 4;
      ez.forEach(function (e) { e.chomp(t); });
      ez[0].position.set(-1.6 + Math.sin(t * 0.8) * 0.7, 1.3 + Math.sin(t * 2) * 0.1, 0.4); ez[0].rotation.z = -0.6;
      ez[1].position.set(1.7 + Math.cos(t * 0.7) * 0.5, -1.2, 0.4); ez[1].rotation.z = 2.3;
      ez[2].position.set(Math.sin(t * 0.9) * 2.2, -1.1, 0.7); ez[2].rotation.z = 1.4;
      wall.visible = s === 4; wall.sway(t); ribo.visible = s === 6;
      if (s === 5 || s === 7) m.me.skin.material.color.set(s === 7 ? '#c9b458' : '#e0565b');
      mus.visible = false;
    },
    panelH: 44, panel: caption({ 1: ['胃酸 HCl', 'Stomach acid'], 2: ['✂ 胃蛋白酶', 'Pepsin'], 3: ['✂ 胰蛋白酶队', 'Trypsin and friends'], 4: ['✂ 肽酶', 'Peptidases'], 6: ['核糖体', 'Ribosome'], 7: ['尿素', 'Urea'] }) };
} });

/* ---------- vitamins ---------- */
K.topic({ id: 'n_vitamin', cat: 'nutri', ic: '🥕', t: ['维生素小帮手', 'The vitamin helpers'],
s: [
['两个大家庭', 'Two families', '维生素A、D、E、K溶在油里，可以存起来；B族和C溶在水里，多的常随尿排掉，要常常吃到。', 'Vitamins A, D, E and K dissolve in fat and can be stored. B vitamins and C dissolve in water, and extra often leaves in urine, so eat them often.'],
['怎样进身体', 'How they get in', '大多在小肠吸收。脂溶性的要靠胆汁和脂肪酶处理过的脂肪一起带进去，先走淋巴。', 'Most are absorbed in the small intestine. Fat-soluble ones ride with fat that bile and lipase have prepared, going through the lymph first.'],
['维生素A → 眼睛', 'Vitamin A: eyes', '胡萝卜、番薯、深绿蔬菜给身体维生素A。视网膜用它做感光物质，让你在暗处看得见；也保护皮肤。', 'Carrots, sweet potato and dark greens give vitamin A. The retina uses it to make light sensors for seeing in dim light; it also helps skin.'],
['B族 → 帮酶放能量', 'B vitamins: energy helpers', '很多B族是“辅酶”：酶要拉着它的手，才能把食物变成能量。', 'Many B vitamins are coenzymes: enzymes need them as partners to turn food into energy.'],
['B12的特别通行证', 'B12 needs a pass', '胃做出“内因子”抱住B12，一路到小肠末端（回肠）才能吸收。B12帮忙造红血球、保护神经。', 'The stomach makes "intrinsic factor", which carries B12 to the end of the small intestine (ileum) to be absorbed. B12 helps make red cells and protect nerves.'],
['维生素C → 胶原蛋白', 'Vitamin C: collagen', '番石榴、橙、番茄有很多C。做胶原蛋白的酶需要它，皮肤、牙龈、伤口才结实；它也帮你吸收植物里的铁。', 'Guava, oranges and tomatoes are rich in C. Collagen-building enzymes need it for strong skin, gums and healing, and it helps you absorb iron from plants.'],
['维生素K → 止血', 'Vitamin K: clotting', '绿叶菜给K，肠里的好细菌也做一些。肝脏靠K激活凝血因子，伤口才会止血。', 'Leafy greens give vitamin K and gut bacteria make some. The liver needs K to activate clotting factors so cuts stop bleeding.'],
['维生素E → 保护细胞', 'Vitamin E: cell shield', '坚果和植物油里的E像小盾牌，帮细胞膜挡住会伤害它的东西。', 'Vitamin E from nuts and plant oils acts like a little shield for your cell walls.']],
f: [['吃不同颜色的蔬菜水果，维生素种类更多。', 'Eating many colours of fruit and vegetables gives more kinds of vitamin.'], ['维生素不是越多越好，特别是脂溶性的。要不要吃补充剂，问医生。', 'More is not always better, especially the fat-soluble ones. Ask a doctor about supplements.'], ['维生素D见“阳光进身体以后”。', 'For vitamin D, see the sunshine lesson.']],
q: [['哪个帮眼睛在暗处看东西？', 'Which vitamin helps night vision?', [['A', 'A'], ['K', 'K'], ['E', 'E']], 0], ['哪个帮血液凝固？', 'Which helps blood clot?', [['K', 'K'], ['C', 'C']], 0]],
scene: function (g) {
  var I = body(g, ['small', 'large', 'stomach', 'liver', 'gall'], { small: 0.5, large: 0.25, stomach: 0.55, liver: 0.5, gall: 0.9 });
  var m = mover(I.all, '#ff9d1e', 0.07, [null, A.smallPts().slice(0, 14), null, null, [[0.2, 0.78, 0.18], [0.02, 0.66, 0.16]].concat(A.smallPts().slice(1)), null, null, null]);
  var close = K.group(g);
  var fat = ['A', 'D', 'E', 'K'].map(function (n, i) { var b = K.group(close, [-2.6 + i * 0.75, 0.9, 0]); K.ball(b, 0.33, '#ffc21f', null, { e: 0.25 }); K.label(b, '维' + n, n, [0]); return b; });
  var wat = ['B', 'C'].map(function (n, i) { var b = K.group(close, [1.1 + i * 1.2, -0.7, 0]); K.ball(b, 0.33, '#3fa9f5', null, { e: 0.25 }); K.label(b, '维' + n, n, [0]); return b; });
  var oil = K.ball(close, 1.7, '#ffe27a', [-1.5, 0.9, -0.6], { o: 0.4 }), drop = K.ball(close, 1.5, '#8fd0ff', [1.7, -0.7, -0.6], { o: 0.4 }, [1, 1.15, 1]);
  var fams = K.group(g); food(fams, 'carrot', [-2.6, 1.6, 0.4], 1.6); food(fams, 'greens', [-2.6, -1.6, 0.4], 1.6);
  var eye = K.group(g); K.ball(eye, 1.5, '#f4f1ea', [0.4, 0, 0], { o: 0.3 }); K.torus(eye, 0.5, 0.2, '#5b3a22', [-0.95, 0, 0]).rotation.y = Math.PI / 2;
  var retina = []; for (var i = 0; i < 16; i++) retina.push(K.ball(eye, 0.14, '#8b5cf6', [1.6 - Math.pow((i - 7.5) / 12, 2), -1.05 + i * 0.14, 0.4], { e: 0.3, own: true }));
  var beam = K.flow(eye, [[-3.4, 0, 0.4], [-0.9, 0, 0.4], [1.6, 0, 0.4]], 12, '#ffd21f', 0.09, { e: 1 });
  food(eye, 'carrot', [-2.8, 1.5, 0.4], 1.7);
  var energy = K.group(g); K.ball(energy, 2.3, '#f6b8b8', [0, 0, -0.8], { o: 0.3 });
  var ez = enzyme(energy, '#f4a259', 0.8), co = K.ball(energy, 0.28, '#3fa9f5', [0, 0, 0], { e: 0.4 }), sugar = K.ball(energy, 0.3, '#ffffff', [0, 0, 0]);
  var sparks = []; for (var k = 0; k < 14; k++) sparks.push(K.ball(energy, 0.09, '#ffd21f', [0, 0, 0], { e: 1 }));
  var coll = K.group(g); var fib = [0, 1, 2].map(function () { var c = []; for (var j = 0; j < 30; j++) c.push(K.ball(coll, 0.13, '#f3b9a0', [0, 0, 0])); return c; });
  var cz = enzyme(coll, '#8b9cf0', 0.45), cc = K.ball(coll, 0.3, '#ff9d1e', [0, 0, 0], { e: 0.4 }); food(coll, 'orange', [-2.6, 1.9, 0.4], 1.8);
  var clot = K.group(g); K.box(clot, 2.6, 0.7, 1.4, '#e8a67f', [-1.65, 0.3, -0.4]); K.box(clot, 2.6, 0.7, 1.4, '#e8a67f', [1.65, 0.3, -0.4]);
  var net = []; for (var f = 0; f < 16; f++) net.push(K.rod(clot, [-0.6, 0.05 + (f % 5) * 0.14, 0.2 + Math.cos(f) * 0.3], [0.6, 0.05 + ((f + 2) % 5) * 0.14, 0.2 + Math.sin(f) * 0.3], 0.025, '#f7f2d8'));
  var reds = []; for (var r = 0; r < 12; r++) reds.push(K.ball(clot, 0.17, '#d92f3a', [0, 0, 0]));
  var vk = K.ball(clot, 0.3, '#3fa34d', [-2.4, 1.8, 0.4], { e: 0.4 }); food(clot, 'greens', [2.4, 1.8, 0.4], 1.5);
  var shield = K.group(g); K.blob(shield, 1.0, '#8fc7e8', 0.04, [0, 0, 0], { o: 0.85 }); K.ball(shield, 0.35, '#7b5cd6', [0, 0, 0.7]);
  var guard = K.torus(shield, 1.45, 0.14, '#ffc21f', [0, 0, 0]); var bad = []; for (var b = 0; b < 8; b++) bad.push(K.blob(shield, 0.18, '#e0565b', 0.4, [0, 0, 0])); food(shield, 'nuts', [-2.6, 1.8, 0.4], 2);
  K.label(m.me, '维生素', 'Vitamin', [1]); K.label(m.me, 'B12+内因子', 'B12 with its pass', [4]);
  K.label(retina[8], '视网膜', 'Retina', [2]); K.label(co, 'B族辅酶', 'B coenzyme', [3]); K.label(ez, '酶', 'Enzyme', [3]); K.label(cc, '维生素C', 'Vitamin C', [5]); K.label([1.8, -0.6, 0.6], '胶原蛋白绳', 'Collagen rope', [5]);
  K.label(vk, '维生素K', 'Vitamin K', [6]); K.label([0, 0.9, 0.6], '凝血网', 'Clot net', [6]); K.label(guard, '维生素E', 'Vitamin E', [7]);
  return { view: CLOSE,
    cam: function (s) { return s === 1 ? SHOT.tummy : s === 4 ? [0.1, 0.05, 2.6, 0, 0.5, 0.1] : CLOSE; },
    up: function (s, p, t) {
      I.all.visible = s === 1 || s === 4; close.visible = fams.visible = s === 0; eye.visible = s === 2; energy.visible = s === 3; coll.visible = s === 5; clot.visible = s === 6; shield.visible = s === 7;
      m.run(s, p, t); if (s === 4) m.me.skin.material.color.set('#d94f8a'); else m.me.skin.material.color.set('#ff9d1e');
      I.O.liver.visible = I.O.gall.visible = s === 1;
      fat.concat(wat).forEach(function (b, i) { b.position.y = (i < 4 ? 0.9 : -0.7) + Math.sin(t * 2 + i) * 0.15; });
      beam.run(t, 0.3); retina.forEach(function (d, i) { d.material.emissiveIntensity = 0.15 + (Math.abs(i - 7.5) < 2 ? (Math.sin(t * 8) + 1) * 0.5 : 0); });
      ez.position.set(-0.4, 0, 0); ez.chomp(t); var u = (t * 0.45) % 1;
      co.position.set(-0.6, 1.05, 0.3); sugar.position.set(K.lerp(3, 0.5, Math.min(1, u * 1.6)), 0, 0.3); sugar.visible = u < 0.62;
      sparks.forEach(function (d, i) { d.visible = u > 0.55; var a = i / 14 * 6.283, r = 0.4 + (u - 0.55) * 6; d.position.set(Math.cos(a) * r + 0.3, Math.sin(a) * r, 0.4); });
      fib.forEach(function (c, k) { c.forEach(function (d, j) { var y = -0.9 - k * 0.0 + Math.sin(j * 0.6 + k * 2.09 + t) * 0.32 * (p > j / 36 ? 1 : 2.6); d.position.set(-3 + j * 0.21, y - 0.3, Math.cos(j * 0.6 + k * 2.09) * 0.32); }); });
      cz.position.set(-2.2 + p * 4.4, 0.35, 0.4); cz.rotation.z = -1.4; cz.chomp(t); cc.position.set(cz.position.x, 1.25, 0.4);
      net.forEach(function (n, i) { n.visible = i / 16 < p * 1.3; }); reds.forEach(function (d, i) { var v = (t * 0.3 + i / 12) % 1; if (i / 12 < p) d.position.set(-0.45 + (i % 4) * 0.3, 0.1 + Math.floor(i / 4) * 0.22, 0.4); else d.position.set(Math.sin(i * 2) * 0.3, -2 + v * 2.2, 0.4); });
      vk.position.x = -2.4 + K.ease(p) * 0.8; guard.rotation.set(t * 0.7, t * 0.9, 0);
      bad.forEach(function (d, i) { var a = i / 8 * 6.283, r = 2.6 - Math.abs(Math.sin(t * 1.5 + i)) * 0.95; d.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.3); });
    },
    panelH: 44, panel: caption({ 1: ['胆汁 + 脂肪酶', 'Bile and lipase'], 2: ['感光物质', 'Light sensor'], 3: ['辅酶', 'Coenzyme'], 4: ['内因子', 'Intrinsic factor'], 5: ['✂ 胶原蛋白的酶', 'Collagen enzymes'], 6: ['凝血因子', 'Clotting factors'], 7: ['抗氧化', 'Antioxidant'] }) };
} });

/* ---------- minerals ---------- */
K.topic({ id: 'n_mineral', cat: 'nutri', ic: '🪨', t: ['矿物质：身体的小石头', 'Minerals: tiny but mighty'],
s: [
['从食物来', 'From your food', '矿物质来自泥土和水，植物和动物吸收了，我们再吃到。身体自己造不出来。', 'Minerals come from soil and water into plants and animals, then to you. Your body cannot make them.'],
['钙 → 骨头和牙齿', 'Calcium: bones and teeth', '牛奶、豆腐、小鱼干、绿叶菜有钙。维生素D帮小肠吸收，大部分钙住进骨头和牙齿。', 'Milk, tofu, small fish and greens give calcium. Vitamin D helps the gut absorb it, and most moves into bones and teeth.'],
['钙和镁 → 肌肉动起来', 'Calcium and magnesium: muscles', '钙像“开始”信号让肌肉收缩，镁帮它放松，也帮很多酶工作。', 'Calcium is the "go" signal that makes a muscle squeeze; magnesium helps it relax and helps many enzymes.'],
['铁 → 从小肠进来', 'Iron: getting in', '胃酸让铁容易溶解，维生素C帮忙，在小肠开头吸收，由“运铁蛋白”搭车。', 'Stomach acid helps iron dissolve and vitamin C helps. It is absorbed at the start of the small intestine and rides a carrier called transferrin.'],
['铁 → 红血球运氧气', 'Iron: carrying oxygen', '骨髓把铁装进血红蛋白。没有足够的铁会贫血：容易累、脸色苍白。', 'Bone marrow puts iron into haemoglobin. Too little iron causes anaemia: tired and pale.'],
['碘 → 甲状腺', 'Iodine: thyroid', '脖子前面蝴蝶形的甲状腺，用碘做甲状腺激素，管生长和用能量。碘盐、海鱼、紫菜有碘。', 'The butterfly-shaped thyroid in your neck uses iodine to make hormones that steer growth and energy use. Iodised salt, sea fish and seaweed have it.'],
['钠和钾 → 神经发电', 'Sodium and potassium: nerves', '细胞膜上的“钠钾泵”（也是一种酶）不停把钠推出去、钾拉进来，神经才能发电报。盐不要吃太多。', 'A sodium-potassium pump, itself an enzyme, keeps pushing sodium out and pulling potassium in so nerves can fire. Do not eat too much salt.'],
['锌 → 修伤口、帮酶', 'Zinc: repair and enzymes', '锌住在几百种酶里面，帮伤口愈合、帮免疫力、帮你尝到味道。肉、豆、坚果里有。', 'Zinc sits inside hundreds of enzymes, helping wounds heal, defences work and taste. Meat, beans and nuts have it.']],
f: [['铁片和其他补铁药要锁好：小朋友一次吃多会很危险。只按医生的话吃。', 'Keep iron pills locked away: an overdose is dangerous for children. Take them only as a doctor says.'], ['红肉、肝里的铁比植物里的容易吸收。', 'Iron from meat is absorbed more easily than iron from plants.'], ['喝水也能得到一些矿物质。', 'Drinking water gives some minerals too.']],
q: [['血红蛋白里需要什么？', 'Haemoglobin needs?', [['铁', 'Iron'], ['碘', 'Iodine'], ['盐', 'Salt']], 0], ['甲状腺用什么做激素？', 'The thyroid uses?', [['碘', 'Iodine'], ['铁', 'Iron']], 0]],
scene: function (g) {
  var I = body(g, ['stomach', 'small', 'large'], { stomach: 0.55, small: 0.5, large: 0.25 });
  var bones = K.group(I.all); A.skeleton(bones); var mus = K.group(I.all); A.muscles(mus);
  var thy = K.group(I.all); [-1, 1].forEach(function (k) { K.shape(thy, function (x, y, z) { return [x * (1 + y * 0.3 * k * x), y, z]; }, '#d9606e', null, [0.055 * k, 1.78, 0.14], [0.045, 0.075, 0.035]); }); K.rod(thy, [-0.04, 1.76, 0.15], [0.04, 1.76, 0.15], 0.018, '#d9606e');
  var iod = K.flow(I.all, [[-0.5, 1.4, 0.4], [-0.2, 1.65, 0.25], [-0.05, 1.78, 0.18]], 8, '#8b5cf6', 0.025, { e: 1 });
  var glow = [[0.42, -0.55], [-0.42, -0.55], [0, 2.02], [0.55, 1.4], [-0.55, 1.4]].map(function (a) { return K.ball(I.all, 0.09, '#e9ecef', [a[0], a[1], 0.28], { o: 0.8, e: 1, own: true }); });
  var m = mover(I.all, '#c0653a', 0.065, [null, A.smallPts().slice(0, 10).concat([[0.1, 0.3, 0.1], [0.34, 0.1, 0.05], [0.45, -0.9, 0.08]]), null, A.esoPts().slice(3).concat([[0.2, 0.75, 0.16], [-0.06, 0.65, 0.16], [-0.14, 0.55, 0.14]]), null, null, null, null]);
  var foods = K.group(g); food(foods, 'milk', [-2.4, 1, 0], 2); food(foods, 'greens', [-0.7, 1.1, 0], 1.8); food(foods, 'meat', [1.1, 1.1, 0], 1.7); food(foods, 'fish', [2.6, 0.9, 0], 1.6); food(foods, 'beans', [-1.6, -1.2, 0], 2); food(foods, 'nuts', [0.3, -1.3, 0], 2.2); food(foods, 'salt', [2, -1.1, 0], 2);
  var blood = K.group(g); K.cyl(blood, 2.1, 2.1, 7.5, '#e9868c', [0, 0, 0], { o: 0.16, side: 1 }, true).rotation.z = Math.PI / 2;
  var cells = []; for (var i = 0; i < 9; i++) { var c = K.group(blood); K.torus(c, 0.34, 0.19, '#d92f3a'); K.ball(c, 0.3, '#b8222d', null, null, [1, 1, 0.3]); K.ball(c, 0.1, '#c9c2b8', [0.34, 0, 0.2]); c.o2 = K.ball(c, 0.12, '#4db4ff', [0.34, 0.2, 0.3], { e: 0.8 }); cells.push(c); }
  var nerve = K.group(g); K.box(nerve, 7, 0.45, 1.2, '#f1c27d', [0, 0, -0.5]);
  var pump = enzyme(nerve, '#8b5cf6', 0.75), na = [], kk = [];
  for (var n = 0; n < 9; n++) { na.push(K.ball(nerve, 0.14, '#ff9d1e', [0, 0, 0], { e: 0.3 })); kk.push(K.ball(nerve, 0.18, '#3fa34d', [0, 0, 0], { e: 0.3 })); }
  var zinc = K.group(g); var ze = enzyme(zinc, '#6cc4a1', 1.1), zn = K.ball(zinc, 0.28, '#aab4c0', [0, 0, 0], { e: 0.5 }); var skinL = K.box(zinc, 2.4, 0.6, 1, '#e8a67f', [-1.5, -1.8, -0.3]), skinR = K.box(zinc, 2.4, 0.6, 1, '#e8a67f', [1.5, -1.8, -0.3]); food(zinc, 'nuts', [-2.5, 1.8, 0.4], 2);
  K.label(m.me, '钙', 'Calcium', [1]); K.label(m.me, '铁', 'Iron', [3]); K.label([0.45, -0.55, 0.3], '骨头', 'Bone', [1]); K.label([0.45, -0.5, 0.3], '肌肉', 'Muscle', [2]);
  K.label(cells[4], '红血球（带铁）', 'Red cell with iron', [4]); K.label([0, 1.78, 0.2], '甲状腺', 'Thyroid', [5]); K.label(pump, '钠钾泵', 'Na-K pump', [6]); K.label(na[0], '钠', 'Sodium', [6]); K.label(kk[0], '钾', 'Potassium', [6]); K.label(zn, '锌', 'Zinc', [7]);
  return { view: CLOSE,
    cam: function (s) { return s === 1 ? SHOT.whole : s === 2 ? [0.3, 0.05, 5.5, 0, 0.3, 0] : s === 3 ? SHOT.tummy : s === 5 ? SHOT.neck : CLOSE; },
    up: function (s, p, t) {
      I.all.visible = s === 1 || s === 2 || s === 3 || s === 5; foods.visible = s === 0; blood.visible = s === 4; nerve.visible = s === 6; zinc.visible = s === 7;
      m.run(s, p, t); m.me.skin.material.color.set(s === 1 ? '#f1f3f5' : '#c0653a');
      I.O.stomach.visible = s === 3; I.O.small.visible = I.O.large.visible = s === 1 || s === 3;
      bones.visible = s === 1; mus.visible = s === 2; thy.visible = iod.visible = s === 5; iod.run(t, 0.4); thy.scale.setScalar(1);
      glow.forEach(function (o, i) { o.visible = s === 1 || s === 2; o.scale.setScalar(s === 2 ? Math.max(0, Math.sin(t * 7)) * 1.2 + 0.2 : 1 + Math.sin(t * 3 + i) * 0.2); });
      foods.children.forEach(function (f, i) { f.rotation.y = Math.sin(t + i) * 0.5; });
      cells.forEach(function (c, i) { var u = (t * 0.09 + i / 9) % 1; c.position.set(-3.6 + u * 7.2, Math.sin(i * 2.4) * 1.2, Math.cos(i * 1.7) * 0.6); c.rotation.x = Math.sin(t + i) * 0.4; c.o2.visible = u > 0.3; });
      pump.position.set(0, 0, 0.3); pump.rotation.z = Math.PI / 2; pump.chomp(t);
      na.forEach(function (b, i) { var u = (t * 0.3 + i / 9) % 1; b.position.set(u < 0.5 ? -2.8 + u * 5.6 : 0.3 + (u - 0.5) * 3, u < 0.5 ? -1.4 + u * 1.4 : -0.7 + (u - 0.5) * 6, 0.6 + Math.sin(i) * 0.3); });
      kk.forEach(function (b, i) { var u = (t * 0.3 + i / 9 + 0.5) % 1; b.position.set(u < 0.5 ? 2.8 - u * 5.6 : -0.3 - (u - 0.5) * 3, u < 0.5 ? 1.5 - u * 1.4 : 0.8 - (u - 0.5) * 6, 0.5 + Math.cos(i) * 0.3); });
      ze.position.set(0, 0.4, 0); ze.chomp(t * 0.5); zn.position.set(K.lerp(-3, -0.25, K.ease(p * 1.6)), K.lerp(1.6, 0.15, K.ease(p * 1.6)), 1.15);
      skinL.position.x = -1.5 - (1 - K.ease(p)) * 0.35; skinR.position.x = 1.5 + (1 - K.ease(p)) * 0.35;
    },
    panelH: 44, panel: caption({ 1: ['钙 Ca', 'Calcium'], 2: ['镁 Mg', 'Magnesium'], 3: ['运铁蛋白', 'Transferrin'], 4: ['血红蛋白', 'Haemoglobin'], 5: ['✂ 甲状腺过氧化物酶', 'Thyroid peroxidase'], 6: ['✂ 钠钾泵', 'Sodium-potassium pump'], 7: ['锌在酶里', 'Zinc inside enzymes'] }) };
} });

/* ---------- antibiotics ---------- */
K.topic({ id: 'n_antibiotic', cat: 'nutri', ic: '💊', t: ['抗生素怎样打细菌', 'How an antibiotic fights bacteria'],
s: [
['先分清：细菌还是病毒', 'Bacteria or virus?', '抗生素只打细菌。感冒、流感和大多数喉咙痛是病毒引起的，吃抗生素没用。要医生判断、开药。', 'Antibiotics only work on bacteria. Colds, flu and most sore throats are caused by viruses, so they do not help. A doctor decides and prescribes.'],
['吞下药', 'Swallowing it', '按医生说的份量和时间服用。药经过食道到胃。有的药要配食物，有的要空腹，看标签。', 'Take it exactly as prescribed. It goes down to the stomach. Some need food and some an empty stomach: follow the label.'],
['进血液', 'Into the blood', '主要在小肠吸收进血液，先经过肝脏。胃酸会破坏的药，医生会用打针。', 'It is mostly absorbed from the small intestine into the blood, passing the liver first. Kinds that stomach acid destroys are given by injection.'],
['到感染的地方', 'Reaching the infection', '血液把药送到发炎的地方，比如细菌引起的喉咙感染。', 'Blood delivers it to where the trouble is, such as a throat infected by strep bacteria.'],
['堵住盖墙的酶', 'Blocking the wall builder', '细菌外面有一层墙。青霉素类药卡住盖墙的酶（转肽酶），墙就补不起来。人的细胞没有这种墙。', 'Bacteria wear a wall. Penicillin-type drugs jam the enzyme (transpeptidase) that links the wall together. Your own cells have no such wall.'],
['墙破了', 'The wall bursts', '细菌一边长大一边撑破薄弱的墙，死掉了，白细胞来清理。', 'As the germ grows, the weak wall gives way and it dies. White cells clean up.'],
['身体把药清掉', 'Clearing the drug', '药做完工作，肝和肾把它处理掉，很多从尿排出。好细菌也可能被误伤，所以有时会拉肚子。', 'The liver and kidneys remove the medicine, much of it in urine. Good gut bacteria can be hit too, so tummy upset can happen.'],
['小心耐药性', 'Beware resistance', '有些细菌会做β-内酰胺酶，像剪刀一样把药剪坏。乱吃、吃不对，会让厉害的细菌留下来。不分享、不留着下次吃。', 'Some bacteria make beta-lactamase, an enzyme that snips the drug apart. Misuse helps tough germs survive. Never share or save antibiotics.']],
f: [['不同抗生素打法不同：有的打墙，有的让细菌做不出蛋白质。', 'Different antibiotics work differently: some break the wall, others stop the germ making protein.'], ['吃药后起红疹、脸肿或呼吸困难，马上求救。', 'A rash, swollen face or trouble breathing after a medicine needs help at once.'], ['这里不讲用量。份量由医生按情况决定。', 'This lesson gives no doses: a doctor chooses them for each person.']],
q: [['抗生素能治流感吗？', 'Do antibiotics treat flu?', [['能', 'Yes'], ['不能，流感是病毒', 'No, flu is a virus']], 1], ['剩下的抗生素应该？', 'Leftover antibiotics should be?', [['留着下次', 'Saved for later'], ['按药剂师说的处理', 'Disposed of as a pharmacist advises'], ['给朋友', 'Given to a friend']], 1]],
scene: function (g) {
  var I = body(g, ['stomach', 'small', 'large', 'liver', 'kidneys', 'bladder', 'eso'], { stomach: 0.5, small: 0.45, large: 0.3, liver: 0.6, kidneys: 0.75, bladder: 0.5, eso: 0.5 });
  var throat = K.ball(I.all, 0.075, '#e0393e', [0, 1.9, 0.14], { o: 0.75, e: 0.8, own: true });
  var m = mover(I.all, '#ffffff', 0.07, [null, A.esoPts().concat([[0.18, 0.86, 0.12], [0.18, 0.72, 0.16]]), [[0.02, 0.4, 0.2], [-0.06, 0.55, 0.14], LIVERP, HEARTP], [HEARTP, [0.02, 1.36, 0.1], [0.05, 1.65, 0.12], [0.02, 1.9, 0.15]], null, null, [[0.02, 1.9, 0.15], HEARTP, [0.02, 0.9, 0], KIDP, [0.11, 0.4, -0.05], [0.02, 0.05, 0.08]], null]);
  var two = K.group(g); var bac = K.germ(two, '#4d9a4a', [-1.9, 0, 0], 3), vir = K.virus(two, 0.7, '#c94f7c', [1.8, 0, 0]);
  var yes = K.group(two, [-1.9, -1.8, 0]); K.rod(yes, [-0.35, 0, 0], [-0.1, -0.3, 0], 0.09, '#2f9e44'); K.rod(yes, [-0.1, -0.3, 0], [0.45, 0.35, 0], 0.09, '#2f9e44');
  var no = K.group(two, [1.8, -1.8, 0]); K.rod(no, [-0.35, -0.35, 0], [0.35, 0.35, 0], 0.09, '#d9363f'); K.rod(no, [-0.35, 0.35, 0], [0.35, -0.35, 0], 0.09, '#d9363f');
  var lab = K.group(g); var bug = K.ball(lab, 1.5, '#8fd07a', [0.4, -0.2, -0.6], { o: 0.7, own: true }, [1.35, 1, 0.8]);
  var bricks = []; for (var i = 0; i < 30; i++) bricks.push(K.box(lab, 0.34, 0.2, 0.3, '#3f7d2c', [0, 0, 0]));
  var builder = enzyme(lab, '#f4a259', 0.45);
  var drugs = []; for (var d = 0; d < 8; d++) { var q = K.group(lab); K.torus(q, 0.14, 0.07, '#ffffff'); K.ball(q, 0.1, '#ff5a7a', [0.2, 0, 0]); drugs.push(q); }
  var guts = []; for (var w = 0; w < 4; w++) guts.push(K.blob(lab, 0.4, '#f4f4fb', 0.18, [0, 0, 0]));
  var bits = []; for (var b = 0; b < 18; b++) bits.push(K.ball(lab, 0.14, '#8fd07a', [0, 0, 0]));
  var scis = [enzyme(lab, '#d9363f', 0.4), enzyme(lab, '#d9363f', 0.4)];
  K.label(bac, '细菌 ✔', 'Bacteria: yes', [0]); K.label(vir, '病毒 ✘', 'Virus: no', [0]); K.label(m.me, '药', 'Medicine', [1, 2, 3, 6]); K.label(throat, '感染处', 'Infection', [3]);
  K.label(builder, '盖墙的酶', 'Wall builder', [4]); K.label(drugs[0], '抗生素', 'Antibiotic', [4, 7]); K.label(bricks[14], '细菌的墙', 'Bacterial wall', [4]); K.label(guts[0], '白细胞', 'White cell', [5]); K.label(scis[0], 'β-内酰胺酶', 'Beta-lactamase', [7]);
  return { view: CLOSE,
    cam: function (s) { return s === 1 ? SHOT.chest : s === 2 ? SHOT.tummy : s === 3 ? [0.4, 0.05, 3, 0, 1.5, 0.1] : s === 6 ? [0.3, 0.05, 4, 0, 0.9, 0] : CLOSE; },
    up: function (s, p, t) {
      I.all.visible = s === 1 || s === 2 || s === 3 || s === 6; two.visible = s === 0; lab.visible = s === 4 || s === 5 || s === 7;
      m.run(s, p, t);
      I.O.eso.visible = s === 1; I.O.stomach.visible = s === 1 || s === 2; I.O.small.visible = I.O.large.visible = s === 2; I.O.liver.visible = s === 2 || s === 6; I.O.kidneys.visible = I.O.bladder.visible = s === 6;
      throat.visible = s === 3; throat.scale.setScalar(1 + Math.sin(t * 5) * 0.2);
      bac.rotation.y = Math.sin(t) * 0.4; vir.rotation.y = t * 0.6;
      var burst = s === 5 ? K.ease(p) : 0;
      bug.visible = burst < 0.65; bug.scale.set(1.35, 1, 0.8).multiplyScalar(1 + burst * 0.25);
      bricks.forEach(function (br, i) { var a = i / 30 * 6.283, fly = burst > 0.35 ? (burst - 0.35) * 2.6 : 0, gap = (s === 4 && i > 2 && i < 8) || (s === 5 && i % 3 === 0); br.visible = !gap; br.position.set(0.4 + Math.cos(a) * (2.1 + fly), -0.2 + Math.sin(a) * (1.55 + fly), -0.2); br.rotation.z = a + Math.PI / 2 + fly * i; });
      builder.visible = s === 4; builder.position.set(0.4 + Math.cos(0.95) * 2.1, -0.2 + Math.sin(0.95) * 1.55, 0.3); builder.rotation.z = 2.4; builder.chomp(p > 0.55 ? 0 : t);
      drugs.forEach(function (q, i) {
        q.visible = s === 4 || s === 5 || s === 7; var v = (t * 0.2 + i / 8) % 1;
        if (s === 4 && i === 0) { var u = K.ease(p * 1.8); q.position.set(K.lerp(3.4, builder.position.x + 0.2, u), K.lerp(2.6, builder.position.y - 0.1, u), 0.8); }
        else q.position.set(3.6 - v * 2.2 + Math.sin(i) * 0.4, 2.4 - v * 1.5 + Math.cos(i * 2) * 0.6 - (i % 2) * 2, 0.6);
        q.rotation.z = t + i; var cut = s === 7 && i < 4 && p > 0.4; q.children[1].position.x = cut ? 0.55 : 0.2;
      });
      guts.forEach(function (c, i) { c.visible = s === 5 && p > 0.4; var a = i * 1.6 + 0.5, r = K.lerp(4, 1.1, K.ease((p - 0.4) * 1.8)); c.position.set(0.4 + Math.cos(a) * r, -0.2 + Math.sin(a) * r * 0.8, 0.4); });
      bits.forEach(function (bt, i) { bt.visible = s === 5 && burst > 0.6; var a = i * 2.4, r = (burst - 0.6) * 5 * (0.4 + (i % 4) * 0.2); bt.position.set(0.4 + Math.cos(a) * r, -0.2 + Math.sin(a) * r, 0.2); });
      scis.forEach(function (e, i) { e.visible = s === 7; e.position.set(1.6 + i * 0.3, 0.9 - i * 2, 0.7); e.rotation.z = 0.5 - i; e.chomp(t); });
    },
    panelH: 44, panel: caption({ 4: ['✂ 转肽酶（被堵住）', 'Transpeptidase, jammed'], 6: ['肝和肾清除', 'Liver and kidneys clear it'], 7: ['✂ β-内酰胺酶', 'Beta-lactamase'] }) };
} });

/* ---------- enzyme team ---------- */
K.topic({ id: 'n_enzyme', cat: 'nutri', ic: '✂️', t: ['酶小队：身体的小剪刀', 'The enzyme team'],
s: [
['酶是什么', 'What is an enzyme?', '酶是让化学变化变快的蛋白质。每种酶只认一种形状，像钥匙配锁，做完还能再做下一个。', 'Enzymes are proteins that speed up chemical changes. Each fits one kind of shape, like a key and lock, and can be used again and again.'],
['嘴：淀粉酶', 'Mouth: amylase', '口水里的淀粉酶把淀粉这条长链剪成小段的糖，所以饭嚼久了会甜。', 'Amylase in saliva snips long starch chains into small sugars, which is why rice tastes sweet if you chew it long.'],
['胃：胃蛋白酶', 'Stomach: pepsin', '胃蛋白酶喜欢很酸的地方，专剪蛋白质。', 'Pepsin likes a very acid place and cuts protein.'],
['小肠：脂肪酶和胆汁', 'Gut: lipase and bile', '胆汁不是酶，它像洗洁精把大油滴打成小油滴；胰脂肪酶再把脂肪拆成脂肪酸。', 'Bile is not an enzyme: like washing-up liquid it breaks big fat drops into tiny ones, and pancreatic lipase then splits the fat into fatty acids.'],
['小肠壁：乳糖酶', 'Gut wall: lactase', '乳糖酶把牛奶里的乳糖分成两个小糖。乳糖酶少的人喝奶会胀气、肚子痛，叫乳糖不耐。', 'Lactase splits milk sugar into two small sugars. People with little lactase may get wind and tummy ache from milk: lactose intolerance.'],
['温度和酸碱', 'Heat and acid', '大多数酶在体温、合适的酸碱度最有力。胃很酸，小肠接近中性，各有各的酶。', 'Most enzymes work best at body warmth and the right acidity. The stomach is acid and the small intestine near neutral, each with its own team.']],
f: [['身体里有几千种酶，不只在消化系统。', 'Your body has thousands of enzymes, not only for digestion.'], ['很多酶需要维生素或矿物质当帮手。', 'Many enzymes need a vitamin or mineral as a helper.'], ['亚洲很多大人喝奶会不舒服，是很常见的事。', 'Many adults, including many in Asia, feel uncomfortable after milk; this is very common.']],
q: [['淀粉酶剪什么？', 'What does amylase cut?', [['淀粉', 'Starch'], ['蛋白质', 'Protein'], ['铁', 'Iron']], 0], ['胆汁是酶吗？', 'Is bile an enzyme?', [['是', 'Yes'], ['不是，它把油滴打散', 'No, it breaks up fat drops']], 1]],
scene: function (g) {
  var lab = K.group(g);
  var ez = enzyme(lab, '#f4a259', 0.9);
  var ch = chain(lab, 20, ['#f7e3a1', '#f2d06b'], 0.2), pr = chain(lab, 20, AA, 0.2);
  var big = K.ball(lab, 1.2, '#ffe27a', [0, 0, 0], { o: 0.85, own: true });
  var small = []; for (var i = 0; i < 14; i++) small.push(K.ball(lab, 0.28, '#ffe27a', [0, 0, 0], { o: 0.9 }));
  var bile = []; for (var b = 0; b < 12; b++) bile.push(K.ball(lab, 0.11, '#5f9b4a', [0, 0, 0], { e: 0.3 }));
  var lac = []; for (var l = 0; l < 6; l++) { var q = K.group(lab); lac.push([q, K.ball(q, 0.25, '#ffffff', [-0.24, 0, 0]), K.ball(q, 0.25, '#cfe8ff', [0.24, 0, 0])]); }
  var wall = villi(lab, -2.6);
  var key = K.group(lab); K.box(key, 0.7, 0.35, 0.35, '#3b6fe0'); K.box(key, 0.3, 0.7, 0.35, '#3b6fe0', [0.45, 0, 0]);
  var therm = K.group(lab, [2.9, 0, 0]); K.rod(therm, [0, -1.2, 0], [0, 1.8, 0], 0.2, '#ffffff', { o: 0.5 }); K.ball(therm, 0.36, '#e0393e', [0, -1.35, 0]); var merc = K.rod(therm, [0, -1.3, 0], [0, 0, 0], 0.1, '#e0393e');
  K.label(ez, '酶', 'Enzyme', [0, 5]); K.label(key, '刚好配合', 'A perfect fit', [0]); K.label(ez, '淀粉酶', 'Amylase', [1]); K.label(ez, '胃蛋白酶', 'Pepsin', [2]); K.label(ez, '脂肪酶', 'Lipase', [3]); K.label(ez, '乳糖酶', 'Lactase', [4]);
  K.label(ch.beads[2], '淀粉链', 'Starch chain', [1]); K.label(pr.beads[2], '蛋白质链', 'Protein chain', [2]); K.label(bile[0], '胆汁', 'Bile', [3]); K.label(lac[0][0], '乳糖', 'Milk sugar', [4]); K.label(merc, '37°C', '37°C', [5]);
  return { view: CLOSE,
    up: function (s, p, t) {
      ez.visible = true; ez.chomp(s === 5 && p > 0.6 ? 0 : t);
      key.visible = s === 0; var u = (t * 0.35) % 1;
      if (s === 0) { ez.position.set(-0.7, 0, 0); ez.rotation.z = 0; key.position.set(K.lerp(3, 0.45, Math.min(1, u * 1.7)), 0, 0); }
      else { ez.position.set(-0.8 + Math.sin(t * 0.8) * 1.2, s === 3 ? -1.6 : 1.3, 0.4); ez.rotation.z = s === 3 ? 1.3 : -1.2; }
      if (s === 5) { ez.position.set(-0.6, 0.2, 0); ez.rotation.z = p > 0.6 ? Math.PI : 0; ez.scale.set(1, p > 0.6 ? 0.7 : 1, 1); } else ez.scale.set(1, 1, 1);
      ch.visible = s === 1; if (ch.visible) ch.lay(p > 0.6 ? 2 : p > 0.3 ? 4 : 20, p * 0.3, 0.35, t, 5);
      pr.visible = s === 2; if (pr.visible) pr.lay(p > 0.6 ? 4 : p > 0.3 ? 7 : 20, p * 0.35, 0.4, t, 5);
      big.visible = s === 3 && p < 0.45; big.scale.setScalar(1 - p * 0.3);
      small.forEach(function (d, i) { d.visible = s === 3 && p >= 0.45; var a = i * 2.4, r = 0.3 + (p - 0.45) * 3.4 * (0.4 + (i % 5) * 0.15); d.position.set(Math.cos(a + t * 0.2) * r, Math.sin(a + t * 0.2) * r * 0.8, 0); });
      bile.forEach(function (d, i) { d.visible = s === 3; var a = i / 12 * 6.283 + t, r = 1.45 + Math.sin(t * 2 + i) * 0.2; d.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.4); });
      wall.visible = s === 4; wall.sway(t);
      lac.forEach(function (q, i) { q[0].visible = s === 4; q[0].position.set(-2.5 + i, 0.2 + Math.sin(t * 2 + i) * 0.25, 0.4); var cut = i / 6 < p ? 0.45 : 0.24; q[1].position.x = -cut; q[2].position.x = cut; });
      therm.visible = s === 5; merc.set([0, -1.3, 0], [0, s === 5 ? K.lerp(0, 1.6, K.ease(p)) : 0, 0]);
    },
    panelH: 44, panel: caption({ 1: ['✂ 淀粉酶', 'Amylase'], 2: ['✂ 胃蛋白酶', 'Pepsin'], 3: ['✂ 脂肪酶 + 胆汁', 'Lipase with bile'], 4: ['✂ 乳糖酶', 'Lactase'], 5: ['太热会变形', 'Too hot and it loses shape'] }) };
} });

/* ---------- who helps where ---------- */
K.topic({ id: 'n_map', cat: 'nutri', ic: '🗺️', t: ['哪种营养帮身体哪里', 'Which food helps which part'],
s: [
['大脑和神经', 'Brain and nerves', '需要：葡萄糖（饭、面、水果）当燃料，B12、碘、铁、钠钾，还有鱼里的好脂肪。水和睡眠也很重要。', 'Needs: glucose from rice, noodles and fruit as fuel, plus B12, iodine, iron, sodium, potassium and the good fats in fish. Water and sleep matter too.'],
['眼睛', 'Eyes', '需要：维生素A（胡萝卜、番薯、深绿蔬菜、蛋）。多到户外、让眼睛休息。', 'Needs: vitamin A from carrot, sweet potato, dark greens and egg. Time outdoors and rest help too.'],
['骨头和牙齿', 'Bones and teeth', '需要：钙、维生素D、磷、蛋白质。跑跑跳跳让骨头更结实。', 'Needs: calcium, vitamin D, phosphorus and protein. Running and jumping make bones stronger.'],
['心脏和血液', 'Heart and blood', '需要：铁、B12、叶酸造血；维生素K止血；蔬果和少盐对心脏好。', 'Needs: iron, B12 and folate to make blood; vitamin K to clot; fruit, vegetables and little salt are kind to the heart.'],
['肌肉', 'Muscles', '需要：蛋白质修补长大，碳水化合物给能量，钙、镁、钾帮收缩和放松。', 'Needs: protein to repair and grow, carbohydrate for energy, and calcium, magnesium and potassium to squeeze and relax.'],
['肠胃', 'Gut', '需要：纤维（蔬菜、水果、全谷）喂好细菌、帮排便，还要喝够水。', 'Needs: fibre from vegetables, fruit and whole grains to feed good bacteria and help you poo, plus enough water.'],
['皮肤和免疫力', 'Skin and defences', '需要：维生素C、A、D，锌和蛋白质。没有一种食物包办全部，要吃得多样。', 'Needs: vitamins C, A and D, zinc and protein. No single food does it all, so eat a variety.']],
f: [['一盘饭：一半蔬菜水果，四分之一蛋白质，四分之一饭面，是个好记的办法。', 'An easy plate: half vegetables and fruit, a quarter protein, a quarter rice or noodles.'], ['这是一般知识，不是饮食处方。有特别情况问医生或营养师。', 'This is general knowledge, not a diet plan. Ask a doctor or dietitian about special needs.']],
q: [['帮骨头的一对好朋友是？', 'The bone best friends are?', [['钙和维生素D', 'Calcium and vitamin D'], ['糖和盐', 'Sugar and salt']], 0], ['纤维主要帮哪里？', 'Fibre mostly helps the?', [['肠胃', 'Gut'], ['头发', 'Hair']], 0]],
scene: function (g) {
  var I = body(g, ['brain', 'eyes', 'heart', 'lungs', 'stomach', 'small', 'large', 'liver'], { brain: 0.9, eyes: 1, heart: 0.85, lungs: 0.25, stomach: 0.7, small: 0.75, large: 0.55, liver: 0.45 });
  var bones = K.group(I.all); A.skeleton(bones); var mus = K.group(I.all); A.muscles(mus); var ves = K.group(I.all); A.vessels(ves);
  var spots = [[[0, 2.42, 0.25]], [[J['r-eye'][0], 2.23, 0.44], [J['l-eye'][0], 2.23, 0.44]], [[0.42, -0.55, 0.2], [-0.42, -0.55, 0.2], [0, 2.03, 0.4]], [[0.06, 1.12, 0.3]], [[0.7, 1.35, 0.2], [-0.7, 1.35, 0.2], [0.42, -0.5, 0.25], [-0.42, -0.5, 0.25]], [[0, 0.35, 0.3]], [[0.95, 1.05, 0.15], [-0.95, 1.05, 0.15], [0.1, 1.85, 0.2]]];
  var marks = spots.map(function (l) { return l.map(function (p) { var k = l.length > 2 ? 0.06 : p[1] > 2 ? 0.03 : 0.055; return K.ball(I.all, k, '#ffe14d', p, { o: 0.5, e: 1, own: true }); }); });
  var sets = [[['fish', '鱼', 'Fish'], ['egg', '蛋', 'Egg'], ['orange', '水果', 'Fruit']], [['carrot', '胡萝卜', 'Carrot'], ['greens', '绿叶菜', 'Greens']], [['milk', '牛奶', 'Milk'], ['fish', '小鱼', 'Small fish'], ['greens', '绿叶菜', 'Greens']], [['meat', '瘦肉', 'Lean meat'], ['beans', '豆类', 'Beans'], ['greens', '绿叶菜', 'Greens']], [['egg', '蛋', 'Egg'], ['meat', '肉', 'Meat'], ['beans', '豆', 'Beans']], [['greens', '蔬菜', 'Vegetables'], ['beans', '豆类', 'Beans'], ['orange', '水果', 'Fruit']], [['orange', '橙', 'Orange'], ['nuts', '坚果', 'Nuts'], ['carrot', '胡萝卜', 'Carrot']]];
  var at = [[0, 2.4, 0.5, 2.7], [0, 2.22, 0.9, 1.6], [0, -0.3, 0.5, 6], [0, 1.15, 0.4, 3.4], [0, 0.3, 0.4, 7.5], [0, 0.45, 0.4, 3.2], [0, 1.2, 0.4, 5.5]];
  var trays = sets.map(function (l, s) {
    var tr = K.group(I.all), a = at[s], wide = a[3] * 0.26, size = a[3] * 0.13;
    l.forEach(function (q, i) { var f = food(tr, q[0], [-wide, a[1] + (i - (l.length - 1) / 2) * a[3] * 0.17, a[2]], size); K.label(f, q[1], q[2], [s]); });
    return tr;
  });
  return { view: SHOT.whole,
    cam: function (s) { return [[0, 0.05, 2.7, -0.12, 2.3, 0.2], [0, 0.02, 1.7, -0.08, 2.2, 0.3], [0, 0.05, 7.5, -0.3, 0, 0], [0, 0.05, 3.4, -0.15, 1.15, 0], [0.1, 0.05, 8.4, -0.3, 0.1, 0], [0, 0.05, 3.2, -0.15, 0.5, 0], [0, 0.05, 6, -0.25, 1.1, 0]][s]; },
    up: function (s, p, t) {
      I.O.brain.visible = s === 0; I.O.eyes.visible = s <= 1; I.O.heart.visible = I.O.lungs.visible = s === 3; ves.visible = s === 3;
      I.O.stomach.visible = I.O.small.visible = I.O.large.visible = I.O.liver.visible = s === 5;
      bones.visible = s === 2; mus.visible = s === 4;
      marks.forEach(function (l, i) { l.forEach(function (o, k) { o.visible = i === s; o.scale.setScalar(1 + Math.sin(t * 4 + k) * 0.2); }); });
      trays.forEach(function (tr, i) { tr.visible = i === s; tr.children.forEach(function (f, k) { f.rotation.y = Math.sin(t * 1.2 + k) * 0.6; }); });
    } };
} });
})();
