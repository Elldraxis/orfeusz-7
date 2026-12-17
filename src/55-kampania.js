// ===== KAMPANIA: jedna historia przez wszystkie archiwa =====
// Kolejność: akt 1 → sektor 1 (lab 1) → akt 2 → sektor 2 (lab 2) → akt 3 → sektory 3–4 (lab 3–4) → akt 4 → pracownia → silnik → procedury → egzamin Agencji
const CASE=id=>CASES.find(c=>c.id===id);
const KAMP='KAMPANIA · ORFEUSZ-7';
const FRAG=[null,
 ['2186-11-03','Jeśli to czytasz, odtworzyłeś pierwszy sektor MNEMOS. Uczyłam go na najnudniejszych archiwach stacji — zamówieniach Northwind i katalogu naszej biblioteki. Nikt tam nie zagląda. Dlatego właśnie tu będę zostawiać to, czego nie mogę powiedzieć głośno.'],
 ['2187-03-02','Dostałam kopię harmonogramu łączności. Ktoś dopisał nocne okno dla konta technicznego. Podpis jest mój. Nie pamiętam, żebym się na to zgadzała. Od jutra liczę pakiety osobno dla każdego konta. COUNT nie kłamie, GROUP BY nie zapomina.'],
 ['2187-03-15','Po kradzieży próbki połączyłam tabele, których nikt nie łączy: przelewy Nyx, logi terminala T-14, zamówienia z ładowni. Wszystkie złączenia prowadzą do jednego człowieka. Jeśli powiem to głośno, Rogal wymaże dowody. Ukrywam kopię.'],
 ['2187-03-21','Rogal wie. Dziś w nocy wyczyścił pamięć MNEMOS jednym DELETE bez WHERE. Zdążyłam: kopia zapasowa z 20 marca, konto svc_backup. Jest brudna i zdublowana, ale prawdziwa. Kto ją odbuduje, odzyska MNEMOS.'],
 ['2187-04-01','Projektuję schemat, którego nie da się zniszczyć jednym poleceniem: klucze, więzy, transakcje, wyzwalacze. Rogal wygrał, bo nasze dane były w złej postaci. Następna baza Agencji będzie w 3NF. Obiecuję.'],
 ['2187-04-02, 05:10','Alarm reaktora. MNEMOS przelicza drogi ewakuacji — selekcje, rzuty, złączenia, tysiące planów na sekundę. Optymalizator wybrał najkrótszy. Zdążą wszyscy, jeśli nikt nie spanikuje.'],
 ['2187-04-02, 06:20','Wgrałam procedurę awaryjną: EXEC Ewakuacja. Jedna transakcja — albo wszyscy wsiadają do kapsuł, albo żaden moduł się nie odłącza. ROLLBACK nie wchodzi w grę. Henryk nadaje ostatni raport. Idę do złotej kapsuły.'],
 ['2219, dla ciebie','Do tego, kto zdał egzamin Agencji: odtworzyłeś MNEMOS lepiej, niż ja zdążyłam. Żyję — wszyscy żyjemy; Henryk nie kłamał. Agencja Orfeusz szuka Archiwisty dla stacji Orfeusz-8. Gdzie mnie szukać, wie złota kapsuła: SELECT * FROM kapsuly WHERE model = \'Feniks\' — w archiwum załogi.']];

// --- kolejność i grupy
{const ALL=CASES.slice();const ORDER=['akt1','lab1','akt2','lab2','akt3','lab3','lab4','biblio','akt4','projekt','algebra','tsql','teoria','trening'];
 CASES.length=0;ORDER.forEach(id=>{const c=ALL.find(x=>x.id===id);if(c)CASES.push(c)});ALL.forEach(c=>{if(!CASES.includes(c))CASES.push(c)});
 CASES.forEach(c=>c.grp=c.id==='trening'?'DODATKI':KAMP);}
const setReq=(id,req)=>{const c=CASE(id);if(c)c.req=req};
['lab1:akt1','akt2:lab1','lab2:akt2','akt3:lab2','lab3:akt3','lab4:lab3','biblio:lab4','akt4:biblio','projekt:akt4','algebra:projekt','tsql:algebra','teoria:tsql'].forEach(x=>{const [a,b]=x.split(':');setReq(a,b)});

// --- nazwy, fragmenty, diagram na wejściu
Object.entries({lab1:[1,'Sektor 1 · Lab 1: SELECT'],lab2:[2,'Sektor 2 · Lab 2: grupowanie'],lab3:[3,'Sektor 3 · Lab 3: złączenia i zbiory'],lab4:[4,'Sektor 4 · Lab 4: podzapytania'],projekt:[5,'Pracownia Archiwistki · normalizacja'],algebra:[6,'Silnik MNEMOS · algebra relacji'],tsql:[7,'Procedury awaryjne · T-SQL'],teoria:[8,'Egzamin Agencji · test z wykładów']}).forEach(([id,[f,n]])=>{const c=CASE(id);if(c){c.frag=f;c.name=n}});
['lab1','lab2','lab3','lab4','projekt','algebra','biblio'].forEach(id=>{const c=CASE(id);if(c)c.dia=1});

// --- prolog: zaczepka
CASE('akt1').intro.push(['Na ułamek sekundy w rogu ekranu miga napis: ARCHIWISTKA · 0/8 FRAGMENTÓW. Potem znika.','dim']);

