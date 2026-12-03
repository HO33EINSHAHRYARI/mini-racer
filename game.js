(() => {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.getElementById('minimapCanvas');
  const miniCtx = miniCanvas.getContext('2d');

  // ==================== DATA & CATALOG ====================
  const CAR_SKINS = [
    {
      id: 'crimson', name: 'آتشین کلاسیک', color: '#ef4444', stripe: '#ffffff',
      style: 'gt', reqMedals: 0, sprite: 'assets/cars/car_red_5.png',
      desc: 'فرمولای مسابقه‌ای قرمز کلاسیک با هندلینگ سریع و دقیق.',
      tags: ['فرمولا F1', 'تعادل بالا', 'رایگان'],
    },
    {
      id: 'cobalt', name: 'کبالت مسابقه‌ای', color: '#3b82f6', stripe: '#bae6fd',
      style: 'gt', reqMedals: 0, sprite: 'assets/cars/car_blue_5.png',
      desc: 'فرمولای آبی کبالت با چسبندگی عالی در پیچ‌های تند.',
      tags: ['فرمولا GT', 'کنترل دقیق', 'رایگان'],
    },
    {
      id: 'emerald', name: 'سبز ونوم', color: '#10b981', stripe: '#ecfdf5',
      style: 'gt', reqMedals: 2, sprite: 'assets/cars/car_green_5.png',
      desc: 'فرمولای سبز ونوم با شتاب نرم و پاسخ سریع فرمان.',
      tags: ['هایپرکار', 'اسپرت', '۲ مدال'],
    },
    {
      id: 'amber', name: 'رالی طلایی', color: '#f59e0b', stripe: '#1e293b',
      style: 'rally', reqMedals: 4, sprite: 'assets/cars/car_yellow_5.png',
      desc: 'فرمولای زرد رالی مخصوص پیست‌های خاکی و کوهستان.',
      tags: ['رالی WRC', 'آفرود', '۴ مدال'],
    },
    {
      id: 'violet', name: 'کوپه آتشین', color: '#ef4444', stripe: '#f5d0fe',
      style: 'gt', reqMedals: 6, sprite: 'assets/cars/car_red_1.png',
      desc: 'کوپه اسپرت قرمز با ثبات بالا در دریفت‌های طولانی.',
      tags: ['کوپه اسپرت', 'دریفت', '۶ مدال'],
    },
    {
      id: 'police_car', name: 'رهگیر آبی', color: '#3b82f6', stripe: '#ffffff',
      style: 'gt', reqMedals: 8, sprite: 'assets/cars/car_blue_1.png',
      desc: 'کوپه آبی متالیک با سرعت بالا در مسیرهای مستقیم.',
      tags: ['اسپرت', 'پرسرعت', '۸ مدال'],
    },
    {
      id: 'carbon', name: 'کربن مخفی', color: '#334155', stripe: '#ff4500',
      style: 'gt', reqMedals: 12, sprite: 'assets/cars/car_black_5.png',
      desc: 'فرمولای کربن مشکی مات مخصوص قهرمانان.',
      tags: ['نسخه ویژه', 'کربن مات', '۱۲ مدال'],
    },
    {
      id: 'gold', name: 'تاج طلا', color: '#fbbf24', stripe: '#ffffff',
      style: 'gt', reqMedals: 16, sprite: 'assets/cars/car_yellow_1.png',
      desc: 'سوپراسپرت طلایی قهرمانان.',
      tags: ['افسانه‌ای', 'طلایی', '۱۶ مدال'],
    },
  ];

  const CAR_SPRITE_CACHE = {};
  CAR_SKINS.forEach(sk => {
    const img = new Image();
    img.src = sk.sprite;
    img.onload = () => {
      if (typeof renderMenus === 'function' && racePhase === 'menu') renderMenus();
    };
    CAR_SPRITE_CACHE[sk.id] = img;
  });

  const TRAIL_SKINS = [
    { id: 'smoke',   name: 'دود کلاسیک',  color: 'rgba(226,232,240,0.45)', reqMedals: 0 },
    { id: 'ember',   name: 'جرقه آتش',     color: 'rgba(251,146,60,0.68)',  reqMedals: 3 },
    { id: 'cyan',    name: 'رد لیزر آبی', color: 'rgba(56,189,248,0.68)',  reqMedals: 6 },
    { id: 'emerald', name: 'رد نئون سبز',  color: 'rgba(52,211,153,0.68)',  reqMedals: 10 },
    { id: 'violet',  name: 'پلاسمای بنفش', color: 'rgba(192,132,252,0.68)', reqMedals: 14 },
    { id: 'gold',    name: 'گرد طلا',      color: 'rgba(251,191,36,0.75)',  reqMedals: 18 },
  ];

  const CAMPAIGN_STAGES = [
    { id: 'stage_1', title: 'بلوار نئون',       env: 'street', seed: 1011, complexity: 0.22, roadWidth: 156, targetLaps: 1 },
    { id: 'stage_2', title: 'تقاطع مرکزی',     env: 'street', seed: 2044, complexity: 0.30, roadWidth: 148, targetLaps: 1 },
    { id: 'stage_3', title: 'تور شبانه شهر',   env: 'street', seed: 3099, complexity: 0.38, roadWidth: 142, targetLaps: 1 },
    { id: 'stage_4', title: 'دره خاکی',        env: 'dirt',   seed: 4120, complexity: 0.26, roadWidth: 158, targetLaps: 1 },
    { id: 'stage_5', title: 'رالی کوهستان',    env: 'dirt',   seed: 5288, complexity: 0.34, roadWidth: 150, targetLaps: 1 },
    { id: 'stage_6', title: 'تپه‌های سرخ',     env: 'dirt',   seed: 6391, complexity: 0.42, roadWidth: 144, targetLaps: 1 },
    { id: 'stage_7', title: 'پیست آئورا',      env: 'track',  seed: 7415, complexity: 0.30, roadWidth: 152, targetLaps: 1 },
    { id: 'stage_8', title: 'گرندپری سرعت',    env: 'track',  seed: 8532, complexity: 0.39, roadWidth: 144, targetLaps: 1 },
    { id: 'stage_9', title: 'فینال قهرمانان',  env: 'track',  seed: 9677, complexity: 0.47, roadWidth: 138, targetLaps: 1 },
  ];

  const POLICE_STAGES = [
    { id: 'police_1', title: 'تعقیب بزرگراه شبانه', env: 'street', seed: 3301, complexity: 0.27, roadWidth: 158, policeMode: true, copCount: 2, targetLaps: 2, desc: '۲ واحد پلیس • ۲ دور فرار' },
    { id: 'police_2', title: 'گریز در دره خاکی',    env: 'dirt',   seed: 5502, complexity: 0.33, roadWidth: 156, policeMode: true, copCount: 2, targetLaps: 2, desc: '۲ رنجر خاکی • ۲ دور فرار' },
    { id: 'police_3', title: 'محاصره گرندپری',      env: 'track',  seed: 8803, complexity: 0.38, roadWidth: 150, policeMode: true, copCount: 3, targetLaps: 2, desc: '۳ واحد رهگیر • سطح بالا' },
    { id: 'police_4', title: 'عملیات هشدار قرمز',   env: 'street', seed: 9904, complexity: 0.42, roadWidth: 150, policeMode: true, copCount: 4, targetLaps: 2, desc: '۴ واحد پلیس • اوج هیجان' },
  ];

  // ==================== PERSISTENT SAVE STATE ====================
  const SAVE_KEY = 'mini_racer_save_v1';
  let saveState = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      playerName: 'راننده_' + Math.floor(100 + Math.random() * 899),
      car: 'crimson',
      trail: 'smoke',
      bestTimes: {},
      medals: {},
      ghosts: {},
    };
  }

  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveState)); } catch (_) {}
  }

  function totalMedals() {
    return Object.values(saveState.medals || {}).reduce((acc, m) => acc + (Number(m) || 0), 0);
  }

  // ==================== DETERMINISTIC PRNG & DATE ====================
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function dateStrOffset(daysAgo) {
    const d = new Date(Date.now() - daysAgo * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getDailyConfig(daysAgo) {
    const ds = dateStrOffset(daysAgo);
    const envs = ['street', 'dirt', 'track'];
    const seed = hashString('mr_' + ds);
    const env = envs[seed % 3];
    return {
      id: `daily_${ds}`,
      title: daysAgo === 0 ? 'پیست روزانه' : `پیست ${ds}`,
      env,
      seed,
      complexity: 0.28 + (seed % 18) * 0.01,
      roadWidth: 146,
      targetLaps: 1,
      policeMode: false,
    };
  }

  // ==================== REALISTIC SAMPLE-BASED ENGINE & DRIFT AUDIO ====================
  let audioCtx = null;
  let soundEnabled = true;
  let engineSrc = null;
  let engineFilter = null;
  let engineGain = null;
  let driftSrc = null;
  let driftGain = null;

  function buildCombustionEngineBuffer(ctx) {
    const sr = ctx.sampleRate;
    const dur = 2.0;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);

    // Pre-render 4-cylinder 4-stroke combustion pulses (~38 Hz firing rate at base)
    const fireHz = 38;
    const period = sr / fireHz;
    let phase = 0;
    let lp1 = 0, lp2 = 0;
    for (let i = 0; i < len; i++) {
      phase += 1;
      if (phase >= period) phase -= period;
      const t = phase / period;
      // Sharp combustion thump + exhaust decay
      const pulse = Math.exp(-t * 6.5) * Math.sin(t * Math.PI * 3.0) + 0.35 * Math.sin(t * Math.PI * 2);
      const grit = (Math.random() * 2 - 1) * 0.14 * Math.exp(-t * 4);
      const raw = pulse + grit;
      // Two-stage exhaust resonance smoothing
      lp1 += (raw - lp1) * 0.18;
      lp2 += (lp1 - lp2) * 0.28;
      data[i] = Math.tanh(lp2 * 1.4) * 0.65;
    }
    return buf;
  }

  function buildTireSkidBuffer(ctx) {
    const sr = ctx.sampleRate;
    const dur = 1.5;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);

    // Pure pink-ish asphalt friction (no artificial sine whistle)
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.tanh((b0 + b1 + b2) * 1.1) * 0.35;
    }
    return buf;
  }

  function ensureAudio() {
    if (!soundEnabled) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();

      engineSrc = audioCtx.createBufferSource();
      engineSrc.buffer = buildCombustionEngineBuffer(audioCtx);
      engineSrc.loop = true;
      engineSrc.playbackRate.value = 0.7;

      engineFilter = audioCtx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 420;

      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0;

      engineSrc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      engineSrc.start();

      driftSrc = audioCtx.createBufferSource();
      driftSrc.buffer = buildTireSkidBuffer(audioCtx);
      driftSrc.loop = true;

      const driftFilter = audioCtx.createBiquadFilter();
      driftFilter.type = 'bandpass';
      driftFilter.frequency.value = 1150;
      driftFilter.Q.value = 1.6;

      driftGain = audioCtx.createGain();
      driftGain.gain.value = 0;

      driftSrc.connect(driftFilter);
      driftFilter.connect(driftGain);
      driftGain.connect(audioCtx.destination);
      driftSrc.start();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function softBeep(freq, dur = 0.08, vol = 0.055) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(now);
    o.stop(now + dur);
  }

  function softBumpSound() {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(92, now);
    o.frequency.exponentialRampToValueAtTime(38, now + 0.075);
    g.gain.setValueAtTime(0.032, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(now);
    o.stop(now + 0.085);
  }

  window.toggleSound = function () {
    soundEnabled = !soundEnabled;
    const lbl = document.getElementById('soundLabel');
    if (lbl) lbl.textContent = soundEnabled ? 'صدا' : 'بی‌صدا';
    const btn = document.getElementById('btnSound');
    if (btn) btn.style.opacity = soundEnabled ? '1' : '0.55';
    if (!soundEnabled && audioCtx) {
      if (engineGain) engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.04);
      if (driftGain) driftGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.04);
    }
  };

  // ==================== PROCEDURAL GROUND PATTERNS ====================
  const groundPatterns = {};
  function getGroundPattern(env) {
    if (groundPatterns[env]) return groundPatterns[env];
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 128;
    pCanvas.height = 128;
    const pCtx = pCanvas.getContext('2d');

    if (env === 'dirt') {
      pCtx.fillStyle = '#3b2b1d';
      pCtx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 120; i++) {
        pCtx.fillStyle = i % 2 === 0 ? 'rgba(255,215,170,0.035)' : 'rgba(15,10,5,0.10)';
        pCtx.fillRect((i * 37) % 128, (i * 73) % 128, 2 + (i % 3), 2);
      }
    } else if (env === 'track') {
      pCtx.fillStyle = '#0f2017';
      pCtx.fillRect(0, 0, 128, 128);
      pCtx.fillStyle = 'rgba(255,255,255,0.015)';
      pCtx.fillRect(0, 0, 64, 128);
    } else {
      pCtx.fillStyle = '#111622';
      pCtx.fillRect(0, 0, 128, 128);
      pCtx.strokeStyle = 'rgba(255,255,255,0.022)';
      pCtx.lineWidth = 1;
      pCtx.strokeRect(0, 0, 128, 128);
    }
    groundPatterns[env] = ctx.createPattern(pCanvas, 'repeat');
    return groundPatterns[env];
  }

  // ==================== TRACK GENERATOR (CATMULL-ROM SPLINE) ====================
  let track = null;
  let currentTrackId = '';
  let currentTrackCfg = null;

  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return {
      x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    };
  }

  function buildTrack(cfg) {
    const { id, title, env, seed, complexity = 0.32, roadWidth = 148, targetLaps = 1, policeMode = false, copCount = 0 } = cfg;
    const rng = mulberry32(seed);
    const numCtrl = 14;
    const baseR = 920;
    const ctrl = [];
    for (let i = 0; i < numCtrl; i++) {
      const ang = (i / numCtrl) * Math.PI * 2;
      const wobble = 1 + (rng() - 0.5) * 2 * complexity + Math.sin(ang * 3 + rng() * 2) * (complexity * 0.45);
      const r = baseR * Math.max(0.55, Math.min(1.42, wobble));
      ctrl.push({ x: Math.cos(ang) * r * 1.22, y: Math.sin(ang) * r * 0.88 });
    }

    const samplesPerSeg = 26;
    const pts = [];
    for (let i = 0; i < numCtrl; i++) {
      const p0 = ctrl[(i - 1 + numCtrl) % numCtrl];
      const p1 = ctrl[i];
      const p2 = ctrl[(i + 1) % numCtrl];
      const p3 = ctrl[(i + 2) % numCtrl];
      for (let s = 0; s < samplesPerSeg; s++) {
        pts.push(catmullRom(p0, p1, p2, p3, s / samplesPerSeg));
      }
    }

    let totalLen = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      a.tx = dx / len;
      a.ty = dy / len;
      a.nx = -a.ty;
      a.ny = a.tx;
      a.dist = totalLen;
      totalLen += len;
    }

    const props = [];
    for (let i = 0; i < 140; i++) {
      const idx = Math.floor(rng() * n);
      const p = pts[idx];
      const side = rng() > 0.5 ? 1 : -1;
      const offset = roadWidth * (0.90 + rng() * 2.1);
      const px = p.x + p.nx * side * offset + (rng() - 0.5) * 60;
      const py = p.y + p.ny * side * offset + (rng() - 0.5) * 60;

      let minDist = Infinity;
      for (let j = 0; j < n; j += 4) {
        const d = Math.hypot(px - pts[j].x, py - pts[j].y);
        if (d < minDist) minDist = d;
      }
      if (minDist > roadWidth * 0.82) {
        props.push({
          x: px, y: py,
          w: 28 + rng() * 44, h: 28 + rng() * 44,
          rot: rng() * Math.PI * 2,
          kind: rng() > 0.36 ? 'block' : 'tree',
          shade: Math.floor(rng() * 3),
          litSeed: Math.floor(rng() * 100),
        });
      }
    }

    const avgSpeed = env === 'dirt' ? 430 : (env === 'track' ? 500 : 470);
    const goldMs = Math.round(((totalLen * targetLaps) / avgSpeed) * 1000 * (policeMode ? 1.08 : 1.04));
    const silverMs = Math.round(goldMs * 1.15);
    const bronzeMs = Math.round(goldMs * 1.30);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    return {
      id, title, env, pts, totalLen, roadWidth, props,
      targetLaps, policeMode, copCount,
      goldMs, silverMs, bronzeMs,
      bounds: { minX, maxX, minY, maxY },
    };
  }

  // ==================== RACE STATE, POLICE CHASE & PHYSICS ====================
  const car = {
    x: 0, y: 0, vx: 0, vy: 0,
    angle: 0, speed: 0,
    steerInput: 0, wheelAngle: 0,
    drifting: false, onRoad: true,
    nearestIdx: 0,
    prevRearL: null, prevRearR: null,
  };

  let policeCars = []; // { x, y, vx, vy, angle, speed, wheelAngle, nearestIdx, laneOffset, baseSpeed }
  let bustMeter = 0; // 0 to 100
  let currentLap = 1;
  let wallHitCooldown = 0;
  let wasTouchingWall = false;

  let racePhase = 'menu'; // menu | countdown | racing | finished
  let countdownTimer = 0;
  let lastBeepSec = 0;
  let raceElapsedMs = 0;
  let checkpointsPassed = new Set();
  let skidSegments = [];
  let particles = [];
  let recordedGhost = [];
  let lastGhostSampleMs = -100;
  let activeGhost = null;
  let camera = { x: 0, y: 0, shake: 0 };

  const inputState = { left: false, right: false };

  function spawnPoliceUnits() {
    policeCars = [];
    if (!track || !track.policeMode) return;
    const n = track.pts.length;
    const count = track.copCount || 2;
    // Unit 0: Chasing right behind the start line
    // Unit 1+: Cruising ahead on the circuit to intercept and block!
    const offsets = [-12, Math.floor(n * 0.22), Math.floor(n * 0.50), Math.floor(n * 0.78)];
    for (let i = 0; i < count; i++) {
      const idx = ((offsets[i % offsets.length] % n) + n) % n;
      const pt = track.pts[idx];
      const laneOffset = i === 0 ? -24 : (i === 1 ? 26 : -20);
      policeCars.push({
        x: pt.x + pt.nx * laneOffset,
        y: pt.y + pt.ny * laneOffset,
        vx: 0,
        vy: 0,
        angle: Math.atan2(pt.ty, pt.tx),
        speed: i === 0 ? 480 : 410,
        wheelAngle: 0,
        nearestIdx: idx,
        laneOffset,
        baseSpeed: i === 0 ? 545 : (470 + i * 22),
      });
    }
  }

  function resetRaceState() {
    const startPt = track.pts[0];
    car.x = startPt.x;
    car.y = startPt.y;
    car.angle = Math.atan2(startPt.ty, startPt.tx);
    car.speed = 0;
    car.vx = 0;
    car.vy = 0;
    car.steerInput = 0;
    car.wheelAngle = 0;
    car.drifting = false;
    car.onRoad = true;
    car.nearestIdx = 0;
    car.prevRearL = null;
    car.prevRearR = null;

    camera.x = car.x;
    camera.y = car.y;
    camera.shake = 0;

    skidSegments = [];
    particles = [];
    recordedGhost = [];
    lastGhostSampleMs = -100;
    checkpointsPassed = new Set();
    currentLap = 1;
    bustMeter = 0;
    wallHitCooldown = 0;
    wasTouchingWall = false;
    raceElapsedMs = 0;
    racePhase = 'countdown';
    countdownTimer = 2.4;
    lastBeepSec = 4;

    spawnPoliceUnits();

    const policeBar = document.getElementById('policeHudBar');
    if (policeBar) policeBar.classList.toggle('visible', !!track.policeMode);
    document.getElementById('policeLapBadge').textContent = `دور ۱/${track.targetLaps || 1}`;
    document.getElementById('bustMeterFill').style.width = '0%';
    document.getElementById('sirenVignette').classList.remove('active');

    document.getElementById('finishModal').classList.add('hidden');
    document.getElementById('hudTimer').textContent = '00:00.00';
    document.getElementById('hudDelta').textContent = track.policeMode
      ? 'فرار از دستگیری!'
      : (activeGhost && activeGhost.time_ms ? `بهترین رکورد: ${formatTime(activeGhost.time_ms)}` : 'بهترین رکورد: ثبت نشده');
    document.getElementById('hudDelta').className = 'timer-delta';
    document.getElementById('hudDriftBadge').classList.remove('active');

    ['light1', 'light2', 'light3'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.className = 'light-pod';
    });
    document.getElementById('countdownNum').textContent = '3';
    document.getElementById('countdownOverlay').style.display = 'grid';
  }

  function findNearestTrackPoint(x, y, hintIdx) {
    const pts = track.pts;
    const n = pts.length;
    let bestIdx = hintIdx % n;
    let bestDistSq = Infinity;
    for (let offset = -30; offset <= 30; offset++) {
      const idx = (hintIdx + offset + n) % n;
      const dx = x - pts[idx].x;
      const dy = y - pts[idx].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = idx;
      }
    }
    if (bestDistSq > (track.roadWidth * 2.5) ** 2) {
      for (let idx = 0; idx < n; idx++) {
        const dx = x - pts[idx].x;
        const dy = y - pts[idx].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = idx;
        }
      }
    }
    return { idx: bestIdx, dist: Math.sqrt(bestDistSq), pt: pts[bestIdx] };
  }

  function stepCarPhysics(dt, targetSteer, isAttract = false) {
    car.steerInput += (targetSteer - car.steerInput) * Math.min(1, dt * 14);
    car.wheelAngle = car.steerInput * 0.45;

    const isDirt = track.env === 'dirt';
    const isTrack = track.env === 'track';

    const maxSpeed = isDirt ? 525 : (isTrack ? 615 : 575);
    const accel = isDirt ? 375 : 445;
    const turnRate = isDirt ? 3.15 : (isTrack ? 3.35 : 3.25);

    const steerAbs = Math.abs(car.steerInput);
    const speedFactor = Math.max(0.28, Math.min(1.0, car.speed / 240));
    car.angle += car.steerInput * turnRate * speedFactor * dt;

    const targetCruise = car.onRoad ? maxSpeed : maxSpeed * 0.56;
    const turnDrag = steerAbs * (isDirt ? 180 : 150);
    if (car.speed < targetCruise) {
      car.speed = Math.min(targetCruise, car.speed + (accel - turnDrag * 0.45) * dt);
    } else {
      car.speed = Math.max(targetCruise, car.speed - 280 * dt);
    }
    if (steerAbs > 0.15) {
      car.speed = Math.max(185, car.speed - turnDrag * dt);
    }

    const grip = isDirt ? (car.onRoad ? 4.4 : 3.2) : (car.onRoad ? 7.5 : 4.2);
    const desiredVx = Math.cos(car.angle) * car.speed;
    const desiredVy = Math.sin(car.angle) * car.speed;
    car.vx += (desiredVx - car.vx) * Math.min(1, grip * dt);
    car.vy += (desiredVy - car.vy) * Math.min(1, grip * dt);

    car.x += car.vx * dt;
    car.y += car.vy * dt;

    const prevIdx = car.nearestIdx;
    const near = findNearestTrackPoint(car.x, car.y, prevIdx);
    car.nearestIdx = near.idx;

    const halfRoad = track.roadWidth * 0.5;
    const wallLimit = halfRoad + 26;
    car.onRoad = near.dist <= halfRoad + 4;

    if (wallHitCooldown > 0) wallHitCooldown -= dt;

    const touchingWall = near.dist > wallLimit;
    if (touchingWall) {
      const dx = car.x - near.pt.x;
      const dy = car.y - near.pt.y;
      const nx = dx / (near.dist || 1);
      const ny = dy / (near.dist || 1);
      car.x = near.pt.x + nx * wallLimit;
      car.y = near.pt.y + ny * wallLimit;

      // Slide smoothly along the wall rather than stuttering harshly
      const vDotN = car.vx * nx + car.vy * ny;
      if (vDotN > 0) {
        car.vx -= vDotN * nx * 1.15;
        car.vy -= vDotN * ny * 1.15;
      }
      car.speed = Math.max(190, car.speed * 0.92);

      // Trigger quiet bump sound ONCE on initial impact (never spams!)
      if (!isAttract && !wasTouchingWall && wallHitCooldown <= 0) {
        wallHitCooldown = 0.55;
        camera.shake = Math.min(6, camera.shake + 3.5);
        softBumpSound();
        for (let i = 0; i < 4; i++) {
          particles.push({
            x: car.x, y: car.y,
            vx: (Math.random() - 0.5) * 160,
            vy: (Math.random() - 0.5) * 160,
            life: 0.28, maxLife: 0.28,
            size: 2.5, color: '#fbbf24',
          });
        }
      }
    }
    wasTouchingWall = touchingWall;

    // Drift detection & ribbon skid marks
    const vAng = Math.atan2(car.vy, car.vx);
    const slipAngle = Math.abs(Math.atan2(Math.sin(car.angle - vAng), Math.cos(car.angle - vAng)));
    car.drifting = (slipAngle > 0.15 && car.speed > 210) || (steerAbs > 0.68 && car.speed > 280);

    const rearX = car.x - Math.cos(car.angle) * 14;
    const rearY = car.y - Math.sin(car.angle) * 14;
    const perpX = -Math.sin(car.angle) * 8.5;
    const perpY = Math.cos(car.angle) * 8.5;
    const rL = { x: rearX + perpX, y: rearY + perpY };
    const rR = { x: rearX - perpX, y: rearY - perpY };

    if ((car.drifting && car.onRoad) || isDirt) {
      if (car.prevRearL && car.prevRearR) {
        const a = isDirt ? 0.18 : 0.36;
        skidSegments.push({ x1: car.prevRearL.x, y1: car.prevRearL.y, x2: rL.x, y2: rL.y, a });
        skidSegments.push({ x1: car.prevRearR.x, y1: car.prevRearR.y, x2: rR.x, y2: rR.y, a });
        if (skidSegments.length > 460) skidSegments.splice(0, 2);
      }
      car.prevRearL = rL;
      car.prevRearR = rR;
    } else {
      car.prevRearL = null;
      car.prevRearR = null;
    }

    if (car.drifting || !car.onRoad || isDirt) {
      if (Math.random() < 0.72) {
        const trailDef = TRAIL_SKINS.find(t => t.id === saveState.trail) || TRAIL_SKINS[0];
        const pColor = !car.onRoad ? 'rgba(134, 239, 172, 0.38)' : (isDirt ? 'rgba(194, 146, 98, 0.48)' : trailDef.color);
        particles.push({
          x: rearX + (Math.random() - 0.5) * 12,
          y: rearY + (Math.random() - 0.5) * 12,
          vx: -car.vx * 0.12 + (Math.random() - 0.5) * 35,
          vy: -car.vy * 0.12 + (Math.random() - 0.5) * 35,
          life: 0.42, maxLife: 0.42,
          size: 4 + Math.random() * 4.5,
          color: pColor,
        });
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    const lookX = car.x + Math.cos(car.angle) * (car.speed * 0.16);
    const lookY = car.y + Math.sin(car.angle) * (car.speed * 0.16);
    camera.x += (lookX - camera.x) * Math.min(1, dt * 8.5);
    camera.y += (lookY - camera.y) * Math.min(1, dt * 8.5);
    camera.shake = Math.max(0, camera.shake - dt * 22);

    return { prevIdx, near };
  }

  function updatePoliceAI(dt) {
    if (!track || !track.policeMode || policeCars.length === 0) return;
    const pts = track.pts;
    const n = pts.length;
    let dangerDist = Infinity;

    for (const cop of policeCars) {
      const near = findNearestTrackPoint(cop.x, cop.y, cop.nearestIdx);
      cop.nearestIdx = near.idx;

      const distToPlayer = Math.hypot(car.x - cop.x, car.y - cop.y);
      if (distToPlayer < dangerDist) dangerDist = distToPlayer;

      // Target: intercept player directly when close, else chase along track spline
      let tx, ty;
      if (distToPlayer < 210) {
        tx = car.x + car.vx * 0.22;
        ty = car.y + car.vy * 0.22;
      } else {
        const ahead = pts[(cop.nearestIdx + 10) % n];
        tx = ahead.x + ahead.nx * cop.laneOffset;
        ty = ahead.y + ahead.ny * cop.laneOffset;
      }

      const desiredAngle = Math.atan2(ty - cop.y, tx - cop.x);
      const diff = Math.atan2(Math.sin(desiredAngle - cop.angle), Math.cos(desiredAngle - cop.angle));
      const steer = Math.max(-1, Math.min(1, diff * 2.5));
      cop.wheelAngle = steer * 0.42;
      cop.angle += steer * 3.1 * dt;

      // Slight rubber-banding so chase stays thrilling
      const boost = distToPlayer > 380 ? 55 : 0;
      const targetSpd = cop.baseSpeed + boost - Math.abs(steer) * 95;
      cop.speed += (targetSpd - cop.speed) * Math.min(1, dt * 3.2);

      cop.vx = Math.cos(cop.angle) * cop.speed;
      cop.vy = Math.sin(cop.angle) * cop.speed;
      cop.x += cop.vx * dt;
      cop.y += cop.vy * dt;

      // Keep police inside barriers too
      const halfLimit = track.roadWidth * 0.5 + 24;
      if (near.dist > halfLimit) {
        const dx = cop.x - near.pt.x;
        const dy = cop.y - near.pt.y;
        cop.x = near.pt.x + (dx / (near.dist || 1)) * halfLimit;
        cop.y = near.pt.y + (dy / (near.dist || 1)) * halfLimit;
      }

      // Bumper-to-bumper collision impulse between Police & Player!
      if (distToPlayer < 36 && distToPlayer > 0.1) {
        const nx = (car.x - cop.x) / distToPlayer;
        const ny = (car.y - cop.y) / distToPlayer;
        const overlap = 36 - distToPlayer;
        car.x += nx * overlap * 0.65;
        car.y += ny * overlap * 0.65;
        cop.x -= nx * overlap * 0.35;
        cop.y -= ny * overlap * 0.35;

        car.vx += nx * 130;
        car.vy += ny * 130;
        car.speed *= 0.86;
        cop.speed *= 0.80;
        if (wallHitCooldown <= 0) {
          wallHitCooldown = 0.45;
          camera.shake = Math.min(8, camera.shake + 4.5);
          softBumpSound();
        }
      }
    }

    // Update Bust Meter: fills if cop is right next to player OR pinning player down
    if (dangerDist < 54) {
      const slowBonus = car.speed < 280 ? 1.55 : 0.75;
      bustMeter = Math.min(100, bustMeter + dt * 42 * slowBonus);
    } else if (dangerDist < 85 && car.speed < 210) {
      bustMeter = Math.min(100, bustMeter + dt * 20);
    } else {
      bustMeter = Math.max(0, bustMeter - dt * 24);
    }

    document.getElementById('bustMeterFill').style.width = `${Math.round(bustMeter)}%`;
    document.getElementById('sirenVignette').classList.toggle('active', dangerDist < 155 || bustMeter > 25);

    if (bustMeter >= 100) {
      triggerBusted();
    }
  }

  function updatePhysics(dt) {
    if (racePhase === 'menu' && track) {
      const n = track.pts.length;
      const targetPt = track.pts[(car.nearestIdx + 10) % n];
      const desiredAngle = Math.atan2(targetPt.y - car.y, targetPt.x - car.x);
      const diff = Math.atan2(Math.sin(desiredAngle - car.angle), Math.cos(desiredAngle - car.angle));
      stepCarPhysics(dt, Math.max(-1, Math.min(1, diff * 2.4)), true);
      return;
    }

    if (racePhase === 'countdown') {
      countdownTimer -= dt;
      const sec = Math.ceil(countdownTimer / 0.8);
      if (sec !== lastBeepSec && sec >= 1 && sec <= 3) {
        lastBeepSec = sec;
        document.getElementById('countdownNum').textContent = String(sec);
        if (sec === 3) document.getElementById('light1').classList.add('red');
        if (sec === 2) document.getElementById('light2').classList.add('red');
        if (sec === 1) document.getElementById('light3').classList.add('red');
        softBeep(420, 0.08, 0.05);
      }
      if (countdownTimer <= 0) {
        racePhase = 'racing';
        ['light1', 'light2', 'light3'].forEach(id => {
          const el = document.getElementById(id);
          if (el) { el.classList.remove('red'); el.classList.add('green'); }
        });
        document.getElementById('countdownNum').textContent = 'GO!';
        softBeep(680, 0.14, 0.065);
        setTimeout(() => {
          document.getElementById('countdownOverlay').style.display = 'none';
        }, 460);
      }
      return;
    }

    if (racePhase !== 'racing') return;

    raceElapsedMs += dt * 1000;
    const targetSteer = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);
    const { prevIdx, near } = stepCarPhysics(dt, targetSteer, false);

    if (track.policeMode) {
      updatePoliceAI(dt);
      if (racePhase !== 'racing') return;
    }

    // Ghost recording (~25Hz)
    if (raceElapsedMs - lastGhostSampleMs >= 40 && recordedGhost.length < 900) {
      lastGhostSampleMs = raceElapsedMs;
      recordedGhost.push([
        Number((raceElapsedMs / 1000).toFixed(3)),
        Number(car.x.toFixed(1)),
        Number(car.y.toFixed(1)),
        Number(car.angle.toFixed(3)),
      ]);
    }

    // Checkpoints & Laps
    const n = track.pts.length;
    const sector = Math.floor((near.idx / n) * 4);
    if (sector === 1 || sector === 2 || sector === 3) checkpointsPassed.add(sector);
    if (prevIdx > n * 0.85 && near.idx < n * 0.15 && checkpointsPassed.size >= 3) {
      if (currentLap < (track.targetLaps || 1)) {
        currentLap += 1;
        checkpointsPassed = new Set();
        document.getElementById('policeLapBadge').textContent = `دور ${currentLap}/${track.targetLaps}`;
        softBeep(720, 0.12, 0.06);
      } else {
        finishRace();
      }
    }

    // Dynamic pitch-shifted combustion engine & tire skid audio
    if (engineSrc && engineFilter && engineGain && soundEnabled && audioCtx) {
      const ratio = Math.min(1, car.speed / 600);
      const gearMod = (ratio * 4) % 1;
      const rate = 0.65 + ratio * 1.35 + gearMod * 0.14;
      engineSrc.playbackRate.setTargetAtTime(rate, audioCtx.currentTime, 0.06);
      engineFilter.frequency.setTargetAtTime(320 + ratio * 750, audioCtx.currentTime, 0.07);
      engineGain.gain.setTargetAtTime(0.035 + ratio * 0.09, audioCtx.currentTime, 0.07);

      if (driftGain) {
        const wantDrift = (car.drifting && car.speed > 210) ? 0.038 : 0;
        driftGain.gain.setTargetAtTime(wantDrift, audioCtx.currentTime, 0.06);
      }
    }

    // Update HUD
    document.getElementById('hudTimer').textContent = formatTime(raceElapsedMs);
    const kmh = Math.round(car.speed * 0.36);
    document.getElementById('hudSpeed').textContent = String(kmh);
    document.getElementById('hudSpeedBar').style.width = `${Math.min(100, (kmh / 220) * 100)}%`;
    document.getElementById('hudGear').textContent = String(Math.min(6, Math.max(1, Math.ceil(kmh / 38))));
    document.getElementById('hudDriftBadge').classList.toggle('active', car.drifting);

    const deltaEl = document.getElementById('hudDelta');
    if (track.policeMode) {
      deltaEl.textContent = bustMeter > 35 ? 'هشدار! سرعت بگیر' : `دور ${currentLap} از ${track.targetLaps}`;
      deltaEl.className = bustMeter > 35 ? 'timer-delta delta-behind' : 'timer-delta delta-ahead';
    } else if (activeGhost && activeGhost.time_ms) {
      const diffTop = (raceElapsedMs - activeGhost.time_ms) / 1000;
      if (diffTop <= 0) {
        deltaEl.textContent = `نفر اول ${diffTop.toFixed(2)}s`;
        deltaEl.className = 'timer-delta delta-ahead';
      } else {
        deltaEl.textContent = `+${diffTop.toFixed(2)}s تا نفر اول`;
        deltaEl.className = 'timer-delta delta-behind';
      }
    } else {
      deltaEl.textContent = 'اولین رکورد را ثبت کن!';
      deltaEl.className = 'timer-delta';
    }
  }

  function triggerBusted() {
    racePhase = 'finished';
    if (audioCtx) {
      if (engineGain) engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      if (driftGain) driftGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
    }
    document.getElementById('sirenVignette').classList.remove('active');
    softBumpSound();

    const badge = document.getElementById('finishTrackName');
    badge.textContent = 'دستگیر شدید! (BUSTED)';
    badge.className = 'finish-badge busted';
    document.getElementById('finishTimeText').textContent = formatTime(raceElapsedMs);
    document.getElementById('finishRankText').textContent = 'واحدهای پلیس راه شما را بستند — دوباره تلاش کنید و با سرعت بیشتر فرار کنید!';
    document.getElementById('finishMedalsRow').innerHTML = '';
    document.getElementById('btnNextStage').style.display = 'none';
    document.getElementById('finishModal').classList.remove('hidden');
  }

  async function finishRace() {
    racePhase = 'finished';
    const finalMs = Math.round(raceElapsedMs);
    if (audioCtx) {
      if (engineGain) engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      if (driftGain) driftGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
    }
    document.getElementById('sirenVignette').classList.remove('active');
    softBeep(523, 0.1, 0.07);
    setTimeout(() => softBeep(784, 0.18, 0.08), 110);

    let medalCount = 0;
    if (finalMs <= track.bronzeMs) medalCount = 1;
    if (finalMs <= track.silverMs) medalCount = 2;
    if (finalMs <= track.goldMs) medalCount = 3;

    const prevBest = saveState.bestTimes[track.id] || Infinity;
    if (finalMs < prevBest) {
      saveState.bestTimes[track.id] = finalMs;
      saveState.ghosts[track.id] = recordedGhost;
    }
    if (medalCount > (saveState.medals[track.id] || 0)) {
      saveState.medals[track.id] = medalCount;
    }
    persistSave();

    const badge = document.getElementById('finishTrackName');
    badge.textContent = track.policeMode
      ? `فرار موفق! — ${track.title}`
      : `${track.title} — ${finalMs < prevBest ? 'رکورد شخصی جدید!' : 'پایان دور'}`;
    badge.className = track.policeMode ? 'finish-badge escaped' : 'finish-badge';

    document.getElementById('finishTimeText').textContent = formatTime(finalMs);
    document.getElementById('finishMedalsRow').innerHTML = `
      <span class="medal-pill ${finalMs <= track.goldMs ? 'earned' : ''}">طلا ${formatTime(track.goldMs)}</span>
      <span class="medal-pill ${finalMs <= track.silverMs ? 'earned' : ''}">نقره ${formatTime(track.silverMs)}</span>
      <span class="medal-pill ${finalMs <= track.bronzeMs ? 'earned' : ''}">برنز ${formatTime(track.bronzeMs)}</span>
    `;

    const cIdx = CAMPAIGN_STAGES.findIndex(s => s.id === track.id);
    const pIdx = POLICE_STAGES.findIndex(s => s.id === track.id);
    const nextBtn = document.getElementById('btnNextStage');
    const hasNextCampaign = cIdx >= 0 && cIdx < CAMPAIGN_STAGES.length - 1 && (saveState.medals[track.id] || 0) >= 1;
    const hasNextPolice = pIdx >= 0 && pIdx < POLICE_STAGES.length - 1;
    nextBtn.style.display = (hasNextCampaign || hasNextPolice) ? 'inline-flex' : 'none';

    document.getElementById('finishRankText').textContent = 'در حال ثبت رکورد در جدول آنلاین...';
    document.getElementById('finishModal').classList.remove('hidden');

    try {
      const res = await fetch('api.php?action=submit_score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track: track.id,
          player: saveState.playerName,
          time_ms: finalMs,
          car: saveState.car,
          ghost: recordedGhost,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        document.getElementById('finishRankText').textContent = `رتبه شما در جدول آنلاین: #${json.rank} از ${json.total} راننده`;
        loadLeaderboard(track.id);
      } else {
        document.getElementById('finishRankText').textContent = 'رکورد به‌صورت محلی ذخیره شد';
      }
    } catch (_) {
      document.getElementById('finishRankText').textContent = 'رکورد به‌صورت محلی ذخیره شد';
    }
  }

  // ==================== ULTRA-PRO OPEN-WHEEL FORMULA / BUGGY RENDERER ====================
  function drawCarSprite(cCtx, x, y, angle, skin, wheelAngle, alpha = 1, label = null, isPoliceUnit = false) {
    const spriteImg = CAR_SPRITE_CACHE[skin.id];
    if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
      cCtx.save();
      cCtx.globalAlpha = alpha;
      cCtx.translate(x, y);
      cCtx.rotate(angle + Math.PI / 2);

      // Soft contact shadow
      cCtx.fillStyle = 'rgba(0, 0, 0, 0.44)';
      cCtx.beginPath();
      cCtx.ellipse(2, 3, 17, 27, 0, 0, Math.PI * 2);
      cCtx.fill();

      const aspect = spriteImg.naturalWidth / spriteImg.naturalHeight;
      const drawH = 54;
      const drawW = drawH * aspect;
      cCtx.drawImage(spriteImg, -drawW / 2, -drawH / 2, drawW, drawH);
      cCtx.restore();

      if (label) {
        cCtx.save();
        cCtx.font = '700 11px Peyda, sans-serif';
        cCtx.fillStyle = 'rgba(248, 250, 252, 0.9)';
        cCtx.textAlign = 'center';
        cCtx.fillText(label, x, y - 28);
        cCtx.restore();
      }
      return;
    }

    cCtx.save();
    cCtx.globalAlpha = alpha;
    cCtx.translate(x, y);
    cCtx.rotate(angle);
    cCtx.scale(1.16, 1.16);

    const baseCol = isPoliceUnit ? '#1e293b' : skin.color;
    const accentCol = isPoliceUnit ? '#3b82f6' : skin.stripe;

    // 1. Soft Ground Contact Shadow
    cCtx.fillStyle = 'rgba(0, 0, 0, 0.50)';
    cCtx.beginPath();
    cCtx.ellipse(0, 1.5, 22, 14.5, 0, 0, Math.PI * 2);
    cCtx.fill();

    // 2. Exposed Suspension Wishbones (A-Arms)
    cCtx.strokeStyle = '#64748b';
    cCtx.lineWidth = 1.9;
    cCtx.lineCap = 'round';
    cCtx.beginPath();
    // Front A-arms
    cCtx.moveTo(9, -4); cCtx.lineTo(11.5, -12.5);
    cCtx.moveTo(14, -3); cCtx.lineTo(11.5, -12.5);
    cCtx.moveTo(9, 4); cCtx.lineTo(11.5, 12.5);
    cCtx.moveTo(14, 3); cCtx.lineTo(11.5, 12.5);
    // Rear A-arms
    cCtx.moveTo(-7, -5); cCtx.lineTo(-11.5, -13);
    cCtx.moveTo(-14, -4); cCtx.lineTo(-11.5, -13);
    cCtx.moveTo(-7, 5); cCtx.lineTo(-11.5, 13);
    cCtx.moveTo(-14, 4); cCtx.lineTo(-11.5, 13);
    cCtx.stroke();

    // 3. 4 Chunky Open-Wheel Tires (with tread & crisp dark outline)
    for (const wy of [-13.2, 13.2]) {
      cCtx.fillStyle = '#070a12';
      roundRect(cCtx, -16.5, wy - 2.9, 10.2, 5.8, 1.8); cCtx.fill();
      cCtx.fillStyle = '#273043';
      roundRect(cCtx, -15.7, wy - 2.2, 8.6, 4.4, 1.2); cCtx.fill();
      cCtx.fillStyle = 'rgba(255,255,255,0.16)';
      cCtx.fillRect(-14, wy - 1.5, 1.4, 3);
      cCtx.fillRect(-10.5, wy - 1.5, 1.4, 3);
    }
    for (const wy of [-12.6, 12.6]) {
      cCtx.save();
      cCtx.translate(11.5, wy);
      cCtx.rotate(wheelAngle);
      cCtx.fillStyle = '#070a12';
      roundRect(cCtx, -4.8, -2.6, 9.6, 5.2, 1.6); cCtx.fill();
      cCtx.fillStyle = '#273043';
      roundRect(cCtx, -4.1, -1.9, 8.2, 3.8, 1.1); cCtx.fill();
      cCtx.fillStyle = 'rgba(255,255,255,0.16)';
      cCtx.fillRect(-2, -1.2, 1.2, 2.4);
      cCtx.fillRect(1, -1.2, 1.2, 2.4);
      cCtx.restore();
    }

    // 4. Front Wing + Endplates
    cCtx.fillStyle = '#070a12';
    roundRect(cCtx, 15.2, -11.2, 5.4, 22.4, 1.8); cCtx.fill();
    cCtx.fillStyle = shadeColor(baseCol, -24);
    roundRect(cCtx, 15.8, -10.4, 4.2, 20.8, 1.3); cCtx.fill();
    cCtx.fillStyle = accentCol;
    cCtx.fillRect(15.8, -10.4, 4.2, 2.0);
    cCtx.fillRect(15.8, 8.4, 4.2, 2.0);

    // 5. Rear Wing + Endplates + Central F1 Rain Light
    cCtx.fillStyle = '#070a12';
    roundRect(cCtx, -20.5, -11.8, 5.2, 23.6, 1.8); cCtx.fill();
    cCtx.fillStyle = shadeColor(baseCol, -30);
    roundRect(cCtx, -19.8, -11.0, 3.8, 22.0, 1.2); cCtx.fill();
    cCtx.fillStyle = accentCol;
    cCtx.fillRect(-19.8, -11.0, 3.8, 2.1);
    cCtx.fillRect(-19.8, 8.9, 3.8, 2.1);
    cCtx.fillStyle = '#ef4444';
    cCtx.fillRect(-20.6, -1.4, 1.8, 2.8);

    // 6. Sculpted Sidepods (Hourglass Open-Wheel Body)
    const podGrad = cCtx.createLinearGradient(0, -10, 0, 10);
    podGrad.addColorStop(0, shadeColor(baseCol, 28));
    podGrad.addColorStop(0.5, baseCol);
    podGrad.addColorStop(1, shadeColor(baseCol, -34));

    cCtx.fillStyle = '#070a12';
    cCtx.beginPath();
    cCtx.moveTo(-14.5, -7.2);
    cCtx.quadraticCurveTo(-4, -10.8, 5, -8.5);
    cCtx.lineTo(8, -4.5);
    cCtx.lineTo(8, 4.5);
    cCtx.lineTo(5, 8.5);
    cCtx.quadraticCurveTo(-4, 10.8, -14.5, 7.2);
    cCtx.closePath();
    cCtx.fill();

    cCtx.fillStyle = podGrad;
    cCtx.beginPath();
    cCtx.moveTo(-13.7, -6.4);
    cCtx.quadraticCurveTo(-4, -9.8, 4.4, -7.6);
    cCtx.lineTo(7.2, -3.8);
    cCtx.lineTo(7.2, 3.8);
    cCtx.lineTo(4.4, 7.6);
    cCtx.quadraticCurveTo(-4, 9.8, -13.7, 6.4);
    cCtx.closePath();
    cCtx.fill();

    // Sidepod air vents
    cCtx.fillStyle = 'rgba(7, 10, 18, 0.55)';
    roundRect(cCtx, -4.5, -7.6, 4.5, 1.8, 0.8); cCtx.fill();
    roundRect(cCtx, -4.5, 5.8, 4.5, 1.8, 0.8); cCtx.fill();

    // 7. Central Tapered Monocoque & Needle Nose
    cCtx.fillStyle = '#070a12';
    cCtx.beginPath();
    cCtx.moveTo(-15.5, -5.2);
    cCtx.lineTo(4, -5.4);
    cCtx.lineTo(21.5, -1.6);
    cCtx.lineTo(21.5, 1.6);
    cCtx.lineTo(4, 5.4);
    cCtx.lineTo(-15.5, 5.2);
    cCtx.closePath();
    cCtx.fill();

    cCtx.fillStyle = podGrad;
    cCtx.beginPath();
    cCtx.moveTo(-14.8, -4.4);
    cCtx.lineTo(3.8, -4.6);
    cCtx.lineTo(20.6, -1.0);
    cCtx.lineTo(20.6, 1.0);
    cCtx.lineTo(3.8, 4.6);
    cCtx.lineTo(-14.8, 4.4);
    cCtx.closePath();
    cCtx.fill();

    // Racing Accent Stripe on Nose
    cCtx.fillStyle = accentCol;
    cCtx.fillRect(6, -1.0, 13.5, 2.0);

    // Rally 3-Pod Nose Lights (for Rally / Dirt skin)
    if (skin.style === 'rally') {
      cCtx.fillStyle = '#fef08a';
      for (const ly of [-2.4, 0, 2.4]) {
        cCtx.beginPath(); cCtx.arc(19.2, ly, 1.0, 0, Math.PI * 2); cCtx.fill();
      }
    }

    // 8. Teardrop Glass Canopy Cockpit
    cCtx.fillStyle = '#070a12';
    cCtx.beginPath();
    cCtx.ellipse(-1.5, 0, 7.6, 4.4, 0, 0, Math.PI * 2);
    cCtx.fill();

    cCtx.fillStyle = '#334155';
    cCtx.beginPath();
    cCtx.ellipse(-1.5, 0, 6.4, 3.4, 0, 0, Math.PI * 2);
    cCtx.fill();

    // Specular Glass Glare
    cCtx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    cCtx.beginPath();
    cCtx.ellipse(0.5, -1.0, 3.6, 1.3, -0.18, 0, Math.PI * 2);
    cCtx.fill();

    cCtx.restore();

    if (label) {
      cCtx.save();
      cCtx.font = '700 11px Peyda, sans-serif';
      cCtx.fillStyle = 'rgba(248, 250, 252, 0.9)';
      cCtx.textAlign = 'center';
      cCtx.fillText(label, x, y - 26);
      cCtx.restore();
    }
  }

  function roundRect(cCtx, x, y, w, h, r) {
    cCtx.beginPath();
    cCtx.moveTo(x + r, y);
    cCtx.lineTo(x + w - r, y);
    cCtx.quadraticCurveTo(x + w, y, x + w, y + r);
    cCtx.lineTo(x + w, y + h - r);
    cCtx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    cCtx.lineTo(x + r, y + h);
    cCtx.quadraticCurveTo(x, y + h, x, y + h - r);
    cCtx.lineTo(x, y + r);
    cCtx.quadraticCurveTo(x, y, x + r, y);
    cCtx.closePath();
  }

  function shadeColor(hex, amt) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amt));
    const b = Math.min(255, Math.max(0, (num & 0xFF) + amt));
    return `rgb(${r},${g},${b})`;
  }

  function sampleGhostAt(ghost, timeSec) {
    if (!ghost || !ghost.frames || ghost.frames.length < 2) return null;
    const frames = ghost.frames;
    if (timeSec <= frames[0][0]) return { x: frames[0][1], y: frames[0][2], a: frames[0][3] };
    const last = frames[frames.length - 1];
    if (timeSec >= last[0]) return { x: last[1], y: last[2], a: last[3] };
    for (let i = 0; i < frames.length - 1; i++) {
      const f0 = frames[i];
      const f1 = frames[i + 1];
      if (timeSec >= f0[0] && timeSec <= f1[0]) {
        const span = (f1[0] - f0[0]) || 1;
        const t = (timeSec - f0[0]) / span;
        const da = Math.atan2(Math.sin(f1[3] - f0[3]), Math.cos(f1[3] - f0[3]));
        return {
          x: f0[1] + (f1[1] - f0[1]) * t,
          y: f0[2] + (f1[2] - f0[2]) * t,
          a: f0[3] + da * t,
        };
      }
    }
    return null;
  }

  // ==================== WORLD & TRACK RENDERER ====================
  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!track) return;

    const env = track.env;
    const shakeX = (Math.random() - 0.5) * camera.shake;
    const shakeY = (Math.random() - 0.5) * camera.shake;

    const baseScale = Math.min(1.0, Math.max(0.70, Math.min(w, h) / 600));
    const speedZoom = 1 - Math.min(0.07, (car.speed / 620) * 0.07);
    const camScale = baseScale * speedZoom;

    ctx.save();
    ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
    ctx.scale(camScale, camScale);
    ctx.translate(-camera.x, -camera.y);

    const pat = getGroundPattern(env);
    ctx.fillStyle = pat || '#111622';
    ctx.fillRect(camera.x - w, camera.y - h, w * 2.2, h * 2.2);

    const pts = track.pts;
    const n = pts.length;

    const shoulderCol = env === 'dirt' ? '#8c5e35' : (env === 'track' ? '#e11d48' : '#334155');
    const roadCol = env === 'dirt' ? '#634227' : (env === 'track' ? '#1e2432' : '#252b3b');

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();

    // 1. Barrier Shadow + Curbs
    ctx.strokeStyle = 'rgba(0,0,0,0.48)';
    ctx.lineWidth = track.roadWidth + 70;
    ctx.stroke();

    ctx.strokeStyle = shoulderCol;
    ctx.lineWidth = track.roadWidth + 52;
    ctx.stroke();

    if (env === 'track') {
      ctx.setLineDash([24, 24]);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = track.roadWidth + 52;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. Main Road Surface
    ctx.strokeStyle = roadCol;
    ctx.lineWidth = track.roadWidth;
    ctx.stroke();

    // 3. Centerline / Tire Ruts
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.setLineDash(env === 'dirt' ? [34, 18] : [26, 26]);
    ctx.strokeStyle = env === 'dirt' ? 'rgba(42, 26, 14, 0.45)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = env === 'dirt' ? 18 : 3;
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Start/Finish Checkered Line
    const sp = pts[0];
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(Math.atan2(sp.ty, sp.tx));
    const sq = 10;
    const rows = Math.floor(track.roadWidth / sq);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#0f172a';
        ctx.fillRect(c * sq - sq, -track.roadWidth / 2 + r * sq, sq, sq);
      }
    }
    ctx.restore();

    // 5. Ribbon Skid Marks
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    for (const sm of skidSegments) {
      ctx.strokeStyle = `rgba(10, 12, 18, ${sm.a})`;
      ctx.beginPath();
      ctx.moveTo(sm.x1, sm.y1);
      ctx.lineTo(sm.x2, sm.y2);
      ctx.stroke();
    }

    // 6. Scenery Props (Buildings / Trees)
    for (const pr of track.props) {
      ctx.save();
      if (pr.kind === 'tree') {
        ctx.translate(pr.x, pr.y);
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.arc(4, 5, pr.w * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = env === 'dirt' ? '#78716c' : '#166534';
        ctx.beginPath(); ctx.arc(0, 0, pr.w * 0.42, 0, Math.PI * 2); ctx.fill();
      } else {
        const dxCam = (pr.x - camera.x) * 0.04;
        const dyCam = (pr.y - camera.y) * 0.04;
        ctx.fillStyle = 'rgba(0,0,0,0.40)';
        ctx.fillRect(pr.x - pr.w / 2 + 5, pr.y - pr.h / 2 + 6, pr.w, pr.h);
        ctx.fillStyle = env === 'street' ? '#0f172a' : (env === 'dirt' ? '#44403c' : '#1e293b');
        ctx.fillRect(pr.x - pr.w / 2, pr.y - pr.h / 2, pr.w, pr.h);
        ctx.fillStyle = env === 'street' ? (pr.shade === 0 ? '#1e293b' : '#263248') : (env === 'dirt' ? '#57534e' : '#334155');
        ctx.fillRect(pr.x + dxCam - pr.w / 2, pr.y + dyCam - pr.h / 2, pr.w, pr.h);
        if (env === 'street' && pr.litSeed % 2 === 0) {
          ctx.fillStyle = pr.litSeed % 4 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 191, 36, 0.55)';
          ctx.fillRect(pr.x + dxCam - pr.w / 2 + 6, pr.y + dyCam - pr.h / 2 + 6, 6, 4);
        }
      }
      ctx.restore();
    }

    // 7. Particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Ghost Car
    if (activeGhost && !track.policeMode && racePhase === 'racing') {
      const gPos = sampleGhostAt(activeGhost, raceElapsedMs / 1000);
      if (gPos) {
        const gSkin = CAR_SKINS.find(s => s.id === activeGhost.car) || CAR_SKINS[1];
        drawCarSprite(ctx, gPos.x, gPos.y, gPos.a, gSkin, 0, 0.44, activeGhost.player, false);
      }
    }

    // 9. Police Patrol Cruisers
    if (track.policeMode) {
      for (const cop of policeCars) {
        drawCarSprite(ctx, cop.x, cop.y, cop.angle, CAR_SKINS[5], cop.wheelAngle, 1, null, true);
      }
    }

    // 10. Player Car
    const mySkin = CAR_SKINS.find(s => s.id === saveState.car) || CAR_SKINS[0];
    drawCarSprite(ctx, car.x, car.y, car.angle, mySkin, car.wheelAngle, 1, null, false);

    ctx.restore();
    drawMinimap();
  }

  function drawMinimap() {
    const mw = miniCanvas.width;
    const mh = miniCanvas.height;
    miniCtx.clearRect(0, 0, mw, mh);
    if (!track) return;

    const b = track.bounds;
    const spanX = (b.maxX - b.minX) || 1;
    const spanY = (b.maxY - b.minY) || 1;
    const pad = 11;
    const scale = Math.min((mw - pad * 2) / spanX, (mh - pad * 2) / spanY);
    const ox = (mw - spanX * scale) / 2 - b.minX * scale;
    const oy = (mh - spanY * scale) / 2 - b.minY * scale;

    miniCtx.beginPath();
    track.pts.forEach((p, i) => {
      const mx = p.x * scale + ox;
      const my = p.y * scale + oy;
      if (i === 0) miniCtx.moveTo(mx, my);
      else miniCtx.lineTo(mx, my);
    });
    miniCtx.closePath();
    miniCtx.strokeStyle = 'rgba(255,255,255,0.36)';
    miniCtx.lineWidth = 4;
    miniCtx.stroke();

    if (activeGhost && !track.policeMode && racePhase === 'racing') {
      const gp = sampleGhostAt(activeGhost, raceElapsedMs / 1000);
      if (gp) {
        miniCtx.fillStyle = '#38bdf8';
        miniCtx.beginPath();
        miniCtx.arc(gp.x * scale + ox, gp.y * scale + oy, 3, 0, Math.PI * 2);
        miniCtx.fill();
      }
    }

    if (track.policeMode) {
      const flash = Math.floor(performance.now() / 160) % 2 === 0;
      miniCtx.fillStyle = flash ? '#ef4444' : '#3b82f6';
      for (const cop of policeCars) {
        miniCtx.beginPath();
        miniCtx.arc(cop.x * scale + ox, cop.y * scale + oy, 3.4, 0, Math.PI * 2);
        miniCtx.fill();
      }
    }

    miniCtx.save();
    miniCtx.translate(car.x * scale + ox, car.y * scale + oy);
    miniCtx.rotate(car.angle);
    miniCtx.fillStyle = '#ff4500';
    miniCtx.beginPath();
    miniCtx.moveTo(5.2, 0);
    miniCtx.lineTo(-3.8, -3.5);
    miniCtx.lineTo(-2, 0);
    miniCtx.lineTo(-3.8, 3.5);
    miniCtx.closePath();
    miniCtx.fill();
    miniCtx.restore();
  }

  // ==================== GARAGE LIVE SHOWCASE & TRACK MINI-PREVIEWS ====================
  let showcasePhase = 0;
  function renderGarageShowcase(dt) {
    const scCanvas = document.getElementById('garageShowcaseCanvas');
    if (!scCanvas || document.getElementById('menuModal').classList.contains('hidden')) return;
    if (document.getElementById('tabGarage').style.display === 'none') return;

    const sCtx = scCanvas.getContext('2d');
    const w = scCanvas.width;
    const h = scCanvas.height;
    showcasePhase += dt * 150;

    sCtx.clearRect(0, 0, w, h);
    sCtx.fillStyle = '#141926';
    sCtx.fillRect(0, 0, w, h);

    sCtx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let x = -40; x < w + 40; x += 42) {
      const rx = ((x - (showcasePhase % 42)) + w + 42) % (w + 42) - 20;
      sCtx.fillRect(rx, h / 2 - 2, 20, 4);
    }

    const trailDef = TRAIL_SKINS.find(t => t.id === saveState.trail) || TRAIL_SKINS[0];
    for (let i = 0; i < 7; i++) {
      const px = w * 0.45 - 24 - i * 10 - ((showcasePhase * 0.38 + i * 6) % 10);
      const py = h / 2 + Math.sin(showcasePhase * 0.05 + i) * 2.5;
      sCtx.fillStyle = trailDef.color;
      sCtx.globalAlpha = Math.max(0.1, 0.65 - i * 0.08);
      sCtx.beginPath();
      sCtx.arc(px, py, 2.8 + i * 0.5, 0, Math.PI * 2);
      sCtx.fill();
    }
    sCtx.globalAlpha = 1;

    const mySkin = CAR_SKINS.find(s => s.id === saveState.car) || CAR_SKINS[0];
    sCtx.save();
    sCtx.translate(w * 0.54, h / 2);
    sCtx.scale(1.5, 1.5);
    drawCarSprite(sCtx, 0, 0, Math.sin(showcasePhase * 0.015) * 0.05, mySkin, Math.sin(showcasePhase * 0.025) * 0.22, 1, null, false);
    sCtx.restore();
  }

  function trackMiniSvg(tCfg, strokeColor = '#fb923c') {
    const tmp = buildTrack(tCfg);
    const b = tmp.bounds;
    const spanX = (b.maxX - b.minX) || 1;
    const spanY = (b.maxY - b.minY) || 1;
    const pad = 5;
    const size = 38;
    const scale = Math.min((size - pad * 2) / spanX, (size - pad * 2) / spanY);
    const ox = (size - spanX * scale) / 2 - b.minX * scale;
    const oy = (size - spanY * scale) / 2 - b.minY * scale;
    let d = '';
    for (let i = 0; i < tmp.pts.length; i += 4) {
      const px = (tmp.pts[i].x * scale + ox).toFixed(1);
      const py = (tmp.pts[i].y * scale + oy).toFixed(1);
      d += (i === 0 ? `M${px} ${py}` : ` L${px} ${py}`);
    }
    return `<svg class="stage-mini-svg" viewBox="0 0 38 38" fill="none"><path d="${d} Z" stroke="${strokeColor}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }

  function drawDailyHeroPreview(tCfg) {
    const c = document.getElementById('dailyPreviewCanvas');
    if (!c) return;
    const pCtx = c.getContext('2d');
    const tmp = buildTrack(tCfg);
    const w = c.width, h = c.height, pad = 9;
    pCtx.clearRect(0, 0, w, h);
    const b = tmp.bounds;
    const scale = Math.min((w - pad * 2) / ((b.maxX - b.minX) || 1), (h - pad * 2) / ((b.maxY - b.minY) || 1));
    const ox = (w - (b.maxX - b.minX) * scale) / 2 - b.minX * scale;
    const oy = (h - (b.maxY - b.minY) * scale) / 2 - b.minY * scale;

    pCtx.beginPath();
    tmp.pts.forEach((p, i) => {
      const mx = p.x * scale + ox;
      const my = p.y * scale + oy;
      if (i === 0) pCtx.moveTo(mx, my);
      else pCtx.lineTo(mx, my);
    });
    pCtx.closePath();
    pCtx.strokeStyle = '#ff4500';
    pCtx.lineWidth = 3.8;
    pCtx.stroke();
    pCtx.strokeStyle = '#fbbf24';
    pCtx.lineWidth = 1.5;
    pCtx.stroke();
  }

  // ==================== LOOP & CONTROLS ====================
  let lastTs = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    updatePhysics(dt);
    render();
    renderGarageShowcase(dt);
    requestAnimationFrame(gameLoop);
  }

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputState.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputState.right = true;
    if ((e.key === 'r' || e.key === 'R') && racePhase !== 'menu') restartRace();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputState.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputState.right = false;
  });

  function updateTouchSteer(e) {
    if (racePhase !== 'racing' && racePhase !== 'countdown') return;
    ensureAudio();
    let left = false, right = false;
    for (const t of e.touches) {
      if (t.clientX < window.innerWidth * 0.5) left = true;
      else right = true;
    }
    inputState.left = left;
    inputState.right = right;
    document.getElementById('steerLeft').classList.toggle('active', left);
    document.getElementById('steerRight').classList.toggle('active', right);
  }
  canvas.addEventListener('touchstart', updateTouchSteer, { passive: true });
  canvas.addEventListener('touchmove', updateTouchSteer, { passive: true });
  canvas.addEventListener('touchend', updateTouchSteer, { passive: true });
  canvas.addEventListener('touchcancel', () => {
    inputState.left = false;
    inputState.right = false;
    document.getElementById('steerLeft').classList.remove('active');
    document.getElementById('steerRight').classList.remove('active');
  });

  // ==================== UI & MENU WIRING ====================
  function formatTime(ms) {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  async function selectAndStartTrack(cfg) {
    ensureAudio();
    currentTrackId = cfg.id;
    currentTrackCfg = cfg;
    track = buildTrack(cfg);
    document.getElementById('hudTrackLabel').textContent = cfg.title;
    const dot = document.getElementById('hudEnvDot');
    if (dot) dot.className = `env-dot ${cfg.env}`;
    document.getElementById('menuModal').classList.add('hidden');

    activeGhost = (!cfg.policeMode && saveState.ghosts[cfg.id])
      ? { player: 'بهترین شما', car: saveState.car, time_ms: saveState.bestTimes[cfg.id] || null, frames: saveState.ghosts[cfg.id] }
      : null;

    resetRaceState();
    loadLeaderboard(cfg.id);
  }

  window.restartRace = function () {
    if (!track) return;
    ensureAudio();
    resetRaceState();
  };

  window.startNextCampaignStage = function () {
    const idx = CAMPAIGN_STAGES.findIndex(s => s.id === currentTrackId);
    if (idx >= 0 && idx < CAMPAIGN_STAGES.length - 1) {
      document.getElementById('finishModal').classList.add('hidden');
      selectAndStartTrack(CAMPAIGN_STAGES[idx + 1]);
      return;
    }
    const pIdx = POLICE_STAGES.findIndex(s => s.id === currentTrackId);
    if (pIdx >= 0 && pIdx < POLICE_STAGES.length - 1) {
      document.getElementById('finishModal').classList.add('hidden');
      selectAndStartTrack(POLICE_STAGES[pIdx + 1]);
    }
  };

  window.openMainMenu = function () {
    racePhase = 'menu';
    if (audioCtx) {
      if (engineGain) engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      if (driftGain) driftGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
    }
    document.getElementById('sirenVignette').classList.remove('active');
    const policeBar = document.getElementById('policeHudBar');
    if (policeBar) policeBar.classList.remove('visible');
    document.getElementById('countdownOverlay').style.display = 'none';
    renderMenus();
    document.getElementById('menuModal').classList.remove('hidden');
  };

  window.closeFinishToMenu = function () {
    document.getElementById('finishModal').classList.add('hidden');
    openMainMenu();
  };

  window.switchMenuTab = function (tab, btn) {
    document.querySelectorAll('.menu-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.getElementById('tabDaily').style.display = tab === 'daily' ? '' : 'none';
    document.getElementById('tabCampaign').style.display = tab === 'campaign' ? '' : 'none';
    document.getElementById('tabGarage').style.display = tab === 'garage' ? '' : 'none';
    document.getElementById('tabLeaderboard').style.display = tab === 'leaderboard' ? '' : 'none';
    if (tab === 'leaderboard') {
      const sel = document.getElementById('lbTrackSelect');
      if (sel && currentTrackId) sel.value = currentTrackId;
      loadLeaderboard(sel ? sel.value : (currentTrackId || `daily_${dateStrOffset(0)}`));
    }
  };

  window.startSelectedDaily = function (daysAgo) {
    selectAndStartTrack(getDailyConfig(daysAgo));
  };

  window.startPoliceStage = function (idx) {
    const st = POLICE_STAGES[idx] || POLICE_STAGES[0];
    selectAndStartTrack(st);
  };

  window.raceSelectedLeaderboardTrack = function () {
    const sel = document.getElementById('lbTrackSelect');
    const tid = sel ? sel.value : currentTrackId;
    if (tid && tid.startsWith('daily_')) {
      const ds = tid.replace('daily_', '');
      const envs = ['street', 'dirt', 'track'];
      const seed = hashString('mr_' + ds);
      selectAndStartTrack({
        id: tid, title: `پیست ${ds}`, env: envs[seed % 3], seed,
        complexity: 0.28 + (seed % 18) * 0.01, roadWidth: 146, targetLaps: 1, policeMode: false,
      });
    } else if (tid && tid.startsWith('police_')) {
      const pSt = POLICE_STAGES.find(s => s.id === tid);
      if (pSt) selectAndStartTrack(pSt);
    } else {
      const st = CAMPAIGN_STAGES.find(s => s.id === tid);
      if (st) selectAndStartTrack(st);
    }
  };

  window.loadLeaderboard = async function (trackId) {
    const tbody = document.getElementById('lbTableBody');
    try {
      const res = await fetch(`api.php?action=get_leaderboard&track=${encodeURIComponent(trackId)}&_=${Date.now()}`, { cache: 'no-store' });
      const json = await res.json();
      if (json.ok && json.top_ghost && trackId === currentTrackId && (!currentTrackCfg || !currentTrackCfg.policeMode)) {
        activeGhost = json.top_ghost;
        if (racePhase === 'countdown' && activeGhost.time_ms) {
          document.getElementById('hudDelta').textContent = `نفر اول: ${formatTime(activeGhost.time_ms)}`;
        }
      }
      if (!json.ok || !json.entries || json.entries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:18px;">هنوز رکوردی ثبت نشده — اولین نفر باشید!</td></tr>';
        return;
      }
      const myName = (saveState.playerName || '').trim().toLowerCase();
      tbody.innerHTML = json.entries.map((r, i) => {
        const carObj = CAR_SKINS.find(c => c.id === r.car) || CAR_SKINS[0];
        const isMe = r.player && r.player.trim().toLowerCase() === myName;
        const rowCls = i === 0 ? 'lb-row-top1' : (isMe ? 'lb-row-me' : '');
        const rankColor = i === 0 ? '#fbbf24' : (i === 1 ? '#cbd5e1' : (i === 2 ? '#d97706' : '#94a3b8'));
        return `<tr class="${rowCls}">
          <td><b style="color:${rankColor};">#${i + 1}</b></td>
          <td>${escapeHtml(r.player)}${isMe ? ' <span style="font-size:0.7rem;color:#fb923c;">(شما)</span>' : ''}</td>
          <td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${carObj.color};margin-left:6px;"></span>${carObj.name}</td>
          <td style="direction:ltr;font-weight:800;color:#34d399;">${formatTime(r.time_ms)}</td>
        </tr>`;
      }).join('');
    } catch (_) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:18px;">خطا در ارتباط با سرور</td></tr>';
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderMenus() {
    const meds = totalMedals();
    const headerChip = document.getElementById('headerMedalCount');
    if (headerChip) headerChip.querySelector('span').textContent = String(meds);

    // Today's Daily Hero
    const todayCfg = getDailyConfig(0);
    const todayTrack = buildTrack(todayCfg);
    const envNames = { street: 'خیابانی شبانه', dirt: 'رالی خاکی', track: 'پیست گرندپری' };
    document.getElementById('dailyEnvTag').textContent = `چالش روزانه • ${envNames[todayCfg.env]}`;
    document.getElementById('dailyTrackTitle').textContent = `مسابقه امروز (${dateStrOffset(0)})`;
    document.getElementById('dailyTargetsRow').innerHTML = `
      <span class="target-chip" id="dailyTopRecordChip" style="color:#34d399;border-color:rgba(52,211,153,0.35);">بهترین رکورد: در حال بررسی...</span>
    `;
    drawDailyHeroPreview(todayCfg);
    fetch(`api.php?action=get_leaderboard&track=${encodeURIComponent(todayCfg.id)}&_=${Date.now()}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        const chip = document.getElementById('dailyTopRecordChip');
        if (!chip) return;
        if (j.ok && j.entries && j.entries.length > 0) {
          chip.textContent = `بهترین رکورد: ${j.entries[0].player} (${formatTime(j.entries[0].time_ms)})`;
        } else {
          chip.textContent = 'بهترین رکورد: هنوز ثبت نشده';
        }
      })
      .catch(() => {});

    // Last 6 days daily history
    const dailyGrid = document.getElementById('dailyHistoryGrid');
    dailyGrid.innerHTML = '';
    for (let d = 1; d <= 6; d++) {
      const dCfg = getDailyConfig(d);
      const best = saveState.bestTimes[dCfg.id];
      const strokeCol = dCfg.env === 'dirt' ? '#fbbf24' : (dCfg.env === 'track' ? '#fb7185' : '#38bdf8');
      const card = document.createElement('div');
      card.className = 'stage-card';
      card.innerHTML = `
        <div class="stage-top">
          <span class="stage-env env-${dCfg.env}">${envNames[dCfg.env]}</span>
          ${trackMiniSvg(dCfg, strokeCol)}
        </div>
        <div class="stage-title">${dateStrOffset(d)}</div>
        <div class="stage-meta">
          <span>${d} روز پیش</span>
          <span style="direction:ltr;color:#34d399;font-weight:700;">${best ? formatTime(best) : '--:--.--'}</span>
        </div>
      `;
      card.onclick = () => startSelectedDaily(d);
      dailyGrid.appendChild(card);
    }

    // Campaign 9 stages
    document.getElementById('medalCounterPill').textContent = `${meds} / 27 مدال`;
    const prog = document.getElementById('campaignProgressFill');
    if (prog) prog.style.width = `${Math.min(100, (meds / 27) * 100)}%`;

    const cGrid = document.getElementById('campaignGrid');
    cGrid.innerHTML = '';
    CAMPAIGN_STAGES.forEach((st, idx) => {
      const prevUnlocked = idx === 0 || (saveState.medals[CAMPAIGN_STAGES[idx - 1].id] || 0) >= 1;
      const earned = saveState.medals[st.id] || 0;
      const best = saveState.bestTimes[st.id];
      const strokeCol = st.env === 'dirt' ? '#fbbf24' : (st.env === 'track' ? '#fb7185' : '#38bdf8');
      const medalLabel = earned === 3 ? 'طلا' : (earned === 2 ? 'نقره' : (earned === 1 ? 'برنز' : (prevUnlocked ? 'آماده' : 'قفل')));
      const medalColor = earned === 3 ? '#fbbf24' : (earned === 2 ? '#cbd5e1' : (earned === 1 ? '#d97706' : '#94a3b8'));
      const card = document.createElement('div');
      card.className = `stage-card ${prevUnlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <div class="stage-top">
          <span class="stage-env env-${st.env}">${envNames[st.env]}</span>
          ${trackMiniSvg(st, strokeCol)}
        </div>
        <div class="stage-title">${idx + 1}. ${st.title}</div>
        <div class="stage-meta">
          <span style="color:${medalColor};font-weight:800;">${medalLabel}</span>
          <span style="direction:ltr;">${best ? formatTime(best) : '--:--.--'}</span>
        </div>
      `;
      if (prevUnlocked) card.onclick = () => selectAndStartTrack(st);
      cGrid.appendChild(card);
    });

    // Police Chase Stages
    const pGrid = document.getElementById('policeGrid');
    if (pGrid) {
      pGrid.innerHTML = '';
      POLICE_STAGES.forEach((st, idx) => {
        const best = saveState.bestTimes[st.id];
        const card = document.createElement('div');
        card.className = 'stage-card police-card';
        card.innerHTML = `
          <div class="stage-top">
            <span class="stage-env env-police">${st.copCount} واحد پلیس</span>
            ${trackMiniSvg(st, '#60a5fa')}
          </div>
          <div class="stage-title">${st.title}</div>
          <div class="stage-meta">
            <span>${st.desc}</span>
            <span style="direction:ltr;color:#60a5fa;font-weight:700;">${best ? formatTime(best) : '--:--.--'}</span>
          </div>
        `;
        card.onclick = () => startPoliceStage(idx);
        pGrid.appendChild(card);
      });
    }

    // Garage Showcase Info
    const curCar = CAR_SKINS.find(c => c.id === saveState.car) || CAR_SKINS[0];
    document.getElementById('showcaseCarName').textContent = curCar.name;
    document.getElementById('showcaseCarDesc').textContent = curCar.desc;
    document.getElementById('showcaseCarTags').innerHTML = curCar.tags.map(t => `<span class="spec-tag">${t}</span>`).join('');

    // Garage Cars & Trails
    const carsGrid = document.getElementById('carsGarageGrid');
    carsGrid.innerHTML = '';
    CAR_SKINS.forEach(sk => {
      const unlocked = meds >= sk.reqMedals;
      const div = document.createElement('div');
      div.className = `skin-card ${saveState.car === sk.id ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      div.innerHTML = `
        <canvas class="mini-car-preview" width="76" height="40"></canvas>
        <div class="skin-name">${sk.name}</div>
        <div class="skin-req">${unlocked ? (saveState.car === sk.id ? 'انتخاب‌شده' : 'باز') : `نیاز: ${sk.reqMedals} مدال`}</div>
      `;
      const mc = div.querySelector('canvas');
      if (mc) {
        const mCtx = mc.getContext('2d');
        drawCarSprite(mCtx, 38, 20, 0, sk, 0.12, 1, null, sk.style === 'police');
      }
      if (unlocked) {
        div.onclick = () => {
          saveState.car = sk.id;
          persistSave();
          renderMenus();
        };
      }
      carsGrid.appendChild(div);
    });

    const trailsGrid = document.getElementById('trailsGarageGrid');
    trailsGrid.innerHTML = '';
    TRAIL_SKINS.forEach(tr => {
      const unlocked = meds >= tr.reqMedals;
      const div = document.createElement('div');
      div.className = `skin-card ${saveState.trail === tr.id ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      div.innerHTML = `
        <div class="skin-swatch" style="background:${tr.color};"></div>
        <div class="skin-name">${tr.name}</div>
        <div class="skin-req">${unlocked ? (saveState.trail === tr.id ? 'انتخاب‌شده' : 'باز') : `نیاز: ${tr.reqMedals} مدال`}</div>
      `;
      if (unlocked) {
        div.onclick = () => {
          saveState.trail = tr.id;
          persistSave();
          renderMenus();
        };
      }
      trailsGrid.appendChild(div);
    });

    // Leaderboard track dropdown
    const sel = document.getElementById('lbTrackSelect');
    if (sel && sel.options.length === 0) {
      const opts = [
        { id: `daily_${dateStrOffset(0)}`, label: `مسابقه امروز (${dateStrOffset(0)})` },
        ...POLICE_STAGES.map(p => ({ id: p.id, label: `تعقیب پلیسی: ${p.title}` })),
        ...CAMPAIGN_STAGES.map((s, i) => ({ id: s.id, label: `مرحله ${i + 1}: ${s.title}` })),
      ];
      opts.forEach(o => {
        const opt = document.createElement('option');
        opt.value = o.id;
        opt.textContent = o.label;
        sel.appendChild(opt);
      });
    }
  }

  // Player name binding
  const nameInput = document.getElementById('playerNameInput');
  nameInput.value = saveState.playerName;
  nameInput.addEventListener('input', () => {
    saveState.playerName = nameInput.value.trim() || 'راننده';
    persistSave();
  });

  // Boot initial track behind menu
  const bootCfg = getDailyConfig(0);
  currentTrackId = bootCfg.id;
  currentTrackCfg = bootCfg;
  track = buildTrack(bootCfg);
  car.x = track.pts[0].x;
  car.y = track.pts[0].y;
  car.angle = Math.atan2(track.pts[0].ty, track.pts[0].tx);
  camera.x = car.x;
  camera.y = car.y;

  renderMenus();
  requestAnimationFrame(gameLoop);
})();
