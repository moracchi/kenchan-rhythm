/**
 * けんちゃんミュージック — Multi-Song Precision Web Audio Engine
 * Features per-song AudioBuffer caching for instant track switching,
 * iOS Safari audio unlock + audioSession='playback', sample-accurate lead-in,
 * AnalyserNode real-time spectrum metrics, and crystalline pentatonic tap chimes.
 */
(function (global) {
  'use strict';

  const LANE_FREQS = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.buffers = new Map();       // songId -> AudioBuffer
      this.rawBuffers = new Map();    // songId -> ArrayBuffer (pending decode)
      this.loadingSongs = new Map();  // songId -> Promise

      this.currentSong = null;
      this.buffer = null;
      this.source = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.analyser = null;
      this.freqData = null;

      this.isReady = false;
      this.useFallback = false;
      this.fallbackEl = document.getElementById('fallbackAudio');

      this.isPlaying = false;
      this.startCtxTime = 0;
      this.pausedSongTime = 0;
      this.fallbackLeadStartPerf = 0;
      this.fallbackLeadInSec = 0;
      this.fallbackStarted = false;

      this.sfxVolume = 0.45;
      this.onEnded = null;
      this._endedFired = false;

      this.energy = {
        bass: 0,
        mid: 0,
        treble: 0,
        overall: 0,
        pulse: 0,
        bins: new Float32Array(32)
      };
    }

    ensureContext() {
      if (!this.ctx) {
        try {
          if (navigator.audioSession) {
            navigator.audioSession.type = 'playback';
          }
        } catch (_) {}

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx({ latencyHint: 'interactive' });

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.92;

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.78;
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

        this.musicGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
      }
      return this.ctx;
    }

    async unlock() {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch (_) {}
      }
      if (ctx) {
        try {
          const silent = ctx.createBuffer(1, 1, 22050);
          const node = ctx.createBufferSource();
          node.buffer = silent;
          node.connect(ctx.destination);
          node.start(0);
        } catch (_) {}
      }
      // Decode pending buffer for current song if fetched prior to gesture
      if (this.currentSong && !this.buffers.has(this.currentSong.id) && this.rawBuffers.has(this.currentSong.id) && ctx && !this.useFallback) {
        await this._decodeSong(this.currentSong.id);
      }
    }

    async preloadSong(song, onStatus) {
      if (!song) return;
      this.currentSong = song;
      const emit = (state, text) => {
        if (onStatus) onStatus(state, text, song.id);
      };

      // Instant hit from in-memory decoded cache
      if (this.buffers.has(song.id)) {
        this.buffer = this.buffers.get(song.id);
        this.isReady = true;
        emit('ready', `「${song.title}」準備OK！`);
        return;
      }

      if (this.loadingSongs.has(song.id)) {
        emit('loading', `「${song.title}」読み込み中...`);
        await this.loadingSongs.get(song.id);
        if (this.currentSong && this.currentSong.id === song.id) {
          this.buffer = this.buffers.get(song.id) || null;
          this.isReady = true;
          emit('ready', this.useFallback ? `「${song.title}」準備OK（互換モード）` : `「${song.title}」準備OK！`);
        }
        return;
      }

      this.isReady = false;
      const task = (async () => {
        try {
          emit('loading', `「${song.title}」読み込み中...`);
          const res = await fetch(song.audioUrl);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const arr = await res.arrayBuffer();
          this.rawBuffers.set(song.id, arr);

          if (this.currentSong && this.currentSong.id === song.id) {
            emit('loading', `「${song.title}」波形をデコード中...`);
          }
          const ctx = this.ensureContext();
          if (ctx) {
            await this._decodeSong(song.id);
          }
          if (this.currentSong && this.currentSong.id === song.id) {
            this.buffer = this.buffers.get(song.id) || null;
            this.isReady = true;
            emit('ready', `「${song.title}」準備OK！`);
          }
        } catch (err) {
          console.warn('[AudioEngine] Falling back to <audio> for', song.id, err);
          this.useFallback = true;
          if (this.fallbackEl) {
            this.fallbackEl.setAttribute('src', song.audioUrl);
            this.fallbackEl.load();
          }
          if (this.currentSong && this.currentSong.id === song.id) {
            this.isReady = true;
            emit('ready', `「${song.title}」準備OK（互換モード）`);
          }
        } finally {
          this.loadingSongs.delete(song.id);
        }
      })();

      this.loadingSongs.set(song.id, task);
      await task;
    }

    async _decodeSong(songId) {
      const raw = this.rawBuffers.get(songId);
      if (!raw || !this.ctx) return;
      const copy = raw.slice(0);
      const decoded = await this.ctx.decodeAudioData(copy);
      this.buffers.set(songId, decoded);
      this.rawBuffers.delete(songId);
    }

    setSfxVolume(vol) {
      this.sfxVolume = Math.max(0, Math.min(1, vol));
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.02);
      }
    }

    getDuration() {
      if (this.buffer) return this.buffer.duration;
      if (this.fallbackEl && isFinite(this.fallbackEl.duration) && this.fallbackEl.duration > 0) {
        return this.fallbackEl.duration;
      }
      return this.currentSong ? this.currentSong.duration : 209.8;
    }

    async start(song, leadInSec = 1.85) {
      this.pausedSongTime = -leadInSec;
      if (song) {
        this.currentSong = song;
        if (!this.buffers.has(song.id) && !this.useFallback) {
          await this.preloadSong(song);
        }
        this.buffer = this.buffers.get(song.id) || null;
      }
      await this.unlock();
      this.stop(-leadInSec);
      this._endedFired = false;

      if (!this.useFallback && this.buffer && this.ctx) {
        const now = this.ctx.currentTime;
        this.startCtxTime = now + leadInSec;
        this._spawnSource(this.startCtxTime, 0);
        this.isPlaying = true;
      } else if (this.fallbackEl && this.currentSong) {
        this.useFallback = true;
        if (this.fallbackEl.getAttribute('src') !== this.currentSong.audioUrl) {
          this.fallbackEl.setAttribute('src', this.currentSong.audioUrl);
          this.fallbackEl.load();
        }
        this.fallbackEl.currentTime = 0;
        this.fallbackLeadInSec = leadInSec;
        this.fallbackLeadStartPerf = performance.now();
        this.fallbackStarted = false;
        this.isPlaying = true;
        try {
          const p = this.fallbackEl.play();
          if (p && p.then) {
            p.then(() => {
              if (!this.fallbackStarted && this.isPlaying) {
                this.fallbackEl.pause();
                this.fallbackEl.currentTime = 0;
              }
            }).catch(() => {});
          }
        } catch (_) {}
      }
    }

    _spawnSource(whenCtxTime, offsetSec) {
      this._destroySource();
      if (!this.ctx || !this.buffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffer;
      src.connect(this.musicGain);
      src.onended = () => {
        if (this.source === src && this.isPlaying && !this._endedFired) {
          this._endedFired = true;
          this.isPlaying = false;
          if (this.onEnded) this.onEnded();
        }
      };
      this.source = src;
      src.start(whenCtxTime, Math.max(0, offsetSec));
    }

    _destroySource() {
      if (this.source) {
        try {
          this.source.onended = null;
          this.source.stop();
          this.source.disconnect();
        } catch (_) {}
        this.source = null;
      }
    }

    pause() {
      if (!this.isPlaying) return;
      this.pausedSongTime = this.getSongTime();
      this.isPlaying = false;
      if (!this.useFallback) {
        this._destroySource();
      } else if (this.fallbackEl) {
        this.fallbackEl.pause();
      }
    }

    async resume() {
      if (this.isPlaying) return;
      await this.unlock();
      this._endedFired = false;

      if (!this.useFallback && this.buffer && this.ctx) {
        const now = this.ctx.currentTime;
        if (this.pausedSongTime < 0) {
          this.startCtxTime = now - this.pausedSongTime;
          this._spawnSource(this.startCtxTime, 0);
        } else {
          this.startCtxTime = now - this.pausedSongTime;
          this._spawnSource(now, this.pausedSongTime);
        }
        this.isPlaying = true;
      } else if (this.fallbackEl) {
        if (this.pausedSongTime < 0) {
          this.fallbackLeadInSec = -this.pausedSongTime;
          this.fallbackLeadStartPerf = performance.now();
          this.fallbackStarted = false;
        } else {
          this.fallbackEl.currentTime = this.pausedSongTime;
          this.fallbackStarted = true;
          this.fallbackEl.play().catch(() => {});
        }
        this.isPlaying = true;
      }
    }

    stop(resetTime = 0) {
      this.isPlaying = false;
      this.pausedSongTime = resetTime;
      this._destroySource();
      if (this.fallbackEl) {
        try {
          this.fallbackEl.pause();
          this.fallbackEl.currentTime = 0;
        } catch (_) {}
      }
    }

    /**
     * Speaker-accurate audio clock in AudioContext seconds.
     * Uses getOutputTimestamp() + performance.now() interpolation to remove both
     * speaker/DAC output latency (~30-60ms+) and audio-quantum step jitter.
     */
    _getHeardCtxTime() {
      if (!this.ctx) return 0;
      const raw = this.ctx.currentTime;
      const fallbackLat = Math.min(
        0.25,
        Math.max(0, (this.ctx.outputLatency || 0) || (this.ctx.baseLatency || 0))
      );
      if (typeof this.ctx.getOutputTimestamp === 'function') {
        try {
          const ts = this.ctx.getOutputTimestamp();
          if (ts && ts.contextTime > 0 && ts.performanceTime > 0) {
            const heard = ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
            if (heard <= raw + 0.05 && heard >= raw - 0.35) {
              return heard;
            }
          }
        } catch (_) {}
      }
      return Math.max(0, raw - fallbackLat);
    }

    getSongTime() {
      if (!this.isPlaying) return this.pausedSongTime;

      if (!this.useFallback && this.ctx) {
        return this._getHeardCtxTime() - this.startCtxTime;
      }

      if (this.fallbackEl) {
        if (!this.fallbackStarted) {
          const elapsed = (performance.now() - this.fallbackLeadStartPerf) / 1000;
          const t = elapsed - this.fallbackLeadInSec;
          if (t >= 0) {
            this.fallbackStarted = true;
            this.fallbackEl.currentTime = Math.max(0, t);
            this.fallbackEl.play().catch(() => {});
          }
          return t;
        }
        if (this.fallbackEl.ended && !this._endedFired) {
          this._endedFired = true;
          this.isPlaying = false;
          if (this.onEnded) this.onEnded();
        }
        return this.fallbackEl.currentTime;
      }
      return 0;
    }

    updateEnergy(songTime) {
      const e = this.energy;
      if (this.analyser && this.freqData && this.isPlaying && !this.useFallback && songTime >= 0) {
        this.analyser.getByteFrequencyData(this.freqData);
        const len = this.freqData.length;
        let bass = 0, mid = 0, treble = 0;
        for (let i = 0; i < 8; i++) bass += this.freqData[i];
        for (let i = 8; i < 42; i++) mid += this.freqData[i];
        for (let i = 42; i < 120 && i < len; i++) treble += this.freqData[i];

        bass /= 8 * 255;
        mid /= 34 * 255;
        treble /= 78 * 255;

        const prevBass = e.bass;
        e.bass = e.bass * 0.55 + bass * 0.45;
        e.mid = e.mid * 0.6 + mid * 0.4;
        e.treble = e.treble * 0.6 + treble * 0.4;
        e.overall = e.bass * 0.45 + e.mid * 0.35 + e.treble * 0.2;
        e.pulse = Math.max(e.pulse * 0.86, Math.max(0, bass - prevBass) * 3.2);

        for (let b = 0; b < 32; b++) {
          const idx = Math.min(len - 1, Math.floor(b * 2.4) + 1);
          const val = this.freqData[idx] / 255;
          e.bins[b] = e.bins[b] * 0.62 + val * 0.38;
        }
      } else {
        const now = performance.now() / 1000;
        const bpm = this.currentSong ? this.currentSong.bpm : 114;
        const beatPhase = ((now * (bpm / 60)) % 1);
        const beatEnv = Math.pow(1 - beatPhase, 3.2);
        const activeBoost = (this.isPlaying && songTime >= 0) ? 0.55 : 0.22;
        e.bass = activeBoost * (0.35 + 0.65 * beatEnv);
        e.mid = activeBoost * (0.3 + 0.35 * Math.sin(now * 2.1) * 0.5 + 0.2);
        e.treble = activeBoost * (0.25 + 0.25 * Math.cos(now * 3.3) * 0.5 + 0.15);
        e.overall = (e.bass + e.mid + e.treble) / 3;
        e.pulse = beatEnv * activeBoost;
        for (let b = 0; b < 32; b++) {
          const wave = 0.2 + 0.5 * Math.abs(Math.sin(now * 2.5 + b * 0.32)) * (0.5 + beatEnv * 0.5);
          e.bins[b] = e.bins[b] * 0.75 + wave * activeBoost * 0.25;
        }
      }
      return e;
    }

    playHitChime(lane, judgment) {
      if (this.sfxVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const baseFreq = LANE_FREQS[lane % 4];
      const isPerfect = judgment === 'PERFECT';
      const isGood = judgment === 'GOOD';

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isPerfect ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isPerfect ? baseFreq * 2 : baseFreq * 1.5, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.045);

      const peak = (isPerfect ? 0.19 : isGood ? 0.09 : 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (isPerfect ? 0.16 : 0.11));

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);

      if (isPerfect) {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(baseFreq * 3, now);
        gain2.gain.setValueAtTime(0.0001, now);
        gain2.gain.linearRampToValueAtTime(0.075, now + 0.005);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc2.connect(gain2);
        gain2.connect(this.sfxGain);
        osc2.start(now);
        osc2.stop(now + 0.22);
      }
    }

    playHoldCompleteChime(lane) {
      if (this.sfxVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const baseFreq = LANE_FREQS[lane % 4] * 2;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playTapTick(lane) {
      if (this.sfxVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(LANE_FREQS[lane % 4] * 0.5, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  }

  global.KenchanAudio = AudioEngine;
})(window);