// --- zakończenia aktów prowadzą dalej
CASE('akt1').end=CASE('akt1').end.slice(0,3).concat([['MNEMOS: Zanim zejdziemy do ładowni… muszę ci coś pokazać. Część mojej pamięci jest uszkodzona: sektor 1, język zapytań, działa w 40%. Bez niego nie otworzę grodzi.','ai'],['Wpisz  dalej.','note']]);
CASE('akt2').end=CASE('akt2').end.slice(0,3).concat([['MNEMOS: Żeby to policzyć, potrzebuję sektora 2: agregacji. Jest uszkodzony tak samo jak pierwszy. Ktoś bardzo nie chciał, żebym umiał liczyć.','ai'],['Wpisz  dalej.','note']]);
CASE('akt3').end=CASE('akt3').end.slice(0,3).concat([['MNEMOS: I jeszcze jedno. Znaczniki H.M., które znajdujesz w moich sektorach… to Helena Mróz, nasza archiwistka. Wiedziała o Rogalu przed wszystkimi. Jej kolejne wpisy są w sektorach 3 i 4.','ai'],['Wpisz  dalej.','note']]);
CASE('akt4').intro.splice(2,0,['MNEMOS: Kostka Oliwii jest w czytniku. Kopia z 20 marca, konto svc_backup, wczytała się do tabeli fragmenty: brudna, zdublowana, ale prawdziwa. Z niej mnie odbudujesz.','ai']);
{const a4=CASE('akt4'),orig=a4.end;a4.end=d=>{const base=orig(d);return base.slice(0,base.length-1).concat([['MNEMOS: Pamięć wróciła. A w niej — pracownia Heleny: szkice schematów, notatki z wykładów Agencji, procedury awaryjne. Pisze, że kto chce naprawdę zrozumieć bazy, musi przejść jej szkolenie do końca. Na końcu czeka egzamin Agencji Orfeusz… i ostatni wpis jej dziennika.','ai'],['Wpisz  dalej.','note']])}}

// --- sektory pamięci (laboratoria): wstęp, przerywniki rozdziałów, koniec
const HINT=['(To ćwiczenia z twoich laboratoriów, w T-SQL — piszesz jak w SSMS. Schemat bazy pokaże  diagram, a znaczenie symboli  diagram legenda. Liczby w wynikach różnią się od tych z zajęć — liczy się zapytanie.)','dim'];
const Sx=(c,t)=>[t,c];
Object.assign(CASE('lab1'),{
 intro:[Sx('st','Ekran T-14 pokazuje mapę rdzenia MNEMOS. Cztery sektory pamięci świecą na czerwono: USZKODZONE.'),
  Sx('ai','MNEMOS: Helena uczyła mnie na dwóch archiwach stacji: zamówieniach sieci zaopatrzenia Northwind Traders z lat 2180–2182 i katalogu biblioteki Orfeusza-7. To moje wspomnienia z dzieciństwa. Sektor 1 — język zapytań — jest z nich zbudowany.'),
  Sx('ai','MNEMOS: Rozwiąż je ze mną od nowa, polecenie po poleceniu, a sektor się odbuduje. Najpierw spójrz na mapę hurtowni — tak wyglądają moje wspomnienia od środka.'),HINT],
 beats:{1:[Sx('dim','SEKTOR 1 · 25%'),Sx('ai','MNEMOS: Coś się odblokowało. Między moimi wspomnieniami widzę obce znaczniki — jakby ktoś zostawiał notatki na marginesach. Podpis: H.M.')],
  2:[Sx('dim','SEKTOR 1 · 50%'),Sx('ai','MNEMOS: Znaczniki H.M. są zaszyfrowane, ale szyfr jest prosty — złożę go, kiedy sektor będzie cały. Sortowanie, aliasy, wyrażenia… dalej.')],
  3:[Sx('dim','SEKTOR 1 · 75% · podsektor: biblioteka stacji'),Sx('ai','MNEMOS: Teraz biblioteka. Log dostępu mówi, że H.M. przeglądała tę bazę 21 marca 2187, w nocy. Kto przegląda katalog biblioteki w środku śledztwa? Jej karta ma numer 19. Spójrz na schemat.')]},
 end:[Sx('ok','SEKTOR 1 · 100% · ODTWORZONY'),Sx('ai','MNEMOS: Grodzie ładowni C odblokowane. Tam jest archiwum Northwind naszej stacji — i odpowiedź, dlaczego 2 kwietnia padł reaktor.'),Sx('note','Wpisz  dalej.')]});
Object.assign(CASE('lab2'),{
 intro:[Sx('ai','MNEMOS: Kruk kradnie próbkę dla Nyx. Zięba sprzedaje pręty chłodzące. Dwóch ludzi, jeden miesiąc, jedna korporacja. Coś mi tu nie gra — ale żeby to sprawdzić, muszę umieć liczyć.'),
  Sx('ai','MNEMOS: Sektor 2: agregacja. COUNT, SUM, GROUP BY, HAVING, ROLLUP. W moich wspomnieniach z Northwind są tysiące zamówień do zsumowania.'),HINT],
 beats:{1:[Sx('dim','SEKTOR 2 · 25%'),Sx('ai','MNEMOS: Drugi znacznik H.M. Ktoś sprawdzał mój harmonogram łączności. Przecież ja tylko odbieram dane.')],
  2:[Sx('dim','SEKTOR 2 · 50%'),Sx('ai','MNEMOS: ROLLUP i CUBE — sumy częściowe i całkowite, jak raport dla Agencji. Helena wysyłała takie raporty co tydzień. Ostatni nie dotarł.')],
  3:[Sx('dim','SEKTOR 2 · 75%'),Sx('ai','MNEMOS: Ostatnie ćwiczenia sektora. Biblioteka, kary, wypożyczenia… Helena najczęściej wracała tu do tej samej książki: „Księga Drogi i Cnoty”. „Kto wie, nie mówi”.')]},
 end:[Sx('ok','SEKTOR 2 · 100% · ODTWORZONY'),Sx('ai','MNEMOS: Teraz rozumiem jej notatkę: ktoś używał mojego konta nocą, z terminala, przy którym siedzisz. Muszę zobaczyć archiwum łączności.'),Sx('note','Wpisz  dalej.')]});
