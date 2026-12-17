// ===== TRYB TRENINGU DO ZAJĘĆ: kolokwium — losowe zadania z arkuszy labów, na czas, bez podpowiedzi =====
const TRAIN=['lab1','lab2','lab3','lab4','projekt','algebra','tsql','teoria','trening','kolok'];
// zadanie zależne od poprzedniego („Jak wyżej…”, „Ogranicz wynik cw 7.1…”) dostaje w kolokwium pełny kontekst
const DEP=/^\s*(…|\.\.\.|To samo|Jak wyżej|Jak w zadaniu|Zmodyfikuj|Ogranicz wynik|Do rozwiązania|Do rozwiązania)/i;
function kolQ(c,j){let q=c.L[j].q,ctx=[],k=j,guard=0;
  while(guard++<4){const cur=c.L[k].q;const ref=(cur.match(/\bcw\s*(\d+\.\d+[a-z]?)/i)||[])[1];if(!DEP.test(cur)&&!ref)break;
    let p=ref?c.L.findIndex(v=>v.src&&v.src.replace(/\s+/g,'')==='cw'+ref):k-1;if(p<0||p===k)p=k-1;if(p<0)break;ctx.unshift(c.L[p].q);k=p}
  return ctx.length?'Kontekst — wcześniejsze polecenie: „'+ctx.join(' → ')+'”. Teraz: '+q:q}
function kolPool(labs){const o=[];CASES.forEach(c=>{if(!/^lab\d$/.test(c.id)||(labs.length&&!labs.includes(+c.id.slice(3))))return;
  c.L.forEach((v,j)=>{if(v.a&&!v.st&&!v.chk&&!v.pc&&!v.fin)o.push({c:0,numero:j+1,t:v.t+' · '+c.name.replace(/^Sektor \d · /,''),src:v.src,q:kolQ(c,j),a:v.a,ref:v.ref,pre:v.pre,names:v.names,alt:v.alt,need:v.need,nm:v.nm,ord:v.ord,db:v.db||c.db,from:c.id})})});return o}
function kolPick(n,labs){const pool=kolPool(labs);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  // po równo z każdego wybranego labu, żeby kolokwium miało przekrój materiału
  const by={};pool.forEach(v=>(by[v.from]=by[v.from]||[]).push(v));const ks=Object.keys(by).sort();const out=[];let k=0;
  while(out.length<n&&ks.some(x=>by[x].length)){const x=ks[k++%ks.length];if(by[x].length)out.push(by[x].shift())}
  return out.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0)}
CASES.push({id:'kolok',name:'Kolokwium · losowe zadania z labów',tag:'KOLOKWIUM',bar:'TRYB KOLOKWIUM · BEZ PODPOWIEDZI',grp:'DODATKI',db:'northwind',lab:1,kol:1,
 ch:['Kolokwium próbne'],L:kolPick(6,[]),tip:'tabele',
 intro:[['Kolokwium próbne: losowe zadania z arkuszy Lab 1–4, na czas i bez podpowiedzi — jak na zajęciach. Wolno używać: tabele, opis, diagram, slownik.','st'],
  ['Start z zegarem: kolokwium [liczba zadań] [minuty] [lab1 … lab4], np.  kolokwium 6 45  albo  kolokwium 5 30 lab3 lab4. Bez zegara możesz po prostu rozwiązywać zadania poniżej.','note']]});
let kolTick=null;
function kolStart(arg){
  const nums=(arg.replace(/lab\s*[1-4]/gi,' ').match(/\b\d+\b(?!\s*\))/g)||[]).map(Number).filter(x=>x>0),labs=[...arg.matchAll(/lab\s*([1-4])/gi)].map(m=>+m[1]);
  const n=Math.min(15,nums[0]||6),min=Math.min(180,nums[1]||Math.max(10,n*7));
  const i=CASES.findIndex(c=>c.id==='kolok'),c=CASES[i];c.L.length=0;kolPick(n,labs).forEach(v=>c.L.push(v));
  if(!c.L.length)return line('Brak zadań do wylosowania.','dim');
  P[i]={cur:0,clues:[],xp:{},h:{},dqx:{},wx:{},bt:[],ech:[],ans:{}};
  G.kol={end:Date.now()+min*60000,start:Date.now(),min,items:c.L.map(v=>[v.from,v.numero])};if(G.exam)G.exam=null;
  useCase(i);E={};out.textContent='';
  say('K O L O K W I U M   P R Ó B N E','logo');
  say(c.L.length+' zadań'+(labs.length?' z Lab '+labs.join(', '):' z Lab 1–4')+' · czas: '+min+' min · bez podpowiedzi i rozwiązań. Pominięte zadanie (pomin) liczy się jako niezaliczone, chyba że wrócisz do niego przed końcem czasu (idz N).','st');
  say('Każdy wynik sprawdzam też na drugiej kopii danych. Zakończenie przed czasem: koniec. Odpowiedniki stałych z arkuszy: slownik.','dim');
  kolClock();save();
  showLevel()}
function kolClock(){clearInterval(kolTick);kolTick=setInterval(()=>{if(!G.kol)return clearInterval(kolTick);status();if(Date.now()>G.kol.end)kolEnd(true)},1000)}
function kolLeft(){const s=Math.max(0,Math.round((G.kol.end-Date.now())/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function kolEnd(timeout){if(!G.kol)return;if(timeout){line('');line('⏱ KONIEC CZASU — odkładamy długopisy.','err')}
  const i=CASES.findIndex(c=>c.id==='kolok');if(ci!==i){G.kol=null;return}pr.cur=L.length;G.dqp=null;G.wp=null;finale()}
function kolSummary(){
  const used=G.kol?Math.round((Date.now()-G.kol.start)/60000):null;G.kol=null;clearInterval(kolTick);
  const ok=L.map((_,j)=>!!(pr.ok&&pr.ok[j])),n=ok.filter(Boolean).length,pct=Math.round(n/L.length*100);
  const ocena=pct>=90?'5.0':pct>=80?'4.5':pct>=70?'4.0':pct>=60?'3.5':pct>=50?'3.0':'2.0';
  say('WYNIK KOLOKWIUM: '+n+'/'+L.length+' ('+pct+'%)  →  ocena orientacyjna '+ocena+(used!=null?' · czas: '+used+' min':''),'logo');
  L.forEach((v,j)=>{if(!ok[j]){line('✘ '+(j+1)+'. '+v.t+(v.src?' ['+v.src+']':''),'err');line('   wzorzec: '+v.a.replace(/\s+/g,' '),'dim')}});
  if(!G.kbest||pct>G.kbest)G.kbest=pct;logE('Kolokwium próbne: '+n+'/'+L.length+' ('+pct+'%, ocena '+ocena+').');save();
  say(n===L.length?'Komplet. Losuj następne: kolokwium.':'Zadania z ✘ przećwicz w swoim labie (lab N, potem idz). Następne losowanie: kolokwium.','dim')}
