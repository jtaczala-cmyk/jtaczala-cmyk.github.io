#!/usr/bin/env python3
"""Verify stop60.no hreflang, canonical, sitemap, and language-switcher SEO."""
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
SKIP_DIRS = {".git", ".github", "src", "assets", "fonts", "supabase", "node_modules"}
SKIP_FILES = {"404.html", "offline.html", "google6259bbff8dc7939d.html"}
BANNED_PATH_BITS = (
    "/power/",
    "/prad/",
    "/strom/",
    "eddie-dice",
    "angielski-elektryk",
    "/test-",
    "/_preview",
    "/ikke-tell/",
    "/play/",
    "/graj/",
    "/games/grandmasgarden/",
)
# Live game URLs served by sibling GitHub Pages project sites, not files in this repo.
SIBLING_PREFIXES = (
    "/hefau/",
    "/logikk/",
    "/ufobang/",
    "/redning/",
    "/robaki/",
)
HOME_PATHS = {"/", "/en/", "/pl/"}
NS = {
    "sm": "http://www.sitemaps.org/schemas/sitemap/0.9",
    "xhtml": "http://www.w3.org/1999/xhtml",
}

errors: list[str] = []


def err(msg: str) -> None:
    errors.append(msg)


def read(path: str) -> str:
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read()


def walk_html() -> list[str]:
    out = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        for fn in filenames:
            if fn.endswith(".html"):
                out.append(os.path.join(dirpath, fn))
    return out


def rel(path: str) -> str:
    return os.path.relpath(path, ROOT).replace("\\", "/")


def url_for_file(rpath: str) -> str:
    if rpath == "index.html":
        return "/"
    if rpath.endswith("/index.html"):
        return "/" + rpath[: -len("index.html")]
    return "/" + rpath


def file_for_path(path: str) -> str:
    if path == "/":
        return os.path.join(ROOT, "index.html")
    if path.endswith("/"):
        return os.path.join(ROOT, path.strip("/"), "index.html")
    return os.path.join(ROOT, path.lstrip("/"))


def is_noindex(html: str) -> bool:
    m = re.search(
        r'<meta\s+[^>]*name=["\']robots["\'][^>]*content=["\']([^"\']+)["\']',
        html,
        re.I,
    )
    if not m:
        m = re.search(
            r'<meta\s+[^>]*content=["\']([^"\']+)["\'][^>]*name=["\']robots["\']',
            html,
            re.I,
        )
    return bool(m and "noindex" in m.group(1).lower())


def is_redirect(html: str) -> bool:
    return bool(re.search(r'http-equiv=["\']refresh["\']', html, re.I))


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


def abs_url(path: str) -> str:
    if path == "/":
        return BASE + "/"
    if not path.endswith("/"):
        path += "/"
    return BASE + path


def is_sibling(path: str) -> bool:
    return any(path.startswith(p) or path == p.rstrip("/") + "/" for p in SIBLING_PREFIXES)


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "stop60-seo-verify"})
    with urllib.request.urlopen(req, timeout=20) as r:
        if r.status != 200:
            raise RuntimeError(f"{url} HTTP {r.status}")
        return r.read().decode("utf-8", "ignore")


def page_html_for_url(url: str) -> tuple[str, str]:
    path = urlparse(url).path
    local = file_for_path(path)
    if os.path.isfile(local):
        return read(local), "local"
    if is_sibling(path):
        return fetch(url), "live"
    raise FileNotFoundError(path)


def expected_self(path: str) -> str:
    return abs_url(path if path.endswith("/") or path == "/" else path + "/")


def collect_public_local() -> list[dict]:
    pages = []
    for full in walk_html():
        rpath = rel(full)
        if rpath in SKIP_FILES or rpath.startswith("src/"):
            continue
        html = read(full)
        if is_noindex(html) or is_redirect(html):
            continue
        pages.append(
            {
                "file": rpath,
                "path": url_for_file(rpath),
                "html": html,
                "canonical": extract_canonical(html),
                "hreflang": extract_hreflang(html),
            }
        )
    return pages


