window.CSTdiagnostic = function(answers) {
  const bySkill = new Map();
  for (const a of answers) {
    const key = a.q.skill;
    if (!bySkill.has(key)) {
      bySkill.set(key, { skill: key, concept: a.q.concept, ok: 0, total: 0 });
    }
    const entry = bySkill.get(key);
    entry.total += 1;
    if (a.correct) entry.ok += 1;
  }
  return [...bySkill.values()].map(e => ({
    skill: e.skill,
    concept: e.concept,
    ok: e.ok,
    total: e.total,
    correct: e.ok === e.total
  }));
};
