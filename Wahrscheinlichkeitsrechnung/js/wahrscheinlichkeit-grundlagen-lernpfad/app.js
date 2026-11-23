/**
 * Lernpfad: Kombinatorik & Grundlagen der Wahrscheinlichkeit
 */
const TOTAL_SECTIONS = 8;
let completedSections = new Set();
let currentTab = 0;
let wgWidgetsInit = false;

let currentFQ = 0;
let fqAnswers = [];

function parseNum(str) {
  return parseFloat(String(str).replace(',', '.').trim());
}

function approxEq(a, b, tol) {
  return Math.abs(a - b) <= (tol || 0.001);
}

function parseFractionOrDecimal(str) {
  str = String(str).trim().replace(/\s/g, '');
  if (!str) return NaN;
  str = str.replace(',', '.');
  if (str.indexOf('/') >= 0) {
    var p = str.split('/');
    if (p.length !== 2) return NaN;
    return parseNum(p[0]) / parseNum(p[1]);
  }
  return parseNum(str);
}

// ══════════════════════════════════════════════
// Fakultät & Binomialkoeffizient (BigInt)
// ══════════════════════════════════════════════
function factorialBigInt(n) {
  var ni = Math.floor(Number(n));
  if (!Number.isFinite(ni) || ni < 0) return null;
  if (ni === 0) return 1n;
  var r = 1n;
  for (var i = 2n; i <= BigInt(ni); i++) r *= i;
  return r;
}

function binomialCoefficientBigInt(n, k) {
  var nn = Math.floor(Number(n));
  var kk = Math.floor(Number(k));
  if (!Number.isFinite(nn) || !Number.isFinite(kk)) return null;
  if (kk < 0 || kk > nn) return 0n;
  if (kk === 0 || kk === nn) return 1n;
  if (kk > nn - kk) kk = nn - kk;
  var c = 1n;
  for (var i = 0n; i < BigInt(kk); i++) {
    c = (c * (BigInt(nn) - i)) / (i + 1n);
  }
  return c;
}

function switchTab(idx) {
  currentTab = idx;
  document.querySelectorAll('.tab-panel').forEach(function (p, i) {
    p.classList.toggle('active', i === idx);
  });
  document.querySelectorAll('.tab-btn').forEach(function (b, i) {
    b.classList.toggle('active', i === idx);
  });
  var bar = document.querySelector('.tab-bar');
  if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  if (window.MathJax && MathJax.typesetPromise) {
    var panel = document.getElementById('panel' + idx);
    if (panel) MathJax.typesetPromise([panel]).catch(function () {});
  }
}

function updateProgress() {
  var pct = Math.round((completedSections.size / TOTAL_SECTIONS) * 100);
  var fill = document.getElementById('progressFill');
  var pt = document.getElementById('progressPercent');
  var tx = document.getElementById('progressText');
  if (fill) fill.style.width = pct + '%';
  if (pt) pt.textContent = pct + ' %';
  if (tx) tx.textContent = 'Station ' + completedSections.size + ' von ' + TOTAL_SECTIONS + ' abgeschlossen';
  document.querySelectorAll('.tab-btn').forEach(function (btn, i) {
    btn.classList.toggle('completed-tab', completedSections.has(i + 1));
  });
}

function markComplete(secNum) {
  completedSections.add(secNum);
  updateProgress();
}

function selectQuiz(el) {
  var parent = el.closest('.quiz-options');
  parent.querySelectorAll('.quiz-option').forEach(function (o) {
    o.classList.remove('selected', 'correct-answer', 'wrong-answer');
  });
  el.classList.add('selected');
}

function checkQuizGroup(tabIdx, quizIds) {
  var allCorrect = true;
  quizIds.forEach(function (qid) {
    var container = document.querySelector('[data-quiz="' + qid + '"]');
    if (!container) return;
    var correct = parseInt(container.dataset.correct, 10);
    var selected = container.querySelector('.quiz-option.selected');
    var fb = document.getElementById('fb_' + qid);

    if (!selected) {
      if (fb) {
        fb.className = 'feedback incorrect';
        fb.style.display = 'block';
        fb.textContent = 'Bitte wähle eine Antwort aus.';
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
        fb.textContent = '\u274c Leider falsch. Die richtige Antwort ist markiert.';
      }
      allCorrect = false;
    }
  });

  if (allCorrect) markComplete(tabIdx + 1);
}

// ══════════════════════════════════════════════
// Interaktive Rechner (Tab 6)
// ══════════════════════════════════════════════
function initWgWidgets() {
  if (wgWidgetsInit) return;
  wgWidgetsInit = true;
  var facBtn = document.getElementById('wgCalcFac');
  var binBtn = document.getElementById('wgCalcBin');
  if (facBtn) facBtn.addEventListener('click', updateWgFactorial);
  if (binBtn) binBtn.addEventListener('click', updateWgBinomial);
  var fn = document.getElementById('wgFacN');
  var bn = document.getElementById('wgBinN');
  var bk = document.getElementById('wgBinK');
  if (bn && bk) {
    bn.addEventListener('input', function () {
      var n = parseInt(bn.value, 10);
      if (!Number.isNaN(n) && n >= 0) bk.setAttribute('max', String(n));
    });
  }
  if (fn) {
    fn.addEventListener('change', updateWgFactorial);
    fn.addEventListener('keyup', function (e) {
      if (e.key === 'Enter') updateWgFactorial();
    });
  }
  if (bn) {
    bn.addEventListener('change', updateWgBinomial);
    bn.addEventListener('keyup', function (e) {
      if (e.key === 'Enter') updateWgBinomial();
    });
  }
  if (bk) {
    bk.addEventListener('change', updateWgBinomial);
    bk.addEventListener('keyup', function (e) {
      if (e.key === 'Enter') updateWgBinomial();
    });
  }
  updateWgFactorial();
  updateWgBinomial();
}