def cluster_key(alts: dict[str, str]) -> tuple:
    return tuple(sorted(alts.items()))


def lang_from_href(href: str) -> str | None:
    path = urlparse(href).path
    if path in {"/", ""}:
        return "nb"
    if path.startswith("/en/") or path == "/en":
        return "en"
    if path.startswith("/pl/") or path == "/pl":
        return "pl"
    if path.rstrip("/").endswith("/en"):
        return "en"
    if path.rstrip("/").endswith("/pl"):
        return "pl"
    return "nb"


def switcher_targets(html: str) -> list[tuple[str, str]]:
    """Return (lang, href) pairs from visible language switchers."""
    found: list[tuple[str, str]] = []
    navs = re.findall(
        r"<(?:nav|ul|div)\b[^>]*(?:class=[\"'][^\"']*langs?[^\"']*[\"']|aria-label=[\"'][^\"']*(?:Språk|Language|Język|Languages)[^\"']*[\"'])[^>]*>.*?</(?:nav|ul|div)>",
        html,
        re.I | re.S,
    )
    for nav in navs:
        for m in re.finditer(r"<a\b([^>]*)>", nav, re.I):
            attrs = dict(re.findall(r'([:\w-]+)=["\']([^"\']*)["\']', m.group(1)))
            href = attrs.get("href")
            if not href:
                continue
            lang = attrs.get("hreflang") or attrs.get("lang") or lang_from_href(href)
            if lang == "no":
                lang = "nb"
            found.append((lang, href))
        if re.search(r"<button\b[^>]*data-l=", nav, re.I) or 'id="langs"' in nav or "id='langs'" in nav:
            found.append(("buttons", "js"))
    if re.search(r'id=["\']langs["\']', html) and re.search(r"data-l=", html):
        if ("buttons", "js") not in found:
            found.append(("buttons", "js"))
    if re.search(r'id=["\']langBtn["\']', html):
        found.append(("cycle", "js"))
    if re.search(r'id=["\']langSw["\']', html):
        found.append(("robaki", "js"))
    # unique preserve order
    out = []
    for item in found:
        if item not in out:
            out.append(item)
    return out


def game_base(path: str) -> str:
    p = path if path.endswith("/") else path + "/"
    if p.endswith("/en/") or p.endswith("/pl/") or p.endswith("/no/"):
        return p.rsplit("/", 2)[0] + "/"
    return p


def check_js_switcher(path: str, html: str) -> None:
    if path in HOME_PATHS:
        return
    has_buttons = bool(
        re.search(r'data-l=["\'](?:no|en|pl)["\']', html)
        or re.search(r'id=["\']langBtn["\']', html)
        or re.search(r'id=["\']langSw["\']', html)
    )
    if not has_buttons:
        return
    synced = (
        "replaceState" in html
        or "syncLangURL" in html
        or "editionFromPath" in html
        or "/aspheris/" in html
        and "history.replaceState" in html
    )
    if not synced:
        err(f"{path}: JS language switcher does not keep the 1:1 game URL")
        return
    # Homepage fallbacks inside switcher handlers are OK for data-home, not for language.
    if re.search(r'data-l=["\'](?:no|en|pl)["\']', html):
        if "/aspheris/" in path:
            if "/aspheris/" not in html or "replaceState" not in html:
                err(f"{path}: Aspheris switcher missing 1:1 URL sync")
        elif "replaceState" not in html and "syncLangURL" not in html:
            err(f"{path}: button switcher missing URL sync")