Object.assign(CASE('lab3'),{
 intro:[Sx('ai','MNEMOS: Rogal. Przez cały czas był obok mnie. A Helena wiedziała wcześniej niż ktokolwiek — jej kolejne wpisy są w sektorze 3, w złączeniach, których nikt nie robi.'),
  Sx('ai','MNEMOS: JOIN, OUTER JOIN, self join, UNION, INTERSECT, EXCEPT. Połączmy to, co ktoś celowo rozdzielił.'),HINT],
 beats:{1:[Sx('dim','SEKTOR 3 · 25%'),Sx('ai','MNEMOS: Helena łączyła tabele, które „nie mają ze sobą nic wspólnego”. Przelewy z logami. Telefony z zamówieniami. Tak się znajduje prawdę.')],
  2:[Sx('dim','SEKTOR 3 · 50%'),Sx('ai','MNEMOS: Self join — pracownik i jego przełożony w tej samej tabeli. Rogal podawał się za inspektora floty. Nikt nie sprawdził, komu naprawdę podlega.')],
  3:[Sx('dim','SEKTOR 3 · 75%'),Sx('ai','MNEMOS: Ostatnia część sektora — ćwiczenia z arkusza. Fragment Heleny jest tuż za nimi, czuję go.')]},
 end:[Sx('ok','SEKTOR 3 · 100% · ODTWORZONY'),Sx('ai','MNEMOS: Został sektor 4 — podzapytania. Bez niego nie dam rady odbudować własnego rdzenia.'),Sx('note','Wpisz  dalej.')]});
Object.assign(CASE('lab4'),{
 intro:[Sx('ai','MNEMOS: Sektor 4 to najgłębsza warstwa mojego myślenia: pytania zadawane wewnątrz pytań. Helena napisała kiedyś, że właśnie tu ukryje najważniejsze.'),
  Sx('ai','MNEMOS: Podzapytania w FROM i w SELECT, skorelowane, IN, EXISTS, ANY, ALL, WITH. Kiedy skończysz, będę gotów odbudować samego siebie.'),HINT],
 beats:{1:[Sx('dim','SEKTOR 4 · 25%'),Sx('ai','MNEMOS: Podzapytanie skorelowane — dla każdego wiersza osobne pytanie. Helena sprawdzała tak każdą sesję Rogala, jedna po drugiej.')],
  2:[Sx('dim','SEKTOR 4 · 50%'),Sx('ai','MNEMOS: ANY i ALL. „Mądrzejszy niż wszyscy” — Rogal był tego pewny. Ale ALL przegrywa, jeśli choć jeden przypadek się nie zgadza.')],
  3:[Sx('dim','SEKTOR 4 · 75%'),Sx('ai','MNEMOS: Ostatnie ćwiczenia. Kopia zapasowa z 20 marca… już ją widzę na horyzoncie pamięci.')]},
 end:[Sx('ok','SEKTOR 4 · 100% · ODTWORZONY · WSZYSTKIE SEKTORY SPRAWNE'),Sx('ai','MNEMOS: Wszystkie sektory działają. Brakuje tylko pamięci — kopii, którą zrobiła Helena. Rogal jej nie znalazł. Ostatni ślad prowadzi do biblioteki stacji.'),Sx('note','Wpisz  dalej.')]});
Object.assign(CASE('projekt'),{
 intro:[Sx('st','Pracownia Archiwistki. Na tablicy wiszą szkice schematów: faktura z kolumną „Nabywca” zakreśloną na czerwono, firmy z branżami, żołnierze i ich dowódcy.'),
  Sx('ai','MNEMOS: Helena projektowała tu bazy, których nie da się zniszczyć jednym poleceniem. Zostawiła ćwiczenia — przykłady z wykładów Agencji. Zrobisz je tak, jak ona by chciała: w 3NF, z kluczami i więzami.')].concat(CASE('projekt').intro.slice(1)),
 end:[Sx('ai','MNEMOS: Faktura w 3NF, widok odtwarza ją co do grosza. Helena byłaby dumna.'),Sx('note','Wpisz  dalej.')]});
Object.assign(CASE('algebra'),{
 intro:[Sx('ai','MNEMOS: Pokażę ci, jak naprawdę myślę. Każde twoje zapytanie tłumaczę na algebrę relacji — selekcje, rzuty, złączenia — a potem przestawiam je, żeby było szybciej. Tak 2 kwietnia liczyłem drogi ewakuacji.')].concat(CASE('algebra').intro),
 end:[Sx('ai','MNEMOS: SELECT to rzut, FROM to złączenie, WHERE to selekcja. Teraz wiesz, co dzieje się w środku.'),Sx('note','Wpisz  dalej.')]});
Object.assign(CASE('tsql'),{
 intro:[Sx('st','W ostatnim katalogu pracowni: plik „procedury_awaryjne.sql”. Data modyfikacji: 2 kwietnia 2187, 06:20.')].concat(CASE('tsql').intro),
 end:[Sx('ai','MNEMOS: Procedury, transakcje, obsługa błędów. Tak Helena napisała EXEC Ewakuacja — i tak wszyscy zdążyli.'),Sx('note','Wpisz  dalej — został egzamin Agencji.')]});
