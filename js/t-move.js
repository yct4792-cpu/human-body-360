(function () {
var T = window.THREE, K = window.K;
var BONE = '#ece4cf';

K.skeleton = function (g) {
  var P = { root: K.group(g) }, r = P.root;
  var sk = K.group(r, [0, 2.25, 0]); P.skull = sk;
  K.ball(sk, 0.42, BONE, [0, 0.05, 0], null, [1, 1.1, 1]); K.box(sk, 0.42, 0.22, 0.35, BONE, [0, -0.38, 0.1]);
  K.ball(sk, 0.1, '#3a3328', [-0.16, 0.05, 0.37]); K.ball(sk, 0.1, '#3a3328', [0.16, 0.05, 0.37]);
  P.spine = K.group(r);
  for (var i = 0; i < 14; i++) K.cyl(P.spine, 0.14, 0.14, 0.11, BONE, [0, 1.75 - i * 0.15, -0.1]);
  P.ribs = K.group(r);
  for (var j = 0; j < 5; j++) { var t = K.torus(P.ribs, 0.55 - Math.abs(j - 2) * 0.05, 0.045, BONE, [0, 1.4 - j * 0.2, 0.08]); t.rotation.x = Math.PI / 2; t.scale.y = 0.65; }
  K.rod(r, [-0.7, 1.6, 0], [0.7, 1.6, 0], 0.07, BONE);
  P.pelvis = K.torus(r, 0.36, 0.14, BONE, [0, -0.35, 0]); P.pelvis.rotation.x = 1.3;
  [-1, 1].forEach(function (k) {
    var s = k < 0 ? 'L' : 'R';
    var sh = (P['sh' + s] = K.group(r, [0.75 * k, 1.55, 0])); K.ball(sh, 0.16, BONE); K.rod(sh, [0, 0, 0], [0.1 * k, -0.85, 0], 0.1, BONE);
    var el = (P['el' + s] = K.group(sh, [0.1 * k, -0.9, 0])); K.ball(el, 0.12, BONE); K.rod(el, [-0.06, -0.05, 0], [-0.04, -0.75, 0], 0.055, BONE); K.rod(el, [0.06, -0.05, 0], [0.08, -0.75, 0], 0.055, BONE);
    for (var f = 0; f < 4; f++) K.rod(el, [(f - 1.5) * 0.06, -0.86, 0], [(f - 1.5) * 0.09, -1.1, 0], 0.025, BONE);
    var hip = (P['hip' + s] = K.group(r, [0.33 * k, -0.45, 0])); K.ball(hip, 0.17, BONE); K.rod(hip, [0, 0, 0], [0, -1.05, 0], 0.13, BONE);
    var kn = (P['knee' + s] = K.group(hip, [0, -1.12, 0])); K.ball(kn, 0.15, BONE, [0, 0, 0.05]); K.rod(kn, [-0.05, -0.08, 0], [-0.03, -1.0, 0], 0.09, BONE); K.rod(kn, [0.1, -0.08, 0], [0.08, -1.0, 0], 0.045, BONE);
    var an = (P['ankle' + s] = K.group(kn, [0, -1.08, 0])); K.rod(an, [0, 0, 0], [0, -0.05, 0.38], 0.09, BONE);
  });
  return P;
};

K.topic({ id: 'bones', cat: 'move', ic: '🦴', t: ['骨头和关节', 'Bones and joints'],
s: [
['全身骨架', 'Your skeleton', '成人有206块骨头。婴儿更多，长大时一些会合在一起。骨架撑起身体。', 'Adults have 206 bones. Babies have more, and some join together as they grow. The skeleton holds you up.'],
['保护器官', 'Body armour', '头骨保护大脑，肋骨保护心和肺，脊柱保护脊髓。', 'The skull guards the brain, ribs guard heart and lungs, and the spine guards the spinal cord.'],
['关节让你弯曲', 'Joints let you bend', '膝和肘像门的铰链；肩和髋像球装在碗里，可以转圈。关节有软骨和滑液减少摩擦。', 'Knees and elbows work like door hinges; shoulders and hips are ball-and-socket and can swing round. Cartilage and fluid keep them smooth.'],
['骨头里面', 'Inside a bone', '外层硬而结实，里面像海绵，很轻。中间的红骨髓制造血细胞。', 'The outside is hard, the inside spongy and light. Red marrow makes new blood cells.'],
['让骨头强壮', 'Strong bones', '钙（牛奶、豆腐、小鱼）、维生素D和跑跳运动让骨头结实。', 'Calcium (milk, tofu, small fish), vitamin D and running and jumping build strong bones.']],
f: [['最长的骨头是大腿骨。', 'The longest bone is the thigh bone.'], ['最小的骨头在耳朵里。', 'The smallest bones are in your ear.'], ['手和脚加起来有一百多块骨头。', 'Your hands and feet hold more than half your bones.'], ['折手指的响声多半是关节液里的气泡。', 'Knuckle cracks are mostly bubbles in joint fluid.']],
q: [['成人大约有几块骨头？', 'How many bones does an adult have?', [['26', '26'], ['206', '206'], ['2006', '2006']], 1], ['血细胞在哪里制造？', 'Where are blood cells made?', [['骨髓', 'Bone marrow'], ['指甲', 'Nails'], ['头发', 'Hair']], 0]],
scene: function (g) {
  var S = K.skeleton(g);
  var brain = K.blob(S.skull, 0.3, '#e9879c', 0.14, [0, 0.12, 0.05]);
  var heart = K.ball(g, 0.25, '#d93a3a', [-0.08, 1.0, 0.1]);
  var glow = [[0.33, -1.57], [-0.33, -1.57], [0.85, 0.65], [-0.85, 0.65], [0.75, 1.55], [-0.75, 1.55], [0.33, -0.45], [-0.33, -0.45]].map(function (a) { return K.ball(g, 0.24, '#ffc21f', [a[0], a[1], 0], { o: 0.7, e: 0.8, own: true }); });
  var cut = K.group(g, [0, 0, 0]);
  K.cyl(cut, 0.85, 0.85, 4, BONE, [0, 0, 0], { o: 0.3 }, true);
  K.ball(cut, 1.1, BONE, [0, 2.3, 0], { o: 0.4 }); K.ball(cut, 1.1, BONE, [0, -2.3, 0], { o: 0.4 });
  K.cyl(cut, 0.3, 0.3, 3.4, '#c8453c', [0, 0, 0]);
  for (var i = 0; i < 90; i++) K.ball(cut, 0.11, '#d9b77c', [Math.sin(i * 2.4) * (0.2 + (i % 5) * 0.14), (i % 2 ? 1 : -1) * (1.7 + (i % 9) * 0.11), Math.cos(i * 2.4) * (0.2 + (i % 5) * 0.14)]);
  var rbc = K.flow(cut, [[0, -1.5, 0.4], [0.3, 0, 0.5], [0.9, 1, 0.8], [1.8, 1.4, 1]], 9, '#e23b3b', 0.14);
  var food = ['#ffffff', '#f3ead0', '#8fb7c9'].map(function (c, i) { var m = K.box(g, 0.55, i === 0 ? 0.8 : 0.45, 0.4, c, [-2.1, 0.9 - i * 1.0, 0.4]); return m; });
  var sun = K.ball(g, 0.42, '#ffc533', [2.1, 2.4, 0], { e: 0.8 });
  K.label(S.skull, '头骨', 'Skull', [0, 1]);
  K.label([0.55, 0.9, 0.4], '肋骨', 'Ribs', [0, 1]);
  K.label([0, 0.2, 0], '脊柱', 'Spine', [0, 1]);
  K.label([0.35, -1, 0.2], '大腿骨', 'Thigh bone', [0]);
  K.label(glow[0], '铰链关节', 'Hinge joint', [2]);
  K.label(glow[5], '球窝关节', 'Ball and socket', [2]);
  K.label([0.9, 0.2, 0.3], '硬骨', 'Hard bone', [3]);
  K.label([0, 0.4, 0.4], '红骨髓', 'Red marrow', [3]);
  K.label([0.5, 2.2, 0.9], '海绵骨', 'Spongy bone', [3]);
  K.label(food[0], '牛奶', 'Milk', [4]); K.label(food[1], '豆腐', 'Tofu', [4]); K.label(food[2], '小鱼', 'Small fish', [4]);
  K.label(sun, '维生素D', 'Vitamin D', [4]);
  return { view: [0.25, 0.05, 11, 0, -0.1, 0], views: { 1: [0.2, 0.1, 7.5, 0, 1.4, 0], 3: [0.3, 0.15, 10.5, 0, 0, 0] },
    up: function (s, p, t) {
      S.root.visible = s !== 3; cut.visible = s === 3; rbc.run(t, 0.2);
      brain.visible = heart.visible = s === 1; heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 7)) * 0.2);
      glow.forEach(function (m) { m.visible = s === 2; m.scale.setScalar(1 + Math.sin(t * 5) * 0.15); });
      var b = s === 2 ? (Math.sin(t * 2) + 1) / 2 : 0;
      S.kneeR.rotation.x = b * 1.3; S.hipR.rotation.x = -b * 0.7; S.elL.rotation.x = -b * 1.8; S.shR.rotation.z = b * 1.6; S.shL.rotation.z = 0;
      var j = s === 4 ? Math.abs(Math.sin(t * 4)) * 0.4 : 0; S.root.position.y = j;
      food.forEach(function (f) { f.visible = s === 4; f.rotation.y = t; }); sun.visible = s === 4;
    } };
} });

