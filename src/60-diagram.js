// ===== Diagramy ER w notacji z zajęć (crow's foot): PK, FKn, PK,FKn, pogrubione = NOT NULL,
// || dokładnie jeden, o| zero albo jeden, o< zero albo wiele; linia ciągła = związek identyfikujący, przerywana = nieidentyfikujący
const LAYOUT={
  northwind:[['Suppliers','Products','Categories'],[['Order Details',280],'Shippers'],['Employees','Orders'],[['Customers',280]]],
  library:[['member','adult','juvenile'],[['reservation',40],'item','title'],['loan','copy'],['loanhist']],
  nw2187:[['Suppliers','Products','Categories'],[['Order Details',230],'Shippers'],['Employees','Orders'],[['Customers',230]]],
};
function schemaOf(d){
  const tq=d.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const T=(tq[0]?tq[0].values:[]).map(([n])=>{
    const cs=cols(d,n).map(x=>({n:String(x[1]),t:String(x[2]||''),nn:!!x[3],pk:x[5]}));
    const fl=(d.exec('PRAGMA foreign_key_list("'+n+'")')[0]||{values:[]}).values;
    const g={};fl.forEach(x=>{(g[x[0]]=g[x[0]]||{p:String(x[2]),from:[],to:[]});g[x[0]].from.push(String(x[3]));g[x[0]].to.push(x[4]==null?null:String(x[4]))});
    const pos=c=>cs.findIndex(x=>x.n===c);const fks=Object.values(g).sort((a,b)=>pos(a.from[0])-pos(b.from[0])).map((f,i)=>Object.assign(f,{no:i+1}));
    const ix=(d.exec('PRAGMA index_list("'+n+'")')[0]||{values:[]}).values.filter(x=>x[2]).map(x=>(d.exec('PRAGMA index_info("'+x[1]+'")')[0]||{values:[]}).values.map(y=>String(y[2])).sort().join(','));
    return {n,cs,fks,uniq:ix};
  });
  const by={};T.forEach(t=>by[t.n.toLowerCase()]=t);
  T.forEach(t=>t.fks.forEach(f=>{const p=by[f.p.toLowerCase()];f.pt=p;if(p)f.to=f.to.map((c,k)=>c||(p.cs.filter(x=>x.pk).sort((a,b)=>a.pk-b.pk)[k]||{}).n)}));
  return T;
}
const CW=7.3,RH=15,HH=21;
function boxOf(t){
  const mark=c=>{const fk=t.fks.filter(f=>f.from.includes(c.n)).map(f=>'FK'+f.no);return [c.pk?'PK':null,...fk].filter(Boolean).join(',')};
  const rows=t.cs.map(c=>({c,m:mark(c)}));const pk=rows.filter(r=>r.c.pk).sort((a,b)=>a.c.pk-b.c.pk),ot=rows.filter(r=>!r.c.pk);
  const mw=Math.max(16,...rows.map(r=>r.m.length*6.4+8)),nw=Math.max(...rows.map(r=>r.c.n.length*CW+12),t.n.length*CW+16,70);
  const h=HH+Math.max(1,pk.length)*RH+8+ot.length*RH+6;
  return {t,pk,ot,mw,w:mw+nw,h};
}
function layout(T,key){
  const B={};T.forEach(t=>B[t.n.toLowerCase()]=boxOf(t));
  let colsSpec=LAYOUT[key];
  if(colsSpec){const used=new Set(colsSpec.flat().map(x=>(Array.isArray(x)?x[0]:x).toLowerCase()));const rest=T.filter(t=>!used.has(t.n.toLowerCase())).map(t=>t.n);if(rest.length)colsSpec=[...colsSpec,rest]}
  else{ // poziomy wg zależności: rodzice z lewej, dzieci z prawej
    const lv={};const L=t=>{const k=t.n.toLowerCase();if(k in lv)return lv[k];lv[k]=0;let m=0;t.fks.forEach(f=>{if(f.pt&&f.pt!==t)m=Math.max(m,L(f.pt)+1)});return lv[k]=m};
    T.forEach(L);const mx=Math.max(0,...Object.values(lv));colsSpec=[];
    for(let i=0;i<=mx;i++){const c=T.filter(t=>lv[t.n.toLowerCase()]===i).map(t=>t.n);while(c.length){colsSpec.push(c.splice(0,4))}}
  }
  let x=20,W=0,H=0;
  for(const col of colsSpec){let y=20,cw=0;
    for(const it of col){const [n,ymin]=Array.isArray(it)?it:[it,0];const b=B[n.toLowerCase()];if(!b)continue;y=Math.max(y,ymin);b.x=x;b.y=y;y+=b.h+34;cw=Math.max(cw,b.w);H=Math.max(H,y)}
    x+=cw+78;W=x}
  return {B,W:W-40,H};
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function svgDiagram(T,key,focus){
  if(focus){const f=focus.toLowerCase();const keep=new Set([f]);T.forEach(t=>t.fks.forEach(k=>{if(t.n.toLowerCase()===f&&k.pt)keep.add(k.pt.n.toLowerCase());if(k.pt&&k.pt.n.toLowerCase()===f)keep.add(t.n.toLowerCase())}));T=T.filter(t=>keep.has(t.n.toLowerCase()));key=null}
  const {B,W,H}=layout(T,key);let s='';const lines=[];
  const rowY=(b,col)=>{const i=b.pk.findIndex(r=>r.c.n===col);if(i>=0)return b.y+HH+i*RH+RH/2+2;const j=b.ot.findIndex(r=>r.c.n===col);return j>=0?b.y+HH+Math.max(1,b.pk.length)*RH+8+j*RH+RH/2+2:b.y+b.h/2};
  // linie związków
  for(const t of T){const cb=B[t.n.toLowerCase()];for(const f of t.fks){const pb=f.pt&&B[f.pt.n.toLowerCase()];if(!pb)continue;
    const ident=f.from.every(c=>t.cs.find(x=>x.n===c&&x.pk));const nn=f.from.every(c=>(t.cs.find(x=>x.n===c)||{}).nn||(t.cs.find(x=>x.n===c)||{}).pk);
    const pkCols=t.cs.filter(x=>x.pk).map(x=>x.n).sort().join(',');const fromS=f.from.slice().sort().join(',');const oneOne=fromS===pkCols||t.uniq.includes(fromS);
    const dash=ident?'':' stroke-dasharray="6 4"';let pts,pe,ce;
    if(pb===cb){const x1=cb.x+cb.w-28,x2=cb.x+cb.w-10,y=cb.y;pts=`M${x1} ${y} V${y-20} H${x2} V${y}`;pe={x:x2,y,ux:0,uy:-1};ce={x:x1,y,ux:0,uy:-1}}
    else{const cy=rowY(cb,f.from[0]),py=rowY(pb,f.to[0]);
      if(pb.x+pb.w<cb.x){const x1=pb.x+pb.w,x2=cb.x,mx=(x1+x2)/2;pts=`M${x1} ${py} H${mx} V${cy} H${x2}`;pe={x:x1,y:py,ux:1,uy:0};ce={x:x2,y:cy,ux:-1,uy:0}}
      else if(cb.x+cb.w<pb.x){const x1=cb.x+cb.w,x2=pb.x,mx=(x1+x2)/2;pts=`M${x1} ${cy} H${mx} V${py} H${x2}`;ce={x:x1,y:cy,ux:1,uy:0};pe={x:x2,y:py,ux:-1,uy:0}}
      else{const xm=Math.max(cb.x,pb.x)+Math.min(cb.w,pb.w)/2-(cb.x===pb.x?0:0);const xc=cb.x+Math.min(cb.w,pb.w)*0.5;
        if(pb.y<cb.y){const y1=pb.y+pb.h,y2=cb.y,my=(y1+y2)/2;pts=`M${xc} ${y1} V${y2}`;pe={x:xc,y:y1,ux:0,uy:1};ce={x:xc,y:y2,ux:0,uy:-1}}
        else{const y1=cb.y+cb.h,y2=pb.y;pts=`M${xc} ${y1} V${y2}`;ce={x:xc,y:y1,ux:0,uy:1};pe={x:xc,y:y2,ux:0,uy:-1}}}}
    lines.push(`<path d="${pts}" class="rl"${dash}/>`+mark(pe,nn?'one':'zeroone')+mark(ce,oneOne?'zeroone':'many'));
  }}
  for(const k in B){const b=B[k];const t=b.t;
    s+=`<g class="tb"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" class="bx"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${HH}" class="hdb"/><text x="${b.x+b.w/2}" y="${b.y+15}" class="tn" text-anchor="middle">${esc(t.n)}</text>`;
    const pky=b.y+HH,oty=b.y+HH+Math.max(1,b.pk.length)*RH+8;
    s+=`<line x1="${b.x}" y1="${oty-4}" x2="${b.x+b.w}" y2="${oty-4}" class="sep"/><line x1="${b.x+b.mw}" y1="${pky}" x2="${b.x+b.mw}" y2="${b.y+b.h}" class="sep"/>`;
    b.pk.forEach((r,i)=>{const y=pky+i*RH+12;s+=`<text x="${b.x+4}" y="${y}" class="mk">${r.m}</text><text x="${b.x+b.mw+6}" y="${y}" class="cn pk">${esc(r.c.n)}</text>`});
    b.ot.forEach((r,i)=>{const y=oty+i*RH+12;s+=`<text x="${b.x+4}" y="${y}" class="mk">${r.m}</text><text x="${b.x+b.mw+6}" y="${y}" class="cn${r.c.nn?' nn':''}">${esc(r.c.n)}</text>`});
    s+='</g>'}
  return `<svg class="erd" viewBox="0 -24 ${W+20} ${H+10}" width="${W+20}" xmlns="http://www.w3.org/2000/svg">${lines.join('')}${s}</svg>`;
}
function mark(e,kind){ // e: punkt na krawędzi tabeli, (ux,uy) kierunek od tabeli na zewnątrz
  const {x,y,ux,uy}=e,nx=-uy,ny=ux,P=(d,o)=>[x+ux*d+nx*o,y+uy*d+ny*o];
  const ln=(a,b)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="mkl"/>`;
  const circ=d=>{const c=P(d,0);return `<circle cx="${c[0]}" cy="${c[1]}" r="4" class="mkc"/>`};
  if(kind==='one')return ln(P(6,-6),P(6,6))+ln(P(11,-6),P(11,6));
  if(kind==='zeroone')return ln(P(6,-6),P(6,6))+circ(15);
  return ln(P(11,0),P(0,-6))+ln(P(11,0),P(0,6))+ln(P(11,0),P(0,0))+circ(16); // o<  zero albo wiele
}
function showDiagram(key,focus){
  let d=null,tmp=false;
  if(key&&DBS[key]&&key!==liveKey){d=fresh(key);tmp=true}else d=live;
  if(!d)return line('Brak bazy do narysowania.','dim');
  const T=schemaOf(d);if(tmp)d.close();
  if(!T.length)return line('Ta baza nie ma jeszcze żadnych tabel.','dim');
  if(focus&&!T.some(t=>t.n.toLowerCase()===focus.toLowerCase()))return line('Nie ma tabeli '+focus+'. Wpisz: tabele','err');
  const k=key||liveKey;
  line('SCHEMAT: '+(focus?'tabela '+focus+' i jej sąsiedzi · ':'')+DBS[k].file,'hd2');
  const wrap=document.createElement('div');wrap.className='erdw';wrap.innerHTML=svgDiagram(T,k,focus);
  wrap.title='kliknij, żeby powiększyć / pomniejszyć';wrap.addEventListener('click',e=>{e.stopPropagation();wrap.classList.toggle('big')});block(wrap);
  line('Kliknij schemat, żeby go powiększyć. Oznaczenia: diagram legenda · jedna tabela: diagram <tabela>','dim');
}
function showLegend(){
  line('LEGENDA DIAGRAMU (notacja „kurzej łapki”, jak w diagramach Northwind i biblioteki z zajęć)','hd2');
  const ex=(lbl,kind)=>`<g><line x1="20" y1="0" x2="120" y2="0" class="rl"/>${mark({x:120,y:0,ux:-1,uy:0},kind)}<text x="140" y="4" class="cn">${lbl}</text></g>`;
  const svg=`<svg class="erd" viewBox="0 -14 640 150" width="640" xmlns="http://www.w3.org/2000/svg">
   <g transform="translate(0,0)">${ex('||  dokładnie jeden (FK jest wymagany, NOT NULL)','one')}</g>
   <g transform="translate(0,26)">${ex('o|  zero albo jeden (FK może być NULL, albo związek 1:1)','zeroone')}</g>
   <g transform="translate(0,52)">${ex('o<  zero albo wiele (strona „wiele” — tu jest klucz obcy)','many')}</g>
   <g transform="translate(0,82)"><line x1="20" y1="0" x2="120" y2="0" class="rl"/><text x="140" y="4" class="cn">linia ciągła — związek identyfikujący (FK wchodzi w skład PK)</text></g>
   <g transform="translate(0,108)"><line x1="20" y1="0" x2="120" y2="0" class="rl" stroke-dasharray="6 4"/><text x="140" y="4" class="cn">linia przerywana — związek nieidentyfikujący</text></g></svg>`;
  const w=document.createElement('div');w.className='erdw';w.innerHTML=svg;block(w);
  ['W tabeli:  PK — kolumna klucza głównego (podkreślona) · FK1, FK2… — klucze obce (numer = który związek)',
   '           PK,FK1 — kolumna jest częścią klucza głównego i jednocześnie kluczem obcym (np. tabela łącznikowa)',
   '           pogrubiona nazwa — kolumna wymagana (NOT NULL)',
   'Jak czytać linię: idź od jednej tabeli do drugiej i przeczytaj znak przy DRUGIEJ tabeli.',
   '  np. Customers ||——o< Orders: „jeden klient ma zero albo wiele zamówień; zamówienie ma dokładnie jednego klienta”.',
   'Związek wiele-do-wielu (n:m) zawsze rozbija się tabelą łącznikową z dwoma kluczami obcymi — np. [Order Details].'].forEach(t=>line(t,'st'));
}
