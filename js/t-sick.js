(function () {
var T = window.THREE, K = window.K;

K.topic({ id: 'germs', cat: 'sick', ic: '🦠', t: ['为什么会生病', 'How you get sick'],
s: [
['两种常见病菌', 'Two kinds of germ', '细菌是会自己繁殖的单细胞；病毒小得多，必须钻进你的细胞才能复制。很多细菌其实对身体有益。', 'Bacteria are single cells that multiply by themselves. Viruses are far smaller and must get inside your cells to copy. Many bacteria are actually helpful.'],
['飞沫传播', 'Through the air', '别人咳嗽、打喷嚏喷出的小水滴带着病菌，被你吸进去。', 'A cough or sneeze sprays droplets carrying germs that you can breathe in.'],
['手摸了脸', 'Hands to face', '摸过脏东西再摸眼睛、鼻子、嘴巴，病菌就进门了。', 'Touch something dirty, then your eyes, nose or mouth, and germs get in.'],
['身体的防线', 'Your defences', '皮肤挡住，鼻毛和黏液粘住，胃酸杀掉很多病菌。', 'Skin blocks them, nose hair and mucus trap them and stomach acid kills many.'],
['洗手20秒', 'Wash for 20 seconds', '用肥皂搓手心、手背、指缝和指甲。咳嗽用手肘遮住。生病时在家休息。', 'Soap palms, backs, between fingers and nails. Cough into your elbow and rest at home when sick.']],
f: [['抗生素只对细菌有用，对病毒没用。', 'Antibiotics work on bacteria, not viruses.'], ['打疫苗让身体提前认识病菌。', 'Vaccines let your body learn a germ ahead of time.'], ['药只能由大人或医生给。', 'Only a grown-up or doctor should give you medicine.']],
q: [['抗生素能杀病毒吗？', 'Do antibiotics kill viruses?', [['能', 'Yes'], ['不能', 'No']], 1], ['洗手大约多久？', 'How long should you wash?', [['2秒', '2 seconds'], ['20秒', '20 seconds'], ['1小时', '1 hour']], 1]],
scene: function (g) {
  var two = K.group(g);
  var bac = K.germ(two, '#4d9a4a', [-2, 0, 0], 3); var vir = K.virus(two, 0.55, '#c94f7c', [1.8, 0, 0]);
  var people = K.group(g);
  var a = K.person(people, { shirt: '#e98a2b' }), b = K.person(people, { shirt: '#3fa34d' });
  a.root.position.set(-2.2, 0, 0); a.root.rotation.y = 1.2; b.root.position.set(2.2, 0, 0); b.root.rotation.y = -1.2;
  var drops = []; for (var i = 0; i < 30; i++) drops.push(K.ball(g, 0.08 + (i % 3) * 0.03, i % 4 ? '#7cc8f0' : '#c94f7c', [0, 0, 0]));
  var door = K.box(g, 0.5, 0.5, 0.5, '#d9a760', [0, 0.1, 0.4]);
  var onHand = [0, 1, 2, 3].map(function () { return K.virus(g, 0.11, '#c94f7c', [0, 0, 0]); });
  var soap = []; for (var s = 0; s < 26; s++) soap.push(K.ball(g, 0.14 + (s % 3) * 0.08, '#ffffff', [0, 0, 0], { o: 0.75 }));
  var hands = K.group(g); [-1, 1].forEach(function (k) { var h = K.group(hands, [0.45 * k, -0.2, 0]); K.ball(h, 0.6, '#e8b08a', null, null, [0.75, 1.1, 0.45]); for (var f = 0; f < 4; f++) K.rod(h, [(f - 1.5) * 0.19, 0.5, 0], [(f - 1.5) * 0.22, 1.25, 0], 0.09, '#e8b08a'); K.rod(h, [0.3 * k, -0.1, 0], [0.7 * k, 0.45, 0], 0.11, '#e8b08a'); K.rod(h, [0, -0.6, 0], [0.5 * k, -1.8, 0], 0.3, '#e8b08a'); h.rotation.z = -0.2 * k; });
  var shield = K.ball(g, 1.1, '#4aa3d8', [2.2, 2.1, 0], { o: 0.3 });
  K.label(bac, '细菌', 'Bacterium', [0]); K.label(vir, '病毒（小得多）', 'Virus (much smaller)', [0]); K.label([-1, 2.3, 0.2], '飞沫', 'Droplets', [1]);
  K.label(door, '门把手', 'Door handle', [2]); K.label(shield, '防线', 'Shield', [3]); K.label([0, 1.5, 0.5], '肥皂泡', 'Soap bubbles', [4]);
  return { view: [0, 0.08, 11.5, 0, 0.2, 0], views: { 0: [0, 0.05, 10, 0, 0, 0], 2: [0, 0.1, 9, 0, 0.5, 0], 4: [0, 0.05, 8, 0, 0, 0] },
    up: function (s, p, t) {
      two.visible = s === 0; bac.rotation.y = t * 0.5; vir.rotation.y = t * 0.8;
      people.visible = s >= 1 && s <= 3; b.root.visible = true;
      drops.forEach(function (d, i) { var u = (t * 0.45 + i / 30) % 1; d.visible = s === 1 || s === 3; var end = s === 3 ? 0.62 : 1; var uu = Math.min(u, end); d.position.set(-1.7 + uu * 3.6 - (u > end ? (u - end) * 2 : 0), 2 + Math.sin(i * 3) * uu * 0.9 - uu * uu * 0.4 - (u > end ? (u - end) * 2 : 0), Math.cos(i * 5) * uu * 0.8 + 0.3); });
      door.visible = s === 2;
      a.shR.rotation.x = s === 2 ? (p < 0.5 ? -1.4 : -2.3) : 0; a.elR.rotation.x = s === 2 && p >= 0.5 ? -1.6 : 0;
      b.root.visible = s !== 2;
      onHand.forEach(function (v, i) { v.visible = s === 2; v.position.set((p < 0.5 ? 0 : -1.6) + Math.sin(t * 2 + i * 1.6) * 0.3, (p < 0.5 ? 0.45 : 2) + Math.cos(t * 2 + i) * 0.25, 0.6); });
      shield.visible = s === 3; shield.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
      hands.visible = s === 4; hands.children[0].position.y = -0.2 + Math.sin(t * 7) * 0.2; hands.children[1].position.y = -0.2 - Math.sin(t * 7) * 0.2;
      soap.forEach(function (m, i) { var u = (t * 0.25 + i / 26) % 1; m.visible = s === 4; m.position.set(Math.sin(i * 2.4) * (0.5 + u), -0.5 + u * 2.4, Math.cos(i * 2.4) * 0.5 + 0.4); });
    } };
} });

K.topic({ id: 'virus', cat: 'sick', ic: '🔬', t: ['病毒怎样入侵', 'How a virus invades'],
s: [
['靠近细胞', 'Approaching a cell', '病毒自己不会长大繁殖，它要找一个细胞。', 'A virus cannot grow or multiply alone; it needs a cell.'],
['钥匙插进锁', 'Docking', '病毒表面的刺像钥匙，卡在细胞表面的受体上。', 'Spikes on the virus fit receptors on the cell like a key in a lock.'],
['钻进去', 'Getting in', '病毒进入细胞，放出它的遗传指令。', 'The virus slips inside and releases its genetic instructions.'],
['偷用工厂', 'Hijacking the factory', '细胞被骗，按病毒的指令制造很多病毒零件。', 'The cell is tricked into making lots of virus parts from those instructions.'],
['组装冲出去', 'Bursting out', '新病毒组装好，离开细胞去感染邻居。免疫系统这时已经在赶来。', 'New viruses are assembled and leave to infect neighbours, while your immune system is already on its way.']],
f: [['病毒比细菌小得多，要用电子显微镜看。', 'Viruses are so small that an electron microscope is needed to see them.'], ['不同病毒喜欢不同的细胞。', 'Different viruses prefer different kinds of cell.'], ['感冒、流感、水痘都由病毒引起。', 'Colds, flu and chickenpox are caused by viruses.']],
q: [['病毒能自己繁殖吗？', 'Can a virus copy itself alone?', [['能', 'Yes'], ['不能，要靠细胞', 'No, it needs a cell']], 1], ['病毒用什么抓住细胞？', 'What grabs the cell?', [['表面的刺', 'Surface spikes'], ['手脚', 'Arms and legs']], 0]],
scene: function (g) {
  var cell = K.blob(g, 2.3, '#8fc7e8', 0.025, [0.3, -0.5, 0], { o: 0.35 });
  var nuc = K.blob(g, 0.75, '#7b5cd6', 0.05, [1, -1, -0.4], { o: 0.8 });
  var rec = [-0.7, -0.2, 0.3].map(function (x) { return K.torus(g, 0.16, 0.06, '#e9a020', [x - 0.6, 1.45 - Math.abs(x) * 0.2, 0.7]); });
  var v = K.virus(g, 0.42, '#c94f7c', [0, 0, 0]);
  var genes = K.tube(g, [[-0.9, 0.3, 0.9], [-0.6, 0, 1], [-0.2, 0.35, 0.9], [0.1, -0.05, 1], [0.45, 0.25, 0.9]], 0.07, '#e0393e', { e: 0.4 });
  var parts = []; for (var i = 0; i < 26; i++) parts.push(K.ball(g, 0.14, i % 3 ? '#e58ab0' : '#e0393e', [0, 0, 0]));
  var babies = []; for (var j = 0; j < 9; j++) babies.push(K.virus(g, 0.2, '#c94f7c', [0, 0, 0]));
  K.label([2, 0.8, 0.8], '你的细胞', 'Your cell', [0]); K.label(v, '病毒', 'Virus', [0, 1]); K.label(rec[1], '受体', 'Receptor', [1]);
  K.label(genes, '病毒的指令', 'Virus instructions', [2]); K.label(nuc, '细胞核', 'Nucleus', [0, 3]); K.label([-1, -0.5, 1], '病毒零件', 'Virus parts', [3]); K.label(babies[0], '新病毒', 'New viruses', [4]);
  return { view: [0, 0.1, 11, 0, 0.1, 0], views: { 1: [0, 0.1, 7.5, -0.6, 1.2, 0] },
    up: function (s, p, t) {
      v.visible = s <= 2;
      if (s === 0) v.position.set(K.lerp(-4, -1.6, K.ease(p)), K.lerp(3.2, 2.4, p), 0.8);
      else if (s === 1) v.position.set(K.lerp(-1.6, -0.8, K.ease(p * 2)), K.lerp(2.4, 2.02, K.ease(p * 2)), 0.75);
      else v.position.set(-0.8, K.lerp(2.02, 0.4, K.ease(p * 2)), 0.8);
      v.scale.setScalar(s === 2 ? 1 - K.ease(p * 2 - 1) * 0.9 : 1); v.rotation.y = s === 0 ? t : 0.4;
      genes.visible = s === 2 && p > 0.55 || s === 3;
      genes.position.set(s === 3 ? 0.3 : 0, s === 3 ? -0.3 : 0, 0);
      parts.forEach(function (m, i) { var u = K.ease(p * 1.8 - i * 0.03); m.visible = s === 3 && u > 0.02; var a = i * 2.4 + t * 0.4; m.position.set(0.1 + Math.cos(a) * (0.5 + (i % 4) * 0.35), -0.4 + Math.sin(a) * (0.4 + (i % 3) * 0.35), 0.9); m.scale.setScalar(u); });
      babies.forEach(function (m, i) { var a = i * 0.7, r = K.lerp(0.9, 3.4, K.ease(p * 1.4 - (i % 3) * 0.12)); m.visible = s === 4; m.position.set(0.3 + Math.cos(a) * r, -0.5 + Math.sin(a) * r, 0.9); m.rotation.y = t + i; });
      cell.scale.setScalar(s === 4 ? 1 - p * 0.15 : 1 + Math.sin(t * 1.5) * 0.01);
    } };
} });

/* person with see-through body to show what happens inside */
function sickKid(g) {
  var P = K.person(g, { ghost: 0.3 });
  P.face = K.ball(P.head, 0.47, '#e8b08a', null, { o: 0.75, own: true });
  [-0.16, 0.16].forEach(function (x) { K.ball(P.head, 0.055, '#222222', [x, 0.02, 0.47]); });
  return P;
}
function spot(g, c, pos, r) { return K.ball(g, r || 0.28, c, pos, { o: 0.75, e: 0.6, own: true }); }

K.topic({ id: 'flu', cat: 'sick', ic: '🤧', t: ['流感和感冒', 'Flu and colds'],
s: [
['病毒进入鼻喉', 'Germs arrive', '流感病毒从鼻子或嘴进来，钻进气道的细胞。', 'Flu virus enters through the nose or mouth and gets into cells lining the airways.'],
['潜伏复制', 'Quietly copying', '大约1到4天里病毒悄悄增多，你可能还没感觉。', 'For about 1 to 4 days the virus multiplies while you may feel fine.'],
['突然很不舒服', 'Sudden symptoms', '发烧、咳嗽、喉咙痛、头痛、全身酸、很累。流感通常比普通感冒来得快、来得重。', 'Fever, cough, sore throat, headache, aches and tiredness. Flu usually comes on faster and harder than a cold.'],
['身体反击', 'Fighting back', '白细胞和抗体围攻病毒。多休息、多喝水。', 'White cells and antibodies attack the virus. Rest and drink plenty.'],
['好起来', 'Getting better', '大多数人一个星期左右好转，咳嗽可能久一点。每年打流感疫苗能降低风险。', 'Most people improve in about a week, though the cough may linger. A yearly flu vaccine lowers the risk.']],
f: [['感冒多是流鼻涕、打喷嚏，比较轻。', 'A cold is usually a runny nose and sneezing, and milder.'], ['呼吸困难、很难叫醒、喝不下水，要马上看医生。', 'Trouble breathing, being very hard to wake or unable to drink needs a doctor at once.'], ['发烧时别去上学，免得传给别人。', 'Stay home with a fever so you do not spread it.']],
q: [['流感由什么引起？', 'What causes flu?', [['病毒', 'A virus'], ['吹风', 'Wind'], ['吃糖', 'Sweets']], 0], ['怎样降低得流感的机会？', 'What lowers your flu risk?', [['每年打疫苗', 'Yearly vaccine'], ['不睡觉', 'No sleep']], 0]],
scene: function (g) {
  var P = sickKid(g);
  var way = K.tube(g, [[0, 2, 0.45], [0, 1.6, 0.2], [0, 0.9, 0.15]], 0.1, '#a9c7e8');
  var l = [-1, 1].map(function (k) { return K.blob(g, 0.3, '#f0909c', 0.04, [0.26 * k, 0.6, 0.15], { o: 0.7 }, [0.85, 1.35, 0.6]); });
  var v = []; for (var i = 0; i < 26; i++) v.push(K.virus(g, 0.09, '#c94f7c', [0, 0, 0]));
  var spots = [[0, 2.45, 0.45], [0, 1.6, 0.45], [-0.9, 0.2, 0.3], [0.9, 0.2, 0.3], [0.3, -1.3, 0.3]].map(function (a) { return spot(g, '#e0393e', a); });
  var wc = []; for (var w = 0; w < 10; w++) wc.push(K.blob(g, 0.14, '#ffffff', 0.2, [0, 0, 0]));
  var drop = K.ball(g, 0.3, '#4aa3d8', [1.8, 1.4, 0], null, [1, 1.3, 1]);
  var sun = K.ball(g, 0.5, '#ffc533', [-2.2, 2.4, -0.5], { e: 0.7 });
  K.label(v[0], '病毒', 'Virus', [0, 1]); K.label(spots[0], '头痛', 'Headache', [2]); K.label(spots[1], '喉咙痛', 'Sore throat', [2]); K.label(spots[3], '酸痛', 'Aches', [2]);
  K.label(wc[0], '白细胞', 'White cells', [3]); K.label(drop, '喝水', 'Drink water', [3]); K.label(sun, '康复了', 'Feeling better', [4]);
  return { view: [0, 0.05, 10, 0, 0.5, 0], views: { 4: [0, 0.05, 12, 0, 0, 0] },
    up: function (s, p, t) {
      var n = [5, Math.floor(5 + p * 21), 26, Math.floor(26 - p * 18), 0][s];
      v.forEach(function (m, i) { m.visible = i < n; var y = s === 0 ? K.lerp(2.9, 1.3, (t * 0.3 + i / 5) % 1) : 0.2 + ((i * 0.37) % 1.6); m.position.set(Math.sin(i * 2.4 + t * 0.7) * (s === 0 ? 0.12 : 0.45), y, s === 0 ? 0.65 : 0.45 + Math.cos(i) * 0.15); m.rotation.y = t + i; });
      spots.forEach(function (m, i) { m.visible = s === 2; m.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.2); });
      P.face.material.color.set(s === 2 || s === 3 ? '#ef8a72' : '#e8b08a');
      P.body.rotation.x = s === 2 ? 0.15 + (Math.sin(t * 2) > 0.9 ? 0.15 : 0) : 0;
      wc.forEach(function (c, i) { c.visible = s === 3; var a = t * 1.5 + i * 0.63; c.position.set(Math.cos(a) * 0.6, 0.4 + Math.sin(a * 0.7 + i) * 0.9, 0.7); });
      drop.visible = s === 3; sun.visible = s === 4;
      P.shL.rotation.z = s === 4 ? -2.4 + Math.sin(t * 5) * 0.3 : 0; P.shR.rotation.z = s === 4 ? 2.4 - Math.sin(t * 5) * 0.3 : 0; P.root.position.y = s === 4 ? Math.abs(Math.sin(t * 4)) * 0.25 : 0;
    } };
} });

K.topic({ id: 'fever', cat: 'sick', ic: '🌡️', t: ['发烧是怎么回事', 'What a fever is'],
s: [
['正常体温', 'Normal', '健康时体温大约36到37.5°C。大脑的下丘脑像恒温器。', 'A healthy body sits around 36 to 37.5°C. The hypothalamus in your brain works like a thermostat.'],
['发现入侵者', 'Alarm', '白细胞发现病菌，放出信号物质通知大脑。', 'White cells spot germs and release messenger chemicals that alert the brain.'],
['调高温度', 'Turning it up', '下丘脑把目标温度调高。你觉得冷、发抖，手脚冰凉，身体在努力升温。', 'The hypothalamus raises the set point. You feel cold and shiver while the body warms itself up.'],
['发烧作战', 'Fever at work', '体温38°C或以上算发烧。较高的温度让一些病菌难繁殖，免疫细胞更积极。', '38°C or higher is a fever. The warmth slows some germs and helps immune cells.'],
['退烧出汗', 'Cooling down', '病菌减少，恒温器调回来，身体出汗、皮肤发红散热。', 'As germs fall, the thermostat resets and you sweat and flush to lose heat.'],
['什么时候要看医生', 'When to see a doctor', '三个月以下婴儿发烧要马上看医生。任何年龄出现呼吸困难、抽搐、很难叫醒、脖子硬、按下去不退的红疹、喝不下水，或发烧超过3天，都要看医生。药由大人按医生指示给。', 'A baby under 3 months with a fever needs a doctor at once. At any age, see a doctor for trouble breathing, a fit, being hard to wake, a stiff neck, a rash that does not fade when pressed, not drinking, or fever over 3 days. A grown-up gives medicine as a doctor or pharmacist advises.']],
f: [['发烧本身通常是身体在帮忙，不是敌人。', 'Fever is usually your body helping, not the enemy.'], ['穿轻便衣服、多喝水、多休息。', 'Wear light clothes, drink often and rest.'], ['用体温计量，手摸不准。', 'Use a thermometer; a hand on the forehead is not reliable.']],
q: [['谁像身体的恒温器？', 'What acts as your thermostat?', [['下丘脑', 'Hypothalamus'], ['指甲', 'Nails'], ['胃', 'Stomach']], 0], ['几度算发烧？', 'A fever starts at?', [['36°C', '36°C'], ['38°C', '38°C'], ['50°C', '50°C']], 1]],
scene: function (g) {
  var P = sickKid(g);
  var hypo = spot(g, '#7b5cd6', [0, 2.15, 0.3], 0.16);
  var germs = [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return K.germ(g, '#4d9a4a', [0, 0, 0], 0.35); });
  var wc = [0, 1, 2, 3].map(function () { return K.blob(g, 0.17, '#ffffff', 0.2, [0, 0, 0]); });
  var msg = K.flow(g, [[0.2, 0.5, 0.7], [0.5, 1.3, 0.7], [0.1, 2.15, 0.6]], 6, '#ff9d2e', 0.1, { e: 1 });
  var sweat = []; for (var i = 0; i < 14; i++) sweat.push(K.ball(g, 0.07, '#4aa3d8', [0, 0, 0], { e: 0.4 }));
  var therm = K.group(g, [2.1, 0, 0]); K.rod(therm, [0, -1.2, 0], [0, 2, 0], 0.2, '#ffffff', { o: 0.5 }); K.ball(therm, 0.38, '#e0393e', [0, -1.35, 0]);
  var merc = K.rod(therm, [0, -1.3, 0], [0, 0, 0], 0.1, '#e0393e'); K.box(therm, 0.6, 0.05, 0.1, '#1a2129', [0, 0.75, 0.2]);
  var help = K.group(g, [-2.1, 1, 0]); K.box(help, 0.9, 0.3, 0.2, '#e0393e'); K.box(help, 0.3, 0.9, 0.2, '#e0393e');
  K.label(hypo, '下丘脑', 'Hypothalamus', [0, 2]); K.label([2.45, 0.75, 0], '38°C', '38°C', [0, 1, 2, 3, 4]); K.label(germs[0], '病菌', 'Germs', [1]);
  K.label(msg, '警报信号', 'Alarm signal', [1]); K.label([0.6, 0.4, 0.6], '发抖', 'Shivering', [2]); K.label(sweat[0], '出汗', 'Sweating', [4]); K.label(help, '找医生', 'Get a doctor', [5]);
  return { view: [0, 0.05, 10.5, 0, 0.3, 0],
    up: function (s, p, t) {
      var temp = [36.8, K.lerp(36.8, 37.3, p), K.lerp(37.3, 38.6, p), 39, K.lerp(39, 36.9, K.ease(p)), 38.6][s];
      merc.set([0, -1.3, 0], [0, 0.75 + (temp - 38) * 0.75, 0]);
      P.face.material.color.set(temp > 38 ? '#ef7d66' : '#e8b08a');
      P.root.position.x = s === 2 ? Math.sin(t * 34) * 0.05 : 0;
      germs.forEach(function (m, i) { m.visible = (s >= 1 && s <= 3) && (s < 3 || i / 8 > p - 0.15); m.position.set(Math.sin(t * 0.8 + i * 2.1) * 0.45, 0.1 + (i % 4) * 0.35, 0.6); m.rotation.z = t + i; });
      wc.forEach(function (c, i) { c.visible = s === 1 || s === 3; c.position.set(Math.cos(t * 1.4 + i * 1.6) * 0.55, 0.6 + Math.sin(t + i * 1.6) * 0.55, 0.75); });
      msg.visible = s === 1; msg.run(t, 0.4);
      hypo.visible = s <= 2; hypo.scale.setScalar(1 + (s === 2 ? Math.sin(t * 6) * 0.3 : 0));
      sweat.forEach(function (d, i) { var u = (t * 0.45 + i / 14) % 1; d.visible = s === 4; d.position.set(Math.sin(i * 2.4) * 0.55, 2.5 - u * 2 - (i % 3) * 0.3, 0.5); });
      help.visible = s === 5; help.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
    } };
} });

