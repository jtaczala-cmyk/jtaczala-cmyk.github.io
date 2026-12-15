import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import L from "./logic.js";

test("a team handle is the first 12 hex characters of sha256(member id + team id)", function () {
  function expect(member, team) {
    return createHash("sha256").update(String(member) + String(team)).digest("hex").slice(0, 12);
  }
  assert.equal(L.memberHandle("abc", ""), "ba7816bf8f01");
  assert.equal(L.memberHandle("abcDEF1234", "teamID56789"), expect("abcDEF1234", "teamID56789"));
  assert.equal(L.memberHandle("abcDEF1234", "teamID56789").length, 12);
});

test("Oslo date is not UTC", function () {
  assert.equal(L.osloDate(new Date("2026-12-15T23:30:00Z")), "2026-12-16");
  assert.equal(L.puzzleNumber("2026-12-15"), 1);
  assert.equal(L.puzzleNumber("2026-12-17"), 3);
});

test("saved games become one emoji row each", function () {
  var date = "2026-12-15";
  assert.deepEqual(L.readSaved("logikk", "no", date, { logikk: { daily: { "2026-12-15": { t: 40, h: 0 } } } }), { solved: true, emoji: "🟩🟩🟩" });
  assert.deepEqual(L.readSaved("logikk", "no", date, { logikk: { daily: { "2026-12-15": { t: 40, h: 2 } } } }), { solved: true, emoji: "🟨🟨🟨" });
  assert.equal(L.readSaved("echo", "no", date, { echo: { progress: { date: date, over: false, won: false, rows: [] } } }), null);
  assert.deepEqual(L.readSaved("echo", "no", date, { echo: { progress: { date: date, over: true, won: true, rows: [{}, {}, {}] } } }), { solved: true, emoji: "⬛⬛🟩" });
  assert.deepEqual(L.readSaved("rebus", "pl", date, { rebus: { byLang: { pl: { progress: { date: date, over: true, won: false, rows: [{}, {}, {}, {}, {}, {}] } } } } }), { solved: false, emoji: "⬛⬛⬛⬛⬛⬛" });
  assert.deepEqual(L.readSaved("tall", "en", date, { tall: { progress: { date: date, phase: "done", seqSolved: true, seqGuesses: ["1", "30"], eqSolved: true, eqRows: [{}] } } }), { solved: true, emoji: "⬛🟩 · 🟩" });
  assert.equal(L.readSaved("tall", "en", date, { tall: { progress: { date: date, phase: "eq", seqSolved: true, seqGuesses: ["30"], eqRows: [] } } }), null);
});

test("streak counts days in a row and waits until the set is done", function () {
  var first = L.bumpStreak({}, "2026-12-15");
  assert.equal(first.streak, 1);
  assert.equal(first.counted, true);
  var again = L.bumpStreak(first, "2026-12-15");
  assert.equal(again.streak, 1);
  assert.equal(again.counted, false);
  var next = L.bumpStreak(first, "2026-12-16");
  assert.equal(next.streak, 2);
  var gap = L.bumpStreak(next, "2026-12-18");
  assert.equal(gap.streak, 1);
  assert.equal(L.allKnown({ logikk: {}, echo: {} }), false);
  assert.equal(L.nextOpen({ logikk: { solved: true } }), "echo");
  assert.equal(L.countSolved({ logikk: { solved: true }, echo: { solved: false }, rebus: { solved: true }, tall: { solved: true } }), 3);
});