def check_anchor_switcher(path: str, html: str, alts: dict[str, str]) -> None:
    targets = [(lang, href) for lang, href in switcher_targets(html) if href != "js"]
    if not targets:
        return
    expected = {}
    for lang, href in alts.items():
        if lang == "x-default":
            continue
        expected[lang] = urlparse(href).path
        if not expected[lang].endswith("/"):
            expected[lang] += "/"
    if path in HOME_PATHS:
        return
    for lang, href in targets:
        dest = urlparse(href).path
        if dest in {"", "/"} and not href.startswith("http"):
            # relative homepage like ./ or en/
            if href in {"./", ".././", "en/", "pl/", "../en/", "../pl/"} and path in HOME_PATHS:
                continue
        if not dest.endswith("/") and dest != "/":
            dest += "/"
        if dest in HOME_PATHS and path not in HOME_PATHS:
            # Language switcher must not send a game/hub page back to a homepage.
            if lang in {"nb", "en", "pl", "no"}:
                err(f"{path}: language switcher {lang} points to homepage {href}")
                continue
        if lang in expected and dest != expected[lang] and dest != expected.get(lang):
            # Allow absolute vs relative.
            if dest != expected[lang]:
                err(f"{path}: switcher {lang} -> {href}, expected {expected[lang]}")


