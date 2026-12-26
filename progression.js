const key=(student,chapter)=>`cst-v1:${student}:${chapter}`;
export function readHistory(student,chapter){try{const x=JSON.parse(localStorage.getItem(key(student,chapter))||'[]');return Array.isArray(x)?x:[]}catch{return []}}
export function saveHistory(student,chapter,history){localStorage.setItem(key(student,chapter),JSON.stringify(history));}
