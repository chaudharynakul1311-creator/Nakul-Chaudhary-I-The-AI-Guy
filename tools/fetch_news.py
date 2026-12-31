#!/usr/bin/env python3
"""Fetch the latest AI headlines from public RSS feeds into data/news.js.

Run:  python3 tools/fetch_news.py
No API key needed. Only the headline, link, source and date are kept.
If too few stories come back, the existing file is left untouched.
"""
import gzip
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEEDS = [
    ("The Verge", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml"),
    ("MIT Technology Review", "https://www.technologyreview.com/topic/artificial-intelligence/feed"),
    ("Ars Technica", "https://arstechnica.com/ai/feed/"),
    ("OpenAI", "https://openai.com/news/rss.xml"),
    ("Google", "https://blog.google/technology/ai/rss/"),
    ("Google DeepMind", "https://deepmind.google/blog/rss.xml"),
    ("Hugging Face", "https://huggingface.co/blog/feed.xml"),
]
PER_SOURCE = 2      # keeps one busy outlet from filling the page
TOTAL = 9
MINIMUM = 4
OUT = Path(__file__).resolve().parent.parent / "data" / "news.js"


def local(tag):
    return tag.rsplit("}", 1)[-1]


def clean(text):
    text = html.unescape(re.sub(r"<[^>]+>", "", html.unescape(text or "")))
    return re.sub(r"\s+", " ", text).strip()


def parse_date(text):
    text = (text or "").strip()
    try:
        date = parsedate_to_datetime(text)
    except (TypeError, ValueError, IndexError):
        try:
            date = datetime.fromisoformat(text.replace("Z", "+00:00"))
        except ValueError:
            return None
    if date.tzinfo is None:
        date = date.replace(tzinfo=timezone.utc)
    return date.astimezone(timezone.utc)


def read_feed(feed):
    source, url = feed
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (news reader)"})
    with urllib.request.urlopen(request, timeout=20) as response:
        body = response.read()
    if body[:2] == b"\x1f\x8b":  # some sites send gzip without being asked
        body = gzip.decompress(body)
    root = ET.fromstring(body)
    now = datetime.now(timezone.utc)
    stories = []
    for item in root.iter():
        if local(item.tag) not in ("item", "entry"):
            continue
        title = link = date = None
        for child in item:
            name = local(child.tag)
            if name == "title":
                title = clean("".join(child.itertext()))
            elif name == "link" and child.get("rel", "alternate") == "alternate":
                link = link or (child.get("href") or child.text or "").strip()
            elif name in ("pubDate", "published") or (name == "updated" and not date):
                date = parse_date(child.text)
        if title and date and date <= now and (link or "").startswith("https://"):
            stories.append({"title": title, "url": link, "source": source, "date": date.isoformat()})
    stories.sort(key=lambda s: s["date"], reverse=True)
    return stories[:PER_SOURCE]


def safe_read(feed):
    try:
        return read_feed(feed)
    except Exception as error:  # one broken feed must not stop the rest
        print(f"  skipped {feed[0]}: {error}", file=sys.stderr)
        return []


def main():
    with ThreadPoolExecutor(len(FEEDS)) as pool:
        stories = [s for group in pool.map(safe_read, FEEDS) for s in group]
    stories.sort(key=lambda s: s["date"], reverse=True)
    stories = stories[:TOTAL]
    if len(stories) < MINIMUM:
        sys.exit(f"Only {len(stories)} stories found. Keeping the existing news file.")
    data = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "stories": stories}
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(
        "// Written by tools/fetch_news.py. Do not edit by hand.\n"
        "window.NEWS = " + json.dumps(data, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"Saved {len(stories)} stories to {OUT}")


if __name__ == "__main__":
    main()
