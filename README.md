# Orfeusz-7 — terminal SQL

Gra tekstowa ucząca SQL i baz danych. Jesteś operatorem stacji Orfeusz-7 na orbicie Tytana i odtwarzasz, co się na niej stało, przez zapytania do baz stacji. Gra obejmuje fabułę w pięciu aktach, laboratoria (od SELECT do funkcji okna, rekurencyjnego CTE i T-SQL), teorię, algebrę relacji oraz kolokwium próbne na czas.

Zapytania piszesz w dialekcie T-SQL (SQL Server). Gra tłumaczy je na SQLite i wykonuje w przeglądarce, więc nie potrzebujesz żadnego serwera.

## Jak zagrać

* **W przeglądarce:** otwórz `index.html`. Silnik sql.js ładuje się z CDN, więc przy pierwszym uruchomieniu potrzebny jest internet.
* **Bez internetu:** otwórz `Orfeusz-7-offline.html`. To ta sama gra z silnikiem wbudowanym w plik.
* **GitHub Pages:** w ustawieniach repozytorium wybierz *Settings → Pages → Deploy from a branch → main / (root)*. Gra będzie dostępna pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Postęp zapisuje się w przeglądarce (localStorage). Komenda `eksport` zapisuje go do pliku.

## Budowanie

Gra jest składana z plików w `src/`. Po zmianach uruchom:

```
python build.py
```

Skrypt tworzy `index.html` i `Orfeusz-7-offline.html` (z wbudowanym `lib/sql-asm.js`). Nie ma innych zależności niż Python 3.

| plik | zawartość |
|---|---|
| `src/00-head.html`, `src/99-foot.html` | szkielet strony i style |
| `src/10-akt1-2.js`, `src/20-akt3-4.js` | akty fabularne 1–4 |
| `src/30-bazy.js` | generatory baz stacji (schematy Northwind, library, joindb z fabularnymi danymi) |
| `src/40-lab1-2.js`, `src/41-lab3-4.js` | laboratoria 1–4 |
| `src/45-praktyka.js` | normalizacja i związki, algebra relacji, programowanie T-SQL |
| `src/46-teoria.js` | test z teorii (140 pytań) |
| `src/50-cases.js` | rejestr baz danych stacji |
| `src/52-biblioteka.js` | akt 3B „Biblioteka stacji” |
| `src/53-scalenie.js` | druga kopia danych, wymagane nazwy kolumn, sprawdzanie finałów na zmienionych dowodach |
| `src/55-kampania.js`, `src/56-akt5.js` | kampania, dziennik Archiwistki, pytania o wnioski, akt 5 |
| `src/57-kolokwium.js` | tryb treningu i kolokwium próbne |
| `src/60-diagram.js` | diagramy ER |
| `src/80-tsql.js`, `src/85-tsqlprog.js` | tłumacz T-SQL → SQLite i interpreter programów T-SQL |
| `src/90-engine.js` | silnik gry: sprawdzanie odpowiedzi, postęp, komendy |

## Ograniczenia

* Pod spodem działa SQLite, a nie SQL Server. Tłumacz obsługuje często używaną część T-SQL, ale w szczegółach (daty, dzielenie liczb całkowitych, sortowanie tekstu) wyniki mogą się różnić od SQL Servera.
* Dane w bazach są fikcyjne i należą do świata gry.

## Licencja

Kod gry: licencja MIT, zob. [LICENSE](LICENSE).

Gra używa [sql.js](https://github.com/sql-js/sql.js) 1.10.3 (licencja MIT, w tym SQLite, które jest w domenie publicznej). Plik `lib/sql-asm.js` i silnik wbudowany w `Orfeusz-7-offline.html` pochodzą z tego projektu, zob. [lib/LICENSE-sql.js.txt](lib/LICENSE-sql.js.txt).