K.topic({ id: 'immune', cat: 'sick', ic: '🛡️', t: ['免疫力和疫苗', 'Immune system and vaccines'],
s: [
['哨兵巡逻', 'Guards on patrol', '白细胞在血液和组织里巡逻，寻找不认识的东西。', 'White blood cells patrol your blood and tissues looking for strangers.'],
['大吃一口', 'Gobbling up', '吞噬细胞把病菌包住吃掉，并把病菌的特征拿给别的细胞看。', 'Eater cells swallow germs and show pieces of them to other immune cells.'],
['制造抗体', 'Making antibodies', 'B细胞做出Y形抗体，专门粘住这一种病菌。', 'B cells make Y-shaped antibodies that stick to that one germ.'],
['记住敌人', 'Memory cells', '打赢后留下记忆细胞。下次遇到同样的病菌，很快就打退。', 'Afterwards memory cells remain, so the same germ is beaten much faster next time.'],
['疫苗的本领', 'How vaccines help', '疫苗给身体看病菌的“样子”，让你不用先大病一场就学会防御。打针后手臂酸是身体在学习。', 'A vaccine shows your body what a germ looks like, so it learns without the full illness. A sore arm means it is learning.']],
f: [['脖子摸到的肿块常是淋巴结在工作。', 'Swollen lumps in the neck are often lymph nodes at work.'], ['睡眠、运动和均衡饮食帮助免疫系统。', 'Sleep, exercise and good food support your defences.'], ['过敏是免疫系统对无害的东西反应过度。', 'An allergy is the immune system over-reacting to something harmless.']],
q: [['抗体是什么形状？', 'What shape is an antibody?', [['Y', 'Y'], ['O', 'O'], ['X', 'X']], 0], ['记忆细胞有什么用？', 'What do memory cells do?', [['下次更快打退', 'Fight faster next time'], ['帮你背书', 'Help you memorise words']], 0]],
scene: function (g) {
  function ab(pos) { var a = K.group(g, pos); K.rod(a, [0, -0.3, 0], [0, 0, 0], 0.07, '#3b6fe0'); K.rod(a, [0, 0, 0], [-0.22, 0.28, 0], 0.07, '#3b6fe0'); K.rod(a, [0, 0, 0], [0.22, 0.28, 0], 0.07, '#3b6fe0'); return a; }
  var eater = K.blob(g, 1.15, '#f4f4fb', 0.13, [-1, 0, 0], { o: 0.75 });
  var bcell = K.blob(g, 1.0, '#8fc7e8', 0.04, [-2, -0.3, 0], { o: 0.8 });
  var mem = [[-1.8, 1, 0], [0.2, -1.2, 0], [1.8, 0.9, 0]].map(function (q) { var m = K.group(g, q); K.blob(m, 0.6, '#b08ad6', 0.05, [0, 0, 0]); K.ball(m, 0.22, '#5b3a7a', [0, 0, 0.55]); return m; });
  var germ = [0, 1, 2, 3, 4].map(function () { return K.virus(g, 0.28, '#4d9a4a', [0, 0, 0]); });
  var abs = []; for (var i = 0; i < 18; i++) abs.push(ab([0, 0, 0]));
  var syr = K.group(g); K.cyl(syr, 0.28, 0.28, 1.5, '#dbe7ef', [0, 0.4, 0], { o: 0.7 }); K.cyl(syr, 0.2, 0.2, 0.9, '#7cc8f0', [0, 0.15, 0]); K.cyl(syr, 0.035, 0.035, 0.8, '#8a949e', [0, -0.75, 0]); K.box(syr, 0.7, 0.1, 0.3, '#8a949e', [0, 1.45, 0]); K.rod(syr, [0, 0.7, 0], [0, 1.4, 0], 0.08, '#8a949e');
  var arm = K.rod(g, [-2.6, -1.9, 0], [2.6, -1.9, 0], 0.55, '#e8b08a');
  K.label(eater, '吞噬细胞', 'Eater cell', [0, 1]); K.label(germ[0], '病菌', 'Germ', [0]); K.label(bcell, 'B细胞', 'B cell', [2]); K.label(abs[0], '抗体', 'Antibody', [2]); K.label(mem[0], '记忆细胞', 'Memory cell', [3]); K.label(syr, '疫苗', 'Vaccine', [4]);
  return { view: [0, 0.05, 11, 0, 0, 0],
    up: function (s, p, t) {
      eater.visible = s <= 1; bcell.visible = s === 2 || s === 4; mem.forEach(function (m, i) { m.visible = s === 3; m.position.y += Math.sin(t * 2 + i) * 0.004; });
      if (s === 0) eater.position.set(Math.sin(t * 0.6) * 1.6, Math.cos(t * 0.8) * 0.5, 0); else eater.position.set(K.lerp(-1.6, 0.3, K.ease(p * 1.4)), 0, 0);
      germ.forEach(function (m, i) {
        m.visible = s <= 2 || (s === 3 && p < 0.5); var x = 1.3 + Math.sin(i * 2.4) * 1.4, y = Math.cos(i * 1.9) * 1.6;
        var u = s === 1 ? K.ease(p * 2 - i * 0.2) : 0; m.position.set(K.lerp(x, eater.position.x, u), K.lerp(y, eater.position.y, u), 0.3); m.scale.setScalar(1 - u * 0.85); m.rotation.y = t + i;
      });
      abs.forEach(function (a, i) {
        a.visible = s === 2 || (s === 3 && p < 0.6) || (s === 4 && p > 0.45);
        var j = i % 5, gx = germ[j].position.x, gy = germ[j].position.y, ang = i * 1.7, u = K.ease(p * 2 - i * 0.05);
        if (s === 4) { var v = (t * 0.2 + i / 18) % 1; a.position.set(-2 + v * 4.5, Math.sin(i * 2.4) * 1.3, 0.4); a.rotation.z = t + i; }
        else { a.position.set(K.lerp(-2, gx + Math.cos(ang) * 0.6, u), K.lerp(-0.3, gy + Math.sin(ang) * 0.6, u), 0.4); a.rotation.z = ang + Math.PI / 2; }
      });
      syr.visible = arm.visible = s === 4 && p <= 0.45; syr.position.set(0.3, K.lerp(1.2, -0.35, K.ease(p * 3)), 0); 
    } };
} });

