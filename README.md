# Restaurace Sauna Asia

New website for Restaurace Sauna Asia in Bělá pod Bezdězem: an Asian kitchen, a Czech pub and
a winter sauna. Four pages in Czech: home, sauna (schedule and prices), menu and contact.
The menu page renders the restaurant's digital menu from `menu/menu.json`.

**Live:** https://quandevcz.github.io/saunaasia/

## Run locally

It's a static site with no build step and no install. Serve it over http, because the menu
page loads `menu/menu.json` with `fetch`, which doesn't work from `file://`:

```bash
npx serve -l 4610 .
```

Then open http://localhost:4610.

## Structure

- `index.html`, `sauna.html`, `menu.html`, `kontakt.html` are the four pages
- `assets/css/styles.css` holds the shared styles (Jost + Caveat from Google Fonts)
- `assets/js/main.js` handles the navbar, scroll reveals and sliders (GSAP + Lenis from CDN)
- `assets/js/menu.js` renders the menu from `menu/menu.json`
- `assets/img/` has the restaurant's own pub, sauna and dining-room photos (`pub-*`, `sauna-*`, `about-dining.jpg`, edited from `images_restaurant/`) plus a few Unsplash food photos credited in `assets/credits.json`. `menu/img/` has the restaurant's dish photos

## Editing the menu

`menu/menu.json` is the source of truth for dishes, prices and allergens. Edit it, then
commit and push.