K.topic({ id: 'muscle', cat: 'move', ic: '💪', t: ['肌肉怎样动', 'How muscles move you'],
s: [
['只会拉，不会推', 'Pull, never push', '肌肉靠收缩来拉骨头。身体有600多块肌肉。', 'Muscles work by getting shorter and pulling on bones. You have more than 600.'],
['弯手臂', 'Bend the arm', '二头肌收缩变短变鼓，三头肌放松，手臂弯起来。', 'The biceps shortens and bulges while the triceps relaxes, and your arm bends.'],
['伸直手臂', 'Straighten it', '换三头肌收缩，二头肌放松。肌肉成对合作。', 'Now the triceps pulls and the biceps relaxes. Muscles work in pairs.'],
['肌肉里面', 'Inside a muscle', '肌纤维里有两种细丝。它们互相滑动靠近，肌肉就变短。', 'Muscle fibres hold two kinds of thread. They slide past each other and the muscle gets shorter.'],
['能量从哪来', 'Where power comes from', '血液送来糖和氧气，肌肉把它们变成能量，同时产生热和二氧化碳。', 'Blood delivers sugar and oxygen; the muscle turns them into energy, giving off heat and carbon dioxide.']],
f: [['心脏也是肌肉，从不休息。', 'Your heart is a muscle that never takes a break.'], ['笑一笑要用很多块脸部肌肉。', 'Smiling uses many face muscles.'], ['运动后睡眠和蛋白质帮肌肉修复变强。', 'After exercise, sleep and protein help muscles repair and grow stronger.'], ['抽筋是肌肉突然收紧不放。', 'A cramp is a muscle suddenly tightening and not letting go.']],
q: [['弯手臂时哪块肌肉收缩？', 'Which muscle shortens to bend your arm?', [['二头肌', 'Biceps'], ['三头肌', 'Triceps'], ['心肌', 'Heart']], 0], ['肌肉能推骨头吗？', 'Can a muscle push a bone?', [['能', 'Yes'], ['不能，只能拉', 'No, only pull'], ['只有早上能', 'Only in the morning']], 1]],
scene: function (g) {
  var arm = K.group(g);
  K.rod(arm, [-1.8, 2, 0], [-1.2, -0.7, 0], 0.22, BONE);
  K.ball(arm, 0.32, BONE, [-1.8, 2, 0]); K.ball(arm, 0.3, BONE, [-1.2, -0.7, 0]);
  var fore = K.group(arm, [-1.2, -0.7, 0]);
  K.rod(fore, [0, 0, 0], [2.7, 0, 0], 0.17, BONE); K.ball(fore, 0.3, '#e8b08a', [3, 0, 0]);
  for (var f = 0; f < 4; f++) K.rod(fore, [3.1, 0.18 - f * 0.12, 0], [3.55, 0.2 - f * 0.13, 0], 0.06, '#e8b08a');
  var bi = K.ball(arm, 1, '#c8434d', [0, 0, 0]), tri = K.ball(arm, 1, '#a9566a', [0, 0, 0]);
  var t1 = K.rod(arm, [0, 0, 0], [0, 1, 0], 0.06, '#f1ede2'), t2 = K.rod(arm, [0, 0, 0], [0, 1, 0], 0.06, '#f1ede2');
  var u1 = K.rod(arm, [0, 0, 0], [0, 1, 0], 0.06, '#f1ede2'), u2 = K.rod(arm, [0, 0, 0], [0, 1, 0], 0.06, '#f1ede2');
  var up = new T.Vector3(0, 1, 0);
  function belly(m, a, b, w, tA, tB) {
    var A = K.V(a), B = K.V(b), d = B.clone().sub(A), L = d.length(); var n = d.clone().normalize();
    m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(w, L * 0.36, w); m.quaternion.setFromUnitVectors(up, n);
    var p1 = A.clone().addScaledVector(n, L * 0.16), p2 = A.clone().addScaledVector(n, L * 0.84);
    tA.set(a, [p1.x, p1.y, p1.z]); tB.set([p2.x, p2.y, p2.z], b);
  }
  var fib = K.group(g), thick = [], thinL = [], thinR = [];
  for (var r = 0; r < 4; r++) { var y = 1.2 - r * 0.8; thick.push(K.rod(fib, [-1, y, 0], [1, y, 0], 0.16, '#a92f3d')); thinL.push(K.rod(fib, [-2.4, y + 0.35, 0], [-0.4, y + 0.35, 0], 0.07, '#f2a33a')); thinR.push(K.rod(fib, [0.4, y + 0.35, 0], [2.4, y + 0.35, 0], 0.07, '#f2a33a')); }
  var zL = K.box(fib, 0.15, 3.4, 0.5, '#6b4ba0', [-2.4, 0.2, 0]), zR = K.box(fib, 0.15, 3.4, 0.5, '#6b4ba0', [2.4, 0.2, 0]);
  var o2 = K.flow(g, [[-3.5, 1.5, 0.5], [-2, 1.4, 0.8], [-1, 0.6, 0.5]], 7, '#e23b3b', 0.14);
  var heat = K.flow(g, [[-1, 0.6, 0.5], [0, 2, 0.6], [1.5, 3, 0.4]], 7, '#ff9d2e', 0.12);
  K.label(bi, '二头肌', 'Biceps', [0, 1, 2]);
  K.label(tri, '三头肌', 'Triceps', [0, 1, 2]);
  K.label([0.3, -0.7, 0.3], '前臂骨', 'Forearm bone', [0]);
  K.label([0, 1.2, 0.3], '粗丝', 'Thick thread', [3]);
  K.label([-1.6, 1.55, 0.3], '细丝', 'Thin thread', [3]);
  K.label([-3, 1.6, 0.5], '糖和氧气', 'Sugar and oxygen', [4]);
  K.label([1, 2.7, 0.5], '热', 'Heat', [4]);
  return { view: [0.2, 0.05, 10.5, 0, 0.2, 0], views: { 3: [0.05, 0.05, 10, 0, 0.2, 0] },
    up: function (s, p, t) {
      arm.visible = s !== 3; fib.visible = s === 3;
      var bend = s === 0 ? (Math.sin(t * 1.5) + 1) / 2 * 0.6 : s === 1 ? K.ease(p * 1.6) : s === 2 ? 1 - K.ease(p * 1.6) : (Math.sin(t * 3) + 1) / 2;
      var ang = -0.2 + bend * 2.0; fore.rotation.z = ang;
      var ix = -1.2 + Math.cos(ang) * 0.75, iy = -0.7 + Math.sin(ang) * 0.75;
      belly(bi, [-1.55, 1.95, 0.1], [ix, iy, 0.1], 0.25 + bend * 0.28, t1, t2);
      belly(tri, [-2.15, 1.85, 0], [-1.2 - Math.cos(ang) * 0.4, -0.7 - Math.sin(ang) * 0.4, 0], 0.42 - bend * 0.18, u1, u2);
      bi.material = K.m(bend > 0.5 && s !== 2 ? '#e0303c' : '#c8434d'); tri.material = K.m(s === 2 ? '#e0303c' : '#a9566a');
      var sq = (Math.sin(t * 1.8) + 1) / 2 * 0.9;
      thinL.forEach(function (m, i) { var y = 1.55 - i * 0.8; m.set([-2.4 + sq, y, 0], [-0.4 + sq, y, 0]); });
      thinR.forEach(function (m, i) { var y = 1.55 - i * 0.8; m.set([0.4 - sq, y, 0], [2.4 - sq, y, 0]); });
      zL.position.x = -2.4 + sq; zR.position.x = 2.4 - sq;
      o2.visible = heat.visible = s === 4; o2.run(t, 0.35); heat.run(t, 0.3);
    } };
} });

