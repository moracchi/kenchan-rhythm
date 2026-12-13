/**
 * けんちゃんミュージック — Main Game Controller
 * Handles multi-touch (iPad/Smartphone) + keyboard input, precision timing judgments,
 * hold notes, AUTO watch mode, scoring/ranks, persistence, and UI state transitions.
 */
(function () {
  'use strict';

  const STORAGE_SETTINGS_KEY = 'kenchan_music_settings_v1';
  const STORAGE_RECORDS_KEY = 'kenchan_music_records_v1';

  // Timing windows in seconds (generous & rewarding for touchscreens while strongly rewarding accuracy)
  const WIN_PERFECT = 0.055;
  const WIN_GREAT   = 0.108;
  const WIN_GOOD    = 0.158;
  const WIN_MISS    = 0.180;
  const LEAD_IN_SEC = 1.85;

  const KEY_TO_LANE = {
    KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3,
    ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3
  };

  // DOM References
  const dom = {
    stageCanvas: document.getElementById('stageCanvas'),
    jacketCanvas: document.getElementById('jacketCanvas'),
    progressBarWrap: document.getElementById('progressBarWrap'),
    progressBarFill: document.getElementById('progressBarFill'),

    hud: document.getElementById('hud'),
    pauseBtn: document.getElementById('pauseBtn'),
    hudDiffBadge: document.getElementById('hudDiffBadge'),
    hudAutoBadge: document.getElementById('hudAutoBadge'),
    hudFeverBadge: document.getElementById('hudFeverBadge'),
    hudScore: document.getElementById('hudScore'),
    hudAcc: document.getElementById('hudAcc'),
    hudTime: document.getElementById('hudTime'),
    sectionBanner: document.getElementById('sectionBanner'),
    comboDisplay: document.getElementById('comboDisplay'),
    comboCount: document.getElementById('comboCount'),

    countdownOverlay: document.getElementById('countdownOverlay'),
    countdownNumber: document.getElementById('countdownNumber'),

    titleScreen: document.getElementById('titleScreen'),
    titleSettingsBtn: document.getElementById('titleSettingsBtn'),
    diffBtns: Array.from(document.querySelectorAll('.diff-btn')),
    metaEasy: document.getElementById('metaEasy'),
    metaNormal: document.getElementById('metaNormal'),
    metaHard: document.getElementById('metaHard'),
    bestScoreValue: document.getElementById('bestScoreValue'),
    bestRankBadge: document.getElementById('bestRankBadge'),
    startBtn: document.getElementById('startBtn'),
    startBtnText: document.getElementById('startBtnText'),
    autoPlayBtn: document.getElementById('autoPlayBtn'),
    audioStatus: document.getElementById('audioStatus'),
    audioStatusText: document.getElementById('audioStatusText'),

    pauseOverlay: document.getElementById('pauseOverlay'),
    resumeBtn: document.getElementById('resumeBtn'),
    restartBtn: document.getElementById('restartBtn'),
    pauseSettingsBtn: document.getElementById('pauseSettingsBtn'),
    quitBtn: document.getElementById('quitBtn'),

    settingsOverlay: document.getElementById('settingsOverlay'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    speedSlider: document.getElementById('speedSlider'),
    speedValue: document.getElementById('speedValue'),
    offsetSlider: document.getElementById('offsetSlider'),
    offsetValue: document.getElementById('offsetValue'),
    sfxSlider: document.getElementById('sfxSlider'),
    sfxValue: document.getElementById('sfxValue'),
    fxRichBtn: document.getElementById('fxRichBtn'),
    fxStdBtn: document.getElementById('fxStdBtn'),

    resultOverlay: document.getElementById('resultOverlay'),
    resDiffBadge: document.getElementById('resDiffBadge'),
    resSpecialBadge: document.getElementById('resSpecialBadge'),
    resNewBestBadge: document.getElementById('resNewBestBadge'),
    resRankRing: document.getElementById('resRankRing'),
    resRank: document.getElementById('resRank'),
    resScore: document.getElementById('resScore'),
    resAcc: document.getElementById('resAcc'),
    resMaxCombo: document.getElementById('resMaxCombo'),
    resPerfect: document.getElementById('resPerfect'),
    resGreat: document.getElementById('resGreat'),
    resGood: document.getElementById('resGood'),
    resMiss: document.getElementById('resMiss'),
    retryBtn: document.getElementById('retryBtn'),
    resTitleBtn: document.getElementById('resTitleBtn')
  };

  // Persistent Settings & High Scores
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? Object.assign({}, fallback, JSON.parse(raw)) : Object.assign({}, fallback);
    } catch (_) {
      return Object.assign({}, fallback);
    }
  }

  function saveJson(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (_) {}
  }

  const settings = loadJson(STORAGE_SETTINGS_KEY, {
    noteSpeed: 1.5,
    offsetMs: 0,
    sfxVolume: 45,
    richEffects: true
  });

  const records = loadJson(STORAGE_RECORDS_KEY, {
    easy: null,
    normal: null,
    hard: null
  });

  // Core Subsystems
  const audio = new window.KenchanAudio();
  const stage = new window.KenchanVisuals.StageRenderer(dom.stageCanvas);
  const jacket = new window.KenchanVisuals.JacketRenderer(dom.jacketCanvas);

  // Runtime Game State
  const state = {
    mode: 'title', // 'title' | 'playing' | 'paused' | 'countdown' | 'result'
    difficulty: 'normal',
    autoPlay: false,
    chart: null,
    notes: [],
    songTime: -LEAD_IN_SEC,
    score: 0,
    displayScore: 0,
    combo: 0,
    maxCombo: 0,
    counts: { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 },
    totalWeightEarned: 0,
    totalWeightPossible: 0,
    lastSectionId: null,
    sectionBannerTimer: null,
    countdownTimer: null,
    settingsReturnTo: 'title',
    finishTriggered: false
  };

  // Multi-touch & Keyboard Tracking
  const activePointers = new Map(); // pointerId -> laneIndex
  const activeKeys = new Map();     // keyCode -> laneIndex
  const laneDownCounts = [0, 0, 0, 0];

  // ===========================================================================
  // INITIALIZATION
  // ===========================================================================
  function init() {
    applySettingsToEngine();
    syncSettingsUI();
    populateDifficultyMeta();
    selectDifficulty('normal');
    bindEvents();

    // Start preloading audio immediately (friendly status indicator on title)
    audio.preload((status, msg) => {
      dom.audioStatusText.textContent = msg;
      dom.audioStatus.classList.remove('ready', 'error');
      if (status === 'ready') dom.audioStatus.classList.add('ready');
      if (status === 'error') dom.audioStatus.classList.add('error');
    });

    audio.onEnded = () => {
      if (state.mode === 'playing' && !state.finishTriggered) {
        finishStage();
      }
    };

    // Start 60/120fps render loop
    let lastPerf = performance.now();
    function frame(nowPerf) {
      const dt = Math.min(0.05, Math.max(0.001, (nowPerf - lastPerf) / 1000));
      lastPerf = nowPerf;
      const nowSec = nowPerf / 1000;

      update(dt, nowSec);
      render(dt, nowSec);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function populateDifficultyMeta() {
    const eCount = window.KenchanBeatmap.generateBeatmap('easy').notes.length;
    const nCount = window.KenchanBeatmap.generateBeatmap('normal').notes.length;
    const hCount = window.KenchanBeatmap.generateBeatmap('hard').notes.length;
    dom.metaEasy.textContent = `${eCount} NOTES`;
    dom.metaNormal.textContent = `${nCount} NOTES`;
    dom.metaHard.textContent = `${hCount} NOTES`;
  }

  function selectDifficulty(diff) {
    state.difficulty = diff;
    dom.diffBtns.forEach((btn) => {
      const isSel = btn.dataset.diff === diff;
      btn.classList.toggle('active', isSel);
      btn.setAttribute('aria-checked', String(isSel));
    });
    updateBestRecordDisplay();
  }

  function updateBestRecordDisplay() {
    const rec = records[state.difficulty];
    if (rec && rec.score > 0) {
      dom.bestScoreValue.textContent = formatScore(rec.score);
      dom.bestRankBadge.textContent = rec.rank;
      dom.bestRankBadge.classList.remove('hidden');
    } else {
      dom.bestScoreValue.textContent = '---';
      dom.bestRankBadge.classList.add('hidden');
    }
  }

  function applySettingsToEngine() {
    audio.setSfxVolume(settings.sfxVolume / 100);
    stage.richEffects = Boolean(settings.richEffects);
  }

  function syncSettingsUI() {
    dom.speedSlider.value = String(settings.noteSpeed);
    dom.speedValue.textContent = `${Number(settings.noteSpeed).toFixed(1)}x`;
    dom.offsetSlider.value = String(settings.offsetMs);
    dom.offsetValue.textContent = `${settings.offsetMs > 0 ? '+' : ''}${settings.offsetMs} ms`;
    dom.sfxSlider.value = String(settings.sfxVolume);
    dom.sfxValue.textContent = `${settings.sfxVolume}%`;
    dom.fxRichBtn.classList.toggle('active', Boolean(settings.richEffects));
    dom.fxStdBtn.classList.toggle('active', !settings.richEffects);
  }

  // ===========================================================================
  // EVENTS (Multi-Touch + Keyboard + UI)
  // ===========================================================================
  function bindEvents() {
    window.addEventListener('resize', () => stage.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => stage.resize(), 120));

    // Difficulty buttons
    dom.diffBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectDifficulty(btn.dataset.diff));
    });

    // Title actions
    dom.startBtn.addEventListener('click', () => startGame(false));
    dom.autoPlayBtn.addEventListener('click', () => startGame(true));
    dom.titleSettingsBtn.addEventListener('click', () => openSettings('title'));

    // Pause / Resume / Quit
    dom.pauseBtn.addEventListener('click', () => pauseGame());
    dom.resumeBtn.addEventListener('click', () => resumeWithCountdown());
    dom.restartBtn.addEventListener('click', () => startGame(state.autoPlay));
    dom.pauseSettingsBtn.addEventListener('click', () => openSettings('paused'));
    dom.quitBtn.addEventListener('click', () => returnToTitle());

    // Settings controls
    dom.speedSlider.addEventListener('input', () => {
      settings.noteSpeed = parseFloat(dom.speedSlider.value);
      dom.speedValue.textContent = `${settings.noteSpeed.toFixed(1)}x`;
      saveJson(STORAGE_SETTINGS_KEY, settings);
    });
    dom.offsetSlider.addEventListener('input', () => {
      settings.offsetMs = parseInt(dom.offsetSlider.value, 10);
      dom.offsetValue.textContent = `${settings.offsetMs > 0 ? '+' : ''}${settings.offsetMs} ms`;
      saveJson(STORAGE_SETTINGS_KEY, settings);
    });
    dom.sfxSlider.addEventListener('input', () => {
      settings.sfxVolume = parseInt(dom.sfxSlider.value, 10);
      dom.sfxValue.textContent = `${settings.sfxVolume}%`;
      applySettingsToEngine();
      saveJson(STORAGE_SETTINGS_KEY, settings);
    });
    dom.fxRichBtn.addEventListener('click', () => {
      settings.richEffects = true;
      applySettingsToEngine();
      syncSettingsUI();
      saveJson(STORAGE_SETTINGS_KEY, settings);
    });
    dom.fxStdBtn.addEventListener('click', () => {
      settings.richEffects = false;
      applySettingsToEngine();
      syncSettingsUI();
      saveJson(STORAGE_SETTINGS_KEY, settings);
    });
    dom.closeSettingsBtn.addEventListener('click', () => closeSettings());
    dom.saveSettingsBtn.addEventListener('click', () => closeSettings());

    // Results actions
    dom.retryBtn.addEventListener('click', () => startGame(state.autoPlay));
    dom.resTitleBtn.addEventListener('click', () => returnToTitle());

    // Multi-touch Pointer Events directly on the stage canvas
    const canvas = dom.stageCanvas;
    canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onCanvasPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onCanvasPointerUp, { passive: false });
    canvas.addEventListener('pointercancel', onCanvasPointerUp, { passive: false });

    // Prevent iOS Safari default touch bounce / double-tap zoom while playing
    canvas.addEventListener('touchstart', (e) => {
      if (state.mode === 'playing') e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      if (state.mode === 'playing') e.preventDefault();
    }, { passive: false });

    // Desktop keyboard support
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Auto-pause if iPad/phone goes to background
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') {
        pauseGame();
      }
    });
  }

  function onCanvasPointerDown(e) {
    if (state.mode !== 'playing' || state.autoPlay) return;
    e.preventDefault();
    // Generous lower 68% tap region so thumbs/fingers never miss vertically
    if (e.clientY < stage.height * 0.25) return;
    const lane = stage.getLaneFromClientX(e.clientX);
    if (lane < 0) return;

    try { dom.stageCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    activePointers.set(e.pointerId, lane);
    pressLane(lane);
  }

  function onCanvasPointerMove(e) {
    if (state.mode !== 'playing' || state.autoPlay) return;
    if (!activePointers.has(e.pointerId)) return;
    e.preventDefault();
    const prevLane = activePointers.get(e.pointerId);
    const newLane = stage.getLaneFromClientX(e.clientX);
    if (newLane >= 0 && newLane !== prevLane) {
      activePointers.set(e.pointerId, newLane);
      releaseLane(prevLane);
      pressLane(newLane);
    }
  }

  function onCanvasPointerUp(e) {
    if (!activePointers.has(e.pointerId)) return;
    const lane = activePointers.get(e.pointerId);
    activePointers.delete(e.pointerId);
    releaseLane(lane);
  }

  function onKeyDown(e) {
    if (e.code === 'Escape') {
      if (state.mode === 'playing') pauseGame();
      else if (state.mode === 'paused' && dom.settingsOverlay.classList.contains('hidden')) resumeWithCountdown();
      return;
    }
    if (state.mode !== 'playing' || state.autoPlay) return;
    if (e.repeat) return;
    const lane = KEY_TO_LANE[e.code];
    if (lane === undefined) return;
    e.preventDefault();
    activeKeys.set(e.code, lane);
    pressLane(lane);
  }

  function onKeyUp(e) {
    if (!activeKeys.has(e.code)) return;
    const lane = activeKeys.get(e.code);
    activeKeys.delete(e.code);
    releaseLane(lane);
  }

  function clearInputs() {
    activePointers.clear();
    activeKeys.clear();
    for (let i = 0; i < 4; i++) {
      laneDownCounts[i] = 0;
      stage.setLanePressed(i, false);
    }
  }

  function pressLane(lane) {
    laneDownCounts[lane]++;
    stage.setLanePressed(lane, true);
    if (state.mode === 'playing' && !state.autoPlay) {
      judgeLaneTap(lane);
    }
  }

  function releaseLane(lane) {
    laneDownCounts[lane] = Math.max(0, laneDownCounts[lane] - 1);
    if (laneDownCounts[lane] === 0) {
      stage.setLanePressed(lane, false);
      if (state.mode === 'playing' && !state.autoPlay) {
        handleHoldRelease(lane);
      }
    }
  }

  // ===========================================================================
  // GAME FLOW (START / PAUSE / RESUME / RESULTS)
  // ===========================================================================
  async function startGame(autoPlay) {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
    dom.countdownOverlay.classList.add('hidden');

    state.autoPlay = Boolean(autoPlay);
    state.finishTriggered = false;
    state.chart = window.KenchanBeatmap.generateBeatmap(state.difficulty);
    state.notes = state.chart.notes.map((n) => Object.assign({}, n, {
      judged: false,
      holding: false,
      holdComplete: false,
      lastTickTime: n.time
    }));

    state.score = 0;
    state.displayScore = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.counts = { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 };
    state.totalWeightEarned = 0;
    state.totalWeightPossible = 0;
    state.lastSectionId = null;
    state.songTime = -LEAD_IN_SEC;

    clearInputs();
    stage.clearGameplayFx();

    // Update UI overlays
    dom.titleScreen.classList.add('hidden');
    dom.pauseOverlay.classList.add('hidden');
    dom.settingsOverlay.classList.add('hidden');
    dom.resultOverlay.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    dom.progressBarWrap.classList.remove('hidden');
    dom.comboDisplay.classList.add('hidden');
    dom.comboDisplay.classList.remove('fever');
    dom.hudFeverBadge.classList.add('hidden');
    dom.hudAutoBadge.classList.toggle('hidden', !state.autoPlay);

    dom.hudDiffBadge.textContent = state.difficulty.toUpperCase();
    dom.hudDiffBadge.className = 'badge badge-diff ' + state.difficulty;
    dom.hudScore.textContent = '0000000';
    dom.hudAcc.textContent = '100.0%';
    dom.hudTime.textContent = '0:00';
    dom.progressBarFill.style.width = '0%';

    jacket.running = false;
    state.mode = 'playing';

    // Ensure audio is unlocked & loaded inside user click gesture
    if (!audio.isReady) {
      await audio.preload();
    }
    await audio.start(LEAD_IN_SEC);
  }

  function pauseGame() {
    if (state.mode !== 'playing') return;
    audio.pause();
    clearInputs();
    state.mode = 'paused';
    dom.pauseOverlay.classList.remove('hidden');
  }

  function resumeWithCountdown() {
    if (state.mode !== 'paused') return;
    dom.pauseOverlay.classList.add('hidden');
    dom.settingsOverlay.classList.add('hidden');
    state.mode = 'countdown';

    let count = 3;
    const showNum = (val) => {
      dom.countdownOverlay.classList.remove('hidden');
      dom.countdownNumber.textContent = String(val);
      dom.countdownNumber.style.animation = 'none';
      void dom.countdownNumber.offsetWidth;
      dom.countdownNumber.style.animation = '';
    };
    showNum(count);

    state.countdownTimer = setInterval(async () => {
      count--;
      if (count > 0) {
        showNum(count);
      } else {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
        dom.countdownOverlay.classList.add('hidden');
        state.mode = 'playing';
        await audio.resume();
      }
    }, 620);
  }

  function openSettings(returnTo) {
    state.settingsReturnTo = returnTo;
    syncSettingsUI();
    if (returnTo === 'paused') dom.pauseOverlay.classList.add('hidden');
    dom.settingsOverlay.classList.remove('hidden');
  }

  function closeSettings() {
    dom.settingsOverlay.classList.add('hidden');
    if (state.settingsReturnTo === 'paused' && state.mode === 'paused') {
      dom.pauseOverlay.classList.remove('hidden');
    }
  }

  function returnToTitle() {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
    audio.stop();
    clearInputs();
    stage.clearGameplayFx();
    state.mode = 'title';
    jacket.running = true;

    dom.hud.classList.add('hidden');
    dom.progressBarWrap.classList.add('hidden');
    dom.comboDisplay.classList.add('hidden');
    dom.pauseOverlay.classList.add('hidden');
    dom.settingsOverlay.classList.add('hidden');
    dom.resultOverlay.classList.add('hidden');
    dom.countdownOverlay.classList.add('hidden');
    dom.sectionBanner.classList.remove('show');
    dom.titleScreen.classList.remove('hidden');
    updateBestRecordDisplay();
  }

  function finishStage() {
    if (state.finishTriggered) return;
    state.finishTriggered = true;
    state.mode = 'result';
    clearInputs();

    dom.hud.classList.add('hidden');
    dom.progressBarWrap.classList.add('hidden');
    dom.comboDisplay.classList.add('hidden');
    dom.sectionBanner.classList.remove('show');

    const acc = getAccuracy();
    const rank = computeRank(acc);
    const totalNotes = state.notes.length;
    const isAllPerfect = state.counts.PERFECT === totalNotes && state.counts.MISS === 0;
    const isFullCombo = state.counts.MISS === 0 && totalNotes > 0;

    // Save high score (only for player runs, not AUTO watch mode)
    let isNewBest = false;
    if (!state.autoPlay) {
      const prev = records[state.difficulty];
      if (!prev || state.score > prev.score) {
        records[state.difficulty] = {
          score: state.score,
          rank,
          acc: Number(acc.toFixed(1)),
          maxCombo: state.maxCombo
        };
        saveJson(STORAGE_RECORDS_KEY, records);
        isNewBest = true;
      }
    }

    dom.resDiffBadge.textContent = state.difficulty.toUpperCase() + (state.autoPlay ? ' (AUTO)' : '');
    dom.resDiffBadge.className = 'badge badge-diff ' + state.difficulty;

    if (isAllPerfect) {
      dom.resSpecialBadge.textContent = 'ALL PERFECT!';
      dom.resSpecialBadge.classList.remove('hidden');
    } else if (isFullCombo) {
      dom.resSpecialBadge.textContent = 'FULL COMBO!';
      dom.resSpecialBadge.classList.remove('hidden');
    } else {
      dom.resSpecialBadge.classList.add('hidden');
    }

    dom.resNewBestBadge.classList.toggle('hidden', !isNewBest);

    dom.resRank.textContent = rank;
    dom.resRankRing.className = 'rank-ring ' + (
      rank === 'S+' ? 'rank-sp' :
      rank === 'S' ? 'rank-s' :
      rank === 'A' ? 'rank-a' : 'rank-b'
    );

    dom.resAcc.textContent = `${acc.toFixed(1)}%`;
    dom.resMaxCombo.textContent = String(state.maxCombo);
    dom.resPerfect.textContent = String(state.counts.PERFECT);
    dom.resGreat.textContent = String(state.counts.GREAT);
    dom.resGood.textContent = String(state.counts.GOOD);
    dom.resMiss.textContent = String(state.counts.MISS);

    dom.resultOverlay.classList.remove('hidden');
    animateResultScore(state.score);
  }

  function animateResultScore(target) {
    const startPerf = performance.now();
    const dur = 850;
    function step(now) {
      const p = Math.min(1, (now - startPerf) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      dom.resScore.textContent = formatScore(Math.round(target * ease));
      if (p < 1 && state.mode === 'result') requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ===========================================================================
  // JUDGMENT, SCORING & HOLD MECHANICS
  // ===========================================================================
  function getEffectiveSongTime() {
    // Positive offsetMs shifts note hit target slightly later for Bluetooth earbuds
    return audio.getSongTime() - (settings.offsetMs / 1000);
  }

  function judgeLaneTap(lane) {
    const nowT = state.songTime;
    let bestNote = null;
    let bestAbs = Infinity;

    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];
      if (n.judged || n.lane !== lane) continue;
      const diff = n.time - nowT;
      if (diff > WIN_MISS) break; // sorted chronologically
      const absDiff = Math.abs(diff);
      if (absDiff <= WIN_MISS && absDiff < bestAbs) {
        bestAbs = absDiff;
        bestNote = n;
      }
    }

    if (!bestNote) {
      audio.playTapTick(lane);
      return;
    }

    let judgment = 'MISS';
    if (bestAbs <= WIN_PERFECT) judgment = 'PERFECT';
    else if (bestAbs <= WIN_GREAT) judgment = 'GREAT';
    else if (bestAbs <= WIN_GOOD) judgment = 'GOOD';

    applyJudgment(bestNote, judgment, true);
  }

  function applyJudgment(note, judgment, playSound) {
    note.judged = true;
    state.counts[judgment]++;
    state.totalWeightPossible += 1;

    if (judgment === 'MISS') {
      note.holding = false;
      state.combo = 0;
      stage.triggerHitEffect(note.lane, 'MISS', false);
      updateHudCombo();
      return;
    }

    const weight = judgment === 'PERFECT' ? 1.0 : judgment === 'GREAT' ? 0.72 : 0.4;
    state.totalWeightEarned += weight;
    state.combo++;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    const isFever = state.combo >= 25;
    const comboMult = 1 + Math.min(0.5, Math.floor(state.combo / 10) * 0.1);
    const basePts = judgment === 'PERFECT' ? 1000 : judgment === 'GREAT' ? 700 : 350;
    state.score += Math.round(basePts * comboMult);

    if (note.duration > 0) {
      note.holding = true;
      note.lastTickTime = state.songTime;
    }

    if (playSound) {
      audio.playHitChime(note.lane, judgment);
    }
    stage.triggerHitEffect(note.lane, judgment, isFever);
    updateHudCombo();
  }

  function handleHoldRelease(lane) {
    const nowT = state.songTime;
    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];
      if (!n.holding || n.lane !== lane) continue;
      const endT = n.time + n.duration;
      // Forgiving 160ms early-release tolerance near tail
      if (nowT >= endT - 0.16) {
        completeHold(n);
      } else {
        // Released early: end hold ribbon gently without harsh extra MISS
        n.holding = false;
      }
    }
  }

  function completeHold(note) {
    note.holding = false;
    note.holdComplete = true;
    const isFever = state.combo >= 25;
    state.score += isFever ? 450 : 300;
    stage.triggerHitEffect(note.lane, 'PERFECT', isFever);
  }

  function getAccuracy() {
    if (state.totalWeightPossible === 0) return 100;
    return (state.totalWeightEarned / state.totalWeightPossible) * 100;
  }

  function computeRank(acc) {
    if (acc >= 98.5 && state.counts.MISS === 0) return 'S+';
    if (acc >= 93) return 'S';
    if (acc >= 84) return 'A';
    if (acc >= 70) return 'B';
    return 'C';
  }

  function formatScore(val) {
    return String(Math.max(0, Math.floor(val))).padStart(7, '0');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function updateHudCombo() {
    const isFever = state.combo >= 25;
    dom.hudFeverBadge.classList.toggle('hidden', !isFever);

    if (state.combo >= 2) {
      dom.comboDisplay.classList.remove('hidden');
      dom.comboDisplay.classList.toggle('fever', isFever);
      dom.comboCount.textContent = String(state.combo);
      dom.comboDisplay.classList.remove('pop');
      void dom.comboDisplay.offsetWidth;
      dom.comboDisplay.classList.add('pop');
    } else {
      dom.comboDisplay.classList.add('hidden');
    }
  }

  function showSectionBanner(label) {
    if (state.sectionBannerTimer) clearTimeout(state.sectionBannerTimer);
    dom.sectionBanner.textContent = label;
    dom.sectionBanner.classList.add('show');
    state.sectionBannerTimer = setTimeout(() => {
      dom.sectionBanner.classList.remove('show');
    }, 2400);
  }

  // ===========================================================================
  // UPDATE & RENDER LOOP
  // ===========================================================================
  function update(dt, nowSec) {
    if (state.mode !== 'playing') {
      audio.updateEnergy(-1);
      return;
    }

    state.songTime = getEffectiveSongTime();
    const songT = state.songTime;
    audio.updateEnergy(songT);

    // Update section banner on major musical transitions
    if (songT >= 0.25) {
      const sec = window.KenchanBeatmap.getSectionAtTime(songT);
      if (sec && sec.id !== state.lastSectionId) {
        state.lastSectionId = sec.id;
        showSectionBanner(sec.label);
      }
    }

    // Update notes (AUTO play hits, hold ticks, and missed notes)
    const autoLaneActive = [false, false, false, false];
    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];

      // AUTO PLAY (観賞モード): hit every note with crisp exact timing!
      if (state.autoPlay && !n.judged && songT >= n.time) {
        applyJudgment(n, 'PERFECT', true);
      }

      // Active Hold Ribbon progress & shimmering sparkles
      if (n.holding) {
        if (state.autoPlay) autoLaneActive[n.lane] = true;
        const endT = n.time + n.duration;
        if (songT - n.lastTickTime >= 0.085) {
          n.lastTickTime = songT;
          state.score += 65;
          stage.spawnHoldSparkle(n.lane);
        }
        if (songT >= endT) {
          completeHold(n);
        }
      }

      // Detect missed unhit notes
      if (!n.judged && !state.autoPlay && songT - n.time > WIN_MISS) {
        applyJudgment(n, 'MISS', false);
      }
    }

    if (state.autoPlay) {
      for (let l = 0; l < 4; l++) {
        stage.setLanePressed(l, autoLaneActive[l]);
      }
    }

    // Smoothly interpolate displayed HUD score
    if (state.displayScore < state.score) {
      const step = Math.max(12, Math.ceil((state.score - state.displayScore) * Math.min(1, dt * 16)));
      state.displayScore = Math.min(state.score, state.displayScore + step);
      dom.hudScore.textContent = formatScore(state.displayScore);
    }

    // Update Accuracy, Time & Progress bar
    const dur = audio.getDuration();
    const pct = Math.max(0, Math.min(100, (Math.max(0, songT) / dur) * 100));
    dom.progressBarFill.style.width = `${pct.toFixed(2)}%`;
    dom.hudAcc.textContent = `${getAccuracy().toFixed(1)}%`;
    dom.hudTime.textContent = formatTime(songT);

    // Graceful stage clear check (2 seconds after final note or at track end)
    if (songT >= dur - 0.15 && !state.finishTriggered) {
      finishStage();
    }
  }

  function render(dt, nowSec) {
    const sec = state.songTime >= 0
      ? window.KenchanBeatmap.getSectionAtTime(state.songTime)
      : { mood: 'calm' };

    stage.render(dt, {
      mode: state.mode,
      nowSec,
      songTime: state.songTime,
      notes: state.notes,
      noteSpeed: settings.noteSpeed,
      energy: audio.energy,
      combo: state.combo,
      fever: state.combo >= 25,
      sectionMood: sec ? sec.mood : 'calm'
    });

    if (state.mode === 'title') {
      jacket.render(nowSec);
    }
  }

  init();
})();
