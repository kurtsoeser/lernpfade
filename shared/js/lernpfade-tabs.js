(function () {
  function activate(index) {
    var panels = document.querySelectorAll('.tab-panel');
    var buttons = document.querySelectorAll('.tab-btn');
    var idx = Number(index);
    if (!Number.isInteger(idx) || idx < 0 || idx >= panels.length) return false;
    window.currentTab = idx;
    panels.forEach(function (panel, panelIndex) {
      panel.classList.toggle('active', panelIndex === idx);
    });
    buttons.forEach(function (button, buttonIndex) {
      button.classList.toggle('active', buttonIndex === idx);
      button.setAttribute('aria-selected', buttonIndex === idx ? 'true' : 'false');
    });
    var bar = document.querySelector('.tab-bar');
    if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (window.MathJax && MathJax.typesetPromise) {
      var panel = document.getElementById('panel' + idx);
      if (panel) MathJax.typesetPromise([panel]).catch(function () {});
    }
    if (typeof window.onLernpfadTabChange === 'function') {
      window.onLernpfadTabChange(idx);
    }
    return true;
  }

  function visit(index) {
    if (!activate(index)) return false;
    if (window.LernpfadeProgress) {
      window.LernpfadeProgress.markComplete(Number(index) + 1);
    }
    return true;
  }

  window.LernpfadeTabs = {
    activate: activate,
    visit: visit
  };
  window.switchTab = visit;

  document.addEventListener('DOMContentLoaded', function () {
    if (window.switchTab !== visit) return;
    var activeIndex = Array.prototype.findIndex.call(
      document.querySelectorAll('.tab-btn'),
      function (button) {
        return button.classList.contains('active');
      }
    );
    visit(activeIndex < 0 ? 0 : activeIndex);
  });
})();
