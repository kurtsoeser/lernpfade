/**
 * Lernpfad: Kurs- und Rentabilitätsrechnung (Platzhalter — Inhalt folgt)
 */
var TOTAL_SECTIONS = 3;
var completedSections = new Set();
var currentTab = 0;

function switchTab(idx) {
  if (!window.LernpfadeTabs.activate(idx)) return;


  completedSections.add(idx + 1);
  updateProgress();

  }



document.addEventListener('DOMContentLoaded', function () {
  switchTab(0);
});
