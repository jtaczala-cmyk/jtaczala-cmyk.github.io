#!/usr/bin/env python3
"""Generate stop60.no game info pages, language hubs, and privacy/about pages."""
from __future__ import annotations

import html
import json
import os

BASE = "https://stop60.no"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
e = html.escape

LANGS = ("no", "en", "pl")
HREFLANG = {"no": "nb", "en": "en", "pl": "pl"}
LOCALE = {"no": "nb_NO", "en": "en_GB", "pl": "pl_PL"}
HOME = {"no": "/", "en": "/en/", "pl": "/pl/"}
PRIV = {"no": "/personvern/", "en": "/en/privacy/", "pl": "/pl/prywatnosc/"}
HUB = {"no": "/spill/", "en": "/en/games/", "pl": "/pl/gry/"}

UI = {
    "no": {
        "play": "Start",
        "how": "Slik spiller du",
        "pc": "På PC",
        "mobile": "På mobil",
        "more": "Flere spill",
        "about": "Om spillet",
        "home": "Til forsiden",
        "privacy": "Personvern og om stop60.no",
        "hub_h": "Spill på stop60.no",
        "hub_p": "Korte gratis spill rett i nettleseren. Velg et spill og trykk Start.",
        "info": "Om spillet",
        "langs": "Språk",
    },
    "en": {
        "play": "Start",
        "how": "How to play",
        "pc": "On a computer",
        "mobile": "On a phone",
        "more": "More games",
        "about": "About the game",
        "home": "Home",
        "privacy": "Privacy and about stop60.no",
        "hub_h": "Games on stop60.no",
        "hub_p": "Quick free games right in your browser. Pick a game and tap Start.",
        "info": "Game details",
        "langs": "Languages",
    },
    "pl": {
        "play": "Start",
        "how": "Jak grać",
        "pc": "Na komputerze",
        "mobile": "Na telefonie",
        "more": "Więcej gier",
        "about": "O grze",
        "home": "Strona główna",
        "privacy": "Prywatność i o stop60.no",
        "hub_h": "Gry na stop60.no",
        "hub_p": "Krótkie darmowe gry od razu w przeglądarce. Wybierz grę i stuknij Start.",
        "info": "O grze",
        "langs": "Języki",
    },
}

