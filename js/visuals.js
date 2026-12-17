/**
 * けんちゃんミュージック — Luminous Prism Visual Engine
 * Deep obsidian black stage + additive luminous falling light orbs, silk aurora curtains,
 * comet trails, prismatic hit shockwaves, starburst particles, and animated crystal jacket art.
 */
(function (global) {
  'use strict';

  const LANE_COLORS = [
    { name: 'cyan',    hex: '#00F5FF', light: '#B8FCFF', r: 0,   g: 245, b: 255, key: 'D' },
    { name: 'magenta', hex: '#FF2E93', light: '#FFB5DB', r: 255, g: 46,  b: 147, key: 'F' },
    { name: 'gold',    hex: '#FFD447', light: '#FFF2B8', r: 255, g: 212, b: 71,  key: 'J' },
    { name: 'violet',  hex: '#A855F7', light: '#E4C7FF', r: 168, g: 85,  b: 247, key: 'K' }
  ];

  function createGlowSprite(r, g, b, size, coreWhite) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    if (coreWhite) {
      grad.addColorStop(0.0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.16, `rgba(${Math.min(255, r + 90)},${Math.min(255, g + 90)},${Math.min(255, b + 90)},0.95)`);
      grad.addColorStop(0.36, `rgba(${r},${g},${b},0.62)`);
      grad.addColorStop(0.68, `rgba(${r},${g},${b},0.16)`);
      grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    } else {
      grad.addColorStop(0.0, `rgba(${r},${g},${b},0.75)`);
      grad.addColorStop(0.4, `rgba(${r},${g},${b},0.28)`);
      grad.addColorStop(0.75, `rgba(${r},${g},${b},0.06)`);
      grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return c;
  }

  function drawStarFlare(ctx, x, y, radius, alpha, rot, color) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;

    // Cross rays
    const drawRay = (len, thick) => {
      const g = ctx.createLinearGradient(-len, 0, len, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, color || '#ffffff');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, len, thick, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRay(radius, Math.max(1.2, radius * 0.08));
    ctx.rotate(Math.PI / 2);
    drawRay(radius * 0.85, Math.max(1.1, radius * 0.07));
    ctx.restore();
  }

  // ===========================================================================
  // ANIMATED CRYSTAL PRISM JACKET ART (Title Screen)
  // ===========================================================================
  class JacketRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.motes = [];
      this.running = true;
      this.theme = 'prism'; // 'prism' | 'gold'
      for (let i = 0; i < 34; i++) {
        this.motes.push({
          angle: Math.random() * Math.PI * 2,
          dist: 34 + Math.random() * 115,
          speed: (0.18 + Math.random() * 0.45) * (Math.random() < 0.5 ? 1 : -1),
          size: 1.2 + Math.random() * 2.8,
          col: LANE_COLORS[i % 4],
          phase: Math.random() * Math.PI * 2
        });
      }
      this.glowSprites = LANE_COLORS.map((c) => createGlowSprite(c.r, c.g, c.b, 128, true));
    }

    setTheme(theme) {
      this.theme = theme || 'prism';
    }

    render(tSec) {
      if (!this.ctx || !this.running) return;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const theme = this.theme;
      const isGold = theme === 'gold';
      const isSapphire = theme === 'sapphire';
      const isRuby = theme === 'ruby';
      const isNeon = theme === 'neon';
      const isBirthday = theme === 'birthday';

      // Theme-specific deep obsidian sky backdrop
      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.72);
      if (isGold) {
        bg.addColorStop(0, '#22170d');
        bg.addColorStop(0.52, '#0d0914');
        bg.addColorStop(1, '#020207');
      } else if (isSapphire) {
        bg.addColorStop(0, '#0a1c3b');
        bg.addColorStop(0.52, '#060c1f');
        bg.addColorStop(1, '#020309');
      } else if (isRuby) {
        bg.addColorStop(0, '#2a0918');
        bg.addColorStop(0.52, '#120512');
        bg.addColorStop(1, '#030207');
      } else if (isNeon) {
        bg.addColorStop(0, '#230833');
        bg.addColorStop(0.52, '#0d041d');
        bg.addColorStop(1, '#020108');
      } else if (isBirthday) {
        bg.addColorStop(0, '#2d1130');
        bg.addColorStop(0.5, '#120820');
        bg.addColorStop(1, '#030208');
      } else {
        bg.addColorStop(0, '#14112e');
        bg.addColorStop(0.52, '#070614');
        bg.addColorStop(1, '#020207');
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'lighter';

      // Drifting color aurora halos
      const haloOrder = isGold ? [2, 0, 2, 3]
        : isSapphire ? [0, 3, 0, 0]
        : isRuby ? [1, 2, 1, 2]
        : isNeon ? [1, 0, 3, 1]
        : isBirthday ? [1, 2, 0, 2]
        : [0, 1, 2, 3];
      for (let i = 0; i < 4; i++) {
        const a = tSec * (0.42 + i * 0.08) + (i * Math.PI) / 2;
        const hx = cx + Math.cos(a) * 58;
        const hy = cy + Math.sin(a * 0.85) * 52;
        const sz = 180 + Math.sin(tSec * 1.4 + i) * 24;
        const sprIdx = haloOrder[i];
        ctx.globalAlpha = (isGold && sprIdx === 2) || isNeon ? 0.5 : 0.42;
        ctx.drawImage(this.glowSprites[sprIdx], hx - sz / 2, hy - sz / 2, sz, sz);
      }

      // Theme-signature geometric background motifs
      if (isGold) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4 + Math.sin(tSec * 0.25) * 0.06);
        ctx.strokeStyle = 'rgba(255, 212, 71, 0.09)';
        ctx.lineWidth = 1;
        for (let g = -120; g <= 120; g += 30) {
          ctx.beginPath();
          ctx.moveTo(g, -120);
          ctx.lineTo(g, 120);
          ctx.moveTo(-120, g);
          ctx.lineTo(120, g);
          ctx.stroke();
        }
        ctx.restore();
      } else if (isSapphire) {
        // Crystalline piano-octave radiating arcs
        ctx.save();
        ctx.translate(cx, cy);
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2 + tSec * 0.12;
          ctx.strokeStyle = k % 2 === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(226, 232, 240, 0.1)';
          ctx.lineWidth = k % 2 === 0 ? 1.4 : 0.9;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 44, Math.sin(ang) * 44);
          ctx.lineTo(Math.cos(ang) * 145, Math.sin(ang) * 145);
          ctx.stroke();
        }
        ctx.restore();
      } else if (isRuby) {
        // Festive orchestral firework sunburst beams
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tSec * 0.22);
        for (let k = 0; k < 16; k++) {
          const ang = (k / 16) * Math.PI * 2;
          const pulse = 96 + Math.sin(tSec * 3.6 + k) * 26;
          ctx.strokeStyle = k % 2 === 0 ? 'rgba(255, 46, 147, 0.18)' : 'rgba(255, 212, 71, 0.18)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 32, Math.sin(ang) * 32);
          ctx.lineTo(Math.cos(ang) * pulse, Math.sin(ang) * pulse);
          ctx.stroke();
        }
        ctx.restore();
      } else if (isNeon) {
        // 80s Retrowave perspective laser horizon grid!
        ctx.save();
        const horizonY = cy + 28;
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.24)';
        ctx.lineWidth = 1.1;
        // Horizon beam
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.lineTo(w, horizonY);
        ctx.stroke();
        // Perspective vertical lines
        for (let g = -6; g <= 6; g++) {
          ctx.beginPath();
          ctx.moveTo(cx + g * 18, horizonY);
          ctx.lineTo(cx + g * 88, h + 10);
          ctx.stroke();
        }
        // Scrolling horizontal grid bars
        const scroll = (tSec * 0.65) % 1;
        ctx.strokeStyle = 'rgba(255, 46, 147, 0.28)';
        for (let row = 0; row < 6; row++) {
          const frac = (row + scroll) / 6;
          const gy = horizonY + Math.pow(frac, 1.85) * (h - horizonY + 12);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (isBirthday) {
        // Floating glowing birthday confetti sparkles!
        ctx.save();
        for (let cf = 0; cf < 18; cf++) {
          const cfCol = LANE_COLORS[cf % 4];
          const px = ((cf * 53 + Math.sin(tSec * 1.1 + cf) * 26) % w + w) % w;
          const py = ((cf * 37 + tSec * (22 + (cf % 3) * 10)) % (h + 24)) - 12;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(tSec * (1.2 + (cf % 3) * 0.4) + cf);
          ctx.fillStyle = `rgba(${cfCol.r},${cfCol.g},${cfCol.b},0.48)`;
          ctx.fillRect(-4, -2, 8, 4);
          ctx.restore();
        }
        ctx.restore();
      }

      // Sweeping silky light ribbons
      const ribbonOrder = isGold ? [2, 0, 1]
        : isSapphire ? [0, 3, 0]
        : isRuby ? [1, 2, 1]
        : isNeon ? [1, 0, 3]
        : isBirthday ? [1, 2, 0]
        : [0, 1, 2];
      for (let r = 0; r < 3; r++) {
        const c = LANE_COLORS[ribbonOrder[r]];
        ctx.save();
        ctx.beginPath();
        for (let x = -10; x <= w + 10; x += 8) {
          const nx = x / w;
          const y = cy +
            Math.sin(nx * 5.2 + tSec * (1.3 + r * 0.35) + r * 2.1) * (34 + r * 10) +
            Math.cos(nx * 3.1 - tSec * 0.9 + r) * 18;
          if (x === -10) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${c.r},${c.g},${c.b},0.48)`;
        ctx.lineWidth = 3.2 - r * 0.5;
        ctx.stroke();
        ctx.restore();
      }

      // Orbital luminous rings
      ctx.save();
      ctx.translate(cx, cy);
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate(tSec * (k === 0 ? 0.25 : -0.18) + k * 0.9);
        ctx.scale(1, 0.58 + k * 0.14);
        ctx.beginPath();
        ctx.arc(0, 0, 108 - k * 14, 0, Math.PI * 2);
        ctx.strokeStyle = isGold
          ? (k === 0 ? 'rgba(255,212,71,0.4)' : 'rgba(0,245,255,0.3)')
          : isSapphire
            ? (k === 0 ? 'rgba(56,189,248,0.44)' : 'rgba(196,181,253,0.32)')
            : isRuby
              ? (k === 0 ? 'rgba(255,46,147,0.44)' : 'rgba(255,212,71,0.36)')
              : isNeon
                ? (k === 0 ? 'rgba(0,245,255,0.46)' : 'rgba(255,46,147,0.42)')
                : (k === 0 ? 'rgba(0,245,255,0.34)' : 'rgba(255,46,147,0.3)');
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Rotating central crystal prism (unique jewel geometry per track!)
      ctx.save();
      ctx.translate(cx, cy);
      const bob = Math.sin(tSec * 1.9) * 5;
      ctx.translate(0, bob);
      const tilt = Math.sin(tSec * 0.7) * 0.14;
      ctx.rotate(tilt);

      const rx = 58;
      const ry = 82;
      const facetOffset = Math.sin(tSec * 1.15) * 20;

      const pGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      if (isGold) {
        pGrad.addColorStop(0, 'rgba(255, 212, 71, 0.36)');
        pGrad.addColorStop(0.5, 'rgba(0, 245, 255, 0.2)');
        pGrad.addColorStop(1, 'rgba(168, 85, 247, 0.34)');
      } else if (isSapphire) {
        pGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
        pGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.22)');
        pGrad.addColorStop(1, 'rgba(129, 140, 248, 0.38)');
      } else if (isRuby) {
        pGrad.addColorStop(0, 'rgba(255, 46, 147, 0.42)');
        pGrad.addColorStop(0.5, 'rgba(255, 212, 71, 0.26)');
        pGrad.addColorStop(1, 'rgba(255, 92, 51, 0.38)');
      } else if (isNeon) {
        pGrad.addColorStop(0, 'rgba(0, 245, 255, 0.42)');
        pGrad.addColorStop(0.5, 'rgba(255, 46, 147, 0.28)');
        pGrad.addColorStop(1, 'rgba(168, 85, 247, 0.42)');
      } else if (isBirthday) {
        pGrad.addColorStop(0, 'rgba(255, 119, 200, 0.44)');
        pGrad.addColorStop(0.5, 'rgba(255, 212, 71, 0.34)');
        pGrad.addColorStop(1, 'rgba(0, 245, 255, 0.38)');
      } else {
        pGrad.addColorStop(0, 'rgba(0, 245, 255, 0.34)');
        pGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.22)');
        pGrad.addColorStop(1, 'rgba(255, 46, 147, 0.36)');
      }

      ctx.beginPath();
      if (isGold) {
        // Faceted royal hexagon crystal
        ctx.moveTo(0, -ry);
        ctx.lineTo(rx, -ry * 0.38);
        ctx.lineTo(rx, ry * 0.38);
        ctx.lineTo(0, ry);
        ctx.lineTo(-rx, ry * 0.38);
        ctx.lineTo(-rx, -ry * 0.38);
      } else if (isSapphire) {
        // Classical royal sapphire octahedron star
        ctx.moveTo(0, -ry);
        ctx.lineTo(rx * 0.48, -ry * 0.48);
        ctx.lineTo(rx, 0);
        ctx.lineTo(rx * 0.48, ry * 0.48);
        ctx.lineTo(0, ry);
        ctx.lineTo(-rx * 0.48, ry * 0.48);
        ctx.lineTo(-rx, 0);
        ctx.lineTo(-rx * 0.48, -ry * 0.48);
      } else if (isRuby) {
        // Radiant 8-point carnival ruby starburst jewel
        for (let p = 0; p < 8; p++) {
          const ang = (p / 8) * Math.PI * 2 - Math.PI / 2;
          const rad = p % 2 === 0 ? 78 : 34;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      } else if (isNeon) {
        // Outrun synthwave neon prism triangle
        ctx.moveTo(0, -76);
        ctx.lineTo(74, 58);
        ctx.lineTo(-74, 58);
      } else if (isBirthday) {
        // Festive 10-point celebration birthday star jewel!
        for (let p = 0; p < 10; p++) {
          const ang = (p / 10) * Math.PI * 2 - Math.PI / 2;
          const rad = p % 2 === 0 ? 78 : 40;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      } else {
        ctx.moveTo(0, -ry);
        ctx.lineTo(rx, 0);
        ctx.lineTo(0, ry);
        ctx.lineTo(-rx, 0);
      }
      ctx.closePath();
      ctx.fillStyle = pGrad;
      ctx.fill();

      const sGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      if (isGold) {
        sGrad.addColorStop(0, '#FFD447');
        sGrad.addColorStop(0.35, '#FFFFFF');
        sGrad.addColorStop(0.7, '#00F5FF');
        sGrad.addColorStop(1, '#A855F7');
      } else if (isSapphire) {
        sGrad.addColorStop(0, '#38BDF8');
        sGrad.addColorStop(0.38, '#FFFFFF');
        sGrad.addColorStop(0.72, '#818CF8');
        sGrad.addColorStop(1, '#00F5FF');
      } else if (isRuby) {
        sGrad.addColorStop(0, '#FF2E93');
        sGrad.addColorStop(0.4, '#FFFFFF');
        sGrad.addColorStop(0.7, '#FFD447');
        sGrad.addColorStop(1, '#FF5C33');
      } else if (isNeon) {
        sGrad.addColorStop(0, '#00F5FF');
        sGrad.addColorStop(0.42, '#FFFFFF');
        sGrad.addColorStop(0.72, '#FF2E93');
        sGrad.addColorStop(1, '#A855F7');
      } else if (isBirthday) {
        sGrad.addColorStop(0, '#FF77C8');
        sGrad.addColorStop(0.38, '#FFF4B8');
        sGrad.addColorStop(0.7, '#FFD447');
        sGrad.addColorStop(1, '#00F5FF');
      } else {
        sGrad.addColorStop(0, '#00F5FF');
        sGrad.addColorStop(0.35, '#FFFFFF');
        sGrad.addColorStop(0.7, '#FF2E93');
        sGrad.addColorStop(1, '#FFD447');
      }
      ctx.strokeStyle = sGrad;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Inner moving crystal facets + golden candle-star glow on Birthday theme
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (isNeon) {
        ctx.moveTo(0, -76);
        ctx.lineTo(facetOffset * 0.7, 58);
        ctx.moveTo(-42, 8);
        ctx.lineTo(42, 8);
      } else {
        ctx.moveTo(0, -ry);
        ctx.lineTo(facetOffset, 0);
        ctx.lineTo(0, ry);
        ctx.moveTo(-rx, 0);
        ctx.lineTo(rx, 0);
      }
      ctx.stroke();

      const corePulse = 24 + Math.sin(tSec * 3.8) * 5;
      drawStarFlare(ctx, facetOffset * 0.45, isNeon ? 6 : 0, corePulse * 1.8, 0.92, tSec * 0.5, '#FFFFFF');
      if (isBirthday) {
        drawStarFlare(ctx, 0, -74, 22 + Math.sin(tSec * 6.5) * 6, 0.95, tSec * 0.8, '#FFE680');
      }
      ctx.restore();

      // Orbiting 4-color light orbs
      for (let i = 0; i < 4; i++) {
        const a = tSec * 0.85 + (i * Math.PI) / 2;
        const ox = cx + Math.cos(a) * 96;
        const oy = cy + Math.sin(a) * 62;
        const sz = 44 + Math.sin(tSec * 3 + i) * 6;
        ctx.globalAlpha = 0.92;
        ctx.drawImage(this.glowSprites[i], ox - sz / 2, oy - sz / 2, sz, sz);
        drawStarFlare(ctx, ox, oy, 14, 0.78, tSec + i, '#FFFFFF');
      }

      // Shimmering stardust motes
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        const a = m.angle + tSec * m.speed;
        const mx = cx + Math.cos(a) * m.dist;
        const my = cy + Math.sin(a) * m.dist;
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(tSec * 3.5 + m.phase));
        ctx.globalAlpha = tw;
        ctx.fillStyle = `rgb(${m.col.r},${m.col.g},${m.col.b})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ===========================================================================
  // MAIN LUMINOUS STAGE RENDERER
  // ===========================================================================
  class StageRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.richEffects = true;
      this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

      // Highway layout metrics (recalculated on resize for Portrait phone & Landscape iPad/PC)
      this.layout = {
        left: 0,
        width: 400,
        laneW: 100,
        hitY: 600,
        topY: 0,
        noteRadius: 24
      };

      // Pre-baked glow sprites for blazing 60/120fps additive lighting
      this.orbSprites = LANE_COLORS.map((c) => createGlowSprite(c.r, c.g, c.b, 140, true));
      this.softSprites = LANE_COLORS.map((c) => createGlowSprite(c.r, c.g, c.b, 140, false));
      this.whiteSprite = createGlowSprite(255, 255, 255, 140, true);
      this.prismSprite = createGlowSprite(190, 240, 255, 160, true);

      // Ambient bokeh + drifting starlight background
      this.bokeh = [];
      this.stars = [];
      this.ambientDrops = []; // Falling decorative lights on Title Screen!

      // Live gameplay FX pools
      this.particles = [];
      this.ripples = [];
      this.flashes = [];
      this.judgments = [];
      this.laneGlow = [0, 0, 0, 0];
      this.lanePress = [0, 0, 0, 0];
      this.screenBloom = 0;

      this._initAmbient();
      this.resize();
    }

    _initAmbient() {
      this.bokeh = [];
      for (let i = 0; i < 24; i++) {
        this.bokeh.push({
          x: Math.random(),
          y: Math.random(),
          r: 24 + Math.random() * 75,
          vy: -(0.008 + Math.random() * 0.018),
          vx: (Math.random() - 0.5) * 0.008,
          colIdx: i % 4,
          alpha: 0.06 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.stars = [];
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          size: 0.8 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.8,
          colIdx: i % 4
        });
      }
      this.ambientDrops = [];
      for (let i = 0; i < 18; i++) {
        this.ambientDrops.push(this._makeAmbientDrop(Math.random()));
      }
    }

    _makeAmbientDrop(initialYNorm) {
      return {
        x: 0.06 + Math.random() * 0.88,
        y: initialYNorm !== undefined ? initialYNorm : -0.12 - Math.random() * 0.35,
        speed: 0.18 + Math.random() * 0.24,
        radius: 6 + Math.random() * 11,
        tail: 70 + Math.random() * 120,
        colIdx: Math.floor(Math.random() * 4),
        phase: Math.random() * Math.PI * 2
      };
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';

      // Ergonomic playfield width for Smartphone Portrait, iPad Portrait, iPad Landscape & Desktop
      const isPortrait = this.height >= this.width;
      let playW;
      if (isPortrait) {
        // Fill almost full width on narrow smartphones, balanced centered width on tall iPads
        playW = Math.min(this.width - 16, Math.max(320, Math.min(540, this.width * 0.94)));
      } else {
        // Landscape iPad / Desktop: comfortable two-hand spacing with gorgeous aurora wings
        playW = Math.min(this.width * 0.72, Math.max(400, Math.min(620, this.height * 0.78)));
      }

      const laneW = playW / 4;
      const left = (this.width - playW) / 2;
      const bottomPad = Math.max(76, Math.min(138, this.height * (isPortrait ? 0.175 : 0.17)));
      const hitY = this.height - bottomPad;
      const noteRadius = Math.max(18, Math.min(34, laneW * 0.29));

      this.layout = {
        left,
        width: playW,
        laneW,
        hitY,
        topY: -noteRadius * 2,
        noteRadius
      };
    }

    getLaneX(lane) {
      return this.layout.left + (lane + 0.5) * this.layout.laneW;
    }

    getLaneFromClientX(clientX) {
      const { left, width, laneW } = this.layout;
      // Generous outer margin forgiveness for thumbs near edges of phone/iPad
      const margin = laneW * 0.45;
      if (clientX < left - margin || clientX > left + width + margin) return -1;
      const clamped = Math.max(left, Math.min(left + width - 0.01, clientX));
      return Math.floor((clamped - left) / laneW);
    }

    setLanePressed(lane, pressed) {
      if (lane < 0 || lane > 3) return;
      this.lanePress[lane] = pressed ? 1 : 0;
      if (pressed) {
        this.laneGlow[lane] = Math.max(this.laneGlow[lane], 0.58);
      }
    }

    triggerHitEffect(lane, judgment, isFever, timingHint) {
      const x = this.getLaneX(lane);
      const y = this.layout.hitY;
      const col = LANE_COLORS[lane];

      if (judgment === 'MISS') {
        this.judgments.push({
          text: 'MISS',
          subText: null,
          x,
          y: y - 48,
          age: 0,
          life: 0.45,
          color: '#94A3B8',
          scale: 0.92
        });
        return;
      }

      const isPerfect = judgment === 'PERFECT';
      const isGreat = judgment === 'GREAT';

      this.laneGlow[lane] = isPerfect ? 1.0 : isGreat ? 0.8 : 0.55;
      if (isPerfect) {
        this.screenBloom = Math.min(1, this.screenBloom + (isFever ? 0.32 : 0.18));
      }

      // Expanding luminous shockwave rings
      this.ripples.push({
        x, y,
        r: this.layout.noteRadius * 0.65,
        maxR: this.layout.laneW * (isPerfect ? 1.38 : isGreat ? 1.05 : 0.8),
        age: 0,
        life: isPerfect ? 0.46 : 0.34,
        col,
        rainbow: isPerfect,
        lineWidth: isPerfect ? 4.2 : 2.8
      });

      if (isPerfect && this.richEffects) {
        this.ripples.push({
          x, y,
          r: this.layout.noteRadius * 0.35,
          maxR: this.layout.laneW * 0.95,
          age: 0,
          life: 0.32,
          col: { r: 255, g: 255, b: 255 },
          rainbow: false,
          lineWidth: 2.2
        });
      }

      // Radial starburst flash
      this.flashes.push({
        x, y,
        age: 0,
        life: isPerfect ? 0.28 : 0.2,
        size: this.layout.noteRadius * (isPerfect ? 3.8 : 2.6),
        col,
        rot: Math.random() * Math.PI * 0.5,
        isPerfect
      });

      // Sparkling comet dust particles
      const baseCount = this.richEffects ? (isPerfect ? 24 : isGreat ? 14 : 8) : (isPerfect ? 11 : 6);
      for (let i = 0; i < baseCount; i++) {
        const angle = -Math.PI + (Math.random() * Math.PI * 1.35) - Math.PI * 0.175;
        const speed = (120 + Math.random() * 340) * (isPerfect ? 1.15 : 0.85);
        const usePrismCol = isPerfect && Math.random() < 0.35
          ? LANE_COLORS[Math.floor(Math.random() * 4)]
          : col;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isPerfect ? 90 : 40),
          size: (2.2 + Math.random() * 4.4) * (isPerfect ? 1.1 : 0.9),
          age: 0,
          life: 0.42 + Math.random() * 0.42,
          col: usePrismCol,
          white: isPerfect && Math.random() < 0.3,
          drag: 0.94
        });
      }

      // Floating judgment text + subtle FAST/LATE timing indicator on GREAT/GOOD
      const labelColor = isPerfect ? '#FFFFFF' : isGreat ? '#FF9AD2' : '#FFE58F';
      const subText = (!isPerfect && (timingHint === 'FAST' || timingHint === 'LATE')) ? timingHint : null;
      this.judgments.push({
        text: judgment,
        subText,
        subColor: subText === 'FAST' ? '#7CFBFF' : '#FFB088',
        x,
        y: y - 56,
        age: 0,
        life: 0.52,
        color: labelColor,
        glowColor: isPerfect ? col.hex : labelColor,
        scale: isPerfect ? 1.18 : 1.0,
        isPerfect
      });
    }

    triggerHoldBreakEffect(lane) {
      const x = this.getLaneX(lane);
      const y = this.layout.hitY;
      this.judgments.push({
        text: 'BREAK',
        subText: 'EARLY RELEASE',
        subColor: '#94A3B8',
        x,
        y: y - 48,
        age: 0,
        life: 0.46,
        color: '#CBD5E1',
        scale: 0.86
      });
    }

    spawnHoldSparkle(lane) {
      const x = this.getLaneX(lane) + (Math.random() - 0.5) * this.layout.laneW * 0.42;
      const y = this.layout.hitY;
      const col = LANE_COLORS[lane];
      const count = this.richEffects ? 2 : 1;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 140,
          vy: -(160 + Math.random() * 220),
          size: 2.2 + Math.random() * 3.4,
          age: 0,
          life: 0.35 + Math.random() * 0.28,
          col,
          white: Math.random() < 0.35,
          drag: 0.95
        });
      }
      this.laneGlow[lane] = Math.max(this.laneGlow[lane], 0.75);
    }

    clearGameplayFx() {
      this.particles.length = 0;
      this.ripples.length = 0;
      this.flashes.length = 0;
      this.judgments.length = 0;
      this.laneGlow = [0, 0, 0, 0];
      this.lanePress = [0, 0, 0, 0];
      this.screenBloom = 0;
    }

    /**
     * Render one frame of the luminous stage.
     * @param {number} dtSec Delta time in seconds
     * @param {object} state { mode, nowSec, songTime, notes, noteSpeed, energy, combo, fever, sectionMood }
     */
    render(dtSec, state) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const t = state.nowSec;
      const energy = state.energy;
      const fever = Boolean(state.fever);
      const isPlaying = state.mode === 'playing' || state.mode === 'paused' || state.mode === 'countdown';

      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // 1. PURE OBSIDIAN BLACK BASE WITH SUBTLE COSMIC DEPTH
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#020206');
      bgGrad.addColorStop(0.55, '#04040d');
      bgGrad.addColorStop(1, fever ? '#110926' : '#090717');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. AUDIO-REACTIVE SILKY AURORA LIGHT CURTAINS (Additive)
      this._drawAurora(ctx, w, h, t, energy, fever, state.sectionMood);

      // 3. FLOATING BOKEH ORBS & TWINKLING STARLIGHT
      this._updateAndDrawAmbient(ctx, w, h, dtSec, t, energy, !isPlaying);

      if (isPlaying) {
        // 4. SLEEK LUMINOUS HIGHWAY, BEAT BARS & LANE BEAMS
        this._drawHighway(ctx, w, h, dtSec, t, state);

        // 5. HORIZON AUDIO SPECTRUM WAVE
        this._drawHorizonVisualizer(ctx, w, h, t, energy, fever);

        // 6. FALLING LIGHTS (CHORD BEAMS, HOLD RIBBONS, GLOWING ORBS)
        this._drawNotes(ctx, state);

        // 7. LUMINOUS TOUCH RECEPTORS (BOTTOM BUTTONS)
        this._drawReceptors(ctx, t, state);

        // 8. HIT RIPPLES, STARBURSTS, SPARKLING PARTICLES & JUDGMENTS
        this._updateAndDrawFx(ctx, dtSec, t);
      }

      ctx.restore();
    }

    _drawAurora(ctx, w, h, t, energy, fever, mood) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const moodBoost = mood === 'super' ? 1.35 : mood === 'fever' ? 1.2 : mood === 'dreamy' ? 0.72 : 1.0;
      const intensity = (0.34 + energy.overall * 0.85 + this.screenBloom * 0.4) * moodBoost * (fever ? 1.25 : 1.0);

      // Soft bottom atmospheric prism glow
      const bY = h * 0.92;
      const glows = [
        { x: w * 0.22 + Math.sin(t * 0.45) * w * 0.08, y: bY, r: Math.max(w, h) * 0.46, spr: this.softSprites[0], a: 0.26 * intensity },
        { x: w * 0.78 + Math.cos(t * 0.38) * w * 0.08, y: bY, r: Math.max(w, h) * 0.46, spr: this.softSprites[1], a: 0.24 * intensity },
        { x: w * 0.5 + Math.sin(t * 0.3) * w * 0.14,  y: h * 0.26, r: Math.max(w, h) * 0.42, spr: this.softSprites[3], a: 0.18 * intensity }
      ];
      if (fever || mood === 'super') {
        glows.push({
          x: w * 0.5 + Math.cos(t * 0.7) * w * 0.16,
          y: h * 0.76,
          r: Math.max(w, h) * 0.44,
          spr: this.softSprites[2],
          a: 0.22 * intensity
        });
      }

      for (let i = 0; i < glows.length; i++) {
        const g = glows[i];
        ctx.globalAlpha = Math.min(0.65, g.a);
        ctx.drawImage(g.spr, g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      }

      // Flowing translucent aurora curtains across the dark sky
      const ribbons = this.richEffects ? 3 : 2;
      for (let r = 0; r < ribbons; r++) {
        const col = LANE_COLORS[(r + (fever ? 1 : 0)) % 4];
        const baseY = h * (0.28 + r * 0.2);
        const amp = (24 + r * 12) * (1 + energy.bass * 1.15);
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        const step = Math.max(24, w / 28);
        for (let x = 0; x <= w + step; x += step) {
          const nx = x / w;
          const y = baseY +
            Math.sin(nx * 4.2 + t * (0.45 + r * 0.18) + r * 1.7) * amp +
            Math.cos(nx * 2.3 - t * 0.32 + r) * (amp * 0.55);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, baseY + 180);
        ctx.lineTo(0, baseY + 180);
        ctx.closePath();

        const rGrad = ctx.createLinearGradient(0, baseY - amp, 0, baseY + 165);
        rGrad.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0)`);
        rGrad.addColorStop(0.28, `rgba(${col.r},${col.g},${col.b},${Math.min(0.14, 0.055 * intensity)})`);
        rGrad.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0)`);
        ctx.fillStyle = rGrad;
        ctx.fill();
      }

      // Fever edge prism shimmer
      if (fever) {
        const edgeAlpha = 0.12 + 0.08 * Math.sin(t * 4.5) + energy.pulse * 0.14;
        const leftG = ctx.createLinearGradient(0, 0, Math.min(120, w * 0.18), 0);
        leftG.addColorStop(0, `rgba(0, 245, 255, ${edgeAlpha})`);
        leftG.addColorStop(1, 'rgba(0, 245, 255, 0)');
        ctx.fillStyle = leftG;
        ctx.fillRect(0, 0, Math.min(120, w * 0.18), h);

        const rightW = Math.min(120, w * 0.18);
        const rightG = ctx.createLinearGradient(w, 0, w - rightW, 0);
        rightG.addColorStop(0, `rgba(255, 46, 147, ${edgeAlpha})`);
        rightG.addColorStop(1, 'rgba(255, 46, 147, 0)');
        ctx.fillStyle = rightG;
        ctx.fillRect(w - rightW, 0, rightW, h);
      }

      ctx.restore();
    }

    _updateAndDrawAmbient(ctx, w, h, dt, t, energy, showAmbientRain) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Soft twinkling distant stars
      const starCount = this.richEffects ? this.stars.length : Math.floor(this.stars.length * 0.55);
      for (let i = 0; i < starCount; i++) {
        const s = this.stars[i];
        const tw = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        const col = LANE_COLORS[s.colIdx];
        ctx.globalAlpha = tw * (0.35 + energy.treble * 0.45);
        ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : col.light;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting luminous bokeh circles
      const bokehCount = this.richEffects ? this.bokeh.length : Math.floor(this.bokeh.length * 0.5);
      for (let i = 0; i < bokehCount; i++) {
        const b = this.bokeh[i];
        b.y += b.vy * dt * (1 + energy.overall * 1.4);
        b.x += b.vx * dt;
        if (b.y < -0.15) { b.y = 1.15; b.x = Math.random(); }
        if (b.x < -0.1) b.x = 1.1;
        if (b.x > 1.1) b.x = -0.1;

        const bx = b.x * w;
        const by = b.y * h;
        const pulseR = b.r * (1 + 0.14 * Math.sin(t * 1.6 + b.phase) + energy.bass * 0.2);
        ctx.globalAlpha = b.alpha * (0.85 + energy.overall * 0.9);
        ctx.drawImage(this.softSprites[b.colIdx], bx - pulseR, by - pulseR, pulseR * 2, pulseR * 2);
      }

      // Ambient falling light orbs behind Title / Results screen ("見てるだけで綺麗な感じ"!)
      if (showAmbientRain) {
        for (let i = 0; i < this.ambientDrops.length; i++) {
          const d = this.ambientDrops[i];
          d.y += d.speed * dt;
          if (d.y > 1.08) {
            this.ambientDrops[i] = this._makeAmbientDrop();
            continue;
          }
          const x = d.x * w;
          const y = d.y * h;
          const col = LANE_COLORS[d.colIdx];

          // Comet streak tail
          const tGrad = ctx.createLinearGradient(x, y - d.tail, x, y);
          tGrad.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0)`);
          tGrad.addColorStop(0.7, `rgba(${col.r},${col.g},${col.b},0.22)`);
          tGrad.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0.65)`);
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = tGrad;
          ctx.lineWidth = d.radius * 0.55;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, y - d.tail);
          ctx.lineTo(x, y);
          ctx.stroke();

          // Glowing orb
          const glowSz = d.radius * 5.2;
          ctx.globalAlpha = 0.78;
          ctx.drawImage(this.orbSprites[d.colIdx], x - glowSz / 2, y - glowSz / 2, glowSz, glowSz);
          drawStarFlare(ctx, x, y, d.radius * 2.1, 0.55, t * 0.9 + d.phase, '#FFFFFF');
        }
      }

      ctx.restore();
    }

    _drawHighway(ctx, w, h, dt, t, state) {
      const { left, width, laneW, hitY } = this.layout;
      const energy = state.energy;

      // Decay lane glows & screen bloom smoothly
      this.screenBloom = Math.max(0, this.screenBloom - dt * 1.9);
      for (let i = 0; i < 4; i++) {
        const target = this.lanePress[i] ? 0.52 : 0;
        if (this.laneGlow[i] > target) {
          this.laneGlow[i] = Math.max(target, this.laneGlow[i] - dt * 2.8);
        }
      }

      ctx.save();

      // Subtle deep-obsidian glass highway backdrop for razor-sharp note contrast
      const laneBg = ctx.createLinearGradient(0, 0, 0, h);
      laneBg.addColorStop(0, 'rgba(4, 4, 12, 0.55)');
      laneBg.addColorStop(0.75, 'rgba(6, 7, 18, 0.72)');
      laneBg.addColorStop(1, 'rgba(10, 10, 26, 0.86)');
      ctx.fillStyle = laneBg;
      ctx.fillRect(left, 0, width, h);

      // Vertical luminous lane press/hit aurora beams
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const gVal = this.laneGlow[i];
        if (gVal <= 0.01) continue;
        const col = LANE_COLORS[i];
        const lx = left + i * laneW;
        const beam = ctx.createLinearGradient(0, hitY + 45, 0, hitY - h * 0.78);
        beam.addColorStop(0, `rgba(${col.r},${col.g},${col.b},${gVal * 0.36})`);
        beam.addColorStop(0.28, `rgba(${col.r},${col.g},${col.b},${gVal * 0.22})`);
        beam.addColorStop(0.72, `rgba(${col.r},${col.g},${col.b},${gVal * 0.06})`);
        beam.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0)`);
        ctx.fillStyle = beam;
        ctx.fillRect(lx + 1, 0, laneW - 2, h);
      }

      // Beat-synced horizontal pulse guide lines scrolling down cleanly (supports 4/4 & 3/4 waltz!)
      const beatDur = state.beatDur || (global.KenchanBeatmap ? global.KenchanBeatmap.BEAT_DUR : 0.5263158);
      const offset = state.offset !== undefined ? state.offset : (global.KenchanBeatmap ? global.KenchanBeatmap.OFFSET : 0.316);
      const beatsPerBar = (state.song && state.song.beatsPerMeasure) || 4;
      const travelTime = this._getTravelTime(state.noteSpeed);
      const songTime = state.songTime;
      const beatTimes = state.beatTimes;

      if (beatTimes && beatTimes.length >= 2) {
        const minT = songTime - 0.1;
        const maxT = songTime + travelTime + 0.1;
        for (let b = 0; b < beatTimes.length; b++) {
          const bt = beatTimes[b];
          if (bt < minT) continue;
          if (bt > maxT) break;
          const y = this._timeToY(bt, songTime, travelTime);
          if (y < 0 || y > hitY + 12) continue;
          const isMeasure = (b % beatsPerBar) === 0;
          const fadeTop = Math.min(1, y / (hitY * 0.25));
          ctx.strokeStyle = isMeasure
            ? `rgba(255, 255, 255, ${0.13 * fadeTop})`
            : `rgba(255, 255, 255, ${0.045 * fadeTop})`;
          ctx.lineWidth = isMeasure ? 1.2 : 0.8;
          ctx.beginPath();
          ctx.moveTo(left + 4, y);
          ctx.lineTo(left + width - 4, y);
          ctx.stroke();
        }
      } else {
        const firstBeat = Math.max(0, Math.floor((songTime - 0.1 - offset) / beatDur));
        const lastBeat = Math.ceil((songTime + travelTime + 0.1 - offset) / beatDur);
        const getBT = (state.song && global.KenchanBeatmap && global.KenchanBeatmap.getBeatTime)
          ? (idx) => global.KenchanBeatmap.getBeatTime(state.song, idx)
          : (idx) => offset + idx * beatDur;

        for (let b = firstBeat; b <= lastBeat; b++) {
          const bt = getBT(b);
          const y = this._timeToY(bt, songTime, travelTime);
          if (y < 0 || y > hitY + 12) continue;
          const isMeasure = (b % beatsPerBar) === 0;
          const fadeTop = Math.min(1, y / (hitY * 0.25));
          ctx.strokeStyle = isMeasure
            ? `rgba(255, 255, 255, ${0.13 * fadeTop})`
            : `rgba(255, 255, 255, ${0.045 * fadeTop})`;
          ctx.lineWidth = isMeasure ? 1.2 : 0.8;
          ctx.beginPath();
          ctx.moveTo(left + 4, y);
          ctx.lineTo(left + width - 4, y);
          ctx.stroke();
        }
      }

      // Delicate vertical hairline lane dividers & glowing outer frame
      for (let i = 0; i <= 4; i++) {
        const x = left + i * laneW;
        const isEdge = i === 0 || i === 4;
        const vGrad = ctx.createLinearGradient(0, 0, 0, h);
        if (isEdge) {
          const edgeCol = i === 0 ? '0, 245, 255' : '168, 85, 247';
          vGrad.addColorStop(0, `rgba(${edgeCol}, 0.05)`);
          vGrad.addColorStop(0.55, `rgba(${edgeCol}, ${0.28 + energy.bass * 0.25})`);
          vGrad.addColorStop(0.84, `rgba(${edgeCol}, ${0.52 + energy.bass * 0.3})`);
          vGrad.addColorStop(1, `rgba(${edgeCol}, 0.08)`);
        } else {
          vGrad.addColorStop(0, 'rgba(255,255,255,0.02)');
          vGrad.addColorStop(0.65, 'rgba(255,255,255,0.09)');
          vGrad.addColorStop(0.85, 'rgba(255,255,255,0.16)');
          vGrad.addColorStop(1, 'rgba(255,255,255,0.03)');
        }
        ctx.strokeStyle = vGrad;
        ctx.lineWidth = isEdge ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Luminous Judgment Line Horizon Beam
      const lineGrad = ctx.createLinearGradient(left, hitY, left + width, hitY);
      lineGrad.addColorStop(0, 'rgba(0, 245, 255, 0.75)');
      lineGrad.addColorStop(0.33, 'rgba(255, 46, 147, 0.8)');
      lineGrad.addColorStop(0.66, 'rgba(255, 212, 71, 0.8)');
      lineGrad.addColorStop(1, 'rgba(168, 85, 247, 0.75)');

      // Soft wide glow behind line
      ctx.strokeStyle = lineGrad;
      ctx.globalAlpha = 0.35 + energy.pulse * 0.35;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(left, hitY);
      ctx.lineTo(left + width, hitY);
      ctx.stroke();

      // Crisp inner beam
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, hitY);
      ctx.lineTo(left + width, hitY);
      ctx.stroke();

      ctx.restore();
    }

    _drawHorizonVisualizer(ctx, w, h, t, energy, fever) {
      const { left, width, hitY } = this.layout;
      const bins = energy.bins;
      const count = 28;
      const step = width / count;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < count; i++) {
        // Mirror symmetry around center for stylish aesthetic
        const mirrorIdx = Math.abs(i - (count - 1) / 2);
        const binIdx = Math.min(bins.length - 1, Math.floor((mirrorIdx / (count / 2)) * 22));
        const val = bins[binIdx];
        const barH = 4 + val * (fever ? 46 : 34);
        const x = left + i * step + step * 0.5;
        const col = LANE_COLORS[Math.min(3, Math.floor((i / count) * 4))];

        const g = ctx.createLinearGradient(x, hitY, x, hitY + barH);
        g.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0.48)`);
        g.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - step * 0.28, hitY + 2, step * 0.56, barH);
      }

      ctx.restore();
    }

    _getTravelTime(noteSpeed) {
      // At 1.5x speed, notes take ~1.18s to fall from top to hitY (super readable on iPad & phone!)
      return 1.78 / Math.max(0.8, noteSpeed || 1.5);
    }

    _timeToY(noteTime, songTime, travelTime) {
      const { hitY } = this.layout;
      const remaining = noteTime - songTime;
      const progress = 1 - remaining / travelTime;
      return progress * hitY;
    }

    _drawNotes(ctx, state) {
      const notes = state.notes;
      if (!notes || !notes.length) return;

      const songTime = state.songTime;
      const travelTime = this._getTravelTime(state.noteSpeed);
      const { hitY, noteRadius } = this.layout;
      const t = state.nowSec;

      // Gather visible notes
      const visible = [];
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        if (n.judged && !n.holding) continue;
        const endT = n.time + n.duration;
        if (n.time > songTime + travelTime + 0.15) break; // sorted chronologically!
        if (endT < songTime - 0.22) continue;
        visible.push(n);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Draw shimmering horizontal Chord Light Threads connecting simultaneous notes
      const chordMap = Object.create(null);
      for (let i = 0; i < visible.length; i++) {
        const n = visible[i];
        if (n.chordId && !n.judged) {
          if (!chordMap[n.chordId]) chordMap[n.chordId] = [];
          chordMap[n.chordId].push(n);
        }
      }
      for (const cid in chordMap) {
        const grp = chordMap[cid];
        if (grp.length < 2) continue;
        grp.sort((a, b) => a.lane - b.lane);
        const first = grp[0];
        const last = grp[grp.length - 1];
        const y = this._timeToY(first.time, songTime, travelTime);
        if (y < -20 || y > hitY + 75) continue;
        const cFade = y > hitY + 12 ? Math.max(0, 1 - (y - (hitY + 12)) / 62) : 1;
        if (cFade <= 0.02) continue;
        const x1 = this.getLaneX(first.lane);
        const x2 = this.getLaneX(last.lane);

        const cGrad = ctx.createLinearGradient(x1, y, x2, y);
        const c1 = LANE_COLORS[first.lane];
        const c2 = LANE_COLORS[last.lane];
        cGrad.addColorStop(0, `rgba(${c1.r},${c1.g},${c1.b},${0.6 * cFade})`);
        cGrad.addColorStop(0.5, `rgba(255, 255, 255, ${0.85 * cFade})`);
        cGrad.addColorStop(1, `rgba(${c2.r},${c2.g},${c2.b},${0.6 * cFade})`);

        ctx.strokeStyle = cGrad;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();

        // Center prism sparkle glint on chord thread
        drawStarFlare(ctx, (x1 + x2) * 0.5, y, 12, 0.65 * cFade, t * 2.2, '#FFF6CC');
      }

      // 2. Draw Hold Light Ribbons first (under orbs)
      for (let i = 0; i < visible.length; i++) {
        const n = visible[i];
        if (n.duration <= 0) continue;
        const x = this.getLaneX(n.lane);
        const col = LANE_COLORS[n.lane];

        const headY = n.holding ? hitY : this._timeToY(n.time, songTime, travelTime);
        const tailY = this._timeToY(n.time + n.duration, songTime, travelTime);
        const clampedHead = Math.min(headY, hitY + 45);
        const clampedTail = Math.max(-40, tailY);
        if (clampedHead <= clampedTail) continue;

        const ribbonW = noteRadius * (n.holding ? 0.92 : 0.72);

        // Outer luminous silk body
        const rGrad = ctx.createLinearGradient(x - ribbonW, 0, x + ribbonW, 0);
        rGrad.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0)`);
        rGrad.addColorStop(0.28, `rgba(${col.r},${col.g},${col.b},${n.holding ? 0.58 : 0.38})`);
        rGrad.addColorStop(0.5, `rgba(255,255,255,${n.holding ? 0.85 : 0.6})`);
        rGrad.addColorStop(0.72, `rgba(${col.r},${col.g},${col.b},${n.holding ? 0.58 : 0.38})`);
        rGrad.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0)`);

        ctx.fillStyle = rGrad;
        ctx.fillRect(x - ribbonW, clampedTail, ribbonW * 2, clampedHead - clampedTail);

        // Shimmering traveling light nodes inside the ribbon
        const pulseSpan = 56;
        const shift = (t * 210) % pulseSpan;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        for (let py = clampedHead - shift; py > clampedTail; py -= pulseSpan) {
          ctx.beginPath();
          ctx.ellipse(x, py, ribbonW * 0.44, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tail glowing pearl cap
        if (tailY >= -25 && tailY <= hitY + 35) {
          const capSz = noteRadius * 2.3;
          ctx.globalAlpha = 0.85;
          ctx.drawImage(this.orbSprites[n.lane], x - capSz / 2, tailY - capSz / 2, capSz, capSz);
          ctx.globalAlpha = 1;
        }
      }

      // 3. Draw Falling Luminous Light Orbs ("光の雫 / 流星")
      for (let i = 0; i < visible.length; i++) {
        const n = visible[i];
        const x = this.getLaneX(n.lane);
        const col = LANE_COLORS[n.lane];
        const y = n.holding ? hitY : this._timeToY(n.time, songTime, travelTime);
        if (y < -45 || y > hitY + 95) continue;

        // Smooth starlight dissolve if note drifts slightly past judgment line
        const pastFade = y > hitY + 12 ? Math.max(0, 1 - (y - (hitY + 12)) / 78) : 1;
        if (pastFade <= 0.02) continue;

        // Subtle approach glow growth as orb nears judgment line
        const proximity = Math.max(0, 1 - Math.abs(hitY - y) / (hitY * 0.35));
        const r = noteRadius * (0.94 + proximity * 0.14 + (n.accent ? 0.08 : 0));

        // Falling shooting-star comet tail (for non-hold or approaching head)
        if (!n.holding && n.duration <= 0) {
          const tailLen = Math.min(115, r * 3.8 + state.noteSpeed * 18);
          const tGrad = ctx.createLinearGradient(x, y - tailLen, x, y);
          tGrad.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0)`);
          tGrad.addColorStop(0.55, `rgba(${col.r},${col.g},${col.b},${0.22 * pastFade})`);
          tGrad.addColorStop(1, `rgba(${col.r},${col.g},${col.b},${0.72 * pastFade})`);
          ctx.globalAlpha = 1;
          ctx.fillStyle = tGrad;
          ctx.beginPath();
          ctx.moveTo(x - r * 0.52, y);
          ctx.lineTo(x + r * 0.52, y);
          ctx.lineTo(x + r * 0.08, y - tailLen);
          ctx.lineTo(x - r * 0.08, y - tailLen);
          ctx.closePath();
          ctx.fill();
        }

        // Wide additive light aura halo (pre-baked sprite)
        const auraSize = r * (n.accent ? 4.8 : 4.1);
        ctx.globalAlpha = (n.holding ? 1.0 : 0.92) * pastFade;
        ctx.drawImage(this.orbSprites[n.lane], x - auraSize / 2, y - auraSize / 2, auraSize, auraSize);

        // Crisp luminous crystal ring & jewel core
        ctx.globalAlpha = pastFade;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = col.light;
        ctx.lineWidth = n.accent ? 2.6 : 1.8;
        ctx.stroke();

        // Extra radiant iridescent halo ring on chorus/downbeat accent notes
        if (n.accent) {
          ctx.beginPath();
          ctx.arc(x, y, r * 1.04, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.45 + 0.3 * Math.sin(t * 9 + n.id)) * pastFade})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        // Pure white-hot diamond specular core + twinkling 4-point star flare
        ctx.beginPath();
        ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        drawStarFlare(
          ctx,
          x,
          y,
          r * (n.accent ? 1.85 : 1.42),
          (0.72 + proximity * 0.25) * pastFade,
          t * 1.4 + n.lane * 0.8,
          '#FFFFFF'
        );
      }

      ctx.restore();
    }

    _drawReceptors(ctx, t, state) {
      const { hitY, noteRadius, laneW } = this.layout;
      const beatDur = state.beatDur || (global.KenchanBeatmap ? global.KenchanBeatmap.BEAT_DUR : 0.5263158);
      const offset = state.offset !== undefined ? state.offset : (global.KenchanBeatmap ? global.KenchanBeatmap.OFFSET : 0.316);
      let beatFrac = 0;
      if (state.beatTimes && state.beatTimes.length >= 2 && state.songTime >= state.beatTimes[0]) {
        const bt = state.beatTimes;
        let lo = 0, hi = bt.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (bt[mid] <= state.songTime) lo = mid;
          else hi = mid - 1;
        }
        const cur = bt[lo];
        const next = lo + 1 < bt.length ? bt[lo + 1] : cur + (bt[bt.length - 1] - bt[bt.length - 2]);
        beatFrac = Math.max(0, Math.min(1, (state.songTime - cur) / Math.max(0.05, next - cur)));
      } else {
        beatFrac = (((state.songTime - offset) / beatDur) % 1 + 1) % 1;
      }
      const beatPulse = Math.pow(1 - beatFrac, 3.2);

      ctx.save();

      for (let i = 0; i < 4; i++) {
        const x = this.getLaneX(i);
        const col = LANE_COLORS[i];
        const press = this.lanePress[i];
        const glow = this.laneGlow[i];
        const r = noteRadius * (1.02 + beatPulse * 0.06 + press * 0.09);

        // Dark frosted glass button disc underneath
        ctx.globalCompositeOperation = 'source-over';
        const discGrad = ctx.createRadialGradient(x, hitY, 2, x, hitY, r * 1.25);
        discGrad.addColorStop(0, `rgba(${col.r},${col.g},${col.b},${0.16 + glow * 0.38})`);
        discGrad.addColorStop(0.75, 'rgba(10, 12, 26, 0.72)');
        discGrad.addColorStop(1, 'rgba(6, 7, 18, 0.25)');
        ctx.fillStyle = discGrad;
        ctx.beginPath();
        ctx.arc(x, hitY, r * 1.18, 0, Math.PI * 2);
        ctx.fill();

        // Additive luminous receptor halo & crystal rings
        ctx.globalCompositeOperation = 'lighter';

        const haloSz = r * (3.2 + glow * 1.8);
        ctx.globalAlpha = 0.28 + beatPulse * 0.14 + glow * 0.65;
        ctx.drawImage(this.softSprites[i], x - haloSz / 2, hitY - haloSz / 2, haloSz, haloSz);

        // Outer neon ring
        ctx.globalAlpha = 0.72 + glow * 0.28;
        ctx.strokeStyle = press ? '#FFFFFF' : col.hex;
        ctx.lineWidth = press ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.arc(x, hitY, r, 0, Math.PI * 2);
        ctx.stroke();

        // Inner jewel diamond facet inside receptor
        const dr = r * (0.44 + press * 0.12);
        ctx.beginPath();
        ctx.moveTo(x, hitY - dr);
        ctx.lineTo(x + dr, hitY);
        ctx.lineTo(x, hitY + dr);
        ctx.lineTo(x - dr, hitY);
        ctx.closePath();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.35 + glow * 0.65})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (press || glow > 0.35) {
          ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${0.25 + glow * 0.45})`;
          ctx.fill();
        }

        // Tactile touch pad glow pill extending below hitY so iPad/phone users see generous tap area
        const padTop = hitY + r + 14;
        const padH = Math.max(18, Math.min(34, this.height - padTop - 16));
        if (padH > 12) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          const pw = laneW * 0.62;
          ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${0.06 + press * 0.18})`;
          ctx.strokeStyle = `rgba(${col.r},${col.g},${col.b},${0.2 + press * 0.5})`;
          ctx.lineWidth = 1;
          this._roundRect(ctx, x - pw / 2, padTop, pw, padH, padH / 2);
          ctx.fill();
          ctx.stroke();

          // Subtle label inside touch pill (TAP glow dot on touch, key letter on desktop)
          ctx.fillStyle = `rgba(255,255,255,${0.32 + press * 0.55})`;
          ctx.font = '700 11px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.isTouchDevice ? '✦' : col.key, x, padTop + padH / 2 + 0.5);
        }
      }

      ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    _updateAndDrawFx(ctx, dt, t) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Expanding Prismatic Shockwave Ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.age += dt;
        if (rp.age >= rp.life) {
          this.ripples.splice(i, 1);
          continue;
        }
        const p = rp.age / rp.life;
        const ease = 1 - Math.pow(1 - p, 3);
        const curR = rp.r + (rp.maxR - rp.r) * ease;
        const alpha = (1 - p) * (1 - p);

        ctx.globalAlpha = alpha;
        if (rp.rainbow) {
          const grad = ctx.createLinearGradient(rp.x - curR, rp.y - curR, rp.x + curR, rp.y + curR);
          grad.addColorStop(0, '#00F5FF');
          grad.addColorStop(0.35, '#FFFFFF');
          grad.addColorStop(0.7, '#FF2E93');
          grad.addColorStop(1, '#FFD447');
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = `rgb(${rp.col.r},${rp.col.g},${rp.col.b})`;
        }
        ctx.lineWidth = rp.lineWidth * (1 - p * 0.65);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, curR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Radial Starburst Hit Flashes
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        const fl = this.flashes[i];
        fl.age += dt;
        if (fl.age >= fl.life) {
          this.flashes.splice(i, 1);
          continue;
        }
        const p = fl.age / fl.life;
        const alpha = (1 - p) * (1 - p);
        const sz = fl.size * (0.55 + p * 0.9);
        drawStarFlare(ctx, fl.x, fl.y, sz, alpha * 0.95, fl.rot + p * 0.4, '#FFFFFF');
        if (fl.isPerfect) {
          drawStarFlare(ctx, fl.x, fl.y, sz * 0.78, alpha * 0.75, fl.rot + Math.PI / 4 - p * 0.3, fl.col.hex);
        }
      }

      // 3. Sparkling Comet Dust Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.age += dt;
        if (pt.age >= pt.life) {
          this.particles.splice(i, 1);
          continue;
        }
        const p = pt.age / pt.life;
        const decay = Math.pow(pt.drag, dt * 60);
        pt.vx *= decay;
        pt.vy = pt.vy * decay - 45 * dt; // Gentle buoyant float upward!
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;

        const alpha = (1 - p) * (1 - p * 0.4);
        const sz = pt.size * (1 - p * 0.5);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.white ? '#FFFFFF' : `rgb(${pt.col.r},${pt.col.g},${pt.col.b})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sz, 0, Math.PI * 2);
        ctx.fill();

        // Subtle glowing halo around larger particles
        if (sz > 2.4 && this.richEffects) {
          const halo = sz * 4.2;
          ctx.globalAlpha = alpha * 0.45;
          const cIdx = LANE_COLORS.indexOf(pt.col);
          const spr = cIdx >= 0 ? this.softSprites[cIdx] : this.whiteSprite;
          ctx.drawImage(spr, pt.x - halo / 2, pt.y - halo / 2, halo, halo);
        }
      }

      // 4. Floating Judgment Labels (crisp readable source-over with glow)
      ctx.globalCompositeOperation = 'source-over';
      for (let i = this.judgments.length - 1; i >= 0; i--) {
        const j = this.judgments[i];
        j.age += dt;
        if (j.age >= j.life) {
          this.judgments.splice(i, 1);
          continue;
        }
        const p = j.age / j.life;
        const rise = Math.pow(p, 0.65) * 32;
        const pop = p < 0.16 ? 0.8 + (p / 0.16) * 0.34 : 1.14 - (p - 0.16) * 0.18;
        const alpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;

        ctx.save();
        ctx.translate(j.x, j.y - rise);
        ctx.scale(j.scale * pop, j.scale * pop);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = '800 16px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (j.isPerfect) {
          const tGrad = ctx.createLinearGradient(-44, -8, 44, 8);
          tGrad.addColorStop(0, '#7CFBFF');
          tGrad.addColorStop(0.5, '#FFFFFF');
          tGrad.addColorStop(1, '#FFE680');
          ctx.fillStyle = tGrad;
        } else {
          ctx.fillStyle = j.color;
        }
        ctx.fillText(j.text, 0, 0);

        if (j.subText) {
          ctx.font = '800 9.5px Outfit, sans-serif';
          ctx.fillStyle = j.subColor || '#94A3B8';
          ctx.fillText(j.subText, 0, 14);
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  global.KenchanVisuals = {
    LANE_COLORS,
    JacketRenderer,
    StageRenderer
  };
})(window);
