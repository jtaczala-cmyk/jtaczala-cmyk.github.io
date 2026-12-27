#!/usr/bin/env python3
"""Patch live homepages after the SEO slimdown: counts, filters, season split, compact chrome."""
from __future__ import annotations

import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

HOMES = {
    "index.html": {
        "lang": "no",
        "count_label": "Spillene",
        "one": "spill",
        "few": "spill",
        "many": "spill",
        "filt": "Filtrer etter kategori",
        "all": "Alle",
        "cats": [("action", "Action"), ("logic", "Logikk"), ("board", "Brettspill")],
        "daily_h": "Dagens utfordringer",
        "season_h": "Juleutfordringer",
        "priv": "/personvern/",
        "priv_label": "Personvern og om stop60.no",
        "priv_more": "Personvern i spillene",
        "first": None,
    },
    "en/index.html": {
        "lang": "en",
        "count_label": "The games",
        "one": "game",
        "few": "games",
        "many": "games",
        "filt": "Filter by category",
        "all": "All",
        "cats": [("action", "Action"), ("logic", "Logic"), ("board", "Board")],
        "daily_h": "Daily challenges",
        "season_h": "Christmas challenges",
        "priv": "/en/privacy/",
        "priv_label": "Privacy and about stop60.no",
        "priv_more": "Privacy in the games",
        "first": None,
    },
    "pl/index.html": {
        "lang": "pl",
        "count_label": "Gry",
        "one": "gra",
        "few": "gry",
        "many": "gier",
        "filt": "Filtruj według kategorii",
        "all": "Wszystkie",
        "cats": [("action", "Akcja"), ("logic", "Logiczne"), ("board", "Planszowe")],
        "daily_h": "Codzienne wyzwania",
        "season_h": "Świąteczne wyzwania",
        "priv": "/pl/prywatnosc/",
        "priv_label": "Prywatność i o stop60.no",
        "priv_more": "Prywatność w grach",
        "first": ("Bądź dziś pierwszy!", "Dziś możesz zacząć jako pierwsza osoba!"),
    },
}

SEASON_SLUGS = set()  # civilian year-round since 27.12.2026
PRIV_GAMES = {
    "no": [
        ("Hefau", "/hefau/personvern/"),
        ("Ren logikk", "/logikk/personvern/"),
        ("Sneaky Bugs", "/robaki/no/personvern/"),
        ("Ufobang", "/ufobang/personvern/"),
        ("Redning", "/redning/personvern/"),
        ("Lavakule", "/lavakule/personvern/"),
        ("Aspheris", "/aspheris/personvern/"),
        ("Echo", "/echo/personvern/"),
    ],
    "en": [
        ("Hefau", "/hefau/en/privacy/"),
        ("Pure Logic", "/logikk/en/privacy/"),
        ("Sneaky Bugs", "/robaki/en/privacy/"),
        ("Ufobang", "/ufobang/en/privacy/"),
        ("Sky Rescue", "/redning/en/privacy/"),
        ("Lava Marble", "/lavakule/en/privacy/"),
        ("Aspheris", "/aspheris/en/privacy/"),
        ("Echo", "/echo/en/privacy/"),
    ],
    "pl": [
        ("Hefau", "/hefau/prywatnosc/"),
        ("Czysta logika", "/logikk/prywatnosc/"),
        ("Sneaky Bugs", "/robaki/prywatnosc/"),
        ("Ufobang", "/ufobang/prywatnosc/"),
        ("Redning", "/redning/prywatnosc/"),
        ("Lawowa kulka", "/lavakule/prywatnosc/"),
        ("Aspheris", "/aspheris/prywatnosc/"),
        ("Echo", "/echo/prywatnosc/"),
    ],
}


def plural(n, cfg):
    if n == 1:
        return cfg["one"]
    if 2 <= n <= 4:
        return cfg["few"]
    return cfg["many"]