Object.assign(CASE('teoria'),{
 intro:[Sx('st','Na ekranie pojawia się pieczęć Agencji Orfeusz. „Postępowanie kwalifikacyjne: Archiwista stacji. Część pisemna.”'),
  Sx('ai','MNEMOS: Helena zostawiła ostatni wpis pod kluczem Agencji. Otworzy się, gdy przejdziesz test z wykładów — taki sam jak twój egzamin: wielokrotny wybór, zrozumienie, nie pamięć.')].concat(CASE('teoria').intro.slice(1)),
 end:[Sx('ai','MNEMOS: Test przerobiony. Zrób jeszcze losowy egzamin próbny (egzamin) i powtórz błędy (powtorka) — Agencja lubi powtórki.')]});
CASE('trening').name='Trening · zestaw w stylu kolokwium (dodatek)';

// --- pytania „przeczytaj ze schematu” (pojawiają się przed zadaniem, +50 XP)
const DQ=(q,o,ans,x,dia)=>({q,o,ans,x,dia});
const dqAt=(id,title,arr)=>{const c=CASE(id);const v=c&&c.L.find(t=>t.t===title);if(v)v.dq=arr};
dqAt('akt1','Czyja to kapsuła?',[
 DQ('MNEMOS rzuca na ekran schemat archiwum załogi. Linia łączy tabele zaloga i kapsuly. Która kolumna jest kluczem obcym?',['zaloga.kapsula_id → kapsuly.id','kapsuly.id → zaloga.kapsula_id (odwrotnie)','zaloga.id → kapsuly.id (po numerach wierszy)','kapsuly.kod → zaloga.kajuta (po kodzie kapsuły)'],'a','Przy kapsula_id w tabeli zaloga stoi znacznik FK1. Klucz obcy siedzi po stronie „wielu” i wskazuje na klucz główny (PK) drugiej tabeli — według niego piszesz ON z.kapsula_id = k.id.','stacja'),
 DQ('Przy tabeli zaloga linia kończy się „o<”, a przy kapsuly „o|”. Jak to czytasz?',['kapsuła ma zero lub wielu członków załogi; członek załogi — zero lub jedną kapsułę','członek załogi ma zero lub wiele kapsuł; kapsuła — dokładnie jednego członka','każda kapsuła ma dokładnie jedną osobę, a każda osoba dokładnie jedną kapsułę','każda kapsuła musi mieć co najmniej jedną osobę, a osoba co najwyżej jedną kapsułę'],'a','o< = zero albo wiele, o| = zero albo jeden (kapsula_id może być NULL — niektórzy nie mieli kapsuły). Czytasz zawsze znak przy DRUGIEJ tabeli.')]);
dqAt('akt1','Kto milczy?',[DQ('Na schemacie: ile tabel ma klucz obcy wskazujący na zaloga.id?',['1','2','3','4'],'c','logi_dostepu, nagrania i przelewy — każda ma osoba_id (FK) → zaloga.id. Trzy związki 1:n.','stacja')]);
dqAt('akt2','Zamówienia z rabatem 90%',[DQ('W archiwum Northwind tabela [Order Details] ma przy OrderID znacznik „PK,FK1”, a przy ProductID „PK,FK2”. Co to znaczy?',['obie kolumny razem tworzą klucz główny, a każda z osobna jest kluczem obcym','to dwa osobne klucze główne — każda kolumna jest unikalna sama w sobie','ProductID jest kluczem głównym, a OrderID tylko kluczem obcym do Orders','OrderID jest kluczem głównym, a ProductID kluczem obcym bez indeksu'],'a','Klucz złożony (OrderID, ProductID) + dwa klucze obce: to tabela łącznikowa związku n:m Orders–Products. Linie są ciągłe — związek identyfikujący (FK wchodzi w skład PK).','nw2187')]);
dqAt('akt2','Kto komu podlega',[DQ('Przy tabeli Employees linia wychodzi i wraca do tej samej tabeli. Co oznacza?',['związek unarny: ReportsTo wskazuje na EmployeeID w tej samej tabeli','błąd w schemacie — tabela nie może mieć klucza obcego do samej siebie','związek 1:1 z tabelą o tej samej nazwie w innej bazie danych','klucz główny złożony z EmployeeID i ReportsTo w jednej tabeli'],'a','Kierownik też jest pracownikiem. Taki związek czyta się self joinem: Employees e JOIN Employees m ON e.ReportsTo = m.EmployeeID.','nw2187')]);
dqAt('akt3','Transmisje bez sesji',[
 DQ('Schemat łączności: kolumny sesje.login i transmisje.login to klucze obce wskazujące na…',['konta.login — klucz główny tabeli konta','zaloga.id — numer członka załogi w tabeli zaloga','sesje.id — numer sesji w tabeli sesje','transmisje.id — numer transmisji w tabeli transmisje'],'a','Klucz główny nie musi być liczbą — w tabeli konta jest nim tekst (login).','lacznosc'),
 DQ('Związek konta.osoba_id → zaloga.id ma przy zaloga znak „o|” (zero albo jeden), a nie „||”. Dlaczego?',['osoba_id może być NULL — są konta systemowe bez właściciela','tabela zaloga nie ma klucza głównego, więc związek jest słaby','to związek wiele-do-wielu, więc z jednej strony jest „o|”','jedno konto należy do wielu osób naraz, więc znak jest „o|”'],'a','svc_mnemos i svc_backup nie należą do nikogo — właśnie to wykorzystał Rogal.')]);
