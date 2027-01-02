#!/usr/bin/env python3
"""Patch the three stop60.no homepages for week-1 Daily Hub, filters and tiles."""
from __future__ import annotations

import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

HUB = {
    "index.html": {
        "lang": "no",
        "streak_aria": "Serie og dagens tre",
        "hub_aria": "Dagens tre",
        "hub_title": "Dagens tre",
        "hub_lead": "Tre korte spill. Samme oppgave for alle i dag.",
        "logic_href": "/logikk/?daily=1",
        "logic_name": "Ren logikk",
        "logic_sub": "Dagens brett",
        "rebus_href": "/rebus/",
        "rebus_name": "Gjett rebusen",
        "rebus_sub": "Dagens rebus",
        "lava_href": "/lavakule/?daily=1",
        "lava_name": "Lavakule",
        "lava_sub": "Dagens løp",
        "wait": "klar",
        "filters_aria": "Hurtigfiltre",
        "filters": [
            ("all", "Alle"),
            ("sprint", "60 s ferdighet"),
            ("daily", "Daglig"),
            ("duo", "2 spillere"),
            ("archive", "Arkiv"),
        ],
        "thumb_aria": "Hurtigvalg",
        "thumb_all": "Spill",
        "count_label": "Spillene",
        "one": "spill",
        "few": "spill",
        "many": "spill",
        "mech": {
            "sprint": "60 s",
            "daily": "Daglig",
            "duo": "2 spillere",
            "calm": "Rolig",
            "season": "Sesong",
        },
    },
    "en/index.html": {
        "lang": "en",
        "streak_aria": "Streak and today's three",
        "hub_aria": "Today's three",
        "hub_title": "Today's three",
        "hub_lead": "Three short games. The same puzzle for everyone today.",
        "logic_href": "/logikk/en/?daily=1",
        "logic_name": "Pure Logic",
        "logic_sub": "Daily puzzle",
        "rebus_href": "/rebus/en/",
        "rebus_name": "Guess the Rebus",
        "rebus_sub": "Daily rebus",
        "lava_href": "/lavakule/en/?daily=1",
        "lava_name": "Lava Marble",
        "lava_sub": "Daily run",
        "wait": "to play",
        "filters_aria": "Quick filters",
        "filters": [
            ("all", "All"),
            ("sprint", "60s Skill"),
            ("daily", "Daily"),
            ("duo", "2 players"),
            ("archive", "Archive"),
        ],
        "thumb_aria": "Quick picks",
        "thumb_all": "Games",
        "count_label": "The games",
        "one": "game",
        "few": "games",
        "many": "games",
        "mech": {
            "sprint": "60s",
            "daily": "Daily",
            "duo": "2 players",
            "calm": "Calm",
            "season": "Seasonal",
        },
    },
    "pl/index.html": {
        "lang": "pl",
        "streak_aria": "Seria i dzisiejsza trójka",
        "hub_aria": "Dzisiejsza trójka",
        "hub_title": "Dzisiejsza trójka",
        "hub_lead": "Trzy krótkie gry. Dziś ta sama zagadka dla wszystkich.",
        "logic_href": "/logikk/pl/?daily=1",
        "logic_name": "Czysta logika",
        "logic_sub": "Plansza dnia",
        "rebus_href": "/rebus/pl/",
        "rebus_name": "Odgadnij rebus",
        "rebus_sub": "Rebus dnia",
        "lava_href": "/lavakule/pl/?daily=1",
        "lava_name": "Lawowa kulka",
        "lava_sub": "Bieg dnia",
        "wait": "do zagrania",
        "filters_aria": "Szybkie filtry",
        "filters": [
            ("all", "Wszystkie"),
            ("sprint", "60 s zręczność"),
            ("daily", "Codzienne"),
            ("duo", "2 graczy"),
            ("archive", "Archiwum"),
        ],
        "thumb_aria": "Szybki wybór",
        "thumb_all": "Gry",
        "count_label": "Gry",
        "one": "gra",
        "few": "gry",
        "many": "gier",
        "mech": {
            "sprint": "60 s",
            "daily": "Codzienne",
            "duo": "2 graczy",
            "calm": "Spokojne",
            "season": "Sezonowe",
        },
    },
}

DUO = {"sjakk", "hefau"}
SEASONAL = {"pepperkaketarn"}


