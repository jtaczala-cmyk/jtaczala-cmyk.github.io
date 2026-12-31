#!/usr/bin/env python3
"""Package 3 audit: homepage footers, canonicals, hreflang pairs, language nav, sitemap."""
from __future__ import annotations

import os
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://stop60.no"
NS = {
    "sm": "http://www.sitemaps.org/schemas/sitemap/0.9",
    "xhtml": "http://www.w3.org/1999/xhtml",
}
BANNED = ("/power/", "/prad/", "/strom/", "eddie-dice", "angielski-elektryk")
SIBLING_PREFIXES = ("/hefau/", "/logikk/", "/ufobang/", "/redning/", "/robaki/")
HOMES = {
    "index.html": {
        "path": "/",
        "heads": ("Spill", "Språk", "Info & Personvern", "Andre plattformer"),
    },
    "en/index.html": {
        "path": "/en/",
        "heads": ("Games", "Languages", "Info & Privacy", "Other platforms"),
    },
    "pl/index.html": {
        "path": "/pl/",
        "heads": ("Gry", "Języki", "Info i prywatność", "Inne platformy"),
    },
}
GAMES = {
    "nostekurv": {"nb": "/nostekurv/", "en": "/nostekurv/en/", "pl": "/nostekurv/pl/"},
    "kakeboksen": {"nb": "/kakeboksen/", "en": "/kakeboksen/en/", "pl": "/kakeboksen/pl/"},
    "mormors-hage": {"nb": "/mormors-hage/", "en": "/mormors-hage/en/", "pl": "/mormors-hage/pl/"},
    "syltetoyhylla": {"nb": "/syltetoyhylla/", "en": "/syltetoyhylla/en/", "pl": "/syltetoyhylla/pl/"},
    "sokkeskuffen": {"nb": "/sokkeskuffen/", "en": "/sokkeskuffen/en/", "pl": "/sokkeskuffen/pl/"},
    "pepperkaketarn": {"nb": "/pepperkaketarn/", "en": "/pepperkaketarn/en/", "pl": "/pepperkaketarn/pl/"},
    "aximore": {"nb": "/aximore/", "en": "/aximore/en/", "pl": "/aximore/pl/"},
    "stjernestorm": {"nb": "/stjernestorm/", "en": "/stjernestorm/en/", "pl": "/stjernestorm/pl/"},
    "aspheris": {"nb": "/aspheris/", "en": "/aspheris/en/", "pl": "/aspheris/pl/"},
    "lavakule": {"nb": "/lavakule/", "en": "/lavakule/en/", "pl": "/lavakule/pl/"},
    "kometknus": {"nb": "/kometknus/", "en": "/kometknus/en/", "pl": "/kometknus/pl/"},
    "kattesprang": {"nb": "/kattesprang/", "en": "/kattesprang/en/", "pl": "/kattesprang/pl/"},
    "midnight-whispers-ar": {
        "nb": "/midnight-whispers-ar/",
        "en": "/midnight-whispers-ar/en/",
        "pl": "/midnight-whispers-ar/pl/",
    },
    "sjakk": {"nb": "/sjakk/", "en": "/sjakk/en/", "pl": "/sjakk/pl/"},
    "musepote": {"nb": "/musepote/", "en": "/musepote/en/", "pl": "/musepote/pl/"},
    "echo": {"nb": "/echo/", "en": "/echo/en/", "pl": "/echo/pl/"},
    "rebus": {"nb": "/rebus/", "en": "/rebus/en/", "pl": "/rebus/pl/"},
    "tall": {"nb": "/tall/", "en": "/tall/en/", "pl": "/tall/pl/"},
    "perlestien": {"nb": "/perlestien/", "en": "/perlestien/en/", "pl": "/perlestien/pl/"},
    "trening": {"nb": "/trening/", "en": "/trening/en/", "pl": "/trening/pl/"},
    "hefau": {"nb": "/hefau/", "en": "/hefau/en/", "pl": "/hefau/pl/"},
    "logikk": {"nb": "/logikk/", "en": "/logikk/en/", "pl": "/logikk/pl/"},
    "ufobang": {"nb": "/ufobang/", "en": "/ufobang/en/", "pl": "/ufobang/pl/"},
    "redning": {"nb": "/redning/", "en": "/redning/en/", "pl": "/redning/pl/"},
    "robaki": {"nb": "/robaki/no/", "en": "/robaki/en/", "pl": "/robaki/"},
    "dziki-w-warszawie": {"pl": "/dziki-w-warszawie/"},
}
LANDINGS = [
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
ALLOWED_EXTERNAL = {
    "https://www.facebook.com/profile.php?id=61595192884017",
    "https://x.com/stop60_games",
    "https://www.youtube.com/@stop60games",
    "https://www.snapchat.com/@stop60games",
    "https://www.pinterest.com/stop60games/",
    "https://stop60.itch.io/",
    "https://gamejolt.com/@stop60",
    "https://funtoplay.io/",
}

errors: list[str] = []
canon_broken = 0
hreflang_broken = 0
footer_dead = 0


def err(msg: str) -> None:
    errors.append(msg)


def read(path: str) -> str:
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read()


def file_for(path: str) -> str:
    if path == "/":
        return os.path.join(ROOT, "index.html")
    if path.endswith("/"):
        return os.path.join(ROOT, path.strip("/"), "index.html")
    return os.path.join(ROOT, path.lstrip("/"))


def is_sibling(path: str) -> bool:
    return any(path.startswith(p) for p in SIBLING_PREFIXES)


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "stop60-package3-verify"})
    with urllib.request.urlopen(req, timeout=20) as r:
        if r.status != 200:
            raise RuntimeError(f"{url} HTTP {r.status}")
        return r.read().decode("utf-8", "ignore")


