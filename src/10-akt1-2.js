{
const $=s=>document.querySelector(s);
const out=$('#out'),inp=$('#in'),stat=$('#stat');
const KEY='orfeusz7-v1';

const SEED1=`
CREATE TABLE dziennik(id INTEGER PRIMARY KEY, data TEXT, typ TEXT, modul TEXT, opis TEXT, status TEXT);
INSERT INTO dziennik VALUES
(1,'2187-02-02','awaria','Szklarnia','Pęknięta rura nawadniania przy grządce 4.','zamknięte'),
(2,'2187-02-19','naruszenie','Magazyn','Z magazynu zniknęły dwie racje czekolady.','otwarte'),
(3,'2187-03-03','usterka','Sektor Beta','Wentylator w korytarzu hałasuje do 3:00.','zamknięte'),
(4,'2187-03-14','naruszenie','Laboratorium B','Z sejfu w laboratorium B zniknęła Próbka X-13. Świadkowie: mężczyzna z kajuty o najwyższym numerze w sektorze Alfa oraz kobieta z sektora Beta, której imię zaczyna się na „Ew”.','otwarte'),
(5,'2187-03-14','awaria','Sektor Omega','Zwarcie w panelu oświetlenia.','otwarte'),
(6,'2187-03-21','anomalia','Łączność','Nieautoryzowana transmisja do statku spoza floty.','otwarte'),
(7,'2187-03-28','naruszenie','Sektor Delta','Ktoś otworzył cudzą szafkę osobistą.','otwarte'),
(8,'2187-04-01','usterka','Sektor Alfa','Drzwi kajuty 21 zacinają się.','zamknięte'),
(9,'2187-04-02','alarm','Cała stacja','Awaria reaktora. Ewakuacja załogi. Terminal przechodzi w tryb uśpienia.','otwarte');

CREATE TABLE kapsuly(id INTEGER PRIMARY KEY, model TEXT, kolor TEXT, kod TEXT);
INSERT INTO kapsuly VALUES
(1,'Wróbel-2','czerwona','OR-18822'),(2,'Sokół','srebrna','OR-72110'),(3,'Sokół','srebrna','OR-41207'),
(4,'Jaskółka','biała','OR-4E001'),(5,'Sokół','srebrna','OR-4K882'),(6,'Albatros','zielona','OR-10001'),
(7,'Wróbel-2','czarna','OR-55310'),(8,'Sokół','srebrna','OR-47031'),(9,'Albatros','granatowa','OR-90021'),
(10,'Sokół','srebrna','OX-41555'),
(11,'Feniks','złota','OR-00001');

CREATE TABLE zaloga(id INTEGER PRIMARY KEY, imie TEXT, nazwisko TEXT, wiek INTEGER, stanowisko TEXT, sektor TEXT, kajuta INTEGER, kapsula_id INTEGER REFERENCES kapsuly(id));
INSERT INTO zaloga VALUES
(1,'Anna','Nowak',34,'lekarka','Alfa',3,NULL),
(2,'Piotr','Zając',52,'pilot','Alfa',12,1),
(3,'Irena','Wróbel',23,'stażystka biologii','Beta',5,NULL),
(4,'Zofia','Lis',61,'kucharka','Gamma',2,3),
(5,'Ewa','Mazur',45,'farmaceutka','Delta',9,2),
(6,'Jan','Kowal',38,'informatyk','Alfa',21,4),
(7,'Marta','Dudek',29,'technik mesy','Beta',7,NULL),
(8,'Ludwik','Graf',70,'kwatermistrz','Omega',1,6),
(9,'Henryk','Bąk',66,'radiooperator','Alfa',47,NULL),
(10,'Ewa','Kos',31,'mechanik','Alfa',30,NULL),
(11,'Robert','Sikora',47,'oficer bezpieczeństwa','Omega',14,7),
(12,'Tomasz','Wilk',36,'fotograf naukowy','Gamma',11,8),
(13,'Karolina','Pawlak',27,'kierowniczka laboratorium','Beta',18,NULL),
(14,'Adam','Lewandowski',55,'logistyk','Delta',3,9),
(15,'Natalia','Grab',41,'inżynier konstrukcji','Alfa',39,NULL),
(16,'Bartosz','Czajka',19,'kadet','Beta',2,NULL),
(17,'Damian','Kruk',41,'technik zabezpieczeń','Gamma',8,5),
(18,'Wiktor','Sroka',33,'kucharz','Omega',6,NULL),
(19,'Helena','Mróz',58,'archiwistka','Delta',15,NULL),
(20,'Kamil','Rogal',28,'inspektor floty (gość)','Dok',4,NULL),
(21,'Ewelina','Szyszko',50,'botaniczka','Beta',12,NULL),
(22,'Oskar','Wiśniewski',44,'pilot promu','Alfa',8,10);

CREATE TABLE logi_dostepu(id INTEGER PRIMARY KEY, osoba_id INTEGER REFERENCES zaloga(id), modul TEXT, data TEXT, wejscie TEXT, wyjscie TEXT);
INSERT INTO logi_dostepu VALUES
(1,17,'Laboratorium B','2187-03-01','14:05','15:50'),
(2,3,'Laboratorium B','2187-03-01','10:00','12:00'),
(3,4,'Laboratorium B','2187-03-03','11:20','12:10'),
(4,3,'Laboratorium B','2187-03-05','10:00','12:00'),
(5,17,'Laboratorium B','2187-03-07','13:10','15:30'),
(6,21,'Laboratorium B','2187-03-07','13:00','14:00'),
(7,12,'Laboratorium B','2187-03-07','09:00','11:45'),
(8,1,'Laboratorium B','2187-03-07','10:30','11:30'),
(9,16,'Laboratorium B','2187-03-07','12:00','12:15'),
(10,13,'Laboratorium B','2187-03-07','08:00','16:00'),
(11,17,'Laboratorium B','2187-03-10','16:00','17:45'),
(12,3,'Laboratorium B','2187-03-12','10:00','12:00'),
(13,17,'Laboratorium B','2187-03-14','19:20','21:55'),
(14,20,'Laboratorium B','2187-03-14','18:00','19:00'),
(15,11,'Laboratorium B','2187-03-14','14:00','22:00'),
(16,13,'Laboratorium B','2187-03-14','08:00','16:00'),
(17,7,'Mesa','2187-03-14','16:00','23:00'),
(18,14,'Mesa','2187-03-16','12:00','12:40'),
(19,19,'Archiwum','2187-03-07','08:00','16:00'),
(20,6,'Archiwum','2187-03-10','17:00','18:00'),
(21,18,'Mesa','2187-03-16','18:00','23:30');

CREATE TABLE nagrania(id INTEGER PRIMARY KEY, osoba_id INTEGER REFERENCES zaloga(id), data TEXT, tresc TEXT);
INSERT INTO nagrania VALUES
(1,11,'2187-03-15','Zmianę skończyłem o 22:00. Alarm w laboratorium B włączył się o 23:31, ale ktoś go wyciszył kodem serwisowym.'),
(2,9,'2187-03-15','O 23:40 radar pokazał odłączenie srebrnej kapsuły. Kod na kadłubie zaczynał się od OR-4, resztę zasłaniał szron.'),
(3,21,'2187-03-15','Tydzień wcześniej, 7 marca, widziałam w laboratorium B mężczyznę, który długo oglądał zamek sejfu z próbką. Miał przy pasie zestaw narzędzi serwisowych.'),
(4,13,'2187-03-16','Próbka X-13 jest warta fortunę. Korporacja Nyx od miesięcy pytała o dostęp do niej.'),
(5,3,'2187-03-16','Bywam w laboratorium na stażu. Nic nie widziałam.'),
(6,7,'2187-03-17','W mesie ktoś chwalił się, że niedługo dostanie dużą wypłatę.'),
(7,12,'2187-03-17','Robiłem zdjęcia próbek 7 marca. Wyszedłem przed 12:00.'),
(8,19,'2187-04-02','Do tego, kto kiedyś to odczyta: archiwum przetrwa dłużej niż my. Pytaj je cierpliwie, a powie ci wszystko.');

CREATE TABLE przelewy(id INTEGER PRIMARY KEY, osoba_id INTEGER REFERENCES zaloga(id), data TEXT, kwota INTEGER, nadawca TEXT);
INSERT INTO przelewy VALUES
(1,1,'2187-03-01',4200,'Agencja Orfeusz'),(2,2,'2187-03-01',5100,'Agencja Orfeusz'),
(3,3,'2187-03-05',900,'Stypendium Akademii Marsa'),(4,4,'2187-03-10',2800,'Fundusz Emerytalny Ziemi'),
(5,5,'2187-03-01',6300,'Agencja Orfeusz'),(6,6,'2187-03-01',14500,'Agencja Orfeusz'),
(7,7,'2187-03-02',3600,'Agencja Orfeusz'),(8,8,'2187-01-12',3000,'Korporacja Nyx'),
(9,8,'2187-03-20',12000,'Giełda Kolonii Ceres'),(10,9,'2187-03-10',2400,'Fundusz Emerytalny Ziemi'),
(11,11,'2187-03-01',4800,'Agencja Orfeusz'),(12,12,'2187-03-03',52000,'Kancelaria Ziemia (spadek)'),
(13,12,'2187-03-12',2500,'Agencja Orfeusz (premia)'),(14,13,'2187-03-01',4100,'Agencja Orfeusz'),
(15,14,'2187-03-01',8900,'Agencja Orfeusz'),(16,17,'2187-03-02',3900,'Agencja Orfeusz'),
(17,17,'2187-03-16',48000,'Korporacja Nyx'),(18,17,'2187-03-18',2000,'Korporacja Nyx'),
(19,18,'2187-03-01',4000,'Agencja Orfeusz'),(20,21,'2187-03-04',3200,'Agencja Orfeusz'),
(21,22,'2187-03-01',5600,'Agencja Orfeusz'),(22,20,'2187-03-01',9800,'Inspektorat Floty'),
(23,15,'2187-03-01',11200,'Agencja Orfeusz'),(24,16,'2187-03-01',3100,'Akademia Floty');
`;

const CH1=['Rozdział 1 · Odczyt — SELECT, WHERE, ORDER BY','Rozdział 2 · Liczby — COUNT, SUM, GROUP BY, HAVING','Rozdział 3 · Powiązania — JOIN, LEFT JOIN, UNION','Rozdział 4 · Głębia — podzapytania','Epilog · Zapis — UPDATE'];

const L1=[
{c:0,t:'Dziennik stacji',s:'Pierwszy ślad to dziennik zdarzeń. Wszystko, co działo się na stacji, trafiało do tabeli dziennik.',l:'SELECT wybiera dane, FROM mówi, z której tabeli. Gwiazdka * oznacza „wszystkie kolumny”.',e:'SELECT * FROM kapsuly;',q:'Wyświetl całą tabelę dziennik.',h:'Weź przykład i podmień nazwę tabeli.',a:'SELECT * FROM dziennik;',k:'Dziennik ma 9 wpisów; ostatni (2187-04-02) to awaria reaktora i ewakuacja.'},
{c:0,t:'Mniej szumu',s:'Opisy ledwo mieszczą się na ekranie. Dobry śledczy patrzy tylko na to, czego potrzebuje.',l:'Zamiast * wypisz nazwy kolumn po przecinku. Kolejność w zapytaniu = kolejność w wyniku.',e:'SELECT model, kolor FROM kapsuly;',q:'Pokaż z tabeli dziennik tylko kolumny data, typ i modul — w tej kolejności.',h:'SELECT kolumna1, kolumna2, kolumna3 FROM tabela;',a:'SELECT data, typ, modul FROM dziennik;'},
{c:0,t:'Rodzaje zdarzeń',s:'MNEMOS pamięta, że „coś zostało naruszone”. Sprawdźmy, jakie rodzaje zdarzeń w ogóle rejestrowano.',l:'DISTINCT usuwa powtórzenia z wyniku.',e:'SELECT DISTINCT kolor FROM kapsuly;',q:'Jakie różne typy zdarzeń są w dzienniku? Każdy typ dokładnie raz.',h:'DISTINCT wstawiasz zaraz po SELECT, przed nazwą kolumny.',a:'SELECT DISTINCT typ FROM dziennik;',k:'Typy zdarzeń: awaria, naruszenie, usterka, anomalia, alarm.'},
{c:0,t:'Naruszenia',s:'Interesują nas naruszenia bezpieczeństwa.',l:"WHERE zostawia tylko wiersze, które spełniają warunek. Tekst piszesz w apostrofach: 'tekst'.",e:"SELECT * FROM kapsuly WHERE kolor = 'czarna';",q:"Pokaż wszystkie kolumny wpisów z dziennika, których typ to 'naruszenie'.",h:"Dopisz na końcu: WHERE typ = '...'",a:"SELECT * FROM dziennik WHERE typ = 'naruszenie';"},
{c:0,t:'Noc 14 marca',s:'Archiwum zapisało, że 14 marca 2187 w laboratorium B włączył się alarm.',l:"Warunki łączysz przez AND (oba muszą być spełnione) albo OR (wystarczy jeden). Daty są tu zapisane jako tekst 'RRRR-MM-DD'.",e:"SELECT * FROM zaloga WHERE sektor = 'Alfa' AND wiek > 40;",q:'Znajdź naruszenie z dnia 2187-03-14 (wszystkie kolumny). Przeczytaj opis uważnie!',h:"Dwa warunki — na typ i na datę — połączone AND.",a:"SELECT * FROM dziennik WHERE typ = 'naruszenie' AND data = '2187-03-14';",k:'Zniknęła Próbka X-13. Świadek 1: mężczyzna z kajuty o najwyższym numerze w sektorze Alfa. Świadek 2: kobieta z sektora Beta, imię na „Ew…”.'},
{c:0,t:'Ostatnia kajuta',s:'Załoga mieszkała w sektorach, każdy w swojej kajucie. Dane osobowe są w tabeli zaloga.',l:'ORDER BY sortuje wynik (ASC rosnąco — domyślnie, DESC malejąco). SELECT TOP n zostawia n pierwszych wierszy po posortowaniu. (Inne bazy piszą LIMIT n na końcu — SQL Server tego nie zna.)',e:'SELECT TOP 3 * FROM zaloga ORDER BY wiek DESC;',q:"Znajdź świadka 1: osobę z sektora 'Alfa' z najwyższym numerem kajuty. Wynik: jeden wiersz, wszystkie kolumny.",h:"SELECT TOP 1 …, potem WHERE z sektorem i ORDER BY kajuta malejąco.",a:"SELECT TOP 1 * FROM zaloga WHERE sektor = 'Alfa' ORDER BY kajuta DESC;",k:'Świadek 1: Henryk Bąk (id 9), radiooperator, kajuta Alfa-47.'},
{c:0,t:'Imię na „Ew”',s:'Z drugiego świadka MNEMOS pamięta tylko początek imienia.',l:"LIKE porównuje ze wzorcem: % to dowolny ciąg znaków, _ to dokładnie jeden znak. Wzorzec 'Ko%' pasuje do Kowal i Kos.",e:"SELECT * FROM zaloga WHERE nazwisko LIKE 'W%';",q:"Znajdź świadka 2: osobę z sektora 'Beta', której imię zaczyna się na „Ew” (wszystkie kolumny).",h:"imie LIKE 'Ew%' plus warunek na sektor.",a:"SELECT * FROM zaloga WHERE sektor = 'Beta' AND imie LIKE 'Ew%';",k:'Świadek 2: Ewelina Szyszko (id 21), botaniczka, kajuta Beta-12.'},
{c:0,t:'Nagrania świadków',s:'Po incydencie oficer bezpieczeństwa nagrał rozmowy z załogą. Zapisy są w tabeli nagrania.',l:'IN (a, b, c) to skrót od: kolumna = a OR kolumna = b OR kolumna = c.',e:'SELECT * FROM zaloga WHERE id IN (1, 5, 7);',q:'Odtwórz nagrania obu świadków: wiersze z tabeli nagrania, w których osoba_id to 9 lub 21. Użyj IN.',h:'WHERE osoba_id IN (…, …)',a:'SELECT * FROM nagrania WHERE osoba_id IN (9, 21);',need:/\bin\s*\(/i,nm:'wynik się zgadza, ale tu ćwiczymy IN — zapisz warunek jako osoba_id IN (…)',k:'Od stacji odłączyła się srebrna kapsuła z kodem „OR-4…”. 7 marca ktoś w laboratorium B oglądał zamek sejfu.'},
{c:0,t:'Srebrna kapsuła',s:'Kapsuły ratunkowe opisuje tabela kapsuly.',l:'Łącz w jednym WHERE to, co już znasz: =, LIKE i AND.',e:"SELECT * FROM kapsuly WHERE model = 'Sokół' AND kod LIKE '%10';",q:"Znajdź wszystkie srebrne kapsuły (kolor = 'srebrna'), których kod zaczyna się od 'OR-4'.",h:"kod LIKE 'OR-4%'",a:"SELECT * FROM kapsuly WHERE kolor = 'srebrna' AND kod LIKE 'OR-4%';",k:'Pasują 3 kapsuły: id 3, 5 i 8.'},
{c:0,t:'Bez przydziału',s:'Nie każdy miał przydzieloną kapsułę. Kto jej nie miał, nie mógł nią odlecieć.',l:'NULL oznacza „brak wartości”. Nie porównuje się go przez = — pisze się IS NULL albo IS NOT NULL.',e:'SELECT * FROM dziennik WHERE status IS NULL;',q:'Pokaż imię i nazwisko członków załogi bez przydziału kapsuły (kapsula_id jest pusta).',h:'WHERE kapsula_id IS NULL',a:'SELECT imie, nazwisko FROM zaloga WHERE kapsula_id IS NULL;',k:'12 osób nie miało kapsuły — nie mogły nią odlecieć.'},
{c:1,t:'Ruch w laboratorium',s:'Każde przejście przez drzwi rejestrował czytnik kart: tabela logi_dostepu.',l:'Funkcje agregujące zwijają wiele wierszy w jedną wartość: COUNT(*) liczy wiersze, SUM sumuje, AVG liczy średnią, są też MIN i MAX.',e:'SELECT COUNT(*) FROM zaloga WHERE wiek > 50;',q:"Ile wejść do modułu 'Laboratorium B' zapisano 2187-03-07 (tego dnia, o którym mówiła Ewelina)?",h:'COUNT(*) i dwa warunki w WHERE.',a:"SELECT COUNT(*) FROM logi_dostepu WHERE modul = 'Laboratorium B' AND data = '2187-03-07';",k:'7 marca do laboratorium B weszło 6 osób.'},
{c:1,t:'Stali bywalcy',s:'Kto kręcił się przy laboratorium najczęściej?',l:'GROUP BY dzieli wiersze na grupy o tej samej wartości i liczy agregat osobno dla każdej grupy.',e:'SELECT kolor, COUNT(*) FROM kapsuly GROUP BY kolor;',q:"Dla każdej osoby policz jej wejścia do 'Laboratorium B'. Wynik: osoba_id i liczba wejść.",h:"WHERE modul = 'Laboratorium B' … GROUP BY osoba_id",a:"SELECT osoba_id, COUNT(*) FROM logi_dostepu WHERE modul = 'Laboratorium B' GROUP BY osoba_id;"},
{c:1,t:'Podejrzanie często',s:'Jedno albo dwa wejścia to norma. Szukamy wyjątków.',l:'WHERE filtruje wiersze przed grupowaniem, HAVING filtruje gotowe grupy. Warunek na COUNT czy SUM idzie do HAVING.',e:'SELECT kolor, COUNT(*) FROM kapsuly GROUP BY kolor HAVING COUNT(*) > 1;',q:"Pokaż osoba_id i liczbę wejść tylko tych osób, które były w 'Laboratorium B' co najmniej 3 razy.",h:'Po GROUP BY dopisz HAVING COUNT(*) >= 3.',a:"SELECT osoba_id, COUNT(*) FROM logi_dostepu WHERE modul = 'Laboratorium B' GROUP BY osoba_id HAVING COUNT(*) >= 3;",k:'Najczęściej w laboratorium: osoba 17 (4 razy) i osoba 3 (3 razy).',w:{"q": "Co wynika z tego zestawienia?", "o": ["Osoby 17 i 3 bywały tam najczęściej — to trop, ale jeszcze nie dowód", "Osoba 17 bywała tam najczęściej, więc to ona ukradła próbkę X-13", "Nikt nie wchodził do laboratorium więcej niż raz, więc to ślepy zaułek", "Laboratorium było w marcu zamknięte, więc wejścia to błąd czytnika"], "ans": "a", "x": "Częste wizyty to trop, nie wyrok. Dowód powstanie dopiero z kilku niezależnych źródeł."}},
{c:1,t:'Śledź kredyty',s:'Kto zyskał na zniknięciu próbki? Przelewy na konta załogi są w tabeli przelewy.',l:'SUM(kolumna) sumuje wartości w grupie. Kolumnie wyniku możesz nadać nazwę: SUM(kwota) AS razem.',e:'SELECT osoba_id, AVG(kwota) AS srednia FROM przelewy GROUP BY osoba_id;',q:'Kto dostał łącznie ponad 40 000 kredytów? Pokaż osoba_id i sumę kwot, tylko dla sum większych niż 40000.',h:'GROUP BY osoba_id HAVING SUM(kwota) > 40000',a:'SELECT osoba_id, SUM(kwota) FROM przelewy GROUP BY osoba_id HAVING SUM(kwota) > 40000;',k:'Duże wpływy: osoba 12 (54 500 kr) i osoba 17 (53 900 kr).'},
{c:2,t:'Czyja to kapsuła?',s:'Wiemy, które kapsuły pasują. Teraz trzeba je połączyć z ludźmi.',l:'JOIN łączy wiersze dwóch tabel tam, gdzie spełniony jest warunek ON — zwykle klucz obcy = klucz główny. Aliasy (z, k) skracają zapis.',e:'SELECT z.imie, k.model FROM zaloga z JOIN kapsuly k ON z.kapsula_id = k.id;',q:"Pokaż imię, nazwisko i kod kapsuły osób, którym przydzielono srebrną kapsułę o kodzie 'OR-4…'.",h:'Zacznij od przykładu i dopisz WHERE z warunkami z zadania 9 (k.kolor, k.kod).',a:"SELECT z.imie, z.nazwisko, k.kod FROM zaloga z JOIN kapsuly k ON z.kapsula_id = k.id WHERE k.kolor = 'srebrna' AND k.kod LIKE 'OR-4%';",k:'Srebrne kapsuły OR-4…: Zofia Lis, Damian Kruk, Tomasz Wilk.'},
{c:2,t:'7 marca, laboratorium B',s:'Ewelina widziała kogoś przy sejfie 7 marca. Czy był to ktoś z tej trójki?',l:'Kolejne tabele dołączasz kolejnymi JOIN … ON ….',e:'SELECT z.nazwisko, l.modul FROM zaloga z JOIN logi_dostepu l ON l.osoba_id = z.id;',q:"Którzy właściciele srebrnych kapsuł 'OR-4…' weszli do 'Laboratorium B' 2187-03-07? Pokaż imię, nazwisko i godzinę wejścia (wejscie).",h:'zaloga JOIN kapsuly ON … JOIN logi_dostepu ON …, a w WHERE: warunki na kapsułę oraz na moduł i datę.',a:"SELECT z.imie, z.nazwisko, l.wejscie FROM zaloga z JOIN kapsuly k ON z.kapsula_id = k.id JOIN logi_dostepu l ON l.osoba_id = z.id WHERE k.kolor = 'srebrna' AND k.kod LIKE 'OR-4%' AND l.modul = 'Laboratorium B' AND l.data = '2187-03-07';",k:'7 marca w laboratorium byli: Damian Kruk (13:10) i Tomasz Wilk (09:00).',w:{"q": "Ewelina widziała 7 marca kogoś przy sejfie w laboratorium B. Co mówi ten wynik?", "o": ["Dwóch właścicieli srebrnych kapsuł OR-4… było tam — obaj są podejrzani", "Złodziejem jest na pewno ten, kto wszedł wcześniej, bo miał więcej czasu", "Nikt z właścicieli srebrnych kapsuł nie był wtedy w laboratorium B", "Ewelina się pomyliła — 7 marca sejf stał w zupełnie innym module stacji"], "ans": "a", "x": "Wynik zawęża krąg, ale go nie zamyka: dwie osoby mają kapsułę i były na miejscu."}},
{c:2,t:'Kto milczy?',s:'Prawie każdy, kto był w laboratorium w dniu kradzieży, coś nagrał. Prawie.',l:'LEFT JOIN zachowuje wszystkie wiersze lewej tabeli, nawet bez pary — wtedy kolumny prawej tabeli są NULL. Szukając „braku”, dodaj WHERE prawa.id IS NULL.',e:'SELECT z.imie, k.kod FROM zaloga z LEFT JOIN kapsuly k ON z.kapsula_id = k.id;',q:"Wśród osób, które weszły do 'Laboratorium B' 2187-03-14, znajdź te, które NIE nagrały żadnej relacji. Pokaż osoba_id z tabeli logi_dostepu.",h:'logi_dostepu l LEFT JOIN nagrania n ON n.osoba_id = l.osoba_id, a w WHERE: moduł, data i n.id IS NULL.',a:"SELECT l.osoba_id FROM logi_dostepu l LEFT JOIN nagrania n ON n.osoba_id = l.osoba_id WHERE l.modul = 'Laboratorium B' AND l.data = '2187-03-14' AND n.id IS NULL;",k:'W dniu kradzieży w laboratorium byli i milczą: osoby 17 i 20.',w:{"q": "Kto był w laboratorium w dniu kradzieży i nie nagrał żadnej relacji?", "o": ["Osoby 17 i 20", "Osoby 9 i 21 — świadkowie", "Osoby 3 i 17", "Nikt — wszyscy nagrali relacje"], "ans": "a", "x": "Świadkowie (9 i 21) mówili. Milczą 17 i 20 — a 17 pojawia się już drugi raz."}},
{c:2,t:'Dwa tropy',s:'Kierowniczka laboratorium powiedziała w nagraniu, że o próbkę dopytywała Korporacja Nyx.',l:'UNION skleja wyniki dwóch zapytań w jedną listę i usuwa duplikaty (UNION ALL ich nie usuwa). Oba zapytania muszą mieć tyle samo kolumn.',e:"SELECT imie FROM zaloga WHERE sektor = 'Alfa' UNION SELECT imie FROM zaloga WHERE wiek > 60;",q:"Zbierz w jedną listę bez powtórzeń osoba_id osób, które weszły do 'Laboratorium B' 2187-03-14 LUB dostały przelew od nadawcy 'Korporacja Nyx'.",h:'SELECT osoba_id FROM logi_dostepu WHERE … UNION SELECT osoba_id FROM przelewy WHERE …',a:"SELECT osoba_id FROM logi_dostepu WHERE modul = 'Laboratorium B' AND data = '2187-03-14' UNION SELECT osoba_id FROM przelewy WHERE nadawca = 'Korporacja Nyx';",k:'Nyx płaciła osobom 8 i 17. Osoba 17 jest na obu listach!',w:{"q": "Ta lista łączy dwa źródła: wejścia do laboratorium 14 marca i przelewy od Nyx. Która osoba jest w obu?", "o": ["Osoba 17", "Osoba 8", "Osoba 20", "Osoba 3"], "ans": "a", "x": "UNION skleja listy i usuwa powtórzenia — dlatego warto pamiętać, z którego źródła pochodzi każda osoba."}},
{c:3,t:'Ponad przeciętną',s:'Duże przelewy wyróżniają się na tle reszty. Ale co znaczy „duże”?',l:'Podzapytanie to SELECT w nawiasie wewnątrz innego zapytania. Może zwrócić jedną wartość — np. średnią — z którą porównasz każdy wiersz.',e:'SELECT * FROM zaloga WHERE wiek > (SELECT AVG(wiek) FROM zaloga);',q:'Pokaż wszystkie przelewy, których kwota jest większa niż średnia kwota wszystkich przelewów.',h:'WHERE kwota > (SELECT AVG(kwota) FROM przelewy)',a:'SELECT * FROM przelewy WHERE kwota > (SELECT AVG(kwota) FROM przelewy);',need:/\(\s*select/i,nm:'nie wpisuj średniej ręcznie — niech policzy ją podzapytanie (SELECT AVG…)',k:'Tylko 6 przelewów przekracza średnią (ok. 9 079 kr).'},
{c:3,t:'Klienci Nyx',s:'Kto dokładnie brał pieniądze od korporacji?',l:'Podzapytanie może zwrócić całą listę — wtedy łączysz je przez IN.',e:'SELECT * FROM kapsuly WHERE id IN (SELECT kapsula_id FROM zaloga WHERE wiek < 40);',q:"Pokaż imię, nazwisko i stanowisko osób, które dostały przelew od 'Korporacja Nyx'. Użyj podzapytania z IN (bez JOIN).",h:"WHERE id IN (SELECT osoba_id FROM przelewy WHERE nadawca = '…')",a:"SELECT imie, nazwisko, stanowisko FROM zaloga WHERE id IN (SELECT osoba_id FROM przelewy WHERE nadawca = 'Korporacja Nyx');",need:/\bin\s*\(\s*select/i,nm:'wynik się zgadza, ale tu ćwiczymy IN (SELECT …)',k:'Nyx płaciła: Ludwikowi Grafowi (kwatermistrz) i Damianowi Krukowi (technik zabezpieczeń).'},
{c:3,t:'Oskarżenie',s:'MNEMOS: „Masz wszystkie elementy. Zapisz je jako jedno zapytanie, a ja dołączę wynik do raportu dla floty.”',l:'Połącz JOIN, warunki i podzapytania. Każdy trop to jeden warunek w WHERE.',e:'SELECT … FROM zaloga z JOIN kapsuly k ON … WHERE … AND z.id IN (SELECT …) AND z.id IN (SELECT …);',q:"Napisz jedno zapytanie, które zwróci dokładnie jedną osobę (imię i nazwisko): ma srebrną kapsułę 'OR-4…', weszła do 'Laboratorium B' 2187-03-14 i dostała przelew od 'Korporacja Nyx'. Nie wpisuj jej nazwiska, imienia ani id.",h:'Trzy tropy: JOIN z kapsuly (kolor, kod) + z.id IN (SELECT osoba_id FROM logi_dostepu …) + z.id IN (SELECT osoba_id FROM przelewy …).',a:"SELECT z.imie, z.nazwisko FROM zaloga z JOIN kapsuly k ON z.kapsula_id = k.id WHERE k.kolor = 'srebrna' AND k.kod LIKE 'OR-4%' AND z.id IN (SELECT osoba_id FROM logi_dostepu WHERE modul = 'Laboratorium B' AND data = '2187-03-14') AND z.id IN (SELECT osoba_id FROM przelewy WHERE nadawca = 'Korporacja Nyx');",fin:1,k:'Sprawca: Damian Kruk, technik zabezpieczeń. Ukradł Próbkę X-13 dla Korporacji Nyx i odleciał kapsułą OR-4K882.'},
{c:4,t:'Zamknij wpis',s:'Raport jest gotowy. W dzienniku wciąż wisi jednak otwarty wpis o kradzieży.',l:'UPDATE zmienia istniejące wiersze: UPDATE tabela SET kolumna = wartość WHERE warunek. Bez WHERE zmienisz WSZYSTKIE wiersze!',e:'UPDATE zaloga SET wiek = 35 WHERE id = 1;',q:"Zmień status wpisu o id 4 w tabeli dziennik na 'zamknięte'. Tylko tego jednego.",h:"UPDATE dziennik SET status = '…' WHERE id = …;",a:"UPDATE dziennik SET status = 'zamknięte' WHERE id = 4;",st:'SELECT id, status FROM dziennik ORDER BY id',k:'Wpis nr 4 zamknięty. Sprawa Próbki X-13 rozwiązana.'}
];

const SEED2=`
CREATE TABLE Categories(CategoryID INTEGER PRIMARY KEY, CategoryName TEXT, Description TEXT);
INSERT INTO Categories VALUES
(1,'Napoje','Herbaty, kawy, soki'),(2,'Przyprawy','Przyprawy i sosy'),(3,'Słodycze','Czekolady i desery'),
(4,'Nabiał','Sery i mleko'),(5,'Zboża','Mąki, ryż, kasze'),(6,'Mięso','Konserwy mięsne'),
(7,'Owoce i warzywa','Suszone i liofilizowane'),(8,'Części reaktora','Elementy układu chłodzenia reaktora');

CREATE TABLE Suppliers(SupplierID INTEGER PRIMARY KEY, CompanyName TEXT, ContactName TEXT, City TEXT, Country TEXT, Phone TEXT);
INSERT INTO Suppliers VALUES
(1,'Herbaciarnia Lin','Mei Lin','Szanghaj','Chiny','(86) 21 555 0101'),
(2,'Młyny Mazowsza','Jan Dąb','Warszawa','Polska','(22) 555 0102'),
(3,'Mleczarnia Fjord','Ingrid Holm','Bergen','Norwegia','(47) 55 555 0103'),
(4,'Przyprawy Kerala','Ravi Nair','Koczin','Indie','(91) 484 555 0104'),
(5,'Atom-Serwis Gdynia','Ewa Kłos','Gdynia','Polska','(58) 555 0105'),
(6,'Owocowy Sad','Paweł Grusza','Grójec','Polska','(48) 555 0106');

CREATE TABLE Products(ProductID INTEGER PRIMARY KEY, ProductName TEXT, SupplierID INTEGER REFERENCES Suppliers(SupplierID), CategoryID INTEGER REFERENCES Categories(CategoryID), QuantityPerUnit TEXT, UnitPrice REAL, UnitsInStock INTEGER, Discontinued INTEGER);
INSERT INTO Products VALUES
(1,'Herbata jaśminowa',1,1,'20 torebek',18,40,0),(2,'Kawa liofilizowana',1,1,'500 g',46,25,0),
(3,'Sok jabłkowy',6,1,'12 x 1 l',21,60,0),(4,'Pieprz czarny',4,2,'250 g',12,80,0),
(5,'Curry łagodne',4,2,'250 g',15,35,0),(6,'Czekolada gorzka',2,3,'10 tabliczek',29,50,0),
(7,'Ser żółty',3,4,'2 kg',38,20,0),(8,'Mleko w proszku',3,4,'1 kg',14,90,0),
(9,'Mąka żytnia',2,5,'5 kg',9,120,0),(10,'Ryż jaśminowy',1,5,'5 kg',16,70,0),
(11,'Konserwa wołowa',2,6,'12 puszek',33,45,0),(12,'Suszone jabłka',6,7,'1 kg',19,30,0),
(13,'Pręt chłodzący RC-7',5,8,'1 szt.',4200,0,0),(14,'Pompa obiegowa PX-2',5,8,'1 szt.',2600,3,0),
(15,'Filtr neutronowy F-9',5,8,'1 szt.',980,12,0),(16,'Uszczelka reaktora U-1',5,8,'10 szt.',150,40,0),
(17,'Liofilizowane truskawki',6,7,'500 g',24,0,1);

CREATE TABLE Customers(CustomerID TEXT PRIMARY KEY, CompanyName TEXT, ContactName TEXT, City TEXT, Country TEXT, Phone TEXT);
INSERT INTO Customers VALUES
('ORF7','Stacja Orfeusz-7','Robert Sikora','Orbita Tytana','Kolonie','(00) 777 0007'),
('CERES','Złomowisko Pas Ceres','A. Wolny','Ceres','Kolonie','(22) 555 7311'),
('MARS1','Kantyna Olympus','Lena Maj','Olympus','Mars','(00) 777 0101'),
('LUNA','Baza Kopernik','Igor Czerny','Kopernik','Księżyc','(00) 777 0202'),
('GDY','Port Gdynia Catering','Ola Mewa','Gdynia','Polska','(58) 555 0301'),
('KRK','Sklep Pod Wawelem','Piotr Smok','Kraków','Polska','(12) 555 0302'),
('OSLO','Nordlys Mat','Kari Lund','Oslo','Norwegia','(47) 22 555 0303'),
('WIDMO','Hurtownia Widmo',NULL,'Radom','Polska','(48) 555 0399');

CREATE TABLE Employees(EmployeeID INTEGER PRIMARY KEY, LastName TEXT, FirstName TEXT, Title TEXT, HireDate TEXT, ReportsTo INTEGER REFERENCES Employees(EmployeeID), City TEXT, HomePhone TEXT);
INSERT INTO Employees VALUES
(1,'Nowicka','Barbara','Dyrektor sprzedaży','2179-05-01',NULL,'Warszawa','(22) 555 1001'),
(2,'Kowalczyk','Marek','Kierownik sprzedaży','2181-08-14',1,'Warszawa','(22) 555 1002'),
(3,'Jasińska','Olga','Przedstawiciel handlowy','2182-04-01',2,'Kraków','(12) 555 1003'),
(4,'Baran','Tadeusz','Przedstawiciel handlowy','2183-01-10',2,'Gdańsk','(58) 555 1004'),
(5,'Pietrzak','Ilona','Koordynator kontraktów orbitalnych','2184-06-20',1,'Warszawa','(22) 555 1005'),
(6,'Zięba','Rafał','Przedstawiciel handlowy','2185-09-01',2,'Warszawa','(22) 555 7311'),
(7,'Lis','Konrad','Przedstawiciel handlowy','2186-02-15',5,'Poznań','(61) 555 1007');

CREATE TABLE Shippers(ShipperID INTEGER PRIMARY KEY, CompanyName TEXT, Phone TEXT);
INSERT INTO Shippers VALUES (1,'Szybki Hel','(58) 555 0901'),(2,'Orbital Cargo','(00) 777 0902'),(3,'Poczta Kolonialna','(00) 777 0903');

CREATE TABLE Orders(OrderID INTEGER PRIMARY KEY, CustomerID TEXT REFERENCES Customers(CustomerID), EmployeeID INTEGER REFERENCES Employees(EmployeeID), OrderDate TEXT, ShippedDate TEXT, ShipVia INTEGER REFERENCES Shippers(ShipperID), Freight REAL, ShipCity TEXT, ShipCountry TEXT);
INSERT INTO Orders VALUES
(10301,'KRK',3,'2187-01-05','2187-01-08',1,12.5,'Kraków','Polska'),
(10302,'ORF7',5,'2187-01-09','2187-01-20',2,340,'Orbita Tytana','Kolonie'),
(10303,'GDY',4,'2187-01-12','2187-01-14',1,8.2,'Gdynia','Polska'),
(10304,'OSLO',7,'2187-01-20','2187-01-25',3,22,'Oslo','Norwegia'),
(10305,'MARS1',5,'2187-01-28','2187-02-15',2,510,'Olympus','Mars'),
(10306,'LUNA',2,'2187-02-03','2187-02-10',2,290,'Kopernik','Księżyc'),
(10307,'KRK',3,'2187-02-07','2187-02-09',1,10,'Kraków','Polska'),
(10308,'ORF7',5,'2187-02-11','2187-02-22',2,355,'Orbita Tytana','Kolonie'),
(10309,'CERES',6,'2187-02-18','2187-02-25',2,180,'Ceres','Kolonie'),
(10310,'GDY',4,'2187-02-21','2187-02-23',1,9.5,'Gdynia','Polska'),
(10311,'OSLO',7,'2187-02-27','2187-03-03',3,18,'Oslo','Norwegia'),
(10312,'MARS1',6,'2187-03-02','2187-03-15',2,480,'Olympus','Mars'),
(10313,'CERES',6,'2187-03-04','2187-03-09',2,210,'Ceres','Kolonie'),
(10314,'KRK',3,'2187-03-06','2187-03-08',1,11,'Kraków','Polska'),
(10315,'ORF7',5,'2187-03-08',NULL,2,360,'Orbita Tytana','Kolonie'),
(10316,'LUNA',2,'2187-03-11','2187-03-18',2,300,'Kopernik','Księżyc'),
(10317,'CERES',6,'2187-03-12','2187-03-16',2,195,'Ceres','Kolonie'),
(10318,'GDY',4,'2187-03-15','2187-03-17',1,7,'Gdynia','Polska'),
(10319,'OSLO',7,'2187-03-19','2187-03-24',3,25,'Oslo','Norwegia'),
(10320,'CERES',6,'2187-03-22','2187-03-27',2,220,'Ceres','Kolonie'),
(10321,'MARS1',2,'2187-03-25','2187-04-08',2,495,'Olympus','Mars'),
(10322,'KRK',3,'2187-03-29','2187-03-31',1,13,'Kraków','Polska');

CREATE TABLE [Order Details](OrderID INTEGER REFERENCES Orders(OrderID), ProductID INTEGER REFERENCES Products(ProductID), UnitPrice REAL, Quantity INTEGER, Discount REAL, PRIMARY KEY(OrderID, ProductID));
INSERT INTO [Order Details] VALUES
(10301,4,12,10,0),(10301,6,29,5,0),
(10302,16,150,20,0),(10302,15,980,2,0),(10302,11,33,30,0.05),
(10303,9,9,40,0),(10303,7,38,4,0),
(10304,8,14,25,0.1),(10304,1,18,10,0),
(10305,14,2600,1,0.05),(10305,2,46,12,0),
(10306,10,16,30,0),(10306,11,33,20,0.1),
(10307,5,15,10,0),(10307,6,29,8,0),
(10308,13,4200,2,0),(10308,16,150,10,0),
(10309,13,4200,3,0.9),(10309,16,150,5,0.9),
(10310,12,19,6,0),
(10311,3,21,24,0),(10311,1,18,6,0.05),
(10312,2,46,15,0.1),(10312,10,16,20,0),
(10313,13,4200,4,0.9),(10313,14,2600,1,0.9),
(10314,4,12,8,0),(10314,9,9,30,0),
(10315,13,4200,6,0),
(10316,15,980,3,0.1),(10316,8,14,40,0),
(10317,13,4200,5,0.9),
(10318,7,38,3,0),(10318,12,19,4,0.05),
(10319,1,18,12,0),(10319,3,21,10,0.15),
(10320,13,4200,4,0.9),(10320,15,980,2,0.9),
(10321,14,2600,2,0.1),(10321,11,33,25,0.2),
(10322,6,29,6,0),(10322,5,15,5,0),(10322,16,150,4,0);
`;

const CH2=['Rozdział 1 · Inwentaryzacja — BETWEEN, IS NULL, wyrażenia','Rozdział 2 · Bilans — SUM, AVG, GROUP BY, HAVING','Rozdział 3 · Powiązania — JOIN, self join, UNION','Rozdział 4 · Dowody — podzapytania skorelowane, EXISTS','Epilog · Korekta — DELETE, INSERT'];

const L2=[
{c:0,t:'Spis kategorii',s:'Archiwum zaczyna się od katalogu towarów. Każdy produkt należy do jakiejś kategorii.',l:'Znasz to z pierwszej sprawy: SELECT * pokazuje całą tabelę. Tu nazwy tabel i kolumn są po angielsku, jak w bazie Northwind z zajęć.',e:'SELECT * FROM Shippers;',q:'Wyświetl całą tabelę Categories.',h:'SELECT * FROM …;',a:'SELECT * FROM Categories;',k:'Kategoria 8 to „Części reaktora”.'},
{c:0,t:'Części reaktora',s:'Skoro padł reaktor, zacznijmy od jego części.',l:'Przypomnienie: wybierasz kolumny i dodajesz warunek w WHERE. Liczby piszesz bez apostrofów.',e:'SELECT ProductName FROM Products WHERE SupplierID = 2;',q:'Pokaż ProductName, UnitPrice i UnitsInStock produktów z kategorii 8 (CategoryID = 8).',h:'WHERE CategoryID = 8',a:'SELECT ProductName, UnitPrice, UnitsInStock FROM Products WHERE CategoryID = 8;',k:'Pręt chłodzący RC-7 (ProductID 13): stan magazynowy 0 sztuk.'},
{c:0,t:'Ostatni miesiąc',s:'Reaktor padł 2 kwietnia 2187. Sprawdźmy zamówienia z marca.',l:'BETWEEN a AND b wybiera wartości z przedziału, łącznie z końcami. Działa na liczbach, tekstach i datach.',e:'SELECT ProductName, UnitPrice FROM Products WHERE UnitPrice BETWEEN 10 AND 20;',q:'Pokaż OrderID, CustomerID i OrderDate zamówień złożonych od 2187-03-01 do 2187-03-31 włącznie. Użyj BETWEEN.',h:"WHERE OrderDate BETWEEN '2187-03-01' AND '2187-03-31'",a:"SELECT OrderID, CustomerID, OrderDate FROM Orders WHERE OrderDate BETWEEN '2187-03-01' AND '2187-03-31';",need:/between/i,nm:'wynik się zgadza, ale tu ćwiczymy BETWEEN',k:'W marcu złożono 11 zamówień; klient CERES pojawia się w nich trzy razy.'},
{c:0,t:'Nigdy nie wysłane',s:'Zamówienie, które dotarło, ma datę wysyłki. A takie, które nie dotarło?',l:'Brak daty to NULL. Pamiętasz: IS NULL, a nie = NULL.',e:'SELECT * FROM Customers WHERE ContactName IS NULL;',q:'Pokaż wszystkie kolumny zamówień, które nigdy nie zostały wysłane (ShippedDate jest puste).',h:'WHERE ShippedDate IS NULL',a:'SELECT * FROM Orders WHERE ShippedDate IS NULL;',k:'Zamówienie 10315 stacji Orfeusz-7 z 8 marca nigdy nie zostało wysłane.'},
{c:0,t:'Najdroższe towary',s:'Co w tym magazynie było warte najwięcej?',l:'SELECT TOP n … ORDER BY … DESC — n największych wartości.',e:'SELECT TOP 3 ProductName, UnitsInStock FROM Products ORDER BY UnitsInStock DESC;',q:'Pokaż ProductName i UnitPrice 5 najdroższych produktów.',h:'SELECT TOP 5 … ORDER BY UnitPrice DESC',a:'SELECT TOP 5 ProductName, UnitPrice FROM Products ORDER BY UnitPrice DESC;',k:'Cztery najdroższe produkty to części reaktora; RC-7 kosztuje 4200 kr za sztukę.'},
{c:0,t:'Ile to było warte?',s:'Pozycje zamówień są w tabeli [Order Details]. Coś w rabatach się nie zgadza.',l:'W SELECT możesz liczyć, np. UnitPrice * Quantity * (1 - Discount), i nazwać wynik aliasem AS. Nazwę tabeli ze spacją ujmujesz w nawiasy kwadratowe: [Order Details].',e:'SELECT ProductName, UnitPrice * UnitsInStock AS WartoscMagazynu FROM Products;',q:'Pokaż OrderID, ProductID i wartość pozycji (UnitPrice * Quantity * (1 - Discount)) jako Wartosc — tylko dla pozycji z rabatem (Discount) większym niż 0.5.',h:'SELECT OrderID, ProductID, UnitPrice * Quantity * (1 - Discount) AS Wartosc FROM [Order Details] WHERE …',a:'SELECT OrderID, ProductID, UnitPrice * Quantity * (1 - Discount) AS Wartosc FROM [Order Details] WHERE Discount > 0.5;',k:'7 pozycji z rabatem 90% — wszystkie to części reaktora.'},
{c:1,t:'Ile prętów zniknęło?',s:'Pręt RC-7 jest najważniejszy: bez niego reaktor się przegrzewa.',l:'SUM(kolumna) razem z warunkiem w WHERE daje jedną liczbę.',e:'SELECT SUM(UnitsInStock) FROM Products WHERE CategoryID = 4;',q:'Ile sztuk pręta chłodzącego RC-7 (ProductID = 13) sprzedano łącznie? Zsumuj Quantity w [Order Details].',h:'SELECT SUM(Quantity) FROM [Order Details] WHERE …',a:'SELECT SUM(Quantity) FROM [Order Details] WHERE ProductID = 13;',k:'Sprzedano łącznie 24 pręty RC-7.'},
{c:1,t:'Hojne rabaty',s:'Normalny rabat to kilka procent. Szukamy produktów z podejrzanie wysokimi rabatami.',l:'AVG liczy średnią w grupie, a HAVING filtruje grupy po policzeniu.',e:'SELECT CategoryID, AVG(UnitPrice) FROM Products GROUP BY CategoryID HAVING AVG(UnitPrice) > 20;',q:'Pokaż ProductID i średni rabat (AVG(Discount)) tylko tych produktów, których średni rabat w [Order Details] przekracza 0.3.',h:'GROUP BY ProductID HAVING AVG(Discount) > 0.3',a:'SELECT ProductID, AVG(Discount) FROM [Order Details] GROUP BY ProductID HAVING AVG(Discount) > 0.3;',k:'Średni rabat powyżej 30% mają tylko części reaktora: produkty 13, 14 i 15.'},
{c:1,t:'Kto był zajęty?',s:'Kto w marcu obsłużył najwięcej zamówień?',l:'Najpierw WHERE odfiltrowuje wiersze, potem GROUP BY je grupuje. ORDER BY może sortować po wyniku agregatu.',e:'SELECT ShipVia, COUNT(*) FROM Orders GROUP BY ShipVia ORDER BY COUNT(*) DESC;',q:'Dla zamówień z marca 2187 pokaż EmployeeID i liczbę obsłużonych zamówień.',h:"WHERE OrderDate BETWEEN '2187-03-01' AND '2187-03-31' GROUP BY EmployeeID",a:"SELECT EmployeeID, COUNT(*) FROM Orders WHERE OrderDate BETWEEN '2187-03-01' AND '2187-03-31' GROUP BY EmployeeID;",k:'W marcu najwięcej zamówień (4) obsłużył pracownik nr 6.'},
{c:2,t:'Zamówienia z rabatem 90%',s:'Pora połączyć pozycje z nagłówkami zamówień.',l:'JOIN łączy Orders z [Order Details] po OrderID. DISTINCT usunie powtórzenia, gdy zamówienie ma kilka pasujących pozycji.',e:'SELECT o.OrderID, d.ProductID FROM Orders o JOIN [Order Details] d ON d.OrderID = o.OrderID;',q:'Pokaż bez powtórzeń OrderID, CustomerID i EmployeeID zamówień, które mają choć jedną pozycję z rabatem większym niż 0.5.',h:'SELECT DISTINCT o.OrderID, o.CustomerID, o.EmployeeID FROM Orders o JOIN [Order Details] d ON … WHERE d.Discount > 0.5',a:'SELECT DISTINCT o.OrderID, o.CustomerID, o.EmployeeID FROM Orders o JOIN [Order Details] d ON d.OrderID = o.OrderID WHERE d.Discount > 0.5;',k:'Wszystkie 4 takie zamówienia złożył klient CERES, a obsłużył je pracownik nr 6.',w:{"q": "Co łączy wszystkie zamówienia z rabatem 90%?", "o": ["Ten sam klient (CERES) i ten sam pracownik (nr 6)", "Różni klienci, ale zawsze ten sam przewoźnik", "Wszystkie złożyła stacja Orfeusz-7 w marcu 2187", "Nic — to przypadkowe rabaty dla stałych klientów"], "ans": "a", "x": "Jeden klient i jeden pracownik przy każdym podejrzanym rabacie to wzorzec, nie przypadek."}},
{c:2,t:'Kim jest CERES?',s:'Klient z pasa planetoid dostawał 90% rabatu. Kto to taki?',l:'Trzy tabele to dwa JOIN-y: Customers → Orders → [Order Details].',e:'SELECT c.CompanyName, o.OrderDate FROM Customers c JOIN Orders o ON o.CustomerID = c.CustomerID;',q:'Pokaż bez powtórzeń CompanyName, ContactName i Phone klientów, którzy dostali pozycję z rabatem większym niż 0.5.',h:'Customers c JOIN Orders o ON … JOIN [Order Details] d ON … WHERE d.Discount > 0.5 — i DISTINCT po SELECT.',a:'SELECT DISTINCT c.CompanyName, c.ContactName, c.Phone FROM Customers c JOIN Orders o ON o.CustomerID = c.CustomerID JOIN [Order Details] d ON d.OrderID = o.OrderID WHERE d.Discount > 0.5;',k:'Złomowisko Pas Ceres, kontakt „A. Wolny”, tel. (22) 555 7311. Kierunkowy 22 to Warszawa na Ziemi, a nie Ceres!',w:{"q": "Co jest podejrzanego w danych klienta CERES?", "o": ["Telefon ma kierunkowy (22) — to Warszawa na Ziemi, nie pas Ceres", "Nazwa firmy jest za długa jak na kolumnę CompanyName w tabeli", "Klient nie złożył żadnego zamówienia, a ma pozycje z rabatem", "Kontakt ma tylko inicjał imienia, więc nie da się go sprawdzić"], "ans": "a", "x": "Firma „z pasa Ceres” z ziemskim numerem to przykrywka."}},
{c:2,t:'Kto komu podlega',s:'Pracownik nr 6 nie mógł dawać takich rabatów bez wiedzy przełożonego… prawda?',l:'Self join to złączenie tabeli z nią samą — dzięki dwóm aliasom. W Employees kolumna ReportsTo wskazuje EmployeeID szefa. LEFT JOIN zachowa też osobę bez przełożonego.',e:'SELECT e.LastName, e.ReportsTo FROM Employees e;',q:'Pokaż FirstName i LastName każdego pracownika oraz LastName jego przełożonego (wszyscy pracownicy, także ten bez szefa).',h:'FROM Employees e LEFT JOIN Employees m ON e.ReportsTo = m.EmployeeID',a:'SELECT e.FirstName, e.LastName, m.LastName FROM Employees e LEFT JOIN Employees m ON e.ReportsTo = m.EmployeeID;',k:'Pracownik nr 6 to Rafał Zięba; podlega Kowalczykowi, a ten Nowickiej.'},
{c:2,t:'Książka telefoniczna',s:'Numer telefonu CERES nie daje MNEMOS spokoju. Zbierzmy wszystkie numery w jednym miejscu.',l:"UNION skleja dwie listy (bez powtórzeń; UNION ALL zostawia powtórzenia). Tekst łączysz w SQL Server operatorem + — np. FirstName + ' ' + LastName — albo funkcją CONCAT(FirstName, ' ', LastName).",e:'SELECT CompanyName, Phone FROM Suppliers UNION SELECT CompanyName, Phone FROM Shippers;',q:"Zbuduj jedną listę „nazwa + telefon”: z Customers weź CompanyName i Phone, a z Employees: imię i nazwisko ze spacją oraz HomePhone.",h:"SELECT CompanyName, Phone FROM Customers UNION SELECT FirstName + ' ' + LastName, HomePhone FROM Employees",a:"SELECT CompanyName, Phone FROM Customers UNION SELECT FirstName + ' ' + LastName, HomePhone FROM Employees;",k:'Jeden numer występuje dwa razy: (22) 555 7311 — u klienta CERES i w domu Rafała Zięby.',w:{"q": "Jeden numer pojawia się w wyniku dwa razy. Co to znaczy?", "o": ["Telefon klienta CERES to domowy numer Rafała Zięby", "Stacja Orfeusz-7 ma dwa numery w dwóch tabelach", "To błąd UNION — powinien usunąć ten duplikat", "Przewoźnik i klient dzielą tę samą centralę"], "ans": "a", "x": "UNION nie usunął duplikatu, bo różnią się nazwy w pierwszej kolumnie — i to właśnie zdradza Ziębę."}},
{c:3,t:'Droższe niż reszta',s:'Które towary były najcenniejsze w swojej kategorii?',l:'Podzapytanie skorelowane odwołuje się do wiersza zapytania zewnętrznego, więc liczy się osobno dla każdego wiersza. Tu: średnia cena w tej samej kategorii co bieżący produkt.',e:'SELECT p.ProductName FROM Products p WHERE p.UnitsInStock > (SELECT AVG(p2.UnitsInStock) FROM Products p2 WHERE p2.SupplierID = p.SupplierID);',q:'Pokaż ProductName, CategoryID i UnitPrice produktów droższych niż średnia cena w ich własnej kategorii.',h:'FROM Products p WHERE p.UnitPrice > (SELECT AVG(p2.UnitPrice) FROM Products p2 WHERE p2.CategoryID = p.CategoryID)',a:'SELECT p.ProductName, p.CategoryID, p.UnitPrice FROM Products p WHERE p.UnitPrice > (SELECT AVG(p2.UnitPrice) FROM Products p2 WHERE p2.CategoryID = p.CategoryID);',need:/\(\s*select/i,nm:'użyj podzapytania skorelowanego (SELECT AVG… WHERE p2.CategoryID = p.CategoryID)',k:'W kategorii reaktora powyżej średniej są RC-7 i PX-2 — najcenniejszy łup.'},
{c:3,t:'Kto kupował RC-7?',s:'Pręty RC-7 trafiały tylko do kilku odbiorców.',l:'EXISTS (SELECT …) jest prawdą, gdy podzapytanie zwróci choć jeden wiersz. Zwykle łączy się je z podzapytaniem skorelowanym.',e:'SELECT s.CompanyName FROM Suppliers s WHERE EXISTS (SELECT 1 FROM Products p WHERE p.SupplierID = s.SupplierID AND p.CategoryID = 8);',q:'Pokaż CompanyName klientów, dla których istnieje zamówienie zawierające produkt 13 (RC-7). Użyj EXISTS.',h:'FROM Customers c WHERE EXISTS (SELECT 1 FROM Orders o JOIN [Order Details] d ON d.OrderID = o.OrderID WHERE o.CustomerID = c.CustomerID AND d.ProductID = 13)',a:'SELECT c.CompanyName FROM Customers c WHERE EXISTS (SELECT 1 FROM Orders o JOIN [Order Details] d ON d.OrderID = o.OrderID WHERE o.CustomerID = c.CustomerID AND d.ProductID = 13);',need:/exists/i,nm:'wynik się zgadza, ale tu ćwiczymy EXISTS',k:'RC-7 zamawiały tylko dwie firmy: stacja Orfeusz-7 i Złomowisko Pas Ceres.'},
{c:3,t:'Dowód',s:'MNEMOS: „Podejrzenie to za mało. Jedno zapytanie ma połączyć wszystkie fakty.”',l:'Tabele można łączyć po dowolnych kolumnach, nie tylko po kluczach — na przykład po numerze telefonu.',e:'SELECT DISTINCT … FROM Employees e JOIN Orders o ON … JOIN Customers c ON … JOIN [Order Details] d ON … WHERE … AND c.Phone = e.HomePhone;',q:'Napisz jedno zapytanie zwracające bez powtórzeń FirstName i LastName pracownika, który obsłużył zamówienia z rabatem większym niż 0.5 dla klienta, którego telefon (Phone) jest taki sam jak domowy telefon pracownika (HomePhone). Nie wpisuj nazwiska, id, telefonu ani kodu klienta.',h:'Employees e JOIN Orders o ON o.EmployeeID = e.EmployeeID JOIN Customers c ON c.CustomerID = o.CustomerID JOIN [Order Details] d ON d.OrderID = o.OrderID, a w WHERE: d.Discount > 0.5 AND c.Phone = e.HomePhone.',a:'SELECT DISTINCT e.FirstName, e.LastName FROM Employees e JOIN Orders o ON o.EmployeeID = e.EmployeeID JOIN Customers c ON c.CustomerID = o.CustomerID JOIN [Order Details] d ON d.OrderID = o.OrderID WHERE d.Discount > 0.5 AND c.Phone = e.HomePhone;',fin:1,k:'Sprawca: Rafał Zięba. Sprzedawał pręty chłodzące stacji fikcyjnemu klientowi z własnym numerem telefonu.'},
{c:4,t:'Anuluj fałszywe pozycje',s:'Flota prosi o oczyszczenie archiwum z fikcyjnych transakcji.',l:'DELETE FROM tabela WHERE warunek usuwa wiersze. Bez WHERE usuniesz WSZYSTKO — dlatego najpierw sprawdź warunek SELECT-em.',e:'DELETE FROM Products WHERE Discontinued = 1;',q:'Usuń z [Order Details] wszystkie pozycje z rabatem większym niż 0.5.',h:'DELETE FROM [Order Details] WHERE …;',a:'DELETE FROM [Order Details] WHERE Discount > 0.5;',st:'SELECT OrderID, ProductID FROM [Order Details] ORDER BY OrderID, ProductID',k:'Usunięto 7 fałszywych pozycji.'},
{c:4,t:'Zamówienie dla pamięci',s:'MNEMOS: „Zapiszmy zamówienie, które powinno było dotrzeć w marcu. Dla pamięci.”',l:'INSERT INTO tabela (kolumny) VALUES (wartości) dodaje nowy wiersz. Kolumny, których nie podasz, dostaną NULL.',e:"INSERT INTO Shippers (ShipperID, CompanyName, Phone) VALUES (4, 'Kurier Tytan', '(00) 777 0404');",q:"Dodaj do Orders zamówienie: OrderID 10323, CustomerID 'ORF7', EmployeeID 5, OrderDate '2187-04-01'.",h:'INSERT INTO Orders (OrderID, CustomerID, EmployeeID, OrderDate) VALUES (…);',a:"INSERT INTO Orders (OrderID, CustomerID, EmployeeID, OrderDate) VALUES (10323, 'ORF7', 5, '2187-04-01');",st:'SELECT OrderID, CustomerID, EmployeeID, OrderDate FROM Orders ORDER BY OrderID',k:'Zamówienie 10323 zapisane. Spóźnione o miesiąc.'}
];

