Lernpfad „Normalverteilung als Näherung“ — JavaScript-Module
===========================================================

Vor den fachlichen Modulen lädt die HTML-Datei die gemeinsamen Dateien aus
shared/js: number-parser, progress, tabs und quiz.

  01-state.js              Fachliche Zustände (Chart, Quiz)
  02-utils-parsing.js      parseProbability, fachlicher Vergleich
  tab-hooks.js             Chart-/Rechner-Hooks nach dem Tab-Wechsel
  05-binomial.js           Binomialkoeffizient-Rechner (Tab 2)
  06-chart.js              Chart.js Diagramm (Tab 2)
  07-rule-exercise.js      Faustregel-Übung (Tab 3)
  08-stetigkeit-praxis-hints.js   Stetigkeitskorrektur, Praxis, Tipp-Toggle
  09-geogebra-modal-uebungen.js   GeoGebra-Modal, Übungen A1–A3, Selbstcheck Tab 8
  10-final-quiz.js         Abschlussquiz
  11-floating-tools.js     Schwebender FAB: Taschenrechner + GeoGebra-Popup
  12-init.js               DOMContentLoaded
  13–16                    Fachliche Rechner, Widgets und PDF-Export

Hinweis: Kein ES-Module-Build nötig — die Dateien nutzen gemeinsame globale Funktionen
(wie im ursprünglichen Einzel-Skript). So funktioniert die Seite auch ohne Bundler.

CSS und Navigation liegen projektweit unter shared/css.