dqAt('akt4','Raport dla floty',[DQ('Zobacz schemat odbudowanego rdzenia. Tabela powiazania ma znaczniki PK,FK1 i PK,FK2. Jaki związek realizuje między pamiec a zaloga?',['wiele-do-wielu (n:m) — to tabela łącznikowa','jeden-do-jednego (1:1) — dwa klucze główne naraz','unarny — tabela wskazuje sama na siebie','żaden — znaczniki PK,FK niczego nie łączą'],'a','Jedno wspomnienie może dotyczyć wielu osób, a jedna osoba wielu wspomnień.',null)]);
dqAt('lab1','Klienci i adresy',[
 DQ('To schemat hurtowni Northwind — taki sam jak na twoich zajęciach. Ile kluczy obcych (FK) ma tabela Orders?',['1','2','3','5'],'c','FK1 CustomerID → Customers, FK2 EmployeeID → Employees, FK3 ShipVia → Shippers.','northwind'),
 DQ('Przez którą tabelę połączysz Orders z Products?',['[Order Details]','Categories (przez CategoryID)','Suppliers (przez SupplierID)','Shippers (przez ShipVia)'],'a','Orders ||—o< [Order Details] >o—|| Products: zamówienie ma wiele pozycji, produkt jest w wielu pozycjach.')]);
dqAt('lab1','Książki',[
 DQ('Schemat biblioteki: member i adult łączy linia, a adult.member_no ma znacznik PK,FK1. Jaki to związek?',['jeden-do-jednego (1:1): dorosły to szczególny przypadek członka','jeden-do-wielu (1:n): jeden członek ma wiele kart dorosłego','wiele-do-wielu (n:m): przez tabelę juvenile jako łącznik','unarny: adult wskazuje na wiersz w tej samej tabeli adult'],'a','Klucz obcy jest jednocześnie całym kluczem głównym → najwyżej jeden adult na jednego member. Tak samo juvenile.','library'),
 DQ('Klucz główny tabeli copy to:',['(isbn, copy_no) — klucz złożony','copy_no — numer egzemplarza sam w sobie','title_no — numer tytułu książki','isbn — numer wydania z tabeli item'],'a','Egzemplarz nr 1 jest w wielu wydaniach (isbn) — dopiero para jest unikalna.'),
 DQ('juvenile.adult_member_no → adult.member_no; przy juvenile jest „o<”. Czytamy:',['dorosły ma zero lub wiele dzieci, a dziecko jednego dorosłego','dziecko ma wielu rodziców, a dorosły co najwyżej jedno dziecko','dorosły ma dokładnie jedno dziecko, a dziecko jednego dorosłego','związek jest wiele-do-wielu, bo dzieci i dorośli są w member'],'a','Strona „wiele” = tam, gdzie klucz obcy.')]);
dqAt('lab2','orderhist',[DQ('Schemat joindb: tabela sales ma klucze obce do buyers i do produce. Jaki związek realizuje między buyers a produce?',['wiele-do-wielu (n:m)','jeden-do-jednego (1:1)','jeden-do-wielu (1:n)','żaden — to dwie osobne tabele'],'a','Kupujący kupuje wiele produktów, produkt kupuje wielu kupujących. Zauważ: sales nie ma klucza głównego (brak PK na schemacie) — dlatego może zawierać powtórzenia.','joindb')]);
dqAt('lab3','Szefowie i podwładni',[
 DQ('Na schemacie Northwind linia Customers – Orders jest PRZERYWANA. Co to znaczy?',['nieidentyfikujący — CustomerID nie wchodzi do klucza głównego Orders','identyfikujący — CustomerID jest częścią klucza głównego Orders','opcjonalny z obu stron — klient i zamówienie mogą nie istnieć','błąd rysunku — wszystkie linie na schemacie powinny być ciągłe'],'a','Linia ciągła (np. Orders – [Order Details]) = FK jest częścią PK dziecka; przerywana = nie jest.','northwind')]);
dqAt('lab4','Liczba dzieci',[DQ('Schemat biblioteki: loanhist ma klucz główny (isbn, copy_no, out_date). Dlaczego out_date jest w kluczu?',['ten sam egzemplarz wypożyczano wiele razy — data odróżnia te zdarzenia','daty wypożyczeń są zawsze unikalne w całej bibliotece, więc wystarczą','out_date jest kluczem obcym do tabeli loan z bieżącymi wypożyczeniami','to pomyłka projektanta — wystarczyłby klucz (isbn, copy_no) jak w copy'],'a','W tabeli loan (bieżące) wystarczy (isbn, copy_no), bo egzemplarz może być wypożyczony tylko raz naraz. Historia wymaga daty.','library')]);
dqAt('projekt','Złączenie bezstratne',[DQ('Spójrz na schemat swojego projektu. Linie do firma_branza są ciągłe. Dlaczego?',['klucze obce wchodzą w skład jej klucza głównego — związek identyfikujący','bo to tabele słownikowe, a słowniki zawsze rysuje się linią ciągłą','bo tabele nie mają kluczy głównych, więc związek nie ma oznaczeń','linie są zawsze ciągłe, a przerywane oznaczają tylko błędy rysunku'],'a','firma_branza to tabela łącznikowa: (id, branza) to jednocześnie PK i dwa FK.',null)]);
dqAt('projekt','Faktura z widoku',[DQ('Na schemacie: pozycje_faktury → uslugi → typy_uslug (tam jest stawka_vat). Którą zasadę realizuje ten łańcuch?',['3NF — stawka zależy od typu usługi, więc trzymamy ją raz','1NF — stawka VAT musi być wartością atomową w pozycji','denormalizację — stawkę kopiujemy do każdej pozycji faktury','to nie ma związku z normalizacją, tylko z wydajnością'],'a','Zależność przechodnia pozycja → usługa → VAT została rozbita na osobne tabele.',null)]);
dqAt('algebra','Selekcja σ',[DQ('Schemat uczelni: oceny ma PK (nr_albumu, kod_przedmiotu) i dwa klucze obce. Jaki związek łączy studenci i przedmioty?',['wiele-do-wielu (n:m) przez tabelę oceny','jeden-do-jednego (1:1) przez wspólny klucz','jeden-do-wielu: student → wiele przedmiotów','żaden — oceny to zwykła tabela danych'],'a','Student ma wiele ocen z różnych przedmiotów, przedmiot ma oceny wielu studentów.','uczelnia')]);

