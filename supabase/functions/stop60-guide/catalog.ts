// Public Stop60 games Magic may recommend.
// Kept in sync with the live homepages (/, /en/, /pl/).
// Never add the one-language safety games or the hidden electrician listing.
// Odyniec atakuje (/dziki-w-warszawie/, Polish-only) may be recommended only in Polish (plOnly).

export type Lang = "no" | "en" | "pl";
export type Mood = "quick" | "relax" | "funny" | "puzzle";

export interface Game {
  slug: string;
  moods: Mood[];
  title: Record<Lang, string>;
  path: Record<Lang, string>;
  blurb: Record<Lang, string>;
  alias: string[];
  /** Polish-only game: offered only when the page/conversation language is Polish. */
  plOnly?: boolean;
  /** Hidden from Magic recommendations. Restore Pakkeflyet: set hidden to false. */
  hidden?: boolean;
}

export const GAMES: Game[] = [
  {
    slug: "nostekurv",
    moods: ["relax", "funny", "puzzle"],
    title: { no: "Nøstekurv", en: "Kitty Yarn", pl: "Motki kotki" },
    path: { no: "/nostekurv/", en: "/nostekurv/en/", pl: "/nostekurv/pl/" },
    blurb: {
      no: "Slipp nøster i mormors kurv – to like blir til én større.",
      en: "Drop yarn into grandma's basket – two of a kind merge into one.",
      pl: "Wrzucaj kłębki do koszyka babci – dwa takie same łączą się w jeden.",
    },
    alias: ["yarn", "motki", "nøster", "nostekurv"],
  },
  {
    slug: "kakeboksen",
    moods: ["relax", "funny", "puzzle"],
    title: { no: "Kakeboksen", en: "Cookie Tin", pl: "Babcina puszka ciastek" },
    path: { no: "/kakeboksen/", en: "/kakeboksen/en/", pl: "/kakeboksen/pl/" },
    blurb: {
      no: "Trykk på like ting som ligger inntil hverandre, helt til det blir kake.",
      en: "Tap matching neighbours until sugar and eggs turn into cake.",
      pl: "Dotykaj sąsiadujących takich samych rzeczy, aż powstanie ciasto.",
    },
    alias: ["cookie", "kake", "ciastek", "puszka"],
  },
  {
    slug: "mormors-hage",
    moods: ["relax", "puzzle"],
    title: { no: "Mormors hage", en: "Grandma's Garden", pl: "Ogródek babci" },
    path: { no: "/mormors-hage/", en: "/mormors-hage/en/", pl: "/mormors-hage/pl/" },
    blurb: {
      no: "Dra en plante over en lik plante, så vokser den – rolig tempo.",
      en: "Drag a plant onto its match and watch it grow. No clock.",
      pl: "Przeciągnij roślinę na taką samą, a urośnie. Bez pośpiechu.",
    },
    alias: ["garden", "hage", "ogródek", "ogrodek"],
  },
  {
    slug: "syltetoyhylla",
    moods: ["relax", "puzzle"],
    title: { no: "Syltetøyhylla", en: "Jam Shelf", pl: "Babcine przetwory" },
    path: { no: "/syltetoyhylla/", en: "/syltetoyhylla/en/", pl: "/syltetoyhylla/pl/" },
    blurb: {
      no: "Sorter syltetøyglassene slik at hvert glass bare har én frukt.",
      en: "Sort the jam jars until each glass holds one kind of fruit.",
      pl: "Ułóż słoiki tak, by w każdym był tylko jeden rodzaj owoców.",
    },
    alias: ["jam", "syltetøy", "przetwor"],
  },
  {
    slug: "sokkeskuffen",
    moods: ["funny", "puzzle", "quick"],
    title: { no: "Sokkeskuffen", en: "Sock Drawer", pl: "Skarpetkowa szuflada" },
    path: { no: "/sokkeskuffen/", en: "/sokkeskuffen/en/", pl: "/sokkeskuffen/pl/" },
    blurb: {
      no: "Magic har spredd sokkene. Finn parene før tiden renner ut.",
      en: "Magic scattered the socks. Match the pairs before time runs out.",
      pl: "Magic porozrzucał skarpetki. Dobierz pary, zanim minie czas.",
    },
    alias: ["sock", "sokker", "skarpet"],
  },
  {
    slug: "pepperkaketarn",
    moods: ["funny", "relax", "quick"],
    title: { no: "Pepperkaketårn", en: "Gingerbread Tower", pl: "Babcine pierniki" },
    path: { no: "/pepperkaketarn/", en: "/pepperkaketarn/en/", pl: "/pepperkaketarn/pl/" },
    blurb: {
      no: "Slipp pepperkakene og bygg et vaklende tårn. Midt i blinken gir glasur.",
      en: "Drop gingerbread biscuits and stack a wobbly tower.",
      pl: "Upuszczaj pierniki i buduj chybotliwą wieżę.",
    },
    alias: ["gingerbread", "piernik", "pepperkake"],
  },
  {
    slug: "aximore",
    moods: ["puzzle"],
    title: { no: "Aximore", en: "Aximore", pl: "Aximore" },
    path: { no: "/aximore/", en: "/aximore/en/", pl: "/aximore/pl/" },
    blurb: {
      no: "Axi sklir til veggen. Planlegg veien til portalen.",
      en: "Axi slides until a wall stops them. Plan the path to the portal.",
      pl: "Axi sunie aż do ściany. Zaplanuj drogę do portalu.",
    },
    alias: ["axi"],
  },
  {
    slug: "stjernestorm",
    moods: ["quick"],
    title: { no: "Stjernestorm", en: "Star Storm", pl: "Gwiezdna burza" },
    path: { no: "/stjernestorm/", en: "/stjernestorm/en/", pl: "/stjernestorm/pl/" },
    blurb: {
      no: "Skipet skyter selv – du bare dukker unna. Korte, kvikke runder.",
      en: "The ship fires on its own – you just dodge. Short, quick rounds.",
      pl: "Statek strzela sam – ty tylko unikasz. Krótkie, szybkie rundy.",
    },
    alias: ["star storm", "gwiezdna", "stjerne"],
  },
  {
    slug: "aspheris",
    moods: ["quick"],
    title: { no: "Aspheris", en: "Aspheris", pl: "Aspheris" },
    path: { no: "/aspheris/", en: "/aspheris/en/", pl: "/aspheris/pl/" },
    blurb: {
      no: "Styr en glødende energikule gjennom kosmos.",
      en: "Steer a glowing energy orb through the cosmos.",
      pl: "Prowadź świecącą kulę energii przez kosmos.",
    },
    alias: ["orb", "kosmos", "cosmos"],
  },
  {
    slug: "lavakule",
    moods: ["quick"],
    title: { no: "Lavakule", en: "Lava Marble", pl: "Lawowa kulka" },
    path: { no: "/lavakule/", en: "/lavakule/en/", pl: "/lavakule/pl/" },
    blurb: {
      no: "Rull glasskulen over lavaen – og ikke stopp.",
      en: "Roll the glass marble over the lava – and don't stop.",
      pl: "Tocz szklaną kulkę nad lawą – i nie stawaj.",
    },
    alias: ["lava", "marble", "kulka", "lava marble"],
  },
  {
    slug: "redning",
    moods: ["quick"],
    title: { no: "Redning", en: "Sky Rescue", pl: "Redning" },
    path: { no: "/redning/", en: "/redning/en/", pl: "/redning/pl/" },
    blurb: {
      no: "Skyt griperne, fang menneskene i lufta og sett dem trygt ned.",
      en: "Shoot the grabbers, catch people mid-air and set them down.",
      pl: "Zestrzel chwytacze, łap ludzi w locie i odstawiaj ich bezpiecznie.",
    },
    alias: ["sky rescue", "rescue"],
  },
  {
    slug: "ufobang",
    moods: ["quick"],
    title: { no: "Ufobang", en: "Ufobang", pl: "Ufobang" },
    path: { no: "/ufobang/", en: "/ufobang/en/", pl: "/ufobang/pl/" },
    blurb: {
      no: "Én laserkanon, mange romvesener, korte runder.",
      en: "One laser cannon, a crowd of aliens, short rounds.",
      pl: "Jedno działo laserowe, chmara kosmitów, krótkie rundy.",
    },
    alias: ["ufo"],
  },
  {
    slug: "logikk",
    moods: ["puzzle", "relax"],
    title: { no: "Ren logikk", en: "Pure Logic", pl: "Czysta logika" },
    path: { no: "/logikk/", en: "/logikk/en/", pl: "/logikk/pl/" },
    blurb: {
      no: "Fyll inn 1–9 uten gjentak i rad, kolonne eller boks.",
      en: "Fill in 1–9 with no repeat in a row, column or box.",
      pl: "Wpisz cyfry 1–9 bez powtórzeń w rzędzie, kolumnie i kwadracie.",
    },
    alias: ["sudoku", "pure logic", "logikk", "łamigłówka", "lamiglowka"],
  },
  {
    slug: "echo",
    moods: ["puzzle", "quick"],
    title: { no: "Echo", en: "Echo", pl: "Echo" },
    path: { no: "/echo/", en: "/echo/en/", pl: "/echo/pl/" },
    blurb: {
      no: "Gjett dagens rekke av fem farger på seks forsøk.",
      en: "Guess today's row of five colours in six tries.",
      pl: "Odgadnij dzisiejszy rząd pięciu kolorów w sześciu próbach.",
    },
    alias: ["echo", "farger", "colours", "kolory", "sekvens"],
  },
  {
    slug: "rebus",
    moods: ["puzzle", "quick"],
    title: { no: "Gjett rebusen", en: "Guess the Rebus", pl: "Odgadnij rebus" },
    path: { no: "/rebus/", en: "/rebus/en/", pl: "/rebus/pl/" },
    blurb: {
      no: "Et bilde og noen bokstaver blir til et ord.",
      en: "A picture and a few letters turn into a word.",
      pl: "Obrazek i kilka liter składają się w słowo.",
    },
    alias: ["rebus", "rebusen"],
  },
  {
    slug: "tall",
    moods: ["puzzle", "quick"],
    title: { no: "Dagens tall", en: "Number of the Day", pl: "Liczba dnia" },
    path: { no: "/tall/", en: "/tall/en/", pl: "/tall/pl/" },
    blurb: {
      no: "Finn tallet som mangler, og lag et sant regnestykke.",
      en: "Find the missing number, then make a true equation.",
      pl: "Znajdź brakującą liczbę, a potem ułóż prawdziwe równanie.",
    },
    alias: ["tall", "liczba", "number", "liczba dnia"],
  },
  {
    slug: "perlestien",
    moods: ["puzzle", "relax"],
    title: { no: "Perlestien", en: "Pearl Path", pl: "Perłowa ścieżka" },
    path: { no: "/perlestien/", en: "/perlestien/en/", pl: "/perlestien/pl/" },
    blurb: {
      no: "Trekk én sti gjennom alle rutene, med perlene i rekkefølge.",
      en: "Draw one path through every square, pearls in order.",
      pl: "Poprowadź jedną ścieżkę przez wszystkie pola, z perłami po kolei.",
    },
    alias: ["perle", "pearl", "perlestien", "ścieżka"],
  },
  {
    slug: "trening",
    moods: ["puzzle", "quick"],
    title: { no: "Morgentrening for hodet", en: "Morning Brain Warm-up", pl: "Poranny trening mózgu" },
    path: { no: "/trening/", en: "/trening/en/", pl: "/trening/pl/" },
    blurb: {
      no: "Fire små oppgaver på rad, til en god start på dagen.",
      en: "Four small puzzles in a row, a gentle start to the day.",
      pl: "Cztery małe zadania z rzędu, na dobry początek dnia.",
    },
    alias: ["trening", "morning", "poranny", "sett"],
  },
  {
    slug: "hefau",
    moods: ["relax", "puzzle"],
    title: { no: "Hefau", en: "Hefau", pl: "Hefau" },
    path: { no: "/hefau/", en: "/hefau/en/", pl: "/hefau/pl/" },
    blurb: {
      no: "Før tre løver langs den kveilede gullkobraen.",
      en: "Race three lions along the coiled golden cobra.",
      pl: "Poprowadź trzy lwy po zwiniętej złotej kobrze.",
    },
    alias: ["cobra", "kobra", "brettspill"],
  },
  {
    slug: "robaki",
    moods: ["quick"],
    title: { no: "Sneaky Bugs", en: "Sneaky Bugs", pl: "Sneaky Bugs" },
    path: { no: "/robaki/no/", en: "/robaki/en/", pl: "/robaki/" },
    blurb: {
      no: "Kjør lastebilen og knus de svarte krypene. 60 sekunder.",
      en: "Drive the truck and squash the black bugs. 60 seconds.",
      pl: "Jedź ciężarówką i rozgniataj czarne robaki. 60 sekund.",
    },
    alias: ["bugs", "robaki", "sneaky", "kryp"],
  },
  {
    slug: "kometknus",
    moods: ["quick", "funny"],
    title: { no: "Kometknus", en: "Comet Crusher", pl: "Kometknus" },
    path: { no: "/kometknus/", en: "/kometknus/en/", pl: "/kometknus/pl/" },
    blurb: {
      no: "Magic flyr stjerneskip og knuser kometer. 60 sekunder.",
      en: "Magic flies a starship and crushes comets. 60 seconds.",
      pl: "Magic leci statkiem i rozbija komety. 60 sekund.",
    },
    alias: ["comet", "komet", "crusher"],
  },
  {
    slug: "kattesprang",
    moods: ["quick", "funny"],
    title: { no: "Kattesprang", en: "Cat Leap", pl: "Koci Skok" },
    path: { no: "/kattesprang/", en: "/kattesprang/en/", pl: "/kattesprang/pl/" },
    blurb: {
      no: "Hopp med Magic over tak, balkonger og klessnorer.",
      en: "Leap with Magic across rooftops, balconies and clotheslines.",
      pl: "Skacz z Magicem po dachach, balkonach i sznurach.",
    },
    alias: ["cat leap", "koci skok", "kattesprang"],
  },
  {
    slug: "midnight-whispers-ar",
    moods: [],
    title: { no: "Midnight Whispers AR", en: "Midnight Whispers AR", pl: "Midnight Whispers AR" },
    path: { no: "/midnight-whispers-ar/", en: "/midnight-whispers-ar/en/", pl: "/midnight-whispers-ar/pl/" },
    blurb: {
      no: "Se deg rundt med kameraet og jag bort hviskerne. 13+.",
      en: "Look around through the camera and chase off the whispers. 13+.",
      pl: "Rozejrzyj się kamerą i odgoń szepty. 13+.",
    },
    alias: ["midnight", "whispers", "skummel", "strasz"],
  },
  {
    slug: "julegaver",
    hidden: true, // Restore for Christmas 2027: set hidden to false.
    moods: ["funny", "quick"],
    title: { no: "Pakkeflyet", en: "Parcel Drop", pl: "Lot z paczkami" },
    path: { no: "/julegaver/", en: "/julegaver/en/", pl: "/julegaver/pl/" },
    blurb: {
      no: "Fly med Magic og slipp pakkene ned i pipene.",
      en: "Fly with Magic and drop the parcels down the chimneys.",
      pl: "Leć z Magikiem i wrzucaj paczki do kominów.",
    },
    alias: ["pakke", "parcel", "paczka", "magic", "luftskip"],
  },
  {
    slug: "sjakk",
    moods: ["relax", "puzzle"],
    title: { no: "Rampesjakk", en: "Mischief Chess", pl: "Psotne Szachy" },
    path: { no: "/sjakk/", en: "/sjakk/en/", pl: "/sjakk/pl/" },
    blurb: {
      no: "Sjakk med figurene fra Stop60. Mot maskinen eller to på én telefon.",
      en: "Chess with the Stop60 pieces. Versus the computer, or two on one phone.",
      pl: "Szachy figurami ze Stop60. Z komputerem albo we dwoje na jednym telefonie.",
    },
    alias: ["chess", "sjakk", "szachy"],
  },
  {
    slug: "musepote",
    moods: ["quick", "funny"],
    title: { no: "Musepote", en: "Mouse Paws", pl: "Mysie Łapki" },
    path: { no: "/musepote/", en: "/musepote/en/", pl: "/musepote/pl/" },
    blurb: {
      no: "Hjelp Magic å fange mus på 60 sekunder.",
      en: "Help Magic catch the mice in 60 seconds.",
      pl: "Pomóż Magicowi łapać myszy w 60 sekund.",
    },
    alias: ["mouse", "mysie", "musepote", "łapki", "lapki"],
  },
  {
    slug: "dziki-w-warszawie",
    moods: ["quick"],
    plOnly: true,
    title: { no: "Odyniec atakuje", en: "Odyniec atakuje", pl: "Odyniec atakuje" },
    path: { no: "/dziki-w-warszawie/", en: "/dziki-w-warszawie/", pl: "/dziki-w-warszawie/" },
    blurb: {
      no: "Odyniec atakuje er bare på polsk.",
      en: "Odyniec atakuje is in Polish only.",
      pl: "Uciekaj przed szarżującym odyńcem i watahą dzików w Warszawie. Za darmo, bez rejestracji, w przeglądarce.",
    },
    alias: ["odyniec", "odyńc", "dziki", "dzików", "dzikow", "dzikami", "dzik", "boar", "villsvin"],
  },
];

