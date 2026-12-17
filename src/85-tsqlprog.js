// ===== Interpreter programów T-SQL: DECLARE, SET, PRINT, IF/ELSE, WHILE, BEGIN…END, TRY/CATCH,
// CREATE PROCEDURE / EXEC (parametry, OUTPUT, wartości domyślne), RETURN, THROW/RAISERROR, transakcje z @@TRANCOUNT.
const PBRK=new Set(['GRANT','DENY','REVOKE','REVERT','DECLARE','SET','PRINT','IF','WHILE','BEGIN','END','ELSE','EXEC','EXECUTE','RETURN','BREAK','CONTINUE','SELECT','INSERT','UPDATE','DELETE','CREATE','DROP','ALTER','THROW','RAISERROR','WITH','COMMIT','ROLLBACK','SAVE','TRUNCATE','GO']);
function isProgram(q){
  if(/^\s*create\s+(or\s+alter\s+)?function\b/i.test(q))return false;
  if(/^\s*create\s+(or\s+alter\s+)?trigger\b/i.test(q)&&!/^\s*create\s+(or\s+alter\s+)?trigger\b[\s\S]*;\s*\S[\s\S]*\b(go)\b/i.test(q))return false;
  const T=lex(q).filter(x=>x.t!=='ws');if(!T.length)return false;
  if(T.some(x=>x.t==='var'))return true;
  if(T.some(x=>isKw(x,'DECLARE','PRINT','EXEC','EXECUTE','WHILE','RAISERROR','THROW')))return true;
  const f=up(T[0]);
  if(f==='IF')return true;
  if(T.some(x=>isKw(x,'GRANT','DENY','REVOKE','REVERT')))return true;
  if((f==='CREATE'||f==='ALTER'||f==='DROP')&&isKw(T[1],'ROLE','USER','LOGIN'))return true;
  if(f==='BEGIN'&&!isKw(T[1],'TRAN','TRANSACTION','DEFERRED','IMMEDIATE','EXCLUSIVE')&&T[1]&&T[1].t!==';')return true;
  if((f==='CREATE'||f==='ALTER'||f==='DROP')&&T.slice(1,4).some(x=>isKw(x,'PROC','PROCEDURE')))return true;
  return false;
}
class PErr extends Error{}
const cpush=(c,t)=>{c.out.push(t);c.log.push({p:t})};
const spush=(c,r)=>{if(!r)return;c.sets.push(r);c.log.push({r})};
class PFlow{constructor(k,v){this.k=k;this.v=v}}
function progRun(d,src,ctx){
  ctx=ctx||{};ctx.out=ctx.out||[];ctx.sets=ctx.sets||[];ctx.log=ctx.log||[];ctx.steps=ctx.steps||0;ctx.depth=ctx.depth||0;
  d.__procs=d.__procs||new Map();d.__tc=d.__tc||0;
  if(!d.__errfn){d.__errfn=1;d.create_function('ERROR_MESSAGE',()=>d.__lastErr??null);d.create_function('ERROR_NUMBER',()=>d.__lastErr!=null?50000:null);d.create_function('ERROR_SEVERITY',()=>d.__lastErr!=null?16:null);d.create_function('ERROR_LINE',()=>d.__lastErr!=null?1:null)}
  const batches=src.split(/^\s*GO\s*;?\s*$/im);
  const vars=ctx.vars||new Map();ctx.vars=vars;
  for(const b of batches){if(!b.trim())continue;
    const T=lex(b);const prog=parseProg(T);
    try{execBlock(d,prog,vars,ctx)}catch(e){if(e instanceof PFlow){if(e.k==='return')continue;continue}throw e}
  }
  return ctx;
}
// ---------- parser ----------
function parseProg(T){
  let i=0;
  const sig=()=>{while(i<T.length&&(T[i].t==='ws'||T[i].t===';'))i++;return T[i]};
  const at=(k,...w)=>isKw(T[k],...w);
  const nextSig=k=>nx(T,k);
  function exprEnd(k,comma){ // zwraca indeks pierwszego tokenu PO wyrażeniu
    let d=0,cs=0;
    for(;k<T.length;k++){const x=T[k];
      if(x.t==='(')d++;else if(x.t===')'){if(!d)return k;d--}
      else if(!d){
        if(x.t===';')return k;if(comma&&x.t===',')return k;
        if(isKw(x,'CASE'))cs++;
        else if(isKw(x,'END')&&cs){cs--;continue}
        else if(isKw(x,'ELSE')&&cs)continue;
        else if(x.t==='id'&&PBRK.has(up(x))&&!(cs&&isKw(x,'ELSE','END')))return k;
      }}
    return k;
  }
  function sqlEnd(k){ // koniec instrukcji SQL zaczynającej się w k
    const first=up(T[k]);let d=0,cs=0,seenSel=first==='SELECT',seenMain=false,prev=null;
    for(let m=nextSig(k);m<T.length;m=nextSig(m)){const x=T[m];if(!x)return T.length;
      if(x.t==='(')d++;else if(x.t===')')d--;
      else if(!d){
        if(x.t===';')return m;
        if(isKw(x,'CASE'))cs++;else if(isKw(x,'END')&&cs){cs--;prev=x;continue}else if(isKw(x,'ELSE')&&cs){prev=x;continue}
        if(x.t==='id'&&PBRK.has(up(x))){
          const u=up(x);
          if(u==='SELECT'){
            if(prev&&isKw(prev,'UNION','ALL','EXCEPT','INTERSECT')){prev=x;continue}
            if(first==='INSERT'&&!seenSel){seenSel=true;prev=x;continue}
            if(first==='WITH'&&!seenMain){seenMain=true;prev=x;continue}
            if(first==='CREATE'||first==='ALTER'){prev=x;continue} // CREATE VIEW … AS SELECT
          }
          if(u==='WITH'){if(isKw(T[nextSig(m)],'TIES','ROLLUP','CUBE')){prev=x;continue}if(first!=='INSERT')return m}
          if(u==='SET'&&first==='UPDATE'){prev=x;continue}
          if(u==='INSERT'||u==='UPDATE'||u==='DELETE'||u==='SELECT'||u==='WITH'){if(first==='CREATE'&&/TRIGGER/i.test(S(T.slice(k,m)))){prev=x;continue}}
          if((u==='BEGIN'||u==='END')&&first==='CREATE'&&/TRIGGER/i.test(S(T.slice(k,m)))){prev=x;continue}
          if((u==='UPDATE'||u==='DELETE')&&prev&&isKw(prev,'ON')){prev=x;continue}
          return m;
        }
      }
      prev=x;
    }
    return T.length;
  }
  function stmt(){
    const x=sig();if(!x)return null;const u=up(x),s0=i;
    if(u==='DECLARE'){i=nextSig(i);const decl=[];
      while(true){const v=sig();if(!v||v.t!=='var')throw new PErr('DECLARE: oczekiwano nazwy zmiennej @…');i=nextSig(i);if(at(i,'AS'))i=nextSig(i);
        let ts=i;if(at(i,'TABLE'))throw new PErr('Zmienne tabelaryczne (DECLARE @t TABLE) nie są tu obsługiwane — użyj zwykłej tabeli.');
        i=nextSig(i);if(T[i]&&T[i].t==='('){i=close(T,i);i=nextSig(i)}
        const type=S(T.slice(ts,i)).trim();let init=null;
        if(T[i]&&T[i].t==='op'&&T[i].v==='='){const e=exprEnd(nextSig(i),true);init=S(T.slice(nextSig(i),e));i=e}
        decl.push({n:v.v.toLowerCase(),type,init});const c=sig();if(c&&c.t===','){i++;continue}break}
      return {k:'decl',decl};}
    if(u==='SET'){const v=T[nextSig(i)];
      if(v&&v.t==='var'){i=nextSig(nextSig(i));let op=T[i].v;if(T[i].t==='op'&&['+','-','*','/'].includes(op)&&T[i+1]&&T[i+1].v==='='){i++}else op='';
        if(!(T[i]&&T[i].v==='='))throw new PErr('SET: oczekiwano znaku =');const e=exprEnd(nextSig(i),false);const ex=S(T.slice(nextSig(i),e));i=e;return {k:'set',n:v.v.toLowerCase(),op,ex}}
      // SET NOCOUNT ON itp.
      i=nextSig(nextSig(i));if(at(i,'ON','OFF'))i=nextSig(i);return {k:'nop'};}
    if(u==='PRINT'){const e=exprEnd(nextSig(i),false);const ex=S(T.slice(nextSig(i),e));i=e;return {k:'print',ex}}
    if(u==='IF'){const st=nextSig(i);const e=exprEnd(st,false);const c=S(T.slice(st,e));i=e;const th=stmt();let el=null;if(sig()&&at(i,'ELSE')){i=nextSig(i);el=stmt()}return {k:'if',c,th,el}}
    if(u==='WHILE'){const st=nextSig(i);const e=exprEnd(st,false);const c=S(T.slice(st,e));i=e;const body=stmt();return {k:'while',c,body}}
    if(u==='BEGIN'){const n=nextSig(i);
      if(at(n,'TRY')){i=nextSig(n);const tb=block(['END']);i=nextSig(i);if(!at(i,'TRY'))throw new PErr('Oczekiwano END TRY');i=nextSig(i);sig();if(!at(i,'BEGIN')||!at(nextSig(i),'CATCH'))throw new PErr('Po END TRY musi być BEGIN CATCH');i=nextSig(nextSig(i));const cb=block(['END']);i=nextSig(i);if(!at(i,'CATCH'))throw new PErr('Oczekiwano END CATCH');i=nextSig(i);return {k:'try',tb,cb}}
      if(at(n,'TRAN','TRANSACTION')){i=nextSig(n);if(T[i]&&T[i].t==='id'&&!PBRK.has(up(T[i])))i=nextSig(i);return {k:'tran',op:'begin'}}
      i=n;const b=block(['END']);if(!at(i,'END'))throw new PErr('Brakuje END do BEGIN');i=nextSig(i);return {k:'block',b}}
    if(u==='COMMIT'||u==='ROLLBACK'){let n=nextSig(i);let name=null;if(at(n,'TRAN','TRANSACTION','WORK')){n=nextSig(n);if(T[n]&&(T[n].t==='id'&&!PBRK.has(up(T[n]))||T[n].t==='var')){name=T[n].v;n=nextSig(n)}}i=n;return {k:'tran',op:u.toLowerCase(),name}}
    if((u==='EXEC'||u==='EXECUTE')&&at(nextSig(i),'AS')){let n=nextSig(nextSig(i));n=nextSig(n);if(T[n]&&T[n].v==='=')n=nextSig(n);const nm=T[n]?String(T[n].v).replace(/^'|'$/g,''):'';i=nextSig(n);return {k:'execas',nm:nm.toLowerCase()}}
    if(u==='REVERT'){i=nextSig(i);return {k:'revert'}}
    if(u==='GRANT'||u==='DENY'||u==='REVOKE'){let e=nextSig(i);while(e<T.length&&T[e].t!==';'&&!isKw(T[e],'GRANT','DENY','REVOKE','REVERT','CREATE','ALTER','DROP','BEGIN','PRINT','DECLARE','IF','WHILE','GO'))e=nextSig(e);const txt=S(T.slice(i,e)).trim().replace(/;$/,'');i=e;
      const m=txt.match(/^(GRANT|DENY|REVOKE)\s+([\w\s,]+?)(?:\s+ON\s+(?:OBJECT::)?([^\s]+(?:\s+[^\s]+)?))?\s+(?:TO|FROM)\s+([\w\s,\[\]]+?)(?:\s+WITH\s+GRANT\s+OPTION|\s+CASCADE)?$/i);
      if(!m)throw new PErr('Nie rozumiem polecenia '+u+'. Wzór: '+u+' SELECT, INSERT ON tabela '+(u==='REVOKE'?'FROM':'TO')+' rola_lub_uzytkownik');
      const clean=x=>x.replace(/^dbo\./i,'').replace(/[\[\]"]/g,'').trim().toLowerCase();
      return {k:'perm',op:u.toLowerCase(),perms:m[2].split(',').map(x=>x.trim().toLowerCase().replace(/\s+/g,' ')).filter(Boolean),obj:m[3]?clean(m[3]):'*',who:m[4].split(',').map(clean).filter(Boolean)}}
    if((u==='CREATE'||u==='ALTER'||u==='DROP')&&at(nextSig(i),'ROLE','USER','LOGIN')){const e=sqlEnd(i);const txt=S(T.slice(i,e)).trim().replace(/;$/,'');i=e;return {k:'dclp',txt}}
    if(u==='SAVE'){let n=nextSig(nextSig(i));const name=T[n].v;i=nextSig(n);return {k:'tran',op:'save',name}}
    if(u==='BREAK'){i=nextSig(i);return {k:'break'}}
    if(u==='CONTINUE'){i=nextSig(i);return {k:'continue'}}
    if(u==='RETURN'){const n=nextSig(i);if(T[n]&&!(T[n].t==='id'&&PBRK.has(up(T[n])))&&T[n].t!==';'){const e=exprEnd(n,false);const ex=S(T.slice(n,e));i=e;return {k:'return',ex}}i=n;return {k:'return'}}
    if(u==='THROW'){const n=nextSig(i);const e=exprEnd(n,false);const parts=splitArgs(S(T.slice(n,e)));i=e;return {k:'throw',msg:parts[1]||"'błąd'"}}
    if(u==='RAISERROR'){const n=nextSig(i);const e=close(T,n);const parts=splitArgs(S(T.slice(n+1,e)));i=nextSig(e);if(at(i,'WITH'))i=nextSig(nextSig(i));return {k:'throw',msg:parts[0]}}
    if(u==='EXEC'||u==='EXECUTE'){i=nextSig(i);let rc=null;if(T[i].t==='var'&&T[nextSig(i)]&&T[nextSig(i)].v==='='){rc=T[i].v.toLowerCase();i=nextSig(nextSig(i))}
      if(T[i].t==='('){const e=close(T,i);const ex=S(T.slice(i+1,e));i=nextSig(e);return {k:'execsql',ex}}
      let nm='';while(T[i]&&(T[i].t==='id'||T[i].t==='.')){nm+=T[i].v;i++}nm=nm.replace(/^dbo\./i,'').replace(/[\[\]]/g,'');
      const e=exprEnd(i,false);const args=splitArgs(S(T.slice(i,e))).map(a=>{let m=a.match(/^\s*(@\w+)\s*=\s*([\s\S]+)$/);let name=null,ex=a;if(m){name=m[1].toLowerCase();ex=m[2]}let out=false;const mo=ex.match(/^([\s\S]+?)\s+(OUTPUT|OUT)\s*$/i);if(mo){ex=mo[1];out=true}return {name,ex:ex.trim(),out}}).filter(a=>a.ex);i=e;return {k:'exec',nm:nm.toLowerCase(),args,rc}}
    if((u==='CREATE'||u==='ALTER')&&T.slice(nextSig(i),nextSig(i)+6).some(y=>isKw(y,'PROC','PROCEDURE'))){
      let n=nextSig(i);if(at(n,'OR'))n=nextSig(nextSig(n));n=nextSig(n);let nm='';while(T[n]&&(T[n].t==='id'||T[n].t==='.')){nm+=T[n].v;n++}nm=nm.replace(/^dbo\./i,'').replace(/[\[\]]/g,'').toLowerCase();
      let ps=[];let k=nextSig(n-1);let paren=false;if(T[k]&&T[k].t==='('){paren=true;k=nextSig(k)}
      let as=k;{let dd=0;for(;as<T.length;as++){if(T[as].t==='(')dd++;else if(T[as].t===')')dd--;else if(!dd&&isKw(T[as],'AS'))break}}
      let pstr=S(T.slice(k,as)).trim();if(paren)pstr=pstr.replace(/\)\s*$/,'');
      ps=splitArgs(pstr).filter(x=>x.trim()).map(p=>{const m=p.trim().match(/^(@\w+)\s+(?:AS\s+)?([\w]+(?:\s*\([^)]*\))?)\s*(?:=\s*([^\s]+(?:\s[^\s]+)*?))?\s*(OUTPUT|OUT|READONLY)?\s*$/i);if(!m)throw new PErr('Nie rozumiem parametru: '+p);return {n:m[1].toLowerCase(),type:m[2],def:m[3]??null,out:!!m[4]&&!/readonly/i.test(m[4])}});
      const body=S(T.slice(as+1));i=T.length;return {k:'proc',nm,disp:S(T.slice(nextSig(i),n)).trim().split(/\s+/).pop(),ps,body,src:S(T.slice(s0))}}
    if(u==='DROP'&&T.slice(nextSig(i),nextSig(i)+3).some(y=>isKw(y,'PROC','PROCEDURE'))){let n=nextSig(nextSig(i));let ifx=false;if(at(n,'IF')){ifx=true;n=nextSig(nextSig(n))}let nm='';while(T[n]&&(T[n].t==='id'||T[n].t==='.')){nm+=T[n].v;n++}i=n;return {k:'dropproc',nm:nm.replace(/^dbo\./i,'').replace(/[\[\]]/g,'').toLowerCase(),ifx}}
    // SELECT @a = …  (przypisanie)
    if(u==='SELECT'){let n=nextSig(i);if(T[n]&&T[n].t==='var'&&T[nextSig(n)]&&T[nextSig(n)].v==='='){const e=sqlEnd(i);const txt=S(T.slice(i,e));i=e;return {k:'selassign',txt}}}
    if(u==='END'||u==='ELSE')throw new PErr('Nadmiarowe '+u+' — sprawdź pary BEGIN … END i IF … ELSE.');
    if(x.t==='id'){const e=sqlEnd(i);const txt=S(T.slice(i,e));i=e;return {k:'sql',txt}}
    throw new PErr('Nie rozumiem: '+S(T.slice(i,i+6)).trim());
  }
  function block(stops){const out=[];while(true){const x=sig();if(!x)break;if(stops&&isKw(x,...stops))break;const s=stmt();if(s)out.push(s)}return out}
  return block(null);
}
function splitArgs(s){const T=lex(s);const o=[];let d=0,c='';for(const x of T){if(x.t==='(')d++;else if(x.t===')')d--;if(!d&&x.t===','){o.push(c.trim());c=''}else c+=x.v}if(c.trim())o.push(c.trim());return o}
// ---------- wykonanie ----------
const kindOfType=t=>CHAR_T.test(t||'')?'text':/int|dec|num|money|float|real|bit/i.test(t||'')?'num':/date|time/i.test(t||'')?'text':'?';
function coerce(v,type){if(v==null||!type)return v;const t=type.toLowerCase();
  if(/^(int|bigint|smallint|tinyint)/.test(t)){const x=+v;return isNaN(x)?(()=>{throw new PErr(`Nie można zamienić '${v}' na ${type}`)})():Math.trunc(x)}
  if(/^bit/.test(t))return +v?1:0;
  if(/^(decimal|numeric)/.test(t)){const m=t.match(/,\s*(\d+)/);const x=+v;if(isNaN(x))throw new PErr(`Nie można zamienić '${v}' na ${type}`);return m?Math.round(x*10**+m[1])/10**+m[1]:Math.round(x)}
  if(/^(money|smallmoney)/.test(t)){const x=+v;return Math.round(x*1e4)/1e4}
  if(/^(float|real)/.test(t))return +v;
  if(CHAR_T.test(t)){const s=typeof v==='number'?String(Math.round(v*1e6)/1e6):String(v);const m=t.match(/\((\d+)\)/);return m?s.slice(0,+m[1]):(/^n?(var)?char$/.test(t)&&!/var/.test(t)?s.slice(0,1):s.slice(0,30))}
  if(/^date$/.test(t))return tconv('date',v);if(/^(datetime|datetime2|smalldatetime)/.test(t))return tconv('datetime',v);
  return v}