# Ten public flagship games. Play URLs stay on the existing live game addresses.
GAMES = [
    {
        "id": "logikk",
        "slug": {"no": "ren-logikk", "en": "pure-logic", "pl": "czysta-logika"},
        "play": {"no": "/logikk/", "en": "/logikk/en/", "pl": "/logikk/pl/"},
        "name": {"no": "Ren logikk", "en": "Pure Logic", "pl": "Czysta logika"},
        "img": "/assets/logikk-tile-no-800.webp?v=5",
        "og": {"no": "/logikk/og-no.jpg", "en": "/logikk/og-en.jpg", "pl": "/logikk/og-pl.jpg"},
        "genre": "Puzzle",
        "title": {
            "no": "Ren logikk – daglig tallgåte på stop60.no",
            "en": "Pure Logic – daily number puzzle on stop60.no",
            "pl": "Czysta logika – codzienna łamigłówka na stop60.no",
        },
        "desc": {
            "no": "Fyll inn tallene 1–9 uten gjentak i rad, kolonne eller boks. Daglig brett, tre nivåer, ingen reklame og ingen konto.",
            "en": "Fill in 1–9 with no repeats in a row, column or box. Daily board, three levels, no ads and no account.",
            "pl": "Wpisz cyfry 1–9 bez powtórzeń w rzędzie, kolumnie ani kwadracie. Codzienna plansza, trzy poziomy, bez reklam i konta.",
        },
        "lead": {
            "no": "Ren logikk er den daglige tallgåten på stop60.no. Samme brett for alle, så du kan dele emoji-resultatet uten å røpe løsningen.",
            "en": "Pure Logic is the daily number puzzle on stop60.no. Everyone gets the same board, so you can share an emoji result without spoiling the answer.",
            "pl": "Czysta logika to codzienna łamigłówka na stop60.no. Wszyscy dostają tę samą planszę, więc możesz wysłać wynik w emoji bez zdradzania rozwiązania.",
        },
        "how": {
            "no": "Fyll inn sifrene 1–9 slik at ingen gjentas i en rad, kolonne eller 3×3-boks. Du kan bruke notater, hint og tre nivåer. Dagens brett er likt for alle.",
            "en": "Fill in the digits 1–9 so none repeats in a row, column or 3×3 box. Notes, hints and three levels are there if you want them. Today’s board is the same for everyone.",
            "pl": "Wpisz cyfry 1–9 tak, żeby żadna nie powtarzała się w rzędzie, kolumnie ani kwadracie 3×3. Są notatki, podpowiedzi i trzy poziomy. Dzisiejsza plansza jest taka sama dla wszystkich.",
        },
        "pc": {
            "no": "Klikk en rute og skriv tallet, eller bruk talltastene. Piltaster flytter markøren.",
            "en": "Click a cell and type the number, or use the number keys. Arrow keys move the cursor.",
            "pl": "Kliknij pole i wpisz cyfrę albo użyj klawiszy numerycznych. Strzałki przesuwają zaznaczenie.",
        },
        "mobile": {
            "no": "Trykk en rute og velg tall på skjermen. Hold telefonen på høykant eller liggende.",
            "en": "Tap a cell and pick a number on the screen. Hold the phone upright or sideways.",
            "pl": "Stuknij pole i wybierz cyfrę na ekranie. Telefon możesz trzymać pionowo albo poziomo.",
        },
    },
    {
        "id": "lavakule",
        "slug": {"no": "lavakule", "en": "lava-ball", "pl": "lawowa-kula"},
        "play": {"no": "/lavakule/", "en": "/lavakule/en/", "pl": "/lavakule/pl/"},
        "name": {"no": "Lavakule", "en": "Lava Marble", "pl": "Lawowa kulka"},
        "img": "/lavakule/card.jpg?v=5",
        "og": {"no": "/lavakule/og-no.jpg", "en": "/lavakule/og-en.jpg", "pl": "/lavakule/og-pl.jpg"},
        "genre": "Arcade",
        "title": {
            "no": "Lavakule – rull over lavaen på stop60.no",
            "en": "Lava Marble – roll over the lava on stop60.no",
            "pl": "Lawowa kulka – tocz się nad lawą na stop60.no",
        },
        "desc": {
            "no": "Vipp mobilen og styr glasskulen langs en smal bane over lava. Dagens løp, mynter og ingen reklame.",
            "en": "Tilt your phone and steer a glass marble along a narrow track over lava. Daily run, coins, no ads.",
            "pl": "Przechyl telefon i prowadź szklaną kulkę wąskim torem nad lawą. Codzienny bieg, monety, bez reklam.",
        },
        "lead": {
            "no": "Lavakule er det daglige løpet på stop60.no. Hold farten, ta myntene og ikke la lavaen ta deg igjen.",
            "en": "Lava Marble is the daily run on stop60.no. Keep moving, grab the coins and stay ahead of the lava.",
            "pl": "Lawowa kulka to codzienny bieg na stop60.no. Nie zwalniaj, zbieraj monety i nie daj się dogonić lawie.",
        },
        "how": {
            "no": "Kulen ruller langs en smal bane. Unngå hindringer, samle mynter og hold deg foran lavaen som stiger bak deg. Dagens løype er lik for alle.",
            "en": "The marble rolls along a narrow track. Dodge obstacles, collect coins and stay ahead of the lava rising behind you. Today’s course is the same for everyone.",
            "pl": "Kulka toczy się wąskim torem. Omijaj przeszkody, zbieraj monety i trzymaj się przed lawą, która rośnie z tyłu. Dzisiejsza trasa jest taka sama dla wszystkich.",
        },
        "pc": {
            "no": "Bruk piltaster eller A/D, eller knappene på skjermen.",
            "en": "Use the arrow keys or A/D, or the on-screen buttons.",
            "pl": "Użyj strzałek albo A/D, albo przycisków na ekranie.",
        },
        "mobile": {
            "no": "Vipp telefonen for å styre, eller bruk knappene på skjermen.",
            "en": "Tilt the phone to steer, or use the on-screen buttons.",
            "pl": "Przechylaj telefon, żeby skręcać, albo użyj przycisków na ekranie.",
        },
    },
    {
        "id": "hefau",
        "slug": {"no": "hefau", "en": "hefau", "pl": "hefau"},
        "play": {"no": "/hefau/", "en": "/hefau/en/", "pl": "/hefau/pl/"},
        "name": {"no": "Hefau", "en": "Hefau", "pl": "Hefau"},
        "img": "/assets/games/hefau-cobra.webp?v=5",
        "og": {"no": "/hefau/og-no.jpg", "en": "/hefau/og-en.jpg", "pl": "/hefau/og-pl.jpg"},
        "genre": "Board",
        "title": {
            "no": "Hefau – brettspill med gullkobra på stop60.no",
            "en": "Hefau – golden cobra board game on stop60.no",
            "pl": "Hefau – planszówka ze złotą kobrą na stop60.no",
        },
        "desc": {
            "no": "Før tre løver langs en kveilet gullkobra helt til hodet. Mot datamaskinen, to på én telefon eller online.",
            "en": "Race three lions along a coiled golden cobra to its head. Vs the computer, two on one phone, or online.",
            "pl": "Poprowadź trzy lwy po zwiniętej złotej kobrze aż do głowy. Z komputerem, we dwoje na telefonie albo online.",
        },
        "lead": {
            "no": "Hefau er brettspillet på stop60.no, inspirert av oldtidens Egypt. Tre løver, én gullkobra og et kappløp mot hodet.",
            "en": "Hefau is the board game on stop60.no, inspired by ancient Egypt. Three lions, one golden cobra, and a race to the head.",
            "pl": "Hefau to gra planszowa na stop60.no, inspirowana starożytnym Egiptem. Trzy lwy, jedna złota kobra i wyścig do głowy.",
        },
        "how": {
            "no": "Kast og flytt løvene langs kobraen. Første spiller som får alle tre løvene fram til hodet, vinner. Du kan spille mot datamaskinen, to på samme telefon eller online.",
            "en": "Roll and move the lions along the cobra. The first player to bring all three lions to the head wins. Play the computer, two people on one phone, or online.",
            "pl": "Rzucaj i przesuwaj lwy wzdłuż kobry. Wygrywa osoba, która pierwsza doprowadzi wszystkie trzy lwy do głowy. Możesz grać z komputerem, we dwoje na jednym telefonie albo online.",
        },
        "pc": {
            "no": "Klikk terningen og deretter løven du vil flytte.",
            "en": "Click the die, then the lion you want to move.",
            "pl": "Kliknij kostkę, a potem lwa, którego chcesz przesunąć.",
        },
        "mobile": {
            "no": "Trykk terningen og løven. To spillere kan bytte tur på samme telefon.",
            "en": "Tap the die and the lion. Two players can take turns on the same phone.",
            "pl": "Stuknij kostkę i lwa. Dwie osoby mogą grać na zmianę na jednym telefonie.",
        },
    },
    {
        "id": "stjernestorm",
        "slug": {"no": "stjernestorm", "en": "star-storm", "pl": "gwiezdna-burza"},
        "play": {"no": "/stjernestorm/", "en": "/stjernestorm/en/", "pl": "/stjernestorm/pl/"},
        "name": {"no": "Stjernestorm", "en": "Star Storm", "pl": "Gwiezdna burza"},
        "img": "/stjernestorm/card.jpg?v=5",
        "og": {"no": "/stjernestorm/og.jpg", "en": "/stjernestorm/og.jpg", "pl": "/stjernestorm/og.jpg"},
        "genre": "Action",
        "title": {
            "no": "Stjernestorm – romskyting på stop60.no",
            "en": "Star Storm – space shooter on stop60.no",
            "pl": "Gwiezdna burza – kosmiczna strzelanka na stop60.no",
        },
        "desc": {
            "no": "Skipet skyter selv. Du dukker unna, tar kuler og mynter og møter en sjef hver femte etappe.",
            "en": "Your ship fires on its own. Dodge, grab orbs and coins, and face a boss every fifth stage.",
            "pl": "Statek strzela sam. Unikasz, zbierasz kule i monety, a co piąty etap czeka boss.",
        },
        "lead": {
            "no": "Stjernestorm er den raske romrunden på stop60.no. Én finger, ingen pauser, og en utfordringslenke når runden er over.",
            "en": "Star Storm is the quick space round on stop60.no. One finger, no breaks, and a challenge link when the round ends.",
            "pl": "Gwiezdna burza to szybka runda w kosmosie na stop60.no. Jeden palec, bez przerw i link z wyzwaniem po rundzie.",
        },
        "how": {
            "no": "Skipet skyter av seg selv. Styr unna røde fiender, ta kraftkuler og mynter, og slå sjefen hver femte etappe.",
            "en": "The ship fires by itself. Steer away from red enemies, grab power orbs and coins, and beat the boss every fifth stage.",
            "pl": "Statek strzela sam. Omijaj czerwonych wrogów, zbieraj kule mocy i monety, a co piąty etap pokonaj bossa.",
        },
        "pc": {
            "no": "Dra med musa, eller bruk piltastene.",
            "en": "Drag with the mouse, or use the arrow keys.",
            "pl": "Przeciągaj myszą albo użyj strzałek.",
        },
        "mobile": {
            "no": "Dra fingeren der skipet skal fly.",
            "en": "Drag your finger where the ship should fly.",
            "pl": "Przeciągnij palcem tam, gdzie ma lecieć statek.",
        },
    },
    {
        "id": "echo",
        "slug": {"no": "echo", "en": "echo", "pl": "echo"},
        "play": {"no": "/echo/", "en": "/echo/en/", "pl": "/echo/pl/"},
        "name": {"no": "Echo", "en": "Echo", "pl": "Echo"},
        "img": "/echo/card.jpg?v=5",
        "og": {"no": "/echo/og-no.jpg", "en": "/echo/og-en.jpg", "pl": "/echo/og-pl.jpg"},
        "genre": "Puzzle",
        "title": {
            "no": "Echo – daglig fargesekvens på stop60.no",
            "en": "Echo – daily colour sequence on stop60.no",
            "pl": "Echo – codzienna sekwencja kolorów na stop60.no",
        },
        "desc": {
            "no": "Gjett den hemmelige rekken av fem farger. Seks forsøk, samme oppgave for alle, pluss en 60-sekunders runde.",
            "en": "Guess the secret row of five colours. Six tries, the same puzzle for everyone, plus a 60-second round.",
            "pl": "Odgadnij tajny rząd pięciu kolorów. Sześć prób, ta sama zagadka dla wszystkich i runda na 60 sekund.",
        },
        "lead": {
            "no": "Echo er den daglige fargegåten på stop60.no. Grønt merke er rett plass, gult betyr at fargen finnes et annet sted.",
            "en": "Echo is the daily colour puzzle on stop60.no. A green mark is the right place; yellow means the colour is elsewhere.",
            "pl": "Echo to codzienna zagadka kolorystyczna na stop60.no. Zielony znaczek to dobre miejsce, żółty znaczy, że kolor jest gdzie indziej.",
        },
        "how": {
            "no": "Gjett fem farger på seks forsøk. Etter hvert forsøk får du merker. Det finnes også en 60-sekunders runde der du gjentar fargene.",
            "en": "Guess five colours in six tries. Marks appear after each guess. There is also a 60-second round where you repeat the colours.",
            "pl": "Odgadnij pięć kolorów w sześciu próbach. Po każdej próbie dostajesz znaczki. Jest też runda na 60 sekund, w której powtarzasz kolory.",
        },
        "pc": {
            "no": "Klikk fargene og send inn rekken. I 60-sekundersrunden klikker du fargene i riktig rekkefølge.",
            "en": "Click the colours and submit the row. In the 60-second round, click the colours in order.",
            "pl": "Klikaj kolory i zatwierdź rząd. W rundzie na 60 sekund klikasz kolory w odpowiedniej kolejności.",
        },
        "mobile": {
            "no": "Trykk fargene på skjermen. Samme regler på telefon og nettbrett.",
            "en": "Tap the colours on the screen. The same rules apply on a phone or tablet.",
            "pl": "Stukaj kolory na ekranie. Te same zasady na telefonie i tablecie.",
        },
    },
    {
        "id": "ufobang",
        "slug": {"no": "ufobang", "en": "ufobang", "pl": "ufobang"},
        "play": {"no": "/ufobang/", "en": "/ufobang/en/", "pl": "/ufobang/pl/"},
        "name": {"no": "Ufobang", "en": "Ufobang", "pl": "Ufobang"},
        "img": "/assets/games/ufobang-card.webp?v=5",
        "og": {"no": "/ufobang/og-no.jpg", "en": "/ufobang/og-en.jpg", "pl": "/ufobang/og-pl.jpg"},
        "genre": "Action",
        "title": {
            "no": "Ufobang – kort romskyting på stop60.no",
            "en": "Ufobang – short space shooter on stop60.no",
            "pl": "Ufobang – krótka strzelanka kosmiczna na stop60.no",
        },
        "desc": {
            "no": "Én laserkanon mot mange romvesener. Korte runder, bonusjakt på Rødmantaen, ingen reklame.",
            "en": "One laser cannon against a sky full of aliens. Short rounds, a Red Manta bonus hunt, no ads.",
            "pl": "Jedno działo laserowe przeciw chmarze kosmitów. Krótkie rundy, bonus za Czerwoną Mantę, bez reklam.",
        },
        "lead": {
            "no": "Ufobang er den korte arkaderunden på stop60.no. Skyt, dukk unna og jag bonuspoeng.",
            "en": "Ufobang is the short arcade round on stop60.no. Blast, dodge and chase the bonus.",
            "pl": "Ufobang to krótka runda zręcznościowa na stop60.no. Strzelaj, unikaj i poluj na bonus.",
        },
        "how": {
            "no": "Styr kanonen, skyt romvesenene og hold deg unna skuddene deres. Rødmantaen gir bonuspoeng.",
            "en": "Steer the cannon, shoot the aliens and stay clear of their fire. The Red Manta gives bonus points.",
            "pl": "Steruj działem, zestrzeliwuj kosmitów i unikaj ich strzałów. Czerwona Manta daje punkty bonusowe.",
        },
        "pc": {
            "no": "Flytt med musa eller piltaster, og skyt med klikk eller mellomrom.",
            "en": "Move with the mouse or arrow keys, and fire with a click or the space bar.",
            "pl": "Ruszaj myszą albo strzałkami, strzelaj kliknięciem albo spacją.",
        },
        "mobile": {
            "no": "Én finger styrer og skyter. Korte runder, lett å ta opp igjen.",
            "en": "One finger steers and fires. Short rounds, easy to pick up again.",
            "pl": "Jeden palec steruje i strzela. Krótkie rundy, łatwo wrócić do gry.",
        },
    },
    {
        "id": "aximore",
        "slug": {"no": "aximore", "en": "aximore", "pl": "aximore"},
        "play": {"no": "/aximore/", "en": "/aximore/en/", "pl": "/aximore/pl/"},
        "name": {"no": "Aximore", "en": "Aximore", "pl": "Aximore"},
        "img": "/aximore/card.jpg?v=5",
        "og": {"no": "/aximore/og.jpg", "en": "/aximore/og.jpg", "pl": "/aximore/og.jpg"},
        "genre": "Puzzle",
        "title": {
            "no": "Aximore – logisk irrgang på stop60.no",
            "en": "Aximore – logic maze on stop60.no",
            "pl": "Aximore – logiczny labirynt na stop60.no",
        },
        "desc": {
            "no": "Axi sklir til den treffer en vegg. Finn portalen gjennom sju verdener med ringer, nøkler og piler.",
            "en": "Axi slides until it hits a wall. Find the portal through seven worlds of rings, keys and arrows.",
            "pl": "Axi sunie, aż uderzy w ścianę. Znajdź portal przez siedem światów z pierścieniami, kluczami i strzałkami.",
        },
        "lead": {
            "no": "Aximore er den rolige logikklabyrinten på stop60.no. Planlegg banen, angre når du vil og jakt på tre stjerner.",
            "en": "Aximore is the calm logic maze on stop60.no. Plan the route, undo any time and chase three stars.",
            "pl": "Aximore to spokojny logiczny labirynt na stop60.no. Zaplanuj trasę, cofaj ruchy i zbieraj trzy gwiazdki.",
        },
        "how": {
            "no": "Axi sklir i den retningen du velger, helt til en vegg stopper den. Bruk ringer, brytere, nøkler og piler for å nå portalen.",
            "en": "Axi slides in the direction you choose until a wall stops it. Use rings, switches, keys and arrows to reach the portal.",
            "pl": "Axi sunie w wybraną stronę, aż zatrzyma go ściana. Używaj pierścieni, przełączników, kluczy i strzałek, żeby dotrzeć do portalu.",
        },
        "pc": {
            "no": "Dra med musa eller bruk piltastene. Angre med knappen på skjermen.",
            "en": "Drag with the mouse or use the arrow keys. Undo with the on-screen button.",
            "pl": "Przeciągaj myszą albo użyj strzałek. Cofnij ruch przyciskiem na ekranie.",
        },
        "mobile": {
            "no": "Sveip i den retningen Axi skal skli.",
            "en": "Swipe in the direction Axi should slide.",
            "pl": "Przesuń palcem w stronę, w którą Axi ma sunąć.",
        },
    },
    {
        "id": "aspheris",
        "slug": {"no": "aspheris", "en": "aspheris", "pl": "aspheris"},
        "play": {"no": "/aspheris/", "en": "/aspheris/en/", "pl": "/aspheris/pl/"},
        "name": {"no": "Aspheris", "en": "Aspheris", "pl": "Aspheris"},
        "img": "/aspheris/card.jpg?v=5",
        "og": {"no": "/aspheris/og-no.jpg", "en": "/aspheris/og-en.jpg", "pl": "/aspheris/og-pl.jpg"},
        "genre": "Action",
        "title": {
            "no": "Aspheris – styr energikulen på stop60.no",
            "en": "Aspheris – steer the energy orb on stop60.no",
            "pl": "Aspheris – prowadź kulę energii na stop60.no",
        },
        "desc": {
            "no": "Vipp mobilen og styr Lumen gjennom kosmiske verdener. Samle hjertefragmenter og nå portalen.",
            "en": "Tilt your phone and steer Lumen through cosmic worlds. Collect Heart fragments and reach the portal.",
            "pl": "Przechyl telefon i prowadź Lumena przez kosmiczne światy. Zbieraj fragmenty Serca i dotrzyj do portalu.",
        },
        "lead": {
            "no": "Aspheris er reisen med energikulen på stop60.no. Fargerike verdener, en historie å følge og en portal til slutt.",
            "en": "Aspheris is the energy-orb journey on stop60.no. Colourful worlds, a story to follow, and a portal at the end.",
            "pl": "Aspheris to podróż z kulą energii na stop60.no. Kolorowe światy, fabuła w tle i portal na końcu.",
        },
        "how": {
            "no": "Styr Lumen mellom lysende fragmenter. Samle hjertefragmenter, unngå Driften og fly gjennom portalen i det sorte hullet.",
            "en": "Steer Lumen between glowing fragments. Collect Heart fragments, escape the Drift and fly through the black-hole portal.",
            "pl": "Prowadź Lumena między świecącymi fragmentami. Zbieraj fragmenty Serca, uciekaj przed Driftem i przeleć przez portal czarnej dziury.",
        },
        "pc": {
            "no": "Bruk piltaster eller WASD, eller dra med musa.",
            "en": "Use the arrow keys or WASD, or drag with the mouse.",
            "pl": "Użyj strzałek albo WASD, albo przeciągaj myszą.",
        },
        "mobile": {
            "no": "Vipp telefonen, eller dra fingeren der kulen skal fly.",
            "en": "Tilt the phone, or drag your finger where the orb should fly.",
            "pl": "Przechylaj telefon albo przeciągnij palcem tam, gdzie ma lecieć kula.",
        },
    },
    {
        "id": "robaki",
        "slug": {"no": "sneaky-bugs", "en": "sneaky-bugs", "pl": "sneaky-bugs"},
        "play": {"no": "/robaki/no/", "en": "/robaki/en/", "pl": "/robaki/"},
        "name": {"no": "Sneaky Bugs", "en": "Sneaky Bugs", "pl": "Sneaky Bugs"},
        "img": "/assets/games/hero-bug.webp?v=5",
        "og": {"no": "/robaki/intro.jpg", "en": "/robaki/intro.jpg", "pl": "/robaki/intro.jpg"},
        "genre": "Arcade",
        "langs_note": {"no": "norsk, engelsk, polsk", "en": "Norwegian, English, Polish", "pl": "norweski, angielski, polski"},
        "title": {
            "no": "Sneaky Bugs – 60 sekunders arkade på stop60.no",
            "en": "Sneaky Bugs – 60-second arcade on stop60.no",
            "pl": "Sneaky Bugs – zręcznościówka na 60 sekund na stop60.no",
        },
        "desc": {
            "no": "Kjør lastebilen over et nattlig truck-anlegg og knus svarte kryp. 60 sekunder, spillet finnes på norsk, engelsk og polsk.",
            "en": "Drive a truck across a night-time truck park and squash black bugs. 60 seconds, Norwegian, English and Polish.",
            "pl": "Jedź ciężarówką po nocnym parkingu i rozgniataj czarne robaki. 60 sekund, gra jest po norwesku, angielsku i polsku.",
        },
        "lead": {
            "no": "Sneaky Bugs er 60-sekundersrunden på stop60.no. Spillet har norsk, engelsk og polsk tekst.",
            "en": "Sneaky Bugs is the 60-second round on stop60.no. The game text is Norwegian, English and Polish.",
            "pl": "Sneaky Bugs to runda na 60 sekund na stop60.no. Gra ma teksty po norwesku, angielsku i polsku.",
        },
        "how": {
            "no": "Hold fingeren der lastebilen skal kjøre. Kjør over så mange svarte kryp du kan, og unngå giften. Runden starter på 60 sekunder.",
            "en": "Hold where the truck should drive. Squash as many black bugs as you can and dodge their venom. The round starts at 60 seconds.",
            "pl": "Przytrzymaj palec tam, dokąd ma jechać ciężarówka. Rozjedź jak najwięcej czarnych robaków i unikaj jadu. Runda zaczyna się od 60 sekund.",
        },
        "pc": {
            "no": "Hold museknappen der lastebilen skal kjøre.",
            "en": "Hold the mouse button where the truck should drive.",
            "pl": "Przytrzymaj przycisk myszy tam, dokąd ma jechać ciężarówka.",
        },
        "mobile": {
            "no": "Hold fingeren på skjermen og styr lastebilen dit.",
            "en": "Hold a finger on the screen and steer the truck there.",
            "pl": "Przytrzymaj palec na ekranie i kieruj tam ciężarówkę.",
        },
    },
    {
        "id": "nostekurv",
        "slug": {"no": "nostekurv", "en": "kitty-yarn", "pl": "motki-kotki"},
        "play": {"no": "/nostekurv/", "en": "/nostekurv/en/", "pl": "/nostekurv/pl/"},
        "name": {"no": "Nøstekurv", "en": "Kitty Yarn", "pl": "Motki kotki"},
        "img": "/nostekurv/card.jpg?v=6",
        "og": {"no": "/nostekurv/og-no.jpg", "en": "/nostekurv/og-en.jpg", "pl": "/nostekurv/og-pl.jpg"},
        "genre": "Puzzle",
        "title": {
            "no": "Nøstekurv – slipp nøster i kurven på stop60.no",
            "en": "Kitty Yarn – drop yarn in the basket on stop60.no",
            "pl": "Motki kotki – wrzucaj kłębki do koszyka na stop60.no",
        },
        "desc": {
            "no": "Hjelp katten Magic å slippe nøster i mormors kurv. To like ting blir én større. Dagens kurv er lik for alle.",
            "en": "Help Magic the cat drop yarn into grandma’s basket. Two matching things become one bigger thing. Today’s basket is the same for everyone.",
            "pl": "Pomóż kotu Magic wrzucać kłębki do koszyka babci. Dwie takie same rzeczy łączą się w większą. Dzisiejszy koszyk jest taki sam dla wszystkich.",
        },
        "lead": {
            "no": "Nøstekurv er det koselige kurvspillet på stop60.no, med katten Magic og mormor.",
            "en": "Kitty Yarn is the cozy basket game on stop60.no, with Magic the cat and grandma.",
            "pl": "Motki kotki to przytulna gra z koszykiem na stop60.no, z kotem Magikiem i babcią.",
        },
        "how": {
            "no": "Slipp nøster i kurven. Når to like ting treffer hverandre, blir de til én større – helt til lappeteppet. Dagens kurv har 40 kast.",
            "en": "Drop yarn into the basket. When two matching things meet, they become one bigger thing – all the way to the patchwork quilt. Today’s basket has 40 throws.",
            "pl": "Wrzucaj kłębki do koszyka. Gdy dwie takie same rzeczy się spotkają, łączą się w większą – aż do patchworkowej narzuty. Dzisiejszy koszyk ma 40 rzutów.",
        },
        "pc": {
            "no": "Sikt med musa og klikk for å slippe.",
            "en": "Aim with the mouse and click to drop.",
            "pl": "Celuj myszą i kliknij, żeby upuścić.",
        },
        "mobile": {
            "no": "Dra for å sikte og slipp for å kaste.",
            "en": "Drag to aim and release to drop.",
            "pl": "Przeciągnij, żeby wycelować, i puść, żeby rzucić.",
        },
    },
]


