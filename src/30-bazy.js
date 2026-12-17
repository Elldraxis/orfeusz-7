// ===== Bazy z laboratoriów: Northwind, library, joindb (generowane deterministycznie) =====
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const sq=v=>v==null?'NULL':typeof v==='number'?String(v):"'"+String(v).replace(/'/g,"''")+"'";
const ins=(t,rows)=>rows.length?`INSERT INTO ${t} VALUES\n`+rows.map(r=>'('+r.map(sq).join(',')+')').join(',\n')+';\n':'';
const dISO=d=>d.toISOString().slice(0,10);
// przesunięcie lat: dane z zajęć dzieją się w świecie gry (+184 lata: Northwind 2180–2182, biblioteka 2185–2186)
const yShift=(s,k)=>s.replace(/'(1[89]\d\d|20[0-4]\d)-(\d\d)-(\d\d)/g,(m,y,a,b)=>"'"+(+y+k)+'-'+a+'-'+b);
const addD=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return dISO(d)};

function genNorthwind(seed){
  const R=rng(seed||1996);const ri=(a,b)=>a+Math.floor(R()*(b-a+1));const pick=a=>a[Math.floor(R()*a.length)];
  let s=`
CREATE TABLE Categories(CategoryID INTEGER PRIMARY KEY, CategoryName NVARCHAR(15) NOT NULL, Description NTEXT);
CREATE TABLE Suppliers(SupplierID INTEGER PRIMARY KEY, CompanyName NVARCHAR(40) NOT NULL, ContactName NVARCHAR(30), ContactTitle NVARCHAR(30), Address NVARCHAR(60), City NVARCHAR(15), Region NVARCHAR(15), PostalCode NVARCHAR(10), Country NVARCHAR(15), Phone NVARCHAR(24), Fax NVARCHAR(24), HomePage NTEXT);
CREATE TABLE Products(ProductID INTEGER PRIMARY KEY, ProductName NVARCHAR(40) NOT NULL, SupplierID INT REFERENCES Suppliers(SupplierID), CategoryID INT REFERENCES Categories(CategoryID), QuantityPerUnit NVARCHAR(20), UnitPrice MONEY DEFAULT 0, UnitsInStock SMALLINT DEFAULT 0, UnitsOnOrder SMALLINT DEFAULT 0, ReorderLevel SMALLINT DEFAULT 0, Discontinued BIT NOT NULL DEFAULT 0);
CREATE TABLE Customers(CustomerID NCHAR(5) PRIMARY KEY, CompanyName NVARCHAR(40) NOT NULL, ContactName NVARCHAR(30), ContactTitle NVARCHAR(30), Address NVARCHAR(60), City NVARCHAR(15), Region NVARCHAR(15), PostalCode NVARCHAR(10), Country NVARCHAR(15), Phone NVARCHAR(24), Fax NVARCHAR(24));
CREATE TABLE Employees(EmployeeID INTEGER PRIMARY KEY, LastName NVARCHAR(20) NOT NULL, FirstName NVARCHAR(10) NOT NULL, Title NVARCHAR(30), TitleOfCourtesy NVARCHAR(25), BirthDate DATETIME, HireDate DATETIME, Address NVARCHAR(60), City NVARCHAR(15), Region NVARCHAR(15), PostalCode NVARCHAR(10), Country NVARCHAR(15), HomePhone NVARCHAR(24), Extension NVARCHAR(4), ReportsTo INT REFERENCES Employees(EmployeeID));
CREATE TABLE Shippers(ShipperID INTEGER PRIMARY KEY, CompanyName NVARCHAR(40) NOT NULL, Phone NVARCHAR(24));
CREATE TABLE Orders(OrderID INTEGER PRIMARY KEY, CustomerID NCHAR(5) REFERENCES Customers(CustomerID), EmployeeID INT REFERENCES Employees(EmployeeID), OrderDate DATETIME, RequiredDate DATETIME, ShippedDate DATETIME, ShipVia INT REFERENCES Shippers(ShipperID), Freight MONEY DEFAULT 0, ShipName NVARCHAR(40), ShipAddress NVARCHAR(60), ShipCity NVARCHAR(15), ShipRegion NVARCHAR(15), ShipPostalCode NVARCHAR(10), ShipCountry NVARCHAR(15));
CREATE TABLE [Order Details](OrderID INT NOT NULL REFERENCES Orders(OrderID), ProductID INT NOT NULL REFERENCES Products(ProductID), UnitPrice MONEY NOT NULL DEFAULT 0, Quantity SMALLINT NOT NULL DEFAULT 1, Discount REAL NOT NULL DEFAULT 0, PRIMARY KEY (OrderID, ProductID));
CREATE INDEX ix_od_prod ON [Order Details](ProductID); CREATE INDEX ix_o_cust ON Orders(CustomerID); CREATE INDEX ix_o_emp ON Orders(EmployeeID);
`;
  const cat=[[1,'Napoje','Woda z odzysku, herbaty, kawa, piwo z hydroponiki'],[2,'Chemia','Smary, uszczelniacze, kleje, środki czyszczące'],[3,'Racje','Racje żywnościowe, słodycze, pieczywo trwałe'],[4,'Leki','Leki, opatrunki, zestawy medyczne'],[5,'Narzędzia','Narzędzia ręczne, zestawy serwisowe, mierniki'],[6,'Części','Pompy, zawory, filtry, elementy chłodzenia'],[7,'Uprawy','Nasiona, sadzonki, pożywki hydroponiczne'],[8,'Tlen i woda','Butle tlenowe, filtry wody, regeneratory powietrza']];
  s+=ins('Categories',cat);
  const sup=[
  ['Kombinat Olympus','Iga Nowakowska','Kierownik zakupów','Dok D-10','Olympus',null,'EC1 4SD','Mars','(171) 555-2222',null,null],
  ['Chemia Hammaguir','Maja Witkowski','Administrator zamówień','Śluza 17, poziom E','Hammaguir','LA','70117','Ziemia','(100) 555-4822',null,'orf://katalog.agencja/chemiahammag'],
  ['Zakłady Sriharikota','Filip Lewandowski','Przedstawiciel handlowy','Galeria F 24','Sriharikota','MI','48104','Ziemia','(313) 555-5735','(313) 555-3349',null],
  ['Kupcy z Nowego Kioto','Piotr Grabowska','Kierownik marketingu','Korytarz 31, moduł G','Nowe Kioto',null,'100','Ganimedes','(03) 3555-5011',null,null],
  ['Laboratoria Haulani','Zofia Malinowski','Administrator eksportu','Pierścień H, sekcja 38','Haulani','Asturias','33007','Rea','(98) 598 76 54',null,null],
  ['Mayumi Systems','Krzysztof Rutkowska','Przedstawiciel marketingu','Rampa 45','Uruk',null,'545','Ganimedes','(06) 431-7877',null,'orf://katalog.agencja/mayumisystem'],
  ['Hurtownia Tycho','Leon Dąbrowska','Kierownik marketingu','Dok B-52','Tycho','Victoria','3058','Luna','(03) 444-2343','(03) 444-6588',null],
  ['Piekarnia polowa Gale','Nina Wieczorek','Przedstawiciel handlowy','Śluza 59, poziom C','Gale',null,'M14 GSD','Mars','(161) 555-4448',null,null],
  ['Narzędziownia Artur','Mikołaj Nowicka','Agent handlowy','Galeria D 66','Artur',null,'S-345 67','Mimas','031-987 65 43','031-987 65 91',null],
  ['Rozlewnia Konamara','Jan Wójcik','Kierownik marketingu','Korytarz 73, moduł E','Konamara',null,'5442','Europa','(11) 555 4640',null,null],
  ['Kuchnia Kraken','Agnieszka Kwiatkowska','Kierownik sprzedaży','Pierścień F, sekcja 80','Kraken',null,'10785','Tytan','(010) 9984510',null,null],
  ['Hurtownia Plutzer','Jakub Majewski','Kierownik marketingu zewn.','Rampa 87','Szangri-La',null,'60439','Tytan','(069) 992755',null,'orf://katalog.agencja/hurtowniaplu'],
  ['Tlenownia Hotei','Igor Walczak','Koordynator rynków zewn.','Dok H-94','Hotei',null,'27478','Tytan','(04721) 8713','(04721) 8714',null],
  ['Farmacja Fortini','Weronika Zielińska','Przedstawiciel handlowy','Śluza 101, poziom A','Turnus',null,'48100','Dione','(0544) 60323','(0544) 60603','orf://katalog.agencja/farmacjafort'],
  ['Medyka Tryton','Oskar Pawłowski','Kierownik marketingu','Galeria B 108','Sipapu',null,'1320','Tryton','(0)2-953010',null,null],
  ['Browar Alcântara','Tomasz Jaworska','Opiekun klientów regionu','Korytarz 115, moduł C','Alcântara','OR','97101','Ziemia','(503) 555-9931',null,null],
  ['Systemy podtrzymania Merlin','Julia Michalak','Przedstawiciel handlowy','Pierścień D, sekcja 122','Merlin',null,'S-123 45','Mimas','08-123 45 67',null,null],
  ['Winnice Samarkandy','Wojciech Kozłowski','Kierownik sprzedaży','Rampa 129','Samarkanda',null,'75004','Enceladus','(1) 03.83.00.68','(1) 03.83.00.62',null],
  ['Wodociągi Palmachim','Szymon Jabłońska','Agent hurtowy','Dok F-136','Palmachim','MA','02134','Ziemia','(617) 555-3267','(617) 555-3389',null],
  ['Handel Leka','Zuzanna Pawlak','Właściciel','Śluza 143, poziom G','Eris Stacja',null,'0512','Eris','555-8787',null,null],
  ['Instalacje Rheasilvia','Anna Kowalczyk','Kierownik sprzedaży','Galeria H 150','Rheasilvia',null,'2800','Westa','43844108','43844115',null],
  ['Fabryka racji Zaanse','Marek Krawczyk','Kierownik księgowości','Korytarz 157, moduł A','Hygiea Port',null,'9999 ZZ','Hygiea','(12345) 1212','(12345) 1210',null],
  ['Karkki','Natalia Olszewska','Kierownik produktu','Pierścień B, sekcja 164','Pallas Dolny',null,'53120','Pallas','(953) 10956',null,null],
  ['Baza zaopatrzenia Kopernik','Kamila Sikora','Przedstawiciel handlowy','Rampa 171','Kopernik','NSW','2042','Luna','(02) 555-5914','(02) 555-4873','orf://katalog.agencja/bazazaopatrz'],
  ['Stocznia Asgard','Bartosz Szymański','Kierownik marketingu','Dok D-178','Asgard','Québec','H1J 1C3','Kallisto','(514) 555-9022',null,null],
  ['Narzędzia Buttini','Emilia Michalska','Administrator zamówień','Śluza 185, poziom E','Latinus',null,'84100','Dione','(089) 6547665','(089) 6547667',null],
  ['Elektroliza Mosul','Maria Adamczyk','Kierownik sprzedaży','Galeria F 192','Mosul',null,'71300','Enceladus','85.57.00.07',null,null],
  ['Apteka szpitala Siraf','Paweł Nowak','Przedstawiciel handlowy','Korytarz 199, moduł G','Siraf',null,'74000','Enceladus','38.76.98.06','38.76.98.58',null],
  ['Spółdzielnia Burr','Oliwia Jankowska','Kierownik księgowości','Pierścień H, sekcja 206','Burr','Québec','J2S 7S8','Kallisto','(514) 555-2955','(514) 555-2921',null]];
  // adresy w świecie gry: region według miasta, kod pocztowy z prefiksem ciała niebieskiego
  const NW_REG={Walhalla:'Krater Walhalla',Asgard:'Krater Asgard',Burr:'Krater Asgard',Konamara:'Chaos Konamara',Tyr:'Krater Tyr',Rzym:'Region Rzym',Ilion:'Region Ilion',
    Tycho:'Mare Nubium',Kopernik:'Mare Imbrium',Haulani:'Krater Haulani',Kuru:'Gujana',Bajkonur:'Kazachstan',Canaveral:'Floryda',Wenchang:'Hajnan',Wostocznyj:'Amur',
    Tanegashima:'Kagoshima',Plesieck:'Archangielsk',Jiuquan:'Gansu',Xichang:'Syczuan',Hammaguir:'Béchar',Sriharikota:'Andhra',Alcântara:'Maranhão',Palmachim:'Centralny','Orbita Tytana':null,Warszawa:'mazowieckie',Kraków:'małopolskie',Gdańsk:'pomorskie',Poznań:'wielkopolskie'};
  const NW_CC={Tytan:'TY',Enceladus:'EN',Mars:'MA',Ziemia:'ZI',Rea:'RE',Dione:'DI',Ganimedes:'GA',Ceres:'CE',Japet:'JA',Tetyda:'TE',Mimas:'MI',Kallisto:'KA',Hyperion:'HY',
    Europa:'EU',Febe:'FE',Pandora:'PA',Janus:'JN',Io:'IO',Prometeusz:'PR',Tryton:'TR',Westa:'WE',Pallas:'PL',Luna:'LU',Eris:'ER',Hygiea:'HG'};
  const fixLoc=(r,ci,ri,pi,ki)=>{if(r[ri]!=null)r[ri]=NW_REG[r[ci]]||null;if(r[pi]!=null)r[pi]=(NW_CC[r[ki]]||'XX')+'-'+String(r[pi]).replace(/[^0-9A-Za-z]/g,'').toUpperCase().slice(0,6)};
  sup.forEach(r=>fixLoc(r,4,5,6,7));
  s+=ins('Suppliers',sup.map((r,i)=>[i+1,...r]));
  const P=[['Herbata hydroponiczna',1,1,'10 pud. × 20 torebek',18],['Piwo z hydroponiki',1,1,'24 butelki 0,33 l',19],['Smar silikonowy',1,2,'12 butelek 0,5 l',10],['Uszczelniacz próżniowy',2,2,'48 tub 170 g',22],['Pasta przewodząca',2,2,'36 pudełek',21.35],['Klej epoksydowy',3,2,'12 słoików 0,2 kg',25],['Nasiona pomidorów',3,7,'12 torebek',30],['Płyn chłodzący CX-4',3,2,'12 kanistrów 0,3 l',40],['Zawór ciśnieniowy Z-9',4,6,'18 szt.',97],['Filtr wody W-1',4,8,'12 szt.',31],['Antybiotyk szerokowidmowy',5,4,'100 kapsułek',21],['Zestaw opatrunkowy',5,4,'10 zestawów',38],['Kapsułki chloru',6,8,'pudło 2 kg',6],['Torf syntetyczny',6,7,'40 worków',23.25],['Rozpuszczalnik R-2',6,2,'24 butelki 0,25 l',15.5],['Racja deserowa R-3',7,3,'32 pudełka 0,5 kg',17.45],['Pompa obiegowa PX-1',7,6,'20 szt.',39],['Ciekły tlen (butla)',7,8,'16 kg',62.5],['Trufle pokładowe',8,3,'10 pud. × 12 szt.',9.2],['Marmolada kapitańska',8,3,'30 pudełek',81],['Suchary nawigacyjne',8,3,'24 opak. × 4 szt.',10],['Klucz dynamometryczny',9,5,'24 szt.',21],['Taśma uszczelniająca',9,5,'12 rolek',9],['Napój elektrolitowy',10,1,'12 puszek 0,33 l',4.5],['Krem orzechowy',11,3,'20 słoików 0,45 kg',14],['Żelki witaminowe',11,3,'100 torebek',31.23],['Czekolada energetyczna',11,3,'100 tabliczek',43.9],['Pożywka hydroponiczna',12,7,'25 kanistrów',45.6],['Turbina wentylacyjna',12,6,'50 szt.',123.79],['Wkład regeneratora CO2',13,8,'10 wkładów',25.89],['Płyn do iniekcji',14,4,'12 ampułek',12.5],['Środek przeciwbólowy',14,4,'24 opak.',32],['Witamina D3',15,4,'500 tabletek',2.5],['Ale Pierścień',16,1,'24 butelki 0,33 l',14],['Stout Kraken',16,1,'24 butelki 0,33 l',18],['Membrana odsalająca',17,8,'24 szt.',19],['Butla tlenowa 5 l',17,8,'12 szt.',26],['Wino z winnic Tytana',18,1,'12 butelek 0,75 l',263.5],['Nalewka ziołowa',18,1,'1 butelka 0,75 l',18],['Woda pitna',19,8,'24 puszki 0,12 l',18.4],['Woda technologiczna',19,8,'12 kanistrów',9.65],['Zestaw wierteł',20,5,'32 kpl.',14],['Kawa syntetyczna',20,1,'16 puszek 0,5 l',46],['Sól regeneracyjna',20,2,'20 worków 2 kg',19.45],['Pochłaniacz wilgoci',21,8,'1 kg',9.5],['Generator tlenu',21,8,'4 szt.',12],['Ciastka owsiane',22,3,'10 pudełek 0,1 kg',9.5],['Czekolada mleczna',22,3,'10 opak.',12.75],['Batony proteinowe',23,3,'24 opak. 50 g',20],['Biała czekolada',23,3,'12 tabliczek',16.25],['Sadzonki ziemniaków',24,7,'50 tacek',53],['Miernik promieniowania',24,5,'16 szt.',7],['Filtr powietrza F-2',24,6,'48 szt.',32.8],['Termopara rdzenia',25,6,'16 szt.',7.45],['Uszczelka pierścieniowa',25,6,'24 szt.',24],['Lutownica próżniowa',26,5,'24 szt.',38],['Latarka czołowa',26,5,'24 szt.',19.5],['Świeca tlenowa',27,8,'24 szt.',13.25],['Apteczka modułowa',28,4,'skrzynia 5 kg',55],['Maść na oparzenia',28,4,'15 tub 0,3 kg',34],['Olej hydrauliczny',29,2,'24 butelki 0,5 l',28.5],['Tabletki glukozowe',29,3,'48 opak.',49.3],['Pianka izolacyjna',7,2,'15 puszek 0,6 l',43.9],['Zestaw serwisowy EVA',12,5,'20 kpl.',33.25],['Odtłuszczacz',2,2,'32 butelki 0,24 l',21.05],['Środek odkażający',2,2,'24 słoiki 0,2 kg',17],['Lager Hangar',16,1,'24 butelki 0,33 l',14],['Herbatniki racyjne',8,3,'10 pud. × 8 szt.',12.5],['Zestaw chirurgiczny',15,4,'skrzynia 10 kg',36],['Lager Pustka',7,1,'24 butelki 0,33 l',15],['Krople radioochronne',15,4,'10 fiolek 50 ml',21.5],['Lek na chorobę lotną',14,4,'24 opak.',34.8],['Filtr węglowy',17,8,'24 szt.',15],['Grzybnia boczniaka',4,7,'5 kg',10],['Piwo Kopuła',12,1,'24 butelki 0,5 l',7.75],['Likier z moroszki',23,1,'500 ml',18],['Detergent pokładowy',12,2,'12 pudełek',13]];
  const zero=new Set([5,17,29,31,53]),disc=new Set([5,9,17,24,28,29,42,53]);
  s+=ins('Products',P.map((p,i)=>{const id=i+1;const st=zero.has(id)?0:ri(3,125);const oo=R()<.25?ri(1,8)*10:0;return [id,p[0],p[1],p[2],p[3],p[4],st,oo,ri(0,6)*5,disc.has(id)?1:0]}));
  const C=[
  ['KOPKR','Kopalnia Kraken','Anna Kowalczyk','Przedstawiciel handlowy','Korytarz 3, moduł A','Kraken',null,'12209','Tytan','030-0074321','030-0076545'],
  ['BODYS','Baza Odyseja (w budowie)','Marek Krawczyk','Właściciel','Pierścień B, sekcja 8','Odyseja',null,'05021','Tetyda','(5) 555-4729','(5) 555-3745'],
  ['OBTET','Obserwatorium Tetydy','Natalia Olszewska','Właściciel','Rampa 13','Odyseja',null,'05023','Tetyda','(5) 555-3932',null],
  ['POLYM','Port Olympus','Kamila Sikora','Przedstawiciel handlowy','Dok D-18','Olympus',null,'WA1 1DP','Mars','(171) 555-7788','(171) 555-6750'],
  ['SHERS','Stacja Herschel','Bartosz Szymański','Administrator zamówień','Śluza 23, poziom E','Herschel',null,'S-958 22','Mimas','0921-12 34 65','0921-12 34 67'],
  ['PLIGE','Platforma Ligeia','Emilia Michalska','Przedstawiciel handlowy','Galeria F 28','Ligeia',null,'68306','Tytan','0621-08460','0621-08924'],
  ['GKAIR','Gejzery Kair','Maria Adamczyk','Kierownik marketingu','Korytarz 33, moduł G','Kair',null,'67000','Enceladus','88.60.15.31','88.60.15.32'],
  ['KINKT','Kopalnia Inktomi','Paweł Nowak','Właściciel','Pierścień H, sekcja 38','Inktomi',null,'28023','Rea','(91) 555 22 82','(91) 555 91 99'],
  ['OALEK','Odwiert Aleksandria','Oliwia Jankowska','Właściciel','Rampa 43','Aleksandria',null,'13008','Enceladus','91.24.45.40','91.24.45.41'],
  ['BWALH','Baza Walhalla','Hanna Wróbel','Kierownik księgowości','Dok B-48','Walhalla','BC','T2F 8M4','Kallisto','(604) 555-4729','(604) 555-3745'],
  ['HOLYM','Hotel Olympus','Aleksander Górska','Przedstawiciel handlowy','Śluza 53, poziom C','Olympus',null,'EC2 5NT','Mars','(171) 555-1212',null],
  ['NYXJA','Korporacja Nyx — baza Japet','L. Sato','Agent handlowy','Galeria D 58','Roland',null,'1010','Japet','(1) 135-5555','(1) 135-4892'],
  ['SBOND','Sonda Bond','Katarzyna Piotrowski','Właściciel','Korytarz 63, moduł E','Bond',null,'3012','Hyperion','0452-076545',null],
  ['KKONA','Kopalnia lodu Konamara','Michał Stępień','Współpracownik handlowy','Pierścień F, sekcja 68','Konamara','SP','05432-043','Europa','(11) 555-7647',null],
  ['AGMAR','Agencja Orfeusz — biuro Mars','Alicja Baran','Przedstawiciel handlowy','Rampa 73','Olympus',null,'WX1 6LT','Mars','(171) 555-2282','(171) 555-9199'],
  ['RPUNG','Rafineria Punga','Lena Woźniak','Administrator zamówień','Dok H-78','Punga',null,'52066','Tytan','0241-039123','0241-059428'],
  ['LBAGD','Laboratorium Bagdad','Dawid Król','Właściciel','Śluza 83, poziom A','Bagdad',null,'44000','Enceladus','40.67.88.88','40.67.89.89'],
  ['SOLYM','Stocznia Olympus','Amelia Dudek','Agent handlowy','Galeria B 88','Olympus',null,'WX3 6FW','Mars','(171) 555-0297','(171) 555-3373'],
  ['PJASO','Placówka Jason','Ewa Wiśniewska','Kierownik sprzedaży','Korytarz 93, moduł C','Jason',null,'8010','Febe','7675-3425','7675-3426'],
  ['OKONA','Osada Konamara','Adam Mazur','Asystent marketingu','Pierścień D, sekcja 98','Konamara','SP','05442-030','Europa','(11) 555-9857',null],
  ['SREA2','Stacja Rea-2 (zamknięta)','Iga Nowakowska','Kierownik księgowości','Rampa 103','Inktomi',null,'28034','Rea','(91) 555 94 44','(91) 555 55 93'],
  ['HDAMA','Habitat Damaszek','Maja Witkowski','Asystent agenta','Dok F-108','Damaszek',null,'59000','Enceladus','20.16.10.16','20.16.10.17'],
  ['BXANA','Baza Xanadu','Filip Lewandowski','Kierownik marketingu','Śluza 113, poziom G','Xanadu',null,'80805','Tytan','089-0877310','089-0877451'],
  ['SZBAG','Szpital Bagdad','Piotr Grabowska','Kierownik marketingu','Galeria H 118','Bagdad',null,'44000','Enceladus','40.32.21.21','40.32.21.20'],
  ['PJANU','Posterunek Janus','Zofia Malinowski','Właściciel','Korytarz 123, moduł A','Rzym','DF','1081','Janus','(2) 283-2951','(2) 283-3397'],
  ['KOTYR','Kopalnia Tyr','Krzysztof Rutkowska','Kierownik księgowości','Pierścień B, sekcja 128','Tyr','RJ','05454-876','Europa','(21) 555-0091','(21) 555-8765'],
  ['MKURU','Magazyn kosmodromu Kuru','Leon Dąbrowska','Przedstawiciel handlowy','Rampa 133','Kuru','OR','97827','Ziemia','(503) 555-6874','(503) 555-2376'],
  ['MBAJK','Magazyn kosmodromu Bajkonur','Nina Wieczorek','Kierownik marketingu','Dok D-138','Bajkonur','WA','99362','Ziemia','(509) 555-7969','(509) 555-6221'],
  ['HSZAN','Habitat Szangri-La','Mikołaj Nowicka','Przedstawiciel handlowy','Śluza 143, poziom E','Szangri-La',null,'60528','Tytan','069-0245984','069-0245874'],
  ['SILIO','Stacja Ilion','Jan Wójcik','Kierownik księgowości','Galeria F 148','Ilion','Lara','3508','Janus','(9) 331-6954','(9) 331-7256'],
  ['CCANA','Centrum startowe Canaveral','Agnieszka Kwiatkowska','Kierownik sprzedaży','Korytarz 153, moduł G','Canaveral','OR','97219','Ziemia','(503) 555-9573','(503) 555-9646'],
  ['KENEA','Kolonia Eneasz','Jakub Majewski','Kierownik marketingu','Pierścień H, sekcja 158','Eneasz',null,'24100','Dione','035-640230','035-640231'],
  ['AFOLY','Akademia Floty Olympus','Igor Walczak','Współpracownik handlowy','Rampa 163','Olympus',null,'SW7 1RZ','Mars','(171) 555-7733','(171) 555-2530'],
  ['BJAPE','Baza Japet-Ciemna','Weronika Zielińska','Agent handlowy','Dok B-168','Roland',null,'1010','Japet','(1) 135-5333','(1) 135-5535'],
  ['SSAMA','Stacja Samarkanda (wygaszona)','Oskar Pawłowski','Właściciel','Śluza 173, poziom C','Samarkanda',null,'75012','Enceladus','(1) 42.34.22.66','(1) 42.34.22.77'],
  ['ORF07','Stacja Orfeusz-7','Adam Lewandowski','Logistyk stacji','Galeria D 178','Orbita Tytana',null,'01307','Tytan','0372-035188',null],
  ['FROLA','Farma Roland','Julia Michalak','Przedstawiciel handlowy','Korytarz 183, moduł E','Roland',null,'1010','Japet','(1) 123-5555','(1) 123-5556'],
  ['KWENC','Kosmodrom Wenchang','Wojciech Kozłowski','Asystent przedstawiciela','Pierścień F, sekcja 188','Wenchang','NM','87110','Ziemia','(505) 555-5939','(505) 555-3620'],
  ['HDYDO','Habitat Dydona','Szymon Jabłońska','Współpracownik handlowy','Rampa 193','Dydona',null,'42100','Dione','0522-556721','0522-556722'],
  ['SZINK','Szklarnie Inktomi','Zuzanna Pawlak','Kierownik księgowości','Dok H-198','Inktomi',null,'28001','Rea','(91) 745 6200','(91) 745 6210'],
  ['KWOST','Kosmodrom Wostocznyj','Anna Kowalczyk','Przedstawiciel handlowy','Śluza 203, poziom A','Wostocznyj','ID','83720','Ziemia','(208) 555-8097',null],
  ['ISAMA','Instytut Samarkanda','Marek Krawczyk','Kierownik marketingu','Galeria B 208','Samarkanda',null,'75016','Enceladus','(1) 47.55.60.10','(1) 47.55.60.20'],
  ['AGLOT','Agencja Orfeusz — centrum lotów','Natalia Olszewska','Kierownik marketingu','Korytarz 213, moduł C','Canaveral','OR','97201','Ziemia','(503) 555-3612',null],
  ['SADIR','Stacja Adiri','Kamila Sikora','Kierownik marketingu','Pierścień D, sekcja 218','Adiri',null,'44087','Tytan','0251-031259','0251-035695'],
  ['KODYS','Kantyna Odyseja','Bartosz Szymański','Właściciel','Rampa 223','Odyseja',null,'05033','Tetyda','(5) 555-2933',null],
  ['SKUFA','Skład Kufa','Emilia Michalska','Agent handlowy','Dok F-228','Kufa',null,'69004','Enceladus','78.32.54.86','78.32.54.87'],
  ['SBASR','Stacja Basra','Maria Adamczyk','Kierownik księgowości','Śluza 233, poziom G','Basra',null,'51100','Enceladus','26.47.15.10','26.47.15.11'],
  ['PPALL','Port Pallas','Paweł Nowak','Kierownik księgowości','Galeria H 238','Pallas Port',null,'90110','Pallas','981-443655','981-443655'],
  ['KTANE','Kosmodrom Tanegashima','Oliwia Jankowska','Właściciel','Korytarz 243, moduł A','Tanegashima','WA','98128','Ziemia','(206) 555-4112','(206) 555-4115'],
  ['WOLSK','Zajazd Wolskiego','Zbyszek Piestrzeniewicz','Właściciel','Pierścień B, sekcja 248','Occator',null,'01-012','Ceres','(26) 642-7012','(26) 642-7012']];
  C.forEach(r=>fixLoc(r,5,6,7,8));
  s+=ins('Customers',C);
  const E=[[1,'Dudek','Nina','Przedstawiciel handlowy','Pani','1948-12-08','1992-05-01','Dok F-41','Kraków','małopolskie','98122','Ziemia','(206) 555-9857','5467',2],
  [2,'Filar','Adam','Wiceprezes ds. sprzedaży','Dr','1952-02-19','1992-08-14','Śluza 42, poziom G','Warszawa','mazowieckie','98401','Ziemia','(206) 555-9482','3457',null],
  [3,'Lis','Joanna','Przedstawiciel handlowy','Pani','1963-08-30','1992-04-01','Galeria H 43','Gdańsk','pomorskie','98033','Ziemia','(206) 555-3412','3355',2],
  [4,'Pawlak','Marta','Przedstawiciel handlowy','Pani','1937-09-19','1993-05-03','Korytarz 44, moduł A','Poznań','wielkopolskie','98052','Ziemia','(206) 555-8122','5176',2],
  [5,'Bielik','Stefan','Kierownik sprzedaży','Pan','1955-03-04','1993-10-17','Pierścień B, sekcja 45','Olympus',null,'SW1 8JR','Mars','(71) 555-4848','3453',2],
  [6,'Sato','Michał','Przedstawiciel handlowy','Pan','1963-07-02','1993-10-17','Rampa 46','Olympus',null,'EC2 7JR','Mars','(71) 555-7773','428',5],
  [7,'Kruczek','Robert','Przedstawiciel handlowy','Pan','1960-05-29','1994-01-02','Dok D-47','Olympus',null,'RG1 9SP','Mars','(71) 555-5598','465',5],
  [8,'Celak','Laura','Koordynator sprzedaży','Pani','1958-01-09','1994-03-05','Śluza 48, poziom E','Warszawa','mazowieckie','98105','Ziemia','(206) 555-1189','2344',2],
  [9,'Dorn','Anna','Przedstawiciel handlowy','Pani','1966-01-27','1994-11-15','Galeria F 49','Olympus',null,'WG2 7LT','Mars','(71) 555-4444','452',5]];
  E.forEach(r=>fixLoc(r,8,9,10,11));
  s+=ins('Employees',E);
  s+=ins('Shippers',[[1,'Prom Wróbel','(503) 555-9831'],[2,'Frachtowiec Sokół','(503) 555-3199'],[3,'Holownik Jaskółka','(503) 555-9931']]);
  // --- zamówienia
  const cw={KWOST:31,PJASO:30,ORF07:28,FOLKO:0,HUNGO:0,KWENC:18,KOTYR:14,SHERS:18,OALEK:17,BXANA:15,KTANE:14,HSZAN:15,POLYM:13,BWALH:14,SUPRD:0,KOENE:0,QUEEN:0,SILIO:14,KENEA:10,GKAIR:11,SKUFA:10,PPALL:15,HDYDO:12,CCANA:8,SBOND:8,KODYS:10,RICAR:0,ISAMA:4,SADIR:6,SBASR:5,BODYS:4,OBTET:7,PLIGE:7,KINKT:3,HOLYM:10,NYXJA:6,KKONA:5,AGMAR:3,RPUNG:6,LBAGD:4,SOLYM:8,OKONA:7,HDAMA:5,SZBAG:3,PJANU:2,MKURU:5,MBAJK:2,AFOLY:3,BJAPE:5,FROLA:5,SZINK:5,AGLOT:4,WOLSK:7,KOPKR:6,SREA2:0,SSAMA:0};
  const custs=C.map(c=>c[0]).filter(id=>cw[id]>0),wsum=custs.reduce((a,id)=>a+cw[id],0);
  const pickC=()=>{let r=R()*wsum;for(const id of custs){r-=cw[id];if(r<=0)return id}return custs[0]};
  const ew=[1,1.3,0.8,1.2,1.5,0.5,0.7,0.9,1.0,0.5],esum=ew.slice(1).reduce((a,b)=>a+b,0);
  const pickE=()=>{let r=R()*esum;for(let i=1;i<=9;i++){r-=ew[i];if(r<=0)return i}return 4};
  const cust=Object.fromEntries(C.map(c=>[c[0],c]));
  const O=[],D=[];
  const perMonth=(y,m)=>y===1996?25:y===1997?34:(m<5?62:18);
  const dates=[];
  for(let y=1996;y<=1998;y++)for(let m=(y===1996?7:1);m<=(y===1998?5:12);m++){const n=perMonth(y,m);const days=new Date(Date.UTC(y,m,0)).getUTCDate();const last=y===1998&&m===5?6:days;for(let k=0;k<n;k++){const d=y===1996&&m===7?ri(9,days):ri(1,last);dates.push(`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`)}}
  dates.push('1997-09-05','1997-09-05','1997-09-05');
  dates.sort();
  const fixed=[[10248,'SBASR',5,'1996-07-04','1996-08-01','1996-07-16',3,32.38,[[11,14,12,0],[42,9.8,10,0],[72,34.8,5,0]]],
               [10249,'SADIR',6,'1996-07-05','1996-08-16','1996-07-10',1,11.61,[[14,18.6,9,0],[51,42.4,40,0]]],
               [10250,'KOTYR',4,'1996-07-08','1996-08-05','1996-07-12',2,65.83,[[41,7.7,10,0],[51,42.4,35,0.15],[65,16.8,15,0.15]]],
               [10251,'SKUFA',3,'1996-07-08','1996-08-05','1996-07-15',1,41.34,[[22,16.8,6,0.05],[57,15.6,15,0.05],[65,16.8,20,0]]]];
  let oid=10252;const prodsByCat={};P.forEach((p,i)=>(prodsByCat[p[2]]=prodsByCat[p[2]]||[]).push(i+1));
  const order=(id,c,e,od,rq,sh,via,fr)=>{const cc=cust[c];O.push([id,c,e,od,rq,sh,via,fr,cc[1],cc[4],cc[5],cc[6],cc[7],cc[8]])};
  for(const f of fixed){order(f[0],f[1],f[2],f[3],f[4],f[5],f[6],f[7]);for(const l of f[8])D.push([f[0],...l])}
  const priceAt=(pid,od)=>{const p=P[pid-1][4];return od<'1997-01-01'?Math.round(p*0.8*100)/100:p};
  const QTY=[1,2,3,4,5,6,8,10,10,12,12,15,15,15,18,20,20,20,24,25,25,28,30,30,30,35,36,40,40,42,45,50,50,55,60,60,65,70,80,90,100,110,120];
  const DIS=[0,0,0,0,0,0,0,0.05,0.05,0.1,0.1,0.15,0.2,0.25];
  for(const od of dates){
    const id=oid++;let c=pickC();const e=pickE();const via=ri(1,3);
    let sh=addD(od,ri(1,35));if(sh>'1998-05-06')sh=null;if(od>='1998-04-22'&&R()<.6)sh=null;
    const rq=addD(od,R()<.1?14:R()<.1?42:28);
    const fr=Math.round((R()<.15?R()*600+100:R()*95)*100)/100+0.02;
    order(id,c,e,od,rq,sh,via,Math.round(fr*100)/100);
    let n=R()<.03?ri(6,7):ri(1,5);
    const used=new Set();
    for(let k=0;k<n;k++){let pid;do{pid=ri(1,77)}while(used.has(pid));
      if(via===3&&od.startsWith('1997-03')&&P[pid-1][2]===6){continue}
      used.add(pid);D.push([id,pid,priceAt(pid,od),pick(QTY),pick(DIS)])}
    if(!used.size){const pid=1+((id*7)%77);const p=P[pid-1][2]===6?1:pid;D.push([id,p,priceAt(p,od),12,0])}
  }
  // duże zamówienie na koniec (25 pozycji) i niezrealizowane do Argentyny
  const big=oid++;order(big,'KWENC',8,'1998-05-06','1998-06-03',null,2,8.53);
  for(let pid=2;pid<=77&&D.filter(x=>x[0]===big).length<25;pid+=3)D.push([big,pid,P[pid-1][4],ri(1,20),0]);
  const arg=oid++;order(arg,'FROLA',4,'1998-05-05','1998-06-02',null,1,1.29);D.push([arg,10,31,30,0],[arg,24,4.5,20,0]);
  const arg2=oid++;order(arg2,'NYXJA',3,'1998-05-05','1998-06-02',null,3,11.65);D.push([arg2,63,43.9,15,0]);
  s+=ins('Orders',O);
  for(let i=0;i<D.length;i+=400)s+=ins('[Order Details]',D.slice(i,i+400));
  return yShift(s,184);
}

function genLibrary(seed){
  const R=rng(seed||2001);const ri=(a,b)=>a+Math.floor(R()*(b-a+1));const pick=a=>a[Math.floor(R()*a.length)];
  let s=`
CREATE TABLE member(member_no SMALLINT PRIMARY KEY, lastname VARCHAR(15) NOT NULL, firstname VARCHAR(15) NOT NULL, middleinitial CHAR(1), photograph IMAGE);
CREATE TABLE adult(member_no SMALLINT PRIMARY KEY REFERENCES member(member_no), street VARCHAR(15) NOT NULL, city VARCHAR(15) NOT NULL, state CHAR(2) NOT NULL, zip CHAR(10), phone_no CHAR(13), expr_date DATETIME NOT NULL);
CREATE TABLE juvenile(member_no SMALLINT PRIMARY KEY REFERENCES member(member_no), adult_member_no SMALLINT NOT NULL REFERENCES adult(member_no), birth_date DATETIME NOT NULL);
CREATE TABLE title(title_no INT PRIMARY KEY, title VARCHAR(63) NOT NULL, author VARCHAR(31) NOT NULL, synopsis TEXT);
CREATE TABLE item(isbn INT PRIMARY KEY, title_no INT NOT NULL REFERENCES title(title_no), translation CHAR(8), cover CHAR(8), loanable CHAR(1));
CREATE TABLE copy(isbn INT NOT NULL REFERENCES item(isbn), copy_no SMALLINT NOT NULL, title_no INT NOT NULL REFERENCES title(title_no), on_loan CHAR(1) NOT NULL, PRIMARY KEY (isbn, copy_no));
CREATE TABLE reservation(isbn INT NOT NULL REFERENCES item(isbn), member_no SMALLINT NOT NULL REFERENCES member(member_no), log_date DATETIME, remarks TEXT, PRIMARY KEY (isbn, member_no));
CREATE TABLE loan(isbn INT NOT NULL, copy_no SMALLINT NOT NULL, title_no INT NOT NULL REFERENCES title(title_no), member_no SMALLINT NOT NULL REFERENCES member(member_no), out_date DATETIME NOT NULL, due_date DATETIME NOT NULL, PRIMARY KEY (isbn, copy_no), FOREIGN KEY (isbn, copy_no) REFERENCES copy(isbn, copy_no));
CREATE TABLE loanhist(isbn INT NOT NULL, copy_no SMALLINT NOT NULL, out_date DATETIME NOT NULL, title_no INT NOT NULL REFERENCES title(title_no), member_no SMALLINT NOT NULL REFERENCES member(member_no), due_date DATETIME, in_date DATETIME, fine_assessed MONEY, fine_paid MONEY, fine_waived MONEY, remarks TEXT, PRIMARY KEY (isbn, copy_no, out_date), FOREIGN KEY (isbn, copy_no) REFERENCES copy(isbn, copy_no));
CREATE INDEX ix_lh_title ON loanhist(title_no); CREATE INDEX ix_lh_mem ON loanhist(member_no); CREATE INDEX ix_l_title ON loan(title_no); CREATE INDEX ix_l_mem ON loan(member_no); CREATE INDEX ix_j_adult ON juvenile(adult_member_no);
`;
  const T=[['Kroniki Saturna','Agencja Orfeusz'],['Listy z Olympusa','Alicja Wilczyńska'],['Hotel na orbicie','Artur Hajduk'],['Miś na Księżycu','Anna Milewska'],['Kroniki stacji: Oliwer','Helena Mróz'],['Duma i pierścienie','Henryk Bąk'],['Wiersze z orbity','Emilia Dąbek'],['Przygody kurierki z Tytana','Hubert Pyl'],['Księga Drogi i Cnoty','Laozi'],['Opowieść o dwóch stacjach','Helena Mróz'],['Swatka z Enceladusa','Henryk Bąk'],['Przygody na metanowej rzece','Marek Tywoniuk'],['Wielkie nadzieje Agencji','Helena Mróz'],['Rozważna i radiooperator','Henryk Bąk'],['Ostatni koloniści','Jakub Kuper'],['Skarb pasa Kuipera','Robert Stefański'],['Zew pustki','Jacek Londyński'],['Biały lewiatan','Herman Melwiński'],['Przygody Tomka na Febe','Marek Tywoniuk'],['Szkarłatne piętno','Natan Hartwig'],['Rok w kapsule','Henryk Torski'],['Przygody detektywa z Marsa','Artur Dojlidko'],['Istota z bioreaktora','Maria Szelągowska'],['Hrabia z ciemnej strony','Bram Stokowski'],['Podręcznik reaktora orbitalnego','Agencja Orfeusz'],['Atlas księżyców Saturna','Kartografowie Agencji'],['Hydroponika dla każdego','Ewelina Szyszko'],['Medycyna w nieważkości','Anna Nowak'],['Pani metanowego jeziora','Walter Szkot'],['Pilotaż promów orbitalnych','Piotr Zając'],['Książę','Niccolò Machiavelli'],['Państwo','Platon'],['Kuchnia na dwadzieścia dwie osoby','Zofia Lis'],['Faust','Johann Goethe'],['Cztery siostry z kopuły','Ludwika Alkot'],['Guwernantka z Thornfield-7','Charlotta Bronik'],['Wichrowe wzgórza Tytana','Emilia Bronik'],['Księga szklarni','Rudyard Kipel'],['W 80 dni dookoła Saturna','Juliusz Verne'],['Dwadzieścia tysięcy mil pod lodem Europy','Juliusz Verne'],['Bezpieczeństwo modułów','Robert Sikora'],['Logistyka zaopatrzenia orbitalnego','Adam Lewandowski'],['Wojna i pokój','Lew Tołstoj'],['Fotografia naukowa w próżni','Tomasz Wilk'],['Zbrodnia i kara','Fiodor Dostojewski'],['Mechanika układów chłodzenia','Ewa Kos'],['Dawid w ładowni C','Helena Mróz'],['Perswazje','Henryk Bąk'],['Książka kucharska stacji','Wiktor Sroka'],['Kucyk z wyspy Chincoteague','Małgorzata Henry']];
  const SYN=['Historia Agencji Orfeusz od pierwszej stacji na orbicie Tytana do wielkiej rozbudowy floty.','Korespondencja dwóch sióstr: jedna została na Ziemi, druga wyjechała do kolonii na Marsie.','Tydzień w hotelu na orbicie, w którym każdy gość ukrywa powód swojej podróży.','Miś goni słoik miodu, który w niskiej grawitacji skacze zadziwiająco wysoko.','Pierwszy tom kronik Heleny: sierota z doków Orfeusza-7 szuka w archiwum nazwiska matki.','Wspomnienia radiooperatora o dumie, uprzedzeniach i nocnych wachtach przy antenie.','Wiersze pisane na nocnych wachtach, zebrane w ciągu jednego okrążenia Saturna.','Kurierka z Tytana przewozi przesyłki, których nikt nie powinien otwierać.','Krótkie rozważania o prostocie, umiarze i kierowaniu wspólnotą bez przymusu.','Dwie stacje wysyłają identyczny sygnał ratunkowy. Tylko jedna z nich jest zamieszkana.','Henryk Bąk o swatce z Enceladusa, która myliła się co do wszystkich, prócz siebie.','Dwójka przyjaciół płynie tratwą po metanowych rzekach Tytana.','Stypendysta Agencji próbuje odgadnąć, kto przez lata opłacał jego szkolenie.','Radiooperator zna głos dyspozytorki z codziennych meldunków. Spotkanie wszystko komplikuje.','Ostatni mieszkańcy placówki czekają na decyzję o zamknięciu kolonii.','Na starej mapie pasa Kuipera chłopiec znajduje obiekt, który nigdy nie stoi w tym samym miejscu.','Pies holownika słyszy zew pustki, gdy milkną wszystkie ludzkie głosy.','Kierownik hodowli ściga białego lewiatana w podziemnym oceanie Enceladusa.','Tomek namawia kolegów z Febe, by w jego zastępstwie malowali poszycie stacji.','Kolonistka nosi znak publicznego potępienia, a ojciec jej dziecka milczy.','Dziennik roku spędzonego samotnie w kapsule na skraju szlaku transportowego.','Detektyw z Olympusa rozwiązuje zagadki, których nie rozumie policja kolonii.','Organizm wyhodowany w bioreaktorze uczy się mówić i pyta o swoją rodzinę.','Na nocną stronę Japetu przybywa skrzynia z ziemią z odległej planety.','Procedury pracy, chłodzenia i awaryjnego wygaszania reaktorów stacji orbitalnych.','Mapy i dane wszystkich zamieszkanych księżyców Saturna, z trasami promów.','Ewelina Szyszko o uprawach bez gleby: pożywki, światło, choroby roślin w kopułach.','Anna Nowak o leczeniu w nieważkości: urazy, promieniowanie, choroba lotna.','Przewoźniczka z metanowego jeziora zna imię każdego, kto przepływa na drugi brzeg.','Piotr Zając o dokowaniu, manewrach przy słabej grawitacji i lotach w burzy.','Traktat o zdobywaniu i utrzymywaniu władzy.','Dialog o sprawiedliwości i idealnym państwie.','Zofia Lis o gotowaniu z racji, zapasów i tego, co urośnie w szklarni.','Uczony zawiera pakt w zamian za wiedzę i chwilę pełnego spełnienia.','Cztery siostry dorastają w kopule mieszkalnej i wybierają własne drogi.','Guwernantka przybywa na stację Thornfield-7 i słyszy za grodzią zagadkowy śmiech.','Dwie rodziny dzielą kopułę na Tytanie. Za ścianą od lat szaleje ta sama burza.','Chłopiec wychowany przez zwierzęta z opuszczonej szklarni botanicznej.','Zakład o to, kto okrąży Saturna w osiemdziesiąt dni, korzystając tylko z promów rozkładowych.','Okręt pod lodem Europy i kapitan, który nie chce wracać na powierzchnię.','Robert Sikora o grodziach, alarmach i tym, co robić, gdy moduł traci szczelność.','Adam Lewandowski o planowaniu dostaw: zapasy, terminy i ryzyko jednego dostawcy.','Wojna, rodziny arystokratów i pytania o sens historii.','Tomasz Wilk o fotografowaniu eksperymentów w próżni i przy silnym promieniowaniu.','Student popełnia zbrodnię i nie może uciec od własnego sumienia.','Ewa Kos o pompach, prętach i obiegach chłodzenia — z rozdziałem o awariach.','Helena o chłopcu, który dorastał w ładowni C wśród skrzyń i paczek.','Henryk Bąk o drugiej szansie i perswazji przyjaciół.','Wiktor Sroka o kuchni stacji: racje, które dają się zjeść, i święta z niczego.','Rodzeństwo z wyspy Chincoteague zbiera pieniądze, by kupić dziką klacz.'];
  s+=ins('title',T.map((t,i)=>[i+1,t[0],t[1],SYN[i]]));
  const items=[],copies=[];let isbn=1;
  T.forEach((t,i)=>{const n=i<12?ri(2,3):ri(1,3);for(let k=0;k<n;k++){const lo=(k===2&&R()<.5)?'N':'Y';items.push([isbn,i+1,k===0?'POLSKI':pick(['FRANÇAIS','DEUTSCH','ESPAÑOL','POLSKI']),pick(['TWARDA','MIĘKKA']),lo]);const nc=ri(1,lo==='Y'?6:2);for(let c=1;c<=nc;c++)copies.push([isbn,c,i+1,'N']);isbn++}});
  s+=ins('item',items);
  const FN=['Jan','Maria','Robert','Patrycja','Jakub','Lidia','Michał','Barbara','Wiktor','Elżbieta','Dawid','Jolanta','Ryszard','Zuzanna','Józef','Małgorzata','Tomasz','Dorota','Karol','Liza','Krzysztof','Natalia','Daniel','Karolina','Paweł','Beata','Marek','Helena','Dominik','Sandra','Jerzy','Dominika','Kamil','Karina','Szymon','Renata','Edward','Sara','Bartosz','Michalina','Roman','Laura','Antoni','Sara','Kacper','Kinga','Jacek','Daria','Mateusz','Joanna','Andrzej','Bogdan','Sylwia','Jacek'];
  const LN=['Adamski','Baran','Hejmo','Kowal','Janowski','Wilk','Brzeziński','Jóźwiak','Młynarz','Dawidowski','Wilczek','Morawski','Krawiec','Tomasz','Jackowski','Białek','Haraś','Marciniak','Tomaszewski','Garbacz','Martyniak','Robak','Klarecki','Rodak','Lewicki','Li','Wędrowski','Halicki','Alski','Młodzik','Królik','Rajski','Szot','Zieliński','Piekarz','Adamiak','Nelski','Górny','Kampa','Michalski','Robertski','Kartuz','Filipek','Ewański','Tokarz','Torski','Parkowski','Kolasa','Edwardski','Stawarz','Graf','Chen','Rossi','Kowalski'];
  const MI='ABCDEFGHJKLMNPRSTW';
  const CITIES={OM:['Omega Kopuła','Omega Hangar','Omega Lab'],AL:['Alfa Kopuła','Alfa Hangar','Alfa Ogród','Alfa Lab','Alfa Dok'],BE:['Beta Kopuła','Beta Hangar','Beta Ogród','Beta Lab','Beta Dok'],GA:['Gamma Kopuła','Gamma Hangar','Gamma Ogród','Gamma Lab'],DE:['Delta Kopuła','Delta Hangar','Delta Ogród'],EP:['Epsilon Kopuła','Epsilon Hangar'],ZE:['Zeta Kopuła','Zeta Hangar'],ET:['Eta Kopuła','Eta Hangar','Eta Ogród'],TE:['Theta Kopuła','Theta Hangar'],IO:['Iota Kopuła'],KA:['Kappa Kopuła','Kappa Hangar'],LA:['Lambda Kopuła'],MU:['Mu Kopuła']};
  const SW=[['AL',30],['BE',16],['GA',11],['DE',9],['EP',5],['ZE',5],['ET',7],['TE',6],['IO',4],['KA',4],['LA',2],['MU',1]];
  const pickState=()=>{let r=R()*100;for(const [st,w] of SW){r-=w;if(r<=0)return st}return 'AL'};
  const STREETS=['Korytarz 1','Korytarz 2','Korytarz 3','Pierścień A','Pierścień B','Rampa 4','Śluza 7','Galeria W','Galeria Z','Szyb 2','Hangar 3','Tunel 4','Mostek C','Ogród','Dok 5']; /* adres mieści się w street VARCHAR(15) */
  const CREW=[['Nowak','Anna','AL'],['Zając','Piotr','AL'],['Wróbel','Irena','BE'],['Lis','Zofia','GA'],['Mazur','Ewa','DE'],['Dudek','Marta','BE'],['Bąk','Henryk','AL'],['Kos','Ewa','AL'],['Sikora','Robert','OM'],['Wilk','Tomasz','GA'],['Pawlak','Karolina','BE'],['Lewandowski','Adam','DE'],['Grab','Natalia','AL'],['Czajka','Bartosz','BE'],['Kruk','Damian','GA'],['Sroka','Wiktor','OM'],['Szyszko','Ewelina','BE'],['Wiśniewski','Oskar','AL']];
  const NA=330,NJ=170;const members=[],adults=[],juv=[];
  for(let m=1;m<=NA;m++){let ln=m<=6?'Adamski':pick(LN),fn=pick(FN),mi=R()<.2?null:pick(MI.split(''));if(m===19){ln='Mróz';fn='Helena';mi='M'}if(m===213){ln='Graf';fn='Ludwik';mi='A'}const cw0=CREW[m-101];if(cw0){ln=cw0[0];fn=cw0[1]}
    if(m===1){fn='Andrzej';mi='A'}if(m===4){fn='Bogdan';mi='B'}if(m===5){fn='Sylwia';mi='A'}if(m===2){fn='Jan';mi='A'}
    members.push([m,ln,fn,mi,null]);const st0=m<=6?(m%2?'AL':'BE'):pickState(),st=m===19?'DE':CREW[m-101]?CREW[m-101][2]:st0; /* Helena mieszkała w sektorze Delta */
    adults.push([m,ri(1,999)+' '+pick(STREETS),pick(CITIES[st]),st,String(ri(10000,99999)),R()<.1?null:`(${ri(200,989)})555-${String(ri(0,9999)).padStart(4,'0')}`,addD('2002-01-01',ri(0,600))]);}
  // dzieci: rozkład z kilkoma dużymi rodzinami w AZ i CA
  const parents=[];const az=adults.filter(a=>a[3]==='GA').map(a=>a[0]),ca=adults.filter(a=>a[3]==='BE').map(a=>a[0]);
  az.slice(0,4).forEach((p,i)=>{for(let k=0;k<[3,3,4,5][i];k++)parents.push(p)});
  ca.slice(0,4).forEach((p,i)=>{for(let k=0;k<[4,4,5,3][i];k++)parents.push(p)});
  while(parents.length<NJ){const p=ri(1,NA);parents.push(p);if(R()<.35&&parents.length<NJ)parents.push(p)}
  parents.slice(0,NJ).forEach((p,i)=>{if(p===19)p=20;/* jedyne dziecko Heleny dopisuje akt 3B */const m=NA+1+i;const par=members[p-1];members.push([m,par[1],pick(FN),R()<.3?null:pick(MI.split('')),null]);juv.push([m,p,addD('1985-01-01',ri(0,6200))])});
  s+=ins('member',members);s+=ins('adult',adults);s+=ins('juvenile',juv);
  // historia wypożyczeń 2001–2002
  const loanable=copies.filter(c=>items[c[0]-1][4]==='Y');const hist=[],seen=new Set();
  const T9=copies.filter(c=>c[2]===9);
  for(let k=0;k<2600;k++){
    const cp=k<40?pick(T9):pick(loanable);const out=addD('2001-01-02',ri(0,700));const key=cp[0]+'/'+cp[1]+'/'+out;if(seen.has(key))continue;seen.add(key);
    const mem0=ri(1,NA+NJ),mem=k<40&&k%3===0?19:mem0;const due=addD(out,14);const len=R()<.65?ri(2,14):ri(15,45);const inn=addD(out,len);
    const late=Math.max(0,len-14);let fa=null,fp=null,fw=null;
    if(late>0){fa=Math.round(late*0.25*100)/100;const r=R();if(r<.7)fp=fa;else if(r<.82)fp=Math.round(fa/2*100)/100;else if(r<.92)fw=fa}
    hist.push([cp[0],cp[1],out,cp[2],mem,due,inn,fa,fp,fw,null]);
  }
  hist.sort((a,b)=>a[2]<b[2]?-1:1);
  /* spójność: egzemplarz naraz u jednej osoby, dziecko nie wypożycza przed urodzeniem, Helena (19) zawsze oddaje po terminie */
  const born={},par={};juv.forEach(j=>{born[j[0]]=j[2];par[j[0]]=j[1]});
  const byTitle={};copies.forEach(c=>{if(items[c[0]-1][4]==='Y')(byTitle[c[2]]=byTitle[c[2]]||[]).push(c)});
  const busy={},keep=[];
  for(const h of hist){if(born[h[4]]&&born[h[4]]>h[2])h[4]=par[h[4]];
    if(h[4]===19){const late=3+(h[0]*7+h[2].charCodeAt(9))%12;h[6]=addD(h[5],late);h[7]=Math.round(late*0.25*100)/100;h[8]=h[7];h[9]=null}
    const free=c=>!(busy[c[0]+'/'+c[1]]>=h[2]);let cp=[h[0],h[1]];
    if(!free(cp)){const alt=(byTitle[h[3]]||[]).find(free);if(!alt)continue;cp=[alt[0],alt[1]]}
    h[0]=cp[0];h[1]=cp[1];busy[cp[0]+'/'+cp[1]]=h[6];keep.push(h)}
  hist.length=0;keep.forEach(h=>hist.push(h));
  /* kartka znaleziona w książce: trop z palety 1003 sztuk w joindb (Lab 3, rozdział dodatkowy) */
  const ticket=hist.filter(h=>h[4]===19).sort((a,b)=>b[2].localeCompare(a[2]))[0];if(ticket)ticket[10]='Dok inspekcji floty / 1003 gruszki z jednej palety. Racje dla jednej osoby na długą drogę. Kto ją planuje? H.M.';
  for(let i=0;i<hist.length;i+=400)s+=ins('loanhist',hist.slice(i,i+400));
  // bieżące wypożyczenia
  const loans=[],onl=new Set();
  for(let k=0;k<80;k++){const cp=pick(loanable);const key=cp[0]+'/'+cp[1];if(onl.has(key))continue;const out=addD('2002-12-01',ri(0,24));let mem=ri(1,NA+NJ);if(busy[key]>=out)continue;if(born[mem]&&born[mem]>out)mem=par[mem];onl.add(key);loans.push([cp[0],cp[1],cp[2],mem,out,addD(out,14)])}
  copies.forEach(c=>{if(onl.has(c[0]+'/'+c[1]))c[3]='Y'});
  s+=ins('copy',copies);s+=ins('loan',loans);
  const res=[],rs=new Set();
  const addR=(i,m)=>{const k=i+'/'+m;if(rs.has(k))return;rs.add(k);res.push([i,m,addD('2002-06-01',ri(0,200)),null])};
  addR(3,213);addR(17,213);addR(28,213);
  for(let k=0;k<90;k++){const a=ri(1,items.length),b=ri(1,NA+NJ);addR(a,b===19?20:b)}
  s+=ins('reservation',res);
  return yShift(s,184);
}

const JOINDB=`
CREATE TABLE buyers(buyer_id INT PRIMARY KEY, buyer_name VARCHAR(25));
CREATE TABLE produce(prod_id INT PRIMARY KEY, prod_name VARCHAR(25));
CREATE TABLE sales(buyer_id INT REFERENCES buyers(buyer_id), prod_id INT REFERENCES produce(prod_id), qty INT);
CREATE TABLE orderhist(productid INT, orderid INT, quantity INT);
INSERT INTO buyers VALUES (1,'Kantyna Alfa'),(2,'Szklarnia Beta'),(3,'Laboratorium Gamma'),(4,'Dok inspekcji floty');
INSERT INTO produce VALUES (1,'Jabłka'),(2,'Gruszki'),(3,'Pomarańcze'),(4,'Banany'),(5,'Brzoskwinie');
INSERT INTO sales VALUES (1,2,15),(1,3,5),(4,1,37),(3,5,11),(4,2,1003);
INSERT INTO orderhist VALUES (1,1,5),(1,1,10),(1,2,10),(2,1,10),(2,2,25),(3,1,15),(3,2,30);
`;
