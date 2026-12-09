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