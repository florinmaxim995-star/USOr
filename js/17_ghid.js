// 17_ghid.js — Ghidul USO: răspunsuri scrise de noi, pe capitole, cu căutare. Nu trimite nimic nicăieri și merge fără internet.

// [cod, întrebare, răspuns (text sau pași), cuvinte cu care ar mai întreba cineva, pagina unde se face]
const GHID=[
 {k:'cont',t:'Contul și conectarea',i:'key-round',l:[
  ['intru','Cum intru în cont?',['Alege funcția ta din listă.','Scrie PIN-ul de 6 cifre sau cere un cod pe email. Pentru cod scrii și emailul contului; data viitoare e deja completat.','Rămâi conectat 14 zile pe același dispozitiv.'],'conectare login logare autentific parola'],
  ['pinuitat','Am uitat PIN-ul. Ce fac?',['La conectare, alege codul pe email.','După ce intri, deschide Setări și pune un PIN nou. În primele 15 minute nu ți se cere cel vechi.'],'pierdut parola resetez recuperez stiu amintesc'],
  ['pinpun','Cum pun sau schimb PIN-ul?',['Deschide Setări, din {meniu}.','Scrie PIN-ul nou, de 6 cifre, fără modele simple ca 123456.','Celelalte dispozitive ies din cont și intră cu PIN-ul nou.'],'setez modific parola noua'],
  ['pinblocat','De ce scrie „Prea multe încercări greșite”?','După 5 PIN-uri greșite, conectarea cu PIN se oprește 2 ore. Poți intra între timp cu cod pe email. Dacă nu ai greșit tu PIN-ul, schimbă-l din Setări.','blocat lasa incercari'],
  ['cod','Nu primesc codul pe email.',['Verifică emailul scris: codul pleacă doar spre adresa din contul tău.','Uită-te în Spam și în Promoții.','Codul e valabil 10 minute; după aceea cere altul.','Dacă tot nu vine, roagă VPI să verifice emailul funcției tale.'],'vine mail ajunge spam otp'],
  ['functie','Funcția mea nu are cont. Cum o cer?',['La conectare, alege funcția ta.','Scrie numele și adresa ta Gmail, apoi trimite cererea.','După ce e aprobată, primești pe email codul de acces. Merge 2 zile.'],'cont nou inregistrez inscriu membru creez'],
  ['emailnou','Mi-am schimbat emailul sau funcția.','Contul e legat de funcție și de email. Doar VPI le poate schimba, din Panoul admin.','adresa noua alt mail'],
  ['ies','Cum ies din cont?','Apasă Ieșire, din {meniu}. Fă asta mereu pe un telefon sau calculator care nu e al tău.','deconectez logout delogare iesire'],
   ['ies-tot','Am pierdut telefonul sau am uitat contul deschis.','Deschide Setări de pe alt dispozitiv și apasă „Ieși de pe toate dispozitivele”, jos de tot. Apoi intră din nou.','furat pierdut deconectez toate dispozitive calculator strain iesire']]},
 {k:'tasks',t:'Task-uri',i:'list-checks',l:[
  ['dau','Cum dau un task cuiva?',['Pentru un eveniment, apasă „+ Task nou” pe cardul evenimentului. Altfel, din pagina Task-uri.','Scrie ce trebuie făcut și pentru cine: un nume sau o funcție. Dacă alegi doar departamentul, merge la managerul lui.','Dacă nu ești în conducere, pentru altă funcție pleacă o propunere, pe care o aprobă VPI.'],'creez adaug fac nou sarcina atribui trimit deleg pun','tasks'],
  ['alemele','Unde văd ce am de făcut?','Pe Acasă, la „De făcut”. Toate sunt în pagina Task-uri. Dacă ai acces, le vezi acolo și pe ale colegilor: în Detaliat apasă „Toate”, în Simplu butonul de jos.','sarcini mele gasesc lista azi toate colegilor','dash'],
  ['doar-ale-mele','De ce nu văd task-urile colegilor?',['VPI alege pentru fiecare cont dacă vede toate task-urile sau doar pe ale lui. La început, managerii le văd doar pe ale lor.','La evenimente vezi în continuare cât e gata, iar la Voturi ajunge tot ce ai de votat.','Dacă ai nevoie să vezi tot, scrie-i lui VPI.'],'ascunse toate altii celorlalti acces drept permisiune lipsesc dispar harta'],
  ['filtre','Cum caut sau filtrez task-urile?','Pe Detaliat, în pagina Task-uri, apasă „Filtre”. Poți căuta după nume, alege statusul, departamentul, evenimentul sau funcția și poți trece de la listă la tablou.','caut cautare filtru filtrez departament status tablou functii','tasks'],
  ['gata','Cum marchez un task ca terminat?','Pe Simplu, apasă „Am făcut” din listă. Pe Detaliat, bifează pătratul. Pe amândouă poți apăsa „Am făcut task-ul” pe pagina lui. Dacă toți pașii din checklist sunt bifați, se închide singur. Câteva task-uri de la evenimente nu au pătrat: scrii un număr sau alegi o variantă, iar asta le închide.','finalizez facut inchid termin bifez gata','tasks'],
  ['debifez','Am bifat din greșeală. Cum revin?',['În primele 5 secunde, apasă „Anulează”.','După aceea, deschide „Finalizate”, jos în pagina Task-uri, și debifează-l.','Responsabilul poate face asta 24 de ore. Conducerea, oricând până la arhivare.'],'gresit debifez redeschid inapoi anulez desfac finalizat','tasks'],
  ['lucru','Cum arăt că lucrez la un task?','Deschide task-ul, apasă „Editează” și alege statusul „În lucru”. Pe Detaliat poți apăsa și direct pe status, în listă. Doar deschiderea unui task nu îi schimbă statusul.','lucru status schimb incep apuc','tasks'],
  ['mut','Cum mut un post-it în altă coloană?','Pe Detaliat, în pagina Task-uri, apasă „Filtre” și alege „Tablou”. Trage post-it-ul cu mouse-ul. Pe telefon, ține degetul apăsat puțin, apoi mută. Coloanele unde nu poate merge se estompează.','tablou trag coloana kanban muta','tasks'],
  ['ascunse','Unde sunt task-urile terminate?','Jos, în pagina Task-uri, la „Finalizate”. Vezi cine le-a terminat, când și dacă a fost la timp.','finalizate disparut vechi inchise istoric','tasks'],
  ['termen','Cum schimb termenul sau responsabilul?','Doar conducerea poate: deschide task-ul, apasă „Editează” și schimbă data sau omul. Dacă nu ești în conducere, scrie la „Discuție” ce ai nevoie.','deadline tarziu data prelungesc aman altcineva persoana','tasks'],
  ['ev-gresit','Am pus task-ul la evenimentul greșit.','Conducerea îl mută: deschide task-ul, apasă „Editează” și alege alt eveniment. Task-urile create automat rămân la evenimentul lor.','mut alt eveniment raport gresit','tasks'],
  ['membri','Cum adaug colegi la un task?','Deschide task-ul, apasă „+ Coleg” și scrie numele sau funcția. Pot fi cel mult 5. Membrii pot lucra la task, dar responsabilul rămâne unul singur.','impreuna echipa membru coleg ajuta','tasks'],
  ['checklist','Cum împart un task în pași?','Deschide task-ul, apasă „+ Pași” și scrie-i pe rând. Când îi bifezi pe toți, task-ul se închide singur.','pasi lista subtask etape','tasks'],
  ['scriu','Cum scriu cuiva despre un task?','Deschide task-ul și scrie la „Discuție”. Între două mesaje așteaptă 10 secunde.','mesaj chat comentariu discutie intreb'],
  ['reactii','Cum reacționez la un mesaj?','Ține apăsat pe mesaj, sau apasă pe fața mică de sub el, și alege ❤️, 👍 sau alta. Încă o apăsare o scoate. Cine a scris mesajul vede reacția la clopoțel. Tot de acolo poți copia textul.','reactie inima like emoji raspund copiez text mesajului apas lung'],
  ['sterg','Cum șterg un task?','Doar conducerea poate: deschide task-ul, apasă „Editează”, apoi „Șterge”. Task-urile obligatorii ale unui eveniment nu se șterg.','elimin scot','tasks'],
  ['nupot','De ce nu pot modifica un task?','Îl pot modifica responsabilul, membrii lui, colegii din același departament și conducerea. Un task arhivat sau un material deja aprobat nu se mai schimbă.','lasa drept blocat editez','tasks'],
  ['asteapta','Ce înseamnă „așteaptă”?','Task-ul depinde de altcineva, de exemplu afișul așteaptă textul. Dispare când celălalt termină.','clepsidra blocat depinde'],
  ['postare','Cum cer o postare de la PR?',['Apasă „+ Task nou”, apoi „Cerere de postare”.','Scrie despre ce e și până când.','Cererea ajunge la PR & Marketing.'],'sidequest instagram story reel postez cerere','tasks']]},
 {k:'votes',t:'Voturi și materiale',i:'vote',l:[
  ['votez','Cum votez?','În pagina Voturi, glisează cardul spre dreapta dacă e bine, spre stânga dacă nu. Merg și butoanele de sub el.','vot aprob inima swipe glisez','votes'],
  ['nubine','Cum spun că ceva nu e bine?','Apasă X, alege motivul și scrie ce trebuie schimbat, cel puțin 3 cuvinte. Fără explicație, votul nu pleacă, pentru că autorul nu ar ști ce să repare.','resping refuz feedback observatie contra','votes'],
  ['obs','Pot să aprob, dar cu o observație?','Da: „Bine, cu o mică observație”. Observația nu oprește aprobarea, iar autorul o vede.','mica comentariu aprob','votes'],
  ['regula','Când se aprobă un material?',['Neurgent: după ce votează toți cei cu drept de vot și nimeni nu alege „Nu e bine”.','Urgent: ajunge votul Președintelui și încă două din Birou sau Secretariat.','Un singur „Nu e bine” îl întoarce la autor, cu observații.'],'cate voturi trebuie reguli aprobare numar urgent neurgent presedinte trece afis'],
  ['oblig','De ce nu pot folosi aplicația până nu votez?','După 24 de ore, votul devine obligatoriu pentru cine nu a votat. Votezi, apoi totul merge normal.','blocat obligatoriu restant ecran'],
  ['pun','Cum pun ceva la vot?',['În pagina Voturi, apasă „Pune ceva la vot”.','Alege: grafică, clip, formular, text sau „Alege varianta”.','Pune poza, fișierul sau linkul și trimite.'],'propun material afis grafica trimit incarc','votes'],
  ['varianta','Cum aleg între mai multe variante?','La „Pune ceva la vot” alege „Alege varianta” și pune variantele. Fiecare alege una sau „Niciuna, refaceți”. Rezultatul se vede abia la final.','variante afise compar alegere','votes'],
  ['refac','Materialul meu a fost respins. Ce fac?',['Deschide task-ul și citește observațiile.','Pune varianta nouă a linkului sau a pozei. Votul repornește de la zero.','Colegii pot compara versiunile.'],'modificari repar retrimit bine versiune noua','votes'],
  ['modificat','Am modificat designul în Canva, dar linkul e același.','Apasă „Am modificat”, lângă materialul tău, în pagina Voturi. Votul repornește pentru toți, iar la grafică votanții sunt anunțați pe telefon. În primele 5 secunde poți anula.','schimbat postarea acelasi link refacut corectat','votes'],
  ['propriu','De ce nu pot vota materialul meu?','Propunerea ta o votează ceilalți. Altfel, fiecare și-ar aproba singur materialele.','propriu autor propunere'],
  ['cine-vot','De ce nu pot vota?','Votează cei cărora VPI le-a dat drept de vot, plus conducerea. La unele texte votează doar departamentul care le verifică. Dacă nu poți vota și crezi că ar trebui, scrie-i lui VPI.','cine are drept board'],
  ['link','Cum copiez corect linkul din Canva sau Drive?',['Canva: Share, „Oricine cu linkul poate vizualiza”, apoi Copy link.','Drive: Share, General access, „Anyone with the link”, apoi Copy link.','Dacă nu se vede în aplicație, linkul e încă privat.'],'vede deschide privat acces poza designul'],
  ['poza','Ce poze și clipuri pot încărca?','Poze PNG, JPG, WEBP sau GIF de cel mult 10 MB și clipuri de cel mult 50 MB. Dacă nu merge, pune un link sau bifează „Uită-te pe WhatsApp”.','mare dimensiune mb video fisier format incarc upload whatsapp']]},
 {k:'events',t:'Evenimente',i:'calendar-days',l:[
  ['evnou','Cum creez un eveniment?',['Doar conducerea poate, din pagina Evenimente.','Scrie numele și data și alege dacă e mare sau mic.','Fiecare departament își primește singur task-urile, cu termene.'],'adaug fac nou','events'],
  ['cum-merge','Cum merge un eveniment, pas cu pas?',['Proiecte scrie textul.','Educațional îl verifică, iar Internaționalizare când sunt implicați studenți internaționali.','Președintele validează textul.','PR face afișul, care trece la vot.','HR pune formularul, iar Promoting planifică și face promovarea.'],'etape flux ordine pasi text afis','events'],
  ['rand','Ce înseamnă „Acum e rândul”?','Arată cine are ceva de făcut acum la eveniment, ca să meargă totul mai departe.','urmeaza departament intarzie','events'],
  ['sala','Cum trec sala la un eveniment?',['Deschide task-ul de rezervare și apasă „Trece sala”. Scrie sala și orele, iar task-ul se închide. Merge la orice task care pomenește o sală, și după ce a fost închis.','Conducerea o poate trece și direct, din pagina evenimentului, cu „Pune sala”. Atunci task-ul se închide singur.','Sala apare la eveniment și în calendar, iar echipa află la clopoțel. Dacă data evenimentului se schimbă, sala apare „de reconfirmat”.'],'sali rezervare rezerv aula amfiteatru loc ore cerere','events'],
  ['evmut','Cum schimb data unui eveniment?','Conducerea o schimbă din pagina evenimentului. Termenele task-urilor deschise se mută cu tot atâtea zile. Datele de promo și de postare puse de oameni rămân pe loc, deci verifică-le.','amanat alta mut modific reprogramez','events'],
  ['evanulat','Cum anulez un eveniment?','Conducerea îl anulează din pagina evenimentului și scrie motivul. Task-urile deschise se închid. Îl poți reactiva din „arată arhivate”.','sterg renunt anulare reactivez','events'],
  ['evinchis','Cum se închide un eveniment?','Președintele, VPI și VPE confirmă toți trei în pagina evenimentului. Apoi evenimentul se arhivează, iar raportul lui se salvează și în Google Docs.','arhivez final termin confirmare','events'],
  ['raport','Unde găsesc raportul unui eveniment?',['Deschide evenimentul și apasă „Raport”. Se face singur, din task-uri: câți au venit, sala, bugetul, sponsorii, voluntarii și cum a fost.','Pentru unul din anii trecuți, bifează întâi „arată arhivate” în pagina Evenimente.','Îl văd conturile care văd toate task-urile.'],'arhivat document google doc vechi anul trecut buget oameni','events'],
  ['raspscurt','Am scris greșit un număr la un task. Cum îl schimb?','Deschide task-ul, din „Finalizate”, și apasă „Schimbă”. Se poate până se închide evenimentul.','corectez modific buget suma participanti raport','tasks'],
  ['sponsori','Cum adaug un sponsor?','Deschide evenimentul și mergi la sponsori. Poate adăuga departamentul FR sau conducerea: „Prospect” pentru cine e de contactat, „Confirmat” după ce a acceptat.','fr sponsorizare bani firma','events'],
  ['voluntari','Unde e formularul pentru voluntari?','În pagina evenimentului, după ce îl pune departamentul HR.','inscriere hr formular link','events'],
  ['materiale','Unde pun textul și fișierele evenimentului?','Deschide evenimentul și mergi la materialele de la Proiecte. Poate scrie departamentul Proiecte sau conducerea. Fișierele pot avea cel mult 10 MB.','document pdf proiecte descriere incarc','events']]},
 {k:'cal',t:'Calendar și ședințe',i:'calendar',l:[
  ['culori','Ce înseamnă culorile din calendar?',['Galben e eveniment, portocaliu e promo pe teren, violet e postare online, albastru e ședință, verde e sala rezervată, turcoaz e activitate. Zilele libere și sesiunea au fundalul roz.','Pe Detaliat, butoanele de sus ascund sau arată fiecare fel.'],'galben portocaliu violet albastru verde turcoaz roz punct culoare','cal'],
  ['calsimplu','Cum văd calendarul?',['Pe Simplu vezi luna întreagă, cu un punct colorat la zilele în care e ceva. Apasă pe o zi și îi vezi programul dedesubt.','Pe Detaliat, pe calculator, evenimentele sunt scrise direct în zile.','Cu săgețile schimbi luna, iar „Azi” te aduce înapoi.','Dacă pe Simplu nu vezi luna, ai o pagină veche: pe calculator apasă Ctrl + F5, pe telefon închide aplicația și deschide-o din nou.'],'luna zile puncte program apare vad vede lipseste saptamana','cal'],
  ['caladd','Cum adaug ceva în calendar?',['Pe Simplu, apasă pe zi, apoi „+ Adaugă în ziua asta”. Pe Detaliat, apasă „+ Adaugă”.','Alege felul: activitate, zi de promo, postare, liber sau sesiune. Oricine poate adăuga.','Titlul și data ajung. Dacă ține mai multe zile, pune și „Până la”.','Se vede la toată lumea, dar nu trimite nicio notificare.'],'adaug pun activitate teambuilding promo postare sesiune vacanta liber examene perioada','cal'],
 ['calmod','Cum modific sau șterg ceva din calendar?','Apasă pe el în Calendar, apoi „Modifică” sau „Șterge”. Poți schimba ce ai adăugat tu; conducerea poate schimba orice. Ce vine din task-uri se schimbă din task.','sterg modific mut activitate promo','cal'],
 ['promopost','Care e diferența dintre promo și postare?',['Promo e pe teren: în facultăți, cămine sau la stand. Se ocupă Promoting. Data vine din „Planificare dată & oră promo”.','Postarea e online. Se ocupă PR & Marketing. Data se pune pe task-ul de grafică, cu „Când se postează?”.','La evenimentele mari, perioada de promovare și cea de story-uri apar singure.'],'promo postare diferenta online teren facultati camine story','cal'],
  ['candpost','Cum pun data la care se postează afișul?',['Deschide task-ul de grafică al evenimentului și apasă „Când se postează?”.','Alege data și, dacă vrei, ora. Apare în calendar ca „Postare”.','O poate pune cine lucrează la grafică, și după ce afișul a fost aprobat. O schimbi tot de acolo.'],'postarea postez cand data ora afis grafica instagram programez planific pr','tasks'],
  ['promodata','Cum pun data promovării pe teren?','Promoting deschide task-ul „Planificare dată & oră promo” al evenimentului și pune data și ora. Apare în calendar ca „Promo”. Pentru o zi de promo fără task, folosește „+ Adaugă” din Calendar.','promo promovare teren stand facultate data ora promoting planific','tasks'],
 ['sedinta','Cum adaug o ședință?','În Calendar, apasă „+ Adaugă” (pe Simplu, întâi pe zi) și alege „Ședință”. Conducerea face ședințe pentru oricine, iar managerii pentru departamentul lor.','intalnire meeting programez creez','cal'],
  ['sedmod','Cum modific sau anulez o ședință?','Apasă pe ea în Calendar. O poate schimba cine a creat-o, managerul acelui departament sau conducerea.','sterg mut intalnire ora','cal'],
  ['zi','Cum văd tot ce e într-o zi?','Apasă pe ziua respectivă în Calendar. Pe Simplu, programul ei apare sub lună.','program azi maine','cal']]},
 {k:'notif',t:'Notificări',i:'bell',l:[
  ['clopotel','Unde văd ce e nou?','La clopoțel: voturile care te așteaptă, mesajele, observațiile și task-urile primite.','noutati notificare anunt'],
  ['email','Primesc emailuri de la aplicație?','Nu la fiecare acțiune. Vin codurile de conectare și, dacă VPI l-a pornit, un singur email periodic cu ce ai rămas de făcut.','mail reminder spam des'],
  ['anunt','Cum îi anunț pe cei care nu au votat grafica?',['În pagina Voturi, la grafica ta, apasă „Anunță”. Conducerea poate anunța la orice grafică.','Primesc notificare pe telefon doar cei care nu au votat și au notificările pornite. Îți spunem și cine nu le are.','Se poate o dată la 10 minute, între 9 și 21. La graficele urgente, oricând.'],'anunta buton votat grafica nevotat reamintesc trimit','votes'],
  ['push','Cum pornesc notificările pe telefon?',['Din {meniu}, alege „Notificări pe telefon”, bifează și alege Permite. Cu „Trimite-mi o probă” vezi dacă ajung.','Pe iPhone, pune întâi aplicația pe ecranul principal și deschide-o de acolo.','Dacă scrie că sunt blocate, tot acolo găsești pașii pentru telefonul tău.','Vin doar pentru grafică și se repetă la 3 ore, între 9 și 21, până votezi. Pentru restul, uită-te la clopoțel.'],'push notificare primesc alerta sunet apare opresc']]},
 {k:'team',t:'Colegi, hartă și locație',i:'users',l:[
  ['cine','Cum aflu cine se ocupă de ceva?','În Echipă, colegii sunt grupați pe departamente. Dacă ai acces la toate task-urile, apasă pe un coleg ca să le vezi pe ale funcției lui.','responsabil persoana departament gasesc coleg','team'],
  ['online','Ce înseamnă punctul verde?','Persoana are aplicația deschisă acum.','online activ conectat','team'],
  ['locatie','Cum îmi arăt sau îmi ascund locația?','Din Setări, de la locație. Când o oprești, colegii nu te mai văd pe hartă.','pornesc opresc oprire gps partajez harta'],
  ['harta','Ce se vede pe hartă?','Doar cine și-a pornit locația. Harta o au conturile care văd toate task-urile. Punctul gri este ultimul loc știut, cu ora lui. Cei din același loc apar ca un singur punct, cu numărul lor.','colegii punct gri','harta'],
  ['vede-loc','Cine îmi vede locația?','Doar colegii care au acces la hartă, și numai dacă ai pornit-o tu.','intimitate privat date sigur']]},
 {k:'sg',t:'SG și SGA',i:'arrow-left',l:[
  ['dau-sg','Cum dau un task celuilalt?',['În pagina Task-uri, apasă „Dă task-uri lui…”.','Bifează unul sau mai multe și scrie, dacă vrei, de ce.','Task-ul rămâne al tău până când celălalt îl acceptă, la clopoțel.'],'mut transfer sga sg preia cedez secretar','tasks'],
  ['ajutor','Cum cer ajutor fără să dau task-ul?','Deschide task-ul și apasă „Am nevoie de ajutor”. Celălalt e anunțat și apare ca membru.','sprijin impreuna sga sg'],
  ['lipsesc','Lipsesc câteva zile. Cine îmi ține locul?','În Setări, la „Când lipsești”, alege perioada. Task-urile noi merg la celălalt și rămân la el. Cele pe care le ai deja le dai separat.','concediu vacanta inlocuitor plecat sesiune absent']]},
 {k:'app',t:'Aplicația și setările',i:'settings',l:[
  ['instalez','Cum pun aplicația pe telefon?',['Android: deschide site-ul în Chrome, meniul cu trei puncte, „Adaugă la ecranul de pornire”.','iPhone: deschide site-ul în Safari, Share, „Add to Home Screen”.'],'instalare iconita ecran iphone android descarc apple'],
  ['tema','Cum trec pe fundal alb sau negru?','Din Setări: întunecat, luminos sau automat, după telefon.','dark light mode noapte luminos culoare intunecat'],
  ['cifre','Ce sunt cele trei cifre de pe Acasă?',['Apar în modul Detaliat, la conturile care văd toate task-urile: task-uri întârziate, materiale la vot și evenimente rămase în urmă.','Un eveniment e rămas în urmă când are cel puțin un task întârziat. Apasă pe o cifră ca să vezi despre ce e vorba. Când totul e la zi, cifrele nu apar.'],'numere ansamblu intarziate situatie','dash'],
  ['simplu','Ce sunt modurile Simplu și Detaliat?',['Simplu: text mai mare, butoane scrise și doar ce ai tu de făcut, cu voturile și task-urile într-o singură listă. Sus ai Acasă, Calendar, Task-uri și Voturi; restul e în meniu.','Detaliat: toate paginile, tabloul și filtrele.','Treci de la unul la altul din {meniu}. Alegerea rămâne pe contul tău.'],'mare litere usor detaliat text mic schimb modul trec'],
  ['undepag','Unde e meniul? Nu găsesc Evenimente sau Echipă.','Meniul e la {meniu}. Pe Simplu, acolo găsești Evenimente, Echipă și celelalte pagini.','lipseste pagina evenimente echipa harta setari trei puncte mult buton meniul'],
  ['vreme','Cum opresc zăpada sau ploaia de pe ecran?','Din Setări, oprește animația de vreme.','meteo ninge ninsoarea animatie'],
  ['vremeexact','Cât de exactă e vremea de pe site?',['Vine de la Open-Meteo, calculată pentru zona ta, și se reîmprospătează la 15 minute. O ploaie scurtă, pe un singur cartier, poate să lipsească.','Pe Acasă, apasă pe vreme ca să vezi orele următoare și ce ai atunci în calendar.'],'vremea exacta exact gresita prognoza ploua afara ore temperatura vant'],
  ['net','Merge fără internet?','Vezi ultimele date și ghidul acesta, dar ca să salvezi ceva ai nevoie de conexiune.','offline semnal conexiune'],
  ['dictez','Pot dicta în loc să scriu?','Da, cu microfonul din câmpurile de text, acolo unde browserul îl permite. Verifică textul înainte să trimiți.','voce microfon vorbesc'],
  ['vechi','Văd o versiune veche sau ceva nu apare.',['Aplicația trece singură la versiunea nouă, după câteva secunde în care nu faci nimic. Nu pierzi ce scrii.','Dacă nu a trecut, pe calculator apasă Ctrl + F5, iar pe telefon închide aplicația de tot și deschide-o din nou.','Dacă tot nu merge, {anunta}'],'bug eroare merge aplicatia blocat refresh actualizez actualizare functioneaza incarca vede calculator reincarca'],
  ['numerge','Ceva nu merge. Cum anunț?',['Apasă semnul exclamării: pe telefon e jos, lângă Voturi; pe calculator e sus, lângă clopoțel. Îl găsești și în meniu, la „Nu merge ceva”.','Apasă unde se întâmplă și ce se întâmplă. Câteva cuvinte ajută, dar nu sunt obligatorii.','Telefonul sau browserul, versiunea și ultima eroare se adaugă singure. Locația și PIN-ul nu.','Ajunge la VPI. Când e rezolvat, afli la clopoțel.'],'problema anunt raportez defect stricat bug eroare functioneaza reclam semnalez spun vpi']]},
 {k:'admin',t:'Pentru VPI',i:'settings',doar:()=>D.canAdminUsers,l:[
  ['adaug','Cum adaug un membru nou?','Din Panoul admin: alege funcția, scrie numele și emailul. Omul primește pe email linkul și un PIN.','cont creez persoana utilizator inregistrez'],
  ['cerere-acces','Cineva cere acces. Ce fac?',['Cererea apare la clopoțel, cu numele, emailul și funcția cerută.','„Trimite codul” îi activează contul și îi trimite codul de acces. „Refuză” o șterge, fără niciun email.','Verifică întâi dacă omul chiar preia funcția și dacă emailul e scris corect.'],'cereri aprob refuz cont nou cod permisiune intrare'],
  ['probleme','Unde văd problemele anunțate?',['La clopoțel și în Panoul admin, la „Probleme anunțate”: ce nu merge, la cine, pe ce dispozitiv și cu ce versiune.','„Versiune veche” înseamnă că omul nu avea încă ultima versiune. De obicei ajunge să redeschidă aplicația.','„Copiază” ia tot textul, ca să îl trimiți cui repară.','După ce s-a reparat, apasă „Rezolvat”. Omul află la clopoțel.'],'problema anuntate bug erori nu merge rezolvat copiaza raportate'],
  ['dreptvot','Cum dau sau iau dreptul de vot?','Din Panoul admin, la persoana respectivă.','board poate vota'],
  ['vede','Cum aleg ce task-uri vede un cont?',['În Panoul admin, la „Funcții & conturi”, alege „Doar ale lui” sau „Tot” la fiecare cont.','„Doar ale lui”: task-urile proprii, Acasă, Evenimente, Calendar, Voturi și Echipă. La evenimente se vede doar cât e gata.','„Tot”: și task-urile celorlalți, plus harta. Un manager doar le vede, nu le poate modifica.','Alegerea rămâne pe funcție și după ce schimbi omul.'],'vizibilitate acces permisiune ascund limitez drept toate doar manager'],
  ['schimb-om','Cum schimb omul de pe o funcție?','Din Panoul admin: deconectează persoana de acum, apoi adaugă omul nou pe aceeași funcție.','inlocuiesc pleaca mandat deconectez'],
  ['propuneri','Unde aprob propunerile de task?','În pagina Voturi, la „Propuneri de task”. Doar tu le poți aproba sau respinge.','accept cereri','votes'],
  ['intraca','Ce face „Intră ca…”?','Vezi aplicația exact ca funcția aleasă. Poți vota și bifa în locul ei, dar se vede mereu că ai făcut-o tu.','cont altcuiva administrator'],
  ['copii','Se fac copii de siguranță?',['Da, noaptea, dacă s-a schimbat ceva. Se păstrează ultimele 14 și câte una pe lună, timp de 6 luni.','Le găsești în Google Drive, în folderul „USO Copii de siguranță”.','Pentru una pe loc: în Google Sheet, meniul „USO Admin”, „Fă o copie de siguranță acum”.'],'backup copie siguranta pierdut date sters recuperez salvare drive'],
  ['codnou','Cum pun o versiune nouă a serverului?',['În Google Sheet: Extensii, Apps Script. Înlocuiește tot codul și salvează.','Alege funcția „instaleaza” și apasă Run.','Deploy, Manage deployments, creionul, „New version”, Deploy. Fără „New version” rămâne codul vechi.'],'apps script deploy cod gs versiune actualizez server instaleaza'],
  ['taskauto','Cum schimb task-urile create automat la evenimente?','Din Panoul admin. Zilele se numără față de data evenimentului: −10 înseamnă cu 10 zile înainte. Evenimentele deja create nu se schimbă.','termene set mic mare departament']]},
];
const GHID_DE={numerge:'8.6.0',probleme:'8.6.0'}; // răspunsuri care au nevoie de un server mai nou
const ghidCap=()=>GHID.filter(c=>(!c.doar||c.doar())&&(c.k!=='sg'||serverMin('7.5.0')&&(D.pereche||D.canAdminUsers))).map(c=>c.l.some(x=>GHID_DE[x[0]])?{...c,l:c.l.filter(x=>!GHID_DE[x[0]]||serverMin(GHID_DE[x[0]]))}:c);
// Întrebările despre ultimele schimbări, primele în ghid. Răspunsurile stau o singură dată, la capitolul lor.
const GHID_NOU=['probleme','cerere-acces','numerge','calsimplu','caladd','promopost','candpost','simplu','undepag','raport','vechi'];
const ghidNou=()=>{const l=ghidCap().flatMap(c=>c.l);return GHID_NOU.map(k=>l.find(x=>x[0]===k)).filter(Boolean);};
const undeMeniu=()=>simplu()?'cele trei puncte de sus':'cele trei puncte de sus (pe telefon, „Mai mult”, jos)';
const GHID_PAG={dash:'Acasă',events:'Evenimente',cal:'Calendar',tasks:'Task-uri',votes:'Voturi',team:'Echipă',harta:'Harta'};

