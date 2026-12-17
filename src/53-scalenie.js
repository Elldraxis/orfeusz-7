// ===== Zmiany przeniesione z wydania laboratoryjnego (ChatGPT): druga kopia danych, wymagane nazwy kolumn, nowe zadania Lab 3–4 =====
// Próby kontrolne z innymi danymi. Pierwsze zamówienie w drugiej kopii przypada na maj.
DBS.joindb.seed2=()=>JOINDB+"UPDATE sales SET qty=qty+buyer_id; INSERT INTO sales VALUES (3,1,16),(4,5,45); INSERT INTO buyers VALUES (5,'Pirs Gamma'); INSERT INTO produce VALUES (6,'Kiwi'); INSERT INTO orderhist VALUES (2,3,44),(4,4,80);";
DBS.northwind.seed2=()=>genNorthwind(7777)+"UPDATE Orders SET OrderDate='2180-05-10', RequiredDate='2180-06-07', ShippedDate='2180-05-22' WHERE OrderID=10248;";
{
  const lab=n=>CASES.find(c=>c.id==='lab'+n).L;
  lab(1)[27].names=['first','last'];
  for(const n of [42,43])lab(1)[n-1].names=['email_name'];
  lab(2)[11].names=[null,'total_quantity'];
  for(const n of [3,4])lab(4)[n-1].names=[null,null,'average','diff'];
  const j=lab(3), a=j[44].a;
  j[45].l='OrderDate to data złożenia zamówienia, ShippedDate to data wysyłki, a RequiredDate to oczekiwany termin. Archiwum nie rejestruje faktycznego doręczenia.';
  for(const n of [48,55])delete j[n-1].alt;
  j[17].s='Magazynier twierdzi, że jeden moduł odebrał ponad tysiąc owoców z jednej partii. Ustal, kto odebrał racje i co było na palecie.';
  j.push(
    {c:3,t:'Wykaz jednostek i pracowników',src:'cw 1.4 · wariant 1.1',q:'Dla każdego zamówienia podaj OrderID, CompanyName, imię i nazwisko pracownika oraz liczbę sztuk wszystkich produktów w zamówieniu.',h:'Połącz zamówienia z klientem, pracownikiem i pozycjami. Liczbę sztuk policz przez SUM(Quantity).',a:a.replace(/SUM\(.*?\)\) FROM/,'SUM(d.Quantity) FROM')},
    {c:3,t:'Pełna wartość z obsługą',src:'cw 1.4 · wariant 1.3',q:'Dla każdego zamówienia podaj OrderID, CompanyName, imię i nazwisko pracownika oraz pełną wartość zamówienia po rabatach, z kosztem wysyłki.',h:'Dodaj Freight do grupowania, a jego wartość do sumy pozycji po rabatach.',a:a.replace(' FROM Orders',' + o.Freight FROM Orders').replace(/;$/,', o.Freight;')},
    {c:3,t:'Raport wysyłek',src:'uzupełnienie · daty',q:'Którym przewoźnikom przypisano zamówienia wysłane w marcu 2181 (ShippedDate) z co najmniej jedną pozycją z kategorii Części? Pokaż unikalne nazwy.',a:j[45].a.replaceAll('OrderDate','ShippedDate'),h:'Przy wysyłce liczy się ShippedDate, także wtedy, gdy zamówienie złożono w lutym.'}
  );
  const b=lab(4);
  b[50].ord=[[0,'asc'],[2,'desc'],[1,'desc']];
  b[50].a=b[50].a.replace(/;$/,' ORDER BY c.CompanyName, x.OrderDate DESC, x.OrderID DESC;');
  b[50].h+=' · Wewnętrzny ORDER BY wybiera trójkę. Zewnętrzny porządkuje raport.';
}
// Domknięcie tropu z paletą z joindb (Dok inspekcji floty).
{
  const lab=CASES.find(c=>c.id==='lab3');
  lab.ch.push('Kwit z biblioteki · ćwiczenia dodatkowe');
  lab.L.push({c:lab.ch.length-1,db:'joindb',t:'Ponad tysiąc',src:'dodatkowe · JOIN',
    s:'W magazynie znaleziono pustą paletę z zerwaną etykietą. Odczytano tylko cztery cyfry w polu ilości.',
    q:'W Joindb znajdź pojedyncze wydania powyżej 1000 sztuk. Podaj nazwę odbiorcy, nazwę produktu i ilość.',
    h:'Połącz buyers i produce przez sales. Próg dotyczy jednej pozycji, a nie sumy wydań.',
    a:'SELECT b.buyer_name, p.prod_name, s.qty FROM buyers b JOIN sales s ON s.buyer_id=b.buyer_id JOIN produce p ON p.prod_id=s.prod_id WHERE s.qty>1000;',
    k:'Dok inspekcji floty, 1003 gruszki. Kwitu nie ma w magazynie. Helena miała zwyczaj przepisywać kartki, które czytelnicy zostawiali w książkach.'},
    {c:lab.ch.length-1,db:'library',t:'Papierowa zakładka',src:'dodatkowe · LIKE',
    s:'MNEMOS: Trzeba było zajrzeć między strony. Helena przepisywała znalezione kartki do uwag przy zwrotach.',
    q:'W historii zwrotów loanhist wyszukaj uwagi zaczynające się od „Dok inspekcji”. Dla każdego trafienia zwróć imię i nazwisko czytelnika, datę zwrotu i treść uwag.',
    h:'Połącz loanhist z member po member_no i odfiltruj remarks przez LIKE. Datę zwrotu przechowuje in_date.',
    a:"SELECT m.firstname, m.lastname, h.in_date, h.remarks FROM loanhist h JOIN member m ON m.member_no=h.member_no WHERE h.remarks LIKE 'Dok inspekcji%';",
    k:'Zgadza się odbiorca, produkt i ilość. Ale kartka jest z listopada 2186, a Rogal przyleciał 1 marca 2187. Ktoś szykował zapasy dla gościa, zanim się pojawił — albo to zwykła rezerwa. To hipoteza, nie dowód.'});
}
{
  const lab=n=>CASES.find(c=>c.id==='lab'+n).L;
  // Nagłówki są częścią rozwiązania tylko przy jawnie zadanych aliasach.
  const aliases=[
    [1,26,[null,'miesiac']],[1,29,[null,null,'newunitprice']],[1,32,[null,'wartosc']],
    [1,41,[null,null,null,'double_fine','diff']],[2,11,[null,'total_quantity']],
    [2,13,[null,'total_quantity']],[2,27,['yy','q','orderqty']],
    [4,2,[null,null,'average']],[4,5,[null,null,null,'average']]
  ];
  for(const [l,n,names] of aliases)lab(l)[n-1].names=names;
  // Po doprecyzowaniu okresu lub sposobu liczenia braków nie uznajemy już drugiej interpretacji.
  for(const [l,nums] of [[1,[38]],[2,[17,42,48]],[3,[24,53]],[4,[24,25,26,30]]]){
    for(const n of nums)delete lab(l)[n-1].alt;
  }
}
// finały aktu 3B i 5: zapytanie musi wskazać właściwy wiersz także po zmianie dowodów (z wydania laboratoryjnego)
function evidence(q,books){
  const required=books?['loan','title','copy','juvenile','member']:['import_ziemia','konta8','proby_dostepu'];
  const tokens=lex(q).filter(t=>t.t!=='ws');
  const ids=new Set(tokens.filter(t=>t.t==='id').map(t=>t.v.replace(/[\[\]"]/g,'').toLowerCase()));
  if(required.some(t=>!ids.has(t)))return books?'Połącz dziecko z opiekunem i sprawdź obecność konkretnego egzemplarza w copy.':'Połącz odmowy, konta i ziemski rejestr po numerze telefonu.';
  const d=books?fresh2('biblioteka'):fresh('orfeusz8');
  try{
    if(books){
      d.run("UPDATE loan SET member_no=501 WHERE isbn=9001; UPDATE loan SET out_date='2187-03-20 03:05' WHERE isbn=8888; UPDATE loan SET title_no=53 WHERE isbn=7777; UPDATE loan SET title_no=52 WHERE isbn=8888;");
    }else{
      d.run("UPDATE proby_dostepu SET login='h_bak' WHERE login='k_nowy' AND wynik='DENIED'; UPDATE import_ziemia SET id=77 WHERE id=2; UPDATE import_ziemia SET imie_nazwisko='Inny wpis' WHERE id=5;");
    }
    const a=run(d,q);
    const target=books?'Atlas pasa Kuipera':'Henryk Bąk';
    return a&&a.values.length===1&&a.values[0].some(x=>String(x).trim().toLowerCase()===target.toLowerCase())?'':'Wynik nie zgadza się po zmianie danych. Sprawdź każdy warunek śledztwa.';
  }catch(e){return 'Zapytanie nie działa na kopii kontrolnej. '+e.message}finally{d.close()}
}
