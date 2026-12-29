(function () {
var T = window.THREE, K = window.K;

function lungs(g) {
  var L = {};
  L.pipe = K.tube(g, [[0, 3, 0], [0, 1.9, 0], [0, 1.1, 0]], 0.18, '#a9c7e8');
  K.tube(g, [[0, 1.2, 0], [-0.5, 0.7, 0], [-1.1, 0.3, 0.2]], 0.11, '#a9c7e8');
  K.tube(g, [[0, 1.2, 0], [0.5, 0.7, 0], [1.1, 0.3, 0.2]], 0.11, '#a9c7e8');
  L.lung = [-1, 1].map(function (k) { var m = K.anat.lungShape(g, k, '#f0909c', { o: 0.58 }); m.position.set(1.15 * k, 0.1, -0.1); m.scale.set(0.95, 1.45, 0.72); return m; });
  return L;
}
K.topic({ id: 'breathe', cat: 'blood', ic: '🫁', t: ['呼吸和打嗝', 'Breathing and hiccups'],
s: [
['吸气', 'Breathe in', '胸下面的横膈膜往下压，肋骨向外张，肺变大，空气就进来了。', 'The diaphragm under your lungs moves down, ribs swing out, the lungs grow and air rushes in.'],
['呼气', 'Breathe out', '横膈膜放松往上拱，肺缩小，把空气推出去。', 'The diaphragm relaxes and domes up, the lungs shrink and push air out.'],
['空气走到深处', 'Deep into the branches', '空气经鼻子、气管，走进越分越细的支气管。鼻毛和黏液先把灰尘挡住。', 'Air travels through the nose and windpipe into ever smaller branches. Nose hairs and mucus trap dust first.'],
['气体交换', 'Swapping gases', '末端的小气泡叫肺泡。氧气进入血液，二氧化碳从血液出来。', 'At the ends are tiny air sacs. Oxygen passes into the blood and carbon dioxide passes out.'],
['打嗝', 'Hiccups', '横膈膜突然抽一下，空气急忙吸入，声带啪地关上，发出“嗝”。通常一会儿就好。', 'The diaphragm suddenly twitches, air rushes in and the vocal cords snap shut: "hic". It usually stops by itself.']],
f: [['小朋友每分钟呼吸大约15到30次。', 'Children breathe about 15 to 30 times a minute.'], ['两个肺里有几亿个肺泡。', 'Your lungs hold hundreds of millions of air sacs.'], ['打哈欠的原因，科学家还没完全弄清楚。', 'Scientists still are not sure why we yawn.'], ['呼吸很费力或嘴唇发青，要马上找大人求救。', 'Struggling to breathe or blue lips needs urgent help right away.']],
q: [['吸气时横膈膜？', 'Breathing in, the diaphragm moves?', [['往下', 'Down'], ['往上', 'Up'], ['不动', 'Not at all']], 0], ['氧气在哪里进血液？', 'Where does oxygen enter the blood?', [['胃', 'Stomach'], ['肺泡', 'Air sacs'], ['膀胱', 'Bladder']], 1]],
scene: function (g) {
  var main = K.group(g);
  var L = lungs(main);
  var dia = K.ball(main, 2.1, '#c25566', [0, -1.7, 0], null, [1, 0.22, 0.6]);
  var ribs = [0, 1, 2, 3].map(function (i) { var r = K.torus(main, 2.3, 0.06, '#e8dfc8', [0, 0.9 - i * 0.6, -0.1]); r.rotation.x = Math.PI / 2; r.scale.y = 0.55; return r; });
  var air = K.flow(main, [[0, 3.6, 0.4], [0, 1.9, 0.4], [0, 1.1, 0.4], [-0.6, 0.6, 0.6], [-1.3, -0.3, 0.7]], 9, '#4db4ff', 0.11);
  var air2 = K.flow(main, [[0, 3.6, 0.4], [0, 1.9, 0.4], [0, 1.1, 0.4], [0.6, 0.6, 0.6], [1.3, -0.3, 0.7]], 9, '#4db4ff', 0.11);
  var tree = K.group(main);
  function branch(x, y, a, len, d) { if (d > 3) return; var x2 = x + Math.sin(a) * len, y2 = y + Math.cos(a) * len; K.rod(tree, [x, y, 0.62], [x2, y2, 0.62], 0.08 - d * 0.015, '#7fa8d6'); branch(x2, y2, a - 0.6, len * 0.72, d + 1); branch(x2, y2, a + 0.6, len * 0.72, d + 1); }
  branch(-0.6, 0.75, -2.2, 0.65, 0); branch(0.6, 0.75, 2.2, 0.65, 0);
  var alv = K.group(g);
  [[0, 0.3], [-0.75, -0.15], [0.75, -0.15], [-0.4, -0.85], [0.4, -0.85], [0, -0.3]].forEach(function (a, i) { K.ball(alv, 0.65, '#f3a6ae', [a[0], a[1], (i % 2) * 0.2], { o: 0.45 }); });
  K.tube(alv, [[0, 2.6, 0], [0, 1.4, 0], [0, 0.6, 0]], 0.22, '#a9c7e8');
  K.tube(alv, [[-2.6, 0.4, 0.4], [-1.2, -1.2, 0.7], [0, -1.55, 0.7], [1.2, -1.2, 0.7], [2.6, 0.4, 0.4]], 0.2, '#c23030', { o: 0.5 });
  var o2 = []; for (var i = 0; i < 9; i++) o2.push(K.ball(alv, 0.11, '#2f9df4', [0, 0, 0], { e: 0.6 }));
  var co2 = []; for (var j = 0; j < 9; j++) co2.push(K.ball(alv, 0.11, '#8a8f98', [0, 0, 0]));
  var rbc = K.flow(alv, [[-2.6, 0.4, 0.6], [-1.2, -1.2, 0.9], [0, -1.55, 0.9], [1.2, -1.2, 0.9], [2.6, 0.4, 0.6]], 9, '#e23b3b', 0.14);
  K.label(L.lung[0], '肺', 'Lung', [0, 1]);
  K.label(dia, '横膈膜', 'Diaphragm', [0, 1, 4]);
  K.label([2.2, 0.9, 0.4], '肋骨', 'Ribs', [0]);
  K.label([0, 2.4, 0.3], '气管', 'Windpipe', [2]);
  K.label([-1.6, 0.4, 0.7], '支气管', 'Branches', [2]);
  K.label([0.7, 0.2, 0.7], '肺泡', 'Air sac', [3]);
  K.label([-1.6, -0.9, 0.8], '血管', 'Blood vessel', [3]);
  K.label([0, 0.4, 0.9], '氧气进 / 二氧化碳出', 'O2 in, CO2 out', [3]);
  return { view: [0, 0.05, 11, 0, 0.2, 0], views: { 3: [0.15, 0.1, 9, 0, 0, 0] },
    up: function (s, p, t) {
      main.visible = s !== 3; alv.visible = s === 3; tree.visible = s === 2;
      var b = s === 0 ? K.ease(p * 1.4) : s === 1 ? 1 - K.ease(p * 1.4) : s === 4 ? Math.pow(Math.max(0, Math.sin(t * 3.5)), 8) : (Math.sin(t * 2) + 1) / 2;
      L.lung.forEach(function (l) { l.scale.set(0.85 + b * 0.18, 1.3 + b * 0.28, 0.65 + b * 0.12); l.position.y = 0.15 - b * 0.15; });
      dia.position.y = -1.35 - b * 0.65; dia.scale.y = 0.34 - b * 0.18;
      ribs.forEach(function (r) { var k = 0.95 + b * 0.1; r.scale.set(k, 0.55 * k, 1); });
      air.visible = air2.visible = s <= 2 || (s === 4 && b > 0.1); var sp = s === 1 ? -0.3 : 0.3; air.run(t, sp); air2.run(t, sp);
      o2.forEach(function (o, i) { var u = (t * 0.3 + i / 9) % 1; o.position.set(Math.sin(i * 2) * 0.7, 0.3 - u * 1.9, 0.9); });
      co2.forEach(function (o, i) { var u = (t * 0.3 + i / 9 + 0.5) % 1; o.position.set(Math.cos(i * 2) * 0.7, -1.5 + u * 1.9, 0.75); });
      rbc.run(t, 0.15);
    } };
} });

K.heart = function (g) {
  var H = { root: K.group(g) };
  H.ra = K.blob(H.root, 0.62, '#5a78c8', 0.05, [-0.65, 0.65, 0], { o: 0.75 });
  H.la = K.blob(H.root, 0.62, '#d6545c', 0.05, [0.65, 0.65, 0], { o: 0.75 });
  H.rv = K.blob(H.root, 0.78, '#4463b4', 0.03, [-0.52, -0.55, 0], { o: 0.75 }, [0.9, 1.15, 0.9]);
  H.lv = K.blob(H.root, 0.85, '#c23a44', 0.03, [0.55, -0.65, 0], { o: 0.75 }, [0.9, 1.2, 0.9]);
  return H;
};
K.topic({ id: 'heart', cat: 'blood', ic: '❤️', t: ['心脏和血液', 'Heart and blood'],
s: [
['四个房间', 'Four rooms', '心脏有两个心房和两个心室，大约和你的拳头一样大。', 'Your heart has two atria on top and two ventricles below, and is about the size of your fist.'],
['心房收缩', 'Top rooms squeeze', '心房先收缩，把血挤进下面的心室。瓣膜像单向门。', 'The atria squeeze first, pushing blood down into the ventricles through one-way valves.'],
['心室收缩', 'Bottom rooms squeeze', '心室用力收缩，把血泵出去。听到的“扑通”是瓣膜关上的声音。', 'The ventricles squeeze hard and pump blood out. The "lub-dub" you hear is valves closing.'],
['两个循环', 'Two loops', '右边把缺氧的血送到肺拿氧气；左边把带氧的血送到全身。', 'The right side sends used blood to the lungs for oxygen; the left side sends fresh blood to the body.'],
['血里有什么', 'What is in blood', '红细胞运氧气，白细胞打细菌，血小板帮止血，都泡在血浆里。', 'Red cells carry oxygen, white cells fight germs and platelets stop bleeding, all floating in plasma.']],
f: [['小朋友每分钟心跳大约70到110次。', 'A child\'s heart beats about 70 to 110 times a minute at rest.'], ['红细胞大约活4个月。', 'A red cell lives about 4 months.'], ['把两个手指放在手腕上能摸到脉搏。', 'Two fingers on your wrist can feel your pulse.'], ['蓝色只是画图方便，缺氧的血其实是暗红色。', 'Blue is only for the drawing; used blood is really dark red.']],
q: [['心脏有几个房间？', 'How many chambers does the heart have?', [['2', '2'], ['4', '4'], ['8', '8']], 1], ['谁运送氧气？', 'What carries oxygen?', [['红细胞', 'Red cells'], ['血小板', 'Platelets'], ['骨头', 'Bones']], 0]],
scene: function (g) {
  var main = K.group(g);
  var H = K.heart(main);
  var lung = [-1, 1].map(function (k) { return K.blob(main, 0.6, '#f0909c', 0.05, [1.9 * k, 2.2, -0.6], { o: 0.7 }); });
  var toL = [[-0.6, -0.6, 0.5], [-0.2, 0.8, 0.8], [-0.9, 1.9, 0.3], [-1.9, 2.3, -0.4]];
  var fromL = [[1.9, 2.3, -0.4], [1.2, 1.5, 0], [0.7, 0.8, 0.4], [0.6, -0.5, 0.6]];
  var body = [[0.6, -0.6, 0.6], [0.3, 0.9, 0.9], [1.4, 1.5, 0.4], [2.6, 0, 0], [1.6, -2.4, 0], [0, -2.8, 0]];
  var back = [[0, -2.8, 0], [-1.8, -2.3, 0], [-2.5, -0.4, 0], [-1.6, 0.7, 0.2], [-0.7, 0.7, 0.5]];
  var paths = [[toL, '#4463b4', '#6f95ff'], [fromL, '#c23a44', '#ff6b6b'], [body, '#c23a44', '#ff6b6b'], [back, '#4463b4', '#6f95ff']];
  var tubes = [], beads = [];
  paths.forEach(function (a) { var tb = K.tube(main, a[0], 0.14, a[1], { o: 0.45 }); tubes.push(tb); beads.push(K.flow(main, tb.curve, 9, a[2], 0.12)); });
  var cells = K.group(g);
  var red = [], white = [], plate = [];
  for (var i = 0; i < 16; i++) { var r = K.group(cells); K.torus(r, 0.24, 0.13, '#d92f3a'); K.ball(r, 0.2, '#b8222d', null, null, [1, 1, 0.35]); red.push(r); }
  for (var w = 0; w < 3; w++) white.push(K.blob(cells, 0.45, '#f4f4fb', 0.14, [0, 0, 0]));
  for (var q = 0; q < 10; q++) plate.push(K.blob(cells, 0.14, '#e9b64d', 0.3, [0, 0, 0]));
  var wall = K.cyl(cells, 2.2, 2.2, 8, '#e9868c', [0, 0, 0], { o: 0.18, side: 1 }, true); wall.rotation.z = Math.PI / 2;
  K.label(H.ra, '右心房', 'Right atrium', [0, 1]); K.label(H.la, '左心房', 'Left atrium', [0, 1]);
  K.label(H.rv, '右心室', 'Right ventricle', [0, 2]); K.label(H.lv, '左心室', 'Left ventricle', [0, 2]);
  K.label(lung[0], '去肺', 'To the lungs', [3]); K.label([2.6, 0, 0], '去全身', 'To the body', [3]);
  K.label(red[0], '红细胞', 'Red cell', [4]); K.label(white[0], '白细胞', 'White cell', [4]); K.label(plate[0], '血小板', 'Platelet', [4]);
  return { view: [0.1, 0.08, 10.5, 0, 0, 0], views: { 0: [0.2, 0.1, 7.5, 0, 0, 0], 1: [0, 0.05, 7.5, 0, 0, 0], 2: [0, 0.05, 7.5, 0, 0, 0] },
    up: function (s, p, t) {
      main.visible = s !== 4; cells.visible = s === 4;
      var cyc = (t * 1.2) % 1, at = Math.max(0, Math.sin(cyc * Math.PI * 4)) * (cyc < 0.25 ? 1 : 0), ve = cyc > 0.3 && cyc < 0.6 ? Math.sin((cyc - 0.3) / 0.3 * Math.PI) : 0;
      if (s === 1) { at = (Math.sin(t * 5) + 1) / 2; ve = 0; } if (s === 2) { at = 0; ve = (Math.sin(t * 5) + 1) / 2; }
      H.ra.scale.setScalar(1 - at * 0.22); H.la.scale.setScalar(1 - at * 0.22);
      H.rv.scale.set(0.9, 1.15, 0.9).multiplyScalar(1 - ve * 0.2); H.lv.scale.set(0.9, 1.2, 0.9).multiplyScalar(1 - ve * 0.22);
      tubes.concat(beads, lung).forEach(function (m) { m.visible = s >= 2; });
      beads.forEach(function (b) { b.run(t, 0.25); });
      red.forEach(function (c, i) { var u = (t * 0.1 + i / 16) % 1; c.position.set(-4 + u * 8, Math.sin(i * 2.4) * 1.3, Math.cos(i * 1.7)); c.rotation.set(t + i, i, 0); });
      white.forEach(function (c, i) { var u = (t * 0.06 + i / 3) % 1; c.position.set(-4 + u * 8, Math.cos(i * 2.6) * 1.1, 0.3); c.rotation.y = t; });
      plate.forEach(function (c, i) { var u = (t * 0.14 + i / 10) % 1; c.position.set(-4 + u * 8, Math.sin(i * 5.1) * 1.6, Math.sin(i)); });
    } };
} });

K.topic({ id: 'cut', cat: 'blood', ic: '🩸', t: ['伤口怎样愈合', 'How a cut heals'],
s: [
['划破了', 'A cut', '皮肤和小血管破了，血流出来。先用干净的水冲洗。', 'Skin and tiny vessels break and blood flows. Rinse with clean water first.'],
['血小板堵口', 'Platelets rush in', '血管先收缩，血小板很快聚集，塞住破口。', 'The vessel narrows and platelets quickly pile up to plug the hole.'],
['织一张网', 'A net of fibrin', '纤维蛋白织成网，网住红细胞，变成血块。', 'Threads of fibrin make a net that catches red cells and forms a clot.'],
['白细胞清细菌', 'Clean-up crew', '白细胞赶来吃掉细菌。所以伤口周围会红、热、肿。', 'White cells arrive to eat germs, which is why the area turns red, warm and a bit swollen.'],
['结痂长新皮', 'Scab and new skin', '血块变干成痂，保护下面长出新皮肤。不要抠痂。', 'The clot dries into a scab that protects new skin growing underneath. Do not pick it.']],
f: [['按住伤口几分钟，帮助止血。', 'Pressing on a cut for a few minutes helps stop bleeding.'], ['伤口很深、血止不住、被动物咬或生锈物刺伤，要看医生。', 'See a doctor for a deep cut, bleeding that will not stop, a bite or a rusty-metal wound.'], ['伤口流脓、越来越红痛，可能感染了。', 'Pus or spreading redness and pain can mean infection.']],
q: [['谁先来堵住伤口？', 'Who plugs a cut first?', [['血小板', 'Platelets'], ['神经元', 'Neurons'], ['牙齿', 'Teeth']], 0], ['应该抠痂吗？', 'Should you pick a scab?', [['应该', 'Yes'], ['不应该', 'No'], ['每天两次', 'Twice a day']], 1]],
scene: function (g) {
  var skinL = K.box(g, 2.6, 0.7, 2, '#e8a67f', [-1.65, 1, -0.4]), skinR = K.box(g, 2.6, 0.7, 2, '#e8a67f', [1.65, 1, -0.4]);
  K.box(g, 5.9, 2.6, 1.8, '#f2c4b0', [0, -0.65, -0.55], { o: 0.45 });
  var vessel = K.tube(g, [[-3.2, -0.4, 0.55], [-1, -0.1, 0.55], [0, 0.35, 0.55], [1, -0.1, 0.55], [3.2, -0.4, 0.55]], 0.45, '#d9606a', { o: 0.4, side: 1 });
  var blood = K.flow(g, vessel.curve, 18, '#d92f3a', 0.16, {});
  var leak = []; for (var i = 0; i < 10; i++) leak.push(K.ball(g, 0.14, '#d92f3a', [0, 0, 0]));
  var plate = []; for (var j = 0; j < 14; j++) plate.push(K.blob(g, 0.15, '#f1bd4a', 0.3, [0, 0, 0]));
  var net = K.group(g);
  for (var k = 0; k < 14; k++) K.rod(net, [-0.65 + Math.sin(k * 3) * 0.15, 0.7 + (k % 5) * 0.16, 0.5 + Math.cos(k) * 0.25], [0.65 + Math.cos(k * 2) * 0.15, 0.7 + ((k + 2) % 5) * 0.16, 0.5 + Math.sin(k) * 0.25], 0.022, '#f7f2d8');
  var germ = [0, 1, 2, 3].map(function () { return K.germ(g, '#4d9a4a', [0, 0, 0], 0.55); });
  var wc = [0, 1, 2].map(function () { return K.blob(g, 0.32, '#f4f4fb', 0.16, [0, 0, 0]); });
  var scab = K.blob(g, 0.55, '#6e2b1f', 0.25, [0, 1.35, 0.2], null, [1.4, 0.45, 1.2]);
  var fresh = K.box(g, 0.7, 0.55, 1.9, '#f0b49a', [0, 1, -0.4]);
  K.label(vessel, '血管', 'Blood vessel', [0]);
  K.label(plate[0], '血小板', 'Platelets', [1]);
  K.label([0, 1.35, 0.8], '纤维蛋白网', 'Fibrin net', [2]);
  K.label(wc[0], '白细胞', 'White cell', [3]); K.label(germ[0], '细菌', 'Germ', [3]);
  K.label(scab, '痂', 'Scab', [4]); K.label([0.3, 0.9, 0.6], '新皮肤', 'New skin', [4]);
  return { view: [0.15, 0.15, 9.5, 0, 0.4, 0],
    up: function (s, p, t) {
      blood.run(t, 0.16);
      leak.forEach(function (d, i) { var u = (t * (s === 0 ? 0.6 : 0.25) + i / 10) % 1; d.visible = s === 0 || (s === 1 && i / 10 > p); d.position.set(Math.sin(i * 2) * 0.25, 0.4 + u * 1.7, 0.6 + Math.cos(i) * 0.2); });
      plate.forEach(function (c, i) { c.visible = s >= 1 && s <= 3; var u = s === 1 ? K.ease(p * 1.8 - i * 0.04) : 1; c.position.set(K.lerp((i % 2 ? 3 : -3), Math.sin(i * 2.4) * 0.45, u), K.lerp(-0.2, 0.75 + (i % 4) * 0.13, u), 0.65 + Math.cos(i) * 0.2); });
      net.visible = s === 2 || s === 3; net.scale.y = 1;
      germ.forEach(function (m, i) { m.visible = s === 3 && i / 4 > p - 0.25; m.position.set(Math.sin(t + i * 2) * 0.5, 1.55 + Math.cos(t * 1.3 + i) * 0.2, 0.75); });
      wc.forEach(function (c, i) { c.visible = s === 3; var u = K.ease(p * 1.5); c.position.set(K.lerp((i - 1) * 2.4, Math.sin(t + i * 2) * 0.5 + 0.1, u), K.lerp(-0.2, 1.55, u), 0.9); });
      scab.visible = s === 4; scab.position.y = 1.35 + Math.max(0, p - 0.7) * 2.5; scab.position.x = Math.max(0, p - 0.7) * 2;
      fresh.visible = s === 4; fresh.scale.y = 0.2 + K.ease(p * 1.4) * 0.8;
    } };
} });
})();