test("share text names every game, the time and tomorrow", function () {
  var text = L.shareText({
    title: "Morgentrening for hodet",
    number: 1,
    seconds: 252,
    streakLine: "🔥 2",
    tomorrow: "I morgen venter et nytt sett",
    url: "https://stop60.no/trening/?c=abc&ref=share",
    rows: [
      { name: "Ren logikk", emoji: "🟩🟩🟩" },
      { name: "Echo", emoji: "⬛🟩" },
      { name: "Gjett rebusen", emoji: "🟩" },
      { name: "Dagens tall", emoji: "🟩 · 🟩" }
    ]
  });
  assert.match(text, /^Morgentrening for hodet #1/);
  var labeled = L.shareText({
    label: "Tren hjernen",
    title: "Morgentrening for hodet",
    number: 1,
    seconds: 0,
    streakLine: "s",
    tomorrow: "i morgen",
    rows: [],
    url: "https://stop60.no/trening/"
  });
  assert.match(labeled, /^Tren hjernen\nMorgentrening for hodet #1/);
  assert.match(text, /Ren logikk 🟩🟩🟩/);
  assert.match(text, /Echo ⬛🟩/);
  assert.match(text, /Gjett rebusen 🟩/);
  assert.match(text, /Dagens tall 🟩 · 🟩/);
  assert.match(text, /4:12 · 🔥 2/);
  assert.match(text, /I morgen venter et nytt sett/);
  assert.match(text, /https:\/\/stop60\.no\/trening\/\?c=abc&ref=share/);
});

test("a passed-on link keeps the chain and the parent", function () {
  assert.equal(L.points(4, 5 * 60), 115);
  assert.equal(L.points(0, 30), 0);
  assert.equal(L.points(null, 30), null);
  assert.equal(L.chainLine("pl", 7, 412), "Wasz łańcuch: 7 osób, 412 pkt");
  assert.equal(L.chainLine("pl", 1, 25), "Wasz łańcuch: 1 osoba, 25 pkt");
  assert.equal(L.chainLine("no", 7, 412), "Lenken deres: 7 personer, 412 poeng");
  assert.equal(L.chainLine("en", 7, 412), "Your chain: 7 people, 412 pts");
  assert.equal(L.passLine("pl"), "Przekaż dalej — im dłuższy łańcuch, tym lepszy zespół");
  assert.equal(L.passLine("no"), "Send den videre – jo lengre lenke, jo bedre lag");
  assert.equal(L.passLine("en"), "Pass it on — the longer the chain, the better the team");
  assert.equal(
    L.chainUrl("https://stop60.no/trening/", "newIdnewId1", "chainIdcha1", "parentIdpa1"),
    "https://stop60.no/trening/?c=newIdnewId1&chain=chainIdcha1&p=parentIdpa1&ref=share"
  );
});

test("a team streak counts days when at least half have played", function () {
  assert.equal(L.teamQualifies(3, 6), true);
  assert.equal(L.teamQualifies(2, 6), false);
  assert.equal(L.teamQualifies(3, 5), true);
  assert.equal(L.teamQualifies(1, 1), true);
  assert.equal(L.teamLine("pl", 6, 9), "Wasz zespół: 6 osób · 9 dni razem");
  assert.equal(L.teamLine("no", 6, 9), "Laget deres: 6 personer · 9 dager sammen");
  assert.equal(L.teamLine("en", 6, 9), "Your team: 6 people · 9 days together");
  assert.equal(L.teamLine("en", 1, 1), "Your team: 1 person · 1 day together");
  var today = "2026-12-15";
  var days = [];
  for (var i = 0; i < 9; i++) days.push(L.shiftDate(today, -i));
  assert.equal(L.teamStreak(days, today), 9);
  assert.equal(L.teamStreak(days.slice(1), today), 8);
  assert.equal(L.teamStreak(["2026-12-13"], today), 0);
  assert.equal(L.SLOGANS.pl.length, 30);
  assert.equal(L.SLOGANS.no.length, 30);
  assert.equal(L.SLOGANS.en.length, 30);
  assert.equal(L.CHEERS.pl.length, 30);
  assert.equal(L.CHEERS.no.length, 30);
  assert.equal(L.CHEERS.en.length, 30);
  assert.equal(L.complimentFor("pl", "2026-12-15"), "Świetnie zaczynasz dzień — od wsparcia i rozwoju swojej doskonałej inteligencji");
  assert.equal(L.complimentFor("no", "2026-12-15"), "Du starter dagen så fint at selv kaffen blir stolt");
  assert.equal(L.complimentFor("en", "2026-12-16"), L.CHEERS.en[1]);
  assert.notEqual(L.complimentFor("pl", "2026-12-15"), L.complimentFor("pl", "2026-12-16"));
  var shared = L.shareText({ title: "T", number: 1, seconds: 0, streakLine: "s", tomorrow: "i morgen", cheer: "Hurra", rows: [], url: "https://stop60.no/trening/" });
  assert.match(shared, /Hurra/);
  assert.equal(L.sloganFor("pl", "2026-12-15"), L.SLOGANS.pl[0]);
  assert.notEqual(L.sloganFor("pl", "2026-12-15"), L.sloganFor("pl", "2026-12-16"));
  assert.deepEqual(L.teamBadges("en", 2), []);
  assert.deepEqual(L.teamBadges("en", 9), ["Three mornings", "A week together"]);
  assert.equal(L.teamBadges("pl", 30).length, 3);
  assert.equal(L.bestGame({ logikk: { solved: true, emoji: "🟨🟨🟨" }, rebus: { solved: true, emoji: "🟩" } }, "2026-12-15"), "rebus");
  assert.equal(L.bestGame({ echo: { solved: false, emoji: "⬛" } }, "2026-12-15"), null);
  assert.equal(L.titleFor("pl", "rebus", "2026-12-15", 0), "Rebusowy ninja");
  assert.equal(L.titleFor("pl", "tall", "2026-12-15", 0), "Król ciągów");
  assert.equal(L.titleFor("no", "logikk", "2026-12-15", 0), "Morgenkaffets mester");
});

test("the morning tagline is on every language page", function () {
  var dir = dirname(fileURLToPath(import.meta.url));
  var pages = {
    "index.html": "Vekker morgenkjedens klirring de små grå cellene dine?",
    "en/index.html": "Will the morning jingle of the chain wake up your little grey cells?",
    "pl/index.html": "Czy poranne brzęczenie łańcucha pobudzi Twoje szare komórki?"
  };
  Object.keys(pages).forEach(function (file) {
    var html = readFileSync(join(dir, file), "utf8");
    assert.ok(html.indexOf(pages[file]) !== -1, file);
  });
});
