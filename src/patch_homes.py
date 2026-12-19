#!/usr/bin/env python3
"""Patch live homepages, 404 and sitemap for the SEO/privacy slimdown."""
from __future__ import annotations

import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SEO = {
    "index.html": {
        "lang": "no",
        "title": "stop60.no – Gratis nettleserspill uten reklame (daglig hjernetrim)",
        "desc": "Spill korte gratis spill rett i nettleseren på mobil og PC. Ingen reklame, ingen konto: daglig Ren logikk, Lavakule, Hefau og Stjernestorm.",
        "info": "Om spillet",
        "hub": "/spill/",
        "priv": "/personvern/",
        "about_nav": "/personvern/",
        "tldr": "Gratis spill rett i nettleseren. Ingen reklame og ingen konto. <a href=\"/personvern/\">Om stop60.no og personvern</a> · <a href=\"/spill/\">Om spillene</a>.",
        "priv_short": "Ingen cookies. Les mer på <a href=\"/personvern/\">personvernsiden</a>.",
        "banned_slug": "strom",
        "info_map": {
            "logikk": "/spill/ren-logikk/",
            "lavakule": "/spill/lavakule/",
            "hefau": "/spill/hefau/",
            "stjernestorm": "/spill/stjernestorm/",
            "echo": "/spill/echo/",
            "ufobang": "/spill/ufobang/",
            "aximore": "/spill/aximore/",
            "aspheris": "/spill/aspheris/",
            "robaki": "/spill/sneaky-bugs/",
            "nostekurv": "/spill/nostekurv/",
        },
    },
    "en/index.html": {
        "lang": "en",
        "title": "stop60.no – Free Browser Games Without Ads (Daily Puzzles)",
        "desc": "Play quick free browser games on mobile and desktop. No ads, no sign-up: daily logic puzzles, Lava Ball, Hefau board game, and 60s arcade.",
        "info": "Game details",
        "hub": "/en/games/",
        "priv": "/en/privacy/",
        "about_nav": "/en/privacy/",
        "tldr": "Free games right in your browser. No ads and no account. <a href=\"/en/privacy/\">About stop60.no and privacy</a> · <a href=\"/en/games/\">Game details</a>.",
        "priv_short": "No cookies. Read more on the <a href=\"/en/privacy/\">privacy page</a>.",
        "banned_slug": "power",
        "info_map": {
            "logikk": "/en/games/pure-logic/",
            "lavakule": "/en/games/lava-ball/",
            "hefau": "/en/games/hefau/",
            "stjernestorm": "/en/games/star-storm/",
            "echo": "/en/games/echo/",
            "ufobang": "/en/games/ufobang/",
            "aximore": "/en/games/aximore/",
            "aspheris": "/en/games/aspheris/",
            "robaki": "/en/games/sneaky-bugs/",
            "nostekurv": "/en/games/kitty-yarn/",
        },
    },
    "pl/index.html": {
        "lang": "pl",
        "title": "stop60.no – Darmowe gry w przeglądarce bez reklam (codzienna logika)",
        "desc": "Krótkie darmowe gry w przeglądarce na telefon i PC. Bez reklam i konta: codzienna łamigłówka, Lavakule, planszówka Hefau i rundy 60 s.",
        "info": "O grze",
        "hub": "/pl/gry/",
        "priv": "/pl/prywatnosc/",
        "about_nav": "/pl/prywatnosc/",
        "tldr": "Darmowe gry od razu w przeglądarce. Bez reklam i bez konta. <a href=\"/pl/prywatnosc/\">O stop60.no i prywatność</a> · <a href=\"/pl/gry/\">Opisy gier</a>.",
        "priv_short": "Bez cookies. Więcej na <a href=\"/pl/prywatnosc/\">stronie o prywatności</a>.",
        "banned_slug": "prad",
        "info_map": {
            "logikk": "/pl/gry/czysta-logika/",
            "lavakule": "/pl/gry/lawowa-kula/",
            "hefau": "/pl/gry/hefau/",
            "stjernestorm": "/pl/gry/gwiezdna-burza/",
            "echo": "/pl/gry/echo/",
            "ufobang": "/pl/gry/ufobang/",
            "aximore": "/pl/gry/aximore/",
            "aspheris": "/pl/gry/aspheris/",
            "robaki": "/pl/gry/sneaky-bugs/",
            "nostekurv": "/pl/gry/motki-kotki/",
        },
    },
}

BANNED_URLS = ("/strom/", "/power/", "/prad/")


