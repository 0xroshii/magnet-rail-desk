// Magnet Rail Desk (磁铁换乘台) — Full-bleed enamel canvas desk, live ensemble cast, silent-first foley & shared env runtime.
(async function () {
  const rules = window.GAME_RULES;
  const STUDY = window.STUDY_DATA || { tiles: {}, commuters: {}, waves: {}, faults: {}, pinyinGuide: {} };
  const ENV_MANIFEST = {
    id: 'mandarin-blueprint',
    version: '0.1.0',
    env: {
      version: 1,
      observationSpace: {
        type: 'object',
        required: ['waveIndex', 'cleared', 'quota', 'jams', 'brass', 'stagedCount', 'draftVerdict', 'staged', 'commuters', 'rack'],
        properties: {
          waveIndex: { type: 'integer', minimum: 0, maximum: 8 },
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
  const runtime = window.GACreateRuntime(
    ENV_MANIFEST,
    { id: ENV_MANIFEST.id, version: ENV_MANIFEST.version },
    (def) => (K = window.GAKernel(def)),
    rules,
  );

  let lastSteppedActionId = '';
  // Defer window.__GA__ publication until state, listeners, and witnesses are fully initialized
  const G = {
    ...runtime.api,
    step: (act) => {
      lastSteppedActionId = typeof act === 'string' ? act : ((act && act.id) || '');
      return runtime.api.step(act);
    },
    reset: (seed) => {
      lastSteppedActionId = '';
      runtime.reset(seed);
    },
    env: runtime,
    structureParameters: rules.structureParameters,
    setStructureParameter: rules.setStructureParameter,
  };

  const params = new URLSearchParams(location.search);
  const initialSeed = Number(params.get('seed')) || 7;

  const $ = (id) => document.getElementById(id);
  const el = {
    world: $('world'),
    stage: $('stage'),
    goal: $('goal'),
    valCleared: $('val-cleared'),
    valBrass: $('val-brass'),
    valJams: $('val-jams'),
    valEdits: $('val-edits'),
    meterJams: $('meter-jams'),
    warnJams: $('warn-jams'),
    shiftClock: $('shift-clock'),
    bayCode: $('bay-code'),
    linUnit: $('lin-unit'),
    castLin: $('cast-lin'),
    commuterLedge: $('commuter-ledge'),
    deskStamp: $('desk-stamp'),
    railTrack: $('rail-track'),
    slip: $('slip'),
    magnetRack: $('magnet-rack'),
    btnUndo: $('btn-undo'),
    btnWait: $('btn-wait'),
    btnDispatch: $('btn-dispatch'),
    prevUndo: $('prev-undo'),
    limUndo: $('lim-undo'),
    prevDispatch: $('prev-dispatch'),
    lifeBubbles: $('life-bubbles'),
    mute: $('mute'),
    muteLabel: $('mute-label'),
    langToggle: $('lang-toggle'),
    endPanel: $('end'),
    endSeal: $('end-seal'),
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
    feedbackRow: $('feedback-row'),
    sentenceBlueprint: $('sentence-blueprint'),
    bpFormula: $('bp-formula'),
    bpEnglish: $('bp-english'),
    bpTip: $('bp-tip'),
    speakSentence: $('speak-sentence'),
  };

  // Locale & Study Mode support
  const STUDY_STORAGE_KEY = 'mandarin-blueprint.study';
  let userToggledPinyin = false;
  let T = (k) => k;
  let lang = /^zh/i.test(params.get('lang') || '') ? 'zh-CN' : 'en';
  if (window.GAI18n) {
    T = await window.GAI18n;
    lang = T.lang || lang;
  }
  const isZh = () => /^zh/i.test(lang);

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

  // Tone-colored Pinyin & local zh-CN Speech helpers
  function getSyllableTone(syl) {
    const nfd = String(syl || '').normalize('NFD');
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
  let cachedLocalZhVoice = null;
  function pickLocalZhVoice() {
    if (!('speechSynthesis' in window)) return null;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return cachedLocalZhVoice;
      const exact = voices.find((v) => v.localService && /^zh[-_]?(CN|Hans)$/i.test(v.lang));
      const anyZh = voices.find((v) => v.localService && /^zh/i.test(v.lang));
      cachedLocalZhVoice = exact || anyZh || null;
      return cachedLocalZhVoice;
    } catch { return null; }
  }
  if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) {
    try { window.speechSynthesis.addEventListener('voiceschanged', pickLocalZhVoice); } catch {}
  }
  function speakHanzi(text) {
    if (!audioEnabled) return;
    const clean = String(text || '').trim();
    if (!clean || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') return;
    try {
      const voice = pickLocalZhVoice();
      if (!voice) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = voice.lang || 'zh-CN';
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
    el.mute.setAttribute('aria-pressed', String(audioEnabled));
    el.muteLabel.textContent = T(audioEnabled ? 'action.soundOn' : 'action.mute');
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
    if (el.speakSentence) {
      const lbl = audioEnabled ? T('action.speak') : `${T('action.speak')} (${T('action.mute')})`;
      el.speakSentence.setAttribute('aria-label', lbl);
      el.speakSentence.title = lbl;
    }
  }

  // Onboarding state (first action tile-0 -> confirmed -> next prompt tile-1)
  let firstConfirmed = false;

  // Live Cast & Animation state
  const CAST_SRC = {
    lin: 'assets/gen/cast-lin.png',
    nurse: 'assets/gen/cast-nurse.png',
    courier: 'assets/gen/cast-courier.png',
    student: 'assets/gen/cast-student.png',
  };
  let castRevision = { lin: 1 };
  let castPose = { lin: 'idle' };
  let castAction = { lin: '' };
  let poseResetAt = 0;
  let bubbleSeq = 0;
  let activeBubbles = [];
  let openingExchangeStage = 0;
  let openingStartTime = performance.now();
  let lastActionAnim = { at: -9999, kind: 'idle', color: '#F7B539', slotIdx: 0 };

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

  function setBubblesForState(S, evKind) {
    const list = [];
    const commuters = S.commuters || [];
    bubbleSeq += 1;
    list.push({
      id: `lin-${bubbleSeq}`,
      speaker: 'lin',
      recipient: commuters[0] ? commuters[0].id : '',
      kind: 'bark',
      exchange: '',
      portrait: CAST_SRC.lin,
      text: T(S.linLineKey || 'lin.start'),
    });
    if (commuters.length >= 2 && evKind === 'open') {
      bubbleSeq += 1;
      list.push({
        id: `ex1-${bubbleSeq}`,
        speaker: commuters[0].id,
        recipient: commuters[1].id,
        kind: 'exchange',
        exchange: 'ex-open',
        portrait: CAST_SRC[commuters[0].cast] || CAST_SRC.nurse,
        text: T('npc.ex1'),
      });
    } else if (commuters.length >= 2 && evKind === 'open-reply') {
      bubbleSeq += 1;
      list.push({
        id: `ex2-${bubbleSeq}`,
        speaker: commuters[1].id,
        recipient: commuters[0].id,
        kind: 'exchange',
        exchange: 'ex-open',
        portrait: CAST_SRC[commuters[1].cast] || CAST_SRC.courier,
        text: T('npc.ex2'),
      });
    } else if (commuters.length >= 1) {
      bubbleSeq += 1;
      const c0 = commuters[0];
      const txt = evKind === 'clear' ? T('npc.thanks') : T('npc.react');
      list.push({
        id: `npc-${bubbleSeq}`,
        speaker: c0.id,
        recipient: commuters[1] ? commuters[1].id : 'lin',
        kind: 'bark',
        exchange: '',
        portrait: CAST_SRC[c0.cast] || CAST_SRC.nurse,
        text: txt,
      });
    }
    activeBubbles = list;
    renderLifeBubbles();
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

  function renderLifeBubbles() {
    el.lifeBubbles.replaceChildren();
    const worldW = el.world.clientWidth || window.innerWidth || 1280;
    for (const b of activeBubbles) {
      const box = actorBox(b.speaker);
      if (!box) continue;
      const div = document.createElement('div');
      div.className = 'life-bubble';
      div.dataset.gaLifeSpeech = b.id;
      div.dataset.speaker = b.speaker;
      if (b.recipient) div.dataset.recipient = b.recipient;
      div.dataset.kind = b.kind;
      if (b.exchange) div.dataset.exchange = b.exchange;
      const img = document.createElement('img');
      img.src = b.portrait;
      img.alt = '';
      const span = document.createElement('span');
      span.dataset.gaLifeLine = '';
      span.textContent = b.text;
      div.append(img, span);
      // Keep bubbles clear of screen edges and neighbor names while preserving exact --tail anchor
      const margin = 64;
      let bx = Math.round(box.x);
      if (b.speaker === 'lin') bx = Math.max(bx, margin);
      else bx = Math.min(worldW - margin, Math.max(bx, worldW * 0.48));
      const tailPx = Math.round(box.x - bx);
      div.style.left = `${bx}px`;
      div.style.top = `${Math.round(box.y - 10)}px`;
      div.style.setProperty('--tail', `${tailPx}px`);
      el.lifeBubbles.append(div);
    }
  }

  function formatDeltaPreview(container, pred) {
    container.replaceChildren();
    container.dataset.gaImpact = pred.impact || 'low';
    const parts = [];
    if (pred.cleared) parts.push(['cleared', pred.cleared, `${pred.cleared > 0 ? '+' : ''}${pred.cleared}`]);
    if (pred.jams) parts.push(['jams', pred.jams, `+${pred.jams}`]);
    if (pred.brass) parts.push(['brass', pred.brass, `${pred.brass > 0 ? '+' : ''}${pred.brass}`]);
    if (pred.editsLeft) parts.push(['editsLeft', pred.editsLeft, `${pred.editsLeft > 0 ? '+' : ''}${pred.editsLeft}`]);
    if (!parts.length) {
      const s = document.createElement('span');
      s.dataset.gaDelta = 'editsLeft';
      s.dataset.gaValue = '0';
      s.textContent = '0';
      container.append(s);
      return;
    }
    for (const [key, val, txt] of parts) {
      const s = document.createElement('span');
      s.dataset.gaDelta = key;
      s.dataset.gaValue = String(val);
      s.textContent = txt;
      container.append(s);
    }
  }

  // Canvas full-bleed world renderer (pre-rendered static enamel desk + lightweight 60fps dynamic layer)
  const backdropImg = new Image();
  let backdropReady = false;
  backdropImg.onload = () => { backdropReady = true; rebuildOffscreen(); };
  backdropImg.src = 'assets/gen/backdrop.png';

  const ctx = el.stage.getContext('2d', { alpha: false });
  const offscreen = document.createElement('canvas');
  const offCtx = offscreen.getContext('2d', { alpha: false });
  let cw = 1280, ch = 720, dpr = 1;
  const drops = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 0.037 + 0.02) % 1,
    y: (i * 0.19) % 1,
    len: 14 + (i % 4) * 7,
    spd: 0.22 + (i % 5) * 0.05,
  }));

  function rebuildOffscreen() {
    offscreen.width = cw * dpr;
    offscreen.height = ch * dpr;
    offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const boothH = Math.round(ch * 0.44);
    // Sky & upper transfer booth backdrop
    const sky = offCtx.createLinearGradient(0, 0, 0, boothH);
    sky.addColorStop(0, '#091522');
    sky.addColorStop(1, '#163149');
    offCtx.fillStyle = sky;
    offCtx.fillRect(0, 0, cw, boothH);

    if (backdropReady) {
      offCtx.save();
      offCtx.globalAlpha = 0.62;
      const scale = Math.max(cw / backdropImg.width, boothH / backdropImg.height);
      const dw = backdropImg.width * scale;
      const dh = backdropImg.height * scale;
      offCtx.drawImage(backdropImg, (cw - dw) / 2, (boothH - dh) / 2, dw, dh);
      offCtx.restore();
    }

    // Booth window mullions
    offCtx.strokeStyle = 'rgba(215, 170, 95, 0.32)';
    offCtx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      const x = Math.round((cw / 4) * i);
      offCtx.beginPath();
      offCtx.moveTo(x, 48);
      offCtx.lineTo(x, boothH);
      offCtx.stroke();
    }

    // Brushed Brass Sill dividing booth and desk
    const sill = offCtx.createLinearGradient(0, boothH - 6, 0, boothH + 8);
    sill.addColorStop(0, '#8A6326');
    sill.addColorStop(0.5, '#E4BC75');
    sill.addColorStop(1, '#5D4015');
    offCtx.fillStyle = sill;
    offCtx.fillRect(0, boothH - 6, cw, 12);

    // Lower Vitreous-Enamel Transfer Desk Plate
    const desk = offCtx.createLinearGradient(0, boothH + 6, 0, ch);
    desk.addColorStop(0, '#10253A');
    desk.addColorStop(0.55, '#17324B');
    desk.addColorStop(1, '#0C1D2E');
    offCtx.fillStyle = desk;
    offCtx.fillRect(0, boothH + 6, cw, ch - boothH - 6);

    // Subtle enamel grid & recessed rail groove
    const railY = Math.round(boothH + (ch - boothH) * 0.14);
    offCtx.fillStyle = '#091522';
    offCtx.fillRect(24, railY - 4, cw - 48, 76);
    offCtx.strokeStyle = '#D7AA5F';
    offCtx.lineWidth = 2;
    offCtx.strokeRect(24, railY - 4, cw - 48, 76);

    // Brass corner rivets
    const rivets = [[16, boothH + 18], [cw - 16, boothH + 18], [16, ch - 16], [cw - 16, ch - 16]];
    offCtx.fillStyle = '#D7AA5F';
    for (const [rx, ry] of rivets) {
      offCtx.beginPath();
      offCtx.arc(rx, ry, 5, 0, Math.PI * 2);
      offCtx.fill();
    }
  }

  let stageFullDrawn = false;
  let actionBandDirty = false;
  let reducedDirty = true;

  function resizeCanvas() {
    cw = Math.max(320, el.world.clientWidth || window.innerWidth);
    ch = Math.max(320, el.world.clientHeight || window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    el.stage.width = Math.round(cw * dpr);
    el.stage.height = Math.round(ch * dpr);
    rebuildOffscreen();
    stageFullDrawn = false;
    reducedDirty = true;
    renderLifeBubbles();
  }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function blitStrip(y0, h0) {
    const y = Math.max(0, Math.floor(y0));
    const h = Math.min(ch - y, Math.ceil(h0));
    if (h <= 0) return;
    const sy = Math.round(y * dpr);
    const sh = Math.min(offscreen.height - sy, Math.round(h * dpr));
    if (sh <= 0) return;
    ctx.drawImage(offscreen, 0, sy, offscreen.width, sh, 0, y, cw, sh / dpr);
  }

  function drawDynamic(now) {
    const reduced = motionQuery.matches;
    if (reduced && stageFullDrawn && !reducedDirty) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const boothH = Math.round(ch * 0.44);
    const dt = now - lastActionAnim.at;
    const railY = Math.round(boothH + (ch - boothH) * 0.14) + 34;
    if (!stageFullDrawn || reduced) {
      ctx.drawImage(offscreen, 0, 0, cw, ch);
      stageFullDrawn = true;
      reducedDirty = false;
    } else {
      blitStrip(40, boothH - 40);
      if ((dt >= 0 && dt <= 520) || actionBandDirty) {
        blitStrip(railY - 175, 350);
        actionBandDirty = (dt >= 0 && dt <= 520);
      }
    }

    if (!reduced) {
      const elapsed = Math.max(0, now - openingStartTime);
      // 1. Passing illuminated metro train behind rain glass (glides in smoothly from left)
      const trainW = Math.round(cw * 0.28);
      const trainElapsed = Math.max(0, elapsed - 950);
      const cycle = ((trainElapsed * 0.18) % (cw + trainW)) - trainW;
      const ty = Math.round(boothH * 0.48);
      if (trainElapsed > 0) {
        ctx.fillStyle = 'rgba(247, 181, 57, 0.22)';
        ctx.fillRect(cycle, ty, trainW, 18);
        ctx.fillStyle = 'rgba(255, 244, 217, 0.48)';
        for (let w = 14; w < trainW - 18; w += 38) {
          ctx.fillRect(cycle + w, ty + 3, 20, 10);
        }
      }

      // 2. Sweeping brass analog station clock in booth top-left
      const cx = Math.min(cw - 44, 44);
      const cy = 84;
      ctx.strokeStyle = '#D7AA5F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
      const ang = (elapsed * 0.004) % (Math.PI * 2);
      ctx.strokeStyle = '#F7B539';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14);
      ctx.stroke();

      // 3. Animated rain streaks across booth glass
      ctx.strokeStyle = 'rgba(255, 244, 217, 0.24)';
      ctx.lineWidth = 1.5;
      for (const d of drops) {
        const y = ((d.y + elapsed * 0.00045 * d.spd) % 1) * (boothH - 52) + 48;
        const x = d.x * cw;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + d.len);
        ctx.stroke();
      }
    }

    // 4. Action-driven magnetic snap & rail pulse (evolves 0..450ms normally, static persistent cue in reduced-motion)
    const targetX = Math.round(cw * (0.44 + lastActionAnim.slotIdx * 0.14));
    if (reduced) {
      if (lastActionAnim.at > 0) {
        ctx.strokeStyle = lastActionAnim.color;
        ctx.lineWidth = 4;
        ctx.strokeRect(28, railY - 34, cw - 56, 68);
      }
    } else if (dt >= 0 && dt <= 480) {
      const p = dt / 480;
      const rad = 18 + p * 74;
      ctx.save();
      ctx.globalAlpha = Math.max(0.12, 1 - p);
      ctx.strokeStyle = lastActionAnim.color;
      ctx.lineWidth = 3 * (1 - p * 0.4);
      ctx.beginPath();
      ctx.arc(targetX, railY, rad, 0, Math.PI * 2);
      ctx.stroke();
      // Travelling magnetic rail bar sweep
      const sweepX = 28 + p * (cw - 120);
      ctx.fillStyle = lastActionAnim.color;
      ctx.fillRect(sweepX, railY - 34, 52, 5);
      ctx.fillRect(sweepX, railY + 26, 84, 8);
      ctx.restore();
    }
  }

  function triggerActionAnim(kind, slotIdx = 0) {
    const color = kind === 'clear' || kind === 'peak' ? '#00C896'
      : kind === 'fault' || kind === 'jam' ? '#E04B35'
      : '#F7B539';
    lastActionAnim = { at: getNow(), kind, color, slotIdx };
    actionBandDirty = true;
    reducedDirty = true;
  }

  function render() {
    const S = K.api.state();
    const st = K.api.status();
    const legal = K.api.legalActions();
    const byId = new Map(legal.map((a) => [a.id, a]));
    const activeEl = document.activeElement;
    const restoreActionFocus = activeEl && el.world.contains(activeEl) && activeEl.dataset?.gaAction ? activeEl.dataset.gaAction : null;

    // Single locale toggle button targets the other declared locale
    if (el.langToggle) {
      el.langToggle.dataset.gaLocaleSwitch = isZh() ? 'en' : 'zh-CN';
      el.langToggle.textContent = isZh() ? 'EN' : '中文';
    }

    // Meters & HUD
    el.valCleared.textContent = `${S.cleared}/${S.quota}`;
    el.valBrass.textContent = `${S.brass}/${S.maxBrass}`;
    const jamLevel = S.jams >= S.maxJams - 1 ? 'danger' : (S.jams >= 1 ? 'caution' : 'ok');
    el.valJams.textContent = `${S.jams}/${S.maxJams}`;
    el.valEdits.textContent = `${S.editsLeft}/6`;
    el.meterJams.dataset.gaLevel = jamLevel;
    el.meterJams.dataset.danger = String(jamLevel === 'danger');
    el.meterJams.classList.toggle('danger', jamLevel === 'danger');
    el.meterJams.classList.toggle('caution', jamLevel === 'caution');
    if (el.warnJams) el.warnJams.hidden = (jamLevel === 'ok');
    el.meterJams.dataset.gaMax = String(S.maxJams);
    el.meterJams.dataset.gaThreshold = String(S.maxJams);
    el.meterJams.dataset.gaFail = 'above';
    el.shiftClock.textContent = S.shiftTime || '06:00';
    el.bayCode.textContent = S.bayCode || 'CH 3';

    // Goal cue updates after first action is confirmed
    el.goal.textContent = firstConfirmed ? T('goal.next') : T('goal.default');

    // Lin mood
    el.linUnit.dataset.mood = S.linMood || 'watch';

    // Commuters on ledge
    el.commuterLedge.replaceChildren();
    for (const c of S.commuters || []) {
      const card = document.createElement('div');
      card.className = 'commuter-card' + (c.patience <= 1 ? ' urgent' : '');
      const img = document.createElement('img');
      img.className = 'cast-portrait';
      img.src = CAST_SRC[c.cast] || CAST_SRC.nurse;
      img.alt = isZh() ? c.nameZh : c.nameEn;
      img.dataset.actorId = c.id;
      const info = document.createElement('div');
      info.className = 'commuter-info';
      const name = document.createElement('span');
      name.className = 'commuter-name';
      name.textContent = isZh() ? c.nameZh : c.nameEn;
      const chip = document.createElement('span');
      chip.className = 'commuter-chip';
      chip.textContent = c.chip;
      const cStudy = STUDY.commuters?.[c.id];
      const cPy = document.createElement('span');
      cPy.className = 'commuter-pinyin tile-pinyin';
      if (cStudy?.chipPySegs) renderTonePinyin(cPy, cStudy.chipPySegs);
      const cGloss = document.createElement('span');
      cGloss.className = 'commuter-gloss';
      cGloss.textContent = cStudy?.chipEn || '';
      const dots = document.createElement('div');
      dots.className = 'patience-dots';
      for (let i = 0; i < c.maxPatience; i++) {
        const d = document.createElement('span');
        d.className = 'p-dot' + (i < c.patience ? (c.patience <= 1 ? ' crit' : ' on') : '');
        dots.append(d);
      }
      info.append(name, chip);
      if (cStudy?.chipPySegs) info.append(cPy);
      if (cStudy?.chipEn) info.append(cGloss);
      info.append(dots);
      card.append(img, info);
      el.commuterLedge.append(card);
    }

    // Rail Track: locked prefix + open/filled sockets
    el.railTrack.replaceChildren();
    for (const p of S.railPrefix || []) {
      const tStudy = STUDY.tiles?.[p.id];
      const box = document.createElement('div');
      box.className = 'rail-prefix-tile';
      if (tStudy?.soundTip) box.title = tStudy.soundTip;
      const h = document.createElement('span');
      h.className = 'tile-hanzi';
      h.textContent = p.hanzi;
      const py = document.createElement('span');
      py.className = 'tile-pinyin';
      renderTonePinyin(py, tStudy?.pySegs || p.pinyin);
      box.append(h, py);
      if (tStudy?.en) {
        const gl = document.createElement('span');
        gl.className = 'tile-gloss';
        gl.textContent = tStudy.en;
        box.append(gl);
      }
      el.railTrack.append(box);
    }

    const stagedCount = (S.staged || []).filter(Boolean).length;
    const openEmpty = (S.openSlots || []).length - stagedCount;
    (S.openSlots || []).forEach((slotDef, idx) => {
      const tid = S.staged[idx];
      const tile = tid ? S.rack.find((t) => t.id === tid) : null;
      const liftAct = byId.get(`lift-${idx}`);
      if (tile && liftAct) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rail-slot filled' + (S.preview?.verdict === 'fault' ? ' fault' : '');
        btn.dataset.gaAction = `lift-${idx}`;
        const tStudy = STUDY.tiles?.[tile.id];
        if (tStudy?.soundTip) btn.title = tStudy.soundTip;
        const h = document.createElement('span');
        h.className = 'tile-hanzi';
        h.textContent = tile.hanzi;
        const py = document.createElement('span');
        py.className = 'tile-pinyin';
        renderTonePinyin(py, tStudy?.pySegs || tile.pinyin);
        const prev = document.createElement('span');
        prev.className = 'tile-preview';
        prev.dataset.gaPreview = '';
        formatDeltaPreview(prev, rules.predictDeltas(S, liftAct));
        const badges = document.createElement('span');
        badges.className = 'tile-badges';
        badges.append(prev);
        if (stagedCount === 1 || S.editsLeft === 1) {
          const lim = document.createElement('span');
          lim.className = 'tile-limit';
          const ratio = stagedCount === 1 ? '1/2' : '1/6';
          lim.dataset.gaLimit = ratio;
          lim.textContent = ratio;
          badges.append(lim);
        }
        btn.append(h, py);
        if (tStudy?.en) {
          const gl = document.createElement('span');
          gl.className = 'tile-gloss';
          gl.textContent = tStudy.en;
          btn.append(gl);
        }
        btn.append(badges);
        bindInstantAction(btn, liftAct.id, idx);
        el.railTrack.append(btn);
      } else {
        const div = document.createElement('div');
        div.className = 'rail-slot';
        const role = document.createElement('span');
        role.className = 'slot-role';
        role.textContent = isZh() ? slotDef.labelZh : slotDef.labelEn;
        div.append(role);
        el.railTrack.append(div);
      }
    });

    // Preview slip & first-action confirmation
    const pv = S.preview || { verdict: 'empty', en: '', zh: '' };
    el.slip.dataset.verdict = pv.verdict;
    if (S.events?.[0]?.kind === 'wait') {
      el.slip.textContent = isZh() ? `已等待 · 第${S.round || 0}回合` : `Waited · Turn ${S.round || 0}`;
      if (firstConfirmed) el.slip.setAttribute('data-ga-confirmed', 'tile-0');
    } else if (firstConfirmed && S.waveIndex === 0 && S.staged[0] === 'ba' && !S.staged[1]) {
      el.slip.textContent = T('first.confirmed');
      el.slip.setAttribute('data-ga-confirmed', 'tile-0');
    } else {
      el.slip.textContent = isZh() ? pv.zh : pv.en;
      if (firstConfirmed) el.slip.setAttribute('data-ga-confirmed', 'tile-0');
      else el.slip.removeAttribute('data-ga-confirmed');
    }

    // Live Sentence Blueprint bar (Study Mode)
    if (el.sentenceBlueprint) {
      const wStudy = STUDY.waves?.[S.waveId];
      if (el.bpFormula) el.bpFormula.textContent = wStudy?.formulaEn || '';
      const hanziParts = [];
      const glossParts = [];
      for (const p of S.railPrefix || []) {
        hanziParts.push(p.hanzi);
        glossParts.push(STUDY.tiles?.[p.id]?.en || p.hanzi);
      }
      (S.openSlots || []).forEach((slotDef, idx) => {
        const tid = S.staged?.[idx];
        const tile = tid ? (S.rack || []).find((t) => t.id === tid) : null;
        if (tile) {
          hanziParts.push(tile.hanzi);
          glossParts.push(STUDY.tiles?.[tile.id]?.en || tile.hanzi);
        } else {
          glossParts.push(`[${slotDef.labelEn}]`);
        }
      });
      const fullHanzi = hanziParts.join('');
      let naturalEn = null;
      if (pv.verdict === 'clear' && pv.matchedIds?.length) {
        const matchedId = pv.matchedIds[0];
        naturalEn = STUDY.commuters?.[matchedId]?.fullEn || null;
      } else if ((S.staged || []).every(Boolean) && (S.staged || []).length === (S.openSlots || []).length) {
        const found = (S.commuters || []).find((c) => Array.isArray(c.match) && c.match.length === S.staged.length && c.match.every((id, i) => id === S.staged[i]));
        if (found) naturalEn = STUDY.commuters?.[found.id]?.fullEn || null;
      }
      if (el.bpEnglish) {
        el.bpEnglish.textContent = naturalEn ? `\u201c${naturalEn}\u201d` : glossParts.join(' \u00b7 ');
        el.bpEnglish.dataset.matched = naturalEn ? '1' : '0';
      }
      if (el.bpTip) {
        const faultTip = (pv.verdict === 'fault' && pv.faultCode && STUDY.faults?.[pv.faultCode]?.enStudy) || '';
        el.bpTip.textContent = faultTip || wStudy?.methodEn || '';
        el.bpTip.dataset.kind = faultTip ? 'fault' : 'method';
      }
      if (el.speakSentence) {
        el.speakSentence.dataset.hanzi = fullHanzi;
        const lbl = audioEnabled ? T('action.speak') : `${T('action.speak')} (${T('action.mute')})`;
        el.speakSentence.setAttribute('aria-label', lbl);
        el.speakSentence.title = lbl;
      }
    }

    // Porcelain Magnet Rack (5 tiles: tile-0 .. tile-4)
    el.magnetRack.replaceChildren();
    (S.rack || []).forEach((tile, idx) => {
      const actId = `tile-${idx}`;
      const act = byId.get(actId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'magnet-tile' + (tile.brass ? ' brass-tile' : '');
      btn.dataset.gaAction = actId;
      btn.disabled = !act;
      // First-action prompt & next-action prompt
      if (!firstConfirmed && actId === 'tile-0' && S.waveIndex === 0 && act) {
        btn.setAttribute('data-ga-prompt', 'tile-0');
      } else if (firstConfirmed && actId === 'tile-1' && S.waveIndex === 0 && act) {
        btn.setAttribute('data-ga-prompt', 'tile-1');
      }
      const tStudy = STUDY.tiles?.[tile.id];
      if (tStudy?.soundTip) btn.title = tStudy.soundTip;
      const h = document.createElement('span');
      h.className = 'tile-hanzi';
      h.textContent = tile.hanzi;
      const py = document.createElement('span');
      py.className = 'tile-pinyin';
      renderTonePinyin(py, tStudy?.pySegs || tile.pinyin);
      btn.append(h, py);
      if (tStudy?.en) {
        const gl = document.createElement('span');
        gl.className = 'tile-gloss';
        gl.textContent = tStudy.en;
        btn.append(gl);
      }
      if (act) {
        const prev = document.createElement('span');
        prev.className = 'tile-preview';
        prev.dataset.gaPreview = '';
        formatDeltaPreview(prev, rules.predictDeltas(S, act));
        const badges = document.createElement('span');
        badges.className = 'tile-badges';
        badges.append(prev);
        if (openEmpty === 1 || S.editsLeft === 1) {
          const lim = document.createElement('span');
          lim.className = 'tile-limit';
          const ratio = openEmpty === 1 ? '1/2' : '1/6';
          lim.dataset.gaLimit = ratio;
          lim.textContent = ratio;
          badges.append(lim);
        }
        btn.append(badges);
      }
      bindInstantAction(btn, actId, idx % 2);
      el.magnetRack.append(btn);
    });

    // Controls: Undo, Wait (idle), Dispatch
    const undoAct = byId.get('undo');
    el.btnUndo.disabled = !undoAct;
    if (undoAct) formatDeltaPreview(el.prevUndo, rules.predictDeltas(S, undoAct));
    else el.prevUndo.replaceChildren();
    if (el.limUndo) el.limUndo.hidden = !undoAct;

    el.btnWait.disabled = !byId.has('wait');

    const dispAct = byId.get('dispatch');
    el.btnDispatch.disabled = !dispAct;
    el.btnDispatch.classList.toggle('fault', pv.verdict === 'fault' || pv.verdict === 'misread');
    if (dispAct) formatDeltaPreview(el.prevDispatch, rules.predictDeltas(S, dispAct));
    else el.prevDispatch.replaceChildren();

    // Pause chapter summary
    if (el.pauseChapters) {
      const chs = (S.chaptersCleared || []).sort((a, b) => a - b);
      el.pauseChapters.textContent = chs.length
        ? (isZh() ? `已通关章节：${chs.join(', ')}` : `Cleared chapters: ${chs.join(', ')}`)
        : (isZh() ? '覆盖全部 18 课实用汉语语法' : 'Covers all 18 Conversational Chinese chapters');
    }

    // End panel
    const ended = st !== 'playing';
    el.world.dataset.ended = String(ended);
    el.endPanel.hidden = !ended;
    if (ended) {
      el.endSeal.textContent = st === 'won' ? '★ 18 CH' : '✕ JAM';
      el.endTitle.textContent = T(st === 'won' ? 'end.won.title' : 'end.lost.title');
      el.endSub.textContent = T(st === 'won' ? 'end.won.sub' : 'end.lost.sub');
      el.endStats.textContent = `${S.cleared}/${S.quota} · ${S.score}`;
      if (el.endCause) {
        if (st === 'lost') {
          el.endCause.hidden = false;
          el.endCause.textContent = isZh()
            ? `卡轨 ${S.jams}/${S.maxJams} — 轨道卡死`
            : `Jams ${S.jams}/${S.maxJams} — Rail jammed`;
        } else {
          el.endCause.hidden = true;
          el.endCause.textContent = '';
        }
      }
    } else if (el.endCause) {
      el.endCause.hidden = true;
    }

    // Preserve keyboard focus when DOM buttons are rebuilt or end panel opens
    if (restoreActionFocus && !ended) {
      const same = document.querySelector(`[data-ga-action="${restoreActionFocus}"]:not(:disabled)`);
      const fallback = document.querySelector('#magnet-rack [data-ga-action]:not(:disabled)')
        || document.querySelector('#btn-dispatch:not(:disabled)')
        || document.querySelector('[data-ga-action]:not(:disabled):not([data-ga-action="wait"])')
        || document.querySelector('[data-ga-action]:not(:disabled)');
      (same || fallback)?.focus({ preventScroll: true });
    } else if (restoreActionFocus && ended) {
      if (el.endReset) {
        el.endReset.hidden = false;
        el.endReset.focus({ preventScroll: true });
        queueMicrotask(() => {
          if (K.api.status() !== 'playing') {
            el.endReset.hidden = false;
            el.endReset.focus({ preventScroll: true });
          }
        });
      }
    }

    renderLifeBubbles();
  }

  function handleAction(actionId, slotIdx = 0) {
    const gaState = document.documentElement.dataset.gaState;
    if (gaState === 'ready' || gaState === 'paused') return;
    const readyEl = $('ready-modal');
    const menuEl = $('menu');
    const guideEl = $('study-guide');
    if ((readyEl && !readyEl.hidden) || (menuEl && !menuEl.hidden) || (guideEl && guideEl.open)) return;
    if (K.api.status() !== 'playing') return;
    const beforeSt = K.api.status();
    lastSteppedActionId = actionId;
    const ok = K.api.step(actionId);
    if (!ok) return;
    const S = K.api.state();
    const afterSt = K.api.status();
    if (actionId === 'tile-0') firstConfirmed = true;

    const ev = S.events?.[0]?.kind || actionId;
    if (afterSt === 'won') {
      triggerActionAnim('peak', slotIdx);
      const occ = nextOccurrence('win');
      markImpact(el.endPanel, occ);
      playCue('peak', 'win', occ);
    } else if (afterSt === 'lost') {
      triggerActionAnim('fault', slotIdx);
      const occ = nextOccurrence('loss');
      markImpact(el.endPanel, occ);
      playCue('jammed', 'loss', occ);
    } else if (ev === 'clear') {
      triggerActionAnim('clear', slotIdx);
      const occ = nextOccurrence('clear');
      markImpact(el.slip, occ);
      playCue('clear', 'contact', occ);
    } else if (ev === 'fault' || ev === 'expire') {
      triggerActionAnim('fault', slotIdx);
      const occ = nextOccurrence('fault');
      markImpact(el.slip, occ);
      playCue('jam', 'mistake', occ);
    } else if (beforeSt === 'playing') {
      triggerActionAnim('stage', slotIdx);
      const occ = nextOccurrence('seat');
      markImpact(el.slip, occ);
      playCue('seat', 'contact', occ);
    }
  }

  // Kernel change hook (handles both user clicks AND programmatic G.step / G.reset / G.restore!)
  K.on((ev) => {
    const S = K.api.state();
    if (!S) return;
    const st = K.api.status();
    if (ev === 'reset') {
      firstConfirmed = false;
      openingExchangeStage = 0;
      openingStartTime = getNow();
      castRevision = { lin: 1 };
      castPose = { lin: 'idle' };
      castAction = { lin: '' };
      for (const c of S.commuters || []) {
        castRevision[c.id] = 1;
        castPose[c.id] = 'idle';
        castAction[c.id] = '';
      }
      lastActionAnim = { at: -9999, kind: 'idle', color: '#F7B539', slotIdx: 0 };
      render();
      setBubblesForState(S, 'open');
      return;
    }
    if (ev === 'restore') {
      render();
      return;
    }
    const kind = st !== 'playing' ? st : (S.events?.[0]?.kind || 'stage');
    if (S.staged[0] === 'ba' && S.waveIndex === 0) firstConfirmed = true;
    bumpCast(S, kind);
    triggerActionAnim(kind, 0);
    render();
    setBubblesForState(S, kind);
  });

  function bindInstantAction(btn, actionId, slotIdx) {
    btn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (btn.disabled) return;
      btn._pdAt = performance.now();
      handleAction(actionId, slotIdx);
    });
    btn.addEventListener('click', (e) => {
      if (e.detail > 0 && performance.now() - (btn._pdAt || 0) < 500) return;
      handleAction(actionId, slotIdx);
    });
  }

  // Wire UI buttons
  bindInstantAction(el.btnUndo, 'undo', 0);
  bindInstantAction(el.btnWait, 'wait', 0);
  bindInstantAction(el.btnDispatch, 'dispatch', 1);
  el.mute.addEventListener('click', () => setAudioEnabled(!audioEnabled, true));
  if (el.toggleSound) el.toggleSound.addEventListener('change', () => setAudioEnabled(el.toggleSound.checked, true));
  if (el.studyToggle) {
    el.studyToggle.addEventListener('click', () => setStudyEnabled(!studyEnabled, true));
  }
  if (el.toggleStudy) {
    el.toggleStudy.addEventListener('change', () => setStudyEnabled(el.toggleStudy.checked, true));
  }
  if (el.togglePinyin) {
    el.togglePinyin.addEventListener('change', () => {
      if (studyEnabled) return;
      userToggledPinyin = true;
      savedPinyinPref = el.togglePinyin.checked;
      document.body.classList.toggle('hide-pinyin', !savedPinyinPref);
    });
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
        playBtn.textContent = '\ud83d\udd0a';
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
    const waveEntries = Object.entries(wavesObj);
    if (waveEntries.length) {
      const sec = mkSec('guide.waves');
      const list = document.createElement('div');
      list.className = 'guide-wave-list';
      for (const [wid, w] of waveEntries) {
        const item = document.createElement('div');
        item.className = 'guide-wave-card' + (S && S.waveId === wid ? ' active' : '');
        const title = document.createElement('div');
        title.className = 'guide-wave-title';
        title.textContent = `${w.titleEn} \u2014 ${w.formulaEn}`;
        const tip = document.createElement('div');
        tip.className = 'guide-wave-tip';
        tip.textContent = w.methodEn;
        item.append(title, tip);
        list.append(item);
      }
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
    el.closeStudyGuide?.focus({ preventScroll: true });
  }
  function closeStudyGuide() {
    if (el.studyGuide && el.studyGuide.open) el.studyGuide.close();
  }
  if (el.openStudyGuide) el.openStudyGuide.addEventListener('click', openStudyGuide);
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

  // Audio occurrence markers on Start and Retry transitions + keyboard focus handoff
  let prevGaState = document.documentElement.dataset.gaState || 'ready';
  window.addEventListener('ga:run-state', () => {
    const st = document.documentElement.dataset.gaState;
    if (st === 'playing') {
      const occ = nextOccurrence('start');
      markImpact(el.world, occ);
      if (prevGaState === 'ready') {
        const firstAct = document.querySelector('[data-ga-action]:not(:disabled):not([data-ga-action="wait"])');
        firstAct?.focus({ preventScroll: true });
      }
    } else if (st === 'ready') {
      sessionCounter += 1;
      const occ = nextOccurrence('retry');
      markImpact(el.world, occ);
      playCue('retry', 'ack', occ);
    }
    prevGaState = st;
  });

  // In-game locale switching
  if (el.langToggle) {
    el.langToggle.addEventListener('click', async () => {
      const target = el.langToggle.dataset.gaLocaleSwitch;
      if (window.GASetLocale && target) {
        T = await window.GASetLocale(target);
        lang = T.lang || target;
        document.documentElement.lang = lang;
        syncPinyinForLocale();
        render();
        setBubblesForState(K.api.state(), 'open');
      }
    });
  }
  window.addEventListener('ga:locale', (e) => {
    if (e.detail?.t) {
      T = e.detail.t;
      lang = e.detail.lang || lang;
      syncPinyinForLocale();
      render();
      if (el.studyGuide?.open) renderStudyGuide(K.api.state());
      setBubblesForState(K.api.state(), 'open');
    }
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

  function tick(now) {
    const t = getNow();
    if (poseResetAt && t >= poseResetAt) {
      poseResetAt = 0;
      castPose.lin = 'idle';
      for (const k of Object.keys(castPose)) castPose[k] = 'idle';
    }
    if (!motionQuery.matches && openingExchangeStage === 0 && t - openingStartTime >= 800) {
      openingExchangeStage = 1;
      setBubblesForState(K.api.state(), 'open-reply');
    }
    drawDynamic(t);
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resizeCanvas);
  G.reset(initialSeed);
  resizeCanvas();
  setAudioEnabled(false, false);
  window.__GA__ = G;
  window.__GA_READY__ = true;
  requestAnimationFrame(tick);
})();
