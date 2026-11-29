(function () {
  function getCompleted() {
    if (typeof completedSections !== 'undefined' && completedSections instanceof Set) {
      return completedSections;
    }
    if (!(window.completedSections instanceof Set)) {
      window.completedSections = new Set();
    }
    return window.completedSections;
  }

  function getTotal() {
    var explicit = Number(
      typeof TOTAL_SECTIONS !== 'undefined' ? TOTAL_SECTIONS : window.TOTAL_SECTIONS
    );
    if (Number.isFinite(explicit) && explicit > 0) return explicit;
    return document.querySelectorAll('.tab-panel').length;
  }

  function update() {
    var completed = getCompleted();
    var total = getTotal();
    var pct = total ? Math.min(100, Math.round((completed.size / total) * 100)) : 0;
    var fill = document.getElementById('progressFill');
    var percent = document.getElementById('progressPercent');
    var text = document.getElementById('progressText');
    if (fill) fill.style.width = pct + '%';
    if (percent) percent.textContent = pct + ' %';
    if (text) {
      var verb = document.body.getAttribute('data-progress-verb') || 'abgeschlossen';
      text.textContent =
        'Station ' + completed.size + ' von ' + total + ' ' + verb;
    }
    document.querySelectorAll('.tab-btn').forEach(function (button, index) {
      button.classList.toggle('completed-tab', completed.has(index + 1));
    });
    if (window.LernpfadeHistory && document.body) {
      window.LernpfadeHistory.remember(
        document.body.getAttribute('data-current-page'),
        { percent: pct, completed: completed.size, total: total }
      );
    }
    return pct;
  }

  function markComplete(sectionNumber) {
    getCompleted().add(Number(sectionNumber));
    return update();
  }

  window.LernpfadeProgress = {
    getCompleted: getCompleted,
    update: update,
    markComplete: markComplete
  };
  window.updateProgress = update;
  window.markComplete = markComplete;
})();
