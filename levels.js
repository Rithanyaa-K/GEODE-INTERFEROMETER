// 10 Hand-Crafted Solvable Levels for Geode Interferometer
// Logical Canvas: 1000 x 600

window.GEODE_LEVELS = [
  // LEVEL 1 – First Reflection
  {
    id: 1,
    name: 'First Reflection',
    subtitle: 'Move and rotate quartz splitters to cancel the destructive ripple.',
    hint: 'Select the splitter on Socket S1 (or move one to S2) and press Space to rotate it until its phase is +180° (Need 180° at the target).',
    maxMoves: null,
    startEnergy: 50,
    instabilityRate: 0,
    nodes: {
      E1: { x: 110, y: 300, type: 'emitter' },
      S1: { x: 340, y: 300, type: 'socket', label: 'S1' },
      S2: { x: 560, y: 300, type: 'socket', label: 'S2' },
      S3: { x: 560, y: 150, type: 'socket', label: 'S3' },
      T1: { x: 860, y: 150, type: 'target' },
      D1: { x: 860, y: 450, type: 'sink' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'S2' },
      { from: 'S1', to: 'S3' },
      { from: 'S2', to: 'D1' },
      { from: 'S3', to: 'T1' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 2.2, speed: 190, energy: 20 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 0 },
      { id: 'SP2', socket: 'S2', rot: 1 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' }
    ],
    barriers: [],
    shards: []
  },

  // LEVEL 2 – Double Path
  {
    id: 2,
    name: 'Double Path',
    subtitle: 'Clear both crystal channels within 6 splitter moves.',
    hint: 'Move SP1 to S2 and rotate it to +180° to clear Top Target. Move SP2 to S4 and rotate to +90° (with Emitter E2 at 90°) to reach 180° or match the target!',
    maxMoves: 6,
    startEnergy: 50,
    instabilityRate: 0,
    nodes: {
      E1: { x: 100, y: 170, type: 'emitter' },
      E2: { x: 100, y: 430, type: 'emitter' },
      S1: { x: 320, y: 170, type: 'socket', label: 'S1' },
      S2: { x: 550, y: 170, type: 'socket', label: 'S2' },
      S3: { x: 320, y: 430, type: 'socket', label: 'S3' },
      S4: { x: 550, y: 430, type: 'socket', label: 'S4' },
      T1: { x: 870, y: 120, type: 'target' },
      T2: { x: 870, y: 480, type: 'target' },
      D1: { x: 870, y: 260, type: 'sink' },
      D2: { x: 870, y: 340, type: 'sink' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'S2' },
      { from: 'S2', to: 'T1' },
      { from: 'S2', to: 'D1' },
      { from: 'E2', to: 'S3' },
      { from: 'S3', to: 'S4' },
      { from: 'S4', to: 'T2' },
      { from: 'S4', to: 'D2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 2.3, speed: 195, energy: 20 },
      { id: 'E2', node: 'E2', phase: 1, interval: 2.5, speed: 195, energy: 20 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 0 },
      { id: 'SP2', socket: 'S3', rot: 0 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' }
    ],
    barriers: [],
    shards: []
  },

  // LEVEL 3 – Quartz Timing
  {
    id: 3,
    name: 'Quartz Timing',
    subtitle: 'Observe Red and Amber barrier cycles to slip waves through safely.',
    hint: 'Red blocks when lit; Amber opens only briefly! Align SP1 at S2 (+180°) and use Phase Lock (1) if you want to freeze barrier timing.',
    maxMoves: null,
    startEnergy: 60,
    instabilityRate: 0,
    nodes: {
      E1: { x: 100, y: 300, type: 'emitter' },
      S1: { x: 280, y: 300, type: 'socket', label: 'S1' },
      S2: { x: 480, y: 180, type: 'socket', label: 'S2' },
      S3: { x: 480, y: 420, type: 'socket', label: 'S3' },
      B1: { x: 670, y: 180, type: 'node' },
      B2: { x: 670, y: 420, type: 'node' },
      T1: { x: 880, y: 180, type: 'target' },
      T2: { x: 880, y: 420, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'S2' },
      { from: 'S1', to: 'S3' },
      { from: 'S2', to: 'B1' },
      { from: 'B1', to: 'T1' },
      { from: 'S3', to: 'B2' },
      { from: 'B2', to: 'T2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 2.0, speed: 205, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 0 },
      { id: 'SP2', socket: 'S3', rot: 1 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 2, mode: 'single', label: 'Ripple 180°' }
    ],
    barriers: [
      { id: 'BR1', node: 'B1', color: 'red', period: 4.5, activeRatio: 0.45, offset: 0.0 },
      { id: 'BR2', node: 'B2', color: 'amber', period: 4.2, activeRatio: 0.35, offset: 0.4 }
    ],
    shards: []
  },

  // LEVEL 4 – Cyan Reflection
  {
    id: 4,
    name: 'Cyan Reflection',
    subtitle: 'Cyan barriers redirect waves into alternate channels. Plan the bounce!',
    hint: 'Send the wave through Cyan Barrier C1 when active to bounce it toward S3, then rotate S3 to +90° to cancel T1.',
    maxMoves: null,
    startEnergy: 55,
    instabilityRate: 0,
    nodes: {
      E1: { x: 100, y: 180, type: 'emitter' },
      S1: { x: 310, y: 180, type: 'socket', label: 'S1' },
      C1: { x: 540, y: 180, type: 'node' },
      S2: { x: 760, y: 180, type: 'socket', label: 'S2' },
      S3: { x: 540, y: 420, type: 'socket', label: 'S3' },
      T1: { x: 870, y: 420, type: 'target' },
      T2: { x: 870, y: 180, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'C1' },
      { from: 'C1', to: 'S2' },
      { from: 'C1', to: 'S3', cyanOnly: true },
      { from: 'S2', to: 'T2' },
      { from: 'S3', to: 'T1' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 1, interval: 2.0, speed: 210, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 1 },
      { id: 'SP2', socket: 'S3', rot: 0 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 2, mode: 'single', label: 'Ripple 180°' }
    ],
    barriers: [
      { id: 'BC1', node: 'C1', color: 'cyan', period: 4.4, activeRatio: 0.55, offset: 0.0, redirectTo: 'S3' }
    ],
    shards: [],
    energyOrb: { x: 650, y: 300, radius: 18 }
  },

  // LEVEL 5 – Resonant Shards
  {
    id: 5,
    name: 'Resonant Shards',
    subtitle: 'Avoid active crimson shards or use Resonance Shield (3) to protect the path.',
    hint: 'Route waves via the upper S2 path when Shard SH1 is active, or activate Resonance Shield (3) to pass safely through the lower channel.',
    maxMoves: null,
    startEnergy: 65,
    instabilityRate: 0,
    nodes: {
      E1: { x: 100, y: 300, type: 'emitter' },
      S1: { x: 280, y: 300, type: 'socket', label: 'S1' },
      S2: { x: 500, y: 140, type: 'socket', label: 'S2' },
      S3: { x: 500, y: 460, type: 'socket', label: 'S3' },
      N1: { x: 690, y: 300, type: 'node' },
      T1: { x: 880, y: 140, type: 'target' },
      T2: { x: 880, y: 460, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'S2' },
      { from: 'S1', to: 'S3' },
      { from: 'S2', to: 'T1' },
      { from: 'S2', to: 'N1' },
      { from: 'S3', to: 'T2' },
      { from: 'N1', to: 'T2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 2.1, speed: 205, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 0 },
      { id: 'SP2', socket: 'S2', rot: 2 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 1, mode: 'single', label: 'Ripple 90°' }
    ],
    barriers: [],
    shards: [
      { id: 'SH1', x: 500, y: 380, radius: 95, period: 4.6, activeRatio: 0.55, offset: 0.0 },
      { id: 'SH2', x: 690, y: 200, radius: 75, period: 5.0, activeRatio: 0.45, offset: 0.5 }
    ]
  },

  // LEVEL 6 – Three-Node Interference
  {
    id: 6,
    name: 'Three-Node Interference',
    subtitle: 'Align three splitters across Red, Amber, and Cyan barriers.',
    hint: 'T2 is a Dual-Wave Target! Send two waves with a 180° phase difference into T2 while cancelling T1.',
    maxMoves: null,
    startEnergy: 65,
    instabilityRate: 0,
    nodes: {
      E1: { x: 90, y: 200, type: 'emitter' },
      E2: { x: 90, y: 420, type: 'emitter' },
      S1: { x: 270, y: 200, type: 'socket', label: 'S1' },
      S2: { x: 270, y: 420, type: 'socket', label: 'S2' },
      C1: { x: 480, y: 200, type: 'node' },
      B1: { x: 480, y: 420, type: 'node' },
      S3: { x: 660, y: 310, type: 'socket', label: 'S3' },
      B2: { x: 660, y: 130, type: 'node' },
      T1: { x: 880, y: 130, type: 'target' },
      T2: { x: 880, y: 370, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'C1' },
      { from: 'C1', to: 'B2' },
      { from: 'C1', to: 'S3', cyanOnly: true },
      { from: 'B2', to: 'T1' },
      { from: 'E2', to: 'S2' },
      { from: 'S2', to: 'B1' },
      { from: 'B1', to: 'S3' },
      { from: 'S3', to: 'T2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 2.2, speed: 215, energy: 25 },
      { id: 'E2', node: 'E2', phase: 2, interval: 2.2, speed: 215, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 2 },
      { id: 'SP2', socket: 'S2', rot: 0 },
      { id: 'SP3', socket: 'S3', rot: 0 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 0, mode: 'dual', label: 'Dual Δ180°' }
    ],
    barriers: [
      { id: 'BC1', node: 'C1', color: 'cyan', period: 4.5, activeRatio: 0.5, offset: 0.0, redirectTo: 'S3' },
      { id: 'BR1', node: 'B1', color: 'red', period: 4.0, activeRatio: 0.4, offset: 0.3 },
      { id: 'BA1', node: 'B2', color: 'amber', period: 4.8, activeRatio: 0.35, offset: 0.1 }
    ],
    shards: []
  },

  // LEVEL 7 – Shifting Geode
  {
    id: 7,
    name: 'Shifting Geode',
    subtitle: 'Channels shift open and closed while resonant shards patrol the cavern.',
    hint: 'Watch the dashed shifting channels! Move SP1/SP2 between S2 and S3 as channels open, and dodge the moving shard.',
    maxMoves: null,
    startEnergy: 70,
    instabilityRate: 0.3,
    nodes: {
      E1: { x: 100, y: 300, type: 'emitter' },
      S1: { x: 280, y: 300, type: 'socket', label: 'S1' },
      S2: { x: 480, y: 150, type: 'socket', label: 'S2' },
      S3: { x: 480, y: 450, type: 'socket', label: 'S3' },
      S4: { x: 690, y: 300, type: 'socket', label: 'S4' },
      T1: { x: 880, y: 150, type: 'target' },
      T2: { x: 880, y: 450, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'S2', shiftPeriod: 7.0, shiftOffset: 0.0 },
      { from: 'S1', to: 'S3', shiftPeriod: 7.0, shiftOffset: 0.5 },
      { from: 'S2', to: 'T1' },
      { from: 'S2', to: 'S4' },
      { from: 'S3', to: 'T2' },
      { from: 'S3', to: 'S4' },
      { from: 'S4', to: 'T1' },
      { from: 'S4', to: 'T2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 1.9, speed: 220, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 0 },
      { id: 'SP2', socket: 'S4', rot: 2 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 1, mode: 'single', label: 'Ripple 90°' }
    ],
    barriers: [],
    shards: [
      {
        id: 'SH1', x: 585, y: 180, radius: 78, period: 3.8, activeRatio: 0.55, offset: 0.0,
        movePath: [{ x: 585, y: 180 }, { x: 585, y: 420 }], moveSpeed: 0.55
      }
    ]
  },

  // LEVEL 8 – Crystal Maze
  {
    id: 8,
    name: 'Crystal Maze',
    subtitle: 'Navigate interconnected crystal conduits with limited starting energy.',
    hint: 'Only 35 starting energy! Route E1 through S1 -> S3 -> S5 for T2, and use Cyan C1 to feed T1.',
    maxMoves: null,
    startEnergy: 35,
    instabilityRate: 0.25,
    nodes: {
      E1: { x: 90, y: 300, type: 'emitter' },
      S1: { x: 250, y: 300, type: 'socket', label: 'S1' },
      S2: { x: 420, y: 140, type: 'socket', label: 'S2' },
      S3: { x: 420, y: 460, type: 'socket', label: 'S3' },
      C1: { x: 600, y: 140, type: 'node' },
      S4: { x: 600, y: 300, type: 'socket', label: 'S4' },
      S5: { x: 600, y: 460, type: 'socket', label: 'S5' },
      T1: { x: 880, y: 140, type: 'target' },
      T2: { x: 880, y: 460, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'S2' },
      { from: 'S1', to: 'S3' },
      { from: 'S2', to: 'C1' },
      { from: 'C1', to: 'T1' },
      { from: 'C1', to: 'S4', cyanOnly: true },
      { from: 'S3', to: 'S5' },
      { from: 'S3', to: 'S4' },
      { from: 'S4', to: 'T1' },
      { from: 'S4', to: 'T2' },
      { from: 'S5', to: 'T2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 1, interval: 2.0, speed: 225, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 0 },
      { id: 'SP2', socket: 'S2', rot: 1 },
      { id: 'SP3', socket: 'S4', rot: 2 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 2, mode: 'single', label: 'Ripple 180°' }
    ],
    barriers: [
      { id: 'BC1', node: 'C1', color: 'cyan', period: 4.2, activeRatio: 0.5, offset: 0.2, redirectTo: 'S4' }
    ],
    shards: [
      { id: 'SH1', x: 510, y: 300, radius: 75, period: 4.5, activeRatio: 0.5, offset: 0.0 }
    ]
  },

  // LEVEL 9 – Resonance Storm
  {
    id: 9,
    name: 'Resonance Storm',
    subtitle: 'Cancel 3 destructive ripples before the cavern storm fills Instability!',
    hint: 'Use Resonance Shield (3) when shards flare, and Phase Lock (1) to align the Amber & Red barriers.',
    maxMoves: null,
    startEnergy: 75,
    instabilityRate: 0.75,
    nodes: {
      E1: { x: 90, y: 170, type: 'emitter' },
      E2: { x: 90, y: 430, type: 'emitter' },
      S1: { x: 270, y: 170, type: 'socket', label: 'S1' },
      S2: { x: 270, y: 430, type: 'socket', label: 'S2' },
      B1: { x: 460, y: 170, type: 'node' },
      C1: { x: 460, y: 300, type: 'node' },
      B2: { x: 460, y: 430, type: 'node' },
      S3: { x: 660, y: 300, type: 'socket', label: 'S3' },
      T1: { x: 880, y: 120, type: 'target' },
      T2: { x: 880, y: 300, type: 'target' },
      T3: { x: 880, y: 480, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'B1' },
      { from: 'S1', to: 'C1' },
      { from: 'B1', to: 'T1' },
      { from: 'E2', to: 'S2' },
      { from: 'S2', to: 'C1' },
      { from: 'S2', to: 'B2' },
      { from: 'B2', to: 'T3' },
      { from: 'C1', to: 'S3' },
      { from: 'C1', to: 'T2', cyanOnly: true },
      { from: 'S3', to: 'T2' },
      { from: 'S3', to: 'T1' },
      { from: 'S3', to: 'T3' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 1.9, speed: 230, energy: 25 },
      { id: 'E2', node: 'E2', phase: 2, interval: 2.1, speed: 230, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 2 },
      { id: 'SP2', socket: 'S2', rot: 0 },
      { id: 'SP3', socket: 'S3', rot: 1 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 1, mode: 'single', label: 'Ripple 90°' },
      { id: 'T3', node: 'T3', ripplePhase: 2, mode: 'single', label: 'Ripple 180°' }
    ],
    barriers: [
      { id: 'BR1', node: 'B1', color: 'red', period: 3.6, activeRatio: 0.42, offset: 0.0 },
      { id: 'BC1', node: 'C1', color: 'cyan', period: 4.1, activeRatio: 0.5, offset: 0.3, redirectTo: 'T2' },
      { id: 'BA1', node: 'B2', color: 'amber', period: 3.9, activeRatio: 0.38, offset: 0.2 }
    ],
    shards: [
      { id: 'SH1', x: 660, y: 190, radius: 78, period: 3.8, activeRatio: 0.5, offset: 0.0 },
      { id: 'SH2', x: 660, y: 410, radius: 78, period: 4.2, activeRatio: 0.5, offset: 0.5 }
    ]
  },

  // LEVEL 10 – The Grand Geode Core
  {
    id: 10,
    name: 'The Grand Geode Core',
    subtitle: 'Cancel all 3 major nodes to awaken the Central Crystal Core!',
    hint: 'Clear T1, T2, and T3 first! Use Facet Shift (2) and Resonance Shield (3) to master the moving shards and shifting emitter phases.',
    maxMoves: null,
    startEnergy: 80,
    instabilityRate: 0.5,
    hasCore: true,
    nodes: {
      E1: { x: 90, y: 150, type: 'emitter' },
      E2: { x: 90, y: 450, type: 'emitter' },
      S1: { x: 260, y: 150, type: 'socket', label: 'S1' },
      S2: { x: 260, y: 450, type: 'socket', label: 'S2' },
      B1: { x: 430, y: 150, type: 'node' },
      C1: { x: 430, y: 300, type: 'node' },
      B2: { x: 430, y: 450, type: 'node' },
      S3: { x: 610, y: 150, type: 'socket', label: 'S3' },
      S4: { x: 610, y: 300, type: 'socket', label: 'S4' },
      S5: { x: 610, y: 450, type: 'socket', label: 'S5' },
      CORE: { x: 760, y: 300, type: 'core' },
      T1: { x: 890, y: 130, type: 'target' },
      T2: { x: 890, y: 300, type: 'target' },
      T3: { x: 890, y: 470, type: 'target' }
    },
    channels: [
      { from: 'E1', to: 'S1' },
      { from: 'S1', to: 'B1' },
      { from: 'S1', to: 'C1' },
      { from: 'B1', to: 'S3' },
      { from: 'E2', to: 'S2' },
      { from: 'S2', to: 'C1' },
      { from: 'S2', to: 'B2' },
      { from: 'B2', to: 'S5' },
      { from: 'C1', to: 'S4' },
      { from: 'C1', to: 'S3', cyanOnly: true },
      { from: 'S3', to: 'T1' },
      { from: 'S3', to: 'CORE' },
      { from: 'S4', to: 'CORE' },
      { from: 'S5', to: 'T3' },
      { from: 'S5', to: 'CORE' },
      { from: 'CORE', to: 'T2' }
    ],
    emitters: [
      { id: 'E1', node: 'E1', phase: 0, interval: 1.85, speed: 235, energy: 25, phaseCycle: true },
      { id: 'E2', node: 'E2', phase: 2, interval: 2.05, speed: 235, energy: 25 }
    ],
    splitters: [
      { id: 'SP1', socket: 'S1', rot: 2 },
      { id: 'SP2', socket: 'S2', rot: 0 },
      { id: 'SP3', socket: 'S3', rot: 0 },
      { id: 'SP4', socket: 'S4', rot: 1 }
    ],
    targets: [
      { id: 'T1', node: 'T1', ripplePhase: 0, mode: 'single', label: 'Ripple 0°' },
      { id: 'T2', node: 'T2', ripplePhase: 0, mode: 'dual', label: 'Core Δ180°' },
      { id: 'T3', node: 'T3', ripplePhase: 1, mode: 'single', label: 'Ripple 90°' }
    ],
    barriers: [
      { id: 'BR1', node: 'B1', color: 'red', period: 3.8, activeRatio: 0.4, offset: 0.0 },
      { id: 'BC1', node: 'C1', color: 'cyan', period: 4.3, activeRatio: 0.5, offset: 0.25, redirectTo: 'S3' },
      { id: 'BA1', node: 'B2', color: 'amber', period: 4.0, activeRatio: 0.38, offset: 0.15 }
    ],
    shards: [
      {
        id: 'SH1', x: 740, y: 180, radius: 72, period: 3.8, activeRatio: 0.5, offset: 0.0,
        movePath: [{ x: 740, y: 180 }, { x: 740, y: 420 }], moveSpeed: 0.5
      }
    ]
  }
];
