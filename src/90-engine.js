const KW='SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY GROUP HAVING DISTINCT COUNT SUM AVG MIN MAX JOIN LEFT RIGHT FULL OUTER CROSS INNER ON AS UNION ALL ANY SOME LIMIT TOP TIES PERCENT UPDATE SET INSERT INTO VALUES DELETE ASC DESC EXISTS CASE WHEN THEN ELSE END INTERSECT EXCEPT WITH RECURSIVE OVER PARTITION ROW_NUMBER RANK DENSE_RANK LAG LEAD COALESCE CAST CONVERT INTEGER TEXT VARCHAR NVARCHAR CHAR INT MONEY DATE DATETIME CREATE TABLE VIEW INDEX UNIQUE TRIGGER PRIMARY KEY FOREIGN REFERENCES CHECK DEFAULT CONSTRAINT BEGIN COMMIT ROLLBACK TRANSACTION TRAN SAVE ALTER ADD COLUMN DROP EXPLAIN QUERY PLAN ROLLUP CUBE GROUPING SETS DECLARE PRINT IF WHILE BREAK CONTINUE RETURN EXEC EXECUTE PROCEDURE PROC OUTPUT TRY CATCH THROW NATURAL'.split(' ');
const FN=['strftime','julianday','SUBSTRING','SUBSTR','INSTR','REPLACE','TRIM','LTRIM','RTRIM','LOWER','UPPER','LENGTH','LEN','CHARINDEX','DATEDIFF','DATEADD','DATEPART','DATENAME','YEAR','MONTH','DAY','GETDATE','ISNULL','IIF','ROUND','CONCAT','REPLICATE','ERROR_MESSAGE'];
const CMDS=['kolokwium','tryb','slownik','eksport','import','uprawnienia','dziennik','restart','diagram','dalej','archiwistka','pomoc','zadanie','podpowiedz','rozwiazanie','pomin','tabele','opis','notatki','postep','idz','sprawa','lab','teoria','egzamin','powtorka','trening','baza','procedury','profil','sciaga','sekrety','reset','wyczysc','koniec'];
const RANKS=[[0,'Złomiarz'],[500,'Kadet danych'],[1500,'Analityk'],[3000,'Śledczy'],[5000,'Kustosz danych'],[8000,'Architekt baz'],[12000,'Inżynier zapytań'],[17000,'Administrator SZBD'],[23000,'Mistrz SQL'],[30000,'Legenda Orfeusza'],[36000,'Archiwista Agencji']];
const has=(r,s)=>!!r&&r.values.some(x=>x.some(v=>typeof v==='string'&&v.includes(s)));
const SECRETS=[
 {id:'helena',t:'Wiadomość archiwistki',test:r=>has(r,'Do tego, kto kiedyś'),x:'Helena Mróz nagrała ostatnią wiadomość w dniu ewakuacji — dla kogoś takiego jak ty.'},
 {id:'feniks',t:'Kapsuła bez właściciela',test:r=>has(r,'OR-00001')&&!has(r,'OR-18822'),x:'Złota kapsuła Feniks nigdy nie miała właściciela. MNEMOS: „Była przeznaczona dla mnie — dla rdzenia pamięci. Nikt jej nie użył.”'},
 {id:'widmo',t:'Pierwsza przykrywka',test:r=>has(r,'Hurtownia Widmo')&&!has(r,'Kantyna Olympus'),x:'Hurtownia Widmo: klient bez ani jednego zamówienia. Wygląda na pierwszą, porzuconą przykrywkę Zięby.'},
 {id:'henryk',t:'Ostatnia transmisja',test:r=>has(r,'zdążyliśmy wszyscy'),x:'Henryk Bąk nadał ostatnią wiadomość 2 kwietnia o 6:30: wszyscy zdążyli się ewakuować.'},
 {id:'wolski',t:'Ślad na Ceres',test:r=>has(r,'Zajazd Wolskiego')&&!has(r,'Port Pallas'),x:'Zajazd Wolskiego w Occatorze — jedyny klient Northwind na Ceres. Zbyszek Piestrzeniewicz prowadzi go od lat. Na Ceres prowadziły też trasy, których Rogal szukał w bibliotece 21 marca. Przypadek?'}
];

let SQL=null,live=null,liveKey=null,ci=0,words=[],hist=[],hi=0,E={};
const G={sec:[],wrong:[],exam:null,best:null,first:null,log:[],last:0,frag:[],dqp:null,wp:null,kol:null,kbest:null,mode:'kampania'};
const P=CASES.map(()=>({cur:0,clues:[],xp:{},h:{}}));
function fixP(p,i){const n=CASES[i].L.length,c=Math.min(p.cur|0,n),xp=p.xp&&typeof p.xp==='object'?p.xp:{};if(!p.xp)for(let j=0;j<c;j++)xp[j]=100;return {cur:c,clues:Array.isArray(p.clues)?p.clues:[],xp,h:p.h&&typeof p.h==='object'?p.h:{},dqx:p.dqx&&typeof p.dqx==='object'?p.dqx:{},wx:p.wx&&typeof p.wx==='object'?p.wx:{},bt:Array.isArray(p.bt)?p.bt:[],ech:Array.isArray(p.ech)?p.ech:[],ans:p.ans&&typeof p.ans==='object'?p.ans:{},sk:p.sk&&typeof p.sk==='object'?p.sk:{},ok:p.ok&&typeof p.ok==='object'?p.ok:undefined,kdone:p.kdone,decision:p.decision}}
// stały identyfikator zadania (z treści polecenia): zapis przetrwa dodanie albo przestawienie zadań
const tid=v=>{const s=String(v.q||'')+'|'+String(v.t||'');let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
function remapP(p,i,old){const ids=CASES[i].L.map(tid),n=ids.length;if(!Array.isArray(old)||old.join()===ids.join())return p;
  const M=new Array(old.length).fill(-1);old.forEach((x,k)=>{const a=ids.indexOf(x);if(a>=0&&ids.lastIndexOf(x)===a&&old.indexOf(x)===old.lastIndexOf(x))M[k]=a});
  // zadania bez dopasowania (np. poprawiona treść polecenia) parujemy po kolei w lukach między dopasowanymi
  {let k=0,a=0;while(k<old.length){if(M[k]>=0){a=M[k]+1;k++;continue}let k2=k;while(k2<old.length&&M[k2]<0)k2++;const lim=k2<old.length?M[k2]:n;const used=new Set(M);for(let j=k;j<k2;j++){while(a<lim&&used.has(a))a++;if(a<lim&&!old.includes(ids[a])){M[j]=a;used.add(a);a++}}k=k2}}
  const at=k=>M[k]!=null?M[k]:-1;
  const mv=o=>{const r={};for(const [k,v] of Object.entries(o||{})){const m=String(k).match(/^(\d+)(:.*)?$/);if(!m){r[k]=v;continue}const a=at(+m[1]);if(a>=0)r[a+(m[2]||'')]=v}return r};
  const cur=p.cur>=old.length?n:at(p.cur);return Object.assign(p,{xp:mv(p.xp),h:mv(p.h),dqx:mv(p.dqx),ans:mv(p.ans),sk:mv(p.sk),wx:mv(p.wx),ok:p.ok&&mv(p.ok),cur:cur>=0?cur:Math.min(p.cur,n)})}
const OLD=['akt1','akt2','akt3','akt4','trening'];
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d){
  const idx=id=>CASES.findIndex(c=>c.id===id);
  if(d.cid==='kolok'&&d.kol&&Array.isArray(d.kol.items)&&d.kol.items.length&&d.kol.items.length<=15){const pool=kolPool([]);const items=d.kol.items.map(([f,n])=>pool.find(v=>v.from===f&&v.numero===n));if(items.every(Boolean)){const kc=CASES[idx('kolok')];kc.L.length=0;items.forEach(v=>kc.L.push(v));G.kol=d.kol}}
  if(d.v===3){for(const [id,p] of Object.entries(d.P||{})){const i=idx(id);if(i>=0&&p){P[i]=fixP(remapP(p,i,d.ids&&d.ids[id]),i);if(!d.sv&&!CASES[i].quiz)for(const [k,hv] of Object.entries(P[i].h))if(hv===3&&!(k in P[i].xp)&&+k<P[i].cur){delete P[i].h[k];P[i].sk[k]=1}}}
    if(d.ids&&Array.isArray(G.wrong))0;const i=idx(d.cid);if(i>=0)ci=i}
  else if(Array.isArray(d.P)){d.P.forEach((p,k)=>{const i=idx(OLD[k]);if(i>=0&&p)P[i]=fixP(p,i)});const i=idx(OLD[d.ci]);if(i>=0)ci=i}
  else if(d.cur!=null)P[idx('akt1')]=fixP(d,idx('akt1'));
  if(Array.isArray(d.sec))G.sec=d.sec.filter(s=>SECRETS.some(x=>x.id===s));
  if(Array.isArray(d.wrong))G.wrong=d.ids?d.wrong.map(k=>{const [id,j]=k.split(':');const i=idx(id);if(i<0||!d.ids[id])return k;const a=CASES[i].L.map(tid).indexOf(d.ids[id][+j]);return a>=0?id+':'+a:null}).filter(Boolean):d.wrong;if(d.best)G.best=d.best;G.examOk=d.examOk!=null?!!d.examOk:d.best>60||(d.frag||[]).includes(8);if(d.first!=null)G.first=d.first;if(d.tvf&&typeof d.tvf==='object'){G.tvf=d.tvf;Object.assign(TVFS,d.tvf)}if(d.kbest!=null)G.kbest=d.kbest;if(d.mode==='trening')G.mode='trening';if(Array.isArray(d.log))G.log=d.log;if(d.last)G.last=d.last;if(Array.isArray(d.frag))G.frag=d.frag;
}}catch(e){}
let pr=P[ci],L=CASES[ci].L;
const K=()=>CASES[ci];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:3,sv:5,ids:Object.fromEntries(CASES.map(c=>[c.id,c.L.map(tid)])),cid:K().id,P:Object.fromEntries(CASES.map((c,i)=>[c.id,P[i]])),sec:G.sec,wrong:G.wrong,best:G.best,examOk:G.examOk,first:G.first,kol:G.kol,tvf:G.tvf,kbest:G.kbest,mode:G.mode,log:G.log.slice(-400),last:Date.now(),frag:G.frag}))}catch(e){}};
const prevLast=G.last;
function logE(m,c){G.log.push({t:Date.now(),c:c||K().id,m});if(G.log.length>400)G.log.splice(0,G.log.length-400)}
const fmtT=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+d.getFullYear()+' '+z(d.getHours())+':'+z(d.getMinutes())};
const done=p=>p.ok&&typeof p.ok==='object'?Object.keys(p.ok).length:Object.values(p.xp).filter(x=>x>0).length;
const sumXP=p=>Object.values(p.xp).reduce((a,b)=>a+(+b||0),0)+Object.values(p.dqx||{}).reduce((a,b)=>a+(+b||0),0)+Object.values(p.wx||{}).reduce((a,b)=>a+(+b||0),0);
const totalXP=()=>P.reduce((s,p,i)=>s+(CASES[i].kol?0:CASES[i].quiz?Math.min(sumXP(p),CASES[i].L.length*25):sumXP(p)),0)+G.sec.length*50;
const rankOf=x=>{let r=RANKS[0];for(const k of RANKS)if(x>=k[0])r=k;return r};
const nd=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function plural(n){const a=n%10,b=n%100;return n+' '+(n===1?'wiersz':(a>=2&&a<=4&&(b<12||b>14))?'wiersze':'wierszy')}

const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
let Q=[],typing=null,tmr=0;
function raw(t,c){const d=document.createElement('div');d.className='ln '+(c||'');d.textContent=t;out.appendChild(d);out.scrollTop=out.scrollHeight;return d}
function flush(){if(typing){clearTimeout(tmr);typing.el.textContent=typing.t;typing=null}while(Q.length){const x=Q.shift();raw(x[0],x[1])}out.scrollTop=out.scrollHeight}
function line(t,c){flush();return raw(t,c)}
function block(el){flush();out.appendChild(el);out.scrollTop=out.scrollHeight}
function say(t,c){if(fast)return void line(t,c);Q.push([t,c]);if(!typing)pump()}
function pump(){if(!Q.length){typing=null;return}const [t,c]=Q.shift(),el=raw('',c);typing={el,t};let i=0;const step=()=>{if(!typing||typing.el!==el)return;i=Math.min(t.length,i+4);el.textContent=t.slice(0,i);out.scrollTop=out.scrollHeight;if(i<t.length)tmr=setTimeout(step,10);else{typing=null;tmr=setTimeout(()=>{if(!typing)pump()},70)}};step()}

