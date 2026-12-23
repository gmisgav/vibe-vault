# Vibe Vault packs

Internal mock of a pack-ripping site. Demo money only, no backend.

## Run

Static files, no build step:

    python3 -m http.server 8000

Then open http://localhost:8000. Three.js and the fonts load from a CDN.

## Files

- `data.js`: categories, cards, packs and the odds solver (90% average return)
- `cards.js`: graded card drawing
- `art.js`, `emblems.js`: pack printing
- `pre/`: every card and pack painted ahead of time, so phones only download them. After changing art or data run `python3 tools/bake.py` (needs Playwright)
- `scene.js`: 3D stage and pack opening
- `audio.js`: synthesised sounds
- `app.js`, `style.css`, `index.html`: the interface

## Before going public

- The brand logos in `img/l-*.webp` are trademarks of their owners. Get permission or remove them.
- Card values are eBay asking prices seen on 23 Dec 2026, not sale prices.
- Real purchases need a server: balance and draws run in the browser.