K.gait = function (P, t, w, amp, knee, arm) {
  var a = Math.sin(t * w), b = Math.sin(t * w + Math.PI);
  P.hipL.rotation.x = -a * amp; P.hipR.rotation.x = -b * amp;
  P.kneeL.rotation.x = Math.max(0, Math.cos(t * w)) * knee + 0.08; P.kneeR.rotation.x = Math.max(0, Math.cos(t * w + Math.PI)) * knee + 0.08;
  P.shL.rotation.x = a * arm; P.shR.rotation.x = b * arm;
  P.elL.rotation.x = P.elR.rotation.x = -arm * 1.4;
};
function ground(g) { K.box(g, 9, 0.12, 4, '#8fc27a', [0, -2.72, 0]); var m = []; for (var i = 0; i < 9; i++) m.push(K.box(g, 0.35, 0.02, 3.6, '#ffffff', [0, -2.65, 0])); return function (x) { m.forEach(function (b, i) { b.position.x = ((((i - x) % 9) + 9) % 9) - 4.5; }); }; }

K.topic({ id: 'run', cat: 'move', ic: '🏃', t: ['走路和跑步', 'Walking and running'],
s: [
['大脑下命令', 'The brain says go', '大脑的运动区发出信号，经脊髓和神经传到腿上肌肉。小脑帮你保持平衡。', 'The motor area of your brain sends signals down the spinal cord and nerves to your leg muscles. The cerebellum keeps your balance.'],
['走路', 'Walking', '走路时总有一只脚在地上。脚跟先着地，脚尖推出去，手臂反方向摆。', 'When walking, one foot is always on the ground. The heel lands, the toes push off and arms swing the opposite way.'],
['跑步', 'Running', '跑步时有一瞬间两脚都离地。膝盖弯得更多，落地像弹簧一样缓冲。', 'Running has a moment with both feet off the ground. Knees bend more and act like springs on landing.'],
['心和肺加速', 'Heart and lungs speed up', '肌肉要更多氧气，所以心跳变快，呼吸变急。', 'Muscles need more oxygen, so your heart beats faster and you breathe harder.'],
['流汗和休息', 'Sweat and rest', '身体变热就流汗。停下后慢慢走、喝水，心跳会降下来。', 'You warm up and sweat. Afterwards, walk slowly and drink water while your heart settles.']],
f: [['每迈一步要几十块肌肉配合。', 'Each step uses dozens of muscles together.'], ['脚弓像小弹簧。', 'The arch of your foot is a little spring.'], ['运动前热身，减少受伤。', 'Warming up lowers the chance of injury.']],
q: [['走和跑有什么不同？', 'What is different about running?', [['有两脚都离地的时刻', 'Both feet leave the ground at times'], ['不用手', 'No arms'], ['不用大脑', 'No brain']], 0], ['跑步时心跳？', 'When you run your heart?', [['变慢', 'Slows'], ['变快', 'Speeds up'], ['停下', 'Stops']], 1]],
scene: function (g) {
  var gr = ground(g);
  var P = K.person(g, { shorts: true });
  P.root.rotation.y = Math.PI / 2;
  var brain = K.blob(P.head, 0.3, '#e9879c', 0.14, [0, 0.55, 0]);
  var heart = K.ball(g, 0.22, '#e02b2b', [0.15, 0.75, 0.6], { e: 0.3 });
  var sig = K.flow(g, [[0, 2.6, 0.5], [0, 1, 0.55], [0, -0.3, 0.55], [0, -1.4, 0.55], [0, -2.4, 0.55]], 8, '#ffd21f', 0.1, { e: 1 });
  var sweat = []; for (var i = 0; i < 8; i++) sweat.push(K.ball(g, 0.08, '#5cc0f5', [0, 0, 0], { e: 0.4 }));
  var air = K.flow(g, [[2.2, 2.3, 0.3], [1, 2.1, 0.2], [0.45, 1.95, 0]], 6, '#9bd3ff', 0.09);
  K.label(brain, '大脑', 'Brain', [0]);
  K.label([0.1, -0.4, 0.8], '信号往下传', 'Signal going down', [0]);
  K.label(heart, '心脏', 'Heart', [3]);
  K.label([1.6, 2.4, 0.3], '空气', 'Air', [3]);
  K.label(sweat[0], '汗', 'Sweat', [4]);
  return { view: [0.15, 0.1, 11.5, 0, 0, 0],
    up: function (s, p, t) {
      var w = [0, 4, 9, 9, 2.5][s], amp = [0, 0.45, 0.85, 0.85, 0.25][s];
      K.gait(P, t, w, amp, s === 2 || s === 3 ? 1.6 : 0.6, s === 2 || s === 3 ? 0.8 : 0.35);
      P.root.position.y = s === 2 || s === 3 ? Math.abs(Math.cos(t * w)) * 0.35 : s === 1 ? Math.abs(Math.cos(t * w)) * 0.08 : 0;
      P.body.rotation.x = s === 2 || s === 3 ? 0.18 : 0;
      gr(t * [0, 0.9, 2.6, 2.6, 0.5][s]);
      brain.visible = sig.visible = s === 0; sig.run(t, 0.6);
      heart.visible = air.visible = s === 3; heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 13)) * 0.4); air.run(t, 0.9);
      sweat.forEach(function (d, i) { var u = (t * 0.7 + i / 8) % 1; d.visible = s === 4; d.position.set(Math.sin(i * 2) * 0.55, 2.3 - u * 1.8, 0.45 + Math.cos(i) * 0.15); });
    } };
} });

