(function () {
var T = window.THREE, K = window.K;

/* head seen from the side, facing +x; returns parts */
K.headSide = function (g, o) {
  o = o || {};
  var H = {};
  K.ball(g, 1.9, '#e8b08a', [-0.2, 0.7, -0.35], { o: 0.28 }, [1.05, 1.1, 0.8]);
  K.rod(g, [-0.5, -0.7, -0.4], [-0.5, -2.6, -0.4], 0.75, '#e8b08a', { o: 0.22 });
  K.ball(g, 0.3, '#e8b08a', [1.75, 0.45, -0.2], { o: 0.6 });
  H.upper = K.group(g); H.lower = K.group(g);
  for (var i = 0; i < 4; i++) {
    K.box(H.upper, 0.17, 0.26, 0.3, '#fffaf0', [0.75 + i * 0.22, -0.05, 0]);
    K.box(H.lower, 0.17, 0.26, 0.3, '#fffaf0', [0.75 + i * 0.22, -0.62, 0]);
  }
  H.tongue = K.blob(g, 0.55, '#e0707c', 0.05, [0.7, -0.75, 0], null, [1.45, 0.45, 0.8]);
  return H;
};

K.topic({ id: 'chew', cat: 'food', ic: '🍎', t: ['咀嚼和吞咽', 'Chewing and swallowing'],
s: [
['咬一口', 'Take a bite', '眼睛看、鼻子闻，嘴里已经开始流口水。门牙把食物咬下来。', 'Seeing and smelling food already makes your mouth water. Front teeth bite off a piece.'],
['嚼碎加口水', 'Chew and mix', '臼齿磨碎食物，唾液把它弄湿。唾液里的淀粉酶开始把淀粉变成糖，所以白饭嚼久了会甜。', 'Molars grind the food and saliva wets it. An enzyme in saliva starts turning starch into sugar, so rice tastes sweet if you chew long.'],
['舌头卷成团', 'Tongue makes a ball', '舌头把嚼好的食物卷成一个软团，推向喉咙后面。', 'The tongue rolls the chewed food into a soft ball and pushes it to the back.'],
['关上气管的盖子', 'The lid closes', '吞咽时会厌盖住气管，软腭挡住鼻腔。这样食物才不会走错路。', 'As you swallow, a flap called the epiglottis covers the windpipe and the soft palate blocks the nose, so food takes the right road.'],
['食道蠕动', 'Squeezed down', '食道的肌肉像波浪一样挤压，把食物送到胃里。倒立也吞得下去。', 'Muscles of the food pipe squeeze in waves to push food to the stomach. It works even upside down.']],
f: [['一天大约分泌1升口水。', 'You make about a litre of saliva a day.'], ['吃东西时大笑，会厌可能来不及盖好，就会呛到。', 'Laughing while eating can let food go the wrong way, so you choke and cough.'], ['慢慢嚼，胃更轻松。', 'Chewing well makes the stomach\'s job easier.']],
q: [['什么盖住气管？', 'What covers the windpipe when you swallow?', [['会厌', 'Epiglottis'], ['舌头尖', 'Tongue tip'], ['嘴唇', 'Lips']], 0], ['食物靠什么走到胃？', 'How does food reach the stomach?', [['只靠重力', 'Gravity only'], ['肌肉挤压', 'Muscle squeezing'], ['呼吸', 'Breathing']], 1]],
scene: function (g) {
  var H = K.headSide(g);
  var gullet = K.tube(g, [[-0.35, -0.6, 0], [-0.75, -1.3, 0], [-0.8, -2.4, 0], [-0.75, -3.2, 0]], 0.33, '#e98d8d', { o: 0.45, side: 1 });
  K.tube(g, [[-0.15, -0.9, 0.05], [0.0, -1.7, 0.05], [0.0, -3.2, 0.05]], 0.24, '#a9c7e8', { o: 0.55, side: 1 });
  K.tube(g, [[1.6, 0.5, 0], [0.5, 0.75, 0], [-0.4, 0.5, 0], [-0.5, -0.5, 0]], 0.14, '#a9c7e8', { o: 0.4 });
  var flap = K.group(g, [-0.02, -0.95, 0]); K.box(flap, 0.55, 0.1, 0.5, '#f2a03d', [-0.27, 0, 0]);
  var apple = K.ball(g, 0.42, '#d8362f', [3, -0.3, 0]); K.rod(apple, [0, 0.35, 0], [0.1, 0.62, 0], 0.04, '#5a3b1f');
  var crumbs = []; for (var i = 0; i < 9; i++) crumbs.push(K.ball(g, 0.13, '#f4d58d', [0, 0, 0]));
  var drops = []; for (var j = 0; j < 8; j++) drops.push(K.ball(g, 0.07, '#7cc8f0', [0, 0, 0], { e: 0.4 }));
  var bolus = K.blob(g, 0.28, '#d9a760', 0.18, [0.5, -0.4, 0]);
  var path = K.curve([[0.9, -0.35, 0], [0.2, -0.3, 0], [-0.35, -0.6, 0], [-0.75, -1.3, 0], [-0.8, -2.4, 0], [-0.75, -3.2, 0]]);
  var rings = [K.torus(g, 0.34, 0.09, '#c4535e', [0, 0, 0]), K.torus(g, 0.34, 0.07, '#c4535e', [0, 0, 0])];
  K.label(H.upper.children[2], '牙齿', 'Teeth', [0, 1]);
  K.label(H.tongue, '舌头', 'Tongue', [0, 2]);
  K.label([0.2, -0.2, 0.4], '唾液', 'Saliva', [1]);
  K.label(flap, '会厌', 'Epiglottis', [3]);
  K.label([0, -2.2, 0.3], '气管', 'Windpipe', [3, 4]);
  K.label([-0.8, -2.0, 0.3], '食道', 'Food pipe', [3, 4]);
  return { view: [0, 0.05, 10, 0.2, -0.6, 0], views: { 1: [0.15, 0.1, 6.5, 0.8, -0.3, 0], 3: [0, 0.05, 7.5, -0.2, -1, 0], 4: [0, 0, 9, -0.4, -1.6, 0] },
    up: function (s, p, t) {
      apple.visible = s === 0; apple.position.x = K.lerp(3.3, 1.75, K.ease(p * 2));
      var bite = s === 0 ? Math.max(0, Math.sin(t * 3)) * 0.22 : s === 1 ? Math.abs(Math.sin(t * 6)) * 0.22 : 0;
      H.lower.position.y = -bite; H.tongue.position.y = -0.75 - bite * 0.5 + (s === 2 ? K.ease(p) * 0.25 : 0);
      crumbs.forEach(function (c, i) { c.visible = s === 1; var k = 1 - K.ease(p) * 0.7; c.position.set(0.9 + Math.sin(t * 3 + i * 2) * 0.45 * k + 0.1, -0.33 + Math.cos(t * 4 + i) * 0.14, Math.sin(i) * 0.2); c.scale.setScalar(k + 0.3); });
      drops.forEach(function (d, i) { var u = (t * 0.5 + i / 8) % 1; d.visible = s === 1 || s === 0; d.position.set(0.1 + u * 1.1, -0.1 - u * 0.45, 0.25 - (i % 2) * 0.5); });
      bolus.visible = s >= 2;
      var u = s === 2 ? K.ease(p) * 0.22 : s === 3 ? 0.22 + K.ease(p) * 0.25 : s === 4 ? 0.47 + ((t * 0.18) % 1) * 0.53 : 0;
      path.getPoint(u, bolus.position);
      flap.rotation.z = s === 3 ? -K.ease(p * 3) * 0.1 : -1.1; flap.position.x = s === 3 ? 0.1 : -0.02;
      rings.forEach(function (r, i) { r.visible = s === 4; path.getPoint(Math.max(0.4, u - 0.07 - i * 0.09), r.position); r.rotation.x = Math.PI / 2; });
    } };
} });

/* the gut, shared look */
K.gut = function (g) {
  var G = {};
  G.gullet = K.tube(g, [[0, 3.2, 0], [0, 2.2, 0], [0.35, 1.7, 0]], 0.17, '#e98d8d');
  G.stom = K.tube(g, [[0.3, 1.85, 0], [0.95, 1.6, 0], [0.95, 1.0, 0], [0.3, 0.75, 0], [-0.25, 0.85, 0]], 0.42, '#e8707a', { o: 0.62 });
  G.liver = K.blob(g, 0.85, '#8c3f32', 0.06, [-0.95, 1.45, -0.25], null, [1.35, 0.7, 0.6]);
  G.gall = K.ball(g, 0.22, '#5f9b4a', [-0.75, 0.9, 0.25], null, [0.8, 1.3, 0.8]);
  G.panc = K.blob(g, 0.3, '#f0c05a', 0.15, [0.45, 0.45, -0.3], null, [2.4, 0.7, 0.8]);
  var si = [[-0.25, 0.85, 0], [-0.7, 0.4, 0.1]];
  for (var r = 0; r < 5; r++) { var y = 0.15 - r * 0.38, d = r % 2 ? -1 : 1; si.push([-0.95 * d, y, 0.2], [0, y - 0.1, 0.45], [0.95 * d, y - 0.18, 0.2]); }
  si.push([-0.6, -1.95, 0.1], [-1.4, -1.9, 0]);
  G.small = K.tube(g, si, 0.17, '#f29a9a', { o: 0.75 });
  G.large = K.tube(g, [[-1.4, -1.9, 0], [-1.55, -0.6, 0], [-1.45, 0.35, 0], [0, 0.3, -0.25], [1.45, 0.35, 0], [1.55, -0.9, 0], [1.3, -2, 0], [0.3, -2.2, 0], [0, -3.0, 0]], 0.3, '#c98a9d', { o: 0.55 });
  return G;
};

K.topic({ id: 'digest', cat: 'food', ic: '🍽️', t: ['消化之旅', 'The journey of digestion'],
s: [
['下到胃里', 'Into the stomach', '食物经过食道，几秒钟就到胃。胃像一个有弹性的袋子。', 'Food slides down the food pipe in seconds into the stomach, a stretchy bag.'],
['胃里搅拌', 'Churning', '胃壁不停搅拌，胃酸杀菌，胃蛋白酶开始切开蛋白质。大约2到4小时后变成糊状。', 'The stomach churns, acid kills germs and pepsin starts cutting up protein. In 2 to 4 hours the meal is a thick soup.'],
['肝和胰来帮忙', 'Helpers join in', '在小肠开头，肝脏做的胆汁分解脂肪，胰脏送来多种消化酶。', 'At the start of the small intestine, bile from the liver breaks up fat and the pancreas adds more enzymes.'],
['小肠吸收', 'Absorbing food', '小肠有好几米长，里面布满小绒毛，把糖、氨基酸和脂肪吸进血液和淋巴。', 'The small intestine is several metres long, lined with tiny finger-like villi that soak sugar, amino acids and fat into blood and lymph.'],
['大肠收水', 'Large intestine', '剩下的渣来到大肠，水分被吸回。这里住着很多帮忙的好细菌。', 'Leftovers reach the large intestine, which takes back water. Trillions of helpful bacteria live here.'],
['排出去', 'Out it goes', '没用的部分变成大便。吃下到排出大约需要1到3天。多吃蔬果和喝水可以防便秘。', 'What is left becomes poo. The whole trip takes about 1 to 3 days. Fruit, vegetables and water help prevent constipation.']],
f: [['胃里有一层黏液，保护自己不被胃酸伤到。', 'A layer of mucus stops the stomach from digesting itself.'], ['肚子咕噜叫是肠胃在推动气体和液体。', 'Tummy rumbles are gas and liquid being pushed along.'], ['放屁是细菌分解食物产生的气体。', 'Gas comes from bacteria breaking down food and from swallowed air.'], ['大便的棕色来自胆汁。', 'The brown colour of poo comes from bile.']],
q: [['营养主要在哪里吸收？', 'Where are most nutrients absorbed?', [['胃', 'Stomach'], ['小肠', 'Small intestine'], ['食道', 'Food pipe']], 1], ['胆汁帮助分解？', 'Bile helps break up?', [['脂肪', 'Fat'], ['水', 'Water'], ['空气', 'Air']], 0]],
scene: function (g) {
  var G = K.gut(g);
  var food = []; for (var i = 0; i < 12; i++) food.push(K.ball(g, 0.13, ['#e0a84a', '#7ab648', '#d8623f'][i % 3], [0, 0, 0], { e: 0.2 }));
  var bile = K.flow(g, [[-0.75, 0.9, 0.25], [-0.5, 0.65, 0.3], [-0.3, 0.8, 0.1]], 5, '#8fd04f', 0.08);
  var enz = K.flow(g, [[0.45, 0.45, -0.2], [0, 0.6, 0.1], [-0.3, 0.8, 0.1]], 5, '#ffe04a', 0.08);
  var nut = []; for (var n = 0; n < 24; n++) nut.push(K.ball(g, 0.07, '#ffd21f', [0, 0, 0], { e: 0.8 }));
  var bac = [0, 1, 2, 3, 4, 5].map(function (i) { return K.germ(g, '#4a9a57', [0, 0, 0], 0.3); });
  var path = K.curve([[0, 3.2, 0.3], [0, 2.2, 0.3], [0.7, 1.5, 0.45], [0.7, 1.0, 0.45], [-0.1, 0.85, 0.4]]);
  K.label(G.stom, '胃', 'Stomach', [0, 1]);
  K.label([0, 2.6, 0.2], '食道', 'Food pipe', [0]);
  K.label(G.liver, '肝', 'Liver', [2]);
  K.label(G.gall, '胆囊', 'Gallbladder', [2]);
  K.label([1, 0.45, 0], '胰脏', 'Pancreas', [2]);
  K.label([0.95, -0.6, 0.4], '小肠', 'Small intestine', [3]);
  K.label([-1.55, -0.6, 0.3], '大肠', 'Large intestine', [4]);
  K.label([0, -2.9, 0.4], '肛门', 'Anus', [5]);
  function onTube(c, mesh, u, r, a) { mesh.geometry.parameters.path.getPointAt(Math.max(0, Math.min(1, u)), c.position); c.position.z += r; c.position.x += Math.sin(a) * 0.05; }
  return { view: [0, 0.05, 11, 0, 0.1, 0], views: { 0: [0, 0.05, 10, 0, 1.3, 0], 1: [0.15, 0.1, 6.5, 0.2, 1.2, 0], 2: [0.1, 0.1, 6.5, -0.2, 0.9, 0], 3: [0.2, 0.1, 8, 0, -0.7, 0], 4: [0, 0.1, 10, 0, -0.8, 0], 5: [0, 0, 8.5, 0.3, -1.8, 0] },
    up: function (s, p, t) {
      food.forEach(function (c, i) {
        c.visible = true; var k = 1;
        if (s === 0) path.getPoint(Math.max(0, Math.min(1, p * 1.4 - i * 0.03)), c.position);
        else if (s <= 2) { var a = t * 2.2 + i; c.position.set(0.55 + Math.cos(a) * (0.15 + (i % 3) * 0.1), 1.2 + Math.sin(a) * (0.12 + (i % 4) * 0.07), 0.45); k = 1 - p * 0.5; }
        else if (s === 3) { onTube(c, G.small, (t * 0.06 + i * 0.03) % 1, 0.2, i); k = 0.6; }
        else if (s === 4) { onTube(c, G.large, (p * 0.6 + i * 0.012), 0.33, i); k = 0.9; c.material = K.m('#8a5a2b'); }
        else { onTube(c, G.large, 0.7 + p * 0.3 + i * 0.008, 0.33, i); c.material = K.m('#6e4420'); }
        if (s < 4) c.material = K.m(['#e0a84a', '#7ab648', '#d8623f'][i % 3], { e: 0.2 });
        c.scale.setScalar(k);
      });
      G.stom.position.x = s === 1 ? Math.sin(t * 5) * 0.05 : 0; G.stom.scale.y = s === 1 ? 1 + Math.sin(t * 5) * 0.03 : 1;
      bile.visible = enz.visible = s === 2; bile.run(t, 0.6); enz.run(t, 0.6);
      nut.forEach(function (c, i) { c.visible = s === 3; var u = (t * 0.35 + i * 0.13) % 1; G.small.geometry.parameters.path.getPointAt((i * 0.041) % 1, c.position); c.position.z += 0.2 + u * 0.9; c.position.x += Math.sin(i) * u; c.scale.setScalar(1 - u * 0.7); });
      bac.forEach(function (b, i) { b.visible = s === 4; onTube(b, G.large, 0.05 + i * 0.13 + Math.sin(t + i) * 0.02, 0.36, i); b.rotation.z = t + i; });
    } };
} });

K.topic({ id: 'water', cat: 'food', ic: '💧', t: ['喝水以后', 'When you drink water'],
s: [
['口渴了', 'Feeling thirsty', '身体水分少一点，大脑的下丘脑就让你觉得渴。', 'When your body runs a little short of water, the hypothalamus in your brain makes you feel thirsty.'],
['喝下去', 'Down it goes', '水经过食道到胃，很快流进小肠。', 'Water goes down the food pipe to the stomach and soon moves into the small intestine.'],
['进入血液', 'Into the blood', '大部分水在小肠被吸进血液，随血流到全身的细胞。', 'Most water is absorbed from the small intestine into the blood and carried to every cell.'],
['肾脏过滤', 'The kidneys filter', '两个肾每天过滤血液很多很多遍，把废物和多余的水变成尿，好东西收回来。', 'Your two kidneys filter your blood many times a day, turning waste and extra water into urine and keeping the good things.'],
['膀胱装满', 'The bladder fills', '尿沿输尿管流进膀胱。膀胱胀了，神经告诉大脑该上厕所。', 'Urine trickles down tubes to the bladder. As it stretches, nerves tell your brain it is time to go.'],
['看看尿的颜色', 'Check the colour', '淡黄色表示水喝得够；深黄色要多喝水。天气热、运动、发烧时要多喝。', 'Pale yellow means you are drinking enough; dark yellow means drink more, especially in heat, sport or fever.']],
f: [['身体一大半是水。', 'More than half of your body is water.'], ['流汗、呼吸和上厕所都会失去水。', 'You lose water by sweating, breathing and peeing.'], ['别憋尿太久。', 'Do not hold your pee for too long.']],
q: [['谁过滤血液做成尿？', 'Which organs filter blood to make urine?', [['肺', 'Lungs'], ['肾', 'Kidneys'], ['胃', 'Stomach']], 1], ['尿很深黄表示？', 'Dark yellow urine means?', [['要多喝水', 'Drink more'], ['喝太多了', 'Too much water'], ['要睡觉', 'Sleep']], 0]],
scene: function (g) {
  var G = K.gut(g); G.liver.visible = G.gall.visible = G.panc.visible = G.large.visible = false;
  var brain = K.blob(g, 0.5, '#e9a0b0', 0.12, [0, 3.7, 0]);
  var kid = [-1, 1].map(function (k) { return K.blob(g, 0.45, '#a3402f', 0.03, [1.75 * k, 0.3, -0.35], null, [0.75, 1.15, 0.6]); });
  var blad = K.ball(g, 0.6, '#f4e27a', [0, -2.65, 0.1], { o: 0.6 });
  var fill = K.ball(g, 0.55, '#f2c400', [0, -2.65, 0.1]);
  var ur = [-1, 1].map(function (k) { return K.tube(g, [[1.6 * k, 0, -0.35], [1.2 * k, -1.2, -0.3], [0.25 * k, -2.3, 0]], 0.07, '#e8cf55'); });
  var vein = [-1, 1].map(function (k) { return K.tube(g, [[0, 2.2, -0.6], [0.15 * k, 0.5, -0.65], [1.55 * k, 0.45, -0.4]], 0.1, '#c23030'); });
  var drink = K.flow(g, [[0, 3.3, 0.4], [0, 2.2, 0.4], [0.75, 1.3, 0.5], [-0.3, 0.8, 0.4], [-0.8, 0.2, 0.4], [0.8, -0.3, 0.5]], 14, '#3fa9f5', 0.12);
  var blood = [0, 1].map(function (i) { return K.flow(g, vein[i].curve, 8, '#ff7b7b', 0.11); });
  var drops = [0, 1].map(function (i) { return K.flow(g, ur[i].curve, 6, '#ffd21f', 0.1); });
  var absorb = []; for (var i = 0; i < 16; i++) absorb.push(K.ball(g, 0.09, '#3fa9f5', [0, 0, 0], { e: 0.6 }));
  var cups = ['#fff6b0', '#ffe35c', '#d99a00'].map(function (c, i) { var m = K.group(g, [-1.4 + i * 1.4, -2.6, 1]); K.cyl(m, 0.42, 0.34, 0.85, c, [0, 0, 0]); K.cyl(m, 0.46, 0.38, 1.05, '#dbe7ef', [0, 0.08, 0], { o: 0.3 }, true); return m; });
  K.label(brain, '大脑：口渴中心', 'Brain: thirst centre', [0]);
  K.label(G.stom, '胃', 'Stomach', [1]);
  K.label([0.9, -0.4, 0.4], '小肠', 'Small intestine', [2]);
  K.label(kid[0], '肾', 'Kidney', [3]); K.label(kid[1], '肾', 'Kidney', [3]);
  K.label([1.2, -1.2, -0.2], '输尿管', 'Ureter', [4]);
  K.label(blad, '膀胱', 'Bladder', [4]);
  K.label(cups[0], '很好', 'Good', [5]); K.label(cups[1], '正常', 'OK', [5]); K.label(cups[2], '喝水！', 'Drink!', [5]);
  return { view: [0, 0.05, 12, 0, 0.3, 0], views: { 0: [0, 0, 8, 0, 2.8, 0], 1: [0, 0.05, 9, 0, 1.6, 0], 2: [0.15, 0.1, 8.5, 0, -0.2, 0], 3: [0, 0.05, 9, 0, 0.5, 0], 4: [0, 0.05, 9, 0, -1.3, 0], 5: [0, 0.1, 8, 0, -2.3, 0] },
    up: function (s, p, t) {
      [G.gullet, G.stom, G.small].forEach(function (m) { m.visible = s <= 2; });
      brain.visible = s <= 1 || s === 4; brain.scale.setScalar(s === 0 ? 1 + Math.sin(t * 6) * 0.08 : 1);
      drink.visible = s === 1; drink.run(t, 0.22);
      absorb.forEach(function (c, i) { var u = (t * 0.4 + i / 16) % 1; c.visible = s === 2; G.small.geometry.parameters.path.getPointAt((i * 0.063) % 1, c.position); c.position.z += 0.2 - u * 0.8; c.position.y += u * 1.2; });
      kid.forEach(function (k) { k.visible = s >= 2 && s <= 4; });
      vein.concat(blood).forEach(function (m) { m.visible = s === 2 || s === 3; }); blood.forEach(function (b) { b.run(t, 0.3); });
      ur.concat(drops).forEach(function (m) { m.visible = s === 3 || s === 4; }); drops.forEach(function (d) { d.run(t, 0.2); });
      blad.visible = fill.visible = s === 3 || s === 4; fill.scale.setScalar(s === 4 ? 0.3 + p * 0.68 : 0.3);
      cups.forEach(function (c) { c.visible = s === 5; });
    } };
} });
})();