def page_path(game, lang):
    return f"{HUB[lang]}{game['slug'][lang]}/"


def abs_url(path):
    return BASE + path


def write(path, text):
    full = os.path.join(ROOT, path.lstrip("/"))
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text)


def lang_nav(lang, urls):
    items = []
    for other in LANGS:
        cur = ' aria-current="page"' if other == lang else ""
        items.append(
            f'<li><a href="{urls[other]}" hreflang="{HREFLANG[other]}" lang="{HREFLANG[other]}"{cur}>{other.upper()}</a></li>'
        )
    return '<nav aria-label="Language"><ul class="lang">' + "".join(items) + "</ul></nav>"


def head(lang, title, desc, canonical, alts, og_image):
    alt = "".join(
        f'<link rel="alternate" hreflang="{HREFLANG[x]}" href="{abs_url(alts[x])}"/>' for x in LANGS
    )
    alt += f'<link rel="alternate" hreflang="x-default" href="{abs_url(alts["no"])}"/>'
    locales = "".join(
        f'<meta property="og:locale:alternate" content="{LOCALE[x]}"/>' for x in LANGS if x != lang
    )
    return f"""<!DOCTYPE html>
<html lang="{HREFLANG[lang]}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}"/>
<meta name="theme-color" content="#12110f"/>
<link rel="canonical" href="{abs_url(canonical)}"/>
{alt}
<link rel="icon" href="/favicon.ico" sizes="48x48"/>
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=3"/>
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=3"/>
<link rel="stylesheet" href="/assets/game-page.css?v=3"/>
<link rel="stylesheet" href="/assets/s60-start.css?v=4"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="stop60.no"/>
<meta property="og:title" content="{e(title)}"/>
<meta property="og:description" content="{e(desc)}"/>
<meta property="og:url" content="{abs_url(canonical)}"/>
<meta property="og:locale" content="{LOCALE[lang]}"/>
{locales}
<meta property="og:image" content="{abs_url(og_image)}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="{e(title)}"/>
<meta name="twitter:description" content="{e(desc)}"/>
<meta name="twitter:image" content="{abs_url(og_image)}"/>
"""


