(function () {
  function select(element) {
    var parent = element && element.closest('.quiz-options');
    if (!parent) return false;
    parent.querySelectorAll('.quiz-option').forEach(function (option) {
      option.classList.remove('selected', 'correct-answer', 'wrong-answer');
    });
    element.classList.add('selected');
    return true;
  }

  function checkGroup(tabIndex, quizIds, options) {
    var settings = options || {};
    var allCorrect = true;
    (quizIds || []).forEach(function (quizId) {
      var container = document.querySelector('[data-quiz="' + quizId + '"]');
      if (!container) return;
      var correct = Number(container.dataset.correct);
      var selected = container.querySelector('.quiz-option.selected');
      var feedback = document.getElementById('fb_' + quizId);
      container.querySelectorAll('.quiz-option').forEach(function (option) {
        option.classList.remove('correct-answer', 'wrong-answer');
      });
      if (!selected) {
        if (feedback) {
          feedback.className = 'feedback incorrect';
          feedback.style.display = 'block';
          feedback.textContent = settings.missingMessage || 'Bitte wähle eine Antwort aus.';
        }
        allCorrect = false;
        return;
      }
      var selectedIndex = Number(selected.dataset.idx);
      if (selectedIndex === correct) {
        container.querySelectorAll('.quiz-option').forEach(function (option) {
          option.classList.remove('selected');
        });
        selected.classList.add('correct-answer');
        if (feedback) {
          feedback.className = 'feedback correct';
          feedback.style.display = 'block';
          feedback.textContent = settings.correctMessage || '\u2705 Richtig!';
        }
      } else {
        selected.classList.add('wrong-answer');
        var correctOption = container.querySelectorAll('.quiz-option')[correct];
        if (correctOption) correctOption.classList.add('correct-answer');
        if (feedback) {
          feedback.className = 'feedback incorrect';
          feedback.style.display = 'block';
          feedback.textContent =
            settings.incorrectMessage ||
            '\u274c Leider falsch. Die richtige Antwort ist markiert.';
        }
        allCorrect = false;
      }
    });
    if (allCorrect && settings.complete !== false && window.LernpfadeProgress) {
      window.LernpfadeProgress.markComplete(Number(tabIndex) + 1);
    }
    return allCorrect;
  }

  window.LernpfadeQuiz = {
    select: select,
    checkGroup: checkGroup
  };
  window.selectQuiz = select;
  window.checkQuizGroup = checkGroup;

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.quiz-option, .bar-pick, .pct-option').forEach(function (option) {
      if (option.matches('button, input, select, a')) return;
      option.setAttribute('role', 'button');
      option.setAttribute('tabindex', '0');
      option.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        option.click();
      });
    });
  });
})();
