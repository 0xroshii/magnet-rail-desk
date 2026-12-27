// Magnet Rail Desk (磁铁换乘台) — Illustrated station, porcelain tiles, silent-first foley & shared env runtime.
(async function () {
  const rules = window.GAME_RULES;
  const STUDY = window.STUDY_DATA;
  const PACK = window.ACTIVE_LANG_PACK || null;
  const ACTIVE_PACK_LANG = PACK ? PACK.lang : 'zh-CN';
  document.body.dataset.pack = ACTIVE_PACK_LANG;
  const ENV_MANIFEST = {
    id: 'mandarin-blueprint',
    version: '0.1.0',
    env: {
      version: 1,
      observationSpace: {
        type: 'object',
        required: ['waveIndex', 'cleared', 'quota', 'jams', 'brass', 'stagedCount', 'draftVerdict', 'staged', 'commuters', 'rack'],
        properties: {
          waveIndex: { type: 'integer', minimum: 0, maximum: rules.WAVES.length - 1 },
          cleared: { type: 'integer', minimum: 0 },
          quota: { type: 'integer', minimum: 1 },
          jams: { type: 'integer', minimum: 0, maximum: 6 },
          brass: { type: 'integer', minimum: 0, maximum: 6 },
          stagedCount: { type: 'integer', minimum: 0, maximum: 2 },
          draftVerdict: { type: 'string', enum: ['empty', 'incomplete', 'clear', 'fault', 'misread'] },
          staged: { type: 'array', maxItems: 4, items: { type: 'string' } },
          commuters: { type: 'array', maxItems: 4, items: { type: 'string' } },
          rack: { type: 'array', maxItems: 6, items: { type: 'string' } },
        },
      },
      actionSpace: {
        'tile-0': {}, 'tile-1': {}, 'tile-2': {}, 'tile-3': {}, 'tile-4': {},
        'lift-0': {}, 'lift-1': {}, undo: {}, dispatch: {}, wait: {},
      },
      tasks: {
        splits: {
          train: { from: 100000, to: 199999 },
          heldout: { from: 400000, to: 499999 },
          showcase: { from: 600000, to: 699999 },
        },
        difficulties: [1, 2, 3],
        defaultDifficulty: 1,
      },
      capabilities: [{ id: 'mandarin-grammar-construction' }],
    },
  };

  let K;
  // Level select: a reset may begin at any level's first wave. The kernel applies it before announcing the reset,
  // so every view renders the chosen level once and Restart replays the same level.
  // Levels 1-9 are the classic waves; levels 10-14 are the five HSK 1 Grammar Track groups.
  const LEVEL_STARTS = rules.LEVEL_STARTS;
  const LEVELS = LEVEL_STARTS.length;
  const CLASSIC_LEVELS = rules.CLASSIC_WAVES;
  const clampLevel = (k) => Math.max(0, Math.min(LEVELS - 1, Math.floor(Number(k)) || 0));
  let pendingWave = 0;
  const runtime = window.GACreateRuntime(
    ENV_MANIFEST,
    { id: ENV_MANIFEST.id, version: ENV_MANIFEST.version },
    (def) => (K = window.GAKernel(def, (resetState) => (seed) =>
      resetState(seed, pendingWave ? (S) => rules.startAtWave(S, LEVEL_STARTS[pendingWave]) : undefined))),
    rules,
  );

  const params = new URLSearchParams(location.search);
  const initialSeed = Number(params.get('seed')) || 7;
  // ?wave=1..14 links straight to a level; it also becomes the level a bare reset returns to.
  const defaultWave = params.has('wave') ? clampLevel(Number(params.get('wave')) - 1) : 0;

  let lastSteppedActionId = '';
  // Defer window.__GA__ publication until state, listeners, and witnesses are fully initialized
  const G = {
    ...runtime.api,
    step: (act) => {
      lastSteppedActionId = typeof act === 'string' ? act : ((act && act.id) || '');
      return runtime.api.step(act);
    },
    reset: (seed, opts) => {
      lastSteppedActionId = '';
      pendingWave = clampLevel(opts && opts.wave != null ? opts.wave : defaultWave);
      try { runtime.reset(seed); } finally { pendingWave = 0; }
    },
    env: runtime,
    structureParameters: rules.structureParameters,
    setStructureParameter: rules.setStructureParameter,
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    world: $('world'),
    valCleared: $('val-cleared'),
    valBrass: $('val-brass'),
    valJams: $('val-jams'),
    valEdits: $('val-edits'),
    meterJams: $('meter-jams'),
    shiftClock: $('shift-clock'),
    bayCode: $('bay-code'),
    linUnit: $('lin-unit'),
    castLin: $('cast-lin'),
    commuterLedge: $('commuter-ledge'),
    railTrack: $('rail-track'),
    slip: $('slip'),
    magnetRack: $('magnet-rack'),
    btnUndo: $('btn-undo'),
    btnWait: $('btn-wait'),
    btnDispatch: $('btn-dispatch'),
    prevDispatch: $('prev-dispatch'),
    mute: $('mute'),
    langToggle: $('lang-toggle'),
    endPanel: $('end'),
    endTitle: $('end-title'),
    endSub: $('end-sub'),
    endCause: $('end-cause'),
    endStats: $('end-stats'),
    endReset: $('end-reset'),
    studyToggle: $('study-toggle'),
    openStudyGuide: $('open-study-guide'),
    closeStudyGuide: $('close-study-guide'),
    studyGuide: $('study-guide'),
    studyGuideBody: $('study-guide-body'),
    toggleStudy: $('toggle-study'),
    togglePinyin: $('toggle-pinyin'),
    togglePinyinRow: $('toggle-pinyin-row'),
    togglePinyinLabel: $('toggle-pinyin-label'),

    toggleSound: $('toggle-sound'),
    pauseChapters: $('pause-chapters'),
    sentenceBlueprint: $('sentence-blueprint'),
    bpFormula: $('bp-formula'),
    bpEnglish: $('bp-english'),
    bpTip: $('bp-tip'),
    speakSentence: $('speak-sentence'),

  };

  const STUDY_STORAGE_KEY = PACK ? `mandarin-blueprint.study:${PACK.lang}` : 'mandarin-blueprint.study';
  // Sync cover language pills & pack chrome before async i18n wait (zero initial flash)
  const langPills = $('lang-pills');
  if (langPills) {
    for (const pill of langPills.querySelectorAll('.lang-pill')) {
      pill.setAttribute('aria-pressed', String(pill.dataset.packLang === ACTIVE_PACK_LANG));
      pill.addEventListener('click', () => {
        const nextPack = pill.dataset.packLang;
        if (!nextPack || nextPack === ACTIVE_PACK_LANG) return;
        const u = new URL(window.location.href);
        u.searchParams.delete('wave');
        if (nextPack === 'zh-CN') u.searchParams.delete('lang');
        else u.searchParams.set('lang', nextPack);
        window.location.assign(u.toString());
      });
    }
  }
  if (PACK) {
    if (el.langToggle) el.langToggle.hidden = true;
    const hskOpen = $('hsk-open');
    if (hskOpen) hskOpen.hidden = true;
    const hskSec = $('levels-hsk-section');
    if (hskSec) hskSec.hidden = true;
    const seal = $('cover-seal');
    if (seal && Array.isArray(PACK.sealLines)) {
      seal.lang = PACK.lang;
      seal.replaceChildren(
        document.createTextNode(PACK.sealLines[0] || ''),
        document.createElement('br'),
        document.createTextNode(PACK.sealLines[1] || ''),
      );
    }
    const gEx = $('guide-example');
    if (gEx && PACK.guideExample) {
      gEx.lang = PACK.lang;
      gEx.replaceChildren(document.createTextNode(PACK.guideExample.prefix + ' '));
      for (const piece of PACK.guideExample.tiles || []) {
        const b = document.createElement('b');
        b.textContent = piece;
        gEx.append(b, document.createTextNode(' '));
      }
    }
  }
  let userToggledPinyin = false;
  let T = (k) => k;
  let lang = (!PACK && /^zh/i.test(params.get('lang') || '')) ? 'zh-CN' : 'en';
  if (window.GAI18n) {
    T = await window.GAI18n;
    lang = T.lang || lang;
  }
  const isZh = () => !PACK && /^zh/i.test(lang);
  let studyExplicit = false;
  let studyEnabled = !isZh();
  let savedPinyinPref = !isZh();

  function readStoredStudy() {
    try {
      const v = window.localStorage.getItem(STUDY_STORAGE_KEY);
      return v === '1' || v === '0' ? v : null;
    } catch { return null; }
  }
  function writeStoredStudy(val) {
    try { window.localStorage.setItem(STUDY_STORAGE_KEY, val ? '1' : '0'); } catch {}
  }
  function clearUrlStudyParam() {
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has('study')) {
        u.searchParams.delete('study');
        window.history.replaceState(null, '', u.toString());
      }
    } catch {}
  }
  function applyStudyAndPinyinUI() {
    document.body.dataset.study = studyEnabled ? '1' : '0';
    if (el.studyToggle) el.studyToggle.setAttribute('aria-pressed', String(studyEnabled));
    if (el.toggleStudy) el.toggleStudy.checked = studyEnabled;
    $('menu-pinyin').checked = studyEnabled || savedPinyinPref;
    $('menu-pinyin').disabled = studyEnabled;
    if (studyEnabled) {
      document.body.classList.remove('hide-pinyin');
      if (el.togglePinyin) {
        el.togglePinyin.checked = true;
        el.togglePinyin.disabled = true;
      }
      if (el.togglePinyinRow) el.togglePinyinRow.classList.add('locked');
      if (el.togglePinyinLabel) el.togglePinyinLabel.textContent = T('pause.pinyinLocked');
    } else {
      if (el.togglePinyin) {
        el.togglePinyin.disabled = false;
        el.togglePinyin.checked = savedPinyinPref;
      }
      if (el.togglePinyinRow) el.togglePinyinRow.classList.remove('locked');
      if (el.togglePinyinLabel) el.togglePinyinLabel.textContent = T('pause.pinyin');
      document.body.classList.toggle('hide-pinyin', !savedPinyinPref);
    }
  }
  function initStudyState() {
    const rawParam = params.get('study');
    if (rawParam === '1' || rawParam === '0') {
      studyExplicit = true;
      studyEnabled = rawParam === '1';
    } else {
      const stored = readStoredStudy();
      if (stored === '1' || stored === '0') {
        studyExplicit = true;
        studyEnabled = stored === '1';
      } else {
        studyExplicit = false;
        studyEnabled = !isZh();
      }
    }
    savedPinyinPref = !isZh();
    applyStudyAndPinyinUI();
  }
  function syncPinyinForLocale() {
    if (!userToggledPinyin) savedPinyinPref = !isZh();
    if (!studyExplicit) studyEnabled = !isZh();
    applyStudyAndPinyinUI();
  }
  function setStudyEnabled(next, fromUser = false) {
    const nextBool = Boolean(next);
    if (fromUser) {
      studyExplicit = true;
      writeStoredStudy(nextBool);
      clearUrlStudyParam();
    }
    studyEnabled = nextBool;
    applyStudyAndPinyinUI();
    render();
  }
  initStudyState();

  // Tone/stress-colored romanization & local speech synthesis helpers
  function getSyllableTone(syl) {
    const nfd = String(syl || '').normalize('NFD');
    if (PACK && PACK.lang === 'th-TH') {
      if (nfd.includes('\u0301')) return 1; // Thai high tone
      if (nfd.includes('\u030c')) return 2; // Thai rising tone
      if (nfd.includes('\u0300')) return 3; // Thai low tone
      if (nfd.includes('\u0302')) return 4; // Thai falling tone
      return 5; // Thai mid tone
    }
    if (nfd.includes('\u0304')) return 1;
    if (nfd.includes('\u0301')) return 2;
    if (nfd.includes('\u030c')) return 3;
    if (nfd.includes('\u0300')) return 4;
    return 5;
  }
  function renderTonePinyin(container, pySegs) {
    container.replaceChildren();
    const raw = String(pySegs || '').trim();
    if (!raw) return;
    const words = raw.split(/\s+/);
    words.forEach((word, wIdx) => {
      if (wIdx > 0) container.append(document.createTextNode(' '));
      const syls = word.split('|').filter(Boolean);
      syls.forEach((syl) => {
        const sp = document.createElement('span');
        sp.className = 'py-syl';
        sp.dataset.tone = String(getSyllableTone(syl));
        sp.textContent = syl;
        container.append(sp);
      });
    });
  }
  const targetSpeechLang = PACK ? PACK.speechLang : 'zh-CN';
  const speechPrefix = targetSpeechLang.split('-')[0].toLowerCase();
  let cachedLocalZhVoice = null;
  function pickLocalZhVoice() {
    if (!('speechSynthesis' in window)) return null;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return cachedLocalZhVoice;
      const exactRe = targetSpeechLang === 'zh-CN'
        ? /^zh[-_]?(CN|Hans)$/i
        : new RegExp('^' + targetSpeechLang.replace('-', '[-_]') + '$', 'i');
      const prefixRe = new RegExp('^' + speechPrefix + '([-_]|$)', 'i');
      const exact = voices.find((v) => v.localService && exactRe.test(v.lang));
      const anyMatch = voices.find((v) => v.localService && prefixRe.test(v.lang));
      cachedLocalZhVoice = exact || anyMatch || null;
      return cachedLocalZhVoice;
    } catch { return null; }
  }
  if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) {
    try { window.speechSynthesis.addEventListener('voiceschanged', pickLocalZhVoice); } catch {}
  }
  function speakHanzi(text) {
    if (!audioEnabled || !pickLocalZhVoice()) {
      const msg = T(!audioEnabled ? 'voice.mute' : 'voice.none');
      const note = document.querySelector('#study-guide[open] .guide-note') || el.slip;
      note.textContent = msg;
      return;
    }
    const clean = String(text || '').trim();
    if (!clean || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') return;
    try {
      const voice = pickLocalZhVoice();
      if (!voice) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = voice.lang || targetSpeechLang;
      u.voice = voice;
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  // Silent-first Web Audio synthesizer with probe instrumentation
  let audioCtx = null;
  let masterGain = null;
  let audioEnabled = false;
  let occCounter = 0;
  let sessionCounter = 1;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = audioEnabled ? 0.55 : 0;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function nextOccurrence(tag) {
    occCounter += 1;
    return `${sessionCounter}/${K.S ? K.S.turn : 0}/${tag}/${occCounter}`;
  }

  function markImpact(node, occ) {
    if (node) node.setAttribute('data-ga-audio-occurrence', occ);
  }

  function playCue(cue, role, occ) {
    if (!audioEnabled) return;
    const ac = ensureAudio();
    if (!ac || !masterGain) return;
    const now = ac.currentTime;
    const cueGain = ac.createGain();
    cueGain.connect(masterGain);
    let dur = 0.16;
    const osc = ac.createOscillator();
    const osc2 = ac.createOscillator();
    if (cue === 'enable' || cue === 'retry') {
      dur = 0.22;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14);
      cueGain.gain.setValueAtTime(0.001, now);
      cueGain.gain.linearRampToValueAtTime(0.32, now + 0.015);
      cueGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(cueGain);
      osc.start(now);
      osc.stop(now + dur);
    } else if (cue === 'seat') {
      dur = 0.14;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
      cueGain.gain.setValueAtTime(0.001, now);
      cueGain.gain.linearRampToValueAtTime(0.34, now + 0.01);
      cueGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(cueGain);
      osc.start(now);
      osc.stop(now + dur);
    } else if (cue === 'clear' || cue === 'peak') {
      dur = cue === 'peak' ? 0.42 : 0.28;
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      osc2.frequency.setValueAtTime(783.99, now + 0.16);
      cueGain.gain.setValueAtTime(0.001, now);
      cueGain.gain.linearRampToValueAtTime(0.36, now + 0.015);
      cueGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(cueGain);
      osc2.connect(cueGain);
      osc.start(now);
      osc2.start(now + 0.12);
      osc.stop(now + dur);
      osc2.stop(now + dur);
    } else {
      dur = cue === 'jammed' ? 0.36 : 0.22;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(125, now + dur);
      cueGain.gain.setValueAtTime(0.001, now);
      cueGain.gain.linearRampToValueAtTime(0.28, now + 0.012);
      cueGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(cueGain);
      osc.start(now);
      osc.stop(now + dur);
    }
    window.__GA_AUDIO_PROBE__?.observeStinger?.(cue, cueGain, now, now + dur, { role, occurrence: occ });
  }

  function setAudioEnabled(next, fromUser = false) {
    audioEnabled = Boolean(next);
    if (!audioEnabled) window.speechSynthesis?.cancel();
    el.speakSentence.title = T(audioEnabled ? 'action.speak' : 'voice.mute');
    el.mute.setAttribute('aria-pressed', String(audioEnabled));
    el.mute.setAttribute('aria-label', T(audioEnabled ? 'action.soundOn' : 'action.mute'));
    if (el.toggleSound) el.toggleSound.checked = audioEnabled;
    if (audioEnabled) {
      ensureAudio();
      if (masterGain && audioCtx) masterGain.gain.setValueAtTime(0.55, audioCtx.currentTime);
      if (fromUser) {
        const occ = nextOccurrence('enable');
        markImpact(el.mute, occ);
        playCue('enable', 'ack', occ);
      }
    } else if (masterGain && audioCtx) {
      masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
    }
  }

  let castRevision = { lin: 1 };
  let castPose = { lin: 'idle' };
  let castAction = { lin: '' };
  let poseResetAt = 0;
  function getNow() {
    return window.GAPlayTime ? window.GAPlayTime() : performance.now();
  }

  function bumpCast(S, evKind) {
    const now = getNow();
    const actId = lastSteppedActionId || '';
    const pickNextPose = (prev, preferred, alt) => (prev === preferred ? alt : preferred);
    castRevision.lin = (castRevision.lin || 1) + 1;
    castAction.lin = actId;
    if (evKind === 'clear' || evKind === 'won') castPose.lin = pickNextPose(castPose.lin, 'celebrate', 'work');
    else if (evKind === 'fault' || evKind === 'expire' || evKind === 'lost') castPose.lin = pickNextPose(castPose.lin, 'fail', 'react');
    else if (evKind === 'wait') castPose.lin = pickNextPose(castPose.lin, 'react', 'work');
    else castPose.lin = pickNextPose(castPose.lin, 'work', 'react');

    for (const c of S.commuters || []) {
      castRevision[c.id] = (castRevision[c.id] || 1) + 1;
      castAction[c.id] = actId;
      if (evKind === 'clear' || evKind === 'won') castPose[c.id] = pickNextPose(castPose[c.id], 'celebrate', 'react');
      else if (evKind === 'fault' || evKind === 'expire' || evKind === 'lost') castPose[c.id] = pickNextPose(castPose[c.id], 'fail', 'react');
      else castPose[c.id] = pickNextPose(castPose[c.id], 'react', 'walk');
    }
    poseResetAt = now + 220;
  }

  function actorBox(id) {
    const worldRect = el.world.getBoundingClientRect();
    let node = null;
    if (id === 'lin') node = el.castLin;
    else node = el.commuterLedge.querySelector(`[data-actor-id="${id}"]`);
    if (!node) return null;
    const r = node.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return null;
    return {
      x: r.left + r.width / 2 - worldRect.left,
      y: r.top - worldRect.top,
      height: r.height,
    };
  }

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  // Always-open levels: the cover's route strip (classic levels), the in-game level dialog and the guide all use these.
  const bayLabel = (code) => isZh() && /^CH /.test(code) ? '第' + code.slice(3) + '课' : code;
  const levelCode = (k) => k < CLASSIC_LEVELS ? bayLabel(rules.WAVES[LEVEL_STARTS[k]].bayCode) : 'HSK 1 · ' + (k - CLASSIC_LEVELS + 1) + '/' + (LEVELS - CLASSIC_LEVELS);
  const levelTopic = (k) => T('topic.' + k);
  const levelLabel = (k) => T('levels.level', {n: k + 1}) + ' · ' + levelCode(k) + ' · ' + levelTopic(k);
  const currentLevel = () => rules.levelOfWave(K.S?.startWave || 0);

  const stops = LEVEL_STARTS.slice(0, CLASSIC_LEVELS).map((start, k) => {
    const w = rules.WAVES[start];
    const button = make('button', 'stop');
    button.type = 'button';
    button.dataset.level = k;
    button.dataset.shift = w.shiftIndex;
    button.append(make('i', 'stop-dot', String(k + 1)), make('span', 'stop-code'), make('span', 'stop-topic'));
    button.addEventListener('click', () => selectLevel(k));
    const li = make('li', 'stop-item');
    li.append(button);
    $('timetable').append(li);
    return button;
  });

  function paintLevels(S) {
    const level = rules.levelOfWave(S.startWave || 0);
    stops.forEach((button, k) => {
      const on = k === level;
      button.setAttribute('aria-pressed', on);
      button.setAttribute('aria-label', levelLabel(k));
      button.querySelector('.stop-code').textContent = levelCode(k);
      button.querySelector('.stop-topic').textContent = levelTopic(k);
    });
    $('level-caption').textContent = levelLabel(level);
    const start = document.querySelector('[data-ga-ui="start"]');
    start.textContent = level ? T('action.startLevel', {n: level + 1}) : T('action.start');
    $('goal').textContent = T('goal.level', {q: rules.remainingQuota(LEVEL_STARTS[level])});
  }

  function selectLevel(k) {
    G.reset(K.S?.seed || initialSeed, {wave: clampLevel(k)});
  }
  // Jump from anywhere (play, pause, results, guides) straight into a level.
  function playLevel(k) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    selectLevel(k);
    if (document.documentElement.dataset.gaState !== 'playing') {
      document.querySelector('[data-ga-ui="start"]').click();
    }
  }

  const levelsDialog = $('levels');
  function renderLevelGrid() {
    const level = currentLevel();
    const playing = document.documentElement.dataset.gaState !== 'ready';
    const card = (k) => {
      const w = rules.WAVES[LEVEL_STARTS[k]];
      const button = make('button', 'level-card');
      button.type = 'button';
      button.dataset.level = k;
      button.dataset.shift = w.shiftIndex;
      if (k === level && playing) button.setAttribute('aria-current', 'true');
      button.setAttribute('aria-label', levelLabel(k) + ' · ' + T('levels.commuters', {q: rules.remainingQuota(LEVEL_STARTS[k])}));
      button.append(make('span', 'level-num', T('levels.level', {n: k + 1})), make('b', 'level-code', levelCode(k)),
        make('span', 'level-topic', levelTopic(k)));
      button.addEventListener('click', () => playLevel(k));
      const li = make('li', '');
      li.append(button);
      return li;
    };
    const levels = Array.from({length: LEVELS}, (_, k) => k);
    $('level-grid').replaceChildren(...levels.slice(0, CLASSIC_LEVELS).map(card));
    $('level-grid-hsk').replaceChildren(...levels.slice(CLASSIC_LEVELS).map(card));
  }
  function openLevels() {
    if (levelsDialog.open) return;
    renderLevelGrid();
    levelsDialog.showModal();
    (levelsDialog.querySelector('[aria-current]') || levelsDialog.querySelector('.level-card'))?.focus({preventScroll: true});
  }
  for (const button of document.querySelectorAll('[data-levels]')) button.addEventListener('click', openLevels);
  $('level-switch').addEventListener('click', openLevels);

  function passenger(c, S) {
    const card = make('article', 'pass');
    card.classList.toggle('urgent', c.patience <= 1);
    card.classList.toggle('matched', S.preview.matchedIds.includes(c.id));
    const face = make('span', 'portrait ' + c.cast);
    face.dataset.actorId = c.id;
    const details = make('div', 'pass-info');
    const name = make('span', 'name', isZh() ? c.nameZh : c.nameEn);
    const phrase = make('strong', 'phrase', c.chip);
    phrase.lang = ACTIVE_PACK_LANG;
    const patience = make('span', 'patience');
    patience.role = 'img';
    patience.title = T('patience') + ' ' + c.patience + '/' + c.maxPatience;
    patience.setAttribute('aria-label', patience.title);
    for (let i = 0; i < c.maxPatience; i++) patience.append(make('i', i < c.patience ? 'on' : ''));
    details.append(name, phrase);
    const data = STUDY.commuters[c.id];
    const reading = make('span', 'commuter-pinyin');
    renderTonePinyin(reading, data.chipPySegs);
    details.append(reading, make('span', 'commuter-gloss gloss', data.chipEn));
    details.append(patience);
    card.append(face, details);
    return card;
  }

  function tileFace(node, tile) {
    const hanzi = make('span', 'tile-hanzi', tile.hanzi);
    hanzi.lang = ACTIVE_PACK_LANG;
    node.dataset.length = tile.hanzi.length;
    const info = STUDY.tiles[tile.id];
    const py = make('span', 'tile-pinyin');
    renderTonePinyin(py, info?.pySegs || tile.pinyin);
    node.append(hanzi, py);
    if (info?.en) node.append(make('span', 'tile-gloss', info.en));
    if (studyEnabled && info?.soundTip) node.title = info.soundTip;
  }

  function editCost(node, S, act) {
    if (!act) return;
    const preview = make('span', 'sr-only', T('edit.cost'));
    preview.dataset.gaPreview = '';
    preview.dataset.gaDelta = 'editsLeft';
    preview.dataset.gaValue = rules.predictDeltas(S, act).editsLeft;
    node.title = [node.title, preview.textContent].filter(Boolean).join(' · ');
    node.append(preview);
  }

  function paintRail(S, byId) {
    const pieces = S.railPrefix.map(tile => {
      const node = make('div', 'rail-prefix-tile');
      tileFace(node, tile);
      return node;
    });
    S.openSlots.forEach((slot, i) => {
      const tile = S.rack.find(t => t.id === S.staged[i]);
      const action = byId.get('lift-' + i);
      if (tile) {
        const btn = make('button', 'rail-slot filled');
        btn.dataset.gaAction = 'lift-' + i;
        btn.disabled = !action;
        btn.setAttribute('aria-label', T('lift') + ' ' + tile.hanzi);
        tileFace(btn, tile);
        editCost(btn, S, action);
        if (S.events[0]?.slotIndex === i && S.events[0].kind === 'stage') btn.classList.add('seated');
        pieces.push(btn);
      } else {
        const slotName = isZh() ? slot.labelZh : slot.labelEn === 'MW' ? 'Measure' : slot.labelEn;
        const socket = make('div', 'rail-slot empty', slotName);
        socket.classList.toggle('next', i === S.staged.indexOf(null));
        pieces.push(socket);
      }
    });
    const stamped = S.events[0]?.kind === 'clear' && S.staged.every(Boolean);
    el.railTrack.dataset.verdict = stamped ? 'stamped' : S.preview.verdict;
    el.railTrack.dataset.size = pieces.length;
    el.railTrack.replaceChildren(...pieces);
  }

  function paintRack(S, byId, prompt) {
    el.magnetRack.classList.toggle('long', S.rack.some(tile => tile.hanzi.length >= 4));
    el.magnetRack.replaceChildren(...S.rack.map((tile, i) => {
      const id = 'tile-' + i;
      const action = byId.get(id);
      const btn = make('button', 'magnet-tile');
      btn.dataset.gaAction = id;
      btn.disabled = !action;
      if (tile.id === prompt && action) btn.dataset.gaPrompt = id;
      btn.classList.toggle('placed', S.staged.includes(tile.id));
      btn.classList.toggle('brass', !!tile.brass);
      const key = make('kbd', '', i + 1);
      key.setAttribute('aria-hidden', 'true');
      btn.append(key);
      if (tile.brass) {
        const cost = make('span', 'price', tile.brass);
        cost.setAttribute('aria-label', T('hud.brass') + ' ' + tile.brass);
        btn.append(cost);
      }
      tileFace(btn, tile);
      editCost(btn, S, action);
      return btn;
    }));
  }

  function guidance(S, prompt) {
    const event = S.events[0]?.kind;
    if (S.events.some(e => e.kind === 'expire')) return T('hint.expire');
    if (S.preview.verdict === 'clear') return isZh() ? S.preview.zh : S.preview.en;
    if (!S.editsLeft) return T('hint.refill');
    if (event === 'clear') return T(S.staged.some(Boolean) ? 'hint.lift' : 'hint.clear');
    if (event === 'wait') return T('hint.wait');
    if (S.preview.verdict === 'misread') return T('hint.misread');
    if (prompt === 'first') return T('first.prompt');
    if (prompt === 'second') return T('first.confirmed');
    if (S.preview.verdict === 'empty') return T('hint.empty');
    return isZh() ? S.preview.zh : S.preview.en;
  }

  function renderLesson(S) {
    const wave = STUDY.waves[S.waveId];
    const parts = [...S.railPrefix, ...S.staged.map(id => S.rack.find(t => t.id === id))];
    const translation = STUDY.commuters[S.preview.matchedIds[0]]?.fullEn;
    const fault = STUDY.faults[S.preview.faultCode]?.enStudy;
    const words = parts.map((t, i) => t ? STUDY.tiles[t.id]?.en || t.hanzi :
      '[' + S.openSlots[i - S.railPrefix.length].labelEn + ']');
    el.bpEnglish.textContent = translation || words.join(' · ').replace('[MW]', '[Measure]');
    el.bpEnglish.dataset.matched = translation ? '1' : '0';
    el.bpFormula.textContent = wave.formulaEn;
    el.bpTip.textContent = fault || wave.methodEn;
    el.bpTip.dataset.kind = fault ? 'fault' : 'method';
    const lesson = $('lesson');
    if (fault || lesson.dataset.wave !== S.waveId || lesson.dataset.fault || !studyEnabled) lesson.open = !!fault && studyEnabled;
    lesson.dataset.wave = S.waveId;
    lesson.dataset.fault = fault || '';
    el.speakSentence.dataset.hanzi = parts.map(t => t?.hanzi || '').filter(Boolean).join(PACK ? (PACK.joiner ?? ' ') : '');
    el.speakSentence.title = T(audioEnabled ? 'action.speak' : 'voice.mute');
  }

  function render() {
    const S = K.api.state();
    const status = K.api.status();
    const byId = new Map(K.api.legalActions().map(a => [a.id, a]));
    const focus = document.activeElement?.dataset.gaAction;
    el.langToggle.dataset.gaLocaleSwitch = isZh() ? 'en' : 'zh-CN';
    el.langToggle.querySelector('span').textContent = isZh() ? 'EN' : '中文';
    el.mute.setAttribute('aria-label', T(audioEnabled ? 'action.soundOn' : 'action.mute'));
    el.valCleared.textContent = S.cleared + '/' + S.quota;
    el.valCleared.parentElement.dataset.gaMax = S.quota;
    paintLevels(S);
    el.valBrass.textContent = S.brass + '/' + S.maxBrass;
    el.valJams.textContent = S.jams + '/' + S.maxJams;
    el.valEdits.textContent = S.editsLeft + '/6';
    $('edit-bars').replaceChildren(...Array.from({length: 6}, (_, i) => make('i', i < S.editsLeft ? 'on' : '')));
    el.meterJams.dataset.gaMax = el.meterJams.dataset.gaThreshold = S.maxJams;
    el.meterJams.dataset.gaLevel = S.jams >= S.maxJams - 1 ? 'danger' : S.jams ? 'caution' : 'ok';
    $('booth').dataset.shift = S.shiftIndex;
    el.shiftClock.textContent = S.shiftTime;
    el.bayCode.textContent = bayLabel(S.bayCode);
    $('topic').textContent = T('topic.' + rules.levelOfWave(S.waveIndex));
    $('level-switch').setAttribute('aria-label', T('levels.switch') + ' · ' + el.bayCode.textContent + ' · ' + $('topic').textContent);
    $('level-switch').title = T('levels.switch');
    el.linUnit.dataset.mood = S.linMood;
    el.commuterLedge.replaceChildren(...S.commuters.map(c => passenger(c, S)));

    const openCommuterId = PACK ? PACK.opening.commuterId : 'nurse-home';
    const openFirstTileId = PACK ? PACK.opening.firstTileId : 'jintianzaijia';
    const opening = S.waveIndex === 0 && S.commuters.some(c => c.id === openCommuterId);
    const prompt = !opening || S.staged[1] ? null : S.staged[0] === openFirstTileId ? 'second' : !S.staged[0] ? 'first' : null;
    paintRail(S, byId);
    renderLesson(S);
    paintRack(S, byId, prompt);
    el.slip.textContent = guidance(S, prompt);
    el.slip.dataset.verdict = S.events[0]?.kind === 'clear' ? 'clear' : S.preview.verdict;
    el.slip.dataset.gaLifeSpeech = S.linLineKey;
    el.slip.dataset.speaker = 'lin';
    if (prompt === 'second') el.slip.dataset.gaConfirmed = 'tile-0';
    else delete el.slip.dataset.gaConfirmed;

    el.btnUndo.disabled = !byId.has('undo');
    el.btnUndo.title = T('edit.cost');
    el.btnWait.disabled = !byId.has('wait');
    el.btnWait.title = T('guide.wait');
    const dispatch = byId.get('dispatch');
    const stamped = el.railTrack.dataset.verdict === 'stamped' && byId.has('lift-0') && byId.has('lift-1');
    el.btnDispatch.hidden = stamped;
    $('btn-lift').hidden = !stamped;
    el.btnDispatch.disabled = !dispatch || stamped;
    const delta = dispatch && rules.predictDeltas(S, dispatch);
    el.btnDispatch.classList.toggle('fault', !!dispatch && S.preview.verdict !== 'clear');
    el.prevDispatch.textContent = delta?.jams ? T('jam.penalty') : delta?.cleared ? '+' + delta.cleared : '';
    el.prevDispatch.dataset.gaImpact = delta?.impact || 'low';

    el.pauseChapters.textContent = T('pause.progress') + ' ' + el.valCleared.textContent + ' · ' + T('pause.scope');
    const ended = status !== 'playing';
    el.endPanel.hidden = !ended;
    if (ended) {
      el.endPanel.dataset.result = status;
      el.endTitle.textContent = T('end.' + status + '.title');
      el.endSub.textContent = T('end.' + status + '.sub', {q: S.quota});
      el.endCause.hidden = status !== 'lost';
      el.endCause.textContent = T('hud.jams') + ' ' + el.valJams.textContent;
      el.endStats.textContent = el.valCleared.textContent + ' ' + T('hud.cleared') + '   ·   ' + S.score + ' ' + T('points');
    } else if (focus) {
      const selector = '[data-ga-action="' + focus + '"]:enabled';
      const fallback = S.preview.verdict === 'clear' ? el.btnDispatch : document.querySelector('#magnet-rack button:enabled, #rail-track button:enabled');
      (stamped ? $('btn-lift') : document.querySelector(selector) || fallback || el.btnWait).focus({preventScroll: true});
    }
  }

  function handleAction(actionId) {
    if (document.documentElement.dataset.gaState !== 'playing' || K.api.status() !== 'playing') return;
    const ok = G.step(actionId);
    if (!ok) return;
    const S = K.api.state();
    const afterSt = K.api.status();

    const ev = S.events?.[0]?.kind || actionId;
    if (afterSt === 'won') {
      const occ = nextOccurrence('win');
      markImpact(el.endPanel, occ);
      playCue('peak', 'win', occ);
    } else if (afterSt === 'lost') {
      const occ = nextOccurrence('loss');
      markImpact(el.endPanel, occ);
      playCue('jammed', 'loss', occ);
    } else if (ev === 'clear') {
      const occ = nextOccurrence('clear');
      markImpact(el.slip, occ);
      playCue('clear', 'contact', occ);
    } else if (ev === 'fault' || ev === 'expire') {
      const occ = nextOccurrence('fault');
      markImpact(el.slip, occ);
      playCue('jam', 'mistake', occ);
    } else {
      const occ = nextOccurrence('seat');
      markImpact(el.slip, occ);
      playCue('seat', 'contact', occ);
    }
  }

  K.on(ev => {
    const S = K.api.state();
    if (!S) return;
    if (ev === 'reset') {
      castRevision = {lin: 1};
      castPose = {lin: 'idle'};
      castAction = {lin: ''};
    } else if (ev !== 'restore') {
      const kind = K.api.status() !== 'playing' ? K.api.status() : S.events[0]?.kind;
      bumpCast(S, kind);
    }
    render();
  });

  // Two ordinary lifts, charged separately by the rules. Each tile also remains individually removable.
  $('btn-lift').addEventListener('click', () => {
    handleAction('lift-0');
    handleAction('lift-1');
    el.magnetRack.querySelector('button:enabled')?.focus({preventScroll: true});
  });
  el.world.addEventListener('click', event => {
    const button = event.target.closest('button[data-ga-action]');
    if (button && !button.disabled) handleAction(button.dataset.gaAction);
  });
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat ||
        document.documentElement.dataset.gaState !== 'playing' || $('guide').open || el.studyGuide.open || levelsDialog.open) return;
    const id = /^[1-5]$/.test(event.key) ? 'tile-' + (Number(event.key) - 1) :
      event.key === 'Backspace' ? 'undo' : null;
    if (id) {
      event.preventDefault();
      document.querySelector('[data-ga-action="' + id + '"]:enabled')?.click();
    }
  });
  for (const button of document.querySelectorAll('[data-guide]')) {
    button.addEventListener('click', () => $('guide').showModal());
  }
  el.mute.addEventListener('click', () => setAudioEnabled(!audioEnabled, true));
  el.toggleSound.addEventListener('change', () => setAudioEnabled(el.toggleSound.checked, true));
  for (const input of [el.togglePinyin, $('menu-pinyin')]) {
    input.addEventListener('change', () => {
      userToggledPinyin = true;
      savedPinyinPref = input.checked;
      applyStudyAndPinyinUI();
    });
  }

  if (el.studyToggle) {
    el.studyToggle.addEventListener('click', () => setStudyEnabled(!studyEnabled, true));
  }
  if (el.toggleStudy) {
    el.toggleStudy.addEventListener('change', () => setStudyEnabled(el.toggleStudy.checked, true));
  }
  if (el.speakSentence) {
    el.speakSentence.addEventListener('click', () => speakHanzi(el.speakSentence.dataset.hanzi || ''));
  }

  let guideOpener = null;
  function renderStudyGuide(S) {
    if (!el.studyGuideBody) return;
    const pg = STUDY.pinyinGuide || {};
    const frag = document.createDocumentFragment();

    const mkSec = (titleKey) => {
      const sec = document.createElement('section');
      sec.className = 'guide-section';
      const h3 = document.createElement('h3');
      h3.textContent = T(titleKey);
      sec.append(h3);
      return sec;
    };

    // 1. How to Play
    if (Array.isArray(pg.howToPlay)) {
      const sec = mkSec('guide.howToPlay');
      const ul = document.createElement('ul');
      ul.className = 'guide-list';
      for (const step of pg.howToPlay) {
        const li = document.createElement('li');
        li.textContent = step;
        ul.append(li);
      }
      sec.append(ul);
      frag.append(sec);
    }

    // 2. Five Tones & Playable Examples
    if (Array.isArray(pg.tones)) {
      const sec = mkSec('guide.tones');
      const note = document.createElement('p');
      note.className = 'guide-note';
      note.textContent = T('guide.toneNote');
      sec.append(note);
      const grid = document.createElement('div');
      grid.className = 'guide-tone-grid';
      for (const t of pg.tones) {
        const card = document.createElement('div');
        card.className = 'guide-tone-card';
        const top = document.createElement('div');
        top.className = 'guide-tone-top';
        const badge = document.createElement('span');
        badge.className = 'tone-badge py-syl';
        badge.dataset.tone = String(t.num);
        badge.textContent = `${t.num} \u00b7 ${t.mark}`;
        const name = document.createElement('strong');
        name.textContent = t.name;
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'speak-btn guide-tone-play';
        playBtn.append(el.speakSentence.firstElementChild.cloneNode(true));
        playBtn.setAttribute('aria-label', `${T('action.speak')} ${t.hanzi}`);
        playBtn.addEventListener('click', () => speakHanzi(t.hanzi));
        top.append(badge, name, playBtn);
        const ex = document.createElement('div');
        ex.className = 'guide-tone-ex';
        const exHz = document.createElement('span');
        exHz.className = 'guide-tone-hz';
        exHz.textContent = t.hanzi + ' ';
        const exPy = document.createElement('span');
        exPy.className = 'py-syl';
        exPy.dataset.tone = String(t.num);
        exPy.textContent = t.ex;
        ex.append(exHz, exPy);
        const cue = document.createElement('div');
        cue.className = 'guide-tone-cue';
        cue.textContent = t.cue;
        card.append(top, ex, cue);
        grid.append(card);
      }
      sec.append(grid);
      frag.append(sec);
    }

    // 3. STPMVO Chart
    if (Array.isArray(pg.stpmvo)) {
      const sec = mkSec('guide.stpmvo');
      const grid = document.createElement('div');
      grid.className = 'guide-stpmvo-grid';
      for (const item of pg.stpmvo) {
        const box = document.createElement('div');
        box.className = 'guide-stpmvo-card';
        const hd = document.createElement('div');
        hd.className = 'guide-stpmvo-head';
        hd.textContent = `${item.code} \u00b7 ${item.name} (${item.zh})`;
        const ex = document.createElement('div');
        ex.className = 'guide-stpmvo-ex';
        ex.textContent = item.ex;
        box.append(hd, ex);
        grid.append(box);
      }
      sec.append(grid);
      frag.append(sec);
    }

    // 4. Tricky Pinyin Sounds
    if (Array.isArray(pg.trickySounds)) {
      const sec = mkSec('guide.sounds');
      const grid = document.createElement('div');
      grid.className = 'guide-sounds-grid';
      for (const s of pg.trickySounds) {
        const row = document.createElement('div');
        row.className = 'guide-sound-row';
        const py = document.createElement('strong');
        py.className = 'guide-sound-key';
        py.textContent = s.py;
        const desc = document.createElement('span');
        desc.textContent = `${s.like} \u2014 ${s.ex}`;
        row.append(py, desc);
        grid.append(row);
      }
      sec.append(grid);
      frag.append(sec);
    }

    // 5. Worked Wave Patterns
    const wavesObj = STUDY.waves || {};
    const ruleWaves = (rules && rules.WAVES) || [];
    const waveEntries = ruleWaves.length
      ? ruleWaves.filter((rw) => wavesObj[rw.id] && rw.shiftIndex < 6).map((rw) => [rw.id, wavesObj[rw.id], rw])
      : Object.entries(wavesObj);
    // HSK 1 Grammar Track: one card per group (105 sentence waves would swamp the guide).
    const track = !PACK ? (window.HSK1_TRACK || {groups: [], words: []}) : {groups: [], words: []};
    track.groups.forEach((g, i) => {
      const k = CLASSIC_LEVELS + i;
      const words = track.words.filter((w) => w.group === g[0]).map((w) => w.hanzi).join(' · ');
      waveEntries.push(['hsk1-group-' + (i + 1), {titleEn: g[1] + ' (' + g[2] + ')', formulaEn: g[3], methodEn: g[4] + ' ' + words},
        {bayCode: levelCode(k), level: k}]);
    });
    if (waveEntries.length) {
      const sec = mkSec('guide.waves');
      const list = document.createElement('div');
      list.className = 'guide-wave-list';
      waveEntries.forEach(([wid, w, rw], i) => {
        const item = document.createElement('div');
        const k = rw && rw.level != null ? rw.level : rules.levelOfWave(ruleWaves.indexOf(rw));
        const active = S && (rw && rw.level != null ? rules.levelOfWave(S.waveIndex) === k : S.waveId === wid);
        item.className = 'guide-wave-card' + (active ? ' active' : '');
        item.dataset.waveId = wid;
        const title = document.createElement('div');
        title.className = 'guide-wave-title';
        const tag = `${rw && rw.level != null ? T('levels.level', {n: k + 1}) : `Wave ${i + 1}`}${rw && rw.bayCode ? ` \u00b7 ${rw.bayCode}` : ''}`;
        title.textContent = `${tag} \u00b7 ${w.titleEn} \u2014 ${w.formulaEn}`;
        const tip = document.createElement('div');
        tip.className = 'guide-wave-tip';
        tip.textContent = w.methodEn;
        item.append(title, tip);
        if (k >= 0) {
          const play = document.createElement('button');
          play.type = 'button';
          play.className = 'guide-wave-play';
          play.dataset.level = k;
          play.textContent = T('levels.play', {n: k + 1});
          play.setAttribute('aria-label', T('levels.play', {n: k + 1}) + ' · ' + levelCode(k) + ' · ' + levelTopic(k));
          play.addEventListener('click', () => playLevel(k));
          item.append(play);
        }
        list.append(item);
      });
      sec.append(list);
      frag.append(sec);
    }

    el.studyGuideBody.replaceChildren(frag);
  }

  function openStudyGuide() {
    if (!el.studyGuide || el.studyGuide.open) return;
    guideOpener = document.activeElement;
    renderStudyGuide(K.api.state());
    el.studyGuide.showModal();
    el.studyGuide.scrollTop = 0;
    el.closeStudyGuide?.focus({ preventScroll: true });
  }
  function closeStudyGuide() {
    if (el.studyGuide && el.studyGuide.open) el.studyGuide.close();
  }
  for (const button of document.querySelectorAll('[data-study-guide]')) {
    button.addEventListener('click', openStudyGuide);
  }
  if (el.closeStudyGuide) el.closeStudyGuide.addEventListener('click', closeStudyGuide);
  if (el.studyGuide) {
    el.studyGuide.addEventListener('close', () => {
      const target = (guideOpener && document.contains(guideOpener)) ? guideOpener : el.openStudyGuide;
      guideOpener = null;
      target?.focus?.({ preventScroll: true });
    });
    el.studyGuide.addEventListener('click', (e) => {
      if (e.target === el.studyGuide) closeStudyGuide();
    });
  }

  window.addEventListener('ga:run-state', () => {
    const state = document.documentElement.dataset.gaState;
    el.world.inert = state !== 'playing';
    $('hud').inert = state === 'ended' || state === 'paused';
    if (state === 'playing') {
      markImpact(el.world, nextOccurrence('start'));
      if (document.activeElement === document.body) {
        el.magnetRack.querySelector('button:enabled')?.focus({preventScroll: true});
      }
    } else if (state === 'ready') {
      sessionCounter++;
      const occ = nextOccurrence('retry');
      markImpact(el.world, occ);
      playCue('retry', 'ack', occ);
    } else if (state === 'ended') {
      el.endReset.focus({preventScroll: true});
    }
  });

  el.langToggle.addEventListener('click', () => window.GASetLocale(el.langToggle.dataset.gaLocaleSwitch));
  window.addEventListener('ga:locale', e => {
    T = e.detail.t;
    lang = T.lang;
    syncPinyinForLocale();
    render();
  });

  // Stage & Life witnesses
  window.__GA_ART_STAGE__ = () => {
    const S = K.api.state();
    const subjects = [];
    const toRect = (r) => ({ x: r.left, y: r.top, width: r.width, height: r.height });
    const addActor = (id, node) => {
      if (!node) return;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const rootPt = { x: r.left + r.width / 2, y: r.bottom };
      subjects.push({
        id,
        kind: 'actor',
        layer: node,
        bounds: toRect(r),
        face: { x: r.left + r.width * 0.2, y: r.top + r.height * 0.1, width: r.width * 0.6, height: r.height * 0.55 },
        root: rootPt,
        height: r.height,
        contact: { point: rootPt, surface: rootPt },
      });
    };
    addActor('lin', el.castLin);
    for (const c of S.commuters || []) {
      addActor(c.id, el.commuterLedge.querySelector(`[data-actor-id="${c.id}"]`));
    }
    const rail = el.railTrack.getBoundingClientRect();
    if (rail.width > 0 && rail.height > 0) {
      subjects.push({
        id: 'rail-track',
        kind: 'target',
        layer: el.railTrack,
        bounds: toRect(rail),
      });
    }
    return { scene: S.waveId || 'bay-03', subjects };
  };

  window.__GA_LIFE__ = () => {
    const S = K.api.state();
    const actors = [];
    const cw = el.world.clientWidth;
    const ch = el.world.clientHeight;
    if (getNow() >= poseResetAt) {
      for (const k of Object.keys(castPose)) castPose[k] = 'idle';
    }
    const linBox = actorBox('lin');
    if (linBox) {
      actors.push({
        id: 'lin',
        role: 'player',
        state: castPose.lin || 'idle',
        revision: castRevision.lin || 1,
        action: castAction.lin || lastSteppedActionId,
        x: linBox.x,
        y: linBox.y,
        height: linBox.height,
      });
    }
    for (const c of S.commuters || []) {
      const box = actorBox(c.id);
      if (!box) continue;
      actors.push({
        id: c.id,
        role: 'npc',
        state: castPose[c.id] || 'idle',
        revision: castRevision[c.id] || 1,
        action: castAction[c.id] || lastSteppedActionId,
        x: box.x,
        y: box.y,
        height: box.height,
      });
    }
    return {
      actors,
      depth: {
        mode: 'layered',
        origin: { x: cw * 0.18, y: ch * 0.42 },
        across: { x: cw * 0.82, y: ch * 0.42 },
        away: { x: cw * 0.50, y: ch * 0.18 },
        raised: { x: cw * 0.18, y: ch * 0.20 },
      },
    };
  };

  G.reset(initialSeed, {wave: defaultWave});
  setAudioEnabled(false, false);
  window.__GA__ = G;
  window.__GA_READY__ = true;
  document.querySelector('[data-ga-ui="start"]').disabled = false;
})();