def header(lang, urls):
    return (
        f'<header class="top"><div class="wrap">'
        f'<a class="brand" href="{HOME[lang]}"><img src="/assets/logo-round.svg" alt="" width="40" height="40"/>'
        f"<span>stop60.no</span></a>{lang_nav(lang, urls)}</div></header>"
    )


def jsonld_game(game, lang):
    data = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "VideoGame",
                "name": game["name"][lang],
                "url": abs_url(game["play"][lang]),
                "description": game["desc"][lang],
                "inLanguage": HREFLANG[lang],
                "genre": game["genre"],
                "gamePlatform": "Web browser",
                "operatingSystem": "Any",
                "applicationCategory": "GameApplication",
                "isAccessibleForFree": True,
                "image": abs_url(game["og"][lang]),
                "publisher": {"@type": "Organization", "name": "stop60.no", "url": BASE + "/"},
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "NOK"},
            },
            {
                "@type": "WebApplication",
                "name": game["name"][lang],
                "url": abs_url(page_path(game, lang)),
                "applicationCategory": "GameApplication",
                "operatingSystem": "Any",
                "browserRequirements": "Requires JavaScript",
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "NOK"},
            },
        ],
    }
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "</script>"


def neighbors(game, lang):
    i = GAMES.index(game)
    prev_g = GAMES[(i - 1) % len(GAMES)]
    next_g = GAMES[(i + 1) % len(GAMES)]
    ui = UI[lang]
    return (
        f'<h2>{e(ui["more"])}</h2><ul class="near">'
        f'<li><a href="{page_path(prev_g, lang)}">{e(prev_g["name"][lang])}<small>{e(ui["info"])}</small></a></li>'
        f'<li><a href="{page_path(next_g, lang)}">{e(next_g["name"][lang])}<small>{e(ui["info"])}</small></a></li>'
        f"</ul>"
    )