def cards_of(html):
    return re.findall(r'<li class="card" data-slug="([^"]+)" data-cat="([^"]+)"', html)


def filter_html(cfg, cards):
    counts = {"all": len(cards)}
    for slug, cat in cards:
        for c in cat.split():
            counts[c] = counts.get(c, 0) + 1
    bits = [
        f'<button type="button" data-c="all" aria-pressed="true">{cfg["all"]}<span>{counts["all"]}</span></button>'
    ]
    for key, label in cfg["cats"]:
        if counts.get(key):
            bits.append(
                f'<button type="button" data-c="{key}" aria-pressed="false">{label}<span>{counts[key]}</span></button>'
            )
    return (
        f'<div class="filters" role="group" aria-label="{cfg["filt"]}" hidden>'
        + "".join(bits)
        + "</div>"
    )


def split_daily(html, cfg):
    m = re.search(r'(<h2 class="pace-h" id="s60-dailies">)(.*?)(</h2>\s*<ul class="s60-days[^"]*">)(.*?)(</ul>)', html, re.S)
    if not m:
        raise SystemExit("daily list missing")
    items = re.findall(r"<li>.*?</li>", m.group(4), re.S)
    evergreen, seasonal = [], []
    for item in items:
        slug = re.search(r'data-daily="([^"]+)"', item)
        if slug and slug.group(1) in SEASON_SLUGS:
            seasonal.append(item)
        else:
            evergreen.append(item)
    if seasonal:
        block = (
            f'{m.group(1)}{cfg["daily_h"]}{m.group(3)}{"".join(evergreen)}</ul>'
            f'<div data-season-block>'
            f'<h2 class="pace-h s60-season-h" id="s60-season">{cfg["season_h"]}</h2>'
            f'<ul class="s60-days s60-days-season">{"".join(seasonal)}</ul>'
            f"</div>"
        )
    else:
        block = f'{m.group(1)}{cfg["daily_h"]}{m.group(3)}{"".join(evergreen + seasonal)}</ul>'
    return html[: m.start()] + block + html[m.end() :]


def mark_season_cards(html):
    def repl(match):
        tag = match.group(0)
        slug = match.group(1)
        if slug in SEASON_SLUGS and "data-season" not in tag:
            return tag[:-1] + ' data-season="christmas">'
        return tag

    return re.sub(r'<li class="card" data-slug="([^"]+)"[^>]*>', repl, html)


def reorder(html):
    """Keep the daily hub high; park tall banners after the games catalog."""
    main = re.search(r"<main>(.*)</main>", html, re.S)
    if not main:
        raise SystemExit("main missing")
    body = main.group(1)
    parts = {}
    for key, pat in {
        "hero": r'<section class="hero hero-compact">.*?</section>',
        "you": r'<section id="s60-you".*?</section>\s*<script src="/assets/s60-retention.js\?v=\d+"></script>\s*<script src="/assets/s60-quick.js\?v=\d+"></script>',
        "banner": r'<section class="s60m s60b".*?</section>',
        "xm": r'<section class="xm".*?</section>',
        "kd": r'<section class="kd".*?</section>\s*<script src="/assets/s60-kody.js\?v=\d+"></script>\s*<script>S60Kody\.mount.*?</script>',
        "motto": r'<div class="motto">.*?</div>',
        "today": r'<section class="today".*?</section>',
        "spill": r'<section class="s" id="spill">.*?</section>',
    }.items():
        found = re.search(pat, body, re.S)
        if not found:
            raise SystemExit("missing block " + key)
        parts[key] = found.group(0)
        body = body[: found.start()] + f"<!--S60:{key}-->" + body[found.end() :]
    ordered = (
        parts["hero"]
        + parts["you"]
        + parts["spill"]
        + parts["today"]
        + parts["banner"]
        + parts["xm"]
        + parts["kd"]
        + parts["motto"]
    )
    for key in parts:
        body = body.replace(f"<!--S60:{key}-->", "", 1)
    # leftover comments from extracted blocks
    body = re.sub(r"<!--S60:[a-z]+-->", "", body)
    new_main = ordered + body
    return html[: main.start(1)] + new_main + html[main.end(1) :]


