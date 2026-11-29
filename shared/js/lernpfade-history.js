(function () {
  var STORAGE_KEY = 'lernpfade.learning.v1';
  var memory = null;

  function emptyState() {
    return {
      lastPathId: null,
      paths: {}
    };
  }

  function read() {
    if (memory) return memory;
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      memory = stored ? JSON.parse(stored) : emptyState();
      if (!memory || typeof memory !== 'object') memory = emptyState();
      if (!memory.paths || typeof memory.paths !== 'object') memory.paths = {};
    } catch (error) {
      memory = emptyState();
    }
    return memory;
  }

  function write(state) {
    memory = state;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Der aktuelle Seitenstand bleibt in memory verfügbar, falls Storage blockiert ist.
    }
  }

  function visit(pathId) {
    if (!pathId) return;
    var state = read();
    var existing = state.paths[pathId] || {};
    state.lastPathId = pathId;
    state.paths[pathId] = {
      percent: Number(existing.percent) || 0,
      completed: Number(existing.completed) || 0,
      total: Number(existing.total) || 0,
      visitedAt: Date.now()
    };
    write(state);
    window.dispatchEvent(new CustomEvent('lernpfade:history'));
  }

  function remember(pathId, progress) {
    if (!pathId) return;
    var state = read();
    state.lastPathId = pathId;
    state.paths[pathId] = {
      percent: Math.max(0, Math.min(100, Number(progress.percent) || 0)),
      completed: Number(progress.completed) || 0,
      total: Number(progress.total) || 0,
      visitedAt: Date.now()
    };
    write(state);
    window.dispatchEvent(new CustomEvent('lernpfade:history'));
  }

  function get(pathId) {
    return read().paths[pathId] || null;
  }

  function latest() {
    return read().lastPathId ? get(read().lastPathId) : null;
  }

  window.LernpfadeHistory = {
    read: read,
    visit: visit,
    remember: remember,
    get: get,
    latest: latest,
    key: STORAGE_KEY
  };
})();
