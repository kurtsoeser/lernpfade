# Lernpfade Mathematik

Statische Lernpfade für die HAK Steyr Abendschule.

## Lokale Entwicklung

```sh
npm run dev
npm run check:lernpfade
npm run build
```

## Lernpfad-Konventionen

- Jeder registrierte Lernpfad in `js/lernpfade-registry.js` besitzt genau einen `status`: `planned`, `in_progress` oder `complete`.
- Der Status wird anhand des tatsächlich vorhandenen Inhalts gepflegt. Hub, Kapitelübersichten, Seitennavigation und Status-Badges werden aus diesem Feld erzeugt.
- `complete` bedeutet einen fachlich ausgearbeiteten Lernpfad; `in_progress` kennzeichnet vorhandene Teil-/Entwurfsinhalte; `planned` kennzeichnet eine reine Platzhalterseite.
- Gemeinsames Layout liegt in `shared/css/`, gemeinsame Navigation sowie Tabs, Quiz, Fortschritt und Zahlenparser in `shared/js/`.
- Fachbezogene Skripte können Tab-Hooks oder Rechnerlogik ergänzen, verwenden aber die gemeinsamen globalen APIs: `switchTab`, `updateProgress`, `markComplete`, `selectQuiz`, `checkQuizGroup` und `parseNum`.
- Relative Asset-Pfade werden immer aus dem Verzeichnis der jeweiligen HTML-Datei berechnet. Neue oder geänderte Lernpfade müssen `npm run check:lernpfade` bestehen.

## Dashboard-Konventionen

- `index.html` priorisiert den zuletzt bearbeiteten Lernpfad, dessen Fortschritt lokal im Browser durch `shared/js/lernpfade-history.js` gespeichert wird. Es gibt keine Anmeldung und keinen Backend-Anteil.
- Statuszahlen, Badges und Filter lesen ausschließlich den Registry-Status `complete`, `in_progress` oder `planned`.
- Suche und Statusfilter arbeiten über die gesamte Registry. Die bewährten Ansichten „Nach Semester“ und „Nach Kapitel“ bleiben bei ungefilterter Ansicht erhalten.
- Geplante Inhalte bleiben erreichbar, werden aber über gedämpfte, gestrichelte Karten weniger stark gewichtet als direkt nutzbare Lernpfade.
- Interaktive Zustände brauchen sichtbaren Fokus, Tastaturnavigation und reduzierte Bewegung. Neue Dashboard-Komponenten verwenden dafür die Tokens und Statusklassen aus `css/lernpfade-hub.css` und `shared/css/lernpfade-status.css`.

## Lernpfad-Designkonventionen

- Die visuelle Basis aller tab-basierten Lernpfade liegt in `shared/css/lernpfade-layout.css`; globale Navigation, Kapitel-/Semesterkontext und Zurück-zur-Übersicht liegen in `shared/css/lernpfade-nav.css`.
- Hero, Stationsleiste und Fortschritt verwenden dieselbe Navy-/Blau-/Gold-Welt wie die Gesamtübersicht. Status- und Semester-Badges bleiben getrennt, damit Verfügbarkeit und Lehrplan-Zuordnung eindeutig lesbar sind.
- Inhalte, Aufgaben, Formeln, Feedback, Quiz, Charts, Rechner und Fach-Widgets nutzen wiederverwendbare helle Flächen mit gemeinsamen Radien, Abständen und Schatten. Fachbezogene Positionen und Zeichenlogik bleiben in den lokalen App-Skripten.
- Vollständige Pfade tragen die stärkste Hierarchie; `in_progress` erhält den gelben Inhaltsstatus; `planned` nutzt dieselben Bausteine, aber mit gedämpfter Typografie und gestrichelten Rahmen.
- Tabs bleiben auf kleinen Viewports horizontal scrollbar, ohne die Seite horizontal zu verbreitern. Interaktive `div`-Optionen erhalten durch `lernpfade-quiz.js` zusätzlich `role="button"`, Tab-Fokus und Enter/Leertaste-Unterstützung.
- Fokusmarken, reduzierte Bewegung, MathJax, Canvas-/Chart-Größen, Rechner-Modals und GeoGebra-Flächen dürfen durch neue UI-Regeln nicht verdeckt oder in ihrer Interaktion ersetzt werden.
