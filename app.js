(() => {
  const $ = (id) => document.getElementById(id);

  const screens = {
    intro: $('intro'),
    quiz: $('quiz'),
    results: $('results'),
  };

  let quizBank = [];
  let problemsBank = [];
  let currentMode = 'quiz'; // 'quiz' | 'problemes' | 'targeted'
  let session = [];
  let idx = 0;
  let score = 0;
  let errors = [];

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      if (el) el.hidden = k !== name;
    });
    const homeTop = $('homeTop');
    if (homeTop) homeTop.hidden = name === 'intro';
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Shuffle options while preserving the correct answer index
  function shuffleQuestionOptions(item) {
    const opts = Array.isArray(item.options) ? item.options : [];
    const correctVal = opts[item.answer];
    const indexed = opts.map((text, i) => ({ text, isCorrect: i === item.answer }));
    const shuffled = shuffle(indexed);
    const newAnswer = shuffled.findIndex((o) => o.isCorrect);
    return {
      ...item,
      options: shuffled.map((o) => o.text),
      answer: newAnswer >= 0 ? newAnswer : 0,
      _correctText: correctVal,
    };
  }

  async function loadBanks() {
    if (!quizBank.length) {
      const r1 = await fetch('data/chapitre-01.json', { cache: 'no-store' });
      if (r1.ok) {
        const raw = await r1.json();
        quizBank = Array.isArray(raw) ? raw : (raw.questions || []);
      }
    }
    if (!problemsBank.length) {
      const r2 = await fetch('data/problemes.json', { cache: 'no-store' });
      if (r2.ok) {
        problemsBank = await r2.json();
      }
    }
  }

  function goHome() {
    showScreen('intro');
  }

  async function startSession(mode) {
    await loadBanks();
    currentMode = mode;
    idx = 0;
    score = 0;

    if (mode === 'problemes') {
      session = problemsBank.map(shuffleQuestionOptions);
      errors = [];
    } else if (mode === 'targeted') {
      session = errors.map(shuffleQuestionOptions);
      errors = [];
    } else {
      session = shuffle(quizBank).map(shuffleQuestionOptions);
      errors = [];
    }

    if (!session.length) {
      alert("Aucune question trouvée pour ce mode. Vérifie le dossier data/ sur GitHub.");
      return;
    }

    showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const q = session[idx];
    const total = session.length;

    $('modeBadge').textContent =
      currentMode === 'problemes'
        ? 'Problèmes'
        : currentMode === 'targeted'
        ? 'Entraînement ciblé'
        : 'Quiz de notions';

    $('skillBadge').textContent = q.skill || (q.id || 'GA');
    const levelBadge = $('levelBadge');
    if (q.level) {
      levelBadge.textContent = q.level;
      levelBadge.hidden = false;
    } else {
      levelBadge.hidden = true;
    }

    $('progressText').textContent = `Question ${idx + 1} / ${total}`;
    $('progressBar').style.width = `${Math.round(((idx) / total) * 100)}%`;

    $('questionTitle').textContent = q.q || q.question || '';

    // Image
    const imageWrap = $('imageWrap');
    const imgEl = $('questionImage');
    const imgSrc = q.image || q.img || '';
    if (imgSrc) {
      imgEl.src = imgSrc;
      imgEl.alt = q.imageAlt || `Figure pour ${q.id || 'la question'}`;
      imageWrap.hidden = false;
    } else {
      imgEl.src = '';
      imageWrap.hidden = true;
    }

    // Options
    const optionsEl = $('options');
    optionsEl.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D', 'E'];
    (q.options || []).forEach((optText, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-letter">${letters[i] || i + 1}</span><span>${optText}</span>`;
      btn.addEventListener('click', () => selectAnswer(i));
      optionsEl.appendChild(btn);
    });

    // Reset feedback
    const fb = $('feedback');
    fb.hidden = true;
    fb.className = 'feedback';
    $('explanation').hidden = true;
    $('explanation').textContent = '';
    $('solutionToggleWrap').hidden = true;
    $('toggleSolutionBtn').textContent = 'Voir la démarche de la solution';
    $('nextBtn').hidden = true;
  }

  function selectAnswer(choiceIdx) {
    const q = session[idx];
    const buttons = Array.from($('options').querySelectorAll('button'));
    buttons.forEach((b) => (b.disabled = true));

    const isCorrect = choiceIdx === q.answer;
    if (buttons[q.answer]) buttons[q.answer].classList.add('correct');
    if (!isCorrect && buttons[choiceIdx]) buttons[choiceIdx].classList.add('wrong');

    const fb = $('feedback');
    fb.hidden = false;
    if (isCorrect) {
      score += 1;
      fb.className = 'feedback ok';
      $('feedbackTitle').textContent = 'Bonne réponse !';
    } else {
      errors.push(q);
      fb.className = 'feedback err';
      const letters = ['A', 'B', 'C', 'D', 'E'];
      $('feedbackTitle').textContent = `Réponse incorrecte. La bonne réponse est ${letters[q.answer] || ''}.`;
    }

    const expText = q.explain || q.explanation || '';
    const toggleWrap = $('solutionToggleWrap');
    const expEl = $('explanation');
    const toggleBtn = $('toggleSolutionBtn');

    if (expText) {
      expEl.textContent = expText;
      expEl.hidden = true;
      toggleBtn.textContent = 'Voir la démarche de la solution';
      toggleWrap.hidden = false;
    } else {
      toggleWrap.hidden = true;
      expEl.hidden = true;
    }

    const nextBtn = $('nextBtn');
    nextBtn.textContent = idx + 1 < session.length ? 'Question suivante →' : 'Voir le bilan →';
    nextBtn.hidden = false;
  }

  function nextQuestion() {
    if (idx + 1 < session.length) {
      idx += 1;
      renderQuestion();
    } else {
      renderResults();
    }
  }

  function renderResults() {
    $('progressBar').style.width = '100%';
    showScreen('results');

    const total = session.length;
    const pct = total ? Math.round((score / total) * 100) : 0;

    $('resultsModeBadge').textContent =
      currentMode === 'problemes'
        ? 'Bilan — Problèmes'
        : currentMode === 'targeted'
        ? 'Bilan — Entraînement ciblé'
        : 'Bilan — Quiz de notions';

    $('scoreText').textContent = `Score : ${score} / ${total} (${pct} %)`;
    $('resultsSub').textContent =
      errors.length === 0
        ? 'Excellent travail ! Tu as répondu correctement à toutes les questions.'
        : `Tu as ${errors.length} erreur(s) à réviser.`;

    const diag = $('diagnostic');
    diag.innerHTML = '';
    const bySkill = {};
    session.forEach((q) => {
      const s = q.skill || 'Général';
      if (!bySkill[s]) bySkill[s] = { total: 0, wrong: 0 };
      bySkill[s].total += 1;
    });
    errors.forEach((q) => {
      const s = q.skill || 'Général';
      bySkill[s].wrong += 1;
    });

    Object.entries(bySkill).forEach(([skill, st]) => {
      const ok = st.total - st.wrong;
      const div = document.createElement('div');
      div.className = 'diag-item';
      div.innerHTML = `<strong>${skill}</strong><span>${ok} / ${st.total} réussi(s)</span>`;
      diag.appendChild(div);
    });

    $('targeted').hidden = errors.length === 0;
  }

  // Event bindings
  $('full').addEventListener('click', () => startSession('quiz'));
  $('btn-problemes').addEventListener('click', () => startSession('problemes'));
  $('nextBtn').addEventListener('click', nextQuestion);
  $('homeBtn').addEventListener('click', goHome);
  $('homeTop').addEventListener('click', goHome);
  $('homeResults').addEventListener('click', goHome);
  $('retry').addEventListener('click', () => startSession(currentMode === 'targeted' ? 'quiz' : currentMode));
  $('targeted').addEventListener('click', () => startSession('targeted'));
  $('toggleSolutionBtn').addEventListener('click', () => {
    const expEl = $('explanation');
    const isHidden = expEl.hidden;
    expEl.hidden = !isHidden;
    $('toggleSolutionBtn').textContent = isHidden
      ? 'Masquer la démarche'
      : 'Voir la démarche de la solution';
  });

  showScreen('intro');
})();
