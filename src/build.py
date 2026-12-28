#!/usr/bin/env python3
"""stop60.no home page generator (redesign 2026-10-11) (NO / EN / PL).
Adding a game = one entry in GAMES. Output: prototype/{index.html,en/,pl/,sitemap.xml}.

The live homes (index.html, en/index.html, pl/index.html) now carry the quick-start
panel and the mood groups. Do not regenerate those three files from here until
page() includes that panel and the current feature blocks.
© 2026 stop60.no"""
import json, html, os, datetime
BASE = os.environ.get("STOP60_BASE", "https://stop60.no/")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("STOP60_OUT") or (os.path.dirname(HERE) if os.path.basename(HERE) == "src" else os.path.join(HERE, "prototype"))
import sys; sys.path.insert(0, HERE); import art
TODAY = datetime.date(2026, 10, 11)
e = html.escape
FAST_IDS = {"stjernestorm", "lavakule", "redning", "ufobang", "kometknus", "kattesprang", "musepote", "echo", "pepperkaketarn", "julegaver", "dziki-w-warszawie", "robaki"}
CALM_LABEL_IDS = {"sjakk", "logikk", "rebus", "tall", "trening", "aximore", "aspheris", "midnight-whispers-ar"}
LANGS = ["no", "en", "pl"]
PATH = {"no": "", "en": "en/", "pl": "pl/"}
HREFLANG = {"no": "nb", "en": "en", "pl": "pl"}
LOCALE = {"no": "nb_NO", "en": "en_GB", "pl": "pl_PL"}
LANGNAME = {"no": {"no": "norsk", "en": "engelsk", "pl": "polsk"},
            "en": {"no": "Norwegian", "en": "English", "pl": "Polish"},
            "pl": {"no": "norweski", "en": "angielski", "pl": "polski"}}

T = {
 "no": dict(
  tagline="spill laget av lidenskap",
  motto=("Du har nådd enden av internett. Bortenfor meg er det bare verdensrommet.",
         "Ikke let etter noe mer – bli her og finn noe for deg."),
  title="stop60.no – gratis spill uten reklame i nettleseren",
  desc="Gratis spill uten reklame, rett i nettleseren: brettspill, logikk, action og læring. Laget av lidenskap – uten konto og uten app. På norsk, engelsk og polsk.",
  navlang="Språk", nav_games="Spill", nav_about="Om", menu="Hovedmeny",
  h1="Gratis spill rett i nettleseren",
  lead="Små spill laget av lidenskap – gratis for alle, på mobil og PC.",
  trust=["Gratis", "Ingen reklame", "Ingen konto", "Ingen app å installere"],
  k_games="Spillene", h_games="Velg et spill", filt="Filtrer etter kategori", all="Alle",
  fast_h="Raske og spreke", calm_h="Rolige og logiske", calm="Rolig modus, uten hast",
  starter_h="Start her", starter_p="Echo åpner med en gang. 60 sekunder, ingen konto.",
  cats={"board": "Brettspill", "logic": "Logikk", "action": "Action", "learning": "Læring"},
  new="Ny", langs="Språk", play="Spill", modes="Spillemåter",
  intro=["stop60.no er en liten samling gratis spill som du spiller rett i nettleseren, på norsk, engelsk og polsk. Spillene starter på sekunder, fungerer på mobil både på høykant og liggende, og trenger verken konto, nedlasting eller reklame.",
         "Begynn med dagens oppgave i Ren logikk – samme brett for alle, så du kan sammenligne emoji-resultatet med venner. Eller ta en rask runde Ufobang, styr Lavakule over lavaen, spill brettspillet Hefau mot datamaskinen eller en venn, eller knus robaki i Sneaky Bugs på ett minutt. Nye spill og forbedringer kommer ofte, så det lønner seg å komme tilbake."],
  other_h="stop60.no på andre språk:", other={"en": "stop60.no in English – free browser games", "pl": "stop60.no po polsku – darmowe gry w przeglądarce"},
  k_about="Om stop60.no", h_about="Laget av lidenskap, gratis for alle",
  about=[("Gratis for alle", "Alle spillene er helt gratis. Ingen reklame, ingen kjøp i spillet og ingen konto."),
         ("Rett i nettleseren", "Åpne lenken og spill – på mobil, nettbrett eller PC. Vil du ha spillet som app, velg «Legg til på Hjem-skjerm»."),
         ("Tre språk", "Sidene og de fleste spillene finnes på norsk, engelsk og polsk.")],
  hms="STRØM, POWER og PRĄD viser korte HMS-huskeregler underveis, men erstatter ikke HMS-opplæring, FSE-kurs eller instrukser på arbeidsplassen.",
  privacy_h="Personvern",
  privacy="Denne siden bruker ingen informasjonskapsler (cookies). Besøk telles anonymt med GoatCounter (selvhostet skript): bare samlet statistikk lagres. IP-adresse og nettleser holdes kun i serverens minne i inntil 8 timer for å telle unike besøk, og lagres ikke. Spillene har egne personvernsider med behandlingsansvarlig, rettighetene dine og kontakt.",
  priv_links="Personvern i spillene:", contact="Kontakt:", count="{n} spill"),
 "en": dict(
  tagline="games made out of passion",
  motto=("You've just reached the end of the internet. Beyond me, there's only space.",
         "Don't look any further – stay and find something for you."),
  title="Free browser games with no ads or sign-up – stop60.no in English",
  desc="Play free browser games in English on your phone or computer: the daily Pure Logic puzzle, Sneaky Bugs, Ufobang, the Hefau board game and more. No ads, no account, nothing to install.",
  navlang="Language", nav_games="Games", nav_about="About", menu="Main menu",
  h1="Free games, right in your browser",
  lead="Small games made out of passion – free for everyone, on phone and computer.",
  trust=["Free", "No ads", "No account", "Nothing to install"],
  k_games="The games", h_games="Pick a game", filt="Filter by category", all="All",
  fast_h="Fast and lively", calm_h="Calm and logical", calm="Calm mode, no rush",
  starter_h="Start here", starter_p="Echo opens straight away. 60 seconds, no account.",
  cats={"board": "Board", "logic": "Logic", "action": "Action", "learning": "Learning"},
  new="New", langs="Languages", play="Play", modes="Modes",
  intro=["stop60.no is a small collection of free games you play straight in your browser, in English, Norwegian and Polish. Every game starts in seconds, works on a phone held upright or sideways, and needs no account, no download and no ads.",
         "Start with today’s Pure Logic puzzle – the same board for everyone, so you can compare emoji results with friends. Or try a quick round of Ufobang, steer the Lava Marble over the lava, play the Hefau board game against the computer or a friend, or squash bugs for one minute in Sneaky Bugs. New games and updates arrive often, so it is worth coming back."],
  other_h="stop60.no in other languages:", other={"no": "stop60.no på norsk – gratis spill i nettleseren", "pl": "stop60.no po polsku – darmowe gry w przeglądarce"},
  k_about="About stop60.no", h_about="Made out of passion, free for everyone",
  about=[("Free for everyone", "Every game is completely free. No ads, no in-game purchases and no account."),
         ("Right in your browser", "Open the link and play – on a phone, tablet or computer. Want it as an app? Choose “Add to Home Screen”."),
         ("Three languages", "The site and most games are available in Norwegian, English and Polish.")],
  hms="STRØM, POWER and PRĄD show short health & safety reminders while you play, but they do not replace safety training or instructions at your workplace.",
  privacy_h="Privacy",
  privacy="This site uses no cookies. Visits are counted anonymously with GoatCounter (self-hosted script): only aggregate statistics are stored. IP address and browser are kept only in the server’s memory for up to 8 hours to count unique visits, and are not stored. The games have their own privacy pages with the data controller, your rights and contact details.",
  priv_links="Privacy in the games:", contact="Contact:", count="{n} games"),
 "pl": dict(
  tagline="gry tworzone z pasji",
  motto=("Właśnie dotarłeś do kresu internetu. Poza mną jest tylko kosmos.",
         "Nie szukaj niczego więcej, zostań i znajdź coś dla siebie."),
  title="Darmowe gry online bez reklam i logowania – stop60.no po polsku",
  desc="Darmowe gry po polsku na telefon i komputer: codzienna Czysta logika, Robaki, Ufobang, planszowe Hefau i inne. Bez reklam, bez konta i bez instalacji – grasz od razu w przeglądarce.",
  navlang="Język", nav_games="Gry", nav_about="O nas", menu="Menu główne",
  h1="Darmowe gry prosto w przeglądarce",
  lead="Małe gry tworzone z pasji – darmowe dla wszystkich, na telefonie i komputerze.",
  trust=["Za darmo", "Bez reklam", "Bez konta", "Bez instalacji"],
  k_games="Gry", h_games="Wybierz grę", filt="Filtruj według kategorii", all="Wszystkie",
  fast_h="Szybkie i dynamiczne", calm_h="Spokojne i logiczne", calm="Tryb spokojny, bez pośpiechu",
  starter_h="Zacznij tutaj", starter_p="Echo otwiera się od razu. 60 sekund, bez konta.",
  cats={"board": "Planszowe", "logic": "Logiczne", "action": "Akcja", "learning": "Nauka"},
  new="Nowość", langs="Języki", play="Graj", modes="Tryby",
  intro=["stop60.no to mała kolekcja darmowych gier, w które grasz od razu w przeglądarce – po polsku, angielsku i norwesku. Każda gra startuje w kilka sekund, działa na telefonie w pionie i w poziomie i nie wymaga konta, pobierania ani oglądania reklam.",
         "Zacznij od dzisiejszej planszy w Czystej logice – ta sama dla wszystkich, więc możesz porównać wynik w emoji ze znajomymi. Albo zagraj szybką rundę w Ufobang, poprowadź Lawową kulkę nad lawą, zagraj w planszowe Hefau z komputerem lub z kimś obok, albo przez minutę rozjeżdżaj czarne robaki w Robakach. Nowe gry i poprawki pojawiają się często, więc warto tu wracać."],
  other_h="stop60.no w innych językach:", other={"no": "stop60.no på norsk – gratis spill i nettleseren", "en": "stop60.no in English – free browser games"},
  k_about="O stop60.no", h_about="Tworzone z pasji, darmowe dla wszystkich",
  about=[("Za darmo dla wszystkich", "Wszystkie gry są całkowicie darmowe. Bez reklam, bez zakupów w grze i bez konta."),
         ("Prosto w przeglądarce", "Otwórz link i graj – na telefonie, tablecie lub komputerze. Chcesz mieć grę jak aplikację? Wybierz „Dodaj do ekranu początkowego”."),
         ("Trzy języki", "Strona i większość gier są po norwesku, angielsku i polsku.")],
  hms="STRØM, POWER i PRĄD pokazują w trakcie gry krótkie hasła BHP, ale nie zastępują szkolenia BHP ani instrukcji w miejscu pracy.",
  privacy_h="Prywatność",
  privacy="Ta strona nie używa plików cookie. Wizyty są liczone anonimowo przez GoatCounter (skrypt na własnym serwerze): zapisywane są tylko zbiorcze statystyki. Adres IP i przeglądarka są trzymane wyłącznie w pamięci serwera do 8 godzin, aby policzyć unikalne wizyty, i nie są zapisywane. Gry mają własne strony o prywatności z danymi administratora, Twoimi prawami i kontaktem.",
  priv_links="Prywatność w grach:", contact="Kontakt:", count="{n} gier"),
}