/* ---------- căutarea ---------- */
const GHID_GOL=new Set('a ai al ale am ar are as asta au azi ca ce cel cu cum da de deci din dar despre e ei el era este eu fac face fi in il la le lui ma mai mea mele meu mi nu o pe pentru pot poate prin sa sau se si sunt ta tau te ti tu un una unde unei unui va vad vreau vrea as putea trebuie imi isi iti care cand cat ceva cineva daca exact spune salut buna'.split(' '));
// Cuvinte diferite pentru același lucru
const GHID_SIN={sarcina:'task',sarcini:'task',taskul:'task',taskuri:'task',taskurile:'task',treaba:'task',treburi:'task',parola:'pin',pinul:'pin',mail:'email',mailul:'email',emailul:'email',login:'conectare',loghez:'conectare',logare:'conectare',conectez:'conectare',meeting:'sedinta',intalnire:'sedinta',intalniri:'sedinta',grafica:'afis',poster:'afis',calendarul:'calendar',video:'clip',filmare:'clip',deadline:'termen',like:'inima',notificari:'notificare',postez:'postare'};
const ghidCuv=s=>norm(s).replace(/task-uri\w*/g,'task').replace(/post-it\w*/g,'postit').split(/[^a-z0-9]+/).filter(w=>w.length>1&&!GHID_GOL.has(w)).map(w=>GHID_SIN[w]||w);
function ghidAprope(a,b){
  if(a===b)return 1;const n=Math.min(a.length,b.length);
  const rad=k=>a.slice(0,k)===b.slice(0,k);
  if(n>=4&&rad(Math.max(4,n-1)))return .9;if(n>=6&&rad(n-2))return .7; // aceeași rădăcină: votez, votul, voturi
  if(n<5||Math.abs(a.length-b.length)>1)return 0;
  let i=0;while(i<n&&a[i]===b[i])i++;let j=0;while(j<n-i&&a[a.length-1-j]===b[b.length-1-j])j++; // o literă greșită, lipsă sau în plus
  return Math.max(a.length,b.length)-i-j<=1?.8:0;
}
let GHID_IDX=null;
function ghidCauta(q){
  const w=[...new Set(ghidCuv(q))];if(!w.length)return{sigur:[],aproape:[]};
  if(!GHID_IDX)GHID_IDX=GHID.flatMap(c=>c.l.map(x=>({c:c.k,x,q:ghidCuv(x[1]),k:ghidCuv(x[3]||''),r:ghidCuv([].concat(x[2]).join(' '))})));
  const ok=new Set(ghidCap().flatMap(c=>c.l.map(x=>x[0]))),l=GHID_IDX.filter(e=>ok.has(e.x[0]));
  const bun=(a,l)=>l.reduce((m,b)=>Math.max(m,ghidAprope(a,b)),0);
  // Un cuvânt care apare peste tot („task”) spune mai puțin decât unul rar („sponsor”)
  const gr=w.map(a=>{const n=l.filter(e=>bun(a,e.q)||bun(a,e.k)).length;return n?1/Math.sqrt(n):.5;}),tot=gr.reduce((a,b)=>a+b,0);
  const rez=l.map(e=>{let p=0,cap=0;w.forEach((a,i)=>{const z=Math.max(bun(a,e.q),bun(a,e.k)*.9),r=bun(a,e.r)*.4;p+=gr[i]*Math.max(z,r);if(z)cap+=gr[i];});
    return{e,p:p/tot-Math.max(0,e.q.length-w.length)*.01,cap:cap/tot};}).filter(r=>r.p>.12).sort((a,b)=>b.p-a.p);
  return{sigur:rez.filter(r=>r.cap>=.5&&r.p>=.45&&r.p>=rez[0].p*.7).slice(0,4).map(r=>r.e.x),aproape:rez.slice(0,3).map(r=>r.e.x)};
}

