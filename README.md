# Nakul Chaudhary: learn AI in plain language

A personal site with the latest AI news, courses, free resources and social links.
Plain HTML, CSS and JavaScript. Nothing to install or build.

## Change the content

Open `content.js`. Courses, social links and resources all live there.
While a link is empty, the site shows "Link coming soon".

## Refresh the news

```bash
python3 tools/fetch_news.py
```

This writes `data/news.js`. Once pushed to GitHub, `.github/workflows/daily-news.yml`
runs it every morning around 7:00 India time.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server 4173`
and go to `http://127.0.0.1:4173`.