def game_page(game, lang):
    ui = UI[lang]
    urls = {x: page_path(game, x) for x in LANGS}
    canonical = urls[lang]
    badge = ""
    if game.get("langs_note"):
        badge = f'<p class="note">{e(ui["langs"])}: {e(game["langs_note"][lang])}</p>'
    body = f"""{head(lang, game["title"][lang], game["desc"][lang], canonical, urls, game["og"][lang])}
{jsonld_game(game, lang)}
</head>
<body>
{header(lang, urls)}
<main><div class="wrap">
<p class="k">stop60.no</p>
<h1>{e(game["name"][lang])}</h1>
<p class="lead">{e(game["lead"][lang])}</p>
{badge}
<p><a class="play s60-start" href="{game["play"][lang]}" aria-label="Start: {e(game["name"][lang])}">{e(ui["play"])}</a></p>
<figure class="shot"><img src="{game["img"]}" alt="{e(game["name"][lang])}" width="800" height="420"/></figure>
<h2>{e(ui["how"])}</h2>
<p>{e(game["how"][lang])}</p>
<h2>{e(ui["pc"])}</h2>
<p>{e(game["pc"][lang])}</p>
<h2>{e(ui["mobile"])}</h2>
<p>{e(game["mobile"][lang])}</p>
{neighbors(game, lang)}
<p class="note"><a href="{HUB[lang]}">{e(ui["hub_h"])}</a> · <a href="{PRIV[lang]}">{e(ui["privacy"])}</a></p>
</div></main>
<footer><div class="wrap">© 2026 stop60.no · <a href="{HOME[lang]}">{e(ui["home"])}</a></div></footer>
<script src="/assets/s60-start.js?v=4" defer></script>
</body>
</html>
"""
    write(canonical + "index.html", body)