# One entry per game. url/img/name may be per language. new_until: 'New' badge shown until this date.
GAMES = [
# Photo-card games first so 'New' sorting keeps this live homepage order.
 dict(id="aximore", cats=["logic"], genre=["Puzzle"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/aximore/", "en": "/aximore/en/", "pl": "/aximore/pl/"},
      og={"no": "/aximore/og.jpg", "en": "/aximore/og.jpg", "pl": "/aximore/og.jpg"},
      photo="/aximore/card.jpg?v=1", qr="/aximore/qr.png",
      photo_alt={"no": "Aximore: Axi på et brett med ring, nøkkel og portal",
                 "en": "Aximore: Axi on a board with a ring, key and portal",
                 "pl": "Aximore: Axi na planszy z pierścieniem, kluczem i portalem"},
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      name={"no": "Aximore", "en": "Aximore", "pl": "Aximore"},
      sub={"no": "Logisk irrgang", "en": "Logic maze", "pl": "Logiczna łamigłówka"},
      desc={"no": "Dra med fingeren – Axi sklir helt til den treffer en vegg. Finn veien til portalen gjennom sju verdener med ringer, brytere, nøkler og piler. Angre når du vil og jakt på tre stjerner.",
            "en": "Drag your finger – Axi slides until it hits a wall. Find the way to the portal through seven worlds of rings, switches, keys and arrows. Undo any time and chase three stars.",
            "pl": "Przeciągnij palcem – Axi sunie, aż uderzy w ścianę. Znajdź drogę do portalu przez siedem światów z pierścieniami, przełącznikami, kluczami i strzałkami. Cofaj ruchy i zdobywaj trzy gwiazdki."},
      versions=[("no", "Aximore", "/aximore/"), ("en", "Aximore", "/aximore/en/"), ("pl", "Aximore", "/aximore/pl/")],
      modes={"no": "Én spiller · mange nivåer", "en": "Single player · many levels", "pl": "Jeden gracz · wiele poziomów"}),
 dict(id="stjernestorm", cats=["action"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/stjernestorm/", "en": "/stjernestorm/en/", "pl": "/stjernestorm/pl/"},
      og={"no": "/stjernestorm/og.jpg", "en": "/stjernestorm/og.jpg", "pl": "/stjernestorm/og.jpg"},
      photo="/stjernestorm/card.jpg?v=3", qr="/stjernestorm/qr.png",
      photo_alt={"no": "Stjernestorm: romskipet skyter en lysstrøm mot røde fiender, mynter og kraftkuler svever rundt",
                 "en": "Star Storm: your ship firing a stream of bolts at red enemies, with coins and power orbs floating around",
                 "pl": "Gwiezdna burza: statek strzela strumieniem pocisków do czerwonych wrogów, wokół monety i kule mocy"},
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      name={"no": "Stjernestorm", "en": "Star Storm", "pl": "Gwiezdna burza"},
      sub={"no": "Romskyting", "en": "Space shooter", "pl": "Kosmiczna strzelanka"},
      desc={"no": "Skipet skyter selv – du bare dukker unna! Knus røde fiender, ta kuler og mynter og møt en sjef hver femte etappe. Én finger, ingen pauser, toppliste på nett.",
            "en": "Your ship fires on its own – you just dodge! Blast red enemies, grab orbs and coins and face a boss every fifth stage. One finger, no breaks, online leaderboard.",
            "pl": "Statek strzela sam – ty tylko unikasz! Rozwalaj czerwonych wrogów, zbieraj kule i monety, a co piąty etap czeka boss. Jeden palec, zero przerw, ranking online."},
      versions=[("no", "Stjernestorm", "/stjernestorm/"), ("en", "Star Storm", "/stjernestorm/en/"), ("pl", "Gwiezdna burza", "/stjernestorm/pl/")],
      modes={"no": "Én spiller · toppliste på nett", "en": "Single player · online leaderboard", "pl": "Jeden gracz · ranking online"}),
 dict(id="aspheris", cats=["action"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/aspheris/", "en": "/aspheris/en/", "pl": "/aspheris/pl/"},
      og={"no": "/aspheris/og-no.jpg", "en": "/aspheris/og-en.jpg", "pl": "/aspheris/og-pl.jpg"},
      photo="/aspheris/card.jpg?v=1", qr="/aspheris/qr.png",
      photo_alt={"no": "Aspheris: glødende energikule",
                 "en": "Aspheris: glowing energy orb",
                 "pl": "Aspheris: świecąca kula energii"},
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      name={"no": "Aspheris", "en": "Aspheris", "pl": "Aspheris"},
      sub={"no": "Gjennom kosmos", "en": "Through the cosmos", "pl": "Przez kosmos"},
      desc={"no": "Vipp mobilen og styr en glødende energikule gjennom fargerike kosmiske verdener. Samle hjertefragmenter, unngå Driften og fly gjennom portalen i det sorte hullet – med en historie å følge.",
            "en": "Tilt your phone to steer a glowing energy orb through colourful cosmic worlds. Collect Heart fragments, escape the Drift and fly through the black-hole portal – with a story to follow.",
            "pl": "Przechylaj telefon i prowadź świecącą kulę energii przez kolorowe kosmiczne światy. Zbieraj fragmenty Serca, uciekaj przed Driftem i przeleć przez portal czarnej dziury – z fabułą w tle."},
      versions=[("no", "Aspheris", "/aspheris/"), ("en", "Aspheris", "/aspheris/en/"), ("pl", "Aspheris", "/aspheris/pl/")],
      modes={"no": "Én spiller · styr med vipping eller finger", "en": "Single player · tilt or finger to steer", "pl": "Jeden gracz · sterowanie przechyłem lub palcem"}),
 dict(id="lavakule", cats=["action"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/lavakule/", "en": "/lavakule/en/", "pl": "/lavakule/pl/"},
      og={"no": "/lavakule/og-no.jpg", "en": "/lavakule/og-en.jpg", "pl": "/lavakule/og-pl.jpg"},
      img={l: "lavakule" for l in LANGS},
      name={"no": "Lavakule", "en": "Lava Marble", "pl": "Lawowa kulka"},
      sub={"no": "Rull over lavaen", "en": "Roll over the lava", "pl": "Tocz się nad lawą"},
      desc={"no": "Vipp mobilen og styr en glødende glasskule langs en smal bane over lava. Unngå hindringer, samle mynter – og ikke stopp, lavaen stiger! Tastatur eller knapper på PC.",
            "en": "Tilt your phone to steer a glowing glass marble along a narrow track over lava. Dodge obstacles, grab coins – and don't stop, the lava is rising! Keyboard or buttons on PC.",
            "pl": "Przechylaj telefon i prowadź świecącą szklaną kulkę wąskim torem nad lawą. Omijaj przeszkody, zbieraj monety – i nie stawaj, lawa rośnie! Na PC klawiatura lub przyciski."},
      versions=[("no", "Lavakule", "/lavakule/"), ("en", "Lava Marble", "/lavakule/en/"), ("pl", "Lawowa kulka", "/lavakule/pl/")],
      modes={"no": "Én spiller · styr med vipping", "en": "Single player · tilt to steer", "pl": "Jeden gracz · sterowanie przechyłem"}),
 dict(id="redning", cats=["action"], new_until="2027-02-28", langs=["no", "en", "pl"],
      url={"no": "/redning/", "en": "/redning/en/", "pl": "/redning/pl/"},
      og={"no": "/redning/og-no.jpg", "en": "/redning/og-en.jpg", "pl": "/redning/og-pl.jpg"},
      img={l: "redning" for l in LANGS},
      name={"no": "Redning", "en": "Redning", "pl": "Redning"},
      sub={"no": "Redd menneskene", "en": "Save the humans", "pl": "Ratuj ludzi"},
      desc={"no": "Gripere snapper folk fra bakken! Skyt dem, fang menneskene i lufta og sett dem trygt ned – før de blir grønne mutanter. Én finger, neon og toppliste på nett.",
            "en": "Grabbers are snatching people off the ground! Shoot them, catch the humans mid-air and set them down safely – before they turn into green mutants. One finger, neon, online leaderboard.",
            "pl": "Chwytacze porywają ludzi z ziemi! Zestrzel je, łap ludzi w locie i odstawiaj bezpiecznie – zanim zmienią się w zielone mutanty. Jeden palec, neon i ranking online."},
      versions=[("no", "Redning", "/redning/"), ("en", "Redning", "/redning/en/"), ("pl", "Redning", "/redning/pl/")],
      modes={"no": "Én spiller · bølge etter bølge", "en": "Single player · wave after wave", "pl": "Jeden gracz · fala za falą"}),
 dict(id="ufobang", cats=["action"], new_until="2027-01-31", langs=["no", "en", "pl"],
      url={"no": "/ufobang/", "en": "/ufobang/en/", "pl": "/ufobang/pl/"},
      og={"no": "/ufobang/og-no.jpg", "en": "/ufobang/og-en.jpg", "pl": "/ufobang/og-pl.jpg"},
      img={l: "ufobang" for l in LANGS},
      name={"no": "Ufobang", "en": "Ufobang", "pl": "Ufobang"},
      sub={"no": "Forsvar jorden", "en": "Defend the Earth", "pl": "Obroń Ziemię"},
      desc={"no": "Romvesener i hopetall og bare én laserkanon – din. Skyt, dukk unna og jakt på Rødmantaen for bonuspoeng. Én finger, korte runder, toppliste på nett.",
            "en": "Way too many aliens and just one laser cannon – yours. Blast, dodge and chase the Red Manta for bonus points. One finger, short rounds, online leaderboard.",
            "pl": "Kosmitów cała chmara, a działo laserowe tylko jedno – twoje. Strzelaj, unikaj i poluj na Czerwoną Mantę po bonus. Jeden palec, krótkie rundy, ranking online."},
      versions=[("no", "Ufobang", "/ufobang/"), ("en", "Ufobang", "/ufobang/en/"), ("pl", "Ufobang", "/ufobang/pl/")],
      modes={"no": "Én spiller · bølge etter bølge", "en": "Single player · wave after wave", "pl": "Jeden gracz · fala za falą"}),
 dict(id="echo", cats=["logic"], genre=["Puzzle"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/echo/", "en": "/echo/en/", "pl": "/echo/pl/"},
      og={"no": "/echo/og-no.jpg", "en": "/echo/og-en.jpg", "pl": "/echo/og-pl.jpg"},
      photo="/echo/card.jpg", qr="/echo/qr.png",
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      photo_alt={"no": "Echo: fem fargede ringer på rad, dagens fargesekvens",
                 "en": "Echo: five coloured rings in a row, the daily colour sequence",
                 "pl": "Echo: pięć kolorowych kółek w rzędzie, codzienna sekwencja kolorów"},
      name={"no": "Echo", "en": "Echo", "pl": "Echo"},
      sub={"no": "Dagens fargesekvens", "en": "Daily colour sequence", "pl": "Dzienna sekwencja kolorów"},
      desc={"no": "Gjett den hemmelige rekken av fem farger. Grønt merke betyr rett farge på rett plass, gult betyr at fargen finnes et annet sted. Samme oppgave for alle hver dag, seks forsøk.",
            "en": "Guess the secret row of five colours. A green mark is the right colour in the right place, yellow means the colour is elsewhere. The same puzzle for everyone each day, six guesses.",
            "pl": "Odgadnij tajny rząd pięciu kolorów. Zielony znaczek to dobry kolor na dobrym miejscu, żółty znaczy, że kolor jest gdzie indziej. Ta sama zagadka dla wszystkich, sześć prób."},
      versions=[("no", "Echo", "/echo/"), ("en", "Echo", "/echo/en/"), ("pl", "Echo", "/echo/pl/")],
      modes={"no": "Én spiller · daglig oppgave", "en": "Single player · daily puzzle", "pl": "Jeden gracz · zagadka dnia"}),
 dict(id="rebus", cats=["logic"], genre=["Puzzle"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/rebus/", "en": "/rebus/en/", "pl": "/rebus/pl/"},
      og={"no": "/rebus/og-no.jpg", "en": "/rebus/og-en.jpg", "pl": "/rebus/og-pl.jpg"},
      photo="/rebus/card.jpg", qr="/rebus/qr.png",
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      photo_alt={"no": "Gjett rebusen: et spørsmålstegn og bokstaver som legges til og trekkes fra",
                 "en": "Guess the Rebus: a question mark and letters added and taken away",
                 "pl": "Odgadnij rebus: znak zapytania i litery, które się dopisuje albo zabiera"},
      name={"no": "Gjett rebusen", "en": "Guess the Rebus", "pl": "Odgadnij rebus"},
      sub={"no": "Dagens rebus", "en": "Daily rebus", "pl": "Rebus dnia"},
      desc={"no": "Et bilde og noen bokstaver blir til et ord. Seks forsøk, samme rebus for alle.",
            "en": "A picture and a few letters turn into a word. Six tries, the same rebus for everyone.",
            "pl": "Obrazek i kilka liter składają się w słowo. Sześć prób, ten sam rebus dla wszystkich."},
      versions=[("no", "Gjett rebusen", "/rebus/"), ("en", "Guess the Rebus", "/rebus/en/"), ("pl", "Odgadnij rebus", "/rebus/pl/")],
      modes={"no": "Én spiller · daglig oppgave", "en": "Single player · daily puzzle", "pl": "Jeden gracz · zagadka dnia"}),
 dict(id="tall", cats=["logic"], genre=["Puzzle"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/tall/", "en": "/tall/en/", "pl": "/tall/pl/"},
      og={"no": "/tall/og-no.jpg", "en": "/tall/og-en.jpg", "pl": "/tall/og-pl.jpg"},
      photo="/tall/card.jpg", qr="/tall/qr.png",
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      photo_alt={"no": "Dagens tall: tallrekken 2, 6, 12, 20 og et spørsmålstegn",
                 "en": "Number of the Day: the sequence 2, 6, 12, 20 and a question mark",
                 "pl": "Liczba dnia: ciąg 2, 6, 12, 20 i znak zapytania"},
      name={"no": "Dagens tall", "en": "Number of the Day", "pl": "Liczba dnia"},
      sub={"no": "Rekke og regnestykke", "en": "Sequence and equation", "pl": "Ciąg i równanie"},
      desc={"no": "Finn tallet som mangler, og lag et sant regnestykke. Samme oppgave for alle hver dag.",
            "en": "Find the missing number, then make a true equation. The same puzzle for everyone each day.",
            "pl": "Znajdź brakującą liczbę i ułóż prawdziwe równanie. Ta sama zagadka dla wszystkich."},
      versions=[("no", "Dagens tall", "/tall/"), ("en", "Number of the Day", "/tall/en/"), ("pl", "Liczba dnia", "/tall/pl/")],
      modes={"no": "Én spiller · daglig oppgave", "en": "Single player · daily puzzle", "pl": "Jeden gracz · zagadka dnia"}),
 dict(id="trening", cats=["logic"], genre=["Puzzle"], new_until="2027-03-31", langs=["no", "en", "pl"],
      url={"no": "/trening/", "en": "/trening/en/", "pl": "/trening/pl/"},
      og={"no": "/trening/og-no.jpg", "en": "/trening/og-en.jpg", "pl": "/trening/og-pl.jpg"},
      photo="/trening/card.jpg", qr="/trening/qr.png",
      qr_label={"no": "Skann og spill på mobilen", "en": "Scan to play on your phone", "pl": "Zeskanuj i graj na telefonie"},
      photo_alt={"no": "Morgentrening for hodet: fire steg på rad",
                 "en": "Morning Brain Warm-up: four steps in a row",
                 "pl": "Poranny trening mózgu: cztery kroki z rzędu"},
      name={"no": "Morgentrening for hodet", "en": "Morning Brain Warm-up", "pl": "Poranny trening mózgu"},
      sub={"no": "Fire små oppgaver", "en": "Four small puzzles", "pl": "Cztery małe zadania"},
      desc={"no": "Dagens logikk, Echo, rebus og tall, etter hverandre. Omtrent fem minutter, til en god start på dagen.",
            "en": "Today's logic, Echo, rebus and number, one after another. About five minutes, a gentle start to the day.",
            "pl": "Dzisiejsza logika, Echo, rebus i liczba, jedno po drugim. Około pięciu minut, na dobry początek dnia."},
      versions=[("no", "Morgentrening for hodet", "/trening/"), ("en", "Morning Brain Warm-up", "/trening/en/"), ("pl", "Poranny trening mózgu", "/trening/pl/")],
      modes={"no": "Én spiller · daglig sett", "en": "Single player · daily set", "pl": "Jeden gracz · zestaw dnia"}),
 dict(id="logikk", cats=["logic"], new_until="2026-12-31", langs=["no", "en", "pl"],
      url={"no": "/logikk/", "en": "/logikk/en/", "pl": "/logikk/pl/"},
      og={"no": "/logikk/og-no.jpg", "en": "/logikk/og-en.jpg", "pl": "/logikk/og-pl.jpg"},
      img={l: "logikk" for l in LANGS},
      name={"no": "Ren logikk", "en": "Pure Logic", "pl": "Czysta logika"},
      sub={"no": "Tallgåte 1–9", "en": "Number puzzle 1–9", "pl": "Łamigłówka liczbowa 1–9"},
      desc={"no": "Fyll inn tallene 1–9 slik at ingen gjentas i rad, kolonne eller boks. Tre nivåer, notater, hint og en daglig oppgave.",
            "en": "Fill in the digits 1–9 so none repeats in a row, column or box. Three levels, pencil notes, hints and a daily puzzle.",
            "pl": "Wpisz cyfry 1–9 tak, by żadna nie powtarzała się w wierszu, kolumnie ani kwadracie. Trzy poziomy, notatki, podpowiedzi i zagadka dnia."},
      versions=[("no", "Ren logikk", "/logikk/"), ("en", "Pure Logic", "/logikk/en/"), ("pl", "Czysta logika", "/logikk/pl/")],
      modes={"no": "Én spiller · daglig oppgave", "en": "Single player · daily puzzle", "pl": "Jeden gracz · zagadka dnia"}),
 dict(id="hefau", cats=["board"], new_until="2026-11-30", langs=["no", "en", "pl"],
      url={"no": "/hefau/", "en": "/hefau/en/", "pl": "/hefau/pl/"},
      og={"no": "/hefau/og-no.jpg", "en": "/hefau/og-en.jpg", "pl": "/hefau/og-pl.jpg"},
      img={"no": "hefau-no", "en": "hefau-en", "pl": "hefau-pl"},
      name={"no": "Hefau", "en": "Hefau", "pl": "Hefau"},
      sub={"no": "Slangespiralen", "en": "The Serpent Spiral", "pl": "Spirala Węża"},
      desc={"no": "Brettspill inspirert av oldtidens Egypt: før tre løver langs en kveilet gullkobra helt til hodet.",
            "en": "A board game inspired by ancient Egypt: race three lions along a coiled golden cobra all the way to its head.",
            "pl": "Gra planszowa inspirowana starożytnym Egiptem: poprowadź trzy lwy po zwiniętej złotej kobrze aż do głowy."},
      versions=[("no", "Hefau", "/hefau/"), ("en", "Hefau", "/hefau/en/"), ("pl", "Hefau", "/hefau/pl/")],
      modes={"no": "Mot datamaskinen · to på én telefon · online", "en": "Vs computer · two on one phone · online", "pl": "Z komputerem · we dwoje na telefonie · online"}),
 dict(id="strom", cats=["action", "learning"], brand_versions=True, langs=["no", "en", "pl"],
      url={"no": "/strom/", "en": "/power/", "pl": "/prad/"},
      og={"no": "/strom/og.jpg", "en": "/power/og.jpg", "pl": "/prad/og.jpg"},
      img={"no": "strom", "en": "power", "pl": "prad"},
      name={"no": "STRØM", "en": "POWER", "pl": "PRĄD"},
      sub={"no": "60 sekunder på byggeplassen", "en": "60 seconds on site", "pl": "60 sekund na budowie"},
      desc={"no": "Kort actionspill: kom deg gjennom en travel byggeplass på 60 sekunder og fang korte HMS-huskeregler underveis.",
            "en": "A short action game: get through a busy building site in 60 seconds and pick up quick safety reminders on the way.",
            "pl": "Krótka gra akcji: przejdź przez ruchliwą budowę w 60 sekund i łap po drodze krótkie hasła BHP."},
      modes={"no": "Én spiller · runder på 60 s", "en": "Single player · 60-second rounds", "pl": "Jeden gracz · rundy po 60 s"},
      versions=[("no", "STRØM", "/strom/"), ("en", "POWER", "/power/"), ("pl", "PRĄD", "/prad/")]),
 dict(id="robaki", cats=["action"], langs=["no", "en", "pl"],
      url={"no": "/robaki/no/", "en": "/robaki/en/", "pl": "/robaki/"},
      og={l: "/robaki/intro.jpg" for l in LANGS},
      versions=[("no", "Sneaky Bugs", "/robaki/no/"), ("pl", "Sneaky Bugs", "/robaki/"), ("en", "Sneaky Bugs", "/robaki/en/")],
      img={l: "robaki" for l in LANGS},
      name={"no": "Sneaky Bugs", "en": "Sneaky Bugs", "pl": "Sneaky Bugs"},
      sub={"no": "Angrep av de svarte krypene", "en": "Attack of the Black Bugs", "pl": "Atak Czarnych Robaków"},
      desc={"no": "Kjør lastebilen over en nattlig parkeringsplass, knus svarte kryp med røde øyne og unngå giften. 60 sekunder per runde.",
            "en": "Drive a truck across a night-time truck park, squash black bugs with red eyes and dodge their venom. 60 seconds a round.",
            "pl": "Jedź ciężarówką po nocnym parkingu, rozgniataj czarne robaki o czerwonych oczach i unikaj jadu. 60 sekund na rundę."},
      modes={"no": "Én spiller · runder på 60 s", "en": "Single player · 60-second rounds", "pl": "Jeden gracz · rundy po 60 s"}),
]
# NOTE 2026-12-14: the live home pages are maintained by hand (Christmas mode, newer games); this generator's output differs from them.
# Odyniec atakuje (/dziki-w-warszawie/, Polish-only) is launched with its tile only on the Polish home page.
# hidden=True keeps a game's entry here (easy to restore: delete the flag) but leaves it off the home pages, 404 and sitemap
GAMES_ALL = GAMES
GAMES = [g for g in GAMES_ALL if not g.get("hidden")]
# Privacy pages linked in the footer, in the page's language (2026-10-11: all games, not only STRØM/Hefau)
PRIV = {"no": [("STRØM", "/strom/personvern/"), ("Hefau", "/hefau/personvern/"), ("Ren logikk", "/logikk/personvern/"), ("Sneaky Bugs", "/robaki/no/personvern/"), ("Ufobang", "/ufobang/personvern/"), ("Redning", "/redning/personvern/"), ("Lavakule", "/lavakule/personvern/"), ("Aspheris", "/aspheris/personvern/")],
        "en": [("POWER", "/power/privacy/"), ("Hefau", "/hefau/en/privacy/"), ("Pure Logic", "/logikk/en/privacy/"), ("Sneaky Bugs", "/robaki/en/privacy/"), ("Ufobang", "/ufobang/en/privacy/"), ("Redning", "/redning/en/privacy/"), ("Lava Marble", "/lavakule/en/privacy/"), ("Aspheris", "/aspheris/en/privacy/")],
        "pl": [("PRĄD", "/prad/prywatnosc/"), ("Hefau", "/hefau/prywatnosc/"), ("Czysta logika", "/logikk/prywatnosc/"), ("Sneaky Bugs", "/robaki/prywatnosc/"), ("Ufobang", "/ufobang/prywatnosc/"), ("Redning", "/redning/prywatnosc/"), ("Lawowa kulka", "/lavakule/prywatnosc/"), ("Aspheris", "/aspheris/prywatnosc/")]}

FLAG = {
 "no": '<svg class="flag" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" fill="#ba0c2f"/><path d="M0,8H22M8,0V16" stroke="#fff" stroke-width="4"/><path d="M0,8H22M8,0V16" stroke="#00205b" stroke-width="2"/></svg>',
 "en": '<svg class="flag" viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="60" height="30" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#c8102e" stroke-width="2.4"/><path d="M30,0V30M0,15H60" stroke="#fff" stroke-width="10"/><path d="M30,0V30M0,15H60" stroke="#c8102e" stroke-width="6"/></svg>',
 "pl": '<svg class="flag" viewBox="0 0 16 10" aria-hidden="true" focusable="false"><rect width="16" height="10" fill="#fff"/><rect y="5" width="16" height="5" fill="#dc143c"/></svg>',
}
CODE = {"no": "NO", "en": "EN", "pl": "PL"}
VEST = {"no": "STRØM", "en": "POWER", "pl": "PRĄD"}  # label on the STRØM player's vest in each language version

# Kode / Kod / Code card (assets/s60-kody.js) – inserted before the motto line
KODY_CARD = {'no': '<section class="kd" aria-label="Kode"><style>.kd{padding:10px 0 2px}.kd .wrap{max-width:560px}.kd-c{border-radius:20px;padding:14px 14px 12px;text-align:center;background:linear-gradient(180deg,rgba(242,193,78,.16),rgba(255,255,255,.05));border:1px solid rgba(242,193,78,.45)}.kd-c h2{margin:0;font:700 1.5rem/1.1 \'Oswald\',system-ui,sans-serif;color:#F2C14E}.kd-c p{margin:4px 0 0;color:#F3E6DA;font-size:.95rem}.kd-c a{color:#F2C14E}.kd .s6k button{font:inherit;color:#FFF4E6;background:linear-gradient(180deg,rgba(110,58,86,.95),rgba(60,28,50,.95));border:1px solid rgba(255,214,170,.35);border-radius:12px;cursor:pointer}</style><div class="wrap"><div class="kd-c"><h2>🎁 Dagens kode</h2><p>Følg <a href="https://www.facebook.com/profile.php?id=61595192884017" rel="noopener" target="_blank">stop60.no på Facebook</a> – der deler vi koder som gir ekstra liv og gullhatt til katten Magic.</p><div id="kodyHome"></div><p style="font-size:.85rem;opacity:.85">Virker i <a href="/nostekurv/">Nøstekurv</a>, <a href="/pepperkaketarn/">Pepperkaketårn</a>, <a href="/kakeboksen/">Kakeboksen</a>, <a href="/mormors-hage/">Mormors hage</a> og <a href="/syltetoyhylla/">Syltetøyhylla</a>.</p></div></div></section>\n<script src="/assets/s60-kody.js?v=4"></script><script>S60Kody.mount(document.getElementById("kodyHome"),{lang:"no",hint:false,daily:true});</script>\n', 'en': '<section class="kd" aria-label="Kode"><style>.kd{padding:10px 0 2px}.kd .wrap{max-width:560px}.kd-c{border-radius:20px;padding:14px 14px 12px;text-align:center;background:linear-gradient(180deg,rgba(242,193,78,.16),rgba(255,255,255,.05));border:1px solid rgba(242,193,78,.45)}.kd-c h2{margin:0;font:700 1.5rem/1.1 \'Oswald\',system-ui,sans-serif;color:#F2C14E}.kd-c p{margin:4px 0 0;color:#F3E6DA;font-size:.95rem}.kd-c a{color:#F2C14E}.kd .s6k button{font:inherit;color:#FFF4E6;background:linear-gradient(180deg,rgba(110,58,86,.95),rgba(60,28,50,.95));border:1px solid rgba(255,214,170,.35);border-radius:12px;cursor:pointer}</style><div class="wrap"><div class="kd-c"><h2>🎁 Code of the day</h2><p>Follow <a href="https://www.facebook.com/profile.php?id=61595192884017" rel="noopener" target="_blank">stop60.no on Facebook</a> – we share codes there that give an extra life and a gold hat for Magic the cat.</p><div id="kodyHome"></div><p style="font-size:.85rem;opacity:.85">Works in <a href="/nostekurv/en/">Kitty Yarn</a>, <a href="/pepperkaketarn/en/">Gingerbread Tower</a>, <a href="/kakeboksen/en/">Cookie Tin</a>, <a href="/mormors-hage/en/">Grandma\'s Garden</a> and <a href="/syltetoyhylla/en/">Jam Shelf</a>.</p></div></div></section>\n<script src="/assets/s60-kody.js?v=4"></script><script>S60Kody.mount(document.getElementById("kodyHome"),{lang:"en",hint:false,daily:true});</script>\n', 'pl': '<section class="kd" aria-label="Kode"><style>.kd{padding:10px 0 2px}.kd .wrap{max-width:560px}.kd-c{border-radius:20px;padding:14px 14px 12px;text-align:center;background:linear-gradient(180deg,rgba(242,193,78,.16),rgba(255,255,255,.05));border:1px solid rgba(242,193,78,.45)}.kd-c h2{margin:0;font:700 1.5rem/1.1 \'Oswald\',system-ui,sans-serif;color:#F2C14E}.kd-c p{margin:4px 0 0;color:#F3E6DA;font-size:.95rem}.kd-c a{color:#F2C14E}.kd .s6k button{font:inherit;color:#FFF4E6;background:linear-gradient(180deg,rgba(110,58,86,.95),rgba(60,28,50,.95));border:1px solid rgba(255,214,170,.35);border-radius:12px;cursor:pointer}</style><div class="wrap"><div class="kd-c"><h2>🎁 Kod dnia</h2><p>Obserwuj <a href="https://www.facebook.com/profile.php?id=61595192884017" rel="noopener" target="_blank">stop60.no na Facebooku</a> – udostępniamy tam kody, które dają dodatkowe życie i złoty kapelusz dla kota Magica.</p><div id="kodyHome"></div><p style="font-size:.85rem;opacity:.85">Działa w grach <a href="/nostekurv/pl/">Motki kotki</a>, <a href="/pepperkaketarn/pl/">Babcine pierniki</a>, <a href="/kakeboksen/pl/">Babcina puszka ciastek</a>, <a href="/mormors-hage/pl/">Ogródek babci</a> i <a href="/syltetoyhylla/pl/">Babcine przetwory</a>.</p></div></div></section>\n<script src="/assets/s60-kody.js?v=4"></script><script>S60Kody.mount(document.getElementById("kodyHome"),{lang:"pl",hint:false,daily:true});</script>\n'}
def kody_card(l):
    return KODY_CARD.get(l, "")

def is_new(g): return "new_until" in g and TODAY <= datetime.date.fromisoformat(g["new_until"])

def lockup(t, rel, cls):
    return (f'<span class="lockup {cls}"><img src="{rel}assets/logo-round.svg" alt="" width="40" height="40"/>'
            f'<span class="wm"><b>stop60.no</b><i lang="{HREFLANG[t["_l"]]}">{e(t["tagline"])}</i></span></span>')

def hl(href):
    """Robaki language editions keep their own hreflang."""
    if href.rstrip("/").endswith("/robaki/en"):
        return ' hreflang="en"'
    if href.rstrip("/").endswith("/robaki/no"):
        return ' hreflang="nb"'
    return ""

def card(g, l, t, rel):
    cats = " ".join(g["cats"])
    nm, url = g["name"][l], g["url"][l]
    badges = f'<span class="badge new">{e(t["new"])}</span>' if is_new(g) else ""
    if g["id"] in CALM_LABEL_IDS:
        badges += f'<span class="badge calm">{e(t["calm"])}</span>'
    langs = ", ".join(LANGNAME[l][x] for x in g["langs"])
    catlbl = " · ".join(t["cats"][c] for c in g["cats"])
    vs = sorted(g["versions"], key=lambda v: (v[0] != l, v[0] != "en"))
    prim = vs[0]
    btns = (f'<a class="p" href="{prim[2]}"{hl(prim[2])} lang="{HREFLANG[prim[0]]}" data-goatcounter-click="home2-{g["id"]}-{prim[0]}">'
            f'{e(t["play"])} →<span class="lc">{FLAG[prim[0]]}{CODE[prim[0]]}</span></a>')
    same_name = not g.get("brand_versions")
    for v in vs[1:]:
        label = "" if same_name else f'{e(v[1])} '
        btns += (f'<a class="o" href="{v[2]}"{hl(v[2])} lang="{HREFLANG[v[0]]}" title="{e(v[1])} · {e(LANGNAME[l][v[0]])}" data-goatcounter-click="home2-{g["id"]}-{v[0]}">'
                 f'{label}<span class="lc">{FLAG[v[0]]}{CODE[v[0]]}</span></a>')
    warn = f'<p class="warn">{e(g["warn"][l])}</p>' if "warn" in g else ""
    if g.get("photo"):
        im = (f'<a class="im" href="{url}"{hl(url)} tabindex="-1" aria-hidden="true" style="position:relative">'
              f'<img src="{g["photo"]}" alt="{e(g["photo_alt"][l])}" width="800" height="420" loading="lazy"/>'
              f'<span class="qr" style="position:absolute;right:8px;bottom:8px;background:#fff;border-radius:8px;padding:4px;width:86px;text-align:center;font:700 9px/1.2 system-ui,sans-serif;color:#12002a">'
              f'<img src="{g["qr"]}" alt="" width="78" height="78" style="width:78px;height:78px;display:block"/>{e(g["qr_label"][l])}</span></a>')
    else:
        im = f'<a class="im" href="{url}"{hl(url)} tabindex="-1" aria-hidden="true">{art.card_svg(g["id"], rel, VEST[l])}</a>'
    return (f'<li class="card" data-cat="{cats}" style="--acc:{art.ACCENT[g["id"]]}">'
            f'{im}'
            f'<div class="badges">{badges}</div>'
            f'<div class="body"><p class="cat">{e(catlbl)}</p><h3><a href="{url}"{hl(url)}>{e(nm)}</a><span class="sub">{e(g["sub"][l])}</span></h3>'
            f'<p class="d">{e(g["desc"][l])}</p>{warn}'
            f'<p class="meta"><b>{e(t["langs"])}:</b> {e(langs)}<span class="mo"><br/><b>{e(t["modes"])}:</b> {e(g["modes"][l])}</span></p>'
            f'<div class="play">{btns}</div></div></li>')

def jsonld(l, t):
    items = []
    for i, g in enumerate(GAMES, 1):
        items.append({"@type": "ListItem", "position": i, "item": {
            "@type": "VideoGame", "name": g["name"][l], "url": BASE.rstrip("/") + g["url"][l],
            "description": g["desc"][l], "inLanguage": [HREFLANG[x] for x in g["langs"]],
            "image": BASE.rstrip("/") + g["og"][l], "genre": g.get("genre") or [T["en"]["cats"][c] for c in g["cats"]],
            "gamePlatform": "Web browser", "operatingSystem": "Any", "applicationCategory": "GameApplication",
            "isAccessibleForFree": "warn" not in g, "publisher": {"@id": BASE + "#org"}}})
        if "warn" not in g: items[-1]["item"]["offers"] = {"@type": "Offer", "price": "0", "priceCurrency": "NOK"}
    d = {"@context": "https://schema.org", "@graph": [
        {"@type": "Organization", "@id": BASE + "#org", "name": "stop60.no", "url": BASE, "logo": BASE + "assets/apple-touch-icon.png"},
        {"@type": "WebSite", "@id": BASE + "#site", "name": "stop60.no", "url": BASE, "inLanguage": ["nb", "en", "pl"]},
        {"@type": "ItemList", "name": t["title"], "url": BASE + PATH[l], "itemListElement": items}]}
    return json.dumps(d, ensure_ascii=False, separators=(",", ":"))

def head_common(l, t, rel, title, desc, canonical=True):
    alt = "".join(f'<link rel="alternate" hreflang="{HREFLANG[x]}" href="{BASE}{PATH[x]}"/>' for x in LANGS)
    return f'''<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}"/>
<meta name="theme-color" content="#12110f"/>
<meta name="color-scheme" content="dark"/>
''' + (f'''<link rel="canonical" href="{BASE}{PATH[l]}"/>
{alt}<link rel="alternate" hreflang="x-default" href="{BASE}"/>
''' if canonical else '<meta name="robots" content="noindex"/>\n') + f'''<link rel="icon" href="{rel}favicon.ico" sizes="48x48"/>
<link rel="icon" type="image/svg+xml" href="{rel}assets/favicon.svg?v=3"/>
<link rel="apple-touch-icon" href="{rel}assets/apple-touch-icon.png?v=3"/>
<link rel="preload" href="{rel}fonts/oswald-latin.woff2" as="font" type="font/woff2" crossorigin/>
<link rel="stylesheet" href="{rel}fonts/fonts.css"/>
<link rel="stylesheet" href="{rel}assets/home.css?v=8"/>
'''

def header(l, t, rel, langlinks=True):
    lang = "".join(f'<li><a href="{rel}{PATH[x] or ("" if rel == "/" else "./")}" hreflang="{HREFLANG[x]}" lang="{HREFLANG[x]}" title="{e(LANGNAME[x][x].capitalize())}"{" aria-current=\"page\"" if x==l else ""}>{FLAG[x]}<span>{CODE[x]}</span></a></li>' for x in LANGS)
    return (f'<header class="top"><div class="wrap">'
            f'<a class="brand" href="{rel or "./"}" aria-label="stop60.no – {e(t["tagline"])}">{lockup(t, rel, "sm")}</a>'
            f'<nav class="mnav" aria-label="{e(t["menu"])}"><a href="{rel}#spill">{e(t["nav_games"])}</a><a href="{rel}#om">{e(t["nav_about"])}</a></nav>'
            f'<nav aria-label="{e(t["navlang"])}"><ul class="lang">{lang}</ul></nav></div></header>')

def footer(t):
    priv = " · ".join(f'<a href="{u}">{e(n)}</a>' for n, u in PRIV[t["_l"]])
    hub = {"no": ("Rolige spill samlet:", "Hjernetrim", "/hjernetrim/"),
           "en": ("Calm games in one place:", "Brain games", "/en/brain-games/"),
           "pl": ("Spokojne gry w jednym miejscu:", "Gry logiczne", "/pl/gry-logiczne/")}[t["_l"]]
    other = f'<p>{e(t["other_h"])} ' + " · ".join(f'<a href="/{PATH[x]}" hreflang="{HREFLANG[x]}" lang="{HREFLANG[x]}">{e(n)}</a>' for x, n in t["other"].items()) + "</p>"
    return f'''<footer><div class="wrap">
<h2>{e(t["privacy_h"])}</h2>
<p>{e(t["privacy"])}</p>
<p>{e(t["priv_links"])} {priv}</p>
<p>{e(hub[0])} <a href="{hub[2]}">{e(hub[1])}</a></p>
{other}
<div class="row"><span>© 2026 stop60.no</span><span>{e(t["contact"])} <a class="em" href="#" data-u="kontakt" data-d="stop60.no" rel="nofollow">kontakt&#64;stop60.no</a></span></div>
</div></footer>'''

def hero_art(t, rel):
    return (f'<div class="hero-art">{art.hero_svg(rel, VEST[t["_l"]])}'
            f'<div class="hero-logo">{lockup(t, rel, "lg")}</div></div>')


def today_strip(l):
    """Homepage 'game of the day' bar. Keep markup in sync with the live pages."""
    if l == "en":
        return '''<section class="today" aria-label="Today's games">
  <div class="wrap">
    <p class="today-k">Game of the day</p>
    <p class="today-lead">One shared Pure Logic puzzle every day. When you finish, copy your emoji result and send it without spoiling the answer.</p>
    <div class="today-row today-row-flag">
      <a class="today-a today-flag" href="/logikk/en/?daily=1" data-goatcounter-click="home-today-logikk-en"><strong>Pure Logic</strong><span>Daily puzzle</span></a>
      <a class="today-a alt" href="/lavakule/en/?daily=1" data-goatcounter-click="home-today-lavakule-en"><strong>Lava Marble</strong><span>Daily run</span></a>
    </div>
    <p class="today-more"><a href="/en/daily-logic-puzzle/">Daily logic puzzle</a> · <a href="/en/quick-games/">Quick games</a> · <a href="/en/free-browser-games/">More free browser games, no ads</a> · <a href="/en/brain-games/">Brain games</a></p>
  </div>
</section>
'''
    if l == "pl":
        return '''<section class="today" aria-label="Dzisiejsze gry">
  <div class="wrap">
    <p class="today-k">Gra dnia</p>
    <p class="today-lead">Jedna wspólna plansza w Czystej logice codziennie. Po skończeniu kopiujesz wynik w emoji i wysyłasz go, nie zdradzając rozwiązania.</p>
    <div class="today-row today-row-flag">
      <a class="today-a today-flag" href="/logikk/pl/?daily=1" data-goatcounter-click="home-today-logikk-pl"><strong>Czysta logika</strong><span>Plansza dnia</span></a>
      <a class="today-a alt" href="/lavakule/pl/?daily=1" data-goatcounter-click="home-today-lavakule-pl"><strong>Lawowa kulka</strong><span>Bieg dnia</span></a>
    </div>
    <p class="today-more"><a href="/pl/codzienna-lamiglowka/">Codzienna łamigłówka</a> · <a href="/pl/szybkie-gry/">Szybkie gry</a> · <a href="/pl/gry-za-darmo/">Więcej darmowych gier bez reklam</a> · <a href="/pl/gry-logiczne/">Gry logiczne</a></p>
  </div>
</section>
'''
    return '''<section class="today" aria-label="Dagens spill">
  <div class="wrap">
    <p class="today-k">Dagens spill</p>
    <p class="today-lead">Én felles oppgave i Ren logikk hver dag. Når du er ferdig, kopierer du resultatet som emoji og sender det uten å røpe løsningen.</p>
    <div class="today-row today-row-flag">
      <a class="today-a today-flag" href="/logikk/?daily=1" data-goatcounter-click="home-today-logikk"><strong>Ren logikk</strong><span>Dagens brett</span></a>
      <a class="today-a alt" href="/lavakule/?daily=1" data-goatcounter-click="home-today-lavakule"><strong>Lavakule</strong><span>Dagens løp</span></a>
    </div>
    <p class="today-more"><a href="/daglig-hjernetrim/">Daglig hjernetrim</a> · <a href="/korte-spill/">Korte spill</a> · <a href="/gratis-spill/">Flere gratis spill uten reklame</a> · <a href="/hjernetrim/">Hjernetrim</a></p>
  </div>
</section>
'''

def page(l):
    t = dict(T[l], _l=l); rel = "" if l == "no" else "../"
    used = [c for c in ["board", "logic", "action", "learning"] if any(c in g["cats"] for g in GAMES)]
    filt = f'<button type="button" data-c="all" aria-pressed="true">{e(t["all"])}<span>{len(GAMES)}</span></button>' + "".join(
        f'<button type="button" data-c="{c}" aria-pressed="false">{e(t["cats"][c])}<span>{sum(c in g["cats"] for g in GAMES)}</span></button>' for c in used)
    games = sorted(GAMES, key=lambda g: not is_new(g))
    fast = [g for g in games if g["id"] in FAST_IDS or "action" in g["cats"]]
    calm = [g for g in games if g not in fast]
    cards_fast = "".join(card(g, l, t, rel) for g in fast)
    cards_calm = "".join(card(g, l, t, rel) for g in calm)
    echo = {"no": "/echo/", "en": "/echo/en/", "pl": "/echo/pl/"}[l]
    starter = (f'<section class="starter" aria-label="{e(t["starter_h"])}">'
               f'<a class="starter-go" href="{echo}">START · Echo</a>'
               f'<p>{e(t["starter_p"])}</p></section>')
    trust = "".join(f"<li>{e(x)}</li>" for x in t["trust"])
    about = "".join(f'<div class="box"><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h, p in t["about"])
    intro = "".join(f'<p class="lead">{e(p)}</p>' for p in t["intro"])
    other = f'<p class="note">{e(t["other_h"])} ' + " · ".join(f'<a href="/{PATH[x]}" hreflang="{HREFLANG[x]}" lang="{HREFLANG[x]}">{e(n)}</a>' for x, n in t["other"].items()) + "</p>"
    return f'''<!DOCTYPE html>
<!-- Copyright (c) 2026 Stop60. All rights reserved. See LICENSE. Generated by src/build.py – do not edit by hand. -->
<html lang="{HREFLANG[l]}">
<head>
{head_common(l, t, rel, t["title"], t["desc"])}<meta property="og:type" content="website"/>
<meta property="og:site_name" content="stop60.no"/>
<meta property="og:title" content="{e(t["title"])}"/>
<meta property="og:description" content="{e(t["desc"])}"/>
<meta property="og:url" content="{BASE}{PATH[l]}"/>
<meta property="og:locale" content="{LOCALE[l]}"/>
{"".join(f'<meta property="og:locale:alternate" content="{LOCALE[x]}"/>' for x in LANGS if x != l)}
<meta property="og:image" content="{BASE}assets/og-home-{l}.jpg?v=6"/>
<meta property="og:image:type" content="image/jpeg"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="stop60.no – {e(t["tagline"])}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="{e(t["title"])}"/>
<meta name="twitter:description" content="{e(t["desc"])}"/>
<meta name="twitter:image" content="{BASE}assets/og-home-{l}.jpg?v=6"/>
<script type="application/ld+json">{jsonld(l, t)}</script>
<script data-goatcounter="https://jtaczala-games.goatcounter.com/count" async src="{rel}count.js"></script>
<script defer src="{rel}assets/contact.js?v=2"></script>
<script defer src="{rel}assets/filter.js?v=1"></script>
<script defer src="/assets/s60-facts.js?v=2"></script>
<style>.card .im .qr{{display:none}}@media (min-width:900px) and (pointer:fine){{.card .im .qr{{display:block}}}}</style>
</head>
<body>
{art.defs_svg()}
<a class="skip" href="#spill">↓</a>
{header(l, t, rel)}
<main>
{starter}
{kody_card(l)}<div class="motto"><p>{html.escape(t["motto"][0], quote=False)}</p><p>{html.escape(t["motto"][1], quote=False)}</p></div>
{today_strip(l)}
<section class="hero"><div class="wrap">
{hero_art(t, rel)}
<div class="in"><div>
<h1>{e(t["h1"])}</h1>
<p class="lead">{e(t["lead"])}</p>
</div><ul class="trust">{trust}</ul></div>
</div></section>
<section class="s" id="spill"><div class="wrap">
<p class="k">{e(t["k_games"])} · {e(t["count"].format(n=len(GAMES)))}</p>
<h2>{e(t["h_games"])}</h2>
<div class="filters" role="group" aria-label="{e(t["filt"])}" hidden>{filt}</div>
<h2>{e(t["fast_h"])}</h2>
<ul class="cards">{cards_fast}</ul>
<h2>{e(t["calm_h"])}</h2>
<ul class="cards">{cards_calm}</ul>
</div></section>
<section class="s about" id="om"><div class="wrap">
<p class="k">{e(t["k_about"])}</p>
<h2>{e(t["h_about"])}</h2>
{intro}
<div class="cols">{about}</div>
{other}
<p class="note">{e(t["hms"])}</p>
</div></section>
</main>
{footer(t)}
<script defer src="/assets/s60-guide.js?v=26"></script>
</body>
</html>
'''

NF = {"no": ("Fant ikke siden", "Siden finnes ikke (lenger). Kanskje du leter etter et av spillene?", "Til forsiden"),
      "en": ("Page not found", "This page doesn’t exist (any more). Maybe you’re looking for one of the games?", "Go to the home page"),
      "pl": ("Nie znaleziono strony", "Ta strona nie istnieje (już). Może szukasz którejś z gier?", "Na stronę główną")}

def page404():
    t = dict(T["no"], _l="no")
    blocks = "".join(f'<div class="box" lang="{HREFLANG[l]}"><h3>{FLAG[l]} {e(NF[l][0])}</h3><p>{e(NF[l][1])}</p><p class="play"><a class="p" href="/{PATH[l]}">{e(NF[l][2])} →</a></p></div>' for l in LANGS)
    links = "".join(f'<li><a href="{g["url"]["no"]}"{hl(g["url"]["no"])}>{e(g["name"]["no"])}</a></li>' for g in GAMES)
    return f'''<!DOCTYPE html>
<!-- Copyright (c) 2026 Stop60. Generated by src/build.py. Absolute paths: served for any missing URL. -->
<html lang="nb">
<head>
{head_common("no", t, "/", "404 – stop60.no", NF["no"][1], canonical=False)}<script>
/* 14.12.2026: send visitors who hit a broken link on to the right game (GitHub Pages has no server redirects). */
(function () {{
  var p = location.pathname || "/";
  for (var i = 0; i < 3; i++) {{ try {{ var d = decodeURIComponent(p); if (d === p) break; p = d; }} catch (e) {{ break; }} }}
  var quotes = /[\\s"'\\u201C\\u201D\\u201E\\u201F\\u2018\\u2019\\u00AB\\u00BB\\u2039\\u203A\\u00B4\\u0060]+$/;
  var clean = p.replace(/\\/+$/, "");
  var hadQuote = false, prev;
  do {{
    prev = clean;
    clean = clean.replace(quotes, "").replace(/\\/+$/, "");
    if (clean !== prev) hadQuote = true;
  }} while (clean !== prev);
  var lower = clean.toLowerCase();
  var dest = null;
  if (hadQuote && lower === "/dziki-w-warszawie") dest = "/dziki-w-warszawie/";
  else if (/^\\/games\\/grandmasgarden(?:\\/.*)?$/.test(lower)) dest = "/mormors-hage/en/";
  if (dest) location.replace(dest);
}})();
</script>
<script data-goatcounter="https://jtaczala-games.goatcounter.com/count" async src="/count.js"></script>
</head>
<body>
{header("no", t, "/")}
<main><section class="s nf"><div class="wrap">
<p class="k">404</p><h1 class="nfh">{e(NF["no"][0])} · {e(NF["en"][0])} · {e(NF["pl"][0])}</h1>
<div class="cols">{blocks}</div>
<ul class="nfl">{links}</ul>
</div></section></main>
{footer(t)}
<script defer src="/assets/contact.js?v=2"></script>
<script defer src="/assets/s60-guide.js?v=26"></script>
</body>
</html>
'''

def sitemap():
    """Indexable trailing-slash URLs only. lastmod is the last publish date of that URL.
    /robaki/en/ is a real English page (self-canonical). Tests, graj/play/spill and eddie-dice stay out."""
    def block(locs, paths, day):
        links = "".join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{BASE}{p}"/>' for h, p in paths)
        return "".join(f"<url><loc>{BASE}{p}</loc><lastmod>{day}</lastmod>{links}</url>\n" for p in locs)
    home = [("nb", ""), ("en", "en/"), ("pl", "pl/"), ("x-default", "")]
    def game(slug, day):
        return [("nb", f"{slug}/"), ("pl", f"{slug}/pl/"), ("en", f"{slug}/en/"), ("x-default", f"{slug}/")], day
    parts = [block(["", "en/", "pl/"], home, "2026-11-14")]
    for slug, day in (("hefau", "2026-11-14"), ("logikk", "2026-11-13"), ("ufobang", "2026-11-14"),
                      ("redning", "2026-11-12"), ("aspheris", "2026-11-12"), ("lavakule", "2026-11-13")):
        paths, day = game(slug, day)
        parts.append(block([f"{slug}/", f"{slug}/pl/", f"{slug}/en/"], paths, day))
    power = [("nb", "strom/"), ("pl", "prad/"), ("en", "power/"), ("x-default", "strom/")]
    parts.append(block(["strom/", "power/", "prad/"], power, "2026-10-26"))
    robaki = [("nb", "robaki/no/"), ("pl", "robaki/"), ("en", "robaki/en/"), ("x-default", "robaki/")]
    # Odyniec atakuje (Polish-only), officially launched 2026-12-14. Its tile is only on the Polish home page (pl/index.html).
    parts.append('<url><loc>{0}dziki-w-warszawie/</loc><lastmod>2026-12-14</lastmod><xhtml:link rel="alternate" hreflang="pl" href="{0}dziki-w-warszawie/"/><xhtml:link rel="alternate" hreflang="x-default" href="{0}dziki-w-warszawie/"/></url>\n'.format(BASE))
    parts.append(block(["robaki/", "robaki/en/", "robaki/no/"], robaki, "2026-12-27"))
    for slug in ("aximore", "stjernestorm"):
        paths, day = game(slug, "2026-11-12")
        parts.append(block([f"{slug}/", f"{slug}/pl/", f"{slug}/en/"], paths, day))
    hubs = [("nb", "hjernetrim/"), ("pl", "pl/gry-logiczne/"), ("en", "en/brain-games/"), ("x-default", "hjernetrim/")]
    parts.append(block(["hjernetrim/", "pl/gry-logiczne/", "en/brain-games/"], hubs, "2026-11-14"))
    free = [("nb", "gratis-spill/"), ("en", "en/free-browser-games/"), ("pl", "pl/gry-za-darmo/"), ("x-default", "gratis-spill/")]
    parts.append(block(["gratis-spill/", "en/free-browser-games/", "pl/gry-za-darmo/"], free, "2026-11-14"))
    daily = [("nb", "daglig-hjernetrim/"), ("en", "en/daily-logic-puzzle/"), ("pl", "pl/codzienna-lamiglowka/"), ("x-default", "daglig-hjernetrim/")]
    parts.append(block(["daglig-hjernetrim/", "en/daily-logic-puzzle/", "pl/codzienna-lamiglowka/"], daily, "2026-11-14"))
    quick = [("nb", "korte-spill/"), ("en", "en/quick-games/"), ("pl", "pl/szybkie-gry/"), ("x-default", "korte-spill/")]
    parts.append(block(["korte-spill/", "en/quick-games/", "pl/szybkie-gry/"], quick, "2026-11-14"))
    body = "".join(parts)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{body}</urlset>\n'

if __name__ == "__main__":
    for l in LANGS:
        d = os.path.join(OUT, PATH[l]); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w").write(page(l))
    open(os.path.join(OUT, "404.html"), "w").write(page404())
    open(os.path.join(OUT, "sitemap.xml"), "w").write(sitemap())
    print("built", OUT)