/* ---------- fereastra ---------- */
const ghidRasp=x=>`${(Array.isArray(x[2])?`<ol>${x[2].map(p=>`<li>${p}</li>`).join('')}</ol>`:`<p>${x[2]}</p>`).replace(/\{anunta\}/g,serverMin('8.6.0')?'apasă semnul exclamării („Nu merge ceva”) și alege ce se întâmplă.':'scrie-i lui VPI ce pagină e, ce telefon sau browser ai și ce ai apăsat.').replace(/\{meniu\}/g,undeMeniu())}${x[0]==='numerge'&&probPoate()?'<button class="btn ghost sm" data-act="openProblema">Nu merge ceva</button>':''}${x[4]&&(x[4]!=='harta'||areHarta())?`<button class="btn ghost sm" data-act="ghidMergi" data-v="${x[4]}">Deschide ${GHID_PAG[x[4]]}</button>`:''}`;
const ghidQ=(x,d)=>`<details class="ghq" ${d?'open':''}><summary>${x[1]}${ic('chevron-down')}</summary><div>${ghidRasp(x)}</div></details>`;
function ghidCorp(q){
  if(ghidCuv(q||'').length){
    const r=ghidCauta(q);
    if(r.sigur.length)return r.sigur.map((x,i)=>ghidQ(x,!i)).join('');
    return `<div class="note">Nu am un răspuns la întrebarea asta.</div>${r.aproape.length?`<p class="muted small">Cele mai apropiate:</p>${r.aproape.map(x=>ghidQ(x)).join('')}`:'<p class="muted small">Încearcă alte cuvinte sau caută în capitole.</p>'}${probPoate()?'<p class="small">Ceva e stricat? <button class="btn ghost sm" data-act="openProblema">Nu merge ceva</button></p>':''}`;
  }
  const aici=modal&&modal.cap;
  return [{k:'nou',t:'Ce e nou',i:'lightbulb',l:ghidNou()},...ghidCap()].map(c=>`<details class="sect" ${c.k===aici?'open':''}><summary>${ic(c.i)} ${c.t} <span class="muted small">${c.l.length}</span>${ic('chevron-down')}</summary><div>${c.l.map(x=>ghidQ(x)).join('')}</div></details>`).join('');
}
MODALS.ghid=m=>`<h1>Ghid USO</h1><label class="f"><span>Ce vrei să știi?</span><input id="ghidQ" type="text" autocomplete="off" enterkeyhint="search" placeholder="ex. am bifat din greșeală" value="${esc(m.q||'')}"></label><div id="ghidR" aria-live="polite">${ghidCorp(m.q)}</div>`;
document.addEventListener('input',e=>{if(e.target.id!=='ghidQ'||!modal)return;modal.q=e.target.value;$('#ghidR').innerHTML=ghidCorp(modal.q);accesibil();});
Object.assign(ACTIONS,{
 openGhid(){openModal({type:'ghid',q:'',cap:{dash:'tasks',harta:'team'}[view]||view});},
 ghidMergi(el){modal=null;view=el.dataset.v;localStorage.setItem('uso_view',view);renderModal();renderApp();scrollTo(0,0);},
});
