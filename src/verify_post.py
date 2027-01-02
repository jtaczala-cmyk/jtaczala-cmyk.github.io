#!/usr/bin/env python3
"""Post-verification checks: catalog counts, sitemap, names, share/end-screen hooks, banned words."""
from __future__ import annotations

import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://stop60.no"
HOMES = ("index.html", "en/index.html", "pl/index.html")


def banned_patterns():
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


errors = []


def err(msg):
    errors.append(msg)


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


def file_for(url):
    path = urlparse(url).path
    if path == "/":
        return "index.html"
    if path.endswith("/"):
        return path.strip("/") + "/index.html"
    return path.lstrip("/")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "stop60-audit"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.status, r.read().decode("utf-8", "ignore")


def page_html(url):
    rel = file_for(url)
    full = os.path.join(ROOT, rel)
    if os.path.isfile(full):
        return read(rel), "local"
    status, html = fetch(url)
    if status != 200:
        raise RuntimeError(f"{url} HTTP {status}")
    return html, "live"


def meta_content(html, name):
    m = re.search(rf'<meta[^>]+name=["\']{name}["\'][^>]+content=["\']([^"\']*)', html, re.I)
    if not m:
        m = re.search(rf'<meta[^>]+content=["\']([^"\']*)["\'][^>]+name=["\']{name}["\']', html, re.I)
    return m.group(1).strip() if m else ""


def canonical(html):
    m = re.search(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)', html, re.I)
    if not m:
        m = re.search(r'<link[^>]+href=["\']([^"\']+)["\'][^>]+rel=["\']canonical["\']', html, re.I)
    return m.group(1) if m else ""


def title_of(html):
    m = re.search(r"<title>(.*?)</title>", html, re.S | re.I)
    return re.sub(r"\s+", " ", m.group(1)).strip() if m else ""


def has_noindex(html):
    return bool(
        re.search(r'name=["\']robots["\'][^>]*content=["\'][^"\']*noindex', html, re.I)
        or re.search(r'content=["\'][^"\']*noindex[^"\']*["\'][^>]*name=["\']robots["\']', html, re.I)
    )


def check_catalog():
    for rel in HOMES:
        html = read(rel)
        cards = re.findall(r'<li class="card" data-slug="([^"]+)" data-cat="([^"]+)"', html)
        seasonal = set(re.findall(r'<li class="card" data-slug="([^"]+)"[^>]*data-seasonal="1"', html))
        n = len([slug for slug, _ in cards if slug not in seasonal])
        header = re.search(r'data-count-label="[^"]+"[^>]*>[^<]*·\s*(\d+)', html)
        if not header:
            err(f"{rel}: missing catalog header count")
            continue
        if int(header.group(1)) != n:
            err(f"{rel}: header {header.group(1)} != cards {n}")
        filters = re.search(r'<div class="filters".*?</div>', html, re.S)
        if not filters:
            err(f"{rel}: missing category filters")
            continue
        pills = dict(re.findall(r'data-c="([^"]+)"[^>]*>[^<]*<span>(\d+)</span>', filters.group(0)))
        if int(pills.get("all", -1)) != n:
            err(f"{rel}: Wszystkie/All pill {pills.get('all')} != {n}")
        modes = re.findall(r'<li class="card" data-slug="([^"]+)" data-cat="([^"]+)"[^>]*data-mode="([^"]+)"', html)
        if len(modes) != len(cards):
            err(f"{rel}: cards missing data-mode")
        counts = {"sprint": 0, "daily": 0, "duo": 0, "archive": len(seasonal)}
        for slug, cat, mode in modes:
            if slug in seasonal:
                continue
            parts = mode.split()
            if "sprint" in parts:
                counts["sprint"] += 1
            if "daily" in parts:
                counts["daily"] += 1
            if "duo" in parts or cat == "board":
                counts["duo"] += 1
        for cat, num in counts.items():
            if int(pills.get(cat, -1)) != num:
                err(f"{rel}: pill {cat} {pills.get(cat)} != {num}")
        if any(k in pills for k in ("action", "logic", "board", "reflex", "calm")):
            err(f"{rel}: old category pills still present")
        if 'id="s60-dailies"' not in html:
            err(f"{rel}: daily challenges missing")
        if "s60-hub-cards" not in html or html.count('data-hub="') != 3:
            err(f"{rel}: Daily Hub must have exactly 3 cards")
        if "data-s60-topstreak" not in html:
            err(f"{rel}: missing streak counter")
        if "julegaver" in html or "Pakkeflyet" in html or "Parcel Drop" in html or "Lot z paczkami" in html:
            err(f"{rel}: hidden seasonal game still listed")
        if 'data-season-block' in html or 'data-season="christmas"' in html:
            err(f"{rel}: seasonal Christmas split still present")
        if "Lawowa kula" in html:
            err(f"{rel}: mixed Lawowa kula")
        slugs = [slug for slug, _ in cards]
        if len(slugs) != len(set(slugs)):
            err(f"{rel}: duplicate catalog card slugs")
        if 'class="xm"' in html or "xm-pk" in html or "xm-hero" in html:
            err(f"{rel}: repeated full Christmas game cards still present")
        if '</small></span><span class="s60-st"' in html:
            err(f"{rel}: status badge glued to the preceding label")
        if 'class="s60-sep"' not in html:
            err(f"{rel}: missing status separator")
        naive = re.sub(r"<script[\s\S]*?</script>", "", html, flags=re.I)
        naive = re.sub(r"<style[\s\S]*?</style>", "", naive, flags=re.I)
        naive = re.sub(r"<[^>]+>", "", naive)
        for glued in (
            "dniaczeka",
            "czekaczeka",
            "brettventer",
            "løpventer",
            "puzzlewaiting",
            "runwaiting",
            "Wieża dniaczeka",
            "Plansza dniaczeka",
        ):
            if glued in naive:
                err(f"{rel}: glued status text {glued!r}")
        if rel == "pl/index.html":
            visible = re.sub(r'\stitle="[^"]*"', "", html)
            if "Pepperkaketårn" in visible:
                err("pl/index.html: Pepperkaketårn still in visible text, footer, or alt")
            if "Babcine pierniki" not in html:
                err("pl/index.html: missing Babcine pierniki")


