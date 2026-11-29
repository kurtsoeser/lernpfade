function switchTab(idx) {
  if (!window.LernpfadeTabs.activate(idx)) return;

  // Init chart on first visit to tab 1
  if (idx === 1 && !chartInitialized) {
    chartInitialized = true;
    setTimeout(() => updateMainChart(), 100);
  }
  if (idx === 1) {
    setTimeout(() => updateBinomialCoefficient(), 120);
  }
  // Ensure chart resizes
  if (idx === 1 && mainChart) {
    setTimeout(() => mainChart.resize(), 50);
  }

  if (idx === 3 && typeof skWidgetResize === 'function') {
    setTimeout(() => skWidgetResize(), 80);
  }

  if (typeof nvRechnerRedrawAll === 'function') {
    setTimeout(() => nvRechnerRedrawAll(), 100);
  }
}