def hub_page(lang):
    ui = UI[lang]
    urls = HUB
    title = {
        "no": "Spill på stop60.no – gratis i nettleseren",
        "en": "Games on stop60.no – free in your browser",
        "pl": "Gry na stop60.no – za darmo w przeglądarce",
    }[lang]
    desc = ui["hub_p"]
    items = "".join(
        f'<li><a href="{page_path(g, lang)}" aria-label="Start: {e(g["name"][lang])}"><span>{e(g["name"][lang])}</span><small>{e(ui["info"])}</small><span class="s60-start s60-start-sm" aria-hidden="true">Start</span></a></li>'
        for g in GAMES
    )
    html_page = f"""{head(lang, title, desc, HUB[lang], urls, "/assets/og-home-" + lang + ".jpg")}
</head>
<body>
{header(lang, urls)}
<main><div class="wrap">
<p class="k">stop60.no</p>
<h1>{e(ui["hub_h"])}</h1>
<p class="lead">{e(ui["hub_p"])}</p>
<ul class="hub">{items}</ul>
<p class="note"><a href="{PRIV[lang]}">{e(ui["privacy"])}</a></p>
</div></main>
<footer><div class="wrap">© 2026 stop60.no · <a href="{HOME[lang]}">{e(ui["home"])}</a></div></footer>
<script src="/assets/s60-start.js?v=4" defer></script>
</body>
</html>
"""
    write(HUB[lang] + "index.html", html_page)