def page_html(path: str) -> str:
    local = file_for(path)
    if os.path.isfile(local):
        return read(local)
    if is_sibling(path):
        return fetch(BASE + path)
    raise FileNotFoundError(path)


def extract_canonical(html: str) -> str | None:
    for tag in re.findall(r"<link\b[^>]*>", html, re.I):
        if re.search(r'rel=["\']canonical["\']', tag, re.I):
            m = re.search(r'href=["\']([^"\']+)["\']', tag, re.I)
            return m.group(1) if m else None
    return None


def extract_hreflang(html: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for tag in re.findall(r"<link\b[^>]*>", html, re.I):
        if not re.search(r'rel=["\']alternate["\']', tag, re.I):
            continue
        hm = re.search(r'hreflang=["\']([^"\']+)["\']', tag, re.I)
        um = re.search(r'href=["\']([^"\']+)["\']', tag, re.I)
        if hm and um:
            out[hm.group(1)] = um.group(1)
    return out


def expected_alts(variants: dict[str, str]) -> dict[str, str]:
    alts = {lang: BASE + path for lang, path in variants.items()}
    xd = variants.get("nb") or variants.get("pl") or next(iter(variants.values()))
    # Robaki live sibling currently uses the Polish URL as x-default.
    if set(variants) == {"nb", "en", "pl"} and variants.get("pl") == "/robaki/":
        xd = "/robaki/"
    alts["x-default"] = BASE + xd
    return alts


def local_target_exists(href: str) -> bool:
    parsed = urlparse(href)
    if parsed.scheme in {"http", "https"}:
        if parsed.netloc and parsed.netloc != "stop60.no":
            return href in ALLOWED_EXTERNAL
        path = parsed.path or "/"
    elif href.startswith("#") or href.startswith("mailto:"):
        return True
    else:
        path = parsed.path or href
    if not path.startswith("/"):
        return False
    if path != "/" and not path.endswith("/") and "." not in os.path.basename(path):
        path += "/"
    local = file_for(path)
    if os.path.isfile(local):
        return True
    return is_sibling(path)


def check_homes() -> None:
    global footer_dead
    for rel, cfg in HOMES.items():
        html = read(os.path.join(ROOT, rel))
        if 'class="today-more"' in html:
            err(f"{rel}: keyword strip today-more is still present")
        foot = re.search(r'<footer class="site-foot">.*?</footer>', html, re.S)
        if not foot:
            err(f"{rel}: missing structured site-foot")
            continue
        block = foot.group(0)
        heads = re.findall(r"<h2[^>]*>(.*?)</h2>", block)
        heads = [re.sub(r"&amp;", "&", h) for h in heads]
        if tuple(heads) != cfg["heads"]:
            err(f"{rel}: footer headings {heads} != {list(cfg['heads'])}")
        cols = len(re.findall(r'class="foot-col"', block))
        if cols != 4:
            err(f"{rel}: footer has {cols} columns, expected 4")
        for href in re.findall(r'href="([^"]+)"', block):
            if href == "#":
                continue
            if not local_target_exists(href):
                footer_dead += 1
                err(f"{rel}: dead footer link {href}")
        for banned in BANNED:
            if banned in block.lower():
                err(f"{rel}: banned path in footer {banned}")


def check_page(path: str, variants: dict[str, str] | None = None) -> None:
    global canon_broken, hreflang_broken
    try:
        html = page_html(path)
    except Exception as e:
        canon_broken += 1
        err(f"{path}: cannot load ({e})")
        return
    expect = BASE + path
    canon = extract_canonical(html)
    if canon != expect:
        canon_broken += 1
        err(f"{path}: canonical {canon} != {expect}")
    alts = extract_hreflang(html)
    if variants is None:
        if not alts:
            hreflang_broken += 1
            err(f"{path}: missing hreflang")
        return
    want = expected_alts(variants)
    if alts != want:
        hreflang_broken += 1
        err(f"{path}: hreflang {alts} != {want}")
        return
    # Reciprocal: every alternate URL must publish the same cluster.
    for lang, href in want.items():
        if lang == "x-default":
            continue
        other_path = urlparse(href).path
        try:
            other = page_html(other_path)
        except Exception as e:
            hreflang_broken += 1
            err(f"{path}: cannot load alternate {other_path} ({e})")
            continue
        other_alts = extract_hreflang(other)
        if other_alts != want:
            hreflang_broken += 1
            err(f"{path}: hreflang not reciprocal with {other_path}")


def nav_paths(html: str) -> set[str]:
    found: set[str] = set()
    for tag in re.findall(r"<a\b[^>]*>", html, re.I):
        hm = re.search(r'href=["\']([^"\']+)["\']', tag, re.I)
        if not hm:
            continue
        href = hm.group(1)
        path = urlparse(href).path if href.startswith("http") else href.split("?")[0]
        if path:
            found.add(path if path.endswith("/") or path == "/" else path + "/")
    return found


def check_language_nav(path: str, variants: dict[str, str], html: str) -> None:
    if len(variants) == 1:
        # Polish-only games must not advertise missing language editions.
        extras = []
        for href in nav_paths(html):
            if href.startswith("/dziki-w-warszawie/") and href != "/dziki-w-warszawie/":
                extras.append(href)
        if extras:
            err(f"{path}: Polish-only game links extra language URLs {extras}")
        return
    hrefs = nav_paths(html)
    js_switch = bool(
        re.search(r'data-l=["\'](?:no|en|pl)["\']', html)
        or 'id="langBtn"' in html
        or 'id="langSw"' in html
        or 'id="langs"' in html
    )
    missing = [p for p in variants.values() if p not in hrefs]
    if missing and not js_switch:
        err(f"{path}: language nav missing {missing}")
    if js_switch:
        synced = (
            "replaceState" in html
            or "syncLangURL" in html
            or "editionFromPath" in html
        )
        if path.startswith("/robaki/"):
            if not all(p in html for p in ("/robaki/no/", "/robaki/en/", "/robaki/")):
                err(f"{path}: robaki switcher missing a language edition")
        elif not synced and missing:
            err(f"{path}: JS language switcher missing URL sync")
        for p in variants.values():
            try:
                page_html(p)
            except Exception as e:
                err(f"{path}: language variant missing {p} ({e})")


def check_games() -> None:
    for gid, variants in GAMES.items():
        for path in variants.values():
            check_page(path, variants)
            try:
                html = page_html(path)
            except Exception:
                continue
            check_language_nav(path, variants, html)


def check_landings() -> None:
    for trio in LANDINGS:
        variants = {"nb": trio[0], "en": trio[1], "pl": trio[2]}
        for path in trio:
            check_page(path, variants)
            html = page_html(path)
            hrefs = nav_paths(html)
            missing = [p for p in trio if p not in hrefs]
            if missing:
                err(f"{path}: landing language nav missing {missing}")


def check_sitemap() -> None:
    tree = ET.parse(os.path.join(ROOT, "sitemap.xml"))
    locs = []
    for u in tree.findall("sm:url", NS):
        loc = (u.find("sm:loc", NS).text or "").strip()
        locs.append(loc)
        if any(bit in loc for bit in BANNED):
            err(f"sitemap contains banned URL {loc}")
        path = urlparse(loc).path
        local = file_for(path)
        if not os.path.isfile(local) and not is_sibling(path):
            err(f"sitemap URL has no page {loc}")
        links = {
            link.attrib.get("hreflang"): link.attrib.get("href")
            for link in u.findall("xhtml:link", NS)
        }
        try:
            html = page_html(path)
        except Exception as e:
            err(f"sitemap cannot load {loc}: {e}")
            continue
        if extract_canonical(html) != loc:
            err(f"{loc}: sitemap loc != canonical")
        if extract_hreflang(html) != links:
            err(f"{loc}: sitemap hreflang != page hreflang")
    needed = [BASE + "/", BASE + "/en/", BASE + "/pl/"]
    for variants in GAMES.values():
        needed.extend(BASE + p for p in variants.values())
    for trio in LANDINGS:
        needed.extend(BASE + p for p in trio)
    sm = set(locs)
    for url in needed:
        if url not in sm:
            err(f"sitemap missing {url}")


def main() -> int:
    check_homes()
    check_page("/", {"nb": "/", "en": "/en/", "pl": "/pl/"})
    check_page("/en/", {"nb": "/", "en": "/en/", "pl": "/pl/"})
    check_page("/pl/", {"nb": "/", "en": "/en/", "pl": "/pl/"})
    check_games()
    check_landings()
    check_sitemap()
    print("=== Package 3 SEO / footer audit ===")
    print(f"broken canonicals: {canon_broken}")
    print(f"broken hreflang pairs: {hreflang_broken}")
    print(f"dead footer links: {footer_dead}")
    print(f"games checked: {len(GAMES)}")
    if errors:
        print("FAIL")
        for msg in errors:
            print(" -", msg)
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