def hub_html(cfg: dict) -> str:
    cards = [
        ("logikk", "logic", cfg["logic_href"], cfg["logic_name"], cfg["logic_sub"], "/assets/daily/logikk.svg?v=5"),
        ("rebus", "rebus", cfg["rebus_href"], cfg["rebus_name"], cfg["rebus_sub"], "/rebus/card.jpg?v=5"),
        ("lavakule", "lavakule", cfg["lava_href"], cfg["lava_name"], cfg["lava_sub"], "/assets/daily/lavakule.svg?v=5"),
    ]
    items = []
    for slug, daily, href, name, sub, img in cards:
        items.append(
            f'<li><a aria-label="Start: {name}" href="{href}" data-daily="{slug}" data-hub="{daily}">'
            f'<span class="s60-ico" aria-hidden="true"><img src="{img}" alt="" width="56" height="56" decoding="async"/></span>'
            f'<span class="nm"><b>{name}</b><small>{sub}</small></span>'
            f'<span class="s60-sep"> · </span><span class="s60-st" data-st>{cfg["wait"]}</span>'
            f'<span class="s60-start s60-start-card" aria-hidden="true">Start</span></a></li>'
        )
    return (
        f'<section class="s60-hub" id="s60-dailies" aria-label="{cfg["hub_aria"]}">'
        f'<div class="wrap">'
        f'<h1>{cfg["hub_title"]}</h1>'
        f'<p class="s60-hub-lead" data-s60-hub-progress>0/3</p>'
        f'<ul class="s60-hub-cards">{"".join(items)}</ul>'
        f'<p class="s60-line" data-s60-line></p>'
        f"</div></section>"
    )


def filters_html(cfg: dict, counts: dict) -> str:
    buttons = []
    for key, label in cfg["filters"]:
        pressed = "true" if key == "all" else "false"
        buttons.append(
            f'<button type="button" data-c="{key}" aria-pressed="{pressed}">{label}<span>{counts.get(key, 0)}</span></button>'
        )
    return (
        f'<div class="filters" role="group" aria-label="{cfg["filters_aria"]}">'
        + "".join(buttons)
        + "</div>"
    )


def thumb_html(cfg: dict) -> str:
    bits = [f'<a href="#spill">{cfg["thumb_all"]}</a>']
    for key, label in cfg["filters"][1:]:
        bits.append(f'<button type="button" data-c="{key}">{label}</button>')
    return f'<nav class="s60f s60-thumb" aria-label="{cfg["thumb_aria"]}">{"".join(bits)}</nav>'


def mechanic_for(slug: str, mode: str, cat: str) -> str:
    if slug in SEASONAL:
        return "season"
    if slug in DUO or cat == "board":
        return "duo"
    modes = mode.split()
    if "daily" in modes:
        return "daily"
    if "sprint" in modes:
        return "sprint"
    return "calm"


def patch_cards(html: str, cfg: dict) -> str:
    def repl(m: re.Match) -> str:
        tag = m.group(0)
        slug = m.group(1)
        cat = m.group(2)
        mode = m.group(3)
        extra = ""
        if slug in SEASONAL:
            extra += ' data-seasonal="1" hidden'
        if slug in DUO or cat == "board":
            if "duo" not in mode.split():
                tag = tag.replace(f'data-mode="{mode}"', f'data-mode="{mode} duo"', 1)
                mode = mode + " duo"
        if extra and "data-seasonal" not in tag:
            tag = tag[:-1] + extra + ">"
        return tag

    html = re.sub(
        r'<li class="card" data-slug="([^"]+)" data-cat="([^"]+)"[^>]*data-mode="([^"]+)"[^>]*>',
        repl,
        html,
    )

    def chip_repl(m: re.Match) -> str:
        block = m.group(0)
        slug_m = re.search(r'data-slug="([^"]+)"', block)
        cat_m = re.search(r'data-cat="([^"]+)"', block)
        mode_m = re.search(r'data-mode="([^"]+)"', block)
        if not (slug_m and cat_m and mode_m):
            return block
        mech = mechanic_for(slug_m.group(1), mode_m.group(1), cat_m.group(1))
        label = cfg["mech"][mech]
        return re.sub(r'<p class="chips">.*?</p>', f'<p class="chips"><span>{label}</span></p>', block, count=1, flags=re.S)

    html = re.sub(r'<li class="card"[\s\S]*?</li>', chip_repl, html)
    return html