PRIVACY = {
    "no": {
        "title": "Personvern og om stop60.no",
        "desc": "Om stop60.no og personvern: ingen cookies, ingen konto, anonym statistikk og lokale spilldata.",
        "h1": "Om stop60.no og personvern",
        "about_h": "Om stop60.no",
        "about": [
            "stop60.no er en liten samling gratis spill som du spiller rett i nettleseren, på norsk, engelsk og polsk. Spillene starter på sekunder, fungerer på mobil både på høykant og liggende, og trenger verken konto, nedlasting eller reklame.",
            "Begynn med dagens oppgave i Ren logikk, ta et løp i Lavakule, spill Hefau, eller prøv Stjernestorm og Echo. Nye spill og forbedringer kommer ofte.",
            "Alle spillene er helt gratis. Ingen reklame, ingen kjøp i spillet og ingen konto. Vil du ha et spill som app, velg «Legg til på Hjem-skjerm».",
        ],
        "priv_h": "Personvern",
        "priv": "Denne siden bruker ingen informasjonskapsler (cookies). Besøk telles anonymt med GoatCounter: bare samlet statistikk lagres. IP-adresse og nettleser holdes kun i serverens minne i inntil 8 timer for å telle unike besøk, og lagres ikke. Spillene har egne personvernsider med behandlingsansvarlig, rettighetene dine og kontakt.",
        "games_h": "Personvern i spillene",
        "links": [
            ("Hefau", "/hefau/personvern/"),
            ("Ren logikk", "/logikk/personvern/"),
            ("Sneaky Bugs", "/robaki/no/personvern/"),
            ("Ufobang", "/ufobang/personvern/"),
            ("Redning", "/redning/personvern/"),
            ("Lavakule", "/lavakule/personvern/"),
            ("Aspheris", "/aspheris/personvern/"),
            ("Echo", "/echo/personvern/"),
        ],
    },
    "en": {
        "title": "Privacy and about stop60.no",
        "desc": "About stop60.no and privacy: no cookies, no account, anonymous stats and local game data.",
        "h1": "About stop60.no and privacy",
        "about_h": "About stop60.no",
        "about": [
            "stop60.no is a small collection of free games you play straight in your browser, in English, Norwegian and Polish. Every game starts in seconds, works on a phone held upright or sideways, and needs no account, no download and no ads.",
            "Start with today’s Pure Logic puzzle, a Lava Marble run, the Hefau board game, or a round of Star Storm and Echo. New games and updates arrive often.",
            "Every game is completely free. No ads, no in-game purchases and no account. Want a game as an app? Choose “Add to Home Screen”.",
        ],
        "priv_h": "Privacy",
        "priv": "This site uses no cookies. Visits are counted anonymously with GoatCounter: only aggregate statistics are stored. IP address and browser are kept only in the server’s memory for up to 8 hours to count unique visits, and are not stored. The games have their own privacy pages with the data controller, your rights and contact details.",
        "games_h": "Privacy in the games",
        "links": [
            ("Hefau", "/hefau/en/privacy/"),
            ("Pure Logic", "/logikk/en/privacy/"),
            ("Sneaky Bugs", "/robaki/en/privacy/"),
            ("Ufobang", "/ufobang/en/privacy/"),
            ("Sky Rescue", "/redning/en/privacy/"),
            ("Lava Marble", "/lavakule/en/privacy/"),
            ("Aspheris", "/aspheris/en/privacy/"),
            ("Echo", "/echo/en/privacy/"),
        ],
    },
    "pl": {
        "title": "Prywatność i o stop60.no",
        "desc": "O stop60.no i prywatności: bez cookies, bez konta, anonimowe statystyki i dane gier tylko na urządzeniu.",
        "h1": "O stop60.no i prywatności",
        "about_h": "O stop60.no",
        "about": [
            "stop60.no to mała kolekcja darmowych gier, w które grasz od razu w przeglądarce – po polsku, angielsku i norwesku. Każda gra startuje w kilka sekund, działa na telefonie w pionie i w poziomie i nie wymaga konta, pobierania ani reklam.",
            "Zacznij od dzisiejszej Czystej logiki, biegu w Lawowej kulce, planszowego Hefau albo rundy w Gwiezdnej burzy i Echo. Nowe gry i poprawki pojawiają się często.",
            "Wszystkie gry są całkowicie darmowe. Bez reklam, bez zakupów w grze i bez konta. Chcesz mieć grę jak aplikację? Wybierz „Dodaj do ekranu początkowego”.",
        ],
        "priv_h": "Prywatność",
        "priv": "Ta strona nie używa plików cookie. Wizyty są liczone anonimowo przez GoatCounter: zapisywane są tylko zbiorcze statystyki. Adres IP i przeglądarka są trzymane wyłącznie w pamięci serwera do 8 godzin, aby policzyć unikalne wizyty, i nie są zapisywane. Gry mają własne strony o prywatności z danymi administratora, Twoimi prawami i kontaktem.",
        "games_h": "Prywatność w grach",
        "links": [
            ("Hefau", "/hefau/prywatnosc/"),
            ("Czysta logika", "/logikk/prywatnosc/"),
            ("Sneaky Bugs", "/robaki/prywatnosc/"),
            ("Ufobang", "/ufobang/prywatnosc/"),
            ("Redning", "/redning/prywatnosc/"),
            ("Lawowa kulka", "/lavakule/prywatnosc/"),
            ("Aspheris", "/aspheris/prywatnosc/"),
            ("Echo", "/echo/prywatnosc/"),
        ],
    },
}


