(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let bank = [], items = [], index = 0, answers = [], student = 'demo', mode = 'full', validated = false;

  const show = id => ['start', 'quiz', 'results'].forEach(x => { $(x).hidden = x !== id; });

  function start(m) {
    student = $('student').value.trim() || 'demo';
    mode = m;
    const h = CSTprogress.read(student);
    items = m === 'full' ? CSTselect.full(bank, h) : CSTselect.target(bank, h);

    if (!items.length) {
      const msg = 'Aucune compétence à retravailler pour le moment. Lance une évaluation complète.';
      $('notice').textContent = msg;
      $('resultnotice').textContent = msg;
      show('start');
      return;
    }

    answers = [];
    index = 0;
    show('quiz');
    $('mode').textContent = m === 'full' ? 'Évaluation complète' : 'Entraînement ciblé';
    render();
  }

  function render() {
    validated = false;
    const q = items[index];
    $('counter').textContent = `${index + 1} / ${items.length}`;
    $('bar').max = items.length;
    $('bar').value = index;
    $('skill').textContent = `${q.skill} · ${q.concept}`;
        const diagram = $('diagram');
    if (diagram) {
      if (q.image) {
        diagram.src = q.image;
        diagram.alt = q.imageAlt || `Graphique pour ${q.id}`;
        diagram.hidden = false;
      } else {
        diagram.removeAttribute('src');
        diagram.hidden = true;
      }
    }
    $('question').textContent = q.q;
    $('choices').replaceChildren();

    q.options.forEach((s, i) => {
      const l = document.createElement('label');
      const r = document.createElement('input');
      l.className = 'choice';
      r.type = 'radio';
      r.name = 'choice';
      r.value = i;
      l.append(r, document.createTextNode(' ' + 'ABCD'[i] + ') ' + s));
      $('choices').append(l);
    });

    $('feedback').textContent = '';
    $('next').textContent = 'Valider';
  }

  function next() {
    if (!validated) {
      const r = document.querySelector('input[name="choice"]:checked');
      if (!r) {
        $('feedback').textContent = 'Choisis une réponse.';
        return;
      }
      const q = items[index];
      const choice = Number(r.value);
      const correct = choice === q.answer;
      answers.push({ q, choice, correct });
      validated = true;
      document.querySelectorAll('input[name="choice"]').forEach(x => { x.disabled = true; });
      if (mode === 'target') {
        $('feedback').textContent = (correct ? 'Bonne réponse. ' : 'À revoir. ') + q.explain;
      }
      $('next').textContent = index === items.length - 1 ? 'Voir le bilan' : 'Question suivante';
      return;
    }

    index++;
    if (index < items.length) {
      render();
    } else {
      finish();
    }
  }

  function finish() {
    const h = CSTprogress.read(student);
    h.push(...answers.map(a => ({
      id: a.q.id,
      skill: a.q.skill,
      correct: a.correct,
      date: new Date().toISOString()
    })));
    const saved = CSTprogress.save(student, h);

    show('results');
    $('score').textContent = answers.filter(a => a.correct).length + ' / ' + answers.length;

    $('diagnostics').replaceChildren();
    CSTdiagnostic(answers).forEach(d => {
      const p = document.createElement('p');
      p.className = d.correct ? 'good' : 'weak';
      const detail = d.total > 1 ? ` (${d.ok}/${d.total})` : '';
      p.textContent = `${d.skill} · ${d.concept}${detail} : ${d.correct ? 'Réussite dans cette série' : 'À retravailler'}`;
      $('diagnostics').append(p);
    });

    $('reviews').replaceChildren();
    answers.forEach((a, i) => {
      const d = document.createElement('div');
      const p = document.createElement('p');
      d.className = 'review';
      const userAnswer = a.choice != null && a.q.options[a.choice] !== undefined ? a.q.options[a.choice] : '—';
      const goodAnswer = a.q.options[a.q.answer] !== undefined ? a.q.options[a.q.answer] : '—';
      p.textContent = `${i + 1}. ${a.q.q} Ta réponse : ${userAnswer}. Bonne réponse : ${goodAnswer}. ${a.q.explain}`;
      d.append(p);
      $('reviews').append(d);
    });

    $('resultnotice').textContent = saved ? 'Choisis ton prochain parcours.' : 'L’historique n’a pas pu être enregistré.';
  }

  fetch('data/chapitre-01.json')
    .then(r => {
      if (!r.ok) throw Error('Chargement impossible');
      return r.json();
    })
    .then(q => {
      bank = q;
      $('notice').textContent = 'Historique enregistré uniquement dans ce navigateur.';
    })
    .catch(() => {
      $('notice').textContent = 'Chargement impossible. Utilise GitHub Pages ou un serveur local.';
      $('full').disabled = true;
      $('target').disabled = true;
    });

  $('full').onclick = () => start('full');
  $('target').onclick = () => start('target');
  $('next').onclick = next;
  $('again').onclick = () => start('full');
  $('practice').onclick = () => start('target');
  $('home').onclick = () => show('start');
})();
