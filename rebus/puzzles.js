/* Daily rebuses. Each one is checked: the pictures and the + / − signs rebuild the answer. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RebusPuzzles = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function E(g, w) { return { k: "e", g: g, w: w }; }
  function M(s) { return { k: "m", s: s }; }
  function A(s) { return { k: "p", s: s }; }
  function P(parts, answer, why, hint) {
    var row = { parts: parts, answer: answer, why: why };
    if (hint) row.hint = hint;
    return row;
  }

  function resolve(parts) {
    var word = "";
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.k === "e") word += p.w;
      else if (p.k === "m") {
        var at = word.indexOf(p.s);
        if (at < 0) return "";
        word = word.slice(0, at) + word.slice(at + p.s.length);
      } else if (p.k === "p") word += p.s;
    }
    return word;
  }

  var EN = [
    P([E("❄️", "SNOW"), E("👨", "MAN")], "SNOWMAN", "Snow plus man is a snowman."),
    P([E("🌧️", "RAIN"), E("🏹", "BOW")], "RAINBOW", "Rain plus bow is a rainbow."),
    P([E("☀️", "SUN"), E("🌸", "FLOWER")], "SUNFLOWER", "Sun plus flower is a sunflower."),
    P([E("🍯", "HONEY"), E("🐝", "BEE")], "HONEYBEE", "Honey plus bee is a honeybee."),
    P([E("⭐", "STAR"), E("🐟", "FISH")], "STARFISH", "Star plus fish is a starfish."),
    P([E("🐴", "HORSE"), E("👞", "SHOE")], "HORSESHOE", "Horse plus shoe is a horseshoe."),
    P([E("🐱", "CAT"), E("🐟", "FISH")], "CATFISH", "Cat plus fish is a catfish."),
    P([E("🐶", "DOG"), E("🏠", "HOUSE")], "DOGHOUSE", "Dog plus house is a doghouse."),
    P([E("🐦", "BIRD"), E("🏠", "HOUSE")], "BIRDHOUSE", "Bird plus house is a birdhouse."),
    P([E("🐮", "COW"), E("👦", "BOY")], "COWBOY", "Cow plus boy is a cowboy."),
    P([E("🐉", "DRAGON"), E("🪰", "FLY")], "DRAGONFLY", "Dragon plus fly is a dragonfly."),
    P([E("🧈", "BUTTER"), E("🪰", "FLY")], "BUTTERFLY", "Butter plus fly is a butterfly."),
    P([E("☀️", "SUN"), E("👓", "GLASSES")], "SUNGLASSES", "Sun plus glasses is sunglasses."),
    P([E("❄️", "SNOW"), E("⚽", "BALL")], "SNOWBALL", "Snow plus ball is a snowball."),
    P([E("🚪", "DOOR"), E("🔔", "BELL")], "DOORBELL", "Door plus bell is a doorbell."),
    P([E("🌧️", "RAIN"), A("COAT")], "RAINCOAT", "Rain plus the letters COAT is a raincoat."),
    P([E("🦷", "TOOTH"), A("BRUSH")], "TOOTHBRUSH", "Tooth plus the letters BRUSH is a toothbrush."),
    P([E("🛏️", "BED"), A("ROOM")], "BEDROOM", "Bed plus the letters ROOM is a bedroom."),
    P([E("🌙", "MOON"), A("LIGHT")], "MOONLIGHT", "Moon plus the letters LIGHT is moonlight."),
    P([A("TEA"), E("🥄", "SPOON")], "TEASPOON", "The letters TEA plus spoon make a teaspoon."),
    P([E("🌈", "RAINBOW"), M("BOW")], "RAIN", "Rainbow without BOW leaves rain."),
    P([E("🌻", "SUNFLOWER"), M("FLOWER")], "SUN", "Sunflower without FLOWER leaves sun."),
    P([E("🍓", "STRAWBERRY"), M("BERRY")], "STRAW", "Strawberry without BERRY leaves straw."),
    P([E("🍍", "PINEAPPLE"), M("APPLE")], "PINE", "Pineapple without APPLE leaves pine."),
    P([E("🦋", "BUTTERFLY"), M("FLY")], "BUTTER", "Butterfly without FLY leaves butter."),
    P([E("🐱", "CAT"), M("AT"), A("UP")], "CUP", "Cat without AT, plus UP, is cup."),
    P([E("🐱", "CAT"), A("CH")], "CATCH", "Cat plus the letters CH is catch."),
    P([E("🐝", "BEE"), M("EE"), A("OY")], "BOY", "Bee without EE, plus OY, is boy."),
    P([E("🐝", "BEE"), M("EE"), A("OOK")], "BOOK", "Bee without EE, plus OOK, is book."),
    P([E("🐶", "DOG"), M("OG"), A("AY")], "DAY", "Dog without OG, plus AY, is day."),
    P([E("☀️", "SUN"), M("UN"), A("OAP")], "SOAP", "Sun without UN, plus OAP, is soap."),
    P([E("⭐", "STAR"), M("AR"), A("OP")], "STOP", "Star without AR, plus OP, is stop."),
    P([E("🐟", "FISH"), M("ISH"), A("ARM")], "FARM", "Fish without ISH, plus ARM, is farm."),
    P([E("🌳", "TREE"), M("REE"), A("RAIN")], "TRAIN", "Tree without REE, plus RAIN, is train."),
    P([E("🐸", "FROG"), M("ROG"), A("LAG")], "FLAG", "Frog without ROG, plus LAG, is flag."),
    P([E("👑", "CROWN"), M("OWN"), A("AB")], "CRAB", "Crown without OWN, plus AB, is crab.")
  ];

  var NO = [
    P([E("❄️", "SNØ"), E("👨", "MANN")], "SNØMANN", "Snø og mann blir en snømann."),
    P([E("🌧️", "REGN"), E("🏹", "BUE")], "REGNBUE", "Regn og bue blir en regnbue."),
    P([E("🍯", "HONNING"), E("🐝", "BIE")], "HONNINGBIE", "Honning og bie blir en honningbie."),
    P([E("☀️", "SOL"), E("👓", "BRILLER")], "SOLBRILLER", "Sol og briller blir solbriller."),
    P([E("❄️", "SNØ"), E("⚽", "BALL")], "SNØBALL", "Snø og ball blir en snøball."),
    P([E("🐱", "KATT"), A("MAT")], "KATTMAT", "Katt og bokstavene MAT blir kattmat."),
    P([E("🐴", "HEST"), A("E"), E("👞", "SKO")], "HESTESKO", "Hest, bokstaven E og sko blir en hestesko."),
    P([A("GULL"), E("🐟", "FISK")], "GULLFISK", "Bokstavene GULL og fisk blir en gullfisk."),
    P([E("📚", "BOK"), A("HYLLE")], "BOKHYLLE", "Bok og bokstavene HYLLE blir en bokhylle."),
    P([E("🌙", "MÅNE"), A("LYS")], "MÅNELYS", "Måne og bokstavene LYS blir månelys."),
    P([E("☀️", "SOL"), A("SKINN")], "SOLSKINN", "Sol og bokstavene SKINN blir solskinn."),
    P([E("🌧️", "REGN"), A("JAKKE")], "REGNJAKKE", "Regn og bokstavene JAKKE blir en regnjakke."),
    P([E("🦶", "FOT"), E("⚽", "BALL")], "FOTBALL", "Fot og ball blir fotball."),
    P([E("✋", "HÅND"), A("KLE")], "HÅNDKLE", "Hånd og bokstavene KLE blir et håndkle."),
    P([E("🍎", "EPLE"), E("🎂", "KAKE")], "EPLEKAKE", "Eple og kake blir en eplekake."),
    P([E("🧀", "OST"), A("E"), E("🎂", "KAKE")], "OSTEKAKE", "Ost, bokstaven E og kake blir ostekake."),
    P([E("🍓", "JORDBÆR"), M("BÆR")], "JORD", "Jordbær uten BÆR blir jord."),
    P([E("🌻", "SOLSIKKE"), M("SIKKE")], "SOL", "Solsikke uten SIKKE blir sol."),
    P([E("🌈", "REGNBUE"), M("BUE")], "REGN", "Regnbue uten BUE blir regn."),
    P([E("🐱", "KATT"), M("TT"), A("KE")], "KAKE", "Katt uten TT, pluss KE, blir kake."),
    P([E("🐱", "KATT"), M("ATT"), A("OPP")], "KOPP", "Katt uten ATT, pluss OPP, blir en kopp."),
    P([E("🐶", "HUND"), M("UND"), A("US")], "HUS", "Hund uten UND, pluss US, blir hus."),
    P([E("🐝", "BIE"), M("IE"), A("OK")], "BOK", "Bie uten IE, pluss OK, blir bok."),
    P([E("☀️", "SOL"), M("OL"), A("ENG")], "SENG", "Sol uten OL, pluss ENG, blir seng."),
    P([E("🐟", "FISK"), M("ISK"), A("OT")], "FOT", "Fisk uten ISK, pluss OT, blir fot."),
    P([E("🐴", "HEST"), M("EST"), A("ATT")], "HATT", "Hest uten EST, pluss ATT, blir hatt."),
    P([E("🐦", "FUGL"), M("UGL"), A("ISK")], "FISK", "Fugl uten UGL, pluss ISK, blir fisk."),
    P([E("🐸", "FROSK"), M("ROSK"), A("RUKT")], "FRUKT", "Frosk uten ROSK, pluss RUKT, blir frukt."),
    P([E("👑", "KRONE"), M("ONE"), A("ABBE")], "KRABBE", "Krone uten ONE, pluss ABBE, blir krabbe.", "mynt"),
    P([E("🍞", "BRØD"), M("RØD"), A("ÅT")], "BÅT", "Brød uten RØD, pluss ÅT, blir båt."),
    P([E("🌧️", "REGN"), M("EGN"), A("ING")], "RING", "Regn uten EGN, pluss ING, blir ring."),
    P([E("❄️", "SNØ"), M("NØ"), A("ÅPE")], "SÅPE", "Snø uten NØ, pluss ÅPE, blir såpe."),
    P([E("🏠", "HUS"), M("US"), A("ÅR")], "HÅR", "Hus uten US, pluss ÅR, blir hår."),
    P([E("🚗", "BIL"), M("IL"), A("ÆR")], "BÆR", "Bil uten IL, pluss ÆR, blir bær."),
    P([E("☀️", "SOL"), M("OL"), A("KOLE")], "SKOLE", "Sol uten OL, pluss KOLE, blir skole."),
    P([E("🌙", "MÅNE"), M("ÅNE"), A("ELK")], "MELK", "Måne uten ÅNE, pluss ELK, blir melk.")
  ];

  var PL = [
    P([E("🧀", "SER"), A("CE")], "SERCE", "Ser i dopisane CE dają serce."),
    P([E("🐱", "KOT"), A("EK")], "KOTEK", "Kot i dopisane EK dają kotka."),
    P([E("🐶", "PIES"), A("EK")], "PIESEK", "Pies i dopisane EK dają pieska."),
    P([E("🏠", "DOM"), A("EK")], "DOMEK", "Dom i dopisane EK dają domek."),
    P([E("🌼", "KWIAT"), A("EK")], "KWIATEK", "Kwiat i dopisane EK dają kwiatek.", "roślina"),
    P([E("🍞", "CHLEB"), A("EK")], "CHLEBEK", "Chleb i dopisane EK dają chlebek."),
    P([E("👃", "NOS"), A("EK")], "NOSEK", "Nos i dopisane EK dają nosek."),
    P([E("🦷", "ZĄB"), A("EK")], "ZĄBEK", "Ząb i dopisane EK dają ząbek."),
    P([E("🐴", "KOŃ"), M("Ń"), A("NIK")], "KONIK", "Koń bez Ń, z dopisanym NIK, daje konika."),
    P([E("🐟", "RYBA"), A("K")], "RYBAK", "Ryba i dopisane K dają rybaka."),
    P([E("👁️", "OKO"), M("KO"), A("KULARY")], "OKULARY", "Oko bez KO, z dopisanym KULARY, daje okulary."),
    P([E("👞", "BUT"), A("Y")], "BUTY", "But i dopisane Y dają buty."),
    P([E("🐱", "KOT"), M("T"), A("SA")], "KOSA", "Kot bez T, z dopisanym SA, daje kosę."),
    P([E("🐱", "KOT"), M("OT"), A("URA")], "KURA", "Kot bez OT, z dopisanym URA, daje kurę."),
    P([E("🐶", "PIES"), M("ES"), A("ŁKA")], "PIŁKA", "Pies bez ES, z dopisanym ŁKA, daje piłkę."),
    P([E("🐶", "PIES"), M("IES"), A("OCZTA")], "POCZTA", "Pies bez IES, z dopisanym OCZTA, daje pocztę."),
    P([E("🧀", "SER"), M("ER"), A("ŁOŃCE")], "SŁOŃCE", "Ser bez ER, z dopisanym ŁOŃCE, daje słońce."),
    P([E("🍞", "CHLEB"), M("LEB"), A("MURA")], "CHMURA", "Chleb bez LEB, z dopisanym MURA, daje chmurę."),
    P([E("🍞", "CHLEB"), M("HLEB"), A("UKIER")], "CUKIER", "Chleb bez HLEB, z dopisanym UKIER, daje cukier."),
    P([E("☕", "KAWA"), M("WA"), A("CZKA")], "KACZKA", "Kawa bez WA, z dopisanym CZKA, daje kaczkę.", "z ziaren"),
    P([E("🏠", "DOM"), M("OM"), A("ACH")], "DACH", "Dom bez OM, z dopisanym ACH, daje dach."),
    P([E("🏠", "DOM"), M("OM"), A("ESZCZ")], "DESZCZ", "Dom bez OM, z dopisanym ESZCZ, daje deszcz."),
    P([E("🐟", "RYBA"), M("YBA"), A("OWER")], "ROWER", "Ryba bez YBA, z dopisanym OWER, daje rower."),
    P([E("👁️", "OKO"), M("KO"), A("KNO")], "OKNO", "Oko bez KO, z dopisanym KNO, daje okno."),
    P([E("🦷", "ZĄB"), M("ĄB"), A("EGAR")], "ZEGAR", "Ząb bez ĄB, z dopisanym EGAR, daje zegar."),
    P([E("👞", "BUT"), M("UT"), A("ALON")], "BALON", "But bez UT, z dopisanym ALON, daje balon."),
    P([E("🔑", "KLUCZ"), M("LUCZ"), A("WIAT")], "KWIAT", "Klucz bez LUCZ, z dopisanym WIAT, daje kwiat."),
    P([E("🛏️", "ŁÓŻKO"), M("ÓŻKO"), A("ĄKA")], "ŁĄKA", "Łóżko bez ÓŻKO, z dopisanym ĄKA, daje łąkę."),
    P([E("❄️", "ŚNIEG"), M("NIEG"), A("WIAT")], "ŚWIAT", "Śnieg bez NIEG, z dopisanym WIAT, daje świat."),
    P([E("🌸", "KWIAT"), M("WIAT"), A("LUCZ")], "KLUCZ", "Kwiat bez WIAT, z dopisanym LUCZ, daje klucz.", "roślina"),
    P([E("🍎", "JABŁKO"), M("ABŁKO"), A("AJKO")], "JAJKO", "Jabłko bez ABŁKO, z dopisanym AJKO, daje jajko."),
    P([E("🐭", "MYSZ"), M("YSZ"), A("YDŁO")], "MYDŁO", "Mysz bez YSZ, z dopisanym YDŁO, daje mydło."),
    P([E("🦁", "LEW"), M("EW"), A("ATO")], "LATO", "Lew bez EW, z dopisanym ATO, daje lato."),
    P([E("🐸", "ŻABA"), M("ABA"), A("ARÓWKA")], "ŻARÓWKA", "Żaba bez ABA, z dopisanym ARÓWKA, daje żarówkę."),
    P([E("🥛", "MLEKO"), M("LEKO"), A("UCHA")], "MUCHA", "Mleko bez LEKO, z dopisanym UCHA, daje muchę."),
    P([E("🐦", "PTAK"), M("TAK"), A("APIER")], "PAPIER", "Ptak bez TAK, z dopisanym APIER, daje papier.")
  ];

  return { en: EN, no: NO, pl: PL, resolve: resolve };
});
