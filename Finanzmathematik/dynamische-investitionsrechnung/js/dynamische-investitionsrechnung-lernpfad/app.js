/**
 * Lernpfad: Dynamische Investitionsrechnung
 */
var TOTAL_SECTIONS = 11;
var completedSections = new Set();
var currentTab = 0;

function switchTab(idx) {
  if (!window.LernpfadeTabs.activate(idx)) return;


  completedSections.add(idx + 1);
  updateProgress();

  if (idx === 1 && typeof window.kwKurveRedraw === 'function') {
    requestAnimationFrame(function () {
      window.kwKurveRedraw();
    });
  }
}





function checkDynQuiz() {
  var quizIds = ['di_q1', 'di_q2', 'di_q3', 'di_q4', 'di_q5'];
  var allCorrect = true;
  quizIds.forEach(function (qid) {
    var container = document.querySelector('[data-quiz="' + qid + '"]');
    if (!container) return;
    var correct = parseInt(container.dataset.correct, 10);
    var selected = container.querySelector('.quiz-option.selected');
    var fb = document.getElementById('fb_' + qid);

    container.querySelectorAll('.quiz-option').forEach(function (o) {
      o.classList.remove('correct-answer', 'wrong-answer');
    });

    if (!selected) {
      if (fb) {
        fb.className = 'feedback incorrect';
        fb.style.display = 'block';
        fb.textContent = 'Bitte eine Antwort auswählen.';
      }
      allCorrect = false;
      return;
    }

    var idx = parseInt(selected.dataset.idx, 10);
    if (idx === correct) {
      container.querySelectorAll('.quiz-option').forEach(function (o) {
        o.classList.remove('selected');
      });
      selected.classList.add('correct-answer');
      if (fb) {
        fb.className = 'feedback correct';
        fb.style.display = 'block';
        fb.textContent = '\u2705 Richtig!';
      }
    } else {
      selected.classList.add('wrong-answer');
      container.querySelectorAll('.quiz-option')[correct].classList.add('correct-answer');
      if (fb) {
        fb.className = 'feedback incorrect';
        fb.style.display = 'block';
        fb.textContent =
          '\u274c Leider falsch. Die zutreffende Antwort ist markiert.';
      }
      allCorrect = false;
    }
  });

  var sum = document.getElementById('fb_di_quiz_summary');
  if (sum) {
    sum.style.display = 'block';
    if (allCorrect) {
      sum.className = 'feedback correct';
      sum.textContent =
        '\u2705 Alle f\u00fcnf Antworten richtig \u2014 Kapitalwert, IKV und MIRR sitzen!';
    } else {
      sum.className = 'feedback hint';
      sum.textContent =
        'Noch nicht alle Antworten richtig. Die gr\u00fcn markierten Optionen sind die korrekten L\u00f6sungen.';
    }
  }
}

document.addEventListener('DOMContentLoaded', function () {
  switchTab(0);
});
