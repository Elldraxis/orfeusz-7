// ===== Tłumacz T-SQL (MS SQL Server) -> SQLite =====
// Pozwala pisać w grze tak jak na laboratorium: SELECT TOP n [WITH TIES], 'a' + 'b', DATEDIFF(day, a, b),
// DATEPART(q, d), CONVERT(varchar(10), d, 120), GROUP BY ROLLUP/CUBE/GROUPING SETS, > ANY / ALL (podzapytanie),
// N'tekst', '19970301', BEGIN TRAN, SELECT … INTO, IDENTITY(1,1) itd.
let TT={},TWARN=[];            // TT: typy kolumn bieżącej bazy (nazwa -> 'text'|'num'), TWARN: ostrzeżenia dla gracza
const TEXT_FN=new Set(['substring','substr','left','right','tleft','tright','lower','upper','ltrim','rtrim','trim','replace','replicate','concat','concat_ws','str','char','nchar','space','reverse','format','stuff','datename','quotename','soundex','tstr','tconvert','tdate','tdatetime','tleft','tright']);
const NUM_FN=new Set(['len','datalength','charindex','year','month','day','datediff','datepart','count','sum','avg','round','abs','floor','ceiling','power','tint','tdec','min','max']);
const CHAR_T=/^(n?varchar|n?char|n?text|varchar2|string)/i;

