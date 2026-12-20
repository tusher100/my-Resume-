# Md Mahbubur Rahman Tusher — Portfolio

Live: **https://mahbubur-tusher.vercel.app**

Personal site: software engineering across mobile, web and AI, plus deep-learning research.

Plain HTML, CSS and a small amount of JavaScript. No framework, no build step.

```
index.html      the whole site (HTML, CSS, JS in one file)
assets/         portrait, share image (og.png), animation layer (fx.css, fx.js)
assets/apps/    Google Play icons and screenshots
data/apps.json  Play Store download counts, refreshed weekly by a GitHub Action
robots.txt, sitemap.xml, favicon.svg   for search engines
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Deploy

Hosted on Vercel (project `tusher-portfolio`). From this folder:

```
vercel deploy --prod
```

`.vercelignore` keeps the CV PDFs, scripts and local env files out of the deployment.
