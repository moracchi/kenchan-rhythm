/**
 * けんちゃんミュージック — Bespoke Beatmap Engine
 * Locked to exact acoustic measurements of assets/audio/kenchan-music.mp3:
 *   BPM = 114.00, Beat Duration = 0.52631579s, First Downbeat Offset = 0.316s
 *   Total Duration = 209.80s (99 measures, M00..M98)
 */
(function (global) {
  'use strict';

  const BPM = 114.0;
  const BEAT_DUR = 60 / BPM; // 0.5263157894736842 s
  const MEASURE_DUR = BEAT_DUR * 4;
  const OFFSET = 0.316;
  const SONG_DURATION = 209.8;

  // Musical sections aligned to exact analyzed measures
  const SECTIONS = [
    { startM: 0,  endM: 3,  id: 'intro',     label: 'INTRO',           mood: 'calm' },
    { startM: 4,  endM: 7,  id: 'warmup',    label: 'SPARKLE INTRO',   mood: 'playful' },
    { startM: 8,  endM: 13, id: 'verse1',    label: 'VERSE 1',         mood: 'groove' },
    { startM: 14, endM: 21, id: 'prechorus', label: 'PRE-CHORUS',      mood: 'build' },
    { startM: 22, endM: 29, id: 'chorus1',   label: 'LUMINOUS CHORUS', mood: 'fever' },
    { startM: 30, endM: 31, id: 'bridge1',   label: 'BRIDGE',          mood: 'playful' },
    { startM: 32, endM: 35, id: 'verse2',    label: 'FUNKY GROOVE',    mood: 'groove' },
    { startM: 36, endM: 42, id: 'dance',     label: 'DANCE FLOOR',     mood: 'fever' },
    { startM: 43, endM: 43, id: 'riff',      label: 'GUITAR LICK',     mood: 'accent' },
    { startM: 44, endM: 55, id: 'fever1',    label: 'PRISM FEVER',     mood: 'fever' },
    { startM: 56, endM: 65, id: 'fever2',    label: 'BRIGHT CLIMAX',   mood: 'super' },
    { startM: 66, endM: 75, id: 'lullaby',   label: 'STARRY NIGHT',    mood: 'dreamy' },
    { startM: 76, endM: 79, id: 'buildup',   label: 'RISING AURORA',   mood: 'build' },
    { startM: 80, endM: 93, id: 'solo',      label: 'GUITAR SOLO',     mood: 'super' },
    { startM: 94, endM: 98, id: 'outro',     label: 'ACOUSTIC OUTRO',  mood: 'calm' }
  ];

  function getSectionAtMeasure(m) {
    for (let i = 0; i < SECTIONS.length; i++) {
      if (m >= SECTIONS[i].startM && m <= SECTIONS[i].endM) return SECTIONS[i];
    }
    return SECTIONS[SECTIONS.length - 1];
  }

  function getSectionAtTime(t) {
    if (t < OFFSET) return SECTIONS[0];
    const m = Math.floor((t - OFFSET) / MEASURE_DUR);
    return getSectionAtMeasure(Math.max(0, Math.min(98, m)));
  }

  function beatTime(measure, beatOffset) {
    return OFFSET + (measure * 4 + beatOffset) * BEAT_DUR;
  }

  /**
   * Build musical chart for difficulty: 'easy' | 'normal' | 'hard'
   */
  function generateBeatmap(difficulty) {
    const diff = difficulty || 'normal';
    const raw = [];
    let chordCounter = 1;

    function addNote(measure, beat, lane, opts) {
      const o = opts || {};
      const time = beatTime(measure, beat);
      if (time < 0.25 || time > 206.6) return;
      const duration = o.holdBeats ? o.holdBeats * BEAT_DUR : 0;
      const sec = getSectionAtMeasure(measure);
      raw.push({
        time,
        lane: ((lane % 4) + 4) % 4,
        duration,
        accent: Boolean(o.accent),
        chordId: o.chordId || 0,
        sectionId: sec.id,
        mood: sec.mood
      });
    }

    function addChord(measure, beat, lanes, opts) {
      const cid = chordCounter++;
      const o = Object.assign({}, opts || {}, { chordId: cid });
      for (let i = 0; i < lanes.length; i++) {
        addNote(measure, beat, lanes[i], o);
      }
    }

    // Helper: add a sequence of [beat, lane, holdBeats?, accent?]
    function seq(m, items) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const b = it[0];
        const lane = it[1];
        const hold = it[2] || 0;
        const accent = Boolean(it[3]);
        if (Array.isArray(lane)) {
          addChord(m, b, lane, { holdBeats: hold, accent });
        } else {
          addNote(m, b, lane, { holdBeats: hold, accent });
        }
      }
    }

    // =========================================================================
    // M00 - M03 : INTRO ("iPadの充電を確認してください" x2)
    // =========================================================================
    for (let m = 0; m <= 3; m++) {
      const even = m % 2 === 0;
      if (diff === 'easy') {
        if (even) seq(m, [[0, 0, 0, true], [2, 2]]);
        else seq(m, [[0, 1], [2, 3]]);
      } else if (diff === 'normal') {
        if (even) seq(m, [[0, 0, 0, true], [1.5, 1], [2.5, 2]]);
        else seq(m, [[0, 3], [1.5, 2], [2, 1], [3, 2]]);
      } else {
        if (even) seq(m, [[0, 0, 0, true], [1, 1], [1.5, 2], [2.5, 3], [3, 2]]);
        else seq(m, [[0, 1, 0, true], [1, 2], [1.5, 3], [2, 1], [3, 0]]);
      }
    }

    // =========================================================================
    // M04 - M07 : WARMUP ("ふーふーしてね / ぶりぶりしてね")
    // =========================================================================
    for (let m = 4; m <= 7; m++) {
      const k = m - 4;
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, k === 0 ? 0 : 1, 1.5, true], [2, k === 0 ? 2 : 3]]);
        else seq(m, [[0, 1], [2, 2], [3, 3]]);
      } else if (diff === 'normal') {
        if (k === 0) seq(m, [[0, 0, 1.5, true], [2, 2], [3, 3], [3.5, 2]]);
        if (k === 1) seq(m, [[0, 1, 0, true], [1.5, 2], [2, 3], [3, 1]]);
        if (k === 2) seq(m, [[0, 3, 1.5, true], [2, 1], [3, 0], [3.5, 1]]);
        if (k === 3) seq(m, [[0, 2, 0, true], [1.5, 1], [2, 0], [3, 2]]);
      } else {
        if (k === 0) seq(m, [[0, 0, 1.5, true], [2, 2], [2.5, 1], [3, 3], [3.5, 2]]);
        if (k === 1) seq(m, [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, 3], [3, 1], [3.5, 2]]);
        if (k === 2) seq(m, [[0, 3, 1.5, true], [2, 1], [2.5, 2], [3, 0], [3.5, 1]]);
        if (k === 3) seq(m, [[0, [1, 2], 0, true], [1, 0], [1.5, 1], [2, 2], [2.5, 3], [3, 1], [3.5, 2]]);
      }
    }

    // =========================================================================
    // M08 - M13 : VERSE 1 ("こうせいさんが死んでしまいます / 生き返ってしまいます")
    // =========================================================================
    for (let m = 8; m <= 13; m++) {
      const k = m - 8;
      if (m === 13) {
        // Dramatic break measure before pre-chorus
        if (diff === 'easy') seq(m, [[0, 0, 0, true], [2.5, 3]]);
        else if (diff === 'normal') seq(m, [[0, 0, 0, true], [1, 1], [2.5, 2], [3, 3]]);
        else seq(m, [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2.5, 0], [3, 1], [3.5, 2]]);
        continue;
      }
      if (diff === 'easy') {
        const lanes = [
          [0, 2], [1, 3], [0, 2], [3, 1], [0, 3]
        ][k];
        seq(m, [[0, lanes[0], 0, true], [2, lanes[1]]]);
      } else if (diff === 'normal') {
        const p = k % 2 === 0
          ? [[0, 0, 0, true], [1, 2], [2, 1, 0, true], [3, 3]]
          : [[0, 2, 0, true], [1.5, 3], [2, 1], [3, 0], [3.5, 2]];
        seq(m, p);
      } else {
        const p = k % 2 === 0
          ? [[0, [0, 2], 0, true], [0.5, 1], [1.5, 3], [2, [1, 3], 0, true], [3, 2], [3.5, 0]]
          : [[0, 0, 0, true], [1, 1], [1.5, 2], [2, 3, 0, true], [2.5, 1], [3, 2], [3.5, 0]];
        seq(m, p);
      }
    }

    // =========================================================================
    // M14 - M21 : PRE-CHORUS ("よく噛んでね / チーズも / コーンスープも くださいx3")
    // =========================================================================
    for (let m = 14; m <= 21; m++) {
      const k = m - 14;
      if (m === 21) {
        // Big dramatic "ください・ください・ください" hits right into Chorus 1!
        if (diff === 'easy') seq(m, [[0, 1, 0, true], [1, 2, 0, true], [3, 3, 0, true]]);
        else if (diff === 'normal') seq(m, [[0, [0, 3], 0, true], [1, [1, 2], 0, true], [3, [0, 3], 0, true]]);
        else seq(m, [[0, [0, 2], 0, true], [1, [1, 3], 0, true], [2, 1], [2.5, 2], [3, [0, 3], 0, true], [3.5, [1, 2]]]);
        continue;
      }
      if (diff === 'easy') {
        const laneA = k % 4;
        const laneB = (k + 2) % 4;
        if (k % 2 === 0) seq(m, [[0, laneA, 0, true], [2, laneB]]);
        else seq(m, [[0, laneA, 1.5]]);
      } else if (diff === 'normal') {
        if (k % 2 === 0) {
          const s = (k / 2) % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
          seq(m, [[0, s[0], 0, true], [1, s[1]], [2, s[2], 0, true], [3, s[3]]]);
        } else {
          const hLane = (k === 1 || k === 5) ? 2 : 1;
          seq(m, [[0, hLane, 1.5, true], [2, (hLane + 1) % 4], [3, (hLane + 2) % 4]]);
        }
      } else {
        if (k % 2 === 0) {
          const s = (k / 2) % 2 === 0 ? [0, 1, 2, 3, 2, 1] : [3, 2, 1, 0, 1, 2];
          seq(m, [[0, s[0], 0, true], [1, s[1]], [1.5, s[2]], [2, s[3], 0, true], [2.5, s[4]], [3, s[5]]]);
        } else {
          const h = (k === 1 || k === 5) ? 3 : 0;
          seq(m, [[0, h, 1.5, true], [2, 1], [2.5, 2], [3, 3 - h], [3.5, 1]]);
        }
      }
    }

    // =========================================================================
    // M22 - M29 : CHORUS 1 ("ママは大好き パパは大嫌い / ママは可愛い パパはぶりぶり")
    // =========================================================================
    for (let m = 22; m <= 29; m++) {
      const k = m - 22;
      const phrase = k % 4;
      if (diff === 'easy') {
        const map = [
          [[0, 0, 0, true], [1, 1], [2, 2], [3, 3]],
          [[0, 2, 0, true], [2, 1], [3, 0]],
          [[0, 3, 0, true], [1, 2], [2, 1], [3, 0]],
          [[0, 1, 0, true], [2, 2], [3, 3]]
        ][phrase];
        seq(m, map);
      } else if (diff === 'normal') {
        const map = [
          [[0, [0, 3], 0, true], [1, 1], [2, 2, 0, true], [2.5, 3], [3, 1]],
          [[0, 0, 0, true], [1, 2], [2, [1, 3], 0, true], [3, 2], [3.5, 1]],
          [[0, [1, 2], 0, true], [1, 0], [2, 3, 0, true], [2.5, 2], [3, 0]],
          [[0, 3, 0, true], [1, 1], [2, 2, 1.0, true], [3.5, 0]]
        ][phrase];
        seq(m, map);
      } else {
        const map = [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
          [[0, 0, 0, true], [0.5, 2], [1, 1], [1.5, 3], [2, [1, 2], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
          [[0, [1, 3], 0, true], [0.5, 2], [1, 0], [1.5, 1], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 0]],
          [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [1, 2], 1.0, true], [3.5, [0, 3]]]
        ][phrase];
        seq(m, map);
      }
    }

    // =========================================================================
    // M30 - M31 : BRIDGE 1 ("レオ・川筋 まさこも ぷりぷり")
    // =========================================================================
    if (diff === 'easy') {
      seq(30, [[0, 1, 0, true], [2, 2]]);
      seq(31, [[0, 0, 0, true], [1.5, 1], [3, 3]]);
    } else if (diff === 'normal') {
      seq(30, [[0, 1, 0, true], [1, 2], [2, 0], [3, 3]]);
      seq(31, [[0, [0, 3], 0, true], [1.5, 1], [2, 2], [3, 1], [3.5, 3]]);
    } else {
      seq(30, [[0, 0, 0, true], [1, 1], [1.5, 2], [2, 3], [3, 2], [3.5, 1]]);
      seq(31, [[0, [0, 3], 0, true], [1, 2], [1.5, [1, 2], 0, true], [2.5, 0], [3, 1], [3.5, 3]]);
    }

    // =========================================================================
    // M32 - M35 : VERSE 2 ("けんちゃこさん けんちゃこさん けんちゃこさんなんですね")
    // =========================================================================
    for (let m = 32; m <= 35; m++) {
      const even = m % 2 === 0;
      if (diff === 'easy') {
        if (even) seq(m, [[0, 0, 0, true], [1.5, 1], [3, 2]]);
        else seq(m, [[0, 3, 0, true], [2, 1]]);
      } else if (diff === 'normal') {
        if (even) seq(m, [[0, 0, 0, true], [1, 1], [1.5, 2], [2, 0, 0, true], [3, 3], [3.5, 2]]);
        else seq(m, [[0, 1, 0, true], [1, 3], [2, 2], [3, 0], [3.5, 1]]);
      } else {
        if (even) seq(m, [[0, [0, 2], 0, true], [1, 1], [1.5, 3], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]]);
        else seq(m, [[0, 3, 0, true], [0.5, 2], [1, 1], [2, [0, 3], 0, true], [2.5, 1], [3, 2], [3.5, 0]]);
      }
    }

    // =========================================================================
    // M36 - M42 : DANCE FLOOR ("けんちゃんダンスかい / みなちゃん / れおくん")
    // =========================================================================
    for (let m = 36; m <= 42; m++) {
      const k = m - 36;
      if (diff === 'easy') {
        const base = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, base[0], 0, true], [1, base[1]], [2, base[2]], [3, base[3]]]);
      } else if (diff === 'normal') {
        const patterns = [
          [[0, [0, 2], 0, true], [1, 1], [2, [1, 3], 0, true], [3, 2]],
          [[0, 0, 0, true], [1, 2], [1.5, 3], [2, 1, 0, true], [3, 0], [3.5, 2]],
          [[0, [1, 3], 0, true], [1, 2], [2, [0, 2], 0, true], [3, 1], [3.5, 3]]
        ];
        seq(m, patterns[k % patterns.length]);
      } else {
        const patterns = [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]],
          [[0, [0, 2], 0, true], [0.5, 3], [1, 1], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 3]],
          [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 0]]
        ];
        seq(m, patterns[k % patterns.length]);
      }
    }

    // =========================================================================
    // M43 : FUNKY GUITAR RIFF (Launch into Prism Fever!)
    // =========================================================================
    if (diff === 'easy') {
      seq(43, [[0.5, 0, 0, true], [1.5, 1], [2.5, 2], [3.5, 3]]);
    } else if (diff === 'normal') {
      seq(43, [[0.5, 0, 0, true], [1, 1], [1.5, 2], [2, 3], [2.5, 2], [3, 1], [3.5, 3]]);
    } else {
      seq(43, [[0, 0], [0.5, 1, 0, true], [1, 2], [1.5, 3, 0, true], [2, 2], [2.5, 1], [3, 0], [3.5, [1, 3], 0, true]]);
    }

    // =========================================================================
    // M44 - M55 : PRISM FEVER ("ブルーベリーアイ / ぶりぶりアイ / びちゃびちゃアイ / おさるさん")
    // =========================================================================
    for (let m = 44; m <= 55; m++) {
      const k = m - 44;
      const sub = k % 4;
      if (diff === 'easy') {
        const l0 = k % 2 === 0 ? 0 : 3;
        const l1 = k % 2 === 0 ? 1 : 2;
        const l2 = k % 2 === 0 ? 2 : 1;
        const l3 = k % 2 === 0 ? 3 : 0;
        if (m === 55) {
          seq(m, [[0, 0, 0, true], [1, 1], [2, 2], [3, 3]]);
        } else {
          seq(m, [[0, l0, 0, true], [1, l1], [2, l2], [3, l3]]);
        }
      } else if (diff === 'normal') {
        const pats = [
          [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, 0, 0, true], [3, 3], [3.5, 1]],
          [[0, 2, 0, true], [1, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 0]],
          [[0, [0, 2], 0, true], [1, 3], [1.5, 1], [2, 2, 0, true], [3, 1], [3.5, 0]],
          [[0, 3, 0, true], [1, 2], [2, [0, 3], 0, true], [3, 1]]
        ];
        seq(m, pats[sub]);
      } else {
        const pats = [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
          [[0, 0, 0, true], [0.5, 1], [1, 3], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
          [[0, [1, 2], 0, true], [0.5, 0], [1, 3], [1.5, 1], [2, [0, 3], 0, true], [2.5, 2], [3, 0], [3.5, 3]],
          [[0, 1, 0, true], [0.5, 2], [1, 3], [1.5, 1], [2, [0, 2], 0, true], [2.5, 3], [3, 1], [3.5, 0]]
        ];
        seq(m, pats[sub]);
      }
    }

    // =========================================================================
    // M56 - M65 : BRIGHT CLIMAX ("ぶりぶりマッチョ ぶりぶりけんちゃん")
    // =========================================================================
    for (let m = 56; m <= 65; m++) {
      const k = m - 56;
      const isHoldBar = (k === 1 || k === 5 || k === 9);
      if (m === 65) {
        // Energetic transition fill into Starry Night lullaby
        if (diff === 'easy') seq(m, [[0, 1, 0, true], [2, 2], [3, 3]]);
        else if (diff === 'normal') seq(m, [[0, [0, 3], 0, true], [1, 2], [2, 1], [3, 0], [3.5, 3]]);
        else seq(m, [[0, [0, 3], 0, true], [1, 2], [1.5, 1], [2, 0], [2.5, 1], [3, 2], [3.5, 3]]);
        continue;
      }
      if (diff === 'easy') {
        if (isHoldBar) seq(m, [[0, 1, 1.5, true], [2, 2], [3, 3]]);
        else seq(m, [[0, k % 2 === 0 ? 0 : 3, 0, true], [1, 1], [2, 2], [3, k % 2 === 0 ? 3 : 0]]);
      } else if (diff === 'normal') {
        if (isHoldBar) {
          const hl = k === 5 ? 2 : 1;
          seq(m, [[0, hl, 1.5, true], [2, [0, 3], 0, true], [3, 3 - hl], [3.5, hl]]);
        } else if (k % 2 === 0) {
          seq(m, [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, [1, 2], 0, true], [3, 0], [3.5, 3]]);
        } else {
          seq(m, [[0, 0, 0, true], [0.5, 1], [1, 2], [2, 3, 0, true], [2.5, 2], [3, 1]]);
        }
      } else {
        if (isHoldBar) {
          const hl = k === 5 ? 0 : 3;
          seq(m, [[0, hl, 1.5, true], [1, 3 - hl], [2, [1, 2], 0, true], [2.5, 0], [3, 3], [3.5, 1]]);
        } else if (k % 2 === 0) {
          seq(m, [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]]);
        } else {
          seq(m, [[0, [1, 2], 0, true], [0.5, 3], [1, 1], [1.5, 0], [2, [0, 3], 0, true], [2.5, 1], [3, 2], [3.5, 3]]);
        }
      }
    }

    // =========================================================================
    // M66 - M75 : STARRY NIGHT LULLABY ("うんちもれたから寝ます / おやすみなさい / ごちそうさまでした")
    // Dreamy sparse starlight drops & glowing hold ribbons!
    // =========================================================================
    for (let m = 66; m <= 75; m++) {
      const k = m - 66;
      const laneA = [0, 3, 1, 2, 0, 3, 2, 1, 0, 3][k];
      const laneB = [2, 1, 3, 0, 2, 1, 0, 3, 2, 1][k];
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, laneA, 1.5, true]]);
        else seq(m, [[0, laneA], [2, laneB]]);
      } else if (diff === 'normal') {
        if (k % 2 === 0) seq(m, [[0, laneA, 1.5, true], [2.5, laneB]]);
        else seq(m, [[0, laneA, 0, true], [1.5, laneB], [3, (laneB + 1) % 4]]);
      } else {
        if (k % 2 === 0) seq(m, [[0, laneA, 1.5, true], [2, laneB], [3, (laneB + 1) % 4], [3.5, (laneB + 2) % 4]]);
        else seq(m, [[0, laneA, 0, true], [1, (laneA + 1) % 4], [1.5, laneB], [2.5, (laneB + 2) % 4], [3.5, laneA]]);
      }
    }

    // =========================================================================
    // M76 - M79 : RISING AURORA BUILDUP ("ぶりぶりまーっちょー！！")
    // =========================================================================
    for (let m = 76; m <= 79; m++) {
      const k = m - 76;
      if (m === 79) {
        // Dramatic sustained soar into the Guitar Solo Supernova!
        if (diff === 'easy') seq(m, [[0, 1, 2.5, true], [3, 2]]);
        else if (diff === 'normal') seq(m, [[0, [0, 3], 2.0, true], [2.5, 1], [3, 2], [3.5, 3]]);
        else seq(m, [[0, [0, 3], 2.0, true], [2.5, 1], [3, 2], [3.25, 1], [3.5, [0, 3], 0, true]]);
        continue;
      }
      if (diff === 'easy') {
        seq(m, [[0, k % 2 === 0 ? 0 : 2, 1.0, true], [2, k % 2 === 0 ? 1 : 3, 1.0]]);
      } else if (diff === 'normal') {
        seq(m, [[0, k % 2 === 0 ? 0 : 3, 1.0, true], [1.5, 1], [2, k % 2 === 0 ? 2 : 1, 1.0, true], [3.5, 3]]);
      } else {
        seq(m, [
          [0, [0, 2], 0, true], [0.5, 1], [1, 3], [1.5, 2],
          [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]
        ]);
      }
    }

    // =========================================================================
    // M80 - M93 : GUITAR SOLO SUPERNOVA (E=0.19 peak energy climax!)
    // =========================================================================
    const soloPatternsNormal = [
      [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, 3, 0, true], [2.5, 2], [3, 1]],
      [[0, 0, 0, true], [0.5, 1], [1, 2], [2, [1, 3], 0, true], [3, 0], [3.5, 2]],
      [[0, [1, 2], 0, true], [1, 3], [1.5, 1], [2, 0, 0, true], [2.5, 1], [3, 2], [3.5, 3]],
      [[0, 3, 0, true], [1, 2], [1.5, 0], [2, [0, 3], 1.0, true], [3.5, 1]]
    ];
    const soloPatternsHard = [
      [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 2], [3.5, 0]],
      [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]],
      [[0, [0, 2], 0, true], [0.5, 3], [1, 1], [1.5, 2], [2, [0, 3], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
      [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, 2, 0, true], [2.5, 1], [3, [0, 3], 0, true], [3.5, [1, 2]]]
    ];

    for (let m = 80; m <= 93; m++) {
      const k = m - 80;
      if (diff === 'easy') {
        const wave = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, wave[0], 0, true], [1, wave[1]], [2, wave[2], 0, true], [3, wave[3]]]);
      } else if (diff === 'normal') {
        seq(m, soloPatternsNormal[k % soloPatternsNormal.length]);
      } else {
        seq(m, soloPatternsHard[k % soloPatternsHard.length]);
      }
    }

    // =========================================================================
    // M94 - M97 : ACOUSTIC OUTRO (Dramatic stop at M94, then warm glowing fade)
    // =========================================================================
    if (diff === 'easy') {
      seq(94, [[0, 0, 0, true], [2, 3, 0, true]]);
      seq(95, [[0, 1, 1.5]]);
      seq(96, [[0, 2, 1.5]]);
      seq(97, [[0, 1, 2.0, true]]);
    } else if (diff === 'normal') {
      seq(94, [[0, [0, 3], 0, true], [2, [1, 2], 0, true], [2.5, 3]]);
      seq(95, [[0, 0, 1.5, true], [2, 2]]);
      seq(96, [[0, 3, 1.5, true], [2, 1]]);
      seq(97, [[0, [1, 2], 2.0, true]]);
    } else {
      seq(94, [[0, [0, 3], 0, true], [0.5, 2], [1, 1], [2, [0, 3], 0, true], [2.5, 2], [3, 1]]);
      seq(95, [[0, 0, 1.5, true], [2, 1], [3, 2]]);
      seq(96, [[0, 3, 1.5, true], [2, 2], [3, 1]]);
      seq(97, [[0, [0, 3], 2.0, true]]);
    }

    // Sort chronologically, deduplicate/sanitize overlaps per lane for buttery playability
    raw.sort((a, b) => a.time - b.time || a.lane - b.lane);

    const laneEnd = [-1, -1, -1, -1];
    const cleaned = [];
    for (let i = 0; i < raw.length; i++) {
      const n = raw[i];
      if (n.time < laneEnd[n.lane] + 0.19) continue;
      n.id = cleaned.length;
      cleaned.push(n);
      laneEnd[n.lane] = n.time + n.duration;
    }

    // Re-validate chord links (only mark chordId if >=2 notes share same chordId after cleanup)
    const chordCounts = Object.create(null);
    for (let i = 0; i < cleaned.length; i++) {
      if (cleaned[i].chordId) {
        chordCounts[cleaned[i].chordId] = (chordCounts[cleaned[i].chordId] || 0) + 1;
      }
    }
    for (let i = 0; i < cleaned.length; i++) {
      if (cleaned[i].chordId && chordCounts[cleaned[i].chordId] < 2) {
        cleaned[i].chordId = 0;
      }
    }

    return {
      difficulty: diff,
      bpm: BPM,
      beatDur: BEAT_DUR,
      offset: OFFSET,
      duration: SONG_DURATION,
      sections: SECTIONS,
      notes: cleaned
    };
  }

  global.KenchanBeatmap = {
    BPM,
    BEAT_DUR,
    MEASURE_DUR,
    OFFSET,
    SONG_DURATION,
    SECTIONS,
    getSectionAtTime,
    generateBeatmap
  };
})(window);