K.topic({ id: 'sneeze', cat: 'sick', ic: '😮‍💨', t: ['咳嗽、喷嚏和鼻涕', 'Coughs, sneezes and snot'],
s: [
['灰尘进来', 'Something gets in', '灰尘、花粉或病菌进了鼻子。', 'Dust, pollen or germs enter the nose.'],
['黏液粘住', 'Mucus traps it', '黏液把它们粘住，细小的纤毛像扫帚把黏液扫走。生病时黏液变多，就是鼻涕。', 'Sticky mucus catches them and tiny hairs called cilia sweep it away. When you are ill you make more: snot.'],
['报警', 'The tickle', '神经觉得痒，告诉脑干。', 'Nerves sense the tickle and tell the brainstem.'],
['哈啾！', 'Achoo!', '你深吸一口气，胸和肚子的肌肉猛地收缩，把东西喷出去。', 'You take a deep breath, then chest and tummy muscles squeeze hard and blast it out.'],
['遮住口鼻', 'Cover up', '用纸巾或手肘遮住，丢掉纸巾、洗手。', 'Use a tissue or your elbow, bin the tissue and wash your hands.']],
f: [['打喷嚏时眼睛通常会自动闭上。', 'Your eyes usually shut by reflex when you sneeze.'], ['绿鼻涕不一定代表要吃抗生素。', 'Green snot does not by itself mean you need antibiotics.'], ['咳嗽超过几个星期或呼吸有哨声，要看医生。', 'See a doctor for a cough lasting weeks or wheezy breathing.']],
q: [['扫走黏液的小毛叫？', 'The tiny sweeping hairs are?', [['纤毛', 'Cilia'], ['睫毛', 'Eyelashes'], ['胡须', 'Whiskers']], 0], ['打喷嚏应该遮用？', 'Sneeze into?', [['纸巾或手肘', 'Tissue or elbow'], ['朋友', 'A friend']], 0]],
scene: function (g) {
  var head = K.group(g); K.headSide(head);
  var dust = []; for (var i = 0; i < 20; i++) dust.push(K.ball(g, 0.07 + (i % 3) * 0.02, i % 2 ? '#9a8a6a' : '#c94f7c', [0, 0, 0]));
  var cil = K.group(g), hairs = [];
  K.box(cil, 6, 0.8, 1.6, '#e9868c', [0, -1.8, 0]); K.box(cil, 6, 0.55, 1.6, '#b9d96a', [0, -0.55, 0], { o: 0.45 });
  for (var c = 0; c < 30; c++) { var h = K.group(cil, [-2.8 + (c % 15) * 0.4, -1.4, c < 15 ? 0.4 : -0.3]); K.rod(h, [0, 0, 0], [0, 0.75, 0], 0.045, '#f4b6b6'); hairs.push(h); }
  var trapped = [0, 1, 2, 3, 4].map(function () { return K.blob(cil, 0.18, '#9a8a6a', 0.3, [0, 0, 0]); });
  var tickle = K.flow(g, [[1.3, 0.5, 0.4], [0.2, 0.9, 0.4], [-0.5, 0.2, 0.4], [-0.5, -0.8, 0.4]], 6, '#ffd21f', 0.11, { e: 1 });
  var tissue = K.box(g, 0.14, 1.1, 1, '#ffffff', [2.1, 0, 0]);
  K.label(dust[0], '灰尘/病菌', 'Dust and germs', [0]); K.label([2.2, -0.5, 0.8], '黏液', 'Mucus', [1]); K.label([-2, -1.0, 0.8], '纤毛', 'Cilia', [1]); K.label([-0.5, -0.8, 0.4], '脑干', 'Brainstem', [2]); K.label(tissue, '纸巾', 'Tissue', [4]);
  return { view: [0, 0.05, 11, 0.5, 0, 0], views: { 1: [0, 0.15, 9, 0, -1, 0], 3: [0, 0.05, 12, 1.2, 0, 0] },
    up: function (s, p, t) {
      head.visible = s !== 1; cil.visible = s === 1;
      head.rotation.z = s === 3 ? (p < 0.35 ? K.ease(p * 3) * 0.18 : -0.15) : 0;
      dust.forEach(function (d, i) {
        var u = (t * 0.25 + i / 20) % 1;
        d.visible = s !== 1 && (s !== 3 || p > 0.35);
        if (s === 0) d.position.set(K.lerp(4, 1.2, u), 0.4 + Math.sin(i * 3 + t) * 0.3 * (1 - u), Math.cos(i) * 0.3);
        else if (s === 2) d.position.set(1.2 + Math.sin(t * 8 + i) * 0.1, 0.45 + Math.cos(i * 2) * 0.12, 0.2);
        else { var v = (t * 0.9 + i / 20) % 1; d.position.set(1.8 + v * (s === 4 ? 0.3 : 3.4), -0.1 + Math.sin(i * 3) * v * 1.4, Math.cos(i * 5) * v); }
      });
      hairs.forEach(function (h, i) { h.rotation.z = Math.sin(t * 4 - (i % 15) * 0.5) * 0.45; });
      trapped.forEach(function (m, i) { var u = (t * 0.08 + i / 5) % 1; m.position.set(2.8 - u * 5.6, -0.55 + Math.sin(i) * 0.1, 0.5); });
      tickle.visible = s === 2; tickle.run(t, 0.7); tissue.visible = s === 4;
    } };
} });