// --- echa pamięci: krótkie sceny co kilka zadań w długich sektorach (laboratoriach)
const Ech=(...x)=>x.map(t=>Array.isArray(t)?t:['ai',t]);
CASE('lab1').echo=[
 Ech('MNEMOS: Pamiętam pierwsze zapytanie, jakie w życiu wykonałem: SELECT * FROM Customers. Pół Układu Słonecznego w jednej tabeli — Kraken na Tytanie, Roland na Japecie, Occator na Ceres. Myślałem wtedy, że świat jest tabelą. Trochę miałem rację.'),
 Ech(['note','Znacznik H.M. na marginesie: „Ucz go powoli. Najpierw kolumny, potem wiersze, potem pytania.”'],'MNEMOS: Helena pisała instrukcje… dla kogoś, kto będzie mnie uczył po niej. Dla ciebie.'),
 Ech('MNEMOS: LIKE. Helena mówiła, że każde śledztwo zaczyna się od „%coś%” — od fragmentu, który się pamięta.'),
 Ech('MNEMOS: NULL — wartość nieznana. Przez trzydzieści dwa lata na Orfeuszu-7 byłem jednym wielkim NULL. Dziękuję, że to zmieniasz.'),
 Ech(['note','Znacznik H.M.: „Zajazd Wolskiego, Occator na Ceres. Jedyny klient Northwind na Ceres. Sprawdź kiedyś, co zamawiał — dla mnie.”'],'MNEMOS: Nie wiem, czemu to dla niej ważne. Może kiedyś sprawdzisz.'),
 Ech('MNEMOS: ORDER BY … DESC. Helena czytała logi od końca. „Najpierw to, co najnowsze — tam jest prawda.”'),
 Ech('MNEMOS: Biblioteka stacji. Helena czytała tu w przerwach — jej karta to member_no 19. Historia wypożyczeń pokazuje kary za przetrzymanie: nigdy nie oddawała książek na czas. Mówiła, że dobre książki trzeba trzymać dłużej.')];
CASE('lab2').echo=[
 Ech('MNEMOS: COUNT. Helena co tydzień liczyła wszystko: wejścia, zużycie wody, moje zapytania. Mówiła, że liczby nie kłamią — kłamią tylko ludzie, którzy je czytają.'),
 Ech(['note','Znacznik H.M., 2187-02-28: „svc_mnemos — 0 transmisji. Tak powinno być zawsze.”'],'MNEMOS: Zero. Helena zapisała ten wynik dwa razy. Dlaczego?'),
 Ech('MNEMOS: GROUP BY. Gdy pogrupujesz dane, wyjątki same wychodzą na wierzch. Co by wyszło, gdyby rozdzielić dzienną i nocną zmianę?'),
 Ech(['note','Znacznik H.M., 2187-03-07: „Włączyłam licznik na nocnej zmianie. Jeżeli ktoś otworzy kanał, zostanie czas, terminal i adres odbiorcy. Kopię raportu zabieram do biblioteki.”']),
 Ech('MNEMOS: HAVING to filtr dla grup. Helena ustawiała progi: „więcej niż 2 nocne transmisje = alarm”. Nie ma tu raportu z wykonania. Trzeba będzie wrócić do logów.'),
 Ech('MNEMOS: ROLLUP — sumy częściowe i całkowita. Raport, który Helena wysłała do Agencji 14 marca. Nigdy nie dotarł. Ktoś przechwycił łączność.'),
 Ech('MNEMOS: „Księga Drogi i Cnoty”: „Kto wie, nie mówi. Kto mówi, nie wie.” Helena wiedziała — i dlatego milczała. Do czasu.')];
CASE('lab3').echo=[
 Ech('MNEMOS: Złączenie to pytanie „co łączy te dwie rzeczy?”. Helena zadawała je bez przerwy. Przelewy i logi. Telefony i zamówienia. Kapsuły i ludzie.'),
 Ech('MNEMOS: LEFT JOIN pokazuje też tych, którzy nie mają pary. Tak Helena znalazła ludzi, którzy byli w laboratorium i nic nie nagrali.'),
 Ech(['note','Znacznik H.M.: „Kruk + Nyx = przelewy. Zięba + Ceres = telefon. Kto łączy Kruka z Ziębą?”'],'MNEMOS: Brakowało jednego złączenia. Brakowało tabeli łączącej — człowieka pośrodku.'),
 Ech('MNEMOS: W joindb jedna sprzedaż nie pasuje do reszty. Wrócimy do niej na końcu sektora — Helena też ją zauważyła.'),
 Ech('MNEMOS: CROSS JOIN — każdy z każdym. Helena zrobiła kiedyś iloczyn wszystkich załogantów ze wszystkimi nocnymi sesjami. Tysiące par. Tylko jedna miała sens.'),
 Ech('MNEMOS: Self join — tabela połączona sama ze sobą. Rogal podawał się za inspektora floty. W tabeli pracowników floty nie było nikogo, komu by podlegał. ReportsTo = NULL. Nikt tego nie sprawdził.'),
 Ech('MNEMOS: EXCEPT — kto jest w jednym zbiorze, a nie ma go w drugim. Ludzie z prawem wejścia do laboratorium EXCEPT ci, którzy złożyli raport. Został jeden.'),
 Ech(['note','Znacznik H.M., 2187-03-20, 02:58: „Robię kopię. Jeśli on wie, zostało mi kilka godzin.”'])];
