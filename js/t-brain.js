(function () {
var T = window.THREE, K = window.K;

K.neuron = function (g, pos, c) {
  var n = K.group(g, pos);
  K.blob(n, 0.5, c, 0.12, [0, 0, 0]); K.ball(n, 0.18, '#5b3a7a', [0, 0, 0.45]);
  [[-1, 0.8], [-1.2, 0.1], [-1, -0.8], [-0.3, 1.1], [-0.3, -1.1]].forEach(function (d) { K.tube(n, [[0, 0, 0], [d[0] * 0.6, d[1] * 0.55, 0.1], [d[0], d[1], 0]], 0.07, c); K.tube(n, [[d[0] * 0.6, d[1] * 0.55, 0.1], [d[0] * 1.2, d[1] * 0.6, 0]], 0.04, c); });
  return n;
};

K.topic({ id: 'neuron', cat: 'brain', ic: '⚡', t: ['大脑信号', 'Brain signals'],
s: [
['神经元', 'Neurons', '脑里大约有860亿个神经元。每个像一棵小树：树突收消息，细胞体处理，轴突送出去。', 'Your brain has about 86 billion neurons. Each is like a tiny tree: dendrites receive, the cell body decides, the axon sends.'],
['收到消息', 'Messages arrive', '树突从很多别的神经元收信号。加起来够强，它就“发射”。', 'Dendrites collect signals from many other neurons. If the total is strong enough, the neuron fires.'],
['电信号飞奔', 'An electric pulse', '带电粒子进出细胞膜，电脉冲沿轴突前进。髓鞘让它跳着走，最快每秒超过100米。', 'Charged particles move across the membrane and a pulse races down the axon. A fatty sheath lets it leap, up to over 100 metres a second.'],
['突触：传给下一个', 'The synapse', '两个神经元之间有小缝。信号在这里变成化学物质（神经递质）游过去。', 'Between neurons is a tiny gap. The signal becomes chemicals called neurotransmitters that drift across.'],
['练习让路变宽', 'Practice builds paths', '常常用的连接会变强。练琴、读书、运动，就是在修路。睡眠帮忙巩固。', 'Connections you use often get stronger. Practising piano, reading or sport builds the paths, and sleep helps lock them in.']],
f: [['一个神经元可以和几千个别的相连。', 'One neuron can connect with thousands of others.'], ['大脑不到体重的3%，却用掉约五分之一的能量。', 'The brain is a tiny part of your weight but uses about a fifth of your energy.'], ['最长的轴突从脊椎一直到脚趾。', 'The longest axons run from the spine to the toes.']],
q: [['神经元之间的小缝叫？', 'The gap between neurons is the?', [['突触', 'Synapse'], ['关节', 'Joint'], ['毛囊', 'Follicle']], 0], ['什么让信号更快？', 'What speeds the signal?', [['髓鞘', 'Myelin sheath'], ['汗水', 'Sweat']], 0]],
scene: function (g) {
  var one = K.group(g);
  var a = K.neuron(one, [-2.6, 0, 0], '#9a72cf'), b = K.neuron(one, [3.2, -0.2, 0], '#4f9bd1');
  var ax = K.tube(one, [[-2.2, 0, 0], [-0.8, 0.45, 0], [0.6, -0.3, 0], [1.75, -0.2, 0]], 0.09, '#9a72cf');
  var my = [0.18, 0.4, 0.62, 0.84].map(function (u) { var q = ax.curve.getPoint(u), tg = ax.curve.getTangent(u); var m = K.cyl(one, 0.23, 0.23, 0.6, '#f2e3a0', [q.x, q.y, q.z]); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tg); return m; });
  var pulse = K.ball(one, 0.34, '#ffdf2b', [0, 0, 0], { e: 1 });
  var inc = [[-4.8, 2, 0], [-5, -0.2, 0], [-4.6, -2.1, 0]].map(function (s) { return K.flow(one, [s, [(s[0] - 3) / 2, s[1] * 0.6, 0.3], [-2.9, 0, 0.3]], 4, '#ff9d2e', 0.12, { e: 1 }); });
  var web = []; for (var i = 0; i < 12; i++) { var x = -3 + (i % 4) * 2, y = 1.7 - Math.floor(i / 4) * 1.7; web.push([x + Math.sin(i * 3) * 0.4, y + Math.cos(i * 2) * 0.4, Math.sin(i) * 0.5]); }
  var net = K.group(g), links = [];
  web.forEach(function (q) { K.ball(net, 0.24, '#9a72cf', q); });
  [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [0, 4], [4, 8], [1, 6], [5, 10], [2, 7], [6, 11]].forEach(function (e) { links.push({ m: K.rod(net, web[e[0]], web[e[1]], 0.04, '#b9a7d6'), a: e[0], b: e[1] }); });
  var path = [0, 1, 6, 11].map(function (i) { return web[i]; });
  var strong = [[0, 1], [1, 2], [2, 3]].map(function (e) { return K.rod(net, path[e[0]], path[e[1]], 0.13, '#ffc21f'); });
  var runner = K.flow(net, path, 6, '#ff6a00', 0.16, { e: 1 });
  var syn = K.group(g);
  K.blob(syn, 1.5, '#9a72cf', 0.03, [-2.1, 0, 0], { o: 0.55 }); K.blob(syn, 1.5, '#4f9bd1', 0.03, [2.1, 0, 0], { o: 0.55 });
  var ves = []; for (var v = 0; v < 6; v++) ves.push(K.ball(syn, 0.25, '#f2e3a0', [-1.6 - (v % 2) * 0.6, -0.8 + v * 0.32, 0.9]));
  var nt = []; for (var n = 0; n < 24; n++) nt.push(K.ball(syn, 0.08, '#ff7a1a', [0, 0, 0], { e: 0.8 }));
  for (var r = 0; r < 5; r++) K.torus(syn, 0.14, 0.06, '#24588a', [0.65, -0.8 + r * 0.4, 0.7]).rotation.y = Math.PI / 2;
  K.label([-3.6, 1, 0], '树突', 'Dendrites', [0, 1]); K.label([-2.6, -0.5, 0.5], '细胞体', 'Cell body', [0, 1]); K.label([0, 0.4, 0.3], '轴突', 'Axon', [0]);
  K.label(my[1], '髓鞘', 'Myelin', [2]); K.label(pulse, '电脉冲', 'Pulse', [2]); K.label([0, 1.2, 0.8], '神经递质', 'Neurotransmitters', [3]); K.label([0, -1.5, 0], '突触间隙', 'The gap', [3]);
  K.label([0, 2.4, 0], '练熟的路线', 'A practised path', [4]);
  return { view: [0, 0.05, 12, 0, 0, 0], views: { 3: [0, 0.05, 9, 0, 0, 0], 1: [0, 0.05, 9.5, -2.4, 0, 0] },
    up: function (s, p, t) {
      one.visible = s <= 2; syn.visible = s === 3; net.visible = s === 4;
      inc.forEach(function (f) { f.visible = s === 1; f.run(t, 0.4); });
      pulse.visible = s === 2 || (s === 1 && p > 0.7); if (s === 2) ax.curve.getPoint((t * 0.55) % 1, pulse.position); else pulse.position.set(-2.6, 0, 0);
      pulse.scale.setScalar(s === 1 ? 1 + Math.sin(t * 20) * 0.3 : 1);
      a.scale.setScalar(s === 1 ? 1 + Math.sin(t * 6) * 0.04 : 1);
      nt.forEach(function (m, i) { var u = (t * 0.35 + i / 24) % 1; m.position.set(-0.55 + u * 1.15, -0.85 + (i % 6) * 0.33 + Math.sin(t * 3 + i) * 0.1, 0.8 + Math.sin(i) * 0.2); });
      ves.forEach(function (m, i) { m.position.x = -1.5 - (i % 2) * 0.6 + Math.sin(t * 2 + i) * 0.15; });
      strong.forEach(function (m, i) { m.visible = p > i * 0.2 + 0.1; }); runner.run(t, 0.35);
    } };
} });

K.brain = function (g) {
  var B = { root: K.group(g) }, r = B.root;
  function lobe(pos, sc) { return K.anat.brainShape(r, '#f08aa0', pos, sc); }
  B.frontal = lobe([1.05, 0.3, 0], [1.2, 1.12, 1.1]);
  B.parietal = lobe([-0.45, 0.85, 0], [1.1, 1.0, 1.12]);
  B.occipital = lobe([-1.65, 0.15, 0], [0.86, 0.86, 0.86]);
  B.temporal = lobe([0.25, -0.55, 0.45], [1.1, 0.55, 0.72]);
  B.cereb = K.anat.brainShape(r, '#a98bd0', [-1.25, -0.9, 0], [0.82, 0.52, 0.78]);
  B.stem = K.vtube(r, [[-0.3, -0.4, 0], [-0.5, -1.3, 0], [-0.55, -2.2, 0]], function (u) { return 0.34 - u * 0.14; }, '#d9c28a');
  return B;
};
K.topic({ id: 'brain', cat: 'brain', ic: '🧠', t: ['大脑地图和记忆', 'Brain map and memory'],
s: [
['指挥中心', 'Control centre', '大脑分成左右两半，表面皱皱的可以装下更多神经元。头骨和液体保护它。', 'Your brain has two halves. Its folds pack in more neurons, and the skull and fluid protect it.'],
['额叶：思考和决定', 'Frontal: thinking', '前面负责计划、专心、说话和让身体动。', 'The front plans, pays attention, speaks and moves your body.'],
['顶叶和枕叶', 'Touch and vision', '顶上处理触觉和空间位置；后面处理看到的东西。', 'The top handles touch and space; the back handles what you see.'],
['颞叶：听和记', 'Hearing and memory', '侧面处理声音和语言。深处的海马体帮忙把经历存成记忆。', 'The sides handle sound and language. Deep inside, the hippocampus helps turn experiences into memories.'],
['小脑和脑干', 'Balance and autopilot', '小脑管平衡和熟练动作；脑干自动管呼吸、心跳和睡醒。', 'The cerebellum handles balance and skilled moves; the brainstem runs breathing, heartbeat and waking on autopilot.'],
['左右交叉', 'Crossed wires', '左脑主要指挥右边身体，右脑指挥左边。两边一直互相合作。', 'The left half mostly moves the right side of your body and the right half the left. Both work together.']],
f: [['说人只用10%的大脑是错的。', 'The idea that we only use 10% of our brain is a myth.'], ['骑车要戴头盔保护大脑。', 'Wear a helmet when cycling to protect your brain.'], ['复习几次、睡好觉，记得更牢。', 'Reviewing over several days and sleeping well helps you remember.'], ['吃冰太快头痛，是嘴里和喉咙的神经和血管反应。', 'Brain freeze comes from nerves and blood vessels in the mouth reacting to cold.']],
q: [['哪里管平衡？', 'What handles balance?', [['小脑', 'Cerebellum'], ['胃', 'Stomach'], ['额叶', 'Frontal lobe']], 0], ['左脑主要控制？', 'The left half mostly moves?', [['右边身体', 'The right side'], ['左边身体', 'The left side']], 0]],
scene: function (g) {
  var B = K.brain(g);
  var hip = K.tube(g, [[0.6, -0.4, 1.25], [0, -0.15, 1.3], [-0.6, -0.3, 1.25]], 0.14, '#ffd21f', { e: 0.6 });
  var all = [B.frontal, B.parietal, B.occipital, B.temporal, B.cereb];
  var cols = ['#f08aa0', '#8fbf6a', '#e9b04a', '#6fa8dc', '#a98bd0'];
  var cross = K.group(g);
  var P = K.person(cross, {}); P.root.position.set(0, -0.6, 0); P.root.scale.setScalar(0.62);
  var hl = K.ball(cross, 0.5, '#e0393e', [-0.35, 2.2, 0], { e: 0.3 }), hr = K.ball(cross, 0.5, '#3b6fe0', [0.35, 2.2, 0], { e: 0.3 });
  var f1 = K.flow(cross, [[-0.35, 2.2, 0.6], [-0.2, 1.2, 0.6], [0.7, 0.2, 0.6], [1.0, -0.7, 0.5]], 7, '#e0393e', 0.11);
  var f2 = K.flow(cross, [[0.35, 2.2, 0.6], [0.2, 1.2, 0.6], [-0.7, 0.2, 0.6], [-1.0, -0.7, 0.5]], 7, '#3b6fe0', 0.11);
  K.label(B.frontal, '额叶', 'Frontal lobe', [0, 1]); K.label(B.parietal, '顶叶', 'Parietal lobe', [0, 2]); K.label(B.occipital, '枕叶', 'Occipital lobe', [0, 2]);
  K.label(B.temporal, '颞叶', 'Temporal lobe', [0, 3]); K.label(B.cereb, '小脑', 'Cerebellum', [0, 4]); K.label([-0.55, -1.9, 0.3], '脑干', 'Brainstem', [0, 4]);
  K.label(hip, '海马体（在里面）', 'Hippocampus (inside)', [3]); K.label(hl, '一边脑', 'One half', [5]);
  return { view: [0.1, 0.1, 9, -0.2, -0.2, 0], views: { 5: [0, 0.05, 10, 0, 0.2, 0] },
    up: function (s, p, t) {
      B.root.visible = s !== 5; cross.visible = s === 5; hip.visible = s === 3;
      var on = [[0, 1, 2, 3, 4], [0], [1, 2], [3], [4], []][s];
      all.forEach(function (m, i) { m.material = K.m(on.indexOf(i) >= 0 ? cols[i] : '#d8cdd2', s && on.indexOf(i) >= 0 ? { e: 0.25 } : undefined); });
      var a = (Math.sin(t * 3) + 1) / 2; P.shL.rotation.z = -a * 1.8; P.shR.rotation.z = (1 - a) * 1.8;
      f1.run(t, 0.35); f2.run(t, 0.35);
    } };
} });

K.topic({ id: 'reflex', cat: 'brain', ic: '🔥', t: ['反射：快过思考', 'Reflex: faster than thought'],
s: [
['碰到烫的', 'Touching something hot', '手指碰到热锅，皮肤里的感受器立刻发现。', 'Your finger touches a hot pot and sensors in the skin notice at once.'],
['信号到脊髓', 'To the spinal cord', '感觉神经把信号送到脊髓，不必先等大脑。', 'A sensory nerve carries the signal to the spinal cord without waiting for the brain.'],
['马上缩手', 'Pull away', '脊髓直接命令手臂肌肉收缩，手瞬间缩回。', 'The spinal cord orders the arm muscle to contract, and your hand jerks back.'],
['然后才觉得痛', 'Then you feel it', '信号稍后到大脑，你才感觉到“好烫”。马上用流动的凉水冲。', 'A moment later the message reaches your brain and you feel "hot!". Cool a burn under cool running water and tell an adult.']],
f: [['眨眼、打喷嚏、敲膝盖抬腿都是反射。', 'Blinking, sneezing and the knee-jerk are reflexes too.'], ['烫伤不要涂牙膏或酱油。', 'Never put toothpaste or sauce on a burn.'], ['大的或起水泡的烫伤要看医生。', 'Big or blistering burns need a doctor.']],
q: [['缩手的命令最先来自？', 'What orders the hand to pull back first?', [['脊髓', 'Spinal cord'], ['胃', 'Stomach'], ['脚', 'Foot']], 0], ['烫伤后应该？', 'After a small burn you should?', [['用凉水冲', 'Cool it under water'], ['涂牙膏', 'Use toothpaste']], 0]],
scene: function (g) {
  var stove = K.group(g, [2.7, -2, 0]); K.box(stove, 1.8, 0.4, 1.4, '#555b63', [0, -0.3, 0]); K.cyl(stove, 0.7, 0.6, 0.8, '#8a949e', [0, 0.3, 0]);
  var fire = [0, 1, 2, 3].map(function (i) { return K.ball(stove, 0.18, '#ff7a1a', [-0.5 + i * 0.34, -0.05, 0.6], { e: 1 }); });
  var arm = K.group(g, [-1.2, -0.4, 0]);
  var upper = K.rod(arm, [-1.2, 1.4, 0], [0, 0, 0], 0.32, '#e8b08a', { o: 0.6 });
  var fore = K.group(arm);
  K.rod(fore, [0, 0, 0], [3.4, -0.55, 0], 0.26, '#e8b08a', { o: 0.6 }); K.rod(fore, [3.4, -0.55, 0], [3.9, -0.85, 0], 0.1, '#e8b08a');
  var muscle = K.ball(arm, 0.28, '#c8434d', [-0.6, 0.85, 0.2], null, [1, 1.9, 1]); muscle.rotation.z = 0.7;
  var cord = K.rod(g, [-3.2, -2.2, 0], [-3.2, 2.2, 0], 0.3, '#f2d36b');
  var brain = K.blob(g, 0.9, '#e9a0b0', 0.11, [-3.1, 3.1, 0]);
  var sense = K.flow(g, [[2.6, -1.3, 0.6], [1, -0.9, 0.6], [-1.2, -0.3, 0.7], [-2.2, 0.4, 0.6], [-3.2, 0.3, 0.5]], 7, '#2f9df4', 0.13, { e: 1 });
  var motor = K.flow(g, [[-3.2, 0, 0.5], [-2.2, -0.2, 0.7], [-1.4, 0.4, 0.7], [-1.8, 0.45, 0.5]], 6, '#e0393e', 0.13, { e: 1 });
  var toBrain = K.flow(g, [[-3.2, 0.3, 0.45], [-3.2, 1.8, 0.45], [-3.1, 3, 0.8]], 6, '#ffc21f', 0.14, { e: 1 });
  K.label(stove, '热锅', 'Hot pot', [0]); K.label(cord, '脊髓', 'Spinal cord', [1, 2]); K.label([0.5, -0.7, 0.7], '感觉神经', 'Sensory nerve', [1]);
  K.label(muscle, '手臂肌肉', 'Arm muscle', [2]); K.label(brain, '好烫！', 'Hot!', [3]);
  return { view: [0, 0.05, 12, -0.2, 0.3, 0],
    up: function (s, p, t) {
      var pull = s === 2 ? K.ease(p * 4) : s === 3 ? 1 : 0;
      fore.rotation.z = pull * 0.75; muscle.scale.set(1 + pull * 0.4, 1.9 - pull * 0.4, 1 + pull * 0.4);
      fire.forEach(function (f, i) { f.scale.setScalar(1 + Math.sin(t * 9 + i * 2) * 0.3); });
      sense.visible = s === 1 || s === 0 && p > 0.5; motor.visible = s === 2; toBrain.visible = s === 3;
      sense.run(t, 0.6); motor.run(t, 0.8); toBrain.run(t, 0.6);
      brain.scale.setScalar(s === 3 ? 1.1 + Math.sin(t * 8) * 0.08 : 1);
    } };
} });

K.topic({ id: 'sleep', cat: 'brain', ic: '😴', t: ['睡觉、做梦和长高', 'Sleep, dreams and growing'],
s: [
['天黑了想睡', 'Feeling sleepy', '天一黑，大脑分泌褪黑素，让你想睡。屏幕的亮光会干扰它。', 'When it gets dark your brain releases melatonin and you feel sleepy. Bright screens get in the way.'],
['浅睡', 'Light sleep', '呼吸和心跳变慢，容易被叫醒。', 'Breathing and heartbeat slow and you are easy to wake.'],
['深睡：修理和长大', 'Deep sleep', '身体修复肌肉，放出很多生长激素，免疫系统也在充电。', 'The body repairs muscles, releases lots of growth hormone and recharges your defences.'],
['做梦期', 'Dream sleep', '眼睛在眼皮下快速转动，大脑很活跃，大多数生动的梦在这时发生。身体几乎不动。', 'Eyes dart under the lids and the brain is busy; most vivid dreams happen now while the body stays still.'],
['一夜循环', 'Cycles all night', '浅睡、深睡、做梦轮流好几次。6到12岁每天需要9到12小时。', 'Light, deep and dream sleep repeat several times a night. Ages 6 to 12 need 9 to 12 hours.']],
f: [['睡眠帮大脑整理白天学到的东西。', 'Sleep helps your brain file what you learned.'], ['大部分梦醒来就忘了。', 'Most dreams are forgotten on waking.'], ['固定时间睡觉，身体时钟更稳。', 'A regular bedtime keeps your body clock steady.']],
q: [['生长激素哪时最多？', 'When is growth hormone released most?', [['深睡', 'Deep sleep'], ['看电视', 'Watching TV'], ['跑步', 'Running']], 0], ['小学生每天要睡？', 'A school child needs?', [['4小时', '4 hours'], ['9到12小时', '9 to 12 hours']], 1]],
scene: function (g) {
  K.box(g, 6, 0.5, 2.4, '#7a9cc6', [0, -1.5, 0]); K.box(g, 6.2, 0.4, 2.5, '#8a5a3c', [0, -1.95, 0]);
  K.box(g, 1.1, 0.3, 1.8, '#ffffff', [-2.25, -1.17, 0]);
  var sleeper = K.person(g, { shirt: '#f4a259', pants: '#6a7fb0' });
  sleeper.root.rotation.z = Math.PI / 2; sleeper.root.position.set(0.05, -0.82, 0);
  var head = K.group(g, [-2.15, -0.82, 0.2]);
  var lid = [-1, 1].map(function (k) { return K.ball(sleeper.head, 0.06, '#d29570', [0.094 * k, 0.028, 0.345], undefined, [1, 0.8, 0.6]); });
  var body = K.group(g);
  K.shape(body, function (x, y, z) { var t = 1 - 0.3 * Math.max(0, x); return [x, y * t, z * t]; }, '#9fc0ea', null, [1.05, -0.93, 0.1], [2.1, 0.55, 0.8]);
  var moon = K.ball(g, 0.55, '#ffe680', [2.4, 2.4, -1], { e: 0.6 });
  var z = [0, 1, 2].map(function (i) { var m = K.group(g); K.rod(m, [-0.2, 0.2, 0], [0.2, 0.2, 0], 0.045, '#3b6fe0'); K.rod(m, [0.2, 0.2, 0], [-0.2, -0.2, 0], 0.045, '#3b6fe0'); K.rod(m, [-0.2, -0.2, 0], [0.2, -0.2, 0], 0.045, '#3b6fe0'); return m; });
  var heal = [0, 1, 2, 3, 4, 5].map(function () { var m = K.group(g); K.box(m, 0.3, 0.09, 0.09, '#2f9e44'); K.box(m, 0.09, 0.3, 0.09, '#2f9e44'); return m; });
  var dream = K.group(g, [0.3, 1.5, 0]); [[0, 0, 0.9], [-0.8, -0.1, 0.6], [0.85, -0.1, 0.65]].forEach(function (c) { K.ball(dream, c[2], '#ffffff', [c[0], c[1], -0.3], { o: 0.85 }); }); K.ball(dream, 0.2, '#ffffff', [-1.4, -1.0, 0]); K.ball(dream, 0.13, '#ffffff', [-1.75, -1.4, 0]);
  var toys = [['#e0393e', -0.6], ['#ffc21f', 0.1], ['#3fa34d', 0.8]].map(function (c) { return K.ball(dream, 0.24, c[0], [c[1], 0, 0.7]); });
  K.label(moon, '夜晚', 'Night', [0]); K.label(head, '褪黑素', 'Melatonin', [0]); K.label(heal[0], '修复和长高', 'Repair and growth', [2]); K.label([0.3, 2.5, 0], '梦', 'Dream', [3]); K.label([0.6, -0.55, 0.4], '身体放松', 'Body at rest', [3]);
  return { view: [0, 0.2, 10, 0, 0.1, 0],
    up: function (s, p, t) {
      body.position.y = Math.sin(t * (s === 2 ? 1.6 : 2.6)) * 0.015;
      moon.visible = s === 0 || s === 4;
      z.forEach(function (m, i) { var u = (t * 0.25 + i / 3) % 1; m.visible = s === 1 || s === 2; m.position.set(-1.5 + u * 1.6, 0.3 + u * 2, 0); m.scale.setScalar(0.5 + u); });
      heal.forEach(function (m, i) { var u = (t * 0.3 + i / 6) % 1; m.visible = s === 2; m.position.set(-0.8 + i * 0.6, -0.6 + u * 1.4, 0.7); m.scale.setScalar(1 - u * 0.5); });
      dream.visible = s === 3 || s === 4; toys.forEach(function (m, i) { m.position.y = Math.sin(t * 3 + i * 2) * 0.35; });
      lid.forEach(function (l, i) { l.position.x = (i ? 0.094 : -0.094) + (s === 3 ? Math.sin(t * 22) * 0.012 : 0); });
    },
    panel: function (c, w, h, s, p, t, lang) {
      var lv = ['Awake|醒', 'Dream|梦', 'Light|浅', 'Deep|深'];
      lv.forEach(function (q, i) { K.text(c, q.split('|')[lang === 'en' ? 0 : 1], 22, 16 + i * 20, 10, '#5a6673'); });
      var seq = [0, 2, 3, 3, 2, 1, 2, 3, 2, 1, 2, 2, 1, 1, 0], x0 = 46, dx = (w - 54) / (seq.length - 1);
      c.strokeStyle = '#3b6fe0'; c.lineWidth = 2; c.beginPath(); seq.forEach(function (v, i) { var x = x0 + i * dx, y = 12 + v * 20; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke();
      var at = [0, 1, 3, 5, Math.floor(p * 14)][s]; c.fillStyle = '#e0393e'; c.beginPath(); c.arc(x0 + at * dx, 12 + seq[at] * 20, 5, 0, 7); c.fill();
      K.text(c, lang === 'en' ? 'A night of sleep' : '一整夜的睡眠', w / 2, h - 5, 11);
    } };
} });
})();