def check_polish_names():
    files = []
    for dirpath, _, names in os.walk(os.path.join(ROOT, "pl")):
        for name in names:
            if name.endswith(".html"):
                files.append(os.path.join(dirpath, name))
    files += [
        os.path.join(ROOT, "lavakule/pl/index.html"),
        os.path.join(ROOT, "pl/prywatnosc/index.html"),
    ]
    for path in files:
        text = open(path, encoding="utf-8").read()
        if "Lawowa kula" in text:
            err(f"{os.path.relpath(path, ROOT)}: Lawowa kula leftover")
        if "po polsku też Robaki" in text or "Sneaky Bugs (po polsku" in text:
            err(f"{os.path.relpath(path, ROOT)}: mixed Sneaky Bugs label")
        rel = os.path.relpath(path, ROOT)
        if rel in ("pl/index.html", "pl/prywatnosc/index.html"):
            visible = re.sub(r'\stitle="[^"]*"', "", text)
            if "Pepperkaketårn" in visible:
                err(f"{rel}: Pepperkaketårn leftover")


def check_share_end():
    share = read("assets/score-share.js")
    nxt = read("assets/s60-next.js")
    if "challenge" not in share or "cleanURL" not in share:
        err("score-share.js missing challenge URL")
    if 'searchParams.set("challenge"' not in nxt:
        err("s60-next.js share URL missing challenge")
    if "Zagraj ponownie" not in nxt or "Następna gra" not in nxt:
        err("s60-next.js missing PL restart/next labels")
    if "/assets/logo-round.svg" not in nxt:
        err("s60-next.js missing logo home link")
    ret = read("assets/s60-retention.js")
    if "s60-streak" not in ret or "localStorage" not in ret:
        err("streak is not localStorage-only")
    state = read("assets/s60-state.js")
    if '"v": 1' not in state and "v: 1" not in state:
        err("s60-state.js missing schema v:1")
    if "stop60_state_v1" not in state and "s60-state" not in state:
        err("s60-state.js missing storage key")
    if "cookie" in ret.lower() and "document.cookie" in ret:
        err("streak uses cookies")


def check_sitemap():
    sm = ET.parse(os.path.join(ROOT, "sitemap.xml"))
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [el.text for el in sm.findall("sm:url/sm:loc", ns)]
    titles = defaultdict(list)
    descs = defaultdict(list)
    live_fallback = []
    for loc in locs:
        if not loc or not loc.endswith("/"):
            err(f"sitemap loc missing trailing slash: {loc}")
            continue
        try:
            html, src = page_html(loc)
        except Exception as e:
            err(f"{loc}: missing page ({e})")
            continue
        if src == "live":
            live_fallback.append(loc)
        if has_noindex(html):
            err(f"{loc}: noindex")
        canon = canonical(html)
        if canon.rstrip("/") != loc.rstrip("/"):
            err(f"{loc}: canonical {canon}")
        titles[title_of(html)].append(loc)
        descs[meta_content(html, "description")].append(loc)
    for title, urls in titles.items():
        if not title:
            err("empty title: " + ", ".join(urls))
        elif len(urls) > 1:
            err(f"duplicate title {title!r}: {urls}")
    for desc, urls in descs.items():
        if not desc:
            err("empty description: " + ", ".join(urls))
        elif len(urls) > 1:
            err(f"duplicate description {desc[:80]!r}: {urls}")
    return len(locs), live_fallback


def changed_files():
    import subprocess
    try:
        out = subprocess.check_output(["git", "diff", "--name-only", "origin/main"], cwd=ROOT, text=True)
        extra = subprocess.check_output(["git", "ls-files", "--others", "--exclude-standard"], cwd=ROOT, text=True)
        return [x for x in (out + extra).splitlines() if x]
    except Exception:
        return []


def check_banned():
    for rel in changed_files():
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full):
            continue
        if rel.endswith((".png", ".jpg", ".webp", ".ico", ".woff2", ".mp4")):
            continue
        text = open(full, encoding="utf-8", errors="ignore").read()
        for rx in banned_patterns():
            if rx.search(text):
                err(f"banned word {rx.pattern} in {rel}")


def main():
    check_catalog()
    check_polish_names()
    check_share_end()
    n, live = check_sitemap()
    check_banned()
    if errors:
        print("FAIL")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print("OK catalog parity, Polish names, share/streak/end-screen hooks")
    print("OK", n, "sitemap URLs; live fallback", len(live))
    for loc in live:
        print("  live", loc)


if __name__ == "__main__":
    main()