def privacy_page(lang):
    t = PRIVACY[lang]
    ui = UI[lang]
    urls = PRIV
    about = "".join(f"<p>{e(p)}</p>" for p in t["about"])
    links = " · ".join(f'<a href="{u}">{e(n)}</a>' for n, u in t["links"])
    details = (
        f'<details class="priv-games"><summary>{e(t["games_h"])}</summary>'
        f"<p>{links}</p></details>"
    )
    html_page = f"""{head(lang, t["title"] + " – stop60.no", t["desc"], PRIV[lang], urls, "/assets/og-home-" + lang + ".jpg")}
</head>
<body>
{header(lang, urls)}
<main><div class="wrap">
<p class="k">stop60.no</p>
<h1>{e(t["h1"])}</h1>
<h2>{e(t["about_h"])}</h2>
{about}
<h2>{e(t["priv_h"])}</h2>
<p>{e(t["priv"])}</p>
{details}
<p class="note"><a href="{HOME[lang]}">{e(ui["home"])}</a> · <a href="{HUB[lang]}">{e(ui["hub_h"])}</a></p>
</div></main>
<footer><div class="wrap">© 2026 stop60.no · kontakt&#64;stop60.no</div></footer>
<script defer src="/assets/contact.js?v=2"></script>
</body>
</html>
"""
    write(PRIV[lang] + "index.html", html_page)


# Hand-enriched pages must not be overwritten by the short generator template.
SKIP_GAME_PAGES = {("hefau", "no"), ("nostekurv", "no")}


def main():
    for lang in LANGS:
        hub_page(lang)
        privacy_page(lang)
        for game in GAMES:
            if (game["id"], lang) in SKIP_GAME_PAGES:
                continue
            game_page(game, lang)
    print("wrote", len(GAMES) * 3, "game pages, 3 hubs, 3 privacy pages")


if __name__ == "__main__":
    main()