def main() -> int:
    public = collect_public_local()
    public_by_url = {abs_url(p["path"]): p for p in public}

    hreflang_no = 0
    for p in public:
        if re.search(r'hreflang=["\']no["\']', p["html"], re.I):
            hreflang_no += 1
            err(f"{p['file']}: hreflang=no")
        if "no" in p["hreflang"]:
            hreflang_no += 1
            err(f"{p['file']}: hreflang key no")

    # Canonical + hreflang on local public pages
    canon_ok = 0
    hreflang_ok = 0
    for p in public:
        path = p["path"]
        expect = abs_url(path)
        canon = p["canonical"]
        if canon != expect:
            err(f"{p['file']}: canonical {canon} != {expect}")
        elif "?" in (canon or "") or (canon and not canon.endswith("/")):
            err(f"{p['file']}: canonical not clean {canon}")
        else:
            canon_ok += 1
        alts = p["hreflang"]
        if not alts:
            err(f"{p['file']}: missing hreflang")
            continue
        if "x-default" not in alts:
            err(f"{p['file']}: missing x-default")
        if expect not in alts.values():
            err(f"{p['file']}: hreflang missing self {expect}")
        for lang, href in alts.items():
            if lang == "no":
                err(f"{p['file']}: hreflang=no")
            parsed = urlparse(href)
            if parsed.scheme != "https" or parsed.netloc != "stop60.no":
                err(f"{p['file']}: hreflang {lang} bad origin {href}")
            if parsed.query:
                err(f"{p['file']}: hreflang {lang} has query {href}")
            if not parsed.path.endswith("/"):
                err(f"{p['file']}: hreflang {lang} missing trailing slash {href}")
            tpath = parsed.path
            local = file_for_path(tpath)
            if not os.path.isfile(local) and not is_sibling(tpath):
                err(f"{p['file']}: hreflang {lang} target missing {href}")
        hreflang_ok += 1

    # Bidirectional symmetry among local public pages; sibling clusters checked live later.
    clusters: dict[tuple, list[dict]] = {}
    for p in public:
        if p["hreflang"]:
            clusters.setdefault(cluster_key(p["hreflang"]), []).append(p)
    symmetry_ok = 0
    symmetry_total = 0
    for key, members in clusters.items():
        alts = dict(key)
        urls = [v for k, v in alts.items() if k != "x-default"]
        for url in urls:
            symmetry_total += 1
            page = public_by_url.get(url)
            if page is None:
                # sibling or missing
                path = urlparse(url).path
                if is_sibling(path):
                    symmetry_ok += 1
                    continue
                err(f"hreflang cluster target not a public local page: {url}")
                continue
            if cluster_key(page["hreflang"]) != key:
                err(f"{page['file']}: hreflang cluster mismatch")
            else:
                symmetry_ok += 1
        # x-default must be one of the cluster URLs
        xd = alts.get("x-default")
        if xd and xd not in alts.values():
            err(f"x-default {xd} not in cluster")

    # Sitemap
    sm_path = os.path.join(ROOT, "sitemap.xml")
    raw_sm = read(sm_path)
    if 'xmlns:xhtml="http://www.w3.org/1999/xhtml"' not in raw_sm:
        err("sitemap missing xmlns:xhtml")
    tree = ET.parse(sm_path)
    root = tree.getroot()
    sitemap_urls = []
    sitemap_ok = 0
    hidden_in_sitemap = 0
    for u in root.findall("sm:url", NS):
        loc_el = u.find("sm:loc", NS)
        loc = loc_el.text if loc_el is not None else ""
        sitemap_urls.append(loc)
        links = {
            link.attrib.get("hreflang"): link.attrib.get("href")
            for link in u.findall("xhtml:link", NS)
        }
        path = urlparse(loc).path
        issues_before = len(errors)
        if not loc.endswith("/"):
            err(f"sitemap loc missing trailing slash: {loc}")
        if any(bit in loc for bit in BANNED_PATH_BITS):
            hidden_in_sitemap += 1
            err(f"sitemap contains hidden/banned URL {loc}")
        local = file_for_path(path)
        html = None
        source = None
        if os.path.isfile(local):
            html = read(local)
            source = "local"
            if is_noindex(html):
                hidden_in_sitemap += 1
                err(f"sitemap contains noindex page {loc}")
            if is_redirect(html):
                hidden_in_sitemap += 1
                err(f"sitemap contains redirect page {loc}")
        elif is_sibling(path):
            try:
                html = fetch(loc)
                source = "live"
            except (urllib.error.URLError, RuntimeError, TimeoutError) as e:
                err(f"sitemap sibling URL not reachable {loc}: {e}")
        else:
            err(f"sitemap URL has no repository file: {loc}")
        if not links:
            err(f"sitemap missing xhtml:link for {loc}")
        if html:
            html_canon = extract_canonical(html)
            html_alts = extract_hreflang(html)
            if html_canon != loc:
                err(f"{loc}: canonical {html_canon} != sitemap loc")
            if html_alts != links:
                err(f"{loc}: HTML hreflang {html_alts} != sitemap {links}")
            if source == "live" and is_noindex(html):
                hidden_in_sitemap += 1
                err(f"sitemap sibling is noindex {loc}")
        if len(errors) == issues_before:
            sitemap_ok += 1

    # Every local public page should be in the sitemap
    sm_set = set(sitemap_urls)
    missing_from_sm = 0
    for p in public:
        loc = abs_url(p["path"])
        if loc not in sm_set:
            missing_from_sm += 1
            err(f"public page missing from sitemap: {loc}")

    # Live sibling pages listed in sitemap: symmetry + no hreflang=no
    sibling_checked = 0
    for loc in sitemap_urls:
        path = urlparse(loc).path
        if not is_sibling(path):
            continue
        try:
            html = fetch(loc)
        except Exception as e:
            err(f"live sibling fetch failed {loc}: {e}")
            continue
        sibling_checked += 1
        if re.search(r'hreflang=["\']no["\']', html, re.I):
            hreflang_no += 1
            err(f"{loc}: live hreflang=no")
        alts = extract_hreflang(html)
        canon = extract_canonical(html)
        if canon != loc:
            err(f"{loc}: live canonical {canon}")
        for lang, href in alts.items():
            if href not in sm_set and lang != "x-default":
                # still must be a real sibling URL
                if not is_sibling(urlparse(href).path):
                    err(f"{loc}: live hreflang target not sibling/local {href}")
            # reciprocal
            try:
                other_html, _ = page_html_for_url(href)
            except Exception as e:
                err(f"{loc}: cannot load hreflang target {href}: {e}")
                continue
            other_alts = extract_hreflang(other_html)
            if other_alts != alts:
                err(f"{loc}: live hreflang not reciprocal with {href}")

    # Language switchers on public game/hub pages
    switcher_pages = 0
    switcher_ok = 0
    game_like = []
    for p in public:
        path = p["path"]
        html = p["html"]
        is_game = (
            path.count("/") >= 2
            or path.startswith("/spill/")
            or path.startswith("/en/games/")
            or path.startswith("/pl/gry/")
            or path
            in {
                "/daily/",
                "/en/daily/",
                "/pl/daily/",
                "/spill/",
                "/en/games/",
                "/pl/gry/",
            }
        )
        # hubs and landings also requested
        has_switcher = bool(switcher_targets(html) or re.search(r'data-l=["\'](?:no|en|pl)["\']', html))
        if not has_switcher:
            continue
        if path in HOME_PATHS:
            continue
        switcher_pages += 1
        before = len(errors)
        check_anchor_switcher(path, html, p["hreflang"])
        check_js_switcher(path, html)
        if len(errors) == before:
            switcher_ok += 1
        game_like.append(path)

    # Live sibling switchers: confirm they stay on the same game
    sibling_switcher_ok = 0
    sibling_switcher_pages = 0
    for loc in sitemap_urls:
        path = urlparse(loc).path
        if not is_sibling(path):
            continue
        try:
            html = fetch(loc)
        except Exception:
            continue
        sibling_switcher_pages += 1
        before = len(errors)
        if re.search(r'id=["\']langBtn["\']', html) and "syncLangURL" not in html:
            err(f"{loc}: live langBtn missing syncLangURL")
        if "/robaki/" in path:
            if "/robaki/" not in html or "/robaki/en/" not in html or "/robaki/no/" not in html:
                err(f"{loc}: robaki switcher missing 1:1 paths")
        # Anchor language links, if present, must stay on the same game
        for href in re.findall(r'<a[^>]+hreflang=["\'](?:nb|en|pl)["\'][^>]+href=["\']([^"\']+)["\']', html):
            dest = urlparse(href).path
            if dest in HOME_PATHS:
                err(f"{loc}: live language link to homepage {href}")
            base = game_base(path)
            if not dest.startswith(base.rstrip("/") ):
                # allow same game family
                if game_base(dest) != base and not dest.startswith(base):
                    err(f"{loc}: live language link leaves game {href}")
        if len(errors) == before:
            sibling_switcher_ok += 1

    public_n = len(public)
    print("=== stop60.no SEO verification ===")
    print(f"public local pages: {public_n}")
    print(f"hreflang=no remaining on public pages: {hreflang_no}")
    print(
        f"hreflang present: {hreflang_ok}/{public_n} "
        f"({(100 * hreflang_ok / public_n) if public_n else 0:.0f}%)"
    )
    print(
        f"bidirectional hreflang symmetry: {symmetry_ok}/{symmetry_total} "
        f"({(100 * symmetry_ok / symmetry_total) if symmetry_total else 0:.0f}%)"
    )
    print(
        f"canonical match: {canon_ok}/{public_n} "
        f"({(100 * canon_ok / public_n) if public_n else 0:.0f}%)"
    )
    print(f"sitemap URLs: {len(sitemap_urls)}")
    print(
        f"sitemap canonical/hreflang 1:1: {sitemap_ok}/{len(sitemap_urls)} "
        f"({(100 * sitemap_ok / len(sitemap_urls)) if sitemap_urls else 0:.0f}%)"
    )
    print(f"hidden/banned/noindex pages in sitemap: {hidden_in_sitemap}")
    print(f"public pages missing from sitemap: {missing_from_sm}")
    print(f"sibling project-site URLs checked live: {sibling_checked}")
    print(
        f"local language switchers 1:1: {switcher_ok}/{switcher_pages} "
        f"({(100 * switcher_ok / switcher_pages) if switcher_pages else 0:.0f}%)"
    )
    print(
        f"live sibling language switchers 1:1: {sibling_switcher_ok}/{sibling_switcher_pages} "
        f"({(100 * sibling_switcher_ok / sibling_switcher_pages) if sibling_switcher_pages else 0:.0f}%)"
    )

    if errors:
        print("FAIL")
        for e in errors:
            print(" -", e)
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
