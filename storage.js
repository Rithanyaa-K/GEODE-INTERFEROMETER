// LocalStorage Persistence Manager for Geode Interferometer
window.GeodeStorage = {
  load() {
    const key = window.GEODE_CONSTANTS.SAVE_KEY;
    try {
      const raw = localStorage.getItem(key);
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
  },

  save(data) {
    const key = window.GEODE_CONSTANTS.SAVE_KEY;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {}
  },

  reset() {
    const fresh = { unlockedLevel: 1, completed: {}, totalScore: 0 };
    this.save(fresh);
    return fresh;
  }
};
