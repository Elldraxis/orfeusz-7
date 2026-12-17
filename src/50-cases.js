// ===== Rejestr baz danych =====
const DBS={
  stacja:{file:'baza_zalogi.db (Orfeusz-7)',seed:()=>SEED1},
  nw2187:{file:'northwind_orbital.db (2187)',seed:()=>SEED2},
  lacznosc:{file:'lacznosc.db (Orfeusz-7)',seed:()=>SEED3},
  rdzen:{file:'mnemos_rdzen.db (Orfeusz-7)',seed:()=>SEED4,hidden:1},
  northwind:{file:'northwind (sieć zaopatrzenia, 2180–2182)',seed:()=>genNorthwind(),seed2:()=>genNorthwind(7777)},
  library:{file:'library (biblioteka Orfeusza-7)',seed:()=>genLibrary(),seed2:()=>genLibrary(4242)},
  joindb:{file:'joindb (wymiana racji między modułami)',seed:()=>JOINDB},
  projekt:{file:'projekt.db (normalizacja)',seed:()=>SEED_PROJ,hidden:1},
  uczelnia:{file:'uczelnia.db (algebra relacji)',seed:()=>SEED_UCZ},
};
const CASES=[
{name:'Akt 1 · Próbka X-13',bar:'ARCHIWUM ZAŁOGI',id:'akt1',grp:'FABUŁA · STACJA ORFEUSZ-7',tag:'AKT 1',db:'stacja',ch:CH1,L:L1,tip:'opis dziennik',forbid:/kruk|damian|\b17\b|4K882/i,must:'Kruk',
 intro:[
  ['Rok 2219. Twój holownik złomiarski dokuje do Orfeusza-7 — stacji badawczej na orbicie Tytana, opuszczonej od 32 lat.','st'],
  ['W sali komputerowej, pod warstwą pyłu, stoi stary terminal z naklejką T-14. Po podłączeniu zasilania ekran budzi się z trzaskiem.','st'],
  ['MNEMOS: Ktoś… wreszcie. Jestem MNEMOS — a raczej to, co ze mnie zostało. Moja pamięć jest uszkodzona, ale baza danych przetrwała.','ai'],
  ['MNEMOS: Zanim ewakuowano załogę, z laboratorium zniknęło coś bardzo cennego. Pomóż mi ustalić, kto to zrobił. Rozmawiam tylko w języku SQL — nauczę cię go po drodze.','ai'],
  ['(Wpisz pomoc, żeby zobaczyć komendy terminala. Za każde zadanie dostajesz XP; podpowiedzi kosztują trochę punktów.)','dim']],
 end:[
  ['MNEMOS: Raport wysłany do floty. Po 32 latach ktoś wreszcie wie, kto ukradł Próbkę X-13. Dziękuję.','ai'],
  ['Przeszedłeś akt 1: SELECT, WHERE, LIKE, IN, NULL, ORDER BY, COUNT, SUM, GROUP BY, HAVING, JOIN, LEFT JOIN, UNION, podzapytania i UPDATE.','st'],
  ['MNEMOS: Jedno wciąż nie daje mi spokoju. Dlaczego 2 kwietnia padł reaktor? W ładowni jest drugi terminal…','ai'],
  ['Wpisz  sprawa 2, żeby otworzyć drugie archiwum. Polecam jednak najpierw  lab 1 — te same polecenia co na zajęciach, na archiwach stacji o układzie baz library i Northwind.','note']]},
{name:'Akt 2 · Reaktor (Northwind)',bar:'NORTHWIND TRADERS · ŁADOWNIA C',id:'akt2',grp:'FABUŁA · STACJA ORFEUSZ-7',tag:'AKT 2',db:'nw2187',ch:CH2,L:L2,tip:'opis Products',forbid:/zi[eę]b|rafa[lł]|7311|ceres|\b6\b/i,must:'Zięba',
 intro:[
  ['Ładownia C. Między kontenerami stoi drugi terminal z logo Northwind Traders — firmy, która zaopatrywała stację we wszystko: od herbaty po części reaktora.','st'],
  ['MNEMOS: Dziennik mówi „awaria reaktora”. Ale reaktory nie psują się same. Jeśli zabrakło części, ślad będzie w zamówieniach.','ai'],
  ['MNEMOS: To archiwum ma układ klasycznej bazy Northwind: Categories, Products, Orders, [Order Details], Customers, Employees, Suppliers, Shippers. Nazwy są po angielsku — te same zobaczysz na zajęciach.','ai'],
  ['(Nazwę tabeli ze spacją piszesz w nawiasach kwadratowych: [Order Details]. Wpisz tabele, żeby zobaczyć schemat.)','dim']],
 end:[
  ['MNEMOS: Rafał Zięba założył fikcyjnego klienta „Złomowisko Pas Ceres” z własnym numerem telefonu i sprzedawał sobie pręty chłodzące z 90% rabatem. Zamówienie stacji nr 10315 nigdy nie wyszło z magazynu — prętów już nie było. 2 kwietnia reaktor się przegrzał.','ai'],
  ['Przeszedłeś akt 2: BETWEEN, IS NULL, wyrażenia i aliasy, SUM, AVG, GROUP BY, HAVING, JOIN, self join, UNION, podzapytania skorelowane, EXISTS, DELETE i INSERT.','st'],
  ['MNEMOS: Kruk kradnie próbkę dla Nyx. Zięba sprzedaje pręty. Dwa przypadki w jednym miesiącu? Ktoś musiał im mówić, kiedy działać.','ai'],
  ['Wpisz  sprawa 3, żeby wrócić do sali komputerowej. Teraz dobry moment na  lab 2  (grupowanie) i  lab 3  (złączenia i zbiory).','note']]},
{name:'Akt 3 · Sygnał',bar:'ARCHIWUM ŁĄCZNOŚCI · T-14',id:'akt3',grp:'FABUŁA · STACJA ORFEUSZ-7',tag:'AKT 3',db:'lacznosc',ch:CH3,L:L3,tip:'opis transmisje',forbid:/rogal|kamil|kowal|\bjan\b|\b20\b|\b6\b|informatyk|inspekt|inspekcj/i,must:'Rogal',
 intro:[
  ['Wracasz do sali komputerowej. Terminal T-14 brzęczy cicho, jakby na ciebie czekał.','st'],
  ['MNEMOS: Muszę ci coś wyznać. W dzienniku jest wpis o anomalii 21 marca: transmisja do statku spoza floty. Według logów wysłano ją… z mojego konta.','ai'],
  ['MNEMOS: Nie pamiętam tego. Ktoś wymazał część mojej pamięci. Sprawdź mnie. Jeśli to ja zdradziłem załogę — masz prawo mnie wyłączyć.','ai'],
  ['MNEMOS: Ta część archiwum wymaga mocniejszych narzędzi: CASE, funkcji okienkowych, rekurencji. Nauczę cię ich.','ai'],
  ['(Nowe tabele: konta, sesje, transmisje, odczyty, przekazniki. Stare tabele załogi też tu są. Wpisz tabele.)','dim']],
 end:[
  ['MNEMOS: To nie byłem ja. Kamil Rogal przyleciał 1 marca jako „inspektor floty”, a pracował dla Korporacji Nyx. Przez moje konto przekazywał Krukowi kody alarmu, a Ziębie terminy odbioru prętów. Na koniec wymazał mi pamięć.','ai'],
  ['MNEMOS: Kradzież, sabotaż, ewakuacja — wszystko prowadziło do niego.','ai'],
  ['Przeszedłeś akt 3: CASE, COALESCE, funkcje tekstu i dat, agregacja warunkowa, podzapytania w SELECT, INTERSECT, EXCEPT, NOT EXISTS, ROW_NUMBER, RANK, SUM OVER, LAG, CTE, rekurencja i dzielenie relacyjne.','st'],
  ['MNEMOS: Zostało ostatnie zadanie: pomóż mi odbudować pamięć. Wpisz  sprawa 4.','note']]},
{name:'Akt 4 · Pamięć',bar:'RDZEŃ PAMIĘCI MNEMOS · T-14',id:'akt4',grp:'FABUŁA · STACJA ORFEUSZ-7',tag:'AKT 4',db:'rdzen',ch:CH4,L:L4,tip:'opis fragmenty',chain:1,
 intro:[
  ['Ostatni raz siadasz przy T-14. Ekran migocze, a w rogu pojawia się licznik: PAMIĘĆ MNEMOS: 0%.','st'],
  ['MNEMOS: Wiemy już, co się stało. Ale ja wciąż jestem dziurawy. Rogal wyczyścił moją tabelę pamięci — SELECT * FROM mnemos_pamiec zwraca pustkę.','ai'],
  ['MNEMOS: Do tej pory czytałeś dane. Teraz będziesz je projektować: tworzyć tabele, pilnować ich jakości i chronić je przed błędami. Wszystko, co zrobisz, zostaje — każdy krok buduje na poprzednim.','ai'],
  ['(Jeśli coś zepsujesz, wpisz reset — wrócisz do stanu z początku bieżącego zadania. W tym akcie klucze obce są włączone. Zajrzyj do tabel fragmenty, decyzja i audyt.)','dim']],
 end:d=>{const w=one(d,'SELECT wybor FROM decyzja ORDER BY id DESC LIMIT 1');return [...(w==='milcz'?[
  ['MNEMOS: Rozumiem. Zostanę tu, ze swoją pamięcią i swoją tajemnicą. Dziękuję, że dałeś mi wybór.','ai'],
  ['Twój holownik odcumowuje. W archiwum Orfeusza-7 zostaje wszystko, co odkryłeś. Rogal nigdy nie zostaje oskarżony — i nikt poza tobą o tym nie wie.','st']]:[
  ['MNEMOS: Wysyłam… Raport dotarł do floty. Za kilka godzin przylecą i wyczyszczą mój rdzeń. To dobrze. Prawda jest ważniejsza niż ja.','ai'],
  ['Flota rusza za Kamilem Rogalem, ale „inspektor” znika gdzieś między Saturnem a Ceres. Korporacja Nyx traci licencję na loty w układzie Saturna.','st']]),
  ['Przeszedłeś akt 4: CREATE TABLE, ograniczenia, INSERT … SELECT, UPDATE z funkcjami, DELETE z podzapytaniem, ALTER TABLE, indeksy, transakcje, klucze obce, widoki i wyzwalacze.','st'],
  ['To koniec historii Orfeusza-7. Zostały: laboratoria (lab 1–4), projektowanie i normalizacja, algebra relacji, programowanie T-SQL, test z wykładów (teoria) i egzamin próbny (egzamin). Wpisz  sprawa, żeby zobaczyć listę.','note']]}},
{name:'Trening · kolokwium',bar:'SYMULATOR KOLOKWIUM · NORTHWIND',id:'trening',grp:'TRENING',tag:'TRENING',db:'nw2187',ch:CH5,L:L5,tip:'opis Orders',drill:1,
 intro:[
  ['Tryb treningowy: 24 zadania w stylu kolokwium na bazie w układzie Northwind (tej samej co w akcie 2). Bez fabuły, za to z punktami doświadczenia.','st'],
  ['Rada: zanim napiszesz zapytanie, wpisz  opis <tabela>. Na kolokwium też zaczyna się od schematu.','dim']],
 end:[['Trening ukończony. Wpisz  profil, żeby zobaczyć wynik, albo  idz 1, żeby przejść zestaw jeszcze raz.','st']]}
];
CASES.splice(4,0,...LABS,...THEORY);

