export const normalize=s=>String(s||'').normalize('NFKC').toLocaleLowerCase();
export function matches(record,q){if(!q)return true;const hay=[record.title_ta,record.title_en,record.title_tanglish,record.statement_ta,record.unit_ta,record.unit_en,...(record.keywords||[])].join(' ');return normalize(hay).includes(normalize(q))}
