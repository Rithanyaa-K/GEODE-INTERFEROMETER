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
    return { active: false, open: true, cycle };
  }

  function getShardState(sh) {
    const cycle = ((state.phaseTime / sh.period) + (sh.offset || 0)) % 1;
    const active = cycle < sh.activeRatio;
    const warning = !active && cycle > 0.82;
    let x = sh.x;
    let y = sh.y;
    if (sh.movePath && sh.movePath.length >= 2) {
      const p0 = sh.movePath[0];
      const p1 = sh.movePath[1];
      const pingpong = (Math.sin(state.elapsed * (sh.moveSpeed || 0.5) * Math.PI) + 1) * 0.5;
      x = p0.x + (p1.x - p0.x) * pingpong;
      y = p0.y + (p1.y - p0.y) * pingpong;
    }
    return { active, warning, cycle, x, y };
  }

  function getSplitterAt(nodeId) {
    return state.splitters.find(s => s.socket === nodeId) || null;
  }

  function getSelectedSplitter() {
    return state.splitters.find(s => s.id === state.selectedSplitterId) || null;
  }

  function getSocketIds() {
    return Object.keys(state.level.nodes).filter(id => state.level.nodes[id].type === 'socket');
  }

  // Player Actions
  function rotateSelectedSplitter() {
    if (state.screen !== 'playing') return;
    const sp = getSelectedSplitter();
    if (!sp) return;
    sp.rot = (sp.rot + 1) % 4;
    window.GeodeAudio.playRotate(sp.rot);
    const node = state.level.nodes[sp.socket];
    spawnParticles(node.x, node.y, PHASE_COLORS[sp.rot], 10);
    setTicker(`Rotated ${sp.id} at ${sp.socket} to phase shift +${PHASE_LABELS[sp.rot]}.`);
    updateHUD();
  }

  function moveSelectedSplitterTo(targetSocketId) {
    if (state.screen !== 'playing') return false;
    const sp = getSelectedSplitter();
    if (!sp || sp.socket === targetSocketId) return false;
    if (getSplitterAt(targetSocketId)) {
      setTicker(`Socket ${targetSocketId} is already occupied!`);
      return false;
    }

    if (!state.facetShiftArmed && state.movesLeft !== null) {
      if (state.movesLeft <= 0) {
        setTicker('No splitter moves remaining! Rotate existing splitters or press R to restart.');
        window.GeodeAudio.playBarrierBlock();
        return false;
      }
      state.movesLeft--;
    }

    if (state.facetShiftArmed) {
      state.facetShiftArmed = false;
      state.energy -= 30;
      state.facetShiftCd = 6;
      window.GeodeAudio.playSpecial();
      setTicker(`Facet Shift! Teleported ${sp.id} to ${targetSocketId}.`);
    } else {
      window.GeodeAudio.playMove();
      setTicker(`Moved ${sp.id} to socket ${targetSocketId}.`);
    }

    sp.socket = targetSocketId;
    state.cursorNodeId = targetSocketId;
    const n = state.level.nodes[targetSocketId];
    spawnParticles(n.x, n.y, '#38bdf8', 14);
    updateHUD();
    return true;
  }

  function cycleSplitter() {
    if (state.screen !== 'playing' || state.splitters.length === 0) return;
    const idx = state.splitters.findIndex(s => s.id === state.selectedSplitterId);
    const next = state.splitters[(idx + 1) % state.splitters.length];
    state.selectedSplitterId = next.id;
    state.cursorNodeId = next.socket;
    window.GeodeAudio.playSelect();
    setTicker(`Selected ${next.id} at ${next.socket} (+${PHASE_LABELS[next.rot]}).`);
    updateHUD();
  }

  // Special Actions
  function activatePhaseLock() {
    if (state.screen !== 'playing') return;
    if (state.phaseLockCd > 0 || state.energy < 25) return;
    state.energy -= 25;
    state.phaseLockTimer = 5.0;
    state.phaseLockCd = 8.0;
    window.GeodeAudio.playSpecial();
    setTicker('Phase Lock active (5s): Barrier & shard cycles frozen!');
    updateHUD();
  }

  function activateFacetShift() {
    if (state.screen !== 'playing') return;
    if (state.facetShiftCd > 0 || state.energy < 30) return;
    state.facetShiftArmed = !state.facetShiftArmed;
    window.GeodeAudio.playSelect();
    setTicker(state.facetShiftArmed
      ? 'Facet Shift armed: Click any open socket to teleport selected splitter!'
      : 'Facet Shift cancelled.');
    updateHUD();
  }

  function activateResonanceShield() {
    if (state.screen !== 'playing') return;
    if (state.resShieldCd > 0 || state.energy < 35) return;
    state.energy -= 35;
    state.resShieldTimer = 7.0;
    state.resShieldCd = 10.0;
    window.GeodeAudio.playSpecial();
    setTicker('Resonance Shield active (7s): Waves are protected from crystal shards!');
    updateHUD();
  }

  // Particles
  function spawnParticles(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.5 + Math.random() * 0.45,
        maxLife: 0.95,
        color,
        size: 2 + Math.random() * 3
      });
    }
  }

  // Wave Spawning & Simulation
  function spawnWave(fromNode, toNode, phase, speed, energy) {
    const nFrom = state.level.nodes[fromNode];
    const nTo = state.level.nodes[toNode];
    if (!nFrom || !nTo) return;
    state.waves.push({
      fromNode,
      toNode,
      x: nFrom.x,
      y: nFrom.y,
      progress: 0,
      speed,
      phase: ((phase % 4) + 4) % 4,
      energy,
      hitShards: new Set()
    });
  }

  function updateSimulation(dt) {
    if (state.screen !== 'playing') return;
    const lvl = state.level;
    state.elapsed += dt;

    if (state.phaseLockTimer > 0) {
      state.phaseLockTimer = Math.max(0, state.phaseLockTimer - dt);
    } else {
      state.phaseTime += dt;
    }

    if (state.phaseLockCd > 0) state.phaseLockCd = Math.max(0, state.phaseLockCd - dt);
    if (state.facetShiftCd > 0) state.facetShiftCd = Math.max(0, state.facetShiftCd - dt);
    if (state.resShieldTimer > 0) state.resShieldTimer = Math.max(0, state.resShieldTimer - dt);
    if (state.resShieldCd > 0) state.resShieldCd = Math.max(0, state.resShieldCd - dt);

    // Passive instability (Levels 7-10)
    if (lvl.instabilityRate > 0 && !state.coreCharging) {
      state.instability = Math.min(100, state.instability + lvl.instabilityRate * dt);
    }

    // Moving energy orb (Level 4)
    if (state.energyOrb && !state.energyOrb.collected) {
      state.energyOrbPos.x = state.energyOrb.x + Math.sin(state.elapsed * 1.6) * 45;
      state.energyOrbPos.y = state.energyOrb.y + Math.cos(state.elapsed * 1.2) * 35;
    }

    // Emitters
    lvl.emitters.forEach(em => {
      state.emitterTimers[em.id] -= dt;
      if (state.emitterTimers[em.id] <= 0) {
        state.emitterTimers[em.id] = em.interval;
        const outgoing = lvl.channels.filter(c => c.from === em.node && isChannelOpen(c));
        const emitPhase = em.phaseCycle
          ? (em.phase + Math.floor(state.elapsed / 5)) % 4
          : em.phase;
        outgoing.forEach(ch => {
          spawnWave(em.node, ch.to, emitPhase, em.speed, em.energy);
        });
      }
    });

    // Update Shards cache
    lvl.shards.forEach(sh => {
      state.shardStates[sh.id] = getShardState(sh);
    });

    // Update Waves
    const remainingWaves = [];
    for (const w of state.waves) {
      const nFrom = lvl.nodes[w.fromNode];
      const nTo = lvl.nodes[w.toNode];
      const dx = nTo.x - nFrom.x;
      const dy = nTo.y - nFrom.y;
      const dist = Math.hypot(dx, dy) || 1;
      w.progress += (w.speed * dt) / dist;
      w.x = nFrom.x + dx * Math.min(1, w.progress);
      w.y = nFrom.y + dy * Math.min(1, w.progress);

      // Check Energy Orb pickup
      if (state.energyOrb && !state.energyOrb.collected) {
        if (Math.hypot(w.x - state.energyOrbPos.x, w.y - state.energyOrbPos.y) < state.energyOrb.radius + 10) {
          state.energyOrb.collected = true;
          state.energy = Math.min(state.maxEnergy, state.energy + 30);
          state.score += 100;
          spawnParticles(state.energyOrbPos.x, state.energyOrbPos.y, '#38bdf8', 18);
          window.GeodeAudio.playSpecial();
          setTicker('Harvested Crystal Energy Orb (+30 Energy, +100 Score)!');
        }
      }

      // Check Resonant Crystal Shards
      if (state.resShieldTimer <= 0) {
        for (const sh of lvl.shards) {
          const st = state.shardStates[sh.id];
          if (st.active && !w.hitShards.has(sh.id)) {
            if (Math.hypot(w.x - st.x, w.y - st.y) <= sh.radius) {
              w.hitShards.add(sh.id);
              state.instability = Math.min(100, state.instability + 12);
              spawnParticles(w.x, w.y, '#f43f5e', 14);
              window.GeodeAudio.playShardHit();
              setTicker('Warning! Wave struck active Resonant Shard (+12% Instability)!');
            }
          }
        }
      }

      if (w.progress >= 1) {
        handleWaveArrival(w);
      } else {
        remainingWaves.push(w);
      }
    }
    state.waves = remainingWaves;

    // Update Particles
    state.particles = state.particles.filter(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      return p.life > 0;
    });

    // Core Charging (Level 10 finale)
    if (state.coreCharging) {
      state.coreCharge += dt * 0.6;
      const coreNode = lvl.nodes.CORE;
      if (Math.random() < 0.45 && coreNode) {
        spawnParticles(coreNode.x, coreNode.y, '#fbbf24', 4);
      }
      if (state.coreCharge >= 1) {
        triggerWin();
        return;
      }
    }

    // Check Lose Condition
    if (state.instability >= 100) {
      triggerLose('Instability reached 100%! Too many misaligned waves or shard collisions.');
      return;
    }

    updateHUD();
  }

  function handleWaveArrival(w) {
    const lvl = state.level;
    const node = lvl.nodes[w.toNode];
    if (!node) return;

    // 1. Check Barrier at node
    const barrier = lvl.barriers.find(b => b.node === w.toNode);
    if (barrier) {
      const bst = getBarrierState(barrier);
      if (barrier.color === 'red' && bst.active) {
        state.instability = Math.min(100, state.instability + 6);
        spawnParticles(node.x, node.y, '#f43f5e', 12);
        window.GeodeAudio.playBarrierBlock();
        return;
      }
      if (barrier.color === 'amber' && !bst.open) {
        state.instability = Math.min(100, state.instability + 5);
        spawnParticles(node.x, node.y, '#f59e0b', 12);
        window.GeodeAudio.playBarrierBlock();
        return;
      }
      if (barrier.color === 'cyan' && bst.active && barrier.redirectTo) {
        spawnParticles(node.x, node.y, '#38bdf8', 12);
        window.GeodeAudio.playCyanRedirect();
        spawnWave(w.toNode, barrier.redirectTo, w.phase, w.speed, w.energy);
        return;
      }
    }

    // 2. Check Target at node
    const target = lvl.targets.find(t => t.node === w.toNode);
    if (target) {
      const ts = state.targetStates[target.id];
      if (ts.cleared) return;

      if (target.mode === 'single') {
        const needed = (target.ripplePhase + 2) % 4;
        if (w.phase === needed) {
          ts.cleared = true;
          state.energy = Math.min(state.maxEnergy, state.energy + w.energy);
          state.instability = Math.max(0, state.instability - 8);
          state.score += 250;
          spawnParticles(node.x, node.y, '#10b981', 28);
          window.GeodeAudio.playCancelSuccess();
          setTicker(`Cancelled ${target.id}! +250 Score & +${w.energy} Energy.`);
          checkAllTargetsCleared();
        } else {
          state.instability = Math.min(100, state.instability + 7);
          spawnParticles(node.x, node.y, '#f43f5e', 12);
          window.GeodeAudio.playBarrierBlock();
          setTicker(`Misaligned wave at ${target.id} (got ${PHASE_LABELS[w.phase]}, need ${PHASE_LABELS[needed]}).`);
        }
      } else if (target.mode === 'dual') {
        if (ts.recentWave && (state.elapsed - ts.recentWave.time) < 3.6) {
          if ((ts.recentWave.phase + 2) % 4 === w.phase) {
            ts.cleared = true;
            state.energy = Math.min(state.maxEnergy, state.energy + 35);
            state.instability = Math.max(0, state.instability - 10);
            state.score += 400;
            spawnParticles(node.x, node.y, '#10b981', 34);
            window.GeodeAudio.playCancelSuccess();
            setTicker(`Dual-Wave Cancellation at ${target.id}! +400 Score!`);
            checkAllTargetsCleared();
            return;
          }
        }
        ts.recentWave = { phase: w.phase, time: state.elapsed };
        spawnParticles(node.x, node.y, PHASE_COLORS[w.phase], 10);
      }
      return;
    }

    // 3. Check Splitter at node
    const splitter = getSplitterAt(w.toNode);
    const outgoing = lvl.channels.filter(c => c.from === w.toNode && !c.cyanOnly && isChannelOpen(c));
    if (splitter) {
      const shiftedPhase = (w.phase + splitter.rot) % 4;
      outgoing.forEach(ch => {
        spawnWave(w.toNode, ch.to, shiftedPhase, w.speed, w.energy);
      });
      return;
    }

    // 4. Pass-through node
    if (outgoing.length > 0) {
      spawnWave(w.toNode, outgoing[0].to, w.phase, w.speed, w.energy);
    }
  }

  function checkAllTargetsCleared() {
    const allCleared = state.level.targets.every(t => state.targetStates[t.id].cleared);
    if (!allCleared) return;

    if (state.level.hasCore && !state.coreCharging) {
      state.coreCharging = true;
      setTicker('All 3 objectives cleared! Awakening the Grand Geode Core...');
      window.GeodeAudio.playSpecial();
      return;
    }

    triggerWin();
  }

  function triggerWin() {
    state.screen = 'win';
    const isGrand = state.level.id === 10;
    const bonus = Math.round((100 - state.instability) * 5 + state.energy * 3);
    state.score += bonus;

    // Save progress
    const lvlId = state.level.id;
    const prevBest = save.completed[lvlId] ? save.completed[lvlId].bestScore : 0;
    save.completed[lvlId] = { bestScore: Math.max(prevBest, state.score) };
    if (lvlId >= save.unlockedLevel && lvlId < 10) {
      save.unlockedLevel = lvlId + 1;
    }
    save.totalScore = Object.values(save.completed).reduce((acc, c) => acc + c.bestScore, 0);
    writeSave();

    window.GeodeAudio.playWin(isGrand);

    document.getElementById('win-title').textContent = isGrand
      ? 'THE GRAND GEODE CORE AWAKENS!'
      : 'Harmonic Cancellation Complete!';
    document.getElementById('win-subtitle').textContent = isGrand
      ? 'You mastered all 10 crystalline chambers and stabilized the Geode!'
      : `Chamber ${lvlId} stabilized (+${bonus} efficiency bonus).`;
    document.getElementById('win-score').textContent = state.score;
    document.getElementById('win-total-score').textContent = save.totalScore;
    document.getElementById('win-instab').textContent = `${Math.round(state.instability)}%`;

    const nextBtn = document.getElementById('btn-next-level');
    nextBtn.style.display = lvlId < 10 ? 'block' : 'none';

    overlayWin.classList.remove('hidden');
  }

  function triggerLose(reason) {
    state.screen = 'lose';
    window.GeodeAudio.playLose();
    document.getElementById('lose-reason').textContent = reason;
    overlayLose.classList.remove('hidden');
  }

  // HUD Update
  function updateHUD() {
    const lvl = state.level;
    if (!lvl) return;
    const clearedCount = lvl.targets.filter(t => state.targetStates[t.id].cleared).length;
    hudLevel.textContent = `${lvl.id} / 10`;
    hudLevelName.textContent = lvl.name;
    hudObjectives.textContent = `Objectives: ${clearedCount} / ${lvl.targets.length}`;

    hudEnergyVal.textContent = `${Math.round(state.energy)} / ${state.maxEnergy}`;
    hudEnergyBar.style.width = `${(state.energy / state.maxEnergy) * 100}%`;

    hudInstabVal.textContent = `${Math.round(state.instability)}%`;
    hudInstabBar.style.width = `${state.instability}%`;

    hudScore.textContent = state.score;
    hudMoves.textContent = state.movesLeft === null ? '∞' : state.movesLeft;

    const sp = getSelectedSplitter();
    hudPhase.textContent = sp ? `+${PHASE_LABELS[sp.rot]}` : '—';

    if (lvl.barriers.length === 0) {
      hudBarrier.textContent = 'None';
    } else {
      const b = lvl.barriers[0];
      const bst = getBarrierState(b);
      hudBarrier.textContent = `${b.color.toUpperCase()} ${bst.open ? 'OPEN' : 'LOCK'}`;
    }

    // Special Buttons
    updateSpecialBtn('act-phase-lock', 'cd-phase-lock', 25, state.phaseLockCd, state.phaseLockTimer > 0);
    updateSpecialBtn('act-facet-shift', 'cd-facet-shift', 30, state.facetShiftCd, state.facetShiftArmed);
    updateSpecialBtn('act-res-shield', 'cd-res-shield', 35, state.resShieldCd, state.resShieldTimer > 0);
  }

  function updateSpecialBtn(btnId, cdId, cost, cd, active) {
    const btn = document.getElementById(btnId);
    const cdEl = document.getElementById(cdId);
    btn.disabled = cd > 0 || state.energy < cost;
    btn.classList.toggle('active-buff', active);
    if (cd > 0) {
      cdEl.textContent = `${Math.ceil(cd)}s`;
      cdEl.classList.remove('hidden');
    } else {
      cdEl.classList.add('hidden');
    }
  }

  // Rendering (Strictly 2D Canvas)
  function render() {
    ctx.clearRect(0, 0, 1000, 600);

    // 1. Geode Cavern Background
    const grad = ctx.createRadialGradient(500, 300, 60, 500, 300, 580);
    grad.addColorStop(0, '#111936');
    grad.addColorStop(0.6, '#090e21');
    grad.addColorStop(1, '#04060e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1000, 600);

    // Subtle cavern grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1000; x += 50) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.stroke();
    }
    for (let y = 0; y <= 600; y += 50) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke();
    }

    // Decorative Background Quartz Clusters
    for (const c of state.bgCrystals) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.ang);
      ctx.fillStyle = c.col;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, -c.size);
      ctx.lineTo(c.size * 0.45, 0);
      ctx.lineTo(0, c.size * 0.7);
      ctx.lineTo(-c.size * 0.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (!state.level) return;
    const lvl = state.level;

    // 2. Channels
    for (const ch of lvl.channels) {
      const a = lvl.nodes[ch.from];
      const b = lvl.nodes[ch.to];
      const open = isChannelOpen(ch);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      if (!open) {
        ctx.setLineDash([6, 8]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 3;
      } else if (ch.cyanOnly) {
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 4;
      } else {
        ctx.strokeStyle = state.resShieldTimer > 0
          ? 'rgba(16, 185, 129, 0.42)'
          : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 7;
      }
      ctx.stroke();

      // Inner luminous core line
      if (open && !ch.cyanOnly) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Resonant Crystal Shards
    for (const sh of lvl.shards) {
      const st = state.shardStates[sh.id] || getShardState(sh);
      ctx.save();
      // Danger radius
      ctx.beginPath();
      ctx.arc(st.x, st.y, sh.radius, 0, Math.PI * 2);
      if (st.active) {
        ctx.fillStyle = state.resShieldTimer > 0
          ? 'rgba(16, 185, 129, 0.08)'
          : 'rgba(244, 63, 94, 0.16)';
        ctx.strokeStyle = state.resShieldTimer > 0 ? '#10b981' : '#f43f5e';
        ctx.lineWidth = 2;
      } else if (st.warning) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.10)';
        ctx.strokeStyle = '#f59e0b';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.5;
      } else {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.06)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
      }
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Shard crystal icon
      ctx.translate(st.x, st.y);
      ctx.rotate(state.elapsed * (st.active ? 2.2 : 0.4));
      ctx.fillStyle = st.active ? '#f43f5e' : (st.warning ? '#f59e0b' : '#64748b');
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const r = i % 2 === 0 ? 15 : 8;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 4. Energy Orb (Level 4)
    if (state.energyOrb && !state.energyOrb.collected) {
      const { x, y } = state.energyOrbPos;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 16 + Math.sin(state.elapsed * 5) * 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.restore();
    }

    // 5. Nodes (Emitters, Sockets, Barriers, Targets, Core)
    for (const [id, n] of Object.entries(lvl.nodes)) {
      if (n.type === 'socket') {
        const isCursor = state.cursorNodeId === id;
        const occupied = !!getSplitterAt(id);
        ctx.save();
        ctx.beginPath();
        ctx.arc(n.x, n.y, 21, 0, Math.PI * 2);
        ctx.fillStyle = state.facetShiftArmed && !occupied
          ? 'rgba(168, 85, 247, 0.25)'
          : 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = isCursor ? '#fbbf24' : (occupied ? '#38bdf8' : 'rgba(148, 163, 184, 0.5)');
        ctx.lineWidth = isCursor ? 3 : 2;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label || id, n.x, n.y + 34);
        ctx.restore();
      } else if (n.type === 'emitter') {
        const em = lvl.emitters.find(e => e.node === id);
        const col = PHASE_COLORS[em ? em.phase : 0];
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(PHASE_LABELS[em ? em.phase : 0], 0, 4);
        ctx.restore();
      } else if (n.type === 'target') {
        const t = lvl.targets.find(tg => tg.node === id);
        const ts = state.targetStates[t.id];
        ctx.save();
        ctx.translate(n.x, n.y);

        if (ts.cleared) {
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✓', 0, 6);
        } else {
          const pulse = 24 + Math.sin(state.elapsed * 5) * 4;
          ctx.beginPath();
          ctx.arc(0, 0, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fillStyle = '#1e1b2e';
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 3;
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          if (t.mode === 'single') {
            const need = (t.ripplePhase + 2) % 4;
            ctx.fillText(`Need ${PHASE_LABELS[need]}`, 0, 4);
          } else {
            ctx.fillText('Dual Δ180°', 0, 4);
          }
        }
        ctx.restore();
      } else if (n.type === 'core') {
        ctx.save();
        ctx.translate(n.x, n.y);
        const r = 26 + (state.coreCharging ? Math.sin(state.elapsed * 10) * 5 : 0);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = state.coreCharging ? 'rgba(251, 191, 36, 0.35)' : 'rgba(56, 189, 248, 0.14)';
        ctx.strokeStyle = state.coreCharging ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CORE', 0, 4);
        ctx.restore();
      }
    }

    // 6. Color Barriers
    for (const b of lvl.barriers) {
      const n = lvl.nodes[b.node];
      const bst = getBarrierState(b);
      ctx.save();
      ctx.translate(n.x, n.y);
      const colorMap = { red: '#f43f5e', amber: '#f59e0b', cyan: '#38bdf8' };
      const col = colorMap[b.color];

      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fillStyle = bst.active ? col : 'rgba(15, 23, 42, 0.85)';
      ctx.globalAlpha = bst.active ? 0.85 : 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Cycle progress arc
      ctx.beginPath();
      ctx.arc(0, 0, 23, -Math.PI / 2, -Math.PI / 2 + bst.cycle * Math.PI * 2);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.color === 'amber' ? (bst.open ? 'OPEN' : 'WAIT') : (bst.active ? 'ON' : 'OFF'), 0, 3);
      ctx.restore();
    }

    // 7. Quartz Wave-Splitters
    for (const sp of state.splitters) {
      const n = lvl.nodes[sp.socket];
      const isSel = sp.id === state.selectedSplitterId;
      const col = PHASE_COLORS[sp.rot];

      ctx.save();
      ctx.translate(n.x, n.y);
      if (isSel) {
        ctx.beginPath();
        ctx.arc(0, 0, 27, 0, Math.PI * 2);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.rotate((sp.rot * Math.PI) / 2);
      ctx.fillStyle = col;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, 16);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Phase badge
      ctx.save();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`+${PHASE_LABELS[sp.rot]}`, n.x, n.y - 24);
      ctx.restore();
    }

    // 8. Active Waves
    for (const w of state.waves) {
      const col = PHASE_COLORS[w.phase];
      ctx.save();
      ctx.beginPath();
      ctx.arc(w.x, w.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.arc(w.x, w.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(PHASE_LABELS[w.phase], w.x, w.y - 12);
      ctx.restore();
    }

    // 9. Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Main Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSimulation(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Mouse Input
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1000,
      y: ((e.clientY - rect.top) / rect.height) * 600
    };
  }

  canvas.addEventListener('click', (e) => {
    if (state.screen !== 'playing') return;
    const { x, y } = getCanvasCoords(e);
    const sockets = getSocketIds();

    let clickedSocket = null;
    for (const sid of sockets) {
      const n = state.level.nodes[sid];
      if (Math.hypot(x - n.x, y - n.y) <= 28) {
        clickedSocket = sid;
        break;
      }
    }
    if (!clickedSocket) return;

    const spAtSocket = getSplitterAt(clickedSocket);
    if (spAtSocket) {
      if (spAtSocket.id === state.selectedSplitterId) {
        rotateSelectedSplitter();
      } else {
        state.selectedSplitterId = spAtSocket.id;
        state.cursorNodeId = clickedSocket;
        window.GeodeAudio.playSelect();
        setTicker(`Selected ${spAtSocket.id} at ${clickedSocket}. Click again or press Space to rotate.`);
        updateHUD();
      }
    } else {
      moveSelectedSplitterTo(clickedSocket);
    }
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.screen === 'playing') rotateSelectedSplitter();
  });

  // Keyboard Input
  window.addEventListener('keydown', (e) => {
    if (state.screen !== 'playing') {
      if (e.key === 'Escape' && state.screen === 'paused') {
        resumeGame();
      }
      return;
    }

    const key = e.key.toLowerCase();
    if (key === 'r') {
      startLevel(state.levelIdx);
      return;
    }
    if (key === 'p' || e.key === 'Escape') {
      pauseGame();
      return;
    }
    if (key === 'h') {
      toggleHint();
      return;
    }
    if (key === 'm') {
      toggleAudio();
      return;
    }
    if (key === ' ') {
      e.preventDefault();
      rotateSelectedSplitter();
      return;
    }
    if (key === 'tab') {
      e.preventDefault();
      cycleSplitter();
      return;
    }
    if (key === '1') { activatePhaseLock(); return; }
    if (key === '2') { activateFacetShift(); return; }
    if (key === '3') { activateResonanceShield(); return; }

    if (key === 'enter') {
      if (state.cursorNodeId) {
        const sp = getSplitterAt(state.cursorNodeId);
        if (sp) {
          state.selectedSplitterId = sp.id;
          rotateSelectedSplitter();
        } else {
          moveSelectedSplitterTo(state.cursorNodeId);
        }
      }
      return;
    }

    // Directional cursor navigation between sockets
    const dirMap = {
      arrowright: [1, 0], d: [1, 0],
      arrowleft: [-1, 0], a: [-1, 0],
      arrowdown: [0, 1], s: [0, 1],
      arrowup: [0, -1], w: [0, -1]
    };
    if (dirMap[key]) {
      e.preventDefault();
      moveCursorInDirection(dirMap[key][0], dirMap[key][1]);
    }
  });

  function moveCursorInDirection(dx, dy) {
    const sockets = getSocketIds();
    if (sockets.length === 0) return;
    const cur = state.level.nodes[state.cursorNodeId || sockets[0]];
    let best = null;
    let bestScore = Infinity;

    for (const sid of sockets) {
      if (sid === state.cursorNodeId) continue;
      const n = state.level.nodes[sid];
      const vx = n.x - cur.x;
      const vy = n.y - cur.y;
      const dot = vx * dx + vy * dy;
      if (dot > 10) {
        const dist = Math.hypot(vx, vy);
        if (dist < bestScore) {
          bestScore = dist;
          best = sid;
        }
      }
    }
    if (best) {
      state.cursorNodeId = best;
      window.GeodeAudio.playSelect();
      setTicker(`Cursor on socket ${best}. Press Enter to move/rotate.`);
    }
  }

  // UI & Overlay Management
  function hideAllOverlays() {
    overlayMenu.classList.add('hidden');
    overlayLevels.classList.add('hidden');
    overlayHow.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayWin.classList.add('hidden');
    overlayLose.classList.add('hidden');
  }

  function showMenu() {
    state.screen = 'menu';
    hud.classList.add('hidden');
    actionBar.classList.add('hidden');
    hideAllOverlays();
    document.getElementById('menu-completed').textContent = `${Object.keys(save.completed).length} / 10`;
    document.getElementById('menu-best-score').textContent = save.totalScore;
    overlayMenu.classList.remove('hidden');
  }

  function showLevelSelect() {
    hideAllOverlays();
    const grid = document.getElementById('levels-grid');
    grid.innerHTML = '';
    window.GEODE_LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const comp = save.completed[lvl.id];
      const card = document.createElement('button');
      card.className = `level-card ${comp ? 'completed' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="lvl-num">LEVEL ${lvl.id} ${comp ? '✓' : (unlocked ? '' : '🔒')}</span>
        <span class="lvl-name">${lvl.name}</span>
        <span class="lvl-meta">${comp ? `Best: ${comp.bestScore}` : (unlocked ? 'Ready' : 'Locked')}</span>
      `;
      if (unlocked) {
        card.addEventListener('click', () => startLevel(idx));
      }
      grid.appendChild(card);
    });
    overlayLevels.classList.remove('hidden');
  }

  function pauseGame() {
    if (state.screen !== 'playing') return;
    state.screen = 'paused';
    document.getElementById('pause-level-info').textContent = `Level ${state.level.id} — ${state.level.name}`;
    overlayPause.classList.remove('hidden');
  }

  function resumeGame() {
    if (state.screen !== 'paused') return;
    state.screen = 'playing';
    overlayPause.classList.add('hidden');
  }

  function toggleHint() {
    if (!state.level) return;
    hintText.textContent = state.level.hint;
    hintBanner.classList.toggle('hidden');
  }

  function toggleAudio() {
    const on = window.GeodeAudio.toggle();
    document.getElementById('btn-sound').textContent = on ? '🔊' : '🔇';
  }

  // Wire Buttons
  document.getElementById('btn-play').addEventListener('click', () => {
    const nextIdx = Math.min(9, Math.max(0, save.unlockedLevel - 1));
    startLevel(nextIdx);
  });
  document.getElementById('btn-levels').addEventListener('click', showLevelSelect);
  document.getElementById('btn-how').addEventListener('click', () => {
    hideAllOverlays();
    overlayHow.classList.remove('hidden');
  });
  document.getElementById('btn-levels-back').addEventListener('click', showMenu);
  document.getElementById('btn-how-back').addEventListener('click', showMenu);
  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    save = { unlockedLevel: 1, completed: {}, totalScore: 0 };
    writeSave();
    showLevelSelect();
  });

  document.getElementById('btn-hint').addEventListener('click', toggleHint);
  document.getElementById('hint-close').addEventListener('click', () => hintBanner.classList.add('hidden'));
  document.getElementById('btn-sound').addEventListener('click', toggleAudio);
  document.getElementById('btn-pause').addEventListener('click', pauseGame);
  document.getElementById('btn-restart').addEventListener('click', () => startLevel(state.levelIdx));
  document.getElementById('btn-menu').addEventListener('click', showMenu);

  document.getElementById('btn-resume').addEventListener('click', resumeGame);
  document.getElementById('btn-pause-restart').addEventListener('click', () => startLevel(state.levelIdx));
  document.getElementById('btn-pause-levels').addEventListener('click', showLevelSelect);
  document.getElementById('btn-pause-menu').addEventListener('click', showMenu);

  document.getElementById('btn-next-level').addEventListener('click', () => {
    if (state.levelIdx < 9) startLevel(state.levelIdx + 1);
  });
  document.getElementById('btn-win-replay').addEventListener('click', () => startLevel(state.levelIdx));
  document.getElementById('btn-win-menu').addEventListener('click', showMenu);

  document.getElementById('btn-lose-restart').addEventListener('click', () => startLevel(state.levelIdx));
  document.getElementById('btn-lose-levels').addEventListener('click', showLevelSelect);
  document.getElementById('btn-lose-menu').addEventListener('click', showMenu);

  // Action Bar Buttons
  document.getElementById('act-rotate').addEventListener('click', rotateSelectedSplitter);
  document.getElementById('act-cycle').addEventListener('click', cycleSplitter);
  document.getElementById('act-phase-lock').addEventListener('click', activatePhaseLock);
  document.getElementById('act-facet-shift').addEventListener('click', activateFacetShift);
  document.getElementById('act-res-shield').addEventListener('click', activateResonanceShield);

  // Expose minimal test hook for automated verification if needed
  window.__GEODE_DEBUG__ = {
    startLevel,
    getState: () => state
  };

  showMenu();
  requestAnimationFrame(loop);
})();