export const GAME_BY_SLUG: ReadonlyMap<string, Game> = new Map(GAMES.map((g) => [g.slug, g]));

const BANNED_SLUGS = ["strom", "power", "prad", "defender"];

export function assertCatalogSafe(): void {
  const slugs = new Set<string>();
  for (const g of GAMES) {
    if (slugs.has(g.slug)) throw new Error("duplicate slug " + g.slug);
    slugs.add(g.slug);
    for (const banned of BANNED_SLUGS) {
      if (g.slug.includes(banned)) throw new Error("banned slug " + g.slug);
    }
    for (const lang of ["no", "en", "pl"] as Lang[]) {
      if (!g.path[lang].startsWith("/")) throw new Error("bad path " + g.slug);
      if (/strom|\/power\/|\/prad\//i.test(g.path[lang])) {
        throw new Error("banned path " + g.path[lang]);
      }
    }
  }
}

/** Games Magic may offer in this language. Polish-only games are left out for Norwegian and English. */
export function gamesForLang(lang: Lang): Game[] {
  return GAMES.filter((g) => !g.hidden && (!g.plOnly || lang === "pl"));
}

export function gameAllowedInLang(game: Game, lang: Lang): boolean {
  return !game.hidden && (!game.plOnly || lang === "pl");
}
