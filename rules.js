// Magnet Rail Desk (磁铁换乘台) — Pure deterministic 18-chapter Mandarin grammar rules.
// Covers all 18 Conversational Chinese Grammar chapters across 6 Dongmen Bridge Interchange shifts (9 waves).
(function (root) {
  const PACK = root.ACTIVE_LANG_PACK || null;
  const TRACK = root.HSK1_TRACK || { groups: [], words: [] };
  const SHIFTS = PACK ? PACK.shifts.map((s) => ({ ...s })) : [
    { id: '0600', time: '06:00', nameEn: '06:00 Opening', nameZh: '06:00 首班开闸', chapters: [1, 2, 3] },
    { id: '0800', time: '08:00', nameEn: '08:00 Rush', nameZh: '08:00 早高峰', chapters: [4, 5, 6] },
    { id: '1000', time: '10:00', nameEn: '10:00 Midday', nameZh: '10:00 平峰换乘', chapters: [7] },
    { id: '1200', time: '12:00', nameEn: '12:00 Noon', nameZh: '12:00 午间调度', chapters: [8, 9, 10] },
    { id: '1500', time: '15:00', nameEn: '15:00 Afternoon', nameZh: '15:00 机场专线', chapters: [11, 12, 13] },
    { id: '1800', time: '18:00', nameEn: '18:00 Last Train', nameZh: '18:00 末班收官', chapters: [14, 15, 16, 17, 18] },
    ...TRACK.groups.map((g, i) => ({ id: `hsk1-${i + 1}`, time: `HSK 1 · ${i + 1}/5`, nameEn: g[1], nameZh: g[2], chapters: [19 + i] })),
  ];

  // Every wave supplies 5 magnetic tiles (tile-0 .. tile-4) for a clean, generalizable 10-action desk.
  const WAVES = PACK ? JSON.parse(JSON.stringify(PACK.waves)) : [
    {
      id: 'w1-stpvo-basics',
      shiftIndex: 0,
      chapters: [1],
      bayCode: 'CH 1',
      railPrefix: [
        { id: 'p-wo', hanzi: '我', pinyin: 'wǒ', slot: 'S', locked: true },
      ],
      openSlots: [
        { slot: 'T', role: 'timeplace', labelEn: 'Time·Place', labelZh: '时间·地点' },
        { slot: 'V', role: 'verbobj', labelEn: 'Verb·Obj', labelZh: '动词·宾语' },
      ],
      rack: [
        { id: 'jintianzaijia', hanzi: '今天在家', pinyin: 'jīntiān zài jiā', slot: 'T', fitting: 'time', brass: 0 },
        { id: 'chimian', hanzi: '吃面', pinyin: 'chī miàn', slot: 'V', fitting: 'verb', brass: 0 },
        { id: 'xianzaizaichezhan', hanzi: '现在在车站', pinyin: 'xiànzài zài chēzhàn', slot: 'T', fitting: 'time', brass: 0 },
        { id: 'hecha', hanzi: '喝茶', pinyin: 'hē chá', slot: 'V', fitting: 'verb', brass: 0 },
        { id: 'zaijiajintian', hanzi: '在家今天', pinyin: 'zài jiā jīntiān', slot: 'P', fitting: 'place', brass: 0 },
      ],
      commuters: [
        { id: 'nurse-home', cast: 'nurse', nameEn: 'Nurse', nameZh: '护士', chip: '今天在家吃面', icon: 'clock', patience: 6, maxPatience: 6, match: ['jintianzaijia', 'chimian'], chapter: 1, rewardBrass: 1 },
        { id: 'courier-tea', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '现在在车站喝茶', icon: 'train', patience: 7, maxPatience: 7, match: ['xianzaizaichezhan', 'hecha'], chapter: 1, rewardBrass: 1 },
      ],
      nextCast: 'student',
      nextChip: '车很挤',
      faults: [
        { seq: ['zaijiajintian', 'chimian'], kind: 'order-swap', code: 'stpvo-pt', en: 'Time 今天 goes before Place 在家.', zh: '时间「今天」要放在地点「在家」前面。' },
        { seq: ['zaijiajintian', 'hecha'], kind: 'order-swap', code: 'stpvo-pt', en: 'Time 今天 goes before Place 在家.', zh: '时间「今天」要放在地点「在家」前面。' },
        { seq: ['chimian', 'jintianzaijia'], kind: 'order-swap', code: 'stpvo-vo-last', en: 'Verb+Object goes last: 今天在家吃面.', zh: '动词宾语放最后：今天在家吃面。' },
        { seq: ['hecha', 'xianzaizaichezhan'], kind: 'order-swap', code: 'stpvo-vo-last', en: 'Verb+Object goes last: 现在在车站喝茶.', zh: '动词宾语放最后：现在在车站喝茶。' },
      ],
    },
    {
      id: 'w2-stpmvo-adj',
      shiftIndex: 0,
      chapters: [1, 2],
      bayCode: 'CH 1–2',
      railPrefix: [
        { id: 'p-che', hanzi: '这班车', pinyin: 'zhè bān chē', slot: 'S', locked: true },
      ],
      openSlots: [
        { slot: 'T', role: 'first', labelEn: 'T/Adv', labelZh: '时间/副词' },
        { slot: 'P', role: 'second', labelEn: 'P/Adj', labelZh: '地点/形容' },
      ],
      rack: [
        { id: 'hen', hanzi: '很', pinyin: 'hěn', slot: 'M', fitting: 'buffer', brass: 0 },
        { id: 'ji', hanzi: '挤', pinyin: 'jǐ', slot: 'V', fitting: 'adj', brass: 0 },
        { id: 'xianzai', hanzi: '现在', pinyin: 'xiànzài', slot: 'T', fitting: 'time', brass: 0 },
        { id: 'zaisanhao', hanzi: '在三号台', pinyin: 'zài sān hào tái', slot: 'P', fitting: 'place', brass: 0 },
        { id: 'shi', hanzi: '是', pinyin: 'shì', slot: 'V', fitting: 'copula', brass: 0 },
      ],
      commuters: [
        { id: 'student-ji', cast: 'student', nameEn: 'Student', nameZh: '学生', chip: '车很挤', icon: 'crowd', patience: 4, maxPatience: 4, match: ['hen', 'ji'], chapter: 2, rewardBrass: 1 },
        { id: 'courier-tp', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '现在在三号台', icon: 'clock', patience: 5, maxPatience: 5, match: ['xianzai', 'zaisanhao'], chapter: 1, rewardBrass: 1 },
      ],
      nextCast: 'nurse',
      nextChip: '一把伞',
      faults: [
        { seq: ['shi', 'ji'], ruleId: 'K1', paramKey: 'forbidShiAdj', kind: 'shi-adjective', code: 'shi-adj', en: 'Use 很 before 挤, not 是.', zh: '形容词「挤」前用「很」，不用「是」。' },
        { seq: ['zaisanhao', 'xianzai'], kind: 'order-swap', code: 'pt-swap', en: 'Time 现在 sits left of Place.', zh: '时间「现在」必须在地点左侧。' },
      ],
    },
    {
      id: 'w1-classifiers',
      shiftIndex: 0,
      chapters: [3],
      bayCode: 'CH 3',
      railPrefix: [
        { id: 'p-wo', hanzi: '我', pinyin: 'wǒ', slot: 'S', locked: true },
        { id: 'p-jiandaole', hanzi: '捡到了', pinyin: 'jiǎndào le', slot: 'V', locked: true },
        { id: 'p-yi', hanzi: '一', pinyin: 'yī', slot: 'O', locked: true },
      ],
      openSlots: [
        { slot: 'M', role: 'classifier', labelEn: 'MW', labelZh: '量词' },
        { slot: 'O', role: 'noun', labelEn: 'Noun', labelZh: '名词' },
      ],
      rack: [
        { id: 'ba', hanzi: '把', pinyin: 'bǎ', slot: 'M', fitting: 'hook', brass: 0 },
        { id: 'san', hanzi: '伞', pinyin: 'sǎn', slot: 'O', fitting: 'umbrella', brass: 0 },
        { id: 'zhang', hanzi: '张', pinyin: 'zhāng', slot: 'M', fitting: 'flat', brass: 0 },
        { id: 'piao', hanzi: '票', pinyin: 'piào', slot: 'O', fitting: 'ticket', brass: 0 },
        { id: 'ge', hanzi: '个', pinyin: 'gè', slot: 'M', fitting: 'default', brass: 0 },
      ],
      commuters: [
        { id: 'nurse-san', cast: 'nurse', nameEn: 'Nurse', nameZh: '护士', chip: '一把伞', icon: 'umbrella', patience: 4, maxPatience: 4, match: ['ba', 'san'], chapter: 3, rewardBrass: 1 },
        { id: 'courier-piao', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '一张票', icon: 'ticket', patience: 5, maxPatience: 5, match: ['zhang', 'piao'], chapter: 3, rewardBrass: 1 },
      ],
      nextCast: 'nurse',
      nextChip: '正在打车',
      faults: [
        { seq: ['ge', 'san'], ruleId: 'K2', paramKey: 'strictClassifier', kind: 'wrong-classifier', code: 'ge-san', en: 'Use 把 for 伞, not 个.', zh: '「伞」用「把」，不用「个」。' },
        { seq: ['ge', 'piao'], ruleId: 'K2', paramKey: 'strictClassifier', kind: 'wrong-classifier', code: 'ge-piao', en: 'Use 张 for 票, not 个.', zh: '「票」用「张」，不用「个」。' },
      ],
    },
    {
      id: 'w3-aspect-chains',
      shiftIndex: 1,
      chapters: [4, 5],
      bayCode: 'CH 4–5',
      railPrefix: [
        { id: 'p-ni', hanzi: '乘客', pinyin: 'chéngkè', slot: 'S', locked: true },
      ],
      openSlots: [
        { slot: 'M', role: 'aspect', labelEn: 'Aspect', labelZh: '体貌/先动' },
        { slot: 'V', role: 'verb', labelEn: 'Verb', labelZh: '动词/后动' },
      ],
      rack: [
        { id: 'zhengzai', hanzi: '正在', pinyin: 'zhèngzài', slot: 'M', fitting: 'ongoing', brass: 0 },
        { id: 'shangche', hanzi: '打车', pinyin: 'dǎchē', slot: 'V', fitting: 'verb', brass: 0 },
        { id: 'zuoditie', hanzi: '坐地铁', pinyin: 'zuò dìtiě', slot: 'M', fitting: 'chain1', brass: 0 },
        { id: 'qujichang', hanzi: '去机场', pinyin: 'qù jīchǎng', slot: 'V', fitting: 'chain2', brass: 0 },
        { id: 'shi2', hanzi: '是', pinyin: 'shì', slot: 'M', fitting: 'copula', brass: 0 },
      ],
      commuters: [
        { id: 'nurse-ing', cast: 'nurse', nameEn: 'Nurse', nameZh: '护士', chip: '正在打车', icon: 'train', patience: 2, maxPatience: 2, match: ['zhengzai', 'shangche'], chapter: 5, rewardBrass: 1 },
        { id: 'student-chain', cast: 'student', nameEn: 'Student', nameZh: '学生', chip: '坐地铁去机场', icon: 'plane', patience: 3, maxPatience: 3, match: ['zuoditie', 'qujichang'], chapter: 4, rewardBrass: 1 },
      ],
      nextCast: 'courier',
      nextChip: '找到了伞',
      faults: [
        { seq: ['shi2', 'shangche'], kind: 'shi-adjective', code: 'shi-ing', en: 'Use 正在 before 打车, not 是.', zh: '进行态用「正在」，不用「是」。' },
        { seq: ['qujichang', 'zuoditie'], kind: 'order-swap', code: 'chain-rev', en: 'Board metro before airport.', zh: '连动先「坐地铁」再「去机场」。' },
      ],
    },
    {
      id: 'w4-five-verbs',
      shiftIndex: 1,
      chapters: [6],
      bayCode: 'CH 6',
      railPrefix: [
        { id: 'p-ta', hanzi: '我们', pinyin: 'wǒmen', slot: 'S', locked: true },
      ],
      openSlots: [
        { slot: 'V', role: 'verb', labelEn: 'Verb', labelZh: '动词' },
        { slot: 'O', role: 'comp', labelEn: 'Comp', labelZh: '补语' },
      ],
      rack: [
        { id: 'zhao', hanzi: '找', pinyin: 'zhǎo', slot: 'V', fitting: 'verb', brass: 0 },
        { id: 'daole', hanzi: '到了', pinyin: 'dào le', slot: 'O', fitting: 'result', brass: 0 },
        { id: 'zou', hanzi: '走', pinyin: 'zǒu', slot: 'V', fitting: 'move', brass: 0 },
        { id: 'shangqu', hanzi: '上去', pinyin: 'shàngqù', slot: 'O', fitting: 'dir', brass: 0 },
        { id: 'le_bare', hanzi: '了', pinyin: 'le', slot: 'O', fitting: 'brass', brass: 0 },
      ],
      commuters: [
        { id: 'courier-found', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '找到了', icon: 'search', patience: 2, maxPatience: 2, match: ['zhao', 'daole'], chapter: 6, rewardBrass: 1 },
        { id: 'student-dir', cast: 'student', nameEn: 'Student', nameZh: '学生', chip: '走上去', icon: 'stairs', patience: 3, maxPatience: 3, match: ['zou', 'shangqu'], chapter: 6, rewardBrass: 1 },
      ],
      nextCast: 'nurse',
      nextChip: '公交车来了',
      faults: [
        { seq: ['zhao', 'le_bare'], ruleId: 'K3', paramKey: 'requireResultComp', kind: 'bare-verb-result', code: 'zhao-le', en: 'Add Result 到: 找到了.', zh: '补齐结果补语「到了」。' },
      ],
    },
    {
      id: 'w5-le-latch',
      shiftIndex: 2,
      chapters: [7],
      bayCode: 'CH 7',
      railPrefix: [
        { id: 'p-le-s', hanzi: '站台', pinyin: 'zhàntái', slot: 'P', locked: true },
      ],
      openSlots: [
        { slot: 'V', role: 'core', labelEn: 'Clause', labelZh: '事件' },
        { slot: 'O', role: 'le', labelEn: '了', labelZh: '了锁扣' },
      ],
      rack: [
        { id: 'chelai', hanzi: '公交车来', pinyin: 'gōngjiāochē lái', slot: 'V', fitting: 'event', brass: 0 },
        { id: 'le_switch', hanzi: '了', pinyin: 'le', slot: 'O', fitting: 'brass', brass: 1 },
        { id: 'dengle10', hanzi: '等了十分钟', pinyin: 'děng le shí fēnzhōng', slot: 'V', fitting: 'dur', brass: 0 },
        { id: 'zoubu', hanzi: '走不', pinyin: 'zǒu bù', slot: 'V', fitting: 'pot', brass: 0 },
        { id: 'liao', hanzi: '了', pinyin: 'liǎo', slot: 'O', fitting: 'liǎo', brass: 0 },
      ],
      commuters: [
        { id: 'nurse-status', cast: 'nurse', nameEn: 'Nurse', nameZh: '护士', chip: '公交车来了', icon: 'train', patience: 2, maxPatience: 2, match: ['chelai', 'le_switch'], chapter: 7, rewardBrass: 1 },
        { id: 'courier-double', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '等了十分钟了', icon: 'clock', patience: 3, maxPatience: 3, match: ['dengle10', 'le_switch'], altMatch: ['zoubu', 'liao'], chapter: 7, rewardBrass: 1 },
      ],
      nextCast: 'student',
      nextChip: '慢慢地开车',
      faults: [
        { seq: ['chelai', 'liao'], kind: 'wrong-le', code: 'wrong-liao', en: 'Use neutral 了 (le), not liǎo.', zh: '状态切换用轻声「了(le)」。' },
      ],
    },
    {
      id: 'w6-adverbs-de',
      shiftIndex: 3,
      chapters: [8, 9, 10],
      bayCode: 'CH 8–10',
      railPrefix: [
        { id: 'p-adv', hanzi: '乘客刚', pinyin: 'chéngkè gāng', slot: 'S', locked: true },
      ],
      openSlots: [
        { slot: 'M', role: 'keyway', labelEn: '的·地·得', labelZh: '三的键槽' },
        { slot: 'V', role: 'head', labelEn: 'Verb', labelZh: '动词/结果' },
      ],
      rack: [
        { id: 'manmandi', hanzi: '慢慢地', pinyin: 'mànmàn de', slot: 'M', fitting: 'di', brass: 1 },
        { id: 'zou_v', hanzi: '开车', pinyin: 'kāichē', slot: 'V', fitting: 'verb', brass: 0 },
        { id: 'paode', hanzi: '跑得', pinyin: 'pǎo de', slot: 'M', fitting: 'de-score', brass: 1 },
        { id: 'henkuai', hanzi: '很快', pinyin: 'hěn kuài', slot: 'V', fitting: 'score', brass: 0 },
        { id: 'manmande_bad', hanzi: '慢慢的', pinyin: 'mànmàn de', slot: 'M', fitting: 'bad-de', brass: 0 },
      ],
      commuters: [
        { id: 'student-di', cast: 'student', nameEn: 'Student', nameZh: '学生', chip: '慢慢地开车', icon: 'walk', patience: 2, maxPatience: 2, match: ['manmandi', 'zou_v'], chapter: 9, rewardBrass: 1 },
        { id: 'courier-de', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '跑得很快', icon: 'gauge', patience: 3, maxPatience: 3, match: ['paode', 'henkuai'], chapter: 9, rewardBrass: 1 },
      ],
      nextCast: 'nurse',
      nextChip: '去机场还是火车站',
      faults: [
        { seq: ['manmande_bad', 'zou_v'], kind: 'wrong-de', code: 'de-before-v', en: 'Use 地 before Verb 开车, not 的.', zh: '动词「开车」前用「地」，不用「的」。' },
      ],
    },
    {
      id: 'w7-questions-connectors',
      shiftIndex: 4,
      chapters: [11, 12, 13],
      bayCode: 'CH 11–13',
      railPrefix: [
        { id: 'p-q', hanzi: '出租车', pinyin: 'chūzūchē', slot: 'S', locked: true },
      ],
      openSlots: [
        { slot: 'M', role: 'bridge', labelEn: 'Pattern', labelZh: '句型/如果' },
        { slot: 'V', role: 'tail', labelEn: 'Target', labelZh: '目标/就' },
      ],
      rack: [
        { id: 'ruguo_jc', hanzi: '如果去机场', pinyin: 'rúguǒ qù jīchǎng', slot: 'M', fitting: 'brass', brass: 1 },
        { id: 'jiu_s3', hanzi: '就在三号台', pinyin: 'jiù zài sān hào tái', slot: 'V', fitting: 'brass', brass: 1 },
        { id: 'haishi', hanzi: '去机场还是', pinyin: 'qù jīchǎng háishì', slot: 'M', fitting: 'q', brass: 0 },
        { id: 'huochezhan', hanzi: '火车站？', pinyin: 'huǒchēzhàn?', slot: 'V', fitting: 'q-end', brass: 0 },
        { id: 'huozhe', hanzi: '去机场或者', pinyin: 'qù jīchǎng huòzhě', slot: 'M', fitting: 'bad-or', brass: 0 },
      ],
      commuters: [
        { id: 'courier-air', cast: 'courier', nameEn: 'Courier', nameZh: '快递员', chip: '如果…就', icon: 'plane', patience: 2, maxPatience: 2, match: ['ruguo_jc', 'jiu_s3'], chapter: 13, sweepAll: true, rewardBrass: 1 },
        { id: 'nurse-q', cast: 'nurse', nameEn: 'Nurse', nameZh: '护士', chip: '还是火车站？', icon: 'fork', patience: 3, maxPatience: 3, match: ['haishi', 'huochezhan'], altMatch: ['ruguo_jc', 'jiu_s3'], chapter: 11, rewardBrass: 1 },
      ],
      nextCast: 'student',
      nextChip: '把门关上',
      faults: [
        { seq: ['huozhe', 'huochezhan'], ruleId: 'K5', paramKey: 'requireHaishiQuestion', kind: 'choice-or', code: 'or-question', en: 'Questions use 还是, not 或者.', zh: '疑问选择用「还是」，不用「或者」。' },
        { seq: ['jiu_s3', 'ruguo_jc'], kind: 'rugo-tail', code: 'rugo-last', en: 'Condition 如果 leads before 就.', zh: '必须先「如果」后「就」。' },
      ],
    },
    {
      id: 'w8-ba-traps-mood',
      shiftIndex: 5,
      chapters: [14, 15, 16, 17, 18],
      bayCode: 'CH 14–18',
      railPrefix: [
        { id: 'p-last', hanzi: '请末班车', pinyin: 'qǐng mòbānchē', slot: 'T', locked: true },
      ],
      openSlots: [
        { slot: 'M', role: 'clamp', labelEn: '把/一就', labelZh: '把/一就' },
        { slot: 'V', role: 'finish', labelEn: 'Result', labelZh: '结果/语气' },
      ],
      rack: [
        { id: 'bamen', hanzi: '把门', pinyin: 'bǎ mén', slot: 'M', fitting: 'ba-jaw', brass: 1 },
        { id: 'guanshang', hanzi: '关上啦！', pinyin: 'guān shàng la!', slot: 'V', fitting: 'result-mood', brass: 0 },
        { id: 'yidaozhan', hanzi: '一到站就', pinyin: 'yī dàozhàn jiù', slot: 'M', fitting: 'jiu-arch', brass: 0 },
        { id: 'kaimenba', hanzi: '开门吧', pinyin: 'kāimén ba', slot: 'V', fitting: 'mood', brass: 0 },
        { id: 'guan_bare', hanzi: '关', pinyin: 'guān', slot: 'V', fitting: 'bare', brass: 0 },
      ],
      commuters: [
        { id: 'nurse-ba', cast: 'nurse', nameEn: 'Nurse', nameZh: '护士', chip: '把门关上啦！', icon: 'clamp', patience: 2, maxPatience: 2, match: ['bamen', 'guanshang'], chapter: 16, rewardBrass: 1 },
        { id: 'student-mood', cast: 'student', nameEn: 'Student', nameZh: '学生', chip: '一到站就开门吧', icon: 'bell', patience: 3, maxPatience: 3, match: ['yidaozhan', 'kaimenba'], chapter: 18, rewardBrass: 1 },
      ],
      nextCast: 'lin',
      nextChip: '高峰已过',
      faults: [
        { seq: ['bamen', 'guan_bare'], ruleId: 'K4', paramKey: 'requireBaResult', kind: 'bare-ba', code: 'bare-ba', en: '把 needs Result tail: 关上啦!', zh: '「把」后必须带结果补语「关上啦！」。' },
      ],
    },
  ];

  if (!PACK) TRACK.groups.forEach((group, groupIndex) => {
    const peers = TRACK.words.filter((word) => word.group === group[0]);
    peers.forEach((word, index) => {
      const id = `hsk1-${groupIndex + 1}-${index + 1}`;
      const target = `${id}-word`;
      const tail = `${id}-tail`;
      const alternatives = [1, 2, 3].map((offset) => peers[(index + offset) % peers.length]);
      WAVES.push({
        id, shiftIndex: groupIndex + 6, chapters: [19 + groupIndex],
        bayCode: `HSK 1 · ${groupIndex + 1}/5 · ${index + 1}/${peers.length}`,
        railPrefix: word.prefix ? [{ id: `${id}-prefix`, hanzi: word.prefix, pinyin: word.prefixPy, slot: 'S', locked: true }] : [],
        openSlots: [
          { slot: 'V', role: 'focus', labelEn: 'Focus word', labelZh: '目标词' },
          { slot: 'O', role: 'ending', labelEn: 'Finish', labelZh: '句尾' },
        ],
        rack: [
          { id: target, hanzi: word.hanzi, pinyin: word.pinyin, slot: 'V', fitting: 'focus', brass: 0 },
          { id: tail, hanzi: word.tail, pinyin: word.tailPy, slot: 'O', fitting: 'ending', brass: 0 },
          ...alternatives.map((alt, n) => ({ id: `${id}-d${n}`, hanzi: alt.hanzi, pinyin: alt.pinyin, slot: 'V', fitting: 'contrast', brass: 0 })),
        ],
        commuters: [{ id: `${id}-commuter`, cast: 'student', nameEn: 'Learner', nameZh: '学员',
          chip: `${word.prefix}${word.hanzi}${word.tail}`, icon: 'train', patience: 9, maxPatience: 9,
          match: [target, tail], chapter: 19 + groupIndex, rewardBrass: 1 }],
        nextCast: 'student', nextChip: word.hanzi, faults: [],
      });
    });
  });

  // Levels: the 9 classic waves, then one level per HSK 1 group (each group spans its own run of waves).
  const CLASSIC_WAVES = WAVES.filter((w) => w.shiftIndex < 6).length;
  const LEVEL_STARTS = WAVES.map((w, i) => i).filter((i) => i < CLASSIC_WAVES || WAVES[i].shiftIndex !== WAVES[i - 1].shiftIndex);
  function levelOfWave(k) {
    let level = 0;
    LEVEL_STARTS.forEach((start, i) => { if (start <= k) level = i; });
    return level;
  }

  // 9 waves × 2 commuters = 18 commuters on a clean run from Wave 1 (or pack total).
  const QUOTA = PACK ? WAVES.reduce((sum, w) => sum + w.commuters.length, 0) : 18;
  const MAX_JAMS = 3;

  const STOCK_PARAMS = {
    K1: { forbidShiAdj: true },
    K2: { strictClassifier: true },
    K3: { requireResultComp: true },
    K4: { requireBaResult: true },
    K5: { requireHaishiQuestion: true },
  };

  let ruleParams = clone(STOCK_PARAMS);

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function resetParams() {
    ruleParams = clone(STOCK_PARAMS);
  }

  function structureParameters() {
    return clone(ruleParams);
  }

  function setStructureParameter(ruleId, key, value) {
    if (!ruleParams[ruleId] || !Object.prototype.hasOwnProperty.call(ruleParams[ruleId], key)) {
      throw new Error('Unknown rule parameter ' + ruleId + '.' + key);
    }
    ruleParams[ruleId][key] = value;
  }

  // Commuters still ahead when a shift starts at wave k (0-based): Level 1 = 18 … Level 9 = 2.
  // Classic waves stop at the end of the classic route; an HSK 1 wave runs to the end of its group.
  function clampWave(k) {
    const n = Math.floor(Number(k));
    return Number.isFinite(n) ? Math.max(0, Math.min(WAVES.length - 1, n)) : 0;
  }
  function remainingQuota(k) {
    const start = clampWave(k);
    const shift = WAVES[start].shiftIndex;
    let end = start;
    while (end < WAVES.length && (shift < 6 ? WAVES[end].shiftIndex < 6 : WAVES[end].shiftIndex === shift)) end++;
    return WAVES.slice(start, end).reduce((sum, w) => sum + w.commuters.length, 0);
  }

  function getWave(idx) {
    return WAVES[((idx % WAVES.length) + WAVES.length) % WAVES.length];
  }

  function loadWaveIntoState(S, waveIdx) {
    const w = getWave(waveIdx);
    S.waveIndex = waveIdx;
    S.waveId = w.id;
    S.shiftIndex = w.shiftIndex;
    S.shiftTime = SHIFTS[w.shiftIndex].time;
    S.bayCode = w.bayCode;
    S.chaptersActive = w.chapters.slice();
    S.railPrefix = clone(w.railPrefix);
    S.openSlots = clone(w.openSlots);
    S.rack = clone(w.rack);
    if (waveIdx >= 1) {
      let h = (((S.seed || 7) * 2654435761) ^ ((waveIdx + 1) * 2246822519)) >>> 0;
      for (let i = S.rack.length - 1; i > 0; i--) {
        h = (Math.imul(h ^ (h >>> 15), 2246822507) + 1013904223) >>> 0;
        const j = h % (i + 1);
        const tmp = S.rack[i];
        S.rack[i] = S.rack[j];
        S.rack[j] = tmp;
      }
    }
    S.staged = S.openSlots.map(() => null);
    S.turnStartStaged = S.staged.slice();
    S.commuters = clone(w.commuters);
    if (S.patienceBonus) {
      for (const c of S.commuters) {
        c.patience += S.patienceBonus;
        c.maxPatience += S.patienceBonus;
      }
    } else if (S.tightUrgency) {
      for (const c of S.commuters) {
        c.patience = Math.max(1, c.patience - (c.patience > 2 ? 1 : 0));
        c.maxPatience = c.patience;
      }
    }
    S.nextCast = w.nextCast;
    S.nextChip = w.nextChip;
    S.editsLeft = 6;
    S.draftDirty = false;
  }

  function getTile(S, tileId) {
    return S.rack.find((t) => t.id === tileId) || null;
  }

  function brassCostForStaged(S) {
    let cost = 0;
    for (const tid of S.staged) {
      if (!tid) continue;
      const t = getTile(S, tid);
      if (t && t.brass) cost += t.brass;
    }
    return cost;
  }

  function evaluateDraft(S) {
    const w = getWave(S.waveIndex);
    const seq = S.staged.slice();
    const filled = seq.filter(Boolean).length;
    const brassCost = brassCostForStaged(S);

    if (filled === 0) {
      return {
        verdict: 'empty',
        impact: 'low',
        matchedIds: [],
        queueDelta: 0,
        brassCost: 0,
        faultKind: null,
        en: 'Tap tiles to seat.',
        zh: '选磁贴',
      };
    }

    if (filled < S.openSlots.length) {
      const first = getTile(S, seq[0]);
      const hint = first
        ? { en: `${first.hanzi} seated — next tile.`, zh: `已扣「${first.hanzi}」，选下一枚` }
        : { en: 'Seat next socket.', zh: '补齐空槽' };
      return {
        verdict: 'incomplete',
        impact: 'low',
        matchedIds: [],
        queueDelta: 0,
        brassCost,
        faultKind: null,
        en: hint.en,
        zh: hint.zh,
      };
    }

    // Check explicit grammar faults first (honoring live rule intervention parameters)
    for (const f of w.faults || []) {
      if (f.seq.length === seq.length && f.seq.every((id, i) => seq[i] === id)) {
        const active = !(f.ruleId && f.paramKey && ruleParams[f.ruleId] && ruleParams[f.ruleId][f.paramKey] === false);
        if (active) {
          return {
            verdict: 'fault',
            impact: 'high',
            matchedIds: [],
            queueDelta: 0,
            brassCost,
            faultKind: f.kind,
            faultCode: f.code,
            en: f.en,
            zh: f.zh,
          };
        }
        if (S.commuters.length > 0) {
          const c0 = S.commuters[0];
          return {
            verdict: 'clear',
            impact: 'medium',
            matchedIds: [c0.id],
            queueDelta: -1,
            brassCost,
            faultKind: null,
            en: `${c0.nameEn} clears · +1`,
            zh: `${c0.nameZh}放行 · +1`,
          };
        }
      }
    }

    const matched = S.commuters.filter((c) => {
      const m1 = c.match && c.match.every((id, i) => seq[i] === id);
      const m2 = c.altMatch && c.altMatch.every((id, i) => seq[i] === id);
      return m1 || m2;
    });

    if (matched.length > 0) {
      const namesEn = matched.map((c) => c.nameEn).join(' + ');
      const namesZh = matched.map((c) => c.nameZh).join(' + ');
      const sweep = matched.length > 1;
      return {
        verdict: 'clear',
        impact: sweep ? 'high' : 'medium',
        matchedIds: matched.map((c) => c.id),
        queueDelta: -matched.length,
        brassCost,
        faultKind: null,
        en: sweep ? `Sweep! ${namesEn} · +${matched.length}` : `${namesEn} clears · +1`,
        zh: sweep ? `快车横扫！${namesZh} · +${matched.length}` : `${namesZh}放行 · +1`,
      };
    }

    return {
      verdict: 'misread',
      impact: 'medium',
      matchedIds: [],
      queueDelta: 0,
      brassCost,
      faultKind: 'misread',
      en: 'No commuter match — adjust tiles.',
      zh: '无乘客匹配——请调整磁贴。',
    };
  }

  const BEAT_IDS = [
    'beat-0-stpvo-basics',
    'beat-1-stpmvo-adj',
    'beat-2-classifiers',
    'beat-3-aspect-chains',
    'beat-4-verb-frames',
    'beat-5-le-latch',
    'beat-6-adverbs-de',
    'beat-7-questions-mod',
    'beat-8-ba-mood',
  ];

  function computePressure(S) {
    const waveLoad = Math.min(1, S.waveIndex / Math.max(1, WAVES.length - 1)) * 0.72;
    const clearedInWave = (S.cleared % 2 === 1) ? 0.04 : 0;
    const brassStrain = Math.max(0, (S.maxBrass - S.brass) / Math.max(1, S.maxBrass)) * 0.14;
    const jamStrain = Math.min(1, S.jams / Math.max(1, S.maxJams)) * 0.14;
    return Math.round(Math.max(0, Math.min(1, 0.08 + waveLoad + clearedInWave + brassStrain + jamStrain)) * 1000) / 1000;
  }

  function init(seed) {
    resetParams();
    const S = {
      seed: seed >>> 0,
      turn: 0,
      round: 0,
      pressure: 0.1,
      score: 0,
      cleared: 0,
      quota: QUOTA,
      jams: 0,
      maxJams: MAX_JAMS,
      brass: 5,
      maxBrass: 6,
      chain: 0,
      chaptersCleared: [],
      waveIndex: 0,
      waveId: '',
      shiftIndex: 0,
      shiftTime: '06:00',
      bayCode: 'CH 1',
      chaptersActive: [1],
      railPrefix: [],
      openSlots: [],
      rack: [],
      staged: [],
      turnStartStaged: [],
      commuters: [],
      nextCast: 'student',
      nextChip: '',
      editsLeft: 6,
      openingBounceUsed: false,
      draftDirty: false,
      lastOutcome: null,
      ceremony: null,
      events: [],
      linMood: 'watch',
      linLineKey: 'lin.start',
      patienceBonus: 0,
      tightUrgency: false,
      startWave: 0,
      _hiddenSalt: ((seed >>> 0) * 2654435761) >>> 0,
    };
    loadWaveIntoState(S, 0);
    S.preview = evaluateDraft(S);
    S.pressure = computePressure(S);
    return S;
  }

  // Begin the shift at any wave (level select). Quota shrinks to the commuters left from that wave on.
  function startAtWave(S, k) {
    const wave = clampWave(k);
    S.startWave = wave;
    S.quota = remainingQuota(wave);
    loadWaveIntoState(S, wave);
    S.preview = evaluateDraft(S);
    S.pressure = computePressure(S);
    return S;
  }

  function status(S) {
    if (S.cleared >= S.quota) return 'won';
    if (S.jams >= S.maxJams) return 'lost';
    return 'playing';
  }

  function progress(S) {
    if (S.quota <= 0) return 0;
    let sub = 0;
    const commuters = (S.commuters || []).slice().sort((a, b) => a.patience - b.patience);
    if (commuters.length > 0) {
      const canAfford = (seq) => {
        if (!seq) return false;
        let cost = 0;
        for (const id of seq) {
          const t = getTile(S, id);
          if (!t) return false;
          cost += t.brass || 0;
        }
        return cost <= S.brass;
      };
      const sweeper = commuters.length > 1 ? commuters.find((c) => c.sweepAll && canAfford(c.match)) : null;
      const target = sweeper || commuters[0];
      const seq = canAfford(target.match)
        ? target.match
        : (canAfford(target.altMatch) ? target.altMatch : target.match);
      let good = 0;
      let bad = 0;
      for (let i = 0; i < S.staged.length; i++) {
        if (!S.staged[i]) continue;
        if (S.staged[i] === seq[i]) good += 1;
        else bad += 1;
      }
      sub = good * 0.36 - bad * 0.22;
    }
    const jamPenalty = S.jams * 0.35;
    return Math.max(0, Math.min(0.999, (S.cleared + sub - jamPenalty) / S.quota));
  }

  function phase(S) {
    const st = status(S);
    return st === 'playing' ? 'shift' : st;
  }

  function actions(S) {
    if (status(S) !== 'playing') return [];
    const out = [];
    const costSoFar = brassCostForStaged(S);
    const hasEmpty = S.staged.some((x) => !x);
    if (S.editsLeft > 0 && hasEmpty) {
      S.rack.forEach((tile, idx) => {
        if (S.staged.includes(tile.id)) return;
        if (tile.brass && costSoFar + tile.brass > S.brass) return;
        out.push({
          id: `tile-${idx}`,
          kind: 'stage',
          type: 'stage',
          tileId: tile.id,
          rackIndex: idx,
          label: `${tile.hanzi} (${tile.pinyin})`,
        });
      });
    }
    if (S.editsLeft > 0) {
      S.staged.forEach((tid, slotIdx) => {
        if (tid) {
          const tile = getTile(S, tid);
          out.push({
            id: `lift-${slotIdx}`,
            kind: 'lift',
            type: 'lift',
            slotIndex: slotIdx,
            tileId: tid,
            label: tile ? tile.hanzi : 'lift',
          });
        }
      });
      if (S.draftDirty) {
        out.push({ id: 'undo', kind: 'undo', type: 'undo', label: 'Undo' });
      }
    }
    if (S.staged.length > 0 && S.staged.every(Boolean)) {
      out.push({ id: 'dispatch', kind: 'dispatch', type: 'dispatch', label: 'Dispatch' });
    }
    // Exactly one idle action at start and during play
    out.push({ id: 'wait', kind: 'wait', type: 'wait', idle: true, label: 'Wait' });
    return out;
  }

  function tags(S, act) {
    if (!act) return [];
    if (act.kind === 'undo') return ['undo'];
    if (act.kind === 'lift') return ['remove'];
    if (act.kind === 'wait') return ['idle'];

    const w = getWave(S.waveIndex);
    const ruleFaults = (w.faults || []).filter((f) => f.ruleId);

    if (act.kind === 'dispatch') {
      const out = ['commit'];
      const violated = new Set();
      for (const f of ruleFaults) {
        if (f.seq.length === S.staged.length && f.seq.every((id, i) => S.staged[i] === id)) {
          violated.add(f.ruleId);
        }
      }
      if (violated.size > 0) {
        for (const r of violated) out.push(`${r}:violate`);
      } else if (evaluateDraft(S).verdict === 'clear') {
        const seen = new Set();
        for (const f of ruleFaults) {
          if (!seen.has(f.ruleId)) {
            seen.add(f.ruleId);
            out.push(`${f.ruleId}:follow`);
          }
        }
      }
      return out;
    }

    const tile = getTile(S, act.tileId);
    const out = tile && tile.brass ? ['stage', 'brass'] : ['stage'];
    if (act.kind === 'stage' && ruleFaults.length > 0) {
      const nextSlot = S.staged.findIndex((x) => !x);
      const violated = new Set();
      const followed = new Set();
      const usedByAnyCommuter = (tid) => (S.commuters || []).some((c) =>
        (c.match && c.match.includes(tid)) || (c.altMatch && c.altMatch.includes(tid))
      );
      for (const f of ruleFaults) {
        if (nextSlot === 0) {
          const usedInSlot0ByCommuter = (S.commuters || []).some((c) =>
            (c.match && c.match[0] === act.tileId) || (c.altMatch && c.altMatch[0] === act.tileId)
          );
          if (f.seq[0] === act.tileId && !usedInSlot0ByCommuter) {
            violated.add(f.ruleId);
          } else if (usedInSlot0ByCommuter && f.seq[0] !== act.tileId) {
            followed.add(f.ruleId);
          }
        } else if (nextSlot === 1) {
          if ((S.staged[0] === f.seq[0] && f.seq[1] === act.tileId) || (f.seq.includes(act.tileId) && !usedByAnyCommuter(act.tileId))) {
            violated.add(f.ruleId);
          } else {
            const completesCommuter = (S.commuters || []).some((c) =>
              (c.match && c.match[0] === S.staged[0] && c.match[1] === act.tileId) ||
              (c.altMatch && c.altMatch[0] === S.staged[0] && c.altMatch[1] === act.tileId)
            );
            if (completesCommuter && f.seq[1] !== act.tileId) {
              followed.add(f.ruleId);
            }
          }
        }
      }
      for (const r of violated) out.push(`${r}:violate`);
      for (const r of followed) {
        if (!violated.has(r)) out.push(`${r}:follow`);
      }
    }
    return out;
  }

  function apply(S, act) {
    S.events = [];
    S.ceremony = null;

    if (act.kind === 'stage') {
      const idx = S.staged.findIndex((x) => !x);
      if (idx !== -1) {
        S.staged[idx] = act.tileId;
        S.editsLeft = Math.max(0, S.editsLeft - 1);
        S.draftDirty = true;
        S.preview = evaluateDraft(S);
        S.linMood = S.preview.verdict === 'fault' ? 'brow' : 'watch';
        S.linLineKey = S.preview.verdict === 'fault' ? 'lin.warn' : 'lin.staged';
        S.events.push({ kind: 'stage', tileId: act.tileId, slotIndex: idx, verdict: S.preview.verdict });
      }
      return;
    }

    if (act.kind === 'lift') {
      const prev = S.staged[act.slotIndex];
      S.staged[act.slotIndex] = null;
      S.draftDirty = JSON.stringify(S.staged) !== JSON.stringify(S.turnStartStaged);
      S.editsLeft = Math.max(0, S.editsLeft - 1);
      S.preview = evaluateDraft(S);
      S.linMood = 'watch';
      S.linLineKey = 'lin.lifted';
      S.events.push({ kind: 'lift', tileId: prev, slotIndex: act.slotIndex });
      return;
    }

    if (act.kind === 'undo') {
      S.staged = S.turnStartStaged.slice();
      S.editsLeft = Math.max(0, S.editsLeft - 1);
      S.draftDirty = false;
      S.preview = evaluateDraft(S);
      S.linMood = 'watch';
      S.linLineKey = 'lin.undo';
      S.events.push({ kind: 'undo' });
      return;
    }

    if (act.kind === 'wait') {
      S.round = (S.round || 0) + 1;
      let expired = 0;
      for (const c of S.commuters) {
        c.patience -= 1;
        if (c.patience <= 0) expired += 1;
      }
      if (expired > 0) {
        S.jams += 1;
        S.chain = 0;
        S.commuters = S.commuters.filter((c) => c.patience > 0);
        S.linMood = 'brow';
        S.linLineKey = 'lin.fault';
        S.ceremony = 'fault';
        S.events.push({ kind: 'expire', count: expired });
        if (S.jams < S.maxJams && S.commuters.length === 0) {
          loadWaveIntoState(S, S.waveIndex + 1);
        }
      } else {
        S.linMood = 'watch';
        S.linLineKey = 'lin.wait';
        S.events.push({ kind: 'wait' });
      }
      S.editsLeft = 6;
      S.turnStartStaged = S.staged.slice();
      S.draftDirty = false;
      S.preview = evaluateDraft(S);
      S.pressure = computePressure(S);
      if (status(S) === 'lost') {
        S.linMood = 'brow';
        S.linLineKey = 'lin.jammed';
      }
      return;
    }

    if (act.kind === 'dispatch') {
      S.round = (S.round || 0) + 1;
      const ev = evaluateDraft(S);
      S.lastOutcome = {
        verdict: ev.verdict,
        faultKind: ev.faultKind,
        en: ev.en,
        zh: ev.zh,
        sentence: PACK
          ? [...S.railPrefix.map((t) => t.hanzi), ...S.staged.map((id) => (getTile(S, id)?.hanzi || ''))].filter(Boolean).join(PACK.joiner ?? ' ')
          : S.railPrefix.map((t) => t.hanzi).join('') + S.staged.map((id) => (getTile(S, id)?.hanzi || '')).join(''),
      };

      if (ev.verdict === 'clear') {
        S.brass = Math.max(0, S.brass - ev.brassCost);
        const count = ev.matchedIds.length;
        const clearedCommuters = S.commuters.filter((c) => ev.matchedIds.includes(c.id));
        for (const c of clearedCommuters) {
          if (!S.chaptersCleared.includes(c.chapter)) S.chaptersCleared.push(c.chapter);
        }
        S.commuters = S.commuters.filter((c) => !ev.matchedIds.includes(c.id));
        S.cleared += count;
        S.chain += 1;
        S.score += count * 100 + (count > 1 ? 75 : 0);
        S.brass = Math.min(S.maxBrass, S.brass + 1);
        S.linMood = 'stamp';
        S.linLineKey = count > 1 ? 'lin.sweep' : 'lin.clear';
        S.ceremony = (S.cleared >= S.quota || count > 1) ? 'peak' : 'clear';
        S.events.push({ kind: 'clear', count, ceremony: S.ceremony, clearedIds: ev.matchedIds });

        let expired = 0;
        for (const c of S.commuters) {
          c.patience -= 1;
          if (c.patience <= 0) expired += 1;
        }
        if (expired > 0) {
          S.jams += 1;
          S.chain = 0;
          S.commuters = S.commuters.filter((c) => c.patience > 0);
          S.events.push({ kind: 'expire', count: expired });
        }

        if (S.cleared < S.quota && S.jams < S.maxJams) {
          if (S.commuters.length === 0) {
            loadWaveIntoState(S, S.waveIndex + 1);
          } else {
            S.turnStartStaged = S.staged.slice();
            S.editsLeft = 6;
            S.draftDirty = false;
          }
        }
      } else if (ev.verdict === 'misread' && S.waveIndex === 0 && S.cleared === 0 && !S.openingBounceUsed) {
        // Opening teach beat: first non-fault misread bounces cleanly off the rail without jamming
        S.openingBounceUsed = true;
        S.chain = 0;
        S.linMood = 'watch';
        S.linLineKey = 'lin.misread';
        S.ceremony = 'misread';
        S.events.push({ kind: 'misread', faultKind: 'misread', en: ev.en, zh: ev.zh });
        S.staged = S.openSlots.map(() => null);
        S.turnStartStaged = S.staged.slice();
        S.editsLeft = 6;
        S.draftDirty = false;
      } else {
        S.jams += 1;
        S.chain = 0;
        S.linMood = 'brow';
        S.linLineKey = ev.verdict === 'fault' ? 'lin.fault' : 'lin.misread';
        S.ceremony = ev.faultKind || 'fault';
        S.events.push({ kind: 'fault', faultKind: ev.faultKind || 'misread', en: ev.en, zh: ev.zh });
        for (const c of S.commuters) {
          c.patience = Math.max(1, c.patience - 1);
        }
        S.editsLeft = 6;
        S.turnStartStaged = S.staged.slice();
        S.draftDirty = false;
      }

      S.preview = evaluateDraft(S);
      S.pressure = computePressure(S);
      if (status(S) === 'won') {
        S.linMood = 'stamp';
        S.linLineKey = 'lin.peak';
        S.ceremony = 'peak';
      } else if (status(S) === 'lost') {
        S.linMood = 'brow';
        S.linLineKey = 'lin.jammed';
      }
    }
  }

  function predictDeltas(S, act) {
    const sim = clone(S);
    apply(sim, act);
    return {
      cleared: sim.cleared - S.cleared,
      brass: sim.brass - S.brass,
      jams: sim.jams - S.jams,
      editsLeft: sim.editsLeft - S.editsLeft,
      verdict: sim.preview ? sim.preview.verdict : 'empty',
      impact: (sim.jams > S.jams || sim.cleared > S.cleared + 1) ? 'high'
        : (sim.cleared > S.cleared || sim.brass !== S.brass) ? 'medium' : 'low',
    };
  }

  const env = {
    observe(S) {
      return {
        waveIndex: S.waveIndex % WAVES.length,
        cleared: S.cleared,
        quota: S.quota,
        jams: S.jams,
        brass: S.brass,
        stagedCount: S.staged.filter(Boolean).length,
        draftVerdict: S.preview ? S.preview.verdict : 'empty',
        staged: S.staged.map((x) => x || ''),
        commuters: S.commuters.map((c) => c.id),
        rack: S.rack.map((t) => t.id),
      };
    },
    task({ seed, split, difficulty }, random) {
      const r = random();
      const hiddenSalt = Math.floor(r * 0x7fffffff);
      if (difficulty === 1) {
        return { quota: 1, maxJams: 10, startBrass: 6, patienceBonus: 6, tightUrgency: false, startWave: split === 'heldout' ? 1 : 0, hiddenSalt };
      }
      if (difficulty === 2) {
        return { quota: 4, maxJams: 4, startBrass: 5, patienceBonus: 1, tightUrgency: false, startWave: split === 'heldout' ? 3 : 1, hiddenSalt };
      }
      return { quota: 12, maxJams: 3, startBrass: 4, patienceBonus: 0, tightUrgency: true, startWave: split === 'heldout' ? 4 : 3, hiddenSalt };
    },
    setup(S, task) {
      const spec = task && task.spec ? task.spec : (task || {});
      const startWave = clampWave(spec.startWave || 0);
      S.startWave = startWave;
      S.quota = Number.isSafeInteger(spec.quota) ? spec.quota : remainingQuota(startWave);
      S.maxJams = Number.isSafeInteger(spec.maxJams) ? spec.maxJams : MAX_JAMS;
      S.brass = Number.isSafeInteger(spec.startBrass) ? spec.startBrass : 5;
      S.patienceBonus = spec.patienceBonus || 0;
      S.tightUrgency = Boolean(spec.tightUrgency);
      S._hiddenSalt = spec.hiddenSalt || 0;
      loadWaveIntoState(S, startWave);
      S.preview = evaluateDraft(S);
      S.pressure = computePressure(S);
    },
    verify(S) {
      const st = status(S);
      return {
        success: st === 'won',
        outcome: st,
        score: S.score,
        metrics: {
          cleared: S.cleared,
          quota: S.quota,
          jams: S.jams,
          chapters: S.chaptersCleared.length,
        },
      };
    },
    reward(S) {
      const st = status(S);
      if (st === 'won') return 1;
      if (st === 'lost') return -1;
      const ev = S.events && S.events[0];
      if (!ev) return 0;
      if (ev.kind === 'clear') return 0.8;
      if (ev.kind === 'fault' || ev.kind === 'expire' || ev.kind === 'misread') return -0.6;
      if (ev.kind === 'stage') {
        const v = S.preview ? S.preview.verdict : 'empty';
        if (v === 'clear') return 0.35;
        if (v === 'fault' || v === 'misread') return -0.25;
        if (ev.slotIndex === 0) {
          const validOpener = (S.commuters || []).some((c) =>
            (c.match && c.match[0] === ev.tileId) || (c.altMatch && c.altMatch[0] === ev.tileId)
          );
          return validOpener ? 0.15 : -0.15;
        }
        return 0;
      }
      if (ev.kind === 'lift' || ev.kind === 'undo') return -0.01;
      if (ev.kind === 'wait') return -0.2;
      return 0;
    },
    counterfactual(S) {
      const a = clone(S);
      a._hiddenSalt = ((S._hiddenSalt || 0) ^ 0x5a5a5a5a) >>> 0;
      a._rng = ((S._rng || 1) + 1013904223) >>> 0;
      const b = clone(S);
      b._hiddenSalt = ((S._hiddenSalt || 0) ^ 0x13572468) >>> 0;
      b._rng = ((S._rng || 1) + 1664525) >>> 0;
      return [a, b];
    },
  };

  const GAME_RULES = {
    init, status, actions, apply, progress, phase, tags,
    SHIFTS, WAVES, QUOTA, LEVEL_STARTS, CLASSIC_WAVES, levelOfWave, evaluateDraft, predictDeltas, startAtWave, remainingQuota,
    structureParameters, setStructureParameter,
    env,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = GAME_RULES;
  if (typeof window !== 'undefined') window.GAME_RULES = GAME_RULES;
  if (typeof globalThis !== 'undefined') globalThis.GAME_RULES = GAME_RULES;
  if (root && root !== globalThis) root.GAME_RULES = GAME_RULES;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