function bindSql(sql,vars,d){
  // @@ROWCOUNT itp. -> zmienne pomocnicze; nazwy zmiennych małymi literami
  const T=lex(sql);const ps={};
  for(const x of T){if(x.t==='var'){let n=x.v.toLowerCase();if(n.startsWith('@@')){const sys=n.slice(2);n='@__'+sys;ps[n]=sys==='rowcount'?(d.__rc??0):sys==='trancount'?(d.__tc||0):sys==='identity'?(d.__id??null):sys==='error'?(d.__lastErr?50000:0):sys==='fetch_status'?-1:null}
    else{if(!vars.has(n))throw new PErr('Zmienna '+x.v+' nie została zadeklarowana (DECLARE '+x.v+' typ).');const o=vars.get(n);const v=o.v;ps[n]=v===undefined?null:v;
      if(/^(decimal|numeric|money|smallmoney|float|real)/i.test(o.type||'')){x.v='CAST('+n+' AS REAL)';continue}}
    x.v=n}}
  return {sql:S(T),ps};
}
function runSql(d,sql,vars){ // wykonuje 1+ instrukcji z parametrami, zwraca ostatni wynik
  dclGuard(d,sql);
  TT=Object.assign(typesOf(d),Object.fromEntries([...vars].map(([k,v])=>[k,kindOfType(v.type)])));
  const t=tsql(sql,d);const w=TWARN.slice();
  const {sql:s2,ps}=bindSql(t,vars,d);
  let last=null;let rem=s2;let rc=0;
  while(rem&&rem.trim()){
    const st=d.prepare(rem);
    try{st.bind(ps);const cols=st.getColumnNames();const rows=[];while(st.step())rows.push(st.get());
      if(cols.length){last={columns:cols,values:rows};rc=rows.length}else rc=d.getRowsModified();}
    finally{st.free()}
    break;
  }
  d.__rc=rc;return {last,w};
}
function evalX(d,ex,vars){const r=runSql(d,'SELECT ('+ex+')',vars).last;return r&&r.values.length?r.values[0][0]:null}
function truthy(d,c,vars){const r=runSql(d,'SELECT CASE WHEN '+c+' THEN 1 ELSE 0 END',vars).last;return !!(r&&r.values.length&&r.values[0][0])}
function execBlock(d,list,vars,ctx){for(const s of list)execStmt(d,s,vars,ctx)}
function execStmt(d,s,vars,ctx){
  if(++ctx.steps>20000)throw new PErr('Przekroczono limit 20 000 kroków — czy pętla WHILE ma warunek końca?');
  switch(s.k){
    case 'nop':return;
    case 'dclp':{const D=dclOf(d);let m;const t=s.txt;
      if(m=t.match(/^CREATE\s+(ROLE|USER|LOGIN)\s+\[?(\w+)\]?/i)){const n=m[2].toLowerCase();if(D.p[n]&&m[1].toUpperCase()!=='LOGIN')throw new PErr((m[1].toUpperCase()==='ROLE'?'Rola ':'Użytkownik ')+n+' już istnieje.');if(m[1].toUpperCase()==='LOGIN'){D.logins[n]=1;cpush(ctx,'Utworzono login '+n+' (dostęp do serwera).');return}D.p[n]={t:m[1].toLowerCase(),members:[]};cpush(ctx,'Utworzono '+(m[1].toUpperCase()==='ROLE'?'rolę ':'użytkownika ')+n+'.');return}
      if(m=t.match(/^ALTER\s+ROLE\s+\[?(\w+)\]?\s+(ADD|DROP)\s+MEMBER\s+\[?(\w+)\]?/i)){const r=m[1].toLowerCase(),uu=m[3].toLowerCase();if(!D.p[r]||D.p[r].t!=='role')throw new PErr('Nie ma roli '+r+'.');if(!D.p[uu])throw new PErr('Nie ma użytkownika '+uu+'.');const mm=D.p[r].members;if(m[2].toUpperCase()==='ADD'){if(!mm.includes(uu))mm.push(uu);cpush(ctx,uu+' należy teraz do roli '+r+'.')}else{D.p[r].members=mm.filter(x=>x!==uu);cpush(ctx,uu+' usunięty z roli '+r+'.')}return}
      if(m=t.match(/^DROP\s+(ROLE|USER|LOGIN)\s+(?:IF\s+EXISTS\s+)?\[?(\w+)\]?/i)){const n=m[2].toLowerCase();if(m[1].toUpperCase()==='LOGIN'){delete D.logins[n];return}if(!D.p[n])throw new PErr('Nie ma '+n+'.');delete D.p[n];for(const x of Object.values(D.p))x.members=x.members.filter(y=>y!==n);D.acl=D.acl.filter(a=>a.p!==n);if(d.__user===n)d.__user=null;cpush(ctx,'Usunięto '+n+' razem z jego uprawnieniami.');return}
      throw new PErr('Nie rozumiem: '+t)}
    case 'perm':{const D=dclOf(d);
      for(const w of s.who)if(!D.p[w])throw new PErr('Nie ma użytkownika ani roli '+w+'. Najpierw CREATE USER / CREATE ROLE.');
      if(s.obj!=='*'&&!objExists(d,s.obj))throw new PErr('Nie ma obiektu '+s.obj+'.');
      for(const pm0 of s.perms){const pm=pm0==='all privileges'?'all':pm0;for(const w of s.who){
        D.acl=D.acl.filter(a=>!(a.p===w&&a.perm===pm&&a.obj===s.obj));
        if(s.op!=='revoke')D.acl.push({k:s.op,p:w,perm:pm,obj:s.obj})}}
      cpush(ctx,(s.op==='grant'?'Nadano':s.op==='deny'?'Zabroniono':'Odwołano')+': '+s.perms.join(', ').toUpperCase()+(s.obj!=='*'?' na '+s.obj:'')+' → '+s.who.join(', ')+'.');return}
    case 'execas':{const D=dclOf(d);if(!D.p[s.nm]||D.p[s.nm].t!=='user')throw new PErr('Nie ma użytkownika '+s.nm+'.');d.__user=s.nm;cpush(ctx,'Działasz teraz jako użytkownik '+s.nm+' (REVERT przywraca dbo).');return}
    case 'revert':{d.__user=null;cpush(ctx,'Przywrócono kontekst dbo.');return}
    case 'decl':for(const x of s.decl){const v=x.init!=null?coerce(evalX(d,x.init,vars),x.type):null;vars.set(x.n,{v,type:x.type})}return;
    case 'set':{if(!vars.has(s.n))throw new PErr('Zmienna '+s.n+' nie została zadeklarowana.');let v=evalX(d,s.op?`${s.n} ${s.op} (${s.ex})`:s.ex,vars);const o=vars.get(s.n);o.v=coerce(v,o.type);return}
    case 'print':{const v=evalX(d,s.ex,vars);cpush(ctx,v==null?'':typeof v==='number'?String(Math.round(v*1e6)/1e6):String(v));return}
    case 'if':if(truthy(d,s.c,vars))execStmt(d,s.th,vars,ctx);else if(s.el)execStmt(d,s.el,vars,ctx);return;
    case 'while':while(truthy(d,s.c,vars)){if(++ctx.steps>20000)throw new PErr('Przekroczono limit 20 000 kroków — czy pętla WHILE ma warunek końca?');try{execStmt(d,s.body,vars,ctx)}catch(e){if(e instanceof PFlow&&e.k==='break')break;if(e instanceof PFlow&&e.k==='continue')continue;throw e}}return;
    case 'block':return execBlock(d,s.b,vars,ctx);
    case 'break':throw new PFlow('break');case 'continue':throw new PFlow('continue');
    case 'return':throw new PFlow('return',s.ex!=null?evalX(d,s.ex,vars):0);
    case 'throw':throw new PErr(String(evalX(d,s.msg,vars)));
    case 'try':try{execBlock(d,s.tb,vars,ctx)}catch(e){if(e instanceof PFlow)throw e;d.__lastErr=e.message;execBlock(d,s.cb,vars,ctx);d.__lastErr=null}return;
    case 'tran':{const op=s.op;
      if(op==='begin'){if(!d.__tc)d.run('BEGIN');d.__tc=(d.__tc||0)+1;return}
      if(op==='commit'){if(!d.__tc)throw new PErr('COMMIT bez BEGIN TRANSACTION.');d.__tc--;if(!d.__tc)d.run('COMMIT');return}
      if(op==='rollback'){if(s.name&&d.__sp&&d.__sp.includes(s.name.toLowerCase())){d.run('ROLLBACK TO '+s.name);return}if(!d.__tc)throw new PErr('ROLLBACK bez BEGIN TRANSACTION.');d.run('ROLLBACK');d.__tc=0;d.__sp=[];return}
      if(op==='save'){if(!d.__tc)throw new PErr('SAVE TRANSACTION wymaga otwartej transakcji.');d.run('SAVEPOINT '+s.name);(d.__sp=d.__sp||[]).push(s.name.toLowerCase());return}
      return}
    case 'proc':{if(d.__procs.has(s.nm)&&!/^\s*(create\s+or\s+alter|alter)/i.test(s.src))throw new PErr(`Procedura ${s.nm} już istnieje. Użyj CREATE OR ALTER PROCEDURE albo DROP PROCEDURE ${s.nm}.`);d.__procs.set(s.nm,s);cpush(ctx,'Utworzono procedurę '+(s.disp||s.nm)+'.');return}
    case 'dropproc':{if(!d.__procs.has(s.nm)){if(s.ifx)return;throw new PErr('Nie ma procedury '+s.nm+'.')}d.__procs.delete(s.nm);cpush(ctx,'Usunięto procedurę '+s.nm+'.');return}
    case 'execsql':{const v=evalX(d,s.ex,vars);const r=progRun(d,String(v),{out:ctx.out,sets:ctx.sets,log:ctx.log,steps:ctx.steps,depth:ctx.depth+1});return}
    case 'exec':{
      if(s.nm==='sp_help'||s.nm==='sp_columns'){const t=String(evalX(d,s.args[0].ex,vars));const c=d.exec('PRAGMA table_info("'+t.replace(/"/g,'')+'")')[0];if(!c)throw new PErr('Nie ma obiektu '+t);spush(ctx,{columns:['Column_name','Type','Nullable','PK'],values:c.values.map(x=>[x[1],x[2],x[3]?'no':'yes',x[5]?'tak':''])});return}
      if(s.nm==='sp_helptext'){const t=String(evalX(d,s.args[0].ex,vars)).toLowerCase();const p=d.__procs.get(t);if(p){cpush(ctx,p.src.trim());return}const v=d.exec("SELECT sql FROM sqlite_master WHERE lower(name)='"+t.replace(/'/g,"''")+"'")[0];if(!v)throw new PErr('Nie ma obiektu '+t);cpush(ctx,v.values[0][0]);return}
      if(s.nm==='sp_tables'){spush(ctx,d.exec("SELECT name AS TABLE_NAME, type AS TABLE_TYPE FROM sqlite_master WHERE type IN ('table','view') ORDER BY name")[0]);return}
      if(s.nm==='sp_addrolemember'){const a=s.args.map(x=>String(evalX(d,x.ex,vars)));return execStmt(d,{k:'dclp',txt:'ALTER ROLE '+a[0]+' ADD MEMBER '+a[1]},vars,ctx)}
      const p=d.__procs.get(s.nm);if(!p)throw new PErr('Nie ma procedury '+s.nm+'. Najpierw CREATE PROCEDURE '+s.nm+' … AS …');
      if(d.__user&&!d.__own&&!hasPerm(d,d.__user,'execute',s.nm))throw new PErr(`Odmowa uprawnienia EXECUTE do procedury '${s.nm}' dla użytkownika '${d.__user}'. (SQL Server: The EXECUTE permission was denied on the object '${s.nm}'.)`);
      if(ctx.depth>20)throw new PErr('Za głęboka rekurencja procedur.');
      const pv2=new Map();const outs=[];
      p.ps.forEach((pp,k)=>{const a=s.args.find(x=>x.name===pp.n)||(s.args[k]&&!s.args[k].name?s.args[k]:null);
        let v;if(a){v=coerce(evalX(d,a.ex,vars),pp.type);if(a.out&&pp.out&&/^@\w+$/.test(a.ex))outs.push([pp.n,a.ex.toLowerCase()])}else if(pp.def!=null)v=coerce(evalX(d,pp.def,vars),pp.type);else if(pp.out)v=null;else throw new PErr(`Procedura ${p.nm} wymaga parametru ${pp.n}, którego nie podano.`);
        pv2.set(pp.n,{v,type:pp.type})});
      const extra=s.args.filter(a=>a.name&&!p.ps.some(pp=>pp.n===a.name));if(extra.length)throw new PErr(`Procedura ${p.nm} nie ma parametru ${extra[0].name}.`);
      let ret=0;const sub={out:ctx.out,sets:ctx.sets,log:ctx.log,steps:ctx.steps,depth:ctx.depth+1,vars:pv2};
      d.__own=(d.__own||0)+1;try{execBlock(d,parseProg(lex(p.body)),pv2,sub)}catch(e){if(e instanceof PFlow&&e.k==='return')ret=e.v??0;else throw e}finally{d.__own--}
      ctx.steps=sub.steps;
      for(const [pn,vn] of outs){if(!vars.has(vn))throw new PErr('Zmienna '+vn+' nie została zadeklarowana.');const o=vars.get(vn);o.v=coerce(pv2.get(pn).v,o.type)}
      if(s.rc){if(!vars.has(s.rc))throw new PErr('Zmienna '+s.rc+' nie została zadeklarowana.');vars.get(s.rc).v=ret}
      return}
    case 'selassign':{ // SELECT @a = expr, @b = expr FROM …
      const T=lex(s.txt);let k=nx(T,0);const asg=[];let st=k;let dd=0,from=T.length;
      for(let m=k;m<T.length;m++){if(T[m].t==='(')dd++;else if(T[m].t===')')dd--;else if(!dd&&isKw(T[m],'FROM','WHERE','GROUP','ORDER','HAVING')){from=m;break}}
      const items=splitArgs(S(T.slice(k,from)));const exprs=[];
      for(const it of items){const m=it.match(/^(@\w+)\s*=\s*([\s\S]+)$/);if(!m)throw new PErr('W SELECT z przypisaniem każda kolumna musi mieć postać @zmienna = wyrażenie.');asg.push(m[1].toLowerCase());exprs.push(m[2])}
      const q='SELECT '+exprs.join(', ')+' '+S(T.slice(from));
      const r=runSql(d,q,vars).last;
      if(r&&r.values.length){const row=r.values[r.values.length-1];asg.forEach((n,ix)=>{if(!vars.has(n))throw new PErr('Zmienna '+n+' nie została zadeklarowana.');const o=vars.get(n);o.v=coerce(row[ix],o.type)})}
      return}
    case 'sql':{
      const txt=s.txt.trim();if(!txt)return;
      
      const {last,w}=runSql(d,txt,vars);
      if(/^\s*insert\b/i.test(txt)){try{d.__id=d.exec('SELECT last_insert_rowid()')[0].values[0][0]}catch(e){}}
      ctx.warn=(ctx.warn||[]).concat(w);
      if(last)spush(ctx,last);
      else if(/^\s*(insert|update|delete)\b/i.test(txt))cpush(ctx,'('+plural(d.__rc)+' zmienionych)');
      return}
  }
}

// ---------- uprawnienia (DCL) ----------
function dclOf(d){return d.__dcl||(d.__dcl={p:{dbo:{t:'user',members:[]},public:{t:'role',members:[]}},acl:[],logins:{}})}
function objExists(d,o){if(d.__procs&&d.__procs.has(o))return true;return one(d,"SELECT COUNT(*) FROM sqlite_master WHERE type IN ('table','view') AND lower(name)='"+o.replace(/'/g,"''")+"'")>0}
function hasPerm(d,user,op,obj){const D=dclOf(d);const ps=new Set([user,'public']);for(const [n,x] of Object.entries(D.p))if(x.t==='role'&&x.members.includes(user))ps.add(n);
  const m=a=>ps.has(a.p)&&(a.perm===op||a.perm==='all'||a.perm==='control')&&(a.obj===obj||a.obj==='*');
  if(D.acl.some(a=>a.k==='deny'&&m(a)))return false;return D.acl.some(a=>a.k==='grant'&&m(a))}
function dclGuard(d,sql){
  const u=d.__user;if(!u||u==='dbo'||d.__own)return;
  const T=lex(sql).filter(x=>x.t!=='ws'&&x.t!==';');if(!T.length)return;const f=up(T[0]);
  if(['CREATE','ALTER','DROP','TRUNCATE'].includes(f)&&!hasPerm(d,u,'control','*'))throw new PErr(`Użytkownik '${u}' nie ma uprawnień do zmiany schematu (${f}). Zmiany struktury robi właściciel bazy (dbo).`);
  const names=new Set((d.exec("SELECT lower(name) FROM sqlite_master WHERE type IN ('table','view')")[0]||{values:[]}).values.map(x=>x[0]));
  let target=null,op='select';
  const idx=k=>T.findIndex(x=>isKw(x,k));
  if(f==='INSERT'){op='insert';const k=idx('INTO');target=T[k+1]}else if(f==='UPDATE'){op='update';target=T[1]}else if(f==='DELETE'){op='delete';const k=idx('FROM');target=k>=0&&k<3?T[k+1]:T[1]}
  const cl=x=>String(x.v).replace(/[\[\]"]/g,'').toLowerCase();
  const tg=target?cl(target):null;const seen=new Set();
  for(const x of T){if(x.t!=='id')continue;const n=cl(x);if(!names.has(n)||seen.has(n+(x===target)))continue;seen.add(n+(x===target));const o=x===target?op:'select';
    if(!hasPerm(d,u,o,n))throw new PErr(`Odmowa uprawnienia ${o.toUpperCase()} do obiektu '${n}' dla użytkownika '${u}'. (SQL Server: The ${o.toUpperCase()} permission was denied on the object '${n}'.)`)}
}
