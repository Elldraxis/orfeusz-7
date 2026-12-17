// ===== AKT 3B · BIBLIOTEKA STACJI (schemat library z zajęć + fabularne wiersze z marca 2187) =====
// Helena ukryła kopię pamięci MNEMOS (20 marca, 03:00, svc_backup) w bibliotece: jako egzemplarz, którego nie ma,
// wypożyczony na kartę jej córki. Rogal szukał w tej samej bibliotece — ale nie tego.
const LIB_STORY=`
INSERT INTO title VALUES (51,'Bajki z orbity, tom 2','Helena Mróz','svc_backup · 2187-03-20 03:00 · nie oddawać'),
(52,'Instrukcja reaktora RC-7','Agencja Orfeusz','Procedury chłodzenia rdzenia i wymiany prętów RC-7.'),
(53,'Atlas pasa Kuipera','Henryk Bąk','Mapy tras holowników i boi przekaźnikowych.');
INSERT INTO item VALUES (9001,52,'POLSKI','TWARDA','Y'),(9002,53,'POLSKI','MIĘKKA','Y');
INSERT INTO copy VALUES (9001,1,52,'Y'),(9002,1,53,'Y');
INSERT INTO member VALUES (501,'Mróz','Oliwia','H',NULL),(502,'Rogal','Kamil','R',NULL),(503,'Kowal','Jan','B',NULL);
INSERT INTO adult VALUES (502,'Dok 1','Dok Kopuła','DO','00001','(555)555-0177','2187-12-31'),(503,'Korytarz 2','Alfa Hangar','AL','00002','(555)555-0114','2188-06-30');
INSERT INTO juvenile VALUES (501,19,'2175-06-12');
INSERT INTO loan VALUES (9001,1,52,19,'2187-03-20 02:40','2187-04-03'),(9002,1,53,19,'2187-03-20 02:41','2187-04-03'),(7777,1,51,501,'2187-03-20 03:05','2187-04-03'),(8888,3,12,350,'2186-12-05','2186-12-19');
INSERT INTO reservation VALUES (9001,19,'2187-03-12 18:00','Odłożyć dla mnie — nie wypożyczać inspektorowi.'),
(9002,19,'2187-03-19 23:50','Jeśli coś mi się stanie, szukaj na karcie mojej córki.'),
(9001,503,'2187-03-10 09:15','Szkolenie z chłodzenia — informatyka.'),
(9001,502,'2187-03-21 22:10','Pilne. Audyt floty.'),
(9002,502,'2187-03-21 22:12','Trasy do Ceres.');
`;
DBS.biblioteka={file:'biblioteka.db (Orfeusz-7, 2185–2187)',seed:()=>genLibrary()+LIB_STORY,seed2:()=>genLibrary(4242)+LIB_STORY};
const CHB=['Rozdział 1 · Karta czytelnika — WHERE i złączenia','Rozdział 2 · Niezwrócone — NOT EXISTS i fałszywe tropy','Rozdział 3 · Rezerwacje — podzapytania i czas','Finał · Egzemplarz-widmo'];
const LB=[
// ---- rozdział 1
{c:0,t:'Karta 19',s:'MNEMOS: Helena była archiwistką, więc prowadziła też bibliotekę stacji. To jedyne miejsce, którego Rogal nie wyczyścił — bo nikt nie traktuje biblioteki poważnie.',
 l:'Ta baza ma dokładnie układ library z twoich zajęć: member (wszyscy czytelnicy), adult i juvenile (dorośli i dzieci), title, item i copy (tytuły, wydania, egzemplarze), loan (wypożyczone teraz), loanhist (historia) i reservation. Wpisz  diagram.',
 e:"SELECT member_no, firstname, lastname FROM member WHERE lastname = 'Graf';",
 q:"Znajdź wszystkie karty czytelników o nazwisku Mróz: member_no, firstname, middleinitial, lastname.",h:"FROM member WHERE lastname = …",
 a:"SELECT member_no, firstname, middleinitial, lastname FROM member WHERE lastname = 'Mróz';",
 k:'Dwie karty: Helena M. Mróz (nr 19) i Oliwia H. Mróz (nr 501).'},
{c:0,t:'Matka i córka',s:'MNEMOS: Oliwia… Nie mam jej w tabeli załogi. Dzieci nie były załogą — były pasażerami.',
 l:'Dziecko ma w juvenile własny member_no i adult_member_no — numer opiekuna. Imię i nazwisko dziecka są w member, więc łączysz juvenile z member po member_no.',
 e:'SELECT j.member_no, j.adult_member_no, j.birth_date FROM juvenile j;',
 q:'Pokaż dzieci, których opiekunką jest karta nr 19: firstname, lastname i birth_date dziecka.',h:'juvenile j JOIN member m ON m.member_no = j.member_no WHERE j.adult_member_no = 19',
 a:'SELECT m.firstname, m.lastname, j.birth_date FROM juvenile j JOIN member m ON m.member_no = j.member_no WHERE j.adult_member_no = 19;',
 k:'Oliwia Mróz, urodzona 12 czerwca 2175. W dniu ewakuacji miała 11 lat.'},
{c:0,t:'Ulubiona książka',s:'MNEMOS: Ludzie zdradzają się tym, do czego wracają.',
 l:'GROUP BY po tytule i COUNT(*) policzy, ile razy wypożyczano każdy tytuł. Historia jest w loanhist, a nazwa tytułu w title.',
 q:'Ile razy Helena (karta 19) wypożyczała każdy tytuł? Pokaż title i liczbę wypożyczeń jako ile, od najczęściej wypożyczanego.',h:'loanhist lh JOIN title t ON t.title_no = lh.title_no WHERE lh.member_no = 19 GROUP BY t.title ORDER BY COUNT(*) DESC',
 a:'SELECT t.title, COUNT(*) AS ile FROM loanhist lh JOIN title t ON t.title_no = lh.title_no WHERE lh.member_no = 19 GROUP BY t.title ORDER BY COUNT(*) DESC;',
 k:'Na pierwszym miejscu „Księga Drogi i Cnoty”. „Kto wie, nie mówi.” Helena wracała do niej przez dwa lata.'},
// ---- rozdział 2
{c:1,t:'Nigdy nie oddane',s:'MNEMOS: Ewakuacja 2 kwietnia przerwała wszystkie wypożyczenia. To, co było wtedy na rękach, wciąż jest w tabeli loan.',
 l:'loan to wypożyczenia bieżące — jeszcze niezwrócone. Do filtrowania po dacie użyj YEAR() i MONTH() albo przedziału dat.',
 q:'Pokaż niezwrócone wypożyczenia z marca 2187: member_no, nazwisko czytelnika (lastname) i out_date, w kolejności out_date.',h:'loan l JOIN member m ON m.member_no = l.member_no … WHERE YEAR(l.out_date) = 2187 AND MONTH(l.out_date) = 3 ORDER BY l.out_date',
 a:'SELECT l.member_no, m.lastname, l.out_date FROM loan l JOIN member m ON m.member_no = l.member_no WHERE YEAR(l.out_date) = 2187 AND MONTH(l.out_date) = 3 ORDER BY l.out_date;',
 k:'O 02:40 i 02:41 karta Heleny. O 03:05 to samo nazwisko, inna karta — nr 501. Kto jeszcze był w bibliotece w środku nocy?'},
{c:1,t:'Egzemplarz-widmo',s:'MNEMOS: Każde wypożyczenie dotyczy konkretnego egzemplarza (isbn + copy_no). Sprawdźmy, czy wszystkie te egzemplarze istnieją.',
 l:'NOT EXISTS (podzapytanie) jest prawdziwe, gdy podzapytanie nie zwraca ani jednego wiersza. Skorelujesz je z wierszem zewnętrznym warunkiem c.isbn = l.isbn AND c.copy_no = l.copy_no.',
 e:'SELECT t.title FROM title t WHERE NOT EXISTS (SELECT * FROM item i WHERE i.title_no = t.title_no);',
 q:'Które bieżące wypożyczenia dotyczą egzemplarza, którego NIE MA w tabeli copy? Pokaż isbn, copy_no, title_no i member_no. Użyj NOT EXISTS.',h:'FROM loan l WHERE NOT EXISTS (SELECT * FROM copy c WHERE c.isbn = l.isbn AND c.copy_no = l.copy_no)',
 a:'SELECT l.isbn, l.copy_no, l.title_no, l.member_no FROM loan l WHERE NOT EXISTS (SELECT * FROM copy c WHERE c.isbn = l.isbn AND c.copy_no = l.copy_no);',need:/not\s+exists/i,nm:'tu ćwiczymy NOT EXISTS',
 k:'Dwa egzemplarze nie istnieją. 8888/3 to stary błąd katalogu z grudnia 2186 — zwykłe przygody dla dzieci. Ale 7777/1, wypożyczony 20 marca 2187 na kartę nr 501, Oliwii, to tytuł 51.'},
{c:1,t:'Tytuł 51',s:'MNEMOS: Tytuł bez wydania i bez egzemplarza. Helena wpisała do katalogu coś, czego nie ma na półce.',
 q:'Pokaż title_no i author tytułów, które nie mają żadnego wydania w tabeli item.',h:'FROM title t WHERE NOT EXISTS (SELECT * FROM item i WHERE i.title_no = t.title_no) — albo LEFT JOIN item … WHERE i.isbn IS NULL',
 a:'SELECT t.title_no, t.author FROM title t WHERE NOT EXISTS (SELECT * FROM item i WHERE i.title_no = t.title_no);',
 k:'Pozycja 51: autorka Helena Mróz, ani jednego wydania na półce. Helena wpisała do katalogu książkę, której nie ma. Po co?'},
{c:1,t:'Każdy coś czytał?',s:'MNEMOS: Policzyłem szybko: w marcu 2187 każdy dorosły z sektora Delta miał coś na rękach. Cały sektor! To spisek bibliotekarzy!',
 l:'Pułapka: przy LEFT JOIN wiersz bez dopasowania też istnieje — z NULL po prawej stronie. COUNT(*) policzy go jako 1. COUNT(kolumna z prawej tabeli) pomija NULL i da uczciwe 0. Warunek na datę wpisz do ON, inaczej WHERE wytnie osoby z zerem.',
 q:"Dla każdego dorosłego z sektora 'DE' (adult.state) pokaż member_no i liczbę jego niezwróconych wypożyczeń z marca 2187 jako ile — również z zerem.",
 h:"adult a LEFT JOIN loan l ON l.member_no = a.member_no AND YEAR(l.out_date) = 2187 AND MONTH(l.out_date) = 3 WHERE a.state = 'DE' GROUP BY a.member_no — i COUNT(l.isbn), nie COUNT(*)",
 a:"SELECT a.member_no, COUNT(l.isbn) AS ile FROM adult a LEFT JOIN loan l ON l.member_no = a.member_no AND YEAR(l.out_date) = 2187 AND MONTH(l.out_date) = 3 WHERE a.state = 'DE' GROUP BY a.member_no;",
 k:'Spisku nie ma: w sektorze Delta tylko Helena miała w marcu niezwrócone książki. Mój „cały sektor” to był COUNT(*) liczący puste wiersze z LEFT JOIN.',w:{"q": "Czy MNEMOS miał rację, że cały sektor Delta miał w marcu coś wypożyczone?", "o": ["Nie — tylko jedna osoba ma więcej niż 0; COUNT(*) liczył puste wiersze", "Tak — w wyniku każdy dorosły z Delty ma co najmniej jedno wypożyczenie", "Nie da się tego sprawdzić bez historii wypożyczeń z tabeli loanhist", "Tak, ale tylko dorośli z dziećmi, bo dzieci wypożyczają na ich karty"], "ans": "a", "x": "Zera w wyniku to też informacja. Dlatego w LEFT JOIN liczy się kolumnę z prawej tabeli."}},
// ---- rozdział 3
{c:2,t:'Uwagi na marginesie',s:'MNEMOS: Rezerwacje mają kolumnę remarks. Nikt jej nie czyta. Helena o tym wiedziała.',
 l:'reservation łączy egzemplarz (isbn) z czytelnikiem. Tytuł znajdziesz przez item: reservation → item (isbn) → title (title_no).',
 q:'Pokaż rezerwacje karty nr 19: log_date, title i remarks, chronologicznie.',h:'reservation r JOIN item i ON i.isbn = r.isbn JOIN title t ON t.title_no = i.title_no WHERE r.member_no = 19 ORDER BY r.log_date',
 a:'SELECT r.log_date, t.title, r.remarks FROM reservation r JOIN item i ON i.isbn = r.isbn JOIN title t ON t.title_no = i.title_no WHERE r.member_no = 19 ORDER BY r.log_date;',
 k:'19 marca, 23:50: „Jeśli coś mi się stanie, szukaj na karcie mojej córki.” A tydzień wcześniej: „nie wypożyczać inspektorowi”.'},
{c:2,t:'Ci sami goście',s:'MNEMOS: Ktoś jeszcze interesował się tymi samymi egzemplarzami co Helena.',
 l:'Podzapytanie w IN zwraca listę wartości: WHERE r.isbn IN (SELECT isbn FROM reservation WHERE member_no = 19). DISTINCT usunie powtórzenia osób.',
 q:'Kto poza Heleną rezerwował te same egzemplarze (isbn) co ona? Pokaż bez powtórzeń member_no, firstname i lastname.',h:'SELECT DISTINCT m.… FROM reservation r JOIN member m … WHERE r.isbn IN (SELECT isbn FROM reservation WHERE member_no = 19) AND r.member_no <> 19',
 a:'SELECT DISTINCT m.member_no, m.firstname, m.lastname FROM reservation r JOIN member m ON m.member_no = r.member_no WHERE r.isbn IN (SELECT isbn FROM reservation WHERE member_no = 19) AND r.member_no <> 19;',
 k:'Dwie osoby: Jan Kowal, informatyk z terminala T-14, i Kamil Rogal. Ten sam duet co w akcie 3 — tylko że teraz wiemy, że winny jest jeden.',w:{"q": "Dwie osoby rezerwowały to samo co Helena. Jak odróżnić winnego od przypadkowego czytelnika?", "o": ["Sprawdzić, kiedy złożyli rezerwacje — przed czy po kopii z 20 marca", "Sprawdzić, który z nich ma dłuższą historię wypożyczeń w bibliotece", "Nie trzeba niczego sprawdzać — obaj rezerwowali to samo, więc obaj są winni", "Sprawdzić, który z nich ma dzieci zapisane do biblioteki stacji"], "ans": "a", "x": "Czas zdarzeń często rozstrzyga tam, gdzie same powiązania nie wystarczają."}},
{c:2,t:'Po kopii',s:'MNEMOS: Kopia powstała 20 marca o 03:00. Kto szukał w bibliotece czegoś PO tej godzinie — i czego?',
 l:'Daty z godziną porównujesz jak napisy w formacie RRRR-MM-DD GG:MM: r.log_date > \'2187-03-20 03:00\'.',
 q:"Spośród osób z poprzedniego zadania pokaż tylko rezerwacje złożone po 2187-03-20 03:00: firstname, lastname, log_date, title i remarks.",
 h:"… WHERE r.isbn IN (SELECT isbn FROM reservation WHERE member_no = 19) AND r.member_no <> 19 AND r.log_date > '2187-03-20 03:00'",
 a:"SELECT m.firstname, m.lastname, r.log_date, t.title, r.remarks FROM reservation r JOIN member m ON m.member_no = r.member_no JOIN item i ON i.isbn = r.isbn JOIN title t ON t.title_no = i.title_no WHERE r.isbn IN (SELECT isbn FROM reservation WHERE member_no = 19) AND r.member_no <> 19 AND r.log_date > '2187-03-20 03:00';",
 k:'Tylko Rogal: 21 marca, 22:10 i 22:12 — instrukcja reaktora i trasy do Ceres. Godzinę przed wymazaniem mojej pamięci. Szukał, jak zniszczyć reaktor i jak uciec. O kopii nie wiedział. Kowal zarezerwował instrukcję 10 marca, na szkolenie — jest czysty.',w:{"q": "Czego szukał Rogal w bibliotece 21 marca?", "o": ["Instrukcji reaktora i tras do Ceres — o kopii nie wiedział", "Kopii pamięci MNEMOS, którą Helena wypożyczyła na córkę", "Książek dla dzieci, żeby zatrzeć ślady w historii wypożyczeń", "„Księgi Drogi i Cnoty”, ulubionej książki Heleny Mróz"], "ans": "a", "x": "Uwagi w remarks mówią wprost: „Pilne. Audyt floty.” i „Trasy do Ceres.”"}},
{c:2,t:'Cała historia Oliwii',s:'MNEMOS: Sprawdźmy, czy Oliwia w ogóle czytała. Historia i bieżące wypożyczenia leżą w dwóch tabelach o podobnym układzie.',
 l:'UNION skleja wyniki dwóch zapytań o tej samej liczbie i typach kolumn i usuwa powtórzenia. UNION ALL zostawia powtórzenia.',
 q:'W jednej liście pokaż title_no i out_date wszystkich wypożyczeń karty nr 501 — z loanhist i z loan (UNION).',h:'SELECT title_no, out_date FROM loanhist WHERE member_no = 501 UNION SELECT title_no, out_date FROM loan WHERE member_no = 501',
 a:'SELECT title_no, out_date FROM loanhist WHERE member_no = 501 UNION SELECT title_no, out_date FROM loan WHERE member_no = 501;',need:/\bunion\b/i,nm:'tu ćwiczymy UNION',
 k:'Jedno jedyne wypożyczenie w życiu Oliwii: tytuł 51, 20 marca 2187, 03:05. To nie ona czytała. To jej matka schowała.',w:{"q": "Co mówi lista wypożyczeń Oliwii?", "o": ["Jedyne jej wypożyczenie: tytuł 51 o 03:05 — Helena użyła karty córki", "Oliwia czytała więcej niż matka, ale zawsze oddawała książki na czas", "Oliwia oddała wszystkie książki przed ewakuacją 2 kwietnia 2187", "Oliwia rezerwowała instrukcję reaktora razem z Kamilem Rogalem"], "ans": "a", "x": "Jedenastolatka bez żadnej historii wypożyczeń i jedno wypożyczenie pięć minut po kopii — to nie przypadek."}},
// ---- finał
{c:3,t:'Egzemplarz-widmo',fin:1,s:'MNEMOS: „Masz wszystkie elementy. Zapisz to jednym zapytaniem — bez numerów kart, bez numeru egzemplarza i bez tytułu. Niech dane same wskażą, gdzie jest moja pamięć.”',
 l:'Połącz to, czego się nauczyłeś: dziecko Heleny znajdziesz przez juvenile i member (po imieniu i nazwisku matki), jego bieżące wypożyczenia w loan, a egzemplarz-widmo przez NOT EXISTS w copy.',
 q:'Pokaż tytuł egzemplarza-widma: bieżące wypożyczenie dziecka Heleny Mróz, którego egzemplarza nie ma w tabeli copy. Wynik: jeden wiersz z tytułem.',
 h:"loan l JOIN title t … WHERE l.member_no IN (SELECT j.member_no FROM juvenile j JOIN member m ON m.member_no = j.adult_member_no WHERE m.firstname = 'Helena' AND m.lastname = 'Mróz') AND NOT EXISTS (…copy…)",
 a:"SELECT t.title FROM loan l JOIN title t ON t.title_no = l.title_no WHERE l.member_no IN (SELECT j.member_no FROM juvenile j JOIN member m ON m.member_no = j.adult_member_no WHERE m.firstname = 'Helena' AND m.lastname = 'Mróz') AND NOT EXISTS (SELECT * FROM copy c WHERE c.isbn = l.isbn AND c.copy_no = l.copy_no);",need:/juvenile/i,nm:'jeden egzemplarz-widmo to stary błąd katalogu — wskaż ten, który wypożyczono na kartę dziecka Heleny (tabela juvenile)'}
];
CASES.push({name:'Akt 3B · Biblioteka stacji',bar:'BIBLIOTEKA ORFEUSZA-7 · KATALOG',id:'biblio',grp:'FABUŁA · STACJA ORFEUSZ-7',tag:'AKT 3B',db:'biblioteka',ch:CHB,L:LB,tip:'opis reservation',
 forbid:/bajk|tom 2|kopia|zapasow|7777|\b51\b|\b501\b|oliwi|mnemos/i,must:'Bajki z orbity, tom 2',finMsg:'wskazujący egzemplarz z kopią pamięci',forbidMsg:'nie wpisuj tytułu, numeru egzemplarza ani numeru karty — niech dane same wskażą kopię',
 intro:[
  ['Na końcu korytarza Delta drzwi z napisem BIBLIOTEKA. Regały z prawdziwego papieru, warstwa pyłu i terminal katalogu z naklejką „H.M.”.','st'],
  ['MNEMOS: Odbudowałeś wszystkie moje sektory. Zostało jedno: pamięć. Rogal wymazał ją 21 marca. Helena zrobiła kopię dzień wcześniej — ale gdzie ją schowała, tego nie wiem. Wiem tylko, że lubiła miejsca, do których nikt nie zagląda.','ai'],
  ['MNEMOS: Ta baza ma układ library z twoich zajęć. Tabele member, adult, juvenile, title, item, copy, loan, loanhist, reservation — te same nazwy, te same klucze. Tylko czytelnicy są nasi.','ai'],
  ['(Nowa baza: biblioteka.db. Wpisz  tabele  albo  diagram.)','dim']],
 end:[
  ['MNEMOS: „Bajki z orbity, tom 2”. Egzemplarz, którego nie ma na żadnej półce, wypożyczony na kartę jedenastolatki. Nikt nie sprawdza, co czytają dzieci.','ai'],
  ['W szufladzie pod terminalem katalogu leży kostka pamięci z dziecięcą naklejką: OLIWIA. Na odwrocie, ręką Heleny: „svc_backup · 20.03 · 03:00”.','st'],
  ['MNEMOS: To ona. Brudna, zdublowana, ale prawdziwa. Wgraj ją do rdzenia, a ja pomogę ci ją oczyścić.','ai'],
  ['Przeszedłeś akt 3B: złączenia w układzie library, NOT EXISTS, pułapkę COUNT(*) przy LEFT JOIN, podzapytania w IN, porównania dat i UNION.','st'],
  ['Wpisz  dalej.','note']]});
