/**
 * Orbital Horizon — Live Interactive Data Science & Landscape Wallpaper
 * High-DPI 60fps HTML5 Canvas Engine with smooth theme interpolation,
 * multi-layered parallax, orbital Earth & Moon curvature, Alpine mountain ridges,
 * and interactive constellation networks.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('wallpaperCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const ACCENTS = {
    sky: {
      night: [56, 189, 248],
      bright: [2, 132, 199],
    },
  };

  const THEMES = {
    bright: {
      skyTop: [224, 242, 254],
      skyMid: [240, 249, 255],
      skyBottom: [255, 255, 255],
      starAlpha: 0.0,
    },
    night: {
      skyTop: [2, 6, 23],
      skyMid: [8, 18, 42],
      skyBottom: [15, 31, 66],
      gridAlpha: 0.055,
      starAlpha: 0.9,
    },
  };

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let initialIsDark = document.documentElement.classList.contains('dark');
  try {
    const saved = localStorage.getItem('hv_theme');
    if (saved === 'light') initialIsDark = false;
    else if (saved === 'dark') initialIsDark = true;
  } catch (_) {}

  const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    targetTheme: initialIsDark ? 1 : 0,
    currentTheme: initialIsDark ? 1 : 0,
    accentKey: 'sky',
    speed: reducedMotion ? 0 : 1.0,
    mouse: {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.45,
      targetX: window.innerWidth * 0.5,
      targetY: window.innerHeight * 0.45,
      active: false,
    },
    time: 0,
  };

  let stars = [];
  let shootingStars = [];
  let nodes = [];
  let dataPackets = [];
  let alpineMountains = [];
  let valleyMists = [];
  let earthClusters = [];
  let earthClouds = [];
  let rafId = null;

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpColor = (c1, c2, t) => [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
  const rgb = (c, alpha = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;

  function generateAlpineRange(opts) {
    let s = opts.seed * 7919 + 104729;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const iterations = 6;
    let pts = [
      { x: 0, h: 0.22 + rand() * 0.18 },
      { x: 0.18, h: 0.55 + rand() * 0.35 },
      { x: 0.36, h: 0.32 + rand() * 0.25 },
      { x: 0.54, h: 0.78 + rand() * 0.22 },
      { x: 0.72, h: 0.40 + rand() * 0.28 },
      { x: 0.88, h: 0.65 + rand() * 0.30 },
      { x: 1.0, h: 0.25 + rand() * 0.18 },
    ];

    let disp = 0.22;
    for (let it = 0; it < iterations; it++) {
      const next = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        next.push(a);
        const midX = (a.x + b.x) * 0.5;
        const midH = Math.max(
          0.05,
          Math.min(1.05, (a.h + b.h) * 0.5 + (rand() - 0.5) * disp)
        );
        next.push({ x: midX, h: midH });
      }
      next.push(pts[pts.length - 1]);
      pts = next;
      disp *= opts.roughness;
    }

    const ridgeLines = [];
    for (let i = 2; i < pts.length - 2; i++) {
      if (pts[i].h > pts[i - 1].h && pts[i].h > pts[i + 1].h && pts[i].h > 0.38) {
        ridgeLines.push({
          peakIdx: i,
          ridgeDrift: (rand() - 0.35) * 0.032,
          subSpur: rand() > 0.45,
        });
      }
    }

    const trees = [];
    if (opts.hasTrees) {
      for (let tx = 0; tx <= 1.0; tx += 0.0085) {
        trees.push({
          x: tx + (rand() - 0.5) * 0.004,
          height: 10 + rand() * 18,
          width: 4 + rand() * 4.5,
        });
      }
    }

    return { ...opts, pts, ridgeLines, trees };
  }

  function initSceneEntities() {
    const area = state.width * state.height;

    const starCount = Math.min(220, Math.floor(area / 7500));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * state.width,
      y: Math.random() * state.height * 0.85,
      radius: Math.random() * 1.45 + 0.35,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.015 + Math.random() * 0.03,
      parallax: 0.01 + Math.random() * 0.022,
    }));

    shootingStars = [];

    const nodeCount = Math.min(80, Math.max(34, Math.floor(area / 22000)));
    nodes = Array.from({ length: nodeCount }, (_, i) => {
      const depth = 0.35 + Math.random() * 0.65;
      return {
        id: i,
        x: Math.random() * state.width,
        y: Math.random() * state.height * 0.82,
        vx: (Math.random() - 0.5) * 0.36 * depth,
        vy: (Math.random() - 0.5) * 0.26 * depth,
        radius: (1.5 + Math.random() * 2.1) * depth,
        depth,
        pulsePhase: Math.random() * Math.PI * 2,
        isHub: i % 9 === 0,
      };
    });

    dataPackets = [];

    alpineMountains = [
      generateAlpineRange({
        baseYRatio: 0.68,
        maxPeakHeight: state.height * 0.29,
        parallax: 0.016,
        roughness: 0.52,
        snowLineRatio: 0.48,
        sunlitColor: [241, 248, 255],
        shadowColor: [148, 185, 222],
        snowSunColor: [255, 255, 255],
        snowShadowColor: [203, 224, 245],
        hasTrees: false,
        seed: 11,
      }),
      generateAlpineRange({
        baseYRatio: 0.77,
        maxPeakHeight: state.height * 0.24,
        parallax: 0.032,
        roughness: 0.55,
        snowLineRatio: 0.56,
        sunlitColor: [186, 214, 240],
        shadowColor: [94, 134, 179],
        snowSunColor: [255, 255, 255],
        snowShadowColor: [186, 214, 242],
        hasTrees: false,
        seed: 27,
      }),
      generateAlpineRange({
        baseYRatio: 0.86,
        maxPeakHeight: state.height * 0.17,
        parallax: 0.055,
        roughness: 0.48,
        snowLineRatio: 0.78,
        sunlitColor: [110, 152, 196],
        shadowColor: [46, 78, 118],
        snowSunColor: [248, 252, 255],
        snowShadowColor: [162, 194, 228],
        hasTrees: true,
        seed: 43,
      }),
    ];

    valleyMists = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * state.width * 1.3 - state.width * 0.15,
      yRatio: 0.72 + (i % 3) * 0.065,
      width: state.width * (0.45 + (i % 3) * 0.18),
      height: 36 + (i % 2) * 24,
      speed: (0.14 + (i % 3) * 0.07) * (i % 2 === 0 ? 1 : -1),
      alpha: 0.28 + (i % 3) * 0.08,
    }));

    earthClusters = [
      { nx: -0.18, ny: -0.32, rx: 0.16, ry: 0.08, rot: -0.25, cities: 34 },
      { nx: 0.08, ny: -0.26, rx: 0.14, ry: 0.07, rot: 0.18, cities: 28 },
      { nx: -0.02, ny: -0.14, rx: 0.11, ry: 0.09, rot: 0.4, cities: 24 },
      { nx: 0.26, ny: -0.18, rx: 0.13, ry: 0.06, rot: -0.15, cities: 22 },
      { nx: -0.34, ny: -0.16, rx: 0.12, ry: 0.06, rot: 0.2, cities: 18 },
      { nx: 0.16, ny: -0.04, rx: 0.15, ry: 0.07, rot: -0.3, cities: 20 },
    ].map((region, idx) => {
      let s = (idx + 1) * 9301 + 49297;
      const nextRand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
      const points = Array.from({ length: region.cities }, () => {
        const angle = nextRand() * Math.PI * 2;
        const dist = Math.pow(nextRand(), 0.65);
        const lx = Math.cos(angle) * region.rx * dist;
        const ly = Math.sin(angle) * region.ry * dist;
        const cosR = Math.cos(region.rot);
        const sinR = Math.sin(region.rot);
        return {
          x: region.nx + lx * cosR - ly * sinR,
          y: region.ny + lx * sinR + ly * cosR,
          size: 0.9 + nextRand() * 1.9,
          brightness: 0.45 + nextRand() * 0.55,
          phase: nextRand() * Math.PI * 2,
        };
      });
      return { ...region, points };
    });

    earthClouds = Array.from({ length: 9 }, (_, i) => ({
      nx: -0.45 + i * 0.12,
      ny: -0.36 + ((i * 37) % 10) * 0.032,
      rx: 0.14 + (i % 3) * 0.06,
      ry: 0.022 + (i % 2) * 0.012,
      rot: -0.18 + (i % 4) * 0.09,
      driftSpeed: 0.00018 + (i % 3) * 0.00008,
      alpha: 0.08 + (i % 3) * 0.035,
    }));
  }

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    initSceneEntities();
  }

  function drawSkyAndGrid(t, accentRGB, px, py) {
    const top = lerpColor(THEMES.bright.skyTop, THEMES.night.skyTop, t);
    const mid = lerpColor(THEMES.bright.skyMid, THEMES.night.skyMid, t);
    const bottom = lerpColor(THEMES.bright.skyBottom, THEMES.night.skyBottom, t);

    const twilightFactor = Math.sin(t * Math.PI);
    const grad = ctx.createLinearGradient(0, 0, 0, state.height);
    grad.addColorStop(0, rgb(top));
    if (twilightFactor > 0.01) {
      grad.addColorStop(0.55, rgb(lerpColor(mid, [253, 186, 116], twilightFactor * 0.22)));
      grad.addColorStop(1, rgb(lerpColor(bottom, [254, 215, 170], twilightFactor * 0.35)));
    } else {
      grad.addColorStop(0.55, rgb(mid));
      grad.addColorStop(1, rgb(bottom));
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);

    const gridAlpha = lerp(0.022, THEMES.night.gridAlpha, t);
    const gridSpacing = 72;
    const offsetX = (px * 12) % gridSpacing;
    const offsetY = (py * 12) % gridSpacing;

    ctx.strokeStyle = rgb(accentRGB, gridAlpha);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = offsetX; x < state.width; x += gridSpacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, state.height);
    }
    for (let y = offsetY; y < state.height; y += gridSpacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(state.width, y);
    }
    ctx.stroke();
  }

  function drawStars(t, px, py) {
    if (t <= 0.02) return;
    const baseAlpha = lerp(0, THEMES.night.starAlpha, t);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.twinkleSpeed * Math.max(0.25, state.speed);
      const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
      const sx = (s.x + px * state.width * s.parallax + state.width) % state.width;
      const sy = s.y + py * state.height * s.parallax;

      ctx.fillStyle = `rgba(241, 245, 249, ${baseAlpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (t > 0.65 && state.speed > 0 && shootingStars.length < 2 && Math.random() < 0.006 * state.speed) {
      shootingStars.push({
        x: Math.random() * state.width * 0.85,
        y: Math.random() * state.height * 0.35,
        vx: (6 + Math.random() * 5) * Math.max(0.5, state.speed),
        vy: (2.2 + Math.random() * 2.2) * Math.max(0.5, state.speed),
        life: 0,
        maxLife: 38 + Math.random() * 20,
      });
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      ss.x += ss.vx;
      ss.y += ss.vy;
      ss.life++;
      if (ss.life >= ss.maxLife) {
        shootingStars.splice(i, 1);
        continue;
      }
      const fade = Math.sin((ss.life / ss.maxLife) * Math.PI) * t;
      const tailGrad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 7, ss.y - ss.vy * 7);
      tailGrad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * fade})`);
      tailGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 7, ss.y - ss.vy * 7);
      ctx.stroke();
    }
  }

  function drawCelestialBodies(t, accentRGB, px, py) {
    const sunProgress = 1 - t;
    const moonProgress = t;

    const baseRadius = Math.min(state.width, state.height) * 0.048;
    const clampedRadius = Math.max(26, Math.min(46, baseRadius));
    const horizonY = state.height * 0.86;
    const apexY = state.height * 0.20;

    if (sunProgress > 0.01) {
      const easeSun = 1 - Math.pow(1 - sunProgress, 2.2);
      const sunArcAngle = lerp(Math.PI * 0.84, Math.PI * 0.65, easeSun);
      const arcRx = state.width * 0.36;
      const arcRy = horizonY - apexY;
      const sunX = state.width * 0.5 + Math.cos(sunArcAngle) * arcRx + px * 26;
      const sunY = horizonY - Math.sin((sunArcAngle - Math.PI * 0.5) * 2.2) * arcRy + py * 18;
      const sunAlpha = Math.min(1, sunProgress * 1.45);

      ctx.save();
      ctx.globalAlpha = sunAlpha;

      const outerSunGlow = ctx.createRadialGradient(
        sunX,
        sunY,
        clampedRadius * 0.5,
        sunX,
        sunY,
        clampedRadius * 8.2
      );
      outerSunGlow.addColorStop(0, 'rgba(255, 253, 240, 0.78)');
      outerSunGlow.addColorStop(0.25, 'rgba(254, 240, 138, 0.36)');
      outerSunGlow.addColorStop(0.6, 'rgba(186, 230, 253, 0.16)');
      outerSunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = outerSunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, clampedRadius * 8.2, 0, Math.PI * 2);
      ctx.fill();

      const rayCount = 12;
      const rayRotation = state.time * 0.18;
      for (let i = 0; i < rayCount; i++) {
        const angle = rayRotation + (i * Math.PI * 2) / rayCount;
        const rayLen = clampedRadius * (i % 2 === 0 ? 3.4 : 2.4);
        const rayGrad = ctx.createLinearGradient(
          sunX,
          sunY,
          sunX + Math.cos(angle) * rayLen,
          sunY + Math.sin(angle) * rayLen
        );
        rayGrad.addColorStop(0, 'rgba(255, 251, 235, 0.42)');
        rayGrad.addColorStop(1, 'rgba(255, 251, 235, 0)');

        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = i % 2 === 0 ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(
          sunX + Math.cos(angle) * (clampedRadius * 1.05),
          sunY + Math.sin(angle) * (clampedRadius * 1.05)
        );
        ctx.lineTo(sunX + Math.cos(angle) * rayLen, sunY + Math.sin(angle) * rayLen);
        ctx.stroke();
      }

      const discGrad = ctx.createRadialGradient(
        sunX - clampedRadius * 0.25,
        sunY - clampedRadius * 0.25,
        clampedRadius * 0.1,
        sunX,
        sunY,
        clampedRadius
      );
      discGrad.addColorStop(0, '#ffffff');
      discGrad.addColorStop(0.75, '#fef9c3');
      discGrad.addColorStop(1, '#fde047');

      ctx.shadowColor = 'rgba(253, 224, 71, 0.85)';
      ctx.shadowBlur = 32;
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, clampedRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (moonProgress > 0.01) {
      const easeMoon = 1 - Math.pow(1 - moonProgress, 2.2);
      const moonArcAngle = lerp(Math.PI * 0.16, Math.PI * 0.36, easeMoon);
      const arcRx = state.width * 0.36;
      const arcRy = horizonY - apexY;
      const moonX = state.width * 0.5 + Math.cos(moonArcAngle) * arcRx + px * 26;
      const moonY = horizonY - Math.sin(moonArcAngle * 2.2) * arcRy + py * 18;
      const moonRadius = clampedRadius * 0.92;
      const moonAlpha = Math.min(1, moonProgress * 1.45);

      ctx.save();
      ctx.globalAlpha = moonAlpha;

      const moonHalo = ctx.createRadialGradient(
        moonX,
        moonY,
        moonRadius * 0.6,
        moonX,
        moonY,
        moonRadius * 6.2
      );
      moonHalo.addColorStop(0, 'rgba(226, 232, 240, 0.36)');
      moonHalo.addColorStop(0.3, rgb(accentRGB, 0.16));
      moonHalo.addColorStop(0.7, 'rgba(148, 163, 184, 0.05)');
      moonHalo.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius * 6.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = rgb(accentRGB, 0.24);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius * 1.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const moonGrad = ctx.createRadialGradient(
        moonX - moonRadius * 0.3,
        moonY - moonRadius * 0.3,
        moonRadius * 0.1,
        moonX,
        moonY,
        moonRadius
      );
      moonGrad.addColorStop(0, '#ffffff');
      moonGrad.addColorStop(0.65, '#e2e8f0');
      moonGrad.addColorStop(1, '#94a3b8');

      ctx.shadowColor = 'rgba(226, 232, 240, 0.55)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
      ctx.clip();

      const craters = [
        { dx: -0.28, dy: -0.18, r: 0.22, a: 0.14 },
        { dx: 0.18, dy: -0.32, r: 0.14, a: 0.12 },
        { dx: -0.12, dy: 0.26, r: 0.26, a: 0.13 },
        { dx: 0.32, dy: 0.18, r: 0.17, a: 0.15 },
        { dx: -0.45, dy: 0.12, r: 0.12, a: 0.11 },
      ];
      craters.forEach((c) => {
        ctx.fillStyle = `rgba(100, 116, 139, ${c.a})`;
        ctx.beginPath();
        ctx.arc(
          moonX + c.dx * moonRadius,
          moonY + c.dy * moonRadius,
          c.r * moonRadius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      });

      const shadowGrad = ctx.createRadialGradient(
        moonX - moonRadius * 0.38,
        moonY - moonRadius * 0.2,
        moonRadius * 0.72,
        moonX - moonRadius * 0.38,
        moonY - moonRadius * 0.2,
        moonRadius * 1.35
      );
      shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
      shadowGrad.addColorStop(0.75, 'rgba(15, 23, 42, 0.28)');
      shadowGrad.addColorStop(1, 'rgba(2, 6, 23, 0.58)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(moonX - moonRadius, moonY - moonRadius, moonRadius * 2, moonRadius * 2);

      ctx.restore();
    }
  }

  function drawEarthFromOrbit(t, accentRGB, px, py) {
    if (t <= 0.01) return;

    const easeEarth = 1 - Math.pow(1 - t, 2.5);
    const riseOffset = (1 - easeEarth) * (state.height * 0.48);

    const earthRadius = Math.max(state.width * 0.92, 820);
    const centerX = state.width * 0.52 + px * 42;
    const centerY = state.height * 0.68 + earthRadius + py * 26 + riseOffset;
    const limbTopY = centerY - earthRadius;

    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.35);

    const outerAtmo = ctx.createRadialGradient(
      centerX,
      centerY,
      earthRadius - 10,
      centerX,
      centerY,
      earthRadius + 165
    );
    outerAtmo.addColorStop(0, rgb(accentRGB, 0.55));
    outerAtmo.addColorStop(0.28, 'rgba(56, 189, 248, 0.24)');
    outerAtmo.addColorStop(0.65, 'rgba(14, 116, 144, 0.07)');
    outerAtmo.addColorStop(1, 'rgba(2, 6, 23, 0)');

    ctx.fillStyle = outerAtmo;
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius + 165, Math.PI * 1.12, Math.PI * 1.88);
    ctx.lineTo(centerX, centerY);
    ctx.closePath();
    ctx.fill();

    const glintX = centerX + state.width * 0.14 - px * 25;
    const glintY = limbTopY + 12;
    const limbGlint = ctx.createRadialGradient(
      glintX,
      glintY,
      8,
      glintX,
      glintY,
      state.width * 0.42
    );
    limbGlint.addColorStop(0, 'rgba(224, 242, 254, 0.52)');
    limbGlint.addColorStop(0.35, rgb(accentRGB, 0.2));
    limbGlint.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = limbGlint;
    ctx.fillRect(0, 0, state.width, state.height);

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
    ctx.clip();

    const oceanGrad = ctx.createRadialGradient(
      glintX,
      limbTopY - 40,
      20,
      centerX,
      centerY,
      earthRadius
    );
    oceanGrad.addColorStop(0, '#0c2d57');
    oceanGrad.addColorStop(0.22, '#071a38');
    oceanGrad.addColorStop(0.55, '#040e24');
    oceanGrad.addColorStop(1, '#020612');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, state.width, state.height);

    const rotShiftX = Math.sin(state.time * 0.12) * 35;

    earthClusters.forEach((region) => {
      const rcx = centerX + region.nx * earthRadius + rotShiftX;
      const rcy = limbTopY - region.ny * earthRadius * 0.55;

      ctx.save();
      ctx.translate(rcx, rcy);
      ctx.rotate(region.rot);
      const landGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, region.rx * earthRadius);
      landGrad.addColorStop(0, 'rgba(15, 34, 68, 0.65)');
      landGrad.addColorStop(0.7, 'rgba(10, 24, 52, 0.35)');
      landGrad.addColorStop(1, 'rgba(4, 12, 30, 0)');
      ctx.fillStyle = landGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, region.rx * earthRadius, region.ry * earthRadius, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 0; i < region.points.length - 1; i++) {
        const pA = region.points[i];
        const pB = region.points[i + 1];
        const ax = centerX + pA.x * earthRadius + rotShiftX;
        const ay = limbTopY - pA.y * earthRadius * 0.55;
        const bx = centerX + pB.x * earthRadius + rotShiftX;
        const by = limbTopY - pB.y * earthRadius * 0.55;
        if (Math.hypot(ax - bx, ay - by) < 95) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
      ctx.stroke();

      region.points.forEach((pt) => {
        const cx = centerX + pt.x * earthRadius + rotShiftX;
        const cy = limbTopY - pt.y * earthRadius * 0.55;
        const shimmer = 0.75 + 0.25 * Math.sin(state.time * 2.2 + pt.phase);

        const cityHalo = ctx.createRadialGradient(cx, cy, 0, cx, cy, pt.size * 5.5);
        cityHalo.addColorStop(0, `rgba(254, 240, 138, ${0.55 * pt.brightness * shimmer})`);
        cityHalo.addColorStop(0.45, `rgba(245, 158, 11, ${0.22 * pt.brightness})`);
        cityHalo.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = cityHalo;
        ctx.beginPath();
        ctx.arc(cx, cy, pt.size * 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 251, 235, ${0.85 * pt.brightness * shimmer})`;
        ctx.beginPath();
        ctx.arc(cx, cy, pt.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    earthClouds.forEach((cloud) => {
      cloud.nx += cloud.driftSpeed * Math.max(0.2, state.speed);
      if (cloud.nx > 0.65) cloud.nx = -0.65;

      const clx = centerX + cloud.nx * earthRadius + rotShiftX * 1.25;
      const cly = limbTopY - cloud.ny * earthRadius * 0.55;

      ctx.save();
      ctx.translate(clx, cly);
      ctx.rotate(cloud.rot);
      const cloudGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, cloud.rx * earthRadius);
      cloudGrad.addColorStop(0, `rgba(186, 230, 253, ${cloud.alpha})`);
      cloudGrad.addColorStop(0.6, `rgba(148, 163, 184, ${cloud.alpha * 0.45})`);
      cloudGrad.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, cloud.rx * earthRadius, cloud.ry * earthRadius, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const innerRimGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      earthRadius - 28,
      centerX,
      centerY,
      earthRadius
    );
    innerRimGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    innerRimGrad.addColorStop(0.65, rgb(accentRGB, 0.35));
    innerRimGrad.addColorStop(1, 'rgba(224, 242, 254, 0.88)');
    ctx.fillStyle = innerRimGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 10]);
    ctx.strokeStyle = rgb(accentRGB, 0.32);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(centerX, centerY + 14, earthRadius + 54, Math.PI * 1.22, Math.PI * 1.78);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawDataConstellation(t, accentRGB, px, py) {
    const maxLinkDist = Math.min(185, Math.max(115, state.width * 0.12));
    const linkAlphaBase = lerp(0.14, 0.24, t);
    const pointerRadius = 210;

    const screenCoords = new Array(nodes.length);
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      node.x += node.vx * state.speed;
      node.y += node.vy * state.speed;
      node.pulsePhase += 0.025 * Math.max(0.2, state.speed);

      if (node.x < -40) node.x = state.width + 40;
      if (node.x > state.width + 40) node.x = -40;
      if (node.y < -40) node.y = state.height * 0.85;
      if (node.y > state.height * 0.85) node.y = -40;

      const sx = node.x + px * state.width * 0.045 * node.depth;
      const sy = node.y + py * state.height * 0.035 * node.depth;
      screenCoords[i] = { x: sx, y: sy };
    }

    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = screenCoords[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = screenCoords[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);

        if (dist < maxLinkDist) {
          const strength = 1 - dist / maxLinkDist;
          ctx.strokeStyle = rgb(accentRGB, linkAlphaBase * strength);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          if (
            state.speed > 0 &&
            dataPackets.length < 18 &&
            (nodes[i].isHub || nodes[j].isHub) &&
            Math.random() < 0.0012 * state.speed
          ) {
            dataPackets.push({
              fromIdx: i,
              toIdx: j,
              progress: 0,
              speed: (0.012 + Math.random() * 0.015) * state.speed,
            });
          }
        }
      }

      const mDist = Math.hypot(a.x - state.mouse.x, a.y - state.mouse.y);
      if (mDist < pointerRadius) {
        const pStrength = 1 - mDist / pointerRadius;
        ctx.strokeStyle = rgb(accentRGB, lerp(0.28, 0.45, t) * pStrength);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(state.mouse.x, state.mouse.y);
        ctx.stroke();
      }
    }

    for (let i = dataPackets.length - 1; i >= 0; i--) {
      const pkt = dataPackets[i];
      pkt.progress += pkt.speed;
      if (pkt.progress >= 1) {
        dataPackets.splice(i, 1);
        continue;
      }
      const pFrom = screenCoords[pkt.fromIdx];
      const pTo = screenCoords[pkt.toIdx];
      if (!pFrom || !pTo) continue;

      const pxPos = lerp(pFrom.x, pTo.x, pkt.progress);
      const pyPos = lerp(pFrom.y, pTo.y, pkt.progress);

      ctx.fillStyle = t > 0.5 ? 'rgba(255, 255, 255, 0.9)' : rgb(accentRGB, 0.95);
      ctx.beginPath();
      ctx.arc(pxPos, pyPos, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    const coreColor = lerpColor([15, 23, 42], [248, 250, 252], t);
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const { x, y } = screenCoords[i];
      const pulse = 0.65 + 0.35 * Math.sin(node.pulsePhase);

      if (node.isHub) {
        ctx.strokeStyle = rgb(accentRGB, lerp(0.28, 0.45, t) * pulse);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, node.radius * 2.6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = rgb(coreColor, lerp(0.65, 0.85, t) * node.depth);
      ctx.beginPath();
      ctx.arc(x, y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawAlpineLandscape(t, px, py) {
    const brightVisibility = 1 - t;
    if (brightVisibility <= 0.01) return;

    const easeMountain = 1 - Math.pow(t, 2.0);
    const descendOffset = (1 - easeMountain) * (state.height * 0.45);

    ctx.save();
    ctx.globalAlpha = Math.min(1, brightVisibility * 1.35);

    alpineMountains.forEach((layer, layerIdx) => {
      const baseY =
        state.height * layer.baseYRatio + py * state.height * layer.parallax + descendOffset;
      const shiftX = px * state.width * layer.parallax;
      const spanW = state.width + 180;
      const startX = -90 + shiftX;

      const getPt = (pt) => ({
        x: startX + pt.x * spanW,
        y: baseY - pt.h * layer.maxPeakHeight,
      });

      const rockGrad = ctx.createLinearGradient(
        0,
        baseY - layer.maxPeakHeight,
        0,
        state.height + 40
      );
      rockGrad.addColorStop(0, rgb(layer.shadowColor, 0.96));
      rockGrad.addColorStop(0.65, rgb(lerpColor(layer.shadowColor, [224, 242, 254], 0.25), 0.98));
      rockGrad.addColorStop(1, rgb(lerpColor(layer.shadowColor, [240, 249, 255], 0.45), 1));

      ctx.fillStyle = rockGrad;
      ctx.beginPath();
      ctx.moveTo(startX, state.height + 60);
      layer.pts.forEach((pt) => {
        const p = getPt(pt);
        ctx.lineTo(p.x, p.y);
      });
      ctx.lineTo(startX + spanW, state.height + 60);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = rgb(layer.sunlitColor, 0.72);
      for (let i = 0; i < layer.pts.length - 1; i++) {
        const p1 = getPt(layer.pts[i]);
        const p2 = getPt(layer.pts[i + 1]);
        if (p2.y < p1.y) {
          const ridgeDropY = Math.max(p1.y, p2.y) + (p1.y - p2.y) * 1.4 + 28;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p2.x + (p2.x - p1.x) * 0.45, ridgeDropY);
          ctx.closePath();
          ctx.fill();
        }
      }

      const snowThresholdY = baseY - layer.maxPeakHeight * layer.snowLineRatio;
      ctx.save();
      ctx.beginPath();
      ctx.rect(startX, 0, spanW, snowThresholdY);
      ctx.clip();

      ctx.fillStyle = rgb(layer.snowShadowColor, 0.95);
      ctx.beginPath();
      ctx.moveTo(startX, snowThresholdY + 10);
      layer.pts.forEach((pt) => {
        const p = getPt(pt);
        ctx.lineTo(p.x, p.y);
      });
      ctx.lineTo(startX + spanW, snowThresholdY + 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = rgb(layer.snowSunColor, 0.96);
      for (let i = 0; i < layer.pts.length - 1; i++) {
        const p1 = getPt(layer.pts[i]);
        const p2 = getPt(layer.pts[i + 1]);
        if (p2.y < p1.y) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p2.x + (p2.x - p1.x) * 0.35, snowThresholdY + 10);
          ctx.lineTo(p1.x, snowThresholdY + 10);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      layer.ridgeLines.forEach((r) => {
        const peak = getPt(layer.pts[r.peakIdx]);
        const footX = peak.x + r.ridgeDrift * spanW;
        const footY = peak.y + layer.maxPeakHeight * 0.48;

        ctx.strokeStyle = rgb(layer.shadowColor, 0.42);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(peak.x, peak.y);
        ctx.quadraticCurveTo(
          (peak.x + footX) * 0.5 - 6,
          (peak.y + footY) * 0.5,
          footX,
          footY
        );
        ctx.stroke();
      });

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = layerIdx === 0 ? 1.1 : 1.4;
      ctx.beginPath();
      layer.pts.forEach((pt, idx) => {
        const p = getPt(pt);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      if (layerIdx < 2) {
        valleyMists.forEach((mist, mIdx) => {
          if (mIdx % 2 !== layerIdx) return;
          mist.x += mist.speed * Math.max(0.2, state.speed);
          if (mist.x > state.width + mist.width * 0.5) mist.x = -mist.width * 0.8;
          if (mist.x < -mist.width * 0.9) mist.x = state.width + mist.width * 0.4;

          const my =
            state.height * mist.yRatio +
            py * state.height * (layer.parallax + 0.008) +
            descendOffset;
          const mistGrad = ctx.createRadialGradient(
            mist.x + mist.width * 0.5,
            my,
            10,
            mist.x + mist.width * 0.5,
            my,
            mist.width * 0.5
          );
          mistGrad.addColorStop(0, `rgba(255, 255, 255, ${mist.alpha})`);
          mistGrad.addColorStop(0.6, `rgba(240, 249, 255, ${mist.alpha * 0.5})`);
          mistGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.fillStyle = mistGrad;
          ctx.beginPath();
          ctx.ellipse(
            mist.x + mist.width * 0.5,
            my,
            mist.width * 0.5,
            mist.height,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        });
      }

      if (layer.hasTrees && layer.trees.length > 0) {
        ctx.fillStyle = rgb(lerpColor(layer.shadowColor, [15, 23, 42], 0.35), 0.96);
        layer.trees.forEach((tree) => {
          const sampleIdx = Math.min(
            layer.pts.length - 1,
            Math.max(0, Math.floor(tree.x * (layer.pts.length - 1)))
          );
          const groundPt = getPt(layer.pts[sampleIdx]);
          const tx = startX + tree.x * spanW;
          const ty = groundPt.y + 3;

          for (let tier = 0; tier < 3; tier++) {
            const tierY = ty - tree.height * (0.28 * tier);
            const tierTopY = tierY - tree.height * 0.48;
            const tierW = tree.width * (1 - tier * 0.24);
            ctx.beginPath();
            ctx.moveTo(tx, tierTopY);
            ctx.lineTo(tx - tierW, tierY);
            ctx.lineTo(tx + tierW, tierY);
            ctx.closePath();
            ctx.fill();
          }
        });
      }
    });

    ctx.restore();
  }

  function renderFrame() {
    state.currentTheme = reducedMotion
      ? state.targetTheme
      : lerp(state.currentTheme, state.targetTheme, 0.032);
    const t = state.currentTheme;

    state.time += 0.008 * Math.max(0.15, state.speed);
    if (!state.mouse.active && !reducedMotion) {
      state.mouse.targetX = state.width * 0.5 + Math.cos(state.time * 0.7) * (state.width * 0.08);
      state.mouse.targetY = state.height * 0.45 + Math.sin(state.time * 0.5) * (state.height * 0.06);
    }
    state.mouse.x = lerp(state.mouse.x, state.mouse.targetX, 0.05);
    state.mouse.y = lerp(state.mouse.y, state.mouse.targetY, 0.05);

    const px = state.mouse.x / state.width - 0.5;
    const py = state.mouse.y / state.height - 0.5;

    const accentObj = ACCENTS[state.accentKey];
    const accentRGB = lerpColor(accentObj.bright, accentObj.night, t);

    drawSkyAndGrid(t, accentRGB, px, py);
    drawStars(t, px, py);
    drawCelestialBodies(t, accentRGB, px, py);
    drawDataConstellation(t, accentRGB, px, py);
    drawEarthFromOrbit(t, accentRGB, px, py);
    drawAlpineLandscape(t, px, py);
  }

  function animate() {
    renderFrame();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(animate);
    }
  }

  let idleTimeout;
  function handlePointerMove(x, y) {
    state.mouse.targetX = x;
    state.mouse.targetY = y;
    state.mouse.active = true;

    clearTimeout(idleTimeout);
    idleTimeout = setTimeout(() => {
      state.mouse.active = false;
    }, 3500);
  }

  window.addEventListener('mousemove', (e) => handlePointerMove(e.clientX, e.clientY), {
    passive: true,
  });
  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches && e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', () => {
    resize();
    if (reducedMotion) renderFrame();
  });

  window.HVWallpaper = {
    setTheme(mode) {
      state.targetTheme = mode === 'night' ? 1 : 0;
      if (reducedMotion) {
        state.currentTheme = state.targetTheme;
        renderFrame();
      }
    },
  };

  resize();
  if (rafId) cancelAnimationFrame(rafId);
  animate();
})();
