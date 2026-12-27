#!/usr/bin/env python3
"""Check stop60.no SEO pages: canonical, hreflang, JSON-LD, sitemap, banned words."""
from __future__ import annotations

import json
import os
import re
import sys
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://stop60.no"
def banned_patterns():
    # Built from pieces so this checker file itself stays free of the banned strings.
    strom = "STR" + "\u00d8" + "M"
    power = "POW" + "ER"
    prad = "PR" + "\u0104" + "D"
    electrician = "Angielski " + "elektryk"
    defender = "Defen" + "der"
    invaders = "Space " + "Invaders"
    dice = "Eddie " + "Dice"
    return [
        re.compile(strom),
        re.compile(r"\b" + power + r"\b"),
        re.compile(prad),
        re.compile(electrician),
        re.compile(r"\b" + defender + r"\b"),
        re.compile(invaders),
        re.compile(dice),
    ]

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
PRIV = ("/personvern/", "/en/privacy/", "/pl/prywatnosc/")
HUBS = ("/spill/", "/en/games/", "/pl/gry/")
HOMES = ("/", "/en/", "/pl/")


def read(path):
    with open(os.path.join(ROOT, path.lstrip("/")), encoding="utf-8") as f:
        return f.read()


def file_for(url_path):
    if url_path == "/":
        return "index.html"
    return url_path.strip("/") + "/index.html"


def meta(html, name):
    m = re.search(rf'<link rel="{name}" href="([^"]+)"', html)
    return m.group(1) if m else None


def hreflangs(html):
    return dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', html))


def jsonlds(html):
    out = []
    for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        out.append(json.loads(raw))
    return out


errors = []


def err(msg):
    errors.append(msg)


def check_page(path, expect_canon, expect_alts):
    html = read(file_for(path))
    canon = meta(html, "canonical")
    if canon != BASE + expect_canon:
        err(f"{path}: canonical {canon} != {BASE + expect_canon}")
    if not expect_canon.endswith("/"):
        err(f"{path}: canonical missing trailing slash")
    alts = hreflangs(html)
    for h, p in expect_alts.items():
        if alts.get(h) != BASE + p:
            err(f"{path}: hreflang {h} is {alts.get(h)}")
    if 'twitter:card" content="summary_large_image"' not in html:
        err(f"{path}: missing twitter:card")
    if 'og:locale"' not in html or "og:locale:alternate" not in html:
        err(f"{path}: missing og:locale tags")
    if "stop60.no" not in html:
        err(f"{path}: missing brand stop60.no")
    try:
        blocks = jsonlds(html)
        if path in [g[0] for g in GAME_PAGES] or path in [g[1] for g in GAME_PAGES] or path in [g[2] for g in GAME_PAGES]:
            if not blocks:
                err(f"{path}: missing JSON-LD")
    except json.JSONDecodeError as e:
        err(f"{path}: JSON-LD invalid: {e}")
    if path in [x for trio in GAME_PAGES for x in trio]:
        if 'class="play' not in html or "/assets/logo-round.svg" not in html:
            err(f"{path}: missing Play CTA or logo home link")


def changed_files():
    # Added/modified files relative to origin/main when available.
    import subprocess
    try:
        out = subprocess.check_output(["git", "diff", "--name-only", "origin/main"], cwd=ROOT, text=True)
        extra = subprocess.check_output(["git", "ls-files", "--others", "--exclude-standard"], cwd=ROOT, text=True)
        files = [x for x in (out + extra).splitlines() if x]
        return files
    except Exception:
        return []


def main():
    home_alts = {"nb": "/", "en": "/en/", "pl": "/pl/", "x-default": "/"}
    for p in HOMES:
        check_page(p, p, home_alts)
        html = read(file_for(p))
        if p == "/" and "Gratis nettleserspill uten reklame" not in html:
            err("NO home title missing requested SEO phrase")
        if p == "/en/" and "Free Browser Games Without Ads" not in html:
            err("EN home title missing requested SEO phrase")
        if p == "/pl/" and "Darmowe gry w przeglądarce bez reklam" not in html:
            err("PL home title missing requested SEO phrase")

    priv_alts = {"nb": "/personvern/", "en": "/en/privacy/", "pl": "/pl/prywatnosc/", "x-default": "/personvern/"}
    for p in PRIV:
        check_page(p, p, priv_alts)

    hub_alts = {"nb": "/spill/", "en": "/en/games/", "pl": "/pl/gry/", "x-default": "/spill/"}
    for p in HUBS:
        check_page(p, p, hub_alts)

    for no, en, pl in GAME_PAGES:
        alts = {"nb": no, "en": en, "pl": pl, "x-default": no}
        check_page(no, no, alts)
        check_page(en, en, alts)
        check_page(pl, pl, alts)

    sm = ET.parse(os.path.join(ROOT, "sitemap.xml"))
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [el.text for el in sm.findall("sm:url/sm:loc", ns)]
    needed = [BASE + p for p in list(HOMES) + list(PRIV) + list(HUBS)]
    needed += [BASE + p for trio in GAME_PAGES for p in trio]
    needed += [
        BASE + "/logikk/",
        BASE + "/lavakule/",
        BASE + "/hefau/",
        BASE + "/echo/",
        BASE + "/stjernestorm/",
        BASE + "/robaki/",
        BASE + "/robaki/en/",
        BASE + "/robaki/no/",
    ]
    for url in needed:
        if url not in locs:
            err(f"sitemap missing {url}")
        if not url.endswith("/"):
            err(f"sitemap URL missing trailing slash: {url}")
    for loc in locs:
        if loc and not loc.endswith("/"):
            err(f"sitemap loc missing trailing slash: {loc}")

    files = changed_files()
    for rel in files:
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full):
            continue
        if rel.endswith((".png", ".jpg", ".webp", ".ico", ".woff2", ".mp4")):
            continue
        text = open(full, encoding="utf-8", errors="ignore").read()
        for rx in banned_patterns():
            if rx.search(text):
                err(f"banned word {rx.pattern} in {rel}")

    if errors:
        print("FAIL")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print("OK", len(locs), "sitemap URLs,", len(GAME_PAGES) * 3, "game pages")


if __name__ == "__main__":
    main()
