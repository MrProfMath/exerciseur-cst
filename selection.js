export function selectQuestions(bank, history, diagnostics, mode='full') {
  const groups = new Map();
  for (const q of bank) { if (!groups.has(q.competence)) groups.set(q.competence, []); groups.get(q.competence).push(q); }
  const skills = [...groups.keys()];
  const targets = mode === 'target' ? skills.filter(s => diagnostics[s] && diagnostics[s].status !== 'Maîtrise confirmée' && diagnostics[s].status !== 'Maîtrise provisoire') : skills;
  if (!targets.length) return [];
  const counts = new Map(targets.map(s => [s,mode==='target'?3:Math.floor(15/targets.length)]));
  if (mode==='full') for(let i=0;i<15%targets.length;i++) counts.set(targets[i],counts.get(targets[i])+1);
  const result=[];
  for(const skill of targets){
    const prior = history.filter(h=>h.id && h.competence===skill);
    const attempts = new Map(); for(const h of prior) attempts.set(h.id,(attempts.get(h.id)||0)+1);
    const pool = [...groups.get(skill)].sort((a,b)=>(attempts.get(a.id)||0)-(attempts.get(b.id)||0)||Math.random()-.5);
    const needed=Math.min(counts.get(skill),pool.length);
    // Select one of each difficulty when possible; never prefer a repeat over an unseen question.
    const chosen=[];
    for(let i=0;i<needed;i++){
      const min=Math.min(...pool.map(q=>attempts.get(q.id)||0));
      const candidates=pool.filter(q=>(attempts.get(q.id)||0)===min);
      const desired=(i%3)+1;
      const match=candidates.filter(q=>q.difficulte===desired);
      const pick=(match.length?match:candidates)[Math.floor(Math.random()*(match.length?match.length:candidates.length))];
      chosen.push(pick);pool.splice(pool.indexOf(pick),1);
    }
    result.push(...chosen);
  }
  return result.sort(()=>Math.random()-.5);
}
