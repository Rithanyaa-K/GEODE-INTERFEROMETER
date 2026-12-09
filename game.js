// Geode Interferometer — 2D HTML5 Canvas Strategy Game Engine
(() => {
  const SAVE_KEY = 'geode_interferometer_save_v1';
  const PHASE_LABELS = ['0°', '90°', '180°', '270°'];
  const PHASE_COLORS = ['#38bdf8', '#a855f7', '#fbbf24', '#10b981'];

  // DOM Elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const hud = document.getElementById('hud');
  const actionBar = document.getElementById('action-bar');
  const hudLevel = document.getElementById('hud-level');
  const hudLevelName = document.getElementById('hud-level-name');
  const hudObjectives = document.getElementById('hud-objectives');
  const hudEnergyVal = document.getElementById('hud-energy-val');
  const hudEnergyBar = document.getElementById('hud-energy-bar');
  const hudInstabVal = document.getElementById('hud-instab-val');
  const hudInstabBar = document.getElementById('hud-instab-bar');
  const hudBarrier = document.getElementById('hud-barrier');
  const hudPhase = document.getElementById('hud-phase');
  const hudMoves = document.getElementById('hud-moves');
  const hudScore = document.getElementById('hud-score');
  const statusTicker = document.getElementById('status-ticker');

  const hintBanner = document.getElementById('hint-banner');
  const hintText = document.getElementById('hint-text');

  // Overlays
  const overlayMenu = document.getElementById('overlay-menu');
  const overlayLevels = document.getElementById('overlay-levels');
  const overlayHow = document.getElementById('overlay-how');
  const overlayPause = document.getElementById('overlay-pause');
  const overlayWin = document.getElementById('overlay-win');
  const overlayLose = document.getElementById('overlay-lose');

  // Game State
  let save = loadSave();
  let state = {
    screen: 'menu', // 'menu' | 'playing' | 'paused' | 'win' | 'lose'
    levelIdx: 0,
    level: null,
    elapsed: 0,
    phaseTime: 0,
    energy: 50,
    maxEnergy: 100,
    instability: 0,
    score: 0,
    movesLeft: null,
    splitters: [],
    selectedSplitterId: null,
    cursorNodeId: null,
    waves: [],
    particles: [],
    emitterTimers: {},
    targetStates: {},
    barrierStates: {},
    shardStates: {},
    energyOrb: null,
    energyOrbPos: { x: 0, y: 0 },
    coreCharging: false,
    coreCharge: 0,
    // Special Actions
    phaseLockTimer: 0,
    phaseLockCd: 0,
    facetShiftArmed: false,
    facetShiftCd: 0,
    resShieldTimer: 0,
    resShieldCd: 0,
    // Background geode crystals
    bgCrystals: generateBgCrystals()
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: parsed.unlockedLevel || 1,
          completed: parsed.completed || {},
          totalScore: parsed.totalScore || 0
        };
      }
    } catch (e) {}
    return { unlockedLevel: 1, completed: {}, totalScore: 0 };
  }

  function writeSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  function generateBgCrystals() {
    const crystals = [];
    // Deterministic decorative geode crystals along cavern borders
    const seeds = [
      [45, 55, 28, -0.4, '#1e293b'], [130, 35, 22, 0.3, '#1e1b4b'],
      [880, 45, 30, 0.5, '#1e293b'], [955, 95, 24, -0.6, '#172554'],
      [40, 540, 32, 0.4, '#1e1b4b'], [140, 565, 20, -0.2, '#1e293b'],
      [860, 560, 28, -0.4, '#172554'], [960, 515, 26, 0.6, '#1e1b4b'],
      [490, 28, 18, 0.1, '#1e293b'], [500, 575, 20, -0.1, '#1e293b']
    ];
    for (const [x, y, size, ang, col] of seeds) {
      crystals.push({ x, y, size, ang, col });
    }
    return crystals;
  }

  // Level Initialization
  function startLevel(index) {
    const lvl = window.GEODE_LEVELS[index];
    if (!lvl) return;

    state.levelIdx = index;
    state.level = lvl;
    state.screen = 'playing';
    state.elapsed = 0;
    state.phaseTime = 0;
    state.energy = lvl.startEnergy;
    state.instability = 0;
    state.score = 0;
    state.movesLeft = lvl.maxMoves;
    state.waves = [];
    state.particles = [];
    state.emitterTimers = {};
    state.targetStates = {};
    state.barrierStates = {};
    state.shardStates = {};
    state.coreCharging = false;
    state.coreCharge = 0;
    state.phaseLockTimer = 0;
    state.phaseLockCd = 0;
    state.facetShiftArmed = false;
    state.facetShiftCd = 0;
    state.resShieldTimer = 0;
    state.resShieldCd = 0;

    state.splitters = lvl.splitters.map(s => ({
      id: s.id,
      socket: s.socket,
      rot: s.rot
    }));
    state.selectedSplitterId = state.splitters[0] ? state.splitters[0].id : null;
    state.cursorNodeId = state.splitters[0] ? state.splitters[0].socket : null;

    lvl.emitters.forEach((em, i) => {
      state.emitterTimers[em.id] = i * 0.4;
    });

    lvl.targets.forEach(t => {
      state.targetStates[t.id] = {
        cleared: false,
        pulse: 0,
        recentWave: null
      };
    });

    state.energyOrb = lvl.energyOrb ? { ...lvl.energyOrb, collected: false } : null;

    hideAllOverlays();
    hintBanner.classList.add('hidden');
    hud.classList.remove('hidden');
    actionBar.classList.remove('hidden');

    window.GeodeAudio.startAmbient();
    setTicker(`Level ${lvl.id}: ${lvl.name} — ${lvl.subtitle}`);
    updateHUD();
  }

  function setTicker(msg) {
    statusTicker.textContent = msg;
  }

  // Channel & Node Helpers
  function isChannelOpen(ch) {
    if (!ch.shiftPeriod) return true;
    const t = ((state.phaseTime / ch.shiftPeriod) + (ch.shiftOffset || 0)) % 1;
    return t < 0.58;
  }

  function getBarrierState(b) {
    const cycle = ((state.phaseTime / b.period) + (b.offset || 0)) % 1;
    if (b.color === 'red') {
      return { active: cycle < b.activeRatio, open: cycle >= b.activeRatio, cycle };
    }
    if (b.color === 'amber') {
      const open = cycle >= (1 - b.activeRatio);
      return { active: !open, open, cycle };
    }
    if (b.color === 'cyan') {
      const active = cycle < b.activeRatio;
      return { active, open: true, cycle };
    }