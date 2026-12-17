/**
 * けんちゃんミュージック — Multi-Song Beatmap Engine
 * Song 1: けんちゃんミュージック (BPM 114.00, Offset 0.316s, 209.8s)
 * Song 2: Chess (Type Beat)   (BPM 112.68, Offset 0.182s, 142.07s)
 * Song 3: トルコ行進曲          (BPM 120.00, Offset 0.742s, 224.98s — Public Domain)
 * Song 4: 天国と地獄（カンカン）  (160–215 BPM Live Orchestra BeatMap, 106.89s — Public Domain)
 * Song 5: Neon Laser Horizon  (BPM 160.00, Offset 0.022s, 178.57s — CC BY 4.0)
 */
(function (global) {
  'use strict';

  // Exact DP-tracked orchestral beat timestamps for Offenbach's Can-Can (160 -> 215 BPM accelerando)
  // Calibrated by -4ms via 500fps transient onset cross-correlation
  const CAN_CAN_BEATS = [
    1.03, 1.39, 1.75, 2.09,   2.44, 2.83, 3.19, 3.56,   3.92, 4.27, 4.63, 4.97,   5.32, 5.68, 6.07, 6.47,
    6.84, 7.24, 7.63, 8.01,   8.40, 8.80, 9.18, 9.59,  10.04,10.43,10.78,11.11,  11.46,11.80,12.21,12.58,
   12.94,13.29,13.63,14.00,  14.38,14.77,15.15,15.56,  15.92,16.27,16.61,16.93,  17.29,17.62,17.95,18.31,
   18.68,19.03,19.36,19.70,  20.05,20.37,20.72,21.07,  21.39,21.75,22.07,22.43,  22.80,23.13,23.46,23.79,
   24.15,24.48,24.81,25.16,  25.55,25.90,26.23,26.55,  26.89,27.20,27.55,27.94,  28.26,28.61,28.93,29.26,
   29.60,29.96,30.32,30.66,  30.96,31.27,31.57,31.93,  32.30,32.66,33.02,33.38,  33.70,33.98,34.31,34.63,
   34.92,35.23,35.54,35.90,  36.22,36.59,36.91,37.20,  37.50,37.77,38.08,38.43,  38.80,39.12,39.46,39.78,
   40.14,40.46,40.76,41.11,  41.48,41.88,42.23,42.53,  42.88,43.29,43.60,43.91,  44.23,44.60,44.94,45.28,
   45.63,45.98,46.33,46.66,  46.95,47.30,47.59,48.00,  48.37,48.70,49.09,49.46,  49.84,50.20,50.56,50.94,
   51.27,51.59,51.88,52.20,  52.55,52.90,53.20,53.52,  53.88,54.27,54.65,54.98,  55.37,55.77,56.15,56.49,
   56.84,57.19,57.52,57.88,  58.28,58.67,59.09,59.42,  59.77,60.13,60.56,60.90,  61.22,61.57,61.90,62.24,
   62.59,62.98,63.39,63.79,  64.16,64.46,64.83,65.14,  65.44,65.75,66.05,66.39,  66.75,67.08,67.43,67.78,
   68.07,68.42,68.72,69.04,  69.39,69.74,70.06,70.38,  70.69,71.05,71.36,71.72,  72.10,72.44,72.78,73.09,
   73.36,73.67,74.03,74.41,  74.72,75.03,75.39,75.70,  76.06,76.37,76.66,76.99,  77.34,77.65,77.98,78.30,
   78.64,78.93,79.20,79.51,  79.81,80.17,80.49,80.81,  81.10,81.41,81.72,82.03,  82.33,82.60,82.91,83.25,
   83.54,83.82,84.13,84.41,  84.67,84.94,85.20,85.54,  85.80,86.05,86.33,86.63,  86.91,87.27,87.58,87.86,
   88.19,88.47,88.73,89.01,  89.24,89.54,89.85,90.15,  90.42,90.70,90.98,91.30,  91.61,91.91,92.17,92.45,
   92.72,92.99,93.27,93.58,  93.84,94.10,94.36,94.65,  94.91,95.21,95.44,95.72,  96.03,96.29,96.50,96.76,
   97.00,97.31,97.61,97.92,  98.17,98.47,98.78,99.11,  99.39,99.69,99.97,100.22,100.48,100.75,101.05,101.37,
  101.65,101.92,102.18,102.44,102.75,103.05,103.31,103.62,103.95,104.25,104.53,104.81,105.14,105.42
  ].map((t) => Number((t - 0.004).toFixed(3)));

  const SONGS = [
    {
      id: 'kenchan-music',
      number: '01',
      title: 'けんちゃんミュージック',
      artist: 'オリジナルポップ',
      licenseBadge: 'ORIGINAL',
      credit: 'けんちゃんミュージック オリジナル楽曲',
      bpm: 114.0,
      bpmLabel: '114 BPM',
      duration: 209.8,
      endAt: 209.2,
      durationLabel: '3:29',
      offset: 0.308,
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
      licenseBadge: 'FEATURED',
      credit: 'Chess (Type Beat) — joyful, Karen Hinosyan',
      bpm: 112.68,
      bpmLabel: '113 BPM',
      duration: 142.07,
      endAt: 136.0,
      durationLabel: '2:22',
      offset: 0.199,
      offsetShifts: [{ fromBeat: 19, deltaSec: -0.023 }],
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
    },
    {
      id: 'turkish-march',
      number: '03',
      title: 'トルコ行進曲',
      artist: 'W.A. モーツァルト',
      licenseBadge: 'Public Domain',
      credit: 'W.A. Mozart — Rondo Alla Turca (Public Domain / Wikimedia Commons)',
      bpm: 120.0,
      bpmLabel: '120 BPM',
      duration: 224.98,
      endAt: 223.8,
      durationLabel: '3:45',
      offset: 0.733,
      audioUrl: 'assets/audio/turkish-march.mp3',
      theme: 'sapphire',
      accentHex: '#38BDF8',
      sections: [
        { startM: 0,  endM: 7,   id: 'themeA1',   label: 'ALLA TURCA THEME',  mood: 'playful' },
        { startM: 8,  endM: 23,  id: 'themeB1',   label: 'CRYSTAL MARCH',     mood: 'groove' },
        { startM: 24, endM: 31,  id: 'fanfare1',  label: 'ROYAL FANFARE',     mood: 'fever' },
        { startM: 32, endM: 39,  id: 'trio1',     label: 'SAPPHIRE TRIO',     mood: 'dreamy' },
        { startM: 40, endM: 55,  id: 'trio2',     label: 'PIANO CASCADE',     mood: 'build' },
        { startM: 56, endM: 63,  id: 'fanfare2',  label: 'JANISSARY CHORUS',  mood: 'fever' },
        { startM: 64, endM: 71,  id: 'repriseA',  label: 'MARCH REPRISE',     mood: 'playful' },
        { startM: 72, endM: 87,  id: 'repriseB',  label: 'GRAND VARIATION',   mood: 'groove' },
        { startM: 88, endM: 95,  id: 'climax',    label: 'FORTISSIMO CLIMAX', mood: 'super' },
        { startM: 96, endM: 111, id: 'coda',      label: 'TURKISH CODA',      mood: 'super' }
      ]
    },
    {
      id: 'can-can',
      number: '04',
      title: '天国と地獄（カンカン）',
      artist: 'J. オッフェンバック',
      licenseBadge: 'Public Domain',
      credit: 'J. Offenbach — Orpheus in the Underworld: Can-Can (Public Domain / Musopen)',
      bpm: 180.0,
      bpmLabel: '160–215 BPM',
      duration: 106.89,
      endAt: 106.6,
      durationLabel: '1:47',
      offset: 1.026,
      beatTimes: CAN_CAN_BEATS,
      audioUrl: 'assets/audio/can-can.mp3',
      theme: 'ruby',
      accentHex: '#FF2E63',
      sections: [
        { startM: 0,  endM: 9,  id: 'overture',  label: 'CURTAIN RISE',      mood: 'calm' },
        { startM: 10, endM: 16, id: 'fanfare',   label: 'GALOP OVERTURE',    mood: 'build' },
        { startM: 17, endM: 36, id: 'cancan1',   label: 'CAN-CAN CARNIVAL',  mood: 'fever' },
        { startM: 37, endM: 44, id: 'interlude', label: 'VELVET INTERLUDE',  mood: 'dreamy' },
        { startM: 45, endM: 59, id: 'cancan2',   label: 'ENCORE GALOP',      mood: 'fever' },
        { startM: 60, endM: 79, id: 'finale',    label: 'PRESTO FINALE',     mood: 'super' }
      ]
    },
    {
      id: 'neon-laser-horizon',
      number: '05',
      title: 'Neon Laser Horizon',
      artist: 'Kevin MacLeod',
      licenseBadge: 'CC BY 4.0',
      credit: 'Music: "Neon Laser Horizon" by Kevin MacLeod (incompetech.com) — CC BY 4.0',
      bpm: 160.0,
      bpmLabel: '160 BPM',
      duration: 178.57,
      endAt: 172.8,
      durationLabel: '2:58',
      offset: 0.017,
      audioUrl: 'assets/audio/neon-laser-horizon.mp3',
      theme: 'neon',
      accentHex: '#FF2E93',
      sections: [
        { startM: 0,   endM: 3,   id: 'intro',     label: 'LASER IGNITION',    mood: 'accent' },
        { startM: 4,   endM: 8,   id: 'pulse',     label: 'NEON PULSE',        mood: 'groove' },
        { startM: 9,   endM: 15,  id: 'drive1',    label: 'HYPER DRIVE',       mood: 'fever' },
        { startM: 16,  endM: 24,  id: 'highway',   label: 'CYBER HIGHWAY',     mood: 'groove' },
        { startM: 25,  endM: 31,  id: 'chorus1',   label: 'LASER CHORUS',      mood: 'super' },
        { startM: 32,  endM: 41,  id: 'synthwave', label: 'SYNTHWAVE DRIFT',   mood: 'fever' },
        { startM: 42,  endM: 49,  id: 'midnight',  label: 'MIDNIGHT HORIZON',  mood: 'dreamy' },
        { startM: 50,  endM: 56,  id: 'buildup',   label: 'RISING BEAM',       mood: 'build' },
        { startM: 57,  endM: 65,  id: 'overdrive', label: 'OVERDRIVE FEVER',   mood: 'super' },
        { startM: 66,  endM: 73,  id: 'supernova', label: 'PRISM SUPERNOVA',   mood: 'super' },
        { startM: 74,  endM: 80,  id: 'runner',    label: 'NEON RUNNER',       mood: 'fever' },
        { startM: 81,  endM: 90,  id: 'starlight', label: 'STARLIGHT BREAK',   mood: 'dreamy' },
        { startM: 91,  endM: 105, id: 'final',     label: 'FINAL HORIZON',     mood: 'super' },
        { startM: 106, endM: 115, id: 'outro',     label: 'NEON AFTERGLOW',    mood: 'calm' }
      ]
    },
    {
      id: 'happy-birthday',
      number: '06',
      title: 'ハッピーバースデー トゥー ユー',
      artist: 'Luminous Prism Mix',
      licenseBadge: 'Public Domain',
      credit: 'Happy Birthday to You (Public Domain Melody / Original Prism Mix)',
      bpm: 132.0,
      bpmLabel: '132 BPM',
      beatsPerMeasure: 3,
      duration: 33.8,
      endAt: 33.4,
      durationLabel: '0:34',
      offset: 0.500,
      audioUrl: 'assets/audio/happy-birthday.wav',
      theme: 'birthday',
      accentHex: '#FF77C8',
      sections: [
        { startM: 0,  endM: 1,  id: 'intro',   label: 'BIRTHDAY SPARKLE',  mood: 'calm' },
        { startM: 2,  endM: 9,  id: 'verse1',  label: 'MUSIC BOX WALTZ',   mood: 'playful' },
        { startM: 10, endM: 11, id: 'bridge',  label: 'PRISM KEY CHANGE',  mood: 'build' },
        { startM: 12, endM: 19, id: 'verse2',  label: 'BIRTHDAY PARTY!',   mood: 'fever' },
        { startM: 20, endM: 23, id: 'finale',  label: 'GRAND CELEBRATION', mood: 'super' }
      ]
    }
  ];

  // Attach derived beatDur & measureDur (supports 4/4 and 3/4 waltz meters!)
  SONGS.forEach((s) => {
    s.beatsPerMeasure = s.beatsPerMeasure || 4;
    s.beatDur = 60 / s.bpm;
    s.measureDur = s.beatDur * s.beatsPerMeasure;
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

  function getBeatTime(song, beatFloat) {
    const bt = song.beatTimes;
    if (bt && bt.length >= 2) {
      if (beatFloat <= 0) {
        return bt[0] + beatFloat * (bt[1] - bt[0]);
      }
      const idx = Math.floor(beatFloat);
      const frac = beatFloat - idx;
      if (idx >= bt.length - 1) {
        const lastStep = bt[bt.length - 1] - bt[bt.length - 2];
        return bt[bt.length - 1] + (beatFloat - (bt.length - 1)) * lastStep;
      }
      return bt[idx] + (bt[idx + 1] - bt[idx]) * frac;
    }
    let shift = 0;
    if (song.offsetShifts && song.offsetShifts.length) {
      for (let i = 0; i < song.offsetShifts.length; i++) {
        if (beatFloat >= song.offsetShifts[i].fromBeat) {
          shift += song.offsetShifts[i].deltaSec;
        }
      }
    }
    return song.offset + shift + beatFloat * song.beatDur;
  }

  function getBeatIndexAtTime(song, t) {
    const bt = song.beatTimes;
    if (bt && bt.length >= 2) {
      if (t <= bt[0]) return 0;
      let lo = 0;
      let hi = bt.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (bt[mid] <= t) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    }
    if (t < song.offset) return 0;
    return Math.floor((t - song.offset) / song.beatDur);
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
    const beatsPerBar = song.beatsPerMeasure || 4;
    const m = Math.floor(getBeatIndexAtTime(song, t) / beatsPerBar);
    return getSectionAtMeasure(song, Math.max(0, m));
  }

  function createBuilder(song, maxNoteTime) {
    const raw = [];
    let chordCounter = 1;
    const beatsPerBar = song.beatsPerMeasure || 4;

    function beatTime(measure, beatOffset) {
      return getBeatTime(song, measure * beatsPerBar + beatOffset);
    }

    function addNote(measure, beat, lane, opts) {
      const o = opts || {};
      const time = beatTime(measure, beat);
      if (time < 0.14 || time > maxNoteTime) return;
      const duration = o.holdBeats
        ? Math.max(0.12, beatTime(measure, beat + o.holdBeats) - time)
        : 0;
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

  // ===========================================================================
  // SONG 3 CHART: トルコ行進曲 / Rondo Alla Turca (BPM 120.00, Offset 0.742s)
  // ===========================================================================
  function buildTurkishMarchChart(song, diff) {
    const { seq, finalize } = createBuilder(song, 222.6);

    // Helper for Theme A (M0-M7 and Reprise M64-M71) — iconic playful Mozart march!
    function writeThemeA(startM) {
      for (let k = 0; k < 8; k++) {
        const m = startM + k;
        const p = k % 4;
        if (diff === 'easy') {
          seq(m, [
            [[0, 1, 0, true], [2, 2]],
            [[0, 0, 0, true], [2, 3]],
            [[0, 1, 0, true], [1, 2], [2, 3, 0, true], [3, 2]],
            [[0, 1, 0, true], [1.5, 2], [2.5, 0]]
          ][p]);
        } else if (diff === 'normal') {
          seq(m, [
            [[0, 1, 0, true], [1, 2], [2, 1, 0, true], [3, 0]],
            [[0, 2, 0, true], [1, 3], [2, 2, 0, true], [3, 1]],
            [[0, [0, 2], 0, true], [1, 1], [1.5, 2], [2, [1, 3], 0, true], [3, 2], [3.5, 1]],
            [[0, 0, 0, true], [0.5, 1], [1, 2], [2, [0, 3], 0, true], [3, 1]]
          ][p]);
        } else {
          seq(m, [
            [[0, [0, 2], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [1, 3], 0, true], [2.5, 2], [3, 1], [3.5, 0]],
            [[0, [1, 3], 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [0, 2], 0, true], [2.5, 1], [3, 2], [3.5, 3]],
            [[0, [0, 3], 0, true], [0.5, 2], [1, 1], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
            [[0, [0, 2], 0, true], [0.5, 1], [1, 3], [1.5, 2], [2, [0, 3], 0, true], [2.5, 1], [3, 2]]
          ][p]);
        }
      }
    }

    // Helper for Theme B (M8-M23 and Reprise M72-M87) — bright C Major lively march!
    function writeThemeB(startM) {
      for (let k = 0; k < 16; k++) {
        const m = startM + k;
        const p = k % 4;
        const rev = Math.floor(k / 4) % 2 === 1;
        if (diff === 'easy') {
          if (p < 2) {
            const l = rev ? [3, 2, 1, 0] : [0, 1, 2, 3];
            seq(m, [[0, l[0], 0, true], [1, l[1]], [2, l[2], 0, true], [3, l[3]]]);
          } else if (p === 2) {
            seq(m, [[0, rev ? 2 : 1, 0, true], [2, rev ? 0 : 3]]);
          } else {
            seq(m, [[0, 1, 1.0, true], [2, 2]]);
          }
        } else if (diff === 'normal') {
          const pats = [
            [[0, [0, 3], 0, true], [1, 1], [2, 2, 0, true], [2.5, 3], [3, 1]],
            [[0, 0, 0, true], [1, 2], [1.5, 1], [2, [1, 3], 0, true], [3, 2]],
            [[0, 3, 0, true], [0.5, 2], [1, 1], [2, 0, 0, true], [2.5, 1], [3, 2]],
            [[0, [1, 2], 0, true], [1, 0], [2, [0, 3], 1.0, true], [3.5, 2]]
          ];
          seq(m, pats[p]);
        } else {
          const pats = [
            [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 3], [3.5, 2]],
            [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 1], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]],
            [[0, [1, 2], 0, true], [0.5, 3], [1, 2], [1.5, 1], [2, [0, 3], 0, true], [2.5, 1], [3, 2], [3.5, 0]],
            [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 3]]
          ];
          seq(m, pats[p]);
        }
      }
    }

    // Helper for A Major Royal Fanfare (M24-M31, M56-M63, M88-M95) — iconic booming octave chords!
    function writeJanissaryFanfare(startM) {
      for (let k = 0; k < 8; k++) {
        const m = startM + k;
        const p = k % 4;
        if (diff === 'easy') {
          const a = p % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
          seq(m, [[0, a[0], 0, true], [1, a[1]], [2, a[2], 0, true], [3, a[3]]]);
        } else if (diff === 'normal') {
          seq(m, [
            [[0, [0, 3], 0, true], [1, [1, 2]], [2, [0, 3], 0, true], [3, 2], [3.5, 1]],
            [[0, [0, 2], 0, true], [1, 3], [1.5, 2], [2, [1, 3], 0, true], [3, 0]],
            [[0, [1, 2], 0, true], [0.5, 0], [1, 3], [2, [0, 3], 0, true], [2.5, 2], [3, 1]],
            [[0, [0, 2], 0, true], [1, [1, 3], 0, true], [2, [0, 3], 1.0, true], [3.5, 1]]
          ][p]);
        } else {
          seq(m, [
            [[0, [0, 3], 0, true], [0.5, 1], [1, [1, 2], 0, true], [1.5, 3], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 0]],
            [[0, [0, 2], 0, true], [0.5, 3], [1, 1], [1.5, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 3]],
            [[0, [1, 2], 0, true], [0.5, 0], [1, [0, 3], 0, true], [1.5, 2], [2, [1, 3], 0, true], [2.5, 1], [3, 0], [3.5, 2]],
            [[0, [0, 3], 0, true], [0.5, 2], [1, [1, 2], 0, true], [1.5, 0], [2, [0, 3], 0, true], [2.5, 1], [3, [1, 3], 0, true], [3.5, 2]]
          ][p]);
        }
      }
    }

    // M0-M7 : THEME A
    writeThemeA(0);

    // M8-M23 : THEME B
    writeThemeB(8);

    // M24-M31 : ROYAL FANFARE
    writeJanissaryFanfare(24);

    // M32-M55 : F# MINOR SAPPHIRE TRIO & PIANO CASCADE (flowing rippling piano runs!)
    for (let m = 32; m <= 55; m++) {
      const k = m - 32;
      const isCresc = (m >= 40 && m <= 43) || (m >= 48 && m <= 51);
      const wave = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
      if (diff === 'easy') {
        if (isCresc) seq(m, [[0, wave[0], 0, true], [1, wave[1]], [2, wave[2], 0, true], [3, wave[3]]]);
        else seq(m, [[0, wave[0], 0, true], [2, wave[2]]]);
      } else if (diff === 'normal') {
        if (isCresc) {
          seq(m, [[0, [0, 3], 0, true], [0.5, wave[1]], [1, wave[2]], [2, [1, 2], 0, true], [2.5, wave[3]], [3, wave[0]]]);
        } else {
          seq(m, [[0, wave[0], 0, true], [1, wave[1]], [1.5, wave[2]], [2, wave[3], 0, true], [3, wave[2]]]);
        }
      } else {
        if (isCresc) {
          seq(m, [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 1], [3, 2], [3.5, 0]]);
        } else {
          seq(m, [
            [0, wave[0], 0, true], [0.5, wave[1]], [1, wave[2]], [1.5, wave[3]],
            [2, wave[2], 0, true], [2.5, wave[1]], [3, wave[0]], [3.5, wave[1]]
          ]);
        }
      }
    }

    // M56-M63 : JANISSARY CHORUS
    writeJanissaryFanfare(56);

    // M64-M71 : MARCH REPRISE
    writeThemeA(64);

    // M72-M87 : GRAND VARIATION
    writeThemeB(72);

    // M88-M95 : FORTISSIMO CLIMAX
    writeJanissaryFanfare(88);

    // M96-M110 : TURKISH CODA (grand cascading finale chords!)
    for (let m = 96; m <= 110; m++) {
      const k = m - 96;
      if (m === 110) {
        if (diff === 'easy') seq(m, [[0, 0, 0, true], [1, 3, 0, true], [2, 1, 1.5, true]]);
        else if (diff === 'normal') seq(m, [[0, [0, 3], 0, true], [1, [1, 2], 0, true], [2, [0, 3], 1.5, true]]);
        else seq(m, [[0, [0, 3], 0, true], [0.5, 1], [1, [1, 2], 0, true], [1.5, 3], [2, [0, 3], 1.5, true]]);
        continue;
      }
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        const pats = [
          [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, [1, 3], 0, true], [3, 0], [3.5, 2]],
          [[0, 3, 0, true], [0.5, 2], [1, 1], [2, [0, 2], 0, true], [2.5, 3], [3, 1]]
        ];
        seq(m, pats[k % 2]);
      } else {
        const pats = [
          [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 2], 0, true], [2.5, 3], [3, 1], [3.5, 0]],
          [[0, [1, 2], 0, true], [0.5, 0], [1, 3], [1.5, 2], [2, [0, 3], 0, true], [2.5, 1], [3, [1, 2], 0, true], [3.5, 3]]
        ];
        seq(m, pats[k % 2]);
      }
    }

    return finalize(diff);
  }

  // ===========================================================================
  // SONG 4 CHART: 天国と地獄（カンカン） (Live Orchestra BeatMap 160–215 BPM)
  // ===========================================================================
  function buildCanCanChart(song, diff) {
    const { seq, finalize } = createBuilder(song, 105.45);

    // M0-M9 : CURTAIN RISE (Quiet playful orchestral buildup!)
    for (let m = 0; m <= 9; m++) {
      const k = m;
      const building = m >= 6;
      if (diff === 'easy') {
        if (!building) seq(m, [[0, k % 4, 0, true]]);
        else seq(m, [[0, k % 2 === 0 ? 0 : 3, 0, true], [2, k % 2 === 0 ? 2 : 1]]);
      } else if (diff === 'normal') {
        if (!building) seq(m, [[0, k % 4, 0, true], [2, (k + 2) % 4]]);
        else seq(m, [[0, k % 2 === 0 ? 0 : 3, 0, true], [1, 1], [2, 2, 0, true], [3, k % 2 === 0 ? 3 : 0]]);
      } else {
        if (!building) seq(m, [[0, k % 4, 0, true], [1, (k + 1) % 4], [2, (k + 2) % 4], [3, (k + 3) % 4]]);
        else seq(m, [[0, [0, 3], 0, true], [1, 1], [2, [1, 2], 0, true], [2.5, 3], [3, 0]]);
      }
    }

    // M10-M16 : GALOP OVERTURE (Big dramatic fanfare drop at M10!)
    for (let m = 10; m <= 16; m++) {
      const k = m - 10;
      const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
      if (diff === 'easy') {
        seq(m, [[0, w[0], 0, true], [2, w[2], 0, true]]);
      } else if (diff === 'normal') {
        seq(m, [[0, [0, 3], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else {
        seq(m, [[0, [0, 3], 0, true], [1, w[1]], [1.5, w[2]], [2, [1, 2], 0, true], [3, w[3]], [3.5, w[0]]]);
      }
    }

    // M17-M36 : CAN-CAN CARNIVAL (The world-famous Can-Can dance theme!)
    const canCanN = [
      [[0, [0, 3], 0, true], [1, 1], [2, 2, 0, true], [3, 3]],
      [[0, 2, 0, true], [1, 0], [2, [1, 3], 0, true], [3, 1]],
      [[0, [1, 2], 0, true], [1, 3], [2, 0, 0, true], [3, 2]],
      [[0, 0, 0, true], [1, 1], [2, 2, 0, true], [3, [1, 3], 0, true]]
    ];
    const canCanH = [
      [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, [0, 2], 0, true], [3, 3], [3.5, 1]],
      [[0, 0, 0, true], [0.5, 2], [1, 1], [2, [1, 3], 0, true], [2.5, 0], [3, 2]],
      [[0, [1, 2], 0, true], [1, 3], [1.5, 0], [2, [0, 3], 0, true], [3, 2], [3.5, 1]],
      [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [0, 3], 0, true], [3, [1, 2], 0, true]]
    ];
    for (let m = 17; m <= 36; m++) {
      const k = m - 17;
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, 0, 0, true], [2, 2, 0, true], [3, 3]]);
        else seq(m, [[0, 3, 0, true], [2, 1, 0, true]]);
      } else if (diff === 'normal') {
        seq(m, canCanN[k % 4]);
      } else {
        seq(m, canCanH[k % 4]);
      }
    }

    // M37-M44 : VELVET INTERLUDE (Playful quiet bridge before the second explosion!)
    for (let m = 37; m <= 44; m++) {
      const k = m - 37;
      const laneA = [0, 3, 1, 2, 0, 3, 2, 1][k];
      const laneB = [2, 1, 3, 0, 2, 1, 0, 3][k];
      if (m === 44) {
        // Dramatic pickup crescendo into M45!
        if (diff === 'easy') seq(m, [[0, 0, 0, true], [1, 1], [2, 2], [3, 3, 0, true]]);
        else if (diff === 'normal') seq(m, [[0, 0, 0, true], [1, 1], [2, 2], [3, [0, 3], 0, true]]);
        else seq(m, [[0, 0, 0, true], [1, 1], [1.5, 2], [2, 3], [2.5, 1], [3, [0, 3], 0, true]]);
        continue;
      }
      if (diff === 'easy') {
        seq(m, [[0, laneA, 1.5, true]]);
      } else if (diff === 'normal') {
        seq(m, [[0, laneA, 1.5, true], [2, laneB]]);
      } else {
        seq(m, [[0, laneA, 1.0, true], [2, laneB], [3, (laneB + 1) % 4]]);
      }
    }

    // M45-M59 : ENCORE GALOP (Louder, faster Can-Can return!)
    for (let m = 45; m <= 59; m++) {
      const k = m - 45;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, canCanN[(k + 1) % 4]);
      } else {
        seq(m, canCanH[k % 4]);
      }
    }

    // M60-M79 : PRESTO FINALE (Blistering 200-215 BPM orchestral accelerando to final crash!)
    for (let m = 60; m <= 79; m++) {
      const k = m - 60;
      if (m === 79) {
        // Grand final orchestral bang at beat 0 & 1 (105.14s / 105.42s)!
        if (diff === 'easy') seq(m, [[0, 1, 0, true], [1, 2, 0, true]]);
        else seq(m, [[0, [0, 3], 0, true], [1, [1, 2], 0, true]]);
        continue;
      }
      const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
      if (diff === 'easy') {
        seq(m, [[0, w[0], 0, true], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, [
          [[0, [0, 3], 0, true], [1, 1], [2, [1, 2], 0, true], [3, 3]],
          [[0, 0, 0, true], [1, 2], [2, [0, 3], 0, true], [3, 1]],
          [[0, [1, 3], 0, true], [1, 0], [2, [0, 2], 0, true], [3, 3]],
          [[0, 3, 0, true], [1, 2], [2, 1, 0, true], [3, [0, 3], 0, true]]
        ][k % 4]);
      } else {
        seq(m, [
          [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, [0, 3], 0, true], [3, 2], [3.5, 1]],
          [[0, [0, 2], 0, true], [1, 3], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]],
          [[0, [1, 2], 0, true], [1, 0], [1.5, 3], [2, [0, 2], 0, true], [3, [1, 3], 0, true]],
          [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [0, 3], 0, true], [3, [1, 2], 0, true]]
        ][k % 4]);
      }
    }

    return finalize(diff);
  }

  // ===========================================================================
  // SONG 5 CHART: Neon Laser Horizon (BPM 160.00, Offset 0.022s — Synthwave!)
  // ===========================================================================
  function buildNeonLaserChart(song, diff) {
    const { seq, finalize } = createBuilder(song, 171.2);

    // M0-M3 : LASER IGNITION (Pulsing 80s synthwave laser intro!)
    for (let m = 0; m <= 3; m++) {
      const k = m;
      if (diff === 'easy') {
        seq(m, [[0, k % 4, 0, true], [2, (k + 2) % 4]]);
      } else if (diff === 'normal') {
        seq(m, [[0, k % 2 === 0 ? 0 : 3, 0, true], [1, 1], [2, 2, 0, true], [3, k % 2 === 0 ? 3 : 0]]);
      } else {
        seq(m, [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, [1, 2], 0, true], [3, 0], [3.5, 3]]);
      }
    }

    // M4-M8 : NEON PULSE (Driving retro bass drum kicks in!)
    for (let m = 4; m <= 8; m++) {
      const k = m - 4;
      const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
      if (diff === 'easy') {
        seq(m, [[0, w[0], 0, true], [2, w[2], 0, true]]);
      } else if (diff === 'normal') {
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, [0, 3], 0, true], [3, w[3]]]);
      } else {
        seq(m, [[0, [0, 2], 0, true], [1, 3], [1.5, 1], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]]);
      }
    }

    // Helper for high-energy Synthwave Chorus / Hyper Drive / Overdrive sections
    const synthChorusN = [
      [[0, [0, 3], 0, true], [1, 1], [2, 2, 0, true], [3, 3], [3.5, 1]],
      [[0, 0, 0, true], [1, 2], [2, [1, 3], 0, true], [3, 2], [3.5, 0]],
      [[0, [1, 2], 0, true], [1, 0], [2, 3, 0, true], [3, 1], [3.5, 2]],
      [[0, 3, 0, true], [1, 2], [2, [0, 3], 1.5, true]]
    ];
    const synthChorusH = [
      [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [2, [0, 2], 0, true], [2.5, 3], [3, 1], [3.5, 2]],
      [[0, 0, 0, true], [0.5, 2], [1, 3], [1.5, 1], [2, [1, 3], 0, true], [3, 0], [3.5, 2]],
      [[0, [1, 2], 0, true], [0.5, 3], [1, 1], [1.5, 0], [2, [0, 3], 0, true], [2.5, 2], [3, 1], [3.5, 3]],
      [[0, 3, 0, true], [0.5, 2], [1, 1], [1.5, 0], [2, [0, 3], 1.0, true], [3.5, [1, 2], 0, true]]
    ];

    // M9-M15 : HYPER DRIVE
    for (let m = 9; m <= 15; m++) {
      const k = m - 9;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') seq(m, synthChorusN[k % 4]);
      else seq(m, synthChorusH[k % 4]);
    }

    // M16-M24 : CYBER HIGHWAY (Arpeggiated cruising verse!)
    for (let m = 16; m <= 24; m++) {
      const k = m - 16;
      const isHold = k % 2 === 1;
      if (diff === 'easy') {
        if (isHold) seq(m, [[0, (k % 4), 1.5, true], [2, (k + 2) % 4]]);
        else seq(m, [[0, k % 2 === 0 ? 0 : 3, 0, true], [2, k % 2 === 0 ? 2 : 1]]);
      } else if (diff === 'normal') {
        if (isHold) seq(m, [[0, k % 4, 1.5, true], [2, [1, 2], 0, true], [3, (k + 3) % 4]]);
        else seq(m, [[0, 0, 0, true], [1, 1], [2, 2, 0, true], [3, 3]]);
      } else {
        if (isHold) seq(m, [[0, k % 4, 1.5, true], [1, (k + 2) % 4], [2, [0, 3], 0, true], [3, 1], [3.5, 2]]);
        else seq(m, [[0, [0, 2], 0, true], [1, 1], [1.5, 3], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]]);
      }
    }

    // M25-M31 : LASER CHORUS
    for (let m = 25; m <= 31; m++) {
      const k = m - 25;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 2, 1, 3] : [3, 1, 2, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') seq(m, synthChorusN[k % 4]);
      else seq(m, synthChorusH[k % 4]);
    }

    // M32-M41 : SYNTHWAVE DRIFT (with huge impact at M41!)
    for (let m = 32; m <= 41; m++) {
      const k = m - 32;
      if (m === 41) {
        if (diff === 'easy') seq(m, [[0, 1, 2.0, true], [3, 2]]);
        else if (diff === 'normal') seq(m, [[0, [0, 3], 2.0, true], [3, [1, 2], 0, true]]);
        else seq(m, [[0, [0, 3], 1.5, true], [2, 1], [2.5, 2], [3, [0, 3], 0, true], [3.5, [1, 2]]]);
        continue;
      }
      if (diff === 'easy') {
        seq(m, [[0, k % 4, 0, true], [2, (k + 2) % 4], [3, (k + 1) % 4]]);
      } else if (diff === 'normal') {
        seq(m, k % 2 === 0
          ? [[0, [0, 2], 0, true], [1, 1], [2, [1, 3], 0, true], [3, 2]]
          : [[0, 3, 0, true], [1, 2], [2, 0, 0, true], [3, 1], [3.5, 3]]);
      } else {
        seq(m, k % 2 === 0
          ? [[0, [0, 3], 0, true], [0.5, 2], [1, 1], [2, [1, 2], 0, true], [2.5, 0], [3, 3], [3.5, 1]]
          : [[0, [0, 2], 0, true], [1, 3], [1.5, 1], [2, [1, 3], 0, true], [2.5, 2], [3, 0], [3.5, 1]]);
      }
    }

    // M42-M49 : MIDNIGHT HORIZON (Dreamy floating neon hold-ribbon breakdown!)
    for (let m = 42; m <= 49; m++) {
      const k = m - 42;
      const la = [0, 3, 1, 2, 0, 3, 2, 1][k];
      const lb = [2, 1, 3, 0, 2, 1, 0, 3][k];
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, la, 2.5, true]]);
        else seq(m, [[0, la, 1.5], [2, lb]]);
      } else if (diff === 'normal') {
        if (k % 2 === 0) seq(m, [[0, la, 2.0, true], [2.5, lb]]);
        else seq(m, [[0, la, 1.5, true], [2, lb], [3, (lb + 1) % 4]]);
      } else {
        if (k % 2 === 0) seq(m, [[0, la, 2.0, true], [1.5, (la + 2) % 4], [2.5, lb], [3.5, (lb + 1) % 4]]);
        else seq(m, [[0, la, 1.5, true], [2, lb], [2.5, (lb + 1) % 4], [3, (lb + 2) % 4], [3.5, la]]);
      }
    }

    // M50-M56 : RISING BEAM (Escalating laser snare buildup!)
    for (let m = 50; m <= 56; m++) {
      const k = m - 50;
      const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
      if (diff === 'easy') {
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, [[0, [0, 3], 0, true], [1, w[1]], [2, [1, 2], 0, true], [3, w[3]], [3.5, w[2]]]);
      } else {
        seq(m, [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, [1, 2], 0, true], [2.5, 0], [3, 3], [3.5, 1]]);
      }
    }

    // M57-M73 : OVERDRIVE FEVER & PRISM SUPERNOVA (Peak arcade climax!)
    for (let m = 57; m <= 73; m++) {
      const k = m - 57;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, synthChorusN[k % 4]);
      } else {
        seq(m, synthChorusH[k % 4]);
      }
    }

    // M74-M80 : NEON RUNNER
    for (let m = 74; m <= 80; m++) {
      const k = m - 74;
      if (diff === 'easy') {
        seq(m, [[0, k % 4, 0, true], [2, (k + 2) % 4]]);
      } else if (diff === 'normal') {
        seq(m, [[0, [0, 2], 0, true], [1, 1], [2, [1, 3], 0, true], [3, 2]]);
      } else {
        seq(m, [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [2, [1, 3], 0, true], [2.5, 0], [3, 2], [3.5, 1]]);
      }
    }

    // M81-M90 : STARLIGHT BREAK (Cool synth arpeggio interlude!)
    for (let m = 81; m <= 90; m++) {
      const k = m - 81;
      const la = [0, 2, 1, 3, 0, 2, 3, 1, 0, 3][k];
      const lb = [3, 1, 2, 0, 3, 1, 0, 2, 1, 2][k];
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, la, 2.0, true]]);
        else seq(m, [[0, la], [2, lb]]);
      } else if (diff === 'normal') {
        if (k % 2 === 0) seq(m, [[0, la, 1.5, true], [2, lb], [3, (lb + 1) % 4]]);
        else seq(m, [[0, la, 0, true], [1, (la + 1) % 4], [2, lb, 0, true], [3, (lb + 2) % 4]]);
      } else {
        if (k % 2 === 0) seq(m, [[0, la, 1.5, true], [2, lb], [2.5, (lb + 1) % 4], [3, (lb + 2) % 4], [3.5, la]]);
        else seq(m, [[0, [0, 3], 0, true], [1, 1], [1.5, 2], [2, [1, 2], 0, true], [3, 0], [3.5, 3]]);
      }
    }

    // M91-M105 : FINAL HORIZON (Grand synthwave finale!)
    for (let m = 91; m <= 105; m++) {
      const k = m - 91;
      if (diff === 'easy') {
        const w = k % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        seq(m, [[0, w[0], 0, true], [1, w[1]], [2, w[2], 0, true], [3, w[3]]]);
      } else if (diff === 'normal') {
        seq(m, synthChorusN[k % 4]);
      } else {
        seq(m, synthChorusH[k % 4]);
      }
    }

    // M106-M113 : NEON AFTERGLOW (Fading sunset laser ribbons!)
    for (let m = 106; m <= 113; m++) {
      const k = m - 106;
      const l = [0, 3, 1, 2, 0, 3, 1, 2][k];
      if (m === 113) {
        if (diff === 'easy') seq(m, [[0, 1, 2.5, true]]);
        else seq(m, [[0, [0, 3], 2.5, true]]);
        continue;
      }
      if (diff === 'easy') {
        if (k % 2 === 0) seq(m, [[0, l, 2.0, true]]);
        else seq(m, [[0, l]]);
      } else if (diff === 'normal') {
        seq(m, [[0, l, 1.5, true], [2.5, 3 - l]]);
      } else {
        seq(m, [[0, l, 1.5, true], [2, (l + 1) % 4], [3, 3 - l]]);
      }
    }

    return finalize(diff);
  }

  // ===========================================================================
  // SONG 6 CHART: ハッピーバースデー トゥー ユー (132 BPM, 3/4 Waltz, Offset 0.500s)
  // Melody-synced luminous birthday celebration!
  // ===========================================================================
  function buildHappyBirthdayChart(song, diff) {
    const { seq, finalize } = createBuilder(song, 32.8);

    // M0 - M1 : BIRTHDAY SPARKLE INTRO (arpeggio + pickup "Hap-py")
    if (diff === 'easy') {
      seq(0, [[0, 0, 0, true], [1.5, 2]]);
      seq(1, [[0, 1, 0, true], [2.0, 0]]);
    } else if (diff === 'normal') {
      seq(0, [[0, 0, 0, true], [1, 1], [2, 2]]);
      seq(1, [[0, 3, 0, true], [1, 2], [2.0, 0], [2.5, 1]]);
    } else {
      seq(0, [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, 2], [2.5, 1]]);
      seq(1, [[0, [0, 3], 0, true], [1, [1, 2]], [2.0, 0], [2.5, 1]]);
    }

    // M2 - M9 : VERSE 1 — MUSIC BOX WALTZ (F Major — melody contour!)
    if (diff === 'easy') {
      // "Birth-day to | You~"
      seq(2, [[0, 1, 0, true], [1, 0], [2, 2]]);
      seq(3, [[0, 2, 1.4, true], [2.0, 0]]);
      // "Birth-day to | You~"
      seq(4, [[0, 1, 0, true], [1, 0], [2, 3]]);
      seq(5, [[0, 2, 1.4, true], [2.0, 0]]);
      // "Birth-day dear | Ken-chan~"
      seq(6, [[0, 3, 0, true], [1, 2], [2, 1]]);
      seq(7, [[0, 1, 0, true], [1, 0], [2.0, 3]]);
      // "Birth-day to | You~!"
      seq(8, [[0, 2, 0, true], [1, 1], [2, 2]]);
      seq(9, [[0, 1, 1.8, true]]);
    } else if (diff === 'normal') {
      seq(2, [[0, 1, 0, true], [1, 0], [2, 2, 0, true]]);
      seq(3, [[0, 2, 1.4, true], [2.0, 0], [2.5, 1]]);
      seq(4, [[0, 2, 0, true], [1, 1], [2, 3, 0, true]]);
      seq(5, [[0, 2, 1.4, true], [2.0, 0], [2.5, 1]]);
      seq(6, [[0, 3, 0, true], [1, 2], [2, 1, 0, true]]);
      seq(7, [[0, 1, 0, true], [1, 0], [2.0, 3], [2.5, 2]]);
      seq(8, [[0, 2, 0, true], [1, 1], [2, 2, 0, true]]);
      seq(9, [[0, [1, 2], 1.8, true]]);
    } else {
      seq(2, [[0, [0, 2], 0, true], [1, 1], [2, 3, 0, true], [2.5, 2]]);
      seq(3, [[0, 2, 1.3, true], [1, 0], [2.0, 1], [2.5, 2]]);
      seq(4, [[0, [1, 3], 0, true], [1, 2], [2, 3, 0, true], [2.5, 1]]);
      seq(5, [[0, 2, 1.3, true], [1, 3], [2.0, 0], [2.5, 1]]);
      seq(6, [[0, [0, 3], 0, true], [0.5, 2], [1, 2], [2, 1, 0, true], [2.5, 0]]);
      seq(7, [[0, [1, 2], 0, true], [1, 0], [1.5, 1], [2.0, 3], [2.5, 2]]);
      seq(8, [[0, [0, 2], 0, true], [1, 1], [1.5, 3], [2, 2, 0, true]]);
      seq(9, [[0, [0, 3], 1.7, true], [2, 1], [2.5, 2]]);
    }

    // M10 - M11 : PRISM KEY CHANGE (rising arpeggio + clap buildup into G Major!)
    if (diff === 'easy') {
      seq(10, [[0, 0, 0, true], [1, 1], [2, 2]]);
      seq(11, [[0, 3, 0, true], [2.0, 0]]);
    } else if (diff === 'normal') {
      seq(10, [[0, 0, 0, true], [1, 1], [2, 2, 0, true]]);
      seq(11, [[0, 3, 0, true], [1, [1, 2], 0, true], [2.0, 0], [2.5, 1]]);
    } else {
      seq(10, [[0, 0, 0, true], [0.5, 1], [1, 2], [1.5, 3], [2, 2, 0, true], [2.5, 1]]);
      seq(11, [[0, [0, 3], 0, true], [0.5, 1], [1, [1, 2], 0, true], [1.5, 3], [2.0, 0], [2.5, 1]]);
    }

    // M12 - M19 : VERSE 2 — BIRTHDAY PARTY! (G Major celebratory drop!)
    if (diff === 'easy') {
      seq(12, [[0, 1, 0, true], [1, 0], [2, 2]]);
      seq(13, [[0, 2, 1.4, true], [2.0, 0]]);
      seq(14, [[0, 1, 0, true], [1, 0], [2, 3]]);
      seq(15, [[0, 2, 1.4, true], [2.0, 0]]);
      seq(16, [[0, 3, 0, true], [1, 2], [2, 1]]);
      seq(17, [[0, 1, 0, true], [1, 0], [2.0, 3]]);
      seq(18, [[0, 2, 0, true], [1, 1], [2, 2]]);
      seq(19, [[0, 1, 1.4, true], [2.0, 3]]);
    } else if (diff === 'normal') {
      seq(12, [[0, [0, 2], 0, true], [1, 1], [2, 3, 0, true]]);
      seq(13, [[0, 2, 1.4, true], [2.0, 0], [2.5, 1]]);
      seq(14, [[0, [1, 3], 0, true], [1, 2], [2, 3, 0, true]]);
      seq(15, [[0, 2, 1.4, true], [2.0, 0], [2.5, 1]]);
      seq(16, [[0, [0, 3], 0, true], [1, 2], [2, 1, 0, true]]);
      seq(17, [[0, [1, 2], 0, true], [1, 0], [2.0, 3], [2.5, 2]]);
      seq(18, [[0, [0, 2], 0, true], [1, 1], [2, [1, 3], 0, true]]);
      seq(19, [[0, [0, 3], 1.4, true], [2.0, 3], [2.5, 2]]);
    } else {
      seq(12, [[0, [0, 3], 0, true], [0.5, 1], [1, 2], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2]]);
      seq(13, [[0, [1, 2], 1.3, true], [1, 3], [2.0, 0], [2.5, 1]]);
      seq(14, [[0, [0, 2], 0, true], [0.5, 3], [1, 1], [1.5, 2], [2, [0, 3], 0, true], [2.5, 1]]);
      seq(15, [[0, [1, 2], 1.3, true], [1, 0], [2.0, 1], [2.5, 2]]);
      seq(16, [[0, [0, 3], 0, true], [0.5, 2], [1, [1, 3], 0, true], [1.5, 0], [2, 1, 0, true], [2.5, 2]]);
      seq(17, [[0, [0, 2], 0, true], [0.5, 1], [1, 0], [1.5, 2], [2.0, 3], [2.5, 2]]);
      seq(18, [[0, [1, 3], 0, true], [0.5, 2], [1, 0], [1.5, 1], [2, [0, 3], 0, true], [2.5, 2]]);
      seq(19, [[0, [1, 2], 1.3, true], [1, 0], [2.0, 3], [2.5, 2]]);
    }

    // M20 - M22 : GRAND CELEBRATION FINALE TAG & SPARKLE GLISSANDO!
    if (diff === 'easy') {
      seq(20, [[0, 2, 0, true], [1, 1], [2, 3, 0, true]]);
      seq(21, [[0, 2, 1.5, true], [2, 1]]);
      seq(22, [[0, 2], [2.0, [1, 2], 0, true]]);
    } else if (diff === 'normal') {
      seq(20, [[0, [0, 3], 0, true], [1, 1], [2, [1, 2], 0, true]]);
      seq(21, [[0, [0, 3], 1.0, true], [1.5, 1], [2, 2], [2.5, 3]]);
      seq(22, [[0, 0], [0.5, 1], [1, 2], [2.0, [0, 3], 0, true]]);
    } else {
      seq(20, [[0, [0, 3], 0, true], [0.5, 2], [1, [1, 2], 0, true], [1.5, 0], [2, [1, 3], 0, true], [2.5, 2]]);
      seq(21, [[0, [0, 3], 0, true], [1.0, 0], [1.25, 1], [1.5, 2], [1.75, 3], [2.0, 2], [2.25, 1], [2.5, 0], [2.75, 1]]);
      seq(22, [[0, 2], [0.5, 3], [1.0, [1, 2], 0, true], [2.0, [0, 3], 0, true]]);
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
    if (song.id === 'turkish-march') {
      return buildTurkishMarchChart(song, diff);
    }
    if (song.id === 'can-can') {
      return buildCanCanChart(song, diff);
    }
    if (song.id === 'neon-laser-horizon') {
      return buildNeonLaserChart(song, diff);
    }
    if (song.id === 'happy-birthday') {
      return buildHappyBirthdayChart(song, diff);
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
    getBeatTime,
    getBeatIndexAtTime,
    getSectionAtTime,
    generateBeatmap
  };
})(window);
