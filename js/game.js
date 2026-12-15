/**
 * けんちゃんミュージック — Multi-Song Main Game Controller
 * Handles song selection, per-song score rankings (localStorage), multi-touch + keyboard input,
 * precision timing judgments, hold notes, AUTO watch mode, and UI transitions.
 */
(function () {
  'use strict';

  const STORAGE_SETTINGS_KEY = 'kenchan_music_settings_v1';
  const STORAGE_LEGACY_RECORDS_KEY = 'kenchan_music_records_v1';
  const STORAGE_RANKINGS_KEY = 'kenchan_music_rankings_v2';
  const MAX_RANKING_ENTRIES = 10;
  const DEFAULT_PLAYER_NAME = 'プレイヤー';
  const MAX_PLAYER_NAME_LEN = 12;
  const MAX_RECENT_NAMES = 6;

  const WIN_PERFECT = 0.055;
  const WIN_GREAT   = 0.108;
  const WIN_GOOD    = 0.160;
  const WIN_MISS    = 0.185;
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
    hudTrackTitle: document.getElementById('hudTrackTitle'),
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
    titlePlayerBtn: document.getElementById('titlePlayerBtn'),
    titlePlayerName: document.getElementById('titlePlayerName'),
    titleRankingBtn: document.getElementById('titleRankingBtn'),
    titleSettingsBtn: document.getElementById('titleSettingsBtn'),
    songList: document.getElementById('songList'),
    jacketBpm: document.getElementById('jacketBpm'),
    selectedSongTitle: document.getElementById('selectedSongTitle'),
    selectedSongArtist: document.getElementById('selectedSongArtist'),
    selectedSongCredit: document.getElementById('selectedSongCredit'),
    diffBtns: Array.from(document.querySelectorAll('.diff-btn')),
    metaEasy: document.getElementById('metaEasy'),
    metaNormal: document.getElementById('metaNormal'),
    metaHard: document.getElementById('metaHard'),
    rankingPreviewLabel: document.getElementById('rankingPreviewLabel'),
    titleRankingList: document.getElementById('titleRankingList'),
    openFullRankingBtn: document.getElementById('openFullRankingBtn'),
    startBtn: document.getElementById('startBtn'),
    startBtnText: document.getElementById('startBtnText'),
    autoPlayBtn: document.getElementById('autoPlayBtn'),
    audioStatus: document.getElementById('audioStatus'),
    audioStatusText: document.getElementById('audioStatusText'),

    rankingOverlay: document.getElementById('rankingOverlay'),
    closeRankingBtn: document.getElementById('closeRankingBtn'),
    closeRankingFooterBtn: document.getElementById('closeRankingFooterBtn'),
    rankingSongTabs: document.getElementById('rankingSongTabs'),
    rankingFilterBtns: Array.from(document.querySelectorAll('.filter-pill')),
    rankingModalList: document.getElementById('rankingModalList'),

    playerOverlay: document.getElementById('playerOverlay'),
    closePlayerBtn: document.getElementById('closePlayerBtn'),
    playerForm: document.getElementById('playerForm'),
    playerModalInput: document.getElementById('playerModalInput'),
    playerModalRecentWrap: document.getElementById('playerModalRecentWrap'),
    playerModalRecentList: document.getElementById('playerModalRecentList'),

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
    resTrackTitle: document.getElementById('resTrackTitle'),
    resDiffBadge: document.getElementById('resDiffBadge'),
    resSpecialBadge: document.getElementById('resSpecialBadge'),
    resRankInBadge: document.getElementById('resRankInBadge'),
    resRankRing: document.getElementById('resRankRing'),
    resRank: document.getElementById('resRank'),
    resScore: document.getElementById('resScore'),
    resAcc: document.getElementById('resAcc'),
    resMaxCombo: document.getElementById('resMaxCombo'),
    resPerfect: document.getElementById('resPerfect'),
    resGreat: document.getElementById('resGreat'),
    resGood: document.getElementById('resGood'),
    resMiss: document.getElementById('resMiss'),
    resTimingBox: document.getElementById('resTimingBox'),
    resTimingText: document.getElementById('resTimingText'),
    resNameBox: document.getElementById('resNameBox'),
    resNameForm: document.getElementById('resNameForm'),
    resNameInput: document.getElementById('resNameInput'),
    resSaveNameBtn: document.getElementById('resSaveNameBtn'),
    resNameSavedBadge: document.getElementById('resNameSavedBadge'),
    resRecentNames: document.getElementById('resRecentNames'),
    resAllRankingBtn: document.getElementById('resAllRankingBtn'),
    resultRankingList: document.getElementById('resultRankingList'),
    retryBtn: document.getElementById('retryBtn'),
    resTitleBtn: document.getElementById('resTitleBtn')
  };

  // Persistent Storage Helpers
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (_) {}
  }

  const settings = Object.assign({
    noteSpeed: 1.5,
    offsetMs: 0,
    sfxVolume: 45,
    richEffects: true,
    playerName: DEFAULT_PLAYER_NAME,
    recentNames: []
  }, loadJson(STORAGE_SETTINGS_KEY, {}));

  if (!Array.isArray(settings.recentNames)) settings.recentNames = [];
  settings.playerName = normalizePlayerName(settings.playerName);

  function normalizePlayerName(raw) {
    const cleaned = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!cleaned) return DEFAULT_PLAYER_NAME;
    return Array.from(cleaned).slice(0, MAX_PLAYER_NAME_LEN).join('');
  }

  function getActivePlayerName() {
    return normalizePlayerName(settings.playerName);
  }

  function setActivePlayerName(raw) {
    const name = normalizePlayerName(raw);
    settings.playerName = name;
    if (name !== DEFAULT_PLAYER_NAME) {
      settings.recentNames = [name].concat(
        settings.recentNames.filter((n) => n !== name && n !== DEFAULT_PLAYER_NAME)
      ).slice(0, MAX_RECENT_NAMES);
    }
    saveJson(STORAGE_SETTINGS_KEY, settings);
    syncPlayerNameUI();
    return name;
  }

  function syncPlayerNameUI() {
    if (dom.titlePlayerName) {
      dom.titlePlayerName.textContent = getActivePlayerName();
    }
  }

  // Per-song score rankings map: { [songId]: Array<RankingEntry> }
  function loadRankings() {
    const map = loadJson(STORAGE_RANKINGS_KEY, null);
    if (map && typeof map === 'object') {
      window.KenchanBeatmap.SONGS.forEach((s) => {
        if (!Array.isArray(map[s.id])) map[s.id] = [];
      });
      return map;
    }

    // Initialize clean map & migrate any v1 high scores into Song 1
    const fresh = {};
    window.KenchanBeatmap.SONGS.forEach((s) => { fresh[s.id] = []; });

    const legacy = loadJson(STORAGE_LEGACY_RECORDS_KEY, null);
    if (legacy && typeof legacy === 'object') {
      ['easy', 'normal', 'hard'].forEach((diff) => {
        const rec = legacy[diff];
        if (rec && rec.score > 0) {
          fresh['kenchan-music'].push({
            id: 'migrated_' + diff,
            score: rec.score,
            rank: rec.rank || 'A',
            difficulty: diff,
            acc: rec.acc || 100,
            maxCombo: rec.maxCombo || 0,
            special: null,
            date: ''
          });
        }
      });
      sortRankingList(fresh['kenchan-music']);
      saveJson(STORAGE_RANKINGS_KEY, fresh);
    }
    return fresh;
  }

  function sortRankingList(list) {
    list.sort((a, b) => (b.score - a.score) || (b.acc - a.acc) || (b.maxCombo - a.maxCombo));
  }

  const rankings = loadRankings();

  // Core Subsystems
  const audio = new window.KenchanAudio();
  const stage = new window.KenchanVisuals.StageRenderer(dom.stageCanvas);
  const jacket = new window.KenchanVisuals.JacketRenderer(dom.jacketCanvas);

  // Runtime State
  const state = {
    mode: 'title', // 'title' | 'playing' | 'paused' | 'countdown' | 'result'
    songId: window.KenchanBeatmap.SONGS[0].id,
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
    fastCount: 0,
    lateCount: 0,
    timingOffsetSumMs: 0,
    timingHitCount: 0,
    totalWeightEarned: 0,
    totalWeightPossible: 0,
    lastSectionId: null,
    sectionBannerTimer: null,
    countdownTimer: null,
    settingsReturnTo: 'title',
    rankingModalSongId: window.KenchanBeatmap.SONGS[0].id,
    rankingModalFilter: 'all',
    lastResultSongId: null,
    lastResultEntryId: null,
    nameSavedTimer: null,
    finishTriggered: false,
    isStarting: false
  };

  // Multi-touch & Keyboard Tracking
  const activePointers = new Map();
  const activeKeys = new Map();
  const laneDownCounts = [0, 0, 0, 0];

  function getSelectedSong() {
    return window.KenchanBeatmap.getSongById(state.songId);
  }

  // ===========================================================================
  // INITIALIZATION
  // ===========================================================================
  function init() {
    applySettingsToEngine();
    syncSettingsUI();
    syncPlayerNameUI();
    renderSongSelector();
    selectSong(state.songId);
    selectDifficulty('normal');
    bindEvents();

    audio.onEnded = () => {
      if (state.mode === 'playing' && !state.finishTriggered) {
        finishStage();
      }
    };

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

  // ===========================================================================
  // SONG SELECTION & RANKING RENDERING
  // ===========================================================================
  function renderSongSelector() {
    const songs = window.KenchanBeatmap.SONGS;
    dom.songList.innerHTML = '';

    songs.forEach((song) => {
      const list = rankings[song.id] || [];
      const top = list[0] || null;
      const isSelected = song.id === state.songId;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'song-card' + (isSelected ? ' active' : '');
      btn.dataset.songId = song.id;
      btn.dataset.theme = song.theme;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(isSelected));

      const topHtml = top
        ? `<div class="song-card-top">
             <span class="song-top-badge">1位 ${escapeHtml(top.rank)}</span>
             <span class="song-top-score">${formatScore(top.score)}</span>
           </div>`
        : `<div class="song-card-top">
             <span class="song-top-score">未プレイ</span>
           </div>`;

      const badgeHtml = (song.licenseBadge === 'Public Domain' || song.licenseBadge === 'CC BY 4.0')
        ? `<span class="song-free-tag">${escapeHtml(song.licenseBadge)}</span>`
        : '';

      btn.innerHTML = `
        <span class="song-num">${escapeHtml(song.number)}</span>
        <div class="song-card-body">
          <div class="song-card-title">${escapeHtml(song.title)}</div>
          <div class="song-card-meta">${escapeHtml(song.bpmLabel)} • ${escapeHtml(song.durationLabel)} ${badgeHtml}</div>
        </div>
        ${topHtml}
      `;
      btn.addEventListener('click', () => selectSong(song.id));
      dom.songList.appendChild(btn);
    });
  }

  function selectSong(songId) {
    state.songId = songId;
    const song = getSelectedSong();

    // Update active song card highlight
    const cards = dom.songList.querySelectorAll('.song-card');
    cards.forEach((card) => {
      const active = card.dataset.songId === songId;
      card.classList.toggle('active', active);
      card.setAttribute('aria-checked', String(active));
    });

    // Update jacket art theme, caption, credit, and BPM badge
    jacket.setTheme(song.theme);
    dom.jacketBpm.textContent = `${song.bpmLabel} • ${song.durationLabel}`;
    dom.selectedSongTitle.textContent = song.title;
    dom.selectedSongArtist.textContent = `${song.artist} • ${song.bpmLabel} • ${song.durationLabel}`;
    if (dom.selectedSongCredit) {
      dom.selectedSongCredit.textContent = song.credit || '';
    }

    // Update difficulty note counts for the selected song
    populateDifficultyMeta(song.id);

    // Update per-song ranking preview on Title screen
    renderTitleRankingPreview();

    // Preload selected song's audio cleanly
    audio.preloadSong(song, (status, msg, loadedId) => {
      if (loadedId !== state.songId) return;
      dom.audioStatusText.textContent = msg;
      dom.audioStatus.classList.remove('ready', 'error');
      if (status === 'ready') dom.audioStatus.classList.add('ready');
      if (status === 'error') dom.audioStatus.classList.add('error');
    });
  }

  function populateDifficultyMeta(songId) {
    const eCount = window.KenchanBeatmap.generateBeatmap(songId, 'easy').notes.length;
    const nCount = window.KenchanBeatmap.generateBeatmap(songId, 'normal').notes.length;
    const hCount = window.KenchanBeatmap.generateBeatmap(songId, 'hard').notes.length;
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
  }

  function buildRankingRowHtml(entry, rankIndex, highlightId, showDate) {
    const pos = rankIndex + 1;
    const rankCls = pos <= 3 ? ` rank-${pos}` : '';
    const newCls = (highlightId && entry.id === highlightId) ? ' is-new' : '';
    const gradeCls = entry.rank === 'S+' ? ' grade-sp' : entry.rank === 'A' ? ' grade-a' : (entry.rank === 'B' || entry.rank === 'C') ? ' grade-b' : '';
    const playerName = normalizePlayerName(entry.name);
    const specialHtml = entry.special ? `<span class="rank-special-tag">${escapeHtml(entry.special)}</span>` : '';
    const dateHtml = (showDate && entry.date) ? `<span class="rank-date">${escapeHtml(entry.date)}</span>` : '';

    return `
      <div class="ranking-row${rankCls}${newCls}">
        <span class="rank-pos">${pos}</span>
        <span class="rank-name" title="${escapeHtml(playerName)}">${escapeHtml(playerName)}</span>
        <span class="rank-score">${formatScore(entry.score)}</span>
        <span class="rank-grade${gradeCls}">${escapeHtml(entry.rank)}</span>
        <span class="rank-diff-tag ${escapeHtml(entry.difficulty)}">${escapeHtml(entry.difficulty)}</span>
        <span class="rank-right-meta">
          ${specialHtml}
          <span>${Number(entry.acc).toFixed(1)}%</span>
          ${dateHtml}
        </span>
      </div>
    `;
  }

  function renderTitleRankingPreview() {
    const song = getSelectedSong();
    const list = rankings[song.id] || [];
    dom.rankingPreviewLabel.textContent = `${song.title} ランキング`;

    if (list.length === 0) {
      dom.titleRankingList.innerHTML = `<div class="ranking-empty">まだ記録がありません — プレイして1位をめざそう！</div>`;
      return;
    }

    const top3 = list.slice(0, 3);
    dom.titleRankingList.innerHTML = top3.map((e, i) => buildRankingRowHtml(e, i, null, false)).join('');
  }

  function openRankingModal(initialSongId) {
    state.rankingModalSongId = initialSongId || state.songId;
    state.rankingModalFilter = 'all';
    renderRankingModalTabs();
    syncRankingFilterButtons();
    renderRankingModalList();
    dom.rankingOverlay.classList.remove('hidden');
  }

  function closeRankingModal() {
    dom.rankingOverlay.classList.add('hidden');
  }

  // ===========================================================================
  // PLAYER NICKNAME MODAL & RESULTS NAME REGISTRATION
  // ===========================================================================
  function renderRecentNameChips(container, activeName, onSelect) {
    if (!container) return;
    const names = settings.recentNames || [];
    container.innerHTML = '';
    if (names.length === 0) {
      container.classList.add('hidden');
      return;
    }
    container.classList.remove('hidden');
    names.forEach((name) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'recent-name-chip' + (name === activeName ? ' active' : '');
      chip.textContent = name;
      chip.addEventListener('click', () => onSelect(name));
      container.appendChild(chip);
    });
  }

  function openPlayerModal() {
    const cur = getActivePlayerName();
    dom.playerModalInput.value = cur === DEFAULT_PLAYER_NAME ? '' : cur;
    const hasRecent = (settings.recentNames || []).length > 0;
    dom.playerModalRecentWrap.classList.toggle('hidden', !hasRecent);
    renderRecentNameChips(dom.playerModalRecentList, cur, (picked) => {
      setActivePlayerName(picked);
      closePlayerModal();
    });
    dom.playerOverlay.classList.remove('hidden');
    setTimeout(() => {
      try { dom.playerModalInput.focus(); } catch (_) {}
    }, 60);
  }

  function closePlayerModal() {
    dom.playerOverlay.classList.add('hidden');
    try { dom.playerModalInput.blur(); } catch (_) {}
  }

  function applyResultNameUpdate(rawName) {
    const savedName = setActivePlayerName(rawName);
    dom.resNameInput.value = savedName === DEFAULT_PLAYER_NAME ? '' : savedName;

    if (state.lastResultSongId && state.lastResultEntryId) {
      const list = rankings[state.lastResultSongId] || [];
      const target = list.find((e) => e.id === state.lastResultEntryId);
      if (target) {
        target.name = savedName;
        saveJson(STORAGE_RANKINGS_KEY, rankings);
      }
      renderResultRankingList(state.lastResultSongId, state.lastResultEntryId);
    }

    renderRecentNameChips(dom.resRecentNames, savedName, (picked) => {
      applyResultNameUpdate(picked);
    });

    if (dom.resNameSavedBadge) {
      dom.resNameSavedBadge.textContent = `「${savedName}」で登録しました ✓`;
      dom.resNameSavedBadge.classList.remove('hidden');
      if (state.nameSavedTimer) clearTimeout(state.nameSavedTimer);
      state.nameSavedTimer = setTimeout(() => {
        dom.resNameSavedBadge.classList.add('hidden');
      }, 2600);
    }
    try { dom.resNameInput.blur(); } catch (_) {}
  }

  function renderResultRankingList(songId, highlightEntryId) {
    const songList = rankings[songId] || [];
    if (songList.length === 0) {
      dom.resultRankingList.innerHTML = `<div class="ranking-empty">まだ記録がありません（手動プレイでランキングに登録されます）</div>`;
    } else {
      dom.resultRankingList.innerHTML = songList
        .slice(0, 5)
        .map((e, i) => buildRankingRowHtml(e, i, highlightEntryId, false))
        .join('');
    }
  }

  function renderRankingModalTabs() {
    const songs = window.KenchanBeatmap.SONGS;
    dom.rankingSongTabs.innerHTML = '';
    songs.forEach((song) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'ranking-song-tab' + (song.id === state.rankingModalSongId ? ' active' : '');
      tab.textContent = `${song.number} ${song.title}`;
      tab.addEventListener('click', () => {
        state.rankingModalSongId = song.id;
        renderRankingModalTabs();
        renderRankingModalList();
      });
      dom.rankingSongTabs.appendChild(tab);
    });
  }

  function syncRankingFilterButtons() {
    dom.rankingFilterBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.rankingModalFilter);
    });
  }

  function renderRankingModalList() {
    const list = rankings[state.rankingModalSongId] || [];
    const filtered = state.rankingModalFilter === 'all'
      ? list
      : list.filter((e) => e.difficulty === state.rankingModalFilter);

    if (filtered.length === 0) {
      dom.rankingModalList.innerHTML = `<div class="ranking-empty">この条件のスコア記録はまだありません。</div>`;
      return;
    }

    dom.rankingModalList.innerHTML = filtered
      .slice(0, MAX_RANKING_ENTRIES)
      .map((entry, idx) => buildRankingRowHtml(entry, idx, null, true))
      .join('');
  }

  function recordScoreToSongRanking(songId, entry) {
    if (!rankings[songId]) rankings[songId] = [];
    rankings[songId].push(entry);
    sortRankingList(rankings[songId]);
    if (rankings[songId].length > MAX_RANKING_ENTRIES) {
      rankings[songId].length = MAX_RANKING_ENTRIES;
    }
    saveJson(STORAGE_RANKINGS_KEY, rankings);
    const pos = rankings[songId].findIndex((e) => e.id === entry.id);
    return pos >= 0 ? pos + 1 : -1;
  }

  function formatShortDate(d) {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${mm}/${dd} ${hh}:${mi}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ===========================================================================
  // SETTINGS
  // ===========================================================================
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

    dom.diffBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectDifficulty(btn.dataset.diff));
    });

    // Title actions
    dom.startBtn.addEventListener('click', () => startGame(false));
    dom.autoPlayBtn.addEventListener('click', () => startGame(true));
    dom.titlePlayerBtn.addEventListener('click', () => openPlayerModal());
    dom.titleSettingsBtn.addEventListener('click', () => openSettings('title'));
    dom.titleRankingBtn.addEventListener('click', () => openRankingModal(state.songId));
    dom.openFullRankingBtn.addEventListener('click', () => openRankingModal(state.songId));

    // Player name modal actions
    dom.closePlayerBtn.addEventListener('click', () => closePlayerModal());
    dom.playerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      setActivePlayerName(dom.playerModalInput.value);
      closePlayerModal();
    });

    // Results screen instant name registration
    dom.resNameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applyResultNameUpdate(dom.resNameInput.value);
    });

    // Ranking modal actions
    dom.closeRankingBtn.addEventListener('click', () => closeRankingModal());
    dom.closeRankingFooterBtn.addEventListener('click', () => closeRankingModal());
    dom.rankingFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.rankingModalFilter = btn.dataset.filter;
        syncRankingFilterButtons();
        renderRankingModalList();
      });
    });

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
    dom.resAllRankingBtn.addEventListener('click', () => openRankingModal(state.songId));

    // Multi-touch Pointer Events directly on canvas
    const canvas = dom.stageCanvas;
    canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onCanvasPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onCanvasPointerUp, { passive: false });
    canvas.addEventListener('pointercancel', onCanvasPointerUp, { passive: false });

    canvas.addEventListener('touchstart', (e) => {
      if (state.mode === 'playing') e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      if (state.mode === 'playing') e.preventDefault();
    }, { passive: false });

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') {
        pauseGame();
      }
    });
  }

  function onCanvasPointerDown(e) {
    if (state.mode !== 'playing' || state.autoPlay) return;
    e.preventDefault();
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
      if (!dom.playerOverlay.classList.contains('hidden')) {
        closePlayerModal();
        return;
      }
      if (!dom.rankingOverlay.classList.contains('hidden')) {
        closeRankingModal();
        return;
      }
      if (state.mode === 'playing') pauseGame();
      else if (state.mode === 'paused' && dom.settingsOverlay.classList.contains('hidden')) resumeWithCountdown();
      return;
    }
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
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
  // GAME FLOW
  // ===========================================================================
  async function startGame(autoPlay) {
    if (state.isStarting) return;
    state.isStarting = true;

    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
    dom.countdownOverlay.classList.add('hidden');

    const song = getSelectedSong();
    state.autoPlay = Boolean(autoPlay);
    state.finishTriggered = false;
    state.chart = window.KenchanBeatmap.generateBeatmap(song.id, state.difficulty);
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
    state.fastCount = 0;
    state.lateCount = 0;
    state.timingOffsetSumMs = 0;
    state.timingHitCount = 0;
    state.totalWeightEarned = 0;
    state.totalWeightPossible = 0;
    state.lastSectionId = null;
    state.songTime = -LEAD_IN_SEC;

    clearInputs();
    stage.clearGameplayFx();

    dom.titleScreen.classList.add('hidden');
    dom.pauseOverlay.classList.add('hidden');
    dom.settingsOverlay.classList.add('hidden');
    dom.rankingOverlay.classList.add('hidden');
    dom.playerOverlay.classList.add('hidden');
    dom.resultOverlay.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    dom.progressBarWrap.classList.remove('hidden');
    dom.comboDisplay.classList.add('hidden');
    dom.comboDisplay.classList.remove('fever');
    dom.hudFeverBadge.classList.add('hidden');
    dom.hudAutoBadge.classList.toggle('hidden', !state.autoPlay);

    dom.hudTrackTitle.textContent = song.title;
    dom.hudDiffBadge.textContent = state.difficulty.toUpperCase();
    dom.hudDiffBadge.className = 'badge badge-diff ' + state.difficulty;
    dom.hudScore.textContent = '0000000';
    dom.hudAcc.textContent = '100.0%';
    dom.hudTime.textContent = '0:00';
    dom.progressBarFill.style.width = '0%';

    jacket.running = false;
    state.mode = 'countdown';

    try {
      await audio.start(song, LEAD_IN_SEC);
      state.songTime = getEffectiveSongTime();
      state.mode = 'playing';
    } finally {
      state.isStarting = false;
    }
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
    dom.rankingOverlay.classList.add('hidden');
    dom.playerOverlay.classList.add('hidden');
    dom.resultOverlay.classList.add('hidden');
    dom.countdownOverlay.classList.add('hidden');
    dom.sectionBanner.classList.remove('show');
    dom.titleScreen.classList.remove('hidden');

    syncPlayerNameUI();
    renderSongSelector();
    renderTitleRankingPreview();
  }

  function finishStage() {
    if (state.finishTriggered) return;
    state.finishTriggered = true;
    state.mode = 'result';
    audio.stop();
    clearInputs();

    dom.hud.classList.add('hidden');
    dom.progressBarWrap.classList.add('hidden');
    dom.comboDisplay.classList.add('hidden');
    dom.sectionBanner.classList.remove('show');

    const song = getSelectedSong();
    const acc = getAccuracy();
    const rank = computeRank(acc);
    const totalNotes = state.notes.length;
    const isAllPerfect = state.counts.PERFECT === totalNotes && state.counts.MISS === 0;
    const isFullCombo = state.counts.MISS === 0 && totalNotes > 0;
    const specialTag = isAllPerfect ? 'AP' : isFullCombo ? 'FC' : null;

    let newEntryId = null;
    let placedRank = -1;
    const activeName = getActivePlayerName();
    if (!state.autoPlay) {
      newEntryId = 'run_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      placedRank = recordScoreToSongRanking(song.id, {
        id: newEntryId,
        name: activeName,
        score: state.score,
        rank,
        difficulty: state.difficulty,
        acc: Number(acc.toFixed(1)),
        maxCombo: state.maxCombo,
        special: specialTag,
        date: formatShortDate(new Date())
      });
    }
    state.lastResultSongId = song.id;
    state.lastResultEntryId = placedRank > 0 ? newEntryId : null;

    dom.resTrackTitle.textContent = song.title;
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

    if (state.autoPlay) {
      dom.resRankInBadge.textContent = 'AUTO観賞（記録対象外）';
      dom.resRankInBadge.classList.remove('hidden');
    } else if (placedRank === 1) {
      dom.resRankInBadge.textContent = 'ランキング 1位！NEW RECORD!';
      dom.resRankInBadge.classList.remove('hidden');
    } else if (placedRank > 1) {
      dom.resRankInBadge.textContent = `ランキング ${placedRank}位 ランクイン！`;
      dom.resRankInBadge.classList.remove('hidden');
    } else {
      dom.resRankInBadge.classList.add('hidden');
    }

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

    // Timing tendency summary (helps players see exact FAST/LATE balance or Bluetooth lag!)
    if (dom.resTimingBox && dom.resTimingText) {
      if (!state.autoPlay && state.timingHitCount > 0) {
        const avgMs = Math.round(state.timingOffsetSumMs / state.timingHitCount);
        const sign = avgMs > 0 ? '+' : '';
        let hint = 'ほぼピッタリ！';
        if (avgMs >= 18) hint = 'やや遅め（設定の＋調整がおすすめ）';
        else if (avgMs <= -18) hint = 'やや早め（設定の−調整がおすすめ）';
        dom.resTimingText.textContent = `平均タイミング: ${sign}${avgMs}ms（${hint}） • FAST ${state.fastCount} / LATE ${state.lateCount}`;
        dom.resTimingBox.classList.remove('hidden');
      } else {
        dom.resTimingBox.classList.add('hidden');
      }
    }

    // Show instant nickname registration bar when manual play places into Top 10
    if (dom.resNameBox) {
      if (!state.autoPlay && placedRank > 0) {
        dom.resNameBox.classList.remove('hidden');
        dom.resNameInput.value = activeName === DEFAULT_PLAYER_NAME ? '' : activeName;
        if (dom.resNameSavedBadge) dom.resNameSavedBadge.classList.add('hidden');
        renderRecentNameChips(dom.resRecentNames, activeName, (picked) => {
          applyResultNameUpdate(picked);
        });
      } else {
        dom.resNameBox.classList.add('hidden');
      }
    }

    // Render Top 5 Per-Song Ranking right inside Results
    renderResultRankingList(song.id, newEntryId);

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
    return audio.getSongTime() - (settings.offsetMs / 1000);
  }

  function judgeLaneTap(lane) {
    // Always query the live speaker-accurate audio clock at the exact instant of touch/keydown
    const nowT = getEffectiveSongTime();
    let bestNote = null;
    let bestAbs = Infinity;
    let bestSigned = 0;

    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];
      if (n.judged || n.lane !== lane) continue;
      // signed = nowT - n.time (< 0 means FAST/early, > 0 means LATE)
      const signed = nowT - n.time;
      if (signed < -WIN_GOOD) break; // too early: never let stray premature taps destroy upcoming notes
      if (signed > WIN_MISS) continue;
      const absDiff = Math.abs(signed);
      if (absDiff < bestAbs) {
        bestAbs = absDiff;
        bestSigned = signed;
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

    let timingHint = null;
    if (judgment !== 'MISS') {
      const diffMs = bestSigned * 1000;
      state.timingOffsetSumMs += diffMs;
      state.timingHitCount++;
      if (judgment !== 'PERFECT') {
        if (bestSigned < 0) {
          timingHint = 'FAST';
          state.fastCount++;
        } else {
          timingHint = 'LATE';
          state.lateCount++;
        }
      }
    }

    applyJudgment(bestNote, judgment, true, timingHint);
  }

  function applyJudgment(note, judgment, playSound, timingHint) {
    note.judged = true;
    state.counts[judgment]++;
    state.totalWeightPossible += 1;

    if (judgment === 'MISS') {
      note.holding = false;
      state.combo = 0;
      stage.triggerHitEffect(note.lane, 'MISS', false, null);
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
    stage.triggerHitEffect(note.lane, judgment, isFever, timingHint);
    updateHudCombo();
  }

  function handleHoldRelease(lane) {
    const nowT = getEffectiveSongTime();
    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];
      if (!n.holding || n.lane !== lane) continue;
      const endT = n.time + n.duration;
      if (nowT >= endT - 0.18) {
        completeHold(n);
      } else {
        n.holding = false;
        stage.triggerHoldBreakEffect(lane);
      }
    }
  }

  function completeHold(note) {
    note.holding = false;
    note.holdComplete = true;
    const isFever = state.combo >= 25;
    state.score += isFever ? 450 : 300;
    audio.playHoldCompleteChime(note.lane);
    stage.triggerHitEffect(note.lane, 'PERFECT', isFever, null);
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

    const song = getSelectedSong();
    state.songTime = getEffectiveSongTime();
    const songT = state.songTime;
    audio.updateEnergy(songT);

    if (songT >= song.offset * 0.75) {
      const sec = window.KenchanBeatmap.getSectionAtTime(song.id, songT);
      if (sec && sec.id !== state.lastSectionId) {
        state.lastSectionId = sec.id;
        showSectionBanner(sec.label);
      }
    }

    const autoLaneActive = [false, false, false, false];
    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];

      if (state.autoPlay && !n.judged && songT >= n.time) {
        applyJudgment(n, 'PERFECT', true);
      }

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

      if (!n.judged && !state.autoPlay && songT - n.time > WIN_MISS) {
        applyJudgment(n, 'MISS', false);
      }
    }

    if (state.autoPlay) {
      for (let l = 0; l < 4; l++) {
        stage.setLanePressed(l, autoLaneActive[l]);
      }
    }

    if (state.displayScore < state.score) {
      const step = Math.max(12, Math.ceil((state.score - state.displayScore) * Math.min(1, dt * 16)));
      state.displayScore = Math.min(state.score, state.displayScore + step);
      dom.hudScore.textContent = formatScore(state.displayScore);
    }

    const dur = Math.min(audio.getDuration(), song.endAt || audio.getDuration());
    const pct = Math.max(0, Math.min(100, (Math.max(0, songT) / dur) * 100));
    dom.progressBarFill.style.width = `${pct.toFixed(2)}%`;
    dom.hudAcc.textContent = `${getAccuracy().toFixed(1)}%`;
    dom.hudTime.textContent = formatTime(songT);

    if (songT >= dur - 0.12 && !state.finishTriggered) {
      finishStage();
    }
  }

  function render(dt, nowSec) {
    const song = getSelectedSong();
    const sec = state.songTime >= 0
      ? window.KenchanBeatmap.getSectionAtTime(song.id, state.songTime)
      : { mood: 'calm' };

    stage.render(dt, {
      mode: state.mode,
      nowSec,
      songTime: state.songTime,
      song,
      beatDur: song.beatDur,
      offset: song.offset,
      beatTimes: song.beatTimes || null,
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