function updateWgFactorial() {
  var el = document.getElementById('wgFacN');
  var out = document.getElementById('wgFacOut');
  if (!el || !out) return;
  var n = parseInt(el.value, 10);
  if (Number.isNaN(n) || n < 0) {
    out.textContent = 'Bitte eine natürliche Zahl \u2265 0.';
    out.style.color = 'var(--red)';
    return;
  }
  if (n > 30) {
    out.innerHTML =
      'F\u00fcr n &gt; 30 wird die Ausgabe sehr lang. Bitte w\u00e4hle n \u2264 30 (oder nutze den Taschenrechner schrittweise).';
    out.style.color = 'var(--text-light)';
    return;
  }
  var f = factorialBigInt(n);
  out.style.color = 'var(--green)';
  out.textContent = String(n) + '! = ' + f.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function updateWgBinomial() {
  var nEl = document.getElementById('wgBinN');
  var kEl = document.getElementById('wgBinK');
  var out = document.getElementById('wgBinOut');
  if (!nEl || !kEl || !out) return;
  var n = parseInt(nEl.value, 10);
  var k = parseInt(kEl.value, 10);
  if (Number.isNaN(n) || Number.isNaN(k) || n < 0 || k < 0) {
    out.textContent = 'Bitte nichtnegative ganze Zahlen.';
    out.style.color = 'var(--red)';
    return;
  }
  if (k > n) {
    out.textContent = 'Es gilt k \u2264 n. (Sonst ist \\(\\binom{n}{k}=0\\).)';
    out.style.color = 'var(--red)';
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(function () {});
    return;
  }
  if (n > 60) {
    out.textContent = 'Bitte n \u2264 60 w\u00e4hlen (Browser-Schutz).';
    out.style.color = 'var(--text-light)';
    return;
  }
  var c = binomialCoefficientBigInt(n, k);
  out.style.color = 'var(--green)';
  out.innerHTML =
    '\\(\\displaystyle\\binom{' +
    n +
    '}{' +
    k +
    '} = \\) ' +
    c.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(function () {});
}

// ══════════════════════════════════════════════
// Abschlussquiz
// ══════════════════════════════════════════════
var finalQuizData = [
  {
    type: 'combo',
    q: 'Lotto „6 aus 45“: Ein Tipp ist eine ungeordnete Auswahl. Welches Modell passt, und wie viele verschiedene Tipps gibt es?',
    opts: ['\\(45!\\)', '\\(\\binom{45}{6}\\)', '\\(45^{6}\\)', '\\(6!\\)'],
    correct: 1,
    num: 8145060,
    den: 1,
    explain: 'Kombination ohne Wiederholung: \\(\\binom{45}{6}=8145060\\). Nicht die Fakultät und nicht \\(45^6\\), weil die Reihenfolge im Tipp egal ist und keine Zahl doppelt vorkommt.'
  },
  {
    type: 'number',
    q: 'Europäisches Roulette (Felder 0 bis 36). Wie groß ist \\(P(\\text{Rot})\\)? Bruch.',
    num: 18,
    den: 37,
    explain: '18 rote Felder von 37. Die Null zählt mit, deshalb nicht \\(1/2\\).'
  },
  {
    type: 'combo',
    q: 'Roulette: Rot oder Pair (die 18 geraden Zahlen von 2 bis 36). Acht rote Felder sind gerade. Welche Rechnung, und welcher Bruch?',
    opts: [
      'Addition ohne Abzug, weil Rot und Pair sich ausschließen',
      'Addition mit Abzug des Schnitts',
      'Multiplikation, weil Rot und Pair unabhängig sind',
      'Laplace \\(1/2\\)'
    ],
    correct: 1,
    num: 28,
    den: 37,
    explain: 'Rot und Pair überschneiden sich in 8 Feldern: \\(\\frac{18}{37}+\\frac{18}{37}-\\frac{8}{37}=\\frac{28}{37}\\).'
  },
  {
    type: 'number',
    q: '52 Karten, zwei Züge ohne Zurücklegen. Wie groß ist \\(P(\\text{beide Asse})\\)? Bruch, gekürzt oder als \\(\\frac{4}{52}\\cdot\\frac{3}{51}\\) ausgerechnet.',
    num: 1,
    den: 221,
    explain: '\\(\\frac{4}{52}\\cdot\\frac{3}{51}=\\frac{12}{2652}=\\frac{1}{221}\\). Die zweite Wahrscheinlichkeit ist bedingt.'
  },
  {
    type: 'number',
    q: 'Medikament: 50 % bekommen den Wirkstoff, davon bessern sich 65 %. Von den übrigen bessern sich 55 %. Wie groß ist \\(P(\\text{Besserung})\\)?',
    num: 3,
    den: 5,
    explain: 'Zwei Pfade: \\(0{,}5\\cdot 0{,}65 + 0{,}5\\cdot 0{,}55 = 0{,}6 = \\frac{3}{5}\\).'
  },
  {
    type: 'mc',
    q: 'Ein Reißnagel landet nicht auf zwei gleich wahrscheinlichen Seiten. Womit arbeitest du?',
    opts: [
      'Laplace \\(1/2\\)',
      'relative Häufigkeit aus vielen Versuchen',
      'Binomialkoeffizient',
      'nur mit der Fakultät'
    ],
    correct: 1,
    explain: 'Ohne gleich wahrscheinliche Ergebnisse ist Laplace nicht anwendbar. Du schätzt mit der relativen Häufigkeit.'
  },
  {
    type: 'number',
    q: 'Zwei faire, unterscheidbare Würfel. Wie groß ist die Laplace-Wahrscheinlichkeit für die Augensumme 8?',
    num: 5,
    den: 36,
    explain: 'Günstig sind (2,6), (3,5), (4,4), (5,3), (6,2) — fünf von 36.'
  }
];

function buildFinalQuiz() {
  var stepper = document.getElementById('finalQuizStepper');
  if (!stepper) return;
  stepper.innerHTML = '';
  for (var i = 0; i < finalQuizData.length; i++) {
    var dot = document.createElement('div');
    dot.className = 'quiz-step-dot' + (i === 0 ? ' active' : '');
    dot.textContent = i + 1;
    dot.id = 'fqDot' + i;
    stepper.appendChild(dot);
  }
  fqAnswers = new Array(finalQuizData.length).fill(null);
  showFinalQuestion(0);
}

function captureCurrentFQ() {
  var q = finalQuizData[currentFQ];
  if (!q) return;
  var el = document.getElementById('fqNum');
  if (q.type === 'number' && el) fqAnswers[currentFQ] = el.value;
  if (q.type === 'combo' && el) {
    var prev = fqAnswers[currentFQ];
    var choice = prev && typeof prev === 'object' ? prev.choice : null;
    fqAnswers[currentFQ] = { choice: choice, text: el.value };
  }
}

function showFinalQuestion(idx) {
  currentFQ = idx;
  var q = finalQuizData[idx];
  var container = document.getElementById('finalQuizContainer');
  var saved = fqAnswers[idx];
  var html = '<div class="exercise" style="animation:fadeIn 0.3s ease;">';
  html += '<p style="font-weight:700; margin-bottom:12px;">Frage ' + (idx + 1) + ' von ' + finalQuizData.length + '</p>';
  html += '<p>' + q.q + '</p>';
  if (q.type === 'mc' || q.type === 'combo') {
    var chosen = q.type === 'combo' ? (saved && saved.choice) : saved;
    q.opts.forEach(function (opt, i) {
      var sel = chosen === i ? ' selected' : '';
      html += '<div class="quiz-option' + sel + '" onclick="selectFQ(' + i + ')">' + opt + '</div>';
    });
  }
  if (q.type === 'number' || q.type === 'combo') {
    var text = q.type === 'combo' ? (saved && saved.text ? saved.text : '') : (saved || '');
    html += '<div class="input-group" style="margin-top:14px;"><label for="fqNum">Ergebnis</label>';
    html += '<input type="text" id="fqNum" value="' + String(text).replace(/"/g, '&quot;') + '" placeholder="' + (q.placeholder || '') + '" autocomplete="off"></div>';
  }
  html += '<div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">';
  if (idx > 0) html += '<button type="button" class="btn btn-prev" onclick="goFQ(' + (idx - 1) + ')">\u2190 Zur\u00fcck</button>';
  if (idx < finalQuizData.length - 1) {
    html += '<button type="button" class="btn btn-next" onclick="goFQ(' + (idx + 1) + ')">Weiter \u2192</button>';
  } else {
    html += '<button type="button" class="btn btn-check" onclick="goFQ(\'eval\')">Auswerten \u2713</button>';
  }
  html += '</div></div>';
  container.innerHTML = html;

  document.querySelectorAll('.quiz-step-dot').forEach(function (d, i) {
    d.classList.toggle('active', i === idx);
  });

  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([container]).catch(function () {});
}

function goFQ(next) {
  captureCurrentFQ();
  if (next === 'eval') evaluateFinalQuiz();
  else showFinalQuestion(next);
}

function selectFQ(optIdx) {
  var q = finalQuizData[currentFQ];
  if (q.type === 'combo') {
    var el = document.getElementById('fqNum');
    fqAnswers[currentFQ] = { choice: optIdx, text: el ? el.value : '' };
  } else {
    fqAnswers[currentFQ] = optIdx;
  }
  document.querySelectorAll('#finalQuizContainer .quiz-option').forEach(function (o, i) {
    o.classList.toggle('selected', i === optIdx);
  });
}

function isFinalCorrect(q, ans) {
  if (q.type === 'number') return matchesFraction(ans, q.num, q.den);
  if (q.type === 'combo') {
    if (!ans || typeof ans !== 'object') return false;
    return ans.choice === q.correct && matchesFraction(ans.text, q.num, q.den);
  }
  return ans === q.correct;
}

function evaluateFinalQuiz() {
  captureCurrentFQ();
  var score = 0;
  finalQuizData.forEach(function (q, i) {
    var dot = document.getElementById('fqDot' + i);
    if (isFinalCorrect(q, fqAnswers[i])) {
      score++;
      dot.classList.add('correct-dot');
    } else {
      dot.classList.add('wrong-dot');
    }
  });

  var html = '';
  finalQuizData.forEach(function (q, i) {
    var isCorrect = isFinalCorrect(q, fqAnswers[i]);
    html += '<div class="info-box ' + (isCorrect ? 'success' : 'danger') + '" style="margin:8px 0;">';
    html += '<div class="icon">' + (isCorrect ? '\u2705' : '\u274c') + '</div><div>';
    html += '<strong>Frage ' + (i + 1) + ':</strong> ' + q.explain;
    html += '</div></div>';
  });
  document.getElementById('finalQuizContainer').innerHTML = html;

  document.getElementById('finalResult').style.display = 'block';
  document.getElementById('finalScore').textContent = score + ' von ' + finalQuizData.length + ' richtig!';

  var pct = Math.round((score / finalQuizData.length) * 100);
  var msg;
  var badges;
  if (pct === 100) {
    msg = 'Ausgezeichnet — Zählen, Laplace, Regeln und Baum sitzen.';
    badges = '<span class="earned-badge gold">Gold — Grundlagen</span>';
  } else if (pct >= 67) {
    msg = 'Sehr gut. Schau dir die markierten Fragen noch einmal mit dem passenden Beispiel an.';
    badges = '<span class="earned-badge silver">Silber — guter Stand</span>';
  } else {
    msg = 'Geh die Stationen Roulette, Lotto, Karten und Baum noch einmal an einem Beispiel durch.';
    badges = '<span class="earned-badge bronze">Bronze — weiter üben</span>';
  }
  document.getElementById('finalMessage').textContent = msg;
  document.getElementById('badgeContainer').innerHTML = badges;

  if (score >= 5) markComplete(8);

  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise().catch(function () {});
}

function resetFinalQuiz() {
  fqAnswers = new Array(finalQuizData.length).fill(null);
  document.getElementById('finalResult').style.display = 'none';
  document.querySelectorAll('.quiz-step-dot').forEach(function (d) {
    d.classList.remove('correct-dot', 'wrong-dot');
  });
  showFinalQuestion(0);
}

// ══════════════════════════════════════════════
// Übungen
// ══════════════════════════════════════════════
function parseAnswerNumber(str) {
  str = String(str == null ? '' : str).trim().replace(/\s/g, '');
  if (!str) return NaN;
  if (/^\d{1,3}(\.\d{3})+$/.test(str)) str = str.replace(/\./g, '');
  return parseFractionOrDecimal(str);
}

function matchesFraction(str, num, den) {
  var s = String(str == null ? '' : str).trim().replace(/\s/g, '');
  if (!s) return false;
  if (s.indexOf('/') >= 0) {
    var p = s.split('/');
    if (p.length !== 2) return false;
    try {
      var a = BigInt(p[0].replace(/\./g, ''));
      var b = BigInt(p[1].replace(/\./g, ''));
      if (b === 0n) return false;
      return a * BigInt(den) === b * BigInt(num);
    } catch (e) {
      return false;
    }
  }
  var v = parseAnswerNumber(s);
  if (!isFinite(v)) return false;
  var target = num / den;
  return Math.abs(v - target) <= Math.max(0.005, Math.abs(target) * 0.02);
}

function showExactFeedback(inputId, fbId, expected, okHtml, hintHtml) {
  var el = document.getElementById(inputId);
  var fb = document.getElementById(fbId);
  if (!el || !fb) return;
  var v = parseAnswerNumber(el.value);
  var ok = !Number.isNaN(v) && approxEq(v, expected, 0);
  fb.className = ok ? 'feedback correct' : 'feedback incorrect';
  fb.style.display = 'block';
  fb.innerHTML = ok ? okHtml : hintHtml;
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([fb]).catch(function () {});
}

function checkWgSeat6() {
  showExactFeedback(
    'wg_seat6',
    'fb_wg_seat6',
    720,
    '\u2705 Richtig: \\(6! = 720\\) Sitzordnungen.',
    '\u274c Tipp: \\(6\\cdot5\\cdot4\\cdot3\\cdot2\\cdot1\\).'
  );
}

function checkWgTeam10() {
  showExactFeedback(
    'wg_team10',
    'fb_wg_team10',
    120,
    '\u2705 Ja: \\(\\binom{10}{3}=\\dfrac{10\\cdot9\\cdot8}{3\\cdot2\\cdot1}=120\\).',
    '\u274c Ohne Reihenfolge: \\(\\binom{10}{3}=\\dfrac{10\\cdot9\\cdot8}{6}\\).'
  );
}

function checkWgDice8() {
  showExactFeedback(
    'wg_dice8',
    'fb_wg_dice8',
    5,
    '\u2705 Stimmt: (2,6), (3,5), (4,4), (5,3), (6,2) — fünf Ergebnisse.',
    '\u274c Liste die Paare mit Summe 8. (2,6) und (6,2) zählen beide.'
  );
}

function checkWgDice7() {
  showExactFeedback(
    'wg_dice7',
    'fb_wg_dice7',
    15,
    '\u2705 Richtig: 3 + 6 + 3 + 3 = 15.',
    '\u274c Zähle die Muster 1-1-5, 1-2-4, 1-3-3 und 2-2-3 und jeweils die Reihenfolgen.'
  );
}

function checkWgPodium() {
  showExactFeedback(
    'wg_podium',
    'fb_wg_podium',
    336,
    '\u2705 Ja: \\(8\\cdot7\\cdot6 = 336\\). Reihenfolge zählt, niemand zweimal.',
    '\u274c Platz 1 hat 8 Möglichkeiten, Platz 2 noch 7, Platz 3 noch 6.'
  );
}

function checkWgPin() {
  showExactFeedback(
    'wg_pin',
    'fb_wg_pin',
    10000,
    '\u2705 Richtig: \\(10^{4} = 10\\,000\\). Wiederholung ist erlaubt.',
    '\u274c Pro Stelle 10 Ziffern, vier Stellen: \\(10\\cdot10\\cdot10\\cdot10\\).'
  );
}

function checkWgU1() {
  var v = parseAnswerNumber(document.getElementById('wg_u1').value);
  var fb = document.getElementById('fb_wg_u1');
  if (approxEq(v, 5040, 0)) {
    fb.className = 'feedback correct';
    fb.style.display = 'block';
    fb.textContent = '\u2705 Richtig: 7! = 5040.';
  } else {
    fb.className = 'feedback incorrect';
    fb.style.display = 'block';
    fb.textContent = '\u274c Tipp: 7\u00b76\u00b75\u00b74\u00b73\u00b72\u00b71.';
  }
}

function checkWgU2() {
  var v = parseNum(document.getElementById('wg_u2').value);
  var fb = document.getElementById('fb_wg_u2');
  if (approxEq(v, 15, 0)) {
    fb.className = 'feedback correct';
    fb.style.display = 'block';
    fb.textContent = '\u2705 Ja: \\(\\binom{6}{2}=15\\) Zweiergruppen.';
  } else {
    fb.className = 'feedback incorrect';
    fb.style.display = 'block';
    fb.textContent = '\u274c \\(\\binom{6}{2}=\\dfrac{6!}{2!\\,4!}\\).';
  }
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([fb]).catch(function () {});
}

function checkWgU3() {
  var v = parseFractionOrDecimal(document.getElementById('wg_u3').value);
  var fb = document.getElementById('fb_wg_u3');
  if (approxEq(v, 1 / 3, 0.02)) {
    fb.className = 'feedback correct';
    fb.style.display = 'block';
    fb.textContent = '\u2705 Stimmt: 2 g\u00fcnstige von 6 — \\(2/6=1/3\\).';
  } else {
    fb.className = 'feedback incorrect';
    fb.style.display = 'block';
    fb.textContent = '\u274c G\u00fcnstig: 5 und 6.';
  }
}

function checkWgU4() {
  var v = parseFractionOrDecimal(document.getElementById('wg_u4').value);
  var fb = document.getElementById('fb_wg_u4');
  if (approxEq(v, 0.8, 0.02)) {
    fb.className = 'feedback correct';
    fb.style.display = 'block';
    fb.textContent = '\u2705 Richtig: 0,6 + 0,4 \u2212 0,2 = 0,8.';
  } else {
    fb.className = 'feedback incorrect';
    fb.style.display = 'block';
    fb.textContent = '\u274c Additionssatz: Summe minus Schnitt.';
  }
}

function checkWgU5() {
  var v = parseFractionOrDecimal(document.getElementById('wg_u5').value);
  var fb = document.getElementById('fb_wg_u5');
  var exp = (5 / 8) * (4 / 7);
  if (approxEq(v, exp, 0.02) || approxEq(v, 5 / 14, 0.02)) {
    fb.className = 'feedback correct';
    fb.style.display = 'block';
    fb.innerHTML =
      '\u2705 Passt: \\(\\frac{5}{8}\\cdot\\frac{4}{7}=\\frac{20}{56}=\\frac{5}{14}\\).';
  } else {
    fb.className = 'feedback incorrect';
    fb.style.display = 'block';
    fb.textContent = '\u274c Ohne Zur\u00fccklegen: \\(\\frac{5}{8}\\cdot\\frac{4}{7}\\).';
  }
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([fb]).catch(function () {});
}

function setFractionFeedback(fbId, ok, okHtml, hintHtml) {
  var fb = document.getElementById(fbId);
  if (!fb) return;
  fb.className = ok ? 'feedback correct' : 'feedback incorrect';
  fb.style.display = 'block';
  fb.innerHTML = ok ? okHtml : hintHtml;
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([fb]).catch(function () {});
}

function checkWgLaplaceTasks() {
  var rot = matchesFraction(document.getElementById('wg_rot').value, 18, 37);
  var lotto = parseAnswerNumber(document.getElementById('wg_lotto').value);
  var okLotto = approxEq(lotto, 8145060, 0);
  var msgOk = '\u2705 Rot ist \\(18/37\\), und es gibt \\(8\\,145\\,060\\) Tipps.';
  var msgBad = '\u274c ';
  if (!rot) msgBad += 'Rot: 18 günstige Felder von 37. ';
  if (!okLotto) msgBad += 'Tippanzahl: \\(\\binom{45}{6}\\).';
  setFractionFeedback('fb_wg_laplace', rot && okLotto, msgOk, msgBad);
}

function checkWgRotBlack() {
  var ok = matchesFraction(document.getElementById('wg_rotblack').value, 36, 37);
  setFractionFeedback('fb_wg_rotblack', ok,
    '\u2705 \\(\\frac{18}{37}+\\frac{18}{37}=\\frac{36}{37}\\). Die Null fehlt.',
    '\u274c Rot und Schwarz schließen sich aus. Die Null bleibt übrig.');
}

function checkWgAces() {
  var ok = matchesFraction(document.getElementById('wg_aces').value, 1, 221);
  setFractionFeedback('fb_wg_aces', ok,
    '\u2705 \\(\\frac{4}{52}\\cdot\\frac{3}{51}=\\frac{1}{221}\\).',
    '\u274c Erst \\(\\frac{4}{52}\\), dann bedingt \\(\\frac{3}{51}\\).');
}

function checkWgMed() {
  var ok = matchesFraction(document.getElementById('wg_med').value, 3, 5);
  setFractionFeedback('fb_wg_med', ok,
    '\u2705 \\(0{,}5\\cdot 0{,}65 + 0{,}5\\cdot 0{,}55 = 0{,}6\\).',
    '\u274c Addiere die zwei Pfade zur Besserung.');
}

function checkWgU6() {
  var ok = matchesFraction(document.getElementById('wg_u6').value, 36, 37);
  setFractionFeedback('fb_wg_u6', ok, '\u2705 \\(36/37\\).', '\u274c Zwei disjunkte Mengen zu je 18 Feldern, Null fehlt.');
}

function checkWgU7() {
  var v = parseAnswerNumber(document.getElementById('wg_u7').value);
  var fb = document.getElementById('fb_wg_u7');
  if (approxEq(v, 8145060, 0)) {
    fb.className = 'feedback correct';
    fb.style.display = 'block';
    fb.textContent = '\u2705 \\(\\binom{45}{6}=8145060\\).';
  } else {
    fb.className = 'feedback incorrect';
    fb.style.display = 'block';
    fb.textContent = '\u274c Rechner in Station 2: n = 45, k = 6.';
  }
}

function checkWgU8() {
  var ok = matchesFraction(document.getElementById('wg_u8').value, 1, 221);
  setFractionFeedback('fb_wg_u8', ok, '\u2705 \\(1/221\\).', '\u274c \\(\\frac{4}{52}\\cdot\\frac{3}{51}\\).');
}

var DICE_FACE = ['', '\u2680', '\u2681', '\u2682', '\u2683', '\u2684', '\u2685'];
var WG_RED = {1:1,3:1,5:1,7:1,9:1,12:1,14:1,16:1,18:1,19:1,21:1,23:1,25:1,27:1,30:1,32:1,34:1,36:1};
var labState = {
  d1: { n: 0, hit: 0 },
  d2: { n: 0, hit: 0 },
  d3: { n: 0, hit: 0 },
  wheel: { n: 0, red: 0 },
  urn: { n: 0, both: 0 }
};

function rollFace() { return 1 + Math.floor(Math.random() * 6); }

function fmtDec(x) {
  return (Math.round(x * 1000) / 1000).toFixed(3).replace('.', ',');
}

function initLabs() {
  function bind(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  }
  bind('wgRoll1', function () {
    var v = rollFace();
    labState.d1.n++;
    if (v > 4) labState.d1.hit++;
    document.getElementById('wgDie1').textContent = DICE_FACE[v];
    var s = labState.d1;
    document.getElementById('wgDie1Stats').textContent =
      'Wurf ' + v + ' · ' + s.hit + ' von ' + s.n + ' größer als 4 · relativ ' + fmtDec(s.hit / s.n) + ' · Laplace 0,333';
  });
  bind('wgReset1', function () {
    labState.d1 = { n: 0, hit: 0 };
    document.getElementById('wgDie1').textContent = DICE_FACE[1];
    document.getElementById('wgDie1Stats').textContent = 'Noch keine Würfe.';
  });
  bind('wgRoll2', function () {
    var a = rollFace(), b = rollFace(), sum = a + b;
    labState.d2.n++;
    if (sum === 8) labState.d2.hit++;
    document.getElementById('wgDie2a').textContent = DICE_FACE[a];
    document.getElementById('wgDie2b').textContent = DICE_FACE[b];
    var s = labState.d2;
    document.getElementById('wgDie2Stats').textContent =
      'Summe ' + sum + ' · ' + s.hit + ' von ' + s.n + ' mit Summe 8 · relativ ' + fmtDec(s.hit / s.n) + ' · Laplace 5/36 ≈ 0,139';
  });
  bind('wgReset2', function () {
    labState.d2 = { n: 0, hit: 0 };
    document.getElementById('wgDie2a').textContent = DICE_FACE[1];
    document.getElementById('wgDie2b').textContent = DICE_FACE[1];
    document.getElementById('wgDie2Stats').textContent = 'Noch keine Würfe.';
  });
  bind('wgRoll3', function () {
    var a = rollFace(), b = rollFace(), c = rollFace(), sum = a + b + c;
    labState.d3.n++;
    if (sum === 7) labState.d3.hit++;
    document.getElementById('wgDie3a').textContent = DICE_FACE[a];
    document.getElementById('wgDie3b').textContent = DICE_FACE[b];
    document.getElementById('wgDie3c').textContent = DICE_FACE[c];
    var s = labState.d3;
    document.getElementById('wgDie3Stats').textContent =
      'Summe ' + sum + ' · ' + s.hit + ' von ' + s.n + ' mit Summe 7 · relativ ' + fmtDec(s.hit / s.n) + ' · Laplace 15/216 ≈ 0,069';
  });
  bind('wgReset3', function () {
    labState.d3 = { n: 0, hit: 0 };
    ['wgDie3a', 'wgDie3b', 'wgDie3c'].forEach(function (id) {
      document.getElementById(id).textContent = DICE_FACE[1];
    });
    document.getElementById('wgDie3Stats').textContent = 'Noch keine Würfe.';
  });
  bind('wgSpin', function () {
    var n = Math.floor(Math.random() * 37);
    var color = n === 0 ? 'Zero' : (WG_RED[n] ? 'Rot' : 'Schwarz');
    labState.wheel.n++;
    if (color === 'Rot') labState.wheel.red++;
    var el = document.getElementById('wgWheel');
    el.textContent = String(n);
    el.className = 'wg-roulette-num ' + (color === 'Rot' ? 'red' : color === 'Schwarz' ? 'black' : 'green');
    var even = n !== 0 && n % 2 === 0;
    var extra = n === 0 ? 'weder Pair noch Impair' : (even ? 'Pair' : 'Impair');
    document.getElementById('wgWheelInfo').textContent = color + ' · ' + extra;
    var s = labState.wheel;
    document.getElementById('wgWheelStats').textContent =
      s.red + ' von ' + s.n + ' rot · relativ ' + fmtDec(s.red / s.n) + ' · Laplace 18/37 ≈ 0,486';
  });
  bind('wgResetWheel', function () {
    labState.wheel = { n: 0, red: 0 };
    var el = document.getElementById('wgWheel');
    el.textContent = '0';
    el.className = 'wg-roulette-num green';
    document.getElementById('wgWheelInfo').textContent = 'Noch nicht gedreht.';
    document.getElementById('wgWheelStats').textContent = 'Noch keine Drehungen.';
  });
  bind('wgDrawUrn', function () {
    var firstRed = Math.random() < 5 / 8;
    var p2red = firstRed ? 4 / 7 : 5 / 7;
    var secondRed = Math.random() < p2red;
    labState.urn.n++;
    if (firstRed && secondRed) labState.urn.both++;
    var p1 = firstRed ? '5/8' : '3/8';
    var p2 = firstRed ? (secondRed ? '4/7' : '3/7') : (secondRed ? '5/7' : '2/7');
    var name = function (red) { return red ? 'rot' : 'blau'; };
    document.getElementById('wgUrnPath').textContent =
      'Pfad: ' + name(firstRed) + ' (' + p1 + ') → ' + name(secondRed) + ' (' + p2 + ')';
    var s = labState.urn;
    document.getElementById('wgUrnStats').textContent =
      s.both + ' von ' + s.n + ' beide rot · relativ ' + fmtDec(s.both / s.n) + ' · Laplace 5/14 ≈ 0,357';
  });
  bind('wgResetUrn', function () {
    labState.urn = { n: 0, both: 0 };
    document.getElementById('wgUrnPath').textContent = 'Noch keine Ziehung.';
    document.getElementById('wgUrnStats').textContent = 'Noch keine Versuche.';
  });
}

var treeMeta = { na: 'kein Wirkstoff', nb: 'keine Besserung' };
var treeStep = 1;
var TREE_STEP_TITLES = ['Erste Stufe', 'Zweite Stufe', '1. Pfadregel', '2. Pfadregel'];

function gcdInt(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    var t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function makeFrac(n, d) {
  if (!d) return null;
  if (d < 0) { n = -n; d = -d; }
  var g = gcdInt(n, d);
  return { n: n / g, d: d / g };
}

function parseExactFrac(str) {
  str = String(str == null ? '' : str).trim().replace(/\s/g, '');
  if (!str) return null;
  if (str.indexOf('/') < 0 && str.indexOf(',') < 0 && /^\d{1,3}(\.\d{3})+$/.test(str)) {
    str = str.replace(/\./g, '');
  }
  if (str.indexOf('/') >= 0) {
    var parts = str.split('/');
    if (parts.length !== 2) return null;
    var left = parseExactFrac(parts[0]);
    var right = parseExactFrac(parts[1]);
    if (!left || !right || right.n === 0) return null;
    return makeFrac(left.n * right.d, left.d * right.n);
  }
  str = str.replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(str)) return null;
  var neg = str.charAt(0) === '-';
  if (neg) str = str.slice(1);
  var bits = str.split('.');
  var digits = bits[0] + (bits[1] || '');
  var den = Math.pow(10, (bits[1] || '').length);
  var num = parseInt(digits, 10);
  if (!isFinite(num) || !isFinite(den)) return null;
  if (neg) num = -num;
  return makeFrac(num, den);
}

function oneMinusFrac(f) { return makeFrac(f.d - f.n, f.d); }
function mulFrac(a, b) { return makeFrac(a.n * b.n, a.d * b.d); }
function addFrac(a, b) { return makeFrac(a.n * b.d + b.n * a.d, a.d * b.d); }

function fracToTex(f) {
  if (!f) return '';
  if (f.d === 1) return String(f.n);
  return '\\frac{' + f.n + '}{' + f.d + '}';
}

function texLabel(s) {
  return String(s).replace(/[{}\\$%&#_^~]/g, '');
}

function fracToStr(f) {
  if (!f) return '';
  if (f.d === 1) return String(f.n);
  return f.n + '/' + f.d;
}

function fracOk(f) {
  if (!f) return false;
  var v = f.n / f.d;
  return v >= 0 && v <= 1;
}

function mulExplain(a, b) {
  var rawN = a.n * b.n;
  var rawD = a.d * b.d;
  var res = makeFrac(rawN, rawD);
  var left = fracToTex(a) + ' \\cdot ' + fracToTex(b);
  if (res.n === rawN && res.d === rawD) return left + ' = ' + fracToTex(res);
  return left + ' = \\frac{' + rawN + '}{' + rawD + '} = ' + fracToTex(res);
}

function addExplain(a, b) {
  var res = addFrac(a, b);
  var left = fracToTex(a) + ' + ' + fracToTex(b);
  if (a.d === b.d) {
    var sumN = a.n + b.n;
    if (res.n === sumN && res.d === a.d) return left + ' = ' + fracToTex(res);
    return left + ' = \\frac{' + sumN + '}{' + a.d + '} = ' + fracToTex(res);
  }
  var d = (a.d / gcdInt(a.d, b.d)) * b.d;
  var n1 = a.n * (d / a.d);
  var n2 = b.n * (d / b.d);
  var mid = '\\frac{' + n1 + '}{' + d + '} + \\frac{' + n2 + '}{' + d + '} = \\frac{' + (n1 + n2) + '}{' + d + '}';
  if (res.n === n1 + n2 && res.d === d) return left + ' = ' + mid;
  return left + ' = ' + mid + ' = ' + fracToTex(res);
}

function sumExplain(list) {
  var total = list[0];
  for (var i = 1; i < list.length; i++) total = addFrac(total, list[i]);
  var left = list.map(fracToTex).join(' + ');
  var same = list.every(function (f) { return f.d === list[0].d; });
  if (!same) return left + ' = ' + fracToTex(total);
  var n = list.reduce(function (s, f) { return s + f.n; }, 0);
  if (total.n === n && total.d === list[0].d) return left + ' = ' + fracToTex(total);
  return left + ' = \\frac{' + n + '}{' + list[0].d + '} = ' + fracToTex(total);
}

function treePreset(p, q, r, a, b, na, nb) {
  document.getElementById('wgP').value = p;
  document.getElementById('wgQ').value = q;
  document.getElementById('wgR').value = r;
  document.getElementById('wgLabA').value = a;
  document.getElementById('wgLabB').value = b;
  treeMeta.na = na;
  treeMeta.nb = nb;
  treeStep = 1;
  drawWgTree();
}

function svgEsc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}

function readTreeModel() {
  var p = parseExactFrac(document.getElementById('wgP').value);
  var q = parseExactFrac(document.getElementById('wgQ').value);
  var r = parseExactFrac(document.getElementById('wgR').value);
  if (!fracOk(p) || !fracOk(q) || !fracOk(r)) return null;
  var a = document.getElementById('wgLabA').value || 'A';
  var b = document.getElementById('wgLabB').value || 'Treffer';
  var np = oneMinusFrac(p);
  var nq = oneMinusFrac(q);
  var nr = oneMinusFrac(r);
  return {
    a: a, b: b, na: treeMeta.na, nb: treeMeta.nb,
    p: p, q: q, r: r, np: np, nq: nq, nr: nr,
    paths: [mulFrac(p, q), mulFrac(p, nq), mulFrac(np, r), mulFrac(np, nr)]
  };
}

function drawWgTree() {
  var host = document.getElementById('wgTree');
  var story = document.getElementById('wgTreeStoryBody');
  var icon = document.getElementById('wgTreeStepIcon');
  var label = document.getElementById('wgTreeStepLabel');
  if (!host || !story) return;
  var back = document.getElementById('wgTreeBack');
  var next = document.getElementById('wgTreeNext');
  if (back) back.disabled = treeStep <= 1;
  if (next) next.disabled = treeStep >= 4;
  if (label) label.textContent = 'Schritt ' + treeStep + ' von 4 · ' + TREE_STEP_TITLES[treeStep - 1];
  if (icon) icon.textContent = String(treeStep);

  var model = readTreeModel();
  if (!model) {
    host.innerHTML = '';
    story.textContent = 'Bitte Wahrscheinlichkeiten zwischen 0 und 1 eintragen, als Kommazahl oder als Bruch.';
    return;
  }

  var a = model.a;
  var b = model.b;
  var na = model.na;
  var nb = model.nb;
  var step = treeStep;
  var ys = [48, 148, 288, 388];
  var yA = 98;
  var yN = 338;
  var y0 = 218;

  function node(x, y, text, hot) {
    var t = text.length > 18 ? text.slice(0, 17) + '…' : text;
    var stroke = hot ? '#1e7a43' : '#2563A0';
    var fill = hot ? '#E8F8EF' : '#F0F7FF';
    return '<rect x="' + (x - 74) + '" y="' + (y - 16) + '" width="148" height="32" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (hot ? 2.5 : 1.5) + '"/>' +
      '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="13" font-family="Nunito,sans-serif" fill="#2C3E50">' + svgEsc(t) + '</text>';
  }
  function edge(x1, y1, x2, y2, frac, hot) {
    var color = hot ? '#1e7a43' : '#3B82C4';
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2 - 16;
    var lab = fracToStr(frac);
    var w = Math.max(42, lab.length * 8 + 14);
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + (hot ? 3 : 2) + '"/>' +
      '<rect x="' + (mx - w / 2) + '" y="' + (my - 11) + '" width="' + w + '" height="20" rx="6" fill="#fff" stroke="' + color + '"/>' +
      '<text x="' + mx + '" y="' + (my + 4) + '" text-anchor="middle" font-size="12" font-weight="700" font-family="Nunito,sans-serif" fill="' + color + '">' + svgEsc(lab) + '</text>';
  }

  var hotTop = step >= 4;
  var svg = '<svg viewBox="0 0 900 440" width="900" height="440" role="img" aria-label="Baumdiagramm, ' + svgEsc(TREE_STEP_TITLES[step - 1]) + '">';
  svg += edge(152, y0, 226, yA, model.p, false);
  svg += edge(152, y0, 226, yN, model.np, false);
  svg += node(78, y0, 'Start', false);
  svg += node(300, yA, a, false);
  svg += node(300, yN, na, false);
  if (step >= 2) {
    svg += '<g opacity="' + (hotTop ? '0.38' : '1') + '">';
    svg += edge(374, yA, 486, ys[1], model.nq, false);
    svg += edge(374, yN, 486, ys[3], model.nr, false);
    svg += node(560, ys[1], nb, false);
    svg += node(560, ys[3], nb, false);
    svg += '</g>';
    svg += edge(374, yA, 486, ys[0], model.q, hotTop);
    svg += edge(374, yN, 486, ys[2], model.r, hotTop);
    svg += node(560, ys[0], b, hotTop);
    svg += node(560, ys[2], b, hotTop);
  }
  if (step >= 3) {
    svg += '<text x="690" y="28" font-size="12" font-family="Nunito,sans-serif" fill="#1e7a43" font-weight="700">P(Pfad)</text>';
    model.paths.forEach(function (fr, i) {
      var eventPath = i === 0 || i === 2;
      var fade = hotTop && !eventPath;
      svg += '<text x="690" y="' + (ys[i] + 5) + '" font-size="14" font-weight="700" font-family="Nunito,sans-serif" fill="' + (fade ? '#8aa' : '#1e7a43') + '">' + svgEsc(fracToStr(fr)) + '</text>';
    });
  }
  svg += '</svg>';
  host.innerHTML = svg;

  var pTex = fracToTex(model.p);
  var qTex = fracToTex(model.q);
  var rTex = fracToTex(model.r);
  var html = '';
  if (step === 1) {
    html = '<strong>Erste Stufe.</strong> Zuerst gibt es zwei Möglichkeiten: <strong>' + svgEsc(a) + '</strong> mit Wahrscheinlichkeit \\(' + pTex + '\\) und <strong>' + svgEsc(na) + '</strong> mit dem Rest \\(' + fracToTex(model.np) + '\\). ' +
      'Die Äste, die vom Start ausgehen, ergeben zusammen 1: \\(' + addExplain(model.p, model.np) + '\\).';
  } else if (step === 2) {
    html = '<strong>Zweite Stufe.</strong> Danach verzweigt jeder Ast noch einmal. Nach <strong>' + svgEsc(a) + '</strong> folgt <strong>' + svgEsc(b) + '</strong> mit \\(' + qTex + '\\) und <strong>' + svgEsc(nb) + '</strong> mit \\(' + fracToTex(model.nq) + '\\). ' +
      'Nach <strong>' + svgEsc(na) + '</strong> folgt <strong>' + svgEsc(b) + '</strong> mit \\(' + rTex + '\\) und <strong>' + svgEsc(nb) + '</strong> mit \\(' + fracToTex(model.nr) + '\\). ' +
      'Auch hier ist die Summe an jedem Punkt 1: \\(' + addExplain(model.q, model.nq) + '\\) und \\(' + addExplain(model.r, model.nr) + '\\).';
  } else if (step === 3) {
    var names = [a + ' und ' + b, a + ' und ' + nb, na + ' und ' + b, na + ' und ' + nb];
    var factors = [[model.p, model.q], [model.p, model.nq], [model.np, model.r], [model.np, model.nr]];
    html = '<strong>1. Pfadregel.</strong> Die Wahrscheinlichkeit eines Pfades ist das Produkt der Wahrscheinlichkeiten längs dieses Pfades.<ul style="margin:8px 0 0 18px;">';
    for (var i = 0; i < 4; i++) {
      html += '<li>\\(P(\\text{' + texLabel(names[i]) + '}) = ' + mulExplain(factors[i][0], factors[i][1]) + '\\)</li>';
    }
    html += '</ul><p style="margin-top:8px;">Das sind die vier Elementarereignisse. Ihre Summe ist \\(' +
      sumExplain(model.paths) + '\\).</p>';
  } else {
    var event = addFrac(model.paths[0], model.paths[2]);
    var rest = addFrac(model.paths[1], model.paths[3]);
    html = '<strong>2. Pfadregel.</strong> Das Ereignis <strong>' + svgEsc(b) + '</strong> liegt auf zwei Pfaden, im Bild grün. Diese Pfade schließen sich aus, also werden sie addiert.' +
      '<p style="margin-top:8px;">\\(P(\\text{' + texLabel(b) + '}) = ' + addExplain(model.paths[0], model.paths[2]) + '\\)</p>' +
      '<p>\\(P(\\text{' + texLabel(nb) + '}) = ' + addExplain(model.paths[1], model.paths[3]) + '\\). Zusammen mit dem Ereignis ergibt das \\(' + addExplain(event, rest) + '\\).</p>' +
      '<p>Als Dezimalzahl: \\(P = ' + fmtDec(event.n / event.d) + '\\). So liest du jeden zweistufigen Baum: erst das Produkt längs des Pfades, dann die Summe der Pfade, die zum Ereignis gehören.</p>';
  }
  story.innerHTML = html;
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([story]).catch(function () {});
}

function initTree() {
  var map = {
    wgPreMed: ['1/2', '13/20', '11/20', 'Wirkstoff', 'Besserung', 'kein Wirkstoff', 'keine Besserung'],
    wgPreLang: ['3/10', '4/5', '9/10', 'Spanisch', 'positiv', 'Englisch', 'negativ'],
    wgPreHotel: ['1/4', '2/3', '2/5', 'Raucher', 'renoviert', 'Nichtraucher', 'nicht renoviert']
  };
  Object.keys(map).forEach(function (id) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var m = map[id];
      treePreset(m[0], m[1], m[2], m[3], m[4], m[5], m[6]);
    });
  });
  var draw = document.getElementById('wgTreeDraw');
  if (draw) draw.addEventListener('click', function () { treeStep = 1; drawWgTree(); });
  var back = document.getElementById('wgTreeBack');
  var next = document.getElementById('wgTreeNext');
  var all = document.getElementById('wgTreeAll');
  if (back) back.addEventListener('click', function () { if (treeStep > 1) { treeStep--; drawWgTree(); } });
  if (next) next.addEventListener('click', function () { if (treeStep < 4 && readTreeModel()) { treeStep++; drawWgTree(); } });
  if (all) all.addEventListener('click', function () { if (readTreeModel()) { treeStep = 4; drawWgTree(); } });
  if (document.getElementById('wgTree')) drawWgTree();
}

