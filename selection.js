window.CSTselect = {
  full(bank, h) {
    const skills = [...new Set(bank.map(q => q.skill))].sort();
    return skills
      .map(skill => this.choose(bank.filter(q => q.skill === skill), h, 1)[0])
      .sort(() => Math.random() - 0.5);
  },
  choose(pool, h, n) {
    const counts = {};
    for (const x of h) counts[x.id] = (counts[x.id] || 0) + 1;
    return [...pool]
      .map(q => ({ q, r: Math.random() }))
      .sort((a, b) => (counts[a.q.id] || 0) - (counts[b.q.id] || 0) || a.r - b.r)
      .slice(0, n)
      .map(x => x.q);
  },
  target(bank, h) {
    const sorted = [...h].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    const latest = {};
    for (const x of sorted) latest[x.skill] = x;
    const skills = [...new Set(bank.map(q => q.skill))].filter(s => latest[s] && !latest[s].correct);
    return skills
      .flatMap(s => this.choose(bank.filter(q => q.skill === s), h, 2))
      .sort(() => Math.random() - 0.5);
  }
};