function status(){
  const x=totalXP(),rk=rankOf(x)[1];
  if(G.kol&&K().kol){stat.textContent='KOLOKWIUM · zad. '+Math.min(pr.cur+1,L.length)+'/'+L.length+' · zaliczone '+Object.keys(pr.ok||{}).length+' · ⏱ '+kolLeft();return}
  if(G.exam){const e=G.exam;stat.textContent='EGZAMIN · pytanie '+Math.min(e.pos+1,e.qs.length)+'/'+e.qs.length+' · wynik '+e.score+' · '+rk+' · '+x+' XP';return}
  const n=Math.min(pr.cur,L.length),w=14,f=Math.round(n/L.length*w);
  stat.textContent=(G.mode==='trening'?'TRENING · ':'')+K().tag+' · '+(pr.cur<L.length?'zad. '+(pr.cur+1)+'/'+L.length:'ukończono')+' ['+'█'.repeat(f)+'░'.repeat(w-f)+'] '+rk+' · '+x+' XP'+(G.frag.length?' · ◆ '+G.frag.length+'/8':'');
}

// ---------- bazy ----------
function fx(d){
  const p=(v,a,b)=>{if(v==null)return null;const x=isoParts(v);return x?(a===0?x.y:a===5?x.mo:x.d):null};
  d.create_function('YEAR',v=>p(v,0));d.create_function('MONTH',v=>p(v,5));d.create_function('DAY',v=>p(v,8));
  d.create_function('LEN',v=>v==null?null:String(v).replace(/\s+$/,'').length);
  d.create_function('ISNULL',(a,b)=>a==null?b:a);
  d.create_function('CHARINDEX',(a,b)=>a==null||b==null?null:String(b).indexOf(String(a))+1);
  d.create_function('GETDATE',()=>fmtD(new Date(),true));
  fxT(d);
  d.create_function('UPPER',v=>v==null?null:String(v).toUpperCase());d.create_function('LOWER',v=>v==null?null:String(v).toLowerCase());
  return d}
const bases={};
function baseOf(k){if(!bases[k]){const d=new SQL.Database();d.run(ciDDL(DBS[k].seed()));bases[k]=d.export();d.close()}return bases[k]}
const taskDb=()=>(L[pr.cur]&&L[pr.cur].db)||K().db||liveKey||'stacja';
const fresh=(k)=>fx(new SQL.Database(baseOf(k||taskDb())));
const bases2={};
function fresh2(k){if(!bases2[k]){const d=new SQL.Database();d.run(ciDDL(DBS[k].seed2()));bases2[k]=d.export();d.close()}return fx(new SQL.Database(bases2[k]))}
// druga kopia danych: wykrywa zapytania „dopasowane” do jednej bazy (np. wpisane na sztywno id albo wartości)
function secondOk(v,q){const k=v.db||K().db;if(!DBS[k]||!DBS[k].seed2||v.st||v.fin)return true;const refs=[v.ref||v.a,...avgAlt(v.a),...(v.alt||[])];const topR=/^(\s*select\s+(?:distinct\s+)?top\s*(?:\(\s*\d+\s*\)|\d+))(?!\s*percent)(?!\s+with\s+ties)/i;
  const d=fresh2(k);try{const a=run(d,q);return refs.some(r=>{try{const e=run(d,r);if(topR.test(r)){if(!a||!e||a.columns.length!==e.columns.length||a.values.length!==e.values.length)return false;const pool=norm(run(d,r.replace(topR,'$1 WITH TIES')));return norm(a).every(x=>pool.includes(x))}return same(a,e)}catch(e){return false}})}catch(e){return false}finally{d.close()}}
function build(n){const d=fresh(K().db);d.run('PRAGMA foreign_keys = ON');const tt=TT,mine=(P[ci]&&P[ci].ans)||{};const run1=a=>{TT=typesOf(d);if(isProgram(a))progRun(d,a);else d.exec(tsql(a,d))};
  for(let j=0;j<n&&j<L.length;j++){const u=mine[j];if(u&&u!==L[j].a){let ok=false;try{d.run('SAVEPOINT b');try{run1(u);ok=true}catch(e){}if(ok)d.run('RELEASE b');else{d.run('ROLLBACK TO b');d.run('RELEASE b')}}catch(e){}if(ok)continue}
    try{if(L[j].a)run1(L[j].a)}catch(e){}}TT=tt;return d}