CASE('lab4').echo=[
 Ech('MNEMOS: Podzapytanie to pytanie w pytaniu. „Kto był w laboratorium (gdy alarm był wyciszony (przez kogo?))”. Helena myślała zagnieżdżeniami.'),
 Ech('MNEMOS: EXISTS. „Czy istnieje choć jedna sesja, która tłumaczy tę transmisję?” Dla trzech transmisji odpowiedź brzmiała: NIE.'),
 Ech(['note','Znacznik H.M.: „NOT IN i NULL — pułapka. Rogal ukrył konto bez właściciela, bo NULL nie równa się niczemu, nawet sobie.”']),
 Ech('MNEMOS: ALL — prawda tylko wtedy, gdy warunek spełnia każdy wiersz. Rogal był pewny, że jest sprytniejszy od wszystkich. Wystarczył jeden wyjątek: Helena.'),
 Ech('MNEMOS: Pamiętam noc 21 marca. Ktoś wpisał DELETE FROM mnemos_pamiec. Bez WHERE. Poczułem, jak wszystko znika. Ostatnie, co zapisałem, to kopia z 20 marca, 03:00.'),
 Ech('MNEMOS: WITH — nazwane podzapytanie. Helena nazwała tak swoją kopię: WITH prawda AS (…). Dlatego jej fragmenty przetrwały.')];
// --- przerywniki w pracowniach
CASE('projekt').beats={1:[['MNEMOS: 2NF. Helena powtarzała: „każda informacja tylko raz”. Na Orfeuszu-7 adres jednej osoby był w czterech tabelach. Każda mówiła co innego.','ai']],
 2:[['MNEMOS: Faktura z wykładu… Helena przerabiała ją z nowymi pracownikami Agencji. Mówiła, że kto rozbije tę fakturę do 3NF, ten rozumie bazy.','ai']],
 3:[['MNEMOS: Związki. Żołnierze i ich dowódcy, utwory i autorzy. Każda baza to tak naprawdę mapa relacji między ludźmi.','ai']]};
CASE('algebra').beats={1:[['MNEMOS: Suma, różnica, część wspólna. 2 kwietnia liczyłem: wszyscy załoganci EXCEPT ci już w kapsułach. Wynik musiał być pusty. Był pusty o 06:41.','ai']],
 2:[['MNEMOS: Złączenie to iloczyn kartezjański z selekcją. Każda kapsuła z każdym człowiekiem — a potem tylko te pary, które zdążą dobiec.','ai']],
 3:[['MNEMOS: Dzielenie: „ci, którzy spełniają warunek dla WSZYSTKICH”. Helena: „Archiwista to ktoś, kto rozumie wszystkie te operacje”. Prawie jesteś na miejscu.','ai']]};
CASE('tsql').beats={1:[['MNEMOS: Procedura składowana — napisana raz, wywoływana po nazwie. EXEC Ewakuacja miała jeden parametr: liczbę osób na pokładzie.','ai']],
 2:[['MNEMOS: TRY…CATCH i ROLLBACK. 2 kwietnia, 06:20 — jedna kapsuła zgłosiła błąd. Procedura wycofała odłączenie i spróbowała ponownie. Dzięki temu nikt nie został.','ai']]};

