/* End-to-end journeys inside a see-through body; the camera follows the traveller */
(function () {
var T = window.THREE, K = window.K, A = K.anat;

K.fade = function (g, o) {
  g.traverse(function (m) { if (m.isMesh) { var c = m.material.clone(); c.transparent = true; c.opacity = Math.min(o, c.opacity); c.depthWrite = false; m.material = c; } });
  return g;
};
/* a round traveller with a face, so children have someone to follow */
function buddy(g, color, r) {
  var b = K.group(g);
  b.skin = new T.Mesh(new T.SphereGeometry(r, 24, 18), new T.MeshStandardMaterial({ color: color, roughness: 0.5 })); b.add(b.skin);
  [-1, 1].forEach(function (k) { K.ball(b, r * 0.24, '#ffffff', [k * r * 0.36, r * 0.2, r * 0.86]); K.ball(b, r * 0.12, '#1a1a1a', [k * r * 0.36, r * 0.2, r * 1.06]); });
  K.torus(b, r * 0.3, r * 0.07, '#7a2f2f', [0, -r * 0.14, r * 0.94], undefined, Math.PI).rotation.z = Math.PI;
  return b;
}
function inside(g) {
  var all = K.group(g);
  var P = K.person(all, { ghost: 0.13, pose: 'a' });
  var O = A.organs(all);
  return { all: all, P: P, O: O };
}
function toilet(g, water) {
  var t = K.group(g);
  K.lathe(t, [[0.42, -1.2], [0.5, -0.95], [0.34, -0.7], [0.55, -0.35], [0.95, 0.15], [1.02, 0.3]], '#f7f9fb');
  K.torus(t, 1.0, 0.11, '#ffffff', [0, 0.32, 0]).rotation.x = Math.PI / 2;
  t.water = K.cyl(t, 0.62, 0.5, 0.06, water, [0, -0.3, 0], { o: 0.8, own: true });
  K.box(t, 1.5, 1.4, 0.55, '#eef1f5', [0, 1.05, -1.3]);
  K.box(t, 0.3, 0.1, 0.12, '#8a949e', [0.45, 1.6, -0.98]);
  return t;
}
function view(th, ph, r, p) { return [th, ph, r, p.x, p.y, p.z]; }
function clock(c, w, h, text, lang) {
  K.text(c, '⏱ ' + text.split('|')[lang === 'en' ? 1 : 0], w / 2, h / 2 + 6, 17);
}
function span(u0, u1, p) { return u0 + (u1 - u0) * K.ease(p); }
K.kit = { buddy: buddy, inside: inside, view: view, toilet: toilet };

K.topic({ id: 'j_food', cat: 'journey', ic: '🍙', t: ['一口饭的旅行：从吃到排出', 'Journey of a bite: eat to poo'],
s: [
['看见、闻到，流口水', 'See it, smell it', '你好！我是小饭团。眼睛看到我、鼻子闻到我，大脑就叫唾液腺准备口水。', 'Hello, I am Riceball! When your eyes and nose notice me, your brain tells your mouth to water.'],
['嘴里嚼一嚼', 'Chomp in the mouth', '牙齿把我嚼碎，口水里的淀粉酶开始把淀粉变成糖，舌头把我搓成一团。', 'Teeth crush me, saliva starts turning starch into sugar and the tongue rolls me into a ball.'],
['滑下食道', 'Down the food pipe', '会厌盖住气管，食道的肌肉一挤一挤，几秒钟就把我送到胃。', 'A flap covers the windpipe and squeezing muscles send me to the stomach in seconds.'],
['胃里大搅拌', 'The stomach churns', '胃壁不停揉我，胃酸和胃蛋白酶开工。过两到四小时，我变成了糊糊。', 'The stomach kneads me with acid and enzymes. After two to four hours I am a thick soup.'],
['胆汁和胰液来了', 'Bile and pancreas juice', '进了小肠开头的十二指肠，肝做的胆汁（存在胆囊）和胰液加进来，把脂肪、蛋白质切得更小。', 'In the first part of the small intestine, bile (made by the liver, stored in the gallbladder) and pancreas juice break fat and protein into tiny pieces.'],
['小肠：营养进血液', 'Small intestine: absorb', '小肠又长又弯，里面的绒毛把营养吸进血液。营养先去肝脏，再送到全身长身体。', 'This long coiled tube has tiny villi that soak nutrients into the blood. They go to the liver first, then feed your whole body.'],
['大肠：收回水分', 'Large intestine: save water', '剩下的渣慢慢走过大肠，水被吸回去，好细菌帮忙分解纤维。', 'Leftovers crawl through the large intestine, which takes water back while friendly bacteria work on fibre.'],
['直肠：想上厕所啦', 'Rectum: time to go', '大便来到直肠，直肠胀起来，神经告诉大脑：该上厕所了。别一直忍着。', 'Poo reaches the rectum. It stretches and nerves tell your brain to find a toilet. Do not keep holding it.'],
['排便', 'Pooing', '你放松肛门的肌肉，大便出去了。软软的、像香蕉的形状通常是健康的。', 'You relax the muscle at the bottom and out it goes. Soft, sausage-shaped poo is usually healthy.'],
['冲水、洗手', 'Flush and wash', '擦干净、冲水，用肥皂洗手20秒。旅行结束！从吃进到排出大约一到三天。', 'Wipe, flush and wash your hands with soap for 20 seconds. Trip over! It takes about one to three days from mouth to toilet.']],
f: [['吃蔬菜水果和喝水，大便更容易排出。', 'Vegetables, fruit and water help poo pass easily.'], ['大便带血、黑色，或肚子痛得厉害，要告诉大人看医生。', 'Blood in poo, black poo or bad tummy pain: tell a grown-up and see a doctor.'], ['小肠比大肠细，却长得多。', 'The small intestine is narrower than the large one but much longer.']],
q: [['营养主要在哪里进血液？', 'Where do nutrients enter the blood?', [['小肠', 'Small intestine'], ['直肠', 'Rectum'], ['食道', 'Food pipe']], 0], ['大肠主要收回什么？', 'What does the large intestine take back?', [['水', 'Water'], ['空气', 'Air'], ['牙齿', 'Teeth']], 0]],
scene: function (g) {
  var I = inside(g); K.fade(I.O.lungs, 0.12); K.fade(I.O.heart, 0.18);
  ['stomach', 'small', 'large', 'eso', 'liver', 'pancreas'].forEach(function (n) { K.fade(I.O[n], n === 'liver' ? 0.35 : 0.5); });
  I.O.brain.visible = true; I.O.kidneys.visible = false; K.fade(I.O.bladder, 0.12);
  var pts = A.esoPts().concat(A.stomachShape ? [[0.18, 0.88, 0.1], [0.2, 0.75, 0.14], [0.08, 0.64, 0.16]] : []).concat(A.smallPts(), A.largePts());
  var cv = K.curve(pts), marks = [];
  function uOf(q) { var best = 0, d = 1e9, v = new T.Vector3(); for (var i = 0; i <= 600; i++) { cv.getPointAt(i / 600, v); var e = v.distanceTo(K.V(q)); if (e < d) { d = e; best = i / 600; } } return best; }
  var uMouthEnd = uOf([0, 1.95, 0.12]), uStom = uOf([0.18, 0.88, 0.1]), uStomEnd = uOf([-0.06, 0.65, 0.14]), uDuo = uOf([-0.14, 0.52, 0.1]), uSiEnd = uOf([-0.25, 0.22, 0.1]), uRect = uOf([0.04, 0.1, 0.02]);
  var me = buddy(I.all, '#fff3dc', 0.06), pos = new T.Vector3();
  var crumbs = []; for (var i = 0; i < 10; i++) crumbs.push(K.ball(I.all, 0.012, '#fff3dc', [0, 0, 0]));
  var juice = [K.flow(I.all, [[-0.14, 0.68, 0.2], [-0.16, 0.62, 0.15], [-0.14, 0.55, 0.11]], 6, '#7fbf3f', 0.016), K.flow(I.all, [[0.06, 0.67, 0.05], [-0.06, 0.63, 0.07], [-0.14, 0.55, 0.11]], 6, '#ffd21f', 0.016)];
  var nut = K.flow(I.all, [[0.02, 0.34, 0.2], [-0.06, 0.55, 0.16], [-0.14, 0.78, 0.12], [-0.02, 1.05, 0.02], [0.05, 1.14, 0.14], [0.05, 1.7, 0.12], [0.02, 2.3, 0.08]], 22, '#ffd21f', 0.018, { e: 1 });
  var wat = K.flow(I.all, [[0.29, 0.4, 0.09], [0.14, 0.45, 0.14], [0.02, 0.5, 0.02]], 9, '#3fa9f5', 0.016, { e: 0.6 });
  var plate = K.group(I.all, [0, 1.86, 0.92]); K.lathe(plate, [[0.001, -0.06], [0.14, -0.05], [0.22, 0.05]], '#7fb0e0'); K.ball(plate, 0.13, '#ffffff', [0, 0.02, 0], undefined, [1.2, 0.7, 1.2]);
  var wc = K.group(g); var bowl = toilet(wc, '#9fd4f5'); bowl.position.y = -0.3;
  var poo = K.group(wc); [[0, 0, 0.26], [0, 0.22, 0.2], [0.03, 0.39, 0.13]].forEach(function (a) { K.ball(poo, a[2], '#7a4a24', [a[0], a[1], 0]); });
  [-1, 1].forEach(function (k) { K.ball(poo, 0.05, '#ffffff', [0.09 * k, 0.1, 0.23]); K.ball(poo, 0.025, '#111111', [0.09 * k, 0.1, 0.275]); });
  var swirl = K.flow(wc, [[0.55, -0.55, 0.1], [0, -0.55, 0.55], [-0.45, -0.57, 0], [0, -0.6, -0.4], [0.3, -0.65, 0], [0, -0.75, 0.15]], 16, '#3fa9f5', 0.07);
  var bubbles = []; for (var b = 0; b < 18; b++) bubbles.push(K.ball(wc, 0.1 + (b % 3) * 0.05, '#ffffff', [0, 0, 0], { o: 0.8 }));
  K.label(me, '小饭团', 'Riceball', [0, 1, 2, 3]);
  K.label([0, 0.95, 0.06], '食道', 'Food pipe', [2]); K.label([0.22, 0.8, 0.2], '胃', 'Stomach', [3]);
  K.label([-0.22, 0.86, 0.15], '肝', 'Liver', [4, 5]); K.label([-0.14, 0.68, 0.24], '胆囊', 'Gallbladder', [4]); K.label([0.12, 0.68, 0.03], '胰脏', 'Pancreas', [4]);
  K.label([0.17, 0.33, 0.2], '小肠', 'Small intestine', [5]); K.label([0.31, 0.45, 0.1], '大肠', 'Large intestine', [6]); K.label([0, -0.12, -0.08], '直肠', 'Rectum', [7]);
  return { view: [0, 0, 9, 0, 0.5, 0],
    cam: function (s) {
      if (s >= 8) return [0.25, 0.45, 6.5, 0, 0, 0];
      var c = [[0.9, 0.05, 2.9], [0.8, 0.05, 1.9], [0.3, 0.05, 3], [0.15, 0.05, 1.9], [-0.2, 0.05, 1.8], [0, 0.05, 2.6], [0.1, 0.05, 2.5], [0.55, 0.05, 2]][s];
      var look = s === 0 ? K.V(0, 1.95, 0.45) : s === 4 ? K.V(-0.04, 0.66, 0.1) : s === 5 ? K.V(0, 0.62, 0.1) : s === 6 ? K.V(0, 0.36, 0.1) : pos;
      return view(c[0], c[1], c[2], look);
    },
    up: function (s, p, t) {
      I.all.visible = s < 8; wc.visible = s >= 8;
      plate.visible = s === 0;
      var u = [0, span(0, uMouthEnd, p), span(uMouthEnd, uStom, p), uStom + (uStomEnd - uStom) * K.ease(Math.max(0, p * 2 - 1)), span(uStomEnd, uDuo, p), span(uDuo, uSiEnd, p), span(uSiEnd, uOf([0.18, 0.07, 0.07]), p), span(uRect, 0.985, p), 1, 1][s];
      cv.getPointAt(u, pos);
      if (s === 0) pos.set(0, 1.95 + Math.sin(t * 3) * 0.02, 0.9);
      if (s === 1) { pos.z = Math.max(pos.z, 0.34 - p * 0.22); pos.y += Math.abs(Math.sin(t * 9)) * 0.02 * (1 - p); }
      if (s === 3) { pos.x += Math.cos(t * 2.4) * 0.05 * (1 - p); pos.y += Math.sin(t * 3.1) * 0.035 * (1 - p); }
      me.position.copy(pos); me.position.z += 0.02;
      var k = [1.5, 1, 0.9, 1 - p * 0.15, 0.8, 0.8 - p * 0.3, 0.8, 0.9][s] || 1; me.scale.setScalar(k);
      me.skin.material.color.set(s < 3 ? '#fff3dc' : s < 5 ? '#e9d08f' : s < 6 ? '#d3a95a' : '#8a5a2e');
      crumbs.forEach(function (c, i) { c.visible = s === 1 || s === 3; var a = t * 4 + i * 0.63; c.position.set(pos.x + Math.cos(a) * (0.05 + (i % 3) * 0.015), pos.y + Math.sin(a * 1.3) * 0.045, pos.z + Math.sin(a) * 0.04); });
      I.O.stomach.scale.setScalar(1); juice.forEach(function (j) { j.visible = s === 4; j.run(t, 0.5); });
      nut.visible = s === 5; nut.run(t, 0.16); wat.visible = s === 6; wat.run(t, 0.35);
      if (wc.visible) {
        var drop = K.ease(Math.min(1, p * 1.5));
        poo.visible = s === 8 || (s === 9 && p < 0.35); poo.position.set(0, s === 8 ? K.lerp(2.2, -0.3, drop) : -0.3 - p * 2, 0); poo.rotation.y = s === 9 ? p * 14 : Math.sin(t * 2) * 0.2;
        swirl.visible = s === 9 && p < 0.55; swirl.run(t, 0.8);
        bubbles.forEach(function (m, i) { var v = (t * 0.3 + i / 18) % 1; m.visible = s === 9 && p >= 0.55; m.position.set(Math.sin(i * 2.4) * (0.4 + v), 0.3 + v * 1.8, Math.cos(i * 2.4) * 0.5 + 0.3); });
      }
    },
    panel: function (c, w, h, s, p, t, lang) { clock(c, w, 40, ['开始|Start', '0–1 分钟|0–1 minute', '约 10 秒|About 10 seconds', '2–4 小时|2–4 hours', '约 4 小时|About 4 hours', '4–8 小时|4–8 hours', '12–36 小时|12–36 hours', '1–2 天|1–2 days', '1–3 天|1–3 days', '完成！|Done!'][s], lang); },
    panelH: 40 };
} });

K.topic({ id: 'j_water', cat: 'journey', ic: '🥤', t: ['一杯水的旅行：从喝到尿', 'Journey of a drink: sip to pee'],
s: [
['喝一口', 'Take a sip', '嗨，我是小水滴！你口渴了，大脑叫你喝水。', 'Hi, I am Droplet! You felt thirsty, so your brain asked for a drink.'],
['到胃里', 'Into the stomach', '我很快滑过食道，到胃里停一小会儿。', 'I slide down the food pipe and pause in the stomach for a moment.'],
['小肠吸进血液', 'Into the blood', '大部分水在小肠被吸收，钻进血管。', 'Most water is absorbed in the small intestine and slips into the blood.'],
['心脏泵到全身', 'Pumped everywhere', '血液回到心脏，再被泵到全身：大脑、肌肉、皮肤都需要我。', 'Blood carries me to the heart, which pumps me to the brain, muscles and skin.'],
['肾脏过滤', 'The kidney filter', '血流经过肾脏，多余的水和废物被滤出来变成尿。', 'As blood passes the kidneys, spare water and waste are filtered out as urine.'],
['流进膀胱', 'Into the bladder', '尿沿着输尿管一滴滴流进膀胱。膀胱胀了，你就想上厕所。', 'Urine drips down two tubes into the bladder. When it stretches, you want to go.'],
['排尿', 'Peeing', '膀胱挤一挤，尿经尿道出去。淡黄色最好。记得冲水洗手。', 'The bladder squeezes and urine leaves through the urethra. Pale yellow is best. Flush and wash.']],
f: [['不是每一口水都马上变成尿，很多会留在身体里用。', 'Not every sip becomes pee at once: much of it stays to be used.'], ['尿尿时会痛，要告诉大人。', 'Tell a grown-up if peeing hurts.']],
q: [['尿在哪里制造？', 'Where is urine made?', [['肾', 'Kidneys'], ['膀胱', 'Bladder'], ['胃', 'Stomach']], 0], ['膀胱的工作是？', 'The bladder\'s job is to?', [['储存尿', 'Store urine'], ['消化饭', 'Digest rice']], 0]],
scene: function (g) {
  var I = inside(g);
  ['stomach', 'small', 'eso', 'kidneys', 'heart', 'bladder', 'large', 'liver', 'lungs'].forEach(function (n) { K.fade(I.O[n], n === 'lungs' || n === 'liver' || n === 'large' ? 0.14 : 0.55); });
  I.O.pancreas.visible = I.O.gall.visible = I.O.eyes.visible = I.O.brain.visible = false;
  var vs = A.vessels(I.all); K.fade(vs, 0.3);
  var paths = [
    [[0, 2.0, 0.6], [0, 2.0, 0.3]].concat([[0, 1.95, 0.12]]),
    A.esoPts().concat([[0.18, 0.88, 0.1], [0.2, 0.75, 0.14], [0.08, 0.64, 0.16]]),
    A.smallPts().slice(0, 16),
    [[0.05, 0.4, 0.16], [-0.06, 0.55, 0.0], [-0.08, 0.95, -0.04], [-0.02, 1.15, 0.12], [0.05, 1.2, 0.14], [0.02, 1.36, 0.1], [0.05, 1.65, 0.1], [0.08, 1.9, 0.08], [0.11, 2.2, 0.05], [0.04, 2.45, 0.05]],
    [[0.05, 1.12, 0.14], [0.06, 0.9, -0.07], [0.04, 0.7, -0.07], [0.12, 0.69, -0.1], [0.19, 0.69, -0.1]],
    [[0.19, 0.69, -0.1], [0.15, 0.62, -0.09], [0.11, 0.4, -0.07], [0.09, 0.14, 0], [0.02, 0.05, 0.08]]].map(function (a) { return K.curve(a); });
  var me = buddy(I.all, '#5bbcf7', 0.055), pos = new T.Vector3();
  var trail = []; for (var i = 0; i < 9; i++) trail.push(K.ball(I.all, 0.017, '#3fa9f5', [0, 0, 0], { e: 0.7 }));
  var glass = K.group(I.all, [0, 1.9, 0.72]); K.cyl(glass, 0.13, 0.1, 0.28, '#dbeefa', [0, 0, 0], { o: 0.35 }, true); K.cyl(glass, 0.11, 0.095, 0.2, '#6cc4f7', [0, -0.03, 0], { o: 0.8 });
  var wc = K.group(g); var bowl = toilet(wc, '#cfeafa'); bowl.position.y = -0.3;
  var stream = K.flow(wc, [[0, 2.3, 0], [0, 1.4, 0.05], [0.02, 0.4, 0.05], [0, -0.55, 0]], 24, '#f5d327', 0.07);
  K.label(me, '小水滴', 'Droplet', [0, 1, 2, 3, 4, 5]);
  K.label([0.22, 0.82, 0.2], '胃', 'Stomach', [1]); K.label([0.16, 0.34, 0.2], '小肠', 'Small intestine', [2]); K.label([0.08, 1.1, 0.25], '心脏', 'Heart', [3]);
  K.label([0.26, 0.72, -0.1], '肾', 'Kidney', [4, 5]); K.label([0, -0.02, 0.18], '膀胱', 'Bladder', [5]);
  return { view: [0, 0, 9, 0, 0.6, 0],
    cam: function (s) {
      if (s === 6) return [0.25, 0.4, 6.5, 0, 0, 0];
      var c = [[0.9, 0.05, 2.6], [0.15, 0.05, 2.8], [0, 0.05, 2.2], [0, 0.05, 5], [0.5, 0.05, 1.9], [0, 0.05, 2.4]][s];
      var look = s === 0 ? K.V(0, 1.95, 0.4) : s === 3 ? K.V(0, 1.4, 0) : s === 2 ? K.V(0, 0.42, 0.1) : s === 5 ? K.V(0.04, 0.34, 0) : pos;
      return view(c[0], c[1], c[2], look);
    },
    up: function (s, p, t) {
      I.all.visible = s < 6; wc.visible = s === 6; glass.visible = s === 0; glass.rotation.x = -K.ease(p) * 0.7;
      if (s < 6) { paths[s].getPointAt(K.ease(p), pos); me.position.copy(pos); me.position.z += 0.02; trail.forEach(function (d, i) { paths[s].getPointAt((t * 0.3 + i / 9) % 1, d.position); d.position.z += 0.02; }); }
      vs.visible = s === 3 || s === 4;
      I.O.bladder.scale.setScalar(1); I.O.bladder.scale.set(0.1, 0.085, 0.085).multiplyScalar(s === 5 ? 0.6 + p * 0.55 : 0.75);
      I.O.kidneys.scale.setScalar(1);
      stream.visible = s === 6 && p < 0.8; stream.run(t, 0.9);
      if (s === 6) bowl.water.material.color.set(p > 0.8 ? '#cfeafa' : '#e8ec9a');
    } };
} });

K.topic({ id: 'j_air', cat: 'journey', ic: '🌬️', t: ['一口气的旅行：氧气到全身', 'Journey of a breath'],
s: [
['鼻子吸气', 'In through the nose', '我是小氧气！鼻子把我吸进来，鼻毛和黏液先挡住灰尘。', 'I am Little Oxygen! Your nose draws me in while hairs and mucus catch dust.'],
['走过气管', 'Down the windpipe', '我沿着有软骨圈撑开的气管往下走。', 'I rush down the windpipe, held open by rings of cartilage.'],
['进入肺泡', 'Into an air sac', '支气管越分越细，最后到达肺泡。', 'The tubes branch smaller and smaller until I reach an air sac.'],
['跳上红细胞', 'Hop on a red cell', '我穿过薄薄的壁，搭上红细胞，血变得更鲜红，流向心脏。', 'I cross the thin wall, board a red cell, turning the blood bright red, and head for the heart.'],
['心脏泵出去', 'The heart pumps', '心脏“扑通”一下，把我送到大脑和全身。', 'With a lub-dub the heart shoots me to the brain and the whole body.'],
['细胞用掉氧气', 'Cells use it', '腿上的肌肉细胞用我和糖产生能量，同时产生二氧化碳。', 'A leg muscle cell uses me with sugar to make energy, leaving carbon dioxide.'],
['呼出二氧化碳', 'Breathe out', '二氧化碳坐血液回到肺，跟着你呼气出去。树和植物会用它。', 'Carbon dioxide rides the blood back to the lungs and leaves as you breathe out. Plants use it.']],
f: [['血液绕身体一圈大约只要一分钟。', 'Blood makes a round of your body in about a minute.'], ['空气里大约五分之一是氧气。', 'About one fifth of air is oxygen.']],
q: [['氧气靠什么运到全身？', 'What carries oxygen around?', [['红细胞', 'Red cells'], ['口水', 'Saliva']], 0], ['呼出的气里比较多？', 'You breathe out more?', [['二氧化碳', 'Carbon dioxide'], ['糖', 'Sugar']], 0]],
scene: function (g) {
  var I = inside(g);
  ['lungs', 'heart'].forEach(function (n) { K.fade(I.O[n], n === 'lungs' ? 0.34 : 0.6); });
  ['stomach', 'small', 'large', 'liver', 'eso', 'kidneys', 'pancreas', 'gall', 'bladder', 'eyes'].forEach(function (n) { I.O[n].visible = false; });
  var vs = A.vessels(I.all); K.fade(vs, 0.32);
  var J = window.MESH.joints, k = J['l-knee'], h = J['l-upper-leg'];
  var paths = [
    [[0, 2.1, 0.85], [0, 2.1, 0.52], [0, 2.14, 0.35], [0, 2.08, 0.15], [0, 1.93, 0.07]],
    [[0, 1.93, 0.07], [0, 1.65, 0.08], [0, 1.42, 0.05]],
    [[0, 1.42, 0.05], [0.09, 1.34, 0.04], [0.19, 1.24, 0.03], [0.27, 1.12, 0.07]],
    [[0.27, 1.12, 0.07], [0.19, 1.14, 0.12], [0.08, 1.14, 0.15]],
    [[0.05, 1.12, 0.14], [0.02, 1.36, 0.1], [0.08, 1.42, 0.02], [0.08, 1.3, -0.08], [0.05, 0.9, -0.07], [0.02, 0.33, 0], [0.19, 0.16, 0.12], [h[0] - 0.06, h[1] - 0.3, h[2] + 0.09], [(h[0] + k[0]) / 2, (h[1] + k[1]) / 2, 0.14]],
    [[(h[0] + k[0]) / 2, (h[1] + k[1]) / 2, 0.14], [(h[0] + k[0]) / 2 + 0.06, (h[1] + k[1]) / 2, 0.18]],
    [[(h[0] + k[0]) / 2, (h[1] + k[1]) / 2, 0.14], [0.14, 0.14, 0.1], [-0.05, 0.5, -0.02], [-0.08, 0.95, -0.04], [0.2, 1.2, 0.06], [0, 1.42, 0.05], [0, 1.93, 0.07], [0, 2.14, 0.35], [0, 2.1, 0.9]]].map(function (a) { return K.curve(a); });
  var me = buddy(I.all, '#ff6b6b', 0.058), pos = new T.Vector3();
  var trail = []; for (var i = 0; i < 12; i++) trail.push(K.ball(I.all, 0.017, '#4db4ff', [0, 0, 0], { e: 0.8 }));
  var cell = K.group(I.all, [(h[0] + k[0]) / 2 + 0.06, (h[1] + k[1]) / 2, 0.16]); K.ball(cell, 0.13, '#e98a8a', [0, 0, 0], { o: 0.4, own: true }, [1, 1.5, 1]);
  var spark = []; for (var j = 0; j < 8; j++) spark.push(K.ball(cell, 0.017, '#ffd21f', [0, 0, 0], { e: 1 }));
  K.label(me, '小氧气', 'Oxygen', [0, 1, 2, 3, 4]);
  K.label([0, 1.65, 0.14], '气管', 'Windpipe', [1]); K.label([0.36, 1.3, 0.1], '肺', 'Lung', [2, 3]); K.label([0.08, 1.02, 0.25], '心脏', 'Heart', [3, 4]);
  K.label(cell, '肌肉细胞', 'Muscle cell', [5]);
  return { view: [0, 0, 9, 0, 0.6, 0],
    cam: function (s) {
      var c = [[1.1, 0.05, 2.4], [0.3, 0.05, 2.5], [0, 0.05, 2], [-0.2, 0.05, 1.9], [0, 0.05, 5.5], [0, 0.05, 2], [0.5, 0.05, 6]][s];
      var look = s === 4 ? K.V(0.1, 0.7, 0) : s === 6 ? K.V(0, 0.85, 0.2) : s === 0 ? K.V(0, 2.05, 0.4) : pos;
      return view(c[0], c[1], c[2], look);
    },
    up: function (s, p, t) {
      paths[s].getPointAt(s === 5 ? 0 : K.ease(p), pos); me.position.copy(pos); me.position.z += 0.02;
      me.visible = s < 6; me.scale.setScalar(s === 5 ? Math.max(0.05, 1 - p) : 1);
      me.skin.material.color.set(s < 3 ? '#8fd0ff' : '#ff6b6b');
      vs.visible = s >= 3; cell.visible = s === 5;
      trail.forEach(function (d, i) { d.visible = s !== 5; paths[s].getPointAt((t * 0.22 + i / 12) % 1, d.position); d.material = K.m(s === 6 ? '#8a8f98' : s >= 3 ? '#e23b3b' : '#4db4ff', { e: 0.7 }); });
      spark.forEach(function (m, i) { var a = t * 3 + i * 0.8, r = 0.04 + ((t + i * 0.2) % 1) * 0.16; m.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * r, 0.06); });
      I.O.heart.scale.setScalar(1);
    } };
} });

K.topic({ id: 'j_kick', cat: 'journey', ic: '⚡', t: ['看见球到踢出去：信号的旅行', 'See the ball, kick the ball'],
s: [
['球来了', 'Here comes the ball', '我是小电信号！足球反射的光进入你的眼睛。', 'I am Zappy, a nerve signal! Light bouncing off the ball enters your eyes.'],
['眼睛到大脑后面', 'Eyes to the back of the brain', '我沿视神经跑到大脑后面的视觉区：“看到啦，是球！”', 'I race along the optic nerve to the vision area at the back: "It is a ball!"'],
['大脑做决定', 'The brain decides', '前面的额叶决定：踢！运动区发出命令。', 'The front of the brain decides to kick and the motor area sends the order.'],
['走过脊髓', 'Down the spinal cord', '命令沿着脊柱里的脊髓往下冲。', 'The order shoots down the spinal cord inside your backbone.'],
['沿神经到腿', 'Along the nerve to the leg', '我转进通往腿的神经，一直跑到大腿肌肉。', 'I turn into the leg nerve and run to the thigh muscles.'],
['踢！', 'Kick!', '肌肉一收缩，腿甩出去，球飞起来。从看到到踢出，不到一秒！', 'The muscles contract, the leg swings and the ball flies. From seeing to kicking takes less than a second!']],
f: [['有些神经信号每秒能跑一百米以上。', 'Some nerve signals travel over 100 metres a second.'], ['小脑一直在帮你保持平衡。', 'Your cerebellum keeps you balanced all the while.']],
q: [['看见东西的区域在大脑？', 'The vision area is at the?', [['后面', 'Back'], ['前面', 'Front']], 0], ['命令从大脑下到腿要经过？', 'The order goes down through the?', [['脊髓', 'Spinal cord'], ['胃', 'Stomach']], 0]],
scene: function (g) {
  var I = K.group(g); K.person(I, { ghost: 0.13, pose: 'a' });
  var br = K.anat.brain(I); K.fade(br, 0.55);
  var sk = K.anat.skeleton(I); K.fade(sk, 0.2); var nv = K.anat.nerves(I); K.fade(nv, 0.6);
  ['l', 'r'].forEach(function (s) { var e = window.MESH.joints[s + '-eye']; K.ball(I, 0.055, '#f7f4ef', e); K.ball(I, 0.026, '#2f6fa8', [e[0], e[1], e[2] + 0.042]); });
  var leg = nv.paths[4].curve;
  var paths = [K.curve([[0.5, 2.0, 2.6], [0.1, 2.22, 0.45]]), K.curve([[0.094, 2.23, 0.4], [0.06, 2.3, 0.15], [0.1, 2.38, -0.05], [0.02, 2.4, -0.14]]), K.curve([[0.02, 2.4, -0.14], [0.14, 2.52, 0.0], [0.05, 2.46, 0.27], [0.06, 2.57, 0.06]]), K.curve([[0.06, 2.57, 0.06], [0, 2.3, -0.04], [0, 2.0, -0.08], [0, 1.55, -0.14], [0, 1.0, -0.14], [0, 0.38, -0.1]]), leg];
  var me = buddy(g, '#ffd21f', 0.055), pos = new T.Vector3();
  var tail = []; for (var i = 0; i < 7; i++) tail.push(K.ball(g, 0.025, '#ffb000', [0, 0, 0], { e: 1 }));
  var outer = K.group(g); var P = K.person(outer, { shorts: true, shirt: '#d8462f' }); outer.rotation.y = Math.PI / 2;
  var ball = K.group(g); K.ball(ball, 0.3, '#ffffff'); for (var b = 0; b < 10; b++) { var y = 1 - (b + 0.5) / 5, q = Math.sqrt(1 - y * y), a = b * 2.4; K.ball(ball, 0.085, '#222222', [Math.cos(a) * q * 0.255, y * 0.255, Math.sin(a) * q * 0.255]); }
  K.label(me, '小电信号', 'Zappy', [0, 1, 2, 3, 4]); K.label([0, 2.42, -0.2], '视觉区', 'Vision area', [1]); K.label([0.04, 2.5, 0.3], '额叶', 'Frontal lobe', [2]); K.label([0, 1.0, -0.15], '脊髓', 'Spinal cord', [3]); K.label([0.42, -0.6, -0.05], '腿的神经', 'Leg nerve', [4]);
  return { view: [0, 0, 9, 0, 0.3, 0],
    cam: function (s) {
      if (s === 5) return [0.15, 0.08, 10, 0.5, -0.2, 0];
      var c = [[1.25, 0.1, 5.5], [1.45, 0.1, 2], [1.3, 0.15, 2], [1.0, 0.05, 3.6], [0.4, 0.05, 3.4]][s];
      return view(c[0], c[1], c[2], s === 0 ? K.V(0.2, 2.1, 1.3) : pos);
    },
    up: function (s, p, t) {
      I.visible = s < 5; outer.visible = s === 5; me.visible = s < 5;
      if (s < 5) { var u = K.ease(p); paths[s].getPointAt(u, pos); me.position.copy(pos); me.scale.setScalar(1 + Math.sin(t * 16) * 0.12); tail.forEach(function (d, i) { paths[s].getPointAt(Math.max(0, u - (i + 1) * 0.035), d.position); d.visible = u > 0.02; }); }
      else tail.forEach(function (d) { d.visible = false; });
      br.visible = s < 4;
      if (s === 0) { ball.visible = true; ball.position.set(0.5, 2.0 - 0.0, 2.9 - K.ease(p) * 0.4); ball.scale.setScalar(0.8); }
      else if (s === 5) {
        var c = (t * 0.45) % 1, hip = c < 0.45 ? K.ease(c / 0.45) * 0.9 : c < 0.65 ? 0.9 - K.ease((c - 0.45) / 0.2) * 1.8 : -0.9 * (1 - K.ease((c - 0.65) / 0.35));
        P.hipR.rotation.x = hip; P.kneeR.rotation.x = c < 0.45 ? K.ease(c / 0.45) * 1.6 : c < 0.62 ? 1.6 * (1 - K.ease((c - 0.45) / 0.17)) : 0.1;
        P.kneeL.rotation.x = 0.15; P.shL.rotation.z = -0.8; P.shR.rotation.z = 0.7; P.body.rotation.x = c > 0.55 ? -0.12 : 0.08;
        var fly = c > 0.55 ? (c - 0.55) / 0.45 : 0; ball.visible = true; ball.scale.setScalar(1.1); ball.position.set(0.95 + fly * 3.6, -2.28 + Math.sin(fly * Math.PI * 0.75) * 2.2, 0); ball.rotation.z = -fly * 9;
      } else ball.visible = false;
    } };
} });
})();
