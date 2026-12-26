export function diagnose(history, bank) {
  const skills=[...new Set(bank.map(q=>q.competence))], result={};
  for(const skill of skills){
    const entries=history.filter(h=>h.competence===skill);
    if(!entries.length)continue;
    const latest=entries.slice(-3), correct=latest.filter(h=>h.correct).length;
    const batches=[];for(let i=0;i+3<=entries.length;i+=3){const batch=entries.slice(i,i+3);if(batch.every(h=>h.correct)&&batch.some(h=>h.difficulte>=2))batches.push(batch);}
    const confirmed=batches.length>=2 && new Set(batches.slice(-2).flat().map(h=>h.id)).size===6;
    result[skill]={correct,total:latest.length,status:confirmed?'Maîtrise confirmée':latest.length<3?'Données insuffisantes':correct===3?'Maîtrise provisoire':correct===2?'En progression':'À retravailler'};
  }
  return result;
}