function lex(q){
  const T=[];let i=0;const n=q.length;
  const push=(t,v)=>T.push({t,v});
  while(i<n){
    const c=q[i],d=q[i+1];
    if(/\s/.test(c)){let j=i;while(j<n&&/\s/.test(q[j]))j++;push('ws',q.slice(i,j));i=j}
    else if(c==='-'&&d==='-'){let j=q.indexOf('\n',i);if(j<0)j=n;push('ws',q.slice(i,j));i=j}
    else if(c==='/'&&d==='*'){let j=q.indexOf('*/',i+2);j=j<0?n:j+2;push('ws',q.slice(i,j));i=j}
    else if(c==="'"){let j=i+1;for(;j<n;j++){if(q[j]==="'"){if(q[j+1]==="'"){j++;continue}break}}push('str',q.slice(i,j+1));i=j+1}
    else if(c==='['){let j=q.indexOf(']',i);j=j<0?n:j+1;push('id',q.slice(i,j));i=j}
    else if(c==='"'){let j=q.indexOf('"',i+1);j=j<0?n:j+1;push('id',q.slice(i,j));i=j}
    else if(c==='`'){let j=q.indexOf('`',i+1);j=j<0?n:j+1;push('id','"'+q.slice(i+1,j-1)+'"');i=j}
    else if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(d||''))){let j=i;while(j<n&&/[0-9.eE]/.test(q[j]))j++;push('num',q.slice(i,j));i=j}
    else if(c==='@'||c==='#'||/[A-Za-z_À-ɏ]/.test(c)){let j=i+1;while(j<n&&/[\w@#$À-ɏ]/.test(q[j]))j++;push(c==='@'?'var':'id',q.slice(i,j));i=j}
    else if('(),;.'.includes(c)){push(c,c);i++}
    else{const two=q.slice(i,i+2);if(['<>','!=','<=','>=','||','!<','!>'].includes(two)){push('op',two);i+=2}else{push('op',c);i++}}
  }
  return T;
}
const S=T=>T.map(x=>x.v).join('');
const up=x=>x&&x.t==='id'?x.v.toUpperCase():'';
const isKw=(x,...k)=>!!x&&x.t==='id'&&k.includes(x.v.toUpperCase());
function nx(T,i){i++;while(i<T.length&&T[i].t==='ws')i++;return i}      // następny znaczący
function pv(T,i){i--;while(i>=0&&T[i].t==='ws')i--;return i}             // poprzedni znaczący
function close(T,i){let d=0;for(let j=i;j<T.length;j++){if(T[j].t==='(')d++;else if(T[j].t===')'){d--;if(!d)return j}}return T.length-1}
function open(T,i){let d=0;for(let j=i;j>=0;j--){if(T[j].t===')')d++;else if(T[j].t==='('){d--;if(!d)return j}}return 0}
const tok=s=>lex(s);

// --- operand (atom) w lewo / w prawo od indeksu
function atomL(T,i){ // i = indeks ostatniego tokenu operandu; zwraca indeks początku
  let j=i;
  if(T[j].t===')'){j=open(T,j);const p=pv(T,j);if(p>=0&&T[p].t==='id'&&!isKw(T[p],'AND','OR','NOT','IN','EXISTS','SELECT','WHERE','ON','WHEN','THEN','ELSE','RETURN','AS','ALL','ANY','SOME','VALUES','BY','HAVING'))j=p}
  else if(isKw(T[j],'END')){let d=0;for(let k=j;k>=0;k--){if(isKw(T[k],'END'))d++;else if(isKw(T[k],'CASE')){d--;if(!d){j=k;break}}}}
  while(true){const p=pv(T,j);if(p>0&&T[p].t==='.'){const q=pv(T,p);if(q>=0&&T[q].t==='id'){j=q;continue}}break}
  return j;
}
function atomR(T,i){ // i = indeks pierwszego tokenu operandu; zwraca indeks końca
  let j=i;
  if(T[j].t==='op'&&(T[j].v==='-'||T[j].v==='+'))j=nx(T,j);
  if(T[j]&&T[j].t==='(')return close(T,j);
  if(isKw(T[j],'CASE')){let d=0;for(let k=j;k<T.length;k++){if(isKw(T[k],'CASE'))d++;else if(isKw(T[k],'END')){d--;if(!d)return k}}return T.length-1}
  while(true){const n1=nx(T,j);if(T[n1]&&T[n1].t==='.'){j=nx(T,n1);continue}if(T[j]&&T[j].t==='id'&&T[n1]&&T[n1].t==='('&&!isKw(T[j],'IN','EXISTS','VALUES','AS'))return close(T,n1);break}
  return j;
}
function kind(T,a,b){ // 'text' | 'num' | '?'
  const sg=[];for(let k=a;k<=b;k++)if(T[k].t!=='ws')sg.push(T[k]);
  if(!sg.length)return '?';
  const f=sg[0];
  if(sg.length===1){
    if(f.t==='str')return 'text';
    if(f.t==='num')return 'num';
    if(f.t==='var'){const v=TT['@'+f.v.slice(1).toLowerCase()];return v||'?'}
    if(f.t==='id'){const v=TT[f.v.replace(/[\[\]"]/g,'').toLowerCase()];return v||'?'}
  }
  if(f.t==='id'&&sg[1]&&sg[1].t==='.'&&sg.length===3){const v=TT[sg[2].v.replace(/[\[\]"]/g,'').toLowerCase()];return v||'?'}
  if(f.t==='op'&&f.v==='-')return 'num';
  if(f.t==='id'&&sg[1]&&sg[1].t==='('){
    const fn=f.v.toLowerCase();
    if(TEXT_FN.has(fn))return 'text';
    if(fn==='cast'||fn==='try_cast'){const as=sg.findIndex((x,k)=>k>1&&isKw(x,'AS'));if(as>0&&sg[as+1]&&CHAR_T.test(sg[as+1].v))return 'text';return 'num'}
    if(fn==='tint'||fn==='tdec')return 'num';
    if(fn==='tconvert'){return sg[2]&&sg[2].t==='str'&&CHAR_T.test(sg[2].v.slice(1))?'text':'num'}
    if(fn==='tisnull'||fn==='isnull'||fn==='coalesce'||fn==='iif'||fn==='nullif'){
      // tekst, jeśli którykolwiek argument jest tekstem
      const L=a+sg.indexOf(sg[1]);let k=nx(T,a);let d=0,st=k+1;
      for(let m=k;m<=b;m++){if(T[m].t==='(')d++;else if(T[m].t===')'){d--;if(!d){if(kind(T,nx(T,st-1),pv(T,m))==='text')return 'text';break}}else if(T[m].t===','&&d===1){if(kind(T,nx(T,st-1),pv(T,m))==='text')return 'text';st=m+1}}
      return '?';
    }
    if(['len','datalength','charindex','year','month','day','datediff','datepart','count','sum','avg','round','abs','floor','ceiling','power'].includes(fn))return 'num';
    return '?';
  }
  if(f.t==='('){ // wyrażenie w nawiasie: tekst, jeśli zawiera tekstowy składnik łańcucha +
    let k=a,d=0;for(;k<=b;k++)if(T[k].t!=='ws')break;
    const e=close(T,k);let st=nx(T,k);let res='?';
    for(let m=st;m<e;m++){if(T[m].t==='(')d++;else if(T[m].t===')')d--;else if(!d&&T[m].t==='op'&&(T[m].v==='+'||T[m].v==='||')){const r=kind(T,st,pv(T,m));if(r==='text')return 'text';if(T[m].v==='||')return 'text';res=r;st=nx(T,m)}}
    const r=kind(T,st,pv(T,e));return r==='text'?'text':res==='num'&&r==='num'?'num':r;
  }
  if(isKw(f,'CASE')){for(let k=1;k<sg.length;k++)if(isKw(sg[k-1],'THEN','ELSE')&&sg[k].t==='str')return 'text';return '?'}
  return '?';
}

// ---------- przebiegi ----------
function pLits(T){ // N'..', daty 'YYYYMMDD' i 'M/D/YY', średniki na początku, GO
  const o=[];
  for(let i=0;i<T.length;i++){
    const x=T[i];
    if(x.t==='id'&&/^N$/i.test(x.v)&&T[i+1]&&T[i+1].t==='str')continue;
    if(x.t==='id'&&/^GO$/i.test(x.v)){continue}
    if(x.t==='str'){
      const s=x.v.slice(1,-1);let m;
      if((m=s.match(/^(\d{4})(\d{2})(\d{2})$/))&&+m[2]>=1&&+m[2]<=12&&+m[3]>=1&&+m[3]<=31)x.v=`'${m[1]}-${m[2]}-${m[3]}'`;
      else if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/))){let y=+m[3];if(m[3].length===2)y+=y<50?2000:1900;x.v=`'${y}-${String(m[1]).padStart(2,'0')}-${String(m[2]).padStart(2,'0')}'`}
    }
    o.push(x);
  }
  while(o.length&&(o[0].t==='ws'||o[0].t===';'))o.shift();
  return o;
}
function pTran(T){
  for(let i=0;i<T.length;i++){
    if(isKw(T[i],'TRAN'))T[i].v='TRANSACTION';
    if(isKw(T[i],'SAVE')){const j=nx(T,i);if(isKw(T[j],'TRAN','TRANSACTION')){T[i].v='SAVEPOINT';T[j].v='';T[j].t='ws'}}
    if(isKw(T[i],'ROLLBACK','COMMIT','BEGIN')){const j=nx(T,i);if(isKw(T[j],'TRAN','TRANSACTION')){T[j].v='TRANSACTION';const k=nx(T,j);if(T[k]&&(T[k].t==='id'&&!isKw(T[k],'END','SELECT','INSERT','UPDATE','DELETE','CREATE','DROP','ALTER','WITH','IF','PRINT','SET','DECLARE','EXEC','COMMIT','ROLLBACK','SAVE','BEGIN')||T[k].t==='var')){if(up(T[i])==='ROLLBACK'){T[j].v='TO'}else{T[k].v='';T[k].t='ws'}}}}
  }
  return T;
}
function pFns(T){
  for(let i=0;i<T.length;i++){
    const x=T[i];if(x.t!=='id')continue;const j=nx(T,i);if(!T[j]||T[j].t!=='(')continue;
    const u=x.v.toUpperCase();
    if(u==='LEFT')x.v='TLEFT';else if(u==='RIGHT')x.v='TRIGHT';else if(u==='ISNULL')x.v='TISNULL';
    else if(['DATEDIFF','DATEADD','DATEPART','DATENAME','DATEDIFF_BIG'].includes(u)){const k=nx(T,j);if(T[k]&&T[k].t==='id')T[k]={t:'str',v:`'${T[k].v.toLowerCase()}'`}}
    else if(u==='CONVERT'||u==='TRY_CONVERT'){
      const e=close(T,j);let d=0,c=-1;for(let k=j;k<=e;k++){if(T[k].t==='(')d++;else if(T[k].t===')')d--;else if(T[k].t===','&&d===1){c=k;break}}
      if(c>0){const ty=S(T.slice(j+1,c)).trim();T.splice(j+1,c-j-1,{t:'str',v:`'${ty.replace(/'/g,'')}'`});x.v='TCONVERT'}
    }
    else if(u==='CAST'||u==='TRY_CAST'){
      const e=close(T,j);let d=0,as=-1;for(let k=j;k<=e;k++){if(T[k].t==='(')d++;else if(T[k].t===')')d--;else if(d===1&&isKw(T[k],'AS'))as=k}
      if(as>0){const ty=S(T.slice(as+1,e)).trim().toLowerCase();
        if(/^(date|datetime|datetime2|smalldatetime)\b/.test(ty)){T.splice(as,e-as,{t:'ws',v:''});x.v=ty==='date'?'TDATE':'TDATETIME'}
        else if(/^(int|bigint|smallint|tinyint)\b/.test(ty)){T.splice(as,e-as,{t:'ws',v:''});x.v='TINT'}
        else if(/^(decimal|numeric|money|smallmoney|float|real)\b/.test(ty)){const m=ty.match(/\(\s*\d+\s*,\s*(\d+)\s*\)/);T.splice(as,e-as,{t:',',v:','},{t:'num',v:m?m[1]:(/money/.test(ty)?'4':'-1')});x.v='TDEC'}
        else if(CHAR_T.test(ty)){const m=ty.match(/\(\s*(\d+|max)\s*\)/);T.splice(as,e-as,{t:',',v:','},{t:'num',v:m&&m[1]!=='max'?m[1]:(m?'0':'30')});x.v='TSTR'}
      }
    }
  }
  return T;
}
function pPlus(T){
  // łańcuch a + b + c … na tym samym poziomie: łączenie tekstu lub dodawanie z pierwszeństwem typu liczbowego
  for(let i=0;i<T.length;i++){
    if(T[i].t!=='op'||T[i].v!=='+')continue;
    const l=pv(T,i),r=nx(T,i);if(l<0||!T[r])continue;
    if(T[l].t==='op'||T[l].t==='('||T[l].t===','||isKw(T[l],'SELECT','WHERE','AND','OR','THEN','ELSE','WHEN','RETURN','SET','PRINT'))continue; // + unarny
    const a=atomL(T,l);
    // lewy operand nie może być częścią mnożenia (a*b + …)
    const pl=pv(T,a);if(pl>=0&&T[pl].t==='op'&&['*','/','%'].includes(T[pl].v))continue;
    const ops=[],parts=[[a,l]];let k=i;
    while(true){const st=nx(T,k);if(!T[st])break;const en=atomR(T,st);ops.push(k);parts.push([st,en]);const n2=nx(T,en);
      if(T[n2]&&T[n2].t==='op'&&T[n2].v==='+'){k=n2;continue}
      if(T[n2]&&T[n2].t==='op'&&['*','/','%'].includes(T[n2].v)){parts.pop();ops.pop();}
      break}
    if(!ops.length)continue;
    const kinds=parts.map(([x,y])=>kind(T,x,y));
    if(kinds.includes('text')&&kinds.includes('num')){
      // Licz od lewej. Np. '1' + '2' + 3 daje 15, a 1 + '2' + '3' daje 6.
      let acc=S(T.slice(a,l+1)),numeric=kinds[0]==='num';
      for(let j=1;j<parts.length;j++){
        const [u,w]=parts[j],right=S(T.slice(u,w+1));
        numeric=numeric||kinds[j]==='num';
        acc=numeric?'TPLUS('+acc+', '+right+')':'('+acc+' || '+right+')';
      }
      const nt=tok(acc);T.splice(a,parts.at(-1)[1]-a+1,...nt);i=a+nt.length-1;continue;
    }
    if(kinds.includes('text'))ops.forEach(o=>T[o].v='||');
    i=ops[ops.length-1];
  }
  return T;
}
function pLike(T){ // LIKE '[CK]%' / '[^c]' (T-SQL) -> UPPER(x) GLOB '[CK]*'
  for(let i=0;i<T.length;i++){
    if(!isKw(T[i],'LIKE'))continue;const p=nx(T,i);if(!T[p]||T[p].t!=='str'||!/\[/.test(T[p].v))continue;
    let l=pv(T,i);const neg=isKw(T[l],'NOT');if(neg)l=pv(T,l);if(l<0)continue;const a=atomL(T,l);
    let pat=T[p].v.slice(1,-1).replace(/''/g,"'"),g='';
    for(let k=0;k<pat.length;k++){const c=pat[k];if(c==='['){const e=pat.indexOf(']',k+1);if(e<0){g+='[[]';continue}g+=pat.slice(k,e+1).toUpperCase();k=e}else if(c==='%')g+='*';else if(c==='_')g+='?';else if(c==='*'||c==='?')g+='['+c+']';else g+=c.toUpperCase()}
    const rep=`UPPER(${S(T.slice(a,l+1))}) ${neg?'NOT ':''}GLOB '${g.replace(/'/g,"''")}'`;
    T.splice(a,p-a+1,...tok(rep));i=a;
  }
  return T;
}
function pDivisors(T){
  for(let i=T.length-2;i>=0;i--){
    if(T[i].t!=='op'||!['/','%'].includes(T[i].v))continue;
    const a=nx(T,i);if(!T[a])continue;
    let b=atomR(T,a);
    const over=nx(T,b);if(isKw(T[over],'OVER')&&T[nx(T,over)]?.t==='(')b=close(T,nx(T,over));
    const rhs=S(T.slice(a,b+1));
    if(rhs.length>20000)throw new SqlSrvErr('Wyrażenie dzielnika jest zbyt złożone dla symulatora.');
    // Funkcja sql.js zwraca REAL. Dla niezerowego dzielnika zostaw pierwotny typ SQLite.
    T.splice(a,b-a+1,...tok('IFNULL(NULLIF(('+rhs+'),0),TDIVISOR('+rhs+'))'));
  }
  return T;
}
function pAny(T){
  for(let i=0;i<T.length;i++){
    if(!isKw(T[i],'ANY','SOME','ALL'))continue;
    const o=pv(T,i),p=nx(T,i);
    if(o<0||!T[p]||T[p].t!=='('||T[o].t!=='op'||!['=','<>','!=','<','>','<=','>='].includes(T[o].v))continue;
    const e=close(T,p),l=pv(T,o),a=atomL(T,l);
    const lhs=S(T.slice(a,l+1)),op=T[o].v==='!='?'<>':T[o].v,sub=S(T.slice(p+1,e));
    const all=up(T[i])==='ALL',cmp='(('+lhs+') '+op+' __rhs)';
    // Puste ALL jest prawdziwe. NULL rozstrzyga dopiero po odrzuceniu odpowiedzi pewnej.
    const rep='(WITH __q(__rhs) AS ('+sub+') SELECT CASE WHEN EXISTS (SELECT 1 FROM __q WHERE '+(all?'NOT ':'')+cmp+') THEN '+(all?0:1)+' WHEN EXISTS (SELECT 1 FROM __q WHERE '+cmp+' IS NULL) THEN NULL ELSE '+(all?1:0)+' END)';
    T.splice(a,e-a+1,...tok(rep));i=a;
  }
  return T;
}
// TOP n [PERCENT] [WITH TIES] w dowolnym SELECT (także w podzapytaniach)
// dialekty innych baz: Firebird FIRST n SKIP m, standard/T-SQL 2012 OFFSET … FETCH, PostgreSQL ILIKE
function pDialect(T){
  for(let i=0;i<T.length;i++){
    if(isKw(T[i],'ILIKE'))T[i].v='LIKE';
    if(isKw(T[i],'OFFSET')){const a=nx(T,i);const r=nx(T,a);if(T[a]&&T[a].t==='num'&&isKw(T[r],'ROWS','ROW')){let e=r,n=null;const f=nx(T,r);
      if(isKw(T[f],'FETCH')){const nn=nx(T,nx(T,f));n=T[nn].v;e=nx(T,nx(T,nn));if(!isKw(T[e],'ONLY'))e=nx(T,e)}
      T.splice(i,e-i+1,...tok('LIMIT '+(n==null?'-1':n)+' OFFSET '+T[a].v));}}
    if(isKw(T[i],'FETCH')&&isKw(T[nx(T,i)],'FIRST','NEXT')){const nn=nx(T,nx(T,i));if(T[nn]&&T[nn].t==='num'){let e=nx(T,nx(T,nn));if(!isKw(T[e],'ONLY'))e=nx(T,e);T.splice(i,e-i+1,...tok('LIMIT '+T[nn].v))}}
  }
  // SELECT FIRST n [SKIP m] … -> … LIMIT n OFFSET m
  for(let i=T.length-1;i>=0;i--){
    if(!isKw(T[i],'SELECT'))continue;let j=nx(T,i);if(!isKw(T[j],'FIRST'))continue;const k=nx(T,j);if(!T[k]||T[k].t!=='num')continue;
    let end=k,off=null;const sk=nx(T,k);if(isKw(T[sk],'SKIP')){off=T[nx(T,sk)].v;end=nx(T,sk)}
    let d=0,stop=T.length;for(let q=i;q<T.length;q++){if(T[q].t==='(')d++;else if(T[q].t===')'){if(!d){stop=q;break}d--}else if(!d&&T[q].t===';'){stop=q;break}}
    const body=S(T.slice(end+1,stop)).replace(/\s+$/,'');T.splice(i,stop-i,...tok('SELECT '+body+' LIMIT '+T[k].v+(off?' OFFSET '+off:'')));
  }
  return T;
}
function pTop(T){
  for(let i=T.length-1;i>=0;i--){
    if(!isKw(T[i],'SELECT'))continue;
    let j=nx(T,i);const dist=isKw(T[j],'DISTINCT','ALL')?j:-1;if(dist>=0)j=nx(T,j);
    if(!isKw(T[j],'TOP'))continue;
    let k=nx(T,j),n;
    if(T[k].t==='('){const e=close(T,k);n=S(T.slice(k+1,e)).trim();k=e}else n=T[k].v;
    let end=k,ties=false,pct=false;let m=nx(T,k);
    if(isKw(T[m],'PERCENT')){pct=true;end=m;m=nx(T,m)}
    if(isKw(T[m],'WITH')&&isKw(T[nx(T,m)],'TIES')){ties=true;end=nx(T,m)}
    // zasięg tego SELECT-a
    let d=0,stop=T.length;for(let q=i;q<T.length;q++){if(T[q].t==='(')d++;else if(T[q].t===')'){if(!d){stop=q;break}d--}else if(!d&&T[q].t===';'){stop=q;break}}
    const head=S(T.slice(i,(dist>=0?dist:i)+1));
    let body=T.slice(end+1,stop);
    if(pct){TWARN.push('TOP … PERCENT: liczę procent wierszy jak SQL Server (zaokrąglenie w górę).')}
    if(ties){
      // znajdź ORDER BY na poziomie 0
      let dd=0,ob=-1;for(let q=0;q<body.length;q++){if(body[q].t==='(')dd++;else if(body[q].t===')')dd--;else if(!dd&&isKw(body[q],'ORDER')&&isKw(body[nx(body,q)],'BY'))ob=q}
      if(ob<0){TWARN.push('WITH TIES wymaga ORDER BY.');ties=false}
      else{
        const ord=S(body.slice(nx(body,nx(body,ob)))).trim();let pre=body.slice(0,ob);
        // lista SELECT (do FROM) i aliasy -> wyrażenia (okno nie widzi aliasów)
        let dd2=0,fr=pre.length;for(let q=0;q<pre.length;q++){if(pre[q].t==='(')dd2++;else if(pre[q].t===')')dd2--;else if(!dd2&&isKw(pre[q],'FROM')){fr=q;break}}
        const items=splitTop(pre.slice(0,fr)),al={};
        for(const it of items){const s=S(it).trim(),mm=s.match(/^([\s\S]+?)\s+(?:AS\s+)?(\[[^\]]+\]|"[^"]+"|'[^']+'|[\wÀ-ɏ]+)$/i);if(mm&&!/^\w+\.\w+$/.test(s))al[mm[2].replace(/[\[\]"']/g,'').toLowerCase()]=mm[1]}
        const ord2=S(tok(ord).map(x=>x.t==='id'&&al[x.v.replace(/[\[\]"]/g,'').toLowerCase()]?{t:'id',v:'('+al[x.v.replace(/[\[\]"]/g,'').toLowerCase()]+')'}:x));
        const inner=`${head} ${S(pre.slice(0,fr)).trim()}, RANK() OVER (ORDER BY ${ord2}) AS __tie ${S(pre.slice(fr)).trim()}`;
        const rep=`SELECT * FROM (${inner}) WHERE __tie <= ${n} ORDER BY __tie`;
        T.splice(i,stop-i,...tok(rep));continue;
      }
    }
    const bs=S(body).replace(/\s+$/,'');
    const lim=pct?`(SELECT (COUNT(*)*${n}+99)/100 FROM (${head} ${bs}))`:n;
    T.splice(i,stop-i,...tok(`${head} ${bs} LIMIT ${lim}`));
  }
  return T;
}
function splitTop(T){const o=[];let d=0,c=[];for(const x of T){if(x.t==='(')d++;else if(x.t===')')d--;if(!d&&x.t===','){o.push(c);c=[]}else c.push(x)}if(c.length)o.push(c);
  if(o[0]){let k=0;while(k<o[0].length&&(o[0][k].t==='ws'))k++;if(isKw(o[0][k],'SELECT')){o[0]=o[0].slice(k+1);let m=0;while(m<o[0].length&&o[0][m].t==='ws')m++;if(isKw(o[0][m],'DISTINCT','ALL'))o[0]=o[0].slice(m+1)}}
  return o}
// GROUP BY ROLLUP/CUBE/GROUPING SETS/WITH ROLLUP/WITH CUBE -> UNION ALL zwykłych GROUP BY
function pRollup(T){
  const txt=S(T);if(!/\b(rollup|cube|grouping\s+sets)\b/i.test(txt))return T;
  // klauzule na poziomie 0
  let d=0;const at={};
  for(let i=0;i<T.length;i++){if(T[i].t==='(')d++;else if(T[i].t===')')d--;else if(!d&&T[i].t==='id'){const u=up(T[i]);
    if(u==='SELECT'&&at.select==null)at.select=i;else if(u==='FROM'&&at.from==null)at.from=i;else if(u==='WHERE'&&at.where==null)at.where=i;
    else if(u==='GROUP'&&isKw(T[nx(T,i)],'BY'))at.group=i;else if(u==='HAVING')at.having=i;else if(u==='ORDER'&&isKw(T[nx(T,i)],'BY'))at.order=i;}}
  if(at.group==null||at.select==null)return T;
  const endG=[at.having,at.order,T.length].filter(x=>x!=null&&x>at.group)[0];
  let g=T.slice(nx(T,nx(T,at.group)),endG);let gs=S(g).trim().replace(/;$/,'');
  const norm=s=>s.replace(/\s+/g,'').toLowerCase();
  const args=s=>{const t=tok(s);const o=[];let dd=0,c='';for(const x of t){if(x.t==='(')dd++;if(x.t===')')dd--;if(!dd&&x.t===','){o.push(c.trim());c=''}else c+=x.v}if(c.trim())o.push(c.trim());return o};
  const inner=s=>s.slice(s.indexOf('(')+1,s.lastIndexOf(')'));
  let sets=null,m;
  if(m=gs.match(/^([\s\S]*?)\s*with\s+(rollup|cube)$/i)){gs=(m[2].toLowerCase())+'('+m[1]+')'}
  if(/^rollup\s*\(/i.test(gs)){const a=args(inner(gs));sets=a.map((_,k)=>a.slice(0,a.length-k));sets.push([])}
  else if(/^cube\s*\(/i.test(gs)){const a=args(inner(gs));sets=[];for(let mask=(1<<a.length)-1;mask>=0;mask--)sets.push(a.filter((_,k)=>mask&(1<<(a.length-1-k))))}
  else if(/^grouping\s+sets\s*\(/i.test(gs)){sets=args(inner(gs)).map(s=>{s=s.trim();if(s.startsWith('(')&&close(tok(s),0)===tok(s).length-1)s=inner(s);return s.trim()?args(s):[]})}
  else return T;
  sets.sort((x,y)=>y.length-x.length);
  const all=[...new Set(sets.flat().map(norm))];
  const items=splitTop(T.slice(at.select,at.from??T.length)).map(it=>S(it).trim());
  const from=S(T.slice(at.from,at.group)).trim(),having=at.having!=null?S(T.slice(at.having,at.order??T.length)).trim().replace(/;$/,''):'';
  const order=at.order!=null?S(T.slice(at.order)).trim().replace(/;$/,''):'';
  const qs=sets.map((set,si)=>{const ns=set.map(norm);
    const sel=items.map(it=>{let mm=it.match(/^([\s\S]+?)(\s+(?:as\s+)?(?:\[[^\]]+\]|"[^"]+"|'[^']+'|[\wÀ-ɏ]+))?$/i);let ex=mm[1],al=mm[2]||'';if(/^\w+\.\w+$/.test(it)||/^[\wÀ-ɏ]+$/.test(it)){ex=it;al=''}
      ex=ex.replace(/grouping\s*\(([^)]*)\)/gi,(_,a)=>ns.includes(norm(a))?'0':'1');
      if(all.includes(norm(ex))&&!ns.includes(norm(ex)))return 'NULL'+al;
      return ex+al});
    return `SELECT ${sel.join(', ')} ${from}${set.length?' GROUP BY '+set.join(', '):''}${having?' '+having:''}`});
  return tok(`SELECT * FROM (${qs.join(' UNION ALL ')})${order?' '+order:''}`);
}
function pInto(T){ // SELECT … INTO nowa FROM … -> CREATE TABLE nowa AS SELECT … FROM …
  let d=0;for(let i=0;i<T.length;i++){if(T[i].t==='(')d++;else if(T[i].t===')')d--;else if(!d&&isKw(T[i],'INTO')){const p=pv(T,i);if(p>=0&&isKw(T[p],'INSERT'))return T;const s=T.findIndex(x=>isKw(x,'SELECT'));if(s<0||s>i)return T;const nm=nx(T,i);const name=T[nm].v;T.splice(i,nm-i+1);return tok(`CREATE TABLE ${name} AS ${S(T)}`)}}
  return T;
}
function pDDL(T){ // IDENTITY(1,1) i typy MS SQL w CREATE TABLE
  if(!T.some(x=>isKw(x,'CREATE','ALTER')))return T;
  for(let i=0;i<T.length;i++){
    if(isKw(T[i],'IDENTITY')){let e=i;const j=nx(T,i);if(T[j]&&T[j].t==='(')e=close(T,j);
      const t=pv(T,i);if(t>=0&&isKw(T[t],'INT','BIGINT','SMALLINT','TINYINT'))T[t].v='INTEGER';
      T.splice(i,e-i+1,{t:'ws',v:''});}
    if(isKw(T[i],'INCLUDE')&&T[nx(T,i)]&&T[nx(T,i)].t==='('){const o=nx(T,i),e=close(T,o);const inc=S(T.slice(o+1,e));const pc=pv(T,i);if(T[pc]&&T[pc].t===')'){T.splice(i,e-i+1,{t:'ws',v:''});T.splice(pc,0,...tok(', '+inc))}continue}
    if(isKw(T[i],'CLUSTERED','NONCLUSTERED')){const p=pv(T,i);if(p>=0&&(isKw(T[p],'KEY','UNIQUE','CREATE')))T[i]={t:'ws',v:''}}
  }
  return T;
}
// ===== Zachowanie SQL Server, którego SQLite nie ma =====
let TI=new Set(),TCOLS={},TDB=null;   // TI: kolumny całkowite, TCOLS: kolumny tabel, TDB: baza, na której właśnie tłumaczymy
class SqlSrvErr extends Error{constructor(m){super(m);this.sqlsrv=true}}
const AGG=new Set(['count','sum','avg','min','max','count_big','string_agg','stdev','stdevp','var','varp','grouping','checksum_agg']);
const DPART_FN=new Set(['datepart','datediff','dateadd','datename','datediff_big','datetrunc']);
const NOTALIAS=new Set(['END','NULL','ASC','DESC','AND','OR','NOT','THEN','ELSE','WHEN']);
const bare=n=>String(n).replace(/[\[\]"]/g,'').toLowerCase();
const isCol=n=>{const k=bare(n);return k[0]!=='@'&&Object.prototype.hasOwnProperty.call(TT,k)};
function colRefs(it){const r=[];for(let j=0;j<it.length;j++){const x=it[j];if(x.t!=='id')continue;const n=it[j+1];if(n&&(n.t==='('||n.t==='.'))continue;
  if(it[j-1]&&it[j-1].t==='('&&it[j-2]&&it[j-2].t==='id'&&DPART_FN.has(it[j-2].v.toLowerCase()))continue;if(isCol(x.v))r.push(x)}return r}
const hasAgg=it=>it.some((x,j)=>x.t==='id'&&AGG.has(x.v.toLowerCase())&&it[j+1]&&it[j+1].t==='(');
const normE=it=>{let o='';for(let j=0;j<it.length;j++){const x=it[j];if(x.t==='id'&&it[j+1]&&it[j+1].t==='.'){j++;continue}o+=x.t==='id'?bare(x.v):String(x.v).toLowerCase()}return o};
function splitList(it){const o=[[]];let d=0;for(const x of it){if(x.t==='(')d++;else if(x.t===')')d--;if(x.t===','&&!d){o.push([]);continue}o[o.length-1].push(x)}return o.filter(a=>a.length)}
const STOPKW=['UNION','EXCEPT','INTERSECT','SELECT','INSERT','UPDATE','DELETE','CREATE','DROP','ALTER','DECLARE','PRINT','IF','WHILE','RETURN','EXEC','EXECUTE','BEGIN','END','COMMIT','ROLLBACK','GO','SET'];
// błąd 8120: kolumna w SELECT, której nie ma w GROUP BY ani w funkcji agregującej; grupowanie po aliasie (błąd 207)
function gbCheck(T0){
  const T=T0.filter(x=>x.t!=='ws');const dep=[];let d=0;
  for(const x of T){if(x.t===')')d--;dep.push(d);if(x.t==='(')d++}
  for(let s=0;s<T.length;s++){
    if(!isKw(T[s],'SELECT'))continue;const D=dep[s];let a=s+1;
    if(isKw(T[a],'DISTINCT','ALL'))a++;
    if(isKw(T[a],'TOP')){a++;if(T[a]&&T[a].t==='('){let q=0;for(;a<T.length;a++){if(T[a].t==='(')q++;else if(T[a].t===')'&&!--q)break}}a++;if(isKw(T[a],'PERCENT'))a++;if(isKw(T[a],'WITH')&&isKw(T[a+1],'TIES'))a+=2}
    let from=-1,gb=-1,gbE=-1,end=T.length;
    for(let k=a;k<T.length;k++){
      if(dep[k]<D||(dep[k]===D&&(T[k].t===';'||isKw(T[k],...STOPKW)))){end=k;break}
      if(dep[k]!==D)continue;
      if(from<0&&isKw(T[k],'FROM'))from=k;
      else if(gb<0&&isKw(T[k],'GROUP')&&isKw(T[k+1],'BY'))gb=k+2;
      else if(gb>=0&&gbE<0&&isKw(T[k],'HAVING','ORDER','OPTION'))gbE=k;
    }
    if(from<0)continue;
    const items=splitList(T.slice(a,from)).map(it=>{
      let x=it,alias=null;const as=x.findIndex((t,j)=>isKw(t,'AS')&&!x.slice(0,j).some(u=>isKw(u,'CAST','CONVERT','TRY_CAST'))&&normDepth(x,j)===0);
      if(as>0){alias=x[as+1]?bare(String(x[as+1].v).replace(/'/g,'')):null;x=x.slice(0,as)}
      else if(x.length>=2){const l=x[x.length-1],p=x[x.length-2];
        if(l.t==='id'&&!NOTALIAS.has(String(l.v).toUpperCase())&&(p.t===')'||p.t==='id'||p.t==='str'||p.t==='num')&&!isKw(p,'CASE','WHEN','THEN','ELSE','AND','OR','NOT','IS','LIKE','IN','BETWEEN','DISTINCT')){alias=bare(l.v);x=x.slice(0,-1)}}
      if(x[0]&&x[0].t==='id'&&x[1]&&x[1].t==='op'&&x[1].v==='='&&x.length>2){alias=bare(x[0].v);x=x.slice(2)}
      return {x,alias}});
    const win=items.some(i=>i.x.some(t=>isKw(t,'OVER')));
    const sub=i=>i.x.some(t=>isKw(t,'SELECT'));
    const star=i=>i.x.length>0&&i.x[i.x.length-1].t==='op'&&i.x[i.x.length-1].v==='*'&&(i.x.length===1||i.x[i.x.length-2].t==='.');
    if(gb>=0){
      const gl=T.slice(gb,gbE>=0?gbE:end);const gexp=splitList(gl.filter(t=>!isKw(t,'ROLLUP','CUBE','GROUPING','SETS'))).map(normE);
      const gset=new Set(colRefs(gl).map(t=>bare(t.v)));
      gl.forEach((t,j)=>{if(t.t==='id'&&!isCol(t.v)&&!(gl[j+1]&&(gl[j+1].t==='('||gl[j+1].t==='.'))&&!(gl[j-1]&&gl[j-1].t==='.')&&!(gl[j-1]&&gl[j-1].t==='('&&gl[j-2]&&gl[j-2].t==='id'&&DPART_FN.has(gl[j-2].v.toLowerCase()))&&items.some(i=>i.alias===bare(t.v)))
        throw new SqlSrvErr("Msg 207: nieprawidłowa nazwa kolumny '"+t.v+"'. W SQL Server nie można grupować po aliasie z SELECT — w GROUP BY powtórz całe wyrażenie.")});
      for(const i of items){if(sub(i)||star(i)||i.x.some(t=>isKw(t,'OVER'))||hasAgg(i.x))continue;if(gexp.includes(normE(i.x)))continue;
        for(const r of colRefs(i.x))if(!gset.has(bare(r.v)))throw new SqlSrvErr("Msg 8120: kolumna '"+r.v+"' jest na liście SELECT, ale nie ma jej w GROUP BY ani w funkcji agregującej. SQL Server odrzuci to zapytanie — dodaj ją do GROUP BY albo obejmij agregatem (np. MAX).")}
    }else if(!win&&items.some(i=>!sub(i)&&hasAgg(i.x))){
      for(const i of items){if(sub(i)||hasAgg(i.x))continue;
        if(star(i))throw new SqlSrvErr("Msg 8120: SELECT * obok funkcji agregującej bez GROUP BY — SQL Server tego nie dopuszcza.");
        const r=colRefs(i.x);
        if(r.length)throw new SqlSrvErr("Msg 8120: kolumna '"+r[0].v+"' stoi obok funkcji agregującej, a zapytanie nie ma GROUP BY. SQL Server tego nie dopuszcza — dodaj GROUP BY "+r[0].v+" albo usuń kolumnę.")}
    }
  }
}
function normDepth(x,j){let d=0;for(let k=0;k<j;k++){if(x[k].t==='(')d++;else if(x[k].t===')')d--}return d}
// AVG z liczb całkowitych zwraca w SQL Server liczbę całkowitą (część ułamkowa jest obcinana)
const INT_FN=new Set(['datediff','datepart','len','charindex','year','month','day','count','datalength','datediff_big']);
function intExpr(T,a,b){const sg=[];for(let k=a;k<=b;k++)if(T[k].t!=='ws')sg.push(T[k]);if(sg.length&&isKw(sg[0],'DISTINCT','ALL'))sg.shift();if(!sg.length)return false;
  let nm=null;if(sg.length===1&&sg[0].t==='id')nm=sg[0].v;else if(sg.length===3&&sg[0].t==='id'&&sg[1].t==='.'&&sg[2].t==='id')nm=sg[2].v;
  if(nm)return TI.has(bare(nm));
  if(sg[0].t==='id'&&sg[1]&&sg[1].t==='('&&INT_FN.has(sg[0].v.toLowerCase())){let d=0;for(let k=1;k<sg.length;k++){if(sg[k].t==='(')d++;else if(sg[k].t===')'){d--;if(!d)return k===sg.length-1}}}
  return false}
function pAvg(T){for(let i=0;i<T.length;i++){if(!(T[i].t==='id'&&/^avg$/i.test(T[i].v)))continue;const o=nx(T,i);if(!T[o]||T[o].t!=='(')continue;const c=close(T,o);if(!intExpr(T,o+1,c-1))continue;
  let e=c;const w=nx(T,c);if(T[w]&&isKw(T[w],'OVER')){const p=nx(T,w);if(T[p]&&T[p].t==='(')e=close(T,p)}
  T.splice(e+1,0,...tok(' AS INTEGER)'));T.splice(i,0,...tok('CAST('));i+=2}return T}
// wyzwalacz w składni SQL Server: CREATE TRIGGER n ON t AFTER INSERT, UPDATE AS … (tabele inserted / deleted)
function tcolsOf(t){const k=bare(t);if(TDB){try{const r=TDB.exec('PRAGMA table_info("'+k+'")');if(r.length)return r[0].values.map(x=>x[1])}catch(e){}}return TCOLS[k]||null}
function splitStmts(b){const o=[];let cur='',d=0,q=false,bd=0;
  const KWS=/^(INSERT|UPDATE|DELETE|IF|PRINT|SET|RAISERROR|THROW|ROLLBACK|DECLARE)\b/i;
  for(let i=0;i<b.length;i++){const c=b[i];
    if(c==="'"){q=!q;cur+=c;continue}if(q){cur+=c;continue}
    if(c==='(')d++;if(c===')')d--;
    if(!/\w/.test(b[i-1]||' ')){const w=b.slice(i);if(/^(begin\b(?!\s+tran)|case\b)/i.test(w))bd++;else if(/^end\b/i.test(w)&&bd>0)bd--}
    if(c===';'&&!d&&!bd){o.push(cur);cur='';continue}
    if(!d&&!bd&&/\s/.test(b[i-1]||' ')&&KWS.test(b.slice(i))&&cur.trim()&&!/^IF\b/i.test(cur.trim())){o.push(cur);cur=''}
    cur+=c}
  o.push(cur);return o.map(x=>x.trim()).filter(Boolean)}
function trigT(q){
  const m=q.match(/^\s*create\s+(?:or\s+alter\s+)?trigger\s+([\w\[\]."]+)\s+on\s+([\w\[\]."]+)\s+(after|for|instead\s+of)\s+((?:insert|update|delete)(?:\s*,\s*(?:insert|update|delete))*)\s+as\s+([\s\S]*?)\s*;?\s*$/i);
  if(!m)return null;
  const name=m[1].replace(/[\[\]"]/g,''),tab=m[2].replace(/[\[\]"]/g,'').split('.').pop(),evs=m[4].split(',').map(x=>x.trim().toUpperCase());
  if(/instead/i.test(m[3]))throw new SqlSrvErr('Wyzwalacze INSTEAD OF na tabelach nie są tu obsługiwane — użyj AFTER.');
  let body=m[5].trim();const bm=body.match(/^begin\b([\s\S]*)\bend$/i);if(bm)body=bm[1];
  const cs=tcolsOf(tab);if(!cs)throw new SqlSrvErr("Nie znaleziono tabeli '"+tab+"' dla wyzwalacza.");
  const lit=s=>"'"+String(s).replace(/'/g,"''")+"'";
  const rep=(st,ev)=>st.replace(/\b(from|join)\s+(inserted|deleted)\b(?:\s+(?:as\s+)?(?!(?:where|join|inner|left|right|cross|full|on|group|order|union)\b)(\w+))?/gi,(all,kw,w,al)=>{
      const src=w.toLowerCase()==='inserted'?'NEW':'OLD';
      if((src==='NEW'&&ev==='DELETE')||(src==='OLD'&&ev==='INSERT'))return kw+' (SELECT '+cs.map(c=>'NULL AS "'+c+'"').join(', ')+' WHERE 0) AS '+(al||w);
      return kw+' (SELECT '+cs.map(c=>src+'."'+c+'" AS "'+c+'"').join(', ')+') AS '+(al||w)});
  const msgOf=(r,def)=>{const mm=r.match(/(?:raiserror|throw)\s*\(?\s*(?:\d+\s*,\s*)?N?'((?:[^']|'')*)'/i);return mm?mm[1].replace(/''/g,"'"):def};
  const conv=(st,ev)=>{st=st.trim();if(!st||/^set\s+nocount\b/i.test(st)||/^print\b/i.test(st))return '';
    const im=st.match(/^if\s+([\s\S]*?)\s*(?:\bbegin\b([\s\S]*)\bend|((?:raiserror|throw|rollback|print)\b[\s\S]*))\s*$/i);
    if(im){const rest=im[2]||im[3]||'';if(!/rollback|raiserror|throw/i.test(rest))return '';
      return 'SELECT RAISE(ABORT, '+lit(msgOf(rest,'Transakcja wycofana przez wyzwalacz '+name))+') WHERE '+tsql0(rep(im[1],ev))}
    if(/^(raiserror|throw)\b/i.test(st))return 'SELECT RAISE(ABORT, '+lit(msgOf(st,'Błąd w wyzwalaczu '+name))+')';
    if(/^rollback\b/i.test(st))return 'SELECT RAISE(ABORT, '+lit('Transakcja wycofana przez wyzwalacz '+name)+')';
    return tsql0(rep(st,ev))};
  return evs.map(ev=>{const sts=splitStmts(body).map(s=>conv(s,ev)).filter(Boolean);if(!sts.length)throw new SqlSrvErr('Wyzwalacz '+name+' nie ma żadnego polecenia.');
    return 'CREATE TRIGGER "'+name+(evs.length>1?'__'+ev.toLowerCase():'')+'" AFTER '+ev+' ON "'+tab+'" FOR EACH ROW BEGIN '+sts.join('; ')+'; END'}).join(';\n');
}
// porównania tekstu bez rozróżniania wielkości liter (domyślne sortowanie SQL Server: CI)
const ciDDL=s=>s.replace(/(CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[\w\"\[\].]+\s*\()([\s\S]*?)(\)\s*(?:;|$))/gi,(a,h,b,t)=>h+b.replace(/\b(N?VARCHAR|N?CHAR|N?TEXT)\b(\s*\(\s*(?:\d+|MAX)\s*\))?(?!\s*COLLATE)(?!\s*\()/gi,x=>x+' COLLATE NOCASE')+t);

// CROSS / OUTER APPLY (podzapytanie skorelowane w FROM). SQLite nie ma LATERAL, więc przepisujemy:
// A a CROSS APPLY (SELECT TOP n … FROM B b WHERE b.k = a.k ORDER BY …) x
//   → A a JOIN (SELECT …, b.k AS __k1, ROW_NUMBER() OVER (PARTITION BY b.k ORDER BY …) AS __rn FROM B b) x ON x.__k1 = a.k AND x.__rn <= n
// OUTER APPLY → LEFT JOIN. Kolumny __k*/__rn są ukrywane w wyniku.
function topIdx(s,re){let d=0,q=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==="'"){q=!q;continue}if(q)continue;if(c==='(')d++;else if(c===')')d--;else if(!d&&(i===0||/\W/.test(s[i-1]))){const m=re.exec(s.slice(i));if(m&&m.index===0)return i}}return -1}
function splitAnd(s){const o=[];let d=0,q=false,last=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==="'"){q=!q;continue}if(q)continue;if(c==='(')d++;else if(c===')')d--;
  else if(!d&&/^AND\b/i.test(s.slice(i))&&/\s/.test(s[i-1]||' ')){o.push(s.slice(last,i));last=i+3;i+=2}}o.push(s.slice(last));return o.map(x=>x.trim()).filter(Boolean)}
function pApply(q){
  for(let guard=0;guard<6;guard++){
    const m=/\b(CROSS|OUTER)\s+APPLY\s*\(/i.exec(q);if(!m)return q;
    const open=m.index+m[0].length-1;let d=0,i=open,s=false;
    for(;i<q.length;i++){const c=q[i];if(c==="'"){s=!s;continue}if(s)continue;if(c==='(')d++;else if(c===')'){d--;if(!d)break}}
    const sub=q.slice(open+1,i).trim();
    const am=/^\s*(?:AS\s+)?([A-Za-z_]\w*)/i.exec(q.slice(i+1));
    if(!am||/^(WHERE|ORDER|GROUP|JOIN|CROSS|OUTER|ON)$/i.test(am[1]))throw new SqlSrvErr('Po CROSS/OUTER APPLY (…) podaj alias, np. CROSS APPLY (SELECT …) AS x.');
    const alias=am[1],after=i+1+am[0].length,before=q.slice(0,m.index);
    const outer=new Set();
    for(const x of before.matchAll(/\b(?:FROM|JOIN)\s+(\[[^\]]+\]|[\w.]+)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?/gi)){outer.add(x[1].replace(/[\[\]]/g,'').split('.').pop().toLowerCase());if(x[2]&&!/^(WHERE|JOIN|ON|CROSS|OUTER|LEFT|RIGHT|INNER|FULL|GROUP|ORDER)$/i.test(x[2]))outer.add(x[2].toLowerCase())}
    const sm=/^SELECT\s+(?:TOP\s*\(?\s*(\d+)\s*\)?\s+)?([\s\S]+?)\s+FROM\s+([\s\S]+)$/i.exec(sub);
    if(!sm)throw new SqlSrvErr('Tu APPLY obsługuje podzapytanie SELECT … FROM … (funkcje tabelaryczne CREATE FUNCTION nie są dostępne).');
    let [,top,list,rest]=sm;
    if(topIdx(rest,/^GROUP\s+BY\b/i)>=0)throw new SqlSrvErr('APPLY z GROUP BY w podzapytaniu nie jest tu obsługiwane — użyj podzapytania skorelowanego w SELECT.');
    const ob=topIdx(rest,/^ORDER\s+BY\b/i);let order='';if(ob>=0){order=rest.slice(ob).replace(/^ORDER\s+BY\s+/i,'');rest=rest.slice(0,ob)}
    const wh=topIdx(rest,/^WHERE\b/i);let from=rest,where='';if(wh>=0){from=rest.slice(0,wh);where=rest.slice(wh).replace(/^WHERE\s+/i,'')}
    const inner=new Set();for(const x of (' '+from).matchAll(/(?:^|\bJOIN|,)\s*(\[[^\]]+\]|[\w.]+)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?/gi)){inner.add(x[1].replace(/[\[\]]/g,'').split('.').pop().toLowerCase());if(x[2]&&!/^(ON|WHERE|JOIN|LEFT|RIGHT|INNER|CROSS)$/i.test(x[2]))inner.add(x[2].toLowerCase())}
    const isOut=e=>{const r=/^\[?([A-Za-z_]\w*)\]?\.\[?(\w+)\]?$/.exec(e.trim());return !!r&&outer.has(r[1].toLowerCase())&&!inner.has(r[1].toLowerCase())};
    const keys=[],keep=[];
    for(const c of splitAnd(where)){const e=/^([^=<>!]+?)\s*=\s*([^=<>!]+)$/.exec(c);if(e&&isOut(e[2])&&!isOut(e[1]))keys.push([e[1].trim(),e[2].trim()]);else if(e&&isOut(e[1])&&!isOut(e[2]))keys.push([e[2].trim(),e[1].trim()]);else keep.push(c)}
    const kind=m[1].toUpperCase()==='CROSS'?'JOIN':'LEFT JOIN';let rep;
    if(!keys.length)rep=(kind==='JOIN'?'CROSS JOIN':'LEFT JOIN')+' ('+sub+') AS '+alias+(kind==='JOIN'?'':' ON 1 = 1');
    else{const part=keys.map(k=>k[0]).join(', ');
      const ns='SELECT '+list+', '+keys.map((k,j)=>k[0]+' AS __k'+(j+1)).join(', ')+', ROW_NUMBER() OVER (PARTITION BY '+part+(order?' ORDER BY '+order:'')+') AS __rn FROM '+from.trim()+(keep.length?' WHERE '+keep.join(' AND '):'');
      rep=kind+' ('+ns+') AS '+alias+' ON '+keys.map((k,j)=>alias+'.__k'+(j+1)+' = '+k[1]).join(' AND ')+(top?' AND '+alias+'.__rn <= '+top:'')}
    q=q.slice(0,m.index)+rep+q.slice(after);
  }
  return q;
}
const hideCols=l=>{if(!l)return l;const keep=l.columns.map((c,i)=>!/^__(tie|k\d+|rn)$/.test(c));if(keep.every(Boolean))return l;return {columns:l.columns.filter((_,i)=>keep[i]),values:l.values.map(x=>x.filter((_,i)=>keep[i]))}};

// funkcje tabelaryczne inline: CREATE FUNCTION f(@p typ, …) RETURNS TABLE AS RETURN (SELECT …) — rozwijane jak podzapytanie
let TVFS={};
function defTvf(q){const m=q.match(/^\s*create\s+(?:or\s+alter\s+)?function\s+(?:\[?dbo\]?\.)?\[?(\w+)\]?\s*\(([^)]*(?:\([^)]*\)[^)]*)*)\)\s*returns\s+(\w+)/i);
  if(!m)throw new SqlSrvErr('Nie rozpoznaję definicji funkcji. Wzór: CREATE FUNCTION dbo.nazwa (@p INT) RETURNS TABLE AS RETURN (SELECT …)');
  if(m[3].toLowerCase()!=='table')throw new SqlSrvErr('Tu działają funkcje tabelaryczne (RETURNS TABLE). Funkcję skalarną zastąp wyrażeniem w zapytaniu albo procedurą.');
  const params=[...m[2].matchAll(/@(\w+)/g)].map(x=>x[1].toLowerCase());
  const r=q.slice(m.index+m[0].length).match(/^\s*as\s+return\s*([\s\S]*?)\s*;?\s*$/i);if(!r)throw new SqlSrvErr('Po RETURNS TABLE napisz: AS RETURN (SELECT …)');
  let body=r[1].trim();if(body[0]==='('&&close(lex(body),0)===lex(body).length-1)body=body.slice(1,-1).trim();
  TVFS[m[1].toLowerCase()]={params,body,name:m[1]};try{for(const k in E)delete E[k]}catch(e){}if(typeof G!=='undefined'){G.tvf=TVFS;try{save()}catch(e){}}return 'SELECT 1 WHERE 0'}
function pTvf(q){const names=Object.keys(TVFS);if(!names.length)return q;
  for(let guard=0;guard<10;guard++){let hit=false;
    for(const n of names){const re=new RegExp('(\\b(?:FROM|JOIN|APPLY)\\s+|,\\s*)(?:\\[?dbo\\]?\\.)?\\[?'+n+'\\]?\\s*\\(','i');const m=re.exec(q);if(!m)continue;
      const o=m.index+m[0].length-1;let d=0,i=o,s=false;for(;i<q.length;i++){const c=q[i];if(c==="'"){s=!s;continue}if(s)continue;if(c==='(')d++;else if(c===')'){d--;if(!d)break}}
      const args=[];let cur='',dd=0;for(const c of q.slice(o+1,i)){if(c==='(')dd++;if(c===')')dd--;if(c===','&&!dd){args.push(cur.trim());cur='';continue}cur+=c}if(cur.trim())args.push(cur.trim());
      const f=TVFS[n];let body=f.body;f.params.forEach((p,k)=>{{const v=args[k]||'NULL';body=body.replace(new RegExp('@'+p+'\\b','gi'),/^(\[?\w+\]?\.)?\[?\w+\]?$|^N?'[^']*'$|^-?\d+(\.\d+)?$/.test(v)?v:'('+v+')')}});
      q=q.slice(0,m.index)+m[1]+'('+body+')'+q.slice(i+1);hit=true}
    if(!hit)break}
  return q}
function tsql(q,d){
  TWARN=[];if(d)TDB=d;
  try{if(/^\s*create\s+(or\s+alter\s+)?function\b/i.test(q))return defTvf(q);
    if(/^\s*create\s+(or\s+alter\s+)?trigger\b/i.test(q)&&/\bon\s+[\w\[\]."]+\s+(after|for|instead)\b/i.test(q)){const t=trigT(q);if(t)return t}
    gbCheck(lex(q));return tsql0(q)}catch(e){if(e.sqlsrv)throw e;return q}
}
function tsql0(q){
  q=pApply(pTvf(q));let T=lex(q);
  if(!T.some(x=>x.t==='id'||x.t==='str'))return q;
  T=pLits(T);T=pAvg(T);T=pTran(T);T=pFns(T);T=pPlus(T);T=pLike(T);T=pDivisors(T);T=pAny(T);T=pDDL(T);
  T=pInto(T);
  T=lex(S(T));T=pDialect(T);T=pTop(T);
  T=lex(S(T));T=pRollup(T);
  const out=S(T).replace(/;\s*$/,'');
  return /create\s+table/i.test(out)?ciDDL(out):out;
}

// ----- funkcje T-SQL zarejestrowane w SQLite -----
function isoParts(v){if(v==null)return null;const s=String(v);const m=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);if(!m)return null;return {y:+m[1],mo:+m[2],d:+m[3],h:+(m[4]||0),mi:+(m[5]||0),s:+(m[6]||0),t:!!m[4]}}
const z2=n=>String(n).padStart(2,'0');
const toDate=p=>new Date(Date.UTC(p.y,p.mo-1,p.d,p.h,p.mi,p.s));
const fmtD=(dt,time)=>dt.getUTCFullYear()+'-'+z2(dt.getUTCMonth()+1)+'-'+z2(dt.getUTCDate())+(time?' '+z2(dt.getUTCHours())+':'+z2(dt.getUTCMinutes())+':'+z2(dt.getUTCSeconds()):'');
const PART={year:'y',yy:'y',yyyy:'y',quarter:'q',qq:'q',q:'q',month:'m',mm:'m',m:'m',dayofyear:'dy',dy:'dy',y:'dy',day:'d',dd:'d',d:'d',week:'wk',wk:'wk',ww:'wk',weekday:'dw',dw:'dw',w:'dw',hour:'h',hh:'h',minute:'mi',mi:'mi',n:'mi',second:'s',ss:'s',s:'s'};
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function dpart(part,v){const p=isoParts(v);if(!p)return null;const k=PART[String(part).toLowerCase()];const dt=toDate(p);
  switch(k){case 'y':return p.y;case 'q':return Math.floor((p.mo-1)/3)+1;case 'm':return p.mo;case 'd':return p.d;case 'h':return p.h;case 'mi':return p.mi;case 's':return p.s;
  case 'dy':return Math.round((Date.UTC(p.y,p.mo-1,p.d)-Date.UTC(p.y,0,1))/864e5)+1;case 'dw':return dt.getUTCDay()+1;
  case 'wk':{const j=Date.UTC(p.y,0,1),w1=new Date(j).getUTCDay();return Math.floor((Math.round((Date.UTC(p.y,p.mo-1,p.d)-j)/864e5)+w1)/7)+1}}
  return null}
function ddiff(part,a,b){const p=isoParts(a),q=isoParts(b);if(!p||!q)return null;const k=PART[String(part).toLowerCase()];
  const day=x=>Math.floor(Date.UTC(x.y,x.mo-1,x.d)/864e5);
  switch(k){case 'y':return q.y-p.y;case 'q':return (q.y*4+Math.floor((q.mo-1)/3))-(p.y*4+Math.floor((p.mo-1)/3));case 'm':return (q.y*12+q.mo)-(p.y*12+p.mo);
  case 'd':case 'dy':case 'dw':return day(q)-day(p);case 'wk':return Math.floor((day(q)+4)/7)-Math.floor((day(p)+4)/7);
  case 'h':return Math.floor(toDate(q)/36e5)-Math.floor(toDate(p)/36e5);case 'mi':return Math.floor(toDate(q)/6e4)-Math.floor(toDate(p)/6e4);case 's':return Math.floor(toDate(q)/1e3)-Math.floor(toDate(p)/1e3)}
  return null}
function dadd(part,n,v){const p=isoParts(v);if(!p||n==null)return null;const k=PART[String(part).toLowerCase()];n=Math.trunc(+n);const dt=toDate(p);
  const addM=m=>{const y=p.y,mo=p.mo-1+m;const last=new Date(Date.UTC(y,mo+1,0)).getUTCDate();return new Date(Date.UTC(y,mo,Math.min(p.d,last),p.h,p.mi,p.s))};
  let r;switch(k){case 'y':r=addM(12*n);break;case 'q':r=addM(3*n);break;case 'm':r=addM(n);break;case 'd':case 'dy':case 'dw':r=new Date(+dt+n*864e5);break;case 'wk':r=new Date(+dt+n*7*864e5);break;
  case 'h':r=new Date(+dt+n*36e5);break;case 'mi':r=new Date(+dt+n*6e4);break;case 's':r=new Date(+dt+n*1e3);break;default:return null}
  return fmtD(r,p.t||['h','mi','s'].includes(k))}
function tconv(type,v,style){
  if(v==null)return null;const t=String(type).toLowerCase(),len=(t.match(/\((\d+)\)/)||[])[1];
  if(CHAR_T.test(t)){let s;const p=isoParts(v);
    if(p&&style!=null){const st=+style;const Y=p.y,M=z2(p.mo),D=z2(p.d),yy=String(Y).slice(2);
      s={1:`${M}/${D}/${yy}`,101:`${M}/${D}/${Y}`,3:`${D}/${M}/${yy}`,103:`${D}/${M}/${Y}`,4:`${D}.${M}.${yy}`,104:`${D}.${M}.${Y}`,5:`${D}-${M}-${yy}`,105:`${D}-${M}-${Y}`,102:`${Y}.${M}.${D}`,111:`${Y}/${M}/${D}`,112:`${Y}${M}${D}`,23:`${Y}-${M}-${D}`,120:`${Y}-${M}-${D} ${z2(p.h)}:${z2(p.mi)}:${z2(p.s)}`,121:`${Y}-${M}-${D} ${z2(p.h)}:${z2(p.mi)}:${z2(p.s)}.000`,126:`${Y}-${M}-${D}T${z2(p.h)}:${z2(p.mi)}:${z2(p.s)}`}[st];}
    if(s==null)s=typeof v==='number'?String(Math.round(v*1e6)/1e6):String(v);
    return len?s.slice(0,+len):s}
  if(/^(int|bigint|smallint|tinyint|bit)/.test(t)){const x=+v;return isNaN(x)?null:Math.trunc(x)}
  if(/^(decimal|numeric|money|smallmoney|float|real)/.test(t)){const x=+v;if(isNaN(x))return null;const m=t.match(/,\s*(\d+)/);return m?Math.round(x*10**+m[1])/10**+m[1]:/money/.test(t)?Math.round(x*1e4)/1e4:x}
  if(/^(date|datetime|datetime2|smalldatetime)$/.test(t)&&style!=null&&!isoParts(v)){const x=String(v).trim();let m,Y,M,D;const st=+style;
    if((st===104||st===4)&&(m=x.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/))){D=m[1];M=m[2];Y=m[3]}
    else if((st===103||st===3)&&(m=x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))){D=m[1];M=m[2];Y=m[3]}
    else if((st===101||st===1)&&(m=x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))){M=m[1];D=m[2];Y=m[3]}
    else if((st===105||st===5)&&(m=x.match(/^(\d{1,2})-(\d{1,2})-(\d{2,4})$/))){D=m[1];M=m[2];Y=m[3]}
    else if(st===112&&(m=x.match(/^(\d{4})(\d{2})(\d{2})$/))){Y=m[1];M=m[2];D=m[3]}
    else return null;
    if(String(Y).length===2)Y=+Y<50?2000+ +Y:1900+ +Y;v=Y+'-'+String(M).padStart(2,'0')+'-'+String(D).padStart(2,'0')}
  if(/^date$/.test(t)){const p=isoParts(v);return p?fmtD(toDate(p),false):null}
  if(/^(datetime|datetime2|smalldatetime)/.test(t)){const p=isoParts(v);return p?fmtD(toDate(p),true):null}
  return v}
function fxT(d){
  const F=(n,f,k)=>d.create_function(n,f);
  F('TLEFT',(s,n)=>s==null||n==null?null:String(s).slice(0,Math.max(0,n)));
  F('TRIGHT',(s,n)=>s==null||n==null?null:(n<=0?'':String(s).slice(-n)));
  F('DATEDIFF',(p,a,b)=>ddiff(p,a,b));F('DATEDIFF_BIG',(p,a,b)=>ddiff(p,a,b));
  F('DATEADD',(p,n,v)=>dadd(p,n,v));
  F('DATEPART',(p,v)=>dpart(p,v));
  F('DATENAME',(p,v)=>{const k=PART[String(p).toLowerCase()];if(k==='m'){const x=isoParts(v);return x?MON[x.mo-1]:null}if(k==='dw'){const x=isoParts(v);return x?DOW[toDate(x).getUTCDay()]:null}const r=dpart(p,v);return r==null?null:String(r)});
  F('EOMONTH',v=>{const p=isoParts(v);return p?fmtD(new Date(Date.UTC(p.y,p.mo,0)),false):null});
  F('TCONVERT',(t,v,s)=>tconv(t,v,s));
  F('TDATE',v=>tconv('date',v));F('TDATETIME',v=>tconv('datetime',v));
  F('TINT',v=>tconv('int',v));F('TDEC',(v,s)=>{if(v==null)return null;const x=+v;if(isNaN(x))return null;return s<0?x:Math.round(x*10**s)/10**s});
  F('TSTR',(v,n)=>{if(v==null)return null;const s=typeof v==='number'?String(Math.round(v*1e6)/1e6):String(v);return n>0?s.slice(0,n):s});
  F('DATALENGTH',v=>v==null?null:new TextEncoder().encode(String(v)).length);
  F('REPLICATE',(s,n)=>s==null||n==null?null:String(s).repeat(Math.max(0,n)));
  F('SPACE',n=>n==null?null:' '.repeat(Math.max(0,n)));
  F('REVERSE',s=>s==null?null:[...String(s)].reverse().join(''));
  F('STUFF',(s,a,n,r)=>s==null?null:String(s).slice(0,a-1)+(r??'')+String(s).slice(a-1+n));
  F('TPLUS',(a,b)=>{
    if(a==null||b==null)return null;
    const num=x=>{if(typeof x==='string'&&x.trim()&&!/^[+-]?\d+(\.\d+)?$/.test(x.trim()))throw 'Msg 245. Nie można przekształcić tekstu na liczbę.';return Number(x)};
    return num(a)+num(b);
  });
  F('TDIVISOR',v=>{if(v!=null&&Number(v)===0)throw 'Msg 8134. Dzielenie przez zero.';return v});
  F('IIF',(c,a,b)=>c?a:b);F('TISNULL',(a,b)=>a==null?b:a);
  F('CEILING',x=>x==null?null:Math.ceil(x));F('FLOOR',x=>x==null?null:Math.floor(x));
  F('POWER',(a,b)=>a==null||b==null?null:Math.pow(a,b));F('SQUARE',x=>x==null?null:x*x);F('SQRT',x=>x==null?null:Math.sqrt(x));
  F('PI',()=>Math.PI);F('RAND',()=>Math.random());F('SIGN',x=>x==null?null:Math.sign(x));
  F('SYSDATETIME',()=>fmtD(new Date(),true));F('GETUTCDATE',()=>fmtD(new Date(),true));
  F('QUOTENAME',s=>s==null?null:'['+s+']');
  F('NEWID',()=>crypto.randomUUID?crypto.randomUUID():String(Math.random()));
  return d;
}

// typy kolumn bazy -> TT (do rozpoznawania konkatenacji tekstu przez +)
function typesOf(d){
  const m={},ints={},tc={};
  try{const t=d.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view')");
    for(const [n] of (t[0]?t[0].values:[])){const c=d.exec('PRAGMA table_info("'+n+'")');for(const x of (c[0]?c[0].values:[])){const nm=String(x[1]).toLowerCase(),ty=String(x[2]||'');
      const k=/char|text|clob|string/i.test(ty)?'text':/int|real|num|dec|money|float|double|bit/i.test(ty)?'num':'?';
      m[nm]=m[nm]===undefined?k:(m[nm]===k?k:'?');
      if(/int|bit/i.test(ty)&&!/point/i.test(ty)){if(ints[nm]!==false)ints[nm]=true}else ints[nm]=false;
      (tc[String(n).toLowerCase()]=tc[String(n).toLowerCase()]||[]).push(x[1])}}}catch(e){}
  TI=new Set(Object.keys(ints).filter(k=>ints[k]));TCOLS=tc;
  return m;
}
