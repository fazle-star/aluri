"""Jalankan setelah npm run build. Uji berkas statis yang diterbitkan GitHub Pages."""
import json
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin
from xml.etree import ElementTree

DIST = Path(__file__).resolve().parents[1] / "dist"
HOME = "https://aluri.web.id/"
GUIDE = HOME + "panduan/"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.meta, self.canonicals, self.links = {}, [], []
        self.title = self.schema = self.tag = ""
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        self.tag = tag
        if tag == "meta" and "content" in attr:
            self.meta[attr.get("name") or attr.get("property")] = attr["content"]
        elif tag == "link" and attr.get("rel") == "canonical":
            self.canonicals.append(attr["href"])
        elif tag == "a":
            self.links.append(attr["href"])
        elif tag == "script" and attr.get("type") == "application/ld+json":
            self.tag = "schema"

    def handle_data(self, data):
        if self.tag == "title":
            self.title += data
        elif self.tag == "schema":
            self.schema += data

    def handle_endtag(self, tag):
        self.tag = ""


@unittest.skipUnless((DIST / "index.html").exists(), "Jalankan npm run build dahulu")
class TestSEO(unittest.TestCase):
    def test_published_pages(self):
        robots = (DIST / "robots.txt").read_text(encoding="utf-8")
        self.assertIn("Sitemap: " + HOME + "sitemap.xml", robots.splitlines())
        xml = ElementTree.parse(DIST / "sitemap.xml")
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = [node.text for node in xml.findall("s:url/s:loc", ns)]
        self.assertCountEqual(urls, [HOME, GUIDE])
        titles, descriptions = set(), set()
        for url in urls:
            with self.subTest(url=url):
                page = Page(DIST / url.removeprefix(HOME) / "index.html")
                self.assertEqual(page.canonicals, [url])
                self.assertEqual(page.meta["og:url"], url)
                self.assertEqual(page.meta["og:title"], page.title)
                self.assertIn("aluri", page.title)
                self.assertIn("Python", page.title)
                self.assertNotIn("noindex", page.meta.get("robots", "").lower())
                titles.add(page.title)
                descriptions.add(page.meta["description"])
                graph = json.loads(page.schema)["@graph"]
                self.assertTrue(any(item["@type"] == "WebSite" and item["url"] == HOME
                                    and item["name"] == "aluri" for item in graph))
                self.assertIn(url, [item["url"] for item in graph])
                other = GUIDE if url == HOME else HOME
                self.assertIn(other, [urljoin(url, href) for href in page.links])
        self.assertEqual(len(titles), 2)
        self.assertEqual(len(descriptions), 2)