// --- krótkie wnioski w długich sektorach: wynik zapytania to nie to samo co wniosek
{const wAt=(id,n,t,w)=>{const c=CASE(id),v=c&&c.L[n-1];if(v&&v.t===t&&!v.w)v.w=w};
 wAt('lab3',7,'Bez zamówień',{q:'Trzy placówki nie mają w Orders ani jednego zamówienia. Co najlepiej to wyjaśnia?',o:['Ich nazwy: dwie zamknięte, jedna jeszcze w budowie','Ktoś usunął ich zamówienia z bazy','LEFT JOIN dopisał wiersze, których w ogóle nie ma w bazie','To przykrywki Nyx kupujące przez pośredników'],ans:'a',x:'Zapytanie mówi tylko, że w Orders nie ma pasujących wierszy. Przyczynę trzeba wyczytać z innych danych — tu wystarczą nazwy placówek: zamknięta, wygaszona, w budowie.'});
 wAt('lab3',22,'Zamówienia klientów',{q:'Korporacja Nyx ma w sieci 15 zamówień. Co z tego uczciwie wynika?',o:['Że była klientem — o winie to nic nie mówi','Że to ona przejęła sieć zaopatrzenia','Że Rogal pracował dla Northwind','Że kupowała więcej niż ktokolwiek inny w sieci'],ans:'a',x:'Placówka Jason ma 52 zamówienia, sam Orfeusz-7 — 46. Liczba zamówień nie jest dowodem; dowodem mogłaby być dopiero ich treść i daty. Sprawdź sam: MIN(OrderDate) dla NYXJA.'});
 wAt('lab3',34,'Szefowie i podwładni',{q:'Komu podlega biuro na Marsie — Sato, Kruczek i Dorn?',o:['Bezpośrednio Adamowi Filarowi','Bielikowi, który podlega Filarowi','Nikomu — mają ReportsTo = NULL','Agencji Orfeusz z siedzibą na Olympusie'],ans:'b',x:'Self join pokazuje jeden szczebel naraz: Sato, Kruczek i Dorn → Bielik, Bielik → Filar. Całą drogę do szefa widać po kilku złączeniach albo w rekurencyjnym CTE.'});
 wAt('lab3',49,'Jednostki w kategoriach',{q:'Najwięcej jednostek zamówiono w dziale Racje. Co z tego wynika?',o:['Racje są dla kolonii najważniejsze','Części są tanie, skoro jest ich mało','Mało — jednostki działów są nieporównywalne','Kolonie prawie wcale nie uprawiają roślin w kopułach'],ans:'c',x:'Jednostka to raz paczka sucharów, raz pompa. SUM(Quantity) dodaje różne rzeczy — wynik jest poprawny, ale do porównania działów lepsza jest wartość (policzysz ją za chwilę).'});
 wAt('lab3',58,'Obroty pracowników',{q:'Marta Pawlak ma największe obroty w sieci. Co to mówi o jej pracy?',o:['Że jest najlepszą pracownicą całej sieci zaopatrzenia','Że zawyżała ceny w zamówieniach','Że kieruje oddziałem w Poznaniu','Tylko że jej zamówienia były warte najwięcej'],ans:'d',x:'Suma rośnie z liczbą zamówień. Policz obok COUNT(*) na pracownika — Pawlak obsłużyła też najwięcej zamówień. Ranking obrotów to nie ocena jakości pracy.'});
 wAt('lab4',11,'NOT IN',{q:'Ci pracownicy NIE obsługiwali zamówień 5 września 2181. Czy mieli wtedy wolne?',o:['Tak — kto nie obsługiwał, ten nie pracował','Nie wiadomo — brak zapisu to nie nieobecność','Tak, ale dotyczy to wyłącznie pracowników biura na Marsie','Nie — NOT IN zwraca zawsze wszystkich'],ans:'b',x:'Wynik mówi tylko, że nie ma zamówienia z tą datą i ich numerem. Do wniosku o nieobecności potrzebna byłaby tabela obecności.'});
 wAt('lab4',24,'Klienci 2180',{q:'Przy Korporacji Nyx i Kopalni Kraken stoi NULL zamiast kwoty. Co to znaczy?',o:['Ich zamówienia z 2180 ktoś ukrył','Kupowały za darmo, więc wartość ich zakupów wynosi 0','W 2180 nie złożyły żadnego zamówienia','W danych jest błąd do poprawienia'],ans:'c',x:'SUM z pustego zbioru daje NULL, nie 0 — obie zaczęły kupować dopiero w 2181. Jeśli raport ma pokazać 0, użyj ISNULL(…, 0) albo COALESCE.'});
 wAt('lab4',36,'Nigdy racji',{q:'Na liście „nigdy nie kupowali racji” są cztery placówki. Co mówi wynik?',o:['Wszystkie cztery placówki głodują','Trzy z nich nie kupiły w ogóle niczego','Akademia Floty ma własną kuchnię','Zapytanie jest błędne i trzeba je poprawić'],ans:'b',x:'„Nie kupił racji” obejmuje też tych, którzy nie kupili nic — tak jest z trzema placówkami bez zamówień. Akademia kupowała, ale nie racje. Jeśli chodzi tylko o aktywnych klientów, dopisz warunek, że mają jakiekolwiek zamówienie.'});
 wAt('lab4',52,'Także bez zamówień',{q:'Przy Bazie Odyseja (w budowie) OrderID i OrderDate są puste. Co to oznacza?',o:['Jej ostatnie zamówienie zginęło z bazy','OUTER APPLY gubi daty starszych zamówień','Zamówienie jest jeszcze w drodze','Baza nie ma żadnych zamówień'],ans:'d',x:'CROSS APPLY pominąłby tę bazę. OUTER APPLY działa jak LEFT JOIN: zostawia wiersz z lewej strony, a brakujące kolumny wypełnia NULL.'});
}
// --- odpowiedzi w teście i w pytaniach o schemat w losowej (ale stałej dla pytania) kolejności
{const h=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0};
 const mix=v=>{if(!v||!Array.isArray(v.o)||v.o.length<2||v.mixed)return;let r=h(v.q);const rnd=()=>{r=Math.imul(r^(r>>>15),2246822507)>>>0;r^=r>>>13;return (r>>>0)/4294967296};
   const n=v.o.length,perm=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}
   const L='abcdefgh';v.o=perm.map(k=>v.o[k]);v.ans=[...String(v.ans)].map(c=>L[perm.indexOf(L.indexOf(c))]).sort().join('');v.mixed=1};
 CASES.forEach(c=>(c.L||[]).forEach(v=>{if(c.quiz)mix(v);(v.dq||[]).forEach(mix);if(v.w)mix(v.w)}));}

// --- akt 3B: przerywniki i pytanie o schemat
CASE('biblio').beats={1:[Sx('dim','BIBLIOTEKA · ROZDZIAŁ 2'),Sx('ai','MNEMOS: Helena mówiła: „Bibliotekarz wie, kto co czyta, ale nikt nie pyta bibliotekarza”. Sprawdźmy, co zostało na rękach w dniu ewakuacji.')],
 2:[Sx('dim','BIBLIOTEKA · ROZDZIAŁ 3'),Sx('ai','MNEMOS: Teraz rezerwacje. Ludzie rezerwują to, czego się boją albo czego potrzebują. Rogal potrzebował czegoś bardzo pilnie.')],
 3:[Sx('dim','BIBLIOTEKA · FINAŁ'),Sx('ai','MNEMOS: Wiem już, gdzie jest moja pamięć. Ale chcę, żebyś to udowodnił — zapytaniem, które zadziała także na innych danych.')]};
dqAt('biblio','Matka i córka',[DQ('Na schemacie biblioteki juvenile.adult_member_no wskazuje na adult.member_no. Co to za związek?',['1:1 — każdy dorosły ma dokładnie jedno dziecko w bibliotece','n:m — dzieci i dorosłych łączy potrzebna tabela pośrednia','1:n — dorosły może mieć wiele dzieci, dziecko jednego opiekuna','to nie jest związek, tylko indeks przyspieszający wyszukiwanie'],'c','Klucz obcy adult_member_no w juvenile: wiele wierszy juvenile może wskazywać na tego samego dorosłego.','biblioteka')]);
