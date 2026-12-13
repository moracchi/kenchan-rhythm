/**
 * けんちゃんミュージック — Multi-Song Beatmap Engine
 * Song 1: けんちゃんミュージック (BPM 114.00, Offset 0.316s, 209.8s)
 * Song 2: Chess (Type Beat)   (BPM 112.68, Offset 0.182s, 142.07s)
 */
(function (global) {
  'use strict';

  const SONGS = [
    {
      id: 'kenchan-music',
      number: '01',
      title: 'けんちゃんミュージック',
      artist: 'オリジナルポップ',
      bpm: 114.0,
      bpmLabel: '114 BPM',
      duration: 209.8,
      endAt: 209.2,
      durationLabel: '3:29',
      offset: 0.316,
      audioUrl: 'assets/audio/kenchan-music.mp3',
      theme: 'prism',
      accentHex: '#00F5FF',
      sections: [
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
      ]
    },
    {
      id: 'chess-type-beat',
      number: '02',
      title: 'Chess (Type Beat)',
      artist: 'joyful, Karen Hinosyan',
      bpm: 112.68,
      bpmLabel: '113 BPM',
      duration: 142.07,
      endAt: 138.0,
      durationLabel: '2:22',
      offset: 0.182,
      audioUrl: 'assets/audio/chess-type-beat.mp3',
      theme: 'gold',
      accentHex: '#FFD447',
      sections: [
        { startM: 0,  endM: 0,  id: 'intro',     label: 'OPENING MOVE',    mood: 'accent' },
        { startM: 1,  endM: 8,  id: 'saxdrop1',  label: 'ELECTRO SAX',     mood: 'fever' },
        { startM: 9,  endM: 16, id: 'saxhigh1',  label: 'GOLDEN SWING',    mood: 'super' },
        { startM: 17, endM: 24, id: 'house',     label: 'HOUSE GROOVE',    mood: 'groove' },
        { startM: 25, endM: 32, id: 'brass',     label: 'BRASS FANFARE',   mood: 'build' },
        { startM: 33, endM: 40, id: 'piano',     label: 'PIANO INTERLUDE', mood: 'dreamy' },
        { startM: 41, endM: 48, id: 'saxdrop2',  label: 'SAX DROP II',     mood: 'fever' },
        { startM: 49, endM: 56, id: 'climax',    label: 'CHECKMATE CLIMAX',mood: 'super' },
        { startM: 57, endM: 64, id: 'outro',     label: 'VELVET OUTRO',    mood: 'calm' }
      ]
    }
  ];

  // Attach derived beatDur & measureDur
  SONGS.forEach((s) => {
    s.beatDur = 60 / s.bpm;
    s.measureDur = s.beatDur * 4;
  });

  function getSongById(songId) {
    for (let i = 0; i < SONGS.length; i++) {
      if (SONGS[i].id === songId) return SONGS[i];
    }
    return SONGS[0];
  }

  function getSectionAtMeasure(song, m) {
    const secs = song.sections;
    for (let i = 0; i < secs.length; i++) {
      if (m >= secs[i].startM && m <= secs[i].endM) return secs[i];
    }
    return secs[secs.length - 1];
  }

  function getSectionAtTime(songIdOrTime, maybeTime) {
    let song, t;
    if (typeof songIdOrTime === 'string') {
      song = getSongById(songIdOrTime);
      t = maybeTime;
    } else {
      song = SONGS[0];
      t = songIdOrTime;
    }
    if (t < song.offset) return song.sections[0];
    const m = Math.floor((t - song.offset) / song.measureDur);
    return getSectionAtMeasure(song, Math.max(0, m));
  }

  function createBuilder(song, maxNoteTime) {
    const raw = [];
    let chordCounter = 1;

    function beatTime(measure, beatOffset) {
      return song.offset + (measure * 4 + beatOffset) * song.beatDur;
    }

    function addNote(measure, beat, lane, opts) {
      const o = opts || {};
      const time = beatTime(measure, beat);
      if (time < 0.14 || time > maxNoteTime) return;
      const duration = o.holdBeats ? o.holdBeats * song.beatDur : 0;
      const sec = getSectionAtMeasure(song, measure);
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

    function finalize(difficulty) {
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
        songId: song.id,
        song,
        difficulty,
        bpm: song.bpm,
        beatDur: song.beatDur,
        offset: song.offset,
        duration: song.duration,
        endAt: song.endAt,
        sections: song.sections,
        notes: cleaned
      };
    }

    return { seq, finalize };
  }

  // ===========================================================================
  // SONG 1 CHART: けんちゃんミュージック (BPM 114.00)
  // ===========================================================================
  function buildKenchanMusicChart(song, diff) {
    const { seq, finalize } = createBuilder(song, 206.6);

    // M00 - M03 : INTRO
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

    // M04 - M07 : WARMUP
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

    // M08 - M13 : VERSE 1
    for (let m = 8; m <= 13; m++) {
      const k = m - 8;
      if (m === 13) {
        if (diff === 'easy') seq(m, [[0, 0, 0, true], [2.5, 3]]);
        else if (diff === 'normal') seq(m, [[0, 0, 0, true], [1, 1], [2.5, 2], [3, 3]]);
        else seq(m, [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2.5, 0], [3, 1], [3.5, 2]]);
        continue;
      }
      if (diff === 'easy') {
        const lanes = [[0, 2], [1, 3], [0, 2], [3, 1], [0, 3]][k];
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

    // M14 - M21 : PRE-CHORUS
    for (let m = 14; m <= 21; m++) {
      const k = m - 14;
      if (m === 21) {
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

    // M22 - M29 : CHORUS 1
    for (let m = 22; m <= 29; m++) {
      const k = m - 22;
      const phrase = k % 4;
      if (diff === 'easy') {
        seq(m, [
          [[0, 0, 0, true], [1, 1], [2, 2], [3, 3]],
          [[0, 2, 0, true], [2, 1], [3, 0]],
          [[0, 3, 0, true], [1, 2], [2, 1], [3, 0]],
          [[0, 1, 0, true], [2, 2], [3, 3]]
        ][phrase]);
      } else if (diff === 'normal') {
        seq(m, [
          [[0, [0, 3], 0, true], [1, 1], [2, 2, 0, true], [2.5, 3], [3, 1]],
          [[0, 0, 0, true], [1, 2], [2, [1, 3], 0, true], [3, 2], [3.5, 1]],
          [[0, [1, 2], 0, true], [1, 0], [2, 3, 0, true], [2.5, 2], [3, 0]],
          [[0, 3, 0, true], [1, 1], [2, 2, 1.0, true], [3.5, 0]]
        ][phrase]);
      } else {
        seq(m, [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
          [[0, 0, 0, true], [0.5, 2], [1, 1], [1.5, 3], [2, [1, 2], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
          [[0, [1, 3], 0, true], [0.5, 2], [1, 0], [1.5, 1], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 0]],
          [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [1, 2], 1.0, true], [3.5, [0, 3]]]
        ][phrase]);
      }
    }

    // M30 - M31 : BRIDGE 1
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

    // M32 - M35 : VERSE 2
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

    // M36 - M42 : DANCE FLOOR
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

    // M43 : FUNKY GUITAR RIFF
    if (diff === 'easy') seq(43, [[0.5, 0, 0, true], [1.5, 1], [2.5, 2], [3.5, 3]]);
    else if (diff === 'normal') seq(43, [[0.5, 0, 0, true], [1, 1], [1.5, 2], [2, 3], [2.5, 2], [3, 1], [3.5, 3]]);
    else seq(43, [[0, 0], [0.5, 1, 0, true], [1, 2], [1.5, 3, 0, true], [2, 2], [2.5, 1], [3, 0], [3.5, [1, 3], 0, true]]);

    // M44 - M55 : PRISM FEVER
    for (let m = 44; m <= 55; m++) {
      const k = m - 44;
      const sub = k % 4;
      if (diff === 'easy') {
        const l = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, l[0], 0, true], [1, l[1]], [2, l[2]], [3, l[3]]]);
      } else if (diff === 'normal') {
        seq(m, [
          [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, 0, 0, true], [3, 3], [3.5, 1]],
          [[0, 2, 0, true], [1, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 0]],
          [[0, [0, 2], 0, true], [1, 3], [1.5, 1], [2, 2, 0, true], [3, 1], [3.5, 0]],
          [[0, 3, 0, true], [1, 2], [2, [0, 3], 0, true], [3, 1]]
        ][sub]);
      } else {
        seq(m, [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
          [[0, 0, 0, true], [0.5, 1], [1, 3], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
          [[0, [1, 2], 0, true], [0.5, 0], [1, 3], [1.5, 1], [2, [0, 3], 0, true], [2.5, 2], [3, 0], [3.5, 3]],
          [[0, 1, 0, true], [0.5, 2], [1, 3], [1.5, 1], [2, [0, 2], 0, true], [2.5, 3], [3, 1], [3.5, 0]]
        ][sub]);
      }
    }

    // M56 - M65 : BRIGHT CLIMAX
    for (let m = 56; m <= 65; m++) {
      const k = m - 56;
      const isHoldBar = (k === 1 || k === 5 || k === 9);
      if (m === 65) {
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

    // M66 - M75 : STARRY NIGHT LULLABY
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

    // M76 - M79 : RISING AURORA BUILDUP
    for (let m = 76; m <= 79; m++) {
      const k = m - 76;
      if (m === 79) {
        if (diff === 'easy') seq(m, [[0, 1, 2.5, true], [3, 2]]);
        else if (diff === 'normal') seq(m, [[0, [0, 3], 2.0, true], [2.5, 1], [3, 2], [3.5, 3]]);
        else seq(m, [[0, [0, 3], 2.0, true], [2.5, 1], [3, 2], [3.25, 1], [3.5, [0, 3], 0, true]]);
        continue;
      }
      if (diff === 'easy') seq(m, [[0, k % 2 === 0 ? 0 : 2, 1.0, true], [2, k % 2 === 0 ? 1 : 3, 1.0]]);
      else if (diff === 'normal') seq(m, [[0, k % 2 === 0 ? 0 : 3, 1.0, true], [1.5, 1], [2, k % 2 === 0 ? 2 : 1, 1.0, true], [3.5, 3]]);
      else seq(m, [[0, [0, 2], 0, true], [0.5, 1], [1, 3], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]]);
    }

    // M80 - M93 : GUITAR SOLO SUPERNOVA
    const soloN = [
      [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, 3, 0, true], [2.5, 2], [3, 1]],
      [[0, 0, 0, true], [0.5, 1], [1, 2], [2, [1, 3], 0, true], [3, 0], [3.5, 2]],
      [[0, [1, 2], 0, true], [1, 3], [1.5, 1], [2, 0, 0, true], [2.5, 1], [3, 2], [3.5, 3]],
      [[0, 3, 0, true], [1, 2], [1.5, 0], [2, [0, 3], 1.0, true], [3.5, 1]]
    ];
    const soloH = [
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
      } else if (diff === 'normal') seq(m, soloN[k % soloN.length]);
      else seq(m, soloH[k % soloH.length]);
    }

    // M94 - M97 : ACOUSTIC OUTRO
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

    return finalize(diff);
  }

  // ===========================================================================
  // SONG 2 CHART: Chess (Type Beat) (BPM 112.68, Offset 0.182s)
  // ===========================================================================
  function buildChessChart(song, diff) {
    const { seq, finalize } = createBuilder(song, 134.8);

    // M00 : OPENING MOVE — 4 bold iconic piano chord stabs launching into the sax drop!
    if (diff === 'easy') {
      seq(0, [[0, 0, 0, true], [1, 1], [2, 2], [3, 3, 0, true]]);
    } else if (diff === 'normal') {
      seq(0, [[0, 0, 0, true], [1, 1], [2, 2, 0, true], [3, [1, 3], 0, true]]);
    } else {
      seq(0, [[0, [0, 2], 0, true], [1, [1, 3]], [2, [0, 3], 0, true], [3, [1, 2], 0, true], [3.5, 3]]);
    }

    // M01 - M08 : ELECTRO SAX DROP 1 — Infectious bouncy jazz-house sax hook!
    const saxDropN = [
      [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, 3, 0, true], [3, 1], [3.5, 2]],
      [[0, 0, 0, true], [1, 2], [2, [1, 3], 0, true], [2.5, 2], [3, 0]],
      [[0, [1, 2], 0, true], [1, 0], [1.5, 1], [2, 3, 0, true], [3, 2], [3.5, 1]],
      [[0, 3, 0, true], [1, 2], [2, [0, 2], 0, true], [2.5, 1], [3, 3]]
    ];
    const saxDropH = [
      [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
      [[0, 0, 0, true], [0.5, 2], [1, 1], [1.5, 3], [2, [1, 2], 0, true], [2.5, 3], [3, 1], [3.5, 0]],
      [[0, [1, 3], 0, true], [0.5, 2], [1, 0], [1.5, 1], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 2]],
      [[0, 3, 0, true], [0.5, 1], [1, 2], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, [1, 2]]]
    ];
    for (let m = 1; m <= 8; m++) {
      const k = m - 1;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, saxDropN[k % 4]);
      } else {
        seq(m, saxDropH[k % 4]);
      }
    }

    // M09 - M16 : GOLDEN SWING (High-octave soaring sax melody!)
    for (let m = 9; m <= 16; m++) {
      const k = m - 9;
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, 2, 0, true], [1, 3], [2, 1, 0, true], [3, 0]]);
        else seq(m, [[0, 1, 1.0, true], [2, 2], [3, 3]]);
      } else if (diff === 'normal') {
        const pats = [
          [[0, [0, 2], 0, true], [1, 3], [1.5, 2], [2, [1, 3], 0, true], [3, 0], [3.5, 1]],
          [[0, 2, 0, true], [0.5, 3], [1, 1], [2, 0, 1.0, true], [3.5, 2]],
          [[0, [1, 3], 0, true], [1, 2], [1.5, 0], [2, [0, 2], 0, true], [3, 3], [3.5, 1]],
          [[0, 1, 0, true], [1, 2], [2, [0, 3], 1.0, true], [3.5, 2]]
        ];
        seq(m, pats[k % 4]);
      } else {
        const pats = [
          [[0, [0, 3], 0, true], [0.5, 2], [1, 1], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 2], [3.5, 0]],
          [[0, 1, 0, true], [0.5, 2], [1, 3], [1.5, 2], [2, [0, 3], 1.0, true], [3.5, [1, 2]]],
          [[0, [1, 2], 0, true], [0.5, 0], [1, 3], [1.5, 1], [2, [0, 2], 0, true], [2.5, 3], [3, 1], [3.5, 2]],
          [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2], [3, 1], [3.5, [0, 3]]]
        ];
        seq(m, pats[k % 4]);
      }
    }

    // M17 - M24 : HOUSE GROOVE (Deep bass + slick percussive house piano!)
    for (let m = 17; m <= 24; m++) {
      const k = m - 17;
      if (diff === 'easy') {
        const a = k % 4;
        const b = (k + 2) % 4;
        seq(m, [[0, a, 0, true], [1.5, b], [2.5, (a + 1) % 4]]);
      } else if (diff === 'normal') {
        if (k % 2 === 0) seq(m, [[0, [0, 3], 0, true], [1, 2], [1.5, 1], [2, 0, 0, true], [3, 2], [3.5, 3]]);
        else seq(m, [[0, 1, 0, true], [1, 3], [2, [0, 2], 0, true], [2.5, 1], [3.5, 3]]);
      } else {
        if (k % 2 === 0) seq(m, [[0, [0, 3], 0, true], [0.5, 2], [1.5, 1], [2, [0, 2], 0, true], [2.5, 3], [3, 1], [3.5, 0]]);
        else seq(m, [[0, [1, 2], 0, true], [1, 0], [1.5, 3], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]]);
      }
    }

    // M25 - M32 : BRASS FANFARE (Sweeping majestic brass chords + radiant hold ribbons!)
    for (let m = 25; m <= 32; m++) {
      const k = m - 25;
      const isHold = k % 2 === 0;
      if (diff === 'easy') {
        if (isHold) seq(m, [[0, (k / 2) % 2 === 0 ? 0 : 3, 1.5, true], [2, 2], [3, 1]]);
        else seq(m, [[0, 1, 0, true], [2, 2], [3, 3]]);
      } else if (diff === 'normal') {
        if (isHold) {
          const hl = (k / 2) % 2 === 0 ? 0 : 3;
          seq(m, [[0, hl, 1.5, true], [2, [1, 2], 0, true], [3, 3 - hl]]);
        } else {
          seq(m, [[0, [0, 3], 0, true], [1, 1], [2, [1, 2], 0, true], [3, 2], [3.5, 0]]);
        }
      } else {
        if (isHold) {
          const hl = (k / 2) % 2 === 0 ? 0 : 3;
          seq(m, [[0, hl, 1.5, true], [1, 3 - hl], [2, [1, 2], 0, true], [2.5, 0], [3, 3], [3.5, 1]]);
        } else {
          seq(m, [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]]);
        }
      }
    }

    // M33 - M40 : PIANO INTERLUDE (Iconic bouncing solo chess piano riff!)
    for (let m = 33; m <= 40; m++) {
      const k = m - 33;
      if (m === 40) {
        // Dramatic quiet breath before the MASSIVE second sax drop at M41!
        if (diff === 'easy') seq(m, [[0, 1, 1.5, true], [2.5, 2]]);
        else if (diff === 'normal') seq(m, [[0, 0, 1.0, true], [1.5, 1], [2.5, 2], [3, 3, 0, true]]);
        else seq(m, [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2.5, 2], [3, 1], [3.5, [0, 3], 0, true]]);
        continue;
      }
      const asc = k % 2 === 0;
      if (diff === 'easy') {
        seq(m, asc
          ? [[0.5, 0, 0, true], [1.5, 1], [2.5, 2], [3.5, 3]]
          : [[0.5, 3, 0, true], [1.5, 2], [2.5, 1], [3.5, 0]]);
      } else if (diff === 'normal') {
        seq(m, asc
          ? [[0, 0, 0, true], [0.5, 1], [1.5, 2], [2, 3, 0, true], [2.5, 2], [3.5, 1]]
          : [[0, 3, 0, true], [0.5, 2], [1.5, 1], [2, 0, 0, true], [2.5, 1], [3.5, 2]]);
      } else {
        seq(m, asc
          ? [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, 2, 0, true], [2.5, 1], [3, 2], [3.5, 3]]
          : [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, 1, 0, true], [2.5, 2], [3, 1], [3.5, 0]]);
      }
    }

    // M41 - M48 : SAX DROP II (Explosive return of the main electro-sax groove!)
    for (let m = 41; m <= 48; m++) {
      const k = m - 41;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 2, 1, 3] : [3, 1, 2, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, saxDropN[k % 4]);
      } else {
        seq(m, saxDropH[k % 4]);
      }
    }

    // M49 - M56 : CHECKMATE CLIMAX (High-energy finale sax showcase!)
    for (let m = 49; m <= 56; m++) {
      const k = m - 49;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        const pats = [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]],
          [[0, [1, 2], 0, true], [1, 0], [1.5, 3], [2, [0, 2], 0, true], [3, 1], [3.5, 3]],
          [[0, [0, 2], 0, true], [0.5, 1], [1, 3], [2, [1, 2], 0, true], [2.5, 0], [3, 2], [3.5, 3]],
          [[0, 3, 0, true], [1, 2], [1.5, 1], [2, [0, 3], 1.0, true], [3.5, [1, 2]]]
        ];
        seq(m, pats[k % 4]);
      } else {
        const pats = [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 0]],
          [[0, [1, 2], 0, true], [0.5, 3], [1, 0], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
          [[0, [0, 2], 0, true], [0.5, 3], [1, 1], [1.5, 0], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 3]],
          [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [1, 2], 0, true], [2.5, 0], [3, [0, 3], 0, true], [3.5, [1, 2]]]
        ];
        seq(m, pats[k % 4]);
      }
    }

    // M57 - M63 : VELVET OUTRO (Gentle fading electric piano chords into the starry sky)
    if (diff === 'easy') {
      seq(57, [[0, 0, 1.5, true], [2, 2]]);
      seq(58, [[0, 1, 1.5]]);
      seq(59, [[0, 2, 1.5]]);
      seq(60, [[0, 3, 1.5]]);
      seq(61, [[0, 1, 2.0, true]]);
      seq(62, [[0, 2, 2.0, true]]);
    } else if (diff === 'normal') {
      seq(57, [[0, [0, 3], 1.0, true], [2, 1], [3, 2]]);
      seq(58, [[0, 0, 1.5, true], [2.5, 3]]);
      seq(59, [[0, 1, 1.5], [2.5, 2]]);
      seq(60, [[0, 3, 1.5], [2.5, 1]]);
      seq(61, [[0, 0, 1.5], [2, 2]]);
      seq(62, [[0, [1, 2], 2.5, true]]);
    } else {
      seq(57, [[0, [0, 3], 0, true], [0.5, 2], [1, 1], [2, 0, 1.0, true], [3.5, 3]]);
      seq(58, [[0, 1, 1.5, true], [2, 2], [3, 3]]);
      seq(59, [[0, 2, 1.5], [2, 1], [3, 0]]);
      seq(60, [[0, 3, 1.5], [2, 2], [3, 1]]);
      seq(61, [[0, 0, 1.5], [2, 1], [3, 2]]);
      seq(62, [[0, [0, 3], 2.5, true]]);
    }

    return finalize(diff);
  }

  function generateBeatmap(songIdOrDiff, maybeDiff) {
    let songId = 'kenchan-music';
    let diff = 'normal';
    if (maybeDiff !== undefined) {
      songId = songIdOrDiff || 'kenchan-music';
      diff = maybeDiff || 'normal';
    } else if (songIdOrDiff === 'easy' || songIdOrDiff === 'normal' || songIdOrDiff === 'hard') {
      diff = songIdOrDiff;
    } else if (songIdOrDiff) {
      songId = songIdOrDiff;
    }

    const song = getSongById(songId);
    if (song.id === 'chess-type-beat') {
      return buildChessChart(song, diff);
    }
    return buildKenchanMusicChart(song, diff);
  }

  global.KenchanBeatmap = {
    SONGS,
    // Keep legacy top-level constants referencing Song 1 for backwards safety
    BPM: SONGS[0].bpm,
    BEAT_DUR: SONGS[0].beatDur,
    MEASURE_DUR: SONGS[0].measureDur,
    OFFSET: SONGS[0].offset,
    SONG_DURATION: SONGS[0].duration,
    getSongById,
    getSectionAtTime,
    generateBeatmap
  };
})(window);
