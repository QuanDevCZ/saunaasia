# Restaurace Sauna Asia

Website for Restaurace Sauna Asia in Bělá pod Bezdězem: Asian kitchen, Czech pub, and a sauna in winter.
Four pages in Czech: home, sauna (schedule and prices), menu and contact. It replaces the old Framer site.

**Live:** https://quandevcz.github.io/saunaasia/

## What's in it

- The menu page reads `menu/menu.json` (32 dishes in 6 categories, with allergens and price variants) and draws the whole menu from it. The owners change one file and the site updates.
- The restaurant's own photos of the pub, the sauna and the dishes, plus a few credited Unsplash food photos, all as WebP.
- Plain HTML, CSS and JS with no build step. GSAP and Lenis come from a CDN with SRI hashes.
- A CSP, Open Graph tags, Restaurant structured data, a sitemap and a 404 page.

## Run locally

The menu page loads `menu/menu.json` with `fetch`, so it needs http, not `file://`:

```bash
npx serve -l 4610 .
```

Then open http://localhost:4610.

## Files

| Path | What |
|---|---|
| `index.html`, `sauna.html`, `menu.html`, `kontakt.html`, `404.html` | the pages |
| `assets/css/styles.css` | all styles (Jost + Caveat from Google Fonts) |
| `assets/js/main.js` | navbar, scroll reveals, sliders |
| `assets/js/menu.js` | builds the menu from `menu/menu.json` |
| `assets/img/` | site photos; Unsplash credits in `assets/credits.json` |
| `menu/img/` | dish photos |

## Edit the menu

`menu/menu.json` is the only source of truth for dishes, prices and allergens. Edit it, commit and push.
GitHub Pages publishes `main` within a minute or two. Never renumber dishes, because the numbers match the printed menu.