def patch_meta(html, title, desc):
    html = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", html, count=1)
    html = re.sub(r'<meta name="description" content="[^"]*"/>', f'<meta name="description" content="{desc}"/>', html, count=1)
    html = re.sub(r'<meta property="og:title" content="[^"]*"/>', f'<meta property="og:title" content="{title}"/>', html, count=1)
    html = re.sub(r'<meta property="og:description" content="[^"]*"/>', f'<meta property="og:description" content="{desc}"/>', html, count=1)
    html = re.sub(r'<meta name="twitter:title" content="[^"]*"/>', f'<meta name="twitter:title" content="{title}"/>', html, count=1)
    html = re.sub(r'<meta name="twitter:description" content="[^"]*"/>', f'<meta name="twitter:description" content="{desc}"/>', html, count=1)
    return html


def patch_jsonld(html, title):
    m = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    if not m:
        raise SystemExit("missing jsonld")
    data = json.loads(m.group(1))
    for node in data.get("@graph", []):
        if node.get("@type") == "ItemList":
            node["name"] = title
            items = []
            pos = 1
            for item in node.get("itemListElement", []):
                game = item.get("item") or {}
                url = str(game.get("url") or "")
                if any(url.endswith(u) or u in url for u in BANNED_URLS):
                    continue
                item["position"] = pos
                items.append(item)
                pos += 1
            node["itemListElement"] = items
    dumped = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return html[: m.start(1)] + dumped + html[m.end(1) :]


def remove_banned_card(html, slug):
    html = re.sub(
        rf'<div class="wrap s60-hold"><ul class="cards"><li class="card" data-slug="{slug}".*?</li></ul></div>',
        "",
        html,
        count=1,
        flags=re.S,
    )
    return html


def add_info_links(html, info_map, label):
    def repl(match):
        slug = match.group(1)
        block = match.group(0)
        href = info_map.get(slug)
        if not href or f'href="{href}"' in block:
            return block
        link = f'<a class="s60-info" href="{href}">{label}</a>'
        if '<div class="play">' in block:
            return block.replace('<div class="play">', link + '<div class="play">', 1)
        return block

    return re.sub(
        r'<li class="card" data-slug="([^"]+)".*?</li>',
        repl,
        html,
        flags=re.S,
    )


def slim_about(html, tldr):
    html = re.sub(
        r'<section class="s about" id="om">.*?</section>',
        f'<section class="s about" id="om"><div class="wrap"><p class="k">stop60.no</p><p class="lead">{tldr}</p></div></section>',
        html,
        count=1,
        flags=re.S,
    )
    return html


def slim_footer(html, priv_short):
    html = re.sub(
        r"<footer><div class=\"wrap\">.*?</div></footer>",
        lambda m: rewrite_footer(m.group(0), priv_short),
        html,
        count=1,
        flags=re.S,
    )
    return html


def rewrite_footer(footer, priv_short):
    footer = re.sub(r"<h2>.*?</h2>\s*<p>.*?</p>\s*<p>.*?</p>", f"<p>{priv_short}</p>", footer, count=1, flags=re.S)
    return footer


def patch_nav(html, about_href):
    html = html.replace('href="#om"', f'href="{about_href}"')
    return html


def ensure_css(html):
    if "s60-info" in html and ".s60-info{" in html:
        return html
    css = "<style>.s60-info{display:inline-block;margin:0 0 8px;font:700 .92rem/1.2 system-ui,sans-serif;color:#f2c14e}</style>"
    return html.replace("</head>", css + "\n</head>", 1)


def patch_home(rel, cfg):
    path = os.path.join(ROOT, rel)
    html = open(path, encoding="utf-8").read()
    html = patch_meta(html, cfg["title"], cfg["desc"])
    html = patch_jsonld(html, cfg["title"])
    html = remove_banned_card(html, cfg["banned_slug"])
    html = add_info_links(html, cfg["info_map"], cfg["info"])
    html = slim_about(html, cfg["tldr"])
    html = slim_footer(html, cfg["priv_short"])
    html = patch_nav(html, cfg["about_nav"])
    html = ensure_css(html)
    # Keep 1-tap entry: compact hero already in place from #192.
    open(path, "w", encoding="utf-8").write(html)
    print("patched", rel)


def patch_404():
    path = os.path.join(ROOT, "404.html")
    html = open(path, encoding="utf-8").read()
    html = re.sub(r'<li><a href="/strom/">[^<]+</a></li>', "", html)
    html = re.sub(
        r'<p>Personvern i spillene:.*?</p>',
        '<p><a href="/personvern/">Personvern og om stop60.no</a></p>',
        html,
        count=1,
        flags=re.S,
    )
    open(path, "w", encoding="utf-8").write(html)
    print("patched 404.html")


