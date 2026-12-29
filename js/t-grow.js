(function () {
var K = window.K;

K.topic({ id: 'hair', cat: 'grow', ic: '💇', t: ['头发怎样长', 'How hair grows'],
s: [
['毛囊：头发的家', 'The follicle: home of a hair', '皮肤里有一个个小袋子，叫毛囊。每根头发从自己的毛囊长出来。头上大约有十万根头发。', 'Under your skin are tiny pockets called follicles. Each hair grows out of its own follicle. Your head has about 100,000 hairs.'],
['血液送来营养', 'Blood brings food', '毛囊底部的毛乳头有很多小血管，送来氧气、蛋白质和维生素。吃得好，头发才长得好。', 'At the bottom, tiny blood vessels in the papilla deliver oxygen, protein and vitamins. Good food helps healthy hair.'],
['细胞不停分裂', 'Cells keep dividing', '发球里的细胞是全身分裂最快的细胞之一。新细胞在下面出生，把旧细胞往上推。', 'Cells in the hair bulb are among the fastest dividing in your body. New cells form at the bottom and push older ones up.'],
['变硬、上色', 'Hardening and colour', '细胞装满角蛋白后变硬、死去，变成发丝。黑色素细胞给它颜色。色素变少，头发就变白。', 'The cells fill with a tough protein called keratin, harden and die, forming the hair shaft. Pigment called melanin gives colour. Less pigment means grey hair.'],
['长出头皮', 'Out of the scalp', '头发大约每个月长1厘米。露在外面的头发是死细胞，没有神经，所以剪头发不会痛。皮脂腺的油让头发发亮。', 'Hair grows about 1 cm a month. The part you see is dead cells with no nerves, so a haircut does not hurt. Oil from a gland keeps it shiny.'],
['休息和掉落', 'Rest and fall', '一根头发会长2到7年，休息几个月后掉落，同一个毛囊再长新的。每天掉50到100根是正常的。', 'One hair grows for 2 to 7 years, rests for a few months, then falls, and the same follicle grows a new one. Losing 50 to 100 a day is normal.']],
f: [['剪头发不会让头发变粗变多。', 'Cutting hair does not make it thicker.'], ['直发还是卷发，和毛囊的形状有关。', 'Straight or curly depends on the shape of the follicle.'], ['起鸡皮疙瘩时，小小的立毛肌把汗毛拉直。', 'Goosebumps happen when a tiny muscle pulls each hair upright.'], ['眉毛很短，因为它生长期只有几个月。', 'Eyebrows stay short because they only grow for a few months.']],
q: [['剪头发为什么不痛？', 'Why does a haircut not hurt?', [['发丝是没有神经的死细胞', 'The shaft is dead cells with no nerves'], ['剪刀很快', 'Scissors are fast'], ['头皮睡着了', 'The scalp is asleep']], 0], ['头发从哪里长出来？', 'Where does a hair grow from?', [['发尖', 'The tip'], ['底部的发球', 'The bulb at the bottom'], ['中间', 'The middle']], 1]],
scene: function (g) {
  K.box(g, 6, 0.3, 2.4, '#e8b08a', [0, 0.45, -0.6]);
  K.box(g, 6, 2.2, 2.2, '#f2c4a8', [0, -0.8, -0.7], { o: 0.55 });
  K.box(g, 6, 0.5, 2.3, '#f6d77a', [0, -2.15, -0.65]);
  var sheath = K.tube(g, [[0, 0.6, 0.55], [0, -0.6, 0.55], [0, -1.35, 0.55]], 0.4, '#d98f7a', { o: 0.4, side: 1 });
  K.ball(g, 0.55, '#c8705f', [0, -1.5, 0.55], { o: 0.75 }, [1, 0.95, 1]);
  var pap = K.ball(g, 0.24, '#d93f3f', [0, -1.78, 0.55]);
  var vessel = K.tube(g, [[-3, -2.2, 0.55], [-1.2, -2.15, 0.55], [-0.2, -1.95, 0.55], [0, -1.75, 0.55]], 0.09, '#c23030');
  var blood = K.flow(g, vessel.curve, 10, '#ff6b6b', 0.1);
  var cells = [];
  for (var i = 0; i < 22; i++) cells.push(K.ball(g, 0.12, '#8b5a3c', [0, 0, 0.55]));
  var shaft = K.rod(g, [0, -1.3, 0.55], [0, 1.2, 0.55], 0.17, '#2b2019');
  var mel = [];
  for (var j = 0; j < 8; j++) mel.push(K.ball(g, 0.07, '#1d140e', [0, -1.4, 0.9], { e: 0.3 }));
  var gland = K.blob(g, 0.3, '#f4d35e', 0.18, [0.75, -0.35, 0.45]);
  K.rod(g, [0.6, -0.3, 0.5], [0.2, -0.1, 0.55], 0.07, '#f4d35e');
  K.rod(g, [-0.3, -0.7, 0.55], [-1.6, 0.35, 0.55], 0.09, '#b4474f');
  [-2.3, -1.5, 1.6, 2.4].forEach(function (x, i) { K.tube(g, [[x, -0.7, -0.4], [x, 0.4, -0.4], [x + 0.25, 1.5 + (i % 2) * 0.5, -0.4], [x + 0.6, 2.1, -0.4]], 0.07, '#2b2019'); });
  var fall = K.group(g); K.tube(fall, [[0, -0.4, 0], [0.15, 0.6, 0], [0.4, 1.3, 0]], 0.1, '#6b5445');
  K.label(sheath, '毛囊', 'Follicle', [0]);
  K.label(pap, '毛乳头', 'Papilla', [1]);
  K.label([-1.6, -2.1, 0.7], '血管', 'Blood vessel', [1]);
  K.label([0.5, -1.4, 0.8], '发球（新细胞）', 'Bulb (new cells)', [2]);
  K.label([0, -0.2, 0.75], '角蛋白', 'Keratin', [3]);
  K.label([-0.2, -1.3, 1], '黑色素', 'Melanin', [3]);
  K.label([0, 1.3, 0.6], '发丝', 'Hair shaft', [4]);
  K.label(gland, '皮脂腺', 'Oil gland', [4]);
  K.label([-1.2, 0.05, 0.7], '立毛肌', 'Goosebump muscle', [0]);
  K.label(fall, '旧头发掉落', 'Old hair falls', [5]);
  return { view: [0.25, 0.08, 9.5, 0, -0.2, 0],
    views: { 1: [0.2, 0.05, 6.5, 0, -1.5, 0.3], 2: [0.15, 0.05, 6, 0, -1.3, 0.3], 3: [0.3, 0.05, 7, 0, -0.8, 0.3], 5: [0.2, 0.1, 10, 0, 0.3, 0] },
    up: function (s, p, t) {
      blood.visible = s >= 1 && s <= 4; blood.run(t, 0.3);
      var tip = [0.6, 0.6, 0.9, 1.2, K.lerp(1.3, 2.7, p), 1.6][s];
      if (s === 5) tip = K.lerp(-0.2, 1.8, Math.min(1, p * 1.2));
      shaft.set([0, -1.25, 0.55], [0, tip, 0.55]);
      fall.visible = s === 5; fall.position.set(K.lerp(0, 1.6, p), 1 - p * p * 1.8, 0.8); fall.rotation.z = -p * 2.2;
      cells.forEach(function (c, i) {
        var u = (t * 0.12 + i / 22) % 1;
        c.visible = s === 2 || s === 3;
        c.position.set(Math.sin(i * 2.4) * 0.24 * (1 - u * 0.6), -1.6 + u * 1.5, 0.75 + Math.cos(i * 2.4) * 0.16);
        c.material = K.m(u < 0.4 ? '#e07a6a' : u < 0.7 ? '#8b5a3c' : '#2b2019');
      });
      mel.forEach(function (m, i) { var u = (t * 0.3 + i / 8) % 1; m.visible = s === 3; m.position.set(-0.55 + u * 0.55, -1.45 + u * 0.3 + Math.sin(i) * 0.15, 0.95); });
      gland.scale.setScalar(s === 4 ? 1 + Math.sin(t * 4) * 0.08 : 1);
    } };
} });

K.topic({ id: 'nail', cat: 'grow', ic: '💅', t: ['指甲怎样长', 'How nails grow'],
s: [
['指甲的部分', 'Parts of a nail', '指甲由甲板、下面的甲床、根部的甲母质和保护边缘的甲小皮组成。指甲保护指尖，帮我们捡小东西。', 'A nail has a plate, a bed under it, a root factory called the matrix and a cuticle that seals the edge. Nails protect fingertips and help pick up tiny things.'],
['甲母质：指甲工厂', 'The matrix: nail factory', '藏在皮肤下面的甲母质不停制造新细胞。半月形的白色部分就是它露出来的一角。', 'The matrix, hidden under the skin, keeps making new cells. The pale half-moon is the part of it you can see.'],
['压扁变硬', 'Flatten and harden', '新细胞被往前推，压扁、装满角蛋白，变成又薄又硬的甲板。', 'New cells are pushed forward, flattened and filled with keratin, becoming a thin hard plate.'],
['慢慢向前滑', 'Sliding forward', '手指甲每月长约3毫米，脚趾甲慢得多。甲床是粉红色的，因为下面有很多血管。', 'Fingernails grow about 3 mm a month; toenails much slower. The bed looks pink because of the blood under it.'],
['要修剪了', 'Time to trim', '超出指尖的部分会藏污垢和细菌。剪指甲不痛，因为那是死细胞。勤洗手、剪短指甲。', 'The free edge can hide dirt and germs. Trimming does not hurt because it is dead cells. Wash hands and keep nails short.']],
f: [['整片手指甲重新长好大约要4到6个月，脚趾甲要一年多。', 'A whole fingernail takes about 4 to 6 months to regrow; a big toenail over a year.'], ['指甲上的小白点多半是轻轻撞到，会随指甲长出去。', 'Small white spots are usually little bumps and grow out.'], ['咬指甲会把细菌带进嘴里。', 'Biting nails moves germs into your mouth.'], ['指甲的颜色或形状突然改变，要告诉大人。', 'Tell a grown-up if a nail suddenly changes colour or shape.']],
q: [['新指甲细胞在哪里制造？', 'Where are new nail cells made?', [['甲母质', 'The matrix'], ['指尖', 'The fingertip'], ['骨头', 'The bone']], 0], ['指甲主要由什么组成？', 'What are nails mostly made of?', [['骨头', 'Bone'], ['角蛋白', 'Keratin'], ['糖', 'Sugar']], 1]],
scene: function (g) {
  var skin = '#e8b08a';
  K.rod(g, [-3.2, -0.6, 0], [1.6, -0.6, 0], 0.95, skin, { o: 0.62 });
  K.rod(g, [-3, -0.85, 0], [1, -0.85, 0], 0.3, '#efe8d8');
  K.box(g, 2.6, 0.12, 1.15, '#e2737f', [0.35, 0.33, 0]);
  var plate = K.box(g, 1, 0.14, 1.15, '#f7c9cf', [0, 0.47, 0], { o: 0.9 });
  var edge = K.box(g, 1, 0.15, 1.15, '#fdf6ee', [2, 0.47, 0]);
  var matrix = K.blob(g, 0.5, '#d9606e', 0.1, [-1.25, 0.2, 0], null, [1.2, 0.5, 1.1]);
  var moon = K.ball(g, 0.42, '#fff1ea', [-0.75, 0.47, 0], null, [0.7, 0.18, 1.2]);
  var cut = K.box(g, 0.45, 0.22, 1.3, '#d9966f', [-1.1, 0.55, 0]);
  var vessels = K.tube(g, [[-3, -0.3, 0.5], [-1.4, 0, 0.6], [0, 0.15, 0.6], [1.6, 0, 0.4]], 0.07, '#c23030');
  var blood = K.flow(g, vessels.curve, 9, '#ff6b6b', 0.09);
  var cells = [];
  for (var i = 0; i < 24; i++) cells.push(K.ball(g, 0.11, '#ff8d9b', [0, 0, 0], { e: 0.25 }));
  var germs = [0, 1, 2, 3].map(function (i) { return K.germ(g, '#4d9a4a', [1.7 + i * 0.22, 0.22, -0.4 + i * 0.27], 0.45); });
  K.label([0.5, 0.6, 0], '甲板', 'Nail plate', [0, 2]);
  K.label(matrix, '甲母质', 'Matrix', [0, 1]);
  K.label(cut, '甲小皮', 'Cuticle', [0]);
  K.label([0.6, 0.3, 0.7], '甲床', 'Nail bed', [0, 3]);
  K.label(moon, '甲半月', 'Half-moon', [1]);
  K.label([-2.4, -0.85, 0.9], '指骨', 'Finger bone', [0]);
  K.label(edge, '游离缘', 'Free edge', [3, 4]);
  K.label([2, 0.1, 0.3], '藏着的细菌', 'Hidden germs', [4]);
  return { view: [0.35, 0.55, 9.5, -0.2, 0, 0], views: { 1: [0.1, 0.45, 6.5, -1, 0.2, 0], 2: [0, 0.3, 7, -0.6, 0.3, 0], 4: [0.4, 0.4, 7.5, 1.2, 0.2, 0] },
    up: function (s, p, t) {
      var end = [1.7, 1.55, 1.6, K.lerp(1.6, 2.5, p), 2.7][s];
      if (s === 4 && p > 0.55) end = 1.75;
      plate.scale.x = end + 0.95; plate.position.x = (end - 0.95) / 2;
      var free = Math.max(0.01, end - 1.6); edge.scale.x = free; edge.position.x = 1.6 + free / 2; edge.visible = free > 0.05;
      cells.forEach(function (c, i) {
        var u = (t * 0.1 + i / 24) % 1;
        c.visible = s >= 1 && s <= 3;
        c.position.set(-1.35 + u * 2.6, 0.2 + Math.min(1, u * 3) * 0.35, ((i % 5) - 2) * 0.22);
        c.scale.set(1 + u, 1 - u * 0.65, 1);
      });
      blood.run(t, 0.25); blood.visible = s === 0 || s === 3 || s === 1;
      germs.forEach(function (m, i) { m.visible = s === 4; m.rotation.y = Math.sin(t * 3 + i); m.position.y = 0.22 + Math.sin(t * 2 + i) * 0.05; });
      matrix.scale.y = s === 1 ? 0.5 + Math.sin(t * 5) * 0.05 : 0.5;
    } };
} });

K.topic({ id: 'skin', cat: 'grow', ic: '🖐️', t: ['皮肤、汗和鸡皮疙瘩', 'Skin, sweat and goosebumps'],
s: [
['三层皮肤', 'Three layers', '皮肤是身体最大的器官。外层是表皮，中间是真皮，下面是脂肪层。', 'Skin is your biggest organ: the epidermis on top, the dermis in the middle and a fat layer below.'],
['不断换新', 'Always renewing', '表皮底部生出新细胞，往上走、变扁，最后像灰尘一样脱落。大约一个月换一次。', 'New cells are born at the bottom of the epidermis, rise, flatten and flake off. This takes about a month.'],
['热了：流汗', 'Hot: you sweat', '汗腺把汗水送到表面。汗水蒸发时带走热量，让你凉快。记得喝水。', 'Sweat glands push water to the surface. As it evaporates it carries heat away and cools you. Remember to drink.'],
['冷了：鸡皮疙瘩', 'Cold: goosebumps', '血管收缩保住热量，小肌肉把毛拉直，身体可能发抖来生热。', 'Blood vessels narrow to keep heat in, tiny muscles lift your hairs, and you may shiver to make warmth.'],
['晒太阳', 'In the sun', '紫外线让黑色素变多，皮肤变深来保护自己。阳光也帮身体制造维生素D，但晒太多会伤皮肤。', 'Ultraviolet light makes more melanin, darkening skin as protection. Sunlight also helps make vitamin D, but too much damages skin.']],
f: [['皮肤挡住细菌，是身体第一道防线。', 'Skin keeps germs out: it is your first shield.'], ['泡澡久了手指起皱，是神经让血管收缩造成的。', 'Wrinkly bath fingers happen because nerves narrow the blood vessels there.'], ['汗水本身几乎没味道，味道来自皮肤上的细菌。', 'Sweat has little smell; skin bacteria make the smell.'], ['指纹每个人都不一样。', 'Every person has different fingerprints.']],
q: [['流汗有什么用？', 'What does sweating do?', [['降温', 'Cools you'], ['长高', 'Makes you taller'], ['长头发', 'Grows hair']], 0], ['身体最大的器官是？', 'The biggest organ is?', [['肝', 'Liver'], ['皮肤', 'Skin'], ['脑', 'Brain']], 1]],
scene: function (g) {
  var ep = K.box(g, 5.2, 0.55, 2, '#e8a67f', [0, 1, -0.4]);
  K.box(g, 5.2, 1.9, 1.9, '#f0b9a0', [0, -0.25, -0.45], { o: 0.6 });
  for (var i = 0; i < 26; i++) K.ball(g, 0.33, '#f6d565', [-2.4 + (i % 13) * 0.4, -1.45 - Math.floor(i / 13) * 0.45, -0.3 + (i % 3) * 0.2]);
  var coil = [];
  for (var j = 0; j <= 40; j++) coil.push([-1.2 + Math.cos(j * 0.8) * 0.35, -0.9 + j * 0.011, 0.6 + Math.sin(j * 0.8) * 0.25]);
  for (var k = 1; k <= 8; k++) coil.push([-1.2 + Math.sin(k * 1.4) * 0.1, -0.46 + k * 0.217, 0.6]);
  K.tube(g, coil, 0.07, '#4aa3d8');
  var drops = [0, 1, 2, 3, 4, 5].map(function () { return K.ball(g, 0.12, '#7cc8f0', [0, 0, 0], { e: 0.4 }); });
  var vessel = K.tube(g, [[-2.6, -0.7, 0.55], [-1, -0.2, 0.7], [0.6, -0.6, 0.6], [2.6, -0.1, 0.55]], 0.12, '#c23030');
  var blood = K.flow(g, vessel.curve, 10, '#ff7b7b', 0.13);
  var hair = K.group(g, [1.2, 0.2, 0.6]); K.rod(hair, [0, -0.7, 0], [0, 2.1, 0], 0.06, '#2b2019');
  var mus = K.rod(g, [1.05, -0.2, 0.6], [0.2, 0.75, 0.6], 0.08, '#b4474f');
  var renew = [];
  for (var r = 0; r < 18; r++) renew.push(K.ball(g, 0.11, '#c96f52', [0, 0, 0]));
  var sun = K.ball(g, 0.45, '#ffc533', [-2.1, 2.7, 0], { e: 0.8 });
  var rays = [0, 1, 2].map(function (i) { return K.arrow(g, [-1.8 + i * 0.7, 2.5, 0.3], [-1 + i * 0.9, 1.35, 0.6], '#f0a020', 0.04); });
  var mel = [];
  for (var q = 0; q < 14; q++) mel.push(K.ball(g, 0.09, '#5a3220', [-2.3 + q * 0.35, 0.85, 0.65]));
  K.label([2.4, 1, 0.7], '表皮', 'Epidermis', [0]);
  K.label([2.4, -0.2, 0.7], '真皮', 'Dermis', [0]);
  K.label([2.3, -1.6, 0.6], '脂肪层', 'Fat layer', [0]);
  K.label([-1.2, -0.85, 0.9], '汗腺', 'Sweat gland', [0, 2]);
  K.label(drops[0], '汗珠', 'Sweat drop', [2]);
  K.label([1.8, -0.35, 0.7], '血管', 'Blood vessel', [2, 3]);
  K.label([0.5, 0.45, 0.7], '立毛肌', 'Hair muscle', [3]);
  K.label(mel[7], '黑色素', 'Melanin', [4]);
  return { view: [0.2, 0.15, 10, 0, 0.1, 0], views: { 1: [0, 0.2, 7.5, 0, 0.7, 0], 4: [0, 0.1, 10.5, 0, 0.6, 0] },
    up: function (s, p, t) {
      drops.forEach(function (d, i) { var u = (t * 0.35 + i / 6) % 1; d.visible = s === 2; if (u < 0.5) d.position.set(-1.2 + (i - 2.5) * 0.06, 1.3 + u * 0.15, 0.62); else d.position.set(-1.2 + (i - 2.5) * 0.3, 1.4 + (u - 0.5) * 2.4, 0.62); d.scale.setScalar(1 - Math.max(0, u - 0.6) * 2); });
      var wide = s === 2 ? 1.25 : s === 3 ? 0.7 : 1; blood.children.forEach(function (b) { b.scale.setScalar(wide); }); blood.run(t, s === 2 ? 0.35 : 0.18);
      var up = s === 3 ? K.ease(p * 2) : 0; hair.rotation.z = 0.75 * (1 - up);
      mus.set([1.05, -0.2, 0.6], [0.2 + up * 0.25, 0.75, 0.6]);
      ep.position.x = s === 3 ? Math.sin(t * 30) * 0.03 : 0;
      renew.forEach(function (c, i) { var u = (t * 0.08 + i / 18) % 1; c.visible = s === 1; c.position.set(-2.3 + (i % 9) * 0.57, 0.75 + u * 0.75 + Math.max(0, u - 0.8) * 3, 0.66); c.scale.set(1 + u, 1 - u * 0.7, 1); });
      sun.visible = s === 4; rays.forEach(function (a) { a.visible = s === 4; });
      mel.forEach(function (m, i) { m.visible = s === 4 && i / 14 < p * 1.6; });
      ep.material = K.m(s === 4 && p > 0.5 ? '#c4825c' : '#e8a67f');
    } };
} });

function tooth(g, x, y, h, up) {
  var m = K.group(g, [x, y, 0]);
  K.lathe(m, [[0.001, h * 0.55], [0.22, h * 0.52], [0.34, h * 0.3], [0.3, 0], [0.2, -h * 0.3], [0.08, -h * 0.7], [0.001, -h * 0.75]], '#fdfbf4');
  if (up) m.rotation.z = Math.PI;
  return m;
}
K.topic({ id: 'teeth', cat: 'grow', ic: '🦷', t: ['牙齿和蛀牙', 'Teeth and cavities'],
s: [
['两套牙齿', 'Two sets', '小时候有20颗乳牙，大约6岁开始换牙，长大后有32颗恒牙。', 'You have 20 baby teeth. From about age 6 they are replaced, and adults have up to 32.'],
['牙齿里面', 'Inside a tooth', '最外层是牙釉质，全身最硬。里面是牙本质，中心的牙髓有血管和神经。', 'Enamel outside is the hardest stuff in your body. Under it is dentine, and the pulp in the middle holds blood vessels and nerves.'],
['糖喂饱细菌', 'Sugar feeds germs', '吃完甜食不刷牙，细菌形成牙菌斑，把糖变成酸。', 'Leave sweets on teeth and bacteria form plaque and turn sugar into acid.'],
['蛀洞和牙痛', 'Cavity and toothache', '酸慢慢溶解牙齿。洞深到牙髓附近，神经就发出痛的信号。要看牙医。', 'Acid slowly dissolves the tooth. When the hole gets near the pulp, the nerve signals pain. See a dentist.'],
['好好保护', 'Protect them', '每天早晚用含氟牙膏刷两分钟，少吃甜食，定期看牙医。', 'Brush twice a day for two minutes with fluoride toothpaste, cut down on sweets and visit the dentist.']],
f: [['牙釉质坏了不会自己长回来。', 'Enamel cannot grow back.'], ['门牙切食物，犬齿撕，臼齿磨。', 'Front teeth cut, pointed canines tear, molars grind.'], ['牙根藏在牙龈和颌骨里，比你看到的长。', 'Roots hide in gum and jaw bone and are longer than what you see.']],
q: [['全身最硬的是？', 'The hardest stuff in your body is?', [['骨头', 'Bone'], ['牙釉质', 'Enamel'], ['指甲', 'Nail']], 1], ['蛀牙主要因为？', 'Cavities are mainly caused by?', [['细菌产生的酸', 'Acid from bacteria'], ['喝水', 'Drinking water'], ['说话', 'Talking']], 0]],
scene: function (g) {
  var big = K.group(g, [0, 0, 0]);
  K.lathe(big, [[0.001, 1.9], [0.7, 2], [1.15, 1.6], [1.15, 0.8], [0.85, 0.15]], '#fdfbf4', null, { o: 0.45 });
  K.lathe(big, [[0.001, 1.6], [0.55, 1.65], [0.85, 1.3], [0.85, 0.5], [0.6, -0.2], [0.4, -1.4], [0.12, -2.2], [0.001, -2.3]], '#f0d9a0', null, { o: 0.75 });
  var pulp = K.lathe(big, [[0.001, 0.9], [0.3, 0.8], [0.35, 0.3], [0.18, -0.6], [0.06, -2], [0.001, -2.1]], '#e05a6a');
  K.box(big, 3.6, 0.7, 1.8, '#e58c98', [0, -0.15, -1]);
  K.box(big, 3.6, 1.9, 1.5, '#e9ddc0', [0, -1.45, -1.15]);
  var nerve = K.tube(big, [[0, 0.3, 0.1], [0, -1.2, 0.2], [0.2, -2.2, 0.2], [1.6, -2.4, 0.2]], 0.06, '#f2c200');
  var pain = K.flow(big, nerve.curve, 5, '#ffe04a', 0.13, { e: 1 });
  var hole = K.blob(big, 0.4, '#4a2c14', 0.25, [0.75, 1.55, 0.75]);
  var germs = [0, 1, 2, 3, 4].map(function () { return K.germ(big, '#6aa84f', [0, 0, 0], 0.5); });
  var sugar = [0, 1, 2, 3, 4, 5].map(function () { return K.box(big, 0.16, 0.16, 0.16, '#ffffff', [0, 0, 0]); });
  var brush = K.group(big); K.box(brush, 0.9, 0.22, 0.45, '#37a0d8', [0, 0.3, 0]); K.box(brush, 1.8, 0.14, 0.2, '#37a0d8', [1.3, 0.35, 0]);
  for (var b = 0; b < 10; b++) K.box(brush, 0.05, 0.3, 0.3, '#ffffff', [-0.38 + b * 0.085, 0.07, 0]);
  var row = K.group(g, [0, 0, 0]);
  for (var i = 0; i < 8; i++) { var x = -2.45 + i * 0.7; tooth(row, x, 0.75, 0.9, true); tooth(row, x, -0.75, 0.9, false); }
  K.box(row, 5.8, 0.55, 0.9, '#e58c98', [0, 1.5, -0.1]); K.box(row, 5.8, 0.55, 0.9, '#e58c98', [0, -1.5, -0.1]);
  K.label([0, 1.3, 0.6], '牙齿排成两排', 'Upper and lower rows', [0]);
  K.label([-0.9, 1.6, 0.6], '牙釉质', 'Enamel', [1]);
  K.label([0.7, 0.6, 0.7], '牙本质', 'Dentine', [1]);
  K.label(pulp, '牙髓（神经）', 'Pulp and nerve', [1]);
  K.label(germs[0], '细菌', 'Bacteria', [2]);
  K.label(sugar[0], '糖', 'Sugar', [2]);
  K.label(hole, '蛀洞', 'Cavity', [3]);
  K.label(brush, '刷牙', 'Brush', [4]);
  return { view: [0.2, 0.15, 10.5, 0, 0, 0],
    up: function (s, p, t) {
      row.visible = s === 0; big.visible = s > 0;
      nerve.visible = s === 1 || s === 3; pain.visible = s === 3 && p > 0.4; pain.run(t, 0.8);
      germs.forEach(function (m, i) { m.visible = s === 2 || s === 3 || (s === 4 && p < 0.4); m.position.set(-0.8 + i * 0.4 + Math.sin(t * 2 + i) * 0.08, 1.85 + Math.cos(i * 2) * 0.25 + (s === 4 ? p * 3 : 0), 0.9); });
      sugar.forEach(function (c, i) { c.visible = s === 2; var u = Math.min(1, p * 2 + i * 0.05); c.position.set(-1 + i * 0.4, K.lerp(3.2, 2, u), 0.9); c.rotation.set(t + i, t, 0); });
      hole.visible = s === 3; hole.scale.setScalar(0.3 + p * 1.1);
      brush.visible = s === 4; brush.position.set(Math.sin(t * 7) * 0.7, 2, 0.6);
    } };
} });
})();
