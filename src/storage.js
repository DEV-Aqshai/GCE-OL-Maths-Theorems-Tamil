const DB='olmaths-v1',STORE='records';
function open(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
export async function getRecords(){const d=await open();return new Promise((ok,no)=>{const r=d.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
export async function saveRecords(xs){const d=await open();return new Promise((ok,no)=>{const t=d.transaction(STORE,'readwrite');xs.forEach(x=>t.objectStore(STORE).put(x));t.oncomplete=ok;t.onerror=()=>no(t.error)})}
