// Shared Game Constants & Configuration for Geode Interferometer
window.GEODE_CONSTANTS = {
  CANVAS_WIDTH: 1000,
  CANVAS_HEIGHT: 600,
  SAVE_KEY: 'geode_interferometer_save_v1',

  // Wave & Splitter Phases (0 = 0°, 1 = 90°, 2 = 180°, 3 = 270°)
  PHASE_LABELS: ['0°', '90°', '180°', '270°'],
  PHASE_COLORS: ['#38bdf8', '#a855f7', '#fbbf24', '#10b981'],

  // Color Barrier Palette
  BARRIER_COLORS: {
    red: '#f43f5e',
    amber: '#f59e0b',
    cyan: '#38bdf8'
  },

  // Special Crystal Action Costs & Cooldowns
  ACTIONS: {
    PHASE_LOCK: { cost: 25, duration: 5.0, cooldown: 8.0 },
    FACET_SHIFT: { cost: 30, cooldown: 6.0 },
    RESONANCE_SHIELD: { cost: 35, duration: 7.0, cooldown: 10.0 }
  }
};