def count_cards(html: str) -> dict:
    cards = re.findall(
        r'<li class="card" data-slug="([^"]+)" data-cat="([^"]+)"[^>]*data-mode="([^"]+)"([^>]*)>',
        html,
    )
    counts = {"all": 0, "sprint": 0, "daily": 0, "duo": 0, "archive": 0}
    for slug, cat, mode, rest in cards:
        seasonal = slug in SEASONAL or 'data-seasonal="1"' in rest
        if seasonal:
            counts["archive"] += 1
            continue
        counts["all"] += 1
        modes = mode.split()
        if "sprint" in modes:
            counts["sprint"] += 1
        if "daily" in modes:
            counts["daily"] += 1
        if "duo" in modes or cat == "board" or slug in DUO:
            counts["duo"] += 1
    return counts


def patch_file(rel: str) -> None:
    cfg = HUB[rel]
    path = os.path.join(ROOT, rel)
    html = open(path, encoding="utf-8").read()

    html = html.replace("assets/home.css?v=25", "assets/home.css?v=26")
    html = html.replace("/assets/s60-daily.css?v=8", "/assets/s60-daily.css?v=9")
    html = html.replace("assets/filter.js?v=6", "assets/filter.js?v=7")
    html = html.replace("/assets/s60-retention.js?v=14", "/assets/s60-retention.js?v=15")
    html = html.replace("/assets/s60-quick.js?v=16", "/assets/s60-quick.js?v=17")

    if "s60-state.js" not in html:
        html = html.replace(
            '<script src="/assets/s60-seasonal.js?v=1"></script>',
            '<script src="/assets/s60-seasonal.js?v=1"></script>\n<script src="/assets/s60-state.js?v=1"></script>',
        )

    html = re.sub(
        r'(<nav aria-label="(?:Språk|Language|Język)">)',
        f'<p class="s60-topstreak" data-s60-topstreak aria-label="{cfg["streak_aria"]}">🔥 <b>0</b> · 0/3</p>\\1',
        html,
        count=1,
    )

    html = re.sub(
        r'<section class="hero hero-compact">[\s\S]*?</section><section id="s60-you"[\s\S]*?</section>\s*'
        r'<script src="/assets/s60-seasonal.js\?v=1"></script>\s*'
        r'(?:<script src="/assets/s60-state.js\?v=1"></script>\s*)?'
        r'<script src="/assets/s60-retention.js\?v=15"></script>\s*'
        r'<script src="/assets/s60-quick.js\?v=17"></script>',
        hub_html(cfg)
        + '<script src="/assets/s60-seasonal.js?v=1"></script>\n'
        + '<script src="/assets/s60-state.js?v=1"></script>\n'
        + '<script src="/assets/s60-retention.js?v=15"></script>\n'
        + '<script src="/assets/s60-quick.js?v=17"></script>',
        html,
        count=1,
    )

    html = patch_cards(html, cfg)
    counts = count_cards(html)
    n = counts["all"]
    mod10, mod100 = n % 10, n % 100
    word = cfg["one"] if n == 1 else (cfg["few"] if 2 <= mod10 <= 4 and not 12 <= mod100 <= 14 else cfg["many"])
    html = re.sub(
        r'<p class="k" data-count-label="[^"]+" data-one="[^"]+" data-few="[^"]+" data-many="[^"]+">[^<]*</p>'
        r'<div class="filters"[\s\S]*?</div>',
        f'<p class="k" data-count-label="{cfg["count_label"]}" data-one="{cfg["one"]}" data-few="{cfg["few"]}" data-many="{cfg["many"]}">{cfg["count_label"]} · {n} {word}</p>'
        + filters_html(cfg, counts),
        html,
        count=1,
    )

    html = re.sub(
        r'<section class="s60-daily-v1"[\s\S]*?</section>',
        "",
        html,
        count=1,
    )
    html = re.sub(
        r'<nav class="s60f s60-thumb"[\s\S]*?</nav>',
        thumb_html(cfg),
        html,
        count=1,
    )

    open(path, "w", encoding="utf-8").write(html)
    print(rel, "cards", counts)


def main() -> None:
    for rel in HUB:
        patch_file(rel)


if __name__ == "__main__":
    main()