// ══════════════════════════════════════════════
// Taschenrechner
// ══════════════════════════════════════════════
var calcStored = null;
var calcPendingOp = null;
var calcDisplay = '0';
var calcInputNew = true;

function calcRender() {
  var el = document.getElementById('calcDisplay');
  if (el) el.value = calcDisplay.replace('.', ',');
}
function calcReset() {
  calcStored = null;
  calcPendingOp = null;
  calcDisplay = '0';
  calcInputNew = true;
  calcRender();
}
function calcFormat(n) {
  if (typeof n !== 'number' || isNaN(n) || !isFinite(n)) return 'Fehler';
  var s = String(Math.round(n * 1e12) / 1e12);
  return s.replace('.', ',');
}
function calcCompute(a, b, op) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return b === 0 ? NaN : a / b;
  return b;
}
function calcPressDigit(d) {
  if (calcDisplay === 'Fehler') calcClear();
  if (calcInputNew) {
    calcDisplay = d === '.' ? '0.' : d;
    calcInputNew = false;
  } else {
    if (d === '.' && String(calcDisplay).indexOf('.') >= 0) return;
    calcDisplay += d;
  }
  calcRender();
}
function calcPressOp(op) {
  if (calcDisplay === 'Fehler') {
    calcClear();
    return;
  }
  var v = parseFloat(String(calcDisplay).replace(',', '.'));
  if (calcStored !== null && calcPendingOp && !calcInputNew) {
    v = calcCompute(calcStored, v, calcPendingOp);
    calcDisplay = calcFormat(v);
    if (calcDisplay === 'Fehler') {
      calcRender();
      return;
    }
    v = parseFloat(String(calcDisplay).replace(',', '.'));
  }
  calcStored = v;
  calcPendingOp = op;
  calcInputNew = true;
  calcRender();
}
function calcEquals() {
  if (calcDisplay === 'Fehler') {
    calcClear();
    return;
  }
  if (calcPendingOp === null || calcStored === null) return;
  var v = parseFloat(String(calcDisplay).replace(',', '.'));
  var r = calcCompute(calcStored, v, calcPendingOp);
  calcDisplay = calcFormat(r);
  calcStored = null;
  calcPendingOp = null;
  calcInputNew = true;
  calcRender();
}
function calcClear() {
  calcReset();
}
function calcBackspace() {
  if (calcDisplay === 'Fehler' || calcInputNew) return;
  calcDisplay = String(calcDisplay).slice(0, -1);
  if (calcDisplay === '' || calcDisplay === '-') calcDisplay = '0';
  calcRender();
}
function openCalculatorModal() {
  var m = document.getElementById('calcModal');
  if (m) {
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  calcReset();
}
function closeCalculatorModal() {
  var m = document.getElementById('calcModal');
  if (m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  updateProgress();
  buildFinalQuiz();
  initWgWidgets();
  initLabs();
  initTree();
  document.querySelectorAll('details.wg-fold').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open && window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([d]).catch(function () {});
      }
    });
  });
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && typeof closeCalculatorModal === 'function') closeCalculatorModal();
});