K.topic({ id: 'kick', cat: 'move', ic: '⚽', t: ['踢球的一瞬间', 'Kicking a ball'],
s: [
['眼睛看球', 'Eyes on the ball', '眼睛把球的位置告诉大脑，大脑算出距离和时机。', 'Your eyes tell the brain where the ball is, and the brain judges distance and timing.'],
['向后摆腿', 'Swing back', '一只脚站稳，踢球腿向后摆、膝盖弯曲。大腿后面的腘绳肌收缩，手臂张开保持平衡。', 'One leg stands firm while the other swings back with a bent knee. The hamstrings pull and your arms spread for balance.'],
['向前踢出', 'Swing through', '髋部肌肉把大腿向前拉，大腿前面的股四头肌猛力伸直膝盖。', 'Hip muscles drive the thigh forward and the quadriceps at the front snaps the knee straight.'],
['触球', 'Contact', '脚背碰到球，能量传给球，球飞出去。脚踝要绷紧。', 'The top of the foot meets the ball and passes its energy on. A firm ankle helps.'],
['收腿站稳', 'Follow through', '腿继续向前再慢慢停下，腘绳肌当刹车，小脑帮你不摔倒。', 'The leg keeps going and slows down, hamstrings acting as brakes, while the cerebellum keeps you upright.']],
f: [['这一切常常不到一秒。', 'It all happens in under a second.'], ['练习越多，大脑的动作路线越熟。', 'Practice makes the brain\'s movement pathways smoother.'], ['护腿板保护胫骨。', 'Shin guards protect the shin bone.']],
q: [['伸直膝盖主要靠？', 'Which muscle straightens the knee?', [['股四头肌', 'Quadriceps'], ['二头肌', 'Biceps'], ['舌头', 'Tongue']], 0], ['谁帮你保持平衡？', 'What helps you balance?', [['胃', 'Stomach'], ['小脑', 'Cerebellum'], ['头发', 'Hair']], 1]],
scene: function (g) {
  ground(g);
  var P = K.person(g, { shorts: true, shirt: '#d8462f' });
  P.root.rotation.y = Math.PI / 2; P.root.position.x = -0.6;
  var ball = K.ball(g, 0.36, '#ffffff', [0.6, -2.3, 0.3]);
  for (var i = 0; i < 8; i++) { var a = i * 2.4, y = 1 - (i + 0.5) / 4, q = Math.sqrt(1 - y * y); K.ball(ball, 0.1, '#222222', [Math.cos(a) * q * 0.31, y * 0.31, Math.sin(a) * q * 0.31]); }
  var front = K.rod(P.hipR, [0, -0.15, 0.2], [0, -1.0, 0.2], 0.09, '#ff5b5b'), back = K.rod(P.hipR, [0, -0.15, -0.2], [0, -1.0, -0.2], 0.09, '#ff9d2e');
  var see = K.arrow(g, [0, 2.1, 0.3], [0.55, -1.8, 0.3], '#f0b400', 0.03);
  K.label(front, '股四头肌', 'Quadriceps', [2, 3]);
  K.label(back, '腘绳肌', 'Hamstrings', [1, 4]);
  K.label(ball, '球', 'Ball', [0]);
  K.label([0, -0.2, 0.7], '视线', 'Line of sight', [0]);
  return { view: [0.2, 0.1, 11.5, 0.4, -0.2, 0],
    up: function (s, p, t) {
      var e = K.ease(p * 1.5);
      var hip = [0, K.lerp(0, 0.9, e), K.lerp(0.9, -0.5, e), -0.65, K.lerp(-0.7, -1.3, Math.sin(Math.min(1, p * 1.5) * Math.PI / 2))][s];
      var kn = [0.1, K.lerp(0.1, 1.7, e), K.lerp(1.7, 0.2, e), 0.15, K.lerp(0.1, 0.5, p)][s];
      P.hipR.rotation.x = hip; P.kneeR.rotation.x = kn; P.hipL.rotation.x = -0.05; P.kneeL.rotation.x = 0.15;
      var bal = s ? 1 : 0; P.shL.rotation.z = -bal * 1.1; P.shR.rotation.z = bal * 0.9;
      P.body.rotation.x = s >= 3 ? -0.15 : 0.08;
      see.visible = s === 0; front.visible = s === 2 || s === 3; back.visible = s === 1 || s === 4;
      var fly = s === 3 ? K.ease(Math.max(0, p - 0.25) * 1.6) : s === 4 ? 1 : 0;
      ball.position.set(0.55 + fly * 4, -2.3 + fly * 3.4 - (s === 4 ? p * p * 2 : 0), 0.3); ball.rotation.z = -fly * 12 - (s === 4 ? p * 5 : 0);
      if (s === 4) ball.position.x += p * 1.2;
    } };
} });