const mk=()=>K().chain?build(pr.cur):fresh();
function one(d,q){const r=d.exec(q);return r.length&&r[0].values.length?r[0].values[0][0]:null}
function cols(d,t){return (d.exec('PRAGMA table_info("'+t+'")')[0]||{values:[]}).values}
function sp(d,fn){d.run('SAVEPOINT chk');try{return fn()}finally{d.run('ROLLBACK TO chk');d.run('RELEASE chk')}}
function fails(d,q){return sp(d,()=>{try{d.run(q);return false}catch(e){return true}})}
function tnames(){const t=live.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name");return t.length?t[0].values.map(x=>x[0]):[]}
const qn=n=>/\s/.test(n)?'['+n+']':n;
function refreshWords(){const t=tnames(),cs=t.flatMap(n=>cols(live,n).map(x=>x[1]));words=[...new Set([...t.flatMap(n=>n.split(' ')),...cs,...KW,...FN,...CMDS])];TT=typesOf(live)}
function setLive(k,quiet){if(live)live.close();liveKey=k;live=K().chain?build(pr.cur):fresh(k);refreshWords();if(!quiet)line('[baza: '+DBS[k].file+']','dim');$('#ttl').textContent='ORFEUSZ-7 // '+K().bar+' · '+DBS[k].file}
function syncLive(){if(K().quiz)return;const k=K().chain?K().db:taskDb();if(k!==liveKey)setLive(k)}
function useCase(i){G.dqp=null;G.wp=null;ci=i;pr=P[i];L=K().L;E={};liveKey=null;if(live){live.close();live=null}if(!K().quiz||!live){const k=K().chain?K().db:(taskDb()||'stacja');setLive(k,true)}save();status()}
function emptyRes(d,t){if(!/^\s*(select|with)\b/i.test(lastStmt(t)))return null;let c=null;try{for(const st of d.iterateStatements(t)){const n=st.getColumnNames();c=n.length?n:null;st.free()}}catch(e){return null}return c?{columns:c,values:[]}:null}
function lastStmt(t){const p=t.replace(/'(?:[^']|'')*'/g,"''").split(';').map(x=>x.trim()).filter(Boolean);return p.length?p[p.length-1]:''}
function run(d,q){const t=tsql(q,d);const r=d.exec(t);let l=r.length?r[r.length-1]:emptyRes(d,t);if(l&&l.columns.includes('__tie')){const k=l.columns.indexOf('__tie');l={columns:l.columns.filter((_,i)=>i!==k),values:l.values.map(x=>x.filter((_,i)=>i!==k))}}return hideCols(l)}
const nv=v=>v==null?null:typeof v==='number'?Math.round(v*100)/100:String(v).trim();
const norm=r=>r.values.map(x=>JSON.stringify(x.map(nv))).sort();
function same(a,b){if(!a||!b)return !a&&!b;if(a.columns.length!==b.columns.length)return false;const x=norm(a),y=norm(b);return x.length===y.length&&x.every((v,i)=>v===y[i])}
function diff(a,b){if(!a)return 'to polecenie nie zwraca tabeli wyników — w tym zadaniu potrzebny jest SELECT';if(!b)return 'oczekiwany wynik jest pusty';if(!a.values.length&&b.values.length)return 'zapytanie zwróciło 0 wierszy, a powinno być '+plural(b.values.length)+' — warunek WHERE/JOIN odrzuca za dużo';if(a.columns.length!==b.columns.length)return 'masz '+a.columns.length+' kol., a potrzeba '+b.columns.length+' (np. '+b.columns.join(', ')+')';if(a.values.length!==b.values.length)return 'masz '+plural(a.values.length)+', a powinno być '+plural(b.values.length);return 'liczba wierszy się zgadza, ale wartości nie — sprawdź warunki i kolejność kolumn'}
function expect(i){const key=ci+':'+i;if(!(key in E)){const d=fresh(L[i].db||K().db);if(L[i].st){d.exec(tsql(L[i].a,d));E[key]=run(d,L[i].st)}else E[key]=run(d,L[i].ref||L[i].a);d.close()}return E[key]}
function sortedBy(r,spec){if(!r)return false;const cmp=(a,b)=>{if(a===b)return 0;if(a==null)return -1;if(b==null)return 1;if(typeof a==='number'&&typeof b==='number')return a-b;return String(a).toLowerCase()<String(b).toLowerCase()?-1:String(a).toLowerCase()>String(b).toLowerCase()?1:0};
  for(let i=1;i<r.values.length;i++){for(const [c,dir] of spec){const x=cmp(r.values[i-1][c],r.values[i][c])*(dir==='desc'?-1:1);if(x<0)break;if(x>0)return false}}return true}

function table(r){
  const cs=r.columns,rows=r.values.slice(0,80).map(x=>x.map(v=>v==null?'NULL':typeof v==='number'?String(nv(v)):String(v)));
  const Wd=cs.map((c,i)=>Math.min(46,Math.max(!c||/[(|*+\/']/.test(c)?11:c.length,...rows.map(x=>x[i].length))));
  const wrap=(s,w)=>{const o=[];let c='';for(const word of s.split(' ')){let t=word;while(t.length>w){if(c){o.push(c);c=''}o.push(t.slice(0,w));t=t.slice(w)}if(!c)c=t;else if((c+' '+t).length<=w)c+=' '+t;else{o.push(c);c=t}}o.push(c);return o};
  const sep='+'+Wd.map(w=>'-'.repeat(w+2)).join('+')+'+';
  const row=cells=>{const parts=cells.map((c,i)=>wrap(c,Wd[i])),h=Math.max(...parts.map(p=>p.length));let s='';for(let k=0;k<h;k++)s+='| '+parts.map((p,i)=>(p[k]||'').padEnd(Wd[i])).join(' | ')+' |\n';return s};
  let s=sep+'\n'+row(cs.map(c=>!c||/[(|*+\/']/.test(c)?'(bez nazwy)':c))+sep+'\n';for(const x of rows)s+=row(x);s+=sep+'\n('+plural(r.values.length)+(r.values.length>80?', pokazano 80':'')+')';
  const pre=document.createElement('pre');pre.className='tbl';pre.textContent=s;block(pre);
}

function err(m){
  let h='',g;
  if(g=m.match(/no such table: (\S+)/))h='Nie ma tabeli '+g[1]+' w bazie '+(liveKey?DBS[liveKey].file:'')+'. Wpisz: tabele — albo przełącz bazę: baza northwind / baza library / baza joindb';
  else if(g=m.match(/no such column: (\S+)/))h='Nie ma kolumny '+g[1]+'. Sprawdź nazwy: opis <tabela>';
  else if(g=m.match(/no such function: (\S+)/))h='Ta funkcja nie jest tu dostępna: '+g[1]+'.';
  else if(/incomplete input|unrecognized token/.test(m))h='Zapytanie urwane — może brakuje apostrofu, nawiasu albo END?';
  else if(/syntax error/.test(m))h='Błąd składni. Kolejność: SELECT … FROM … JOIN … WHERE … GROUP BY … HAVING … ORDER BY';
  else if(/misuse of window function/.test(m))h='Funkcji okienkowej nie użyjesz w WHERE ani GROUP BY — opakuj zapytanie w podzapytanie albo CTE.';
  else if(/misuse of aggregate/.test(m))h='Funkcji COUNT/SUM/AVG nie użyjesz w WHERE — warunek na grupy idzie do HAVING.';
  else if(/ambiguous column/.test(m))h='Ta kolumna jest w kilku tabelach — dopisz alias, np. o.OrderID';
  else if(/SELECTs to the left and right of/.test(m))h='Oba zapytania w UNION / INTERSECT / EXCEPT muszą mieć tyle samo kolumn.';
  else if(g=m.match(/NOT NULL constraint failed: (\S+)/))h='Kolumna '+g[1]+' nie może być pusta (NOT NULL).';
  else if(/CHECK constraint failed/.test(m))h='Wartość łamie regułę CHECK tej tabeli. Zobacz jej definicję: opis <tabela>.';
  else if(/UNIQUE constraint failed/.test(m))h='Taka wartość już istnieje (UNIQUE albo PRIMARY KEY).';
  else if(/FOREIGN KEY constraint failed/.test(m))h='Klucz obcy: wskazujesz na nieistniejący wiersz albo usuwasz wiersz, na który ktoś wskazuje.';
  else if(/already exists/.test(m))h='Ten obiekt już istnieje. Usuń go (DROP TABLE / DROP VIEW / DROP INDEX …) albo wpisz reset.';
  else if(/within a transaction/.test(m))h='Transakcja jest już otwarta — zakończ ją COMMIT albo ROLLBACK.';
  else if(/no transaction is active/.test(m))h='Nie ma otwartej transakcji — zacznij od BEGIN TRANSACTION.';
  else if(/APPLY/i.test(m))h='CROSS/OUTER APPLY nie jest tu obsługiwane — zapisz to jako JOIN z podzapytaniem.';
  line('BŁĄD: '+m,'err');if(h)line('MNEMOS: '+h,'ai');
}

// ---------- prezentacja zadań ----------
function showQuiz(v,head){
  say('');if(head)say(head,'hd');
  say(v.q,'goal');(v.o||[]).forEach((o,k)=>say('   '+'abcdefgh'[k]+')  '+o,'st'));
  say('(poprawnych może być kilka — wpisz literę albo wszystkie litery, np. b albo acd)','dim');
}
function showLevel(){
  if(G.exam)return showExamQ();
  if(G.kol&&K().kol){const left=L.map((_,i)=>pr.ok&&pr.ok[i]?0:i+1).filter(Boolean);if(!left.length)return kolEnd(false);
    if(pr.cur>=L.length){status();say('Do rozwiązania zostały zadania: '+left.join(', ')+'. Zegar nadal działa — wpisz  idz '+left[0]+'  albo  koniec, żeby oddać pracę.','note');return}}
  if(pr.cur>=L.length)return finale();
  const v=L[pr.cur];syncLive();
  if(!K().quiz){
    pr.bt=pr.bt||[];pr.dqx=pr.dqx||{};
    if(G.mode!=='trening'&&K().beats&&K().beats[v.c]&&pr.cur>0&&!pr.bt.includes(v.c)){pr.bt.push(v.c);save();K().beats[v.c].forEach(x=>say(x[0],x[1]))}
    pr.wx=pr.wx||{};if(!G.wp&&!(G.mode==='trening'&&K().lab)&&pr.cur>0&&L[pr.cur-1]&&L[pr.cur-1].w&&pr.wx[pr.cur-1]==null&&pr.xp[pr.cur-1])G.wp={i:pr.cur-1};
    if(G.wp){const w=L[G.wp.i].w;say('');showQuiz(w,'══ WNIOSEK · '+K().tag+' · po zadaniu '+(G.wp.i+1)+' ══');say('(+50 XP za trafny wniosek · odpowiedz literą · pomin = pokaż notatkę bez punktów)','dim');status();return}
    const dq=v.dq||[];const j=dq.findIndex((_,k)=>!((pr.cur+':'+k) in pr.dqx));
    if(j>=0){G.dqp={i:pr.cur,j};const q=dq[j];say('');if((j===0||q.dia)&&q.dia!=='-')showDiagram(q.dia||null);
      showQuiz(q,'══ ODCZYT SCHEMATU · '+K().tag+' · przed zadaniem '+(pr.cur+1)+' ══');say('(+50 XP · znaczenie symboli: diagram legenda · ponowny rysunek: diagram)','dim');status();return}
    G.dqp=null;
  }
  if(K().quiz){showQuiz(v,'══ '+K().tag+' · '+K().ch[v.c]+' ══');say('PYTANIE '+(pr.cur+1)+'/'+L.length+(v.t?' · '+v.t:''),'dim');status();return}
  say('');say('══ '+K().tag+' · '+K().ch[v.c]+' ══','hd');say('ZADANIE '+(pr.cur+1)+'/'+L.length+' · '+v.t+(v.src?'   ['+v.src+']':''),'hd2');
  if(K().lab||v.db&&v.db!==K().db)say('baza: '+DBS[taskDb()].file,'dim');
  if(v.s)say(v.s,'st');
  if(v.l)say('MNEMOS: '+v.l,'ai');if(v.e)say('np.  '+v.e,'ex');
  if(v.pre&&live){try{const m=v.pre(live);if(m)say('('+m+')','dim')}catch(e){}}
  say('▶ CEL: '+v.q,'goal');
  if(pr.cur<3&&ci===0)say('(utknąłeś? wpisz: podpowiedz · tabele · '+K().tip+')','dim');
  status();
}
const introOf=()=>{if(G.mode==='trening'&&TRAIN.includes(K().id)&&!K().kol)return [[K().name+' · tryb treningu: same zadania z zajęć, bez fabuły. Powrót do historii: tryb kampania.','dim']];const x=K().intro;return typeof x==='function'?x():(x||[])};
function finale(){
  if(K().kol){if(pr.kdone)return;pr.kdone=1;status();say('');say('K O L O K W I U M   Z A K O Ń C Z O N E','logo');kolSummary();status();return}
  const solved=Object.values(pr.xp).filter(x=>x>0).length,passed=K().quiz||solved>=Math.ceil(L.length*0.7);
  status();say('');say(!passed?'K O N I E C   A R C H I W U M':K().drill?'T R E N I N G   U K O Ń C Z O N Y':K().quiz?'T E S T   U K O Ń C Z O N Y':K().lab?'L A B O R A T O R I U M   Z A L I C Z O N E':'S P R A W A   Z A M K N I Ę T A','logo');
  if(!passed){const key=ci+':'+solved;if(G.lastEnd===key&&Date.now()-G.lastEndT<3000)return;G.lastEnd=key;G.lastEndT=Date.now();say('Dotarłeś do końca, ale samodzielnie rozwiązałeś '+solved+' z '+L.length+' zadań. Zaliczenie i fragment dziennika dostaniesz przy co najmniej '+Math.ceil(L.length*0.7)+'. Pominięte zadania pokaże  postep, wrócisz przez  idz N.','note');status();return}
  const fn=K().frag;if(fn===8&&!G.frag.includes(8)&&!G.examOk)say('◇ Fragment 8 dziennika otworzy się dopiero po zdanym egzaminie: wpisz  egzamin  (30 losowych pytań, próg 60%).','note');else if(fn&&!G.frag.includes(fn)){G.frag.push(fn);G.frag.sort((a,b)=>a-b);logE('Odzyskano fragment dziennika Archiwistki '+fn+'/8.');save();
    say('◆ ODZYSKANO FRAGMENT DZIENNIKA ARCHIWISTKI · '+fn+'/8','note');say('„'+FRAG[fn][1]+'”','ai');say('— Helena Mróz, '+FRAG[fn][0],'dim');say('(wszystkie fragmenty: archiwistka)','dim')}
  const e=typeof K().end==='function'?K().end(live):K().end;(e||[]).forEach(x=>say(x[0],x[1]));
  if(!G.log.some(e=>e.c===K().id&&e.m.startsWith('Ukończono')))logE('Ukończono: '+K().name+'.');save();
  const x=totalXP();say('Twój stopień: '+rankOf(x)[1]+' ('+x+' XP). Wpisz  profil, żeby zobaczyć szczegóły, albo  sprawa, żeby wybrać następne archiwum.','dim');
}
// podpowiedź, która jest gotowym kodem, zamieniamy najpierw na szkielet (same słowa kluczowe)
const sqz=x=>String(x||'').toLowerCase().replace(/[\s;]+/g,'');
function looksSolved(h,a){const x=sqz(h),y=sqz(a);if(!x||!y)return false;if(x===y||y.startsWith(x)&&x.length>y.length*.6)return true;
  const tw=s=>new Set(String(s).toLowerCase().match(/[a-ząćęłńóśźż_]\w*|\d+|'[^']*'/g)||[]);const A=tw(a),H=tw(h);let c=0;for(const w of A)if(H.has(w))c++;return /^\s*(select|with|insert|update|delete|create)\b/i.test(h)&&c>=A.size*.8}
const SKW=new Set('SELECT TOP DISTINCT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY GROUP HAVING JOIN LEFT RIGHT FULL OUTER CROSS INNER ON AS UNION ALL ANY EXISTS INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW PROCEDURE TRIGGER WITH ASC DESC CASE WHEN THEN ELSE END INTERSECT EXCEPT BEGIN TRAN COMMIT ROLLBACK COUNT SUM AVG MIN MAX'.split(' '));
function skeleton(a){let o=[],gap=false;for(const t of lex(a)){if(t.t==='ws')continue;if(t.t==='id'&&SKW.has(t.v.toUpperCase())){o.push(t.v.toUpperCase());gap=false}else if(t.t==='('||t.t===')'){o.push(t.v);gap=false}else if(!gap){o.push('…');gap=true}}return o.join(' ').replace(/\( /g,'(').replace(/ \)/g,')')}
function win(zero){
  const v=L[pr.cur],before=rankOf(totalXP())[1],h=pr.h[pr.cur]|0,base=K().quiz?25:100,g=zero?0:h>=3?0:h===2?Math.round(base*.3):h===1?Math.round(base*.7):base;
  pr.xp[pr.cur]=Math.max(pr.xp[pr.cur]|0,g);
  if(K().kol&&!zero)(pr.ok=pr.ok||{})[pr.cur]=1;
  if(!zero)say(K().kol?'✔ ZALICZONE':'✔ '+(K().quiz?'DOBRZE':'CEL OSIĄGNIĘTY')+'  +'+g+' XP','ok');
  const ask=v.w&&!zero&&!(G.mode==='trening'&&K().lab)&&!((pr.wx=pr.wx||{})[pr.cur]!=null);
  if(ask){G.wp={i:pr.cur};say('MNEMOS: Mam wynik. Zanim zapiszę go w notatkach — co z niego wynika?','ai')}
  else if(v.k){if(!pr.clues.includes(v.k))pr.clues.push(v.k);say('+ do notatek: '+v.k,'note')}
  if(!K().quiz&&!zero)logE('Zadanie '+(pr.cur+1)+' · '+v.t+(v.src?' ['+v.src+']':'')+(v.k&&!ask?' — '+v.k:''));
  if(K().quiz&&pr.cur+1===L.length)logE('Przerobiono cały test z wykładów.');
  if(K().quiz&&v.x&&!zero)say('Wyjaśnienie: '+v.x,'st');
  const after=rankOf(totalXP())[1];if(after!==before)say('★ AWANS: nowy stopień — '+after+'!','note');
  pr.cur++;if(!K().chain&&!K().quiz&&!K().kol)while(pr.cur<L.length&&pr.xp[pr.cur]>0)pr.cur++;
  const ec=G.mode==='trening'?null:K().echo;if(ec&&!zero){pr.ech=pr.ech||[];const n=ec.length,Ln=L.length;for(let k=0;k<n;k++){const at=Math.round((k+1)*Ln/(n+1));if(pr.cur===at&&!pr.ech.includes(k)){pr.ech.push(k);say('— ECHO PAMIĘCI · '+(K().tag)+' · '+Math.round(pr.cur/Ln*100)+'% —','dim');ec[k].forEach(x=>say(x[1],x[0]));logE('Echo pamięci: '+ec[k].map(x=>x[1]).join(' ').slice(0,90)+'…')}}}
  save();status();setTimeout(showLevel,K().quiz?900:(ec?700:500));
}
function checkProg(ctx,q){const v=L[pr.cur];if(!v||!v.pc)return false;let msg='';try{msg=v.pc(ctx,live,q)||''}catch(e){msg='nie udało się sprawdzić ('+e.message+')'}if(!msg&&v.need&&!v.need.test(noCom(q)))msg=v.nm;if(!msg&&K().chain)(pr.ans=pr.ans||{})[pr.cur]=q;if(!msg)win();else line('[cel jeszcze nie osiągnięty: '+msg+']','dim');return true}
const noCom=q=>q.replace(/'(?:[^']|'')*'/g,m=>m.replace(/--/g,'‐‐').replace(/\/\*/g,'/∗')).replace(/--[^\n]*/g,' ').replace(/\/\*[\s\S]*?\*\//g,' ');
const SORTW=/chronologicz|alfabetycz|posortuj|sortuj|uporządkuj|malejąco|rosnąco|od najwię|od najmn|od najstar|od najmł|od najnow|od najwcz|od najpóź|w kolejności|kolejno/i;
// kolejność z ORDER BY wzorca -> [[indeks kolumny, 'asc'|'desc'], …] albo null
function ordSpec(ref,cols){const m=noCom(ref).replace(/;\s*$/,'').match(/\border\s+by\s+([\s\S]+)$/i);if(!m||/\)/.test(m[1].replace(/\([^()]*\)/g,'')))return null;
  const cn=cols.map(c=>String(c).toLowerCase());const out=[];
  for(const it of m[1].split(',')){const g=it.trim().match(/^([\s\S]+?)(\s+(asc|desc))?$/i);if(!g)return null;let e=g[1].trim().replace(/[\[\]"]/g,'').toLowerCase();
    if(/^\d+$/.test(e)){out.push([+e-1,(g[3]||'asc').toLowerCase()]);continue}
    let k=cn.indexOf(e);if(k<0)k=cn.indexOf(e.replace(/^\w+\./,''));if(k<0)return null;out.push([k,(g[3]||'asc').toLowerCase()])}
  return out}
const avgAlt=a=>/\bavg\s*\(/i.test(a)?[a.replace(/\bavg\s*\(\s*(?!distinct\b)/gi,'AVG(1.0 * ')]:[];
const tabsOf=q=>{const o=[...noCom(q).matchAll(/\b(?:from|join|apply)\s+(\[[^\]]+\]|"[^"]+"|[\w.]+)/gi)].map(m=>m[1]);
  // FROM a x, b y, c — kolejne tabele po przecinku
  try{const T=lex(noCom(q)).filter(x=>x.t!=='ws'),stop=/^(where|join|inner|left|right|full|cross|outer|on|group|order|having|union|except|intersect|option|for|select|apply)$/i;
    for(let i=0;i<T.length;i++){if(!(T[i].t==='id'&&/^from$/i.test(T[i].v)))continue;let j=i+1,d=0;
      for(;j<T.length;j++){const x=T[j];if(x.t==='(')d++;else if(x.t===')'){if(!d)break;d--}else if(!d&&x.t===';')break;else if(!d&&x.t==='id'&&stop.test(x.v))break;
        else if(!d&&x.t===','){let k=j+1,nm='';if(T[k]&&T[k].t==='id'&&!stop.test(T[k].v)){nm=T[k].v;k++;while(T[k]&&T[k].t==='.'&&T[k+1]&&T[k+1].t==='id'){nm+='.'+T[k+1].v;k+=2}}if(nm)o.push(nm)}}}}catch(e){}
  return [...new Set(o.map(x=>x.replace(/[\[\]"]/g,'').split('.').pop().toLowerCase()).filter(x=>x&&!/^(select|values)$/.test(x)))]};
// czy główny SELECT zwraca same stałe (bez kolumn, *, zmiennych i funkcji agregujących)?
const SKW2=new Set('AS DISTINCT ALL TOP PERCENT WITH TIES CAST CONVERT TRY_CAST INT INTEGER BIGINT SMALLINT TINYINT VARCHAR NVARCHAR CHAR NCHAR DECIMAL NUMERIC MONEY FLOAT REAL DATE DATETIME DATETIME2 BIT NULL N CASE WHEN THEN ELSE END AND OR NOT IS IN LIKE BETWEEN'.split(' '));
function constSel(q){try{const T=lex(noCom(q)).filter(x=>x.t!=='ws');let i=T.findIndex(x=>x.t==='id'&&/^select$/i.test(x.v));if(i<0)return false;let d=0,prev=null;
  for(let j=i+1;j<T.length;j++){const x=T[j];if(x.t==='(')d++;else if(x.t===')')d--;if(!d&&x.t==='id'&&/^(from|union|except|intersect|where|order|group)$/i.test(x.v))break;
    if(x.t==='var')return false;
    if(x.t==='op'&&x.v==='*'&&(!prev||prev.t==='('||prev.t===','||prev.t==='.'||prev.t==='id'&&/^(select|distinct|all)$/i.test(prev.v)))return false;
    if(x.t==='id'){const U=x.v.toUpperCase();if(/^AS$/.test(U)){j++;prev=T[j];continue}
      if(prev&&(prev.t==='str'||prev.t==='num'||prev.t===')')&&(!T[j+1]||T[j+1].t===','||/^from$/i.test(T[j+1].v||'')||T[j+1].t===';')&&!SKW2.has(U)){prev=x;continue}
      if(!SKW2.has(U))return false}
    prev=x}return true}catch(e){return false}}
function check(q){
  if(G.dqp)return line('[najpierw odpowiedz na pytanie o schemat — wpisz literę, np. a]','dim');
  if(G.wp)return line('[najpierw odpowiedz, co wynika z poprzedniego tropu — wpisz literę, np. a]','dim');
  const v=L[pr.cur];if(!v||K().quiz)return;let ok=false,msg='',viaAlt=false;
  if(v.pc)return line('[to zadanie wymaga programu T-SQL — zobacz CEL]','dim');
  const want=K().chain?K().db:taskDb();
  if(liveKey&&want&&liveKey!==want)return line('[tryb swobodny: baza '+DBS[liveKey].file+' nie należy do bieżącego zadania, więc wyniki nie są sprawdzane. Wróć: baza '+want+']','dim');
  const qc=noCom(q);
  if(K().chain||v.chk){try{msg=v.chk(live,q)||''}catch(e){msg='nie udało się sprawdzić ('+e.message+')'}ok=!msg}
  else{
    try{const d=fresh();
      if(v.st){d.exec(tsql(q,d));ok=same(run(d,v.st),expect(pr.cur));if(!ok)msg='dane w tabeli nie są jeszcze takie, jak trzeba'}
      else if(v.fin){if(K().forbid.test(qc)||/\bid\s*(=|in\b)\s*\(?\s*\d/i.test(qc))msg=K().forbidMsg||'nie wpisuj danych podejrzanego (ani jego id) — niech dane same go wskażą';else if(tabsOf(q).length<2)msg='finał musi połączyć dowody z co najmniej dwóch tabel (JOIN albo podzapytanie) — jedna tabela niczego nie udowadnia';else{const a=run(d,q);ok=!!a&&a.values.length===1&&a.values[0].some(x=>x===K().must);if(ok){const ex=expect(pr.cur);if(ex&&a.columns.length!==ex.columns.length){ok=false;msg='sprawca się zgadza, ale wynik ma mieć te kolumny co w poleceniu ('+ex.columns.join(', ')+')'}}if(!ok&&!msg)msg=a?'wynik ma '+plural(a.values.length)+'; potrzebny dokładnie jeden, '+(K().finMsg||'wskazujący sprawcę'):'zapytanie nie zwróciło tabeli'}}
      else{const a=run(d,q),e=expect(pr.cur);ok=same(a,e);
        if(!ok){for(const x of [...avgAlt(v.a),...(v.alt||[])]){const d2=fresh();try{if(same(a,run(d2,x))){ok=true;viaAlt=!avgAlt(v.a).includes(x);break}}catch(_){}d2.close()}}
        if(!ok)msg=diff(a,e);
        else if(e&&!e.values.length){ // pusty wynik oczekiwany: musi to być TO zapytanie, a nie dowolne puste
          const bn=x=>String(x).toLowerCase().replace(/[\[\]"\s]/g,'');
          if(/\bwhere\b[\s\S]*?\b(\d+)\s*(=|<>|!=|<|>)\s*(\d+)\b/i.test(qc)&&!/\bwhere\b[\s\S]*?\b(\d+)\s*(=|<>|!=|<|>)\s*(\d+)\b/i.test(noCom(v.a))){ok=false;msg='warunek typu 1=0 zawsze daje pusty wynik — napisz prawdziwy warunek'}
          else if(!e.columns.every((c,i)=>bn(c)===bn(a.columns[i])||/^\(?no column|^\w*\(/i.test(c))){ok=false;msg='wynik jest pusty jak trzeba, ale kolumny się nie zgadzają: potrzebne '+e.columns.join(', ')}
          else{const need=tabsOf(v.a),have=tabsOf(q);const miss=need.filter(t=>!have.includes(t));if(miss.length){ok=false;msg='wynik jest pusty, ale zapytanie nie sięga do tabel z polecenia ('+miss.join(', ')+')'}
            else{const lits=[...new Set((noCom(v.a).replace(/\bselect\b[\s\S]*?\bfrom\b/i,' ').match(/'[^']*'|\b\d+\b/g)||[]).map(x=>x.replace(/'/g,'').toLowerCase()))],uq=noCom(q).toLowerCase();const gone=lits.filter(x=>!uq.includes(x));if(gone.length){ok=false;msg='wynik jest pusty jak trzeba, ale warunek różni się od polecenia (sprawdź: '+gone.join(', ')+') — pusty wynik nie może być przypadkiem'}}}}
        if(ok&&a){const named=[...((noCom(v.a).match(/\bselect\b([\s\S]*?)\bfrom\b/i)||['',''])[1]).matchAll(/\bas\s+\[?([A-Za-ząćęłńóśźż_]\w*)\]?/gi)].map(m=>m[1]).filter(n=>n.length>1&&!/^(int|varchar|nvarchar|decimal|money|date|datetime|float|real|char)$/i.test(n)&&new RegExp('(^|[^\\wąćęłńóśźż])'+n+'($|[^\\wąćęłńóśźż])','i').test(v.q||'')),have=a.columns.map(c=>String(c).toLowerCase());const miss=named.filter(n=>!have.includes(n.toLowerCase()));if(miss.length){ok=false;msg='wynik się zgadza, ale polecenie wymaga nazw kolumn: '+miss.join(', ')+' (użyj AS)'}}
        if(ok&&v.names&&v.names.some((name,i)=>name&&name.toLowerCase()!==String(a.columns[i]).toLowerCase())){ok=false;msg='sprawdź aliasy kolumn. Oczekuję: '+v.names.map(x=>x||'–').join(', ')}
        if(ok&&/\bselect\s+distinct\b/i.test(v.a)&&!/\b(distinct|group\s+by|union|intersect|except)\b/i.test(qc)){ok=false;msg='wynik może mieć powtórzenia — polecenie wymaga unikalnych wartości (DISTINCT)'}
        if(ok){const spec=v.ord||((SORTW.test(v.q||'')&&/\border\s+by\b/i.test(v.a))?(ordSpec(v.a,e.columns)||'any'):null);
          if(spec){if(!/\border\s+by\b/i.test(qc)){ok=false;msg='wynik się zgadza, ale zadanie wymaga sortowania — dodaj ORDER BY'}
            else if(spec!=='any'&&!sortedBy(a,spec)){ok=false;msg='wiersze się zgadzają, ale kolejność nie — sprawdź ORDER BY (kolumny i ASC/DESC)'}
            else if(spec==='any'&&/\bdesc\b/i.test(noCom(v.a))!==/\bdesc\b/i.test(qc)){ok=false;msg='wiersze się zgadzają, ale kierunek sortowania nie — sprawdź ASC/DESC'}}}}
      d.close();
    }catch(e){return}
  }
  if(ok&&!K().chain&&!v.chk&&!v.st&&!v.fin){const need=tabsOf(v.ref||v.a).filter(t=>DBS[taskDb()]&&tnames().some(n=>n.toLowerCase()===t)),have=tabsOf(q);if(need.length&&!need.some(t=>have.includes(t))){ok=false;msg='wynik się zgadza, ale zapytanie nie czyta danych z tabel ('+need.join(', ')+'). Nie wpisuj gotowych wartości — niech policzy je baza'}
    else if(need.length&&constSel(q)&&!constSel(v.ref||v.a)){ok=false;msg='wynik się zgadza, ale SELECT zwraca wpisane na sztywno wartości, a nie dane z tabeli. Niech wynik policzy baza (kolumny, COUNT, SUM…)'}}
  if(ok&&v.need&&!v.need.test(qc)){ok=false;msg=v.nm}
  if(ok&&v.fin&&K().id==='biblio'){msg=evidence(q,true);ok=!msg}
  if(ok&&!K().chain&&!v.chk&&!secondOk(v,q)){ok=false;msg='wynik zgadza się na tej bazie, ale na DRUGIEJ kopii danych (inne zamówienia i wypożyczenia) już nie — zapytanie pasuje tylko do tych konkretnych danych. Nie wpisuj na sztywno id ani wyliczonych wartości; zapisz warunek ogólnie'}
  if(ok&&viaAlt)line('[zaliczone, ale Twoja interpretacja polecenia różni się od wzorcowej. Wzorzec: '+v.a.replace(/\s+/g,' ').trim()+']','dim');
  if(ok&&K().chain)(pr.ans=pr.ans||{})[pr.cur]=q;
  if(ok&&K().id==='akt4'&&/decyzja/i.test(v.a||'')){try{pr.decision=one(live,'SELECT wybor FROM decyzja ORDER BY id DESC LIMIT 1')}catch(e){}}
  if(ok)win();else line('[cel jeszcze nie osiągnięty: '+msg+']','dim');
}
function secrets(r){if(G.mode==='trening'||G.kol||G.exam)return;for(const s of SECRETS)if(!G.sec.includes(s.id)&&s.test(r)){G.sec.push(s.id);logE('Odkryto sekret: '+s.t+'.');save();say('◆ SEKRET ODKRYTY: '+s.t+'  +50 XP','note');say(s.x,'st');status()}}
function sql(q){
  if(K().quiz&&!G.exam&&live==null)return line('To jest test z teorii — odpowiadasz literami (np. b albo ac). Zapytania SQL wpisuj w innych archiwach.','dim');
  if(isProgram(q)){
    const ctx={};let bad=null;
    try{progRun(live,q,ctx)}catch(e){bad=e}
    for(const x of ctx.log||[]){if(x.r)table(x.r);else line(x.p,'note')}
    (ctx.warn||[]).forEach(w=>line('uwaga: '+w,'dim'));
    if(bad){err(bad.message);if(live.__tc){try{live.run('ROLLBACK')}catch(_){}live.__tc=0;line('(otwarta transakcja została wycofana po błędzie)','dim')}refreshWords();return}
    if(!(ctx.log||[]).length)line('Polecenia wykonane.','dim');
    refreshWords();
    for(const x of ctx.sets)secrets(x);
    const v=L[pr.cur];if(v&&v.pc)return checkProg(ctx,q);
    if(v&&!K().quiz&&ctx.sets.length&&!/\b(declare|print|exec|execute|if|while)\b/i.test(q.replace(/'[^']*'/g,'')))return check(q);
    if(v&&!K().quiz)line('[programy T-SQL (DECLARE, PRINT, EXEC…) nie są sprawdzane w tym zadaniu — wpisz samo zapytanie]','dim');
    return;
  }
  let r,t,w=[];
  try{t=tsql(q,live);w=TWARN.slice();dclGuard(live,q);r=live.exec(t)}catch(e){err(e.message);try{live.exec('ROLLBACK');line('(otwarta transakcja została wycofana po błędzie)','dim')}catch(_){}return}
  let last=r.length?r[r.length-1]:null;
  if(last&&last.columns.includes('__tie')){const k=last.columns.indexOf('__tie');last={columns:last.columns.filter((_,i)=>i!==k),values:last.values.map(x=>x.filter((_,i)=>i!==k))}}
  last=hideCols(last);
  if(last)table(last);
  else if(/^\s*(select|with)\b/i.test(q)){const e=emptyRes(live,t);if(e)table(e);else line('(0 wierszy)','dim')}
  else if(/^\s*(insert|update|delete)\b/i.test(q))line('OK. Zmienione wiersze: '+live.getRowsModified()+'.','dim');
  else line('OK.','dim');
  w.forEach(x=>line('uwaga: '+x,'dim'));
  if(/^\s*(create|drop|alter)\b/i.test(q))refreshWords();
  if(last)secrets(last);
  check(q);
}
// ---------- test z teorii ----------
function letters(s){return [...new Set(s.toLowerCase().replace(/[^a-h]/g,'').split(''))].sort().join('')}
function answerQuiz(a){
  const v=L[pr.cur];if(!v)return line('Test ukończony. Wpisz  egzamin, żeby zrobić losowy egzamin próbny.','dim');
  const ok=letters(a)===letters(v.ans);const key=K().id+':'+pr.cur;
  if(ok){G.wrong=G.wrong.filter(x=>x!==key);win()}
  else{pr.h[pr.cur]=3;if(!G.wrong.includes(key))G.wrong.push(key);line('✘ Niepoprawnie. Poprawna odpowiedź: '+letters(v.ans),'err');if(v.x)say('Wyjaśnienie: '+v.x,'st');say('(pytanie trafia do powtórki — wpisz  powtorka)','dim');win(true)}
}
function answerW(a,skip){const {i}=G.wp;const v=L[i],w=v.w;const ok=!skip&&letters(a)===letters(w.ans);pr.wx[i]=ok?50:0;G.wp=null;
  if(skip)line('Pominięto wniosek.','dim');else if(ok)say('✔ TRAFNY WNIOSEK  +50 XP','ok');else line('✘ To nie wynika z danych. Poprawnie: '+letters(w.ans),'err');
  if(w.x&&!skip)say(w.x,'st');if(v.k){if(!pr.clues.includes(v.k))pr.clues.push(v.k);say('+ do notatek: '+v.k,'note');logE('Wniosek po zadaniu '+(i+1)+' · '+v.t+' — '+v.k)}
  save();status();setTimeout(showLevel,ok?700:1100)}
function answerDq(a){
  const {i,j}=G.dqp;const q=L[i].dq[j];const ok=letters(a)===letters(q.ans);pr.dqx[i+':'+j]=ok?50:0;G.dqp=null;
  if(ok)say('✔ DOBRZE ODCZYTANE  +50 XP','ok');else line('✘ Nie tym razem. Poprawna odpowiedź: '+letters(q.ans),'err');
  if(q.x)say((ok?'':'Wyjaśnienie: ')+q.x,'st');save();status();setTimeout(showLevel,ok?800:1200);
}
function allQuiz(){const o=[];CASES.forEach((c,i)=>{if(c.quiz)c.L.forEach((_,j)=>o.push([i,j]))});return o}
function startExam(qs,title){G.exam={qs,pos:0,score:0,wrong:[],title};say('');say(title,'logo');say('Pytań: '+qs.length+'. Odpowiadasz literami. Wynik i ocenę zobaczysz na końcu. Przerwanie: koniec','dim');status();showExamQ()}
function showExamQ(){const e=G.exam;if(!e)return;if(e.pos>=e.qs.length)return endExam();const [c,j]=e.qs[e.pos];const v=CASES[c].L[j];showQuiz(v,'── '+e.title+' · pytanie '+(e.pos+1)+'/'+e.qs.length+' · '+CASES[c].ch[v.c]+' ──');status()}
function answerExam(a){const e=G.exam;if(e.pos>=e.qs.length)return endExam();const [c,j]=e.qs[e.pos];const v=CASES[c].L[j];const key=CASES[c].id+':'+j;
  if(letters(a)===letters(v.ans)){e.score++;G.wrong=G.wrong.filter(x=>x!==key);line('✔ dobrze','ok')}else{e.wrong.push([c,j]);if(!G.wrong.includes(key))G.wrong.push(key);line('✘ źle — poprawna: '+letters(v.ans),'err');if(v.x)line('Wyjaśnienie: '+v.x,'st')}
  e.pos++;save();status();setTimeout(showExamQ,700)}
function endExam(){const e=G.exam;G.exam=null;const r=e.score/e.qs.length,pct=Math.floor(r*1000)/10;const ocena=r>=.9?'5.0':r>=.8?'4.5':r>=.7?'4.0':r>=.6?'3.5':r>=.5?'3.0':'2.0';
  say('');say('WYNIK: '+e.score+'/'+e.qs.length+' ('+pct+'%)  →  ocena orientacyjna '+ocena,'logo');
  const real=!/P O W T/.test(e.title)&&e.qs.length>=20;if(real){if(G.first==null)G.first=pct;if(!G.best||pct>G.best)G.best=pct;if(e.score*100>=60*e.qs.length)G.examOk=true}logE(e.title.replace(/ (?=\S)/g,'').replace(/\s+/g,' ')+': '+e.score+'/'+e.qs.length+' ('+pct+'%, ocena '+ocena+').','teoria');save();
  say((e.wrong.length?'Błędne pytania trafiły do powtórki (powtorka). ':'Bezbłędnie! ')+(real?'Pierwsza próba: '+G.first+'% · najlepszy egzamin: '+G.best+'%.':'Powtórka nie zmienia wyniku egzaminu.'),'dim');
  if(real&&e.score*100>=60*e.qs.length&&!G.frag.includes(8)){G.frag.push(8);G.frag.sort((a,b)=>a-b);logE('Odzyskano fragment dziennika Archiwistki 8/8.');save();say('◆ ODZYSKANO FRAGMENT DZIENNIKA ARCHIWISTKI · 8/8','note');say('„'+FRAG[8][1]+'”','ai');say('— Helena Mróz, '+FRAG[8][0],'dim')}
  else if(real&&e.score*100<60*e.qs.length)say('Próg egzaminu Agencji to 60%. Powtórz błędne pytania (powtorka) i spróbuj jeszcze raz.','dim');
  status()}

const STORY={
 biblio:['MNEMOS odzyskał wszystkie sektory oprócz pamięci. Szukasz w bibliotece stacji kopii, którą Helena zrobiła 20 marca 2187.','Kopia pamięci MNEMOS była „egzemplarzem-widmem” — „Bajkami z orbity, tom 2” — wypożyczonym na kartę Oliwii, córki Heleny. Rogal szukał w bibliotece instrukcji reaktora i tras do Ceres — o kopii nie wiedział.'],
 akt1:['Rok 2219. Na opuszczonej stacji Orfeusz-7 uruchomiłeś terminal T-14. Uszkodzona SI MNEMOS poprosiła cię o pomoc: przed ewakuacją z laboratorium zniknęła Próbka X-13.','Sprawa Próbki X-13 rozwiązana: ukradł ją technik Damian Kruk dla Korporacji Nyx i uciekł kapsułą OR-4K882.'],
 akt2:['W ładowni C, w archiwum Northwind Traders, badasz, dlaczego 2 kwietnia 2187 padł reaktor stacji.','Rafał Zięba sprzedawał pręty chłodzące RC-7 fikcyjnemu klientowi „Złomowisko Pas Ceres” z własnym telefonem. Zamówienie stacji nigdy nie wyszło — reaktor się przegrzał.'],
 akt3:['MNEMOS wyznał, że transmisje do obcego statku wyszły z jego konta. Sprawdzasz w archiwum łączności, czy to on zdradził załogę.','Zdrajcą był „inspektor floty” Kamil Rogal — agent Nyx. Przez konto MNEMOS koordynował Kruka i Ziębę, a potem wymazał pamięć SI.'],
 akt4:['Odbudowujesz wymazaną pamięć MNEMOS: projektujesz tabele, czyścisz dane, pilnujesz spójności. Na końcu czeka decyzja.','Pamięć MNEMOS odbudowana, decyzja o raporcie podjęta. Historia Orfeusza-7 zakończona.']
};
function recap(n){
  const cur=K();line('— GDZIE JESTEŚ —','hd2');
  const st=STORY[cur.id];if(st)line(pr.cur>=L.length?st[1]:st[0],'st');
  if(pr.cur<L.length){const v=L[pr.cur];line('Archiwum: '+cur.name+' · zadanie '+(pr.cur+1)+'/'+L.length+(v.t?' — '+v.t:''),'note');if(!cur.quiz)line('Cel: '+v.q,'goal')}
  else line('Archiwum '+cur.name+' ukończone. Wpisz  sprawa, żeby wybrać następne.','note');
  if(!cur.quiz&&pr.clues.length){line('Ostatnie ustalenia:','dim');pr.clues.slice(-3).forEach(c=>line('  • '+c,'note'))}
  const ev=G.log.slice(-(n||5));if(ev.length){line('Ostatnie wpisy z dziennika:','dim');ev.forEach(e=>line('  '+fmtT(e.t)+'  '+e.m,'st'))}
  line('Pełna historia: dziennik wszystko','dim');
}
const C={
  dziennik(a){
    const all=/wsz|all|cał/i.test(a);
    line('D Z I E N N I K   Ś L E D C Z E G O','logo');
    line('— HISTORIA DO TEJ PORY —','hd2');
    let any=false;
    CASES.forEach((c,i)=>{const p=P[i];if(!done(p)&&!p.cur)return;any=true;const fin=done(p)>=c.L.length||p.cur>=c.L.length;
      line(c.name+'  ['+done(p)+'/'+c.L.length+']'+(fin?' — ukończone':''),'note');
      const st=STORY[c.id];if(st)line('  '+(fin?st[1]:st[0]),'st');
      if(c.id==='akt4'&&fin)line('  (Twoja decyzja jest zapisana w bazie: SELECT * FROM decyzja w archiwum akt 4.)','dim');
      if(!c.quiz&&!st&&p.clues.length)p.clues.slice(all?0:-2).forEach(k=>line('  • '+k,'st'));
      if(st&&p.clues.length)p.clues.slice(all?0:-3).forEach(k=>line('  • '+k,'st'));
    });
    if(!any)line('Jeszcze nic się nie wydarzyło. Zacznij od  sprawa 1.','dim');
    const ev=all?G.log:G.log.slice(-12);
    line('— KRONIKA '+(all?'(całość, '+ev.length+' wpisów)':'(ostatnie wpisy)')+' —','hd2');
    if(!ev.length)line('Brak wpisów — kronika zapisuje się od teraz przy każdym rozwiązanym zadaniu.','dim');
    let day='';ev.forEach(e=>{const t=fmtT(e.t),d=t.slice(0,10);if(d!==day){day=d;line(d,'dim')}const c=CASES.find(x=>x.id===e.c);line('  '+t.slice(11)+'  '+(c?c.tag+' · ':'')+e.m,'st')});
    line('— TERAZ —','hd2');
    if(pr.cur<L.length){const v=L[pr.cur];line(K().name+' · zadanie '+(pr.cur+1)+'/'+L.length+(v.t?' — '+v.t:''),'note');if(!K().quiz)line('Cel: '+v.q,'goal')}else line(K().name+' ukończone — wpisz  sprawa.','note');
    if(!all)line('Cała kronika: dziennik wszystko','dim');
  },
  diagram(a){const w=a.trim();if(!w)return showDiagram(null);if(/^legend/i.test(nd(w)))return showLegend();const k=Object.keys(DBS).find(x=>x===nd(w));if(k)return showDiagram(k);showDiagram(null,w.replace(/^[\["]|[\]"]$/g,''))},
  dalej(){if(G.exam)return line('Trwa egzamin — odpowiadaj literami albo przerwij: koniec','dim');
    if(pr.cur<L.length&&!K().kol&&!K().quiz&&done(pr)>=L.length){pr.cur=L.length;save();return finale()}
    if(pr.cur<L.length){line('Bieżące archiwum „'+K().name+'” nie jest jeszcze skończone ('+done(pr)+'/'+L.length+'). Kontynuujemy.','dim');return showLevel()}
    const ok=c=>c.id!=='trening'&&c.id!=='kolok'&&(G.mode!=='trening'||TRAIN.includes(c.id));
    const nx=CASES.findIndex((c,i)=>i>ci&&ok(c)&&done(P[i])<c.L.length&&P[i].cur<c.L.length);const any=nx>=0?nx:CASES.findIndex(c=>done(P[CASES.indexOf(c)])<c.L.length&&P[CASES.indexOf(c)].cur<c.L.length);
    if(any<0)return line('Wszystkie archiwa ukończone! Zostają: egzamin (losowy egzamin próbny), powtorka i trening.','note');
    C.sprawa(String(any+1))},
  async eksport(){save();const data=localStorage.getItem(KEY)||'';let code='ORF7:'+btoa(unescape(encodeURIComponent(data)));
    try{if(window.CompressionStream){const buf=await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();let b='';new Uint8Array(buf).forEach(x=>b+=String.fromCharCode(x));code='ORF7Z:'+btoa(b)}}catch(e){}
    try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='orfeusz7-zapis-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();line('W wersji offline plik z postępem trafi do pobranych. Online (claude.ai) użyj kodu poniżej.','note')}catch(e){}
    try{navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>line('Kod zapisu skopiowany też do schowka.','dim'),()=>{})}catch(e){}
    line('KOD ZAPISU (gdyby plik się nie pobrał — zaznacz i skopiuj; wczytasz go poleceniem: import <kod>):','hd2');const t=document.createElement('textarea');t.className='savebox';t.readOnly=true;t.value=code;block(t);t.addEventListener('focus',()=>t.select())},
  import(a){const fin=async txt=>{try{let j=txt.trim();if(j.startsWith('ORF7Z:')){const bin=atob(j.slice(6));const u=Uint8Array.from(bin,c=>c.charCodeAt(0));j=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}else if(j.startsWith('ORF7:'))j=decodeURIComponent(escape(atob(j.slice(5))));const d=JSON.parse(j);if(!d||!d.P)throw 0;localStorage.setItem(KEY,JSON.stringify(d));line('Zapis wczytany. Uruchamiam grę ponownie…','note');setTimeout(()=>location.reload(),800)}catch(e){line('To nie jest poprawny zapis Orfeusza-7.','err')}};
    if(a.trim())return fin(a);const f=document.createElement('input');f.type='file';f.accept='.json,application/json,text/plain';f.onchange=()=>{const r=new FileReader();r.onload=()=>fin(String(r.result));if(f.files[0])r.readAsText(f.files[0])};f.click();line('Wybierz plik zapisu (.json). Możesz też wkleić kod: import ORF7:…','dim')},
  uprawnienia(){const D=live&&live.__dcl;if(!D)return line('Brak użytkowników i ról w tej bazie. Zacznij od: CREATE ROLE nazwa / CREATE USER nazwa WITHOUT LOGIN','dim');
    line('UŻYTKOWNICY I ROLE'+(live.__user?' · działasz jako: '+live.__user:''),'hd2');
    for(const [n,x] of Object.entries(D.p)){if(n==='dbo'||n==='public')continue;line('  '+(x.t==='role'?'rola ':'użytkownik ')+n+(x.t==='role'&&x.members.length?'  ← członkowie: '+x.members.join(', '):''),'st')}
    if(!D.acl.length)return line('Brak nadanych uprawnień.','dim');line('UPRAWNIENIA','hd2');D.acl.forEach(a=>line('  '+a.k.toUpperCase().padEnd(6)+' '+a.perm.toUpperCase().padEnd(8)+' '+(a.obj==='*'?'(cała baza)':a.obj).padEnd(22)+' → '+a.p,a.k==='deny'?'err':'st'))},
  archiwistka(){line('D Z I E N N I K   A R C H I W I S T K I','logo');line('Helena Mróz, archiwistka stacji Orfeusz-7 · odzyskano '+G.frag.length+'/8','dim');
    for(let n=1;n<=8;n++){const c=CASES.find(x=>x.frag===n);if(G.frag.includes(n)){line('◆ Wpis '+n+' · '+FRAG[n][0],'note');line('  „'+FRAG[n][1]+'”','ai')}else line('◇ Wpis '+n+' · ▒▒▒▒▒▒▒▒  (odzyskasz w: '+(c?c.name:'?')+')','dim')}},
  restart(a){
    const w=nd(a.trim());
    if(/^(wszystko|calosc|all)\s+tak$/.test(w)){try{localStorage.removeItem(KEY)}catch(e){}line('Cały postęp usunięty. Uruchamiam grę od nowa…','err');setTimeout(()=>location.reload(),900);return}
    if(/^(tutaj|to|biezace|archiwum)\s+tak$/.test(w)){P[ci]={cur:0,clues:[],xp:{},h:{}};G.wrong=G.wrong.filter(x=>!x.startsWith(K().id+':'));G.log=G.log.filter(e=>e.c!==K().id);logE('Rozpoczęto archiwum od nowa: '+K().name+'.');pr=P[ci];save();
      if(live){live.close();live=null}liveKey=null;useCase(ci);out.textContent='';line('Archiwum '+K().name+' zaczęte od nowa.','note');introOf().forEach(x=>say(x[0],x[1]));showLevel();return}
    line('RESTART — zacznij od nowa','hd2');
    line('  restart tutaj tak      — kasuje postęp TYLKO w bieżącym archiwum ('+K().name+')','st');
    line('  restart wszystko tak   — kasuje CAŁY postęp: wszystkie archiwa, XP, sekrety, dziennik','st');
    line('Słowo „tak” na końcu to potwierdzenie — bez niego nic się nie stanie. Tej operacji nie da się cofnąć.','err');
    line('(Sama komenda  reset  przywraca tylko bazę danych — postęp zostaje.)','dim');
  },
  pomoc(){[
    'POMOC',
    'Wpisz zapytanie SQL (albo program T-SQL) i naciśnij Enter. Shift+Enter = nowa linia. Średnik na końcu jest opcjonalny.',
    '  zadanie          bieżące zadanie',
    '  podpowiedz       podpowiedź (zadanie da 70 zamiast 100 XP)',
    '  rozwiazanie      gotowe rozwiązanie, po podpowiedzi (40 XP)',
    '  pomin            pomiń zadanie (wrócisz przez idz N i nadal zdobędziesz punkty)',
    '  tabele           lista tabel i kolumn bieżącej bazy',
    '  opis <tabela>    kolumny, klucze, definicja i 3 przykładowe wiersze',
    '  baza [nazwa]     przełącz bazę do swobodnych zapytań: northwind, library, joindb…',
    '  procedury        procedury T-SQL utworzone w tej sesji',
    '  sprawa [nr]      lista wszystkich archiwów / przełącz archiwum',
    '  lab <1–4>        laboratorium: 1 SELECT, 2 grupowanie, 3 złączenia i zbiory, 4 podzapytania',
    '  teoria           test z wykładów (odpowiedzi literami)',
    '  egzamin [n]      losowy egzamin próbny z teorii (domyślnie 30 pytań), koniec = przerwij',
    '  powtorka         pytania, na które odpowiedziałeś źle',
    '  trening          symulator kolokwium na bazie Northwind',
    '  slownik          wartości z arkuszy zajęć → ich odpowiedniki w archiwach stacji',
    '  kolokwium [n] [min] [labN]  kolokwium próbne: losowe zadania z labów, na czas, bez podpowiedzi',
    '  tryb trening / tryb kampania  same zadania z zajęć albo historia',
    '  dalej            przejdź do następnego archiwum w kolejności historii',
    '  diagram [baza|tabela|legenda]  graficzny schemat bazy (PK, FK, linie związków) i jego legenda',
    '  archiwistka      odzyskane fragmenty dziennika Heleny Mróz',
    '  uprawnienia      użytkownicy, role i GRANT/DENY w bieżącej bazie',
    '  eksport / import zapisz postęp do pliku (albo kodu) i wczytaj go — np. na innym komputerze',
    '  dziennik [wszystko] streszczenie historii i kronika twoich postępów (z datami)',
    '  restart          zacznij od nowa: restart tutaj (bieżące archiwum) albo restart wszystko',
    '  notatki · postep · idz <nr> · profil · sekrety · wyczysc',
    '  reset            przywraca tylko BAZĘ danych do stanu początkowego (postęp zostaje)',
    '  sciaga [słowo]   ściąga z poznanych poleceń, np. sciaga join',
    '↑/↓ historia · Tab dopełnia nazwy · klawisz albo kliknięcie przewija pisany tekst',
    'Piszesz jak w MS SQL Server: TOP n [WITH TIES], \'a\' + \'b\', DATEDIFF(day, a, b), DATEPART, CONVERT, YEAR/MONTH/DAY, LEN, ISNULL, ROLLUP/CUBE, ANY/ALL,',
    'a także DECLARE, SET, PRINT, IF, WHILE, BEGIN…END, TRY…CATCH, CREATE PROCEDURE, EXEC, BEGIN TRANSACTION. To symulator wybranych funkcji T-SQL oparty na SQLite — ważne rozwiązania sprawdź też w SQL Server.'
  ].forEach((t,i)=>line(t,i?'st':'hd2'))},
  zadanie:()=>showLevel(),
  podpowiedz(){if(G.exam)return line('Na egzaminie nie ma podpowiedzi :)','dim');if(G.kol&&K().kol)return line('Na kolokwium nie ma podpowiedzi — jak na zajęciach. Możesz pominąć zadanie: pomin (albo zajrzeć do: opis, diagram, slownik).','dim');const v=L[pr.cur];if(!v)return line('Wszystkie zadania tutaj są rozwiązane.','dim');const lvl=pr.h[pr.cur]|0;const sk=!K().quiz&&v.a&&!lvl&&looksSolved(v.h,v.a);pr.h[pr.cur]=Math.max(lvl,sk?1:lvl?2:1);save();
    if(sk){line('MNEMOS: Szkielet rozwiązania — uzupełnij kropki:','ai');line('  '+skeleton(v.a),'note');line('(więcej pomocy: podpowiedz jeszcze raz · gotowe rozwiązanie: rozwiazanie, za 0 XP)','dim');return}
    line('MNEMOS: '+(v.h||'Przeczytaj uważnie każdą odpowiedź — szukaj słowa, które czyni zdanie fałszywym.'),'ai');if(!K().quiz)line('(nadal nic? wpisz: rozwiazanie — za 0 XP)','dim')},
  rozwiazanie(){if(G.exam)return line('Na egzaminie nie ma rozwiązań :)','dim');if(G.kol&&K().kol)return line('Na kolokwium nie ma rozwiązań. Wzorce zobaczysz na końcu, przy wyniku.','dim');const v=L[pr.cur];if(!v)return line('Wszystkie zadania tutaj są rozwiązane.','dim');if(K().quiz)return line('W teście po prostu odpowiedz — przy błędzie zobaczysz wyjaśnienie.','dim');if(!pr.h[pr.cur])return line('MNEMOS: Najpierw spróbuj z podpowiedzią — wpisz: podpowiedz','ai');pr.h[pr.cur]=3;save();line('MNEMOS: Wpisałem rozwiązanie w linię poleceń. Przeczytaj je, zrozum i naciśnij Enter.','ai');setTimeout(()=>{inp.value=v.a;grow();inp.focus()},0)},
  pomin(){if(G.wp)return answerW('',true);if(G.dqp){pr.dqx[G.dqp.i+':'+G.dqp.j]=0;G.dqp=null;save();line('Pominięto pytanie o schemat.','dim');return showLevel()}const v=L[pr.cur];if(!v)return line('Nie ma czego pomijać.','dim');if(K().chain){try{if(isProgram(v.a))progRun(live,v.a);else live.exec(tsql(v.a,live))}catch(e){}}(pr.sk=pr.sk||{})[pr.cur]=1;if(v.k&&!pr.clues.includes(v.k))pr.clues.push(v.k);line('Pominięto zadanie '+(pr.cur+1)+'. Punkty nadal czekają — wrócisz przez  idz '+(pr.cur+1)+'.','dim');pr.cur++;save();showLevel()},
  tabele(){if(!live)return line('Brak bazy.','dim');const t=tnames();if(!t.length)return line('Brak tabel.','dim');line('TABELE W BAZIE '+DBS[liveKey].file+':','hd2');for(const n of t){const isV=one(live,"SELECT type FROM sqlite_master WHERE name='"+n.replace(/'/g,"''")+"'")==='view';const c=one(live,'SELECT COUNT(*) FROM "'+n+'"');line('  '+qn(n)+(isV?' (widok)':'')+' ('+plural(c)+'): '+cols(live,n).map(x=>x[1]).join(', '),'st')}line('Szczegóły: opis <tabela>','dim')},
  opis(a){const w=a.trim().replace(/^[\["]|[\]"]$/g,'').replace(/^dbo\./i,'').toLowerCase();if(!w)return line('Użycie: opis <tabela>, np. '+(K().tip||'opis Orders'),'dim');const n=tnames().find(x=>x.toLowerCase()===w);if(!n)return line('Nie ma tabeli '+a.trim()+'. Wpisz: tabele','err');const fkl=(live.exec('PRAGMA foreign_key_list("'+n+'")')[0]||{values:[]}).values;const fk=new Map(fkl.map(x=>[x[3],x[2]+'.'+(x[4]||'?')]));line('TABELA '+qn(n),'hd2');for(const x of cols(live,n))line('  '+String(x[1]).padEnd(16)+' '+String(x[2]||'').padEnd(14)+(x[5]?' PK':'')+(x[3]?' NOT NULL':'')+(fk.has(x[1])?' FK → '+fk.get(x[1]):''),'st');const def=one(live,"SELECT sql FROM sqlite_master WHERE name='"+n.replace(/'/g,"''")+"'");if(def&&def.length<700)line('Definicja: '+def.replace(/\s+/g,' '),'ex');line('Przykładowe wiersze:','dim');table(live.exec('SELECT * FROM "'+n+'" LIMIT 3')[0]||{columns:['—'],values:[]})},
  baza(a){const w=nd(a.trim());const keys=Object.keys(DBS).filter(k=>!DBS[k].hidden);if(!w){line('BAZY:','hd2');keys.forEach(k=>line('  '+k.padEnd(11)+DBS[k].file+(k===liveKey?'  ← teraz':''),k===liveKey?'note':'st'));return line('Wpisz  baza <nazwa>. Przy następnym zadaniu gra sama wróci do jego bazy.','dim')}
    const k=keys.find(x=>x===w||x.startsWith(w));if(!k)return line('Nie ma bazy '+a.trim()+'. Wpisz: baza','err');if(K().chain)return line('W tym archiwum budujesz bazę krok po kroku — przełączanie wyłączone.','dim');setLive(k)},
  procedury(){const p=live&&live.__procs;if(!p||!p.size)return line('Brak procedur w tej sesji. Utwórz: CREATE PROCEDURE nazwa @param typ AS …','dim');line('PROCEDURY:','hd2');for(const [n,x] of p)line('  '+(x.disp||n)+' '+x.ps.map(y=>y.n+' '+y.type+(y.def!=null?' = '+y.def:'')+(y.out?' OUTPUT':'')).join(', '),'st');line('Treść: EXEC sp_helptext \'nazwa\'','dim')},
  notatki(){if(!pr.clues.length)return line('Notatnik tego archiwum jest pusty. Rozwiązuj zadania, żeby zbierać notatki.','dim');line('NOTATKI · '+K().name+':','hd2');pr.clues.forEach(c=>line('  • '+c,'note'))},
  postep(){line('POSTĘP · '+K().name+' · zaliczone '+done(pr)+'/'+L.length+':','hd2');L.forEach((v,i)=>{const x=K().kol?(pr.ok&&pr.ok[i]?1:0):pr.xp[i]|0,m=i===pr.cur?'[>]':x>0?'[x]':i in pr.xp?'[~]':(pr.sk&&pr.sk[i])||i<pr.cur?'[-]':'[ ]';line('  '+m+' '+String(i+1).padStart(3)+'. '+(v.t||v.q.slice(0,70))+(v.src?'  ['+v.src+']':'')+(i in pr.xp&&pr.xp[i]?'  '+pr.xp[i]+' XP':''),i===pr.cur?'note':(K().kol?pr.ok&&pr.ok[i]:pr.xp[i]>0)?'st':'dim')});line('[x] rozwiązane samodzielnie · [~] rozwiązane po pokazaniu wzorca (nie liczy się do zaliczenia) · [-] pominięte · idz <nr> przechodzi do zadania','dim')},
  idz(a){G.dqp=null;G.wp=null;const n=parseInt(a,10);if(!(n>=1&&n<=L.length))return line('Użycie: idz <1–'+L.length+'>','dim');pr.cur=n-1;if(K().chain){live.close();live=build(pr.cur);refreshWords()}save();showLevel()},
  sprawa(a){const n=parseInt(a,10);
    if(!(n>=1&&n<=CASES.length)){let grp='';CASES.forEach((c,i)=>{if(c.grp!==grp){grp=c.grp;line(grp,'hd2')}const m=c.L.length;line('  '+String(i+1).padStart(2)+'. '+c.name.padEnd(38)+' ['+done(P[i])+'/'+m+']'+(i===ci?'  ← bieżące':''),i===ci?'note':'st')});return line('Archiwa są ułożone w kolejności historii — najprościej wpisywać  dalej. Konkretne archiwum: sprawa <nr>.','dim')}
    if(G.exam){G.exam=null;line('(egzamin przerwany)','dim')}
    if(n-1===ci)return showLevel();
    useCase(n-1);line('');line('Przełączono na: '+K().name,'dim');if(!K().drill&&!K().quiz&&!K().lab)line('ORFEUSZ-7','logo');
    const rq=G.mode!=='trening'&&K().req&&CASES.find(c=>c.id===K().req);if(rq&&pr.cur===0){const ri=CASES.indexOf(rq);if(done(P[ri])<rq.L.length*0.7)say('MNEMOS: Ten fragment historii dzieje się po archiwum „'+rq.name+'”, którego jeszcze nie skończyłeś. Możesz wejść, ale część wątków będzie niejasna.','ai')}
    if(pr.cur===0){introOf().forEach(x=>say(x[0],x[1]));if(K().dia&&!(L[0]&&L[0].dq))showDiagram(taskDb())}showLevel()},
  lab(a){const n=parseInt(a,10)||1;const i=CASES.findIndex(c=>c.id==='lab'+n);if(i<0)return line('Są laboratoria 1–4.','dim');C.sprawa(String(i+1))},
  teoria(){const i=CASES.findIndex(c=>c.id==='teoria');C.sprawa(String(i+1))},
  kolokwium(a){kolStart(a||'')},
  tryb(a){const m=(a||'').trim().toLowerCase();if(m!=='trening'&&m!=='kampania')return line('Tryb: '+G.mode+'. Zmiana: tryb kampania (historia i laby po kolei) albo tryb trening (same zadania z zajęć, bez fabuły; dalej przechodzi tylko po labach i dodatkach).','dim');
    G.mode=m;save();status();line(m==='trening'?'Tryb treningu: laby, pracownia, algebra, T-SQL, test i kolokwium bez fabuły. Szybki start: lab 1, albo kolokwium 6 45.':'Tryb kampanii: historia Orfeusza-7. Wpisz  dalej.','note')},
  slownik(){line('SŁOWNIK · arkusz z zajęć → archiwum stacji','hd2');line('Tabele i kolumny są identyczne jak na zajęciach. Zmieniła się tylko treść wierszy, więc w zapytaniu z arkusza podmieniasz same stałe:','dim');
    SLOWNIK.forEach(([g,xs])=>{line(g,'note');xs.forEach(([a,b])=>line('  '+a.padEnd(26)+' → '+b,'st'))});line('Lata: dodaj 184 (1996–1998 → 2180–2182, 2001–2002 → 2185–2186). Wyniki liczbowe różnią się od SSMS — ocenia się polecenie, nie liczby.','dim')},
  trening(){const i=CASES.findIndex(c=>c.id==='trening');C.sprawa(String(i+1))},
  egzamin(a){const all=allQuiz();if(!all.length)return line('Brak pytań.','dim');const n=Math.min(all.length,parseInt(a,10)||30);for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[all[i],all[j]]=[all[j],all[i]]}startExam(all.slice(0,n),'E G Z A M I N   P R Ó B N Y')},
  powtorka(){const qs=G.wrong.map(k=>{const [id,j]=k.split(':');const c=CASES.findIndex(x=>x.id===id);return c>=0&&CASES[c].L[+j]?[c,+j]:null}).filter(Boolean);if(!qs.length)return line('Nie masz pytań do powtórki. Brawo!','dim');startExam(qs,'P O W T Ó R K A')},
  koniec(){if(G.kol)return kolEnd(false);if(!G.exam)return line('Nie trwa żaden egzamin.','dim');G.exam=null;line('Egzamin przerwany.','dim');status();showLevel()},
  profil(){const x=totalXP(),r=rankOf(x),nx2=RANKS.find(k=>k[0]>x);line('PROFIL ŚLEDCZEGO','hd2');line('Stopień: '+r[1]+' · '+x+' XP'+(nx2?'  (do stopnia „'+nx2[1]+'”: '+(nx2[0]-x)+' XP)':'  — najwyższy stopień!'),'note');CASES.forEach((c,i)=>{const m=c.L.length;line('  '+c.name.padEnd(38)+' '+String(done(P[i])).padStart(3)+'/'+m+'   '+sumXP(P[i])+' XP','st')});line('  Sekrety: '+G.sec.length+'/'+SECRETS.length+'   '+G.sec.length*50+' XP','st');line('  Najlepszy egzamin próbny: '+(G.best!=null?G.best+'%':'—')+' · pytań do powtórki: '+G.wrong.length,'st')},
  sciaga(a){const f=nd(a.trim());const out_=[];const seen=new Set();CASES.forEach((c,i)=>{if(c.drill||c.quiz)return;c.L.forEach((v,j)=>{if((j in P[i].xp||j<P[i].cur)&&v.e&&!seen.has(v.e)&&(!f||nd(v.t+' '+v.l+' '+v.e).includes(f))){seen.add(v.e);out_.push(v)}})});if(!out_.length)return line(f?'Brak poznanych poleceń pasujących do „'+a.trim()+'”.':'Ściąga jest pusta — wypełnia się z każdym rozwiązanym zadaniem.','dim');line('ŚCIĄGA'+(f?' · '+a.trim():'')+' ('+out_.length+')','hd2');out_.forEach(v=>{line('• '+v.t+': '+v.l,'st');line('    '+v.e,'ex')})},
  sekrety(){line('SEKRETY ('+G.sec.length+'/'+SECRETS.length+')','hd2');SECRETS.forEach(s=>line(G.sec.includes(s.id)?'  ◆ '+s.t+' — '+s.x:'  ◇ ???',G.sec.includes(s.id)?'note':'dim'));line('Sekrety ukrywają się w danych. Zadawaj pytania, o które nikt cię nie prosił.','dim')},
  reset(){const k=liveKey;if(live)live.close();live=K().chain?build(pr.cur):fresh(k);refreshWords();line(K().chain?'Przywrócono stan z początku zadania '+(pr.cur+1)+'.':'Baza '+DBS[k].file+' przywrócona do stanu początkowego (procedury też usunięte).','dim')},
  wyczysc(){flush();out.textContent=''}
};
const SLOWNIK=[['Northwind — kategorie',[['Beverages','Napoje'],['Condiments','Chemia'],['Confections','Racje'],['Dairy Products','Leki'],['Grains/Cereals','Narzędzia'],['Meat/Poultry','Części'],['Produce','Uprawy'],['Seafood','Tlen i woda']]],
 ['Northwind — kraje (Country)',[['Germany','Tytan'],['France','Enceladus'],['UK','Mars'],['USA','Ziemia'],['Spain','Rea'],['Italy','Dione'],['Japan','Ganimedes'],['Poland','Ceres'],['Argentina','Japet'],['Mexico','Tetyda'],['Brazil','Europa'],['Canada','Kallisto']]],
 ['Northwind — inne',[['London (City)','Olympus'],['Tokyo Traders','Kupcy z Nowego Kioto'],['Speedy Express','Prom Wróbel'],['United Package','Frachtowiec Sokół'],['Federal Shipping','Holownik Jaskółka'],['ALFKI','KOPKR'],['VINET','SBASR'],["LIKE '%bottle%'","LIKE '%butel%'"],["LIKE '%Store%'","LIKE '%Magazyn%'"],['Fuller','Filar']]],
 ['library',[['Tao Teh King','Księga Drogi i Cnoty'],['Charles Dickens','Helena Mróz'],['Jane Austen','Henryk Bąk'],['Poems','Wiersze z orbity'],["LIKE '%adventure%'","LIKE '%przygod%'"],['Anderson','Adamski'],['Stephen A. Graff','Ludwik A. Graf'],['state WA / CA / AZ','AL / BE / GA (sektory Alfa, Beta, Gamma)']]],
 ['joindb',[['buyers: Adam Barr, Sean Chai, Eva Corets, Erin O\'Melia','Kantyna Alfa, Szklarnia Beta, Laboratorium Gamma, Dok inspekcji floty'],['produce: Apples, Pears, Oranges, Bananas, Peaches','Jabłka, Gruszki, Pomarańcze, Banany, Brzoskwinie']]]];
const ALIAS={kolos:'kolokwium',kolokwium_probne:'kolokwium',slowniczek:'slownik',dictionary:'slownik',schemat:'diagram',erd:'diagram',next:'dalej',kontynuuj:'dalej',helena:'archiwistka',historia:'dziennik',kronika:'dziennik',journal:'dziennik',log:'dziennik',streszczenie:'dziennik',restartuj:'restart',nowagra:'restart',help:'pomoc','?':'pomoc',cel:'zadanie',hint:'podpowiedz','\\dt':'tabele',desc:'opis',clear:'wyczysc',cls:'wyczysc',notatnik:'notatki',skip:'pomin',akt:'sprawa',akta:'sprawa',laboratorium:'lab',test:'teoria',wyklady:'teoria',use:'baza',przerwij:'koniec'};

const HKW=new Set(KW.concat(['NOT','NULL','IS','AS','ON','BY','IN','TO','FROM','INTO','VALUES','OUTPUT','ROWS','ONLY','FETCH','NEXT','OFFSET','INCLUDE','USER','ROLE','GRANT','DENY','REVOKE','REVERT','GO','TABLE','VIEW','INDEX','TIES','PERCENT','DISTINCT','TOP','LIMIT','FIRST','SKIP','ILIKE','ELSE','END','THEN','WHEN','CASE','ALL','ANY','SOME','UNION','EXCEPT','INTERSECT','EXISTS','BETWEEN','LIKE','AND','OR','ORDER','GROUP','HAVING','WHERE','SELECT','JOIN','LEFT','RIGHT','INNER','OUTER','FULL','CROSS','NATURAL']).map(x=>x.toUpperCase()));
const FNS=new Set(FN.map(x=>x.toUpperCase()).concat(['COUNT','SUM','AVG','MIN','MAX','ROW_NUMBER','RANK','DENSE_RANK','LAG','LEAD','NTILE','COALESCE','NULLIF','CAST','CONVERT','CONCAT','ABS','ROUND','IIF','STRFTIME','JULIANDAY','EOMONTH','DATEADD']));
const hl=document.getElementById('hl'),lnum=document.getElementById('lnum'),edw=document.getElementById('edw');
function paint(){if(!hl)return;const v=inp.value;let h='';const w0=(v.trim().split(/\s+/)[0]||'').toLowerCase();
  if(v.trim()&&(C[ALIAS[nd(w0)]||nd(w0)])&&!/^\s*(select|with|insert|update|delete|create|drop|alter|exec|execute|declare|begin|grant|deny|revoke)\b/i.test(v))h='<span class="cm">'+esc(v)+'</span>';
  else for(const x of lex(v)){const e=esc(x.v);if(x.t==='str')h+='<span class="s">'+e+'</span>';else if(x.t==='num')h+='<span class="n">'+e+'</span>';else if(x.t==='var')h+='<span class="v">'+e+'</span>';else if(x.t==='ws'&&/^(--|\/\*)/.test(x.v))h+='<span class="c">'+e+'</span>';else if(x.t==='id'&&HKW.has(x.v.toUpperCase()))h+='<span class="k">'+e+'</span>';else if(x.t==='id'&&FNS.has(x.v.toUpperCase()))h+='<span class="f">'+e+'</span>';else h+=e}
  hl.innerHTML=h+'\n';const n=v.split('\n').length;edw.classList.toggle('multi',n>1);lnum.textContent=n>1?Array.from({length:n},(_,i)=>i+1).join('\n'):''}
function grow(){inp.style.height='auto';inp.style.height=inp.scrollHeight+'px';paint()}
function submit(){
  flush();const v=inp.value.trim();if(!v)return;
  if(G.kol&&Date.now()>G.kol.end){inp.value='';return kolEnd(true)}
  line('ORFEUSZ-7> '+(v.length>400?v.slice(0,120)+' … ('+v.length+' znaków)':v),'echo');if(hist[hist.length-1]!==v)hist.push(v);hi=hist.length;inp.value='';grow();
  if(!SQL)return line('Silnik SQL jeszcze się ładuje…','err');
  if(/^[a-h](\s*[,;]?\s*[a-h])*$/i.test(v)&&(G.exam||K().quiz||G.dqp||G.wp)){return G.exam?answerExam(v):G.wp?answerW(v):G.dqp?answerDq(v):answerQuiz(v)}
  const w=v.split(/\s+/)[0],k=ALIAS[nd(w)]||nd(w);
  if(G.exam&&C[k]&&!['koniec','pomoc','podpowiedz','rozwiazanie'].includes(k))return line('Trwa egzamin. Odpowiadaj literami albo wpisz  koniec, żeby przerwać.','note');
  if(G.kol&&C[k]&&!['koniec','pomin','idz','zadanie','tabele','opis','diagram','slownik','pomoc','podpowiedz','rozwiazanie','postep','baza'].includes(k))return line('Trwa kolokwium. Wpisz  koniec, żeby oddać pracę, zanim zmienisz archiwum albo tryb.','note');
  if(C[k]&&!(k==='opis'&&/^\s*opis\s+\w+\s*(=|,)/i.test(v))){try{C[k](v.slice(w.length))}catch(e){err(e.message)}return}
  if(K().quiz&&!G.exam&&!/^\s*(select|with|declare|print|exec|create|insert|update|delete|begin|if)\b/i.test(v))return line('Odpowiedz literą (np. b) albo literami (np. ac). Komendy: pomoc','dim');
  sql(v);
}
function complete(){
  const p=inp.selectionStart,before=inp.value.slice(0,p),m=before.match(/[\wąćęłńóśźż@]+$/i);if(!m)return;
  const w=m[0],lw=w.toLowerCase(),c=[...new Set(words.filter(x=>x.toLowerCase().startsWith(lw)&&x.toLowerCase()!==lw))];
  if(!c.length)return;
  let rep;if(c.length===1)rep=c[0]+' ';else{rep=c.reduce((a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i].toLowerCase()===b[i].toLowerCase())i++;return a.slice(0,i)});line(c.slice(0,40).join('   '),'dim');if(rep.length<=w.length)return}
  if(/^[a-z]/.test(w)&&KW.includes(rep.trim().toUpperCase()))rep=rep.toLowerCase();
  inp.value=before.slice(0,p-w.length)+rep+inp.value.slice(p);const np=p-w.length+rep.length;inp.setSelectionRange(np,np);grow();
}

inp.addEventListener('keydown',e=>{
  if(typing||Q.length)flush();
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit()}
  else if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();complete()}
  else if(e.key==='ArrowUp'&&!inp.value.slice(0,inp.selectionStart).includes('\n')&&hi>0){e.preventDefault();hi--;inp.value=hist[hi];grow()}
  else if(e.key==='ArrowDown'&&!inp.value.slice(inp.selectionEnd).includes('\n')&&hi<hist.length){e.preventDefault();hi++;inp.value=hist[hi]||'';grow()}
});
inp.addEventListener('input',grow);
out.addEventListener('click',()=>{flush();if(!String(getSelection()))inp.focus()});
document.querySelectorAll('#chips button').forEach(b=>b.addEventListener('click',()=>{inp.value=b.dataset.c;submit();inp.focus()}));

const BOOT=['BIOS ORFEUSZ-7 v4.0 · Agencja Orfeusz 2181','Test pamięci .......... 640 TB  OK','Zasilanie ............. AWARYJNE (12%)','Moduły stacji ......... 3 z 11 odpowiada','Archiwa stacji ........ Northwind 2180–82 · biblioteka · joindb','Silnik zapytań SQL .... '];
let engine=null;
function boot(){
  out.textContent='';let i=0;
  const step=()=>{
    if(i<BOOT.length-1){raw(BOOT[i++],'dim');return setTimeout(step,fast?0:180)}
    const ln=raw(BOOT[i],'dim');
    engine.then(()=>{ln.textContent+='OK (SQLite + tłumacz T-SQL)';raw('');raw('ORFEUSZ-7','logo');
      if(G.kol&&K().kol&&!(pr.cur>0||totalXP()>0)){if(Date.now()>=G.kol.end)return kolEnd(true);kolClock();raw('Wznowiono kolokwium. Zostało '+kolLeft()+'.','note');showLevel()}
      else if(pr.cur>0||totalXP()>0){const dni=prevLast?Math.floor((Date.now()-prevLast)/864e5):0;
        if(dni>=2){raw('Dawno cię tu nie było ('+dni+' dni). MNEMOS przypomina, co się działo:','note');recap(5)}
        else raw('Przywrócono poprzednią sesję ('+K().name+'). Wpisz  dziennik, żeby przypomnieć sobie, co się działo.','dim');
        if(G.kol&&K().kol){if(Date.now()>=G.kol.end)return kolEnd(true);kolClock();raw('Wznowiono kolokwium. Zostało '+kolLeft()+'.','note')}showLevel()}
      else{introOf().forEach(x=>say(x[0],x[1]));showLevel()}
    },e=>{ln.textContent+='BŁĄD';raw('Nie udało się załadować silnika SQL: '+(e&&e.message||e)+'. Odśwież stronę.','err')});
  };
  step();
}
engine=(typeof initSqlJs==='function'?initSqlJs():Promise.reject(new Error('brak biblioteki sql.js'))).then(S=>{SQL=S;useCase(ci)});
status();boot();inp.focus();
}