GAME_PAGES = [
    ("/spill/ren-logikk/", "/en/games/pure-logic/", "/pl/gry/czysta-logika/"),
    ("/spill/lavakule/", "/en/games/lava-ball/", "/pl/gry/lawowa-kula/"),
    ("/spill/hefau/", "/en/games/hefau/", "/pl/gry/hefau/"),
    ("/spill/stjernestorm/", "/en/games/star-storm/", "/pl/gry/gwiezdna-burza/"),
    ("/spill/echo/", "/en/games/echo/", "/pl/gry/echo/"),
    ("/spill/ufobang/", "/en/games/ufobang/", "/pl/gry/ufobang/"),
    ("/spill/aximore/", "/en/games/aximore/", "/pl/gry/aximore/"),
    ("/spill/aspheris/", "/en/games/aspheris/", "/pl/gry/aspheris/"),
    ("/spill/sneaky-bugs/", "/en/games/sneaky-bugs/", "/pl/gry/sneaky-bugs/"),
    ("/spill/nostekurv/", "/en/games/kitty-yarn/", "/pl/gry/motki-kotki/"),
]


def sitemap_entry(loc, alts, day="2026-12-19"):
    links = "".join(
        f'<xhtml:link rel="alternate" hreflang="{h}" href="https://stop60.no{p}"/>' for h, p in alts
    )
    return f"<url><loc>https://stop60.no{loc}</loc><lastmod>{day}</lastmod>{links}</url>\n"


def patch_sitemap():
    path = os.path.join(ROOT, "sitemap.xml")
    xml = open(path, encoding="utf-8").read()
    xml = re.sub(r"<url><loc>https://stop60.no/(strom|power|prad)/</loc>.*?</url>\n?", "", xml)
    extra = []
    extra.append(sitemap_entry("/", [("nb", "/"), ("en", "/en/"), ("pl", "/pl/"), ("x-default", "/")]))
    # homepages already present; only add new URLs
    extra = []
    extra.append(
        sitemap_entry("/spill/", [("nb", "/spill/"), ("en", "/en/games/"), ("pl", "/pl/gry/"), ("x-default", "/spill/")])
    )
    extra.append(
        sitemap_entry("/en/games/", [("nb", "/spill/"), ("en", "/en/games/"), ("pl", "/pl/gry/"), ("x-default", "/spill/")])
    )
    extra.append(
        sitemap_entry("/pl/gry/", [("nb", "/spill/"), ("en", "/en/games/"), ("pl", "/pl/gry/"), ("x-default", "/spill/")])
    )
    extra.append(
        sitemap_entry(
            "/personvern/",
            [("nb", "/personvern/"), ("en", "/en/privacy/"), ("pl", "/pl/prywatnosc/"), ("x-default", "/personvern/")],
        )
    )
    extra.append(
        sitemap_entry(
            "/en/privacy/",
            [("nb", "/personvern/"), ("en", "/en/privacy/"), ("pl", "/pl/prywatnosc/"), ("x-default", "/personvern/")],
        )
    )
    extra.append(
        sitemap_entry(
            "/pl/prywatnosc/",
            [("nb", "/personvern/"), ("en", "/en/privacy/"), ("pl", "/pl/prywatnosc/"), ("x-default", "/personvern/")],
        )
    )
    for no, en, pl in GAME_PAGES:
        alts = [("nb", no), ("en", en), ("pl", pl), ("x-default", no)]
        extra.append(sitemap_entry(no, alts))
        extra.append(sitemap_entry(en, alts))
        extra.append(sitemap_entry(pl, alts))
    if "https://stop60.no/personvern/" not in xml:
        xml = xml.replace("</urlset>", "".join(extra) + "</urlset>")
    # refresh homepage lastmod
    xml = xml.replace(
        "<url><loc>https://stop60.no/</loc><lastmod>2026-11-24</lastmod>",
        "<url><loc>https://stop60.no/</loc><lastmod>2026-12-19</lastmod>",
    )
    xml = xml.replace(
        "<url><loc>https://stop60.no/en/</loc><lastmod>2026-11-24</lastmod>",
        "<url><loc>https://stop60.no/en/</loc><lastmod>2026-12-19</lastmod>",
    )
    xml = xml.replace(
        "<url><loc>https://stop60.no/pl/</loc><lastmod>2026-11-24</lastmod>",
        "<url><loc>https://stop60.no/pl/</loc><lastmod>2026-12-19</lastmod>",
    )
    open(path, "w", encoding="utf-8").write(xml)
    print("patched sitemap.xml")


def main():
    for rel, cfg in SEO.items():
        patch_home(rel, cfg)
    patch_404()
    patch_sitemap()


if __name__ == "__main__":
    main()