K.topic({ id: 'heal', cat: 'move', ic: '🩹', t: ['骨折怎样长好', 'How a broken bone heals'],
s: [
['断了', 'The break', '摔伤时骨头可能裂开，很痛、肿起来。要告诉大人、看医生，不要乱动。', 'A hard fall can crack a bone: it hurts and swells. Tell a grown-up, see a doctor and keep it still.'],
['血块围起来', 'A clot forms', '断口流出的血结成血块，白细胞来清理。', 'Blood at the break forms a clot and white cells clean up.'],
['软骨痂', 'Soft patch', '细胞搭起一座柔软的桥，把两头连起来。打石膏让它保持不动。', 'Cells build a soft bridge joining the two ends. A cast holds everything still.'],
['硬骨痂', 'Hard patch', '软桥慢慢换成新骨头。小朋友通常几个星期就长得很好。', 'The soft bridge turns into new bone. Children often heal well within weeks.'],
['重新塑形', 'Reshaping', '之后几个月到几年，多余的骨头被磨平，恢复原来的样子。', 'Over months to years the extra bulge is trimmed back to shape.']],
f: [['小朋友的骨头比大人愈合得快。', 'Children\'s bones heal faster than adults\'.'], ['X光让医生看到断口。', 'An X-ray lets the doctor see the break.'], ['石膏里面痒，也不要塞东西进去抓。', 'Never poke things inside a cast to scratch.']],
q: [['石膏的作用是？', 'What is a cast for?', [['让骨头不动', 'Keeps the bone still'], ['让骨头变色', 'Changes its colour'], ['装饰', 'Decoration']], 0], ['愈合最先出现的是？', 'What appears first?', [['血块', 'A clot'], ['硬骨', 'Hard bone'], ['头发', 'Hair']], 0]],
scene: function (g) {
  var a = K.group(g), b = K.group(g);
  K.rod(a, [-2.8, 0, 0], [-0.1, 0, 0], 0.5, BONE); K.ball(a, 0.75, BONE, [-2.9, 0, 0]);
  K.rod(b, [0.1, 0, 0], [2.8, 0, 0], 0.5, BONE); K.ball(b, 0.75, BONE, [2.9, 0, 0]);
  var clot = K.blob(g, 0.75, '#9c2227', 0.2, [0, 0, 0], { o: 0.85 }, [1, 1, 1]);
  var soft = K.blob(g, 0.8, '#9fc6d8', 0.08, [0, 0, 0], { o: 0.85 }, [1.2, 0.95, 0.95]);
  var hard = K.blob(g, 0.72, '#e0cf9f', 0.1, [0, 0, 0], { o: 0.9 }, [1.3, 0.95, 0.95]);
  var cast = K.cyl(g, 1.1, 1.1, 3.4, '#dff0ff', [0, 0, 0], { o: 0.35 }, true); cast.rotation.z = Math.PI / 2;
  var wc = [0, 1, 2, 3, 4].map(function (i) { return K.blob(g, 0.17, '#ffffff', 0.2, [0, 0, 0]); });
  K.label([0, 0.5, 0.4], '断口', 'The break', [0]);
  K.label(clot, '血块', 'Clot', [1]);
  K.label(soft, '软骨痂', 'Soft callus', [2]);
  K.label([1.5, 1, 0.5], '石膏', 'Cast', [2]);
  K.label(hard, '新骨头', 'New bone', [3]);
  K.label(wc[0], '白细胞', 'White cell', [1]);
  return { view: [0.25, 0.25, 9.5, 0, 0, 0],
    up: function (s, p, t) {
      var gap = s === 0 ? K.ease(p * 2) : s === 1 ? 1 : s === 2 ? 0.4 : 0;
      a.position.set(-gap * 0.2, 0, 0); b.position.set(gap * 0.2, -gap * 0.25, 0); b.rotation.z = -gap * 0.1; a.rotation.z = gap * 0.06;
      clot.visible = s === 1; clot.scale.setScalar(0.4 + K.ease(p * 2) * 0.6);
      soft.visible = s === 2; hard.visible = s === 3 || s === 4; cast.visible = s === 2 || s === 3;
      hard.scale.set(1.3, 0.95, 0.95); if (s === 4) hard.scale.multiplyScalar(1 - K.ease(p) * 0.3);
      wc.forEach(function (c, i) { c.visible = s === 1; c.position.set(Math.cos(t + i * 1.3) * 0.8, Math.sin(t * 1.4 + i * 1.3) * 0.75, 0.6); });
    } };
} });
})();