K.topic({ id: 'tummy', cat: 'sick', ic: '🤢', t: ['肚子痛、呕吐和拉肚子', 'Tummy bugs'],
s: [
['坏东西吃下去了', 'Something bad goes in', '不干净的手或变质食物带进病毒或细菌。', 'Germs arrive on unwashed hands or spoiled food.'],
['肠胃报警', 'The gut raises alarm', '胃肠发现不对，向脑干的呕吐中心发信号，你觉得恶心、肚子绞痛。', 'The gut senses trouble and signals the vomiting centre in the brainstem. You feel sick and crampy.'],
['呕吐', 'Vomiting', '肚子和横膈膜用力挤，把胃里的东西推出去。', 'Tummy muscles and diaphragm squeeze and push the stomach contents out.'],
['拉肚子', 'Diarrhoea', '肠子加快蠕动、放出水分，把坏东西冲走，所以大便稀。', 'The intestines speed up and pour in water to flush the germs, so poo turns watery.'],
['补水最重要', 'Replace the water', '小口多次喝口服补液盐或水。尿很少、嘴干、没精神、大便带血，或一直吐喝不下，要看医生。', 'Take small frequent sips of oral rehydration salts or water. See a doctor for very little pee, a dry mouth, floppiness, blood in poo, or vomiting that stops you drinking.']],
f: [['吃饭前、上厕所后要洗手。', 'Wash hands before eating and after the toilet.'], ['食物要煮熟、盖好。', 'Cook food well and keep it covered.'], ['吐过后嘴里酸是胃酸。', 'The sour taste after vomiting is stomach acid.']],
q: [['拉肚子最要紧的是？', 'With diarrhoea, what matters most?', [['补充水分和盐', 'Replace water and salts'], ['跑步', 'Running'], ['不喝水', 'No drinking']], 0], ['呕吐中心在？', 'The vomiting centre is in the?', [['脑干', 'Brainstem'], ['膝盖', 'Knee']], 0]],
scene: function (g) {
  var G = K.gut(g);
  var brain = K.blob(g, 0.55, '#e9a0b0', 0.12, [0, 3.7, 0]);
  var germ = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function () { return K.germ(g, '#4d9a4a', [0, 0, 0], 0.4); });
  var alarm = K.flow(g, [[0.7, 1.2, 0.5], [1.5, 2.4, 0.3], [0.2, 3.6, 0.5]], 6, '#ff5a3c', 0.13, { e: 1 });
  var water = []; for (var i = 0; i < 20; i++) water.push(K.ball(g, 0.09, '#4aa3d8', [0, 0, 0], { e: 0.4 }));
  var cup = K.group(g, [2.4, 1.6, 0.4]); K.cyl(cup, 0.45, 0.36, 0.85, '#7cc8f0', [0, 0, 0]); K.cyl(cup, 0.5, 0.4, 1.1, '#dbe7ef', [0, 0.1, 0], { o: 0.3 }, true);
  K.label(germ[0], '病菌', 'Germs', [0]); K.label(brain, '呕吐中心', 'Vomiting centre', [1]); K.label(G.stom, '胃', 'Stomach', [2]); K.label([1.55, -0.8, 0.3], '肠子加速', 'Intestines speed up', [3]); K.label(cup, '小口喝', 'Small sips', [4]);
  return { view: [0, 0.05, 12, 0, 0.3, 0],
    up: function (s, p, t) {
      brain.visible = s === 1; alarm.visible = s === 1; alarm.run(t, 0.5);
      germ.forEach(function (m, i) {
        m.visible = s <= 3; m.rotation.z = t + i;
        if (s === 0) { var u = (t * 0.2 + i / 9) % 1; m.position.set(Math.sin(i) * 0.1 + Math.max(0, u - 0.5) * 1.4, 3.2 - u * 2.1, 0.55); }
        else if (s === 1) m.position.set(0.55 + Math.sin(t * 3 + i * 2) * 0.35, 1.2 + Math.cos(t * 2 + i) * 0.25, 0.55);
        else if (s === 2) { var v = (t * 0.6 + i / 9) % 1; m.position.set(0.5 - Math.min(v, 0.5) * 1, 1.2 + v * 2.4, 0.55); }
        else { G.large.geometry.parameters.path.getPointAt((t * 0.18 + i / 9) % 1, m.position); m.position.z += 0.36; }
      });
      G.stom.scale.y = s === 2 ? 1 - Math.max(0, Math.sin(t * 6)) * 0.12 : 1; G.stom.position.y = s === 2 ? Math.max(0, Math.sin(t * 6)) * 0.15 : 0;
      G.small.position.x = s === 3 ? Math.sin(t * 12) * 0.05 : 0; G.large.position.x = s === 3 ? -Math.sin(t * 12) * 0.05 : 0;
      water.forEach(function (w, i) { var u = (t * 0.45 + i / 20) % 1; w.visible = s === 3 || s === 4; if (s === 3) { G.large.geometry.parameters.path.getPointAt(u, w.position); w.position.z += 0.35; } else G.small.geometry.parameters.path.getPointAt(u, w.position), w.position.z += 0.25; });
      cup.visible = s === 4;
    } };
} });
})();