def compact_footer(html, cfg):
    links = " · ".join(f'<a href="{href}">{name}</a>' for name, href in PRIV_GAMES[cfg["lang"]])
    details = (
        f'<details><summary>{cfg["priv_more"]}</summary>'
        f"<p>{links}</p></details>"
    )
    html = re.sub(
        r"<footer><div class=\"wrap\">.*?</div></footer>",
        lambda m: rewrite_footer(m.group(0), cfg, details),
        html,
        count=1,
        flags=re.S,
    )
    return html


def rewrite_footer(footer, cfg, details):
    # Keep language links and thanks, drop the long privacy wall if present.
    footer = re.sub(
        r"<p>Bez cookies\..*?</p>|<p>Ingen cookies\..*?</p>|<p>No cookies\..*?</p>",
        f'<p><a href="{cfg["priv"]}">{cfg["priv_label"]}</a></p>{details}',
        footer,
        count=1,
        flags=re.S,
    )
    if cfg["priv"] not in footer:
        footer = footer.replace(
            '<div class="wrap">',
            f'<div class="wrap"><p><a href="{cfg["priv"]}">{cfg["priv_label"]}</a></p>{details}',
            1,
        )
    return footer


def bump_assets(html):
    html = html.replace("assets/home.css?v=12", "assets/home.css?v=13")
    html = html.replace("../assets/home.css?v=12", "../assets/home.css?v=13")
    html = html.replace("assets/filter.js?v=1", "assets/filter.js?v=2")
    html = html.replace("../assets/filter.js?v=1", "../assets/filter.js?v=2")
    html = html.replace("/assets/s60-quick.js?v=3", "/assets/s60-quick.js?v=4")
    html = html.replace("/assets/s60-next.js?v=11", "/assets/s60-next.js?v=11")
    html = html.replace("/assets/s60-retention.js?v=5", "/assets/s60-retention.js?v=5")
    return html


def patch_home(rel, cfg):
    path = os.path.join(ROOT, rel)
    html = open(path, encoding="utf-8").read()
    cards = cards_of(html)
    n = len(cards)
    html = re.sub(
        r'<p class="k">(?:Spillene|The games|Gry) · \d+ [^<]+</p>',
        (
            f'<p class="k" data-count-label="{cfg["count_label"]}" data-one="{cfg["one"]}" '
            f'data-few="{cfg["few"]}" data-many="{cfg["many"]}">{cfg["count_label"]} · {n} {plural(n, cfg)}</p>'
        ),
        html,
        count=1,
    )
    filt = filter_html(cfg, cards)
    if 'class="filters"' not in html:
        html = html.replace('<h2 class="pace-h" id="s60-reflex">', filt + '<h2 class="pace-h" id="s60-reflex">', 1)
        if 'class="filters"' not in html:
            html = html.replace('<section class="s" id="spill"><div class="wrap">', '<section class="s" id="spill"><div class="wrap">' + filt, 1)
    html = split_daily(html, cfg)
    html = mark_season_cards(html)
    html = reorder(html)
    html = compact_footer(html, cfg)
    if cfg["first"]:
        html = html.replace(cfg["first"][0], cfg["first"][1])
    html = html.replace("Lawowa kula", "Lawowa kulka")
    html = bump_assets(html)
    # Keep Christmas banners marked so they collapse after the season.
    html = html.replace('<section class="xm"', '<section class="xm" data-season="christmas"', 1)
    open(path, "w", encoding="utf-8").write(html)
    print("patched", rel, "cards", n)


def main():
    for rel, cfg in HOMES.items():
        patch_home(rel, cfg)


if __name__ == "__main__":
    main()
